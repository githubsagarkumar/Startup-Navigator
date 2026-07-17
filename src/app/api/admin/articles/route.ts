import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser, isAdmin, isDevBypassAuth } from "@/lib/auth";
import { prisma, isDatabaseConfigured } from "@/lib/db";
import { indexArticleDocument } from "@/lib/ai/rag";
import { slugify } from "@/lib/utils";

async function assertAdmin() {
  const user = await getSessionUser();
  if (!user) throw new Error("Unauthorized");
  if (!isAdmin(user) && !isDevBypassAuth()) throw new Error("Forbidden");
  return user;
}

const createSchema = z.object({
  title: z.string().min(3),
  slug: z.string().optional(),
  excerpt: z.string().min(10),
  content: z.string().min(20),
  categorySlug: z.string(),
  readTime: z.number().optional(),
});

export async function POST(req: Request) {
  try {
    await assertAdmin();
    const body = createSchema.parse(await req.json());
    const slug = body.slug || slugify(body.title);

    if (!isDatabaseConfigured()) {
      return NextResponse.json({
        article: {
          title: body.title,
          slug,
          excerpt: body.excerpt,
          content: body.content,
          categorySlug: body.categorySlug,
          featured: false,
          readTime: body.readTime ?? 8,
        },
        warning: "Database not configured — returned ephemeral article",
      });
    }

    const category = await prisma.category.findUnique({
      where: { slug: body.categorySlug },
    });
    if (!category) {
      return NextResponse.json({ error: "Category not found" }, { status: 400 });
    }

    const article = await prisma.article.create({
      data: {
        title: body.title,
        slug,
        excerpt: body.excerpt,
        content: body.content,
        categoryId: category.id,
        readTime: body.readTime ?? 8,
      },
      include: { category: true },
    });

    await indexArticleDocument({
      title: article.title,
      content: article.content,
      articleId: article.id,
      categoryId: category.id,
      sourceUrl: `/explore/${article.slug}`,
    });

    return NextResponse.json({
      article: {
        title: article.title,
        slug: article.slug,
        excerpt: article.excerpt,
        content: article.content,
        categorySlug: article.category.slug,
        featured: article.featured,
        readTime: article.readTime,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed";
    const status = message === "Unauthorized" ? 401 : message === "Forbidden" ? 403 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}

export async function DELETE(req: Request) {
  try {
    await assertAdmin();
    const slug = new URL(req.url).searchParams.get("slug");
    if (!slug) {
      return NextResponse.json({ error: "Missing slug" }, { status: 400 });
    }

    if (!isDatabaseConfigured()) {
      return NextResponse.json({ ok: true, warning: "DB offline — UI-only delete" });
    }

    await prisma.article.delete({ where: { slug } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
