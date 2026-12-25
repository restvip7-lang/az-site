import { notFound, permanentRedirect } from "next/navigation";
import { redirectFor } from "@/lib/admin/seo";
import { setLang } from "@/lib/lang";
import { oldUrlTarget } from "@/lib/old-urls";

// Any URL without its own route: a redirect set in the admin, otherwise the site's 404 page
// (with header and footer) and status 404. URLs outside /ru/ arrive here from the middleware
// as /ru/_old/<original path>.
export const revalidate = 600;

export default async function CatchAll({ params }: { params: Promise<{ lang: string; rest: string[] }> }) {
  const { lang, rest } = await params;
  // Old URLs from outside /ru/ and /en/ get the Russian 404; /en/<unknown>/ the English one.
  setLang(rest[0] === "_old" ? "ru" : lang);
  const path = rest[0] === "_old" ? `/${rest.slice(1).join("/")}/` : `/${lang}/${rest.join("/")}/`;
  // A redirect set in the admin first, then the known addresses of the old azpo.ru (Russian only).
  const to = (await redirectFor(path)) ?? (rest[0] === "_old" || lang === "ru" || rest[0] === "en" ? await oldUrlTarget(path) : null);
  if (to) permanentRedirect(to);
  notFound();
}
