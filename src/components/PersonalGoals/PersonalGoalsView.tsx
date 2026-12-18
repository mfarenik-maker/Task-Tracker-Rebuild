import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { PersonalGoal, GoalStatus } from '../../types';
import { GoalCard } from './GoalCard';
import { AddGoalModal, GOAL_CATEGORIES } from './AddGoalModal';
import { ConfirmDeleteModal } from '../Modals/ConfirmDeleteModal';
import {
  Target,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Sparkles,
  Link2,
  CheckSquare,
  AlertCircle,
  Calendar,
  Layers,
  BarChart3,
  ListFilter,
  ArrowUpDown,
} from 'lucide-react';
import { formatDisplayDate, compareDates } from '../../utils/dateAndPhoneUtils';

export const PersonalGoalsView: React.FC = () => {
  const { personalGoals, deletePersonalGoal, theme } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'due_asc' | 'due_desc' | 'priority' | 'progress' | 'recent'>('due_asc');

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [goalToEdit, setGoalToEdit] = useState<PersonalGoal | null>(null);
  const [goalToDelete, setGoalToDelete] = useState<PersonalGoal | null>(null);

  // Overall Statistics
  const totalGoals = personalGoals.length;
  const inProgressGoals = personalGoals.filter(g => g.status === 'in_progress').length;
  const completedGoals = personalGoals.filter(g => g.status === 'completed').length;
  const notStartedGoals = personalGoals.filter(g => g.status === 'not_started').length;
  const onHoldGoals = personalGoals.filter(g => g.status === 'on_hold').length;

  const allTasksCount = personalGoals.reduce((sum, g) => sum + g.tasks.length, 0);
  const allCompletedTasksCount = personalGoals.reduce(
    (sum, g) => sum + g.tasks.filter(t => t.isCompleted).length,
    0
  );
  const overallTaskPercent =
    allTasksCount > 0 ? Math.round((allCompletedTasksCount / allTasksCount) * 100) : 0;

  const allResourcesCount = personalGoals.reduce((sum, g) => sum + g.resources.length, 0);

  // Find next upcoming due goal
  const upcomingGoals = personalGoals
    .filter(g => g.status !== 'completed' && g.targetDate)
    .sort((a, b) => compareDates(a.targetDate, b.targetDate));
  const nextTargetGoal = upcomingGoals[0];

  // Filtering
  const filteredGoals = personalGoals.filter(g => {
    const matchesStatus =
      selectedStatus === 'all'
        ? true
        : selectedStatus === 'active'
        ? g.status === 'in_progress' || g.status === 'not_started'
        : g.status === selectedStatus;

    const matchesCategory =
      selectedCategory === 'all' ? true : g.category === selectedCategory;

    const query = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !query ||
      g.title.toLowerCase().includes(query) ||
      g.description?.toLowerCase().includes(query) ||
      g.category.toLowerCase().includes(query) ||
      g.resources.some(r => r.title.toLowerCase().includes(query) || r.url.toLowerCase().includes(query)) ||
      g.tasks.some(t => t.title.toLowerCase().includes(query));

    return matchesStatus && matchesCategory && matchesSearch;
  });

  // Sorting
  const sortedGoals = [...filteredGoals].sort((a, b) => {
    if (sortBy === 'due_asc') {
      return compareDates(a.targetDate, b.targetDate);
    }
    if (sortBy === 'due_desc') {
      return compareDates(b.targetDate, a.targetDate);
    }
    if (sortBy === 'priority') {
      const pWeights = { high: 3, medium: 2, low: 1 };
      return (pWeights[b.priority] || 0) - (pWeights[a.priority] || 0);
    }
    if (sortBy === 'progress') {
      const getP = (g: PersonalGoal) => {
        if (g.status === 'completed') return 100;
        if (g.tasks.length === 0) return 0;
        return Math.round((g.tasks.filter(t => t.isCompleted).length / g.tasks.length) * 100);
      };
      return getP(b) - getP(a);
    }
    // recent
    return new Date(b.updatedAt || b.createdAt).getTime() - new Date(a.updatedAt || a.createdAt).getTime();
  });

  const handleOpenEdit = (goal: PersonalGoal) => {
    setGoalToEdit(goal);
    setIsAddModalOpen(true);
  };

  const handleConfirmDelete = () => {
    if (goalToDelete) {
      deletePersonalGoal(goalToDelete.id);
      setGoalToDelete(null);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      {/* Top Banner & Header */}
      <div className="bg-surface dark:bg-surface border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2.5">
            <div
              className="p-2.5 rounded-xl shadow-xs transition-colors shrink-0"
              style={{ backgroundColor: theme.primaryColor, color: theme.accentColor }}
            >
              <Target className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
                Personal Goals & Development Tracker
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Log coach milestones with target due dates, attach external learning resources, and track action checklists — completely separate from customer cohorts.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-3 shrink-0">
          <button
            onClick={() => {
              setGoalToEdit(null);
              setIsAddModalOpen(true);
            }}
            style={{ backgroundColor: theme.primaryColor }}
            className="hover:opacity-90 text-white font-bold text-xs py-2.5 px-4 rounded-xl shadow-xs flex items-center space-x-2 transition-all active:scale-95"
          >
            <Plus className="w-4 h-4 stroke-[3]" style={{ color: theme.accentColor }} />
            <span>New Personal Goal</span>
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {/* Total Goals Card */}
        <div className="bg-surface dark:bg-surface border border-slate-200/90 dark:border-slate-800 rounded-xl p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-400 mb-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider">Total Goals</span>
            <Target className="w-4 h-4 text-slate-400" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">
            {totalGoals}
          </div>
          <p className="text-[10px] text-slate-400 mt-0.5">
            {inProgressGoals} active in progress • {completedGoals} finished
          </p>
        </div>

        {/* Task Completion Rate Card */}
        <div className="bg-surface dark:bg-surface border border-slate-200/90 dark:border-slate-800 rounded-xl p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-400 mb-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider">Task Progress</span>
            <CheckSquare className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">
            {overallTaskPercent}%
          </div>
          <p className="text-[10px] text-slate-400 mt-0.5">
            {allCompletedTasksCount} of {allTasksCount} checklist tasks done
          </p>
        </div>

        {/* External Resources Card */}
        <div className="bg-surface dark:bg-surface border border-slate-200/90 dark:border-slate-800 rounded-xl p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-400 mb-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider">Resources Linked</span>
            <Link2 className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">
            {allResourcesCount}
          </div>
          <p className="text-[10px] text-slate-400 mt-0.5">
            Reference guides, portals & study tools
          </p>
        </div>

        {/* Next Target Due Date Card */}
        <div className="bg-surface dark:bg-surface border border-slate-200/90 dark:border-slate-800 rounded-xl p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-400 mb-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider">Next Deadline</span>
            <Calendar className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
            {nextTargetGoal ? formatDisplayDate(nextTargetGoal.targetDate) : 'No pending goals'}
          </div>
          <p className="text-[10px] text-slate-400 truncate mt-0.5">
            {nextTargetGoal ? nextTargetGoal.title : 'All targets completed!'}
          </p>
        </div>
      </div>

      {/* Filter, Search & Sort Bar */}
      <div className="bg-surface dark:bg-surface border border-slate-200/90 dark:border-slate-800 rounded-2xl p-4 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Status Tabs */}
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'all', label: 'All Goals', count: totalGoals },
              { id: 'in_progress', label: 'In Progress', count: inProgressGoals },
              { id: 'completed', label: 'Completed', count: completedGoals },
              { id: 'not_started', label: 'Not Started', count: notStartedGoals },
              { id: 'on_hold', label: 'On Hold', count: onHoldGoals },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setSelectedStatus(tab.id)}
                className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-all flex items-center space-x-1.5 ${
                  selectedStatus === tab.id
                    ? 'bg-slate-900 text-white dark:bg-surface dark:text-slate-900 shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                    selectedStatus === tab.id
                      ? 'bg-surface/20 text-white dark:bg-slate-900/20 dark:text-slate-900'
                      : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          {/* Search input */}
          <div className="relative min-w-[240px] md:w-72">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search goals, links, or tasks..."
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl pl-9 pr-3 py-2 text-slate-900 dark:text-white placeholder-slate-400 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 text-xs font-bold"
              >
                ×
              </button>
            )}
          </div>
        </div>

        {/* Secondary Category & Sort Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
          <div className="flex items-center space-x-2">
            <span className="text-slate-400 font-semibold flex items-center gap-1">
              <Filter className="w-3.5 h-3.5" />
              <span>Category:</span>
            </span>
            <select
              value={selectedCategory}
              onChange={e => setSelectedCategory(e.target.value)}
              className="bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1 text-slate-700 dark:text-slate-200 text-xs focus:outline-none"
            >
              <option value="all">All Categories</option>
              {GOAL_CATEGORIES.map(c => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-slate-400 font-semibold flex items-center gap-1">
              <ArrowUpDown className="w-3.5 h-3.5" />
              <span>Sort:</span>
            </span>
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value as any)}
              className="bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1 text-slate-700 dark:text-slate-200 text-xs focus:outline-none"
            >
              <option value="due_asc">Target Due Date (Earliest First)</option>
              <option value="due_desc">Target Due Date (Latest First)</option>
              <option value="priority">Priority (High to Low)</option>
              <option value="progress">Progress (High to Low)</option>
              <option value="recent">Recently Updated</option>
            </select>
          </div>
        </div>
      </div>

      {/* Goal Cards Grid */}
      {sortedGoals.length === 0 ? (
        <div className="bg-surface dark:bg-surface border border-slate-200/90 dark:border-slate-800 rounded-2xl p-12 text-center shadow-xs">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/40 text-amber-500 border border-amber-200 dark:border-amber-800/60 flex items-center justify-center mx-auto mb-3">
            <Target className="w-6 h-6 stroke-[2]" />
          </div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">
            {searchQuery || selectedStatus !== 'all' || selectedCategory !== 'all'
              ? 'No matching personal goals found'
              : 'No personal goals logged yet'}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto mb-5">
            {searchQuery || selectedStatus !== 'all' || selectedCategory !== 'all'
              ? 'Try adjusting your search keywords, status filters, or category selection.'
              : 'Set your first professional development goal, link reference materials, and list action checklist tasks.'}
          </p>
          <button
            onClick={() => {
              setGoalToEdit(null);
              setIsAddModalOpen(true);
            }}
            style={{ backgroundColor: theme.primaryColor }}
            className="hover:opacity-90 text-white font-bold text-xs py-2 px-4 rounded-xl shadow-xs inline-flex items-center space-x-1.5 transition-all"
          >
            <Plus className="w-3.5 h-3.5" style={{ color: theme.accentColor }} />
            <span>Create Personal Goal</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {sortedGoals.map(goal => (
            <GoalCard
              key={goal.id}
              goal={goal}
              onEdit={handleOpenEdit}
              onDelete={g => setGoalToDelete(g)}
            />
          ))}
        </div>
      )}

      {/* Modals */}
      <AddGoalModal
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setGoalToEdit(null);
        }}
        goalToEdit={goalToEdit}
      />

      <ConfirmDeleteModal
        isOpen={Boolean(goalToDelete)}
        title="Delete Personal Goal"
        message={`Are you sure you want to permanently delete "${goalToDelete?.title}"? All associated external resource links and checklist tasks will also be removed.`}
        itemName={goalToDelete?.title}
        confirmLabel="Delete Goal"
        onConfirm={handleConfirmDelete}
        onCancel={() => setGoalToDelete(null)}
      />
    </div>
  );
};
