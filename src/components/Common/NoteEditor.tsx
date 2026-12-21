import React, { useRef, useState, useCallback, useImperativeHandle, forwardRef } from 'react';
import { List, Bold, Italic, Underline } from 'lucide-react';
import { toggleFormat, FormatKind } from '../../utils/richText';

export interface NoteEditorProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  containerClassName?: string;
  onValueChange?: (value: string) => void;
}

export interface NoteEditorRef {
  textarea: HTMLTextAreaElement | null;
  focus: () => void;
  insertBullet: () => void;
}

/**
 * Helper to apply text changes to a textarea while preserving native browser undo (Ctrl+Z)
 * using document.execCommand('insertText') when available, falling back to direct value update.
 */
export function applyTextChange(
  textarea: HTMLTextAreaElement,
  replacement: string,
  rangeStart: number,
  rangeEnd: number,
  newCursorStart: number,
  newCursorEnd: number,
  notify: (val: string) => void
) {
  textarea.focus();
  textarea.setSelectionRange(rangeStart, rangeEnd);

  let success = false;
  try {
    if (typeof document !== 'undefined' && typeof document.execCommand === 'function') {
      success = document.execCommand('insertText', false, replacement);
    }
  } catch {
    success = false;
  }

  if (!success) {
    const val = textarea.value;
    const updated = val.slice(0, rangeStart) + replacement + val.slice(rangeEnd);
    textarea.value = updated;
    notify(updated);
  } else {
    notify(textarea.value);
  }

  textarea.setSelectionRange(newCursorStart, newCursorEnd);
}

/**
 * Pure functions for bullet formatting, indentation, and list operations.
 */
export function handleTabIndent(
  value: string,
  selectionStart: number,
  selectionEnd: number,
  isShift: boolean
): {
  replacement: string;
  rangeStart: number;
  rangeEnd: number;
  newCursorStart: number;
  newCursorEnd: number;
} {
  const lineStart = value.lastIndexOf('\n', selectionStart - 1) + 1;
  const isMultiLine = selectionEnd > selectionStart && value.slice(selectionStart, selectionEnd).includes('\n');

  if (!isMultiLine && selectionStart === selectionEnd) {
    // Single line cursor
    const lineEndIdx = value.indexOf('\n', selectionStart);
    const lineEnd = lineEndIdx === -1 ? value.length : lineEndIdx;
    const currentLine = value.slice(lineStart, lineEnd);

    if (!isShift) {
      // Indent current line by 2 spaces
      const newLine = '  ' + currentLine;
      return {
        replacement: newLine,
        rangeStart: lineStart,
        rangeEnd: lineEnd,
        newCursorStart: selectionStart + 2,
        newCursorEnd: selectionEnd + 2,
      };
    } else {
      // Outdent current line by up to 2 spaces
      let spacesToRemove = 0;
      if (currentLine.startsWith('  ')) {
        spacesToRemove = 2;
      } else if (currentLine.startsWith(' ')) {
        spacesToRemove = 1;
      }

      if (spacesToRemove === 0) {
        return {
          replacement: currentLine,
          rangeStart: lineStart,
          rangeEnd: lineEnd,
          newCursorStart: selectionStart,
          newCursorEnd: selectionEnd,
        };
      }

      const newLine = currentLine.slice(spacesToRemove);
      const cursorOffset = Math.max(0, selectionStart - lineStart - spacesToRemove);
      const newCursor = lineStart + cursorOffset;

      return {
        replacement: newLine,
        rangeStart: lineStart,
        rangeEnd: lineEnd,
        newCursorStart: newCursor,
        newCursorEnd: newCursor,
      };
    }
  }

  // Multi-line selection or single-line selection with text highlighted
  const effectiveEnd =
    selectionEnd > selectionStart && value[selectionEnd - 1] === '\n'
      ? selectionEnd - 1
      : selectionEnd;
  const lineEndIdx = value.indexOf('\n', effectiveEnd);
  const lineEnd = lineEndIdx === -1 ? value.length : lineEndIdx;

  const block = value.slice(lineStart, lineEnd);
  const lines = block.split('\n');

  if (!isShift) {
    // Indent all lines by 2 spaces
    const indented = lines.map(line => '  ' + line).join('\n');
    return {
      replacement: indented,
      rangeStart: lineStart,
      rangeEnd: lineEnd,
      newCursorStart: selectionStart + 2,
      newCursorEnd: selectionEnd + lines.length * 2,
    };
  } else {
    // Outdent all lines by up to 2 spaces
    let removedFromFirst = 0;
    let totalRemoved = 0;

    const outdented = lines
      .map((line, idx) => {
        let count = 0;
        if (line.startsWith('  ')) {
          count = 2;
        } else if (line.startsWith(' ')) {
          count = 1;
        }
        if (idx === 0) {
          removedFromFirst = count;
        }
        totalRemoved += count;
        return line.slice(count);
      })
      .join('\n');

    return {
      replacement: outdented,
      rangeStart: lineStart,
      rangeEnd: lineEnd,
      newCursorStart: Math.max(lineStart, selectionStart - removedFromFirst),
      newCursorEnd: Math.max(lineStart, selectionEnd - totalRemoved),
    };
  }
}

