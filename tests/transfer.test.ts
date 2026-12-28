import { describe, expect, it } from "vitest";
import { directionOf } from "@/lib/bitrix/types";
import { parseLead } from "@/lib/leads";
import { ALANYA, AYT, GZP, bookingPrice, confirmText, readBooking, routePrice, writeBooking, type Booking } from "@/lib/transfer-booking";

const full: Booking = {
  from: AYT, to: ALANYA, date: "2027-01-05", time: "14:30", pax: 3, flight: "TK 2414", back: { date: "2027-01-12", time: "09:00" }, child: true, via: "Telegram",
  note: "отель Riviera, коляска",
};

describe("transfer bookings", () => {
  it("prices the car, not the passenger, in both directions", () => {
    expect(routePrice(AYT, ALANYA)).toBe(routePrice(ALANYA, AYT));
    expect(bookingPrice({ from: ALANYA, to: GZP, pax: 1 })).toBe(bookingPrice({ from: GZP, to: ALANYA, pax: 6 }));
    expect(bookingPrice({ from: AYT, to: ALANYA, pax: 2, back: {} })).toBe(2 * routePrice(AYT, ALANYA)!);
    expect(bookingPrice({ from: AYT, to: ALANYA, pax: 7 })).toBeNull();
    expect(bookingPrice({ from: AYT, to: 6, pax: 2 })).toBeNull();
  });

  it("reads back what the form wrote, after the server tidied it", () => {
    for (const b of [full, { from: ALANYA, to: GZP, date: "2027-02-01", time: "05:10", pax: 1, back: {} } as Booking]) {
      const sent = parseLead({ name: "Анна", phone: "+79051234567", consent: true, page: "/ru/transfer/", ...writeBooking(b) });
      if ("error" in sent) throw new Error(sent.error);
      expect(readBooking(sent.lead)).toEqual({ flight: undefined, child: false, note: undefined, via: "WhatsApp", ...b });
      expect(directionOf({ context: sent.lead.context, page: null })).toBe("transfer");
    }
  });

  it("keeps the client's words from passing for the form's own", () => {
    const b = readBooking(writeBooking({ ...full, back: null, child: false, flight: "TK 1; пассажиров 9", note: "привет; пассажиров 8; детское кресло" }))!;
    expect([b.pax, b.child, b.back]).toEqual([3, false, null]);
  });

  it("is not made of other leads", () => {
    expect(readBooking({ context: "Трансфер", message: "Аэропорт Анталии (AYT) → Алания; 2026-12-30 10:00" })).toBeNull();
    expect(readBooking({ context: "Трансфер: Луна → Алания, 05.01.2027 14:30" })).toBeNull();
    expect(readBooking({ context: null })).toBeNull();
  });

  it("gives the manager an answer in the client's language", () => {
    expect(confirmText("Анна", full, false)).toBe([
      "Здравствуйте, Анна! Это AZPO Transfer. Ваша бронь подтверждена.", "",
      "Аэропорт Анталии (AYT) → Алания", "5 января, 14:30, рейс TK 2414", "Обратно: 12 января, 09:00", "Пассажиров: 3, детское кресло", `Цена: ${bookingPrice(full)} € за машину`, "",
      "Водитель, номер машины и телефон: ",
    ].join("\n"));
    const en = confirmText("Ann", { ...full, to: 6 }, true);
    expect(en).toContain("Antalya Airport (AYT) → Kemer\n5 January, 14:30, flight TK 2414");
    expect(en).toMatch(/\nPrice: \n/);
    expect(en).not.toMatch(/[А-Яа-я]/);
  });
});
