import React, { useState, useEffect } from 'react';
import { Customer, ProgramType, normalizeMvMethod, MvMethodType } from '../../types';
import { useApp } from '../../context/AppContext';
import { NoteEditor } from '../Common/NoteEditor';
import {
  X,
  Save,
  Building2,
  MapPin,
  LineChart,
  Calculator,
  GitMerge,
} from 'lucide-react';

interface EditFaceplateModalProps {
  customer: Customer;
  isOpen: boolean;
  onClose: () => void;
}

export const EditFaceplateModal: React.FC<EditFaceplateModalProps> = ({
  customer,
  isOpen,
  onClose,
}) => {
  const { updateCustomer, programTemplates, theme } = useApp();

  const availablePrograms = Array.from(
    new Set(['First Year', 'Fall Continuous', 'Winter Continuous', ...programTemplates.map(t => t.program)])
  );

  const [formData, setFormData] = useState<Customer>(() => ({
    ...customer,
    tools: { ...(customer.tools || {}) },
  }));

  useEffect(() => {
    if (isOpen) {
      setFormData({
        ...customer,
        tools: { ...(customer.tools || {}) },
      });
    }
  }, [isOpen, customer]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const tools = formData.tools || {};
    updateCustomer({
      ...formData,
      id: customer.id,
      tools: {
        sharepoint: tools.sharepoint?.trim() || undefined,
        mural: tools.mural?.trim() || undefined,
        gazebo: tools.gazebo?.trim() || undefined,
        fileShare: tools.fileShare?.trim() || undefined,
        customName: tools.customName?.trim() || undefined,
        customUrl: tools.customUrl?.trim() || undefined,
      },
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-surface dark:bg-surface border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-3xl shadow-2xl my-8 overflow-hidden text-slate-900 dark:text-white text-xs animate-fadeIn">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/60">
          <div className="flex items-center space-x-2">
            <Building2 className="w-5 h-5" style={{ color: theme.accentColor }} />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Edit Faceplate: <span style={{ color: theme.accentColor }}>{customer.name}</span>
            </h2>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-1 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* General Information */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800 pb-1.5">
              1. General Facility Information
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                  Customer Facility Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                  SEM Program Track *
                </label>
                <select
                  value={formData.program}
                  onChange={e => setFormData({ ...formData, program: e.target.value as ProgramType })}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800"
                >
                  {availablePrograms.map(prog => (
                    <option key={prog} value={prog}>
                      {prog}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                  Physical Site Address *
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={formData.siteAddress}
                    onChange={e => setFormData({ ...formData, siteAddress: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg pl-9 pr-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Baseload & Goals */}
          <div className="space-y-3 pt-2">
            <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800 pb-1.5">
              2. Annual Baseload Energy & Savings Goals
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                  Electric Baseload (kWh / yr) *
                </label>
                <input
                  type="number"
                  min="0"
                  required
                  value={formData.kwhBaseload}
                  onChange={e => setFormData({ ...formData, kwhBaseload: Number(e.target.value) || 0 })}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                  Annual Electric Savings Goal (kWh / yr) *
                </label>
                <input
                  type="number"
                  min="0"
                  required
                  value={formData.kwhGoal}
                  onChange={e => setFormData({ ...formData, kwhGoal: Number(e.target.value) || 0 })}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                  Natural Gas Baseload (therms / yr) *
                </label>
                <input
                  type="number"
                  min="0"
                  required
                  value={formData.thermsBaseload}
                  onChange={e => setFormData({ ...formData, thermsBaseload: Number(e.target.value) || 0 })}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                  Annual Gas Savings Goal (therms / yr) *
                </label>
                <input
                  type="number"
                  min="0"
                  required
                  value={formData.thermsGoal}
                  onChange={e => setFormData({ ...formData, thermsGoal: Number(e.target.value) || 0 })}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800"
                />
              </div>
            </div>
          </div>

          {/* M&V Methodology */}
          <div className="space-y-3 pt-2">
            <h3 className="text-xs font-bold uppercase tracking-wider border-b border-slate-100 dark:border-slate-800 pb-1.5 flex items-center justify-between" style={{ color: theme.mode === 'dark' ? '#ffffff' : theme.primaryColor }}>
              <span>3. Savings Measurement & Verification (M&V)</span>
              <span className="text-[10px] text-slate-400 font-normal">Choose 1 of 3 tracking methods</span>
            </h3>

            <div className="space-y-3">
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1.5">
                  Savings Tracking Methodology *
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {[
                    {
                      id: 'Energy Model' as MvMethodType,
                      title: 'Energy Model',
                      subtitle: 'Top-down statistical regression or utility interval model',
                      Icon: LineChart,
                    },
                    {
                      id: 'Project-Based Calcs' as MvMethodType,
                      title: 'Project-Based Calcs',
                      subtitle: 'Bottom-up engineering calculations per individual measure',
                      Icon: Calculator,
                    },
                    {
                      id: 'Combination' as MvMethodType,
                      title: 'Combination',
                      subtitle: 'Uses both an energy model and project-based calcs',
                      Icon: GitMerge,
                    },
                  ].map(option => {
                    const isSelected = normalizeMvMethod(formData.mvMethod) === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => setFormData({ ...formData, mvMethod: option.id })}
                        style={isSelected ? { backgroundColor: theme.primaryColor } : undefined}
                        className={`p-3 rounded-xl border text-left transition-all relative flex flex-col justify-between ${
                          isSelected
                            ? 'text-white border-transparent shadow-xs'
                            : 'bg-slate-50 dark:bg-slate-800/80 hover:bg-surface dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <option.Icon
                            className={`w-4 h-4 ${isSelected ? '' : 'text-slate-500'}`}
                            style={isSelected ? { color: theme.accentColor } : undefined}
                          />
                          <span
                            className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
                              isSelected
                                ? 'bg-amber-400 border-amber-400'
                                : 'border-slate-300 dark:border-slate-600 bg-surface dark:bg-slate-700'
                            }`}
                            style={isSelected ? { backgroundColor: theme.accentColor, borderColor: theme.accentColor } : undefined}
                          >
                            {isSelected && (
                              <span className="w-1.5 h-1.5 rounded-full bg-slate-900" />
                            )}
                          </span>
                        </div>
                        <div className="font-bold text-xs leading-tight mb-1">
                          {option.title}
                        </div>
                        <div
                          className={`text-[10px] leading-relaxed ${
                            isSelected ? 'text-slate-200' : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {option.subtitle}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1 flex items-center justify-between">
                  <span>M&V Notes / Specifics</span>
                  <span className="text-[10px] text-slate-400 font-normal">Optional</span>
                </label>
                <input
                  type="text"
                  value={formData.mvNotes || ''}
                  onChange={e => setFormData({ ...formData, mvNotes: e.target.value })}
                  placeholder="e.g. Weather normalized regression model calibrated to 15-minute interval power data"
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800 text-xs"
                />
              </div>
            </div>
          </div>

          {/* Tools & Links */}
          <div className="space-y-3 pt-2">
            <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800 pb-1.5">
              4. Key Collaboration Tools Links
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                  SharePoint Site / Folder URL
                </label>
                <input
                  type="url"
                  placeholder="https://company.sharepoint.com/..."
                  value={formData.tools.sharepoint || ''}
                  onChange={e =>
                    setFormData({
                      ...formData,
                      tools: { ...formData.tools, sharepoint: e.target.value },
                    })
                  }
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800 text-xs"
                />
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                  Mural Board
                </label>
                <input
                  type="url"
                  placeholder="https://app.mural.co/t/..."
                  value={formData.tools.mural || ''}
                  onChange={e =>
                    setFormData({
                      ...formData,
                      tools: { ...formData.tools, mural: e.target.value },
                    })
                  }
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800 text-xs"
                />
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                  Gazebo Link
                </label>
                <input
                  type="url"
                  placeholder="https://gazebo.utility.com/..."
                  value={formData.tools.gazebo || ''}
                  onChange={e =>
                    setFormData({
                      ...formData,
                      tools: { ...formData.tools, gazebo: e.target.value },
                    })
                  }
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800 text-xs"
                />
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                  Filesharing Link
                </label>
                <input
                  type="url"
                  placeholder="OneDrive, Google Drive, Box, Dropbox..."
                  value={formData.tools.fileShare || ''}
                  onChange={e =>
                    setFormData({
                      ...formData,
                      tools: { ...formData.tools, fileShare: e.target.value },
                    })
                  }
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                  Custom Tool Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Submeter Portal, Power BI Dashboard"
                  value={formData.tools.customName || ''}
                  onChange={e =>
                    setFormData({
                      ...formData,
                      tools: { ...formData.tools, customName: e.target.value },
                    })
                  }
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800 text-xs"
                />
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                  Custom Tool URL
                </label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={formData.tools.customUrl || ''}
                  onChange={e =>
                    setFormData({
                      ...formData,
                      tools: { ...formData.tools, customUrl: e.target.value },
                    })
                  }
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800 text-xs"
                />
              </div>
            </div>
          </div>

          {/* Plant Processes & Free-form Notes */}
          <div className="space-y-3 pt-2">
            <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800 pb-1.5">
              5. Plant Operating Profile & Notes
            </h3>

            <div>
              <NoteEditor
                rows={3}
                value={formData.description}
                onChange={e => setFormData({ ...formData, description: e.target.value })}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800 leading-relaxed"
              />
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end space-x-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 px-4 py-2 rounded-lg font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              style={{ backgroundColor: theme.primaryColor }}
              className="hover:opacity-90 text-white px-5 py-2 rounded-lg font-bold shadow-xs flex items-center space-x-1"
            >
              <Save className="w-4 h-4" style={{ color: theme.accentColor }} />
              <span>Save Faceplate Changes</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
