// Reading news sources without extra libraries: RSS and Atom feeds, a public Telegram channel's web page
// (t.me/s/name), and, for sites without a feed, the headline links of a news page. Pure functions: tested.

export interface FoundItem {
  url: string;
  title: string;
  summary: string;
  publishedAt: Date | null;
}

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", laquo: "«", raquo: "»", mdash: "—", ndash: "–", hellip: "…" };

export function decode(s: string): string {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) => {
    if (e[0] === "#") {
      const n = e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(n) && n > 0 && n < 0x110000 ? String.fromCodePoint(n) : "";
    }
    return ENTITIES[e.toLowerCase()] ?? m;
  });
}

/** Text of an HTML fragment: tags out, line breaks kept for <br> and paragraphs, spaces collapsed. */
export function textOf(html: string): string {
  // Feeds often carry their HTML escaped (&lt;p&gt;): unescape it first, then drop the tags.
  const src = /&lt;\/?[a-z]/i.test(html) && !/<[a-z]/i.test(html.replace(/<!\[CDATA\[|\]\]>/g, "")) ? decode(html) : html;
  return decode(
    src
      .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
      .replace(/<(script|style|noscript|svg|iframe)[\s\S]*?<\/\1>/gi, " ")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/(p|div|li|h[1-6]|blockquote|tr)>/gi, "\n")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/[ \t\u00a0]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

const date = (s: string | undefined) => {
  if (!s) return null;
  const d = new Date(s.trim());
  return Number.isNaN(d.getTime()) ? null : d;
};
const tag = (xml: string, names: string[]) => {
  for (const n of names) {
    const m = xml.match(new RegExp(`<${n}(?:\\s[^>]*)?>([\\s\\S]*?)</${n}>`, "i"));
    if (m) return m[1];
  }
  return undefined;
};
const absolute = (href: string, base: string) => {
  try {
    const u = new URL(decode(href.trim()), base);
    return u.protocol === "http:" || u.protocol === "https:" ? u.href : null;
  } catch {
    return null;
  }
};

export const looksLikeFeed = (body: string) => /^\s*(<\?xml[^>]*>\s*)?(<!--[\s\S]*?-->\s*)*<(rss|feed|rdf:RDF)\b/i.test(body);

/** Items of an RSS 2.0, RSS 1.0 or Atom feed. */
export function parseFeed(xml: string, base: string): FoundItem[] {
  const blocks = xml.match(/<(item|entry)\b[\s\S]*?<\/\1>/gi) ?? [];
  const items: FoundItem[] = [];
  for (const b of blocks) {
    const title = textOf(tag(b, ["title"]) ?? "");
    let link = tag(b, ["link"])?.trim();
    if (!link || link.startsWith("<")) {
      const atom = b.match(/<link\b[^>]*rel=["']alternate["'][^>]*>/i) ?? b.match(/<link\b[^>]*href=[^>]*>/i);
      link = atom?.[0].match(/href=["']([^"']+)["']/i)?.[1];
    }
    if (!link) link = tag(b, ["guid"])?.trim();
    const url = link ? absolute(textOf(link), base) : null;
    if (!url || !title) continue;
    const summary = textOf(tag(b, ["content:encoded", "description", "summary", "content"]) ?? "").slice(0, 2000);
    items.push({ url, title: title.slice(0, 300), summary, publishedAt: date(tag(b, ["pubDate", "published", "updated", "dc:date"])) });
  }
  return items;
}

/** The feed a page announces: <link rel="alternate" type="application/rss+xml" href="…">. */
export function feedLink(html: string, base: string): string | null {
  for (const l of html.match(/<link\b[^>]*>/gi) ?? []) {
    if (/rel=["']?alternate/i.test(l) && /type=["']?application\/(rss|atom)\+xml/i.test(l)) {
      const href = l.match(/href=["']([^"']+)["']/i)?.[1];
      const url = href ? absolute(href, base) : null;
      if (url) return url;
    }
  }
  return null;
}

export const pageTitle = (html: string) => textOf(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "").slice(0, 80);

/** Posts of a public Telegram channel from its web page t.me/s/<name>, newest last as on the page. */
export function parseTelegram(html: string): FoundItem[] {
  const items: FoundItem[] = [];
  const parts = html.split(/<div class="tgme_widget_message_wrap/).slice(1);
  for (const p of parts) {
    const post = p.match(/data-post="([\w]+\/\d+)"/)?.[1];
    const body = p.match(/<div class="tgme_widget_message_text[^"]*"[^>]*>([\s\S]*?)<\/div>/)?.[1];
    if (!post || !body) continue;
    const text = textOf(body);
    if (text.length < 40) continue;
    const first = text.split("\n")[0];
    items.push({
      url: `https://t.me/${post}`,
      title: (first.length > 140 ? `${first.slice(0, 137).replace(/\s\S*$/, "")}…` : first) || text.slice(0, 120),
      summary: text.slice(0, 4000),
      publishedAt: date(p.match(/<time[^>]*datetime="([^"]+)"/)?.[1]),
    });
  }
  return items;
}

/** A channel name from t.me/name, t.me/s/name or @name. */
export function telegramChannel(input: string): string | null {
  const s = input.trim();
  const at = s.match(/^@([A-Za-z][\w]{3,31})$/);
  if (at) return at[1];
  const m = s.match(/^(?:https?:\/\/)?(?:www\.)?(?:t\.me|telegram\.me)\/(?:s\/)?([A-Za-z][\w]{3,31})\/?$/i);
  return m ? m[1] : null;
}

/** For a site without a feed: links on its news page that look like articles (a headline as text, an address deeper than the page). */
export function headlineLinks(html: string, base: string): FoundItem[] {
  const host = new URL(base).host.replace(/^www\./, "");
  const seen = new Set<string>();
  const items: FoundItem[] = [];
  const body = html.replace(/<(header|footer|nav|aside)\b[\s\S]*?<\/\1>/gi, " ");
  for (const m of body.matchAll(/<a\b[^>]*href=["']([^"'#]+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
    const url = absolute(m[1], base);
    if (!url) continue;
    const u = new URL(url);
    if (u.host.replace(/^www\./, "") !== host) continue;
    const path = u.pathname.replace(/\/+$/, "");
    if (path.split("/").filter(Boolean).length < 2 && !/[-_]\w+[-_]/.test(path)) continue;
    const title = textOf(m[2]).replace(/\s+/g, " ");
    if (title.length < 25 || title.length > 220 || seen.has(u.href)) continue;
    seen.add(u.href);
    items.push({ url: u.href, title, summary: "", publishedAt: null });
    if (items.length >= 30) break;
  }
  return items;
}

/** The readable text of an article page: the <article> or <main> part when there is one. */
export function articleText(html: string): string {
  const clean = html.replace(/<(script|style|noscript|svg|iframe|form|header|footer|nav|aside)\b[\s\S]*?<\/\1>/gi, " ");
  const part = clean.match(/<article\b[\s\S]*<\/article>/i)?.[0] ?? clean.match(/<main\b[\s\S]*<\/main>/i)?.[0] ?? clean.match(/<body\b[\s\S]*<\/body>/i)?.[0] ?? clean;
  return textOf(part).slice(0, 15000);
}

/** A latin address for the article: transliterated when the model's slug is unusable. */
const LAT: Record<string, string> = { а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "e", ж: "zh", з: "z", и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "h", ц: "ts", ч: "ch", ш: "sh", щ: "sch", ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya", ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u" };
export function slugify(s: string): string {
  return s
    .toLowerCase()
    .split("")
    .map((c) => LAT[c] ?? c)
    .join("")
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-[^-]*$/, (m) => (m.length < 3 ? "" : m))
    .replace(/-+$/, "");
}
