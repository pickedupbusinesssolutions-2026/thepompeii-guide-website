import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { SESSION_COOKIE, verifySession } from "@/lib/auth/session";

/** The signed-in staff user, re-checked against the database (deleted users / changed passwords are rejected). */
export const getCurrentUser = cache(async () => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const session = await verifySession(token);
  if (!session) return null;
  const user = await db.user.findUnique({ where: { id: session.uid }, select: { id: true, name: true, email: true, role: true, passwordChangedAt: true } });
  if (!user) return null;
  if (Math.floor(user.passwordChangedAt.getTime() / 1000) > session.iat) return null;
  return { id: user.id, name: user.name, email: user.email, role: user.role };
});

/** Use at the top of every admin page and every server action that writes. */
export async function requireStaff() {
  const user = await getCurrentUser();
  if (!user) redirect("/login/");
  return user;
}

export async function requireAdmin() {
  const user = await requireStaff();
  if (user.role !== "ADMIN") throw new Error("Only administrators can do this.");
  return user;
}
