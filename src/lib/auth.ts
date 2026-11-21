// Server-side auth helpers. Never import this from client components —
// it uses Clerk's server API and ADMIN_EMAILS must stay server-only.
import { auth, clerkClient } from "@clerk/nextjs/server";

// Returns the Clerk userId for the current request, or null when signed out.
export async function getUserId(): Promise<string | null> {
  const { userId } = await auth();
  return userId;
}

function adminEmails(): string[] {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

// True when the user's primary email is verified and listed in ADMIN_EMAILS.
export async function isAdmin(userId?: string | null): Promise<boolean> {
  const uid = userId ?? (await getUserId());
  if (!uid) return false;
  const allowed = adminEmails();
  if (allowed.length === 0) return false;
  try {
    const client = await clerkClient();
    const user = await client.users.getUser(uid);
    const primary = user.emailAddresses.find(
      (e) => e.id === user.primaryEmailAddressId
    );
    if (!primary) return false;
    const verified =
      primary.verification?.status === "verified" ||
      // some Clerk plans mark verification differently; fall back to the
      // user's own email_verified flag when present
      (user as any).emailVerified === true;
    return verified && allowed.includes(primary.emailAddress.toLowerCase());
  } catch {
    return false;
  }
}

// For route handlers: returns the userId or null (caller responds 401).
export async function requireUser(): Promise<string | null> {
  return getUserId();
}

// For route handlers: returns the userId when admin, null otherwise (caller responds 403).
export async function requireAdmin(): Promise<string | null> {
  const uid = await getUserId();
  if (!uid) return null;
  return (await isAdmin(uid)) ? uid : null;
}
