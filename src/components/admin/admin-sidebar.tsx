"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  FileText,
  FolderTree,
  LayoutDashboard,
  Library,
  Users,
  Database,
} from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/articles", label: "Articles", icon: BookOpen },
  { href: "/admin/resources", label: "Resources", icon: Library },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/documents", label: "AI Documents", icon: Database },
  { href: "/admin/users", label: "Users", icon: Users },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-full border-b border-border/60 bg-card/70 p-4 backdrop-blur lg:w-64 lg:border-b-0 lg:border-r">
      <Link href="/" className="mb-6 flex items-center gap-2 font-semibold">
        <FileText className="h-5 w-5 text-primary" />
        Admin Panel
      </Link>
      <nav className="flex gap-1 overflow-x-auto lg:flex-col" aria-label="Admin">
        {links.map((link) => {
          const active =
            link.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm whitespace-nowrap hover:bg-accent",
                active && "bg-accent font-medium"
              )}
            >
              <link.icon className="h-4 w-4" />
              {link.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
