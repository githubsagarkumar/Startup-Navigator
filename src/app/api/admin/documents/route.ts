import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser, isAdmin, isDevBypassAuth } from "@/lib/auth";
import { prisma, isDatabaseConfigured } from "@/lib/db";
import { chunkText, embedText, isGeminiConfigured } from "@/lib/ai/rag";

async function assertAdmin() {
  const user = await getSessionUser();
  if (!user) throw new Error("Unauthorized");
  if (!isAdmin(user) && !isDevBypassAuth()) throw new Error("Forbidden");
}

const schema = z.object({
  title: z.string().min(2),
  content: z.string().min(20),
});

export async function POST(req: Request) {
  try {
    await assertAdmin();
    const body = schema.parse(await req.json());

    if (!isDatabaseConfigured()) {
      return NextResponse.json({
        ok: true,
        warning: "Database not configured — document accepted in memory only",
      });
    }

    const doc = await prisma.document.create({
      data: {
        title: body.title,
        sourceType: "manual",
      },
    });

    const chunks = await chunkText(body.content);
    for (let i = 0; i < chunks.length; i++) {
      const content = chunks[i];
      if (isGeminiConfigured()) {
        try {
          const embedding = await embedText(content);
          const vector = `[${embedding.join(",")}]`;
          await prisma.$executeRawUnsafe(
            `
            INSERT INTO "DocumentChunk" (id, "documentId", content, "chunkIndex", "tokenCount", embedding, "createdAt")
            VALUES ($1, $2, $3, $4, $5, $6::vector, NOW())
            `,
            crypto.randomUUID().replace(/-/g, "").slice(0, 25),
            doc.id,
            content,
            i,
            Math.ceil(content.length / 4),
            vector
          );
          continue;
        } catch (e) {
          console.error(e);
        }
      }

      await prisma.documentChunk.create({
        data: {
          documentId: doc.id,
          content,
          chunkIndex: i,
          tokenCount: Math.ceil(content.length / 4),
        },
      });
    }

    return NextResponse.json({ ok: true, documentId: doc.id, chunks: chunks.length });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
