import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/layout/navbar";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getSessionUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Profile",
};

export default async function ProfilePage() {
  const user = await getSessionUser();

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="mx-auto max-w-2xl px-4 pb-16 pt-28">
        <h1 className="font-display text-3xl font-semibold">Profile</h1>
        <p className="mt-2 text-muted-foreground">
          Manage preferences and account details.
        </p>

        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Account</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p>
              <span className="text-muted-foreground">Name:</span>{" "}
              {user?.name ?? "Demo Founder"}
            </p>
            <p>
              <span className="text-muted-foreground">Email:</span>{" "}
              {user?.email ?? "founder@startupnavigator.dev"}
            </p>
            <p>
              <span className="text-muted-foreground">Role:</span>{" "}
              {user?.role ?? "USER"}
            </p>
            <div className="flex items-center justify-between rounded-xl border border-border/60 px-3 py-2">
              <span>Dark mode</span>
              <ThemeToggle />
            </div>
            <Button asChild variant="outline">
              <Link href="/dashboard">Back to dashboard</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
