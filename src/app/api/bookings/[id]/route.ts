import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { bookings } from "@/db/schema";
import { expireStalePending, rowToBooking } from "@/lib/server";

export const dynamic = "force-dynamic";

// GET /api/bookings/[id]
export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await expireStalePending();
    const [row] = await db.select().from(bookings).where(eq(bookings.id, params.id));
    if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ booking: rowToBooking(row) });
  } catch (e) {
    console.error("booking GET error", e);
    return NextResponse.json({ error: "Failed to load booking" }, { status: 500 });
  }
}

// PATCH /api/bookings/[id] — admin status updates (completed / missed / cancelled)
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { status } = await req.json();
    const allowed = ["completed", "missed", "cancelled"] as const;
    if (!allowed.includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }
    const [row] = await db
      .update(bookings)
      .set({ status })
      .where(eq(bookings.id, params.id))
      .returning();
    if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ booking: rowToBooking(row) });
  } catch (e) {
    console.error("booking PATCH error", e);
    return NextResponse.json({ error: "Failed to update booking" }, { status: 500 });
  }
}
