import { z } from 'zod';
import { toLocalDateString } from '../utils/localDate';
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
  CoachProfile,
  ThemeConfig,
} from '../types';
import { AppDataPayload } from './StorageTypes';

export const CURRENT_SCHEMA_VERSION = 3;

// Tool Links Schema
export const ToolLinksSchema = z
  .object({
    sharepoint: z.string().optional(),
    mural: z.string().optional(),
    gazebo: z.string().optional(),
    fileShare: z.string().optional(),
    customName: z.string().optional(),
    customUrl: z.string().optional(),
  })
  .strip();

// Customer Schema
export const CustomerSchema = z
  .object({
    id: z.string(),
    name: z.string(),
    siteAddress: z.string().default(''),
    program: z.string().default('First Year'),
    status: z.enum(['active', 'archived']).default('active'),
    kwhBaseload: z.number().nonnegative().default(0),
    thermsBaseload: z.number().nonnegative().default(0),
    kwhGoal: z.number().nonnegative().default(0),
    thermsGoal: z.number().nonnegative().default(0),
    description: z.string().default(''),
    mvMethod: z.string().default('Energy Model'),
    mvNotes: z.string().optional(),
    tools: ToolLinksSchema.default({}),
    createdAt: z.string().default(() => toLocalDateString()),
    updatedAt: z.string().default(() => toLocalDateString()),
  })
  .strip();

// Energy Team Member Schema
export const EnergyTeamMemberSchema = z
  .object({
    id: z.string(),
    customerId: z.string(),
    name: z.string(),
    role: z.string().default('Team Member'),
    email: z.string().default(''),
    phone: z.string().default(''),
    isInternal: z.boolean().default(false),
    notes: z.string().optional(),
  })
  .strip();

// Internal Directory Contact Schema
export const InternalDirectoryContactSchema = z
  .object({
    id: z.string(),
    name: z.string(),
    role: z.string().default(''),
    email: z.string().default(''),
    phone: z.string().default(''),
    organization: z.string().optional(),
    title: z.string().optional(),
  })
  .strip();

// Program Element Schema
export const ElementTypeEnum = z.enum([
  'workshop',
  'milestone',
  'treasure_hunt',
  'checkin',
  'review',
  'mv',
]);

export const ProgramElementSchema = z
  .object({
    id: z.string(),
    customerId: z.string(),
    name: z.string(),
    type: ElementTypeEnum.default('milestone'),
    dateOrRange: z.string().default(''),
    status: z.enum(['upcoming', 'in_progress', 'completed', 'delayed']).default('upcoming'),
    notes: z.string().optional(),
    isMandatory: z.boolean().default(true),
    order: z.number().default(1),
  })
  .strip();

// Program Template Element Schema
export const ProgramTemplateElementSchema = z
  .object({
    id: z.string(),
    program: z.string(),
    name: z.string(),
    type: ElementTypeEnum.default('workshop'),
    relativeSchedule: z.string().default('Month 1'),
    defaultNotes: z.string().optional(),
    isMandatory: z.boolean().default(true),
    order: z.number().default(1),
  })
  .strip();

// Project Schema
export const ProjectStatusEnum = z.enum([
  'identified',
  'investigating',
  'approved',
  'implementing',
  'completed',
  'verified',
]);

export const ProjectCategoryEnum = z.enum([
  'lighting',
  'compressed_air',
  'hvac_refrigeration',
  'motors_drives',
  'process_heat',
  'operational_setpoint',
  'behavioral',
  'other',
]);

export const ProjectSchema = z
  .object({
    id: z.string(),
    customerId: z.string(),
    name: z.string(),
    kwhSavingsEstimated: z.number().default(0),
    thermsSavingsEstimated: z.number().default(0),
    probability: z.number().min(0).max(100).default(50),
    owner: z.string().default(''),
    dueDate: z.string().default(''),
    status: ProjectStatusEnum.default('identified'),
    category: ProjectCategoryEnum.default('other'),
    notes: z.string().optional(),
    costEstimated: z.number().optional(),
    verifiedSavingsKwh: z.number().optional(),
    verifiedSavingsTherms: z.number().optional(),
    updatedAt: z.string().default(() => toLocalDateString()),
  })
  .strip();

// Task Schema
export const TaskPriorityEnum = z.enum(['low', 'medium', 'high', 'urgent']);
export const TaskStatusEnum = z.enum(['todo', 'in_progress', 'completed']);
export const ReminderIntervalEnum = z.enum([
  'none',
  '1_day_before',
  '3_days_before',
  '1_week_before',
  'on_due_date',
  'daily',
]);

export const TaskSchema = z
  .object({
    id: z.string(),
    customerId: z.string(),
    title: z.string(),
    dueDate: z.string().default(''),
    priority: TaskPriorityEnum.default('medium'),
    status: TaskStatusEnum.default('todo'),
    assignee: z.string().default(''),
    notes: z.string().optional(),
    emailReminderInterval: ReminderIntervalEnum.default('none'),
    reminderRecipientEmail: z.string().optional(),
    reminderStatus: z.enum(['scheduled', 'sent', 'none']).default('none'),
    reminderSentAt: z.string().optional(),
    lastReminderKey: z.string().optional(),
  })
  .strip();

