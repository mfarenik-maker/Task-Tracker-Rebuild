import { describe, it, expect } from 'vitest';
import { searchAll, parseQuery, highlightParts, SearchData } from './search';
import {
  DEFAULT_CUSTOMERS,
  DEFAULT_PROJECTS,
  DEFAULT_TASKS,
  DEFAULT_MEETINGS,
  DEFAULT_PROGRAM_ELEMENTS,
  DEFAULT_TEAM_MEMBERS,
  DEFAULT_INTERNAL_DIRECTORY,
  DEFAULT_PERSONAL_GOALS,
  DEFAULT_IMPROVEMENT_INITIATIVES,
} from '../data/defaultData';

// Uses the app's made-up sample data only.
const data: SearchData = {
  customers: DEFAULT_CUSTOMERS,
  projects: DEFAULT_PROJECTS,
  tasks: DEFAULT_TASKS,
  meetings: DEFAULT_MEETINGS,
  programElements: DEFAULT_PROGRAM_ELEMENTS,
  teamMembers: DEFAULT_TEAM_MEMBERS,
  internalDirectory: DEFAULT_INTERNAL_DIRECTORY,
  personalGoals: DEFAULT_PERSONAL_GOALS,
  improvementInitiatives: DEFAULT_IMPROVEMENT_INITIATIVES,
};

describe('parseQuery', () => {
  it('splits words, keeps quoted phrases, ignores case and accents', () => {
    expect(parseQuery('Café  "Air Leak" Pump')).toEqual({ terms: ['cafe', 'pump'], phrases: ['air leak'] });
  });
});

describe('searchAll', () => {
  it('returns nothing for an empty query', () => {
    expect(searchAll(data, '   ')).toEqual([]);
  });

  it('finds text inside meeting notes, not just titles', () => {
    const meeting = DEFAULT_MEETINGS.find(m => m.notes && m.notes.length > 40)!;
    const word = meeting.notes.split(/\W+/).filter(w => w.length > 7)[0];
    const results = searchAll(data, word);
    const hit = results.find(r => r.kind === 'meeting' && r.id === meeting.id);
    expect(hit).toBeDefined();
    expect(hit!.customerId).toBe(meeting.customerId);
  });

  it('finds tasks by words in their notes', () => {
    const task = DEFAULT_TASKS.find(t => t.notes && t.notes.length > 20)!;
    const word = task.notes!.split(/\W+/).filter(w => w.length > 6)[0];
    expect(searchAll(data, word).some(r => r.kind === 'task' && r.id === task.id)).toBe(true);
  });

  it('requires every word to match (AND), in any order', () => {
    const c = DEFAULT_CUSTOMERS[0];
    const [w1, w2] = c.name.split(' ');
    const reversed = searchAll(data, `${w2} ${w1}`);
    expect(reversed.some(r => r.kind === 'customer' && r.id === c.id)).toBe(true);
    expect(searchAll(data, `${w1} zzzznotaword`)).toHaveLength(0);
  });

  it('finds contacts by email and covers every kind of record', () => {
    const tm = DEFAULT_TEAM_MEMBERS[0];
    expect(searchAll(data, tm.email).some(r => r.kind === 'contact' && r.id === tm.id)).toBe(true);
    const goal = DEFAULT_PERSONAL_GOALS[0];
    expect(searchAll(data, goal.title).some(r => r.kind === 'goal' && r.id === goal.id)).toBe(true);
    const initiative = DEFAULT_IMPROVEMENT_INITIATIVES[0];
    for (const text of [initiative.title, initiative.committee[0].name, initiative.steps[0].title]) {
      expect(searchAll(data, text).some(r => r.kind === 'initiative' && r.id === initiative.id)).toBe(true);
    }
    const el = DEFAULT_PROGRAM_ELEMENTS[0];
    expect(searchAll(data, el.name).some(r => r.kind === 'milestone')).toBe(true);
    const p = DEFAULT_PROJECTS[0];
    expect(searchAll(data, p.name)[0].title).toBe(p.name);
  });

  it('ranks title matches above matches buried in notes', () => {
    const p = DEFAULT_PROJECTS[0];
    const results = searchAll(data, p.name);
    expect(results[0].id).toBe(p.id);
  });
});

describe('highlightParts', () => {
  it('marks matched text without changing it', () => {
    const parts = highlightParts('Compressed Air Leak Survey', 'air "leak"');
    expect(parts.map(p => p.text).join('')).toBe('Compressed Air Leak Survey');
    expect(parts.filter(p => p.match).map(p => p.text)).toEqual(['Air', 'Leak']);
  });
});
