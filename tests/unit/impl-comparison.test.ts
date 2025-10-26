import {
  colorizeANSI,
  colorize256,
  colorizeRGB,
  raw as rawFn,
} from "../../src/colors";
import { styleBuffered } from "../../src/stringsBuffered";
import { StyledString as LegacyStyledString } from "../legacy/strings";

describe("implementation comparison: buffered stack (src) vs legacy buffered stack (tests/legacy)", () => {
  it("compares src/styleBuffered vs tests/legacy/StyledString", () => {
    const iterations = 200000;
    const txt = "PerfTest";

    // A) src/styleBuffered
    const srcStart = process.hrtime.bigint();
    for (let i = 0; i < iterations; i++) {
      const b = styleBuffered(txt);
      b.foreground(31).color256(100).rgb(10, 20, 30).raw("\x1b[7m");
      const out = b.text;
      if (out.length < 0) throw new Error("unreachable");
    }
    const srcDur = process.hrtime.bigint() - srcStart;

    // B) legacy class from tests/legacy
    const legacyStart = process.hrtime.bigint();
    for (let i = 0; i < iterations; i++) {
      const l = new LegacyStyledString(txt);
      l.foreground(31).color256(100).rgb(10, 20, 30).raw("\x1b[7m");
      const out = l.text;
      if (out.length < 0) throw new Error("unreachable");
    }
    const legacyDur = process.hrtime.bigint() - legacyStart;

    const srcMs = Number(srcDur) / 1e6;
    const legacyMs = Number(legacyDur) / 1e6;

    console.log(`Src buffered: ${srcMs.toFixed(2)} ms for ${iterations}`);
    console.log(`Legacy buffered: ${legacyMs.toFixed(2)} ms for ${iterations}`);

    const diff = ((legacyMs - srcMs) / legacyMs) * 100;
    console.log(
      `Src is ${diff.toFixed(2)}% ${diff > 0 ? "faster" : "slower"} than legacy`
    );
  }, 200000);
});
