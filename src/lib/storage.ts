import "server-only";
import { randomBytes } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

/**
 * Local-disk storage for uploaded images (VPS / Hostinger Node hosting).
 * Swap this module for S3-compatible storage later if needed — callers only use
 * saveImage() and readImage().
 */
const ROOT = path.resolve(/*turbopackIgnore: true*/ process.cwd(), process.env.UPLOAD_DIR || "uploads");

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

const SIGNATURES: { mime: string; ext: string; test: (b: Buffer) => boolean }[] = [
  { mime: "image/jpeg", ext: "jpg", test: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { mime: "image/png", ext: "png", test: (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
  { mime: "image/webp", ext: "webp", test: (b) => b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP" },
  { mime: "image/gif", ext: "gif", test: (b) => b.toString("ascii", 0, 4) === "GIF8" },
];

/** Detects the real type from the file bytes (never trusts the filename). SVG is rejected (can contain scripts). */
export function detectImage(buf: Buffer) {
  return SIGNATURES.find((s) => s.test(buf)) ?? null;
}

/** Reads width/height from PNG/JPEG/GIF/WebP headers without extra dependencies. */
export function imageSize(buf: Buffer, mime: string): { width: number; height: number } | null {
  try {
    if (mime === "image/png") return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
    if (mime === "image/gif") return { width: buf.readUInt16LE(6), height: buf.readUInt16LE(8) };
    if (mime === "image/webp") {
      const chunk = buf.toString("ascii", 12, 16);
      if (chunk === "VP8X") return { width: 1 + buf.readUIntLE(24, 3), height: 1 + buf.readUIntLE(27, 3) };
      if (chunk === "VP8 ") return { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff };
      if (chunk === "VP8L") {
        const bits = buf.readUInt32LE(21);
        return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
      }
    }
    if (mime === "image/jpeg") {
      let i = 2;
      while (i < buf.length) {
        if (buf[i] !== 0xff) return null;
        const marker = buf[i + 1];
        const len = buf.readUInt16BE(i + 2);
        if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
          return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
        }
        i += 2 + len;
      }
    }
  } catch {
    /* fall through */
  }
  return null;
}

/**
 * Saves bytes under uploads/YYYY/MM/<descriptive-name>-<random>.<ext> and returns the public URL path.
 * `baseName` should already be slugified (e.g. "pompeii-forum-ancient-ruins").
 */
export async function saveImage(buf: Buffer, ext: string, baseName = "image") {
  const d = new Date();
  const name = (baseName.replace(/[^a-z0-9-]/g, "").slice(0, 60) || "image") + "-" + randomBytes(4).toString("hex");
  const rel = path.posix.join(String(d.getFullYear()), String(d.getMonth() + 1).padStart(2, "0"), `${name}.${ext}`);
  const abs = path.join(ROOT, rel);
  await mkdir(path.dirname(abs), { recursive: true });
  await writeFile(abs, buf, { flag: "wx" });
  return `/uploads/${rel}`;
}

/**
 * Saves one photo as a set of WebP widths: uploads/YYYY/MM/<descriptive-name>-<random>-<w>w.webp.
 * Returns the URL of the largest file (see lib/images/variants.ts).
 */
export async function saveImageSet(files: { w: number; buf: Buffer }[], baseName = "image") {
  const d = new Date();
  const name = (baseName.replace(/[^a-z0-9-]/g, "").slice(0, 60) || "image") + "-" + randomBytes(4).toString("hex");
  const dir = path.posix.join(String(d.getFullYear()), String(d.getMonth() + 1).padStart(2, "0"));
  await mkdir(path.join(ROOT, dir), { recursive: true });
  const sorted = [...files].sort((a, b) => a.w - b.w);
  for (const f of sorted) await writeFile(path.join(ROOT, dir, `${name}-${f.w}w.webp`), f.buf, { flag: "wx" });
  return `/uploads/${dir}/${name}-${sorted[sorted.length - 1].w}w.webp`;
}

/** Reads a stored file; returns null for anything outside the upload root. */
export async function readImage(segments: string[]) {
  if (segments.some((s) => !/^[\w-]+(\.[a-z0-9]+)?$/i.test(s))) return null;
  const abs = path.resolve(/*turbopackIgnore: true*/ ROOT, ...segments);
  if (!abs.startsWith(ROOT + path.sep)) return null;
  try {
    return await readFile(abs);
  } catch {
    return null;
  }
}

/** Deletes a stored file by its public URL (/uploads/...). Silently ignores missing or out-of-root paths. */
export async function removeImage(url: string) {
  if (!url.startsWith("/uploads/")) return;
  const segments = url.slice("/uploads/".length).split("/");
  if (segments.some((s) => !/^[\w-]+(\.[a-z0-9]+)?$/i.test(s))) return;
  const abs = path.resolve(/*turbopackIgnore: true*/ ROOT, ...segments);
  if (!abs.startsWith(ROOT + path.sep)) return;
  await unlink(abs).catch(() => undefined);
}
