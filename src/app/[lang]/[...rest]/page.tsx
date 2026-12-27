import { notFound, permanentRedirect } from "next/navigation";
import { redirectFor } from "@/lib/admin/seo";
import { hrefFor } from "@/lib/domains";
import { langHref } from "@/lib/i18n";
import { setLang } from "@/lib/lang";
import { oldUrlTarget } from "@/lib/old-urls";

// Any URL without its own route: a redirect set in the admin, otherwise the site's 404 page
// (with header and footer) and status 404. URLs without a language arrive here from the middleware as
// /ru/_old/<original path> (old azpo.ru addresses) or, on azpo.com, /en/_old/<original path> (old azpo.com
// addresses, which were English).
export const revalidate = 600;

export default async function CatchAll({ params }: { params: Promise<{ lang: string; rest: string[] }> }) {
  const { lang, rest } = await params;
  const old = rest[0] === "_old";
  setLang(lang);
  const path = old ? `/${rest.slice(1).join("/")}/` : `/${lang}/${rest.join("/")}/`;
  // A redirect set in the admin first, then the known addresses of the old azpo.ru (Russian only).
  let to = (await redirectFor(path)) ?? (old || lang === "ru" || rest[0] === "en" ? await oldUrlTarget(path) : null);
  // An old English address of azpo.com: the English version of the page found (the English home for a
  // Russian-only page such as a blog article).
  if (to && old && lang !== "ru" && to.startsWith("/ru/")) to = langHref(to, "en");
  if (to) permanentRedirect(hrefFor(to));
  notFound();
}
