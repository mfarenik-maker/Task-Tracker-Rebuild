/** Rules for Continuous Improvement Initiatives. Each function returns a changed copy. */
import {
  GoalResource,
  GoalStatus,
  ImprovementInitiative,
  InitiativeStep,
} from '../types';
import { compareDates } from './dateAndPhoneUtils';

export const INITIATIVE_CATEGORIES = [
  'ETO Tools & Resources',
  'E350 Tools and Resources',
  'Workflow Improvements',
  'Misc',
];

export const newInitiativeId = (prefix: string): string =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export function setStatus(i: ImprovementInitiative, status: GoalStatus): ImprovementInitiative {
  return {
    ...i,
    status,
    completedAt: status === 'completed' ? i.completedAt || new Date().toISOString() : undefined,
  };
}

/** Ticking the last open step completes the initiative; unticking a step reopens it. */
export function toggleStep(i: ImprovementInitiative, stepId: string): ImprovementInitiative {
  const steps = i.steps.map(s =>
    s.id === stepId
      ? {
          ...s,
          isCompleted: !s.isCompleted,
          completedAt: s.isCompleted ? undefined : new Date().toISOString(),
        }
      : s
  );
  const unticked = i.steps.some(s => s.id === stepId && s.isCompleted);
  let status = i.status;
  if (steps.length > 0 && steps.every(s => s.isCompleted)) status = 'completed';
  else if (i.status === 'completed' && unticked) status = 'in_progress';
  else if (i.status === 'not_started' && steps.some(s => s.isCompleted)) status = 'in_progress';
  return setStatus({ ...i, steps }, status);
}

/** Adds the step, or replaces the one with the same id. A new open step reopens a completed initiative. */
export function saveStep(i: ImprovementInitiative, step: InitiativeStep): ImprovementInitiative {
  if (i.steps.some(s => s.id === step.id)) {
    return { ...i, steps: i.steps.map(s => (s.id === step.id ? step : s)) };
  }
  return setStatus(
    { ...i, steps: [...i.steps, step] },
    i.status === 'completed' ? 'in_progress' : i.status
  );
}

export function removeStep(i: ImprovementInitiative, stepId: string): ImprovementInitiative {
  return { ...i, steps: i.steps.filter(s => s.id !== stepId) };
}

export function addResource(i: ImprovementInitiative, resource: Omit<GoalResource, 'id'>): ImprovementInitiative {
  return { ...i, resources: [...i.resources, { ...resource, id: newInitiativeId('ires') }] };
}

export function removeResource(i: ImprovementInitiative, resourceId: string): ImprovementInitiative {
  return { ...i, resources: i.resources.filter(r => r.id !== resourceId) };
}

export function progressPercent(i: ImprovementInitiative): number {
  if (i.status === 'completed') return 100;
  if (i.steps.length === 0) return 0;
  return Math.round((i.steps.filter(s => s.isCompleted).length / i.steps.length) * 100);
}

/** Earliest date still ahead of (or past due on) any open initiative, counting its open steps. */
export function nextDeadline(initiatives: ImprovementInitiative[]): { date: string; title: string } | undefined {
  return initiatives
    .filter(i => i.status === 'not_started' || i.status === 'in_progress')
    .flatMap(i => [
      { date: i.targetDate, title: i.title },
      ...i.steps.filter(s => !s.isCompleted).map(s => ({ date: s.dueDate || '', title: s.title })),
    ])
    .filter(d => d.date)
    .sort((a, b) => compareDates(a.date, b.date))[0];
}
