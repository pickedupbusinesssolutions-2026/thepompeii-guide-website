/**
 * GetYourGuide campaign codes (cmp=…) say which part of the site a booking came from:
 * the product's own code plus "-home", "-tours", "-tickets", … (e.g. pompeii-private-family-tour-home).
 * Applied in the browser to every booking link on the page (components/analytics/BookingClicks.tsx).
 */
export const SECTION_CAMPAIGN: Record<string, string> = {
  "pompeii-tickets": "tickets",
  "tickets-and-tours": "tickets",
  tours: "tours",
  "plan-your-visit": "plan",
  "what-to-see": "sights",
  "travel-guide": "travel",
  "pompeii-and-beyond": "beyond",
};

/** The Tickets menu is the same on every page, so its links keep the owner's code exactly as written. */
const MENU_CAMPAIGN = "pompeii-menu";

const SUFFIX_RE = new RegExp(`-(?:home|${[...new Set(Object.values(SECTION_CAMPAIGN))].join("|")})$`);

/** The page's campaign suffix: "home" on the homepage, else from the article's section or the first URL segment. */
export function campaignSuffix(pathname: string, sectionSlug?: string | null) {
  if (pathname === "/" || pathname === "") return "home";
  return SECTION_CAMPAIGN[sectionSlug ?? ""] ?? SECTION_CAMPAIGN[pathname.split("/").filter(Boolean)[0] ?? ""] ?? null;
}

/** Same URL with cmp=<product code>-<suffix>. Links without a cmp, or pages without a suffix, keep the product's own code. */
export function withCampaign(url: string, suffix: string | null) {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return url;
  }
  const cmp = u.searchParams.get("cmp");
  if (!cmp || cmp === MENU_CAMPAIGN) return url;
  const base = cmp.replace(SUFFIX_RE, "");
  u.searchParams.set("cmp", suffix ? `${base}-${suffix}` : base);
  return u.href;
}
