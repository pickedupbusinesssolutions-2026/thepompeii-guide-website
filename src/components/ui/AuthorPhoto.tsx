import Image from "next/image";

/** Gravatar serves any size on request: ask for exactly what is shown (2× for sharp screens). */
function sized(url: string, px: number) {
  try {
    const u = new URL(url);
    if (!/(^|\.)gravatar\.com$/.test(u.hostname)) return null;
    u.searchParams.set("s", String(px));
    return u.toString();
  } catch {
    return null;
  }
}

/**
 * Author photo. Remote profile photos (Gravatar) load directly from their host at the right size,
 * so no image host needs configuring; photos uploaded to this site go through next/image.
 */
export function AuthorPhoto({ src, size, alt = "", className }: { src: string; size: number; alt?: string; className?: string }) {
  const remote = sized(src, size * 2);
  if (remote) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- remote avatar served pre-sized by Gravatar
      <img src={remote} srcSet={`${sized(src, size)} 1x, ${remote} 2x`} alt={alt} width={size} height={size} decoding="async" className={className} />
    );
  }
  return <Image src={src} alt={alt} width={size} height={size} className={className} />;
}
