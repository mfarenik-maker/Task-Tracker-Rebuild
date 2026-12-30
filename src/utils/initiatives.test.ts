import { describe, it, expect } from 'vitest';
import { ImprovementInitiative } from '../types';
import { validateAppDataPayload } from '../storage/schemaValidator';
import { INITIATIVE_CATEGORIES, nextDeadline, progressPercent, saveStep, setStatus, toggleStep } from './initiatives';

const make = (over: Partial<ImprovementInitiative> = {}): ImprovementInitiative => ({
  id: 'i1',
  title: 'Sample initiative',
  description: '',
  targetDate: '03-31-2027',
  category: INITIATIVE_CATEGORIES[0],
  status: 'not_started',
  priority: 'medium',
  committee: [{ id: 'm1', name: 'Pat Example', role: 'Lead' }],
  steps: [
    { id: 's1', title: 'First', isCompleted: false, owner: 'Pat Example', dueDate: '02-01-2027' },
    { id: 's2', title: 'Second', isCompleted: false },
  ],
  resources: [{ id: 'r1', title: 'Link', url: 'https://example.com' }],
  createdAt: '2026-12-30T00:00:00Z',
  updatedAt: '2026-12-30T00:00:00Z',
  ...over,
});

describe('initiative steps', () => {
  it('moves status along as steps are ticked and reopened', () => {
    const one = toggleStep(make(), 's1');
    expect([one.status, progressPercent(one)]).toEqual(['in_progress', 50]);
    const both = toggleStep(one, 's2');
    expect(both.status).toBe('completed');
    expect(both.completedAt).toBeTruthy();
    const reopened = toggleStep(both, 's2');
    expect(reopened.status).toBe('in_progress');
    expect(reopened.completedAt).toBeUndefined();
  });

  it('stays completed when a leftover step is ticked after marking complete', () => {
    const steps = ['s1', 's2', 's3'].map(id => ({ id, title: id, isCompleted: false }));
    expect(toggleStep(setStatus(make({ steps }), 'completed'), 's1').status).toBe('completed');
  });

  it('reopens a completed initiative when a step is added, but not when one is edited', () => {
    const done = setStatus(make(), 'completed');
    expect(saveStep(done, { ...done.steps[0], title: 'Renamed' }).status).toBe('completed');
    const added = saveStep(done, { id: 's3', title: 'Third', isCompleted: false });
    expect(added.status).toBe('in_progress');
    expect(added.steps.map(s => s.id)).toEqual(['s1', 's2', 's3']);
  });

  it('counts open steps in the next deadline and skips paused or finished work', () => {
    expect(nextDeadline([make()])?.title).toBe('First');
    expect(nextDeadline([toggleStep(make(), 's1')])?.title).toBe('Sample initiative');
    expect(nextDeadline([make({ status: 'on_hold' })])).toBeUndefined();
  });
});

describe('initiatives in the data file', () => {
  it('opens files saved before initiatives existed', () => {
    const res = validateAppDataPayload({ schemaVersion: 3, personalGoals: [{ id: 'g1', title: 'Old goal' }] });
    expect(res.success).toBe(true);
    if (res.success) {
      expect(res.data.improvementInitiatives).toEqual([]);
      expect(res.data.personalGoals[0].title).toBe('Old goal');
    }
  });

  it('keeps every initiative field through a save and load', () => {
    const initiative = toggleStep(make(), 's1');
    const res = validateAppDataPayload(JSON.parse(JSON.stringify({ improvementInitiatives: [initiative] })));
    expect(res.success && res.data.improvementInitiatives[0]).toEqual(JSON.parse(JSON.stringify(initiative)));
  });
});
