import type { Metadata } from "next";
import { Navbar } from "@/components/layout/navbar";
import { DashboardView } from "@/components/dashboard/dashboard-view";
import { getSessionUser } from "@/lib/auth";
import { prisma, isDatabaseConfigured, safeDb } from "@/lib/db";
import { redirect } from "next/navigation";
import { isClerkConfigured, isDevBypassAuth } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default async function DashboardPage() {
  const user = await getSessionUser();

  if (!user && isClerkConfigured() && !isDevBypassAuth()) {
    redirect("/sign-in");
  }

  let recentSearches: string[] = [];
  let bookmarks: Array<{ title: string; href: string }> = [];
  let readingHistory: Array<{ title: string; href: string }> = [];

  if (user && isDatabaseConfigured() && user.id !== "dev-user") {
    const searches = await safeDb(
      () =>
        prisma.searchHistory.findMany({
          where: { userId: user.id },
          orderBy: { createdAt: "desc" },
          take: 5,
        }),
      []
    );
    recentSearches = searches.map((s) => s.query);

    const bookmarkRows = await safeDb(
      () =>
        prisma.bookmark.findMany({
          where: { userId: user.id },
          include: { article: true, resource: true },
          take: 5,
          orderBy: { createdAt: "desc" },
        }),
      []
    );
    bookmarks = bookmarkRows.map((b) => ({
      title: b.article?.title ?? b.resource?.title ?? "Saved item",
      href: b.article
        ? `/explore/${b.article.slug}`
        : `/resources/${b.resource?.slug}`,
    }));

    const reads = await safeDb(
      () =>
        prisma.readingHistory.findMany({
          where: { userId: user.id },
          include: { article: true },
          take: 5,
          orderBy: { updatedAt: "desc" },
        }),
      []
    );
    readingHistory = reads.map((r) => ({
      title: r.article.title,
      href: `/explore/${r.article.slug}`,
    }));
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <DashboardView
        userName={user?.name?.split(" ")[0] ?? "Founder"}
        recentSearches={recentSearches}
        bookmarks={bookmarks}
        readingHistory={readingHistory}
      />
    </div>
  );
}
