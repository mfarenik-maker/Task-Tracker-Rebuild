import React from 'react';
import { useApp } from '../../context/AppContext';
import { ProgramTemplatesTab } from './ProgramTemplatesTab';
import { MeetingTemplatesTab } from './MeetingTemplatesTab';
import { AppearanceTab } from './AppearanceTab';
import { InternalDirectoryTab } from './InternalDirectoryTab';
import { ArchivedCustomersTab } from './ArchivedCustomersTab';
import { SecurityVaultTab } from './SecurityVaultTab';
import { DataExportTab } from './DataExportTab';
import { EmailRemindersTab } from './EmailRemindersTab';
import {
  Calendar,
  BookOpen,
  Palette,
  Users,
  Archive,
  Lock,
  Download,
  Mail,
} from 'lucide-react';

export type SettingsTab =
  | 'templates'
  | 'meeting_templates'
  | 'appearance'
  | 'directory'
  | 'archived'
  | 'email'
  | 'security'
  | 'export';

export const SettingsView: React.FC = () => {
  const { customers, internalDirectory, meetingTemplates, theme, settingsActiveTab, setSettingsActiveTab } = useApp();
  const activeTab = (settingsActiveTab as SettingsTab) || 'templates';
  const setActiveTab = (tab: SettingsTab) => setSettingsActiveTab(tab);

  const archivedCount = customers.filter(c => c.status === 'archived').length;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="pb-2 border-b border-slate-200 dark:border-slate-800">
        <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
          <span>Settings & Cohort Program Administration</span>
          <span
            className="w-2.5 h-2.5 rounded-full inline-block"
            style={{ backgroundColor: theme.accentColor }}
          />
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Configure curriculum milestone templates, standard meeting agendas, look & feel themes, coach directory, and portfolio backups
        </p>
      </div>

      {/* Main Settings Card */}
      <div className="bg-white dark:bg-[#0b1222] border border-slate-200/90 dark:border-slate-800 rounded-xl shadow-xs overflow-hidden transition-colors">
        {/* Navigation Tabs Bar */}
        <div className="flex border-b border-slate-200/80 dark:border-slate-800 px-4 space-x-1 sm:space-x-3 overflow-x-auto scrollbar-none bg-slate-50/50 dark:bg-slate-900/60">
          <button
            onClick={() => setActiveTab('templates')}
            style={
              activeTab === 'templates'
                ? {
                    borderColor: theme.accentColor,
                    color: theme.mode === 'dark' ? '#ffffff' : theme.primaryColor,
                  }
                : undefined
            }
            className={`py-3 px-3 text-xs sm:text-sm font-bold flex items-center space-x-2 border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'templates'
                ? ''
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Calendar
              className="w-4 h-4"
              style={activeTab === 'templates' ? { color: theme.accentColor } : undefined}
            />
            <span>Program Templates</span>
          </button>

          <button
            onClick={() => setActiveTab('meeting_templates')}
            style={
              activeTab === 'meeting_templates'
                ? {
                    borderColor: theme.accentColor,
                    color: theme.mode === 'dark' ? '#ffffff' : theme.primaryColor,
                  }
                : undefined
            }
            className={`py-3 px-3 text-xs sm:text-sm font-bold flex items-center space-x-2 border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'meeting_templates'
                ? ''
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <BookOpen
              className="w-4 h-4"
              style={activeTab === 'meeting_templates' ? { color: theme.accentColor } : undefined}
            />
            <span>Meeting Templates</span>
            <span
              style={
                activeTab === 'meeting_templates'
                  ? { backgroundColor: theme.primaryColor, color: '#ffffff' }
                  : undefined
              }
              className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                activeTab === 'meeting_templates'
                  ? ''
                  : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              {meetingTemplates.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('appearance')}
            style={
              activeTab === 'appearance'
                ? {
                    borderColor: theme.accentColor,
                    color: theme.mode === 'dark' ? '#ffffff' : theme.primaryColor,
                  }
                : undefined
            }
            className={`py-3 px-3 text-xs sm:text-sm font-bold flex items-center space-x-2 border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'appearance'
                ? ''
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Palette
              className="w-4 h-4"
              style={activeTab === 'appearance' ? { color: theme.accentColor } : undefined}
            />
            <span>Look & Feel (Colors & Mode)</span>
            <span
              className="w-2.5 h-2.5 rounded-full shadow-2xs"
              style={{ backgroundColor: theme.accentColor }}
              title="Active theme color"
            />
          </button>

          <button
            onClick={() => setActiveTab('directory')}
            style={
              activeTab === 'directory'
                ? {
                    borderColor: theme.accentColor,
                    color: theme.mode === 'dark' ? '#ffffff' : theme.primaryColor,
                  }
                : undefined
            }
            className={`py-3 px-3 text-xs sm:text-sm font-bold flex items-center space-x-2 border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'directory'
                ? ''
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Users
              className="w-4 h-4"
              style={activeTab === 'directory' ? { color: theme.accentColor } : undefined}
            />
            <span>Internal Directory</span>
            <span
              style={
                activeTab === 'directory'
                  ? { backgroundColor: theme.primaryColor, color: '#ffffff' }
                  : undefined
              }
              className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                activeTab === 'directory'
                  ? ''
                  : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              {internalDirectory.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('archived')}
            style={
              activeTab === 'archived'
                ? {
                    borderColor: theme.accentColor,
                    color: theme.mode === 'dark' ? '#ffffff' : theme.primaryColor,
                  }
                : undefined
            }
            className={`py-3 px-3 text-xs sm:text-sm font-bold flex items-center space-x-2 border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'archived'
                ? ''
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Archive
              className="w-4 h-4"
              style={activeTab === 'archived' ? { color: theme.accentColor } : undefined}
            />
            <span>Archived Customers</span>
            {archivedCount > 0 && (
              <span className="text-[10px] bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 border border-amber-200 dark:border-amber-800 px-1.5 py-0.2 rounded-full font-bold">
                {archivedCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('email')}
            style={
              activeTab === 'email'
                ? {
                    borderColor: theme.accentColor,
                    color: theme.mode === 'dark' ? '#ffffff' : theme.primaryColor,
                  }
                : undefined
            }
            className={`py-3 px-3 text-xs sm:text-sm font-bold flex items-center space-x-2 border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'email'
                ? ''
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Mail
              className="w-4 h-4"
              style={activeTab === 'email' ? { color: theme.accentColor } : undefined}
            />
            <span>Email Reminders</span>
          </button>

          <button
            onClick={() => setActiveTab('security')}
            style={
              activeTab === 'security'
                ? {
                    borderColor: theme.accentColor,
                    color: theme.mode === 'dark' ? '#ffffff' : theme.primaryColor,
                  }
                : undefined
            }
            className={`py-3 px-3 text-xs sm:text-sm font-bold flex items-center space-x-2 border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'security'
                ? ''
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Lock
              className="w-4 h-4"
              style={activeTab === 'security' ? { color: theme.accentColor } : undefined}
            />
            <span>Security & Data Vault</span>
          </button>

          <button
            onClick={() => setActiveTab('export')}
            style={
              activeTab === 'export'
                ? {
                    borderColor: theme.accentColor,
                    color: theme.mode === 'dark' ? '#ffffff' : theme.primaryColor,
                  }
                : undefined
            }
            className={`py-3 px-3 text-xs sm:text-sm font-bold flex items-center space-x-2 border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'export'
                ? ''
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Download
              className="w-4 h-4"
              style={activeTab === 'export' ? { color: theme.accentColor } : undefined}
            />
            <span>Data Export & Backup</span>
          </button>
        </div>

        {/* Tab Body */}
        <div className="p-6">
          {activeTab === 'templates' && <ProgramTemplatesTab />}
          {activeTab === 'meeting_templates' && <MeetingTemplatesTab />}
          {activeTab === 'appearance' && <AppearanceTab />}
          {activeTab === 'directory' && <InternalDirectoryTab />}
          {activeTab === 'archived' && <ArchivedCustomersTab />}
          {activeTab === 'email' && <EmailRemindersTab />}
          {activeTab === 'security' && <SecurityVaultTab />}
          {activeTab === 'export' && <DataExportTab />}
        </div>
      </div>
    </div>
  );
};
