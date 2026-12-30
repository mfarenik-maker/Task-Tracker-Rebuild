import React, { useState } from 'react';
import { CheckSquare, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ImprovementInitiative, InitiativeStep } from '../../types';
import { toMMDDYYYY } from '../../utils/dateAndPhoneUtils';
import { newInitiativeId, saveStep } from '../../utils/initiatives';
import { DatePicker } from '../Common/DatePicker';
import { NoteEditor } from '../Common/NoteEditor';
import { FIELD_CLASS, LABEL_CLASS } from './InitiativeModal';

interface StepModalProps {
  initiative: ImprovementInitiative;
  /** The step to edit, or null to add one */
  step: InitiativeStep | null;
  onClose: () => void;
}

/** Mounted only while open, so its fields always start from the current step. */
export const StepModal: React.FC<StepModalProps> = ({ initiative, step, onClose }) => {
  const { updateInitiative, theme } = useApp();
  const [title, setTitle] = useState(step?.title ?? '');
  const [owner, setOwner] = useState(step?.owner ?? '');
  const [dueDate, setDueDate] = useState(toMMDDYYYY(step?.dueDate));
  const [notes, setNotes] = useState(step?.notes ?? '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const base = step ?? { id: newInitiativeId('istep'), isCompleted: false };
    updateInitiative(initiative.id, current =>
      saveStep(current, {
        ...base,
        title: title.trim(),
        owner: owner.trim() || undefined,
        dueDate: dueDate || undefined,
        notes: notes.trim() || undefined,
      })
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="step-modal-title"
        className="bg-surface dark:bg-surface border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden text-xs"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
          <div className="flex items-center space-x-2.5 min-w-0">
            <div className="p-2 rounded-xl text-white shadow-xs" style={{ backgroundColor: theme.primaryColor }}>
              <CheckSquare className="w-4 h-4" style={{ color: theme.accentColor }} />
            </div>
            <div className="min-w-0">
              <h3 id="step-modal-title" className="text-sm font-bold text-slate-900 dark:text-white">
                {step ? 'Edit Step' : 'Add Step'}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">Initiative: {initiative.title}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors p-1 rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label htmlFor="step-title" className={LABEL_CLASS}>
              Step *
            </label>
            <input
              id="step-title"
              type="text"
              required
              autoFocus
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="e.g. Share the draft with the committee"
              className={`${FIELD_CLASS} font-medium`}
            />
          </div>
          <div>
            <label htmlFor="step-owner" className={LABEL_CLASS}>
              Who's Responsible (Optional)
            </label>
            <input
              id="step-owner"
              type="text"
              list="step-people"
              value={owner}
              onChange={e => setOwner(e.target.value)}
              placeholder="Name"
              className={FIELD_CLASS}
            />
            <datalist id="step-people">
              {initiative.committee.map(m => (
                <option key={m.id} value={m.name} />
              ))}
            </datalist>
          </div>
          <div>
            <label className={LABEL_CLASS}>Due Date (Optional)</label>
            <DatePicker value={dueDate} onChange={setDueDate} placeholder="MM-DD-YYYY" />
          </div>
          <div>
            <label className={LABEL_CLASS}>Notes (Optional)</label>
            <NoteEditor
              rows={3}
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Decisions, open questions, or reminders..."
              className={FIELD_CLASS}
            />
          </div>
          <div className="flex items-center justify-end space-x-2 pt-3 border-t border-slate-100 dark:border-slate-800">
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
              className="text-white hover:opacity-90 font-semibold text-xs px-4 py-2 rounded-xl shadow-xs transition-all"
            >
              {step ? 'Save Step' : 'Add Step'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
