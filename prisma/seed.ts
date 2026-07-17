import { PrismaClient, ResourceType, Role } from "@prisma/client";
import { ARTICLES, CATEGORIES, RESOURCES } from "../src/content/seed-data";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Startup Navigator…");

  // Enable pgvector when possible
  try {
    await prisma.$executeRawUnsafe(`CREATE EXTENSION IF NOT EXISTS vector`);
  } catch (e) {
    console.warn("Could not enable pgvector extension:", e);
  }

  for (const category of CATEGORIES) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: {
        name: category.name,
        description: category.description,
        icon: category.icon,
        color: category.color,
        order: category.order,
      },
      create: category,
    });
  }

  const categoryRows = await prisma.category.findMany();
  const categoryBySlug = Object.fromEntries(categoryRows.map((c) => [c.slug, c]));

  for (const article of ARTICLES) {
    const category = categoryBySlug[article.categorySlug];
    if (!category) continue;

    const saved = await prisma.article.upsert({
      where: { slug: article.slug },
      update: {
        title: article.title,
        excerpt: article.excerpt,
        content: article.content,
        featured: Boolean(article.featured),
        readTime: article.readTime,
        categoryId: category.id,
        seoTitle: article.title,
        seoDescription: article.excerpt,
      },
      create: {
        title: article.title,
        slug: article.slug,
        excerpt: article.excerpt,
        content: article.content,
        featured: Boolean(article.featured),
        readTime: article.readTime,
        categoryId: category.id,
        seoTitle: article.title,
        seoDescription: article.excerpt,
      },
    });

    const existingDoc = await prisma.document.findFirst({
      where: { articleId: saved.id },
    });

    if (!existingDoc) {
      const doc = await prisma.document.create({
        data: {
          title: saved.title,
          sourceType: "article",
          sourceUrl: `/explore/${saved.slug}`,
          articleId: saved.id,
          categoryId: category.id,
        },
      });

      const splitter = new RecursiveCharacterTextSplitter({
        chunkSize: 1000,
        chunkOverlap: 150,
      });
      const chunks = await splitter.splitText(article.content);

      for (let i = 0; i < chunks.length; i++) {
        await prisma.documentChunk.create({
          data: {
            documentId: doc.id,
            content: chunks[i],
            chunkIndex: i,
            tokenCount: Math.ceil(chunks[i].length / 4),
          },
        });
      }
    }
  }

  for (const resource of RESOURCES) {
    const category = categoryBySlug[resource.categorySlug];
    await prisma.resource.upsert({
      where: { slug: resource.slug },
      update: {
        title: resource.title,
        description: resource.description,
        type: resource.type as ResourceType,
        externalUrl: resource.externalUrl,
        tags: resource.tags,
        featured: Boolean(resource.featured),
        categoryId: category?.id,
      },
      create: {
        title: resource.title,
        slug: resource.slug,
        description: resource.description,
        type: resource.type as ResourceType,
        externalUrl: resource.externalUrl,
        tags: resource.tags,
        featured: Boolean(resource.featured),
        categoryId: category?.id,
      },
    });
  }

  // Demo admin user row (linked after Clerk sync)
  await prisma.user.upsert({
    where: { email: "admin@startupnavigator.app" },
    update: { role: Role.ADMIN, name: "Platform Admin" },
    create: {
      clerkId: "seed_admin_clerk",
      email: "admin@startupnavigator.app",
      name: "Platform Admin",
      role: Role.ADMIN,
    },
  });

  await prisma.user.upsert({
    where: { email: "founder@startupnavigator.app" },
    update: { role: Role.USER, name: "Test Founder" },
    create: {
      clerkId: "seed_user_clerk",
      email: "founder@startupnavigator.app",
      name: "Test Founder",
      role: Role.USER,
    },
  });

  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
