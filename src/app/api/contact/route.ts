import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { prisma, isDatabaseConfigured, safeDb } from "@/lib/db";

const schema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  subject: z.string().min(3),
  message: z.string().min(10),
});

export async function POST(req: Request) {
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const user = await getSessionUser();

  if (isDatabaseConfigured()) {
    await safeDb(
      () =>
        prisma.contactMessage.create({
          data: {
            ...parsed.data,
            userId: user && user.id !== "dev-user" ? user.id : undefined,
          },
        }),
      null
    );
  }

  return NextResponse.json({ ok: true });
}
