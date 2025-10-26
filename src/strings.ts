import {
  BrightBackgroundColors,
  BrightForegroundColors,
  StandardBackgroundColors,
  StandardForegroundColors,
  styles,
} from "./constants";
import { clear as clearFn } from "./colors";

/**
 * New default StyledString uses prefix/suffix buffered stacks to avoid unshift cost.
 */
export class StyledString {
  private core: string;
  private prefixes: string[];
  private suffixes: string[];

  constructor(text: string) {
    this.core = text;
    this.prefixes = [];
    this.suffixes = [];

    // Define getters for convenience parity with original API
    Object.entries(StandardForegroundColors).forEach(([name, code]) => {
      Object.defineProperty(this, name, {
        get: () => this.foreground(code),
      });
    });
    Object.entries(BrightForegroundColors).forEach(([name, code]) => {
      Object.defineProperty(this, name, {
        get: () => this.foreground(code),
      });
    });
    Object.entries(StandardBackgroundColors).forEach(([name, code]) => {
      Object.defineProperty(this, name, {
        get: () => this.background(code),
      });
    });
    Object.entries(BrightBackgroundColors).forEach(([name, code]) => {
      Object.defineProperty(this, name, {
        get: () => this.background(code),
      });
    });
    Object.entries(styles).forEach(([name, code]) => {
      Object.defineProperty(this, name, {
        get: () => this.style(code as any),
      });
    });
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
      typeof n === "number" ? n : styles[n as keyof typeof styles];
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

export function style(...t: string[]): StyledString {
  return new StyledString(t.join(" "));
}
