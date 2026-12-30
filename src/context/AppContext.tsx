import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import {
  Customer,
  EnergyTeamMember,
  InternalDirectoryContact,
  ProgramTemplateElement,
  ProgramElement,
  Project,
  Task,
  MeetingLog,
  MeetingTemplate,
  ReminderInterval,
  ThemeConfig,
  ThemePreset,
  ThemeMode,
  CoachEmailSettings,
  CoachProfile,
  PersonalGoal,
  ImprovementInitiative,
  GoalTask,
  GoalResource,
  GoalStatus,
  GoalPriority,
  ReminderSettings,
} from '../types';
import {
  DEFAULT_CUSTOMERS,
  DEFAULT_TEAM_MEMBERS,
  DEFAULT_INTERNAL_DIRECTORY,
  DEFAULT_PROGRAM_TEMPLATES,
  DEFAULT_PROGRAM_ELEMENTS,
  DEFAULT_PROJECTS,
  DEFAULT_TASKS,
  DEFAULT_MEETINGS,
  DEFAULT_MEETING_TEMPLATES,
  DEFAULT_THEME,
  LEGACY_DEFAULT_THEME_COLORS,
  THEME_PRESETS,
  DEFAULT_PERSONAL_GOALS,
  DEFAULT_IMPROVEMENT_INITIATIVES,
  DEFAULT_REMINDER_SETTINGS,
} from '../data/defaultData';
import {
  formatTaskReminderEmail,
  formatDirectoryTestEmail,
  openOutlookClient,
  EmailDispatchResult,
  FlowDispatchResult,
  LastDeliveryStatus,
  LastAutoDigestResult,
  buildReminderPayload,
  sendReminderViaFlow,
  validateFlowUrl,
  getStoredFlowUrl,
  clearStoredFlowUrl,
  getLastDeliveryStatus,
  setLastDeliveryStatus,
  getLastAutoDigestResult,
  setLastAutoDigestResult,
  getTasksDueForReminder,
  getTaskReminderKey,
  isAtOrAfterSendTime,
  DEFAULT_REMINDER_SEND_TIME,
  isSameLocalDay,
} from '../utils/emailService';
import { useLocalFolderStorage } from '../storage/useLocalFolderStorage';
import {
  AppDataPayload,
  StorageSyncStatus,
  BackupItem,
  StorageError,
} from '../storage/StorageTypes';
import {
  calculateCustomerSavingsStats,
  calculateGlobalSavingsStats,
  CustomerSavingsStats,
  GlobalSavingsStats,
} from './savingsStats';
import { validateAppDataPayload, CURRENT_SCHEMA_VERSION } from '../storage/schemaValidator';
import { toLocalDateString } from '../utils/localDate';
import { csvText } from '../utils/csv';
import { newInitiativeId } from '../utils/initiatives';

export type ViewType = 'dashboard' | 'customers' | 'settings' | 'goals' | 'initiatives';

interface AppContextType {
  customers: Customer[];
  teamMembers: EnergyTeamMember[];
  internalDirectory: InternalDirectoryContact[];
  programTemplates: ProgramTemplateElement[];
  programElements: ProgramElement[];
  projects: Project[];
  tasks: Task[];
  meetings: MeetingLog[];

  // Navigation
  currentView: ViewType;
  setCurrentView: (view: ViewType) => void;
  selectedCustomerId: string | null;
  setSelectedCustomerId: (id: string | null) => void;
  /** 'milestones' and 'team' open those sections as windows on the customer page. */
  customerActiveTab: 'milestones' | 'projects' | 'tasks' | 'meetings' | 'team';
  setCustomerActiveTab: (tab: 'milestones' | 'projects' | 'tasks' | 'meetings' | 'team') => void;
  navigateToCustomer: (customerId: string, tab?: 'milestones' | 'projects' | 'tasks' | 'meetings' | 'team') => void;
  isAddCustomerOpen: boolean;
  setIsAddCustomerOpen: (open: boolean) => void;
  emailModalTask: Task | null;
  setEmailModalTask: (task: Task | null) => void;

  // Actions
  addCustomer: (
    customer: Omit<Customer, 'id' | 'createdAt' | 'updatedAt'>,
    initialTeam?: Array<Omit<EnergyTeamMember, 'id' | 'customerId'>>
  ) => Customer;
  updateCustomer: (customer: Customer) => void;
  archiveCustomer: (id: string) => void;
  restoreCustomer: (id: string) => void;
  deleteCustomer: (id: string) => void;

  // Team
  addTeamMember: (member: Omit<EnergyTeamMember, 'id'>) => void;
  updateTeamMember: (member: EnergyTeamMember) => void;
  deleteTeamMember: (id: string) => void;

  // Internal Directory
  addInternalContact: (contact: Omit<InternalDirectoryContact, 'id'>) => void;
  updateInternalContact: (contact: InternalDirectoryContact) => void;
  deleteInternalContact: (id: string) => void;

  // Program Elements & Templates
  updateProgramElement: (element: ProgramElement) => void;
  addProgramElement: (element: Omit<ProgramElement, 'id'>) => void;
  deleteProgramElement: (id: string) => void;
  updateProgramTemplateElement: (template: ProgramTemplateElement) => void;
  addProgramTemplateElement: (template: Omit<ProgramTemplateElement, 'id'>) => void;
  deleteProgramTemplateElement: (id: string) => void;
  addProgramTrack: (name: string, sourceTrackToCopy?: string) => void;
  reorderProgramTemplateElements: (program: string, reordered: ProgramTemplateElement[]) => void;
  copyElementsBetweenTracks: (sourceProgram: string, targetProgram: string, mode?: 'replace' | 'append') => void;
  deleteProgramTrack: (programName: string) => void;

  // Projects
  addProject: (project: Omit<Project, 'id' | 'updatedAt'>) => void;
  updateProject: (project: Project) => void;
  deleteProject: (id: string) => void;

  // Tasks
  addTask: (task: Omit<Task, 'id'>) => void;
  updateTask: (task: Task) => void;
  deleteTask: (id: string) => void;
  dispatchTaskReminder: (
    taskId: string,
    interval?: ReminderInterval,
    recipientEmail?: string
  ) => Promise<EmailDispatchResult>;
  sendTestEmail: (
    recipientEmail: string,
    subject?: string,
    customNote?: string,
    contactName?: string
  ) => EmailDispatchResult;

  // Meetings
  addMeeting: (meeting: Omit<MeetingLog, 'id'>) => void;
  updateMeeting: (meeting: MeetingLog) => void;
  deleteMeeting: (id: string) => void;

  // Meeting Note Templates
  meetingTemplates: MeetingTemplate[];
  addMeetingTemplate: (template: Omit<MeetingTemplate, 'id'>) => void;
  updateMeetingTemplate: (template: MeetingTemplate) => void;
  deleteMeetingTemplate: (id: string) => void;
  resetMeetingTemplatesToDefault: () => void;

  // Stats
  getCustomerSavingsStats: (customerId: string) => CustomerSavingsStats;
  getGlobalSavingsStats: () => GlobalSavingsStats;

  // Export / Reset
  exportDatabaseJson: () => void;
  exportCustomersCsv: () => void;
  exportProjectsCsv: () => void;
  exportProjectsExcel: (customerId?: string) => Promise<void>;
  importDatabaseJson: (payload: unknown) => { success: boolean; message: string; counts?: Record<string, number> };
  resetToDefaults: () => void;
  clearAllInMemoryData: () => void;

  // Look & Feel / Appearance Theming (Allowed non-sensitive UI preference)
  theme: ThemeConfig;
  updateTheme: (newTheme: Partial<ThemeConfig>) => void;
  setThemePreset: (presetId: ThemePreset) => void;
  resetThemeToDefault: () => void;
  toggleThemeMode: () => void;
  setThemeMode: (mode: ThemeMode) => void;

