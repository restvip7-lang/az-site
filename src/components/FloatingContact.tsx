import { lineOf } from "@/lib/contacts";
import { MessengerIcon } from "./icons";
import { curLang, tr } from "@/lib/lang";
import QuickBar from "./QuickBar";

/** Computer (lg and up): round WhatsApp button, above the Jivo chat label once it loads (the English Jivo channel shows a round button instead, so higher there). Phone and tablet: the contact dock (QuickBar). */
export default function FloatingContact() {
  return (
    <>
      <QuickBar />
      <a
        href={lineOf(curLang()).whatsapp}
        target="_blank"
        rel="noopener"
        aria-label={tr("Написать в WhatsApp", "Message us on WhatsApp")}
        // Once per visit, when half of a long page has been read: a reminder that a question can be asked here.
        data-hl="ring" data-once="wa-nudge" data-after="half"
        className="[--ring:rgb(37_211_102/0.6)] fixed bottom-6 end-6 z-40 hidden h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg shadow-black/20 transition-transform duration-200 ease-out hover:scale-105 active:scale-95 lg:flex lg:[html[data-jivo=on]_&]:bottom-[60px] lg:[html[data-jivo=on]_&]:right-10 lg:[html[lang=en][data-jivo=on]_&]:bottom-[100px]"
      >
        <MessengerIcon name="whatsapp" size={28} />
      </a>
    </>
  );
}
