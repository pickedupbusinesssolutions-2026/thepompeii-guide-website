import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/guard";
import { Logo } from "@/components/layout/Logo";
import { LoginForm } from "@/components/admin/LoginForm";

export const metadata: Metadata = { title: "Sign in", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  if (await getCurrentUser()) redirect("/admin/");
  const { next } = await searchParams;
  return (
    <main id="main" className="flex flex-1 items-center justify-center bg-parchment px-4 py-16">
      <div className="w-full max-w-sm">
        <Link href="/" className="mb-8 flex justify-center">
          <Logo />
        </Link>
        <div className="border border-line bg-paper p-6 shadow-sm sm:p-8">
          <h1 className="mb-6 text-2xl font-semibold">Editor sign in</h1>
          <LoginForm next={next ?? ""} />
        </div>
      </div>
    </main>
  );
}
