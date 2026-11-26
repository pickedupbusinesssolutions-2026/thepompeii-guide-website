import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/guard";
import { deleteUser } from "@/server/actions/user.actions";
import { formatDate } from "@/lib/utils";
import { UserForm } from "@/components/admin/EntityForms";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { Panel } from "@/components/admin/fields";

export const metadata = { title: "Users" };

export default async function UsersAdmin() {
  const me = await requireAdmin();
  const users = await db.user.findMany({ orderBy: { createdAt: "asc" }, select: { id: true, name: true, email: true, role: true, lastLoginAt: true } });
  return (
    <div className="max-w-3xl space-y-5">
      <h1 className="text-3xl font-semibold">Users</h1>
      <ul className="divide-y divide-stone-100 rounded-md border border-stone-200 bg-white">
        {users.map((u) => (
          <li key={u.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
            <span>
              <span className="font-semibold">{u.name}</span> <span className="text-stone-500">{u.email}</span>
              <span className="block text-xs text-stone-500">{u.role === "ADMIN" ? "Administrator" : "Editor"} · last sign-in {u.lastLoginAt ? formatDate(u.lastLoginAt) : "never"}</span>
            </span>
            {u.id !== me.id && (
              <ConfirmButton action={deleteUser.bind(null, u.id)} confirm={`Remove ${u.email}? They will be signed out immediately.`} className="text-xs font-semibold text-red-700 hover:underline">Remove</ConfirmButton>
            )}
          </li>
        ))}
      </ul>
      <Panel title="Add a user">
        <UserForm />
      </Panel>
    </div>
  );
}
