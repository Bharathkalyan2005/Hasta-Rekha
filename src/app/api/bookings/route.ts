import { NextRequest, NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { clerkClient } from "@clerk/nextjs/server";
import { db } from "@/db";
import { bookings, users } from "@/db/schema";
import { isAdmin, requireUser } from "@/lib/auth";
import { devUserIdForRole, isDevAuthEnabled } from "@/lib/dev-auth";
import {
  HOLD_MS,
  PRICE_PAISE,
  computeSlotStatus,
  istDateStr,
  istNow,
  makePublicId,
} from "@/lib/bookings";
import {
  expireStalePending,
  getAllBlocked,
  getBookingsInWindow,
  makeBookingId,
  rowToBooking,
} from "@/lib/server";

export const dynamic = "force-dynamic";

// GET /api/bookings — returns the caller's bookings; admins see all.
// The Clerk userId is always taken from the session, never from the client.
export async function GET(req: NextRequest) {
  try {
    const userId = await requireUser();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await expireStalePending();
    const admin = await isAdmin(userId);
    const rows = admin
      ? await db.select().from(bookings).orderBy(desc(bookings.createdAt))
      : await db
          .select()
          .from(bookings)
          .where(eq(bookings.userId, userId))
          .orderBy(desc(bookings.createdAt));
    return NextResponse.json({ bookings: rows.map(rowToBooking) });
  } catch (e) {
    console.error("bookings GET error", e);
    return NextResponse.json({ error: "Failed to load bookings" }, { status: 500 });
  }
}

// POST /api/bookings — create a pending booking and hold the slot
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      slotDate,
      slotTime,
      customerName,
      phone,
      birthDate,
      birthTime,
      birthPlace,
      question,
    } = body ?? {};

    // Auth: booking creation requires a signed-in Clerk user.
    const userId = await requireUser();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    // ---- validation (server is source of truth) ----
    if (!/^\d{4}-\d{2}-\d{2}$/.test(slotDate ?? ""))
      return NextResponse.json({ error: "Invalid slot date" }, { status: 400 });
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(slotTime ?? ""))
      return NextResponse.json({ error: "Invalid slot time" }, { status: 400 });
    if (!customerName || customerName.trim().length < 2)
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    if (!/^[6-9]\d{9}$/.test(phone ?? ""))
      return NextResponse.json({ error: "Valid 10-digit Indian mobile required" }, { status: 400 });
    if (!birthDate) return NextResponse.json({ error: "Birth date required" }, { status: 400 });
    if (!birthPlace || birthPlace.trim().length < 2)
      return NextResponse.json({ error: "Birth place required" }, { status: 400 });

    // ---- slot availability (server-side, IST) ----
    await expireStalePending();
    const [windowRows, blockedRows] = await Promise.all([getBookingsInWindow(), getAllBlocked()]);
    const status = computeSlotStatus(
      slotDate,
      slotTime,
      windowRows.map((r) => ({
        slotDate: r.slotDate,
        slotTime: r.slotTime,
        status: r.status,
        expiresAt: r.expiresAt,
      })),
      blockedRows.map((r) => ({ slotDate: r.slotDate, slotTime: r.slotTime }))
    );
    if (status !== "available") {
      return NextResponse.json({ error: "Slot is no longer available" }, { status: 409 });
    }

    // Sync the user into the users table (idempotent upsert).
    try {
      const isDevUser =
        isDevAuthEnabled() &&
        (userId === devUserIdForRole("customer") || userId === devUserIdForRole("admin"));
      if (isDevUser) {
        await db
          .insert(users)
          .values({ clerkId: userId, name: customerName.trim(), email: "", phone })
          .onConflictDoUpdate({
            target: users.clerkId,
            set: { name: customerName.trim(), phone },
          });
      } else {
        const client = await clerkClient();
        const cu = await client.users.getUser(userId);
        const email =
          cu.emailAddresses.find((e) => e.id === cu.primaryEmailAddressId)
            ?.emailAddress ?? "";
        const name =
          [cu.firstName, cu.lastName].filter(Boolean).join(" ") ||
          cu.username ||
          customerName.trim();
        await db
          .insert(users)
          .values({ clerkId: userId, name, email, phone })
          .onConflictDoUpdate({
            target: users.clerkId,
            set: { name, email, phone },
          });
      }
    } catch (e) {
      // User sync must never block a booking.
      console.error("user sync failed", e);
    }

    const id = makeBookingId();
    const [row] = await db
      .insert(bookings)
      .values({
        id,
        publicId: makePublicId(),
        userId,
        slotDate,
        slotTime,
        status: "pending",
        customerName: customerName.trim(),
        phone,
        birthDate,
        birthTime: birthTime || "Unknown",
        birthPlace: birthPlace.trim(),
        question: (question ?? "").slice(0, 300),
        amountPaise: PRICE_PAISE,
        expiresAt: new Date(Date.now() + HOLD_MS),
      })
      .returning();

    return NextResponse.json({ booking: rowToBooking(row) }, { status: 201 });
  } catch (e: any) {
    // unique-index race: another request grabbed the slot
    if (e?.code === "23505" || String(e?.message).includes("bookings_active_slot_idx")) {
      return NextResponse.json({ error: "Slot is no longer available" }, { status: 409 });
    }
    console.error("bookings POST error", e);
    return NextResponse.json({ error: "Failed to create booking" }, { status: 500 });
  }
}
