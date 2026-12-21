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
import { SETTINGS_SECTIONS, SettingsTab } from './settingsSections';

export type { SettingsTab } from './settingsSections';

/**
 * One settings page at a time, using the full page width.
 * Pages are chosen from the Settings & Templates list in the main sidebar.
 */
export const SettingsView: React.FC = () => {
  const { theme, settingsActiveTab } = useApp();
  const activeTab = (settingsActiveTab as SettingsTab) || 'templates';
  const section = SETTINGS_SECTIONS.find(s => s.id === activeTab) ?? SETTINGS_SECTIONS[0];
  const Icon = section.icon;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="pb-2 border-b border-slate-200 dark:border-slate-800">
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1">
          Settings & Templates
        </p>
        <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
          <Icon className="w-6 h-6" style={{ color: theme.accentColor }} />
          <span>{section.label}</span>
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{section.description}</p>
      </div>

      <div className="bg-surface dark:bg-surface border border-slate-200/90 dark:border-slate-800 rounded-xl shadow-xs transition-colors">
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
