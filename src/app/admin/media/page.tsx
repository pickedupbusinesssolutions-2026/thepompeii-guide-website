import { db } from "@/lib/db";
import { deleteMedia, updateMedia } from "@/server/actions/media.actions";
import { MediaUploader } from "@/components/admin/MediaUploader";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { inputCls } from "@/components/admin/fields";

export const metadata = { title: "Media library" };

export default async function MediaAdmin() {
  const media = await db.media.findMany({ orderBy: { createdAt: "desc" }, take: 200 });
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-semibold">Media library</h1>
      <p className="max-w-3xl text-sm text-stone-600">
        Upload only images you own or are licensed to use, and add the credit in the caption when the licence requires it. Files are named from the alt
        text (e.g. <code>pompeii-forum-ancient-ruins-3f2a.webp</code>). Copy an image’s path into an article’s featured image or category image field.
      </p>
      <MediaUploader />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
        {media.map((m) => (
          <li key={m.id} className="overflow-hidden rounded-md border border-stone-200 bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={m.url} alt={m.alt} loading="lazy" className="aspect-video w-full bg-stone-100 object-cover" />
            <form action={updateMedia.bind(null, m.id)} className="space-y-2 p-3">
              <input readOnly value={m.url} aria-label="Image path" className={`${inputCls} !py-1 font-mono !text-xs`} />
              <p className="text-xs text-stone-500">{m.width && m.height ? `${m.width}×${m.height}` : "size unknown"} · {Math.round(m.size / 1024)} KB</p>
              <input name="alt" defaultValue={m.alt} placeholder="Alt text" aria-label="Alt text" className={`${inputCls} !py-1.5 !text-sm`} />
              <input name="caption" defaultValue={m.caption ?? ""} placeholder="Caption / credit" aria-label="Caption" className={`${inputCls} !py-1.5 !text-sm`} />
              <div className="flex items-center justify-between">
                <button className="text-xs font-semibold text-pompeian hover:underline">Save</button>
                <ConfirmButton action={deleteMedia.bind(null, m.id)} confirm="Remove from the library? The file stays on the server so published pages keep working." className="text-xs font-semibold text-red-700 hover:underline">Remove</ConfirmButton>
              </div>
            </form>
          </li>
        ))}
      </ul>
      {media.length === 0 && <p className="text-sm text-stone-500">No images yet.</p>}
    </div>
  );
}
