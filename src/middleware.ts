import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { DEV_COOKIE_NAME, isDevAuthEnabled, parseDevRole } from "@/lib/dev-auth";

// Public routes — everything else requires a signed-in Clerk user.
const isPublicRoute = createRouteMatcher([
  "/",
  "/terms",
  "/privacy",
  "/refund-policy",
  "/contact",
  "/sign-in(.*)",
  "/sign-up(.*)",
  "/book", // slot browsing is public; booking/payment mutations are guarded server-side
  "/api/slots",
  "/api/blocked", // GET is public; POST/DELETE are admin-guarded in the route handler
  "/api/dev-login", // returns 404 outside development
  "/api/cron(.*)", // protected by CRON_SECRET, not by user session
  "/api/webhooks(.*)", // Razorpay webhooks verify their own signature
]);

export default clerkMiddleware(async (auth, req) => {
  if (!isPublicRoute(req)) {
    const devSignedIn =
      isDevAuthEnabled() &&
      parseDevRole(req.cookies.get(DEV_COOKIE_NAME)?.value) !== null;
    if (!devSignedIn) {
      await auth.protect();
    }
  }
  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!_next|.*\\..*).*)", "/(api|trpc)(.*)"],
};
