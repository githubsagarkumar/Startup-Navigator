import Link from "next/link";
import { SignIn } from "@clerk/nextjs";
import { isClerkConfigured } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function SignInPage() {
  if (!isClerkConfigured()) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-primary/10 via-background to-accent/10 px-4">
        <Card className="w-full max-w-md shadow-glow">
          <CardHeader>
            <CardTitle>Sign in</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-muted-foreground">
            <p>
              Clerk is not configured yet. Add your publishable and secret keys
              to enable Google/GitHub OAuth, email verification, and password
              reset.
            </p>
            <p>
              Dev bypass is enabled — continue to the dashboard as a demo admin.
            </p>
            <Button asChild variant="gradient" className="w-full">
              <Link href="/dashboard">Continue as demo user</Link>
            </Button>
            <Button asChild variant="outline" className="w-full">
              <Link href="/">Back home</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-primary/10 via-background to-accent/10 px-4 py-16">
      <SignIn
        appearance={{
          elements: {
            card: "rounded-2xl shadow-glow",
          },
        }}
      />
    </div>
  );
}
