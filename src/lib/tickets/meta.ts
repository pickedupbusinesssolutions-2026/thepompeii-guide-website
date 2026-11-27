/** Labels and formatting for ticket products. No server-only imports: used by the admin forms too. */

export const TICKET_CATEGORIES = ["ENTRY_TICKET", "SKIP_THE_LINE", "GUIDED_TOUR", "PRIVATE_TOUR", "COMBO_TOUR", "DAY_TRIP"] as const;
export type TicketCategoryKey = (typeof TICKET_CATEGORIES)[number];

export const CATEGORY_LABEL: Record<TicketCategoryKey, { one: string; many: string; filter: string; token: string }> = {
  ENTRY_TICKET: { one: "Entry ticket", many: "Entry tickets", filter: "Entry tickets", token: "entry" },
  SKIP_THE_LINE: { one: "Skip-the-line", many: "Skip-the-line", filter: "Skip-the-line", token: "skip" },
  GUIDED_TOUR: { one: "Guided tour", many: "Guided tours", filter: "Guided tours", token: "guided" },
  PRIVATE_TOUR: { one: "Private tour", many: "Private tours", filter: "Private tours", token: "private" },
  COMBO_TOUR: { one: "Combo tour", many: "Combo tours", filter: "Combo tours", token: "combo" },
  DAY_TRIP: { one: "Day trip", many: "Day trips", filter: "Day trips", token: "daytrip" },
};

export const TICKET_BADGES = [
  "EDITORS_PICK",
  "MOST_POPULAR",
  "BEST_SELLER",
  "TOP_RATED",
  "BEST_VALUE",
  "SKIP_THE_LINE",
  "EARLY_ACCESS",
  "PRIVATE_TOUR",
  "COMBO_TICKET",
  "FAMILY_FRIENDLY",
  "NEW",
] as const;
export type TicketBadgeKey = (typeof TICKET_BADGES)[number];

export const BADGE_LABEL: Record<TicketBadgeKey, string> = {
  EDITORS_PICK: "Our top pick",
  MOST_POPULAR: "Most popular",
  BEST_SELLER: "Best seller",
  TOP_RATED: "Top rated",
  BEST_VALUE: "Best value",
  SKIP_THE_LINE: "Skip the line",
  EARLY_ACCESS: "Early access",
  PRIVATE_TOUR: "Private tour",
  COMBO_TICKET: "Combo ticket",
  FAMILY_FRIENDLY: "Family friendly",
  NEW: "New",
};

/** Badges that are claims about sales or reviews: only use them with provider data that backs them up. */
export const CLAIM_BADGES: TicketBadgeKey[] = ["MOST_POPULAR", "BEST_SELLER", "TOP_RATED"];

/** "€49" — whole euros when the price is whole, never converted between currencies. */
export function formatPrice(amount: number, currency = "EUR") {
  try {
    return new Intl.NumberFormat("en-IE", {
      style: "currency",
      currency,
      minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${amount} ${currency}`;
  }
}

/** Only absolute https URLs count as a bookable affiliate destination. */
export function isSafeAffiliateUrl(url: string | null | undefined): url is string {
  if (!url) return false;
  try {
    const u = new URL(url);
    return u.protocol === "https:" && !!u.hostname && !u.username && !u.password;
  } catch {
    return false;
  }
}

/** Short chip text for a cancellation policy, e.g. "Free cancellation up to 24 hours before" → "Free cancellation". */
export function shortCancellation(text: string | null | undefined) {
  if (!text) return null;
  return /^free cancellation/i.test(text) ? "Free cancellation" : text;
}

export function productGoHref(slug: string) {
  return `/go/p/${slug}/`;
}
