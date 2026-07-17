import { NextResponse } from "next/server";
import { z } from "zod";
import {
  generateAnswerStream,
  retrieveRelevantChunks,
} from "@/lib/ai/rag";
import { getSessionUser } from "@/lib/auth";
import { prisma, isDatabaseConfigured, safeDb } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const bodySchema = z.object({
  message: z.string().min(1).max(4000),
  sessionId: z.string().nullable().optional(),
  history: z
    .array(
      z.object({
        role: z.string(),
        content: z.string(),
      })
    )
    .optional(),
});

export async function POST(req: Request) {
  try {
    const json = await req.json();
    const parsed = bodySchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    const { message, sessionId, history = [] } = parsed.data;
    const user = await getSessionUser();
    const chunks = await retrieveRelevantChunks(message, 5);
    const sources = chunks.map((c) => ({
      title: c.title,
      url: c.sourceUrl,
      score: c.score,
    }));

    let activeSessionId = sessionId ?? crypto.randomUUID();
    const title = message.slice(0, 60);

    if (isDatabaseConfigured()) {
      await safeDb(async () => {
        if (sessionId) {
          const existing = await prisma.chatSession.findUnique({
            where: { id: sessionId },
          });
          if (existing) {
            activeSessionId = existing.id;
          } else {
            const created = await prisma.chatSession.create({
              data: {
                id: activeSessionId,
                title,
                userId: user && user.id !== "dev-user" ? user.id : undefined,
              },
            });
            activeSessionId = created.id;
          }
        } else {
          const created = await prisma.chatSession.create({
            data: {
              title,
              userId: user && user.id !== "dev-user" ? user.id : undefined,
            },
          });
          activeSessionId = created.id;
        }

        await prisma.chatMessage.create({
          data: {
            sessionId: activeSessionId,
            role: "USER",
            content: message,
          },
        });

        await prisma.searchHistory.create({
          data: {
            query: message,
            results: chunks.length,
            source: "ai",
            userId: user && user.id !== "dev-user" ? user.id : undefined,
          },
        });
      }, null);
    }

    const stream = await generateAnswerStream(message, chunks, history);

    const encoder = new TextEncoder();
    let full = "";

    const readable = new ReadableStream({
      async start(controller) {
        const send = (data: unknown) => {
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify(data)}\n\n`)
          );
        };

        send({ type: "session", sessionId: activeSessionId, title });
        send({ type: "sources", sources });

        for await (const token of stream) {
          full += token;
          send({ type: "token", content: token });
        }

        if (isDatabaseConfigured()) {
          await safeDb(async () => {
            await prisma.chatMessage.create({
              data: {
                sessionId: activeSessionId,
                role: "ASSISTANT",
                content: full,
                sources,
              },
            });
            await prisma.chatSession.update({
              where: { id: activeSessionId },
              data: { updatedAt: new Date() },
            });
          }, null);
        }

        send({ type: "done" });
        controller.enqueue(encoder.encode("data: [DONE]\n\n"));
        controller.close();
      },
    });

    return new Response(readable, {
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
      },
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to generate answer" },
      { status: 500 }
    );
  }
}