  // Settings Active Tab Navigation
  settingsActiveTab: string;
  setSettingsActiveTab: (tab: string) => void;
  navigateToSettings: (tab?: string) => void;

  // Local Folder Storage (File System Access API)
  syncStatus: StorageSyncStatus;
  lastSavedAt: number | null;
  folderName: string | null;
  dataFileName: string;
  isSupported: boolean;
  hasFolderHandle: boolean;
  isDisconnected: boolean;
  isWorkspaceUninitialized: boolean;
  startupError: StorageError | null;
  saveError: StorageError | null;
  dismissSaveError: () => void;
  showConflictModal: boolean;
  conflictDiskTime: number | null;
  externalChangeDetected: boolean;
  dismissExternalChangeBanner: () => void;
  needsPassphrase: boolean;
  submitPassphrase: (passphrase: string) => Promise<boolean>;
  encryptionPassphrase: string | null;
  setEncryptionPassphrase: (passphrase: string | null) => void;
  backups: BackupItem[];
  isBackupsLoading: boolean;
  chooseFolder: () => Promise<void>;
  reconnectFolder: () => Promise<void>;
  retryStartup: () => Promise<void>;
  saveNow: () => Promise<void>;
  isSaving: boolean;
  initializeWorkspace: (
    choice: 'empty' | 'sample' | 'import_json' | 'import_legacy',
    importedPayload?: AppDataPayload,
    passphrase?: string
  ) => Promise<void>;
  loadSavedVersion: () => Promise<void>;
  overwriteWithMine: () => Promise<void>;
  downloadMineAsFile: () => void;
  refreshBackups: () => Promise<void>;
  restoreFromBackup: (name: string) => Promise<boolean>;

  // Profile & UI
  coachEmailSettings: CoachEmailSettings;
  setCoachEmailSettings: React.Dispatch<React.SetStateAction<CoachEmailSettings>>;
  coachProfile: CoachProfile;
  setCoachProfile: React.Dispatch<React.SetStateAction<CoachProfile>>;
  isEditProfileModalOpen: boolean;
  setIsEditProfileModalOpen: (open: boolean) => void;
  isSidebarHidden: boolean;
  setIsSidebarHidden: React.Dispatch<React.SetStateAction<boolean>>;
  toggleSidebar: () => void;

  // Personal Goals
  personalGoals: PersonalGoal[];
  setPersonalGoals: React.Dispatch<React.SetStateAction<PersonalGoal[]>>;
  addPersonalGoal: (goal: {
    title: string;
    description: string;
    targetDate: string;
    category: string;
    priority: GoalPriority;
    status?: GoalStatus;
    resources?: Omit<GoalResource, 'id'>[];
    tasks?: Omit<GoalTask, 'id'>[];
  }) => PersonalGoal;
  updatePersonalGoal: (goal: PersonalGoal) => void;
  deletePersonalGoal: (id: string) => void;
  addGoalTask: (goalId: string, task: Omit<GoalTask, 'id'>) => void;
  toggleGoalTask: (goalId: string, taskId: string) => void;
  deleteGoalTask: (goalId: string, taskId: string) => void;
  updateGoalTask: (goalId: string, task: GoalTask) => void;
  addGoalResource: (goalId: string, resource: Omit<GoalResource, 'id'>) => void;
  deleteGoalResource: (goalId: string, resourceId: string) => void;
  updateGoalStatus: (goalId: string, status: GoalStatus) => void;

  // Continuous Improvement Initiatives
  improvementInitiatives: ImprovementInitiative[];
  addInitiative: (initiative: Omit<ImprovementInitiative, 'id' | 'createdAt' | 'updatedAt'>) => void;
  /** Applies a change (see utils/initiatives.ts) to one initiative */
  updateInitiative: (id: string, change: (current: ImprovementInitiative) => ImprovementInitiative) => void;
  deleteInitiative: (id: string) => void;

  // Email Reminders & Power Automate Flow
  reminderSettings: ReminderSettings;
  updateReminderSettings: (newSettings: Partial<ReminderSettings>) => void;
  lastDigestSentAt: string | undefined;
  nextScheduledCheckAt: number | null;
  lastAutoDigestResult: LastAutoDigestResult | null;
  sendTestEmailFlow: () => Promise<FlowDispatchResult>;
  sendRemindersNowFlow: () => Promise<FlowDispatchResult>;
  lastDeliveryStatus: LastDeliveryStatus | null;
  refreshLastDeliveryStatus: () => void;
}

const UI_THEME_KEY = 'sem_theme_v2';

/**
 * Files saved with the original app's untouched default colors (navy & amber) are shown
 * with the new Calm Forest default. Any color scheme the user picked on purpose is kept.
 */
