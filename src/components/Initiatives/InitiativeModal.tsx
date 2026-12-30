import React, { useState } from 'react';
import { AlertCircle, CheckSquare, Lightbulb, Plus, Trash2, Users, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { GoalPriority, GoalStatus, ImprovementInitiative, InitiativeMember, InitiativeStep } from '../../types';
import { formatDisplayDate, toMMDDYYYY } from '../../utils/dateAndPhoneUtils';
import { INITIATIVE_CATEGORIES, newInitiativeId, setStatus as withStatus } from '../../utils/initiatives';
import { DatePicker } from '../Common/DatePicker';
import { NoteEditor } from '../Common/NoteEditor';

interface InitiativeModalProps {
  /** The initiative to edit, or null to create one */
  initiative: ImprovementInitiative | null;
  onClose: () => void;
}

const STATUSES: { id: GoalStatus; label: string }[] = [
  { id: 'not_started', label: 'Not Started' },
  { id: 'in_progress', label: 'In Progress' },
  { id: 'completed', label: 'Completed' },
  { id: 'on_hold', label: 'On Hold' },
];

export const FIELD_CLASS =
  'w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-xs';
export const LABEL_CLASS = 'block text-slate-700 dark:text-slate-300 font-semibold mb-1';
const ADD_BUTTON_CLASS =
  'px-3 py-1 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold rounded-lg text-[11px] hover:bg-slate-300 dark:hover:bg-slate-600 disabled:opacity-40 transition-colors flex items-center gap-1';

/** Mounted only while open, so its fields always start from the current record. */
export const InitiativeModal: React.FC<InitiativeModalProps> = ({ initiative, onClose }) => {
  const { addInitiative, updateInitiative, internalDirectory, theme } = useApp();

  const [title, setTitle] = useState(initiative?.title ?? '');
  const [description, setDescription] = useState(initiative?.description ?? '');
  const [targetDate, setTargetDate] = useState(toMMDDYYYY(initiative?.targetDate));
  const [category, setCategory] = useState(initiative?.category ?? INITIATIVE_CATEGORIES[0]);
  const [priority, setPriority] = useState<GoalPriority>(initiative?.priority ?? 'medium');
  const [status, setStatus] = useState<GoalStatus>(initiative?.status ?? 'not_started');
  const [committee, setCommittee] = useState<InitiativeMember[]>(initiative?.committee ?? []);
  const [memberName, setMemberName] = useState('');
  const [memberRole, setMemberRole] = useState('');
  const [steps, setSteps] = useState<InitiativeStep[]>([]);
  const [stepTitle, setStepTitle] = useState('');
  const [stepOwner, setStepOwner] = useState('');
  const [stepDueDate, setStepDueDate] = useState('');
  const [error, setError] = useState('');

  // Text typed but not yet added still counts, so it isn't lost when saving.
  const committeeWithTyped = (): InitiativeMember[] =>
    memberName.trim()
      ? [
          ...committee,
          { id: newInitiativeId('imem'), name: memberName.trim(), role: memberRole.trim() || undefined },
        ]
      : committee;

  const stepsWithTyped = (): InitiativeStep[] =>
    stepTitle.trim()
      ? [
          ...steps,
          {
            id: newInitiativeId('istep'),
            title: stepTitle.trim(),
            isCompleted: false,
            owner: stepOwner.trim() || undefined,
            dueDate: stepDueDate || undefined,
          },
        ]
      : steps;

  const handleAddMember = () => {
    setCommittee(committeeWithTyped());
    setMemberName('');
    setMemberRole('');
  };

  const handleAddStep = () => {
    setSteps(stepsWithTyped());
    setStepTitle('');
    setStepOwner('');
    setStepDueDate('');
  };

  // Enter in an "add" row adds that row instead of saving the whole form
  const onEnter = (add: () => void) => (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      add();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Initiative title is required.');
      return;
    }
    const fields = {
      title: title.trim(),
      description: description.trim(),
      targetDate,
      category,
      priority,
      committee: committeeWithTyped(),
    };
    if (initiative) {
      updateInitiative(initiative.id, current => withStatus({ ...current, ...fields }, status));
    } else {
      addInitiative({ ...fields, status, steps: stepsWithTyped(), resources: [] });
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-150">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="initiative-modal-title"
        className="bg-surface dark:bg-surface border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden text-xs my-8 max-h-[90vh] flex flex-col"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 shrink-0">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-xl text-white shadow-xs" style={{ backgroundColor: theme.primaryColor }}>
              <Lightbulb className="w-5 h-5" style={{ color: theme.accentColor }} />
            </div>
            <div>
              <h3 id="initiative-modal-title" className="text-base font-bold text-slate-900 dark:text-white">
                {initiative ? 'Edit Initiative' : 'Create New Initiative'}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Track the committee, steps and target date for an improvement effort
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors p-1 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto flex-1 scrollbar-thin">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label htmlFor="initiative-title" className={LABEL_CLASS}>
              Initiative Title *
            </label>
            <input
              id="initiative-title"
              type="text"
              required
              autoFocus
              value={title}
              onChange={e => {
                setTitle(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g. Standardize the treasure hunt report template"
              className={`${FIELD_CLASS} font-semibold`}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="initiative-category" className={LABEL_CLASS}>
                Category
              </label>
              <select
                id="initiative-category"
                value={category}
                onChange={e => setCategory(e.target.value)}
                className={`${FIELD_CLASS} font-medium`}
              >
                {INITIATIVE_CATEGORIES.map(c => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={LABEL_CLASS}>Target Date (Optional)</label>
              <DatePicker value={targetDate} onChange={setTargetDate} placeholder="MM-DD-YYYY" />
            </div>
            <div>
              <label htmlFor="initiative-priority" className={LABEL_CLASS}>
                Priority
              </label>
              <select
                id="initiative-priority"
                value={priority}
                onChange={e => setPriority(e.target.value as GoalPriority)}
                className={`${FIELD_CLASS} font-medium`}
              >
                <option value="high">High Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="low">Low Priority</option>
              </select>
            </div>
          </div>

          <div>
            <span className={LABEL_CLASS}>Current Status</span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {STATUSES.map(st => (
                <button
                  key={st.id}
                  type="button"
                  aria-pressed={status === st.id}
                  onClick={() => setStatus(st.id)}
                  className={`py-2 px-2 rounded-xl text-center font-bold text-[11px] border transition-all ${
                    status === st.id
                      ? 'border-amber-500 bg-amber-500/10 text-amber-700 dark:text-amber-300 shadow-xs'
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className={LABEL_CLASS}>Overview & Desired Outcome</label>
            <NoteEditor
              rows={3}
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="What needs to improve, why it matters, and what done looks like..."
              className={FIELD_CLASS}
            />
          </div>

          {/* Committee */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-3">
            <div>
              <h4 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-blue-500" />
                <span>Committee & People Involved</span>
              </h4>
              <p className="text-[10px] text-slate-400">
                Type any name. People in your internal directory are suggested as you type.
              </p>
            </div>
            <div className="bg-slate-50/70 dark:bg-slate-900/40 p-3 rounded-xl border border-slate-200 dark:border-slate-800/80 space-y-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  list="initiative-people"
                  aria-label="Person's name"
                  value={memberName}
                  onChange={e => setMemberName(e.target.value)}
                  onKeyDown={onEnter(handleAddMember)}
                  placeholder="Name"
                  className={FIELD_CLASS}
                />
                <datalist id="initiative-people">
                  {internalDirectory.map(c => (
                    <option key={c.id} value={c.name} />
                  ))}
                </datalist>
                <input
                  type="text"
                  aria-label="Person's role"
                  value={memberRole}
                  onChange={e => setMemberRole(e.target.value)}
                  onKeyDown={onEnter(handleAddMember)}
                  placeholder="Role (optional, e.g. Committee lead)"
                  className={FIELD_CLASS}
                />
              </div>
              <div className="flex justify-end">
                <button type="button" onClick={handleAddMember} disabled={!memberName.trim()} className={ADD_BUTTON_CLASS}>
                  <Plus className="w-3 h-3" />
                  <span>Add Person</span>
                </button>
              </div>
              {committee.map(m => (
                <div
                  key={m.id}
                  className="flex items-center justify-between gap-2 p-2 rounded-lg bg-surface dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px]"
                >
                  <span className="min-w-0 break-words">
                    <span className="font-semibold text-slate-900 dark:text-white">{m.name}</span>
                    {m.role && <span className="text-slate-500 dark:text-slate-400"> · {m.role}</span>}
                  </span>
                  <button
                    type="button"
                    onClick={() => setCommittee(prev => prev.filter(x => x.id !== m.id))}
                    aria-label={`Remove ${m.name}`}
                    className="text-slate-400 hover:text-rose-600 transition-colors p-1 shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Steps (when creating; afterwards they are managed on the card) */}
          {!initiative && (
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-3">
              <div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <CheckSquare className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Steps</span>
                </h4>
                <p className="text-[10px] text-slate-400">You can add, edit and check off steps later too.</p>
              </div>
              <div className="bg-slate-50/70 dark:bg-slate-900/40 p-3 rounded-xl border border-slate-200 dark:border-slate-800/80 space-y-2">
                <input
                  type="text"
                  aria-label="Step"
                  value={stepTitle}
                  onChange={e => setStepTitle(e.target.value)}
                  onKeyDown={onEnter(handleAddStep)}
                  placeholder="Step (e.g. Draft the new template)"
                  className={FIELD_CLASS}
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    list="initiative-step-people"
                    aria-label="Person responsible for the step"
                    value={stepOwner}
                    onChange={e => setStepOwner(e.target.value)}
                    onKeyDown={onEnter(handleAddStep)}
                    placeholder="Who's responsible (optional)"
                    className={FIELD_CLASS}
                  />
                  <datalist id="initiative-step-people">
                    {committee.map(m => (
                      <option key={m.id} value={m.name} />
                    ))}
                  </datalist>
                  <DatePicker value={stepDueDate} onChange={setStepDueDate} placeholder="Due MM-DD-YYYY" />
                </div>
                <div className="flex justify-end">
                  <button type="button" onClick={handleAddStep} disabled={!stepTitle.trim()} className={ADD_BUTTON_CLASS}>
                    <Plus className="w-3 h-3" />
                    <span>Add Step</span>
                  </button>
                </div>
                {steps.map(s => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between gap-2 p-2 rounded-lg bg-surface dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px]"
                  >
                    <span className="min-w-0 break-words">
                      <span className="font-semibold text-slate-900 dark:text-white">{s.title}</span>
                      <span className="text-slate-500 dark:text-slate-400">
                        {s.owner && ` · ${s.owner}`}
                        {s.dueDate && ` · Due ${formatDisplayDate(s.dueDate)}`}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setSteps(prev => prev.filter(x => x.id !== s.id))}
                      aria-label={`Remove step ${s.title}`}
                      className="text-slate-400 hover:text-rose-600 transition-colors p-1 shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center justify-end space-x-2.5 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              style={{ backgroundColor: theme.primaryColor }}
              className="text-white hover:opacity-90 font-semibold text-xs px-5 py-2.5 rounded-xl shadow-xs flex items-center space-x-1.5 transition-all active:scale-95"
            >
              <Lightbulb className="w-4 h-4" style={{ color: theme.accentColor }} />
              <span>{initiative ? 'Save Changes' : 'Create Initiative'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
