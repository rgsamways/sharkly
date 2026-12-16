import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { contrastRatio } from "./contrast";

// Reads the real colour tokens from app/globals.css (the block between the two deep:tokens
// markers), so the test checks what the site actually uses.
function readTokens(): Record<string, string> {
  const css = readFileSync(path.join(__dirname, "..", "app", "globals.css"), "utf8");
  const block = /deep:tokens[^\n]*\n([\s\S]*?)deep:tokens-end/.exec(css);
  if (!block) throw new Error("deep:tokens block not found in globals.css");
  const tokens: Record<string, string> = {};
  for (const m of block[1].matchAll(/--color-([a-z0-9-]+)\s*:\s*(#[0-9a-fA-F]{6})\s*;/g)) {
    tokens[m[1]] = m[2];
  }
  return tokens;
}

const tokens = readTokens();

// [text or control colour, what it sits on, minimum ratio, what it is]
const PAIRS: [string, string, number, string][] = [
  ["ink", "bg", 4.5, "body text on the page"],
  ["ink", "surface", 4.5, "body text on a surface"],
  ["ink", "surface-2", 4.5, "body text on a raised surface"],
  ["ink-muted", "bg", 4.5, "secondary text on the page"],
  ["ink-muted", "surface", 4.5, "secondary text on a surface"],
  ["ink-muted", "surface-2", 4.5, "secondary text on a raised surface"],
  ["ink-muted", "bg-deep", 4.5, "secondary text on the deepest background"],
  ["glow", "bg", 4.5, "links and active labels on the page"],
  ["glow", "surface", 4.5, "links on a surface"],
  ["glow", "surface-2", 4.5, "links on a raised surface"],
  ["on-glow", "glow", 4.5, "text on a glow-coloured button"],
  ["glow", "bg-deep", 3, "focus ring on the deepest background"],
  ["edge", "bg", 3, "edge of a form control on the page"],
  ["edge", "surface", 3, "edge of a form control on a surface"],
];

describe("Deep colour tokens meet WCAG AA", () => {
  it("defines every token the pairs use", () => {
    for (const [fg, bg] of PAIRS) {
      expect(tokens[fg], `missing --color-${fg}`).toBeDefined();
      expect(tokens[bg], `missing --color-${bg}`).toBeDefined();
    }
  });

  for (const [fg, bg, min, what] of PAIRS) {
    it(`${what} (${fg} on ${bg}) is at least ${min} to 1`, () => {
      const ratio = contrastRatio(tokens[fg], tokens[bg]);
      expect(
        ratio,
        `${fg} ${tokens[fg]} on ${bg} ${tokens[bg]} = ${ratio.toFixed(2)}`,
      ).toBeGreaterThanOrEqual(min);
    });
  }
});