export function handleEnterKey(
  value: string,
  selectionStart: number,
  selectionEnd: number
): {
  handled: boolean;
  replacement?: string;
  rangeStart?: number;
  rangeEnd?: number;
  newCursorStart?: number;
  newCursorEnd?: number;
} {
  const lineStart = value.lastIndexOf('\n', selectionStart - 1) + 1;
  const lineEndIdx = value.indexOf('\n', selectionEnd);
  const lineEnd = lineEndIdx === -1 ? value.length : lineEndIdx;

  const currentLine = value.slice(lineStart, lineEnd);
  const bulletMatch = currentLine.match(/^(\s*)•\s*(.*)$/);

  if (!bulletMatch) {
    return { handled: false };
  }

  const indent = bulletMatch[1];
  const content = bulletMatch[2].trim();

  // If on an empty bullet line (only whitespace and bullet)
  if (content === '') {
    // Removes the empty bullet and ends the list
    return {
      handled: true,
      replacement: '',
      rangeStart: lineStart,
      rangeEnd: lineEnd,
      newCursorStart: lineStart,
      newCursorEnd: lineStart,
    };
  }

  // Non-empty bullet line: create a new bullet line at the same indent level
  const textAfterCursor = value.slice(selectionEnd, lineEnd);
  const replacement = '\n' + indent + '• ' + textAfterCursor;
  const newCursor = selectionStart + 1 + indent.length + 2; // after '\n' + indent + '• '

  return {
    handled: true,
    replacement: replacement,
    rangeStart: selectionStart,
    rangeEnd: lineEnd,
    newCursorStart: newCursor,
    newCursorEnd: newCursor,
  };
}

export function handleSpaceBulletTrigger(
  value: string,
  selectionStart: number
): {
  handled: boolean;
  replacement?: string;
  rangeStart?: number;
  rangeEnd?: number;
  newCursorStart?: number;
  newCursorEnd?: number;
} {
  const lineStart = value.lastIndexOf('\n', selectionStart - 1) + 1;
  const textBeforeCursor = value.slice(lineStart, selectionStart);
  const match = textBeforeCursor.match(/^(\s*)([-*])$/);

  if (!match) {
    return { handled: false };
  }

  const indent = match[1];
  const replacement = indent + '• ';
  const newCursor = lineStart + replacement.length;

  return {
    handled: true,
    replacement,
    rangeStart: lineStart,
    rangeEnd: selectionStart,
    newCursorStart: newCursor,
    newCursorEnd: newCursor,
  };
}

export function toggleBulletLines(
  value: string,
  selectionStart: number,
  selectionEnd: number
): {
  replacement: string;
  rangeStart: number;
  rangeEnd: number;
  newCursorStart: number;
  newCursorEnd: number;
} {
  const lineStart = value.lastIndexOf('\n', selectionStart - 1) + 1;
  const effectiveEnd =
    selectionEnd > selectionStart && value[selectionEnd - 1] === '\n'
      ? selectionEnd - 1
      : selectionEnd;
  const lineEndIdx = value.indexOf('\n', effectiveEnd);
  const lineEnd = lineEndIdx === -1 ? value.length : lineEndIdx;

  const block = value.slice(lineStart, lineEnd);
  const lines = block.split('\n');

  // Check if every non-empty line already has a bullet
  const allBulleted = lines.every(l => l.trim() === '' || /^\s*•\s/.test(l));

  if (allBulleted) {
    // Remove bullets: keep existing indentation
    let totalRemoved = 0;
    let removedFromFirst = 0;

    const modified = lines
      .map((line, idx) => {
        const match = line.match(/^(\s*)•\s?(.*)$/);
        if (match) {
          const removedCount = line.length - (match[1] + match[2]).length;
          if (idx === 0) removedFromFirst = removedCount;
          totalRemoved += removedCount;
          return match[1] + match[2];
        }
        return line;
      })
      .join('\n');

    return {
      replacement: modified,
      rangeStart: lineStart,
      rangeEnd: lineEnd,
      newCursorStart: Math.max(lineStart, selectionStart - removedFromFirst),
      newCursorEnd: Math.max(lineStart, selectionEnd - totalRemoved),
    };
  } else {
    // Add bullets to each line, preserving indentation
    let addedToFirst = 0;
    let totalAdded = 0;

    const modified = lines
      .map((line, idx) => {
        // If already bulleted, preserve as-is
        if (/^\s*•\s/.test(line)) {
          return line;
        }
        const match = line.match(/^(\s*)(.*)$/);
        const indent = match ? match[1] : '';
        const rest = match ? match[2] : line;
        const newLine = indent + '• ' + rest;
        const added = 2; // '• ' is 2 chars
        if (idx === 0) addedToFirst = added;
        totalAdded += added;
        return newLine;
      })
      .join('\n');

    return {
      replacement: modified,
      rangeStart: lineStart,
      rangeEnd: lineEnd,
      newCursorStart: selectionStart + addedToFirst,
      newCursorEnd: selectionEnd + totalAdded,
    };
  }
}

