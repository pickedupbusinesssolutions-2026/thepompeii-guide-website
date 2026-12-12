import { llmsTxt } from "@/lib/agents/markdown";

export const revalidate = 3600;

/** https://llmstxt.org — a short Markdown index of the site for AI agents. */
export async function GET() {
  return new Response(await llmsTxt(), {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=0, s-maxage=3600" },
  });
}
