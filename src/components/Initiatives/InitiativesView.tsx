import React, { useState } from 'react';
import { ArrowUpDown, Calendar, CheckSquare, Filter, Lightbulb, Plus, Search, Users } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { GoalStatus, ImprovementInitiative } from '../../types';
import { compareDates, formatDisplayDate } from '../../utils/dateAndPhoneUtils';
import { INITIATIVE_CATEGORIES, nextDeadline, progressPercent } from '../../utils/initiatives';
import { ConfirmDeleteModal } from '../Modals/ConfirmDeleteModal';
import { InitiativeCard } from './InitiativeCard';
import { InitiativeModal } from './InitiativeModal';

type SortKey = 'due_asc' | 'due_desc' | 'priority' | 'progress' | 'recent';

const PRIORITY_WEIGHT = { high: 3, medium: 2, low: 1 };

const SORTS: Record<SortKey, (a: ImprovementInitiative, b: ImprovementInitiative) => number> = {
  due_asc: (a, b) => compareDates(a.targetDate, b.targetDate),
  // Undated initiatives stay last in both directions
  due_desc: (a, b) =>
    a.targetDate && b.targetDate ? compareDates(b.targetDate, a.targetDate) : compareDates(a.targetDate, b.targetDate),
  priority: (a, b) => PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority],
  progress: (a, b) => progressPercent(b) - progressPercent(a),
  recent: (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
};

const STATUS_TABS: { id: 'all' | GoalStatus; label: string }[] = [
  { id: 'all', label: 'All Initiatives' },
  { id: 'in_progress', label: 'In Progress' },
  { id: 'completed', label: 'Completed' },
  { id: 'not_started', label: 'Not Started' },
  { id: 'on_hold', label: 'On Hold' },
];

const SELECT_CLASS =
  'bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1 text-slate-700 dark:text-slate-200 text-xs focus:outline-none';

const Metric: React.FC<{ label: string; icon: LucideIcon; iconClass: string; value: string | number; note: string }> = ({
  label,
  icon: Icon,
  iconClass,
  value,
  note,
}) => (
  <div className="bg-surface dark:bg-surface border border-slate-200/90 dark:border-slate-800 rounded-xl p-4 shadow-xs min-w-0">
    <div className="flex items-center justify-between text-slate-400 mb-1.5">
      <span className="text-[11px] font-bold uppercase tracking-wider">{label}</span>
      <Icon className={`w-4 h-4 ${iconClass}`} />
    </div>
    <div className={`${typeof value === 'number' || value.endsWith('%') ? 'text-2xl font-black' : 'text-sm font-bold'} text-slate-900 dark:text-white truncate`}>
      {value}
    </div>
    <p className="text-[10px] text-slate-400 mt-0.5 truncate" title={note}>
      {note}
    </p>
  </div>
);

