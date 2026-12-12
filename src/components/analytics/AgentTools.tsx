"use client";

import { useEffect } from "react";

type Tool = {
  name: string;
  description: string;
  inputSchema: object;
  execute: (input: Record<string, unknown>) => Promise<unknown>;
};
type ModelContext = { registerTool?: (tool: Tool) => unknown; provideContext?: (ctx: { tools: Tool[] }) => unknown };

/**
 * WebMCP: lets an AI agent running in the visitor's browser search the guide and read pages as Markdown,
 * instead of scraping the layout. Does nothing in browsers without navigator.modelContext.
 */
export function AgentTools() {
  useEffect(() => {
    const mc = (navigator as Navigator & { modelContext?: ModelContext }).modelContext;
    if (!mc) return;
    const tools: Tool[] = [
      {
        name: "search_pompeii_guide",
        description: "Search The Pompeii Guide's articles on Pompeii tickets, tours, opening hours, getting there and what to see. Returns titles, links and short summaries.",
        inputSchema: { type: "object", properties: { query: { type: "string", description: "What to look for, e.g. 'opening hours' or 'tour from Naples'" } }, required: ["query"] },
        execute: async ({ query }) => (await fetch(`/api/search/?q=${encodeURIComponent(String(query ?? ""))}`)).json(),
      },
      {
        name: "read_pompeii_guide_page",
        description: "Read a page of The Pompeii Guide as Markdown. Pass a path such as '/plan-your-visit/opening-hours/' or '/' for the homepage.",
        inputSchema: { type: "object", properties: { path: { type: "string", description: "Page path on thepompeii-guide.com, starting with /" } }, required: ["path"] },
        execute: async ({ path }) => {
          const p = String(path ?? "/").replace(/^https?:\/\/[^/]+/, "");
          const clean = `/${p.replace(/^\/+|\/+$/g, "")}/`.replace(/^\/\/$/, "/");
          return (await fetch(`/md${clean}`)).text();
        },
      },
    ];
    try {
      if (mc.registerTool) tools.forEach((t) => mc.registerTool!(t));
      else mc.provideContext?.({ tools });
    } catch {
      // An agent API we don't understand: the page works the same without it.
    }
  }, []);
  return null;
}
