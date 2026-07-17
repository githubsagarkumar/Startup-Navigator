import type { MetadataRoute } from "next";
import { ARTICLES } from "@/content/seed-data";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const staticRoutes = [
    "",
    "/explore",
    "/resources",
    "/ai-search",
    "/about",
    "/contact",
    "/dashboard",
  ].map((path) => ({
    url: `${base}${path}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : 0.7,
  }));

  const articles = ARTICLES.map((article) => ({
    url: `${base}/explore/${article.slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  return [...staticRoutes, ...articles];
}