export const InitiativesView: React.FC = () => {
  const { improvementInitiatives: initiatives, deleteInitiative, theme } = useApp();

  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<'all' | GoalStatus>('all');
  const [category, setCategory] = useState('all');
  const [sortBy, setSortBy] = useState<SortKey>('due_asc');
  const [modal, setModal] = useState<{ initiative: ImprovementInitiative | null } | null>(null);
  const [toDelete, setToDelete] = useState<ImprovementInitiative | null>(null);

  const countOf = (s: 'all' | GoalStatus) =>
    s === 'all' ? initiatives.length : initiatives.filter(i => i.status === s).length;
  const allSteps = initiatives.flatMap(i => i.steps);
  const doneSteps = allSteps.filter(s => s.isCompleted).length;
  const peopleCount = new Set(initiatives.flatMap(i => i.committee.map(m => m.name.trim().toLowerCase()))).size;
  const next = nextDeadline(initiatives);

  const q = query.toLowerCase().trim();
  const visible = initiatives
    .filter(i => status === 'all' || i.status === status)
    .filter(i => category === 'all' || i.category === category)
    .filter(
      i =>
        !q ||
        [
          i.title,
          i.description,
          i.category,
          ...i.committee.flatMap(m => [m.name, m.role]),
          ...i.steps.flatMap(s => [s.title, s.owner, s.notes]),
          ...i.resources.flatMap(r => [r.title, r.url]),
        ].some(text => text?.toLowerCase().includes(q))
    )
    .sort(SORTS[sortBy]);
  const isFiltered = Boolean(q) || status !== 'all' || category !== 'all';

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      <div className="bg-surface dark:bg-surface border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center space-x-2.5">
          <div
            className="p-2.5 rounded-xl shadow-xs transition-colors shrink-0"
            style={{ backgroundColor: theme.primaryColor, color: theme.accentColor }}
          >
            <Lightbulb className="w-5 h-5 stroke-[2.2]" />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
              Continuous Improvement Initiatives
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Track bigger improvement efforts from start to finish: who is on the committee, the steps, and what's due next.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setModal({ initiative: null })}
          style={{ backgroundColor: theme.primaryColor }}
          className="hover:opacity-90 text-white font-bold text-xs py-2.5 px-4 rounded-xl shadow-xs flex items-center space-x-2 transition-all active:scale-95 shrink-0 self-start md:self-auto"
        >
          <Plus className="w-4 h-4 stroke-[3]" style={{ color: theme.accentColor }} />
          <span>New Initiative</span>
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Metric
          label="Initiatives"
          icon={Lightbulb}
          iconClass="text-slate-400"
          value={initiatives.length}
          note={`${countOf('in_progress')} in progress • ${countOf('completed')} finished`}
        />
        <Metric
          label="Step Progress"
          icon={CheckSquare}
          iconClass="text-emerald-500"
          value={`${allSteps.length ? Math.round((doneSteps / allSteps.length) * 100) : 0}%`}
          note={`${doneSteps} of ${allSteps.length} steps done`}
        />
        <Metric
          label="People Involved"
          icon={Users}
          iconClass="text-blue-500"
          value={peopleCount}
          note="Across all committees"
        />
        <Metric
          label="Next Deadline"
          icon={Calendar}
          iconClass="text-amber-500"
          value={next ? formatDisplayDate(next.date) : 'Nothing due'}
          note={next ? next.title : 'No open dates'}
        />
      </div>

      <div className="bg-surface dark:bg-surface border border-slate-200/90 dark:border-slate-800 rounded-2xl p-4 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {STATUS_TABS.map(tab => (
              <button
                key={tab.id}
                type="button"
                aria-pressed={status === tab.id}
                onClick={() => setStatus(tab.id)}
                className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-all flex items-center space-x-1.5 ${
                  status === tab.id
                    ? 'bg-slate-900 text-white dark:bg-[var(--brand-primary)] shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                    status === tab.id
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {countOf(tab.id)}
                </span>
              </button>
            ))}
          </div>
          <div className="relative min-w-[240px] md:w-72">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
            <input
              type="search"
              aria-label="Search initiatives"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search initiatives, people, or steps..."
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl pl-9 pr-3 py-2 text-slate-900 dark:text-white placeholder-slate-400 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
          <label className="flex items-center space-x-2">
            <span className="text-slate-400 font-semibold flex items-center gap-1">
              <Filter className="w-3.5 h-3.5" />
              <span>Category:</span>
            </span>
            <select value={category} onChange={e => setCategory(e.target.value)} className={SELECT_CLASS}>
              <option value="all">All Categories</option>
              {INITIATIVE_CATEGORIES.map(c => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label className="flex items-center space-x-2">
            <span className="text-slate-400 font-semibold flex items-center gap-1">
              <ArrowUpDown className="w-3.5 h-3.5" />
              <span>Sort:</span>
            </span>
            <select value={sortBy} onChange={e => setSortBy(e.target.value as SortKey)} className={SELECT_CLASS}>
              <option value="due_asc">Target Date (Earliest First)</option>
              <option value="due_desc">Target Date (Latest First)</option>
              <option value="priority">Priority (High to Low)</option>
              <option value="progress">Progress (High to Low)</option>
              <option value="recent">Recently Updated</option>
            </select>
          </label>
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="bg-surface dark:bg-surface border border-slate-200/90 dark:border-slate-800 rounded-2xl p-12 text-center shadow-xs">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/40 text-amber-500 border border-amber-200 dark:border-amber-800/60 flex items-center justify-center mx-auto mb-3">
            <Lightbulb className="w-6 h-6 stroke-[2]" />
          </div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">
            {isFiltered ? 'No matching initiatives' : 'No initiatives yet'}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            {isFiltered
              ? 'Try a different search, status, or category.'
              : 'Click "New Initiative" above to add one, then list the people involved and the steps to get there.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {visible.map(i => (
            <InitiativeCard
              key={i.id}
              initiative={i}
              onEdit={initiative => setModal({ initiative })}
              onDelete={setToDelete}
            />
          ))}
        </div>
      )}

      {modal && <InitiativeModal initiative={modal.initiative} onClose={() => setModal(null)} />}
      <ConfirmDeleteModal
        isOpen={Boolean(toDelete)}
        title="Delete Initiative"
        message={`Are you sure you want to permanently delete "${toDelete?.title}"? Its people, steps, and links will also be removed.`}
        itemName={toDelete?.title}
        confirmLabel="Delete Initiative"
        onConfirm={() => {
          if (toDelete) deleteInitiative(toDelete.id);
          setToDelete(null);
        }}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
};
