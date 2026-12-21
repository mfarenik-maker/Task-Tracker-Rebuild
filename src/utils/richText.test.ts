import { describe, it, expect } from 'vitest';
import { parseInline, stripFormatting, toggleFormat } from './richText';

describe('parseInline', () => {
  it('finds bold, italic and underline', () => {
    expect(parseInline('a **b** *c* __d__')).toEqual([
      { type: 'text', text: 'a ' },
      { type: 'bold', children: [{ type: 'text', text: 'b' }] },
      { type: 'text', text: ' ' },
      { type: 'italic', children: [{ type: 'text', text: 'c' }] },
      { type: 'text', text: ' ' },
      { type: 'underline', children: [{ type: 'text', text: 'd' }] },
    ]);
  });
  it('supports nesting', () => {
    expect(parseInline('**bold __and under__**')[0]).toEqual({
      type: 'bold',
      children: [
        { type: 'text', text: 'bold ' },
        { type: 'underline', children: [{ type: 'text', text: 'and under' }] },
      ],
    });
  });
  it('leaves bullets, math and snake_case alone', () => {
    for (const t of ['* item one\n* item two', '2 * 3 * 4', 'file_name_here', 'a ** b']) {
      expect(parseInline(t)).toEqual([{ type: 'text', text: t }]);
    }
  });
  it('never crosses lines', () => {
    expect(parseInline('**a\nb**')).toEqual([{ type: 'text', text: '**a\nb**' }]);
  });
});

describe('stripFormatting', () => {
  it('removes symbols and keeps text', () => {
    expect(stripFormatting('Call **Kurt** about *the* __loggers__')).toBe('Call Kurt about the loggers');
    expect(stripFormatting(undefined)).toBe('');
  });
});

describe('toggleFormat', () => {
  it('wraps a selection', () => {
    const r = toggleFormat('hello world', 6, 11, 'bold');
    expect(r.replacement).toBe('**world**');
    expect([r.newCursorStart, r.newCursorEnd]).toEqual([8, 13]);
  });
  it('unwraps when the symbols are just outside the selection', () => {
    const v = 'hello **world**';
    const r = toggleFormat(v, 8, 13, 'bold');
    expect(v.slice(0, r.rangeStart) + r.replacement + v.slice(r.rangeEnd)).toBe('hello world');
  });
  it('does not treat bold symbols as italic', () => {
    const r = toggleFormat('**world**', 2, 7, 'italic');
    expect(r.replacement).toBe('*world*');
  });
  it('inserts a pair with no selection', () => {
    const r = toggleFormat('ab', 1, 1, 'underline');
    expect(r.replacement).toBe('____');
    expect(r.newCursorStart).toBe(3);
  });
  it('keeps selected spaces outside the symbols', () => {
    expect(toggleFormat(' word ', 0, 6, 'italic').replacement).toBe(' *word* ');
  });
});
