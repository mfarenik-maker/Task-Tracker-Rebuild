import React, { useState } from 'react';
import { ProgramType, MvMethodType } from '../../types';
import { useApp } from '../../context/AppContext';
import {
  X,
  Building2,
  MapPin,
  Plus,
  Trash2,
  CheckCircle2,
  LineChart,
  Calculator,
  GitMerge,
  RotateCcw,
} from 'lucide-react';
import { formatPhoneNumber } from '../../utils/dateAndPhoneUtils';
import { NoteEditor } from '../Common/NoteEditor';

export const AddCustomerModal: React.FC = () => {
  const {
    isAddCustomerOpen,
    setIsAddCustomerOpen,
    addCustomer,
    programTemplates,
    setSelectedCustomerId,
    setCurrentView,
    internalDirectory,
    theme,
  } = useApp();

  const [name, setName] = useState('');
  const [siteAddress, setSiteAddress] = useState('');
  const [program, setProgram] = useState<ProgramType>('First Year');
  const [kwhBaseload, setKwhBaseload] = useState<number | ''>('');
  const [thermsBaseload, setThermsBaseload] = useState<number | ''>('');
  const [kwhGoal, setKwhGoal] = useState<number | ''>('');
  const [thermsGoal, setThermsGoal] = useState<number | ''>('');
  const [description, setDescription] = useState('');
  const [mvMethod, setMvMethod] = useState<MvMethodType>('Energy Model');
  const [mvNotes, setMvNotes] = useState('');

  const [sharepoint, setSharepoint] = useState('');
  const [mural, setMural] = useState('');
  const [gazebo, setGazebo] = useState('');
  const [fileShare, setFileShare] = useState('');
  const [customName, setCustomName] = useState('');
  const [customUrl, setCustomUrl] = useState('');

  const [teamList, setTeamList] = useState<
    Array<{
      name: string;
      role: string;
      email: string;
      phone: string;
      isInternal: boolean;
      notes?: string;
    }>
  >([
    {
      name: '',
      role: 'Energy Champion',
      email: '',
      phone: '',
      isInternal: false,
    },
  ]);

  if (!isAddCustomerOpen) return null;

  const resetForm = () => {
    setName('');
    setSiteAddress('');
    setProgram('First Year');
    setKwhBaseload('');
    setThermsBaseload('');
    setKwhGoal('');
    setThermsGoal('');
    setDescription('');
    setMvMethod('Energy Model');
    setMvNotes('');
    setSharepoint('');
    setMural('');
    setGazebo('');
    setFileShare('');
    setCustomName('');
    setCustomUrl('');
    setTeamList([
      {
        name: '',
        role: 'Energy Champion',
        email: '',
        phone: '',
        isInternal: false,
      },
    ]);
  };

  const handleKwhBaseloadChange = (valStr: string) => {
    if (valStr === '') {
      setKwhBaseload('');
      setKwhGoal('');
      return;
    }
    const val = Number(valStr);
    setKwhBaseload(val);
    setKwhGoal(Math.round(val * 0.05));
  };

  const handleThermsBaseloadChange = (valStr: string) => {
    if (valStr === '') {
      setThermsBaseload('');
      setThermsGoal('');
      return;
    }
    const val = Number(valStr);
    setThermsBaseload(val);
    setThermsGoal(Math.round(val * 0.05));
  };

  const addTeamMemberRow = () => {
    setTeamList(prev => [
      ...prev,
      {
        name: '',
        role: 'Facility Engineer',
        email: '',
        phone: '',
        isInternal: false,
      },
    ]);
  };

  const removeTeamMemberRow = (index: number) => {
    setTeamList(prev => prev.filter((_, i) => i !== index));
  };

  const updateTeamRow = (index: number, field: string, value: any) => {
    const finalValue = field === 'phone' ? formatPhoneNumber(value) : value;
    setTeamList(prev =>
      prev.map((item, i) => (i === index ? { ...item, [field]: finalValue } : item))
    );
  };

  const importInternalCoach = (contactId: string) => {
    const contact = internalDirectory.find(c => c.id === contactId);
    if (!contact) return;
    setTeamList(prev => [
      ...prev,
      {
        name: contact.name,
        role: contact.role,
        email: contact.email,
        phone: contact.phone,
        isInternal: true,
      },
    ]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const validTeam = teamList.filter(m => m.name.trim() !== '');

    const newCustomer = addCustomer(
      {
        name: name.trim(),
        siteAddress: siteAddress.trim(),
        program,
        status: 'active',
        kwhBaseload: kwhBaseload === '' ? 0 : Number(kwhBaseload),
        thermsBaseload: thermsBaseload === '' ? 0 : Number(thermsBaseload),
        kwhGoal: kwhGoal === '' ? 0 : Number(kwhGoal),
        thermsGoal: thermsGoal === '' ? 0 : Number(thermsGoal),
        description: description.trim(),
        mvMethod,
        mvNotes: mvNotes.trim(),
        tools: {
          sharepoint: sharepoint.trim() || undefined,
          mural: mural.trim() || undefined,
          gazebo: gazebo.trim() || undefined,
          fileShare: fileShare.trim() || undefined,
          customName: customName.trim() || undefined,
          customUrl: customUrl.trim() || undefined,
        },
      },
      validTeam
    );

    // Reset all form fields to blank after customer is enrolled
    resetForm();

    setIsAddCustomerOpen(false);
    setSelectedCustomerId(newCustomer.id);
    setCurrentView('customers');
  };

  const availablePrograms = Array.from(
    new Set(['First Year', 'Fall Continuous', 'Winter Continuous', ...programTemplates.map(t => t.program)])
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-surface dark:bg-surface border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-3xl shadow-2xl my-8 overflow-hidden text-slate-900 dark:text-white text-xs animate-fadeIn">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/60">
          <div className="flex items-center space-x-2">
            <Building2 className="w-5 h-5" style={{ color: theme.accentColor }} />
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Enroll New Industrial Customer
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Configures site faceplate, baseloads, M&V protocol, team members, and generates program milestones
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsAddCustomerOpen(false)}
            className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-1 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Section 1 */}
          <div className="space-y-3">
            <h3
              className="text-xs font-bold uppercase tracking-wider border-b border-slate-100 dark:border-slate-800 pb-1.5"
              style={{ color: theme.mode === 'dark' ? '#ffffff' : theme.primaryColor }}
            >
              1. Site Profile & Program Track
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                  Customer Facility Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="e.g. Pacific Northwest Cold Storage LLC"
                  className="w-full bg-slate-50 dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                  Program Track *
                </label>
                <select
                  value={program}
                  onChange={e => setProgram(e.target.value as ProgramType)}
                  className="w-full bg-slate-50 dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800"
                >
                  {availablePrograms.map(p => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                  Site Physical Address *
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={siteAddress}
                    onChange={e => setSiteAddress(e.target.value)}
                    placeholder="e.g. 14200 Industrial Parkway, Gresham, OR 97030"
                    className="w-full bg-slate-50 dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 rounded-lg pl-9 pr-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 2 */}
          <div className="space-y-3 pt-2">
            <h3
              className="text-xs font-bold uppercase tracking-wider border-b border-slate-100 dark:border-slate-800 pb-1.5"
              style={{ color: theme.mode === 'dark' ? '#ffffff' : theme.primaryColor }}
            >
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
                  value={kwhBaseload}
                  onChange={e => handleKwhBaseloadChange(e.target.value)}
                  placeholder="e.g. 15,000,000"
                  className="w-full bg-slate-50 dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                  Electric Savings Goal (kWh) *
                </label>
                <input
                  type="number"
                  min="0"
                  required
                  value={kwhGoal}
                  onChange={e => setKwhGoal(e.target.value === '' ? '' : Number(e.target.value))}
                  placeholder="e.g. 750,000 (auto 5%)"
                  className="w-full bg-slate-50 dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                  Gas Baseload (Therms / yr) *
                </label>
                <input
                  type="number"
                  min="0"
                  required
                  value={thermsBaseload}
                  onChange={e => handleThermsBaseloadChange(e.target.value)}
                  placeholder="e.g. 350,000"
                  className="w-full bg-slate-50 dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                  Gas Savings Goal (Therms) *
                </label>
                <input
                  type="number"
                  min="0"
                  required
                  value={thermsGoal}
                  onChange={e => setThermsGoal(e.target.value === '' ? '' : Number(e.target.value))}
                  placeholder="e.g. 17,500 (auto 5%)"
                  className="w-full bg-slate-50 dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800"
                />
              </div>
            </div>
          </div>

          {/* Section 3 */}
          <div className="space-y-3 pt-2">
            <h3
              className="text-xs font-bold uppercase tracking-wider border-b border-slate-100 dark:border-slate-800 pb-1.5 flex items-center justify-between"
              style={{ color: theme.mode === 'dark' ? '#ffffff' : theme.primaryColor }}
            >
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
                    const isSelected = mvMethod === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => setMvMethod(option.id)}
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
                                ? 'border-amber-400 bg-amber-400'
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
                  value={mvNotes}
                  onChange={e => setMvNotes(e.target.value)}
                  placeholder="e.g. Weather normalized regression for electric, project calcs for steam boiler"
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800 text-xs"
                />
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                  Free-Form Notes & Process Description
                </label>
                <NoteEditor
                  rows={2}
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="Primary manufacturing processes, SEUs (induction furnace, chillers, boilers), operating shifts..."
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800"
                />
              </div>
            </div>
          </div>

          {/* Section 4 */}
          <div className="space-y-3 pt-2">
            <h3
              className="text-xs font-bold uppercase tracking-wider border-b border-slate-100 dark:border-slate-800 pb-1.5"
              style={{ color: theme.mode === 'dark' ? '#ffffff' : theme.primaryColor }}
            >
              4. Key Collaboration Tools Links
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                  SharePoint Site / Folder URL
                </label>
                <input
                  type="url"
                  value={sharepoint}
                  onChange={e => setSharepoint(e.target.value)}
                  placeholder="https://sharepoint.com/..."
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                  Mural Workspace URL
                </label>
                <input
                  type="url"
                  value={mural}
                  onChange={e => setMural(e.target.value)}
                  placeholder="https://app.mural.co/..."
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                  Gazebo Utility URL
                </label>
                <input
                  type="url"
                  value={gazebo}
                  onChange={e => setGazebo(e.target.value)}
                  placeholder="https://gazebo.utilitysem.com/..."
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                  Filesharing Link
                </label>
                <input
                  type="url"
                  value={fileShare}
                  onChange={e => setFileShare(e.target.value)}
                  placeholder="OneDrive, Google Drive, Box, Dropbox..."
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800"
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
                  value={customName}
                  onChange={e => setCustomName(e.target.value)}
                  placeholder="e.g. Submeter Portal, Power BI Dashboard"
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                  Custom Tool URL
                </label>
                <input
                  type="url"
                  value={customUrl}
                  onChange={e => setCustomUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800"
                />
              </div>
            </div>
          </div>

          {/* Section 5: Team Members */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-1.5">
              <h3
                className="text-xs font-bold uppercase tracking-wider"
                style={{ color: theme.mode === 'dark' ? '#ffffff' : theme.primaryColor }}
              >
                5. Site Energy Team Members
              </h3>

              <div className="flex items-center space-x-2">
                {internalDirectory.length > 0 && (
                  <select
                    onChange={e => {
                      if (e.target.value) {
                        importInternalCoach(e.target.value);
                        e.target.value = '';
                      }
                    }}
                    className="bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-2 py-1 text-slate-700 dark:text-slate-300 text-xs"
                  >
                    <option value="">+ Import Coach from Directory</option>
                    {internalDirectory.map(d => (
                      <option key={d.id} value={d.id}>
                        {d.name} ({d.role})
                      </option>
                    ))}
                  </select>
                )}

                <button
                  type="button"
                  onClick={addTeamMemberRow}
                  className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 px-2 py-1 rounded text-xs font-semibold flex items-center space-x-1"
                >
                  <Plus className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                  <span>Add Member</span>
                </button>
              </div>
            </div>

            <div className="space-y-2.5">
              {teamList.map((member, index) => (
                <div
                  key={index}
                  className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center"
                >
                  <div className="sm:col-span-3">
                    <input
                      type="text"
                      placeholder="Name *"
                      value={member.name}
                      onChange={e => updateTeamRow(index, 'name', e.target.value)}
                      className="w-full bg-surface dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded px-2.5 py-1.5 text-slate-900 dark:text-white"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <input
                      type="text"
                      placeholder="Role (e.g. Champion)"
                      value={member.role}
                      onChange={e => updateTeamRow(index, 'role', e.target.value)}
                      className="w-full bg-surface dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded px-2.5 py-1.5 text-slate-900 dark:text-white"
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <input
                      type="email"
                      placeholder="Email"
                      value={member.email}
                      onChange={e => updateTeamRow(index, 'email', e.target.value)}
                      className="w-full bg-surface dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded px-2.5 py-1.5 text-slate-900 dark:text-white"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <input
                      type="tel"
                      placeholder="(555) 000-0000"
                      value={member.phone}
                      onChange={e => updateTeamRow(index, 'phone', e.target.value)}
                      className="w-full bg-surface dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded px-2.5 py-1.5 text-slate-900 dark:text-white font-mono text-[11px]"
                    />
                  </div>

                  <div className="sm:col-span-1">
                    <select
                      value={member.isInternal ? 'internal' : 'external'}
                      onChange={e => updateTeamRow(index, 'isInternal', e.target.value === 'internal')}
                      className={`w-full border rounded px-1.5 py-1.5 font-semibold text-[10px] ${
                        member.isInternal
                          ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-300'
                          : 'bg-surface dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                      }`}
                      title={member.isInternal ? 'Internal Coach' : 'Facility Team'}
                    >
                      <option value="external">Site</option>
                      <option value="internal">Coach</option>
                    </select>
                  </div>

                  <div className="sm:col-span-1 text-right">
                    {teamList.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeTeamMemberRow(index)}
                        className="p-1 text-slate-400 hover:text-red-700 dark:hover:text-red-400"
                        title="Remove member"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              * Any contacts marked <strong>"Internal"</strong> are automatically saved into your internal directory for future reuse across sites.
            </p>
          </div>

          {/* Footer Actions */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={resetForm}
              className="text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 text-xs font-semibold px-3 py-1.5 rounded-lg border border-transparent hover:border-slate-200 dark:hover:border-slate-700 transition-colors flex items-center justify-center space-x-1.5"
              title="Reset all form fields to blank"
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
              <span>Reset to Blank</span>
            </button>

            <div className="flex items-center justify-end space-x-2">
              <button
                type="button"
                onClick={() => setIsAddCustomerOpen(false)}
                className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 px-4 py-2 rounded-lg font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                style={{ backgroundColor: theme.primaryColor }}
                className="hover:opacity-90 text-white px-5 py-2 rounded-lg font-bold shadow-xs flex items-center space-x-1.5 transition-all active:scale-95"
              >
                <CheckCircle2 className="w-4 h-4" style={{ color: theme.accentColor }} />
                <span>Enroll & Generate Cohort Timeline</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
