// Phone numbers as people type them: "8999…", "0539…", "0049…", "+7 (999) 123 45-67" → country code and digits,
// shown in the usual groups. The number itself is checked with libphonenumber, loaded only when a phone field is used.

/** Country code meant when the visitor starts without "+": Russia on Russian pages, Iran on Persian and Germany on German ones, Turkey in the admin, none on English pages. */
export type PhoneHome = "7" | "90" | "98" | "49" | "";

// Countries where every number has the same length: the mask also limits the input.
const MASKS: Record<string, string> = {
  "7": "(###) ### ##-##", // Russia, Kazakhstan
  "90": "(###) ### ##-##",
  "98": "### ### ####", // Iran
  "1": "(###) ###-####",
  "375": "(##) ### ##-##",
  "380": "(##) ### ##-##",
  "992": "(##) ### ##-##",
  "994": "(##) ### ##-##",
  "998": "(##) ### ##-##",
  "995": "(###) ### ###",
  "996": "(###) ### ###",
  "373": "(##) ### ###",
  "374": "(##) ### ###",
  "993": "(##) ### ###",
  "44": "#### ### ###",
  "33": "# ## ## ## ##",
  "34": "### ### ###",
  "48": "### ### ###",
  "420": "### ### ###",
};
const OTHER = "### ### ### ### ###";
const MAX_DIGITS = 15;

const TWO_DIGIT_CODE = /^(?:2[07]|3[0-469]|4[013-9]|5[1-8]|6[0-6]|8[1246]|9[0-58])/;
/** Codes after which people keep the leading 0 of the domestic number: +90 0539…, +44 (0)7700… */
const EXTRA_ZERO = /^(90|98|44|49|380|971|972|994|996|33|31|32|41|43|46)0+/;

/** 9… that is no country's code: a Russian mobile number, "+999 123…" → +7 (999) 123… */
const NO_SUCH_CODE = /^(?:969|97[89]|99[0179])/;
/** How a number begins at home when it is typed without a code: 9… in Russia and Iran, 5… in Turkey. All have 10 digits. */
const HOME_START: Record<PhoneHome, string> = { "7": "9", "90": "5", "98": "9", "49": "-", "": "-" };
const HOME_DIGITS = 10;

const onlyDigits = (s: string) => s.replace(/\D/g, "");

function codeOf(digits: string) {
  if (/^[17]/.test(digits)) return digits[0];
  return digits.slice(0, TWO_DIGIT_CODE.test(digits) ? 2 : 3);
}

const size = (mask: string) => mask.split("#").length - 1;
const maskOf = (digits: string) => MASKS[codeOf(digits)];

/** Digits of the number with its country code, whatever way it was typed or pasted. */
export function readPhone(raw: string, home: PhoneHome = "", international = raw.includes("+")): string {
  // "+90…" pasted after what is already in the field: the pasted number counts.
  let d = onlyDigits(raw.slice(raw.lastIndexOf("+") + 1)) || onlyDigits(raw);
  if (d.startsWith("00")) {
    d = d.replace(/^0+/, "");
    international = true;
  }
  if (home === "7") {
    if (!international) {
      if (d.length === 10 && /^[3-9]/.test(d)) d = `7${d}`;
      else if (d[0] === "8" && d.length <= 11) d = `7${d.slice(1)}`;
      else if (d[0] === "9" && d.length < 10) d = `7${d}`;
    }
    // No code in Russia or Kazakhstan starts with 0: these are Turkish (05…) and Belarusian (8 029…) numbers.
    d = d.replace(/^7?05/, "905").replace(/^70(?=25|29|33|44)/, "375");
    d = d.replace(/^8(?=9)/, "7");
    if (NO_SUCH_CODE.test(d)) d = `7${d}`;
  }
  if (home === "90") {
    if (!international && d[0] === "5" && d.length <= 10) d = `90${d}`;
    d = d.replace(/^05/, "905");
  }
  if (home === "98") {
    if (!international && d[0] === "9" && d.length <= 10) d = `98${d}`;
    d = d.replace(/^09/, "989").replace(/^05/, "905"); // many Persian readers live in Turkey
  }
  if (home === "49") d = d.replace(/^0(?=[1-9])/, "49"); // 0151… at home; no country's code starts with 0
  d = d.replace(EXTRA_ZERO, "$1").replace(/^7(?:7(?=9)|8(?=[89]))/, "7"); // "+7 8 999…": 8 is not part of the number
  const mask = maskOf(d);
  return d.slice(0, mask ? codeOf(d).length + size(mask) : MAX_DIGITS);
}

