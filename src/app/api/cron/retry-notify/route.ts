import { NextRequest, NextResponse } from "next/server";
import { retryFailedNotifications } from "@/lib/notify";

export const dynamic = "force-dynamic";

// GET|POST /api/cron/retry-notify
// Retries owner email notifications for confirmed bookings (<24h old)
// where owner_notified_at is still null. Secured with CRON_SECRET.
async function handler(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "CRON_SECRET not configured" }, { status: 503 });
  }
  const auth = req.headers.get("authorization");
  if (auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const result = await retryFailedNotifications();
    return NextResponse.json({ ok: true, ...result });
  } catch (e) {
    console.error("retry-notify error", e);
    return NextResponse.json({ error: "Retry failed" }, { status: 500 });
  }
}

export const GET = handler;
export const POST = handler;
