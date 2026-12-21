import React, { useState } from 'react';
import { Customer, EnergyTeamMember, normalizeMvMethod } from '../../types';
import { useApp } from '../../context/AppContext';
import { formatDisplayDate, formatPhoneNumber } from '../../utils/dateAndPhoneUtils';
import {
  X,
  FileDown,
  Printer,
  Copy,
  Check,
  Zap,
  Flame,
  Globe,
  Users,
  ShieldCheck,
  FileSpreadsheet,
  Layers,
  MapPin,
  Calendar,
  CheckCircle2,
  Share2,
  FolderUp,
} from 'lucide-react';
import { FormattedText } from '../Common/FormattedText';

interface CustomerInfoPdfModalProps {
  isOpen: boolean;
  onClose: () => void;
  customer: Customer;
}

export const CustomerInfoPdfModal: React.FC<CustomerInfoPdfModalProps> = ({
  isOpen,
  onClose,
  customer,
}) => {
  const { teamMembers, getCustomerSavingsStats, coachProfile, theme } = useApp();
  const [copiedBriefing, setCopiedBriefing] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  if (!isOpen) return null;

  const siteTeam = teamMembers.filter(m => m.customerId === customer.id);
  const stats = getCustomerSavingsStats(customer.id);
  const mvMethodName = normalizeMvMethod(customer.mvMethod);

  const handleDownloadPdf = async () => {
    setIsGenerating(true);
    try {
      // Loaded on demand so the PDF library doesn't slow down app start-up.
      const { exportCustomerInfoPdf } = await import('../../utils/customerPdfExport');
      exportCustomerInfoPdf({
        customer,
        teamMembers: siteTeam,
        stats,
        coachProfile,
      });
    } finally {
      setTimeout(() => setIsGenerating(false), 600);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleCopyTextBriefing = () => {
    const lines = [
      `SEM COACH PRO — FACILITY FACEPLATE BRIEFING`,
      `Customer: ${customer.name}`,
      `Facility Address: ${customer.siteAddress}`,
      `Program Track: ${customer.program} (Active)`,
      `Enrolled: ${formatDisplayDate(customer.createdAt)}`,
      `Lead Coach: ${coachProfile.name} (${coachProfile.email})`,
      ``,
      `--- BASELOADS & SAVINGS GOALS ---`,
      `Electric Baseload: ${(customer.kwhBaseload / 1000000).toFixed(2)}M kWh/yr | Goal: ${(customer.kwhGoal / 1000).toFixed(0)}k kWh/yr (${((customer.kwhGoal / customer.kwhBaseload) * 100).toFixed(1)}%)`,
      `Estimated Pipeline: ${(stats.estimatedKwh / 1000).toFixed(0)}k kWh (${stats.kwhGoalPercent}%) | Verified: ${(stats.verifiedKwh / 1000).toFixed(0)}k kWh`,
      `Natural Gas Baseload: ${customer.thermsBaseload.toLocaleString()} therms/yr | Goal: ${customer.thermsGoal.toLocaleString()} th/yr (${((customer.thermsGoal / customer.thermsBaseload) * 100).toFixed(1)}%)`,
      `Estimated Pipeline: ${stats.estimatedTherms.toLocaleString()} th (${stats.thermsGoalPercent}%) | Verified: ${stats.verifiedTherms.toLocaleString()} th`,
      ``,
      `--- M&V METHODOLOGY ---`,
      `Method: ${mvMethodName}`,
      customer.mvNotes ? `Notes: ${customer.mvNotes}` : '',
      `Operational Profile: ${customer.description || 'Standard industrial manufacturing profile.'}`,
      ``,
      `--- CONNECTED SEM TOOLS ---`,
      `SharePoint: ${customer.tools.sharepoint || 'Not configured'}`,
      `Mural Board: ${customer.tools.mural || 'Not configured'}`,
      `Gazebo Platform: ${customer.tools.gazebo || 'Not configured'}`,
      `Filesharing Link: ${customer.tools.fileShare || 'Not configured'}`,
      customer.tools.customUrl ? `${customer.tools.customName || 'Custom Telemetry'}: ${customer.tools.customUrl}` : '',
      ``,
      `--- SITE ENERGY TEAM (${siteTeam.length} MEMBERS) ---`,
      ...siteTeam.map(
        m =>
          `• ${m.name} | ${m.role} | ${m.isInternal ? 'SEM Coach Lead' : 'Facility Team'} | ${m.email} | ${m.phone ? formatPhoneNumber(m.phone) : 'N/A'}`
      ),
    ]
      .filter(Boolean)
      .join('\n');

    navigator.clipboard.writeText(lines);
    setCopiedBriefing(true);
    setTimeout(() => setCopiedBriefing(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto">
      <div className="bg-surface dark:bg-surface border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-4xl shadow-2xl text-slate-900 dark:text-white text-xs max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header Bar */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 shrink-0 bg-slate-50/70 dark:bg-slate-900/60">
          <div className="flex items-center space-x-2.5">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center font-bold"
              style={{ backgroundColor: `${theme.accentColor}20`, color: theme.accentColor }}
            >
              <FileDown className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span>Customer Info & Handoff Report</span>
                <span className="px-2 py-0.2 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 text-[10px] font-bold border border-amber-300 dark:border-amber-800">
                  Clean 1-Pager PDF
                </span>
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Faceplate parameters, connected tools, and energy team directory formatted for coach transitions
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-1.5">
            <button
              onClick={handleCopyTextBriefing}
              className="p-1.5 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 bg-surface dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1 shadow-2xs transition-colors"
              title="Copy clean text summary to clipboard"
            >
              {copiedBriefing ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{copiedBriefing ? 'Copied' : 'Copy Text'}</span>
            </button>

            <button
              onClick={handlePrint}
              className="p-1.5 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 bg-surface dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1 shadow-2xs transition-colors"
              title="Print document or save via browser print"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Print</span>
            </button>

            <button
              onClick={handleDownloadPdf}
              disabled={isGenerating}
              style={{ backgroundColor: theme.primaryColor }}
              className="px-3 py-1.5 text-white font-semibold rounded-lg text-xs flex items-center gap-1.5 shadow-2xs hover:opacity-90 active:scale-95 transition-all"
            >
              <FileDown className="w-3.5 h-3.5" style={{ color: theme.accentColor }} />
              <span>{isGenerating ? 'Generating...' : 'Download PDF'}</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 ml-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Printable 1-Pager Preview */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-100/80 dark:bg-slate-950/80">
          {/* Virtual 8.5" x 11" Paper Container */}
          <div data-light-page className="max-w-[780px] mx-auto bg-[#fffdf8] text-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl shadow-md p-6 sm:p-8 space-y-4.5 print:p-0 print:border-none print:shadow-none">
            {/* Top Decorative Header Strip */}
            <div className="w-full h-1 bg-amber-500 rounded-full mb-2" />

            {/* Document Header */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-slate-200 pb-3">
              <div>
                <span className="text-[9px] font-extrabold uppercase tracking-widest text-amber-600 block">
                  SEM Coach Sidekick  •  Facility Briefing & Transition Handoff
                </span>
                <h1 className="text-xl sm:text-2xl font-black text-slate-950 tracking-tight mt-0.5">
                  {customer.name}
                </h1>
                <div className="text-[11px] text-slate-600 flex items-center gap-2 mt-1 flex-wrap font-medium">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-slate-400" />
                    {customer.siteAddress}
                  </span>
                  <span>•</span>
                  <span>Track: <strong>{customer.program}</strong></span>
                  <span>•</span>
                  <span className="text-emerald-700 font-bold">Active Participant</span>
                  <span>•</span>
                  <span>Enrolled: {customer.createdAt}</span>
                </div>
              </div>

              <div className="text-right shrink-0 bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-[10px] text-slate-600">
                <div className="font-bold text-slate-900">{coachProfile.name}</div>
                <div>{coachProfile.title || coachProfile.role}</div>
                <div className="text-slate-500 font-mono text-[9px]">{coachProfile.email}</div>
                <div className="text-[9px] text-slate-400 mt-1">
                  Report Date: {new Date().toLocaleDateString()}
                </div>
              </div>
            </div>

            {/* Baseloads & Savings Goals Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Electric Baseload Card */}
              <div className="bg-slate-50/90 border border-slate-200 rounded-lg p-3 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider flex items-center gap-1">
                    <Zap className="w-3.5 h-3.5" />
                    Electric Baseload & Goal
                  </span>
                  <span className="text-[10px] font-bold text-slate-700">
                    Goal: {(customer.kwhGoal / 1000).toFixed(0)}k kWh/yr
                  </span>
                </div>
                <div className="text-lg font-black text-slate-950">
                  {(customer.kwhBaseload / 1000000).toFixed(2)}M <span className="text-xs font-normal text-slate-500">kWh/yr</span>
                </div>
                <div className="text-[10px] text-slate-500 flex justify-between pt-1 border-t border-slate-200">
                  <span>Est. Pipeline: <strong>{(stats.estimatedKwh / 1000).toFixed(0)}k kWh ({stats.kwhGoalPercent}%)</strong></span>
                  <span className="text-emerald-700 font-semibold">Verified: {(stats.verifiedKwh / 1000).toFixed(0)}k kWh</span>
                </div>
              </div>

              {/* Natural Gas Baseload Card */}
              <div className="bg-slate-50/90 border border-slate-200 rounded-lg p-3 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-orange-700 uppercase tracking-wider flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5" />
                    Gas Baseload & Goal
                  </span>
                  <span className="text-[10px] font-bold text-slate-700">
                    Goal: {customer.thermsGoal.toLocaleString()} th/yr
                  </span>
                </div>
                <div className="text-lg font-black text-slate-950">
                  {customer.thermsBaseload.toLocaleString()} <span className="text-xs font-normal text-slate-500">therms/yr</span>
                </div>
                <div className="text-[10px] text-slate-500 flex justify-between pt-1 border-t border-slate-200">
                  <span>Est. Pipeline: <strong>{stats.estimatedTherms.toLocaleString()} th ({stats.thermsGoalPercent}%)</strong></span>
                  <span className="text-emerald-700 font-semibold">Verified: {stats.verifiedTherms.toLocaleString()} th</span>
                </div>
              </div>
            </div>

            {/* M&V Methodology & Process Profile */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              {/* M&V Method */}
              <div className="sm:col-span-5 bg-slate-50/90 border border-slate-200 rounded-lg p-3 space-y-1">
                <span className="text-[9.5px] font-bold uppercase tracking-wider text-slate-500 block">
                  M&V Savings Method
                </span>
                <div className="font-bold text-xs text-amber-800">
                  {mvMethodName}
                </div>
                <p className="text-[10px] text-slate-600 leading-snug">
                  {mvMethodName === 'Energy Model'
                    ? 'Top-down statistical regression model utilizing utility interval data.'
                    : mvMethodName === 'Project-Based Calcs'
                    ? 'Bottom-up engineering calculation approach tracking individual energy efficiency opportunities.'
                    : 'Hybrid protocol combining energy modeling with bottom-up engineering calculations.'}
                </p>
                {customer.mvNotes && (
                  <div className="pt-1.5 text-[9.5px] text-slate-500 border-t border-slate-200/80">
                    <strong>Coach M&V Notes:</strong> {customer.mvNotes}
                  </div>
                )}
              </div>

              {/* Facility Description */}
              <div className="sm:col-span-7 bg-slate-50/90 border border-slate-200 rounded-lg p-3 space-y-1">
                <span className="text-[9.5px] font-bold uppercase tracking-wider text-slate-500 block">
                  Facility & Operational Process Profile
                </span>
                <p className="text-[10.5px] text-slate-700 leading-relaxed whitespace-pre-wrap break-words">
                  {customer.description ? <FormattedText text={customer.description} /> :
                    'Standard manufacturing operations profile. Core facility equipment includes compressed air systems, chillers, rooftop HVAC units, and industrial motor drives.'}
                </p>
              </div>
            </div>

            {/* Connected SEM Collaboration Tools */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-700 block">
                Connected SEM Tools & Collaboration Links
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                <div className="bg-slate-50/90 border border-slate-200 rounded-lg p-2 text-[10px]">
                  <div className="font-bold text-slate-900 flex items-center gap-1">
                    <FileSpreadsheet className="w-3 h-3 text-blue-600" />
                    <span>SharePoint Folder</span>
                  </div>
                  <div className="text-slate-500 truncate mt-0.5" title={customer.tools.sharepoint || 'Not configured'}>
                    {customer.tools.sharepoint || 'Not configured in faceplate'}
                  </div>
                </div>

                <div className="bg-slate-50/90 border border-slate-200 rounded-lg p-2 text-[10px]">
                  <div className="font-bold text-slate-900 flex items-center gap-1">
                    <Layers className="w-3 h-3 text-pink-600" />
                    <span>Mural Board</span>
                  </div>
                  <div className="text-slate-500 truncate mt-0.5" title={customer.tools.mural || 'Not configured'}>
                    {customer.tools.mural || 'Not configured in faceplate'}
                  </div>
                </div>

                <div className="bg-slate-50/90 border border-slate-200 rounded-lg p-2 text-[10px]">
                  <div className="font-bold text-slate-900 flex items-center gap-1">
                    <Zap className="w-3 h-3 text-purple-600" />
                    <span>Gazebo Platform</span>
                  </div>
                  <div
                    className="text-slate-500 truncate mt-0.5"
                    title={customer.tools.gazebo || 'Not configured'}
                  >
                    {customer.tools.gazebo || 'Not configured in faceplate'}
                  </div>
                </div>

                <div className="bg-slate-50/90 border border-slate-200 rounded-lg p-2 text-[10px]">
                  <div className="font-bold text-slate-900 flex items-center gap-1">
                    <FolderUp className="w-3 h-3 text-emerald-600" />
                    <span>Filesharing Link</span>
                  </div>
                  <div
                    className="text-slate-500 truncate mt-0.5"
                    title={customer.tools.fileShare || 'Not configured'}
                  >
                    {customer.tools.fileShare || 'Not configured in faceplate'}
                  </div>
                </div>
              </div>

              {(customer.tools.customUrl || customer.tools.customName) && (
                <div className="bg-slate-50/90 border border-slate-200 rounded-lg p-2 text-[10px] flex items-center justify-between gap-3">
                  <div className="font-bold text-slate-900 flex items-center gap-1 shrink-0">
                    <Globe className="w-3 h-3 text-amber-600" />
                    <span>{customer.tools.customName || 'Custom Telemetry'}</span>
                  </div>
                  <div
                    className="text-slate-600 truncate"
                    title={customer.tools.customUrl || 'Not configured'}
                  >
                    {customer.tools.customUrl || 'Not configured in faceplate'}
                  </div>
                </div>
              )}
            </div>

            {/* Customer Team Table */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-700">
                  Site Energy Team & Delivery Directory ({siteTeam.length} Members)
                </span>
                <span className="text-[9.5px] text-slate-400 font-medium">
                  Facility Champions & Coach Leads
                </span>
              </div>

              <div className="border border-slate-200 rounded-lg overflow-hidden">
                <table className="w-full text-left border-collapse text-[10px]">
                  <thead>
                    <tr className="bg-slate-900 text-white font-bold text-[9px] uppercase tracking-wider">
                      <th className="py-2 px-3">Name</th>
                      <th className="py-2 px-3">Role / Title</th>
                      <th className="py-2 px-3">Affiliation</th>
                      <th className="py-2 px-3">Email Address</th>
                      <th className="py-2 px-3">Phone / Notes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {siteTeam.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-3 px-3 text-center text-slate-400">
                          No energy team members logged yet.
                        </td>
                      </tr>
                    ) : (
                      siteTeam.map((member, idx) => (
                        <tr key={member.id} className={idx % 2 === 0 ? 'bg-surface' : 'bg-slate-50/60'}>
                          <td className="py-1.5 px-3 font-bold text-slate-900">{member.name}</td>
                          <td className="py-1.5 px-3 text-slate-700">{member.role}</td>
                          <td className="py-1.5 px-3">
                            <span
                              className={`px-1.5 py-0.2 rounded font-bold text-[9px] ${
                                member.isInternal
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-blue-100 text-blue-800'
                              }`}
                            >
                              {member.isInternal ? 'SEM Coach Lead' : 'Facility Team'}
                            </span>
                          </td>
                          <td className="py-1.5 px-3 text-slate-700 font-mono text-[9px]">{member.email}</td>
                          <td className="py-1.5 px-3 text-slate-600">{(member.phone ? formatPhoneNumber(member.phone) : '') || member.notes || '—'}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Document Footer */}
            <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-[9px] text-slate-400">
              <span>CONFIDENTIAL — Internal SEM Energy Coaching & Facility Transition Handoff Document</span>
              <span>Page 1 of 1 • SEM Coach Sidekick</span>
            </div>
          </div>
        </div>

        {/* Modal Footer Controls */}
        <div className="flex items-center justify-between px-5 py-3 border-t border-slate-100 dark:border-slate-800 shrink-0 bg-slate-50 dark:bg-slate-900/60">
          <span className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:inline">
            Exported directly to Letter/A4 PDF format with vector typography
          </span>
          <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={onClose}
              className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 px-3.5 py-1.5 rounded-lg text-xs font-semibold"
            >
              Close
            </button>
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={isGenerating}
              style={{ backgroundColor: theme.primaryColor }}
              className="hover:opacity-90 text-white px-4 py-1.5 rounded-lg font-semibold text-xs flex items-center space-x-1.5 shadow-2xs"
            >
              <FileDown className="w-3.5 h-3.5" style={{ color: theme.accentColor }} />
              <span>{isGenerating ? 'Generating PDF...' : 'Download One-Pager PDF'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
