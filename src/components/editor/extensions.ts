import { Mark, Node, mergeAttributes } from "@tiptap/react";

/**
 * Custom editor nodes. Each one maps to a single semantic element so stored HTML stays clean:
 *   box      → <aside data-box="info|tip|warning|verify|highlight|pros|cons">…</aside>
 *   ctaBlock → <aside data-cta="key" data-title data-text data-label></aside>  (rendered as a CTA box on the site)
 *   affLink  → <a data-aff="key">text</a>                                       (→ /go/key/ rel="sponsored")
 *   figure   → <figure><img …><figcaption>…</figcaption></figure>
 */

export const BOX_OPTIONS = [
  { kind: "info", label: "Good to know (info)" },
  { kind: "tip", label: "Editor’s tip" },
  { kind: "warning", label: "Important / warning" },
  { kind: "verify", label: "Check before you go (needs verification)" },
  { kind: "highlight", label: "Highlight" },
  { kind: "pros", label: "Pros" },
  { kind: "cons", label: "Cons" },
] as const;

export const Box = Node.create({
  name: "box",
  group: "block",
  content: "block+",
  defining: true,
  addAttributes() {
    return {
      kind: {
        default: "info",
        parseHTML: (el) => el.getAttribute("data-box") || "info",
        renderHTML: (attrs) => ({ "data-box": attrs.kind }),
      },
    };
  },
  parseHTML() {
    return [{ tag: "aside[data-box]" }];
  },
  renderHTML({ HTMLAttributes }) {
    return ["aside", mergeAttributes(HTMLAttributes), 0];
  },
});

export const CtaBlock = Node.create({
  name: "ctaBlock",
  group: "block",
  atom: true,
  selectable: true,
  draggable: true,
  addAttributes() {
    return {
      key: { default: "" },
      title: { default: "" },
      text: { default: "" },
      label: { default: "" },
    };
  },
  parseHTML() {
    return [
      {
        tag: "aside[data-cta]",
        priority: 60,
        getAttrs: (el) => ({
          key: (el as HTMLElement).getAttribute("data-cta") ?? "",
          title: (el as HTMLElement).getAttribute("data-title") ?? "",
          text: (el as HTMLElement).getAttribute("data-text") ?? "",
          label: (el as HTMLElement).getAttribute("data-label") ?? "",
        }),
      },
    ];
  },
  renderHTML({ node }) {
    const a = node.attrs;
    return ["aside", { "data-cta": a.key, "data-title": a.title, "data-text": a.text, "data-label": a.label }];
  },
  addNodeView() {
    return ({ node }) => {
      const dom = document.createElement("aside");
      dom.setAttribute("data-cta", node.attrs.key);
      dom.contentEditable = "false";
      const t = document.createElement("strong");
      t.textContent = `Booking box: ${node.attrs.title || "(no title)"}`;
      const p = document.createElement("div");
      p.textContent = `${node.attrs.text || ""} — Button: “${node.attrs.label || "default label"}” → /go/${node.attrs.key}/`;
      p.style.fontSize = "0.85rem";
      dom.append(t, p);
      return { dom };
    };
  },
});

/** Ticket product cards: <aside data-products="slug,slug" data-variant="grid|feature|table">, rendered as real cards on the site. */
export const ProductsBlock = Node.create({
  name: "productsBlock",
  group: "block",
  atom: true,
  selectable: true,
  draggable: true,
  addAttributes() {
    // labels: the doc's wording per product ("|"-separated); gygTour / gygCmp: a GetYourGuide widget (variant "widget").
    return { products: { default: "" }, variant: { default: "grid" }, labels: { default: "" }, gygTour: { default: "" }, gygCmp: { default: "" } };
  },
  parseHTML() {
    return [
      {
        tag: "aside[data-products]",
        priority: 70,
        getAttrs: (el) => ({
          products: (el as HTMLElement).getAttribute("data-products") ?? "",
          variant: (el as HTMLElement).getAttribute("data-variant") || "grid",
          labels: (el as HTMLElement).getAttribute("data-labels") ?? "",
          gygTour: (el as HTMLElement).getAttribute("data-gyg-tour") ?? "",
          gygCmp: (el as HTMLElement).getAttribute("data-gyg-cmp") ?? "",
        }),
      },
    ];
  },
  renderHTML({ node }) {
    const a = node.attrs;
    const out: Record<string, string> = { "data-products": a.products };
    if (a.variant && a.variant !== "grid") out["data-variant"] = a.variant;
    if (a.labels) out["data-labels"] = a.labels;
    if (a.gygTour) out["data-gyg-tour"] = a.gygTour;
    if (a.gygCmp) out["data-gyg-cmp"] = a.gygCmp;
    return ["aside", out];
  },
  addNodeView() {
    return ({ node }) => {
      const dom = document.createElement("aside");
      dom.setAttribute("data-cta", "");
      dom.contentEditable = "false";
      const t = document.createElement("strong");
      const widget = node.attrs.variant === "widget";
      t.textContent = widget ? `GetYourGuide widget (tour ${node.attrs.gygTour})` : node.attrs.labels ? "Top Tickets" : `Ticket cards (${node.attrs.variant || "grid"})`;
      const p = document.createElement("div");
      p.textContent = widget
        ? `Campaign: ${node.attrs.gygCmp || "—"}`
        : node.attrs.labels
          ? String(node.attrs.labels).split("|").join(" · ")
          : node.attrs.products === "all"
            ? "All published products"
            : String(node.attrs.products).split(",").join(", ");
      p.style.fontSize = "0.85rem";
      dom.append(t, p);
      return { dom };
    };
  },
});

export const AffLink = Mark.create({
  name: "affLink",
  priority: 1100,
  inclusive: false,
  excludes: "link",
  addAttributes() {
    return { key: { default: "", parseHTML: (el) => el.getAttribute("data-aff") ?? "", renderHTML: (a) => ({ "data-aff": a.key }) } };
  },
  parseHTML() {
    return [{ tag: "a[data-aff]", priority: 60 }];
  },
  renderHTML({ HTMLAttributes }) {
    return ["a", mergeAttributes(HTMLAttributes), 0];
  },
});

export const Figure = Node.create({
  name: "figure",
  group: "block",
  atom: true,
  draggable: true,
  selectable: true,
  addAttributes() {
    return {
      src: { default: "" },
      alt: { default: "" },
      caption: { default: "" },
      width: { default: null },
      height: { default: null },
    };
  },
  parseHTML() {
    return [
      {
        tag: "figure",
        getAttrs: (el) => {
          const img = (el as HTMLElement).querySelector("img");
          if (!img) return false;
          return {
            src: img.getAttribute("src") ?? "",
            alt: img.getAttribute("alt") ?? "",
            width: img.getAttribute("width"),
            height: img.getAttribute("height"),
            caption: (el as HTMLElement).querySelector("figcaption")?.textContent?.trim() ?? "",
          };
        },
      },
      {
        tag: "img[src]",
        getAttrs: (el) => ({
          src: (el as HTMLElement).getAttribute("src") ?? "",
          alt: (el as HTMLElement).getAttribute("alt") ?? "",
          width: (el as HTMLElement).getAttribute("width"),
          height: (el as HTMLElement).getAttribute("height"),
        }),
      },
    ];
  },
  renderHTML({ node }) {
    const { src, alt, caption, width, height } = node.attrs;
    const img: Record<string, string> = { src, alt: alt ?? "" };
    if (width) img.width = String(width);
    if (height) img.height = String(height);
    return caption ? ["figure", ["img", img], ["figcaption", caption]] : ["figure", ["img", img]];
  },
});
