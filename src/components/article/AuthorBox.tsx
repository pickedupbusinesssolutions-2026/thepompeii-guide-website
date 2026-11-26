import Image from "next/image";
import Link from "next/link";
import { LogoMark } from "@/components/layout/Logo";

type AuthorLike = { name: string; slug: string; role: string | null; bio: string | null; photoUrl: string | null };

export function AuthorBox({ author }: { author: AuthorLike }) {
  return (
    <section aria-label="About the author" className="mt-14 flex gap-5 border-t-2 border-ink pt-6">
      {author.photoUrl ? (
        <Image src={author.photoUrl} alt="" width={64} height={64} className="h-16 w-16 shrink-0 rounded-full object-cover" />
      ) : (
        <LogoMark className="h-14 w-14 text-pompeian" />
      )}
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-ink-muted">Written by</p>
        <p className="mt-1 font-serif text-lg font-semibold">
          <Link href={`/authors/${author.slug}/`} className="hover:text-pompeian hover:underline">{author.name}</Link>
        </p>
        {author.role && <p className="text-sm text-ink-muted">{author.role}</p>}
        {author.bio && <p className="mt-2 text-[0.97rem] leading-relaxed text-ink-soft">{author.bio}</p>}
        <p className="mt-2 text-sm">
          <Link href="/editorial-policy/" className="link">How we research and update our guides</Link>
        </p>
      </div>
    </section>
  );
}
