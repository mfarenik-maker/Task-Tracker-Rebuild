import React, { useState } from 'react';
import { Customer, MeetingLog, MeetingTemplate, MeetingType } from '../../types';
import { MEETING_CATEGORIES } from '../../data/defaultData';
import { useApp } from '../../context/AppContext';
import { ConfirmDeleteModal } from '../Modals/ConfirmDeleteModal';
import { DatePicker } from '../Common/DatePicker';
import { NoteEditor } from '../Common/NoteEditor';
import { formatDisplayDate, toMMDDYYYY } from '../../utils/dateAndPhoneUtils';
import {
  MessageSquare,
  Plus,
  Calendar,
  Users,
  CheckSquare,
  Edit2,
  Trash2,
  FileText,
  X,
  BookOpen,
  Sparkles,
  ChevronDown,
} from 'lucide-react';
import { FormattedText } from '../Common/FormattedText';

interface MeetingsTabProps {
  customer: Customer;
}

export const MeetingsTab: React.FC<MeetingsTabProps> = ({ customer }) => {
  const {
    meetings,
    addMeeting,
    updateMeeting,
    deleteMeeting,
    teamMembers,
    meetingTemplates,
    theme,
  } = useApp();

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingMeeting, setEditingMeeting] = useState<MeetingLog | null>(null);
  // Raw text of the list fields while editing, so spaces and new lines can be typed
  // freely. They are split into lists only when the meeting is saved.
  const [editAttendeesText, setEditAttendeesText] = useState('');
  const [editActionItemsText, setEditActionItemsText] = useState('');
  const openEditMeeting = (mtg: MeetingLog) => {
    setEditAttendeesText(mtg.attendees.join(', '));
    setEditActionItemsText(mtg.actionItems.join('\n'));
    setEditingMeeting(mtg);
  };
  const [meetingToDelete, setMeetingToDelete] = useState<MeetingLog | null>(null);

  // Add Meeting Form State
  const [addTitle, setAddTitle] = useState('');
  const [addDate, setAddDate] = useState(() => toMMDDYYYY(new Date()));
  const [addType, setAddType] = useState<MeetingType>('check_in_call');
  const [addAttendees, setAddAttendees] = useState('');
  const [addAgenda, setAddAgenda] = useState('');
  const [addNotes, setAddNotes] = useState('');
  const [addActionItems, setAddActionItems] = useState('');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('');

  const customerTeam = teamMembers.filter(m => m.customerId === customer.id);

  const resetAddForm = () => {
    setAddTitle('');
    setAddDate(toMMDDYYYY(new Date()));
    setAddType('check_in_call');
    setAddAttendees(customerTeam.map(m => m.name).join(', '));
    setAddAgenda('');
    setAddNotes('');
    setAddActionItems('');
    setSelectedTemplateId('');
  };

  const openAddModal = () => {
    resetAddForm();
    setIsAddModalOpen(true);
  };

  const handleApplyTemplate = (templateId: string) => {
    setSelectedTemplateId(templateId);
    if (!templateId) return;

    const tmpl = meetingTemplates.find(t => t.id === templateId);
    if (!tmpl) return;

    setAddTitle(tmpl.defaultTitle);
    setAddType(tmpl.category);
    setAddAgenda(tmpl.agenda);

    if (tmpl.defaultNotesTemplate) {
      setAddNotes(tmpl.defaultNotesTemplate);
    }
    if (tmpl.defaultActionItems && tmpl.defaultActionItems.length > 0) {
      setAddActionItems(tmpl.defaultActionItems.join('\n'));
    }
  };

  const siteMeetings = meetings
    .filter(m => m.customerId === customer.id)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const getMeetingTypeInfo = (type: MeetingType) => {
    let normalized = type as string;
    if (normalized === 'monthly_coaching') normalized = 'check_in_call';
    else if (normalized === 'sponsor_review') normalized = 'internal_prep_meeting';
    else if (normalized === 'other') normalized = 'misc';

    const found = MEETING_CATEGORIES.find(c => c.id === normalized);
    if (found) {
      return {
        label: found.label,
        badgeClass: `${found.badgeBg} ${found.badgeText} ${found.borderColor}`,
      };
    }
    return {
      label: 'Misc',
      badgeClass: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
    };
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 gap-3">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Coaching Call Logs & Technical Briefings
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Log meeting agendas, discussion notes, attendees, and agreed action items
          </p>
        </div>

        <button
          onClick={openAddModal}
          style={{ backgroundColor: theme.primaryColor }}
          className="hover:opacity-90 text-white text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center space-x-1 self-start sm:self-auto transition-opacity shadow-2xs"
        >
          <Plus className="w-3.5 h-3.5" style={{ color: theme.accentColor }} />
          <span>Log Meeting</span>
        </button>
      </div>

      {/* Meeting Cards List */}
      {siteMeetings.length > 0 ? (
        <div className="space-y-3.5">
          {siteMeetings.map(mtg => (
            <div
              key={mtg.id}
              className="bg-surface dark:bg-surface border border-slate-200 dark:border-slate-800 rounded-xl p-4.5 shadow-2xs space-y-3 transition-colors"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-2.5">
                <div>
                  <div className="flex items-center space-x-2 flex-wrap gap-y-1 mb-1">
                    {(() => {
                      const typeInfo = getMeetingTypeInfo(mtg.type);
                      return (
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${typeInfo.badgeClass}`}>
                          {typeInfo.label}
                        </span>
                      );
                    })()}
                    <span className="text-xs text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      {formatDisplayDate(mtg.date)}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    {mtg.title}
                  </h4>
                </div>

                <div className="flex items-center space-x-1 shrink-0 self-end sm:self-auto">
                  <button
                    onClick={() => openEditMeeting(mtg)}
                    className="p-1.5 text-slate-500 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 rounded border border-slate-200"
                    title="Edit"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setMeetingToDelete(mtg)}
                    className="p-1.5 text-slate-400 hover:text-red-700 bg-slate-50 hover:bg-slate-100 rounded border border-slate-200 transition-colors"
                    title="Delete Note"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Attendees */}
              {mtg.attendees.length > 0 && (
                <div className="flex items-center space-x-2 text-xs text-slate-600 flex-wrap gap-y-1">
                  <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="font-semibold text-slate-700">Attendees:</span>
                  <div className="flex items-center gap-1 flex-wrap">
                    {mtg.attendees.map((att, i) => (
                      <span key={i} className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-[11px] font-medium">
                        {att}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Agenda */}
              {mtg.agenda && (
                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100 text-xs text-slate-700">
                  <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-0.5">
                    Agenda
                  </div>
                  <div className="whitespace-pre-wrap break-words leading-relaxed">
                    <FormattedText text={mtg.agenda} />
                  </div>
                </div>
              )}

              {/* Notes */}
              <div className="text-xs text-slate-800 bg-slate-50/50 p-3 rounded-lg border border-slate-100 space-y-1">
                <div className="text-[10px] font-bold text-amber-800 uppercase tracking-wider mb-1 flex items-center gap-1">
                  <FileText className="w-3 h-3 text-amber-600" />
                  Technical Notes & Observations
                </div>
                <p className="whitespace-pre-wrap break-words leading-relaxed text-slate-700">
                  <FormattedText text={mtg.notes} />
                </p>
              </div>

              {/* Action Items */}
              {mtg.actionItems && mtg.actionItems.length > 0 && (
                <div className="pt-1">
                  <div className="text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1 flex items-center gap-1">
                    <CheckSquare className="w-3 h-3 text-amber-600" />
                    Agreed Action Items
                  </div>
                  <ul className="space-y-1 text-xs text-slate-700">
                    {mtg.actionItems.map((act, i) => (
                      <li key={i} className="flex items-start space-x-1.5">
                        <span className="text-amber-500 font-bold shrink-0">•</span>
                        <span><FormattedText text={act} /></span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-8 text-center text-slate-500 text-xs">
          No meeting logs recorded for this site yet.
        </div>
      )}

      {/* Add Meeting Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-surface border border-slate-200 rounded-2xl w-full max-w-xl p-6 shadow-xl text-slate-900 text-xs my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-amber-50 rounded-lg text-amber-600">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Log Coaching Meeting</h3>
                  <p className="text-[11px] text-slate-500">Record coaching session notes, agenda, and action items</p>
                </div>
              </div>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Template Selector Card */}
            <div className="mb-4 bg-gradient-to-r from-amber-50/80 via-blue-50/50 to-slate-50 border border-amber-200/80 rounded-xl p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                  Pre-fill from Standard Agenda Template Library
                </label>
                {selectedTemplateId && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedTemplateId('');
                      setAddTitle('');
                      setAddAgenda('');
                      setAddNotes('');
                      setAddActionItems('');
                    }}
                    className="text-[10px] text-slate-500 hover:text-red-700 underline font-medium"
                  >
                    Clear pre-fill
                  </button>
                )}
              </div>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <select
                  value={selectedTemplateId}
                  onChange={e => handleApplyTemplate(e.target.value)}
                  className="w-full bg-surface border border-slate-300 rounded-lg px-3 py-2 text-xs font-medium text-slate-800 shadow-2xs focus:outline-none focus:border-amber-500"
                >
                  <option value="">-- Select a standardized agenda template (optional) --</option>
                  {meetingTemplates.map(tmpl => (
                    <option key={tmpl.id} value={tmpl.id}>
                      {tmpl.name} ({tmpl.category.replace('_', ' ')})
                    </option>
                  ))}
                </select>
              </div>
              {selectedTemplateId && (
                <div className="text-[11px] text-slate-600 bg-surface/80 p-2 rounded-lg border border-amber-200/50">
                  <span className="font-semibold text-amber-900">Applied template:</span>{' '}
                  {meetingTemplates.find(t => t.id === selectedTemplateId)?.description || 'Standard agenda and notes outline loaded into form below.'}
                </div>
              )}
            </div>

            <form
              onSubmit={e => {
                e.preventDefault();
                const attendeesList = addAttendees.split(',').map(s => s.trim()).filter(Boolean);
                const actionItemsList = addActionItems.split('\n').map(s => s.trim()).filter(Boolean);

                addMeeting({
                  customerId: customer.id,
                  title: addTitle,
                  date: addDate,
                  type: addType,
                  attendees: attendeesList,
                  agenda: addAgenda,
                  notes: addNotes,
                  actionItems: actionItemsList,
                });
                setIsAddModalOpen(false);
              }}
              className="space-y-3.5"
            >
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Meeting Title *</label>
                <input
                  type="text"
                  required
                  value={addTitle}
                  onChange={e => setAddTitle(e.target.value)}
                  placeholder="e.g. Monthly Coaching Call - Treasure Hunt Prioritization"
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-surface"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Date *</label>
                  <DatePicker
                    value={addDate}
                    onChange={setAddDate}
                    required
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Meeting Type</label>
                  <select
                    value={addType}
                    onChange={e => setAddType(e.target.value as MeetingType)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-surface text-xs sm:text-sm"
                  >
                    {MEETING_CATEGORIES.map(cat => (
                      <option key={cat.id} value={cat.id}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Attendees (comma-separated)</label>
                <input
                  type="text"
                  placeholder="Kurt Lindqvist, Jordan Lee, Tyler Jensen"
                  value={addAttendees}
                  onChange={e => setAddAttendees(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-surface"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-slate-700 font-semibold">Agenda</label>
                  <span className="text-[10px] text-slate-400">Pre-filled outline from template or custom</span>
                </div>
                <NoteEditor
                  rows={3}
                  value={addAgenda}
                  onChange={e => setAddAgenda(e.target.value)}
                  placeholder="1. Review baseline regression...&#10;2. Compressed air audit status..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-surface"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-slate-700 font-semibold">Discussion Notes *</label>
                  <span className="text-[10px] text-slate-400">Key findings, decisions, operational notes</span>
                </div>
                <NoteEditor
                  rows={4}
                  required
                  value={addNotes}
                  onChange={e => setAddNotes(e.target.value)}
                  placeholder="Key technical findings, operational constraints, decisions made..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-surface"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-slate-700 font-semibold">Action Items (one per line)</label>
                  <span className="text-[10px] text-slate-400">Assigned follow-up tasks</span>
                </div>
                <NoteEditor
                  rows={2}
                  value={addActionItems}
                  onChange={e => setAddActionItems(e.target.value)}
                  placeholder="Jordan to email ultrasonic logger guide&#10;Kurt to lock in Kaizen dates"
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
                  Save Meeting Log
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Meeting Modal */}
      {editingMeeting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-surface dark:bg-surface border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-lg p-6 shadow-xl text-slate-900 dark:text-white text-xs my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Edit Meeting Log</h3>
              <button onClick={() => setEditingMeeting(null)} className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={e => {
                e.preventDefault();
                updateMeeting({
                  ...editingMeeting,
                  attendees: editAttendeesText.split(',').map(s => s.trim()).filter(Boolean),
                  actionItems: editActionItemsText.split('\n').map(s => s.trim()).filter(Boolean),
                });
                setEditingMeeting(null);
              }}
              className="space-y-3.5"
            >
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Title *</label>
                <input
                  type="text"
                  required
                  value={editingMeeting.title}
                  onChange={e => setEditingMeeting({ ...editingMeeting, title: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-surface"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Date</label>
                  <DatePicker
                    value={editingMeeting.date}
                    onChange={val => setEditingMeeting({ ...editingMeeting, date: val })}
                    required
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Type</label>
                  <select
                    value={editingMeeting.type}
                    onChange={e => setEditingMeeting({ ...editingMeeting, type: e.target.value as MeetingType })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-surface text-xs sm:text-sm"
                  >
                    {MEETING_CATEGORIES.map(cat => (
                      <option key={cat.id} value={cat.id}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Attendees (comma-separated)</label>
                <input
                  type="text"
                  value={editAttendeesText}
                  onChange={e => setEditAttendeesText(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-surface"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Agenda</label>
                <NoteEditor
                  rows={3}
                  value={editingMeeting.agenda || ''}
                  onChange={e => setEditingMeeting({ ...editingMeeting, agenda: e.target.value })}
                  placeholder="1. Review baseline regression...&#10;2. Compressed air audit status..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-surface"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Discussion Notes *</label>
                <NoteEditor
                  rows={3}
                  required
                  value={editingMeeting.notes}
                  onChange={e => setEditingMeeting({ ...editingMeeting, notes: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-surface"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Action Items (one per line)</label>
                <NoteEditor
                  rows={2}
                  value={editActionItemsText}
                  onChange={e => setEditActionItemsText(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-surface"
                />
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    const toDel = editingMeeting;
                    setEditingMeeting(null);
                    setMeetingToDelete(toDel);
                  }}
                  className="text-rose-600 hover:text-rose-800 hover:bg-rose-50 px-2.5 py-1.5 rounded-lg font-semibold text-xs flex items-center space-x-1 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Note</span>
                </button>
                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => setEditingMeeting(null)}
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
        isOpen={!!meetingToDelete}
        title="Delete Meeting Note"
        itemName={meetingToDelete?.title}
        message="Are you sure you want to delete this meeting log and coaching note? It will be removed from this site's engagement history."
        confirmLabel="Delete Note"
        onConfirm={() => {
          if (meetingToDelete) {
            deleteMeeting(meetingToDelete.id);
            setMeetingToDelete(null);
          }
        }}
        onCancel={() => setMeetingToDelete(null)}
      />
    </div>
  );
};
