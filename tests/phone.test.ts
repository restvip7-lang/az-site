import { describe, expect, it } from "vitest";
import { getExampleNumber, isValidPhoneNumber, type CountryCode } from "libphonenumber-js/min";
import examples from "libphonenumber-js/mobile/examples";
import { parseLead } from "@/lib/leads";
import { editPhone, formatPhone, phoneFull, phoneProblem, readPhone, type PhoneHome, type PhoneState } from "@/lib/phone";

const check = (d: string) => isValidPhoneNumber(`+${d}`);

/** Keys as the browser reports them at the end of the field: digits, "+", "<" for Backspace, "x" for "select all, Delete". */
const keys = (seq: string, home: PhoneHome, state: PhoneState = { value: "", bare: false }) => {
  for (const k of seq) {
    if (k === "x") state = editPhone(state, "", "deleteContentBackward", home);
    else if (k === "<") state = editPhone(state, state.value.slice(0, -1), "deleteContentBackward", home);
    else state = editPhone(state, state.value + k, "insertText", home);
  }
  return state;
};
const type = (seq: string, home: PhoneHome) => keys(seq, home).value;

describe("phone mask", () => {
  it("shows a Russian number however it is typed", () => {
    for (const keys of ["9991234567", "89991234567", "79991234567", "+79991234567", "+7 8 999 123-45-67", "0079991234567"]) {
      expect(type(keys, "7")).toBe("+7 (999) 123 45-67");
      expect(formatPhone(readPhone(keys, "7"))).toBe("+7 (999) 123 45-67");
    }
    expect(type("84951234567", "7")).toBe("+7 (495) 123 45-67");
    expect(type("88121234567", "7")).toBe("+7 (812) 123 45-67");
    expect(type("87771234567", "7")).toBe("+7 (777) 123 45-67");
    expect(formatPhone(readPhone("7771234567", "7"))).toBe("+7 (777) 123 45-67");
  });
  it("opens brackets only when the next digit comes", () => {
    expect([1, 3, 4, 6, 7, 9, 10].map((n) => type("9991234567".slice(0, n), "7"))).toEqual(["+7 (9", "+7 (999", "+7 (999) 1", "+7 (999) 123", "+7 (999) 123 4", "+7 (999) 123 45-6", "+7 (999) 123 45-67"]);
  });
  it("takes numbers of other countries", () => {
    expect(type("+905395943149", "7")).toBe("+90 (539) 594 31-49");
    expect(type("05395943149", "7")).toBe("+90 (539) 594 31-49");
    expect(type("80291234567", "7")).toBe("+375 (29) 123 45-67");
    expect(type("+90 0539 594 31 49", "")).toBe("+90 (539) 594 31-49");
    expect(type("+44 (0)7700 900123", "")).toBe("+44 7700 900 123");
    expect(type("4915112345678", "")).toBe("+49 151 123 456 78");
    expect(formatPhone(readPhone("905395943149", "7"))).toBe("+90 (539) 594 31-49");
    expect(formatPhone(readPhone("+7 (999+90 539 594 31 49", "7"))).toBe("+90 (539) 594 31-49");
  });
  it("keeps the plain style for the team page", () => {
    expect(formatPhone(readPhone("05395943149", "90"), true)).toBe("+90 539 594 31 49");
    expect(formatPhone(readPhone("+90 545 555 0 555", "90"), true)).toBe("+90 545 555 05 55");
  });
  it("stops at the last digit of the mask", () => {
    expect(type("99912345678", "7")).toBe("+7 (999) 123 45-67");
    expect(phoneFull("79991234567")).toBe(true);
    expect(phoneFull("7999123456")).toBe(false);
  });
});

describe("another country code", () => {
  it("is typed right after the number is erased", () => {
    for (const start of ["9991234567", "89991234567", "+79991234567"]) {
      expect(type(`${start}x`, "7")).toBe("+");
      expect(type(`${start}x90`, "7")).toBe("+90");
      expect(type(`${start}x905321234567`, "7")).toBe("+90 (532) 123 45-67");
      expect(type(`${start}${"<".repeat(14)}375291234567`, "7")).toBe("+375 (29) 123 45-67");
    }
    expect(type("5321234567x79991234567", "90")).toBe("+7 (999) 123 45-67");
    expect(type("447400123456x1", "")).toBe("+1");
  });
  it("does not leave +7 behind when only the number was typed", () => {
    expect(type("99<", "7")).toBe("+7 (9");
    expect(type("99<<", "7")).toBe("+");
    expect(type("89<", "7")).toBe("+7");
    expect(type("89<<", "7")).toBe("+");
  });
  it("is typed over the selected number", () => {
    const full = keys("9991234567", "7");
    expect(keys("0", "7", editPhone(full, "9", "insertText", "7")).value).toBe("+90");
  });
  it("still takes a Russian number after erasing", () => {
    for (const again of ["79991234567", "89991234567", "+79991234567", "9991234567"]) expect(type(`916x${again}`, "7")).toBe("+7 (999) 123 45-67");
  });
  it("is recognised when the number is too long for the home code", () => {
    expect(type("9053212345", "7")).toBe("+7 (905) 321 23-45");
    expect(type("905321234567", "7")).toBe("+90 (532) 123 45-67");
    expect(type("9053212345678", "7")).toBe("+90 (532) 123 45-67");
    expect(type("998901234567", "7")).toBe("+998 (90) 123 45-67");
    expect(type("91612345678<", "7")).toBe("+7 (916) 123 45-67");
  });
  it("wins when pasted into a started number", () => {
    const started = keys("999", "7");
    expect(editPhone(started, `${started.value}+90 532 123 45 67`, "insertFromPaste", "7").value).toBe("+90 (532) 123 45-67");
  });
});

describe("phone check", () => {
  it("says what is wrong", () => {
    expect(phoneProblem("79991234567", check)).toBeNull();
    for (const d of ["905321234567", "447400123456"]) expect(phoneProblem(d, check)).toBeNull();
    expect(phoneProblem("7999123456", check)).toBe("short");
    expect(phoneProblem("71231234567", check)).toBe("wrong");
    expect(phoneProblem("07700900123", check)).toBe("code");
    expect(phoneProblem("49151", check)).toBe("short");
  });
  it("knows a mobile number of every country, and the masks fit it", () => {
    const failed = (Object.keys(examples) as CountryCode[]).filter((c) => {
      const e164 = getExampleNumber(c, examples)!.number.slice(1);
      const shown = formatPhone(readPhone(`+${e164}`));
      return shown.replace(/\D/g, "") !== e164 || phoneProblem(e164, check) !== null || phoneProblem(e164) !== null;
    });
    expect(failed).toEqual([]);
  });
  it("sends numbers the server accepts", () => {
    for (const d of ["79991234567", "905395943149", "4915112345678"]) {
      expect(parseLead({ name: "Анна", phone: formatPhone(d), consent: true })).toHaveProperty("lead");
    }
  });
});
