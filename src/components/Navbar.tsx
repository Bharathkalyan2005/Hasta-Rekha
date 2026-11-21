import { isAdmin } from "@/lib/auth";
import NavbarClient from "./NavbarClient";

// Server component: resolves admin status once per request and passes it
// to the client navbar. ADMIN_EMAILS never reaches the client bundle.
export default async function Navbar() {
  const admin = await isAdmin();
  return <NavbarClient isAdmin={admin} />;
}
