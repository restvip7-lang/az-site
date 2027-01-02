/** Persian and Arabic keyboards type their own digits: ۱۲۳ and ١٢٣ → 123. */
export const latinDigits = (s: string) =>
  s.replace(/[\u06f0-\u06f9\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) & 0xf));

/** What was typed into a number field, digits only. */
export const onlyDigits = (s: string) => latinDigits(s).replace(/\D/g, "");
