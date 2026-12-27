// Photos on our own server (MEDIA_DIR: admin uploads and the old catalogue), served from disk with a year-long
// cache: every upload gets a new file name, so a file never changes.
import { readFile } from "node:fs/promises";
import { NextResponse, type NextRequest } from "next/server";
import { MEDIA_PREFIX, mediaFile } from "@/lib/admin/storage";

export const runtime = "nodejs";

const TYPES: Record<string, string> = { webp: "image/webp", jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", avif: "image/avif", gif: "image/gif" };

export async function GET(_req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const file = mediaFile(MEDIA_PREFIX + path.map(encodeURIComponent).join("/"));
  const type = TYPES[(path.at(-1) ?? "").split(".").pop()?.toLowerCase() ?? ""];
  if (!file || !type) return new NextResponse("not found", { status: 404 });
  try {
    const body = await readFile(file);
    return new NextResponse(new Uint8Array(body), {
      headers: { "Content-Type": type, "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" },
    });
  } catch {
    return new NextResponse("not found", { status: 404, headers: { "Cache-Control": "public, max-age=300" } });
  }
}
