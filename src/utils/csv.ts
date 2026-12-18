/**
 * Formats a text value as one quoted CSV cell.
 *
 * - Doubles embedded quotes (standard CSV escaping).
 * - Protects against "CSV/formula injection": text starting with = + - @ (or a tab/
 *   carriage return) could be run as a formula when the file is opened in Excel, so it
 *   is prefixed with an apostrophe, which Excel shows as plain text.
 */
export function csvText(value: unknown): string {
  let text = value === null || value === undefined ? '' : String(value);
  if (/^[=+\-@\t\r]/.test(text)) {
    text = `'${text}`;
  }
  return `"${text.replace(/"/g, '""')}"`;
}
