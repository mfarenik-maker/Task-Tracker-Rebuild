import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ConfirmDeleteModal } from '../Modals/ConfirmDeleteModal';
import {
  Download,
  FileSpreadsheet,
  FileJson,
  RotateCcw,
  CheckCircle2,
  FolderKanban,
} from 'lucide-react';

export const DataExportTab: React.FC = () => {
  const {
    customers,
    projects,
    exportDatabaseJson,
    exportCustomersCsv,
    exportProjectsCsv,
    exportProjectsExcel,
    resetToDefaults,
    theme,
  } = useApp();

  const [notification, setNotification] = useState<string | null>(null);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const handleReset = () => {
    setIsResetConfirmOpen(true);
  };

  return (
    <div className="space-y-5">
      {/* Description Banner */}
      <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
        <h4 className="text-sm font-bold text-slate-900 dark:text-white">
          Portfolio Data Export & Archival Reporting
        </h4>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Generate formatted Excel spreadsheets (.xlsx) for utility compliance, opportunity registers, regulatory true-ups, or complete backups.
        </p>
      </div>

      {notification && (
        <div className="bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 p-3 rounded-xl text-xs flex items-center space-x-2 shadow-2xs">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span className="font-medium">{notification}</span>
        </div>
      )}

      {/* Export Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Projects Register Excel (.xlsx) - Highlighted */}
        <div className="bg-surface dark:bg-surface border-2 border-emerald-500/30 rounded-xl p-4.5 shadow-xs flex flex-col justify-between space-y-4 relative overflow-hidden">
          <div className="absolute top-0 right-0 bg-emerald-600 text-white text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-bl-lg tracking-wider">
            Excel (.xlsx)
          </div>
          <div>
            <div className="flex items-center space-x-2 text-slate-900 dark:text-white mb-1.5">
              <FileSpreadsheet className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <h4 className="font-bold text-sm">Projects Register (Excel)</h4>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Export all {projects.length} efficiency projects to a formatted Excel workbook with 2 sheets: All Projects Register and Site Rollup Summary.
            </p>
          </div>

          <button
            onClick={() => {
              exportProjectsExcel();
              showNotification('Projects Register Excel workbook downloaded successfully!');
            }}
            className="w-full bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold py-2 px-3 rounded-lg flex items-center justify-center space-x-1.5 transition-all shadow-xs active:scale-95"
          >
            <Download className="w-3.5 h-3.5 text-emerald-200" />
            <span>Export Projects (.xlsx)</span>
          </button>
        </div>

        {/* Customer Portfolio CSV */}
        <div className="bg-surface dark:bg-surface border border-slate-200/90 dark:border-slate-800 rounded-xl p-4.5 shadow-2xs flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center space-x-2 text-slate-900 dark:text-white mb-1.5">
              <FileSpreadsheet className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <h4 className="font-bold text-sm">Customer Portfolio CSV</h4>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Export all {customers.length} sites with kWh and therms baseloads, savings goals, M&V methods, and SharePoint links.
            </p>
          </div>

          <button
            onClick={() => {
              exportCustomersCsv();
              showNotification('Customer Portfolio CSV downloaded successfully!');
            }}
            style={{ backgroundColor: theme.primaryColor }}
            className="w-full hover:opacity-90 text-white text-xs font-semibold py-2 px-3 rounded-lg flex items-center justify-center space-x-1.5 transition-opacity shadow-2xs active:scale-95"
          >
            <Download className="w-3.5 h-3.5" style={{ color: theme.accentColor }} />
            <span>Export Customers CSV</span>
          </button>
        </div>

        {/* Projects Register CSV */}
        <div className="bg-surface dark:bg-surface border border-slate-200/90 dark:border-slate-800 rounded-xl p-4.5 shadow-2xs flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center space-x-2 text-slate-900 dark:text-white mb-1.5">
              <FolderKanban className="w-5 h-5 text-amber-600 dark:text-amber-400" />
              <h4 className="font-bold text-sm">Opportunity Register CSV</h4>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Raw comma-delimited tabular file of all energy efficiency projects for direct database ingestion.
            </p>
          </div>

          <button
            onClick={() => {
              exportProjectsCsv();
              showNotification('Projects Register CSV downloaded successfully!');
            }}
            style={{ backgroundColor: theme.primaryColor }}
            className="w-full hover:opacity-90 text-white text-xs font-semibold py-2 px-3 rounded-lg flex items-center justify-center space-x-1.5 transition-opacity shadow-2xs active:scale-95"
          >
            <Download className="w-3.5 h-3.5" style={{ color: theme.accentColor }} />
            <span>Export Projects CSV</span>
          </button>
        </div>

        {/* Complete Database JSON */}
        <div className="bg-surface dark:bg-surface border border-slate-200/90 dark:border-slate-800 rounded-xl p-4.5 shadow-2xs flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center space-x-2 text-slate-900 dark:text-white mb-1.5">
              <FileJson className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <h4 className="font-bold text-sm">Full Database JSON</h4>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Complete structured backup snapshot containing all customers, templates, milestones, tasks, and meetings.
            </p>
          </div>

          <button
            onClick={() => {
              exportDatabaseJson();
              showNotification('Full Database JSON snapshot downloaded successfully!');
            }}
            style={{ backgroundColor: theme.primaryColor }}
            className="w-full hover:opacity-90 text-white text-xs font-semibold py-2 px-3 rounded-lg flex items-center justify-center space-x-1.5 transition-opacity shadow-2xs active:scale-95"
          >
            <Download className="w-3.5 h-3.5" style={{ color: theme.accentColor }} />
            <span>Download JSON</span>
          </button>
        </div>
      </div>

      {/* Database Maintenance / Reset */}
      <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl p-4 mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
            <RotateCcw className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
            <span>Reset to Official SEM Sample Cohort</span>
          </h4>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            Restore sample customer data (Cascade Aerospace, Pacific Cold Storage, Columbia Malting, Pioneer Veneer) to test features.
          </p>
        </div>

        <button
          onClick={handleReset}
          className="bg-surface dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 text-xs font-semibold px-3.5 py-1.5 rounded-lg flex items-center space-x-1 shrink-0 self-start sm:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Sample Data</span>
        </button>
      </div>

      {/* Confirm Reset Database Modal */}
      <ConfirmDeleteModal
        isOpen={isResetConfirmOpen}
        title="Reset to Sample Cohort"
        message="Are you sure you want to restore the official SEM sample cohort? Any custom site data, tasks, and projects you have added will be reset to default sample values."
        confirmLabel="Reset to Sample Data"
        isDestructive={true}
        onConfirm={() => {
          resetToDefaults();
          setIsResetConfirmOpen(false);
          showNotification('Database reset to official SEM sample cohort!');
        }}
        onCancel={() => setIsResetConfirmOpen(false)}
      />
    </div>
  );
};
