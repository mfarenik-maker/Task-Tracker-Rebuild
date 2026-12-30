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
  PersonalGoal,
  ImprovementInitiative,
  ThemeConfig,
  CoachProfile,
  ReminderSettings,
} from '../types';

export type { ReminderSettings };

export interface AppDataPayload {
  schemaVersion: number;
  customers: Customer[];
  teamMembers: EnergyTeamMember[];
  internalDirectory: InternalDirectoryContact[];
  programTemplates: ProgramTemplateElement[];
  programElements: ProgramElement[];
  projects: Project[];
  tasks: Task[];
  meetings: MeetingLog[];
  meetingTemplates: MeetingTemplate[];
  personalGoals: PersonalGoal[];
  improvementInitiatives: ImprovementInitiative[];
  coachProfile?: CoachProfile;
  theme?: ThemeConfig;
  exportedAt?: string;
  isEncrypted?: boolean;
  lastDigestSentAt?: string;
  reminderSettings?: ReminderSettings;
}

export type StorageSyncStatus =
  | 'uninitialized'
  | 'loading'
  | 'saved'
  | 'saving'
  | 'unsaved'
  | 'disconnected'
  | 'error'
  | 'conflict';

export interface BackupItem {
  id?: string;
  name: string;
  createdDateTime: string;
  lastModifiedDateTime?: string;
  size: number;
}

export interface StorageError {
  status?: number;
  message: string;
  code?: string;
  raw?: unknown;
}

export type StorageLoadResult =
  | { status: 'success'; data: AppDataPayload; lastModified: number; isEncrypted?: boolean }
  | { status: 'not_found' }
  | { status: 'needs_passphrase'; salt: string; iv: string; ciphertext: string; checksum: string }
  | { status: 'disconnected' }
  | { status: 'unsupported' }
  | { status: 'error'; error: StorageError };

export type StorageSaveResult =
  | { status: 'success'; lastModified: number }
  | { status: 'conflict'; diskLastModified: number; error: StorageError }
  | { status: 'disconnected' }
  | { status: 'error'; error: StorageError };

export interface StorageProvider {
  load(): Promise<StorageLoadResult>;
  save(
    data: AppDataPayload,
    forceOverwrite?: boolean,
    encryptionPassphrase?: string | null
  ): Promise<StorageSaveResult>;
  initializeWorkspace(
    data: AppDataPayload,
    encryptionPassphrase?: string | null
  ): Promise<{ lastModified: number }>;
  listBackups(): Promise<BackupItem[]>;
  createBackup(
    data: AppDataPayload,
    encryptionPassphrase?: string | null,
    previousFile?: File
  ): Promise<void>;
  restoreBackup(backupName: string, encryptionPassphrase?: string | null): Promise<StorageLoadResult>;
  checkExternalChange(): Promise<{ changed: boolean; diskLastModified?: number }>;
  canSave(): boolean;
  getLastModified(): number | null;
  getFolderName(): string | null;
  resetSession(): void;
}
