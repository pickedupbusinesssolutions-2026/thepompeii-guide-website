import "server-only";
import { cache } from "react";
import { db } from "@/lib/db";
import { FOOTER_ABOUT, HUBLESS_CATEGORIES, type NavItem } from "@/lib/site";
import { visibleWhere } from "@/lib/content/queries";
import type { Hub, HubBlock } from "@/lib/content/hubs";
import { toHref } from "@/lib/utils";

/**
 * Links written in code (menus, footer, tips) are checked against what is published now. A page deleted in Admin
 * loses its links everywhere, and a guide moved to another section is linked at its current address.
 */
export type LiveLink = (href: string) => string | null;

const FIXED = new Set(["/", "/tickets-and-tours/", "/search/", ...FOOTER_ABOUT.map((l) => l.href)]);

/** Returns a function giving the current address of an internal page, or null when that page does not exist. */
export const getLiveLink = cache(async (): Promise<LiveLink> => {
  const [articles, categories, redirects] = await Promise.all([
    db.article.findMany({ where: visibleWhere(), select: { path: true } }),
    db.category.findMany({ select: { slug: true } }),
    db.redirect.findMany({ select: { fromPath: true, toPath: true } }),
  ]);
  const live = new Set([
    ...FIXED,
    ...categories.filter((c) => !HUBLESS_CATEGORIES[c.slug]).map((c) => toHref(c.slug)),
    ...articles.map((a) => toHref(a.path)),
  ]);
  const moved = new Map(redirects.map((r) => [toHref(r.fromPath), toHref(r.toPath)]));
  return (href) => {
    if (live.has(href)) return href;
    const to = moved.get(href);
    return to && live.has(to) ? to : null;
  };
});

/** Menu without the pages that do not exist. Entries that open a booking page stay: they do not depend on a guide. */
export function liveNav(items: NavItem[], live: LiveLink): NavItem[] {
  return items
    .map((i) => ({
      ...i,
      href: i.href ? (live(i.href) ?? undefined) : undefined,
      children: i.children?.flatMap((c) => {
        const href = live(c.href);
        return href ? [{ ...c, href }] : c.bookHref ? [c] : [];
      }),
    }))
    .filter((i) => i.href || i.bookHref || i.children?.length);
}

/** A tip keeps its text when the page it links to is gone; only the link is left out. */
export function liveBlock(block: HubBlock, live: LiveLink): HubBlock {
  if (block.kind !== "tips") return block;
  return { ...block, items: block.items.map((t) => ({ ...t, href: t.href ? (live(t.href) ?? undefined) : undefined })) };
}

export function liveHub(hub: Hub, live: LiveLink): Hub {
  return {
    ...hub,
    blocksBefore: hub.blocksBefore?.map((b) => liveBlock(b, live)),
    blocks: hub.blocks.map((b) => liveBlock(b, live)),
    related: liveList(hub.related, live),
  };
}

export function liveList<T extends { href: string }>(items: T[], live: LiveLink): T[] {
  return items.flatMap((i) => {
    const href = live(i.href);
    return href ? [{ ...i, href }] : [];
  });
}
