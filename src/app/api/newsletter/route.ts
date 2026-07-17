import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma, isDatabaseConfigured, safeDb } from "@/lib/db";

const schema = z.object({
  email: z.string().email(),
});

export async function POST(req: Request) {
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid email" }, { status: 400 });
  }

  if (isDatabaseConfigured()) {
    await safeDb(
      () =>
        prisma.newsletterSubscriber.upsert({
          where: { email: parsed.data.email },
          update: { active: true },
          create: { email: parsed.data.email },
        }),
      null
    );
  }

  return NextResponse.json({ ok: true });
}
