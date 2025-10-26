import { StyledString } from "../../src/stringsBuffered";

describe("stringsBuffered: coalesce and mutate-after-read behavior", () => {
  it("coalesces prefixes when threshold exceeded and produces correct final text", () => {
    const threshold = 5;
    const core = "CORE";
    const s = new StyledString(core, { coalesceThreshold: threshold });
    const sNo = new StyledString(core, { coalesceThreshold: Infinity });

    const pushed: string[] = [];
    const suffixes: string[] = [];

    for (let i = 0; i < threshold + 3; i++) {
      const code = `\x1b[3${i}m`;
      s.raw(code);
      sNo.raw(code);
      pushed.push(code);
      suffixes.push("\x1b[0m");
    }

    // internal prefixes should be fewer than the no-coalesce case (coalescing happened)
    const internalPrefixes = (s as any).prefixes as string[];
    // coalescing should produce at least one prefix element that contains multiple escape sequences
    const hasCoalescedElement = internalPrefixes.some((p) => {
      // eslint-disable-next-line no-control-regex
      const matches = (p.match(/\x1b/g) || []).length;
      return matches > 1;
    });
    expect(hasCoalescedElement).toBe(true);

    // final text should match manual assembly
    const expected = (() => {
      // final order: prefixes reversed, core, suffixes in order
      const parts: string[] = [];
      for (let i = pushed.length - 1; i >= 0; i--) parts.push(pushed[i]);
      parts.push(core);
      for (let i = 0; i < suffixes.length; i++) parts.push(suffixes[i]);
      return parts.join("");
    })();

    expect(s.text).toBe(expected);
  });

  it("supports mutate-after-read: reading text and then mutating rebuilds correctly", () => {
    const s = new StyledString("X", { coalesceThreshold: 100 });
    s.foreground(31).color256(100);
    const first = s.text;

    // mutate after read
    s.style("bold" as any).rgb(10, 20, 30);
    const second = s.text;

    expect(first).not.toBe(second);
    // second should contain the style/ rgb and color256 markers
    expect(second).toContain("38;2;10;20;30");
    expect(second).toContain("38;5;100m");
  });

  it("coalesce then read then mutate still rebuilds correctly", () => {
    const threshold = 3;
    const s = new StyledString("Z", { coalesceThreshold: threshold });
    for (let i = 0; i < threshold + 2; i++) s.foreground(31 + i);
    const internal = (s as any).prefixes as string[];
    const coalescedDetected = internal.some(
      // eslint-disable-next-line no-control-regex
      (p) => (p.match(/\x1b/g) || []).length > 1
    );
    expect(coalescedDetected).toBe(true);

    const before = s.text;

    // mutate after read
    s.background(44);
    const after = s.text;

    expect(before).not.toBe(after);
    expect(after).toContain("\x1b[44m");
  });
});
