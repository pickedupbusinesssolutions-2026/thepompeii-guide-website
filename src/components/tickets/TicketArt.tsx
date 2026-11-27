import { useId } from "react";
import { cn } from "@/lib/utils";

export type TicketScene = "ruins" | "forum" | "villa" | "volcano" | "coast" | "courtyard" | "herculaneum";

/** Pick an illustration for a product that has no licensed photo yet. */
export function sceneFor(slug: string, categories: string[]): TicketScene {
  if (/villa/.test(slug)) return "villa";
  if (/herculaneum/.test(slug)) return "herculaneum";
  if (/amalfi|positano|sorrento/.test(slug)) return "coast";
  if (/naples|vesuvius/.test(slug)) return "volcano";
  if (/rome/.test(slug)) return "ruins";
  if (/private|family|small-group/.test(slug) || categories.includes("PRIVATE_TOUR")) return "courtyard";
  if (categories.includes("ENTRY_TICKET")) return "forum";
  if (categories.includes("DAY_TRIP")) return "volcano";
  return "ruins";
}

/**
 * Original flat illustrations drawn for this site (no third-party imagery, ~2 KB each, no layout shift).
 * Decorative: the product title carries the meaning, so the SVG is aria-hidden.
 */
export function TicketArt({ scene, className }: { scene: TicketScene; className?: string }) {
  const id = useId().replace(/:/g, "");
  const sky = `sky-${id}`;
  const sea = `sea-${id}`;
  return (
    <svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" className={cn("block h-full w-full", className)} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={sky} x1="0" y1="0" x2="0" y2="1">
          {scene === "coast" || scene === "herculaneum" || scene === "forum" ? (
            <>
              <stop offset="0" stopColor="#bcdde0" />
              <stop offset="1" stopColor="#f6e7cc" />
            </>
          ) : scene === "volcano" ? (
            <>
              <stop offset="0" stopColor="#f1c48e" />
              <stop offset="1" stopColor="#e7925f" />
            </>
          ) : scene === "courtyard" ? (
            <>
              <stop offset="0" stopColor="#dbe6cf" />
              <stop offset="1" stopColor="#f5ecd8" />
            </>
          ) : (
            <>
              <stop offset="0" stopColor="#f6d9a9" />
              <stop offset="1" stopColor="#eaa673" />
            </>
          )}
        </linearGradient>
        <linearGradient id={sea} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3d7f8c" />
          <stop offset="1" stopColor="#24505b" />
        </linearGradient>
      </defs>

      {scene === "villa" ? <Villa /> : <rect width="400" height="250" fill={`url(#${sky})`} />}

      {(scene === "ruins" || scene === "forum") && (
        <>
          <circle cx="310" cy="72" r="30" fill="#fbe7c2" />
          <path d="M0 158 L96 138 L156 84 Q172 72 186 80 L198 74 Q212 66 226 80 L292 128 L400 146 V250 H0Z" fill="#b3705a" />
          <path d="M0 176 Q120 160 240 170 T400 166 V250 H0Z" fill="#c98d62" />
          <Colonnade x={46} y={150} count={7} gap={30} color="#f4e6cf" shade="#d9c2a0" broken={[4]} />
          <rect y="212" width="400" height="38" fill="#9a6544" />
          <path d="M0 212 H400" stroke="#7e5034" strokeWidth="3" />
          <Stones />
        </>
      )}

      {scene === "volcano" && (
        <>
          <g fill="#fff4e2" opacity="0.85">
            <ellipse cx="196" cy="44" rx="34" ry="13" />
            <ellipse cx="226" cy="32" rx="26" ry="11" />
            <ellipse cx="172" cy="30" rx="20" ry="9" />
          </g>
          <path d="M0 170 L70 150 L150 70 Q168 56 184 64 L200 58 Q216 54 230 66 L310 140 L400 156 V250 H0Z" fill="#7c3f33" />
          <path d="M150 70 Q168 56 184 64 L200 58 Q216 54 230 66 L248 84 Q222 78 200 86 Q176 78 136 86Z" fill="#5e2d25" />
          <path d="M0 192 Q100 176 200 186 T400 180 V250 H0Z" fill="#b8764e" />
          <Colonnade x={250} y={190} count={4} gap={26} color="#f4e6cf" shade="#d6bd98" small />
          <rect y="224" width="400" height="26" fill="#8a5638" />
        </>
      )}

      {scene === "coast" && (
        <>
          <circle cx="86" cy="64" r="26" fill="#fff2d6" />
          <rect y="160" width="400" height="90" fill={`url(#${sea})`} />
          <g stroke="#bfe0e4" strokeWidth="2" strokeLinecap="round" opacity="0.6">
            <path d="M40 190 h34 M120 206 h26 M70 226 h40 M180 236 h30" />
          </g>
          <path d="M190 250 L214 150 Q236 92 272 80 L300 66 Q340 70 362 104 L400 126 V250Z" fill="#4d5a37" />
          <path d="M212 160 Q232 112 262 102 L300 92 Q332 98 352 120 L374 140 L372 250 H206Z" fill="#5f6d45" />
          <Houses />
          <path d="M276 250 Q296 226 330 230 Q368 232 400 214 V250Z" fill="#3f4a2d" />
        </>
      )}

      {scene === "courtyard" && (
        <>
          <rect y="60" width="400" height="22" fill="#b65a36" />
          <rect y="82" width="400" height="6" fill="#8f4528" />
          <Colonnade x={22} y={88} count={10} gap={40} color="#f7ecd8" shade="#dcc8a6" tall />
          <rect y="196" width="400" height="54" fill="#6b7a4c" />
          <ellipse cx="200" cy="214" rx="64" ry="12" fill="#a9c7c9" />
          <ellipse cx="200" cy="211" rx="46" ry="7" fill="#d4e6e6" />
          <path d="M70 200 q8 -46 14 -64 q6 18 12 64z M318 200 q8 -46 14 -64 q6 18 12 64z" fill="#3f4a2d" />
          <rect y="236" width="400" height="14" fill="#8a6a46" />
        </>
      )}

      {scene === "herculaneum" && (
        <>
          <path d="M0 132 L90 118 L160 66 Q176 56 190 62 L206 56 Q220 52 232 64 L300 112 L400 126 V250 H0Z" fill="#9b8f86" />
          <rect y="168" width="400" height="82" fill={`url(#${sea})`} />
          <rect x="0" y="150" width="400" height="22" fill="#c9a77f" />
          <g fill="#e9d6b6">
            <rect x="30" y="112" width="250" height="44" />
          </g>
          <g fill="#4a3424">
            {[44, 92, 140, 188, 236].map((x) => (
              <path key={x} d={`M${x} 156 V132 a14 14 0 0 1 28 0 V156Z`} />
            ))}
          </g>
          <rect x="30" y="106" width="250" height="8" fill="#b65a36" />
          <g stroke="#bfe0e4" strokeWidth="2" strokeLinecap="round" opacity="0.55">
            <path d="M60 196 h40 M170 214 h30 M260 200 h44 M320 230 h30" />
          </g>
        </>
      )}
    </svg>
  );
}

