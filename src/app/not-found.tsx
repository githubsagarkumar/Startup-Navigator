import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-gradient-to-br from-primary/10 via-background to-accent/10 px-4 text-center">
      <p className="text-sm font-medium text-primary">404</p>
      <h1 className="font-display text-4xl font-semibold">Page not found</h1>
      <p className="max-w-md text-muted-foreground">
        That route doesn&apos;t exist. Try AI Search or explore startup topics.
      </p>
      <div className="flex gap-3">
        <Button asChild variant="gradient">
          <Link href="/">Go home</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/ai-search">Ask AI</Link>
        </Button>
      </div>
    </div>
  );
}
