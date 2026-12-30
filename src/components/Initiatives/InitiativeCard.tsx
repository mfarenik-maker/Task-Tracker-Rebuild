import React, { useState } from 'react';
import {
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  CheckSquare,
  Circle,
  Clock,
  Edit2,
  Globe,
  Link2,
  Plus,
  Trash2,
  User,
  Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ImprovementInitiative, InitiativeStep } from '../../types';
import { formatDisplayDate } from '../../utils/dateAndPhoneUtils';
import { getDueStatus, getPriorityBadge, getStatusBadge } from '../../utils/goalDisplay';
import {
  addResource,
  progressPercent,
  removeResource,
  removeStep,
  setStatus,
  toggleStep,
} from '../../utils/initiatives';
import { FormattedText } from '../Common/FormattedText';
import { AddResourceModal } from '../PersonalGoals/AddResourceModal';
import { StepModal } from './StepModal';

interface InitiativeCardProps {
  initiative: ImprovementInitiative;
  onEdit: (initiative: ImprovementInitiative) => void;
  onDelete: (initiative: ImprovementInitiative) => void;
}

const ICON_BUTTON =
  'p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors';
const DELETE_BUTTON =
  'p-1 text-slate-400 hover:text-rose-600 rounded hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors';

const Section: React.FC<{
  icon: LucideIcon;
  iconClass: string;
  title: string;
  action: string;
  onAction: () => void;
  empty?: string;
  children?: React.ReactNode;
}> = ({ icon: Icon, iconClass, title, action, onAction, empty, children }) => (
  <div className="mb-4 bg-slate-50/50 dark:bg-slate-900/40 rounded-xl border border-slate-200/80 dark:border-slate-800 p-3">
    <div className="flex items-center justify-between mb-2">
      <h4 className="flex items-center space-x-1.5 font-bold text-xs text-slate-800 dark:text-slate-200">
        <Icon className={`w-3.5 h-3.5 ${iconClass}`} />
        <span>{title}</span>
      </h4>
      <button
        type="button"
        onClick={onAction}
        className="px-2 py-0.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-surface dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 font-semibold text-[10px] flex items-center space-x-1 shadow-2xs transition-colors"
      >
        <Plus className="w-3 h-3" />
        <span>{action}</span>
      </button>
    </div>
    {empty ? <p className="text-[11px] text-slate-400 dark:text-slate-500 italic py-1 px-1">{empty}</p> : children}
  </div>
);

