"use server";

import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSession, destroySession, getCurrentAdmin, logActivity, SESSION_COOKIE } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";

export type ActionResult = { ok: boolean; error?: string; message?: string };

// ---------- Auth ----------

export async function loginAction(
  _prev: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  // Rate limit: 8 attempts / 5 min per email+ip-ish key (email scope is enough for single admin)
  if (!rateLimit(`login:${email}`, 8, 5 * 60_000)) {
    return { ok: false, error: "Too many attempts. Please wait a few minutes and try again." };
  }
  if (!email || !password) return { ok: false, error: "Email and password are required." };

  const user = await prisma.adminUser.findUnique({ where: { email } });
  if (!user) {
    // constant-ish time: still hash compare
    await bcrypt.compare(password, "$2a$12$invalidinvalidinvalidinvalidinvalidinvalidinvalidinvalidin");
    return { ok: false, error: "Invalid credentials." };
  }
  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) return { ok: false, error: "Invalid credentials." };

  await createSession(user.id);
  await logActivity(user.id, "login", "auth");
  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  const admin = await getCurrentAdmin();
  if (admin) await logActivity(admin.id, "logout", "auth");
  await destroySession();
  redirect("/admin/login");
}

export async function changePasswordAction(
  _prev: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const admin = await getCurrentAdmin();
  if (!admin) return { ok: false, error: "Unauthorized" };
  const current = String(formData.get("current") ?? "");
  const next = String(formData.get("next") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  if (!(await bcrypt.compare(current, admin.passwordHash))) {
    return { ok: false, error: "Current password is incorrect." };
  }
  if (next.length < 10) return { ok: false, error: "New password must be at least 10 characters." };
  if (next !== confirm) return { ok: false, error: "Passwords do not match." };
  await prisma.adminUser.update({
    where: { id: admin.id },
    data: { passwordHash: await bcrypt.hash(next, 12) },
  });
  await logActivity(admin.id, "password_change", "account");
  // invalidate other sessions (keep current)
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) {
    const { hashToken } = await import("@/lib/auth");
    await prisma.session.deleteMany({
      where: { userId: admin.id, NOT: { token: await hashToken(token) } },
    });
  }
  return { ok: true, message: "Password updated." };
}

// ---------- Guard helper for other action files ----------

export async function adminOrThrow(): Promise<NonNullable<Awaited<ReturnType<typeof getCurrentAdmin>>>> {
  const admin = await getCurrentAdmin();
  if (!admin) throw new Error("UNAUTHORIZED");
  return admin;
}

export async function revokeOtherSessionsAction(): Promise<ActionResult> {
  const admin = await getCurrentAdmin();
  if (!admin) return { ok: false, error: "Unauthorized" };
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) {
    const { hashToken } = await import("@/lib/auth");
    await prisma.session.deleteMany({
      where: { userId: admin.id, NOT: { token: await hashToken(token) } },
    });
  }
  await logActivity(admin.id, "revoke_sessions", "security");
  return { ok: true, message: "All other sessions signed out." };
}

export async function revokeOtherSessionsFormAction(): Promise<void> {
  await revokeOtherSessionsAction();
}

export { revalidatePath };
