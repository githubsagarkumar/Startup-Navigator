import Link from "next/link";
import { Compass } from "lucide-react";

const footerLinks = {
  Product: [
    { href: "/explore", label: "Explore" },
    { href: "/ai-search", label: "AI Search" },
    { href: "/resources", label: "Resources" },
    { href: "/dashboard", label: "Dashboard" },
  ],
  Company: [
    { href: "/about", label: "About" },
    { href: "/contact", label: "Contact" },
    { href: "/sign-in", label: "Login" },
  ],
  Topics: [
    { href: "/explore/company-registration", label: "Registration" },
    { href: "/explore/funding", label: "Funding" },
    { href: "/explore/startup-india", label: "Startup India" },
    { href: "/explore/pitch-deck", label: "Pitch Deck" },
  ],
};

export function Footer() {
  return (
    <footer className="border-t border-border/60 bg-slate-50/80 dark:bg-slate-950/50">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:grid-cols-4">
        <div className="space-y-4">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary via-secondary to-accent text-white">
              <Compass className="h-5 w-5" />
            </span>
            Startup Navigator
          </Link>
          <p className="text-sm text-muted-foreground">
            Comprehensive AI-powered guidance for launching and scaling startups
            in India.
          </p>
        </div>
        {Object.entries(footerLinks).map(([title, items]) => (
          <div key={title}>
            <h3 className="mb-3 text-sm font-semibold">{title}</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {items.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="hover:text-foreground">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-border/60 py-6 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Startup Navigator. Built for founders.
      </div>
    </footer>
  );
}
