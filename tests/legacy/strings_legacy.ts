// Legacy string-based StyledString preserved for reference/tests
// This file was moved from src/strings.ts to preserve the original implementation.

import { clear, raw } from "../../src/colors";

import {
  applyStyle,
  BrightBackgroundColors,
  BrightForegroundColors,
  colorize256,
  colorizeANSI,
  colorizeRGB,
  StandardBackgroundColors,
  StandardForegroundColors,
  styles,
} from "../../src";

export type ColorizeOptions = {
  [k in keyof typeof StandardForegroundColors]: any;
} & { [k in keyof typeof BrightForegroundColors]: any } & {
  [k in keyof typeof StandardBackgroundColors]: any;
} & { [k in keyof typeof BrightBackgroundColors]: any } & {
  [k in keyof typeof styles]: any;
} & {
  clear: () => any;
  raw: (raw: string) => any;
  foreground: (n: number) => any;
  background: (n: number) => any;
  style: (n: number | keyof typeof styles) => any;
  color256: (n: number) => any;
  bgColor256: (n: number) => any;
  rgb: (r: number, g: number, b: number) => any;
  bgRgb: (r: number, g: number, b: number) => any;
  text: string;
};

export class LegacyStyledString implements ColorizeOptions {
  // Declare color and style properties to satisfy the interface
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

  // ... (kept minimal for reference) ...
  private _text: string;
  constructor(text: string) {
    this._text = text;

    // Basic colors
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

    // Background colors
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

    // Styles
    Object.entries(styles).forEach(([name, code]) => {
      Object.defineProperty(this, name, {
        get: () => this.style(code as any),
      });
    });
  }
  get text() {
    return this._text;
  }
  clear() {
    this._text = clear(this._text);
    return this;
  }
  raw(r: string) {
    this._text = raw(this._text, r);
    return this;
  }
  foreground(n: number) {
    this._text = colorizeANSI(this._text, n);
    return this;
  }
  background(n: number) {
    this._text = colorizeANSI(this._text, n, true);
    return this;
  }
  style(n: number | keyof typeof styles) {
    this._text = applyStyle(this._text, n as any);
    return this;
  }
  color256(n: number) {
    this._text = colorize256(this._text, n);
    return this;
  }
  bgColor256(n: number) {
    this._text = colorize256(this._text, n, true);
    return this;
  }
  rgb(r: number, g: number, b: number) {
    this._text = colorizeRGB(this._text, r, g, b);
    return this;
  }
  bgRgb(r: number, g: number, b: number) {
    this._text = colorizeRGB(this._text, r, g, b, true);
    return this;
  }
}

export function legacyStyle(...t: string[]) {
  return new LegacyStyledString(t.join(" "));
}
