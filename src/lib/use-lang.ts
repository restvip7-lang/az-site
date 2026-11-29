// The page language in client components: the [lang] segment of the URL.
import { useParams } from "next/navigation";
import { DEFAULT_LANG, isLang, type Lang } from "./lang";

export function useLang(): Lang {
  const p = useParams<{ lang?: string }>();
  return isLang(p?.lang) ? p.lang : DEFAULT_LANG;
}

/** tr() for client components: const t = useTr(); t("Привет", "Hello"). */
export function useTr() {
  const lang = useLang();
  return (ru: string, en: string) => (lang === "en" ? en : ru);
}
