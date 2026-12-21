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

interface SettingsNavItem {
  id: SettingsTab;
  label: string;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  count?: number;
  /** Highlighted count (used for archived customers so they stand out). */
  highlightCount?: boolean;
  showThemeDot?: boolean;
}

interface SettingsNavGroup {
  title: string;
  items: SettingsNavItem[];
}

export const SettingsView: React.FC = () => {
  const { customers, internalDirectory, meetingTemplates, theme, settingsActiveTab, setSettingsActiveTab } = useApp();
  const activeTab = (settingsActiveTab as SettingsTab) || 'templates';
  const setActiveTab = (tab: SettingsTab) => setSettingsActiveTab(tab);

  const archivedCount = customers.filter(c => c.status === 'archived').length;

  const navGroups: SettingsNavGroup[] = [
    {
      title: 'Program Setup',
      items: [
        { id: 'templates', label: 'Program Templates', icon: Calendar },
        { id: 'meeting_templates', label: 'Meeting Templates', icon: BookOpen, count: meetingTemplates.length },
      ],
    },
    {
      title: 'People & Sites',
      items: [
        { id: 'directory', label: 'Internal Directory', icon: Users, count: internalDirectory.length },
        {
          id: 'archived',
          label: 'Archived Customers',
          icon: Archive,
          count: archivedCount > 0 ? archivedCount : undefined,
          highlightCount: true,
        },
      ],
    },
    {
      title: 'Personalize',
      items: [
        { id: 'appearance', label: 'Look & Feel', icon: Palette, showThemeDot: true },
        { id: 'email', label: 'Email Reminders', icon: Mail },
      ],
    },
    {
      title: 'Data & Security',
      items: [
        { id: 'security', label: 'Security & Data Vault', icon: Lock },
        { id: 'export', label: 'Data Export & Backup', icon: Download },
      ],
    },
  ];

  const activeItem = navGroups.flatMap(g => g.items).find(i => i.id === activeTab);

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

      <div className="flex flex-col lg:flex-row gap-5 items-start">
        {/* Settings side menu: every category visible at once, no sideways scrolling */}
        <nav
          aria-label="Settings categories"
          className="w-full lg:w-60 shrink-0 lg:sticky lg:top-20 bg-surface dark:bg-surface border border-slate-200/90 dark:border-slate-800 rounded-xl p-3 transition-colors"
        >
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-1 gap-x-3 gap-y-3">
            {navGroups.map(group => (
              <div key={group.title}>
                <p className="px-2.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  {group.title}
                </p>
                <div className="space-y-0.5">
                  {group.items.map(item => {
                    const isActive = activeTab === item.id;
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        data-shape="nav"
                        onClick={() => setActiveTab(item.id)}
                        aria-current={isActive ? 'page' : undefined}
                        style={isActive ? { backgroundColor: theme.primaryColor, color: '#ffffff' } : undefined}
                        className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs font-semibold text-left transition-all ${
                          isActive
                            ? 'shadow-xs'
                            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100/80 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <Icon
                            className="w-4 h-4 shrink-0"
                            style={isActive ? { color: theme.accentColor } : undefined}
                          />
                          <span className="truncate">{item.label}</span>
                        </span>
                        {item.showThemeDot && (
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0 ring-1 ring-white/60"
                            style={{ backgroundColor: theme.accentColor }}
                            title="Active theme color"
                          />
                        )}
                        {item.count !== undefined && (
                          <span
                            className={`text-[10px] px-1.5 rounded-full font-bold shrink-0 ${
                              isActive
                                ? 'bg-white/20 text-white'
                                : item.highlightCount
                                  ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200'
                                  : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            {item.count}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </nav>

        {/* Selected category */}
        <div className="flex-1 min-w-0 w-full bg-surface dark:bg-surface border border-slate-200/90 dark:border-slate-800 rounded-xl shadow-xs transition-colors">
          {activeItem && (
            <div className="px-6 pt-5 pb-3 border-b border-slate-200/80 dark:border-slate-800 flex items-center gap-2">
              <activeItem.icon className="w-4 h-4" style={{ color: theme.accentColor }} />
              <h2 className="text-lg text-slate-900 dark:text-white">{activeItem.label}</h2>
            </div>
          )}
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
    </div>
  );
};
