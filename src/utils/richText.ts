/**
 * Lightweight text formatting for notes, kept as plain text in the data file.
 *
 *   **bold**    *italic*    __underline__
 *
 * Notes are still saved as ordinary strings, so the data file format does
 * not change. The app shows the formatted look; exports strip the symbols.
 */

export type FormatKind = 'bold' | 'italic' | 'underline';

export const FORMAT_MARKERS: Record<FormatKind, string> = {
  bold: '**',
  italic: '*',
  underline: '__',
};

export type InlineNode =
  | { type: 'text'; text: string }
  | { type: FormatKind; children: InlineNode[] };

// Bold and underline need at least one character inside. Italic must hug its
// text (no space right inside the asterisks) so bullets like "* item" and
// sums like "2 * 3 * 4" are left alone.
const INLINE_PATTERN = /\*\*(?!\s)([^\n]+?)(?<!\s)\*\*|__(?!\s)([^\n]+?)(?<!\s)__|(?<![*\w])\*(?![\s*])([^*\n]+?)(?<![\s*])\*(?![*\w])/g;

export function parseInline(text: string): InlineNode[] {
  const nodes: InlineNode[] = [];
  let last = 0;
  INLINE_PATTERN.lastIndex = 0;
  const matches = [...text.matchAll(INLINE_PATTERN)];
  for (const m of matches) {
    const index = m.index ?? 0;
    if (index > last) nodes.push({ type: 'text', text: text.slice(last, index) });
    const kind: FormatKind = m[1] !== undefined ? 'bold' : m[2] !== undefined ? 'underline' : 'italic';
    const inner = m[1] ?? m[2] ?? m[3] ?? '';
    nodes.push({ type: kind, children: parseInline(inner) });
    last = index + m[0].length;
  }
  if (last < text.length) nodes.push({ type: 'text', text: text.slice(last) });
  return nodes;
}

function nodesToPlain(nodes: InlineNode[]): string {
  return nodes.map(n => (n.type === 'text' ? n.text : nodesToPlain(n.children))).join('');
}

/** Removes the formatting symbols, for exports (PDF, Excel, email). */
export function stripFormatting(text: string | undefined | null): string {
  if (!text) return '';
  return nodesToPlain(parseInline(text));
}

export interface TextEdit {
  replacement: string;
  rangeStart: number;
  rangeEnd: number;
  newCursorStart: number;
  newCursorEnd: number;
}

/**
 * Turns bold/italic/underline on or off for the selected text (Ctrl+B / I / U).
 * With nothing selected, inserts a pair of symbols and puts the cursor between them.
 */
export function toggleFormat(value: string, start: number, end: number, kind: FormatKind): TextEdit {
  const m = FORMAT_MARKERS[kind];
  const len = m.length;
  const selected = value.slice(start, end);

  // For italic, a lone "*" next to the selection must not be half of a "**" bold marker
  const isSingleStar = (before: number, after: number) =>
    kind !== 'italic' || (value[before - 1] !== '*' && value[after] !== '*');

  // Case 1: symbols sit just outside the selection -> remove them
  if (
    value.slice(start - len, start) === m &&
    value.slice(end, end + len) === m &&
    isSingleStar(start - len, end + len)
  ) {
    return {
      replacement: selected,
      rangeStart: start - len,
      rangeEnd: end + len,
      newCursorStart: start - len,
      newCursorEnd: end - len,
    };
  }

  // Case 2: the selection includes the symbols -> remove them
  if (
    selected.length >= len * 2 + 1 &&
    selected.startsWith(m) &&
    selected.endsWith(m) &&
    (kind !== 'italic' || (!selected.startsWith('**') && !selected.endsWith('**')))
  ) {
    const inner = selected.slice(len, selected.length - len);
    return {
      replacement: inner,
      rangeStart: start,
      rangeEnd: end,
      newCursorStart: start,
      newCursorEnd: start + inner.length,
    };
  }

  // Case 3: wrap. Keep spaces the user selected outside the symbols.
  const lead = selected.length - selected.trimStart().length;
  const trail = selected.length - selected.trimEnd().length;
  const core = selected.trim();
  if (!core) {
    return {
      replacement: m + m,
      rangeStart: start,
      rangeEnd: end,
      newCursorStart: start + len,
      newCursorEnd: start + len,
    };
  }
  const replacement = selected.slice(0, lead) + m + core + m + selected.slice(selected.length - trail);
  return {
    replacement,
    rangeStart: start,
    rangeEnd: end,
    newCursorStart: start + lead + len,
    newCursorEnd: start + lead + len + core.length,
  };
}
