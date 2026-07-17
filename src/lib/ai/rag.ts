import { GoogleGenerativeAI } from "@google/generative-ai";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { prisma, isDatabaseConfigured, safeDb } from "@/lib/db";
import { ARTICLES, CATEGORIES } from "@/content/seed-data";

const EMBEDDING_MODEL = "text-embedding-004";
const CHAT_MODEL = "gemini-2.0-flash";

export function isGeminiConfigured() {
  return Boolean(process.env.GOOGLE_GENERATIVE_AI_API_KEY);
}

function getGenAI() {
  const key = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  if (!key) throw new Error("GOOGLE_GENERATIVE_AI_API_KEY is not set");
  return new GoogleGenerativeAI(key);
}

export async function embedText(text: string): Promise<number[]> {
  const genAI = getGenAI();
  const model = genAI.getGenerativeModel({ model: EMBEDDING_MODEL });
  const result = await model.embedContent(text.slice(0, 8000));
  return result.embedding.values;
}

export async function chunkText(text: string) {
  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 1000,
    chunkOverlap: 150,
  });
  return splitter.splitText(text);
}

export type RetrievedChunk = {
  id: string;
  content: string;
  score: number;
  title: string;
  sourceUrl?: string | null;
  articleSlug?: string | null;
};

function keywordRetrieve(query: string, limit = 5): RetrievedChunk[] {
  const q = query.toLowerCase();
  const scored = ARTICLES.map((article) => {
    const hay = `${article.title} ${article.excerpt} ${article.content}`.toLowerCase();
    const words = q.split(/\s+/).filter(Boolean);
    const hits = words.filter((w) => hay.includes(w)).length;
    const category = CATEGORIES.find((c) => c.slug === article.categorySlug);
    return {
      id: article.slug,
      content: article.content.slice(0, 1200),
      score: hits / Math.max(words.length, 1),
      title: article.title,
      sourceUrl: `/explore/${article.slug}`,
      articleSlug: article.slug,
      categoryName: category?.name,
    };
  })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  if (scored.length === 0) {
    return ARTICLES.slice(0, limit).map((article) => ({
      id: article.slug,
      content: article.content.slice(0, 1200),
      score: 0.1,
      title: article.title,
      sourceUrl: `/explore/${article.slug}`,
      articleSlug: article.slug,
    }));
  }

  return scored;
}

export async function retrieveRelevantChunks(
  query: string,
  limit = 5
): Promise<RetrievedChunk[]> {
  if (!isDatabaseConfigured() || !isGeminiConfigured()) {
    return keywordRetrieve(query, limit);
  }

  try {
    const embedding = await embedText(query);
    const vector = `[${embedding.join(",")}]`;
    const rows = await prisma.$queryRawUnsafe<
      Array<{
        id: string;
        content: string;
        score: number;
        title: string;
        sourceUrl: string | null;
        articleSlug: string | null;
      }>
    >(
      `
      SELECT dc.id,
             dc.content,
             1 - (dc.embedding <=> $1::vector) AS score,
             d.title,
             d."sourceUrl",
             a.slug AS "articleSlug"
      FROM "DocumentChunk" dc
      JOIN "Document" d ON d.id = dc."documentId"
      LEFT JOIN "Article" a ON a.id = d."articleId"
      WHERE dc.embedding IS NOT NULL
      ORDER BY dc.embedding <=> $1::vector
      LIMIT $2
      `,
      vector,
      limit
    );

    if (!rows.length) return keywordRetrieve(query, limit);
    return rows.map((r) => ({
      id: r.id,
      content: r.content,
      score: Number(r.score),
      title: r.title,
      sourceUrl: r.sourceUrl ?? (r.articleSlug ? `/explore/${r.articleSlug}` : null),
      articleSlug: r.articleSlug,
    }));
  } catch (error) {
    console.error("Vector retrieve failed, falling back:", error);
    return keywordRetrieve(query, limit);
  }
}

export function buildRagPrompt(
  question: string,
  chunks: RetrievedChunk[],
  history: Array<{ role: string; content: string }> = []
) {
  const context = chunks
    .map(
      (c, i) =>
        `[Source ${i + 1}] ${c.title}\nURL: ${c.sourceUrl ?? "n/a"}\n${c.content}`
    )
    .join("\n\n");

  const historyText = history
    .slice(-6)
    .map((m) => `${m.role.toUpperCase()}: ${m.content}`)
    .join("\n");

  return `You are Startup Navigator AI, an expert assistant for Indian startups.
Answer clearly, use markdown, and cite sources as [Source N] when using the knowledge base.
If context is insufficient, still give practical guidance and say which parts are general advice.

CONVERSATION:
${historyText || "(new conversation)"}

KNOWLEDGE BASE:
${context || "(no retrieved context)"}

USER QUESTION:
${question}

Answer:`;
}

export async function generateAnswerStream(
  question: string,
  chunks: RetrievedChunk[],
  history: Array<{ role: string; content: string }> = []
) {
  const prompt = buildRagPrompt(question, chunks, history);

  if (!isGeminiConfigured()) {
    const offline = buildOfflineAnswer(question, chunks);
    return {
      async *[Symbol.asyncIterator]() {
        for (const word of offline.split(/(\s+)/)) {
          yield word;
        }
      },
    };
  }

  const genAI = getGenAI();
  const model = genAI.getGenerativeModel({ model: CHAT_MODEL });
  const result = await model.generateContentStream(prompt);
  return {
    async *[Symbol.asyncIterator]() {
      for await (const chunk of result.stream) {
        const text = chunk.text();
        if (text) yield text;
      }
    },
  };
}

function buildOfflineAnswer(question: string, chunks: RetrievedChunk[]) {
  const sources = chunks
    .slice(0, 3)
    .map((c, i) => `- [Source ${i + 1}] **${c.title}** (${c.sourceUrl})`)
    .join("\n");

  return `### Guidance on: ${question}

Based on Startup Navigator's knowledge base, here is a practical answer:

${chunks[0]?.content.slice(0, 900) ?? "Focus on incorporation, compliance, and customer validation before scaling spend."}

#### Recommended next steps
1. Review the cited guides below
2. Complete any government filings early
3. Ask a follow-up with your city, entity type, and stage

#### Sources
${sources}

> Note: Live Gemini responses activate when \`GOOGLE_GENERATIVE_AI_API_KEY\` is configured.`;
}

export async function indexArticleDocument(params: {
  title: string;
  content: string;
  articleId?: string;
  categoryId?: string;
  sourceUrl?: string;
}) {
  if (!isDatabaseConfigured()) return null;

  return safeDb(async () => {
    const doc = await prisma.document.create({
      data: {
        title: params.title,
        sourceType: "article",
        sourceUrl: params.sourceUrl,
        articleId: params.articleId,
        categoryId: params.categoryId,
      },
    });

    const chunks = await chunkText(params.content);
    for (let i = 0; i < chunks.length; i++) {
      const content = chunks[i];
      let embeddingSql: string | null = null;
      if (isGeminiConfigured()) {
        try {
          const embedding = await embedText(content);
          embeddingSql = `[${embedding.join(",")}]`;
        } catch (e) {
          console.error("Embedding failed for chunk", i, e);
        }
      }

      if (embeddingSql) {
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
          embeddingSql
        );
      } else {
        await prisma.documentChunk.create({
          data: {
            documentId: doc.id,
            content,
            chunkIndex: i,
            tokenCount: Math.ceil(content.length / 4),
          },
        });
      }
    }

    return doc;
  }, null);
}
