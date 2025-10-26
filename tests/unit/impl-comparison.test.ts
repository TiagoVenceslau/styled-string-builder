import { PlainStyledString } from "../../src/PlainStyledString";
import { BufferedStyledString } from "../../src/BufferedStyledString";
import { SmartStyledString } from "../../src/SmartStyledString";

describe("implementation comparison: string vs naive array buffer vs buffered stack", () => {
  it("compares plain-string operations vs array-buffer StyledString vs buffered StyledString", () => {
    const iterations = 200000;
    const txt = "PerfTest";

    const runPlain = () => {
      const start = process.hrtime.bigint();
      for (let i = 0; i < iterations; i++) {
        const s = new PlainStyledString(txt);
        s.foreground(31).color256(100).rgb(10, 20, 30).raw("\x1b[7m");
        const out = s.text;
        if (out.length < 0) throw new Error("unreachable");
      }
      return process.hrtime.bigint() - start;
    };

    const runBuffered = () => {
      const start = process.hrtime.bigint();
      for (let i = 0; i < iterations; i++) {
        const b = new BufferedStyledString(txt);
        b.foreground(31).color256(100).rgb(10, 20, 30).raw("\x1b[7m");
        const out = b.text;
        if (out.length < 0) throw new Error("unreachable");
      }
      return process.hrtime.bigint() - start;
    };

    const runSmart = () => {
      const start = process.hrtime.bigint();
      for (let i = 0; i < iterations; i++) {
        const s = new SmartStyledString(txt, { turningPoint: 32768 });
        s.foreground(31).color256(100).rgb(10, 20, 30).raw("\x1b[7m");
        const out = s.text;
        if (out.length < 0) throw new Error("unreachable");
      }
      return process.hrtime.bigint() - start;
    };

    const plainDur = runPlain();
    const bufDur = runBuffered();
    const smartDur = runSmart();

    const plainMs = Number(plainDur) / 1e6;
    const bufferedMs = Number(bufDur) / 1e6;
    const smartMs = Number(smartDur) / 1e6;

    console.log("Implementation,ms,iterations");
    console.log(`Plain,${plainMs.toFixed(2)},${iterations}`);
    console.log(`Buffered,${bufferedMs.toFixed(2)},${iterations}`);
    console.log(`Smart,${smartMs.toFixed(2)},${iterations}`);

    console.log(`Conclusion:`);
    if (bufferedMs < plainMs)
      console.log(
        `Buffered was faster than Plain by ${(plainMs - bufferedMs).toFixed(
          2
        )}%`
      );
    else
      console.log(
        `Plain was faster than Buffered by ${(bufferedMs - plainMs).toFixed(
          2
        )}%`
      );
    if (smartMs <= Math.min(bufferedMs, plainMs))
      console.log("Smart implementation chose the optimal strategy.");
    else console.log("Smart did not choose the optimal strategy in this run.");
  }, 200000);
});
