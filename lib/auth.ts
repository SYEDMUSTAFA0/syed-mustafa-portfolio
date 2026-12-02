import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "./prisma";
import type { AdminUser } from "@prisma/client";

export const SESSION_COOKIE = "sm_admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

function sessionSecret(): string {
  const s = process.env.SESSION_SECRET;
  if (!s || s === "change-me-to-a-long-random-string") {
    if (process.env.NODE_ENV === "production") {
      throw new Error("SESSION_SECRET is not configured");
    }
    return "dev-only-insecure-secret";
  }
  return s;
}

// Session tokens are random 256-bit values stored hashed-adjacent in DB (token itself is the lookup key).
// We store sha256(token) so a DB leak does not yield usable session tokens.
export async function hashToken(token: string): Promise<string> {
  const data = new TextEncoder().encode(token + ":" + sessionSecret());
  const buf = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function createSession(userId: string): Promise<string> {
  const token = crypto.randomUUID() + crypto.randomUUID();
  const tokenHash = await hashToken(token);
  await prisma.session.create({
    data: {
      token: tokenHash,
      userId,
      expiresAt: new Date(Date.now() + SESSION_TTL_MS),
    },
  });
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_MS / 1000,
  });
  return token;
}

export async function destroySession(): Promise<void> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) {
    const tokenHash = await hashToken(token);
    await prisma.session.deleteMany({ where: { token: tokenHash } });
  }
  store.delete(SESSION_COOKIE);
}

export async function getCurrentAdmin(): Promise<AdminUser | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    const tokenHash = await hashToken(token);
    const session = await prisma.session.findUnique({
      where: { token: tokenHash },
      include: { user: true },
    });
    if (!session) return null;
    if (session.expiresAt < new Date()) {
      await prisma.session.delete({ where: { id: session.id } }).catch(() => {});
      return null;
    }
    return session.user;
  } catch {
    return null;
  }
}

/** For server components / pages that must require auth. */
export async function requireAdmin(): Promise<AdminUser> {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}

/** For server actions / route handlers that must require auth. */
export async function requireAdminOrNull(): Promise<AdminUser | null> {
  return getCurrentAdmin();
}

export async function logActivity(
  adminId: string | null,
  action: string,
  entity = "",
  entityId = "",
  detail = ""
) {
  try {
    await prisma.activityLog.create({ data: { adminId, action, entity, entityId, detail } });
  } catch {
    // logging must never break the main operation
  }
}
