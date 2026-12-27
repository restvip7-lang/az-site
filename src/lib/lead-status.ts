// What happens to a lead, in the order the managers work. Shared by the admin, the Telegram card and Bitrix24.
export type LeadStatus = "new" | "in_work" | "showing" | "deal" | "refused" | "done" | "spam";
export const LEAD_STATUSES: { value: LeadStatus; label: string }[] = [
  { value: "new", label: "Новая" },
  { value: "in_work", label: "В работе" },
  { value: "showing", label: "Показ" },
  { value: "deal", label: "Сделка" },
  { value: "refused", label: "Отказ" },
  { value: "done", label: "Обработана" },
  { value: "spam", label: "Спам" },
];
export const isLeadStatus = (v: unknown): v is LeadStatus => LEAD_STATUSES.some((s) => s.value === v);
export const statusLabel = (v: LeadStatus) => LEAD_STATUSES.find((s) => s.value === v)!.label;
