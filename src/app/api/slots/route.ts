import { NextResponse } from "next/server";
import { getSlotStatusMap } from "@/lib/server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const statuses = await getSlotStatusMap();
    return NextResponse.json({ statuses });
  } catch (e) {
    console.error("slots error", e);
    return NextResponse.json({ error: "Failed to load slots" }, { status: 500 });
  }
}
