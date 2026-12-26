// Phone numbers as people type them: "8999…", "0539…", "0049…", "+7 (999) 123 45-67" → country code and digits,
// shown in the usual groups. The number itself is checked with libphonenumber, loaded only when a phone field is used.

/** Country code meant when the visitor starts without "+": Russia on Russian pages, Turkey in the admin, none on English pages. */
export type PhoneHome = "7" | "90" | "";

// Countries where every number has the same length: the mask also limits the input.
const MASKS: Record<string, string> = {
  "7": "(###) ### ##-##", // Russia, Kazakhstan
  "90": "(###) ### ##-##",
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
const EXTRA_ZERO = /^(90|44|49|380|971|972|994|996|33|31|32|41|43|46)0+/;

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
  }
  if (home === "90") {
    if (!international && d[0] === "5" && d.length <= 10) d = `90${d}`;
    d = d.replace(/^05/, "905");
  }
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