// Meeting Log Schema
export const MeetingTypeEnum = z.enum([
  'energy_team',
  'check_in_call',
  'treasure_hunt_prep',
  'mv_review',
  'internal_prep_meeting',
  'leak_sweep',
  'system_scan',
  'misc',
  'monthly_coaching',
  'sponsor_review',
  'other',
]);

export const MeetingLogSchema = z
  .object({
    id: z.string(),
    customerId: z.string(),
    title: z.string(),
    date: z.string().default(''),
    attendees: z.array(z.string()).default([]),
    agenda: z.string().default(''),
    notes: z.string().default(''),
    actionItems: z.array(z.string()).default([]),
    type: MeetingTypeEnum.default('check_in_call'),
  })
  .strip();

// Meeting Template Schema
export const MeetingTemplateSchema = z
  .object({
    id: z.string(),
    name: z.string(),
    category: MeetingTypeEnum.default('misc'),
    defaultTitle: z.string().default(''),
    agenda: z.string().default(''),
    defaultNotesTemplate: z.string().optional(),
    defaultActionItems: z.array(z.string()).optional(),
    description: z.string().optional(),
    estimatedDurationMinutes: z.number().optional(),
    isCustom: z.boolean().optional(),
  })
  .strip();

// Personal Goal Task & Resource Schemas
export const GoalTaskSchema = z
  .object({
    id: z.string(),
    title: z.string(),
    isCompleted: z.boolean().default(false),
    dueDate: z.string().optional(),
    notes: z.string().optional(),
    completedAt: z.string().optional(),
  })
  .strip();

export const GoalResourceSchema = z
  .object({
    id: z.string(),
    title: z.string(),
    url: z.string().default(''),
    notes: z.string().optional(),
    category: z.string().optional(),
  })
  .strip();

export const PersonalGoalSchema = z
  .object({
    id: z.string(),
    title: z.string(),
    description: z.string().default(''),
    targetDate: z.string().default(''),
    category: z.string().default('Professional Development'),
    status: z.enum(['not_started', 'in_progress', 'completed', 'on_hold']).default('not_started'),
    priority: z.enum(['low', 'medium', 'high']).default('medium'),
    resources: z.array(GoalResourceSchema).default([]),
    tasks: z.array(GoalTaskSchema).default([]),
    createdAt: z.string().default(() => new Date().toISOString()),
    updatedAt: z.string().default(() => new Date().toISOString()),
    completedAt: z.string().optional(),
  })
  .strip();

// Continuous Improvement Initiative Schemas
export const InitiativeStepSchema = GoalTaskSchema.extend({
  owner: z.string().optional(),
});

export const InitiativeMemberSchema = z
  .object({
    id: z.string(),
    name: z.string(),
    role: z.string().optional(),
  })
  .strip();

export const ImprovementInitiativeSchema = z
  .object({
    id: z.string(),
    title: z.string(),
    description: z.string().default(''),
    targetDate: z.string().default(''),
    category: z.string().default('Misc'),
    status: z.enum(['not_started', 'in_progress', 'completed', 'on_hold']).default('not_started'),
    priority: z.enum(['low', 'medium', 'high']).default('medium'),
    committee: z.array(InitiativeMemberSchema).default([]),
    steps: z.array(InitiativeStepSchema).default([]),
    resources: z.array(GoalResourceSchema).default([]),
    createdAt: z.string().default(() => new Date().toISOString()),
    updatedAt: z.string().default(() => new Date().toISOString()),
    completedAt: z.string().optional(),
  })
  .strip();

// Coach Profile Schema
export const CoachProfileSchema = z
  .object({
    name: z.string().default('SEM Coach'),
    role: z.string().default('SEM Coach'),
    title: z.string().optional(),
    email: z.string().default(''),
    initials: z.string().default('SC'),
  })
  .strip();

// Theme Config Schema
export const ThemeConfigSchema = z
  .object({
    preset: z
      .enum([
        'navy_amber',
        'slate_blue',
        'emerald_green',
        'bronze_ochre',
        'midnight_coral',
        'indigo_teal',
        'custom',
      ])
      .default('navy_amber'),
    primaryColor: z.string().default('#0a192f'),
    accentColor: z.string().default('#f59e0b'),
    timelineStyle: z.enum(['light', 'subtle', 'contrast']).default('light'),
    mode: z.enum(['light', 'dark']).default('light'),
  })
  .strip();

// Reminder Settings Schema
export const ReminderSettingsSchema = z
  .object({
    enabled: z.boolean().default(false),
    includeCustomerNames: z.boolean().default(false),
    sendDailyDigest: z.boolean().default(true),
    reminderSendTime: z
      .string()
      .regex(/^([01]\d|2[0-3]):([0-5]\d)$/)
      .catch('08:00')
      .default('08:00'),
  })
  .strip();

