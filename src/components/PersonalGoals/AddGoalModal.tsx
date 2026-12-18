import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { PersonalGoal, GoalPriority, GoalStatus, GoalResource, GoalTask } from '../../types';
import {
  Target,
  X,
  Plus,
  Trash2,
  Calendar,
  Sparkles,
  Link2,
  CheckSquare,
  Globe,
  Tag,
  AlertCircle,
} from 'lucide-react';
import { DatePicker } from '../Common/DatePicker';
import { NoteEditor } from '../Common/NoteEditor';
import { toMMDDYYYY, formatDisplayDate } from '../../utils/dateAndPhoneUtils';

interface AddGoalModalProps {
  isOpen: boolean;
  onClose: () => void;
  goalToEdit?: PersonalGoal | null;
}

export const GOAL_CATEGORIES = [
  'Professional Certification',
  'Technical Skills & Modeling',
  'Coaching Delivery & Facilitation',
  'Energy Technology Mastery',
  'Productivity & Tooling',
  'Leadership & Personal Growth',
  'Other',
];

export const AddGoalModal: React.FC<AddGoalModalProps> = ({
  isOpen,
  onClose,
  goalToEdit,
}) => {
  const { addPersonalGoal, updatePersonalGoal, theme } = useApp();

  const isEditing = Boolean(goalToEdit);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [category, setCategory] = useState(GOAL_CATEGORIES[0]);
  const [customCategory, setCustomCategory] = useState('');
  const [priority, setPriority] = useState<GoalPriority>('medium');
  const [status, setStatus] = useState<GoalStatus>('not_started');

  // Initial links & tasks when creating
  const [initialResources, setInitialResources] = useState<
    { title: string; url: string; notes?: string }[]
  >([]);
  const [newResTitle, setNewResTitle] = useState('');
  const [newResUrl, setNewResUrl] = useState('');

  const [initialTasks, setInitialTasks] = useState<
    { title: string; dueDate?: string }[]
  >([]);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDueDate, setNewTaskDueDate] = useState('');

  const [error, setError] = useState('');

  useEffect(() => {
    if (goalToEdit) {
      setTitle(goalToEdit.title);
      setDescription(goalToEdit.description || '');
      setTargetDate(toMMDDYYYY(goalToEdit.targetDate));
      if (GOAL_CATEGORIES.includes(goalToEdit.category)) {
        setCategory(goalToEdit.category);
        setCustomCategory('');
      } else {
        setCategory('Other');
        setCustomCategory(goalToEdit.category);
      }
      setPriority(goalToEdit.priority);
      setStatus(goalToEdit.status);
    } else {
      // Default new goal: due in 60 days
      const d = new Date();
      d.setDate(d.getDate() + 60);
      const defaultDateStr = toMMDDYYYY(d);

      setTitle('');
      setDescription('');
      setTargetDate(defaultDateStr);
      setCategory(GOAL_CATEGORIES[0]);
      setCustomCategory('');
      setPriority('medium');
      setStatus('not_started');
      setInitialResources([]);
      setInitialTasks([]);
      setNewResTitle('');
      setNewResUrl('');
      setNewTaskTitle('');
      setNewTaskDueDate('');
    }
    setError('');
  }, [goalToEdit, isOpen]);

  if (!isOpen) return null;

  const handleAddInitialResource = () => {
    if (!newResTitle.trim() || !newResUrl.trim()) return;
    let formattedUrl = newResUrl.trim();
    if (!formattedUrl.startsWith('http://') && !formattedUrl.startsWith('https://')) {
      formattedUrl = `https://${formattedUrl}`;
    }
    setInitialResources(prev => [
      ...prev,
      { title: newResTitle.trim(), url: formattedUrl },
    ]);
    setNewResTitle('');
    setNewResUrl('');
  };

  const handleRemoveInitialResource = (index: number) => {
    setInitialResources(prev => prev.filter((_, i) => i !== index));
  };

  const handleAddInitialTask = () => {
    if (!newTaskTitle.trim()) return;
    setInitialTasks(prev => [
      ...prev,
      { title: newTaskTitle.trim(), dueDate: newTaskDueDate || undefined },
    ]);
    setNewTaskTitle('');
    setNewTaskDueDate('');
  };

  const handleRemoveInitialTask = (index: number) => {
    setInitialTasks(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Goal title is required.');
      return;
    }
    if (!targetDate) {
      setError('Target due date is required.');
      return;
    }

    const finalCategory =
      category === 'Other' && customCategory.trim()
        ? customCategory.trim()
        : category;

    if (isEditing && goalToEdit) {
      updatePersonalGoal({
        ...goalToEdit,
        title: title.trim(),
        description: description.trim(),
        targetDate,
        category: finalCategory,
        priority,
        status,
        updatedAt: new Date().toISOString(),
        completedAt:
          status === 'completed'
            ? goalToEdit.completedAt || new Date().toISOString()
            : undefined,
      });
    } else {
      addPersonalGoal({
        title: title.trim(),
        description: description.trim(),
        targetDate,
        category: finalCategory,
        priority,
        status,
        resources: initialResources,
        tasks: initialTasks.map(t => ({
          title: t.title,
          isCompleted: false,
          dueDate: t.dueDate,
        })),
      });
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-150">
      <div className="bg-surface dark:bg-surface border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden text-xs my-8 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 shrink-0">
          <div className="flex items-center space-x-2.5">
            <div
              className="p-2 rounded-xl text-white shadow-xs"
              style={{ backgroundColor: theme.primaryColor }}
            >
              <Target className="w-5 h-5" style={{ color: theme.accentColor }} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {isEditing ? 'Edit Personal Goal' : 'Create New Personal Goal'}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Track personal energy management milestones, certifications, resources & checklists
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors p-1 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body - Scrollable */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto flex-1 scrollbar-thin">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Goal Title */}
          <div>
            <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
              Overall Goal Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={e => {
                setTitle(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g. CMVP Recertification & Advanced Multi-Variable Modeling"
              className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-xs font-semibold"
            />
          </div>

          {/* Target Due Date, Category, Priority in a Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                Target Due Date *
              </label>
              <DatePicker
                value={targetDate}
                onChange={val => {
                  setTargetDate(val);
                  if (error) setError('');
                }}
                required
                placeholder="MM-DD-YYYY or MM-DD-YYYY to MM-DD-YYYY"
              />
            </div>

            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-xs font-medium"
              >
                {GOAL_CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                Priority
              </label>
              <select
                value={priority}
                onChange={e => setPriority(e.target.value as GoalPriority)}
                className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-xs font-medium"
              >
                <option value="high">High Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="low">Low Priority</option>
              </select>
            </div>
          </div>

          {/* Custom category input if Other is selected */}
          {category === 'Other' && (
            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                Custom Category Name
              </label>
              <input
                type="text"
                value={customCategory}
                onChange={e => setCustomCategory(e.target.value)}
                placeholder="e.g. Utility Incentive Program Policy"
                className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-xs"
              />
            </div>
          )}

          {/* Status selector (especially when editing) */}
          {isEditing && (
            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                Current Status
              </label>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { id: 'not_started', label: 'Not Started', color: 'slate' },
                  { id: 'in_progress', label: 'In Progress', color: 'blue' },
                  { id: 'completed', label: 'Completed', color: 'emerald' },
                  { id: 'on_hold', label: 'On Hold', color: 'amber' },
                ].map(st => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setStatus(st.id as GoalStatus)}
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
          )}

          {/* Detailed Description */}
          <div>
            <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
              Goal Overview & Success Criteria
            </label>
            <NoteEditor
              rows={3}
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Describe the milestone objective, expected impact on your coaching practice, deliverables, or criteria for completion..."
              className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-xs"
            />
          </div>

          {/* Initial Links & Resources Section (shown when creating) */}
          {!isEditing && (
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Link2 className="w-3.5 h-3.5 text-blue-500" />
                    <span>External Resource Links</span>
                  </h4>
                  <p className="text-[10px] text-slate-400">
                    Add reference web pages, documentation, SharePoint folders, or study materials
                  </p>
                </div>
              </div>

              {/* Resource input row */}
              <div className="bg-slate-50/70 dark:bg-slate-900/40 p-3 rounded-xl border border-slate-200 dark:border-slate-800/80 space-y-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={newResTitle}
                    onChange={e => setNewResTitle(e.target.value)}
                    placeholder="Link Title (e.g. EVO CMVP Portal)"
                    className="bg-surface dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none"
                  />
                  <input
                    type="text"
                    value={newResUrl}
                    onChange={e => setNewResUrl(e.target.value)}
                    placeholder="URL (https://...)"
                    className="bg-surface dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none"
                  />
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleAddInitialResource}
                    disabled={!newResTitle.trim() || !newResUrl.trim()}
                    className="px-3 py-1 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold rounded-lg text-[11px] hover:bg-slate-300 dark:hover:bg-slate-600 disabled:opacity-40 transition-colors flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Attach Link</span>
                  </button>
                </div>

                {initialResources.length > 0 && (
                  <div className="mt-2 space-y-1.5 pt-2 border-t border-slate-200 dark:border-slate-800">
                    {initialResources.map((res, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between p-2 rounded-lg bg-surface dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px]"
                      >
                        <div className="flex items-center space-x-2 truncate">
                          <Globe className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                          <span className="font-semibold text-slate-900 dark:text-white truncate">
                            {res.title}
                          </span>
                          <span className="text-slate-400 truncate max-w-xs text-[10px]">
                            ({res.url})
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveInitialResource(idx)}
                          className="text-slate-400 hover:text-rose-600 transition-colors p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Initial Action Tasks Section (shown when creating) */}
          {!isEditing && (
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <CheckSquare className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Goal Action Tasks Checklist</span>
                  </h4>
                  <p className="text-[10px] text-slate-400">
                    Break this goal down into actionable milestone checklist items
                  </p>
                </div>
              </div>

              {/* Task input row */}
              <div className="bg-slate-50/70 dark:bg-slate-900/40 p-3 rounded-xl border border-slate-200 dark:border-slate-800/80 space-y-2">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div className="sm:col-span-2">
                    <input
                      type="text"
                      value={newTaskTitle}
                      onChange={e => setNewTaskTitle(e.target.value)}
                      placeholder="Task action item (e.g. Read chapter 2 on CUSUM models)"
                      className="w-full bg-surface dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <DatePicker
                      value={newTaskDueDate}
                      onChange={setNewTaskDueDate}
                      placeholder="MM-DD-YYYY"
                    />
                  </div>
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleAddInitialTask}
                    disabled={!newTaskTitle.trim()}
                    className="px-3 py-1 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold rounded-lg text-[11px] hover:bg-slate-300 dark:hover:bg-slate-600 disabled:opacity-40 transition-colors flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Add Task</span>
                  </button>
                </div>

                {initialTasks.length > 0 && (
                  <div className="mt-2 space-y-1.5 pt-2 border-t border-slate-200 dark:border-slate-800">
                    {initialTasks.map((tsk, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between p-2 rounded-lg bg-surface dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px]"
                      >
                        <div className="flex items-center space-x-2 truncate">
                          <span className="w-4 h-4 rounded border border-slate-300 dark:border-slate-600 flex items-center justify-center shrink-0 text-slate-400">
                            •
                          </span>
                          <span className="font-semibold text-slate-900 dark:text-white truncate">
                            {tsk.title}
                          </span>
                          {tsk.dueDate && (
                            <span className="text-slate-400 text-[10px] shrink-0">
                              (Due {formatDisplayDate(tsk.dueDate)})
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveInitialTask(idx)}
                          className="text-slate-400 hover:text-rose-600 transition-colors p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Footer Actions */}
          <div className="flex items-center justify-end space-x-2.5 pt-4 border-t border-slate-100 dark:border-slate-800 shrink-0">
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
              <Target className="w-4 h-4" style={{ color: theme.accentColor }} />
              <span>{isEditing ? 'Save Goal Changes' : 'Create Personal Goal'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
