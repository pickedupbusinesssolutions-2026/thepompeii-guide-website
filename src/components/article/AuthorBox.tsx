import { AuthorPhoto } from "@/components/ui/AuthorPhoto";
import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { LogoMark } from "@/components/layout/Logo";

type AuthorLike = { name: string; slug: string; role: string | null; bio: string | null; photoUrl: string | null; socials?: Prisma.JsonValue };
type Social = { label: string; url: string };

/** Icons for the profiles we link to; any other network shows its first letter. */
function SocialIcon({ label }: { label: string }) {
  const l = label.toLowerCase();
  if (l.includes("instagram"))
    return (
      <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
      </svg>
    );
  if (l.includes("linkedin"))
    return (
      <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="currentColor" aria-hidden="true">
        <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4v11H3v-11Zm6.5 0h3.8v1.5h.06c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.77 2.65 4.77 6.1v5.45h-4v-4.83c0-1.15-.02-2.63-1.6-2.63-1.6 0-1.85 1.25-1.85 2.55v4.91h-4v-11Z" />
      </svg>
    );
  return <span className="text-[0.8rem] font-bold" aria-hidden="true">{label.charAt(0).toUpperCase()}</span>;
}

export function AuthorBox({ author }: { author: AuthorLike }) {
  const socials = (Array.isArray(author.socials) ? author.socials : []).filter(
    (s): s is Social => !!s && typeof s === "object" && typeof (s as Social).url === "string" && /^https:\/\//.test((s as Social).url),
  );
  return (
    <section aria-label="About the author" className="mt-14 rounded-[6px] border border-line border-l-4 border-l-pompeian bg-paper p-5 sm:p-7">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          {author.photoUrl ? (
            <AuthorPhoto src={author.photoUrl} size={64} className="h-16 w-16 shrink-0 rounded-full object-cover" />
          ) : (
            <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-pompeian-soft">
              <LogoMark className="h-9 w-9 text-pompeian" />
            </span>
          )}
          <div>
            <p className="text-[0.7rem] font-bold uppercase tracking-[0.16em] text-pompeian">Researched &amp; written by</p>
            <p className="mt-0.5 font-serif text-xl font-semibold">
              <Link href={`/authors/${author.slug}/`} className="hover:text-pompeian hover:underline">{author.name}</Link>
            </p>
            {author.role && <p className="text-sm text-ink-muted">{author.role}</p>}
          </div>
        </div>
        {socials.length > 0 && (
          <ul className="flex shrink-0 gap-2" aria-label={`${author.name} on social media`}>
            {socials.map((s) => (
              <li key={s.url}>
                <a
                  href={s.url}
                  target="_blank"
                  rel="me noopener noreferrer"
                  className="grid h-9 w-9 place-items-center rounded-full border border-line text-ink-soft transition-colors hover:border-pompeian hover:bg-pompeian hover:text-ivory"
                >
                  <SocialIcon label={s.label} />
                  <span className="sr-only">{s.label} (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
      {author.bio && <p className="mt-4 text-[0.98rem] leading-relaxed text-ink-soft">{author.bio}</p>}
      <p className="mt-4 border-t border-line pt-3 text-sm">
        <Link href="/editorial-policy/" className="link">How we research and update our guides</Link>
      </p>
    </section>
  );
}
