import {
  StandardForegroundColors,
  BrightForegroundColors,
  StandardBackgroundColors,
  BrightBackgroundColors,
  styles,
} from "./constants";
import { clear as clearFn } from "./colors";
import { ColorizeOptions } from "./types";

// Improved array-buffer implementation using prefix/suffix stacks
export class StyledString implements ColorizeOptions {
  // Compile-time getters for colors and styles (avoid Object.defineProperty entirely)
  // Standard foreground
  get black() {
    return this.foreground(StandardForegroundColors.black);
  }
  get red() {
    return this.foreground(StandardForegroundColors.red);
  }
  get green() {
    return this.foreground(StandardForegroundColors.green);
  }
  get yellow() {
    return this.foreground(StandardForegroundColors.yellow);
  }
  get blue() {
    return this.foreground(StandardForegroundColors.blue);
  }
  get magenta() {
    return this.foreground(StandardForegroundColors.magenta);
  }
  get cyan() {
    return this.foreground(StandardForegroundColors.cyan);
  }
  get white() {
    return this.foreground(StandardForegroundColors.white);
  }

  // Bright foreground
  get brightBlack() {
    return this.foreground(BrightForegroundColors.brightBlack);
  }
  get brightRed() {
    return this.foreground(BrightForegroundColors.brightRed);
  }
  get brightGreen() {
    return this.foreground(BrightForegroundColors.brightGreen);
  }
  get brightYellow() {
    return this.foreground(BrightForegroundColors.brightYellow);
  }
  get brightBlue() {
    return this.foreground(BrightForegroundColors.brightBlue);
  }
  get brightMagenta() {
    return this.foreground(BrightForegroundColors.brightMagenta);
  }
  get brightCyan() {
    return this.foreground(BrightForegroundColors.brightCyan);
  }
  get brightWhite() {
    return this.foreground(BrightForegroundColors.brightWhite);
  }

  // Standard background
  get bgBlack() {
    return this.background(StandardBackgroundColors.bgBlack);
  }
  get bgRed() {
    return this.background(StandardBackgroundColors.bgRed);
  }
  get bgGreen() {
    return this.background(StandardBackgroundColors.bgGreen);
  }
  get bgYellow() {
    return this.background(StandardBackgroundColors.bgYellow);
  }
  get bgBlue() {
    return this.background(StandardBackgroundColors.bgBlue);
  }
  get bgMagenta() {
    return this.background(StandardBackgroundColors.bgMagenta);
  }
  get bgCyan() {
    return this.background(StandardBackgroundColors.bgCyan);
  }
  get bgWhite() {
    return this.background(StandardBackgroundColors.bgWhite);
  }

  // Bright background
  get bgBrightBlack() {
    return this.background(BrightBackgroundColors.bgBrightBlack);
  }
  get bgBrightRed() {
    return this.background(BrightBackgroundColors.bgBrightRed);
  }
  get bgBrightGreen() {
    return this.background(BrightBackgroundColors.bgBrightGreen);
  }
  get bgBrightYellow() {
    return this.background(BrightBackgroundColors.bgBrightYellow);
  }
  get bgBrightBlue() {
    return this.background(BrightBackgroundColors.bgBrightBlue);
  }
  get bgBrightMagenta() {
    return this.background(BrightBackgroundColors.bgBrightMagenta);
  }
  get bgBrightCyan() {
    return this.background(BrightBackgroundColors.bgBrightCyan);
  }
  get bgBrightWhite() {
    return this.background(BrightBackgroundColors.bgBrightWhite);
  }

  // Styles
  get reset() {
    return this.style(styles.reset as any);
  }
  get bold() {
    return this.style(styles.bold as any);
  }
  get dim() {
    return this.style(styles.dim as any);
  }
  get italic() {
    return this.style(styles.italic as any);
  }
  get underline() {
    return this.style(styles.underline as any);
  }
  get blink() {
    return this.style(styles.blink as any);
  }
  get inverse() {
    return this.style(styles.inverse as any);
  }
  get hidden() {
    return this.style(styles.hidden as any);
  }
  get strikethrough() {
    return this.style(styles.strikethrough as any);
  }
  get doubleUnderline() {
    return this.style(styles.doubleUnderline as any);
  }
  get normalColor() {
    return this.style(styles.normalColor as any);
  }
  get noItalicOrFraktur() {
    return this.style(styles.noItalicOrFraktur as any);
  }
  get noUnderline() {
    return this.style(styles.noUnderline as any);
  }
  get noBlink() {
    return this.style(styles.noBlink as any);
  }
  get noInverse() {
    return this.style(styles.noInverse as any);
  }
  get noHidden() {
    return this.style(styles.noHidden as any);
  }
  get noStrikethrough() {
    return this.style(styles.noStrikethrough as any);
  }

  private core: string;
  private prefixes: string[]; // now maintained in final output order (we update at mutation time)
  private suffixes: string[]; // push per operation; keep in order

  // remove caching for single-read optimization: always rebuild on text access
  //  private _cachedText: string | null = null;
  //  private _dirty = true;

  // expose instance-level coalesce threshold
  private readonly coalesceThreshold: number;

  private static readonly DEFAULT_COALESCE_THRESHOLD = 4096; // default when not provided

