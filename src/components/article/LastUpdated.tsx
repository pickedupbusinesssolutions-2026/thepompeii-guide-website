import { formatDate } from "@/lib/utils";

export function LastUpdated({ published, updated }: { published: Date | null; updated: Date | null }) {
  const showUpdated = updated && published && updated.getTime() - published.getTime() > 86_400_000;
  return (
    <span>
      {published && (
        <>
          Published <time dateTime={published.toISOString()}>{formatDate(published)}</time>
        </>
      )}
      {showUpdated && (
        <>
          <span aria-hidden="true"> · </span>
          Updated <time dateTime={updated.toISOString()}>{formatDate(updated)}</time>
        </>
      )}
    </span>
  );
}
