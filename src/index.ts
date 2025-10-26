import { smartStyle } from "./SmartStyledString";

export * from "./colors";
export * from "./constants";
export * from "./stringsBuffered";
export * from "./types";
export * from "./StyledStringBase";
export * from "./PlainStyledString";
export * from "./BufferedStyledString";
export * from "./SmartStyledString";

/**
 * @module StyledString
 * @description This module provides utilities for styling and manipulating strings in TypeScript.
 * @summary
 * The StyledString module exports functionality for working with colors, constants, and string manipulation.
 * It includes:
 * - Color-related utilities from {@link colors}
 * - Constant values from {@link constants}
 * - String manipulation functions from {@link strings}
 *
 * This module serves as the main entry point for the StyledString library, consolidating various
 * string-related functionalities into a single, easy-to-use package.
 */

/**
 *
 */
export const style = smartStyle;

export { SmartStyledString as StyledString } from "./SmartStyledString";
