"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { motion } from "framer-motion";
import { Compass, Menu, X } from "lucide-react";
import { UserButton, useAuth } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { cn } from "@/lib/utils";
import { isClerkConfigured } from "@/lib/auth-client";

const links = [
  { href: "/explore", label: "Explore" },
  { href: "/ai-search", label: "AI Search" },
  { href: "/resources", label: "Resources" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

function ClerkAuthActions() {
  const { isSignedIn } = useAuth();

  if (!isSignedIn) {
    return (
      <>
        <Button asChild variant="ghost">
          <Link href="/sign-in">Log in</Link>
        </Button>
        <Button asChild variant="gradient">
          <Link href="/sign-up">Get started</Link>
        </Button>
      </>
    );
  }

  return (
    <>
      <Button asChild variant="outline" size="sm">
        <Link href="/admin">Admin</Link>
      </Button>
      <UserButton />
    </>
  );
}

function DevAuthActions() {
  return (
    <>
      <Button asChild variant="ghost">
        <Link href="/sign-in">Log in</Link>
      </Button>
      <Button asChild variant="gradient">
        <Link href="/dashboard">Open app</Link>
      </Button>
    </>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const clerk = isClerkConfigured();

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="fixed inset-x-0 top-4 z-50 px-4"
    >
      <nav
        className="mx-auto flex max-w-6xl items-center justify-between rounded-2xl border border-white/20 bg-white/70 px-4 py-3 shadow-soft backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/70"
        aria-label="Primary"
      >
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary via-secondary to-accent text-white shadow-glow">
            <Compass className="h-5 w-5" aria-hidden />
          </span>
          <span className="font-display text-lg">Startup Navigator</span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "rounded-lg px-3 py-2 text-sm text-muted-foreground transition hover:bg-accent hover:text-foreground",
                pathname === link.href && "bg-accent text-foreground"
              )}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="hidden items-center gap-2 md:flex">
          <ThemeToggle />
          {clerk ? <ClerkAuthActions /> : <DevAuthActions />}
        </div>

        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X /> : <Menu />}
        </Button>
      </nav>

      {open && (
        <div className="mx-auto mt-2 max-w-6xl rounded-2xl border border-border/60 bg-background/95 p-4 shadow-soft backdrop-blur md:hidden">
          <div className="flex flex-col gap-1">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-3 text-sm hover:bg-accent"
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-2 flex items-center gap-2">
              <ThemeToggle />
              <Button asChild variant="gradient" className="flex-1">
                <Link href="/ai-search">Ask AI</Link>
              </Button>
            </div>
          </div>
        </div>
      )}
    </motion.header>
  );
}
