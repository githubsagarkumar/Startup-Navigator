import {
  ARTICLES,
  CATEGORIES,
  RESOURCES,
  type SeedArticle,
  type SeedCategory,
  type SeedResource,
} from "@/content/seed-data";
import { prisma, isDatabaseConfigured, safeDb } from "@/lib/db";

export async function getCategories(): Promise<SeedCategory[]> {
  if (!isDatabaseConfigured()) return CATEGORIES;
  const rows = await safeDb(
    () =>
      prisma.category.findMany({
        orderBy: { order: "asc" },
      }),
    []
  );
  if (!rows.length) return CATEGORIES;
  return rows.map((c) => ({
    name: c.name,
    slug: c.slug,
    description: c.description,
    icon: c.icon,
    color: c.color,
    order: c.order,
  }));
}

export async function getArticles(options?: {
  featured?: boolean;
  categorySlug?: string;
  query?: string;
}): Promise<SeedArticle[]> {
  if (!isDatabaseConfigured()) {
    let list = [...ARTICLES];
    if (options?.featured) list = list.filter((a) => a.featured);
    if (options?.categorySlug)
      list = list.filter((a) => a.categorySlug === options.categorySlug);
    if (options?.query) {
      const q = options.query.toLowerCase();
      list = list.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.excerpt.toLowerCase().includes(q)
      );
    }
    return list;
  }

  const rows = await safeDb(
    () =>
      prisma.article.findMany({
        where: {
          published: true,
          ...(options?.featured ? { featured: true } : {}),
          ...(options?.categorySlug
            ? { category: { slug: options.categorySlug } }
            : {}),
          ...(options?.query
            ? {
                OR: [
                  { title: { contains: options.query, mode: "insensitive" } },
                  { excerpt: { contains: options.query, mode: "insensitive" } },
                ],
              }
            : {}),
        },
        include: { category: true },
        orderBy: { updatedAt: "desc" },
      }),
    []
  );

  if (!rows.length) return getArticlesStatic(options);

  return rows.map((a) => ({
    title: a.title,
    slug: a.slug,
    excerpt: a.excerpt,
    content: a.content,
    categorySlug: a.category.slug,
    featured: a.featured,
    readTime: a.readTime,
  }));
}

function getArticlesStatic(options?: {
  featured?: boolean;
  categorySlug?: string;
  query?: string;
}) {
  let list = [...ARTICLES];
  if (options?.featured) list = list.filter((a) => a.featured);
  if (options?.categorySlug)
    list = list.filter((a) => a.categorySlug === options.categorySlug);
  if (options?.query) {
    const q = options.query.toLowerCase();
    list = list.filter(
      (a) =>
        a.title.toLowerCase().includes(q) || a.excerpt.toLowerCase().includes(q)
    );
  }
  return list;
}

export async function getArticleBySlug(slug: string) {
  const articles = await getArticles();
  return articles.find((a) => a.slug === slug) ?? null;
}

export async function getResources(options?: {
  type?: string;
  query?: string;
  categorySlug?: string;
}): Promise<SeedResource[]> {
  if (!isDatabaseConfigured()) {
    let list = [...RESOURCES];
    if (options?.type) list = list.filter((r) => r.type === options.type);
    if (options?.categorySlug)
      list = list.filter((r) => r.categorySlug === options.categorySlug);
    if (options?.query) {
      const q = options.query.toLowerCase();
      list = list.filter(
        (r) =>
          r.title.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q) ||
          r.tags.some((t) => t.includes(q))
      );
    }
    return list;
  }

  const rows = await safeDb(
    () =>
      prisma.resource.findMany({
        where: {
          ...(options?.type ? { type: options.type as never } : {}),
          ...(options?.categorySlug
            ? { category: { slug: options.categorySlug } }
            : {}),
          ...(options?.query
            ? {
                OR: [
                  { title: { contains: options.query, mode: "insensitive" } },
                  {
                    description: {
                      contains: options.query,
                      mode: "insensitive",
                    },
                  },
                ],
              }
            : {}),
        },
        include: { category: true },
        orderBy: { createdAt: "desc" },
      }),
    []
  );

  if (!rows.length) return RESOURCES;

  return rows.map((r) => ({
    title: r.title,
    slug: r.slug,
    description: r.description,
    type: r.type,
    categorySlug: r.category?.slug ?? "funding",
    externalUrl: r.externalUrl ?? undefined,
    tags: r.tags,
    featured: r.featured,
  }));
}

export async function getResourceBySlug(slug: string) {
  const resources = await getResources();
  return resources.find((r) => r.slug === slug) ?? null;
}
