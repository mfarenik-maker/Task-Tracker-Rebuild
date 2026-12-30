/** Badge colors and due date wording shared by personal goals and improvement initiatives */
import { GoalStatus } from '../types';
import { formatDisplayDate, parseDate } from './dateAndPhoneUtils';

/** Due date countdown badge */
export const getDueStatus = (
  goal: { status: GoalStatus; targetDate: string },
  completedLabel = 'Goal Completed'
) => {
  if (goal.status === 'completed') {
    return {
      label: completedLabel,
      badgeClass:
        'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
      isOverdue: false,
    };
  }

  if (!goal.targetDate) {
    return {
      label: 'No target date',
      badgeClass: 'bg-slate-100 dark:bg-slate-800 text-slate-500 border-slate-200 dark:border-slate-700',
      isOverdue: false,
    };
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = parseDate(goal.targetDate);
  if (!target) {
    return {
      label: `Target: ${formatDisplayDate(goal.targetDate)}`,
      badgeClass:
        'bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700',
      isOverdue: false,
    };
  }
  target.setHours(0, 0, 0, 0);
  const diffTime = target.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return {
      label: `Overdue by ${Math.abs(diffDays)}d`,
      badgeClass:
        'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800 font-bold',
      isOverdue: true,
    };
  } else if (diffDays === 0) {
    return {
      label: 'Due Today',
      badgeClass:
        'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-700 font-bold',
      isOverdue: false,
    };
  } else if (diffDays === 1) {
    return {
      label: 'Due Tomorrow',
      badgeClass:
        'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800',
      isOverdue: false,
    };
  } else if (diffDays <= 14) {
    return {
      label: `Due in ${diffDays} days`,
      badgeClass:
        'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800',
      isOverdue: false,
    };
  } else {
    return {
      label: `Target: ${formatDisplayDate(goal.targetDate)}`,
      badgeClass:
        'bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700',
      isOverdue: false,
    };
  }
};

export const getPriorityBadge = (p: string) => {
  switch (p) {
    case 'high':
      return 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800';
    case 'medium':
      return 'bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800';
    default:
      return 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700';
  }
};

export const getStatusBadge = (s: GoalStatus) => {
  switch (s) {
    case 'completed':
      return 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800';
    case 'in_progress':
      return 'bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800';
    case 'on_hold':
      return 'bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800';
    default:
      return 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700';
  }
};
