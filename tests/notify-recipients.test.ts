import { afterEach, describe, expect, it, vi } from "vitest";
import { recipientsFor } from "@/lib/notify/send";
import type { NotifySettings } from "@/lib/notify/types";

const empty: NotifySettings = { recipients: [], mail: { tenant: "", clientId: "", from: "" }, bot: "", buttons: false };

describe("who gets a notification", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("sends leads to the hosting's chat and mailboxes while nobody is set up in the admin", () => {
    vi.stubEnv("TELEGRAM_CHAT_ID", "-1001234567890");
    vi.stubEnv("LEAD_MAIL_TO", "info@azpo.ru, sales@azpo.com;broken");
    expect(recipientsFor(empty, "lead")).toEqual([
      { channel: "telegram", address: "-1001234567890" },
      { channel: "email", address: "info@azpo.ru" },
      { channel: "email", address: "sales@azpo.com" },
    ]);
    expect(recipientsFor(empty, "security")).toEqual([]);
  });

  it("uses only the admin's list once someone is set up there", () => {
    vi.stubEnv("LEAD_MAIL_TO", "info@azpo.ru");
    const s: NotifySettings = {
      ...empty,
      recipients: [
        { id: "a", channel: "email", address: "a@azpo.com", label: "", events: ["lead"], on: true },
        { id: "b", channel: "email", address: "b@azpo.com", label: "", events: ["lead"], on: false },
      ],
    };
    expect(recipientsFor(s, "lead")).toEqual([s.recipients[0]]);
  });

  it("sends nothing when neither is set", () => {
    vi.stubEnv("TELEGRAM_CHAT_ID", "");
    vi.stubEnv("LEAD_MAIL_TO", "");
    expect(recipientsFor(empty, "lead")).toEqual([]);
  });
});
