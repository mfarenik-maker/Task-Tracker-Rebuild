import { describe, it, expect } from 'vitest';
import {
  handleTabIndent,
  handleEnterKey,
  handleSpaceBulletTrigger,
  toggleBulletLines,
} from './NoteEditor';

describe('NoteEditor core logic', () => {
  describe('Tab / Shift+Tab Indentation', () => {
    it('indents single line by 2 spaces on Tab', () => {
      const text = 'First line of notes';
      const res = handleTabIndent(text, 5, 5, false);
      expect(res.replacement).toBe('  First line of notes');
      expect(res.newCursorStart).toBe(7);
      expect(res.newCursorEnd).toBe(7);
    });

    it('outdents single line by 2 spaces on Shift+Tab', () => {
      const text = '  Indented line';
      const res = handleTabIndent(text, 6, 6, true);
      expect(res.replacement).toBe('Indented line');
      expect(res.newCursorStart).toBe(4);
      expect(res.newCursorEnd).toBe(4);
    });

    it('outdents single line by 1 space if only 1 space exists on Shift+Tab', () => {
      const text = ' One space indent';
      const res = handleTabIndent(text, 5, 5, true);
      expect(res.replacement).toBe('One space indent');
      expect(res.newCursorStart).toBe(4);
      expect(res.newCursorEnd).toBe(4);
    });

    it('indents multiple selected lines by 2 spaces on Tab', () => {
      const text = 'Line 1\nLine 2\nLine 3';
      // Select from middle of Line 1 to middle of Line 2
      const res = handleTabIndent(text, 2, 10, false);
      expect(res.replacement).toBe('  Line 1\n  Line 2');
      expect(res.rangeStart).toBe(0);
      expect(res.rangeEnd).toBe(13);
      expect(res.newCursorStart).toBe(4);
    });

    it('outdents multiple selected lines on Shift+Tab', () => {
      const text = '  Line 1\n  Line 2\nLine 3';
      const res = handleTabIndent(text, 4, 12, true);
      expect(res.replacement).toBe('Line 1\nLine 2');
    });

    it('indents a bullet line to create a nested bullet (+2 spaces)', () => {
      const text = '• Root bullet';
      const res = handleTabIndent(text, 5, 5, false);
      expect(res.replacement).toBe('  • Root bullet');
      expect(res.newCursorStart).toBe(7);
    });

    it('outdents a nested bullet line (-2 spaces)', () => {
      const text = '    • Deep nested bullet';
      const res = handleTabIndent(text, 8, 8, true);
      expect(res.replacement).toBe('  • Deep nested bullet');
      expect(res.newCursorStart).toBe(6);
    });
  });

  describe('Space Bullet Trigger ("- " or "* ")', () => {
    it('turns "- " at start of line into "• "', () => {
      const text = '-';
      const res = handleSpaceBulletTrigger(text, 1);
      expect(res.handled).toBe(true);
      expect(res.replacement).toBe('• ');
      expect(res.newCursorStart).toBe(2);
    });

    it('turns "* " at start of line into "• "', () => {
      const text = '*';
      const res = handleSpaceBulletTrigger(text, 1);
      expect(res.handled).toBe(true);
      expect(res.replacement).toBe('• ');
      expect(res.newCursorStart).toBe(2);
    });

    it('preserves leading indent when turning "- " into "• "', () => {
      const text = '  -';
      const res = handleSpaceBulletTrigger(text, 3);
      expect(res.handled).toBe(true);
      expect(res.replacement).toBe('  • ');
      expect(res.newCursorStart).toBe(4);
    });

    it('does not trigger bullet inside words like "state-of-the-art"', () => {
      const text = 'state-';
      const res = handleSpaceBulletTrigger(text, 6);
      expect(res.handled).toBe(false);
    });
  });

  describe('Enter Key on Bullet Lines', () => {
    it('creates a new bullet line at same indent level on Enter with content', () => {
      const text = '• First task item';
      const res = handleEnterKey(text, 17, 17);
      expect(res.handled).toBe(true);
      expect(res.replacement).toBe('\n• ');
      expect(res.newCursorStart).toBe(20);
    });

    it('creates a new nested bullet line at same indent level on Enter', () => {
      const text = '  • Nested subtask';
      const res = handleEnterKey(text, 18, 18);
      expect(res.handled).toBe(true);
      expect(res.replacement).toBe('\n  • ');
      expect(res.newCursorStart).toBe(23);
    });

    it('removes bullet and ends list when pressing Enter on empty bullet', () => {
      const text = '• ';
      const res = handleEnterKey(text, 2, 2);
      expect(res.handled).toBe(true);
      expect(res.replacement).toBe('');
      expect(res.rangeStart).toBe(0);
      expect(res.rangeEnd).toBe(2);
      expect(res.newCursorStart).toBe(0);
    });

    it('removes indented empty bullet and ends list on Enter', () => {
      const text = '  • ';
      const res = handleEnterKey(text, 4, 4);
      expect(res.handled).toBe(true);
      expect(res.replacement).toBe('');
      expect(res.rangeStart).toBe(0);
      expect(res.rangeEnd).toBe(4);
      expect(res.newCursorStart).toBe(0);
    });

    it('does not intercept Enter on regular non-bullet lines', () => {
      const text = 'Just regular paragraph note';
      const res = handleEnterKey(text, 10, 10);
      expect(res.handled).toBe(false);
    });
  });

  describe('Toggle Bullet Toolbar Button', () => {
    it('adds bullets to plain lines', () => {
      const text = 'Item A\nItem B';
      const res = toggleBulletLines(text, 0, text.length);
      expect(res.replacement).toBe('• Item A\n• Item B');
    });

    it('removes bullets when all lines are already bulleted', () => {
      const text = '• Item A\n• Item B';
      const res = toggleBulletLines(text, 0, text.length);
      expect(res.replacement).toBe('Item A\nItem B');
    });

    it('preserves indent when removing bullets', () => {
      const text = '  • Item A\n    • Item B';
      const res = toggleBulletLines(text, 0, text.length);
      expect(res.replacement).toBe('  Item A\n    Item B');
    });

    it('preserves indent when adding bullets', () => {
      const text = '  Item A\n  Item B';
      const res = toggleBulletLines(text, 0, text.length);
      expect(res.replacement).toBe('  • Item A\n  • Item B');
    });
  });
});
