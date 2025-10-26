import { StyledStringBase } from "./StyledStringBase";

export class BufferedStyledString extends StyledStringBase {
  constructor(text: string, options?: { coalesceThreshold?: number }) {
    super(text, options);
  }

  get text(): string {
    const pLen = this.prefixes.length;
    const sLen = this.suffixes.length;
    const total = pLen + 1 + sLen;
    const parts: string[] = new Array<string>(total);

    let idx = 0;
    for (let i = pLen - 1; i >= 0; i--) parts[idx++] = this.prefixes[i];
    parts[idx++] = this.core;
    for (let i = 0; i < sLen; i++) parts[idx++] = this.suffixes[i];
    return parts.join("");
  }
}

export function bufferedStyle(...t: string[]) {
  return new BufferedStyledString(t.join(" "));
}
