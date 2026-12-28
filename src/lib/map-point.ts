// Where a map link points. Staff paste links from Google or Yandex Maps, mostly short ones (maps.app.goo.gl/…):
// the coordinates are in the address the short link leads to.

export interface MapPoint {
  lat: number;
  lng: number;
}

const NUM = String.raw`(-?\d{1,3}\.\d+)`;
/** Turkey with a margin: a pair of numbers outside of it is not a place of ours. */
const inTurkey = (lat: number, lng: number) => lat > 35 && lat < 43 && lng > 25 && lng < 46;
const point = (lat: string, lng: string): MapPoint | null => {
  const p = { lat: Number(lat), lng: Number(lng) };
  return inTurkey(p.lat, p.lng) ? p : null;
};

/** The coordinates written in the address itself, or null. */
export function pointOfUrl(address: string): MapPoint | null {
  let s = address;
  try {
    s = decodeURIComponent(address);
  } catch {}
  if (/^https?:\/\/([a-z-]+\.)*yandex\./i.test(s)) {
    // Yandex writes the longitude first.
    const m = s.match(new RegExp(`[?&](?:pt|whatshere\\[point\\]|poi\\[point\\]|ll)=${NUM},${NUM}`));
    return m && point(m[2], m[1]);
  }
  // The place itself (!3d…!4d…, the last pair), a query, a search by coordinates, and only then the middle of the view.
  const place = [...s.matchAll(new RegExp(`!3d${NUM}!4d${NUM}`, "g"))].at(-1);
  const m = place
    ?? s.match(new RegExp(`[?&](?:q|query|ll|destination)=(?:loc:)?${NUM},[\\s+]*${NUM}`))
    ?? s.match(new RegExp(`/(?:search|place)/${NUM},[\\s+]*${NUM}`))
    ?? s.match(new RegExp(`@${NUM},${NUM}`));
  return m && point(m[1], m[2]);
}

/** Only map hosts are opened: the link is typed in the admin, and the server must not walk anywhere else. */
const HOSTS = /^(maps\.app\.goo\.gl|goo\.gl|(www\.|maps\.|consent\.)?google\.[a-z]{2,3}(\.[a-z]{2})?)$/;

/**
 * The place of a link, following short links. Null: the link has no coordinates.
 * Throws when the map service does not answer, so the caller tries again later.
 */
export async function findPoint(address: string, get: typeof fetch = fetch): Promise<MapPoint | null> {
  let url = address;
  for (let hop = 0; hop < 5; hop++) {
    const found = pointOfUrl(url);
    if (found) return found;
    let u: URL;
    try {
      u = new URL(url);
    } catch {
      return null;
    }
    // The consent page of Google keeps the real address inside.
    const next = u.hostname.startsWith("consent.") ? u.searchParams.get("continue") : null;
    if (next) {
      url = next;
      continue;
    }
    if (u.protocol !== "https:" || !HOSTS.test(u.hostname)) return null;
    const res = await get(url, { redirect: "manual", signal: AbortSignal.timeout(6000) });
    await res.body?.cancel();
    if (res.status === 429 || res.status >= 500) throw new Error(`map link: ${res.status}`);
    const to = res.headers.get("location");
    if (!to) return null;
    url = new URL(to, url).href;
  }
  return null;
}
