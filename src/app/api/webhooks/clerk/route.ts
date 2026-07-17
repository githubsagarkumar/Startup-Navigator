import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { prisma, isDatabaseConfigured } from "@/lib/db";

type ClerkEvent = {
  type: string;
  data: {
    id: string;
    email_addresses?: Array<{ email_address: string }>;
    first_name?: string | null;
    last_name?: string | null;
    image_url?: string;
    public_metadata?: { role?: string };
  };
};

export async function POST(req: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ ok: true, skipped: true });
  }

  const payload = await req.text();
  const headerPayload = await headers();
  const svixId = headerPayload.get("svix-id");
  const svixTimestamp = headerPayload.get("svix-timestamp");
  const svixSignature = headerPayload.get("svix-signature");
  const secret = process.env.CLERK_WEBHOOK_SECRET;

  let event: ClerkEvent;

  if (secret && svixId && svixTimestamp && svixSignature) {
    try {
      const { Webhook } = await import("svix");
      const wh = new Webhook(secret);
      event = wh.verify(payload, {
        "svix-id": svixId,
        "svix-timestamp": svixTimestamp,
        "svix-signature": svixSignature,
      }) as ClerkEvent;
    } catch {
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
    }
  } else {
    event = JSON.parse(payload) as ClerkEvent;
  }

  if (event.type === "user.created" || event.type === "user.updated") {
    const email =
      event.data.email_addresses?.[0]?.email_address ??
      `${event.data.id}@users.clerk.dev`;
    const role =
      event.data.public_metadata?.role?.toUpperCase() === "ADMIN"
        ? "ADMIN"
        : "USER";

    await prisma.user.upsert({
      where: { clerkId: event.data.id },
      update: {
        email,
        name: [event.data.first_name, event.data.last_name]
          .filter(Boolean)
          .join(" "),
        imageUrl: event.data.image_url,
        role,
      },
      create: {
        clerkId: event.data.id,
        email,
        name: [event.data.first_name, event.data.last_name]
          .filter(Boolean)
          .join(" "),
        imageUrl: event.data.image_url,
        role,
      },
    });
  }

  if (event.type === "user.deleted") {
    await prisma.user.deleteMany({ where: { clerkId: event.data.id } });
  }

  return NextResponse.json({ ok: true });
}
