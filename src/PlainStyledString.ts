import { StyledStringBase } from "./StyledStringBase";

export class PlainStyledString extends StyledStringBase {
  constructor(text: string, options?: { coalesceThreshold?: number }) {
    super(text, options);
  }

  // Keep string concatenation behavior
  get text(): string {
    let pre = "";
    for (let i = this.prefixes.length - 1; i >= 0; i--) pre += this.prefixes[i];
    const suf = this.suffixes.join("");
    return pre + this.core + suf;
  }
}

export function plainStyle(...t: string[]) {
  return new PlainStyledString(t.join(" "));
}
