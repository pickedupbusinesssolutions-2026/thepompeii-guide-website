import "server-only";
import { currentPaths, getArticleByPath } from "@/lib/content/queries";
import { readFaqs } from "@/lib/content/article-props";
import { TICKET_FAQ_PICKS } from "@/lib/content/tickets-page";

/** The picked questions with the answers as published in their guide. Edited or deleted in Admin: they follow. */
export async function getTicketFaqs() {
  const paths = await currentPaths(TICKET_FAQ_PICKS.map((p) => p.path));
  const lists = await Promise.all(
    TICKET_FAQ_PICKS.map(async ({ path, questions }) => {
      const article = await getArticleByPath(paths.get(path) ?? path);
      const faqs = article ? readFaqs(article.faqs) : [];
      return questions.flatMap((q) => faqs.find((f) => f.q.trim() === q) ?? []);
    }),
  );
  return lists.flat();
}
