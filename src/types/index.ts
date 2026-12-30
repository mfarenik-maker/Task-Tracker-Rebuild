export type ProgramType = 'First Year' | 'Fall Continuous' | 'Winter Continuous' | string;

export type MvMethodType = 'Energy Model' | 'Project-Based Calcs' | 'Combination';

export const normalizeMvMethod = (raw?: string): MvMethodType => {
  if (!raw) return 'Energy Model';
  const val = raw.trim();
  if (val === 'Energy Model' || val === 'Project-Based Calcs' || val === 'Combination') {
    return val as MvMethodType;
  }
  const lower = val.toLowerCase();
  if (
    lower.includes('combination') ||
    lower.includes('+') ||
    (lower.includes('model') && lower.includes('project')) ||
    (lower.includes('model') && lower.includes('calc'))
  ) {
    return 'Combination';
  }
  if (lower.includes('project') || lower.includes('calc')) {
    return 'Project-Based Calcs';
  }
  return 'Energy Model';
};

export interface ToolLinks {
  sharepoint?: string;
  mural?: string;
  gazebo?: string;
  fileShare?: string;
  customName?: string;
  customUrl?: string;
}

export interface Customer {
  id: string;
  name: string;
  siteAddress: string;
  program: ProgramType;
  status: 'active' | 'archived';
  kwhBaseload: number;
  thermsBaseload: number;
  kwhGoal: number;
  thermsGoal: number;
  description: string;
  mvMethod: string;
  mvNotes?: string;
  tools: ToolLinks;
  createdAt: string;
  updatedAt: string;
}

export interface EnergyTeamMember {
  id: string;
  customerId: string;
  name: string;
  role: string;
  email: string;
  phone: string;
  isInternal: boolean;
  notes?: string;
}

export interface InternalDirectoryContact {
  id: string;
  name: string;
  role: string;
  email: string;
  phone: string;
  organization?: string;
  title?: string;
}

export type ElementType = 'workshop' | 'milestone' | 'treasure_hunt' | 'checkin' | 'review' | 'mv';

export interface ProgramElement {
  id: string;
  customerId: string;
  name: string;
  type: ElementType;
  dateOrRange: string;
  status: 'upcoming' | 'in_progress' | 'completed' | 'delayed';
  notes?: string;
  isMandatory: boolean;
  order: number;
}

export interface ProgramTemplateElement {
  id: string;
  program: ProgramType;
  name: string;
  type: ElementType;
  relativeSchedule: string;
  defaultNotes?: string;
  isMandatory: boolean;
  order: number;
}

export type ProjectStatus = 'identified' | 'investigating' | 'approved' | 'implementing' | 'completed' | 'verified';

export interface Project {
  id: string;
  customerId: string;
  name: string;
  kwhSavingsEstimated: number;
  thermsSavingsEstimated: number;
  probability: number; // 0 - 100
  owner: string;
  dueDate: string;
  status: ProjectStatus;
  category: 'lighting' | 'compressed_air' | 'hvac_refrigeration' | 'motors_drives' | 'process_heat' | 'operational_setpoint' | 'behavioral' | 'other';
  notes?: string;
  costEstimated?: number;
  verifiedSavingsKwh?: number;
  verifiedSavingsTherms?: number;
  updatedAt: string;
}

export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';
export type TaskStatus = 'todo' | 'in_progress' | 'completed';
export type ReminderInterval = 'none' | '1_day_before' | '3_days_before' | '1_week_before' | 'on_due_date' | 'daily';

export interface Task {
  id: string;
  customerId: string;
  title: string;
  dueDate: string;
  priority: TaskPriority;
  status: TaskStatus;
  assignee: string;
  notes?: string;
  emailReminderInterval: ReminderInterval;
  reminderRecipientEmail?: string;
  reminderStatus: 'scheduled' | 'sent' | 'none';
  reminderSentAt?: string;
  lastReminderKey?: string;
}

export interface MeetingLog {
  id: string;
  customerId: string;
  title: string;
  date: string;
  attendees: string[];
  agenda: string;
  notes: string;
  actionItems: string[];
  type: MeetingType;
}

export type MeetingType =
  | 'energy_team'
  | 'check_in_call'
  | 'treasure_hunt_prep'
  | 'mv_review'
  | 'internal_prep_meeting'
  | 'leak_sweep'
  | 'system_scan'
  | 'misc'
  | 'monthly_coaching'
  | 'sponsor_review'
  | 'other';

export interface MeetingTemplate {
  id: string;
  name: string;
  category: MeetingType;
  defaultTitle: string;
  agenda: string;
  defaultNotesTemplate?: string;
  defaultActionItems?: string[];
  description?: string;
  estimatedDurationMinutes?: number;
  isCustom?: boolean;
}

export interface UserRolePermission {
  id: string;
  roleName: string;
  description: string;
  canManageCustomers: boolean;
  canEditBaseloadMV: boolean;
  canManageProjects: boolean;
  canSendReminders: boolean;
  canConfigurePrograms: boolean;
  canExportData: boolean;
}

export type ThemePreset =
  | 'navy_amber'
  | 'slate_blue'
  | 'emerald_green'
  | 'bronze_ochre'
  | 'midnight_coral'
  | 'indigo_teal'
  | 'custom';

export type TimelineStyle = 'light' | 'subtle' | 'contrast';

export type ThemeMode = 'light' | 'dark';

export interface ThemeConfig {
  preset: ThemePreset;
  primaryColor: string;
  accentColor: string;
  timelineStyle: TimelineStyle;
  mode: ThemeMode;
}

export interface CoachEmailSettings {
  defaultOutlookEmail: string;
  autoOpenOutlookClientFallback?: boolean;
}

export interface ReminderSettings {
  enabled: boolean;
  includeCustomerNames: boolean;
  sendDailyDigest: boolean;
  reminderSendTime?: string; // "HH:MM" 24-hour local time, default "08:00"
}

export interface CoachProfile {
  name: string;
  role: string;
  title?: string;
  email: string;
  initials: string;
}

export interface GoalTask {
  id: string;
  title: string;
  isCompleted: boolean;
  dueDate?: string;
  notes?: string;
  completedAt?: string;
}

export interface GoalResource {
  id: string;
  title: string;
  url: string;
  notes?: string;
  category?: string;
}

export type GoalStatus = 'not_started' | 'in_progress' | 'completed' | 'on_hold';
export type GoalPriority = 'low' | 'medium' | 'high';

export interface PersonalGoal {
  id: string;
  title: string;
  description: string;
  targetDate: string; // YYYY-MM-DD
  category: string;
  status: GoalStatus;
  priority: GoalPriority;
  resources: GoalResource[];
  tasks: GoalTask[];
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}

/** One step of a Continuous Improvement Initiative: a checklist task with someone responsible */
export interface InitiativeStep extends GoalTask {
  owner?: string;
}

export interface InitiativeMember {
  id: string;
  name: string;
  role?: string;
}

export interface ImprovementInitiative {
  id: string;
  title: string;
  description: string;
  targetDate: string; // may be empty: long-running initiatives don't always have a date
  category: string;
  status: GoalStatus;
  priority: GoalPriority;
  committee: InitiativeMember[];
  steps: InitiativeStep[];
  resources: GoalResource[];
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}
