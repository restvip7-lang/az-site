// Fetching news sources from the internet. Addresses come from the admin, so the server only goes to public
// hosts (no local network, no cloud metadata), follows at most 3 redirects with the same check, and reads 3 MB at most.
import "server-only";
import dns from "node:dns";
import net from "node:net";
import { articleText, feedLink, headlineLinks, looksLikeFeed, pageTitle, parseFeed, parseTelegram, telegramChannel, type FoundItem } from "./parse";
import type { NewsSource, SourceKind } from "./types";

const UA = "Mozilla/5.0 (compatible; AZPO-news/1.0; +https://azpo.ru)";
const MAX_BYTES = 3_000_000;

function privateIp(ip: string): boolean {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split(".").map(Number);
    return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || a >= 224;
  }
  const v = ip.toLowerCase();
  if (v.startsWith("::ffff:")) return privateIp(v.slice(7));
  return v === "::1" || v === "::" || v.startsWith("fc") || v.startsWith("fd") || v.startsWith("fe80");
}

async function checkHost(url: URL): Promise<string | null> {
  if (url.protocol !== "http:" && url.protocol !== "https:") return "Нужен адрес, который начинается с http:// или https://.";
  if (url.username || url.password) return "Адрес с логином и паролем не подходит.";
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (/^(localhost|.*\.local|.*\.internal)$/i.test(host)) return "Этот адрес не из интернета.";
  try {
    const found = net.isIP(host) ? [{ address: host }] : await dns.promises.lookup(host, { all: true });
    if (!found.length || found.some((a) => privateIp(a.address))) return "Этот адрес не из интернета.";
  } catch {
    return `Сайт ${host} не найден.`;
  }
  return null;
}

export type Fetched = { ok: true; url: string; type: string; body: string } | { ok: false; error: string };

export async function fetchPublic(address: string): Promise<Fetched> {
  let url: URL;
  try {
    url = new URL(address);
  } catch {
    return { ok: false, error: "Адрес записан неверно." };
  }
  for (let hop = 0; hop < 4; hop++) {
    const bad = await checkHost(url);
    if (bad) return { ok: false, error: bad };
    let res: Response;
    try {
      res = await fetch(url, {
        redirect: "manual",
        headers: { "User-Agent": UA, Accept: "application/rss+xml, application/atom+xml, application/xml, text/xml, text/html;q=0.9, */*;q=0.5" },
        signal: AbortSignal.timeout(15_000),
        cache: "no-store",
      });
    } catch {
      return { ok: false, error: `Сайт ${url.host} не ответил.` };
    }
    if (res.status >= 300 && res.status < 400 && res.headers.get("location")) {
      url = new URL(res.headers.get("location")!, url);
      continue;
    }
    if (!res.ok) return { ok: false, error: res.status === 403 || res.status === 429 ? `Сайт ${url.host} не пускает программы (ответ ${res.status}).` : `Сайт ${url.host} ответил ошибкой ${res.status}.` };
    const reader = res.body?.getReader();
    const chunks: Uint8Array[] = [];
    let size = 0;
    while (reader) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > MAX_BYTES) {
        await reader.cancel();
        break;
      }
      chunks.push(value);
    }
    const type = res.headers.get("content-type") ?? "";
    const charset = type.match(/charset=([\w-]+)/i)?.[1] ?? "utf-8";
    let body: string;
    try {
      body = new TextDecoder(charset).decode(Buffer.concat(chunks));
    } catch {
      body = new TextDecoder().decode(Buffer.concat(chunks));
    }
    return { ok: true, url: url.href, type, body };
  }
  return { ok: false, error: "Слишком много переадресаций." };
}

/** What a typed address is: a Telegram channel, a feed, or a site (its own feed is used when it announces one). */
export async function detectSource(input: string): Promise<{ ok: true; kind: SourceKind; read: string; url: string; name: string; items: FoundItem[] } | { ok: false; error: string }> {
  const raw = input.trim();
  const channel = telegramChannel(raw);
  if (channel) {
    const read = `https://t.me/s/${channel}`;
    const page = await fetchPublic(read);
    if (!page.ok) return page;
    const items = parseTelegram(page.body);
    if (!items.length) return { ok: false, error: "Канал не найден, закрытый или в нём нет текстовых постов." };
    return { ok: true, kind: "telegram", read, url: `https://t.me/${channel}`, name: pageTitle(page.body).replace(/\s*[–—-]\s*Telegram$/i, "") || `@${channel}`, items };
  }
  const url = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  const page = await fetchPublic(url);
  if (!page.ok) return page;
  if (looksLikeFeed(page.body)) {
    const items = parseFeed(page.body, page.url);
    if (!items.length) return { ok: false, error: "Лента пустая." };
    const title = page.body.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1];
    return { ok: true, kind: "rss", read: page.url, url, name: (title ? pageTitle(`<title>${title}</title>`) : "") || new URL(page.url).host, items };
  }
  const feed = feedLink(page.body, page.url);
  if (feed) {
    const f = await fetchPublic(feed);
    if (f.ok && looksLikeFeed(f.body)) {
      const items = parseFeed(f.body, f.url);
      if (items.length) return { ok: true, kind: "rss", read: f.url, url, name: pageTitle(page.body) || new URL(url).host, items };
    }
  }
  const items = headlineLinks(page.body, page.url);
  if (!items.length) return { ok: false, error: "На странице не нашлось ни ленты новостей, ни ссылок на статьи. Укажите страницу со списком новостей или адрес RSS-ленты." };
  return { ok: true, kind: "page", read: page.url, url, name: pageTitle(page.body) || new URL(url).host, items };
}

export async function readSource(s: NewsSource): Promise<{ ok: true; items: FoundItem[] } | { ok: false; error: string }> {
  const page = await fetchPublic(s.read);
  if (!page.ok) return page;
  const items = s.kind === "telegram" ? parseTelegram(page.body) : s.kind === "rss" ? parseFeed(page.body, page.url) : headlineLinks(page.body, page.url);
  return { ok: true, items };
}

/** The text of one news item: a Telegram post is complete already; an article page is fetched. */
export async function itemText(item: { url: string; summary: string | null }, kind: SourceKind | undefined): Promise<string> {
  if (kind === "telegram") return item.summary ?? "";
  const page = await fetchPublic(item.url);
  const text = page.ok ? articleText(page.body) : "";
  return text.length > (item.summary?.length ?? 0) ? text : item.summary ?? "";
}
