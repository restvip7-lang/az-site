import { htmlToText } from "@/lib/azpo-feed";
import { expect, test } from "vitest";
test("entities", () => { expect(htmlToText("4 800 m&sup2; &#178; &#x00B2; &Amp; &foo;")).toBe("4 800 m² ² ² & &foo;"); });
