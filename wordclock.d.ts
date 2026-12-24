export interface WordclockOptions {
  /** Round to the nearest five minutes; prefixes "about" when it rounded. */
  fuzzy?: boolean;
  /** Append "in the morning", "in the afternoon", "in the evening" or "at night". */
  period?: boolean;
}

export interface ParsedTime {
  /** 0-23 */
  hours: number;
  /** 0-59 */
  minutes: number;
}

export type Period =
  | 'in the morning'
  | 'in the afternoon'
  | 'in the evening'
  | 'at night';

/**
 * Describe a time of day in words, e.g. `timeToWords(3, 15)` is
 * "quarter past three".
 * @throws {RangeError} if hours is not an integer 0-23 or minutes not 0-59
 */
export function timeToWords(
  hours: number,
  minutes: number,
  options?: WordclockOptions,
): string;

/** Describe a Date (local time) in words. */
export function dateToWords(date: Date, options?: WordclockOptions): string;

/**
 * Parse "H:MM" or "HH:MM" (24-hour clock).
 * @throws {Error} if the text is not a valid time
 */
export function parseTime(text: string): ParsedTime;

/**
 * Spell out an integer from 0 to 29.
 * @throws {RangeError} outside that range
 */
export function numberToWords(n: number): string;

/** Part of the day for an hour on the 24-hour clock. */
export function periodOf(hour24: number): Period;

export as namespace wordclock;
