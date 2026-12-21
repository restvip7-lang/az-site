"use client";

import { usePathname } from "next/navigation";
import { useTr } from "@/lib/use-lang";

/** Headline of the footer contact band: about transfers on the transfer page, about property elsewhere. */
export default function FooterBandText() {
  const t = useTr();
  const transfer = usePathname().includes("/transfer");
  return (
    <div className="lg:flex-1">
      <p className="text-balance text-[26px] font-bold leading-tight sm:text-[32px]">
        {transfer ? t("Закажите трансфер в мессенджере", "Book a transfer in a messenger") : t("Подберём недвижимость под вашу задачу", "We will find a property for your goal")}
      </p>
      <p className="mt-2 text-white/85">
        {transfer
          ? t("Напишите дату, время и номер рейса: диспетчер подтвердит поездку и цену.", "Send the date, time and flight number: the dispatcher will confirm the trip and the price.")
          : t("Напишите в мессенджер или позвоните, эксперт ответит и пришлёт варианты.", "Message us or call: an expert will reply and send you options.")}
      </p>
    </div>
  );
}