  /**
   * Coalesce prefixes into a single string when the prefixes array grows too large.
   * This trades a one-time join (early) for reduced array/GC overhead when many mutations
   * have been performed. It only runs on mutation and keeps semantics intact.
   */
  private coalescePrefixesIfNeeded() {
    const p = this.prefixes;
    if (p.length > this.coalesceThreshold) {
      // join all prefixes into a single string to reduce array overhead
      // join in reversed order so the getter (which reverse-iterates) will still output correct order
      // i.e., prefixes are pushed in order p0, p1, ..., pN. The getter emits pN...p0.
      // We store joined = pN + ... + p0 so that when the single element is reverse-iterated
      // the emitted output is identical to the uncoalesced case.
      const joined = p.slice().reverse().join("");
      this.prefixes = [joined];
      // no change to suffixes/core semantics; nothing else to do since text always rebuilds
    }
  }

  constructor(text: string, options?: { coalesceThreshold?: number }) {
    this.core = text;
    this.prefixes = [];
    this.suffixes = [];
    this.coalesceThreshold =
      options && typeof options.coalesceThreshold === "number"
        ? options.coalesceThreshold
        : StyledString.DEFAULT_COALESCE_THRESHOLD;
  }

  get text(): string {
    const pLen = this.prefixes.length;
    const sLen = this.suffixes.length;
    const total = pLen + 1 + sLen;
    const parts: string[] = new Array<string>(total);

    let idx = 0;
    // prefixes: reverse-iterate (they were pushed during mutations)
    for (let i = pLen - 1; i >= 0; i--) {
      parts[idx++] = this.prefixes[i];
    }

    parts[idx++] = this.core;

    for (let i = 0; i < sLen; i++) {
      parts[idx++] = this.suffixes[i];
    }

    return parts.join("");
  }

  toString(): string {
    return this.text;
  }

  clear(): StyledString {
    this.core = clearFn(this.text) as string;
    this.prefixes = [];
    this.suffixes = [];
    return this;
  }

  raw(rawAnsi: string): StyledString {
    // push prefixes (O(1)) and rely on reverse-join in getter
    this.prefixes.push(rawAnsi);
    this.suffixes.push("\x1b[0m");
    this.coalescePrefixesIfNeeded();
    return this;
  }

  foreground(n: number): StyledString {
    if (isNaN(n)) {
      console.warn(`Invalid color number on the ANSI scale: ${n}. ignoring...`);
      return this;
    }
    this.prefixes.push(`\x1b[${n}m`);
    this.suffixes.push("\x1b[0m");
    this.coalescePrefixesIfNeeded();
    return this;
  }

  background(n: number): StyledString {
    if (isNaN(n)) {
      console.warn(`Invalid color number on the ANSI scale: ${n}. ignoring...`);
      return this;
    }
    this.prefixes.push(`\x1b[${n}m`);
    this.suffixes.push("\x1b[0m");
    this.coalescePrefixesIfNeeded();
    return this;
  }

  style(n: number | keyof typeof styles): StyledString {
    if (typeof n === "string" && !(n in styles)) {
      console.warn(`Invalid style: ${n}`);
      return this;
    }
    const styleCode =
      typeof n === "number" ? n : (styles[n as keyof typeof styles] as number);
    this.prefixes.push(`\x1b[${styleCode}m`);
    this.suffixes.push("\x1b[0m");
    this.coalescePrefixesIfNeeded();
    return this;
  }

  color256(n: number): StyledString {
    if (isNaN(n) || n < 0 || n > 255) {
      console.warn(`Invalid color number on the 256 scale: ${n}. ignoring...`);
      return this;
    }
    this.prefixes.push(`\x1b[38;5;${n}m`);
    this.suffixes.push("\x1b[0m");
    this.coalescePrefixesIfNeeded();
    return this;
  }

  bgColor256(n: number): StyledString {
    if (isNaN(n) || n < 0 || n > 255) {
      console.warn(`Invalid color number on the 256 scale: ${n}. ignoring...`);
      return this;
    }
    this.prefixes.push(`\x1b[48;5;${n}m`);
    this.suffixes.push("\x1b[0m");
    this.coalescePrefixesIfNeeded();
    return this;
  }

  rgb(r: number, g: number, b: number): StyledString {
    if (isNaN(r) || isNaN(g) || isNaN(b)) {
      console.warn(
        `Invalid RGB color values: r=${r}, g=${g}, b=${b}. Ignoring...`
      );
      return this;
    }
    if ([r, g, b].some((v) => v < 0 || v > 255)) {
      console.warn(
        `Invalid RGB color values: r=${r}, g=${g}, b=${b}. Ignoring...`
      );
      return this;
    }
    this.prefixes.push(`\x1b[38;2;${r};${g};${b}m`);
    this.suffixes.push("\x1b[0m");
    this.coalescePrefixesIfNeeded();
    return this;
  }

  bgRgb(r: number, g: number, b: number): StyledString {
    if (isNaN(r) || isNaN(g) || isNaN(b)) {
      console.warn(
        `Invalid RGB color values: r=${r}, g=${g}, b=${b}. Ignoring...`
      );
      return this;
    }
    if ([r, g, b].some((v) => v < 0 || v > 255)) {
      console.warn(
        `Invalid RGB color values: r=${r}, g=${g}, b=${b}. Ignoring...`
      );
      return this;
    }
    this.prefixes.push(`\x1b[48;2;${r};${g};${b}m`);
    this.suffixes.push("\x1b[0m");
    this.coalescePrefixesIfNeeded();
    return this;
  }
}

export function style(...t: string[]) {
  return new StyledString(t.join(" "));
}

export function styleBuffered(...t: string[]) {
  return style(...t);
}
