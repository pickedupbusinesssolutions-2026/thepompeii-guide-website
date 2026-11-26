import { detectImage, readImage } from "@/lib/storage";

/** Serves uploaded images from UPLOAD_DIR (Next only serves /public files that existed at build time). */
export async function GET(_req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const buf = await readImage((await params).path);
  const type = buf && detectImage(buf);
  if (!buf || !type) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(buf), {
    headers: {
      "Content-Type": type.mime,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'",
    },
  });
}
