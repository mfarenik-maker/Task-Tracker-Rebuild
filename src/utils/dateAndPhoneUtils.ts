/**
 * Standardized Date and Phone Number utilities for SEM Coach Sidekick.
 * Date format standard: MM-DD-YYYY (or "MM-DD-YYYY to MM-DD-YYYY" for date ranges).
 * Phone number standard: (XXX) XXX-XXXX (with optional extension).
 */

/**
 * Formats any raw input string into standardized US phone number format: (XXX) XXX-XXXX
 * Handles pasting and live typing in any arbitrary format.
 * Examples:
 *   5038924410 -> (503) 892-4410
 *   503-892-4410 -> (503) 892-4410
 *   +1 (503) 892-4410 -> (503) 892-4410
 *   5038924410 x123 -> (503) 892-4410 x123
 */
export function formatPhoneNumber(val?: string | null): string {
  if (!val) return '';
  const str = String(val).trim();
  if (!str) return '';

  // Extract optional extension if present
  let extension = '';
  const extMatch = str.match(/(?:ext|x|#|\.)\s*(\d+)/i);
  if (extMatch) {
    extension = ` x${extMatch[1]}`;
  }

  // Extract digits from the primary phone number portion
  const mainPart = extMatch ? str.slice(0, extMatch.index) : str;
  let digits = mainPart.replace(/\D/g, '');

  // If 11 digits and starts with 1 (country code), strip leading 1
  if (digits.length === 11 && digits.startsWith('1')) {
    digits = digits.slice(1);
  }

  if (digits.length === 0) return '';
  if (digits.length <= 3) {
    return `(${digits}`;
  }
  if (digits.length <= 6) {
    return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
  }
  if (digits.length <= 10) {
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}${extension}`;
  }

  // If more than 10 digits without explicit extension label, format extra as extension
  const base = `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6, 10)}`;
  const extra = digits.slice(10);
  return `${base}${extension ? extension : ` x${extra}`}`;
}

/**
 * Converts a Date object or standard date string (YYYY-MM-DD, MM-DD-YYYY, DD-MM-YYYY, or ISO)
 * into standardized MM-DD-YYYY string.
 */
export function toMMDDYYYY(date: Date | string | null | undefined): string {
  if (!date) return '';

  if (typeof date === 'string') {
    const trimmed = date.trim();
    if (!trimmed) return '';

    // Check for DD-MM-YYYY or MM-DD-YYYY
    const dmy = trimmed.match(/^(\d{2})-(\d{2})-(\d{4})$/);
    if (dmy) {
      const part1 = parseInt(dmy[1], 10);
      const part2 = parseInt(dmy[2], 10);
      const year = dmy[3];
      // If part1 > 12 and part2 <= 12, it was DD-MM-YYYY (e.g. 25-10-2026), swap to MM-DD-YYYY
      if (part1 > 12 && part2 <= 12) {
        const month = String(part2).padStart(2, '0');
        const day = String(part1).padStart(2, '0');
        return `${month}-${day}-${year}`;
      }
      // Otherwise already MM-DD-YYYY
      return trimmed;
    }

    // YYYY-MM-DD or ISO string starting with YYYY-MM-DD
    const ymd = trimmed.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (ymd) {
      const year = ymd[1];
      const month = ymd[2].padStart(2, '0');
      const day = ymd[3].padStart(2, '0');
      return `${month}-${day}-${year}`;
    }

    // MM/DD/YYYY format
    const mdy = trimmed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
    if (mdy) {
      const month = mdy[1].padStart(2, '0');
      const day = mdy[2].padStart(2, '0');
      const year = mdy[3];
      return `${month}-${day}-${year}`;
    }

    const parsed = new Date(trimmed);
    if (!isNaN(parsed.getTime())) {
      const month = String(parsed.getMonth() + 1).padStart(2, '0');
      const day = String(parsed.getDate()).padStart(2, '0');
      const year = parsed.getFullYear();
      return `${month}-${day}-${year}`;
    }

    return trimmed;
  }

  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const year = date.getFullYear();
  return `${month}-${day}-${year}`;
}

/**
 * Backward-compatible alias for toMMDDYYYY
 */
export const toDDMMYYYY = toMMDDYYYY;

/**
 * Standardizes single date or date range to MM-DD-YYYY (or "MM-DD-YYYY to MM-DD-YYYY").
 */
export function formatDisplayDate(val?: string | null): string {
  if (!val) return '';
  const trimmed = String(val).trim();
  if (!trimmed) return '';

  // Check for date range format
  if (trimmed.includes(' to ') || trimmed.includes(' - ')) {
    const separator = trimmed.includes(' to ') ? ' to ' : ' - ';
    const parts = trimmed.split(separator);
    if (parts.length === 2 && parts[0].trim() && parts[1].trim()) {
      return `${toMMDDYYYY(parts[0].trim())} to ${toMMDDYYYY(parts[1].trim())}`;
    }
  }

  return toMMDDYYYY(trimmed);
}

/**
 * Parses a date string (MM-DD-YYYY, DD-MM-YYYY, YYYY-MM-DD, or ISO) into a Javascript Date object.
 */
export function parseDate(val?: string | null): Date | null {
  if (!val) return null;
  const trimmed = String(val).trim();
  if (!trimmed) return null;

  // If input contains a range, parse the start date
  const cleanStr = trimmed.includes(' to ')
    ? trimmed.split(' to ')[0].trim()
    : trimmed.includes(' - ')
    ? trimmed.split(' - ')[0].trim()
    : trimmed;

  // MM-DD-YYYY or DD-MM-YYYY format
  const dmy = cleanStr.match(/^(\d{2})-(\d{2})-(\d{4})$/);
  if (dmy) {
    const part1 = parseInt(dmy[1], 10);
    const part2 = parseInt(dmy[2], 10);
    const year = parseInt(dmy[3], 10);

    let month: number;
    let day: number;

    // If part1 > 12 and part2 <= 12, it's DD-MM-YYYY
    if (part1 > 12 && part2 <= 12) {
      day = part1;
      month = part2 - 1;
    } else {
      // Standard MM-DD-YYYY
      month = part1 - 1;
      day = part2;
    }

    const date = new Date(year, month, day);
    if (date.getFullYear() === year && date.getMonth() === month && date.getDate() === day) {
      return date;
    }
  }

  // YYYY-MM-DD format
  const ymd = cleanStr.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (ymd) {
    const year = parseInt(ymd[1], 10);
    const month = parseInt(ymd[2], 10) - 1;
    const day = parseInt(ymd[3], 10);
    const date = new Date(year, month, day);
    if (date.getFullYear() === year && date.getMonth() === month && date.getDate() === day) {
      return date;
    }
  }

  // MM/DD/YYYY format
  const mdySlash = cleanStr.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (mdySlash) {
    const month = parseInt(mdySlash[1], 10) - 1;
    const day = parseInt(mdySlash[2], 10);
    const year = parseInt(mdySlash[3], 10);
    const date = new Date(year, month, day);
    if (date.getFullYear() === year && date.getMonth() === month && date.getDate() === day) {
      return date;
    }
  }

  const parsed = new Date(cleanStr);
  return isNaN(parsed.getTime()) ? null : parsed;
}

/**
 * Compares two dates or ranges chronologically.
 * Supports MM-DD-YYYY, DD-MM-YYYY, and legacy YYYY-MM-DD formats.
 */
export function compareDates(a?: string | null, b?: string | null): number {
  if (!a && !b) return 0;
  if (!a) return 1;
  if (!b) return -1;

  const firstDateA = a.includes(' to ') ? a.split(' to ')[0].trim() : a.includes(' - ') ? a.split(' - ')[0].trim() : a.trim();
  const firstDateB = b.includes(' to ') ? b.split(' to ')[0].trim() : b.includes(' - ') ? b.split(' - ')[0].trim() : b.trim();

  const dateA = parseDate(firstDateA);
  const dateB = parseDate(firstDateB);

  if (!dateA && !dateB) return 0;
  if (!dateA) return 1;
  if (!dateB) return -1;

  return dateA.getTime() - dateB.getTime();
}
