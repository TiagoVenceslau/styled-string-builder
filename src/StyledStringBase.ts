import { clear as clearFn } from "./colors";
import {
  styles,
  StandardForegroundColors,
  BrightForegroundColors,
  StandardBackgroundColors,
  BrightBackgroundColors,
} from "./constants";

export type StyledStringOptions = { coalesceThreshold?: number };

export abstract class StyledStringBase {
  // Declare color/style properties to satisfy indexing (ColorizeOptions-like)
  black!: any;
  red!: any;
  green!: any;
  yellow!: any;
  blue!: any;
  magenta!: any;
  cyan!: any;
  white!: any;

  brightBlack!: any;
  brightRed!: any;
  brightGreen!: any;
  brightYellow!: any;
  brightBlue!: any;
  brightMagenta!: any;
  brightCyan!: any;
  brightWhite!: any;

  bgBlack!: any;
  bgRed!: any;
  bgGreen!: any;
  bgYellow!: any;
  bgBlue!: any;
  bgMagenta!: any;
  bgCyan!: any;
  bgWhite!: any;

  bgBrightBlack!: any;
  bgBrightRed!: any;
  bgBrightGreen!: any;
  bgBrightYellow!: any;
  bgBrightBlue!: any;
  bgBrightMagenta!: any;
  bgBrightCyan!: any;
  bgBrightWhite!: any;

  reset!: any;
  bold!: any;
  dim!: any;
  italic!: any;
  underline!: any;
  blink!: any;
  inverse!: any;
  hidden!: any;
  strikethrough!: any;
  doubleUnderline!: any;
  normalColor!: any;
  noItalicOrFraktur!: any;
  noUnderline!: any;
  noBlink!: any;
  noInverse!: any;
  noHidden!: any;
  noStrikethrough!: any;

  protected core: string;
  protected prefixes: string[];
  protected suffixes: string[];
  protected readonly coalesceThreshold: number;
  private static readonly DEFAULT_COALESCE_THRESHOLD = 4096;

  constructor(text: string, options?: StyledStringOptions) {
    this.core = text;
    this.prefixes = [];
    this.suffixes = [];
    this.coalesceThreshold =
      options && typeof options.coalesceThreshold === "number"
        ? options.coalesceThreshold
        : StyledStringBase.DEFAULT_COALESCE_THRESHOLD;
  }

  // shared mutators all implementations can use
  raw(rawAnsi: string): this {
    this.prefixes.push(rawAnsi);
    this.suffixes.push("\x1b[0m");
    this.coalescePrefixesIfNeeded();
    return this;
  }

  foreground(n: number): this {
    if (isNaN(n)) {
      console.warn(`Invalid color number on the ANSI scale: ${n}. ignoring...`);
      return this;
    }
    this.prefixes.push(`\x1b[${n}m`);
    this.suffixes.push("\x1b[0m");
    this.coalescePrefixesIfNeeded();
    return this;
  }

  background(n: number): this {
    if (isNaN(n)) {
      console.warn(`Invalid color number on the ANSI scale: ${n}. ignoring...`);
      return this;
    }
    this.prefixes.push(`\x1b[${n}m`);
    this.suffixes.push("\x1b[0m");
    this.coalescePrefixesIfNeeded();
    return this;
  }

  style(n: number | keyof typeof styles): this {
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

  color256(n: number): this {
    if (isNaN(n) || n < 0 || n > 255) {
      console.warn(`Invalid color number on the 256 scale: ${n}. ignoring...`);
      return this;
    }
    this.prefixes.push(`\x1b[38;5;${n}m`);
    this.suffixes.push("\x1b[0m");
    this.coalescePrefixesIfNeeded();
    return this;
  }

  bgColor256(n: number): this {
    if (isNaN(n) || n < 0 || n > 255) {
      console.warn(`Invalid color number on the 256 scale: ${n}. ignoring...`);
      return this;
    }
    this.prefixes.push(`\x1b[48;5;${n}m`);
    this.suffixes.push("\x1b[0m");
    this.coalescePrefixesIfNeeded();
    return this;
  }

  rgb(r: number, g: number, b: number): this {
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

  bgRgb(r: number, g: number, b: number): this {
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

  clear(): this {
    this.core = clearFn(this.text) as string;
    this.prefixes = [];
    this.suffixes = [];
    return this;
  }

  // coalesce helper: join prefixes in reversed order so getters that reverse-iterate are consistent
  protected coalescePrefixesIfNeeded() {
    const p = this.prefixes;
    if (p.length > this.coalesceThreshold) {
      const joined = p.slice().reverse().join("");
      this.prefixes = [joined];
    }
  }

  abstract get text(): string;

  toString(): string {
    return this.text;
  }
}

// Define prototype-level getters once to avoid per-instance overhead
(function defineGetters() {
  Object.entries(StandardForegroundColors).forEach(([name, code]) => {
    if (
      !Object.prototype.hasOwnProperty.call(StyledStringBase.prototype, name)
    ) {
      Object.defineProperty(StyledStringBase.prototype, name, {
        get: function (this: StyledStringBase) {
          return this.foreground(code as number);
        },
        configurable: true,
        enumerable: false,
      });
    }
  });

  Object.entries(BrightForegroundColors).forEach(([name, code]) => {
    if (
      !Object.prototype.hasOwnProperty.call(StyledStringBase.prototype, name)
    ) {
      Object.defineProperty(StyledStringBase.prototype, name, {
        get: function (this: StyledStringBase) {
          return this.foreground(code as number);
        },
        configurable: true,
        enumerable: false,
      });
    }
  });

  Object.entries(StandardBackgroundColors).forEach(([name, code]) => {
    if (
      !Object.prototype.hasOwnProperty.call(StyledStringBase.prototype, name)
    ) {
      Object.defineProperty(StyledStringBase.prototype, name, {
        get: function (this: StyledStringBase) {
          return this.background(code as number);
        },
        configurable: true,
        enumerable: false,
      });
    }
  });

  Object.entries(BrightBackgroundColors).forEach(([name, code]) => {
    if (
      !Object.prototype.hasOwnProperty.call(StyledStringBase.prototype, name)
    ) {
      Object.defineProperty(StyledStringBase.prototype, name, {
        get: function (this: StyledStringBase) {
          return this.background(code as number);
        },
        configurable: true,
        enumerable: false,
      });
    }
  });

  Object.entries(styles).forEach(([name, code]) => {
    if (
      !Object.prototype.hasOwnProperty.call(StyledStringBase.prototype, name)
    ) {
      Object.defineProperty(StyledStringBase.prototype, name, {
        get: function (this: StyledStringBase) {
          return this.style(code as any);
        },
        configurable: true,
        enumerable: false,
      });
    }
  });
})();
