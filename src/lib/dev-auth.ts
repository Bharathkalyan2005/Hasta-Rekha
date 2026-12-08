// Development-only localhost login helpers.
// Strictly inactive outside NODE_ENV === "development".

export const DEV_COOKIE_NAME = "hr_dev_role";

export type DevRole = "customer" | "admin";

export function isDevAuthEnabled(): boolean {
  return process.env.NODE_ENV === "development";
}

export function parseDevRole(value: string | undefined | null): DevRole | null {
  return value === "customer" || value === "admin" ? value : null;
}

export function devUserIdForRole(role: DevRole): string {
  return role === "admin" ? "user_dev_admin" : "user_dev_customer";
}
