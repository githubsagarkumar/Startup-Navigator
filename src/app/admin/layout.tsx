import { redirect } from "next/navigation";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { getSessionUser, isAdmin, isClerkConfigured, isDevBypassAuth } from "@/lib/auth";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();

  if (!user && isClerkConfigured() && !isDevBypassAuth()) {
    redirect("/sign-in");
  }

  if (user && !isAdmin(user) && isClerkConfigured()) {
    redirect("/dashboard");
  }

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <AdminSidebar />
      <div className="flex-1 p-6 lg:p-10">{children}</div>
    </div>
  );
}
