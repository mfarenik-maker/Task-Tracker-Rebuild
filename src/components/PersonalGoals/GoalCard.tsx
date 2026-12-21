import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { PersonalGoal, GoalTask, GoalResource, GoalStatus } from '../../types';
import { AddResourceModal } from './AddResourceModal';
import { AddTaskModal } from './AddTaskModal';
import { formatDisplayDate, parseDate } from '../../utils/dateAndPhoneUtils';
import {
  Calendar,
  Clock,
  CheckCircle2,
  Circle,
  ExternalLink,
  Copy,
  Check,
  Plus,
  Trash2,
  Edit2,
  Globe,
  BookOpen,
  FileText,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Link2,
  CheckSquare,
  Sparkles,
  ArrowUpRight,
  MoreVertical,
} from 'lucide-react';
import { FormattedText } from '../Common/FormattedText';

interface GoalCardProps {
  goal: PersonalGoal;
  onEdit: (goal: PersonalGoal) => void;
  onDelete: (goal: PersonalGoal) => void;
}

export const GoalCard: React.FC<GoalCardProps> = ({ goal, onEdit, onDelete }) => {
  const { toggleGoalTask, deleteGoalTask, deleteGoalResource, updateGoalStatus, theme } = useApp();

  const [isAddResourceOpen, setIsAddResourceOpen] = useState(false);
  const [isAddTaskOpen, setIsAddTaskOpen] = useState(false);
  const [copiedResourceId, setCopiedResourceId] = useState<string | null>(null);
  const [isResourcesExpanded, setIsResourcesExpanded] = useState(true);
  const [isTasksExpanded, setIsTasksExpanded] = useState(true);

  // Calculate task stats and progress
  const totalTasks = goal.tasks.length;
  const completedTasks = goal.tasks.filter(t => t.isCompleted).length;
  const progressPercent =
    goal.status === 'completed'
      ? 100
      : totalTasks === 0
      ? goal.status === 'in_progress'
        ? 50
        : 0
      : Math.round((completedTasks / totalTasks) * 100);

  // Calculate due date countdown
  const getDueStatus = () => {
    if (goal.status === 'completed') {
      return {
        label: 'Goal Completed',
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

  const dueStatus = getDueStatus();

  const getPriorityBadge = (p: string) => {
    switch (p) {
      case 'high':
        return 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800';
      case 'medium':
        return 'bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800';
      default:
        return 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700';
    }
  };

  const getStatusBadge = (s: GoalStatus) => {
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

  const handleCopyLink = (url: string, id: string) => {
    navigator.clipboard.writeText(url);
    setCopiedResourceId(id);
    setTimeout(() => setCopiedResourceId(null), 2000);
  };

  const toggleGoalCompletion = () => {
    if (goal.status === 'completed') {
      updateGoalStatus(goal.id, totalTasks > 0 && completedTasks > 0 ? 'in_progress' : 'not_started');
    } else {
      updateGoalStatus(goal.id, 'completed');
    }
  };

  return (
    <div className="bg-surface dark:bg-surface border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between text-xs group">
      <div>
        {/* Top Badges Row */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {/* Category */}
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 truncate max-w-[200px]">
              {goal.category}
            </span>

            {/* Priority */}
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded-md border capitalize ${getPriorityBadge(
                goal.priority
              )}`}
            >
              {goal.priority} Priority
            </span>

            {/* Status */}
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded-md border capitalize ${getStatusBadge(
                goal.status
              )}`}
            >
              {goal.status.replace('_', ' ')}
            </span>
          </div>

          {/* Due date countdown badge */}
          <div className="flex items-center space-x-1">
            <span
              className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border flex items-center gap-1.5 shadow-2xs ${dueStatus.badgeClass}`}
            >
              <Calendar className="w-3 h-3" />
              <span>{dueStatus.label}</span>
            </span>
          </div>
        </div>

        {/* Goal Title */}
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3
            className={`text-base font-bold text-slate-900 dark:text-white leading-snug tracking-tight ${
              goal.status === 'completed' ? 'line-through text-slate-400 dark:text-slate-500' : ''
            }`}
          >
            {goal.title}
          </h3>

          <div className="flex items-center space-x-1 shrink-0">
            <button
              onClick={() => onEdit(goal)}
              className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
              title="Edit Goal Details"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onDelete(goal)}
              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors"
              title="Delete Goal"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Goal Description */}
        {goal.description && (
          <p className="text-slate-600 dark:text-slate-400 text-xs mb-4 leading-relaxed whitespace-pre-wrap break-words">
            <FormattedText text={goal.description} />
          </p>
        )}

        {/* Progress Bar */}
        <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 p-3 rounded-xl mb-4">
          <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
            <span className="text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <CheckSquare className="w-3.5 h-3.5 text-emerald-500" />
              <span>Goal Progress</span>
            </span>
            <span className="font-bold text-slate-900 dark:text-white">
              {totalTasks > 0
                ? `${completedTasks} of ${totalTasks} tasks completed (${progressPercent}%)`
                : goal.status === 'completed'
                ? '100% Completed'
                : '0% Completed'}
            </span>
          </div>

          <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-500 rounded-full ${
                progressPercent === 100
                  ? 'bg-emerald-500'
                  : progressPercent > 50
                  ? 'bg-amber-500'
                  : 'bg-blue-500'
              }`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* External Resources / Links Section */}
        <div className="mb-4 bg-slate-50/50 dark:bg-slate-900/40 rounded-xl border border-slate-200/80 dark:border-slate-800 p-3">
          <div className="flex items-center justify-between mb-2">
            <button
              onClick={() => setIsResourcesExpanded(!isResourcesExpanded)}
              className="flex items-center space-x-1.5 font-bold text-xs text-slate-800 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white"
            >
              <Link2 className="w-3.5 h-3.5 text-blue-500" />
              <span>External Resources & Links ({goal.resources.length})</span>
              {isResourcesExpanded ? (
                <ChevronUp className="w-3 h-3 text-slate-400" />
              ) : (
                <ChevronDown className="w-3 h-3 text-slate-400" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsAddResourceOpen(true)}
              className="px-2 py-0.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-surface dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 font-semibold text-[10px] flex items-center space-x-1 shadow-2xs transition-colors"
            >
              <Plus className="w-3 h-3" />
              <span>Add Link</span>
            </button>
          </div>

          {isResourcesExpanded && (
            <div className="space-y-1.5 mt-2">
              {goal.resources.length === 0 ? (
                <div className="text-[11px] text-slate-400 dark:text-slate-500 italic py-1 px-1">
                  No external links attached yet. Click "+ Add Link" to connect reference docs, SharePoint folders, or study tools.
                </div>
              ) : (
                goal.resources.map(res => (
                  <div
                    key={res.id}
                    className="p-2 rounded-lg bg-surface dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 flex items-start justify-between gap-2 transition-all hover:border-blue-400/60"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center space-x-1.5">
                        <Globe className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                        <a
                          href={res.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-bold text-xs text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 truncate"
                          title="Open external link in new tab"
                        >
                          <span className="truncate">{res.title}</span>
                          <ArrowUpRight className="w-3 h-3 shrink-0 opacity-70" />
                        </a>
                        {res.category && (
                          <span className="text-[9px] font-medium px-1.5 py-0.2 rounded bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-300 shrink-0">
                            {res.category}
                          </span>
                        )}
                      </div>
                      {res.notes && (
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 whitespace-pre-wrap break-words">
                          <FormattedText text={res.notes} />
                        </p>
                      )}
                      <div className="text-[10px] text-slate-400 truncate mt-0.5 font-mono">
                        {res.url}
                      </div>
                    </div>

                    <div className="flex items-center space-x-1 shrink-0">
                      <button
                        onClick={() => handleCopyLink(res.url, res.id)}
                        className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                        title="Copy URL"
                      >
                        {copiedResourceId === res.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        onClick={() => deleteGoalResource(goal.id, res.id)}
                        className="p-1 text-slate-400 hover:text-rose-600 rounded hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                        title="Remove Link"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Action Tasks Checklist Section */}
        <div className="mb-4 bg-slate-50/50 dark:bg-slate-900/40 rounded-xl border border-slate-200/80 dark:border-slate-800 p-3">
          <div className="flex items-center justify-between mb-2">
            <button
              onClick={() => setIsTasksExpanded(!isTasksExpanded)}
              className="flex items-center space-x-1.5 font-bold text-xs text-slate-800 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white"
            >
              <CheckSquare className="w-3.5 h-3.5 text-emerald-500" />
              <span>Goal Action Tasks Checklist ({goal.tasks.length})</span>
              {isTasksExpanded ? (
                <ChevronUp className="w-3 h-3 text-slate-400" />
              ) : (
                <ChevronDown className="w-3 h-3 text-slate-400" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsAddTaskOpen(true)}
              className="px-2 py-0.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-surface dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 font-semibold text-[10px] flex items-center space-x-1 shadow-2xs transition-colors"
            >
              <Plus className="w-3 h-3" />
              <span>Add Task</span>
            </button>
          </div>

          {isTasksExpanded && (
            <div className="space-y-1.5 mt-2">
              {goal.tasks.length === 0 ? (
                <div className="text-[11px] text-slate-400 dark:text-slate-500 italic py-1 px-1">
                  No action tasks added yet. Click "+ Add Task" to break this goal into actionable steps.
                </div>
              ) : (
                goal.tasks.map(task => (
                  <div
                    key={task.id}
                    className={`p-2 rounded-lg border flex items-center justify-between gap-2 transition-all ${
                      task.isCompleted
                        ? 'bg-slate-100/70 dark:bg-slate-800/40 border-slate-200/60 dark:border-slate-800/60 opacity-80'
                        : 'bg-surface dark:bg-slate-800/90 border-slate-200/80 dark:border-slate-700/80'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleGoalTask(goal.id, task.id)}
                      className="flex items-start space-x-2 text-left min-w-0 flex-1 group/item"
                    >
                      <div className="mt-0.5 shrink-0">
                        {task.isCompleted ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 fill-emerald-100 dark:fill-emerald-950" />
                        ) : (
                          <Circle className="w-4 h-4 text-slate-400 group-hover/item:text-amber-500 transition-colors" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <span
                          className={`text-xs font-medium block truncate ${
                            task.isCompleted
                              ? 'line-through text-slate-400 dark:text-slate-500'
                              : 'text-slate-800 dark:text-slate-200'
                          }`}
                        >
                          {task.title}
                        </span>
                        {task.dueDate && (
                          <span className="text-[10px] text-slate-400 dark:text-slate-500 flex items-center gap-1 mt-0.5">
                            <Clock className="w-2.5 h-2.5" />
                            <span>Due {formatDisplayDate(task.dueDate)}</span>
                          </span>
                        )}
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => deleteGoalTask(goal.id, task.id)}
                      className="p-1 text-slate-400 hover:text-rose-600 rounded hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors shrink-0"
                      title="Delete Task"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* Footer Quick Controls */}
      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
        <div>
          <span>Target: </span>
          <span className="font-semibold text-slate-700 dark:text-slate-300">
            {goal.targetDate || 'No date set'}
          </span>
        </div>

        <div className="flex items-center space-x-2">
          <button
            type="button"
            onClick={toggleGoalCompletion}
            className={`px-3 py-1.5 rounded-lg font-bold text-xs flex items-center space-x-1.5 transition-all shadow-2xs active:scale-95 ${
              goal.status === 'completed'
                ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700 hover:bg-emerald-100'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{goal.status === 'completed' ? 'Completed ✓' : 'Mark Complete'}</span>
          </button>
        </div>
      </div>

      {/* Modals */}
      <AddResourceModal
        isOpen={isAddResourceOpen}
        onClose={() => setIsAddResourceOpen(false)}
        goalId={goal.id}
        goalTitle={goal.title}
      />
      <AddTaskModal
        isOpen={isAddTaskOpen}
        onClose={() => setIsAddTaskOpen(false)}
        goalId={goal.id}
        goalTitle={goal.title}
      />
    </div>
  );
};
