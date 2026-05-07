import { StyledStringBase } from "./StyledStringBase";
import { PlainStyledString } from "./PlainStyledString";
import { BufferedStyledString } from "./BufferedStyledString";

export class SmartStyledString extends StyledStringBase {
  private impl: StyledStringBase;
  private upperThreshold: number;
  private lowerThreshold: number;

  constructor(
    text: string,
    options?: { coalesceThreshold?: number; turningPoint?: number }
  ) {
    super(text, options);
    const turning =
      options && typeof options.turningPoint === "number"
        ? options.turningPoint
        : 8192; // a reasonable default based on observed benchmarks

    // use hysteresis: lower threshold is half of turning point to avoid thrash
    this.upperThreshold = Math.max(2, Math.floor(turning));
    this.lowerThreshold = Math.max(1, Math.floor(turning / 2));

    // start with the plain (fast for small workloads)
    this.impl = new PlainStyledString(text, {
      coalesceThreshold: this.coalesceThreshold,
    });
    (this.impl as any).__isSmartProxy = true; // marker to avoid double-wrapping
    (this.impl as any)._owner = this;
    (this as any)._turningPoint = turning;
  }

  // override mutators to proxy to impl and also track prefixes count
  override raw(rawAnsi: string): this {
    this.impl.raw(rawAnsi);
    this.syncFromImpl();
    this.maybeSwitchImpl();
    return this;
  }

  override foreground(n: number): this {
    this.impl.foreground(n);
    this.syncFromImpl();
    this.maybeSwitchImpl();
    return this;
  }

  override background(n: number): this {
    this.impl.background(n);
    this.syncFromImpl();
    this.maybeSwitchImpl();
    return this;
  }

  override style(n: number | keyof typeof import("./constants").styles): this {
    (this.impl as any).style(n as any);
    this.syncFromImpl();
    this.maybeSwitchImpl();
    return this;
  }

  override color256(n: number): this {
    this.impl.color256(n);
    this.syncFromImpl();
    this.maybeSwitchImpl();
    return this;
  }

  override bgColor256(n: number): this {
    this.impl.bgColor256(n);
    this.syncFromImpl();
    this.maybeSwitchImpl();
    return this;
  }

  override rgb(r: number, g: number, b: number): this {
    this.impl.rgb(r, g, b);
    this.syncFromImpl();
    this.maybeSwitchImpl();
    return this;
  }

  override bgRgb(r: number, g: number, b: number): this {
    this.impl.bgRgb(r, g, b);
    this.syncFromImpl();
    this.maybeSwitchImpl();
    return this;
  }

  override clear(): this {
    this.impl.clear();
    this.syncFromImpl();
    return this;
  }

  private syncFromImpl() {
    // Keep this wrapper's prefix/suffix/core in sync with the underlying implementation
    this.prefixes = (this.impl as any)["prefixes"];
    this.suffixes = (this.impl as any)["suffixes"];
    this.core = (this.impl as any)["core"];
  }

  private migrateToBuffered() {
    if (this.impl instanceof BufferedStyledString) return;
    // create buffered and copy arrays (shallow copy)
    const b = new BufferedStyledString(this.core, {
      coalesceThreshold: this.coalesceThreshold,
    });
    (b as any)["prefixes"] = this.prefixes.slice();
    (b as any)["suffixes"] = this.suffixes.slice();
    this.impl = b;
  }

  private migrateToPlain() {
    if (this.impl instanceof PlainStyledString) return;
    const p = new PlainStyledString(this.core, {
      coalesceThreshold: this.coalesceThreshold,
    });
    (p as any)["prefixes"] = this.prefixes.slice();
    (p as any)["suffixes"] = this.suffixes.slice();
    this.impl = p;
  }

  private maybeSwitchImpl() {
    const count = this.prefixes.length;
    // switch up to buffered when exceeding upperThreshold
    if (
      count >= this.upperThreshold &&
      !(this.impl instanceof BufferedStyledString)
    ) {
      this.migrateToBuffered();
      return;
    }
    // switch down to plain when below or equal lowerThreshold
    if (
      count <= this.lowerThreshold &&
      !(this.impl instanceof PlainStyledString)
    ) {
      this.migrateToPlain();
      return;
    }
  }

  get text(): string {
    return this.impl.text;
  }
}

export function smartStyle(...t: string[]) {
  return new SmartStyledString(t.join(" "));
}
