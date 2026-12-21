import React, { useState } from 'react';
import { MeetingTemplate, MeetingType } from '../../types';
import { MEETING_CATEGORIES } from '../../data/defaultData';
import { useApp } from '../../context/AppContext';
import { ConfirmDeleteModal } from '../Modals/ConfirmDeleteModal';
import { NoteEditor } from '../Common/NoteEditor';
import {
  Plus,
  Edit2,
  Trash2,
  Clock,
  RotateCcw,
  CheckSquare,
  ListOrdered,
  X,
  BookOpen,
  Sparkles,
} from 'lucide-react';
import { FormattedText } from '../Common/FormattedText';

export const MeetingTemplatesTab: React.FC = () => {
  const {
    meetingTemplates,
    addMeetingTemplate,
    updateMeetingTemplate,
    deleteMeetingTemplate,
    resetMeetingTemplatesToDefault,
    theme,
  } = useApp();

  const [selectedCategory, setSelectedCategory] = useState<MeetingType | 'all'>('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<MeetingTemplate | null>(null);
  // Raw action items text while editing, split into a list only on save (keeps spaces typeable)
  const [editActionItemsText, setEditActionItemsText] = useState('');
  const openEditTemplate = (tmpl: MeetingTemplate) => {
    setEditActionItemsText((tmpl.defaultActionItems || []).join('\n'));
    setEditingTemplate(tmpl);
  };
  const [templateToDelete, setTemplateToDelete] = useState<MeetingTemplate | null>(null);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);

  const getCategoryBadge = (cat: MeetingType) => {
    let normalized = cat as string;
    if (normalized === 'monthly_coaching') normalized = 'check_in_call';
    else if (normalized === 'sponsor_review') normalized = 'internal_prep_meeting';
    else if (normalized === 'other') normalized = 'misc';

    const found = MEETING_CATEGORIES.find(c => c.id === normalized);
    if (found) {
      return {
        label: found.label,
        color: `${found.badgeBg} ${found.badgeText} ${found.borderColor}`,
      };
    }
    return {
      label: 'Misc',
      color: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700',
    };
  };

  const filteredTemplates = meetingTemplates.filter(t => {
    if (selectedCategory === 'all') return true;
    if (t.category === selectedCategory) return true;
    // Map legacy categories
    if (selectedCategory === 'check_in_call' && (t.category as string) === 'monthly_coaching') return true;
    if (selectedCategory === 'internal_prep_meeting' && (t.category as string) === 'sponsor_review') return true;
    if (selectedCategory === 'misc' && (t.category as string) === 'other') return true;
    return false;
  });

  return (
    <div className="space-y-5">
      {/* Description Banner */}
      <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <BookOpen className="w-4 h-4" style={{ color: theme.accentColor }} />
            Standard Meeting Agendas & Notes Template Library
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Create standard meeting agendas, default discussion outlines, and predefined action items. Coaches can select any template when logging a customer meeting to auto-fill details instantly.
          </p>
        </div>

        <div className="flex items-center space-x-2 shrink-0">
          <button
            onClick={() => setIsResetConfirmOpen(true)}
            className="bg-surface dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1 shadow-2xs transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Library Defaults</span>
          </button>

          <button
            onClick={() => setIsAddModalOpen(true)}
            style={{ backgroundColor: theme.primaryColor }}
            className="hover:opacity-90 text-white px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1 shadow-2xs transition-opacity"
          >
            <Plus className="w-3.5 h-3.5" style={{ color: theme.accentColor }} />
            <span>Create Agenda Template</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs by Category */}
      <div className="flex items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3 flex-wrap">
        <div className="flex items-center space-x-1.5 overflow-x-auto pt-1 pb-2">
          <button
            onClick={() => setSelectedCategory('all')}
            style={selectedCategory === 'all' ? { backgroundColor: theme.primaryColor, color: '#ffffff' } : undefined}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap flex items-center space-x-1.5 ${
              selectedCategory === 'all'
                ? 'shadow-2xs'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <span>All Templates</span>
            <span
              style={selectedCategory === 'all' ? { backgroundColor: theme.accentColor, color: '#090d16' } : undefined}
              className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                selectedCategory === 'all' ? '' : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {meetingTemplates.length}
            </span>
          </button>

          {MEETING_CATEGORIES.map(cat => {
            const count = meetingTemplates.filter(t => {
              if (t.category === cat.id) return true;
              if (cat.id === 'check_in_call' && (t.category as string) === 'monthly_coaching') return true;
              if (cat.id === 'internal_prep_meeting' && (t.category as string) === 'sponsor_review') return true;
              if (cat.id === 'misc' && (t.category as string) === 'other') return true;
              return false;
            }).length;
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                style={isSelected ? { backgroundColor: theme.primaryColor, color: '#ffffff' } : undefined}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap flex items-center space-x-1.5 ${
                  isSelected
                    ? 'shadow-2xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                <span>{cat.label}</span>
                <span
                  style={isSelected ? { backgroundColor: theme.accentColor, color: '#090d16' } : undefined}
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                    isSelected ? '' : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">
          Showing {filteredTemplates.length} template{filteredTemplates.length === 1 ? '' : 's'}
        </div>
      </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredTemplates.map(tmpl => {
          const badge = getCategoryBadge(tmpl.category);
          return (
            <div
              key={tmpl.id}
              className="bg-surface dark:bg-surface border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-2xs hover:shadow-xs transition-shadow flex flex-col justify-between group"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${badge.color}`}>
                        {badge.label}
                      </span>
                      {tmpl.isCustom && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 flex items-center gap-1">
                          <Sparkles className="w-2.5 h-2.5" />
                          Custom
                        </span>
                      )}
                      {tmpl.estimatedDurationMinutes && (
                        <span className="text-[10px] text-slate-400 dark:text-slate-500 flex items-center gap-1">
                          <Clock className="w-3 h-3 text-slate-400" />
                          {tmpl.estimatedDurationMinutes} mins
                        </span>
                      )}
                    </div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white transition-colors">
                      {tmpl.name}
                    </h4>
                  </div>

                  <div className="flex items-center space-x-1 shrink-0">
                    <button
                      onClick={() => openEditTemplate(tmpl)}
                      className="p-1.5 text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 rounded border border-slate-200 dark:border-slate-700 transition-colors"
                      title="Edit Template"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setTemplateToDelete(tmpl)}
                      className="p-1.5 text-slate-400 hover:text-red-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 rounded border border-slate-200 dark:border-slate-700 transition-colors"
                      title="Delete Template"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {tmpl.description && (
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {tmpl.description}
                  </p>
                )}

                {/* Default Suggested Meeting Title */}
                <div className="bg-slate-50/70 dark:bg-slate-900/60 p-2.5 rounded-lg border border-slate-100 dark:border-slate-800 text-xs">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-0.5">
                    Pre-filled Title:
                  </div>
                  <div className="font-semibold text-slate-800 dark:text-slate-200">
                    {tmpl.defaultTitle}
                  </div>
                </div>

                {/* Agenda Preview */}
                <div className="bg-slate-50/70 dark:bg-slate-900/60 p-3 rounded-lg border border-slate-100 dark:border-slate-800 text-xs space-y-1">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    <ListOrdered className="w-3 h-3" style={{ color: theme.accentColor }} />
                    <span>Default Agenda Outline</span>
                  </div>
                  <div className="text-slate-700 dark:text-slate-300 whitespace-pre-wrap break-words font-mono text-[11px] leading-relaxed line-clamp-4">
                    <FormattedText text={tmpl.agenda} />
                  </div>
                </div>

                {/* Action Items count indicator */}
                {tmpl.defaultActionItems && tmpl.defaultActionItems.length > 0 && (
                  <div className="flex items-center space-x-1.5 text-[11px] text-slate-500 dark:text-slate-400 pt-1">
                    <CheckSquare className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>Includes {tmpl.defaultActionItems.length} standard starter action items</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Template Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-surface dark:bg-surface border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-xl p-6 shadow-xl text-slate-900 dark:text-white text-xs my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-4">
              <div className="flex items-center space-x-2">
                <div
                  className="p-2 rounded-lg text-white"
                  style={{ backgroundColor: theme.primaryColor }}
                >
                  <BookOpen className="w-5 h-5" style={{ color: theme.accentColor }} />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">New Meeting Agenda Template</h3>
              </div>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={e => {
                e.preventDefault();
                const form = e.target as HTMLFormElement;
                const fd = new FormData(form);

                const actions = (fd.get('defaultActionItems') as string)
                  .split('\n')
                  .map(s => s.trim())
                  .filter(Boolean);

                addMeetingTemplate({
                  name: fd.get('name') as string,
                  category: fd.get('category') as MeetingType,
                  defaultTitle: fd.get('defaultTitle') as string,
                  description: fd.get('description') as string,
                  agenda: fd.get('agenda') as string,
                  defaultNotesTemplate: (fd.get('defaultNotesTemplate') as string) || undefined,
                  defaultActionItems: actions.length > 0 ? actions : undefined,
                  estimatedDurationMinutes: Number(fd.get('estimatedDurationMinutes')) || 60,
                });

                setIsAddModalOpen(false);
              }}
              className="space-y-3.5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Template Name *</label>
                  <input
                    type="text"
                    name="name"
                    required
                    placeholder="e.g. Compressed Air Deep Dive Agenda"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Meeting Category *</label>
                  <select
                    name="category"
                    defaultValue="energy_team"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800"
                  >
                    {MEETING_CATEGORIES.map(cat => (
                      <option key={cat.id} value={cat.id}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Default Pre-filled Title *</label>
                  <input
                    type="text"
                    name="defaultTitle"
                    required
                    placeholder="e.g. Coaching Call - Compressed Air Review"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Est. Duration (mins)</label>
                  <input
                    type="number"
                    name="estimatedDurationMinutes"
                    defaultValue={60}
                    step={15}
                    min={15}
                    max={240}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Description / When to Use</label>
                <input
                  type="text"
                  name="description"
                  placeholder="e.g. Standard monthly discussion focused on compressed air leak repair logs and demand controls."
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Standard Agenda Outline *</label>
                <NoteEditor
                  name="agenda"
                  required
                  rows={4}
                  placeholder={`1. Safety & Production Constraints\n2. Compressor sequencing & pressure bands\n3. Leak survey progress & tagging\n4. Next actions`}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Discussion Notes Prompt / Framework (Optional)</label>
                <NoteEditor
                  name="defaultNotesTemplate"
                  rows={3}
                  placeholder={`Key technical observations:\n• Pressure setpoints:\n• Air receiver capacity:\n• Maintenance obstacles:`}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Default Action Items (One per line)</label>
                <NoteEditor
                  name="defaultActionItems"
                  rows={2}
                  placeholder={`Log compressor baseline amps over weekend shutdown\nDistribute ultrasonic leak detector to maintenance lead`}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 px-3 py-1.5 rounded-lg font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ backgroundColor: theme.primaryColor }}
                  className="hover:opacity-90 text-white px-4 py-1.5 rounded-lg font-semibold shadow-xs"
                >
                  Save to Template Library
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Template Modal */}
      {editingTemplate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-surface dark:bg-surface border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-xl p-6 shadow-xl text-slate-900 dark:text-white text-xs my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-4">
              <div className="flex items-center space-x-2">
                <div
                  className="p-2 rounded-lg text-white"
                  style={{ backgroundColor: theme.primaryColor }}
                >
                  <Edit2 className="w-5 h-5" style={{ color: theme.accentColor }} />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Edit Meeting Agenda Template</h3>
              </div>
              <button onClick={() => setEditingTemplate(null)} className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={e => {
                e.preventDefault();
                updateMeetingTemplate({
                  ...editingTemplate,
                  defaultActionItems: editActionItemsText
                    .split('\n')
                    .map(s => s.trim())
                    .filter(Boolean),
                });
                setEditingTemplate(null);
              }}
              className="space-y-3.5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Template Name *</label>
                  <input
                    type="text"
                    required
                    value={editingTemplate.name}
                    onChange={e => setEditingTemplate({ ...editingTemplate, name: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Meeting Category *</label>
                  <select
                    value={editingTemplate.category}
                    onChange={e =>
                      setEditingTemplate({ ...editingTemplate, category: e.target.value as MeetingType })
                    }
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800"
                  >
                    {MEETING_CATEGORIES.map(cat => (
                      <option key={cat.id} value={cat.id}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Pre-filled Meeting Title *</label>
                  <input
                    type="text"
                    required
                    value={editingTemplate.defaultTitle}
                    onChange={e => setEditingTemplate({ ...editingTemplate, defaultTitle: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Est. Duration (mins)</label>
                  <input
                    type="number"
                    value={editingTemplate.estimatedDurationMinutes || 60}
                    step={15}
                    min={15}
                    max={240}
                    onChange={e =>
                      setEditingTemplate({
                        ...editingTemplate,
                        estimatedDurationMinutes: Number(e.target.value) || 60,
                      })
                    }
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Description</label>
                <input
                  type="text"
                  value={editingTemplate.description || ''}
                  onChange={e => setEditingTemplate({ ...editingTemplate, description: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Standard Agenda Outline *</label>
                <NoteEditor
                  rows={4}
                  required
                  value={editingTemplate.agenda}
                  onChange={e => setEditingTemplate({ ...editingTemplate, agenda: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Discussion Notes Prompt / Framework</label>
                <NoteEditor
                  rows={3}
                  value={editingTemplate.defaultNotesTemplate || ''}
                  onChange={e =>
                    setEditingTemplate({ ...editingTemplate, defaultNotesTemplate: e.target.value })
                  }
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Default Action Items (One per line)</label>
                <NoteEditor
                  rows={2}
                  value={editActionItemsText}
                  onChange={e => setEditActionItemsText(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800"
                />
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    const toDel = editingTemplate;
                    setEditingTemplate(null);
                    setTemplateToDelete(toDel);
                  }}
                  className="bg-red-50 dark:bg-red-950/50 hover:bg-red-100 dark:hover:bg-red-900/60 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800 px-3 py-1.5 rounded-lg flex items-center space-x-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Template</span>
                </button>

                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => setEditingTemplate(null)}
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

      {/* Delete Confirmation Modal */}
      <ConfirmDeleteModal
        isOpen={!!templateToDelete}
        title="Delete Meeting Template"
        itemName={templateToDelete?.name}
        message="Are you sure you want to delete this meeting agenda template? It will be removed from your template library."
        confirmLabel="Delete Template"
        isDestructive={true}
        onConfirm={() => {
          if (templateToDelete) {
            deleteMeetingTemplate(templateToDelete.id);
            setTemplateToDelete(null);
          }
        }}
        onCancel={() => setTemplateToDelete(null)}
      />

      {/* Reset Confirmation Modal */}
      <ConfirmDeleteModal
        isOpen={isResetConfirmOpen}
        title="Reset Template Library"
        message="Are you sure you want to reset all meeting note templates to original program defaults? Any custom templates will be overwritten."
        confirmLabel="Reset to Defaults"
        isDestructive={false}
        onConfirm={() => {
          resetMeetingTemplatesToDefault();
          setIsResetConfirmOpen(false);
        }}
        onCancel={() => setIsResetConfirmOpen(false)}
      />
    </div>
  );
};
