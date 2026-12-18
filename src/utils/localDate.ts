/**
 * Returns a date as "YYYY-MM-DD" in the computer's LOCAL time zone.
 *
 * Replaces `date.toISOString().split('T')[0]`, which uses UTC (UK time) and so
 * returned tomorrow's date for anyone in the Americas during the late afternoon/evening.
 */
export function toLocalDateString(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
