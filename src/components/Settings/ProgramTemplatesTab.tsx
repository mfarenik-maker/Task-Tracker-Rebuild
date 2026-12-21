import React, { useState, useEffect } from 'react';
import { ProgramTemplateElement, ElementType } from '../../types';
import { useApp } from '../../context/AppContext';
import { ConfirmDeleteModal } from '../Modals/ConfirmDeleteModal';
import { NoteEditor } from '../Common/NoteEditor';
import {
  Plus,
  Edit2,
  Trash2,
  Clock,
  X,
  RotateCcw,
  Calendar,
  GripVertical,
  Copy,
  ChevronUp,
  ChevronDown,
  Check,
  CheckSquare,
  Square,
  Sparkles,
  Layers,
  Info,
} from 'lucide-react';
import { DEFAULT_PROGRAM_TEMPLATES } from '../../data/defaultData';
import { FormattedText } from '../Common/FormattedText';

export const ProgramTemplatesTab: React.FC = () => {
  const {
    programTemplates,
    updateProgramTemplateElement,
    addProgramTemplateElement,
    deleteProgramTemplateElement,
    addProgramTrack,
    reorderProgramTemplateElements,
    copyElementsBetweenTracks,
    deleteProgramTrack,
    theme,
  } = useApp();

  const [selectedProgram, setSelectedProgram] = useState<string>('First Year');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isAddTrackModalOpen, setIsAddTrackModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<ProgramTemplateElement | null>(null);
  const [templateToDelete, setTemplateToDelete] = useState<ProgramTemplateElement | null>(null);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);
  const [trackToDelete, setTrackToDelete] = useState<string | null>(null);

  // New Track creation state
  const [newTrackName, setNewTrackName] = useState('');
  const [trackCreationMode, setTrackCreationMode] = useState<'copy' | 'blank'>('copy');
  const [sourceTrackToCopy, setSourceTrackToCopy] = useState<string>('First Year');
  const [selectedElementIdsToCopy, setSelectedElementIdsToCopy] = useState<string[]>([]);

  // Import into existing track state
  const [importSourceTrack, setImportSourceTrack] = useState<string>('');
  const [importMode, setImportMode] = useState<'append' | 'replace'>('append');
  const [importSelectedIds, setImportSelectedIds] = useState<string[]>([]);

  // Drag and Drop reordering state
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const availablePrograms = Array.from(
    new Set(['First Year', 'Fall Continuous', 'Winter Continuous', ...programTemplates.map(t => t.program)])
  );

  const currentElements = programTemplates
    .filter(t => t.program === selectedProgram)
    .sort((a, b) => a.order - b.order);

  // When source track changes in New Track modal, pre-select all its elements
  useEffect(() => {
    if (sourceTrackToCopy) {
      const sourceElements = programTemplates
        .filter(t => t.program === sourceTrackToCopy)
        .sort((a, b) => a.order - b.order);
      setSelectedElementIdsToCopy(sourceElements.map(el => el.id));
    }
  }, [sourceTrackToCopy, programTemplates]);

  // When import source track changes in Import modal, pre-select all its elements
  useEffect(() => {
    if (importSourceTrack) {
      const sourceElements = programTemplates
        .filter(t => t.program === importSourceTrack)
        .sort((a, b) => a.order - b.order);
      setImportSelectedIds(sourceElements.map(el => el.id));
    }
  }, [importSourceTrack, programTemplates]);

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
        return { label: 'Program Element', color: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700' };
    }
  };

  // Drag & Drop handlers
  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', index.toString());
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverIndex !== index) {
      setDragOverIndex(index);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, targetIndex: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === targetIndex) {
      setDraggedIndex(null);
      setDragOverIndex(null);
      return;
    }

    const reordered = [...currentElements];
    const [moved] = reordered.splice(draggedIndex, 1);
    reordered.splice(targetIndex, 0, moved);

    reorderProgramTemplateElements(selectedProgram, reordered);
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleMoveUp = (index: number) => {
    if (index <= 0) return;
    const reordered = [...currentElements];
    const temp = reordered[index];
    reordered[index] = reordered[index - 1];
    reordered[index - 1] = temp;
    reorderProgramTemplateElements(selectedProgram, reordered);
  };

  const handleMoveDown = (index: number) => {
    if (index >= currentElements.length - 1) return;
    const reordered = [...currentElements];
    const temp = reordered[index];
    reordered[index] = reordered[index + 1];
    reordered[index + 1] = temp;
    reorderProgramTemplateElements(selectedProgram, reordered);
  };

  // Handle creating a new track with copied elements or blank
  const handleCreateTrack = () => {
    const trimmed = newTrackName.trim();
    if (!trimmed) return;

    if (trackCreationMode === 'copy' && sourceTrackToCopy) {
      const sourceElements = programTemplates
        .filter(t => t.program === sourceTrackToCopy)
        .sort((a, b) => a.order - b.order)
        .filter(el => selectedElementIdsToCopy.includes(el.id));

      if (sourceElements.length > 0) {
        sourceElements.forEach((el, idx) => {
          addProgramTemplateElement({
            program: trimmed,
            name: el.name,
            type: el.type,
            relativeSchedule: el.relativeSchedule,
            defaultNotes: el.defaultNotes,
            isMandatory: el.isMandatory,
            order: idx + 1,
          });
        });
      } else {
        addProgramTrack(trimmed);
      }
    } else {
      addProgramTrack(trimmed);
    }

    setSelectedProgram(trimmed);
    setNewTrackName('');
    setIsAddTrackModalOpen(false);
  };

  // Handle importing elements into existing track
  const handleImportElements = () => {
    if (!importSourceTrack) return;

    const sourceElements = programTemplates
      .filter(t => t.program === importSourceTrack)
      .sort((a, b) => a.order - b.order)
      .filter(el => importSelectedIds.includes(el.id));

    if (sourceElements.length === 0) return;

    if (importMode === 'replace') {
      currentElements.forEach(el => deleteProgramTemplateElement(el.id));
      sourceElements.forEach((el, idx) => {
        addProgramTemplateElement({
          program: selectedProgram,
          name: el.name,
          type: el.type,
          relativeSchedule: el.relativeSchedule,
          defaultNotes: el.defaultNotes,
          isMandatory: el.isMandatory,
          order: idx + 1,
        });
      });
    } else {
      const startingOrder = currentElements.length + 1;
      sourceElements.forEach((el, idx) => {
        addProgramTemplateElement({
          program: selectedProgram,
          name: el.name,
          type: el.type,
          relativeSchedule: el.relativeSchedule,
          defaultNotes: el.defaultNotes,
          isMandatory: el.isMandatory,
          order: startingOrder + idx,
        });
      });
    }

    setIsImportModalOpen(false);
  };

  const isDefaultTrack = ['First Year', 'Fall Continuous', 'Winter Continuous'].includes(selectedProgram);

  return (
    <div className="space-y-5">
      {/* Description Banner */}
      <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Calendar className="w-4 h-4" style={{ color: theme.accentColor }} />
            Curriculum Schedules & Mandatory Milestones
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            When an industrial customer enrolls in a program, their timeline is automatically populated with these elements.
          </p>
        </div>

        <div className="flex items-center space-x-2 shrink-0 flex-wrap gap-y-2">
          {/* Copy / Import Elements Button */}
          <button
            onClick={() => {
              const otherTracks = availablePrograms.filter(p => p !== selectedProgram);
              setImportSourceTrack(otherTracks[0] || 'First Year');
              setIsImportModalOpen(true);
            }}
            className="bg-surface dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1 shadow-2xs"
            title="Import elements from another track into current curriculum"
          >
            <Copy className="w-3.5 h-3.5" style={{ color: theme.accentColor }} />
            <span>Copy / Import Elements</span>
          </button>

          {/* Reset Track Defaults Button */}
          <button
            onClick={() => setIsResetConfirmOpen(true)}
            className="bg-surface dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1 shadow-2xs"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Track Defaults</span>
          </button>

          {/* New Track Button */}
          <button
            onClick={() => {
              setNewTrackName('');
              setTrackCreationMode('copy');
              setSourceTrackToCopy(selectedProgram || 'First Year');
              setIsAddTrackModalOpen(true);
            }}
            className="bg-surface dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1 shadow-2xs"
          >
            <Plus className="w-3.5 h-3.5" style={{ color: theme.accentColor }} />
            <span>New Program Track</span>
          </button>
        </div>
      </div>

      {/* Program Selector Tabs & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
        <div className="flex items-center space-x-1.5 overflow-x-auto pt-1 pb-2">
          {availablePrograms.map(prog => {
            const isSelected = selectedProgram === prog;
            return (
              <button
                key={prog}
                onClick={() => setSelectedProgram(prog)}
                style={isSelected ? { backgroundColor: theme.primaryColor, color: '#ffffff' } : undefined}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap flex items-center space-x-1.5 ${
                  isSelected
                    ? 'shadow-2xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                <span>{prog}</span>
                <span
                  style={isSelected ? { backgroundColor: theme.accentColor, color: '#090d16' } : undefined}
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                    isSelected ? '' : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {programTemplates.filter(t => t.program === prog).length}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center space-x-2 shrink-0">
          {!isDefaultTrack && (
            <button
              onClick={() => setTrackToDelete(selectedProgram)}
              className="text-rose-600 dark:text-rose-400 hover:text-rose-700 dark:hover:text-rose-300 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/50 border border-rose-200 dark:border-rose-900/50 text-xs font-semibold px-2.5 py-1.5 rounded-lg flex items-center space-x-1 transition-colors"
              title="Delete this custom program track"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete Track</span>
            </button>
          )}

          <button
            onClick={() => setIsAddModalOpen(true)}
            style={{ backgroundColor: theme.primaryColor }}
            className="hover:opacity-90 text-white text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center space-x-1 self-start sm:self-auto shrink-0 shadow-2xs transition-opacity"
          >
            <Plus className="w-3.5 h-3.5" style={{ color: theme.accentColor }} />
            <span>Add Element to {selectedProgram}</span>
          </button>
        </div>
      </div>

      {/* Drag & Reorder Instruction Hint */}
      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 bg-slate-50/80 dark:bg-slate-900/40 px-3 py-2 rounded-lg border border-slate-200/60 dark:border-slate-800/60">
        <span className="flex items-center gap-1.5 font-medium">
          <GripVertical className="w-3.5 h-3.5 text-slate-400" />
          <span>
            <strong className="text-slate-700 dark:text-slate-200">Drag & Drop:</strong> Grab the handle icon on any element to drag and reposition it, or use the arrow buttons.
          </span>
        </span>
        <span className="text-[11px] font-semibold text-slate-400 shrink-0">
          {currentElements.length} {currentElements.length === 1 ? 'element' : 'elements'}
        </span>
      </div>

      {/* Elements List with Drag & Drop */}
      <div className="space-y-2.5">
        {currentElements.length === 0 ? (
          <div className="bg-surface dark:bg-surface border border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-8 text-center space-y-3">
            <Layers className="w-8 h-8 mx-auto text-slate-400" />
            <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200">No template elements yet in {selectedProgram}</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              Get started by adding an element from scratch, or copy elements directly from an existing curriculum track.
            </p>
            <div className="flex items-center justify-center gap-2 pt-2">
              <button
                onClick={() => {
                  const otherTracks = availablePrograms.filter(p => p !== selectedProgram);
                  setImportSourceTrack(otherTracks[0] || 'First Year');
                  setIsImportModalOpen(true);
                }}
                className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-3 py-1.5 rounded-lg text-xs flex items-center space-x-1.5 shadow-2xs"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Copy from Existing Track</span>
              </button>
              <button
                onClick={() => setIsAddModalOpen(true)}
                style={{ backgroundColor: theme.primaryColor }}
                className="text-white font-semibold px-3 py-1.5 rounded-lg text-xs flex items-center space-x-1 shadow-2xs"
              >
                <Plus className="w-3.5 h-3.5" style={{ color: theme.accentColor }} />
                <span>Add Element</span>
              </button>
            </div>
          </div>
        ) : (
          currentElements.map((el, index) => {
            const typeBadge = getElementTypeBadge(el.type);
            const isDragging = draggedIndex === index;
            const isDragOver = dragOverIndex === index && draggedIndex !== index;

            return (
              <div
                key={el.id}
                draggable
                onDragStart={e => handleDragStart(e, index)}
                onDragOver={e => handleDragOver(e, index)}
                onDrop={e => handleDrop(e, index)}
                onDragEnd={handleDragEnd}
                className={`bg-surface dark:bg-surface border rounded-xl p-3 sm:p-3.5 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs shadow-2xs ${
                  isDragging
                    ? 'opacity-40 scale-[0.99] border-dashed border-amber-500 bg-amber-50/20 dark:bg-amber-950/20'
                    : isDragOver
                    ? 'border-t-2 border-t-amber-500 dark:border-t-amber-400 bg-slate-50 dark:bg-slate-800/60 ring-2 ring-amber-400/20'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-start sm:items-center space-x-2.5 flex-1 min-w-0">
                  {/* Drag Handle */}
                  <div
                    className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-grab active:cursor-grabbing hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition-colors shrink-0 touch-none"
                    title="Drag to reposition element in curriculum"
                    aria-label="Drag handle to reorder"
                  >
                    <GripVertical className="w-4 h-4" />
                  </div>

                  {/* Order Number Badge */}
                  <div className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-[11px] text-slate-600 dark:text-slate-300 shrink-0">
                    #{index + 1}
                  </div>

                  {/* Element Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2 flex-wrap gap-y-1 mb-1">
                      <span className={`text-[10px] font-bold px-2 py-0.2 rounded-full border ${typeBadge.color}`}>
                        {typeBadge.label}
                      </span>
                      <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2 py-0.2 rounded-full font-medium flex items-center gap-1">
                        <Clock className="w-2.5 h-2.5" style={{ color: theme.accentColor }} />
                        Standard Schedule: {el.relativeSchedule}
                      </span>
                      {el.isMandatory && (
                        <span
                          style={{
                            backgroundColor: `${theme.accentColor}18`,
                            borderColor: `${theme.accentColor}40`,
                            color: theme.mode === 'dark' ? theme.accentColor : '#78350f',
                          }}
                          className="text-[10px] border px-1.5 py-0.2 rounded font-bold"
                        >
                          Mandatory
                        </span>
                      )}
                    </div>

                    <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white mb-0.5 truncate">
                      {el.name}
                    </h4>

                    {el.defaultNotes && (
                      <p className="text-slate-500 dark:text-slate-400 text-[11px] whitespace-pre-wrap break-words">
                        <FormattedText text={el.defaultNotes} />
                      </p>
                    )}
                  </div>
                </div>

                {/* Actions & Up/Down Arrows */}
                <div className="flex items-center space-x-1.5 shrink-0 self-end sm:self-center pl-8 sm:pl-0">
                  {/* Move Up */}
                  <button
                    onClick={() => handleMoveUp(index)}
                    disabled={index === 0}
                    className="p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-slate-200 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed rounded border border-slate-200 dark:border-slate-700"
                    title="Move element up"
                    aria-label="Move element up"
                  >
                    <ChevronUp className="w-3.5 h-3.5" />
                  </button>

                  {/* Move Down */}
                  <button
                    onClick={() => handleMoveDown(index)}
                    disabled={index === currentElements.length - 1}
                    className="p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-slate-200 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed rounded border border-slate-200 dark:border-slate-700"
                    title="Move element down"
                    aria-label="Move element down"
                  >
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>

                  {/* Edit */}
                  <button
                    onClick={() => setEditingTemplate(el)}
                    className="p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-slate-200 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 rounded border border-slate-200 dark:border-slate-700"
                    title="Configure"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>

                  {/* Delete */}
                  <button
                    onClick={() => setTemplateToDelete(el)}
                    className="p-1.5 text-slate-400 hover:text-red-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 rounded border border-slate-200 dark:border-slate-700 transition-colors"
                    title="Remove from Curriculum"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add Element to Template Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-surface dark:bg-surface border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-lg p-6 shadow-xl text-slate-900 dark:text-white text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Add Template Element to {selectedProgram}
              </h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={e => {
                e.preventDefault();
                const form = e.target as HTMLFormElement;
                const fd = new FormData(form);

                addProgramTemplateElement({
                  program: selectedProgram,
                  name: fd.get('name') as string,
                  type: fd.get('type') as ElementType,
                  relativeSchedule: fd.get('relativeSchedule') as string,
                  defaultNotes: fd.get('defaultNotes') as string,
                  isMandatory: fd.get('isMandatory') === 'true',
                  order: currentElements.length + 1,
                });
                setIsAddModalOpen(false);
              }}
              className="space-y-3.5"
            >
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                  Element Name *
                </label>
                <input
                  type="text"
                  name="name"
                  required
                  placeholder="e.g. Energy Management Assessment (EMA)"
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Type</label>
                  <select
                    name="type"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800"
                  >
                    <option value="workshop">Cohort Workshop</option>
                    <option value="milestone">Core Milestone</option>
                    <option value="treasure_hunt">Treasure Hunt / Kaizen</option>
                    <option value="mv">M&V Review</option>
                    <option value="review">Sponsor Review</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                    Timing / Relative Schedule
                  </label>
                  <input
                    type="text"
                    name="relativeSchedule"
                    required
                    placeholder="e.g. Month 2 or Week 6"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Mandatory?</label>
                  <select
                    name="isMandatory"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800"
                  >
                    <option value="true">Yes, Mandatory</option>
                    <option value="false">No, Recommended</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                  Default Guidance / Notes
                </label>
                <NoteEditor
                  name="defaultNotes"
                  rows={2}
                  placeholder="e.g. Baseline interviews with plant manager, facilities, and maintenance."
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800"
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
                  Add Element
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Element Modal */}
      {editingTemplate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-surface dark:bg-surface border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-lg p-6 shadow-xl text-slate-900 dark:text-white text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Configure Template Element</h3>
              <button onClick={() => setEditingTemplate(null)} className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={e => {
                e.preventDefault();
                updateProgramTemplateElement(editingTemplate);
                setEditingTemplate(null);
              }}
              className="space-y-3.5"
            >
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Element Name *</label>
                <input
                  type="text"
                  required
                  value={editingTemplate.name}
                  onChange={e => setEditingTemplate({ ...editingTemplate, name: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Type</label>
                  <select
                    value={editingTemplate.type}
                    onChange={e => setEditingTemplate({ ...editingTemplate, type: e.target.value as ElementType })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800"
                  >
                    <option value="workshop">Cohort Workshop</option>
                    <option value="milestone">Core Milestone</option>
                    <option value="treasure_hunt">Treasure Hunt / Kaizen</option>
                    <option value="mv">M&V Review</option>
                    <option value="review">Sponsor Review</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Timing / Duration</label>
                  <input
                    type="text"
                    required
                    value={editingTemplate.relativeSchedule}
                    onChange={e =>
                      setEditingTemplate({ ...editingTemplate, relativeSchedule: e.target.value })
                    }
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Mandatory?</label>
                  <select
                    value={editingTemplate.isMandatory ? 'true' : 'false'}
                    onChange={e =>
                      setEditingTemplate({
                        ...editingTemplate,
                        isMandatory: e.target.value === 'true',
                      })
                    }
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800"
                  >
                    <option value="true">Yes, Mandatory</option>
                    <option value="false">No, Recommended</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Curriculum Order</label>
                  <input
                    type="number"
                    value={editingTemplate.order}
                    onChange={e =>
                      setEditingTemplate({ ...editingTemplate, order: Number(e.target.value) || 1 })
                    }
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Default Notes</label>
                <NoteEditor
                  rows={2}
                  value={editingTemplate.defaultNotes || ''}
                  onChange={e =>
                    setEditingTemplate({ ...editingTemplate, defaultNotes: e.target.value })
                  }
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
                  className="text-rose-600 dark:text-rose-400 hover:text-rose-800 dark:hover:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 px-2.5 py-1.5 rounded-lg font-semibold text-xs flex items-center space-x-1 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove Element</span>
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

      {/* New Track Modal (with Copy Elements from Existing Track) */}
      {isAddTrackModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-surface dark:bg-surface border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-lg p-6 shadow-xl text-slate-900 dark:text-white text-xs max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-4 shrink-0">
              <div className="flex items-center space-x-2">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: `${theme.accentColor}20`, color: theme.accentColor }}
                >
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">Create New Program Track</h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Define a curriculum cohort template and import or customize standard milestones
                  </p>
                </div>
              </div>
              <button onClick={() => setIsAddTrackModalOpen(false)} className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 overflow-y-auto flex-1 pr-1">
              {/* Track Name */}
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Track Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Summer Continuous Cohort or Mining & Metals Track"
                  value={newTrackName}
                  onChange={e => setNewTrackName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800"
                />
              </div>

              {/* Curriculum Elements Source */}
              <div className="space-y-2">
                <label className="block text-slate-700 dark:text-slate-300 font-semibold">
                  Curriculum Elements Source
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <label
                    onClick={() => setTrackCreationMode('copy')}
                    className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer transition-all ${
                      trackCreationMode === 'copy'
                        ? 'border-amber-500 bg-amber-50/20 dark:bg-amber-950/20 ring-1 ring-amber-500/50'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="creationMode"
                      checked={trackCreationMode === 'copy'}
                      onChange={() => setTrackCreationMode('copy')}
                      className="mt-0.5"
                    />
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <Copy className="w-3.5 h-3.5 text-amber-500" />
                        <span>Copy Existing Track</span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        Import all or selected elements from an existing curriculum track.
                      </p>
                    </div>
                  </label>

                  <label
                    onClick={() => setTrackCreationMode('blank')}
                    className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer transition-all ${
                      trackCreationMode === 'blank'
                        ? 'border-amber-500 bg-amber-50/20 dark:bg-amber-950/20 ring-1 ring-amber-500/50'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="creationMode"
                      checked={trackCreationMode === 'blank'}
                      onChange={() => setTrackCreationMode('blank')}
                      className="mt-0.5"
                    />
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <Plus className="w-3.5 h-3.5 text-blue-500" />
                        <span>Blank / Kickoff Only</span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        Start fresh with only the default Orientation milestone.
                      </p>
                    </div>
                  </label>
                </div>
              </div>

              {/* Source Track Selection & Element Picker */}
              {trackCreationMode === 'copy' && (
                <div className="space-y-3 bg-slate-50 dark:bg-slate-900/50 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-slate-700 dark:text-slate-300 font-semibold">
                      Select Track to Copy From:
                    </label>
                    <select
                      value={sourceTrackToCopy}
                      onChange={e => setSourceTrackToCopy(e.target.value)}
                      className="bg-surface dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1 text-slate-900 dark:text-white font-medium text-xs focus:outline-none"
                    >
                      {availablePrograms.map(prog => {
                        const count = programTemplates.filter(t => t.program === prog).length;
                        return (
                          <option key={prog} value={prog}>
                            {prog} ({count} elements)
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  {/* Elements Preview & Multi-Select */}
                  {(() => {
                    const sourceElements = programTemplates
                      .filter(t => t.program === sourceTrackToCopy)
                      .sort((a, b) => a.order - b.order);

                    const allSelected =
                      sourceElements.length > 0 &&
                      sourceElements.every(el => selectedElementIdsToCopy.includes(el.id));

                    const toggleAll = () => {
                      if (allSelected) {
                        setSelectedElementIdsToCopy([]);
                      } else {
                        setSelectedElementIdsToCopy(sourceElements.map(el => el.id));
                      }
                    };

                    const toggleElement = (id: string) => {
                      setSelectedElementIdsToCopy(prev =>
                        prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
                      );
                    };

                    return (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-[11px] border-b border-slate-200 dark:border-slate-800 pb-1.5 pt-1">
                          <span className="font-semibold text-slate-600 dark:text-slate-300">
                            Elements to import ({selectedElementIdsToCopy.length} of {sourceElements.length} selected):
                          </span>
                          <button
                            type="button"
                            onClick={toggleAll}
                            className="text-amber-600 dark:text-amber-400 hover:underline font-bold text-[11px] flex items-center gap-1"
                          >
                            {allSelected ? 'Deselect All' : 'Select All'}
                          </button>
                        </div>

                        <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
                          {sourceElements.map((el, i) => {
                            const isChecked = selectedElementIdsToCopy.includes(el.id);
                            const badge = getElementTypeBadge(el.type);

                            return (
                              <label
                                key={el.id}
                                onClick={() => toggleElement(el.id)}
                                className={`flex items-center justify-between p-2 rounded-lg border text-[11px] cursor-pointer transition-colors ${
                                  isChecked
                                    ? 'bg-surface dark:bg-slate-800 border-amber-300 dark:border-amber-700/60'
                                    : 'bg-surface/60 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 opacity-60'
                                }`}
                              >
                                <div className="flex items-center space-x-2 min-w-0">
                                  <input
                                    type="checkbox"
                                    checked={isChecked}
                                    onChange={() => {}} // handled by label click
                                    className="rounded border-slate-300 text-amber-600 focus:ring-amber-500"
                                  />
                                  <span className="font-bold text-slate-400">#{i + 1}</span>
                                  <span className="font-medium text-slate-900 dark:text-white truncate">
                                    {el.name}
                                  </span>
                                </div>
                                <div className="flex items-center space-x-1.5 shrink-0 ml-2">
                                  <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded-full border ${badge.color}`}>
                                    {badge.label}
                                  </span>
                                  <span className="text-[10px] text-slate-400">{el.relativeSchedule}</span>
                                </div>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end space-x-2 pt-3 border-t border-slate-100 dark:border-slate-800 shrink-0 mt-4">
              <button
                type="button"
                onClick={() => setIsAddTrackModalOpen(false)}
                className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 px-3 py-1.5 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCreateTrack}
                disabled={!newTrackName.trim()}
                style={{ backgroundColor: theme.primaryColor }}
                className="hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed text-white px-4 py-1.5 rounded-lg font-semibold shadow-xs flex items-center space-x-1.5"
              >
                <Plus className="w-3.5 h-3.5" style={{ color: theme.accentColor }} />
                <span>
                  Create Track {trackCreationMode === 'copy' && selectedElementIdsToCopy.length > 0 ? `(${selectedElementIdsToCopy.length} Elements)` : ''}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Copy / Import Elements into Existing Track Modal */}
      {isImportModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-surface dark:bg-surface border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-lg p-6 shadow-xl text-slate-900 dark:text-white text-xs max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-4 shrink-0">
              <div className="flex items-center space-x-2">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: `${theme.accentColor}20`, color: theme.accentColor }}
                >
                  <Copy className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Copy Elements into &ldquo;{selectedProgram}&rdquo;
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Import curriculum elements from another program track
                  </p>
                </div>
              </div>
              <button onClick={() => setIsImportModalOpen(false)} className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 overflow-y-auto flex-1 pr-1">
              {/* Source Track Dropdown */}
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                  Source Track to Copy From *
                </label>
                <select
                  value={importSourceTrack}
                  onChange={e => setImportSourceTrack(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white font-medium text-xs focus:outline-none"
                >
                  {availablePrograms
                    .filter(prog => prog !== selectedProgram)
                    .map(prog => {
                      const count = programTemplates.filter(t => t.program === prog).length;
                      return (
                        <option key={prog} value={prog}>
                          {prog} ({count} elements)
                        </option>
                      );
                    })}
                </select>
              </div>

              {/* Import Mode: Append or Replace */}
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                  Import Mode
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <label
                    onClick={() => setImportMode('append')}
                    className={`flex items-start gap-2 p-2.5 rounded-lg border cursor-pointer ${
                      importMode === 'append'
                        ? 'border-amber-500 bg-amber-50/20 dark:bg-amber-950/20'
                        : 'border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <input
                      type="radio"
                      name="importMode"
                      checked={importMode === 'append'}
                      onChange={() => setImportMode('append')}
                      className="mt-0.5"
                    />
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white">Append to End</div>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400">
                        Keeps existing {currentElements.length} elements and adds new ones.
                      </p>
                    </div>
                  </label>

                  <label
                    onClick={() => setImportMode('replace')}
                    className={`flex items-start gap-2 p-2.5 rounded-lg border cursor-pointer ${
                      importMode === 'replace'
                        ? 'border-rose-500 bg-rose-50/20 dark:bg-rose-950/20'
                        : 'border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <input
                      type="radio"
                      name="importMode"
                      checked={importMode === 'replace'}
                      onChange={() => setImportMode('replace')}
                      className="mt-0.5"
                    />
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white">Replace Curriculum</div>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400">
                        Overwrites current elements with copied elements.
                      </p>
                    </div>
                  </label>
                </div>
              </div>

              {/* Element Selection Checklist */}
              {(() => {
                const sourceElements = programTemplates
                  .filter(t => t.program === importSourceTrack)
                  .sort((a, b) => a.order - b.order);

                const allSelected =
                  sourceElements.length > 0 &&
                  sourceElements.every(el => importSelectedIds.includes(el.id));

                const toggleAll = () => {
                  if (allSelected) {
                    setImportSelectedIds([]);
                  } else {
                    setImportSelectedIds(sourceElements.map(el => el.id));
                  }
                };

                const toggleElement = (id: string) => {
                  setImportSelectedIds(prev =>
                    prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
                  );
                };

                return (
                  <div className="space-y-2 bg-slate-50 dark:bg-slate-900/50 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                    <div className="flex items-center justify-between text-[11px] border-b border-slate-200 dark:border-slate-800 pb-1.5">
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        Select Elements to Copy ({importSelectedIds.length} of {sourceElements.length}):
                      </span>
                      <button
                        type="button"
                        onClick={toggleAll}
                        className="text-amber-600 dark:text-amber-400 hover:underline font-bold text-[11px]"
                      >
                        {allSelected ? 'Deselect All' : 'Select All'}
                      </button>
                    </div>

                    <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
                      {sourceElements.map((el, i) => {
                        const isChecked = importSelectedIds.includes(el.id);
                        const badge = getElementTypeBadge(el.type);

                        return (
                          <label
                            key={el.id}
                            onClick={() => toggleElement(el.id)}
                            className={`flex items-center justify-between p-2 rounded-lg border text-[11px] cursor-pointer transition-colors ${
                              isChecked
                                ? 'bg-surface dark:bg-slate-800 border-amber-300 dark:border-amber-700/60'
                                : 'bg-surface/60 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 opacity-60'
                            }`}
                          >
                            <div className="flex items-center space-x-2 min-w-0">
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => {}}
                                className="rounded border-slate-300 text-amber-600 focus:ring-amber-500"
                              />
                              <span className="font-bold text-slate-400">#{i + 1}</span>
                              <span className="font-medium text-slate-900 dark:text-white truncate">
                                {el.name}
                              </span>
                            </div>
                            <div className="flex items-center space-x-1.5 shrink-0 ml-2">
                              <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded-full border ${badge.color}`}>
                                {badge.label}
                              </span>
                              <span className="text-[10px] text-slate-400">{el.relativeSchedule}</span>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end space-x-2 pt-3 border-t border-slate-100 dark:border-slate-800 shrink-0 mt-4">
              <button
                type="button"
                onClick={() => setIsImportModalOpen(false)}
                className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 px-3 py-1.5 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleImportElements}
                disabled={importSelectedIds.length === 0}
                style={{ backgroundColor: theme.primaryColor }}
                className="hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed text-white px-4 py-1.5 rounded-lg font-semibold shadow-xs flex items-center space-x-1.5"
              >
                <Copy className="w-3.5 h-3.5" style={{ color: theme.accentColor }} />
                <span>Import {importSelectedIds.length} Elements</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Delete Template Element Modal */}
      <ConfirmDeleteModal
        isOpen={!!templateToDelete}
        title="Remove Template Element"
        itemName={templateToDelete?.name}
        message={`Are you sure you want to remove this milestone/workshop element from the standard "${selectedProgram}" template?`}
        confirmLabel="Remove Element"
        onConfirm={() => {
          if (templateToDelete) {
            deleteProgramTemplateElement(templateToDelete.id);
            setTemplateToDelete(null);
          }
        }}
        onCancel={() => setTemplateToDelete(null)}
      />

      {/* Confirm Delete Custom Track Modal */}
      <ConfirmDeleteModal
        isOpen={!!trackToDelete}
        title="Delete Program Track"
        itemName={trackToDelete || ''}
        message={`Are you sure you want to delete the "${trackToDelete}" track and remove all its template elements?`}
        confirmLabel="Delete Track"
        onConfirm={() => {
          if (trackToDelete) {
            deleteProgramTrack(trackToDelete);
            setTrackToDelete(null);
            setSelectedProgram('First Year');
          }
        }}
        onCancel={() => setTrackToDelete(null)}
      />

      {/* Confirm Reset Curriculum Modal */}
      <ConfirmDeleteModal
        isOpen={isResetConfirmOpen}
        title="Reset Track Curriculum"
        itemName={selectedProgram}
        message={`Are you sure you want to reset "${selectedProgram}" template elements back to standard curriculum defaults? Any customizations made to this template track will be replaced.`}
        confirmLabel="Reset to Defaults"
        isDestructive={false}
        onConfirm={() => {
          const originals = DEFAULT_PROGRAM_TEMPLATES.filter(t => t.program === selectedProgram);
          currentElements.forEach(el => deleteProgramTemplateElement(el.id));
          originals.forEach(el => addProgramTemplateElement(el));
          setIsResetConfirmOpen(false);
        }}
        onCancel={() => setIsResetConfirmOpen(false)}
      />
    </div>
  );
};
