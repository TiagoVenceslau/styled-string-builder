import { styles } from "./constants";
import { clear as clearFn } from "./colors";

// Improved array-buffer implementation using prefix/suffix stacks
export class BufferedStyledString {
  private core: string;
  private prefixes: string[]; // push per operation; will be reversed on output
  private suffixes: string[]; // push per operation; keep in order

  constructor(text: string) {
    this.core = text;
    this.prefixes = [];
    this.suffixes = [];
  }

  get text(): string {
    // assemble final string: prefixes (reverse order), core, suffixes (in order)
    let pre = "";
    for (let i = this.prefixes.length - 1; i >= 0; i--) pre += this.prefixes[i];
    const suf = this.suffixes.join("");
    return pre + this.core + suf;
  }

  toString(): string {
    return this.text;
  }

  clear(): BufferedStyledString {
    // clear only the core; prefixes/suffixes may contain ANSI codes; for simplicity, clear all
    this.core = clearFn(this.text) as string;
    this.prefixes = [];
    this.suffixes = [];
    return this;
  }

  raw(rawAnsi: string): BufferedStyledString {
    // raw wraps the current content once: add prefix and suffix
    this.prefixes.push(rawAnsi);
    this.suffixes.push("\x1b[0m");
    return this;
  }

  foreground(n: number): BufferedStyledString {
    const code = `\x1b[${n}m`;
    this.prefixes.push(code);
    this.suffixes.push("\x1b[0m");
    return this;
  }

  background(n: number): BufferedStyledString {
    // roughly same as foreground but caller will choose code
    const code = `\x1b[${n}m`;
    this.prefixes.push(code);
    this.suffixes.push("\x1b[0m");
    return this;
  }

  style(n: number | keyof typeof styles): BufferedStyledString {
    const styleCode =
      typeof n === "number" ? n : styles[n as keyof typeof styles];
    const code = `\x1b[${styleCode}m`;
    this.prefixes.push(code);
    this.suffixes.push("\x1b[0m");
    return this;
  }

  color256(n: number): BufferedStyledString {
    const code = `\x1b[38;5;${n}m`;
    this.prefixes.push(code);
    this.suffixes.push("\x1b[0m");
    return this;
  }

  bgColor256(n: number): BufferedStyledString {
    const code = `\x1b[48;5;${n}m`;
    this.prefixes.push(code);
    this.suffixes.push("\x1b[0m");
    return this;
  }

  rgb(r: number, g: number, b: number): BufferedStyledString {
    const code = `\x1b[38;2;${r};${g};${b}m`;
    this.prefixes.push(code);
    this.suffixes.push("\x1b[0m");
    return this;
  }

  bgRgb(r: number, g: number, b: number): BufferedStyledString {
    const code = `\x1b[48;2;${r};${g};${b}m`;
    this.prefixes.push(code);
    this.suffixes.push("\x1b[0m");
    return this;
  }
}

export function styleBuffered(...t: string[]) {
  return new BufferedStyledString(t.join(" "));
}
