import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { DEV_COOKIE_NAME, isDevAuthEnabled, parseDevRole } from "@/lib/dev-auth";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!isDevAuthEnabled()) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const store = await cookies();
  const role = parseDevRole(store.get(DEV_COOKIE_NAME)?.value);
  return NextResponse.json({ role });
}

export async function POST(req: NextRequest) {
  if (!isDevAuthEnabled()) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  try {
    const body = await req.json();
    const role = parseDevRole(body?.role);
    if (!role) {
      return NextResponse.json({ error: "Invalid role" }, { status: 400 });
    }
    const res = NextResponse.json({ ok: true, role });
    res.cookies.set(DEV_COOKIE_NAME, role, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}

export async function DELETE() {
  if (!isDevAuthEnabled()) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(DEV_COOKIE_NAME);
  return res;
}
