import { requireStaff } from "@/lib/auth/guard";
import { PasswordForm } from "@/components/admin/EntityForms";
import { Panel } from "@/components/admin/fields";

export const metadata = { title: "Account" };

export default async function AccountPage() {
  const me = await requireStaff();
  return (
    <div className="max-w-2xl space-y-5">
      <h1 className="text-3xl font-semibold">Your account</h1>
      <p className="text-sm text-stone-600">{me.name} · {me.email} · {me.role === "ADMIN" ? "Administrator" : "Editor"}</p>
      <Panel title="Change password">
        <PasswordForm />
      </Panel>
    </div>
  );
}
