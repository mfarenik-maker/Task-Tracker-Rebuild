import { describe, it, expect } from 'vitest';
import { csvText } from './csv';
import { toLocalDateString } from './localDate';

describe('csvText (bug fix 13)', () => {
  it('quotes and escapes ordinary text', () => {
    expect(csvText('Acme "North" Plant')).toBe('"Acme ""North"" Plant"');
    expect(csvText(undefined)).toBe('""');
  });
  it('neutralises text Excel would treat as a formula', () => {
    expect(csvText('=HYPERLINK("x")')).toBe(`"'=HYPERLINK(""x"")"`);
    expect(csvText('+1')).toBe(`"'+1"`);
    expect(csvText('-cmd')).toBe(`"'-cmd"`);
    expect(csvText('@SUM(A1)')).toBe(`"'@SUM(A1)"`);
  });
});

describe('toLocalDateString (bug fix 9)', () => {
  it('uses the local calendar date, not UTC', () => {
    // 11:30 PM local time on Jan 5 must stay Jan 5 in every time zone.
    const lateEvening = new Date(2026, 0, 5, 23, 30);
    expect(toLocalDateString(lateEvening)).toBe('2026-01-05');
    const earlyMorning = new Date(2026, 11, 31, 0, 15);
    expect(toLocalDateString(earlyMorning)).toBe('2026-12-31');
  });
});
