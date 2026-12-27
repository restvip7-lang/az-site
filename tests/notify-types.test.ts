import { describe, expect, it } from "vitest";
import { isChatId, isEmail, isTenant, normaliseNotify } from "@/lib/notify/types";

describe("notification settings", () => {
  it("accepts Telegram chat ids and channel names only", () => {
    expect(isChatId("-1001234567890")).toBe(true);
    expect(isChatId("555666777")).toBe(true);
    expect(isChatId("@azpo_news")).toBe(true);
    expect(isChatId("12")).toBe(false);
    expect(isChatId("https://t.me/x")).toBe(false);
  });

  it("accepts a tenant id or domain", () => {
    expect(isTenant("3f735fdf-3fc9-43d0-9f69-1ad8d8f49a24")).toBe(true);
    expect(isTenant("company.onmicrosoft.com")).toBe(true);
    expect(isTenant("../evil")).toBe(false);
    expect(isEmail("noreply@azpo.com")).toBe(true);
  });

  it("drops broken recipients and unknown events", () => {
    const s = normaliseNotify({
      recipients: [
        { id: "a", channel: "telegram", address: "-1001", label: "Группа", events: ["lead", "nope"], on: true },
        { id: "b", channel: "email", address: "not an email", events: ["lead"] },
        { id: "c", channel: "sms", address: "+90555", events: ["lead"] },
        { id: "d", channel: "email", address: "a@b.co", events: ["security"], on: false },
      ],
      mail: { tenant: "x y", clientId: "nope", from: "noreply@azpo.com" },
      bot: "azpo_bot",
    });
    expect(s.recipients.map((r) => r.id)).toEqual(["a", "d"]);
    expect(s.recipients[0].events).toEqual(["lead"]);
    expect(s.recipients[1].on).toBe(false);
    expect(s.mail).toEqual({ tenant: "", clientId: "", from: "noreply@azpo.com" });
    expect(s.bot).toBe("azpo_bot");
    expect(normaliseNotify(null)).toEqual({ recipients: [], mail: { tenant: "", clientId: "", from: "" }, bot: "", buttons: false });
  });
});
