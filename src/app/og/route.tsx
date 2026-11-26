import { ImageResponse } from "next/og";

/**
 * Branded 1200×630 social card, used when an article has no image of its own.
 * /og/?title=…&kicker=…  — text only, cached for a year by the CDN.
 */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const title = (searchParams.get("title") || "The Pompeii Guide").slice(0, 120);
  const kicker = (searchParams.get("kicker") || "Visitor guide").slice(0, 40);
  const size = title.length > 70 ? 58 : title.length > 40 ? 68 : 80;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#9b2a1e", color: "#f8f4ec", padding: "70px 80px", fontFamily: "serif" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 26, letterSpacing: 6, textTransform: "uppercase", opacity: 0.85 }}>
          <div style={{ width: 54, height: 2, background: "#e0b46a" }} />
          {kicker}
        </div>
        <div style={{ display: "flex", fontSize: size, lineHeight: 1.08, fontWeight: 700, maxWidth: 1000 }}>{title}</div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", fontSize: 30 }}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: 18, letterSpacing: 8, opacity: 0.75 }}>THE</span>
            <span style={{ fontWeight: 700 }}>Pompeii Guide</span>
          </div>
          <svg width="260" height="90" viewBox="0 0 260 90">
            <path d="M0 80 L70 64 L110 30 L126 22 L138 28 L150 20 L170 36 L210 60 L260 74" stroke="#f8f4ec" strokeWidth="3" fill="none" opacity="0.6" />
          </svg>
        </div>
      </div>
    ),
    { width: 1200, height: 630, headers: { "Cache-Control": "public, max-age=31536000, immutable" } },
  );
}
