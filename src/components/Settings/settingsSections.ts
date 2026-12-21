import { Calendar, BookOpen, Palette, Users, Archive, Lock, Download, Mail } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export type SettingsTab =
  | 'templates'
  | 'meeting_templates'
  | 'appearance'
  | 'directory'
  | 'archived'
  | 'email'
  | 'security'
  | 'export';

export interface SettingsSection {
  id: SettingsTab;
  label: string;
  description: string;
  icon: LucideIcon;
}

/** Every settings page, in the order shown in the sidebar's Settings & Templates list. */
export const SETTINGS_SECTIONS: SettingsSection[] = [
  {
    id: 'templates',
    label: 'Program Templates',
    description: 'Milestone schedules that new customers in each program track start with.',
    icon: Calendar,
  },
  {
    id: 'meeting_templates',
    label: 'Meeting Templates',
    description: 'Standard agendas, notes and action items for each kind of meeting.',
    icon: BookOpen,
  },
  {
    id: 'directory',
    label: 'Internal Directory',
    description: 'Coaches, engineers and other internal contacts you assign work to.',
    icon: Users,
  },
  {
    id: 'archived',
    label: 'Archived Customers',
    description: 'Customers you have archived. Restore or permanently delete them here.',
    icon: Archive,
  },
  {
    id: 'appearance',
    label: 'Look & Feel',
    description: 'Light or dark mode, color themes and program track colors.',
    icon: Palette,
  },
  {
    id: 'email',
    label: 'Email Reminders',
    description: 'Daily reminder emails sent from your own computer through Outlook.',
    icon: Mail,
  },
  {
    id: 'security',
    label: 'Security & Data Vault',
    description: 'Your data folder, backups, passphrase lock and coach profile.',
    icon: Lock,
  },
  {
    id: 'export',
    label: 'Data Export & Backup',
    description: 'Export your data to Excel or JSON, or restore from a backup file.',
    icon: Download,
  },
];
