import { styleBuffered } from "../../src/stringsBuffered";
import { StyledString as LegacyStyledString } from "../legacy/strings";

// Benchmark how implementations scale as we add more styling wrappers per instance
describe("performance complexity: buffered vs string-concat implementations", () => {
  it("measures time vs styling depth until buffered wins", () => {
    const maxDepth = 65536; // upper limit to search for turning point
    const txt = "PerfComplex";
    const repeats = 5; // increase repeats for stability
    const minIterations = 200; // ensure enough iterations at large depths

    console.log("depth,iterations,buffered_ms,string_ms,buffered/string");

    let depth = 1;
    let turningPoint: number | null = null;

    while (depth <= maxDepth) {
      const iterations = Math.max(Math.floor(200000 / depth), minIterations);

      let bufTotal = 0n;
      let strTotal = 0n;

      for (let r = 0; r < repeats; r++) {
        // buffered (src)
        const bufStart = process.hrtime.bigint();
        for (let i = 0; i < iterations; i++) {
          const b = styleBuffered(txt);
          for (let d = 0; d < depth; d++) {
            const mod = d % 4;
            if (mod === 0) b.foreground(31 + (d % 10));
            else if (mod === 1) b.color256((d * 7) % 256);
            else if (mod === 2) b.rgb(d % 256, (d * 2) % 256, (d * 3) % 256);
            else b.raw("\x1b[7m");
          }
          const out = b.text;
          if (out.length < 0) throw new Error("unreachable");
        }
        bufTotal += process.hrtime.bigint() - bufStart;

        // legacy string
        const strStart = process.hrtime.bigint();
        for (let i = 0; i < iterations; i++) {
          const s = new LegacyStyledString(txt);
          for (let d = 0; d < depth; d++) {
            const mod = d % 4;
            if (mod === 0) s.foreground(31 + (d % 10));
            else if (mod === 1) s.color256((d * 7) % 256);
            else if (mod === 2) s.rgb(d % 256, (d * 2) % 256, (d * 3) % 256);
            else s.raw("\x1b[7m");
          }
          const out = s.text;
          if (out.length < 0) throw new Error("unreachable");
        }
        strTotal += process.hrtime.bigint() - strStart;
      }

      const bufMs = Number(bufTotal / BigInt(repeats)) / 1e6;
      const strMs = Number(strTotal / BigInt(repeats)) / 1e6;
      const ratio = bufMs / strMs;

      console.log(
        `${depth},${iterations},${bufMs.toFixed(2)},${strMs.toFixed(2)},${ratio.toFixed(3)}`
      );

      if (turningPoint === null && ratio < 1) {
        turningPoint = depth;
        console.log(
          `TURNING_POINT_FOUND,depth=${depth},ratio=${ratio.toFixed(3)}`
        );
        break; // stop once we find the first turning point
      }

      depth *= 2;
    }

    if (turningPoint === null)
      console.log("NO_TURNING_POINT_FOUND_UP_TO_MAX_DEPTH");
  }, 300000);
});
