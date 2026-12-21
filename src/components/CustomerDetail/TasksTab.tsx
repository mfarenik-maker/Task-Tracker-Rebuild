import React, { useState } from 'react';
import { Customer, Task, TaskPriority, ReminderInterval } from '../../types';
import { useApp } from '../../context/AppContext';
import { ConfirmDeleteModal } from '../Modals/ConfirmDeleteModal';
import { DatePicker } from '../Common/DatePicker';
import { NoteEditor } from '../Common/NoteEditor';
import { formatDisplayDate } from '../../utils/dateAndPhoneUtils';
import {
  CheckSquare,
  Plus,
  Mail,
  User,
  Calendar,
  Edit2,
  Trash2,
  CheckCircle2,
  X,
  Bell,
} from 'lucide-react';
import { FormattedText } from '../Common/FormattedText';

interface TasksTabProps {
  customer: Customer;
}

export const TasksTab: React.FC<TasksTabProps> = ({ customer }) => {
  const { tasks, addTask, updateTask, deleteTask, teamMembers, setEmailModalTask, theme } = useApp();

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [addDueDate, setAddDueDate] = useState('');
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const siteTasks = tasks.filter(t => t.customerId === customer.id);
  const customerTeam = teamMembers.filter(m => m.customerId === customer.id);

  const filteredTasks = siteTasks.filter(t => {
    if (filterStatus === 'all') return true;
    if (filterStatus === 'pending') return t.status !== 'completed';
    return t.status === filterStatus;
  });

  const getPriorityBadge = (priority: TaskPriority) => {
    switch (priority) {
      case 'urgent':
        return 'bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border-rose-200 dark:border-rose-800';
      case 'high':
        return 'bg-amber-50 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 border-amber-200 dark:border-amber-800';
      case 'medium':
        return 'bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border-blue-200 dark:border-blue-800';
      default:
        return 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700';
    }
  };

  const toggleTaskStatus = (task: Task) => {
    updateTask({
      ...task,
      status: task.status === 'completed' ? 'todo' : 'completed',
    });
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 gap-3">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Action Tasks & Reminders
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Site coach deliverables with automatic email reminder dispatch at designated intervals
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          style={{ backgroundColor: theme.primaryColor }}
          className="hover:opacity-90 text-white text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center space-x-1 self-start sm:self-auto transition-opacity shadow-2xs"
        >
          <Plus className="w-3.5 h-3.5" style={{ color: theme.accentColor }} />
          <span>Add Task</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex items-center space-x-1.5">
        {(['all', 'pending', 'completed'] as const).map(st => (
          <button
            key={st}
            onClick={() => setFilterStatus(st)}
            style={
              filterStatus === st
                ? { backgroundColor: theme.primaryColor, color: '#ffffff' }
                : undefined
            }
            className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize transition-colors ${
              filterStatus === st
                ? 'shadow-xs'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {st} Tasks
          </button>
        ))}
      </div>

      {/* Task List */}
      {filteredTasks.length > 0 ? (
        <div className="space-y-2.5">
          {filteredTasks.map(t => {
            const isCompleted = t.status === 'completed';

            return (
              <div
                key={t.id}
                className={`border rounded-xl p-3.5 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  isCompleted
                    ? 'bg-slate-50/70 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800'
                    : 'bg-surface dark:bg-surface border-slate-200 dark:border-slate-800 shadow-2xs hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-start space-x-3 flex-1 min-w-0">
                  <button
                    onClick={() => toggleTaskStatus(t)}
                    className={`mt-0.5 w-4.5 h-4.5 rounded border flex items-center justify-center transition-colors shrink-0 ${
                      isCompleted
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'border-slate-300 dark:border-slate-600 hover:border-slate-500 bg-surface dark:bg-slate-800'
                    }`}
                  >
                    {isCompleted && <CheckCircle2 className="w-3.5 h-3.5" />}
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center space-x-2 flex-wrap gap-y-1 mb-1">
                      <span className={`text-[10px] font-bold uppercase px-2 py-0.2 rounded-full border ${getPriorityBadge(t.priority)}`}>
                        {t.priority}
                      </span>

                      {t.emailReminderInterval !== 'none' && (
                        <span className="text-[10px] bg-amber-50 dark:bg-amber-950/50 text-amber-900 dark:text-amber-200 border border-amber-200 dark:border-amber-800 px-2 py-0.2 rounded-full flex items-center gap-1 font-medium">
                          <Bell className="w-2.5 h-2.5 text-amber-600 dark:text-amber-400" />
                          Reminder: {t.emailReminderInterval.replace(/_/g, ' ')}
                        </span>
                      )}

                      {t.reminderStatus === 'sent' && (
                        <span className="text-[10px] bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 px-2 py-0.2 rounded-full font-medium">
                          Sent: {t.reminderSentAt}
                        </span>
                      )}
                    </div>

                    <h4 className={`text-xs sm:text-sm font-bold ${isCompleted ? 'line-through text-slate-400 dark:text-slate-500' : 'text-slate-900 dark:text-white'}`}>
                      {t.title}
                    </h4>

                    {t.notes && (
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 whitespace-pre-wrap break-words">
                        <FormattedText text={t.notes} />
                      </p>
                    )}

                    <div className="flex items-center text-[11px] text-slate-500 dark:text-slate-400 space-x-3 mt-1.5 flex-wrap">
                      <span className="flex items-center gap-1">
                        <User className="w-3 h-3 text-slate-400" />
                        <span>{t.assignee}</span>
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1 font-medium text-slate-700 dark:text-slate-300">
                        <Calendar className="w-3 h-3 text-slate-400" />
                        Due: {formatDisplayDate(t.dueDate)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right: Actions */}
                <div className="flex items-center space-x-1.5 shrink-0 self-end sm:self-center">
                  <button
                    onClick={() => setEmailModalTask(t)}
                    className="bg-amber-50 dark:bg-amber-950/50 hover:bg-amber-100 dark:hover:bg-amber-900/50 text-amber-900 dark:text-amber-200 border border-amber-200 dark:border-amber-800 px-2.5 py-1 rounded-md text-[11px] font-semibold flex items-center space-x-1"
                    title="Send Email Reminder"
                  >
                    <Mail className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                    <span>Send Reminder</span>
                  </button>

                  <button
                    onClick={() => setEditingTask(t)}
                    className="p-1.5 text-slate-500 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 rounded border border-slate-200 dark:border-slate-700"
                    title="Edit Task"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => setTaskToDelete(t)}
                    className="p-1.5 text-slate-400 hover:text-red-700 dark:hover:text-red-400 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 rounded border border-slate-200 dark:border-slate-700 transition-colors"
                    title="Delete Task"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center text-slate-500 dark:text-slate-400 text-xs">
          No tasks found matching this filter.
        </div>
      )}

      {/* Add Task Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-surface dark:bg-surface border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-lg p-6 shadow-xl text-slate-900 dark:text-white text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Add Action Task</h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={e => {
                e.preventDefault();
                const form = e.target as HTMLFormElement;
                const fd = new FormData(form);

                addTask({
                  customerId: customer.id,
                  title: fd.get('title') as string,
                  dueDate: addDueDate || (fd.get('dueDate') as string),
                  priority: fd.get('priority') as TaskPriority,
                  status: 'todo',
                  assignee: fd.get('assignee') as string,
                  notes: fd.get('notes') as string,
                  emailReminderInterval: fd.get('emailReminderInterval') as ReminderInterval,
                  reminderStatus: fd.get('emailReminderInterval') !== 'none' ? 'scheduled' : 'none',
                });
                setAddDueDate('');
                setIsAddModalOpen(false);
              }}
              className="space-y-3.5"
            >
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Task Title *</label>
                <input
                  type="text"
                  name="title"
                  required
                  placeholder="e.g. Confirm datalogger download with Kurt"
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-surface"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Due Date *</label>
                  <DatePicker
                    value={addDueDate}
                    onChange={setAddDueDate}
                    name="dueDate"
                    required
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Priority</label>
                  <select
                    name="priority"
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-surface"
                  >
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                    <option value="low">Low</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Assignee *</label>
                  <input
                    type="text"
                    name="assignee"
                    required
                    placeholder="e.g. Jordan Lee"
                    list="team-assignees-white"
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-surface"
                  />
                  <datalist id="team-assignees-white">
                    {customerTeam.map(m => (
                      <option key={m.id} value={m.name} />
                    ))}
                  </datalist>
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Email Reminder Schedule</label>
                  <select
                    name="emailReminderInterval"
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-surface"
                  >
                    <option value="1_day_before">1 Day Before Due Date</option>
                    <option value="3_days_before">3 Days Before Due Date</option>
                    <option value="1_week_before">1 Week Before Due Date</option>
                    <option value="on_due_date">On Due Date Morning</option>
                    <option value="daily">Daily Until Done</option>
                    <option value="none">No Automated Reminder</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Notes</label>
                <NoteEditor
                  name="notes"
                  rows={2}
                  placeholder="Additional context or links..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-surface"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 px-3 py-1.5 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ backgroundColor: theme.primaryColor }}
                  className="hover:opacity-90 text-white px-4 py-1.5 rounded-lg font-semibold shadow-xs"
                >
                  Create Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Task Modal */}
      {editingTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-surface dark:bg-surface border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-lg p-6 shadow-xl text-slate-900 dark:text-white text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Edit Task</h3>
              <button onClick={() => setEditingTask(null)} className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={e => {
                e.preventDefault();
                updateTask(editingTask);
                setEditingTask(null);
              }}
              className="space-y-3.5"
            >
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Task Title *</label>
                <input
                  type="text"
                  required
                  value={editingTask.title}
                  onChange={e => setEditingTask({ ...editingTask, title: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-surface"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Due Date *</label>
                  <DatePicker
                    value={editingTask.dueDate}
                    onChange={val => setEditingTask({ ...editingTask, dueDate: val })}
                    required
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Priority</label>
                  <select
                    value={editingTask.priority}
                    onChange={e => setEditingTask({ ...editingTask, priority: e.target.value as any })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-surface"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Assignee</label>
                  <input
                    type="text"
                    value={editingTask.assignee}
                    onChange={e => setEditingTask({ ...editingTask, assignee: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-surface"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Email Reminder Schedule</label>
                  <select
                    value={editingTask.emailReminderInterval}
                    onChange={e =>
                      setEditingTask({
                        ...editingTask,
                        emailReminderInterval: e.target.value as ReminderInterval,
                      })
                    }
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-surface"
                  >
                    <option value="1_day_before">1 Day Before Due Date</option>
                    <option value="3_days_before">3 Days Before Due Date</option>
                    <option value="1_week_before">1 Week Before Due Date</option>
                    <option value="on_due_date">On Due Date Morning</option>
                    <option value="daily">Daily Until Done</option>
                    <option value="none">No Automated Reminder</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Notes</label>
                <NoteEditor
                  rows={2}
                  value={editingTask.notes || ''}
                  onChange={e => setEditingTask({ ...editingTask, notes: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-surface"
                />
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    const toDel = editingTask;
                    setEditingTask(null);
                    setTaskToDelete(toDel);
                  }}
                  className="text-rose-600 hover:text-rose-800 hover:bg-rose-50 px-2.5 py-1.5 rounded-lg font-semibold text-xs flex items-center space-x-1 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Task</span>
                </button>
                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => setEditingTask(null)}
                    className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 px-3 py-1.5 rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    style={{ backgroundColor: theme.primaryColor }}
                    className="hover:opacity-90 text-white px-4 py-1.5 rounded-lg font-semibold shadow-xs"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirm Delete Modal */}
      <ConfirmDeleteModal
        isOpen={!!taskToDelete}
        title="Delete Action Task"
        itemName={taskToDelete?.title}
        message="Are you sure you want to delete this action task? It will be removed from this customer's task schedule."
        confirmLabel="Delete Task"
        onConfirm={() => {
          if (taskToDelete) {
            deleteTask(taskToDelete.id);
            setTaskToDelete(null);
          }
        }}
        onCancel={() => setTaskToDelete(null)}
      />
    </div>
  );
};
