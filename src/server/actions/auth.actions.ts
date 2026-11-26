"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { DUMMY_HASH, hashPassword, verifyPassword } from "@/lib/auth/password";
import { SESSION_COOKIE, SESSION_TTL_SECONDS, signSession } from "@/lib/auth/session";
import { requireStaff } from "@/lib/auth/guard";
import { rateLimit, resetRateLimit } from "@/lib/rate-limit";
import { fieldErrors, loginSchema, passwordSchema, type ActionState } from "@/lib/validations";

/** Only same-site /admin paths after login (no open redirects). */
function safeNext(raw: FormDataEntryValue | null) {
  const v = typeof raw === "string" ? raw : "";
  return /^\/admin(\/[\w\-/?=&%.]*)?$/.test(v) && !v.startsWith("//") ? v : "/admin/";
}

async function clientIp() {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}

export async function loginAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, errors: fieldErrors(parsed.error) };
  const { email, password } = parsed.data;

  const ip = await clientIp();
  const ipLimit = rateLimit(`login-ip:${ip}`, 20, 15 * 60_000);
  const userLimit = rateLimit(`login:${email}`, 6, 15 * 60_000);
  if (!ipLimit.ok || !userLimit.ok) {
    const mins = Math.ceil(Math.max(ipLimit.retryAfterMs, userLimit.retryAfterMs) / 60_000);
    return { ok: false, message: `Too many attempts. Try again in ${mins} minute${mins === 1 ? "" : "s"}.` };
  }

  const user = await db.user.findUnique({ where: { email } });
  const valid = await verifyPassword(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !valid) return { ok: false, message: "Incorrect email or password." };

  resetRateLimit(`login:${email}`);
  await db.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  const token = await signSession(user.id, user.role);
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
  redirect(safeNext(formData.get("next")));
}

export async function logoutAction() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/login/");
}

export async function changePasswordAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const me = await requireStaff();
  const current = String(formData.get("current") ?? "");
  const next = passwordSchema.safeParse(String(formData.get("password") ?? ""));
  if (!next.success) return { ok: false, errors: { password: next.error.issues.map((i) => i.message) } };
  if (next.data !== String(formData.get("confirm") ?? "")) return { ok: false, errors: { confirm: ["Passwords do not match"] } };

  const user = await db.user.findUnique({ where: { id: me.id } });
  if (!user || !(await verifyPassword(current, user.passwordHash))) return { ok: false, errors: { current: ["Current password is incorrect"] } };

  const now = new Date();
  await db.user.update({ where: { id: me.id }, data: { passwordHash: await hashPassword(next.data), passwordChangedAt: now } });
  // Re-issue this browser's session (others are invalidated by passwordChangedAt).
  await new Promise((r) => setTimeout(r, 1100));
  (await cookies()).set(SESSION_COOKIE, await signSession(user.id, user.role), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
  return { ok: true, message: "Password changed. Other signed-in sessions have been signed out." };
}
