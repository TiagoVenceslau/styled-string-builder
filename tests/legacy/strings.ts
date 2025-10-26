import {
  BrightBackgroundColors,
  BrightForegroundColors,
  StandardBackgroundColors,
  StandardForegroundColors,
  styles,
  clear as clearFn,
} from "../../src";

/**
 * Legacy (string-concatenation) StyledString with optimizations applied for fair benchmarking
 * - compile-time getters to avoid per-instance defineProperty
 * - coalescing of prefixes when array grows large (joined in reversed order to preserve output)
 * - mutation uses push (O(1)), text getter uses string concatenation as original
 */
export class StyledString {
  private core: string;
  private prefixes: string[];
  private suffixes: string[];

  private readonly coalesceThreshold: number;
  private static readonly DEFAULT_COALESCE_THRESHOLD = 4096;

  // Standard foreground getters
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

  // Bright foreground getters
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

  // Standard background getters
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

  // Bright background getters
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

  // Styles getters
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

  // Coalesce helper joins prefixes in reversed order so text getter output remains identical
  private coalescePrefixesIfNeeded() {
    const p = this.prefixes;
    if (p.length > this.coalesceThreshold) {
      const joined = p.slice().reverse().join("");
      this.prefixes = [joined];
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
    let pre = "";
    for (let i = this.prefixes.length - 1; i >= 0; i--) pre += this.prefixes[i];
    const suf = this.suffixes.join("");
    return pre + this.core + suf;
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
      typeof n === "number" ? n : styles[n as keyof typeof styles];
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

export function style(...t: string[]): StyledString {
  return new StyledString(t.join(" "));
}
