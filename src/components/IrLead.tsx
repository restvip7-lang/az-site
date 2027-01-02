"use client";
import { IR_CALL_HOURS, IR_FORM as T, IR_TOPICS, IR_VIA, irAsk } from "@/lib/fa/iran-form";
import AskForm from "./AskForm";
import IrOrnament from "./IrOrnament";

const HOURS = IR_CALL_HOURS.map(T.hour);

/** The form of the page for Iranian buyers. */
export default function IrLead() {
  return (
    <AskForm
      form="iran"
      ornament={<IrOrnament className="absolute inset-x-0 top-2 text-kz-gold" />}
      title={T.title}
      text={T.text}
      topics={{ legend: T.topics, items: IR_TOPICS }}
      vias={{ legend: T.via, items: IR_VIA }}
      hours={{ legend: T.hours, items: HOURS }}
      ask={(topics, via, hour) => irAsk(topics, via, hour === undefined ? undefined : IR_CALL_HOURS[hour])}
    />
  );
}