export const InitiativeCard: React.FC<InitiativeCardProps> = ({ initiative, onEdit, onDelete }) => {
  const { updateInitiative } = useApp();
  const [stepModal, setStepModal] = useState<{ step: InitiativeStep | null } | null>(null);
  const [isAddLinkOpen, setIsAddLinkOpen] = useState(false);

  const { id, steps, committee, resources } = initiative;
  const isCompleted = initiative.status === 'completed';
  const doneCount = steps.filter(s => s.isCompleted).length;
  const percent = progressPercent(initiative);
  const due = getDueStatus(initiative, 'Initiative Completed');

  const toggleCompletion = () =>
    updateInitiative(id, i =>
      setStatus(i, i.status !== 'completed' ? 'completed' : doneCount > 0 ? 'in_progress' : 'not_started')
    );

  return (
    <div className="bg-surface dark:bg-surface border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between text-xs">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
              {initiative.category}
            </span>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border capitalize ${getPriorityBadge(initiative.priority)}`}>
              {initiative.priority} Priority
            </span>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border capitalize ${getStatusBadge(initiative.status)}`}>
              {initiative.status.replace('_', ' ')}
            </span>
          </div>
          <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border flex items-center gap-1.5 shadow-2xs ${due.badgeClass}`}>
            <Calendar className="w-3 h-3" />
            <span>{due.label}</span>
          </span>
        </div>

        <div className="flex items-start justify-between gap-2 mb-2">
          <h3
            className={`text-base font-bold leading-snug tracking-tight min-w-0 break-words ${
              isCompleted ? 'line-through text-slate-400 dark:text-slate-500' : 'text-slate-900 dark:text-white'
            }`}
          >
            {initiative.title}
          </h3>
          <div className="flex items-center space-x-1 shrink-0">
            <button type="button" onClick={() => onEdit(initiative)} className={ICON_BUTTON} title="Edit Initiative">
              <Edit2 className="w-3.5 h-3.5" />
            </button>
            <button type="button" onClick={() => onDelete(initiative)} className={DELETE_BUTTON} title="Delete Initiative">
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {initiative.description && (
          <p className="text-slate-600 dark:text-slate-400 text-xs mb-4 leading-relaxed whitespace-pre-wrap break-words">
            <FormattedText text={initiative.description} />
          </p>
        )}

        <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 p-3 rounded-xl mb-4">
          <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
            <span className="text-slate-700 dark:text-slate-300">Progress</span>
            <span className="font-bold text-slate-900 dark:text-white">
              {steps.length === 0
                ? `${percent}%`
                : `${doneCount} of ${steps.length} steps done${isCompleted ? '' : ` (${percent}%)`}`}
            </span>
          </div>
          <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-500 rounded-full ${
                percent === 100 ? 'bg-emerald-500' : percent > 50 ? 'bg-amber-500' : 'bg-blue-500'
              }`}
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>

        <Section
          icon={Users}
          iconClass="text-blue-500"
          title={`Committee & People (${committee.length})`}
          action="Add or Edit People"
          onAction={() => onEdit(initiative)}
          empty={committee.length === 0 ? 'No one listed yet.' : undefined}
        >
          <div className="flex flex-wrap gap-1.5">
            {committee.map(m => (
              <span
                key={m.id}
                className="px-2.5 py-1 rounded-lg bg-surface dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 text-[11px] break-words min-w-0"
              >
                <span className="font-semibold text-slate-800 dark:text-slate-200">{m.name}</span>
                {m.role && <span className="text-slate-500 dark:text-slate-400"> · {m.role}</span>}
              </span>
            ))}
          </div>
        </Section>

        <Section
          icon={CheckSquare}
          iconClass="text-emerald-500"
          title={`Steps (${steps.length})`}
          action="Add Step"
          onAction={() => setStepModal({ step: null })}
          empty={steps.length === 0 ? 'No steps yet. Add the first one to start tracking progress.' : undefined}
        >
          <div className="space-y-1.5">
            {steps.map(step => (
              <div
                key={step.id}
                className={`p-2 rounded-lg border flex items-start justify-between gap-2 transition-all ${
                  step.isCompleted
                    ? 'bg-slate-100/70 dark:bg-slate-800/40 border-slate-200/60 dark:border-slate-800/60 opacity-80'
                    : 'bg-surface dark:bg-slate-800/90 border-slate-200/80 dark:border-slate-700/80'
                }`}
              >
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={step.isCompleted}
                  onClick={() => updateInitiative(id, i => toggleStep(i, step.id))}
                  className="flex items-start space-x-2 text-left min-w-0 flex-1 group/item"
                >
                  <span className="mt-0.5 shrink-0">
                    {step.isCompleted ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 fill-emerald-100 dark:fill-emerald-950" />
                    ) : (
                      <Circle className="w-4 h-4 text-slate-400 group-hover/item:text-amber-500 transition-colors" />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span
                      className={`text-xs font-medium block break-words ${
                        step.isCompleted
                          ? 'line-through text-slate-400 dark:text-slate-500'
                          : 'text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      {step.title}
                    </span>
                    {(step.owner || step.dueDate) && (
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-x-3 mt-0.5">
                        {step.owner && (
                          <span className="flex items-center gap-1 min-w-0">
                            <User className="w-2.5 h-2.5 shrink-0" />
                            <span className="min-w-0 break-words">{step.owner}</span>
                          </span>
                        )}
                        {step.dueDate && (
                          <span className="flex items-center gap-1">
                            <Clock className="w-2.5 h-2.5" />
                            Due {formatDisplayDate(step.dueDate)}
                          </span>
                        )}
                      </span>
                    )}
                    {step.notes && (
                      <span className="block text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 whitespace-pre-wrap break-words">
                        <FormattedText text={step.notes} />
                      </span>
                    )}
                  </span>
                </button>
                <span className="flex items-center shrink-0">
                  <button type="button" onClick={() => setStepModal({ step })} className={ICON_BUTTON} title="Edit Step">
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => updateInitiative(id, i => removeStep(i, step.id))}
                    className={DELETE_BUTTON}
                    title="Delete Step"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </span>
              </div>
            ))}
          </div>
        </Section>

        <Section
          icon={Link2}
          iconClass="text-blue-500"
          title={`Resources & Links (${resources.length})`}
          action="Add Link"
          onAction={() => setIsAddLinkOpen(true)}
          empty={resources.length === 0 ? 'No links yet. Add shared folders, documents, or tools.' : undefined}
        >
          <div className="space-y-1.5">
            {resources.map(res => (
              <div
                key={res.id}
                className="p-2 rounded-lg bg-surface dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 flex items-start justify-between gap-2"
              >
                <div className="min-w-0 flex-1">
                  <a
                    href={res.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold text-xs text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1.5 min-w-0"
                    title={res.url}
                  >
                    <Globe className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{res.title}</span>
                    <ArrowUpRight className="w-3 h-3 shrink-0 opacity-70" />
                  </a>
                  {res.notes && (
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 whitespace-pre-wrap break-words">
                      <FormattedText text={res.notes} />
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => updateInitiative(id, i => removeResource(i, res.id))}
                  className={DELETE_BUTTON}
                  title="Remove Link"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </Section>
      </div>

      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
        <span>
          Target:{' '}
          <span className="font-semibold text-slate-700 dark:text-slate-300">
            {initiative.targetDate ? formatDisplayDate(initiative.targetDate) : 'No date set'}
          </span>
        </span>
        <button
          type="button"
          onClick={toggleCompletion}
          className={`px-3 py-1.5 rounded-lg font-bold text-xs flex items-center space-x-1.5 transition-all shadow-2xs active:scale-95 ${
            isCompleted
              ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700 hover:bg-emerald-100'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700'
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>{isCompleted ? 'Completed ✓' : 'Mark Complete'}</span>
        </button>
      </div>

      {stepModal && <StepModal initiative={initiative} step={stepModal.step} onClose={() => setStepModal(null)} />}
      <AddResourceModal
        isOpen={isAddLinkOpen}
        onClose={() => setIsAddLinkOpen(false)}
        subtitle={`Initiative: ${initiative.title}`}
        onAdd={resource => updateInitiative(id, i => addResource(i, resource))}
      />
    </div>
  );
};