export const NoteEditor = forwardRef<NoteEditorRef, NoteEditorProps>(
  (
    {
      value,
      defaultValue,
      onChange,
      onValueChange,
      containerClassName = '',
      className = '',
      rows = 3,
      ...props
    },
    ref
  ) => {
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const [isTrappingTab, setIsTrappingTab] = useState(true);

    useImperativeHandle(ref, () => ({
      textarea: textareaRef.current,
      focus: () => textareaRef.current?.focus(),
      insertBullet: () => handleToggleBullets(),
    }));

    const dispatchChange = useCallback(
      (newVal: string) => {
        if (onValueChange) {
          onValueChange(newVal);
        }
        if (onChange && textareaRef.current) {
          // Synthetic change event to support controlled and form inputs
          const event = {
            target: textareaRef.current,
            currentTarget: textareaRef.current,
          } as React.ChangeEvent<HTMLTextAreaElement>;
          onChange(event);
        }
      },
      [onChange, onValueChange]
    );

    const handleToggleBullets = () => {
      const textarea = textareaRef.current;
      if (!textarea) return;

      const val = textarea.value;
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;

      const res = toggleBulletLines(val, start, end);
      applyTextChange(
        textarea,
        res.replacement,
        res.rangeStart,
        res.rangeEnd,
        res.newCursorStart,
        res.newCursorEnd,
        dispatchChange
      );
    };

    const applyFormat = (kind: FormatKind) => {
      const textarea = textareaRef.current;
      if (!textarea) return;
      const res = toggleFormat(textarea.value, textarea.selectionStart, textarea.selectionEnd, kind);
      applyTextChange(
        textarea,
        res.replacement,
        res.rangeStart,
        res.rangeEnd,
        res.newCursorStart,
        res.newCursorEnd,
        dispatchChange
      );
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      const textarea = textareaRef.current;
      if (!textarea) return;

      // Ctrl+B / Ctrl+I / Ctrl+U: bold, italic, underline (Cmd on Mac)
      if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey) {
        const key = e.key.toLowerCase();
        const kind: FormatKind | null =
          key === 'b' ? 'bold' : key === 'i' ? 'italic' : key === 'u' ? 'underline' : null;
        if (kind) {
          e.preventDefault();
          applyFormat(kind);
          return;
        }
      }

      // 5. Accessibility: press Esc to release tab trapping so Tab moves focus normally
      if (e.key === 'Escape') {
        setIsTrappingTab(false);
        return;
      }

      // If user types or clicks, re-enable tab trapping
      if (!isTrappingTab && e.key !== 'Tab') {
        setIsTrappingTab(true);
      }

      // 1. Tab / Shift+Tab indentation
      if (e.key === 'Tab') {
        if (!isTrappingTab) {
          // Allow default browser tab navigation to leave the note box
          return;
        }

        e.preventDefault();
        const val = textarea.value;
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;

        const res = handleTabIndent(val, start, end, e.shiftKey);
        applyTextChange(
          textarea,
          res.replacement,
          res.rangeStart,
          res.rangeEnd,
          res.newCursorStart,
          res.newCursorEnd,
          dispatchChange
        );
        return;
      }

      // 2. Typing "- " or "* " at start of line (with space key)
      if (e.key === ' ') {
        const val = textarea.value;
        const start = textarea.selectionStart;

        const res = handleSpaceBulletTrigger(val, start);
        if (res.handled && res.replacement !== undefined && res.rangeStart !== undefined && res.rangeEnd !== undefined) {
          e.preventDefault();
          applyTextChange(
            textarea,
            res.replacement,
            res.rangeStart,
            res.rangeEnd,
            res.newCursorStart ?? start,
            res.newCursorEnd ?? start,
            dispatchChange
          );
          return;
        }
      }

      // 2. & 3. Enter on a bullet line
      if (e.key === 'Enter') {
        const val = textarea.value;
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;

        const res = handleEnterKey(val, start, end);
        if (res.handled && res.replacement !== undefined && res.rangeStart !== undefined && res.rangeEnd !== undefined) {
          e.preventDefault();
          applyTextChange(
            textarea,
            res.replacement,
            res.rangeStart,
            res.rangeEnd,
            res.newCursorStart ?? start,
            res.newCursorEnd ?? start,
            dispatchChange
          );
          return;
        }
      }
    };

    const handleFocus = () => {
      setIsTrappingTab(true);
    };

    // Clean textarea styling that seamlessly pairs with the toolbar
    const textareaBaseClass =
      className ||
      'w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-b-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-amber-500 focus:bg-surface dark:focus:bg-slate-800 text-xs leading-relaxed';

    // Ensure top corners are rounded if alone, but flat when toolbar is attached
    const combinedTextareaClass = textareaBaseClass
      .replace(/rounded-lg|rounded-xl|rounded-md/g, 'rounded-b-lg')
      .concat(' border-t-0 focus:z-10');

    return (
      <div className={`note-editor w-full group/note-editor ${containerClassName}`}>
        {/* Subtle compact toolbar above the textarea */}
        <div className="flex items-center justify-between px-2.5 py-1 bg-slate-100/90 dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 rounded-t-lg text-slate-500 dark:text-slate-400 text-[10px] select-none transition-colors">
          <div className="flex items-center space-x-1">
            <button
              type="button"
              onClick={handleToggleBullets}
              tabIndex={-1}
              title="Toggle bullets on selected lines"
              className="p-1 text-slate-600 dark:text-slate-300 hover:text-amber-700 dark:hover:text-amber-400 hover:bg-slate-200/70 dark:hover:bg-slate-700/70 rounded transition-colors flex items-center space-x-1"
            >
              <List className="w-3.5 h-3.5" />
              <span className="font-semibold text-[10px]">Bullet</span>
            </button>
            <span className="w-px h-3.5 bg-slate-300 dark:bg-slate-600 mx-0.5" />
            <button
              type="button"
              onMouseDown={e => e.preventDefault()}
              onClick={() => applyFormat('bold')}
              tabIndex={-1}
              title="Bold (Ctrl+B)"
              aria-label="Bold (Ctrl+B)"
              className="p-1 text-slate-600 dark:text-slate-300 hover:text-amber-700 dark:hover:text-amber-400 hover:bg-slate-200/70 dark:hover:bg-slate-700/70 rounded transition-colors"
            >
              <Bold className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onMouseDown={e => e.preventDefault()}
              onClick={() => applyFormat('italic')}
              tabIndex={-1}
              title="Italic (Ctrl+I)"
              aria-label="Italic (Ctrl+I)"
              className="p-1 text-slate-600 dark:text-slate-300 hover:text-amber-700 dark:hover:text-amber-400 hover:bg-slate-200/70 dark:hover:bg-slate-700/70 rounded transition-colors"
            >
              <Italic className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onMouseDown={e => e.preventDefault()}
              onClick={() => applyFormat('underline')}
              tabIndex={-1}
              title="Underline (Ctrl+U)"
              aria-label="Underline (Ctrl+U)"
              className="p-1 text-slate-600 dark:text-slate-300 hover:text-amber-700 dark:hover:text-amber-400 hover:bg-slate-200/70 dark:hover:bg-slate-700/70 rounded transition-colors"
            >
              <Underline className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center space-x-2 text-[10px] text-slate-400 dark:text-slate-500 font-mono">
            {!isTrappingTab ? (
              <span className="text-amber-600 dark:text-amber-400 font-medium">
                Esc active (Tab will exit note box)
              </span>
            ) : (
              <span>Tab to indent, Shift+Tab to outdent</span>
            )}
          </div>
        </div>

        {/* Textarea */}
        <textarea
          ref={textareaRef}
          value={value}
          defaultValue={defaultValue}
          onChange={onChange}
          onKeyDown={handleKeyDown}
          onFocus={handleFocus}
          rows={rows}
          className={combinedTextareaClass}
          {...props}
        />
      </div>
    );
  }
);

NoteEditor.displayName = 'NoteEditor';
