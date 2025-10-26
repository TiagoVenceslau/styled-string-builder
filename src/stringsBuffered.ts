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
  // Declare all color/style properties to satisfy TypeScript indexing and compatibility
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

  private core: string;
  private prefixes: string[]; // push per operation; will be reversed on output
  private suffixes: string[]; // push per operation; keep in order

  constructor(text: string) {
    this.core = text;
    this.prefixes = [];
    this.suffixes = [];

    // Define getters for convenience parity with original API
    Object.entries(StandardForegroundColors).forEach(([name, code]) => {
      Object.defineProperty(this, name, {
        get: () => this.foreground(code as number),
      });
    });
    Object.entries(BrightForegroundColors).forEach(([name, code]) => {
      Object.defineProperty(this, name, {
        get: () => this.foreground(code as number),
      });
    });
    Object.entries(StandardBackgroundColors).forEach(([name, code]) => {
      Object.defineProperty(this, name, {
        get: () => this.background(code as number),
      });
    });
    Object.entries(BrightBackgroundColors).forEach(([name, code]) => {
      Object.defineProperty(this, name, {
        get: () => this.background(code as number),
      });
    });
    Object.entries(styles).forEach(([name, code]) => {
      Object.defineProperty(this, name, {
        get: () => this.style(code as any),
      });
    });
  }

  get text(): string {
    // assemble final string using arrays only (no string concatenation)
    const parts: string[] = [];
    for (let i = this.prefixes.length - 1; i >= 0; i--)
      parts.push(this.prefixes[i]);
    parts.push(this.core);
    for (let i = 0; i < this.suffixes.length; i++) parts.push(this.suffixes[i]);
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
    this.prefixes.push(rawAnsi);
    this.suffixes.push("\x1b[0m");
    return this;
  }

  foreground(n: number): StyledString {
    if (isNaN(n)) {
      console.warn(`Invalid color number on the ANSI scale: ${n}. ignoring...`);
      return this;
    }
    this.prefixes.push(`\x1b[${n}m`);
    this.suffixes.push("\x1b[0m");
    return this;
  }

  background(n: number): StyledString {
    if (isNaN(n)) {
      console.warn(`Invalid color number on the ANSI scale: ${n}. ignoring...`);
      return this;
    }
    this.prefixes.push(`\x1b[${n}m`);
    this.suffixes.push("\x1b[0m");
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
    return this;
  }

  color256(n: number): StyledString {
    if (isNaN(n) || n < 0 || n > 255) {
      console.warn(`Invalid color number on the 256 scale: ${n}. ignoring...`);
      return this;
    }
    this.prefixes.push(`\x1b[38;5;${n}m`);
    this.suffixes.push("\x1b[0m");
    return this;
  }

  bgColor256(n: number): StyledString {
    if (isNaN(n) || n < 0 || n > 255) {
      console.warn(`Invalid color number on the 256 scale: ${n}. ignoring...`);
      return this;
    }
    this.prefixes.push(`\x1b[48;5;${n}m`);
    this.suffixes.push("\x1b[0m");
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
    return this;
  }
}

export function style(...t: string[]) {
  return new StyledString(t.join(" "));
}

export function styleBuffered(...t: string[]) {
  return style(...t);
}
