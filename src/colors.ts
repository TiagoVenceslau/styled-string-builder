import { AnsiReset, styles } from "./constants";

/**
 * @description Applies a basic ANSI color code to text.
 */
export function colorizeANSI(text: string, n: number, bg = false) {
  if (isNaN(n)) {
    console.warn(`Invalid color number on the ANSI scale: ${n}. ignoring...`);
    return text;
  }
  if (bg && ((n > 30 && n <= 40) || (n > 90 && n <= 100))) {
    n = n + 10;
  }
  return `\x1b[${n}m${text}${AnsiReset}`;
}

export function colorize256(text: string, n: number, bg = false) {
  if (isNaN(n)) {
    console.warn(`Invalid color number on the 256 scale: ${n}. ignoring...`);
    return text;
  }
  if (n < 0 || n > 255) {
    console.warn(`Invalid color number on the 256 scale: ${n}. ignoring...`);
    return text;
  }
  return `\x1b[${bg ? 48 : 38};5;${n}m${text}${AnsiReset}`;
}

export function colorizeRGB(
  text: string,
  r: number,
  g: number,
  b: number,
  bg = false
) {
  if (isNaN(r) || isNaN(g) || isNaN(b)) {
    console.warn(
      `Invalid RGB color values: r=${r}, g=${g}, b=${b}. Ignoring...`
    );
    return text;
  }
  if ([r, g, b].some((v) => v < 0 || v > 255)) {
    console.warn(
      `Invalid RGB color values: r=${r}, g=${g}, b=${b}. Ignoring...`
    );
    return text;
  }
  return `\x1b[${bg ? 48 : 38};2;${r};${g};${b}m${text}${AnsiReset}`;
}

export function applyStyle(
  text: string,
  n: number | keyof typeof styles
): string {
  const styleCode =
    typeof n === "number" ? n : styles[n as keyof typeof styles];
  return `\x1b[${styleCode}m${text}${AnsiReset}`;
}

/**
 * @description Removes all ANSI formatting codes from text.
 * @summary This function takes a string that may contain ANSI escape codes for formatting
 * and returns a new string with all such codes removed, leaving only the plain text content.
 * It uses a regular expression to match and remove ANSI escape sequences.
 *
 * @param {string} text - The text potentially containing ANSI formatting codes.
 * @return {string} The input text with all ANSI formatting codes removed.
 *
 * @function clear
 * @memberOf module:StyledString
 */
export function clear(text: string): string {
  // Regular expression to match ANSI escape codes
  // eslint-disable-next-line no-control-regex
  const ansiRegex = /\x1B(?:[@-Z\\-_]|\[[0-?]*[ -/]*[@-~])/g;
  return text.replace(ansiRegex, "");
}

export function raw(text: string, rawCode: string): string {
  return `${rawCode}${text}${AnsiReset}`;
}
