"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const ITEMS = [
  { href: "/admin/", label: "Dashboard", exact: true },
  { href: "/admin/articles/", label: "Articles" },
  { href: "/admin/articles/new/", label: "＋ New article", exact: true },
  { href: "/admin/categories/", label: "Categories", admin: true },
  { href: "/admin/authors/", label: "Authors", admin: true },
  { href: "/admin/tickets/", label: "Tickets & tours" },
  { href: "/admin/affiliate-links/", label: "Affiliate links" },
  { href: "/admin/photos/", label: "Article photos" },
  { href: "/admin/media/", label: "Media library" },
  { href: "/admin/settings/", label: "Settings", admin: true },
  { href: "/admin/users/", label: "Users", admin: true },
];

export function AdminNav({ role }: { role: "ADMIN" | "EDITOR" }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Admin" className="overflow-x-auto px-2 pb-2 lg:px-3 lg:pb-0">
      <ul className="flex gap-1 lg:flex-col">
        {ITEMS.filter((i) => !i.admin || role === "ADMIN").map((i) => {
          const active = i.exact ? pathname === i.href : pathname.startsWith(i.href) && !(i.href === "/admin/articles/" && pathname === "/admin/articles/new/");
          return (
            <li key={i.href}>
              <Link
                href={i.href}
                aria-current={active ? "page" : undefined}
                className={cn("block whitespace-nowrap rounded-[3px] px-3 py-2 text-sm font-medium text-ivory/75 hover:bg-white/5 hover:text-ivory", active && "bg-white/10 text-ivory")}
              >
                {i.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
