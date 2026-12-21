import React, { useState, useEffect } from 'react';
import { Customer, normalizeMvMethod, MvMethodType } from '../../types';
import { useApp } from '../../context/AppContext';
import { ConfirmDeleteModal } from '../Modals/ConfirmDeleteModal';
import { formatDisplayDate } from '../../utils/dateAndPhoneUtils';
import {
  ArrowLeft,
  Edit3,
  Archive,
  MapPin,
  ExternalLink,
  Zap,
  Flame,
  CheckCircle2,
  Layers,
  FileSpreadsheet,
  Globe,
  Copy,
  Check,
  ShieldCheck,
  LineChart,
  Calculator,
  GitMerge,
  FileDown,
  FolderUp,
  ArrowRightLeft,
  X,
  Users,
} from 'lucide-react';
import { CustomerInfoPdfModal } from './CustomerInfoPdfModal';
import { trackStyle } from '../../utils/trackColors';
import { FormattedText } from '../Common/FormattedText';

interface CustomerFaceplateProps {
  customer: Customer;
  onEdit: () => void;
  /** Opens the energy team window */
  onOpenEnergyTeam?: () => void;
}

export const CustomerFaceplate: React.FC<CustomerFaceplateProps> = ({ customer, onEdit, onOpenEnergyTeam }) => {
  const {
    setSelectedCustomerId,
    setCurrentView,
    archiveCustomer,
    updateCustomer,
    programTemplates,
    getCustomerSavingsStats,
    teamMembers,
    theme,
  } = useApp();
  const siteTeam = teamMembers.filter(m => m.customerId === customer.id);
  const [copiedLink, setCopiedLink] = useState<string | null>(null);
  const [isArchiveConfirmOpen, setIsArchiveConfirmOpen] = useState(false);
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);
  const [pendingTrackMove, setPendingTrackMove] = useState<string | null>(null);

  const tools = customer.tools || {};
  const availablePrograms = Array.from(
    new Set([
      'First Year',
      'Fall Continuous',
      'Winter Continuous',
      ...programTemplates.map(t => t.program),
    ])
  );

  useEffect(() => {
    if (!pendingTrackMove) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPendingTrackMove(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [pendingTrackMove]);

  const stats = getCustomerSavingsStats(customer.id);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedLink(label);
    setTimeout(() => setCopiedLink(null), 2000);
  };


  return (
    <div className="bg-surface dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm space-y-6 text-slate-800 dark:text-slate-100 transition-colors">
      {/* Top Header & Breadcrumb Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center space-x-3">
          <button
            onClick={() => {
              setSelectedCustomerId(null);
              setCurrentView('customers');
            }}
            className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 p-2 rounded-lg transition-colors flex items-center gap-1.5 text-xs font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Customers</span>
          </button>

          <span className={`text-xs font-bold px-3 py-1 rounded-full border track-badge`}
                  style={trackStyle(customer.program, theme.preset)}>
            {customer.program} Track
          </span>

          <select
            aria-label="Move to track"
            value=""
            onChange={e => {
              const nextTrack = e.target.value;
              if (nextTrack && nextTrack !== customer.program) {
                setPendingTrackMove(nextTrack);
              }
            }}
            className="bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-500/40 transition-colors"
            title="Move customer site to a different program track"
          >
            <option value="" disabled>
              Move to track...
            </option>
            {availablePrograms.map(prog => (
              <option key={prog} value={prog} disabled={prog === customer.program}>
                {prog}
                {prog === customer.program ? ' (current)' : ''}
              </option>
            ))}
          </select>

          <span className="text-xs bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 font-semibold px-2.5 py-1 rounded-full flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>SharePoint Linked</span>
          </span>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setIsPdfModalOpen(true)}
            className="bg-surface dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-colors shadow-2xs"
            title="Export clean 1-pager briefing with faceplate details, connected tools, and customer team (PDF)"
          >
            <FileDown className="w-3.5 h-3.5 text-amber-500" />
            <span>Export PDF Briefing</span>
          </button>

          <button
            onClick={onEdit}
            style={{ backgroundColor: theme.primaryColor }}
            className="hover:opacity-90 text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-opacity shadow-2xs"
          >
            <Edit3 className="w-3.5 h-3.5" style={{ color: theme.accentColor }} />
            <span>Edit Faceplate</span>
          </button>

          <button
            onClick={() => setIsArchiveConfirmOpen(true)}
            className="bg-surface dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 hover:text-amber-800 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium flex items-center space-x-1 transition-colors"
          >
            <Archive className="w-3.5 h-3.5" />
            <span>Archive</span>
          </button>
        </div>
      </div>

      {/* Main Faceplate Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Info & Baseloads (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              {customer.name}
            </h1>
            <div className="flex items-center text-xs text-slate-500 mt-1 flex-wrap gap-x-4 gap-y-1">
              <a
                href={`https://maps.google.com/?q=${encodeURIComponent(customer.siteAddress)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors font-medium"
              >
                <MapPin className="w-3.5 h-3.5 mr-1 text-slate-400" />
                <span>{customer.siteAddress}</span>
                <ExternalLink className="w-3 h-3 ml-1 text-slate-400" />
              </a>
              <span>•</span>
              <span>Enrolled: {formatDisplayDate(customer.createdAt)}</span>
              <span>•</span>
              <span className="text-emerald-700 dark:text-emerald-400 font-bold uppercase tracking-wider">
                Active Site
              </span>
            </div>
          </div>

          {/* Baseload & Goals Performance Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            {/* Electric Baseload Card */}
            <div className="bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <div className="p-1.5 bg-amber-100 dark:bg-amber-900/40 rounded-md text-amber-700 dark:text-amber-300">
                    <Zap className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Electric Baseload
                    </div>
                    <div className="text-base font-black text-slate-900 dark:text-white">
                      {(customer.kwhBaseload / 1000000).toFixed(2)}M <span className="text-xs text-slate-500 font-normal">kWh/yr</span>
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Goal</div>
                  <div className="text-xs font-bold text-amber-800 dark:text-amber-300">
                    {(customer.kwhGoal / 1000).toFixed(0)}k kWh
                  </div>
                </div>
              </div>

              {/* Progress */}
              <div className="mt-3 pt-2.5 border-t border-slate-200 dark:border-slate-700 text-xs">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-slate-600 dark:text-slate-400 text-[11px]">Estimated Progress:</span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {(stats.estimatedKwh / 1000).toFixed(0)}k kWh ({stats.kwhGoalPercent}%)
                  </span>
                </div>
                <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-amber-400 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${Math.min(100, stats.kwhGoalPercent)}%` }}
                  />
                </div>
                <div className="flex justify-between items-center text-[10px] text-slate-500 mt-1.5">
                  <span>Weighted: <strong>{(stats.weightedKwh / 1000).toFixed(0)}k kWh</strong></span>
                  <span className="text-emerald-700 dark:text-emerald-400 font-semibold flex items-center gap-0.5">
                    <CheckCircle2 className="w-2.5 h-2.5" />
                    Verified: {(stats.verifiedKwh / 1000).toFixed(0)}k kWh
                  </span>
                </div>
              </div>
            </div>

            {/* Natural Gas Baseload Card */}
            <div className="bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <div className="p-1.5 bg-orange-100 dark:bg-orange-900/40 rounded-md text-orange-700 dark:text-orange-300">
                    <Flame className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Gas Baseload
                    </div>
                    <div className="text-base font-black text-slate-900 dark:text-white">
                      {customer.thermsBaseload.toLocaleString()} <span className="text-xs text-slate-500 font-normal">therms/yr</span>
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Goal</div>
                  <div className="text-xs font-bold text-orange-800 dark:text-orange-300">
                    {customer.thermsGoal.toLocaleString()} th
                  </div>
                </div>
              </div>

              {/* Progress */}
              <div className="mt-3 pt-2.5 border-t border-slate-200 dark:border-slate-700 text-xs">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-slate-600 dark:text-slate-400 text-[11px]">Estimated Progress:</span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {stats.estimatedTherms.toLocaleString()} th ({stats.thermsGoalPercent}%)
                  </span>
                </div>
                <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-orange-400 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${Math.min(100, stats.thermsGoalPercent)}%` }}
                  />
                </div>
                <div className="flex justify-between items-center text-[10px] text-slate-500 mt-1.5">
                  <span>Weighted: <strong>{stats.weightedTherms.toLocaleString()} th</strong></span>
                  <span className="text-emerald-700 dark:text-emerald-400 font-semibold flex items-center gap-0.5">
                    <CheckCircle2 className="w-2.5 h-2.5" />
                    Verified: {stats.verifiedTherms.toLocaleString()} th
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Plant Description / Coach Notes Box */}
          <div className="bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 rounded-xl p-3.5 text-xs text-slate-700 dark:text-slate-300">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                Facility & Operational Process Profile
              </span>
              <span className="text-[10px] text-slate-400">Coach Briefing Notes</span>
            </div>
            <p className="leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-wrap break-words">
              {customer.description ? <FormattedText text={customer.description} /> : 'No facility process notes entered yet. Click "Edit Faceplate" to update.'}
            </p>
          </div>
        </div>

        {/* M&V Method & Connected Tools (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          {/* M&V Methodology Card */}
          {(() => {
            const mvType = normalizeMvMethod(customer.mvMethod);
            const getMvConfig = (type: MvMethodType) => {
              switch (type) {
                case 'Energy Model':
                  return {
                    label: 'Energy Model',
                    shortLabel: 'Energy Model',
                    subLabel: 'Top-down statistical regression or utility interval model',
                    badgeClass: 'bg-blue-50 dark:bg-blue-950/60 text-blue-900 dark:text-blue-200 border-blue-200 dark:border-blue-800',
                    iconBg: 'bg-blue-100 dark:bg-blue-900/60 text-blue-800 dark:text-blue-300',
                    dotClass: 'bg-blue-600',
                    Icon: LineChart,
                  };
                case 'Project-Based Calcs':
                  return {
                    label: 'Project-Based Calcs',
                    shortLabel: 'Project Calcs',
                    subLabel: 'Bottom-up engineering calculations per individual measure',
                    badgeClass: 'bg-emerald-50 text-emerald-900 border-emerald-200',
                    iconBg: 'bg-emerald-100 text-emerald-800',
                    dotClass: 'bg-emerald-600',
                    Icon: Calculator,
                  };
                case 'Combination':
                  return {
                    label: 'Combination (Model + Calcs)',
                    shortLabel: 'Combination',
                    subLabel: 'Hybrid energy model and project-based engineering calcs',
                    badgeClass: 'bg-amber-50 text-amber-950 border-amber-300',
                    iconBg: 'bg-amber-100 text-amber-900',
                    dotClass: 'bg-amber-600',
                    Icon: GitMerge,
                  };
              }
            };
            const currentCfg = getMvConfig(mvType);

            return (
              <div className="bg-slate-50/70 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
                  <div className="flex items-center space-x-1.5">
                    <Layers className="w-4 h-4" style={{ color: theme.accentColor }} />
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                      M&V Savings Method
                    </span>
                  </div>
                  <button
                    onClick={onEdit}
                    className="font-semibold text-xs flex items-center gap-1 hover:underline"
                    style={{ color: theme.accentColor }}
                    title="Change M&V tracking method"
                  >
                    <Edit3 className="w-3 h-3" />
                    <span>Edit</span>
                  </button>
                </div>

                {/* Primary Selection Card */}
                <div className="bg-surface dark:bg-slate-800/90 rounded-xl p-3 border border-slate-200 dark:border-slate-700 shadow-2xs space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center space-x-2.5 min-w-0">
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${currentCfg.iconBg}`}
                      >
                        <currentCfg.Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-black text-sm text-slate-900 dark:text-white tracking-tight">
                          {currentCfg.label}
                        </div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight truncate">
                          {currentCfg.subLabel}
                        </div>
                      </div>
                    </div>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${currentCfg.badgeClass}`}
                    >
                      Active
                    </span>
                  </div>

                  {customer.mvNotes && (
                    <div className="text-[11px] text-slate-600 dark:text-slate-300 pt-2 border-t border-slate-100 dark:border-slate-750 flex items-start gap-1.5 leading-relaxed">
                      <span className="font-bold text-slate-700 dark:text-slate-200 shrink-0">Notes:</span>
                      <span className="text-slate-600 dark:text-slate-300">{customer.mvNotes}</span>
                    </div>
                  )}
                </div>

                {/* 3-Option Toggle Visual Indicator */}
                <div className="grid grid-cols-3 gap-1.5 pt-0.5">
                  {(['Energy Model', 'Project-Based Calcs', 'Combination'] as MvMethodType[]).map(
                    type => {
                      const isCurrent = mvType === type;
                      const cfg = getMvConfig(type);
                      return (
                        <button
                          key={type}
                          type="button"
                          onClick={onEdit}
                          style={
                            isCurrent
                              ? { backgroundColor: theme.primaryColor, color: '#ffffff' }
                              : undefined
                          }
                          className={`text-center p-2 rounded-lg border text-[10px] transition-all flex flex-col items-center justify-center gap-1 ${
                            isCurrent
                              ? 'font-bold shadow-2xs'
                              : 'bg-surface dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-750'
                          }`}
                          title={`Click to set as ${cfg.label} in Edit Faceplate`}
                        >
                          <cfg.Icon
                            className="w-3.5 h-3.5"
                            style={isCurrent ? { color: theme.accentColor } : undefined}
                          />
                          <span className="truncate w-full leading-tight font-medium">
                            {cfg.shortLabel}
                          </span>
                          <span
                            style={isCurrent ? { color: theme.accentColor } : undefined}
                            className={`text-[9px] ${
                              isCurrent ? 'font-bold' : 'text-slate-400 dark:text-slate-500'
                            }`}
                          >
                            {isCurrent ? '● Selected' : 'Option'}
                          </span>
                        </button>
                      );
                    }
                  )}
                </div>
              </div>
            );
          })()}

          {/* Connected Tools Bar */}
          <div className="bg-slate-50/70 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
            <div className="flex items-center justify-between pb-2 mb-2.5 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center space-x-1.5">
                <Globe className="w-4 h-4 text-slate-700 dark:text-slate-300" />
                <span className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                  Connected SEM Tools
                </span>
              </div>
            </div>

            <div className="space-y-2">
              {/* SharePoint Link */}
              <div className="flex items-center justify-between bg-surface dark:bg-slate-800/80 p-2 rounded-lg border border-slate-200 dark:border-slate-700">
                <div className="flex items-center space-x-2 min-w-0 pr-2">
                  <div className="p-1 bg-blue-100 dark:bg-blue-950/70 rounded text-blue-700 dark:text-blue-300">
                    <FileSpreadsheet className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-800 dark:text-slate-100">SharePoint Folder</div>
                    <div className="text-[10px] text-slate-400 dark:text-slate-500 truncate max-w-[140px]">
                      {tools.sharepoint || 'Not configured'}
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-1 shrink-0">
                  {tools.sharepoint ? (
                    <>
                      <button
                        onClick={() => copyToClipboard(tools.sharepoint!, 'sp')}
                        className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded"
                        title="Copy"
                      >
                        {copiedLink === 'sp' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                      <a
                        href={tools.sharepoint}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-blue-600 hover:bg-blue-700 text-white p-1 rounded text-xs flex items-center"
                        title="Open SharePoint"
                      >
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </>
                  ) : (
                    <button onClick={onEdit} className="text-[11px] hover:underline" style={{ color: theme.accentColor }}>
                      + Add
                    </button>
                  )}
                </div>
              </div>

              {/* Mural Link */}
              <div className="flex items-center justify-between bg-surface dark:bg-slate-800/80 p-2 rounded-lg border border-slate-200 dark:border-slate-700">
                <div className="flex items-center space-x-2 min-w-0 pr-2">
                  <div className="p-1 bg-pink-100 dark:bg-pink-950/70 rounded text-pink-700 dark:text-pink-300">
                    <Layers className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-800 dark:text-slate-100">Mural Board</div>
                    <div className="text-[10px] text-slate-400 dark:text-slate-500 truncate max-w-[140px]">
                      {tools.mural || 'Not configured'}
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-1 shrink-0">
                  {tools.mural ? (
                    <>
                      <button
                        onClick={() => copyToClipboard(tools.mural!, 'mural')}
                        className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded"
                        title="Copy Mural Link"
                      >
                        {copiedLink === 'mural' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                      <a
                        href={tools.mural}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-pink-600 hover:bg-pink-700 text-white p-1 rounded text-xs flex items-center"
                        title="Open Mural"
                      >
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </>
                  ) : (
                    <button onClick={onEdit} className="text-[11px] hover:underline" style={{ color: theme.accentColor }}>
                      + Add
                    </button>
                  )}
                </div>
              </div>

              {/* Gazebo Link */}
              <div className="flex items-center justify-between bg-surface dark:bg-slate-800/80 p-2 rounded-lg border border-slate-200 dark:border-slate-700">
                <div className="flex items-center space-x-2 min-w-0 pr-2">
                  <div className="p-1 bg-purple-100 dark:bg-purple-950/70 rounded text-purple-700 dark:text-purple-300">
                    <Zap className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-800 dark:text-slate-100">Gazebo Platform</div>
                    <div className="text-[10px] text-slate-400 dark:text-slate-500 truncate max-w-[140px]">
                      {tools.gazebo || 'Not configured'}
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-1 shrink-0">
                  {tools.gazebo ? (
                    <>
                      <button
                        onClick={() => copyToClipboard(tools.gazebo!, 'gazebo')}
                        className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded"
                        title="Copy Gazebo Link"
                      >
                        {copiedLink === 'gazebo' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                      <a
                        href={tools.gazebo}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-purple-600 hover:bg-purple-700 text-white p-1 rounded text-xs flex items-center"
                        title="Open Gazebo"
                      >
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </>
                  ) : (
                    <button onClick={onEdit} className="text-[11px] hover:underline" style={{ color: theme.accentColor }}>
                      + Add
                    </button>
                  )}
                </div>
              </div>

              {/* Filesharing Link */}
              <div className="flex items-center justify-between bg-surface dark:bg-slate-800/80 p-2 rounded-lg border border-slate-200 dark:border-slate-700">
                <div className="flex items-center space-x-2 min-w-0 pr-2">
                  <div className="p-1 bg-emerald-100 dark:bg-emerald-950/70 rounded text-emerald-700 dark:text-emerald-300">
                    <FolderUp className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-800 dark:text-slate-100">Filesharing Link</div>
                    <div className="text-[10px] text-slate-400 dark:text-slate-500 truncate max-w-[140px]">
                      {tools.fileShare || 'Not configured'}
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-1 shrink-0">
                  {tools.fileShare ? (
                    <>
                      <button
                        onClick={() => copyToClipboard(tools.fileShare!, 'fs')}
                        className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded"
                        title="Copy Fileshare Link"
                      >
                        {copiedLink === 'fs' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                      <a
                        href={tools.fileShare}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-emerald-600 hover:bg-emerald-700 text-white p-1 rounded text-xs flex items-center"
                        title="Open Filesharing Link"
                      >
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </>
                  ) : (
                    <button onClick={onEdit} className="text-[11px] hover:underline" style={{ color: theme.accentColor }}>
                      + Add
                    </button>
                  )}
                </div>
              </div>

              {/* Custom Link */}
              {(tools.customUrl || tools.customName) && (
                <div className="flex items-center justify-between bg-surface dark:bg-slate-800/80 p-2 rounded-lg border border-slate-200 dark:border-slate-700">
                  <div className="flex items-center space-x-2 min-w-0 pr-2">
                    <div className="p-1 bg-amber-100 dark:bg-amber-950/70 rounded text-amber-700 dark:text-amber-300">
                      <Globe className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                        {tools.customName || 'Custom Telemetry'}
                      </div>
                      <div className="text-[10px] text-slate-400 dark:text-slate-500 truncate max-w-[140px]">
                        {tools.customUrl || 'No URL configured'}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-1 shrink-0">
                    {tools.customUrl ? (
                      <>
                        <button
                          onClick={() => copyToClipboard(tools.customUrl!, 'custom')}
                          className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded"
                          title="Copy Custom Link"
                        >
                          {copiedLink === 'custom' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                        <a
                          href={tools.customUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ backgroundColor: theme.primaryColor }}
                          className="text-white hover:opacity-90 p-1 rounded text-xs flex items-center"
                          title={`Open ${tools.customName || 'Custom Link'}`}
                        >
                          <ExternalLink className="w-3 h-3" style={{ color: theme.accentColor }} />
                        </a>
                      </>
                    ) : (
                      <button onClick={onEdit} className="text-[11px] hover:underline" style={{ color: theme.accentColor }}>
                        + Add URL
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Energy Team box: opens the full energy team in a window */}
          <div className="bg-slate-50/70 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
            <div className="flex items-center justify-between pb-2 mb-2.5 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center space-x-1.5">
                <Users className="w-4 h-4 text-slate-700 dark:text-slate-300" />
                <span className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                  Energy Team
                </span>
                <span className="text-[10px] px-1.5 rounded-full font-bold bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                  {siteTeam.length}
                </span>
              </div>
            </div>

            {siteTeam.length > 0 ? (
              <ul className="space-y-1.5 mb-3">
                {siteTeam.slice(0, 3).map(member => (
                  <li key={member.id} className="flex items-center justify-between gap-2 text-xs min-w-0">
                    <span className="font-semibold text-slate-800 dark:text-slate-100 truncate">{member.name}</span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate shrink-0 max-w-[55%] text-right">
                      {member.role}
                    </span>
                  </li>
                ))}
                {siteTeam.length > 3 && (
                  <li className="text-[11px] text-slate-500 dark:text-slate-400">+ {siteTeam.length - 3} more</li>
                )}
              </ul>
            ) : (
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-3">No team members added yet.</p>
            )}

            <button
              type="button"
              onClick={onOpenEnergyTeam}
              style={{ backgroundColor: theme.primaryColor, color: '#ffffff' }}
              className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition-opacity hover:opacity-90"
            >
              <Users className="w-3.5 h-3.5" style={{ color: theme.accentColor }} />
              <span>Open Energy Team</span>
            </button>
          </div>
        </div>
      </div>

      {/* Confirm Archive Modal */}
      <ConfirmDeleteModal
        isOpen={isArchiveConfirmOpen}
        title="Archive Customer Site"
        itemName={customer.name}
        message="Are you sure you want to archive this site? It will be removed from your active cohort dashboard and stored in Settings > Archived Sites."
        confirmLabel="Archive Site"
        isDestructive={false}
        onConfirm={() => {
          archiveCustomer(customer.id);
          setIsArchiveConfirmOpen(false);
          setSelectedCustomerId(null);
          setCurrentView('customers');
        }}
        onCancel={() => setIsArchiveConfirmOpen(false)}
      />

      {/* Confirm Track Move Modal */}
      {pendingTrackMove && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-xs">
          <div
            className="bg-surface dark:bg-surface border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-2xl text-slate-900 dark:text-white"
            role="dialog"
            aria-modal="true"
            aria-labelledby="move-track-title"
          >
            <div className="flex items-start justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center space-x-3">
                <div
                  className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-amber-600 dark:text-amber-400"
                >
                  <ArrowRightLeft className="w-5 h-5" />
                </div>
                <div>
                  <h3 id="move-track-title" className="text-base font-bold leading-snug">
                    Move Program Track
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                    Confirm track reassignment
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPendingTrackMove(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="py-4 space-y-2">
              <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed font-medium">
                Move <strong>{customer.name}</strong> from <strong>{customer.program}</strong> to{' '}
                <strong>{pendingTrackMove}</strong>?
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Existing milestones, tasks, projects, and meetings will be left untouched.
              </p>
            </div>

            <div className="flex items-center justify-end space-x-2 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setPendingTrackMove(null)}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  updateCustomer({
                    ...customer,
                    program: pendingTrackMove,
                  });
                  setPendingTrackMove(null);
                }}
                style={{ backgroundColor: theme.primaryColor }}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white shadow-sm hover:opacity-90 transition-all active:scale-95"
              >
                Move
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Customer Info One-Pager PDF Export Modal */}
      <CustomerInfoPdfModal
        isOpen={isPdfModalOpen}
        onClose={() => setIsPdfModalOpen(false)}
        customer={customer}
      />
    </div>
  );
};
