import { afterEach, describe, expect, it, vi } from "vitest";
import { countersReady, track } from "@/lib/track";

describe("goals", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });
  it("go to Metrika at once and to the VK pixel after the visitor agreed", () => {
    vi.stubEnv("NEXT_PUBLIC_YM_ID", "1");
    vi.stubEnv("NEXT_PUBLIC_VK_ID", "2");
    const ym = vi.fn();
    const _tmr: unknown[] = [];
    vi.stubGlobal("window", { ym, _tmr });
    vi.stubGlobal("document", { getElementById: () => ({}) });
    track("object_view");
    expect(ym).not.toHaveBeenCalled();
    countersReady("metrika");
    track("lead");
    expect(ym.mock.calls.map((c) => c[2])).toEqual(["object_view", "lead"]);
    expect(_tmr).toEqual([]);
    countersReady("others");
    expect(_tmr).toEqual([{ id: "2", type: "reachGoal", goal: "object_view" }, { id: "2", type: "reachGoal", goal: "lead" }]);
  });
});
