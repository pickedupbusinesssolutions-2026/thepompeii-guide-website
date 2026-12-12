import { pageMarkdown } from "@/lib/agents/markdown";
import { absoluteUrl, toHref } from "@/lib/utils";

export const revalidate = 3600;

/**
 * Markdown version of a page. Agents reach it at the page's own URL with `Accept: text/markdown` (proxy.ts rewrites
 * the request here) or directly at /md/<path>/. Not for search engines: the HTML page is the canonical one.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ path?: string[] }> }) {
  const segments = (await params).path ?? [];
  const md = await pageMarkdown(segments);
  const page = absoluteUrl(toHref(segments.join("/")));
  if (!md) {
    return new Response(`# Page not found\n\nThere is no page at ${page}\n\nSite index: ${absoluteUrl("/llms.txt")}\n`, {
      status: 404,
      headers: { "Content-Type": "text/markdown; charset=utf-8", "X-Robots-Tag": "noindex" },
    });
  }
  return new Response(md + "\n", {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "X-Robots-Tag": "noindex",
      Link: `<${page}>; rel="canonical"`,
      Vary: "Accept",
    },
  });
}
