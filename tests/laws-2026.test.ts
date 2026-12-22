import { describe, expect, it } from "vitest";
import oldBlog from "@/content/old-blog.json";
import { LAWS_2026, MOVE_TO_LAWS } from "@/content/laws-2026";
import { LAWS_2026_MORE } from "@/content/laws-2026-more";
import { parseBlocks } from "@/lib/markdown";

describe("old blog articles rewritten for 2026", () => {
  const slugs = new Set(oldBlog.map((a) => a.slug));

  it("rewrites and moves only articles that the import created", () => {
    for (const a of [...LAWS_2026, ...LAWS_2026_MORE]) expect(slugs.has(a.slug)).toBe(true);
    for (const s of MOVE_TO_LAWS) expect(slugs.has(s)).toBe(true);
  });

  it("has no stale year, short descriptions and links to the new addresses", () => {
    for (const a of [...LAWS_2026, ...LAWS_2026_MORE]) {
      expect(`${a.title} ${a.body}`).not.toMatch(/2025/);
      expect(a.seo_description.length).toBeLessThanOrEqual(160);
      for (const s of MOVE_TO_LAWS) expect(a.body).not.toContain(`/ru/blog/news/${s}/`);
      expect(parseBlocks(a.body).filter((b) => b.t === "h2").length).toBeGreaterThan(3);
    }
  });
});