/** "79991234567" → "+7 (999) 123 45-67"; plain, with spaces only: "+7 999 123 45 67". */
export function formatPhone(digits: string, plain = false): string {
  const code = codeOf(digits);
  let rest = digits.slice(code.length);
  if (!rest) return `+${digits}`;
  let out = "";
  for (const ch of MASKS[code] ?? OTHER) {
    if (!rest) break;
    if (ch === "#") {
      out += rest[0];
      rest = rest.slice(1);
    } else out += ch;
  }
  if (plain) out = out.replace(/[()]/g, "").replace(/-/g, " ");
  return `+${code} ${out}${rest}`;
}

/** The mask is filled: no more digits fit. */
export const phoneFull = (digits: string) => {
  const mask = maskOf(digits);
  return digits.length >= (mask ? codeOf(digits).length + size(mask) : MAX_DIGITS);
};

/** The field: what it shows, and whether the visitor typed the number without a code, so the home code in it is ours. */
export interface PhoneState { value: string; bare: boolean }

/**
 * One edit of the field: raw is its text after the edit, how is the browser's inputType.
 * An erased field keeps "+", so the code of any country can be typed right away. A number typed without a code gets
 * the home one, until it turns out too long for it: 905321234567 is +90 (532) 123 45-67, not +7 (905) 321 23-45.
 */
export function editPhone(prev: PhoneState, raw: string, how: string, home: PhoneHome, plain = false): PhoneState {
  const deleting = how.startsWith("delete");
  const was = onlyDigits(prev.value);
  if (prev.value && how === "insertText" && !raw.includes("+")) raw = `+${raw}`; // typed over the selected number
  const now = onlyDigits(raw);
  if (!now) return { value: raw.includes("+") || (deleting && prev.value) ? "+" : "", bare: false };

  if (prev.bare && raw.split("+").length === 2) {
    const own = was.startsWith(home) ? (now.startsWith(home) ? now.slice(home.length) : "") : now;
    if (!own && now === home) return { value: "+", bare: false }; // all they typed is gone, so is the code we added
    if (own.startsWith(HOME_START[home])) {
      if (own.length <= HOME_DIGITS) return { value: formatPhone(home + own, plain), bare: true };
      return NO_SUCH_CODE.test(own) ? prev : { value: formatPhone(readPhone(own, "", true), plain), bare: true };
    }
  }
  if (how === "insertText" && phoneFull(was) && now.length > was.length) return prev; // full: an extra digit is not taken, and the others don't shift

  const bare = !raw.includes("+") && !deleting && now.startsWith(HOME_START[home]);
  const d = readPhone(raw, home, deleting || raw.includes("+"));
  return { value: formatPhone(d, plain), bare: bare && d === home + now };
}

export type PhoneProblem = "code" | "short" | "wrong";
type NumberCheck = (digits: string) => boolean;

/** What is wrong with the number, or null when it is right. Without the library only the length is checked. */
export function phoneProblem(digits: string, isNumber?: NumberCheck | null): PhoneProblem | null {
  if (digits.startsWith("0")) return "code";
  const fixed = Boolean(maskOf(digits));
  if (fixed ? !phoneFull(digits) : digits.length < 7) return "short";
  if (!isNumber || isNumber(digits)) return null;
  return fixed || digits.length >= 11 ? "wrong" : "short";
}

let loading: Promise<NumberCheck | null> | null = null;
export function loadNumberCheck() {
  loading ??= import("libphonenumber-js/min").then(
    (lib) => (digits: string) => lib.isValidPhoneNumber(`+${digits}`),
    () => (loading = null),
  );
  return loading;
}
