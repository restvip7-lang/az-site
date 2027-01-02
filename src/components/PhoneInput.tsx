"use client";
import { useEffect, useId, useRef, useState } from "react";
import { editPhone, loadNumberCheck, phoneFull, phoneProblem, type PhoneHome, type PhoneProblem } from "@/lib/phone";
import { latinDigits } from "@/lib/digits";
import type { Lang as SiteLang } from "@/lib/langs";
import FieldBox from "./FieldBox";

type Lang = SiteLang | "tr";
const HOME: Record<Lang, PhoneHome> = { ru: "7", en: "", tr: "90", fa: "98", de: "49" };
const EXAMPLE: Record<PhoneHome, string> = { "7": "+7 (999) 123 45-67", "90": "+90 532 123 45 67", "98": "+98 912 345 6789", "49": "+49 151 234 567 89", "": "+44 7400 123 456" };
const TEXT: Record<Lang, Record<PhoneProblem | "ok", string>> = {
  ru: { code: "Начните с кода страны, например +7", short: "Не хватает цифр в номере", wrong: "Проверьте код страны и цифры номера", ok: "Номер введён верно" },
  en: { code: "Start with the country code, for example +44", short: "The number is missing some digits", wrong: "Check the country code and the digits", ok: "The number is correct" },
  tr: { code: "Ülke koduyla başlayın, örneğin +90", short: "Numarada eksik rakam var", wrong: "Ülke kodunu ve rakamları kontrol edin", ok: "Numara doğru" },
  de: { code: "Beginnen Sie mit der Landesvorwahl, zum Beispiel +49", short: "In der Nummer fehlen Ziffern", wrong: "Bitte prüfen Sie Landesvorwahl und Ziffern", ok: "Die Nummer ist korrekt" },
  fa: { code: "شماره را با کد کشور وارد کنید، مثلاً ‎+98", short: "چند رقم از شماره کم است", wrong: "کد کشور و رقم‌های شماره را بررسی کنید", ok: "شماره درست است" },
};

/** Ten digits from 9 after "+": most likely a Russian number without its code. */
const NEEDS_7 = "Не хватает цифр. Российский номер начните с +7";

const digitsBefore = (s: string, at: number) => s.slice(0, at).replace(/\D/g, "").length;

/** Caret position right after the n-th digit. */
function caretAfter(s: string, n: number) {
  let i = 0;
  while (i < s.length && n > 0) if (/\d/.test(s[i++])) n--;
  return i;
}

/**
 * Phone field: groups the digits while they are typed, shows a green tick when the number is right and says what is
 * wrong once the number is complete or the visitor leaves the field. The form is not sent with a wrong number (the browser points at the field).
 */
export default function PhoneInput({ id, name, label, value, onValue, lang, home = HOME[lang], plain = false, dark = false, required = false, className = "field" }: {
  id?: string; name?: string; label?: string; value: string; onValue: (v: string) => void; lang: Lang; home?: PhoneHome;
  /** Spaces only, as on the team page. */
  plain?: boolean;
  dark?: boolean; required?: boolean; className?: string;
}) {
  const uid = useId();
  const input = useRef<HTMLInputElement>(null);
  const [isNumber, setIsNumber] = useState<((d: string) => boolean) | null>(null);
  const [left, setLeft] = useState(false);
  const bare = useRef(false); // typed without a country code (see editPhone)
  const erased = useRef(false); // the visitor cleared the field: from then on it starts with "+"
  const digits = value.replace(/\D/g, "");
  const problem = value ? phoneProblem(digits, isNumber) : null;
  const ok = Boolean(value) && !problem;
  const message = !problem ? "" : home === "7" && problem === "short" && /^9\d{9}$/.test(digits) ? NEEDS_7 : TEXT[lang][problem];
  const error = problem && (left || (problem === "wrong" && phoneFull(digits))) ? message : null;

  const load = () => void loadNumberCheck().then((check) => setIsNumber(() => check));
  const filled = Boolean(value);
  useEffect(() => { if (filled) load(); }, [filled]);
  useEffect(() => { input.current?.setCustomValidity(message); }, [message]);

  const change = (e: React.ChangeEvent<HTMLInputElement>) => {
    const el = e.target;
    const how = (e.nativeEvent as InputEvent).inputType ?? "";
    const deleting = how.startsWith("delete");
    let raw = latinDigits(el.value); // the Persian keyboard types ۰–۹
    let caret = el.selectionStart ?? raw.length;
    if (deleting && raw && raw.replace(/\D/g, "") === digits) {
      // Only a bracket, a space or "+" went: take the digit next to it, or the caret would stand still.
      const n = digitsBefore(raw, caret);
      const at = how === "deleteContentForward" ? caretAfter(raw, n + 1) - 1 : caretAfter(raw, n) - 1;
      if (n > 0 || how === "deleteContentForward") {
        raw = raw.slice(0, at) + raw.slice(at + 1);
        caret = Math.min(caret, at);
      }
    }
    const atEnd = caret >= raw.length;
    const next = editPhone({ value, bare: bare.current }, raw, how, home, plain);
    const grown = next.value.replace(/\D/g, "").length - raw.replace(/\D/g, "").length;
    const to = next.value === value && how === "insertText" ? Math.max(0, caret - 1) : atEnd ? next.value.length : caretAfter(next.value, digitsBefore(raw, caret) + Math.max(0, grown));
    bare.current = next.bare;
    if (next.value === "+") erased.current = true;
    if (next.value.length < 2) setLeft(false); // a new number: no complaints until it is typed
    el.value = next.value;
    if (document.activeElement === el) el.setSelectionRange(to, to);
    onValue(next.value);
  };

  return (
    <FieldBox id={id} label={label} ok={ok} dark={dark} error={error} errorId={`${uid}-e`}>
      <input
        ref={input} id={id} name={name} type="tel" inputMode="tel" autoComplete={name ? "off" : "tel"} required={required}
        dir="ltr" className={`${className} tabular-nums rtl:text-end`} placeholder={EXAMPLE[home]} value={value} onChange={change}
        onFocus={() => { load(); if (!value && erased.current) onValue("+"); }} onBlur={() => { setLeft(Boolean(digits)); if (value === "+") onValue(""); }}
        aria-invalid={error ? true : undefined} aria-describedby={error ? `${uid}-e` : undefined}
      />
      <span role="status" className="sr-only">{ok ? TEXT[lang].ok : ""}</span>
    </FieldBox>
  );
}
