import { auth, currentUser } from "@clerk/nextjs/server";
import { prisma, isDatabaseConfigured, safeDb } from "@/lib/db";
import type { Role } from "@prisma/client";

export type AppUser = {
  id: string;
  clerkId: string;
  email: string;
  name: string | null;
  imageUrl: string | null;
  role: Role | "USER" | "ADMIN";
};

export function isClerkConfigured() {
  return Boolean(
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY &&
      process.env.CLERK_SECRET_KEY &&
      !process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY.includes("pk_test_placeholder")
  );
}

export function isDevBypassAuth() {
  return process.env.NEXT_PUBLIC_DEV_BYPASS_AUTH === "true";
}

export async function getSessionUser(): Promise<AppUser | null> {
  if (!isClerkConfigured()) {
    if (isDevBypassAuth()) {
      return {
        id: "dev-user",
        clerkId: "dev_clerk",
        email: "founder@startupnavigator.dev",
        name: "Demo Founder",
        imageUrl: null,
        role: "ADMIN",
      };
    }
    return null;
  }

  const { userId } = await auth();
  if (!userId) return null;

  const clerkUser = await currentUser();
  if (!clerkUser) return null;

  const email =
    clerkUser.emailAddresses.find((e) => e.id === clerkUser.primaryEmailAddressId)
      ?.emailAddress ??
    clerkUser.emailAddresses[0]?.emailAddress ??
    `${userId}@users.clerk.dev`;

  const roleFromMeta =
    (clerkUser.publicMetadata?.role as string | undefined)?.toUpperCase() ===
    "ADMIN"
      ? "ADMIN"
      : "USER";

  if (!isDatabaseConfigured()) {
    return {
      id: userId,
      clerkId: userId,
      email,
      name: [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ") || null,
      imageUrl: clerkUser.imageUrl,
      role: roleFromMeta,
    };
  }

  const user = await safeDb(
    async () =>
      prisma.user.upsert({
        where: { clerkId: userId },
        update: {
          email,
          name:
            [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ") ||
            null,
          imageUrl: clerkUser.imageUrl,
          role: roleFromMeta,
        },
        create: {
          clerkId: userId,
          email,
          name:
            [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ") ||
            null,
          imageUrl: clerkUser.imageUrl,
          role: roleFromMeta,
        },
      }),
    null
  );

  if (!user) {
    return {
      id: userId,
      clerkId: userId,
      email,
      name: [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ") || null,
      imageUrl: clerkUser.imageUrl,
      role: roleFromMeta,
    };
  }

  return user;
}

export async function requireUser() {
  const user = await getSessionUser();
  if (!user) throw new Error("Unauthorized");
  return user;
}

export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "ADMIN") throw new Error("Forbidden");
  return user;
}

export function isAdmin(user: AppUser | null) {
  return user?.role === "ADMIN";
}
