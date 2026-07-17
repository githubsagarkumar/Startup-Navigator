import Link from "next/link";
import { SignUp } from "@clerk/nextjs";
import { isClerkConfigured } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function SignUpPage() {
  if (!isClerkConfigured()) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-secondary/10 via-background to-primary/10 px-4">
        <Card className="w-full max-w-md shadow-glow">
          <CardHeader>
            <CardTitle>Create account</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-muted-foreground">
            <p>
              Configure Clerk to enable signup, email verification, forgot
              password, Google Login, and GitHub Login.
            </p>
            <Button asChild variant="gradient" className="w-full">
              <Link href="/dashboard">Continue as demo user</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-secondary/10 via-background to-primary/10 px-4 py-16">
      <SignUp
        appearance={{
          elements: {
            card: "rounded-2xl shadow-glow",
          },
        }}
      />
    </div>
  );
}