function Colonnade({ x, y, count, gap, color, shade, broken = [], small = false, tall = false }: { x: number; y: number; count: number; gap: number; color: string; shade: string; broken?: number[]; small?: boolean; tall?: boolean }) {
  const h = tall ? 108 : small ? 34 : 62;
  const w = small ? 9 : tall ? 12 : 13;
  return (
    <g>
      {!tall && <rect x={x - 10} y={y - 9} width={(count - 1) * gap + w + 20} height={small ? 6 : 9} fill={color} />}
      {Array.from({ length: count }, (_, i) => {
        if (broken.includes(i)) return <rect key={i} x={x + i * gap} y={y + h * 0.55} width={w} height={h * 0.45} fill={color} />;
        return (
          <g key={i}>
            <rect x={x + i * gap} y={y} width={w} height={h} fill={color} />
            <rect x={x + i * gap + w * 0.62} y={y} width={w * 0.38} height={h} fill={shade} />
            <rect x={x + i * gap - 2} y={y - 3} width={w + 4} height="4" fill={color} />
          </g>
        );
      })}
    </g>
  );
}

function Stones() {
  return (
    <g fill="#b98458">
      <rect x="20" y="222" width="46" height="10" rx="2" />
      <rect x="84" y="230" width="38" height="9" rx="2" />
      <rect x="150" y="221" width="52" height="10" rx="2" />
      <rect x="228" y="232" width="40" height="9" rx="2" />
      <rect x="296" y="222" width="48" height="10" rx="2" />
      <rect x="356" y="232" width="34" height="9" rx="2" />
    </g>
  );
}

