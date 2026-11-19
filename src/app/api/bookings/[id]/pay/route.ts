import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { bookings } from "@/db/schema";
import { expireStalePending, rowToBooking } from "@/lib/server";

export const dynamic = "force-dynamic";

// POST /api/bookings/[id]/pay
// PROTOTYPE: simulates Razorpay checkout success + signature verification.
// In production this is replaced by Razorpay order creation + webhook verification.
export async function POST(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await expireStalePending();
    const [row] = await db.select().from(bookings).where(eq(bookings.id, params.id));
    if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });

    if (row.status === "confirmed") {
      return NextResponse.json({ booking: rowToBooking(row) });
    }
    if (row.status !== "pending") {
      return NextResponse.json({ error: "Booking is no longer payable" }, { status: 409 });
    }
    if (row.expiresAt && row.expiresAt.getTime() <= Date.now()) {
      return NextResponse.json({ error: "Payment hold expired" }, { status: 410 });
    }

    const [updated] = await db
      .update(bookings)
      .set({
        status: "confirmed",
        razorpayOrderId: `order_demo_${row.id}`,
        razorpayPaymentId: `pay_demo_${Date.now().toString(36)}`,
      })
      .where(eq(bookings.id, params.id))
      .returning();

    return NextResponse.json({ booking: rowToBooking(updated) });
  } catch (e) {
    console.error("pay error", e);
    return NextResponse.json({ error: "Payment verification failed" }, { status: 500 });
  }
}
