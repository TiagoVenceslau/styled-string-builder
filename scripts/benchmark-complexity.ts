import {
  bufferedStyle,
  BufferedStyledString,
  PlainStyledString,
  SmartStyledString,
} from "../src/index";

async function run() {
  const maxDepth = 65536;
  const txt = "PerfComplex";
  const repeats = 5;
  const minIterations = 200;

  console.log(
    "depth,iterations,plain_ms,buffered_ms,ratio_buffered_vs_plain,smart_ms,chosen_impl"
  );

  let depth = 1;
  while (depth <= maxDepth) {
    const iterations = Math.max(Math.floor(200000 / depth), minIterations);

    let plainTotal = 0n;
    let bufTotal = 0n;
    let smartTotal = 0n;

    for (let r = 0; r < repeats; r++) {
      // plain
      const pStart = process.hrtime.bigint();
      for (let i = 0; i < iterations; i++) {
        const s = new PlainStyledString(txt);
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
      plainTotal += process.hrtime.bigint() - pStart;

      // buffered
      const bStart = process.hrtime.bigint();
      for (let i = 0; i < iterations; i++) {
        const b = bufferedStyle(txt);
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
      bufTotal += process.hrtime.bigint() - bStart;

      // smart
      const sStart = process.hrtime.bigint();
      for (let i = 0; i < iterations; i++) {
        const s = new SmartStyledString(txt, { turningPoint: 8192 });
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
      smartTotal += process.hrtime.bigint() - sStart;
    }

    const plainMs = Number(plainTotal / BigInt(repeats)) / 1e6;
    const bufMs = Number(bufTotal / BigInt(repeats)) / 1e6;
    const smartMs = Number(smartTotal / BigInt(repeats)) / 1e6;
    const ratio = bufMs / plainMs;

    // Determine which impl Smart chose on last iteration by constructing one and inspecting impl
    const tmp = new SmartStyledString(txt, { turningPoint: 8192 });
    for (let d = 0; d < depth; d++) tmp.foreground(31 + (d % 10));
    const chosen =
      (tmp as any).impl instanceof BufferedStyledString ? "Buffered" : "Plain";

    console.log(
      `${depth},${iterations},${plainMs.toFixed(2)},${bufMs.toFixed(2)},${ratio.toFixed(3)},${smartMs.toFixed(2)},${chosen}`
    );

    if (ratio < 1) {
      console.log(
        `TURNING_POINT_FOUND,depth=${depth},ratio=${ratio.toFixed(3)}`
      );
      break;
    }

    depth *= 2;
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