function Houses() {
  const hs: [number, number, string][] = [
    [238, 132, "#f3e2c4"],
    [256, 120, "#e9b679"],
    [276, 112, "#f6efe2"],
    [298, 104, "#d98c5f"],
    [320, 112, "#f3e2c4"],
    [246, 152, "#d98c5f"],
    [268, 140, "#f6efe2"],
    [292, 128, "#efd08e"],
    [314, 134, "#f6efe2"],
    [338, 126, "#e9b679"],
    [262, 168, "#efd08e"],
    [286, 156, "#f3e2c4"],
    [312, 154, "#d98c5f"],
    [336, 146, "#f6efe2"],
  ];
  return (
    <g>
      {hs.map(([x, y, c], i) => (
        <g key={i}>
          <rect x={x} y={y} width="18" height="14" fill={c} />
          <rect x={x + 6} y={y + 5} width="5" height="5" fill="#3f4a2d" opacity="0.55" />
        </g>
      ))}
    </g>
  );
}

function Villa() {
  return (
    <g>
      <rect width="400" height="250" fill="#9b2a1e" />
      <rect y="0" width="400" height="26" fill="#1d1915" />
      <path d="M0 26 H400" stroke="#b8862f" strokeWidth="3" />
      <g fill="none" stroke="#e0b46a" strokeWidth="2.5">
        <rect x="34" y="50" width="96" height="126" />
        <rect x="152" y="50" width="96" height="126" />
        <rect x="270" y="50" width="96" height="126" />
      </g>
      <g fill="#7a1f15">
        <rect x="42" y="58" width="80" height="110" />
        <rect x="160" y="58" width="80" height="110" />
        <rect x="278" y="58" width="80" height="110" />
      </g>
      {/* draped figures, abstracted */}
      <g fill="#f1d7b0">
        <circle cx="82" cy="86" r="9" />
        <path d="M70 160 q12 -56 12 -62 q0 6 14 62z" />
        <circle cx="200" cy="82" r="9" />
        <path d="M184 160 q10 -60 16 -66 q8 8 18 66z" />
        <circle cx="318" cy="88" r="9" />
        <path d="M306 160 q12 -54 12 -60 q2 6 14 60z" />
      </g>
      <g fill="#1d1915">
        <path d="M78 116 q4 -10 18 -2 l-4 10z" />
        <path d="M194 112 q-6 -10 -18 0 l6 8z" />
      </g>
      <rect y="190" width="400" height="60" fill="#1d1915" />
      <g stroke="#b8862f" strokeWidth="2" fill="none">
        <path d="M0 200 H400 M0 240 H400" />
        <path d="M10 220 h16 v-10 h-10 v6 M50 220 h16 v-10 h-10 v6 M90 220 h16 v-10 h-10 v6 M130 220 h16 v-10 h-10 v6 M170 220 h16 v-10 h-10 v6 M210 220 h16 v-10 h-10 v6 M250 220 h16 v-10 h-10 v6 M290 220 h16 v-10 h-10 v6 M330 220 h16 v-10 h-10 v6 M370 220 h16 v-10 h-10 v6" />
      </g>
    </g>
  );
}
