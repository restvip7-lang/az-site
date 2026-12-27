// Photo storage behind one small interface: a folder on our own server when MEDIA_DIR is set (nginx serves it
// at /media/), otherwise a public bucket in Supabase Storage (REST API, service key on the server only).
import "server-only";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { envByName } from "@/lib/db";

export interface Storage {
  put(path: string, body: ArrayBuffer, contentType: string): Promise<string>; // returns the public URL
  remove(urls: string[]): Promise<void>;
}

const BUCKET = "media";

/** Path under which nginx serves the files kept on our own disk. */
export const MEDIA_PREFIX = "/media/";

/** The disk folder for uploaded photos, when the site runs on its own server. */
export const mediaDir = () => process.env.MEDIA_DIR?.replace(/\/$/, "") || null;

/** Full public address of the media folder: photos keep absolute URLs, as they had in Supabase. */
const mediaBase = () =>
  (process.env.MEDIA_URL ?? `${(process.env.NEXT_PUBLIC_SITE_URL ?? process.env.SITE_URL ?? "").replace(/\/$/, "")}${MEDIA_PREFIX}`).replace(/\/?$/, "/");

/** Our copy of a free Unsplash photo in MEDIA_DIR/unsplash/<photo id>.jpg: the photo host is not reachable from our server. */
export function unsplashFile(url: string): string | null {
  const dir = mediaDir();
  const m = /^https:\/\/images\.unsplash\.com\/(photo-[A-Za-z0-9-]+)(?:[?#]|$)/.exec(url);
  return dir && m ? path.join(dir, "unsplash", `${m[1]}.jpg`) : null;
}

/** Photos of the old catalogue: their former addresses, still in caches and search results, open the same files. */
const OLD_PHOTOS = /^https:\/\/api\.azpo\.(?:ru|com)\/api\/files\/(?=property-images\/)/;

/** The file on disk behind a media URL (absolute, /media/…, or a former address of an old photo), or null when it is not one of ours. */
export function mediaFile(url: string): string | null {
  const dir = mediaDir();
  if (!dir) return null;
  const base = mediaBase();
  const rest = url.startsWith(MEDIA_PREFIX) ? url.slice(MEDIA_PREFIX.length)
    : base.startsWith("http") && url.startsWith(base) ? url.slice(base.length)
    : OLD_PHOTOS.test(url) ? url.replace(OLD_PHOTOS, "") : null;
  if (rest === null) return null;
  // Old photos keep the names they were uploaded with: spaces, brackets, Cyrillic.
  let parts: string[];
  try {
    parts = rest.split(/[?#]/)[0].split("/").map(decodeURIComponent);
  } catch {
    return null;
  }
  if (parts.some((p) => p === "" || p === "." || p === ".." || /[/\\\u0000-\u001f]/.test(p))) return null;
  return path.join(dir, ...parts);
}

function disk(): Storage | null {
  const dir = mediaDir();
  if (!dir) return null;
  return {
    async put(rel, body) {
      const url = mediaBase() + rel;
      const file = mediaFile(url);
      if (!file) throw new Error("Bad file path");
      await mkdir(path.dirname(file), { recursive: true });
      await writeFile(file, new Uint8Array(body));
      return url;
    },
    async remove(urls) {
      for (const u of urls) {
        const file = mediaFile(u);
        if (file) await unlink(file).catch(() => undefined);
      }
    },
  };
}

function supabase(): Storage | null {
  const base = envByName("SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_URL")?.replace(/\/$/, "");
  const key = envByName("SUPABASE_SERVICE_ROLE_KEY", "SUPABASE_SECRET_KEY");
  if (!base || !key) return null;
  // New-style secret keys (sb_secret_…) go in "apikey" only; legacy service_role JWTs also as a bearer token.
  const headers: Record<string, string> = key.startsWith("sb_") ? { apikey: key } : { Authorization: `Bearer ${key}`, apikey: key };
  const publicPrefix = `${base}/storage/v1/object/public/${BUCKET}/`;
  let bucketReady: Promise<void> | null = null;
  const ensureBucket = () =>
    (bucketReady ??= fetch(`${base}/storage/v1/bucket`, {
      method: "POST",
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify({ id: BUCKET, name: BUCKET, public: true, file_size_limit: 10 * 1024 * 1024 }),
    }).then(() => undefined)); // "already exists" is fine too
  return {
    async put(path, body, contentType) {
      await ensureBucket();
      const res = await fetch(`${base}/storage/v1/object/${BUCKET}/${path}`, {
        method: "POST",
        headers: { ...headers, "Content-Type": contentType, "x-upsert": "true", "Cache-Control": "max-age=31536000" },
        body,
      });
      if (!res.ok) throw new Error(`Storage upload failed: ${res.status} ${await res.text()}`);
      return publicPrefix + path;
    },
    async remove(urls) {
      const prefixes = urls.filter((u) => u.startsWith(publicPrefix)).map((u) => u.slice(publicPrefix.length));
      if (!prefixes.length) return;
      await fetch(`${base}/storage/v1/object/${BUCKET}`, { method: "DELETE", headers: { ...headers, "Content-Type": "application/json" }, body: JSON.stringify({ prefixes }) });
    },
  };
}

/** Whether the storage answers with these credentials: HTTP status of the bucket list and whether "media" exists. */
export async function checkStorage() {
  const dir = mediaDir();
  if (dir) {
    try {
      await mkdir(dir, { recursive: true });
      return { configured: true, disk: true };
    } catch (err) {
      return { configured: true, disk: true, error: err instanceof Error ? err.name : "error" };
    }
  }
  const base = envByName("SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_URL")?.replace(/\/$/, "");
  const key = envByName("SUPABASE_SERVICE_ROLE_KEY", "SUPABASE_SECRET_KEY");
  if (!base || !key) return { configured: false };
  try {
    const headers: Record<string, string> = key.startsWith("sb_") ? { apikey: key } : { Authorization: `Bearer ${key}`, apikey: key };
    const res = await fetch(`${base}/storage/v1/bucket`, { headers, cache: "no-store", signal: AbortSignal.timeout(8000) });
    const json: unknown = res.ok ? await res.json() : [];
    const list = Array.isArray(json) ? (json as { id: string; public: boolean }[]) : [];
    return { configured: true, status: res.status, bucket: list.find((b) => b.id === BUCKET)?.public ?? null };
  } catch (err) {
    return { configured: true, error: err instanceof Error ? err.name : "error" };
  }
}

export function storage(): Storage {
  const s = disk() ?? supabase();
  if (!s) throw new Error("Photo storage is not configured (MEDIA_DIR, or SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY)");
  return s;
}

export const storageHost = () => {
  if (mediaDir()) return "disk";
  const base = envByName("SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_URL");
  return base ? new URL(base).hostname : null;
};
