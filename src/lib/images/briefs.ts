import { SHAPE_SPEC, type Shape } from "@/lib/images/planner";

type Slot = { role: string; sectionId: string | null; subject: string; shape: Shape; brief: string | null; alt: string; url: string | null };

const ROLE_LABEL: Record<string, string> = { FEATURED: "Featured / hero photo", INLINE: "Inline photo", GALLERY: "Gallery photo" };

/**
 * Markdown hand-off for the image-generation step (Antigravity / Gemini, or a photographer):
 * one block per open slot with the file name to save under, the size, and the full prompt.
 */
export function briefsMarkdown(articles: { title: string; path: string; sections: Map<string, string>; slots: Slot[] }[], siteUrl: string) {
  const out: string[] = [
    "# Pompeii Guide — photo briefs",
    "",
    "How to use: generate (or shoot) each photo from its prompt at the stated size, save it under the given file name,",
    "then upload all files at once in Admin → Article photos → the article → \"Upload several\". Files are matched by name.",
    "Check that each photo is accurate and that its alt text describes what the final picture really shows.",
    "",
  ];
  for (const a of articles) {
    const open = a.slots.filter((s) => !s.url);
    if (!open.length) continue;
    out.push(`## ${a.title}`, `${siteUrl}/${a.path}/`, "");
    open.forEach((s, i) => {
      const spec = SHAPE_SPEC[s.shape];
      const where = s.sectionId ? `section "${a.sections.get(s.sectionId) ?? s.sectionId}"` : s.role === "FEATURED" ? "top of the article" : "after the introduction";
      out.push(
        `### ${i + 1}. ${s.subject}`,
        `- ${ROLE_LABEL[s.role] ?? s.role}, ${where}`,
        `- Save as: \`${s.subject}.png\` (or .jpg / .webp)`,
        `- Size: ${spec.size} (${spec.ratio} ${spec.orientation}) — ${spec.use}`,
        `- Alt text: ${s.alt || "(write after the photo exists)"}`,
        "",
        "```text",
        s.brief || `Professional travel photograph: ${s.subject.replace(/-/g, " ")}.`,
        "```",
        "",
      );
    });
  }
  return out.join("\n");
}
