import { describe, expect, it } from "vitest";
import { AI_DEFAULTS, costOf, isModelId, normaliseAi } from "@/lib/ai/models";

describe("AI settings", () => {
  it("fills missing or broken values with the defaults", () => {
    expect(normaliseAi(null)).toEqual(AI_DEFAULTS);
    const s = normaliseAi({ provider: "openai", model: { anthropic: "bad id!", openai: "gpt-7-new" }, effort: { openai: "max", anthropic: "high" }, imageQuality: "ultra" });
    expect(s.provider).toBe("openai");
    expect(s.model).toEqual({ anthropic: AI_DEFAULTS.model.anthropic, openai: "gpt-7-new" });
    // ChatGPT is offered up to "xhigh": "max" is not on its list.
    expect(s.effort).toEqual({ anthropic: "high", openai: AI_DEFAULTS.effort.openai });
    expect(s.imageQuality).toBe(AI_DEFAULTS.imageQuality);
  });
  it("accepts model ids as providers spell them", () => {
    expect(isModelId("claude-opus-5-6")).toBe(true);
    expect(isModelId("gpt-6.3-astra")).toBe(true);
    expect(isModelId("x; drop table")).toBe(false);
  });
  it("prices a request of a known model", () => {
    expect(costOf("claude-opus-5-6", 1_000_000, 1_000_000)).toBe(24);
    expect(costOf("unknown-model", 1, 1)).toBeNull();
  });
});