export interface ValidationSuccess {
  success: true;
  data: AppDataPayload;
}

export interface ValidationFailure {
  success: false;
  failedSection: string;
  errorMessage: string;
  details?: z.ZodError;
}

export type ValidationResult = ValidationSuccess | ValidationFailure;

/**
 * Validates complete or partial database payload with Zod.
 * Enforces schemaVersion, strips unknown fields, and identifies the exact failing section.
 */
export function validateAppDataPayload(raw: unknown): ValidationResult {
  if (!raw || typeof raw !== 'object') {
    return {
      success: false,
      failedSection: 'root',
      errorMessage: 'The provided data is empty or not a valid JSON object.',
    };
  }

  const obj = raw as Record<string, unknown>;

  // Check schema version - default to current if missing
  const rawVersion = typeof obj.schemaVersion === 'number' ? obj.schemaVersion : CURRENT_SCHEMA_VERSION;

  // Validate each section individually so we can report precisely which one failed
  const sectionsToValidate: Array<{
    key: keyof AppDataPayload;
    schema: z.ZodTypeAny;
    isArray: boolean;
  }> = [
    { key: 'customers', schema: CustomerSchema, isArray: true },
    { key: 'teamMembers', schema: EnergyTeamMemberSchema, isArray: true },
    { key: 'internalDirectory', schema: InternalDirectoryContactSchema, isArray: true },
    { key: 'programTemplates', schema: ProgramTemplateElementSchema, isArray: true },
    { key: 'programElements', schema: ProgramElementSchema, isArray: true },
    { key: 'projects', schema: ProjectSchema, isArray: true },
    { key: 'tasks', schema: TaskSchema, isArray: true },
    { key: 'meetings', schema: MeetingLogSchema, isArray: true },
    { key: 'meetingTemplates', schema: MeetingTemplateSchema, isArray: true },
    { key: 'personalGoals', schema: PersonalGoalSchema, isArray: true },
    { key: 'improvementInitiatives', schema: ImprovementInitiativeSchema, isArray: true },
  ];

  const validatedData: Partial<AppDataPayload> = {
    schemaVersion: rawVersion,
    exportedAt: typeof obj.exportedAt === 'string' ? obj.exportedAt : new Date().toISOString(),
  };

  for (const { key, schema, isArray } of sectionsToValidate) {
    const rawVal = obj[key];
    if (rawVal === undefined || rawVal === null) {
      // Default to empty array if section omitted
      (validatedData as Record<string, unknown>)[key] = [];
      continue;
    }

    if (isArray) {
      if (!Array.isArray(rawVal)) {
        return {
          success: false,
          failedSection: key,
          errorMessage: `Section "${key}" must be an array of records.`,
        };
      }

      const parsedArray: unknown[] = [];
      for (let i = 0; i < rawVal.length; i++) {
        const itemResult = schema.safeParse(rawVal[i]);
        if (!itemResult.success) {
          const firstErr = itemResult.error.issues[0];
          const pathStr = firstErr.path.join('.') || 'record';
          return {
            success: false,
            failedSection: key,
            errorMessage: `Error in section "${key}" at item #${i + 1} (${pathStr}): ${firstErr.message}`,
            details: itemResult.error,
          };
        }
        parsedArray.push(itemResult.data);
      }
      (validatedData as Record<string, unknown>)[key] = parsedArray;
    }
  }

  // Optional objects: coachProfile, theme
  if (obj.coachProfile !== undefined && obj.coachProfile !== null) {
    const res = CoachProfileSchema.safeParse(obj.coachProfile);
    if (!res.success) {
      return {
        success: false,
        failedSection: 'coachProfile',
        errorMessage: `Error in coachProfile: ${res.error.issues[0]?.message || 'Invalid format'}`,
        details: res.error,
      };
    }
    validatedData.coachProfile = res.data;
  }

  if (obj.theme !== undefined && obj.theme !== null) {
    const res = ThemeConfigSchema.safeParse(obj.theme);
    if (!res.success) {
      return {
        success: false,
        failedSection: 'theme',
        errorMessage: `Error in theme configuration: ${res.error.issues[0]?.message || 'Invalid format'}`,
        details: res.error,
      };
    }
    validatedData.theme = res.data;
  }

  if (typeof obj.lastDigestSentAt === 'string') {
    validatedData.lastDigestSentAt = obj.lastDigestSentAt;
  }

  if (obj.reminderSettings !== undefined && obj.reminderSettings !== null) {
    const res = ReminderSettingsSchema.safeParse(obj.reminderSettings);
    if (!res.success) {
      return {
        success: false,
        failedSection: 'reminderSettings',
        errorMessage: `Error in reminderSettings: ${res.error.issues[0]?.message || 'Invalid format'}`,
        details: res.error,
      };
    }
    validatedData.reminderSettings = res.data;
  }

  return {
    success: true,
    data: validatedData as AppDataPayload,
  };
}
