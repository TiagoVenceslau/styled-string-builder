import {
  colorizeANSI,
  colorize256,
  colorizeRGB,
  raw as rawFn,
} from "../../src/colors";
import { styleBuffered } from "../../src/stringsBuffered";

describe("implementation comparison: string vs naive array buffer vs buffered stack", () => {
  it("compares plain-string operations vs array-buffer StyledString vs buffered StyledString", () => {
    const iterations = 200000;
    const txt = "PerfTest";

    // A) string-based: apply color wrappers immediately
    const strStart = process.hrtime.bigint();
    for (let i = 0; i < iterations; i++) {
      let s = txt;
      s = colorizeANSI(s, 31);
      s = colorize256(s, 100);
      s = colorizeRGB(s, 10, 20, 30);
      s = rawFn(s, "\x1b[7m");
      if (s.length < 0) throw new Error("unreachable");
    }
    const strDur = process.hrtime.bigint() - strStart;

    // B) naive array-based: mimic previous naive array mutation approach
    const naiveStart = process.hrtime.bigint();
    for (let i = 0; i < iterations; i++) {
      // naive buffer as array of segments, unshift/push per op
      const parts: string[] = [txt];
      parts.unshift(`\x1b[31m`);
      parts.push(`\x1b[0m`);
      parts.unshift(`\x1b[38;5;100m`);
      parts.push(`\x1b[0m`);
      parts.unshift(`\x1b[38;2;10;20;30m`);
      parts.push(`\x1b[0m`);
      parts.unshift(`\x1b[7m`);
      parts.push(`\x1b[0m`);
      const out = parts.join("");
      if (out.length < 0) throw new Error("unreachable");
    }
    const naiveDur = process.hrtime.bigint() - naiveStart;

    // C) improved buffered approach using prefix/suffix stacks
    const bufStart = process.hrtime.bigint();
    for (let i = 0; i < iterations; i++) {
      const b = styleBuffered(txt);
      b.foreground(31).color256(100).rgb(10, 20, 30).raw("\x1b[7m");
      const out = b.text; // join once in getter
      if (out.length < 0) throw new Error("unreachable");
    }
    const bufDur = process.hrtime.bigint() - bufStart;

    const strMs = Number(strDur) / 1e6;
    const naiveMs = Number(naiveDur) / 1e6;
    const bufMs = Number(bufDur) / 1e6;

    console.log(`String approach: ${strMs.toFixed(2)} ms for ${iterations}`);
    console.log(
      `Naive array approach: ${naiveMs.toFixed(2)} ms for ${iterations}`
    );
    console.log(
      `Buffered stack approach: ${bufMs.toFixed(2)} ms for ${iterations}`
    );

    const bufVsStr = ((strMs - bufMs) / strMs) * 100;
    const naiveVsStr = ((strMs - naiveMs) / strMs) * 100;

    console.log(
      `Buffered vs string: ${bufVsStr.toFixed(2)}% (positive means buffered faster)`
    );
    console.log(
      `Naive vs string: ${naiveVsStr.toFixed(2)}% (positive means naive faster)`
    );

    // no assertions - this test only reports timings
  }, 200000);
});
