"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/guard";
import { hashPassword } from "@/lib/auth/password";
import { plainText } from "@/lib/sanitize";
import { fieldErrors, userFormSchema, type ActionState } from "@/lib/validations";

export async function createUser(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const parsed = userFormSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, message: "Please fix the highlighted fields.", errors: fieldErrors(parsed.error) };
  const d = parsed.data;
  try {
    await db.user.create({ data: { name: plainText(d.name), email: d.email, role: d.role, passwordHash: await hashPassword(d.password) } });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") return { ok: false, errors: { email: ["A user with this email already exists"] } };
    throw e;
  }
  revalidatePath("/admin/users/");
  return { ok: true, message: `Account created for ${d.email}. Share the password with them securely.`, savedAt: Date.now() };
}

export async function deleteUser(id: string) {
  const me = await requireAdmin();
  if (id === me.id) return;
  const admins = await db.user.count({ where: { role: "ADMIN" } });
  const target = await db.user.findUnique({ where: { id }, select: { role: true } });
  if (target?.role === "ADMIN" && admins <= 1) return;
  await db.user.delete({ where: { id } }).catch(() => null);
  revalidatePath("/admin/users/");
}
