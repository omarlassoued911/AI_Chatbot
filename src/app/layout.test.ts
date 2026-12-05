import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync(new URL("../index.css", import.meta.url), "utf8");

function baseRule(selector: string) {
  const start = css.indexOf(`${selector} {`);
  expect(start, `${selector} base rule`).toBeGreaterThanOrEqual(0);
  return css.slice(start, css.indexOf("}", start));
}

describe("conversation host clamp", () => {
  it("clamps the shell and scrolls main when the host gives the shell a height", () => {
    expect(baseRule(".evolve-shell")).toContain("overflow: hidden");
    expect(baseRule(".evolve-shell > main")).toContain("overflow-y: auto");
  });

  it("caps the shell on short viewports regardless of width", () => {
    const shortViewport = css.match(/@media \(max-height: 40rem\) \{[\s\S]*?\n\}/);
    expect(shortViewport, "short-viewport media query").not.toBeNull();
    expect(shortViewport![0]).toContain("max-height: 100svh");
  });
});
