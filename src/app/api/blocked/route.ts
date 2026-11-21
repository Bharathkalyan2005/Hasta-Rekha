import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { blockedSlots } from "@/db/schema";
import { rowToBlocked } from "@/lib/server";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const rows = await db.select().from(blockedSlots);
    return NextResponse.json({ blocked: rows.map(rowToBlocked) });
  } catch (e) {
    console.error("blocked GET error", e);
    return NextResponse.json({ error: "Failed to load blocked slots" }, { status: 500 });
  }
}

// POST /api/blocked { slotDate, slotTime, reason? }
export async function POST(req: NextRequest) {
  try {
    const adminId = await requireAdmin();
    if (!adminId) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const { slotDate, slotTime, reason } = await req.json();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(slotDate ?? ""))
      return NextResponse.json({ error: "Invalid date" }, { status: 400 });
    if (!slotTime || (slotTime !== "all" && !/^([01]\d|2[0-3]):[0-5]\d$/.test(slotTime)))
      return NextResponse.json({ error: "Invalid time" }, { status: 400 });

    const id = `BLK-${Date.now().toString(36)}-${Math.floor(Math.random() * 999)}`;
    const [row] = await db
      .insert(blockedSlots)
      .values({ id, slotDate, slotTime, reason: reason ?? "" })
      .returning();
    return NextResponse.json({ blocked: rowToBlocked(row) }, { status: 201 });
  } catch (e) {
    console.error("blocked POST error", e);
    return NextResponse.json({ error: "Failed to block slot" }, { status: 500 });
  }
}

// DELETE /api/blocked?slotDate=YYYY-MM-DD&slotTime=HH:mm|all
export async function DELETE(req: NextRequest) {
  try {
    const adminId = await requireAdmin();
    if (!adminId) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const slotDate = req.nextUrl.searchParams.get("slotDate");
    const slotTime = req.nextUrl.searchParams.get("slotTime");
    if (!slotDate || !slotTime)
      return NextResponse.json({ error: "slotDate and slotTime required" }, { status: 400 });
    await db
      .delete(blockedSlots)
      .where(and(eq(blockedSlots.slotDate, slotDate), eq(blockedSlots.slotTime, slotTime)));
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("blocked DELETE error", e);
    return NextResponse.json({ error: "Failed to unblock slot" }, { status: 500 });
  }
}
