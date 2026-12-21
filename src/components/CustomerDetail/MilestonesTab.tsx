import React, { useState } from 'react';
import { Customer, ProgramElement, ElementType } from '../../types';
import { useApp } from '../../context/AppContext';
import { ConfirmDeleteModal } from '../Modals/ConfirmDeleteModal';
import { DatePicker } from '../Common/DatePicker';
import { NoteEditor } from '../Common/NoteEditor';
import { formatDisplayDate } from '../../utils/dateAndPhoneUtils';
import {
  Calendar,
  CheckCircle2,
  Clock,
  AlertCircle,
  Plus,
  Edit2,
  Trash2,
  Check,
  X,
} from 'lucide-react';
import { FormattedText } from '../Common/FormattedText';

interface MilestonesTabProps {
  customer: Customer;
  /** Open the edit form for this milestone straight away (when clicked in the progress box). */
  initialEditElementId?: string | null;
}

export const MilestonesTab: React.FC<MilestonesTabProps> = ({ customer, initialEditElementId }) => {
  const { programElements, updateProgramElement, addProgramElement, deleteProgramElement, theme } = useApp();

  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [addDateOrRange, setAddDateOrRange] = useState('');
  const [editingElement, setEditingElement] = useState<ProgramElement | null>(
    () => (initialEditElementId && programElements.find(pe => pe.id === initialEditElementId)) || null
  );
  const [elementToDelete, setElementToDelete] = useState<ProgramElement | null>(null);

  const siteElements = programElements
    .filter(pe => pe.customerId === customer.id)
    .sort((a, b) => a.order - b.order);

  const filteredElements = siteElements.filter(pe => {
    if (statusFilter === 'all') return true;
    return pe.status === statusFilter;
  });

  const completedCount = siteElements.filter(pe => pe.status === 'completed').length;
  const progressPercent = siteElements.length > 0 ? Math.round((completedCount / siteElements.length) * 100) : 0;

  const getElementTypeBadge = (type: ElementType) => {
    switch (type) {
      case 'workshop':
        return { label: 'Cohort Workshop', color: 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800' };
      case 'treasure_hunt':
        return { label: 'Treasure Hunt / Kaizen', color: 'bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800' };
      case 'milestone':
        return { label: 'Core Milestone', color: 'bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800' };
      case 'mv':
        return { label: 'M&V Model Review', color: 'bg-teal-50 dark:bg-teal-950/50 text-teal-800 dark:text-teal-300 border-teal-200 dark:border-teal-800' };
      case 'review':
        return { label: 'Sponsor Review', color: 'bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800' };
      default:
        return { label: 'Program Event', color: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700' };
    }
  };

  const toggleComplete = (element: ProgramElement) => {
    updateProgramElement({
      ...element,
      status: element.status === 'completed' ? 'in_progress' : 'completed',
    });
  };

  return (
    <div className="space-y-5 text-slate-800 dark:text-slate-100 transition-colors">
      {/* Header & Progress */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 gap-3">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            {customer.program} Mandatory Cohort Milestones
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Prepopulated from standard SEM curriculum template • Track completion deadlines
          </p>
        </div>

        <div className="flex items-center space-x-3 bg-slate-50 dark:bg-slate-800/80 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700">
          <div className="w-28">
            <div className="flex justify-between text-[11px] text-slate-600 dark:text-slate-300 mb-1">
              <span>Progress</span>
              <strong className="text-slate-900 dark:text-white">{progressPercent}%</strong>
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-1.5 overflow-hidden">
              <div
                className="h-1.5 rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%`, backgroundColor: theme.accentColor }}
              />
            </div>
          </div>
          <div className="text-right text-xs font-bold text-slate-900 dark:text-white pl-2 border-l border-slate-200 dark:border-slate-700">
            {completedCount}/{siteElements.length}
          </div>
        </div>
      </div>

      {/* Filter and Add */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center space-x-1.5">
          {(['all', 'upcoming', 'in_progress', 'completed'] as const).map(st => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              style={
                statusFilter === st
                  ? { backgroundColor: theme.primaryColor, color: '#ffffff' }
                  : undefined
              }
              className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize transition-colors ${
                statusFilter === st
                  ? 'shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {st.replace('_', ' ')}
            </button>
          ))}
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          style={{ backgroundColor: theme.primaryColor }}
          className="hover:opacity-90 text-white text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center space-x-1 self-start sm:self-auto shadow-xs transition-opacity"
        >
          <Plus className="w-3.5 h-3.5" style={{ color: theme.accentColor }} />
          <span>Add Custom Milestone</span>
        </button>
      </div>

      {/* Timeline Elements */}
      <div className="space-y-2.5">
        {filteredElements.map(el => {
          const typeBadge = getElementTypeBadge(el.type);
          const isDone = el.status === 'completed';

          return (
            <div
              key={el.id}
              className={`border rounded-xl p-3.5 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                isDone
                  ? 'bg-slate-50/70 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800'
                  : 'bg-surface dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-2xs hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-2 flex-wrap gap-y-1 mb-1">
                  <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500">#{el.order}</span>
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${typeBadge.color}`}>
                    {typeBadge.label}
                  </span>
                  {el.isMandatory && (
                    <span
                      style={{ backgroundColor: `${theme.accentColor}18`, borderColor: `${theme.accentColor}40`, color: theme.mode === 'dark' ? theme.accentColor : '#78350f' }}
                      className="text-[10px] border px-1.5 py-0.2 rounded font-semibold"
                    >
                      Mandatory
                    </span>
                  )}
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1 font-mono">
                    <Calendar className="w-3 h-3 text-slate-400" />
                    {formatDisplayDate(el.dateOrRange)}
                  </span>
                </div>

                <h4 className={`text-xs sm:text-sm font-bold text-slate-900 dark:text-white ${isDone ? 'line-through text-slate-400 dark:text-slate-500' : ''}`}>
                  {el.name}
                </h4>

                {el.notes && (
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 whitespace-pre-wrap break-words">
                    <FormattedText text={el.notes} />
                  </p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center space-x-2 shrink-0 self-end sm:self-center">
                <button
                  onClick={() => toggleComplete(el)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center space-x-1 border transition-colors ${
                    isDone
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 border-emerald-300 dark:border-emerald-700'
                      : 'bg-surface dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700'
                  }`}
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{isDone ? 'Completed' : 'Mark Done'}</span>
                </button>

                <button
                  onClick={() => setEditingElement(el)}
                  className="p-1.5 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 rounded border border-slate-200 dark:border-slate-700"
                  title="Edit"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={() => setElementToDelete(el)}
                  className="p-1.5 text-slate-400 hover:text-red-700 dark:hover:text-red-400 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 rounded border border-slate-200 dark:border-slate-700 transition-colors"
                  title="Delete Milestone"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Custom Milestone Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-surface border border-slate-200 rounded-2xl w-full max-w-lg p-6 shadow-xl text-slate-900 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="text-base font-bold text-slate-900">Add Site Milestone or Workshop</h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={e => {
                e.preventDefault();
                const form = e.target as HTMLFormElement;
                const fd = new FormData(form);

                addProgramElement({
                  customerId: customer.id,
                  name: fd.get('name') as string,
                  type: fd.get('type') as ElementType,
                  dateOrRange: addDateOrRange || (fd.get('dateOrRange') as string),
                  status: fd.get('status') as ProgramElement['status'],
                  notes: fd.get('notes') as string,
                  isMandatory: fd.get('isMandatory') === 'true',
                  order: siteElements.length + 1,
                });
                setAddDateOrRange('');
                setIsAddModalOpen(false);
              }}
              className="space-y-3.5"
            >
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Element Name *</label>
                <input
                  type="text"
                  name="name"
                  required
                  placeholder="e.g. Ultrasonic Compressed Air Survey"
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-surface"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Element Type</label>
                  <select
                    name="type"
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-surface"
                  >
                    <option value="milestone">Core Milestone</option>
                    <option value="workshop">Cohort Workshop</option>
                    <option value="treasure_hunt">Treasure Hunt / Kaizen</option>
                    <option value="mv">M&V Review</option>
                    <option value="review">Sponsor Review</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Status</label>
                  <select
                    name="status"
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-surface"
                  >
                    <option value="upcoming">Upcoming</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Date or Date Range *</label>
                  <DatePicker
                    value={addDateOrRange}
                    onChange={setAddDateOrRange}
                    name="dateOrRange"
                    required
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Mandatory Element?</label>
                  <select
                    name="isMandatory"
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-surface"
                  >
                    <option value="true">Yes, Mandatory</option>
                    <option value="false">No, Recommended</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Notes & Scope</label>
                <NoteEditor
                  name="notes"
                  rows={2}
                  placeholder="Objectives, deliverables, handouts..."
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
                  Add Milestone
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Milestone Modal */}
      {editingElement && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-surface dark:bg-surface border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-lg p-6 shadow-xl text-slate-900 dark:text-white text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Edit Program Element</h3>
              <button onClick={() => setEditingElement(null)} className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={e => {
                e.preventDefault();
                updateProgramElement(editingElement);
                setEditingElement(null);
              }}
              className="space-y-3.5"
            >
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Element Name *</label>
                <input
                  type="text"
                  required
                  value={editingElement.name}
                  onChange={e => setEditingElement({ ...editingElement, name: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-surface"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Type</label>
                  <select
                    value={editingElement.type}
                    onChange={e => setEditingElement({ ...editingElement, type: e.target.value as ElementType })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-surface"
                  >
                    <option value="milestone">Core Milestone</option>
                    <option value="workshop">Cohort Workshop</option>
                    <option value="treasure_hunt">Treasure Hunt / Kaizen</option>
                    <option value="mv">M&V Review</option>
                    <option value="review">Sponsor Review</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Status</label>
                  <select
                    value={editingElement.status}
                    onChange={e => setEditingElement({ ...editingElement, status: e.target.value as ProgramElement['status'] })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-surface"
                  >
                    <option value="upcoming">Upcoming</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                    <option value="delayed">Delayed</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Date or Date Range *</label>
                  <DatePicker
                    value={editingElement.dateOrRange}
                    onChange={val => setEditingElement({ ...editingElement, dateOrRange: val })}
                    placeholder="MM-DD-YYYY or MM-DD-YYYY to MM-DD-YYYY"
                    required
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Order</label>
                  <input
                    type="number"
                    value={editingElement.order}
                    onChange={e => setEditingElement({ ...editingElement, order: Number(e.target.value) || 1 })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-surface"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Notes</label>
                <NoteEditor
                  rows={2}
                  value={editingElement.notes || ''}
                  onChange={e => setEditingElement({ ...editingElement, notes: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-surface"
                />
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    const toDel = editingElement;
                    setEditingElement(null);
                    setElementToDelete(toDel);
                  }}
                  className="text-rose-600 hover:text-rose-800 hover:bg-rose-50 px-2.5 py-1.5 rounded-lg font-semibold text-xs flex items-center space-x-1 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Milestone</span>
                </button>
                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => setEditingElement(null)}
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
        isOpen={!!elementToDelete}
        title="Delete Milestone or Workshop"
        itemName={elementToDelete?.name}
        message="Are you sure you want to delete this curriculum milestone or workshop? It will be removed from this site's schedule and completion progress calculations."
        confirmLabel="Delete Milestone"
        onConfirm={() => {
          if (elementToDelete) {
            deleteProgramElement(elementToDelete.id);
            setElementToDelete(null);
          }
        }}
        onCancel={() => setElementToDelete(null)}
      />
    </div>
  );
};
