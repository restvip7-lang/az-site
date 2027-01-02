import { MessengerIcon } from "./icons";
import { langList, waHref, type Member } from "@/lib/content";
import { curLang, tr } from "@/lib/lang";

/** Languages and work WhatsApp under a team member's name (only for those who have them). */
export default function MemberContacts({ m }: { m: Member }) {
  const langs = langList(m, curLang());
  if (!langs && !m.phone) return null;
  return (
    <>
      {langs && <p className="mt-1 text-sm text-slate-600">{langs}</p>}
      {m.phone && (
        <a href={waHref(m.phone)} target="_blank" rel="noopener" aria-label={`WhatsApp ${tr(m.name, m.nameEn)}: ${m.phone}`} className="relative z-10 mt-2 inline-flex items-center gap-1.5 text-sm font-bold tabular-nums text-ink [direction:ltr] transition-colors hover:text-brand-500">
          <span className="text-[#25d366]"><MessengerIcon name="whatsapp" size={16} /></span><span dir="ltr">{m.phone}</span>
        </a>
      )}
    </>
  );
}
