import { describe, expect, it } from "vitest";
import { articleText, decode, feedLink, headlineLinks, looksLikeFeed, parseFeed, parseTelegram, slugify, telegramChannel } from "@/lib/news/parse";
import { normaliseNews } from "@/lib/news/types";

describe("news sources", () => {
  it("reads RSS and Atom", () => {
    const rss = `<?xml version="1.0"?><rss><channel><item><title><![CDATA[Sales rise &amp; prices]]></title><link>https://x.test/a</link>
      <pubDate>Tue, 22 Dec 2026 07:00:00 GMT</pubDate><description>&lt;p&gt;Text&lt;/p&gt;</description></item></channel></rss>`;
    expect(looksLikeFeed(rss)).toBe(true);
    const [i] = parseFeed(rss, "https://x.test/feed");
    expect(i).toMatchObject({ url: "https://x.test/a", title: "Sales rise & prices", summary: "Text" });
    expect(i.publishedAt?.toISOString()).toBe("2026-12-22T07:00:00.000Z");
    const atom = `<feed xmlns="http://www.w3.org/2005/Atom"><entry><title>New law</title><link rel="alternate" href="/news/law"/><updated>2026-12-21T10:00:00Z</updated><summary>S</summary></entry></feed>`;
    expect(parseFeed(atom, "https://y.test/")[0]).toMatchObject({ url: "https://y.test/news/law", title: "New law" });
    expect(parseFeed(`<rss><item><title>x</title><link>javascript:alert(1)</link></item></rss>`, "https://x.test/")).toEqual([]);
  });

  it("finds a site's feed and its headline links", () => {
    const html = `<html><head><link rel="alternate" type="application/rss+xml" href="/rss"></head><body>
      <nav><a href="/about/company-info">About the company and its team</a></nav>
      <a href="/news/sales-rise-in-alanya-2026">Sales of homes to foreigners rise in Alanya</a>
      <a href="https://other.test/news/a-b-c">Somebody else's long headline here, skipped</a>
      <a href="/contact">Contacts</a></body></html>`;
    expect(feedLink(html, "https://www.x.test/")).toBe("https://www.x.test/rss");
    expect(headlineLinks(html, "https://www.x.test/").map((i) => i.url)).toEqual(["https://www.x.test/news/sales-rise-in-alanya-2026"]);
  });

  it("reads a public Telegram channel", () => {
    expect(telegramChannel("https://t.me/azpo_news")).toBe("azpo_news");
    expect(telegramChannel("t.me/s/azpo_news/")).toBe("azpo_news");
    expect(telegramChannel("@azpo_news")).toBe("azpo_news");
    expect(telegramChannel("https://t.me/+invite")).toBeNull();
    const html = `<div class="tgme_widget_message_wrap"><div data-post="azpo_news/7"><div class="tgme_widget_message_text js-message_text">Новая линия трамвая в Анталии<br/>Длина 12 км, сдадут в 2028 году по данным мэрии города.</div><time datetime="2026-12-22T08:00:00+00:00"></time></div></div>`;
    expect(parseTelegram(html)[0]).toMatchObject({ url: "https://t.me/azpo_news/7", title: "Новая линия трамвая в Анталии" });
  });

  it("takes the article's own text and makes latin addresses", () => {
    expect(articleText("<body><nav>Menu</nav><article><h1>T</h1><p>A &amp; B</p><script>x()</script></article><footer>F</footer></body>")).toBe("T\nA & B");
    expect(decode("&#1040;&#x411;&laquo;")).toBe("АБ«");
    expect(slugify("Новый терминал аэропорта Анталии")).toBe("novyy-terminal-aeroporta-antalii");
    expect(slugify("Çok güzel şehir!")).toBe("cok-guzel-sehir");
  });

  it("keeps only valid sources", () => {
    const s = normaliseNews({ on: true, sources: [{ id: "a", url: "https://x.test", read: "https://x.test/rss", kind: "rss", name: "X" }, { id: "b", url: "file:///etc", read: "file:///etc", kind: "rss" }], queue: 9 });
    expect(s.sources.map((x) => x.id)).toEqual(["a"]);
    expect(s.queue).toBe(3);
    expect(s.topics.length).toBeGreaterThan(50);
  });
});