function upgradeLegacyDefaultTheme(theme: ThemeConfig): ThemeConfig {
  const isLegacyDefault =
    theme.preset === 'navy_amber' &&
    theme.primaryColor.toLowerCase() === LEGACY_DEFAULT_THEME_COLORS.primaryColor &&
    theme.accentColor.toLowerCase() === LEGACY_DEFAULT_THEME_COLORS.accentColor;
  if (!isLegacyDefault) return theme;
  return {
    ...theme,
    preset: DEFAULT_THEME.preset,
    primaryColor: DEFAULT_THEME.primaryColor,
    accentColor: DEFAULT_THEME.accentColor,
  };
}
const UI_SIDEBAR_KEY = 'sem_sidebar_hidden';

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // DATA IN MEMORY ONLY - never persisted to localStorage
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [teamMembers, setTeamMembers] = useState<EnergyTeamMember[]>([]);
  const [internalDirectory, setInternalDirectory] = useState<InternalDirectoryContact[]>([]);
  const [programTemplates, setProgramTemplates] = useState<ProgramTemplateElement[]>(DEFAULT_PROGRAM_TEMPLATES);
  const [programElements, setProgramElements] = useState<ProgramElement[]>(DEFAULT_PROGRAM_ELEMENTS);
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [meetings, setMeetings] = useState<MeetingLog[]>([]);
  const [meetingTemplates, setMeetingTemplates] = useState<MeetingTemplate[]>(DEFAULT_MEETING_TEMPLATES);
  const [personalGoals, setPersonalGoals] = useState<PersonalGoal[]>([]);
  const [improvementInitiatives, setImprovementInitiatives] = useState<ImprovementInitiative[]>([]);

  // Non-sensitive UI preference: theme (stored in localStorage)
  const [theme, setTheme] = useState<ThemeConfig>(() => {
    try {
      const saved = localStorage.getItem(UI_THEME_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return upgradeLegacyDefaultTheme({ ...DEFAULT_THEME, ...parsed, mode: parsed.mode || 'light' });
      }
    } catch {
      // fallback
    }
    return DEFAULT_THEME;
  });

  useEffect(() => {
    try {
      localStorage.setItem(UI_THEME_KEY, JSON.stringify(theme));
    } catch {
      // ignore
    }
  }, [theme]);

  // Non-sensitive UI preference: sidebar hidden
  const [isSidebarHidden, setIsSidebarHidden] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(UI_SIDEBAR_KEY);
      return saved ? JSON.parse(saved) : false;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(UI_SIDEBAR_KEY, JSON.stringify(isSidebarHidden));
    } catch {
      // ignore
    }
  }, [isSidebarHidden]);

  // Coach Profile (in memory, synced to data payload)
  const [coachProfile, setCoachProfile] = useState<CoachProfile>({
    name: 'SEM Coach',
    role: 'Lead SEM Coach',
    title: 'Senior Industrial Energy Consultant',
    email: '',
    initials: 'SC',
  });

  const [coachEmailSettings, setCoachEmailSettings] = useState<CoachEmailSettings>({
    defaultOutlookEmail: '',
    autoOpenOutlookClientFallback: true,
  });

  // Power Automate Reminder Settings (data file persisted, URL secret in localStorage)
  const [reminderSettings, setReminderSettings] = useState<ReminderSettings>(DEFAULT_REMINDER_SETTINGS);
  const [lastDigestSentAt, setLastDigestSentAt] = useState<string | undefined>(undefined);
  const [nextScheduledCheckAt, setNextScheduledCheckAt] = useState<number | null>(null);
  const [lastAutoDigestResultState, setLastAutoDigestResultState] = useState<LastAutoDigestResult | null>(() => getLastAutoDigestResult());
  const [lastDeliveryStatusState, setLastDeliveryStatusState] = useState<LastDeliveryStatus | null>(() => getLastDeliveryStatus());

  const updateReminderSettings = (newSettings: Partial<ReminderSettings>) => {
    setReminderSettings(prev => ({ ...prev, ...newSettings }));
  };

  const refreshLastDeliveryStatus = () => {
    setLastDeliveryStatusState(getLastDeliveryStatus());
    setLastAutoDigestResultState(getLastAutoDigestResult());
  };

  // Navigation State
  const [currentView, setCurrentView] = useState<ViewType>('dashboard');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [customerActiveTab, setCustomerActiveTab] = useState<'milestones' | 'projects' | 'tasks' | 'meetings' | 'team'>('projects');
  const [settingsActiveTab, setSettingsActiveTab] = useState<string>('templates');
  const [isAddCustomerOpen, setIsAddCustomerOpen] = useState(false);
  const [emailModalTask, setEmailModalTask] = useState<Task | null>(null);
  const [isEditProfileModalOpen, setIsEditProfileModalOpen] = useState(false);

  const [isDataDirty, setIsDataDirty] = useState<boolean>(false);
  // Increases on every in-memory data change (drives autosave timing and save bookkeeping)
  const [dataRevision, setDataRevision] = useState<number>(0);
  const hasLoadedDataRef = useRef<boolean>(false);
  const [loadedEpoch, setLoadedEpoch] = useState<number>(0);

  // DATA LOADED CALLBACK
  const handleDataLoaded = useCallback((data: AppDataPayload, options?: { needsSave?: boolean }) => {
    hasLoadedDataRef.current = false;
    setCustomers(data.customers || []);
    setTeamMembers(data.teamMembers || []);
    setInternalDirectory(data.internalDirectory || []);
    if (data.programTemplates) setProgramTemplates(data.programTemplates);
    if (data.programElements) setProgramElements(data.programElements);
    setProjects(data.projects || []);
    setTasks(data.tasks || []);
    setMeetings(data.meetings || []);
    if (data.meetingTemplates) setMeetingTemplates(data.meetingTemplates);
    setPersonalGoals(data.personalGoals || []);
    setImprovementInitiatives(data.improvementInitiatives || []);
    if (data.coachProfile) {
      setCoachProfile(data.coachProfile);
      if (data.coachProfile.email) {
        setCoachEmailSettings(prev => ({
          ...prev,
          defaultOutlookEmail: data.coachProfile?.email || prev.defaultOutlookEmail,
        }));
      }
    }
    if (data.theme) setTheme(upgradeLegacyDefaultTheme(data.theme));
    if (data.reminderSettings) {
      setReminderSettings({
        ...DEFAULT_REMINDER_SETTINGS,
        ...data.reminderSettings,
        reminderSendTime: data.reminderSettings.reminderSendTime || DEFAULT_REMINDER_SEND_TIME,
      });
    } else {
      setReminderSettings(DEFAULT_REMINDER_SETTINGS);
    }
    setLastDigestSentAt(data.lastDigestSentAt);
    setIsDataDirty(false);
    setTimeout(() => {
      hasLoadedDataRef.current = true;
      setLoadedEpoch(prev => prev + 1);
      if (options?.needsSave) {
        // Data came from an import (JSON file or vault), not from the data file on disk:
        // mark it unsaved so autosave writes it and closing the app warns until it does.
        setIsDataDirty(true);
        setDataRevision(prev => prev + 1);
      }
    }, 100);
  }, []);

  const getCurrentData = useCallback((): AppDataPayload => {
    return {
      schemaVersion: CURRENT_SCHEMA_VERSION,
      customers,
      teamMembers,
      internalDirectory,
      programTemplates,
      programElements,
      projects,
      tasks,
      meetings,
      meetingTemplates,
      personalGoals,
      improvementInitiatives,
      coachProfile,
      theme,
      reminderSettings,
      lastDigestSentAt,
      exportedAt: new Date().toISOString(),
    };
  }, [
    customers,
    teamMembers,
    internalDirectory,
    programTemplates,
    programElements,
    projects,
    tasks,
    meetings,
    meetingTemplates,
    personalGoals,
    improvementInitiatives,
    coachProfile,
    theme,
    reminderSettings,
    lastDigestSentAt,
  ]);

  const storage = useLocalFolderStorage({
    getCurrentData,
    onDataLoaded: handleDataLoaded,
    isDataDirty,
    dataRevision,
    onSaveSuccess: () => setIsDataDirty(false),
  });

  // Track user edits in memory and mark dirty
  useEffect(() => {
    if (!hasLoadedDataRef.current) return;
    setIsDataDirty(true);
    setDataRevision(prev => prev + 1);
  }, [
    customers,
    teamMembers,
    internalDirectory,
    programTemplates,
    programElements,
    projects,
    tasks,
    meetings,
    meetingTemplates,
    personalGoals,
    improvementInitiatives,
    coachProfile,
    theme,
    reminderSettings,
    lastDigestSentAt,
  ]);

  // Sync CSS variables with active theme
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--brand-primary', theme.primaryColor);
    root.style.setProperty('--brand-accent', theme.accentColor);

    const hexToRgb = (hex: string) => {
      const cleaned = hex.replace('#', '');
      if (cleaned.length === 3) {
        const r = parseInt(cleaned[0] + cleaned[0], 16);
        const g = parseInt(cleaned[1] + cleaned[1], 16);
        const b = parseInt(cleaned[2] + cleaned[2], 16);
        return `${r}, ${g}, ${b}`;
      } else if (cleaned.length === 6) {
        const r = parseInt(cleaned.slice(0, 2), 16);
        const g = parseInt(cleaned.slice(2, 4), 16);
        const b = parseInt(cleaned.slice(4, 6), 16);
        return `${r}, ${g}, ${b}`;
      }
      return '10, 25, 47';
    };

    root.style.setProperty('--brand-primary-rgb', hexToRgb(theme.primaryColor));
    root.style.setProperty('--brand-accent-rgb', hexToRgb(theme.accentColor));

    if (theme.mode === 'dark') {
      root.classList.add('dark');
      root.style.colorScheme = 'dark';
    } else {
      root.classList.remove('dark');
      root.style.colorScheme = 'light';
    }
  }, [theme]);

  // Sidebar toggle shortcut Ctrl+B / Cmd+B
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
        const activeTag = (document.activeElement?.tagName || '').toLowerCase();
        if (activeTag !== 'input' && activeTag !== 'textarea') {
          e.preventDefault();
          setIsSidebarHidden(prev => !prev);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const toggleSidebar = () => {
    setIsSidebarHidden(prev => !prev);
  };

  const navigateToCustomer = (
    customerId: string,
    tab: 'milestones' | 'projects' | 'tasks' | 'meetings' | 'team' = 'projects'
  ) => {
    setSelectedCustomerId(customerId);
    setCustomerActiveTab(tab);
    setCurrentView('customers');
  };

  const navigateToSettings = (tab?: string) => {
    setSelectedCustomerId(null);
    setCurrentView('settings');
    if (tab) {
      setSettingsActiveTab(tab);
    }
  };

  // Actions
  const generateDatesForProgramElements = (
    templateList: ProgramTemplateElement[],
    customerId: string
  ): ProgramElement[] => {
    const today = new Date();
    return templateList.map((tmpl, idx) => {
      const targetDate = new Date(today);
      targetDate.setDate(targetDate.getDate() + idx * 28 + 14);
      const dateString = toLocalDateString(targetDate);

      return {
        id: `pe-${customerId}-${Date.now().toString(36)}-${idx}`,
        customerId,
        name: tmpl.name,
        type: tmpl.type,
        dateOrRange: dateString,
        status: idx === 0 ? 'in_progress' : 'upcoming',
        notes: tmpl.defaultNotes || '',
        isMandatory: tmpl.isMandatory,
        order: tmpl.order || idx + 1,
      };
    });
  };

  const addCustomer = (
    customerData: Omit<Customer, 'id' | 'createdAt' | 'updatedAt'>,
    initialTeam: Array<Omit<EnergyTeamMember, 'id' | 'customerId'>> = []
  ): Customer => {
    const customerId = `cust-${Date.now()}`;
    const now = toLocalDateString();

    const newCustomer: Customer = {
      ...customerData,
      id: customerId,
      createdAt: now,
      updatedAt: now,
    };

    setCustomers(prev => [newCustomer, ...prev]);

    const relevantTemplates = programTemplates.filter(t => t.program === customerData.program);
    const elementsToPrepopulate =
      relevantTemplates.length > 0
        ? relevantTemplates
        : programTemplates.filter(t => t.program === 'First Year');

    const generatedElements = generateDatesForProgramElements(elementsToPrepopulate, customerId);
    setProgramElements(prev => [...prev, ...generatedElements]);

    if (initialTeam && initialTeam.length > 0) {
      const newTeamMembers: EnergyTeamMember[] = initialTeam.map((m, index) => ({
        ...m,
        id: `tm-${customerId}-${index}-${Date.now()}`,
        customerId,
      }));
      setTeamMembers(prev => [...prev, ...newTeamMembers]);
    }

    return newCustomer;
  };

  const updateCustomer = (updatedCustomer: Customer) => {
    const now = toLocalDateString();
    setCustomers(prev =>
      prev.map(c => (c.id === updatedCustomer.id ? { ...updatedCustomer, updatedAt: now } : c))
    );
  };

  const archiveCustomer = (id: string) => {
    setCustomers(prev =>
      prev.map(c =>
        c.id === id
          ? { ...c, status: 'archived', updatedAt: toLocalDateString() }
          : c
      )
    );
  };

  const restoreCustomer = (id: string) => {
    setCustomers(prev =>
      prev.map(c =>
        c.id === id
          ? { ...c, status: 'active', updatedAt: toLocalDateString() }
          : c
      )
    );
  };

  const deleteCustomer = (id: string) => {
    setCustomers(prev => prev.filter(c => c.id !== id));
    setTeamMembers(prev => prev.filter(m => m.customerId !== id));
    setProgramElements(prev => prev.filter(pe => pe.customerId !== id));
    setProjects(prev => prev.filter(p => p.customerId !== id));
    setTasks(prev => prev.filter(t => t.customerId !== id));
    setMeetings(prev => prev.filter(m => m.customerId !== id));
    if (selectedCustomerId === id) {
      setSelectedCustomerId(null);
    }
  };

  const addTeamMember = (member: Omit<EnergyTeamMember, 'id'>) => {
    const newMember: EnergyTeamMember = {
      ...member,
      id: `tm-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
    };
    setTeamMembers(prev => [...prev, newMember]);
  };

  const updateTeamMember = (updated: EnergyTeamMember) => {
    setTeamMembers(prev => prev.map(m => (m.id === updated.id ? updated : m)));
  };

  const deleteTeamMember = (id: string) => {
    setTeamMembers(prev => prev.filter(m => m.id !== id));
  };

  const addInternalContact = (contact: Omit<InternalDirectoryContact, 'id'>) => {
    const newContact: InternalDirectoryContact = {
      ...contact,
      id: `int-${Date.now()}`,
    };
    setInternalDirectory(prev => [...prev, newContact]);
  };

  const updateInternalContact = (updated: InternalDirectoryContact) => {
    setInternalDirectory(prev => prev.map(c => (c.id === updated.id ? updated : c)));
  };

  const deleteInternalContact = (id: string) => {
    setInternalDirectory(prev => prev.filter(c => c.id !== id));
  };

  const updateProgramElement = (updated: ProgramElement) => {
    setProgramElements(prev => prev.map(pe => (pe.id === updated.id ? updated : pe)));
  };

  const addProgramElement = (element: Omit<ProgramElement, 'id'>) => {
    const newEl: ProgramElement = {
      ...element,
      id: `pe-${Date.now()}`,
    };
    setProgramElements(prev => [...prev, newEl]);
  };

  const deleteProgramElement = (id: string) => {
    setProgramElements(prev => prev.filter(pe => pe.id !== id));
  };

  const updateProgramTemplateElement = (updated: ProgramTemplateElement) => {
    setProgramTemplates(prev => prev.map(t => (t.id === updated.id ? updated : t)));
  };

  const addProgramTemplateElement = (tmpl: Omit<ProgramTemplateElement, 'id'>) => {
    const newTmpl: ProgramTemplateElement = {
      ...tmpl,
      id: `tmpl-${Date.now()}`,
    };
    setProgramTemplates(prev => [...prev, newTmpl]);
  };

  const deleteProgramTemplateElement = (id: string) => {
    setProgramTemplates(prev => prev.filter(t => t.id !== id));
  };

  const addProgramTrack = (programName: string, sourceTrackToCopy?: string) => {
    if (sourceTrackToCopy) {
      const sourceElements = programTemplates
        .filter(t => t.program === sourceTrackToCopy)
        .sort((a, b) => a.order - b.order);

      if (sourceElements.length > 0) {
        const clonedElements: ProgramTemplateElement[] = sourceElements.map((el, idx) => ({
          ...el,
          id: `tmpl-${Date.now()}-${idx}-${Math.random().toString(36).substring(2, 6)}`,
          program: programName,
          order: idx + 1,
        }));
        setProgramTemplates(prev => [...prev, ...clonedElements]);
        return;
      }
    }

    const baseElement: ProgramTemplateElement = {
      id: `tmpl-${Date.now()}`,
      program: programName,
      name: `${programName} Program Kickoff & Orientation`,
      type: 'workshop',
      relativeSchedule: 'Month 1',
      defaultNotes: 'Initial cohort launch session.',
      isMandatory: true,
      order: 1,
    };
    setProgramTemplates(prev => [...prev, baseElement]);
  };

  const reorderProgramTemplateElements = (program: string, reordered: ProgramTemplateElement[]) => {
    const updatedMap = new Map<string, ProgramTemplateElement>();
    reordered.forEach((el, idx) => {
      updatedMap.set(el.id, {
        ...el,
        program,
        order: idx + 1,
      });
    });

    setProgramTemplates(prev =>
      prev.map(item => {
        if (item.program === program && updatedMap.has(item.id)) {
          return updatedMap.get(item.id)!;
        }
        return item;
      })
    );
  };

  const copyElementsBetweenTracks = (
    sourceProgram: string,
    targetProgram: string,
    mode: 'replace' | 'append' = 'append'
  ) => {
    const sourceElements = programTemplates
      .filter(t => t.program === sourceProgram)
      .sort((a, b) => a.order - b.order);

    if (sourceElements.length === 0) return;

    setProgramTemplates(prev => {
      let baseList = prev;
      let startOrder = 1;

      if (mode === 'replace') {
        baseList = prev.filter(t => t.program !== targetProgram);
        startOrder = 1;
      } else {
        const currentTargetElements = prev.filter(t => t.program === targetProgram);
        startOrder = currentTargetElements.length + 1;
      }

      const cloned: ProgramTemplateElement[] = sourceElements.map((el, idx) => ({
        ...el,
        id: `tmpl-${Date.now()}-${idx}-${Math.random().toString(36).substring(2, 6)}`,
        program: targetProgram,
        order: startOrder + idx,
      }));

      return [...baseList, ...cloned];
    });
  };

  const deleteProgramTrack = (programName: string) => {
    setProgramTemplates(prev => prev.filter(t => t.program !== programName));
  };

  const addProject = (projectData: Omit<Project, 'id' | 'updatedAt'>) => {
    const now = toLocalDateString();
    const newProj: Project = {
      ...projectData,
      id: `proj-${Date.now()}`,
      updatedAt: now,
    };
    setProjects(prev => [newProj, ...prev]);
  };

  const updateProject = (updated: Project) => {
    const now = toLocalDateString();
    setProjects(prev => prev.map(p => (p.id === updated.id ? { ...updated, updatedAt: now } : p)));
  };

  const deleteProject = (id: string) => {
    setProjects(prev => prev.filter(p => p.id !== id));
  };

  const addTask = (taskData: Omit<Task, 'id'>) => {
    const newTask: Task = {
      ...taskData,
      id: `tsk-${Date.now()}`,
    };
    setTasks(prev => [newTask, ...prev]);
  };

  const updateTask = (updated: Task) => {
    setTasks(prev => prev.map(t => (t.id === updated.id ? updated : t)));
  };

  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  // Personal Goals
  const addPersonalGoal = (goalData: {
    title: string;
    description: string;
    targetDate: string;
    category: string;
    priority: GoalPriority;
    status?: GoalStatus;
    resources?: Omit<GoalResource, 'id'>[];
    tasks?: Omit<GoalTask, 'id'>[];
  }): PersonalGoal => {
    const now = new Date().toISOString();
    const newGoal: PersonalGoal = {
      id: `pgoal-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      title: goalData.title.trim(),
      description: (goalData.description || '').trim(),
      targetDate: goalData.targetDate,
      category: goalData.category || 'Professional Development',
      status: goalData.status || 'not_started',
      priority: goalData.priority || 'medium',
      resources: (goalData.resources || []).map((r, idx) => ({
        ...r,
        id: `gres-${Date.now()}-${idx}`,
      })),
      tasks: (goalData.tasks || []).map((t, idx) => ({
        ...t,
        id: `gtask-${Date.now()}-${idx}`,
      })),
      createdAt: now,
      updatedAt: now,
    };

    setPersonalGoals(prev => [newGoal, ...prev]);
    return newGoal;
  };

  const updatePersonalGoal = (updatedGoal: PersonalGoal) => {
    setPersonalGoals(prev =>
      prev.map(g =>
        g.id === updatedGoal.id
          ? { ...updatedGoal, updatedAt: new Date().toISOString() }
          : g
      )
    );
  };

  const deletePersonalGoal = (id: string) => {
    setPersonalGoals(prev => prev.filter(g => g.id !== id));
  };

  const addGoalTask = (goalId: string, task: Omit<GoalTask, 'id'>) => {
    const newTask: GoalTask = {
      ...task,
      id: `gtask-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
    };
    setPersonalGoals(prev =>
      prev.map(g => {
        if (g.id !== goalId) return g;
        return {
          ...g,
          tasks: [...g.tasks, newTask],
          updatedAt: new Date().toISOString(),
        };
      })
    );
  };

  const toggleGoalTask = (goalId: string, taskId: string) => {
    const now = new Date().toISOString();
    setPersonalGoals(prev =>
      prev.map(g => {
        if (g.id !== goalId) return g;
        const updatedTasks = g.tasks.map(t => {
          if (t.id !== taskId) return t;
          const nextCompleted = !t.isCompleted;
          return {
            ...t,
            isCompleted: nextCompleted,
            completedAt: nextCompleted ? now : undefined,
          };
        });
        const allCompleted = updatedTasks.length > 0 && updatedTasks.every(t => t.isCompleted);
        const anyCompleted = updatedTasks.some(t => t.isCompleted);
        let nextStatus = g.status;
        if (allCompleted) {
          nextStatus = 'completed';
        } else if (anyCompleted && g.status === 'not_started') {
          nextStatus = 'in_progress';
        }

        return {
          ...g,
          status: nextStatus,
          tasks: updatedTasks,
          updatedAt: now,
          completedAt: allCompleted ? now : g.completedAt,
        };
      })
    );
  };

  const deleteGoalTask = (goalId: string, taskId: string) => {
    setPersonalGoals(prev =>
      prev.map(g => {
        if (g.id !== goalId) return g;
        return {
          ...g,
          tasks: g.tasks.filter(t => t.id !== taskId),
          updatedAt: new Date().toISOString(),
        };
      })
    );
  };

  const updateGoalTask = (goalId: string, updatedTask: GoalTask) => {
    setPersonalGoals(prev =>
      prev.map(g => {
        if (g.id !== goalId) return g;
        return {
          ...g,
          tasks: g.tasks.map(t => (t.id === updatedTask.id ? updatedTask : t)),
          updatedAt: new Date().toISOString(),
        };
      })
    );
  };

  const addGoalResource = (goalId: string, resource: Omit<GoalResource, 'id'>) => {
    const newResource: GoalResource = {
      ...resource,
      id: `gres-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
    };
    setPersonalGoals(prev =>
      prev.map(g => {
        if (g.id !== goalId) return g;
        return {
          ...g,
          resources: [...g.resources, newResource],
          updatedAt: new Date().toISOString(),
        };
      })
    );
  };

  const deleteGoalResource = (goalId: string, resourceId: string) => {
    setPersonalGoals(prev =>
      prev.map(g => {
        if (g.id !== goalId) return g;
        return {
          ...g,
          resources: g.resources.filter(r => r.id !== resourceId),
          updatedAt: new Date().toISOString(),
        };
      })
    );
  };

  const updateGoalStatus = (goalId: string, status: GoalStatus) => {
    const now = new Date().toISOString();
    setPersonalGoals(prev =>
      prev.map(g => {
        if (g.id !== goalId) return g;
        return {
          ...g,
          status,
          updatedAt: now,
          completedAt: status === 'completed' ? now : undefined,
        };
      })
    );
  };

  // Continuous Improvement Initiatives
  const addInitiative = (data: Omit<ImprovementInitiative, 'id' | 'createdAt' | 'updatedAt'>) => {
    const now = new Date().toISOString();
    setImprovementInitiatives(prev => [
      { ...data, id: newInitiativeId('init'), createdAt: now, updatedAt: now },
      ...prev,
    ]);
  };

  const updateInitiative = (id: string, change: (current: ImprovementInitiative) => ImprovementInitiative) => {
    setImprovementInitiatives(prev =>
      prev.map(i => (i.id === id ? { ...change(i), updatedAt: new Date().toISOString() } : i))
    );
  };

  const deleteInitiative = (id: string) => {
    setImprovementInitiatives(prev => prev.filter(i => i.id !== id));
  };

  // Task reminders via Power Automate Flow (with mailto: fallback)
  const dispatchTaskReminder = async (
    taskId: string,
    interval?: ReminderInterval,
    recipientEmail?: string
  ): Promise<EmailDispatchResult> => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) {
      return {
        success: false,
        message: 'Task could not be found.',
        methodUsed: 'mailto',
        error: 'Task not found',
      };
    }

    // Power Automate delivery was retired (see reminders/README.md for the daily email tool):
    // a reminder always opens a prefilled Outlook draft.
    const flowUrl = '';
    const isFlowConfigured = false;

    if (isFlowConfigured) {
      const payload = buildReminderPayload({
        type: 'digest',
        tasks: [task],
        projects,
        customers,
        includeCustomerNames: reminderSettings.includeCustomerNames,
      });

      const flowRes = await sendReminderViaFlow(flowUrl, payload);
      setLastDeliveryStatusState(getLastDeliveryStatus());

      if (flowRes.success) {
        const now = new Date().toLocaleString();
        setTasks(prev =>
          prev.map(t =>
            t.id === taskId
              ? {
                  ...t,
                  emailReminderInterval: interval || t.emailReminderInterval,
                  reminderStatus: 'sent',
                  reminderSentAt: now,
                }
              : t
          )
        );
        return {
          success: true,
          message: flowRes.message,
          methodUsed: 'flow',
          requestId: flowRes.requestId,
        };
      } else {
        return {
          success: false,
          message: flowRes.message,
          methodUsed: 'flow',
          error: flowRes.error,
        };
      }
    }

    // Fallback: client-side mailto launcher
    const customer = customers.find(c => c.id === task.customerId);
    const targetRecipient =
      recipientEmail?.trim() ||
      task.reminderRecipientEmail?.trim() ||
      coachEmailSettings.defaultOutlookEmail?.trim() ||
      coachProfile.email ||
      '';

    const formatted = formatTaskReminderEmail({
      taskTitle: task.title,
      dueDate: task.dueDate,
      priority: task.priority,
      assignee: task.assignee,
      customerName: customer?.name,
      notes: task.notes,
      coachName: coachProfile.name,
      coachEmail: targetRecipient,
      interval: interval || task.emailReminderInterval,
    });

    const result = openOutlookClient(targetRecipient, formatted.subject, formatted.plainText);

    if (result.success) {
      const now = new Date().toLocaleString();
      setTasks(prev =>
        prev.map(t =>
          t.id === taskId
            ? {
                ...t,
                emailReminderInterval: interval || t.emailReminderInterval,
                reminderRecipientEmail: targetRecipient,
                reminderStatus: 'sent',
                reminderSentAt: now,
              }
            : t
        )
      );
    }

    return result;
  };

  const sendTestEmailFlow = async (): Promise<FlowDispatchResult> => {
    const flowUrl = getStoredFlowUrl();
    const urlValidation = validateFlowUrl(flowUrl);
    if (!urlValidation.isValid) {
      const failStatus: LastDeliveryStatus = {
        status: 'failed',
        message: urlValidation.error || 'Invalid flow URL',
        timestamp: new Date().toLocaleTimeString(),
      };
      setLastDeliveryStatus(failStatus);
      setLastDeliveryStatusState(failStatus);
      return {
        success: false,
        message: urlValidation.error || 'Invalid flow URL',
        error: 'URL_VALIDATION_FAILED',
      };
    }

    const payload = buildReminderPayload({
      type: 'test',
      includeCustomerNames: reminderSettings.includeCustomerNames,
    });

    const result = await sendReminderViaFlow(flowUrl, payload);
    setLastDeliveryStatusState(getLastDeliveryStatus());
    return result;
  };

  const sendRemindersNowFlow = async (): Promise<FlowDispatchResult> => {
    const flowUrl = getStoredFlowUrl();
    const urlValidation = validateFlowUrl(flowUrl);
    if (!urlValidation.isValid) {
      const failStatus: LastDeliveryStatus = {
        status: 'failed',
        message: urlValidation.error || 'Invalid flow URL',
        timestamp: new Date().toLocaleTimeString(),
      };
      setLastDeliveryStatus(failStatus);
      setLastDeliveryStatusState(failStatus);
      return {
        success: false,
        message: urlValidation.error || 'Invalid flow URL',
        error: 'URL_VALIDATION_FAILED',
      };
    }

    const pendingTasks = tasks.filter(t => t.status !== 'completed');
    if (pendingTasks.length === 0) {
      return {
        success: false,
        message: 'No pending tasks found to dispatch in reminder digest.',
        error: 'NO_TASKS',
      };
    }

    const payload = buildReminderPayload({
      type: 'digest',
      tasks: pendingTasks,
      projects,
      customers,
      includeCustomerNames: reminderSettings.includeCustomerNames,
    });

    const result = await sendReminderViaFlow(flowUrl, payload);
    setLastDeliveryStatusState(getLastDeliveryStatus());
    return result;
  };

  // Scheduled Task Reminder Engine:
  // Checks on app load (after data file loads), every 5 minutes via setInterval,
  // and on document visibilitychange when returning to the tab.
  // Sends ONE combined digest per day at or after reminderSendTime, only after confirmed
  // success updates lastDigestSentAt and per-task lastReminderKey / reminderStatus / reminderSentAt.
  // Retries failed auto-sends at most once per hour so the 5-emails/hr cap isn't burned.
  const isSendingScheduledDigestRef = useRef<boolean>(false);
  const lastFailedAutoAttemptAtRef = useRef<number | null>(null);
  const pendingSchedulerSaveRef = useRef<boolean>(false);

  const schedulerSnapshotRef = useRef({
    tasks,
    projects,
    customers,
    reminderSettings,
    lastDigestSentAt,
    syncStatus: storage.syncStatus,
    isDisconnected: storage.isDisconnected,
    startupError: storage.startupError,
    isWorkspaceUninitialized: storage.isWorkspaceUninitialized,
    needsPassphrase: storage.needsPassphrase,
    showConflictModal: storage.showConflictModal,
  });

  schedulerSnapshotRef.current = {
    tasks,
    projects,
    customers,
    reminderSettings,
    lastDigestSentAt,
    syncStatus: storage.syncStatus,
    isDisconnected: storage.isDisconnected,
    startupError: storage.startupError,
    isWorkspaceUninitialized: storage.isWorkspaceUninitialized,
    needsPassphrase: storage.needsPassphrase,
    showConflictModal: storage.showConflictModal,
  };

  // Flush confirmed scheduler updates immediately to disk once React commits state
  useEffect(() => {
    if (pendingSchedulerSaveRef.current) {
      pendingSchedulerSaveRef.current = false;
      void storage.saveNow();
    }
  }, [tasks, lastDigestSentAt, storage]);

  const runScheduledReminderCheck = useCallback(async () => {
    const snap = schedulerSnapshotRef.current;

    if (!hasLoadedDataRef.current) {
      return;
    }
    if (snap.syncStatus !== 'saved' && snap.syncStatus !== 'unsaved') {
      return;
    }
    if (
      snap.isDisconnected ||
      snap.startupError ||
      snap.isWorkspaceUninitialized ||
      snap.needsPassphrase ||
      snap.showConflictModal
    ) {
      return;
    }
    if (!snap.reminderSettings.enabled || !snap.reminderSettings.sendDailyDigest) {
      return;
    }

    const flowUrl = getStoredFlowUrl();
    if (!flowUrl || !validateFlowUrl(flowUrl).isValid) {
      return;
    }

    const now = new Date();
    if (!isAtOrAfterSendTime(snap.reminderSettings.reminderSendTime, now)) {
      return;
    }

    if (isSameLocalDay(snap.lastDigestSentAt, now)) {
      return;
    }

    // Retry failed automatic attempts at most once per hour
    if (
      lastFailedAutoAttemptAtRef.current !== null &&
      Date.now() - lastFailedAutoAttemptAtRef.current < 60 * 60 * 1000
    ) {
      return;
    }

    if (isSendingScheduledDigestRef.current) {
      return;
    }

    const dueTasks = getTasksDueForReminder(snap.tasks, now);
    if (dueTasks.length === 0) {
      return;
    }

    isSendingScheduledDigestRef.current = true;

    try {
      const payload = buildReminderPayload({
        type: 'digest',
        tasks: dueTasks,
        projects: snap.projects,
        customers: snap.customers,
        includeCustomerNames: snap.reminderSettings.includeCustomerNames,
      });

      const res = await sendReminderViaFlow(flowUrl, payload);
      setLastDeliveryStatusState(getLastDeliveryStatus());

      if (res.success) {
        lastFailedAutoAttemptAtRef.current = null;
        const nowIso = now.toISOString();
        const nowDisplay = now.toLocaleString();
        const includedIds = new Set(dueTasks.map(t => t.id));

        const autoResult: LastAutoDigestResult = {
          status: 'confirmed',
          message: `Confirmed delivery of ${dueTasks.length} ${dueTasks.length === 1 ? 'task' : 'tasks'}`,
          timestamp: nowDisplay,
          itemCount: dueTasks.length,
        };
        setLastAutoDigestResult(autoResult);
        setLastAutoDigestResultState(autoResult);

        pendingSchedulerSaveRef.current = true;
        setTasks(prev =>
          prev.map(t =>
            includedIds.has(t.id)
              ? {
                  ...t,
                  lastReminderKey: getTaskReminderKey(t.id, now),
                  reminderStatus: 'sent',
                  reminderSentAt: nowDisplay,
                }
              : t
          )
        );
        setLastDigestSentAt(nowIso);
      } else {
        lastFailedAutoAttemptAtRef.current = Date.now();
        const failAutoResult: LastAutoDigestResult = {
          status: 'failed',
          message: res.message,
          timestamp: new Date().toLocaleString(),
          itemCount: dueTasks.length,
        };
        setLastAutoDigestResult(failAutoResult);
        setLastAutoDigestResultState(failAutoResult);
      }
    } finally {
      isSendingScheduledDigestRef.current = false;
    }
  }, []);

  // The in-browser scheduled digest (which posted to a Power Automate flow) was retired.
  // Daily reminder emails are now sent by the reminders tool on the user's PC, which reads
  // the same reminderSettings and per-task reminder choices from the data file.
  useEffect(() => {
    setNextScheduledCheckAt(null);
    // Remove any Power Automate address saved by the old version from this browser.
    clearStoredFlowUrl();
  }, []);
  void runScheduledReminderCheck;

  const sendTestEmail = (
    recipientEmail: string,
    subject?: string,
    customNote?: string,
    contactName?: string
  ): EmailDispatchResult => {
    const targetRecipient =
      recipientEmail?.trim() ||
      coachEmailSettings.defaultOutlookEmail?.trim() ||
      coachProfile.email ||
      '';

    const formatted = formatDirectoryTestEmail({
      recipientEmail: targetRecipient,
      contactName: contactName || coachProfile.name,
      customNote,
      timestamp: new Date().toLocaleString(),
    });

    const finalSubject = subject?.trim() || formatted.subject;
    return openOutlookClient(targetRecipient, finalSubject, formatted.plainText);
  };

  // Meetings
  const addMeeting = (meetingData: Omit<MeetingLog, 'id'>) => {
    const newMtg: MeetingLog = {
      ...meetingData,
      id: `mtg-${Date.now()}`,
    };
    setMeetings(prev => [newMtg, ...prev]);
  };

  const updateMeeting = (updated: MeetingLog) => {
    setMeetings(prev => prev.map(m => (m.id === updated.id ? updated : m)));
  };

  const deleteMeeting = (id: string) => {
    setMeetings(prev => prev.filter(m => m.id !== id));
  };

  const addMeetingTemplate = (tmplData: Omit<MeetingTemplate, 'id'>) => {
    const newTmpl: MeetingTemplate = {
      ...tmplData,
      id: `mtg-tmpl-${Date.now()}`,
      isCustom: true,
    };
    setMeetingTemplates(prev => [...prev, newTmpl]);
  };

  const updateMeetingTemplate = (updated: MeetingTemplate) => {
    setMeetingTemplates(prev => prev.map(t => (t.id === updated.id ? updated : t)));
  };

  const deleteMeetingTemplate = (id: string) => {
    setMeetingTemplates(prev => prev.filter(t => t.id !== id));
  };

  const resetMeetingTemplatesToDefault = () => {
    setMeetingTemplates(DEFAULT_MEETING_TEMPLATES);
  };

  const updateTheme = (newTheme: Partial<ThemeConfig>) => {
    setTheme(prev => ({ ...prev, ...newTheme }));
  };

  const setThemePreset = (presetId: ThemePreset) => {
    const preset = THEME_PRESETS.find(p => p.id === presetId);
    if (preset) {
      setTheme(prev => ({
        ...prev,
        preset: presetId,
        primaryColor: preset.primaryColor,
        accentColor: preset.accentColor,
      }));
    } else if (presetId === 'custom') {
      setTheme(prev => ({
        ...prev,
        preset: 'custom',
      }));
    }
  };

  const resetThemeToDefault = () => {
    setTheme(DEFAULT_THEME);
  };

  const toggleThemeMode = () => {
    setTheme(prev => ({
      ...prev,
      mode: prev.mode === 'dark' ? 'light' : 'dark',
    }));
  };

  const setThemeMode = (mode: ThemeMode) => {
    setTheme(prev => ({
      ...prev,
      mode,
    }));
  };

  const getCustomerSavingsStats = (customerId: string): CustomerSavingsStats => {
    return calculateCustomerSavingsStats(customerId, customers, projects);
  };

  const getGlobalSavingsStats = (): GlobalSavingsStats => {
    return calculateGlobalSavingsStats(customers, projects);
  };

  // Exports
  const exportDatabaseJson = () => {
    const data: AppDataPayload = {
      schemaVersion: CURRENT_SCHEMA_VERSION,
      customers,
      teamMembers,
      internalDirectory,
      programTemplates,
      programElements,
      projects,
      tasks,
      meetings,
      meetingTemplates,
      personalGoals,
      improvementInitiatives,
      coachProfile,
      theme,
      reminderSettings,
      lastDigestSentAt,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sem-coach-database-${toLocalDateString()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportCustomersCsv = () => {
    const headers = [
      'ID',
      'Name',
      'Status',
      'Program',
      'Address',
      'kWh Baseload',
      'Therms Baseload',
      'kWh Goal',
      'Therms Goal',
      'M&V Method',
      'Created Date',
    ];

    const rows = customers.map(c => [
      csvText(c.id),
      csvText(c.name),
      csvText(c.status),
      csvText(c.program),
      csvText(c.siteAddress),
      c.kwhBaseload,
      c.thermsBaseload,
      c.kwhGoal,
      c.thermsGoal,
      csvText(c.mvMethod),
      csvText(c.createdAt),
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sem-customers-portfolio-${toLocalDateString()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportProjectsCsv = () => {
    const headers = [
      'Project ID',
      'Customer ID',
      'Customer Name',
      'Project Name',
      'Category',
      'kWh Estimated',
      'Therms Estimated',
      'Probability (%)',
      'Owner',
      'Due Date',
      'Status',
      'Cost Est ($)',
      'Verified kWh',
      'Verified Therms',
      'Notes',
    ];

    const rows = projects.map(p => {
      const cust = customers.find(c => c.id === p.customerId);
      return [
        csvText(p.id),
        csvText(p.customerId),
        csvText(cust?.name || ''),
        csvText(p.name),
        csvText(p.category),
        p.kwhSavingsEstimated,
        p.thermsSavingsEstimated,
        p.probability,
        csvText(p.owner),
        csvText(p.dueDate),
        csvText(p.status),
        p.costEstimated || 0,
        p.verifiedSavingsKwh || 0,
        p.verifiedSavingsTherms || 0,
        csvText(p.notes || ''),
      ];
    });

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sem-projects-register-${toLocalDateString()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportProjectsExcel = async (customerId?: string) => {
    // Loaded on demand so the Excel library doesn't slow down app start-up.
    const { exportCustomerProjectsToExcel, exportAllPortfolioProjectsToExcel } = await import(
      '../utils/excelExport'
    );
    if (customerId) {
      const cust = customers.find(c => c.id === customerId);
      if (cust) {
        await exportCustomerProjectsToExcel(cust, projects);
        return;
      }
    }
    await exportAllPortfolioProjectsToExcel(customers, projects);
  };

  // REWRITE importDatabaseJson WITH ZOD VALIDATION & SECTION COUNTS
  const importDatabaseJson = (
    payload: unknown
  ): { success: boolean; message: string; counts?: Record<string, number> } => {
    let parsed: unknown = payload;
    if (typeof payload === 'string') {
      try {
        parsed = JSON.parse(payload);
      } catch (err: unknown) {
        return {
          success: false,
          message: `Invalid JSON string: ${err instanceof Error ? err.message : String(err)}`,
        };
      }
    }

    const validation = validateAppDataPayload(parsed);
    if (!validation.success) {
      return {
        success: false,
        message: `Validation failed in section [${validation.failedSection}]: ${validation.errorMessage}`,
      };
    }

    const data = validation.data;
    handleDataLoaded(data, { needsSave: true });

    const counts: Record<string, number> = {
      customers: data.customers.length,
      teamMembers: data.teamMembers.length,
      projects: data.projects.length,
      tasks: data.tasks.length,
      meetings: data.meetings.length,
      goals: data.personalGoals.length,
      initiatives: data.improvementInitiatives.length,
    };

    return {
      success: true,
      message: `Successfully loaded database (${counts.customers} sites, ${counts.projects} projects, ${counts.tasks} tasks).`,
      counts,
    };
  };

  const resetToDefaults = () => {
    setCustomers(DEFAULT_CUSTOMERS);
    setTeamMembers(DEFAULT_TEAM_MEMBERS);
    setInternalDirectory(DEFAULT_INTERNAL_DIRECTORY);
    setProgramTemplates(DEFAULT_PROGRAM_TEMPLATES);
    setProgramElements(DEFAULT_PROGRAM_ELEMENTS);
    setProjects(DEFAULT_PROJECTS);
    setTasks(DEFAULT_TASKS);
    setMeetings(DEFAULT_MEETINGS);
    setMeetingTemplates(DEFAULT_MEETING_TEMPLATES);
    setPersonalGoals(DEFAULT_PERSONAL_GOALS);
    setImprovementInitiatives(DEFAULT_IMPROVEMENT_INITIATIVES);
    setTheme(DEFAULT_THEME);
    setReminderSettings(DEFAULT_REMINDER_SETTINGS);
    setLastDigestSentAt(undefined);
    setSelectedCustomerId(null);
    setCurrentView('dashboard');
  };

  const clearAllInMemoryData = () => {
    setCustomers([]);
    setTeamMembers([]);
    setInternalDirectory([]);
    setProgramElements([]);
    setProjects([]);
    setTasks([]);
    setMeetings([]);
    setPersonalGoals([]);
    setImprovementInitiatives([]);
    setReminderSettings(DEFAULT_REMINDER_SETTINGS);
    setLastDigestSentAt(undefined);
    setSelectedCustomerId(null);
  };

  return (
    <AppContext.Provider
      value={{
        customers,
        teamMembers,
        internalDirectory,
        programTemplates,
        programElements,
        projects,
        tasks,
        meetings,
        meetingTemplates,
        personalGoals,
        improvementInitiatives,
        currentView,
        setCurrentView,
        selectedCustomerId,
        setSelectedCustomerId,
        customerActiveTab,
        setCustomerActiveTab,
        navigateToCustomer,
        isAddCustomerOpen,
        setIsAddCustomerOpen,
        emailModalTask,
        setEmailModalTask,
        addCustomer,
        updateCustomer,
        archiveCustomer,
        restoreCustomer,
        deleteCustomer,
        addTeamMember,
        updateTeamMember,
        deleteTeamMember,
        addInternalContact,
        updateInternalContact,
        deleteInternalContact,
        updateProgramElement,
        addProgramElement,
        deleteProgramElement,
        updateProgramTemplateElement,
        addProgramTemplateElement,
        deleteProgramTemplateElement,
        addProgramTrack,
        reorderProgramTemplateElements,
        copyElementsBetweenTracks,
        deleteProgramTrack,
        addProject,
        updateProject,
        deleteProject,
        addTask,
        updateTask,
        deleteTask,
        dispatchTaskReminder,
        sendTestEmail,
        addMeeting,
        updateMeeting,
        deleteMeeting,
        addMeetingTemplate,
        updateMeetingTemplate,
        deleteMeetingTemplate,
        resetMeetingTemplatesToDefault,
        getCustomerSavingsStats,
        getGlobalSavingsStats,
        exportDatabaseJson,
        exportCustomersCsv,
        exportProjectsCsv,
        exportProjectsExcel,
        importDatabaseJson,
        resetToDefaults,
        clearAllInMemoryData,
        theme,
        updateTheme,
        setThemePreset,
        resetThemeToDefault,
        toggleThemeMode,
        setThemeMode,
        settingsActiveTab,
        setSettingsActiveTab,
        navigateToSettings,
        // Local Folder Storage API
        syncStatus: storage.syncStatus,
        lastSavedAt: storage.lastSavedAt,
        folderName: storage.folderName,
        dataFileName: storage.dataFileName,
        isSupported: storage.isSupported,
        hasFolderHandle: storage.hasFolderHandle,
        isDisconnected: storage.isDisconnected,
        isWorkspaceUninitialized: storage.isWorkspaceUninitialized,
        startupError: storage.startupError,
        saveError: storage.saveError,
        dismissSaveError: storage.dismissSaveError,
        showConflictModal: storage.showConflictModal,
        conflictDiskTime: storage.conflictDiskTime,
        externalChangeDetected: storage.externalChangeDetected,
        dismissExternalChangeBanner: storage.dismissExternalChangeBanner,
        needsPassphrase: storage.needsPassphrase,
        submitPassphrase: storage.submitPassphrase,
        encryptionPassphrase: storage.encryptionPassphrase,
        setEncryptionPassphrase: storage.setEncryptionPassphrase,
        backups: storage.backups,
        isBackupsLoading: storage.isBackupsLoading,
        chooseFolder: storage.chooseFolder,
        reconnectFolder: storage.reconnectFolder,
        retryStartup: storage.retryStartup,
        saveNow: storage.saveNow,
        isSaving: storage.syncStatus === 'saving',
        initializeWorkspace: storage.initializeWorkspace,
        loadSavedVersion: storage.loadSavedVersion,
        overwriteWithMine: storage.overwriteWithMine,
        downloadMineAsFile: storage.downloadMineAsFile,
        refreshBackups: storage.refreshBackups,
        restoreFromBackup: storage.restoreFromBackup,
        coachEmailSettings,
        setCoachEmailSettings,
        coachProfile,
        setCoachProfile,
        isEditProfileModalOpen,
        setIsEditProfileModalOpen,
        isSidebarHidden,
        setIsSidebarHidden,
        toggleSidebar,
        setPersonalGoals,
        addPersonalGoal,
        updatePersonalGoal,
        deletePersonalGoal,
        addGoalTask,
        toggleGoalTask,
        deleteGoalTask,
        updateGoalTask,
        addGoalResource,
        deleteGoalResource,
        updateGoalStatus,
        addInitiative,
        updateInitiative,
        deleteInitiative,
        // Reminders & Power Automate Flow
        reminderSettings,
        updateReminderSettings,
        lastDigestSentAt,
        nextScheduledCheckAt,
        lastAutoDigestResult: lastAutoDigestResultState,
        sendTestEmailFlow,
        sendRemindersNowFlow,
        lastDeliveryStatus: lastDeliveryStatusState,
        refreshLastDeliveryStatus,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
