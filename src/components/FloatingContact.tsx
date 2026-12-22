import Link from "next/link";
import { CONTACTS } from "@/lib/contacts";
import { MessengerIcon } from "./icons";
import { tr } from "@/lib/lang";
import { R } from "@/lib/routes";

const I = {
  phone: "M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z",
  grid: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
};
const Icon = ({ d }: { d: string }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>
);

/** Desktop: round WhatsApp button. Mobile: a bottom bar with the main ways to get in touch. */
export default function FloatingContact() {
  const item = "flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] font-bold";
  return (
    <>
      <nav aria-label={tr("Быстрая связь", "Quick contact")} className="fixed inset-x-0 bottom-0 z-40 flex border-t border-black/5 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
        <Link href={R.catalog} className={`${item} text-brand-700`}><Icon d={I.grid} />{tr("Каталог", "Listings")}</Link>
        <a href={CONTACTS.phoneHref} className={`${item} text-brand-700`}><Icon d={I.phone} />{tr("Позвонить", "Call")}</a>
        <a href={CONTACTS.whatsapp} target="_blank" rel="noopener" className={`${item} text-[#128c4a]`}><MessengerIcon name="whatsapp" size={22} /><span className="text-brand-700">WhatsApp</span></a>
        <a href={CONTACTS.telegram} target="_blank" rel="noopener" className={`${item} text-[#229ed9]`}><MessengerIcon name="telegram" size={22} /><span className="text-brand-700">Telegram</span></a>
      </nav>
      <a
        href={CONTACTS.whatsapp}
        target="_blank"
        rel="noopener"
        aria-label={tr("Написать в WhatsApp", "Message us on WhatsApp")}
        // Once per visit, when half of a long page has been read: a reminder that a question can be asked here.
        data-hl="ring" data-once="wa-nudge" data-after="half"
        className="[--ring:rgb(37_211_102/0.6)] fixed bottom-6 right-6 z-40 hidden h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg shadow-black/20 transition-transform duration-200 ease-out hover:scale-105 active:scale-95 md:flex"
      >
        <MessengerIcon name="whatsapp" size={28} />
      </a>
    </>
  );
}
