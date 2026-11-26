import { SITE } from "@/lib/site";

export function cn(...parts: (string | false | null | undefined)[]) {
  return parts.filter(Boolean).join(" ");
}

/** ASCII, lowercase, hyphenated. "Pompeii & Vesuvius" → "pompeii-vesuvius". */
export function slugify(input: string) {
  return input
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90)
    .replace(/-+$/g, "");
}

/** Public URL path for an article or category path segment ("a/b" → "/a/b/"). */
export function toHref(path: string) {
  const clean = path.replace(/^\/+|\/+$/g, "");
  return clean ? `/${clean}/` : "/";
}

export function absoluteUrl(href: string) {
  if (/^https?:\/\//i.test(href)) return href;
  return `${SITE.url}${href.startsWith("/") ? href : `/${href}`}`;
}

const dateFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Rome" });
export function formatDate(d: Date | string | null | undefined) {
  if (!d) return "";
  return dateFmt.format(typeof d === "string" ? new Date(d) : d);
}

export function isoDate(d: Date | null | undefined) {
  return d ? d.toISOString() : undefined;
}

export function stripHtml(html: string) {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

export function wordCount(html: string) {
  const text = stripHtml(html);
  return text ? text.split(" ").length : 0;
}

export function readingMinutes(html: string) {
  return Math.max(1, Math.round(wordCount(html) / 220));
}

export function truncate(s: string, max: number) {
  if (s.length <= max) return s;
  const cut = s.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ") > max * 0.6 ? cut.lastIndexOf(" ") : cut.length)}…`;
}

/** "2026-05-01T09:30" interpreted as Europe/Rome wall-clock time. */
export function parseRomeDateTime(v: string | null | undefined): Date | null {
  if (!v) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?$/.exec(v);
  if (!m) return null;
  const [, y, mo, d, h = "12", mi = "00"] = m;
  // Find the offset Rome had at that moment (CET +1 / CEST +2).
  const guess = new Date(Date.UTC(+y, +mo - 1, +d, +h, +mi));
  const romeHour = Number(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: "Europe/Rome" }).format(guess));
  const offset = ((romeHour - guess.getUTCHours() + 24) % 24) || 1;
  return new Date(guess.getTime() - offset * 3_600_000);
}

/** Date → "YYYY-MM-DDTHH:mm" in Europe/Rome, for datetime-local inputs. */
export function toRomeInput(d: Date | null | undefined, withTime = true) {
  if (!d) return "";
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", { year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "Europe/Rome" })
      .formatToParts(d)
      .map((x) => [x.type, x.value]),
  );
  const date = `${p.year}-${p.month}-${p.day}`;
  return withTime ? `${date}T${p.hour}:${p.minute}` : date;
}
