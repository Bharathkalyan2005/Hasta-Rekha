import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { bookings } from "@/db/schema";
import { expireStalePending, rowToBooking } from "@/lib/server";
import { notifyOwner } from "@/lib/notify";
import { isAdmin, requireUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

// POST /api/bookings/[id]/pay
// PROTOTYPE: simulates Razorpay checkout success + signature verification.
// In production this is replaced by Razorpay order creation + webhook verification.
export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const userId = await requireUser();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await expireStalePending();
    const [row] = await db.select().from(bookings).where(eq(bookings.id, id));
    if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (row.userId !== userId && !(await isAdmin(userId))) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (row.status === "confirmed") {
      // Safe to call again — notifyOwner claims atomically, so no double-send.
      await notifyOwner(rowToBooking(row));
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
      .where(eq(bookings.id, id))
      .returning();

    // Email the astrologer once (atomic claim inside notifyOwner).
    // Never throws — a notification failure must not fail the payment.
    await notifyOwner(rowToBooking(updated));

    return NextResponse.json({ booking: rowToBooking(updated) });
  } catch (e) {
    console.error("pay error", e);
    return NextResponse.json({ error: "Payment verification failed" }, { status: 500 });
  }
}
