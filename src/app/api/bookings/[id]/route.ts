import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { bookings } from "@/db/schema";
import { expireStalePending, rowToBooking } from "@/lib/server";
import { isAdmin, requireAdmin, requireUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

// GET /api/bookings/[id] — owner or admin only
export async function GET(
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
    return NextResponse.json({ booking: rowToBooking(row) });
  } catch (e) {
    console.error("booking GET error", e);
    return NextResponse.json({ error: "Failed to load booking" }, { status: 500 });
  }
}

// PATCH /api/bookings/[id] — admin status updates (completed / missed / cancelled)
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const adminId = await requireAdmin();
    if (!adminId) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const { status } = await req.json();
    const allowed = ["completed", "missed", "cancelled"] as const;
    if (!allowed.includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }
    const [row] = await db
      .update(bookings)
      .set({ status })
      .where(eq(bookings.id, id))
      .returning();
    if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ booking: rowToBooking(row) });
  } catch (e) {
    console.error("booking PATCH error", e);
    return NextResponse.json({ error: "Failed to update booking" }, { status: 500 });
  }
}
