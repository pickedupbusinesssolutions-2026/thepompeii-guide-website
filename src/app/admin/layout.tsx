import type { Metadata } from "next";
import Link from "next/link";
import { requireStaff } from "@/lib/auth/guard";
import { logoutAction } from "@/server/actions/auth.actions";
import { LogoMark } from "@/components/layout/Logo";
import { AdminNav } from "@/components/admin/AdminNav";

export const metadata: Metadata = { title: { default: "Admin", template: "%s · Admin" }, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireStaff();
  return (
    <div className="flex min-h-dvh flex-col bg-stone-100 lg:flex-row">
      <aside className="border-b border-stone-800 bg-ink text-ivory lg:sticky lg:top-0 lg:h-dvh lg:w-60 lg:shrink-0 lg:border-b-0">
        <div className="flex items-center justify-between gap-3 px-4 py-3 lg:block lg:px-5 lg:py-5">
          <Link href="/admin/" className="flex items-center gap-2">
            <LogoMark className="h-8 w-8 text-pompeian" />
            <span className="font-serif text-lg font-semibold">Pompeii Guide</span>
          </Link>
          <Link href="/" target="_blank" className="text-xs text-ivory/60 hover:text-ivory lg:mt-1 lg:block">View site ↗</Link>
        </div>
        <AdminNav role={user.role} />
        <div className="hidden border-t border-ivory/10 px-5 py-4 text-xs text-ivory/60 lg:absolute lg:bottom-0 lg:block lg:w-60">
          <p className="truncate font-semibold text-ivory/90">{user.name}</p>
          <p className="truncate">{user.role === "ADMIN" ? "Administrator" : "Editor"}</p>
          <div className="mt-2 flex gap-3">
            <Link href="/admin/account/" className="hover:text-ivory">Account</Link>
            <form action={logoutAction}>
              <button className="hover:text-ivory">Sign out</button>
            </form>
          </div>
        </div>
      </aside>
      <div className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-4 flex justify-end gap-3 text-xs text-stone-500 lg:hidden">
          <Link href="/admin/account/">Account</Link>
          <form action={logoutAction}><button>Sign out</button></form>
        </div>
        {children}
      </div>
    </div>
  );
}
