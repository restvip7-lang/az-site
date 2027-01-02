"use client";
import { KZ_CALL_HOURS, KZ_TOPICS, KZ_VIA, kzAsk } from "@/lib/kazakhstan";
import AskForm from "./AskForm";
import KzOrnament from "./KzOrnament";

const HOURS = KZ_CALL_HOURS.map(([a, b]) => `с ${a} до ${b}`);

/** The form of the page for Kazakhstan. */
export default function KzLead() {
  return (
    <AskForm
      form="kazakhstan"
      ornament={<KzOrnament className="absolute inset-x-0 top-0 -scale-y-100 text-kz-gold" />}
      title="Получите консультацию"
      text="Заполните форму. Менеджер AZPO перезвонит или напишет и ответит на все вопросы: перевод денег, налоги, ВНЖ, выбор квартиры."
      topics={{ legend: "О чём поговорить, можно выбрать несколько", items: KZ_TOPICS }}
      vias={{ legend: "Как с вами связаться", items: KZ_VIA }}
      hours={{ legend: "Когда позвонить, время Казахстана", items: HOURS }}
      ask={(topics, via, hour) => kzAsk(topics, via, hour === undefined ? undefined : KZ_CALL_HOURS[hour])}
    />
  );
}
