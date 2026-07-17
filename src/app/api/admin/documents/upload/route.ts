import { NextResponse } from "next/server";
import { getSessionUser, isAdmin, isDevBypassAuth } from "@/lib/auth";
import { prisma, isDatabaseConfigured } from "@/lib/db";
import { chunkText, embedText, isGeminiConfigured } from "@/lib/ai/rag";
import { isSupabaseConfigured, uploadResourceFile } from "@/lib/supabase";

async function assertAdmin() {
  const user = await getSessionUser();
  if (!user) throw new Error("Unauthorized");
  if (!isAdmin(user) && !isDevBypassAuth()) throw new Error("Forbidden");
}

export async function POST(req: Request) {
  try {
    await assertAdmin();
    const form = await req.formData();
    const file = form.get("file");
    const title = String(form.get("title") || "Uploaded PDF");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "PDF required" }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    let text = "";

    try {
      const { PDFParse } = await import("pdf-parse");
      const parser = new PDFParse({ data: buffer });
      const parsed = await parser.getText();
      text = parsed.text || "";
    } catch (e) {
      console.error("PDF parse failed", e);
      text = `Uploaded file: ${file.name}. Content extraction unavailable.`;
    }

    let fileUrl: string | undefined;
    let storagePath: string | undefined;

    if (isSupabaseConfigured()) {
      storagePath = `knowledge/${Date.now()}-${file.name}`;
      fileUrl = await uploadResourceFile(storagePath, buffer, "application/pdf");
    }

    if (!isDatabaseConfigured()) {
      return NextResponse.json({
        ok: true,
        warning: "Stored without database — configure Neon to persist",
        fileUrl,
        extractedChars: text.length,
      });
    }

    const doc = await prisma.document.create({
      data: {
        title,
        sourceType: "pdf",
        sourceUrl: fileUrl,
        metadata: { storagePath, fileName: file.name },
      },
    });

    if (fileUrl) {
      await prisma.resource.create({
        data: {
          title,
          slug: `${Date.now()}-${file.name}`.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
          description: `Uploaded knowledge base PDF: ${file.name}`,
          type: "PDF",
          fileUrl,
          storagePath,
          tags: ["uploaded", "knowledge-base"],
        },
      });
    }

    const chunks = await chunkText(text || title);
    for (let i = 0; i < chunks.length; i++) {
      const content = chunks[i];
      if (isGeminiConfigured()) {
        try {
          const embedding = await embedText(content);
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
            `[${embedding.join(",")}]`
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

    return NextResponse.json({
      ok: true,
      documentId: doc.id,
      fileUrl,
      chunks: chunks.length,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
