import { AppDataPayload } from './StorageTypes';
import { validateAppDataPayload, CURRENT_SCHEMA_VERSION } from './schemaValidator';

export const LEGACY_STORAGE_KEYS = [
  'sem_customers_v2',
  'sem_team_members_v2',
  'sem_internal_dir_v2',
  'sem_program_templates_v2',
  'sem_program_elements_v2',
  'sem_projects_v2',
  'sem_tasks_v2',
  'sem_meetings_v2',
  'sem_meeting_templates_v2',
  'sem_personal_goals_v2',
  'sem_sharepoint_config',
  'sem_coach_email_settings',
  'sem_disable_local_storage',
] as const;

export function hasLegacyLocalStorageData(): boolean {
  if (typeof localStorage === 'undefined') return false;
  return LEGACY_STORAGE_KEYS.some(key => {
    const item = localStorage.getItem(key);
    return item !== null && item.trim().length > 0;
  });
}

export function extractLegacyLocalStoragePayload(): {
  found: boolean;
  payload: AppDataPayload | null;
  error?: string;
} {
  if (typeof localStorage === 'undefined') {
    return { found: false, payload: null };
  }

  const rawObj: Record<string, unknown> = {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
  };

  const keyMap: Record<string, string> = {
    sem_customers_v2: 'customers',
    sem_team_members_v2: 'teamMembers',
    sem_internal_dir_v2: 'internalDirectory',
    sem_program_templates_v2: 'programTemplates',
    sem_program_elements_v2: 'programElements',
    sem_projects_v2: 'projects',
    sem_tasks_v2: 'tasks',
    sem_meetings_v2: 'meetings',
    sem_meeting_templates_v2: 'meetingTemplates',
    sem_personal_goals_v2: 'personalGoals',
  };

  let foundCount = 0;
  for (const [storageKey, payloadKey] of Object.entries(keyMap)) {
    const rawVal = localStorage.getItem(storageKey);
    if (rawVal) {
      try {
        rawObj[payloadKey] = JSON.parse(rawVal);
        foundCount++;
      } catch (err) {
        return {
          found: true,
          payload: null,
          error: `Error parsing legacy browser key "${storageKey}": ${
            err instanceof Error ? err.message : String(err)
          }`,
        };
      }
    }
  }

  if (foundCount === 0) {
    return { found: false, payload: null };
  }

  const validation = validateAppDataPayload(rawObj);
  if (!validation.success) {
    return {
      found: true,
      payload: null,
      error: `Legacy data validation failed in section [${validation.failedSection}]: ${validation.errorMessage}`,
    };
  }

  return {
    found: true,
    payload: validation.data,
  };
}

export function purgeAllLegacyKeys(): void {
  if (typeof localStorage === 'undefined') return;
  LEGACY_STORAGE_KEYS.forEach(key => {
    localStorage.removeItem(key);
  });
}
