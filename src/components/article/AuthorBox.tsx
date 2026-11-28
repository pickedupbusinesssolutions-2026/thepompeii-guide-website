import { AuthorPhoto } from "@/components/ui/AuthorPhoto";
import Link from "next/link";
import { LogoMark } from "@/components/layout/Logo";

type AuthorLike = { name: string; slug: string; role: string | null; bio: string | null; photoUrl: string | null };

export function AuthorBox({ author }: { author: AuthorLike }) {
  return (
    <section aria-label="About the author" className="mt-14 rounded-[6px] border border-line border-l-4 border-l-pompeian bg-paper p-5 sm:p-7">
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
      {author.bio && <p className="mt-4 text-[0.98rem] leading-relaxed text-ink-soft">{author.bio}</p>}
      <p className="mt-4 border-t border-line pt-3 text-sm">
        <Link href="/editorial-policy/" className="link">How we research and update our guides</Link>
      </p>
    </section>
  );
}
