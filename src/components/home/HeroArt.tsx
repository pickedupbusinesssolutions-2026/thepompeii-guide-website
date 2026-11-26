/** Original line illustration: Vesuvius above a Doric colonnade and the Forum's raised podium. */
export function HeroArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 560 420" className={className} role="img" aria-labelledby="hero-art-title">
      <title id="hero-art-title">Illustration of Mount Vesuvius rising behind the columns of Pompeii</title>
      <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        {/* sun */}
        <circle cx="430" cy="92" r="34" strokeWidth="1.5" opacity="0.55" />
        {/* Vesuvius — twin profile (Somma + Gran Cono) */}
        <path d="M0 262 C60 250 96 236 132 212 C170 186 196 150 222 128 C236 116 246 112 256 118 L270 108 C282 100 294 102 304 112 C330 140 356 176 392 206 C430 238 484 254 560 262" strokeWidth="2.2" />
        <path d="M222 128 C214 112 214 98 226 90 M256 118 C262 104 272 98 284 100" strokeWidth="1.4" opacity="0.6" />
        {/* plume */}
        <path d="M262 96 C252 74 268 58 258 38 C252 26 262 12 276 8" strokeWidth="1.3" opacity="0.45" strokeDasharray="2 6" />
        {/* hatch lines on slopes */}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <path key={i} d={`M${150 + i * 14} ${222 - i * 12} l${-18 + i * 2} 30`} strokeWidth="1" opacity="0.35" />
        ))}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <path key={`r${i}`} d={`M${318 + i * 14} ${132 + i * 14} l${16 - i * 2} 30`} strokeWidth="1" opacity="0.35" />
        ))}
        {/* ground line */}
        <path d="M0 300 H560" strokeWidth="1.6" opacity="0.7" />
        {/* podium + colonnade */}
        <path d="M70 300 V292 H490 V300" strokeWidth="1.8" />
        <path d="M84 292 V286 H476 V292" strokeWidth="1.6" />
        {Array.from({ length: 9 }, (_, i) => {
          const x = 104 + i * 44;
          const broken = i === 2 || i === 6;
          const top = broken ? 236 + (i === 2 ? 10 : 22) : 196;
          return (
            <g key={i}>
              <path d={`M${x} 286 V${top}`} strokeWidth="2" />
              <path d={`M${x + 16} 286 V${top}`} strokeWidth="2" />
              {[0, 1, 2].map((f) => (
                <path key={f} d={`M${x + 4 + f * 4} 284 V${top + 4}`} strokeWidth="0.8" opacity="0.4" />
              ))}
              {broken ? <path d={`M${x - 2} ${top} l6 -5 l6 4 l6 -6 l4 7`} strokeWidth="1.6" /> : <path d={`M${x - 5} ${top} H${x + 21} M${x - 2} ${top - 6} H${x + 18}`} strokeWidth="1.8" />}
            </g>
          );
        })}
        {/* fragment of architrave over first columns */}
        <path d="M96 190 H252 M96 182 H244" strokeWidth="1.8" />
        <path d="M252 190 l-8 -8" strokeWidth="1.2" />
        {/* paving stones */}
        {Array.from({ length: 12 }, (_, i) => (
          <path key={`p${i}`} d={`M${20 + i * 46} 318 l24 0 M${40 + i * 46} 334 l30 0`} strokeWidth="1" opacity="0.4" />
        ))}
        <path d="M0 350 H560" strokeWidth="1" opacity="0.35" />
      </g>
    </svg>
  );
}
