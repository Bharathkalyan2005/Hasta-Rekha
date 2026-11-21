import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";

// Server-side admin gate — runs on every /admin request.
// Non-admins are redirected home; the API routes independently return 403.
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const adminId = await requireAdmin();
  if (!adminId) redirect("/");
  return <>{children}</>;
}
