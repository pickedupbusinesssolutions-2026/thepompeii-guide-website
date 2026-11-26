import type { ReactNode } from "react";
import { Breadcrumbs } from "@/components/navigation/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbSchema, graph, webPageSchema } from "@/lib/seo/schema";

/** Shell for hand-written pages (about, policies, contact). */
export function StaticPage({
  title,
  intro,
  href,
  description,
  updated,
  type = "WebPage",
  children,
}: {
  title: string;
  intro?: string;
  href: string;
  description: string;
  updated?: string;
  type?: "WebPage" | "AboutPage" | "ContactPage";
  children: ReactNode;
}) {
  const crumbs = [
    { name: "Home", href: "/" },
    { name: title, href },
  ];
  return (
    <div className="container-site py-8">
      <JsonLd data={graph(webPageSchema({ name: title, description, href, type }), breadcrumbSchema(crumbs))} />
      <Breadcrumbs items={crumbs} />
      <header className="mt-10 max-w-3xl">
        <h1 className="text-[2.3rem] font-semibold leading-tight tracking-tight sm:text-5xl">{title}</h1>
        {intro && <p className="mt-5 text-xl leading-relaxed text-ink-soft">{intro}</p>}
        {updated && <p className="mt-4 text-sm text-ink-muted">Last updated: {updated}</p>}
      </header>
      <div className="article-body mt-10 max-w-prose">{children}</div>
    </div>
  );
}
