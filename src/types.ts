import {
  BrightBackgroundColors,
  BrightForegroundColors,
  StandardBackgroundColors,
  StandardForegroundColors,
  styles,
} from "./constants";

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
