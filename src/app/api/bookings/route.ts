import { NextRequest, NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { bookings } from "@/db/schema";
import {
  HOLD_MS,
  PRICE_PAISE,
  computeSlotStatus,
  istDateStr,
  istNow,
} from "@/lib/bookings";
import {
  expireStalePending,
  getAllBlocked,
  getBookingsInWindow,
  makeBookingId,
  rowToBooking,
} from "@/lib/server";

export const dynamic = "force-dynamic";

// GET /api/bookings?userId=xxx — list bookings (all for admin, filtered for demo user)
export async function GET(req: NextRequest) {
  try {
    await expireStalePending();
    const userId = req.nextUrl.searchParams.get("userId");
    const rows = userId
      ? await db.select().from(bookings).where(eq(bookings.userId, userId)).orderBy(desc(bookings.createdAt))
      : await db.select().from(bookings).orderBy(desc(bookings.createdAt));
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
      userId,
    } = body ?? {};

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

    const id = makeBookingId();
    const [row] = await db
      .insert(bookings)
      .values({
        id,
        userId: typeof userId === "string" && userId ? userId : "demo-user",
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
