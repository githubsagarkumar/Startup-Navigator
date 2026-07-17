import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser, isAdmin, isDevBypassAuth } from "@/lib/auth";
import { prisma, isDatabaseConfigured } from "@/lib/db";
import { slugify } from "@/lib/utils";

async function assertAdmin() {
  const user = await getSessionUser();
  if (!user) throw new Error("Unauthorized");
  if (!isAdmin(user) && !isDevBypassAuth()) throw new Error("Forbidden");
}

const schema = z.object({
  title: z.string().min(3),
  slug: z.string().optional(),
  description: z.string().min(10),
  type: z.enum([
    "PDF",
    "TEMPLATE",
    "CHECKLIST",
    "LINK",
    "POLICY",
    "PITCH_DECK",
    "LEGAL",
    "BUSINESS_PLAN",
  ]),
  categorySlug: z.string(),
  externalUrl: z.string().optional(),
  tags: z.array(z.string()).default([]),
});

export async function POST(req: Request) {
  try {
    await assertAdmin();
    const body = schema.parse(await req.json());
    const slug = body.slug || slugify(body.title);

    if (!isDatabaseConfigured()) {
      return NextResponse.json({
        resource: {
          title: body.title,
          slug,
          description: body.description,
          type: body.type,
          categorySlug: body.categorySlug,
          externalUrl: body.externalUrl,
          tags: body.tags,
          featured: false,
        },
      });
    }

    const category = await prisma.category.findUnique({
      where: { slug: body.categorySlug },
    });

    const resource = await prisma.resource.create({
      data: {
        title: body.title,
        slug,
        description: body.description,
        type: body.type,
        externalUrl: body.externalUrl,
        tags: body.tags,
        categoryId: category?.id,
      },
      include: { category: true },
    });

    return NextResponse.json({
      resource: {
        title: resource.title,
        slug: resource.slug,
        description: resource.description,
        type: resource.type,
        categorySlug: resource.category?.slug ?? body.categorySlug,
        externalUrl: resource.externalUrl ?? undefined,
        tags: resource.tags,
        featured: resource.featured,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed";
    return NextResponse.json({ error: message }, { status: 500 });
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
      return NextResponse.json({ ok: true });
    }
    await prisma.resource.delete({ where: { slug } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
