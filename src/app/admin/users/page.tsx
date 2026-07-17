import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { prisma, isDatabaseConfigured, safeDb } from "@/lib/db";

export default async function AdminUsersPage() {
  const users = await safeDb(
    () =>
      prisma.user.findMany({
        orderBy: { createdAt: "desc" },
        take: 50,
      }),
    []
  );

  const demoUsers = [
    {
      id: "1",
      name: "Platform Admin",
      email: "admin@startupnavigator.app",
      role: "ADMIN",
    },
    {
      id: "2",
      name: "Test Founder",
      email: "founder@startupnavigator.app",
      role: "USER",
    },
  ];

  const list = users.length
    ? users
    : demoUsers.map((u) => ({ ...u, imageUrl: null }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold">Users</h1>
        <p className="mt-2 text-muted-foreground">
          Role-based access synced from Clerk public metadata.
          {!isDatabaseConfigured() && " Showing seed/demo users (DB offline)."}
        </p>
      </div>
      <div className="grid gap-3">
        {list.map((user) => (
          <Card key={user.id}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-base">{user.name ?? "Unnamed"}</CardTitle>
              <Badge variant={user.role === "ADMIN" ? "default" : "secondary"}>
                {user.role}
              </Badge>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              {user.email}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
