import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  validateFlowUrl,
  buildReminderPayload,
  sendReminderViaFlow,
  checkRateLimit,
  recordEmailSentTimestamp,
  getTasksDueForReminder,
  getTaskReminderKey,
  isAtOrAfterSendTime,
  REMINDER_RATE_LIMIT_KEY,
  MAX_EMAILS_PER_HOUR,
} from './emailService';
import { validateAppDataPayload } from '../storage/schemaValidator';
import { Task, Project, Customer } from '../types';

// Mock localStorage for node environment
const store: Record<string, string> = {};
const mockLocalStorage = {
  getItem: (key: string) => store[key] || null,
  setItem: (key: string, val: string) => {
    store[key] = String(val);
  },
  removeItem: (key: string) => {
    delete store[key];
  },
  clear: () => {
    Object.keys(store).forEach(k => delete store[k]);
  },
};
vi.stubGlobal('localStorage', mockLocalStorage);

describe('emailService - Anti-exfiltration URL validation', () => {
  it('rejects non-Microsoft URLs (e.g. example.com)', () => {
    const res1 = validateFlowUrl('https://example.com/api/webhook');
    expect(res1.isValid).toBe(false);
    expect(res1.error).toContain('logic.azure.com');

    const res2 = validateFlowUrl('https://evil-server.net/test');
    expect(res2.isValid).toBe(false);

    const res3 = validateFlowUrl('https://google.com/webhook');
    expect(res3.isValid).toBe(false);
  });

  it('rejects non-HTTPS URLs even if on logic.azure.com', () => {
    const res = validateFlowUrl('http://prod-00.westus.logic.azure.com/workflows/123/triggers/manual/paths/invoke');
    expect(res.isValid).toBe(false);
    expect(res.error).toContain('HTTPS');
  });

  it('rejects spoofed subdomains like logic.azure.com.attacker.com', () => {
    const res = validateFlowUrl('https://logic.azure.com.attacker.com/flow');
    expect(res.isValid).toBe(false);
  });

  it('accepts valid HTTPS logic.azure.com endpoints', () => {
    const res = validateFlowUrl('https://prod-12.westus.logic.azure.com:443/workflows/abc123xyz/triggers/manual/paths/invoke?api-version=2016-06-01');
    expect(res.isValid).toBe(true);
    expect(res.error).toBeUndefined();
  });

  it('accepts valid HTTPS api.powerplatform.com endpoints', () => {
    const res = validateFlowUrl('https://usgov.api.powerplatform.com/workflows/triggers/manual');
    expect(res.isValid).toBe(true);
    expect(res.error).toBeUndefined();
  });
});

describe('emailService - Data minimization in buildReminderPayload', () => {
  const sampleCustomer: Customer = {
    id: 'cust-1',
    name: 'Northwest Cold Storage Plant 4',
    siteAddress: '1234 Industrial Way, Spokane, WA',
    program: 'Industrial SEM',
    status: 'active',
    kwhBaseload: 4850000,
    thermsBaseload: 125000,
    kwhGoal: 250000,
    thermsGoal: 5000,
    description: 'Refrigerated warehouse site account #ELEC-9988221144 and GAS-4433221100',
    mvMethod: 'Facility Energy Model',
    tools: {},
    createdAt: '2026-01-01',
    updatedAt: '2026-01-01',
  };

  const sampleProject: Project = {
    id: 'proj-1',
    customerId: 'cust-1',
    name: 'Ammonia Compressor VFD Retrofit',
    category: 'hvac_refrigeration',
    status: 'implementing',
    kwhSavingsEstimated: 350000,
    thermsSavingsEstimated: 0,
    probability: 80,
    owner: 'Energy Champion',
    dueDate: '2026-12-01',
    notes: 'CONFIDENTIAL: High-side pressure setpoint decreased by 15 psig. Submeter #99.',
    updatedAt: '2026-01-01',
  };

  const sampleTask: Task = {
    id: 'task-1',
    customerId: 'cust-1',
    title: 'Inspect suction header transducer <script>alert("xss")</script>',
    dueDate: '2026-11-15',
    priority: 'high',
    status: 'todo',
    assignee: 'Plant Engineer Dave',
    notes: 'SECRET UTILITY NOTE: Meter reading was 892341 kWh on main feeder sub-panel.',
    emailReminderInterval: '1_day_before',
    reminderStatus: 'scheduled',
  };

  it('never leaks utility accounts, kWh, notes, addresses, or contacts in payload', () => {
    const payload = buildReminderPayload({
      type: 'digest',
      tasks: [sampleTask],
      projects: [sampleProject],
      customers: [sampleCustomer],
      includeCustomerNames: false,
    });

    const serialized = JSON.stringify(payload);

    // Verify banned sensitive fields NEVER appear anywhere in the serialized payload
    expect(serialized).not.toContain('ELEC-9988221144');
    expect(serialized).not.toContain('GAS-4433221100');
    expect(serialized).not.toContain('4850000');
    expect(serialized).not.toContain('125000');
    expect(serialized).not.toContain('350000');
    expect(serialized).not.toContain('1234 Industrial Way');
    expect(serialized).not.toContain('SECRET UTILITY NOTE');
    expect(serialized).not.toContain('CONFIDENTIAL: High-side');
    expect(serialized).not.toContain('892341');
    expect(serialized).not.toContain('Plant Engineer Dave'); // Assignee excluded

    // Customer name should NOT be present when includeCustomerNames is false
    expect(serialized).not.toContain('Northwest Cold Storage Plant 4');

    // Permitted fields MUST be present
    expect(payload.type).toBe('digest');
    expect(payload.requestId).toBeDefined();
    expect(payload.subject).toContain('[SEM Action Digest]');
    expect(payload.textBody).toContain('Inspect suction header transducer');
    expect(payload.textBody).toContain('Ammonia Compressor VFD Retrofit');
    expect(payload.textBody).toContain('2026-11-15');
    expect(payload.textBody).toContain('todo');
  });

  it('includes customer name ONLY when includeCustomerNames is explicitly true', () => {
    const payloadWithCustomer = buildReminderPayload({
      type: 'digest',
      tasks: [sampleTask],
      projects: [sampleProject],
      customers: [sampleCustomer],
      includeCustomerNames: true,
    });

    const serialized = JSON.stringify(payloadWithCustomer);
    expect(serialized).toContain('Northwest Cold Storage Plant 4');

    // Still does NOT leak sensitive energy / utility data
    expect(serialized).not.toContain('ELEC-9988221144');
    expect(serialized).not.toContain('SECRET UTILITY NOTE');
  });

  it('HTML-escapes user-supplied task titles in htmlBody to prevent XSS injection', () => {
    const payload = buildReminderPayload({
      type: 'digest',
      tasks: [sampleTask],
      projects: [sampleProject],
      customers: [sampleCustomer],
      includeCustomerNames: false,
    });

    // The unescaped <script> tag must NOT exist in htmlBody
    expect(payload.htmlBody).not.toContain('<script>alert("xss")</script>');
    // The escaped entity must exist
    expect(payload.htmlBody).toContain('&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;');
  });

  it('uses clearly fake sample data only for test emails', () => {
    const payload = buildReminderPayload({
      type: 'test',
      tasks: [sampleTask], // real data passed in must be ignored for test
      projects: [sampleProject],
      customers: [sampleCustomer],
      includeCustomerNames: true,
    });

    expect(payload.type).toBe('test');
    expect(payload.subject).toContain('[SEM Test]');
    expect(payload.textBody).toContain('Sample Energy Performance Inspection');
    expect(payload.textBody).toContain('Sample Facility Alpha');
    expect(payload.textBody).not.toContain('Northwest Cold Storage');
    expect(payload.textBody).not.toContain('Inspect suction header');
  });

  it('caps payload size at 50 KB and truncates large task lists with a notice', () => {
    // Generate 500 tasks
    const manyTasks: Task[] = Array.from({ length: 500 }).map((_, i) => ({
      id: `task-${i}`,
      customerId: 'cust-1',
      title: `Energy Performance Optimization Task Number #${i} with extended detailed description text to consume bytes`,
      dueDate: '2026-12-31',
      priority: 'medium',
      status: 'todo',
      assignee: 'Coach Dave',
      emailReminderInterval: 'none',
      reminderStatus: 'none',
    }));

    const payload = buildReminderPayload({
      type: 'digest',
      tasks: manyTasks,
      projects: [sampleProject],
      customers: [sampleCustomer],
      includeCustomerNames: true,
    });

    const byteLength = new TextEncoder().encode(JSON.stringify(payload)).length;
    expect(byteLength).toBeLessThanOrEqual(50 * 1024);
    expect(payload.htmlBody).toContain('more');
    expect(payload.textBody).toContain('truncated for data minimization');
  });
});

describe('emailService - Flow transport and honest confirmation', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.removeItem(REMINDER_RATE_LIMIT_KEY);
  });

  it('returns confirmed success ONLY when HTTP 200 and body is { status: "sent", requestId }', async () => {
    const fakePayload = buildReminderPayload({ type: 'test' });
    const targetUrl = 'https://prod-01.westus.logic.azure.com/workflows/123/triggers/manual/paths/invoke';

    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ status: 'sent', requestId: fakePayload.requestId }),
    });
    vi.stubGlobal('fetch', mockFetch);

    const result = await sendReminderViaFlow(targetUrl, fakePayload);

    expect(mockFetch).toHaveBeenCalledWith(
      targetUrl,
      expect.objectContaining({
        method: 'POST',
        mode: 'cors',
        credentials: 'omit',
        headers: {
          'Content-Type': 'text/plain;charset=UTF-8',
        },
      })
    );

    expect(result.success).toBe(true);
    expect(result.message).toContain('Delivery confirmed by flow');
    expect(result.requestId).toBe(fakePayload.requestId);
  });

  it('reports failure when flow returns HTTP error (e.g. 500)', async () => {
    const fakePayload = buildReminderPayload({ type: 'test' });
    const targetUrl = 'https://prod-01.westus.logic.azure.com/workflows/123/triggers/manual/paths/invoke';

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 502,
        statusText: 'Bad Gateway',
      })
    );

    const result = await sendReminderViaFlow(targetUrl, fakePayload);
    expect(result.success).toBe(false);
    expect(result.message).toContain('Could not confirm delivery');
    expect(result.message).toContain('HTTP 502');
  });

  it('reports failure when flow returns unreadable / non-JSON response', async () => {
    const fakePayload = buildReminderPayload({ type: 'test' });
    const targetUrl = 'https://prod-01.westus.logic.azure.com/workflows/123/triggers/manual/paths/invoke';

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => {
          throw new Error('Unexpected token < in JSON at position 0');
        },
      })
    );

    const result = await sendReminderViaFlow(targetUrl, fakePayload);
    expect(result.success).toBe(false);
    expect(result.message).toContain('response unreadable');
  });

  it('reports failure when flow JSON response status is not "sent" or requestId mismatches', async () => {
    const fakePayload = buildReminderPayload({ type: 'test' });
    const targetUrl = 'https://prod-01.westus.logic.azure.com/workflows/123/triggers/manual/paths/invoke';

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({ status: 'queued', requestId: fakePayload.requestId }),
      })
    );

    const result = await sendReminderViaFlow(targetUrl, fakePayload);
    expect(result.success).toBe(false);
    expect(result.message).toContain('Could not confirm delivery');
    expect(result.message).toContain("flow status was 'queued'");
  });
});

describe('emailService - Hourly rate limiting', () => {
  beforeEach(() => {
    localStorage.removeItem(REMINDER_RATE_LIMIT_KEY);
  });

  it('permits up to 5 sends in an hour and blocks the 6th', () => {
    for (let i = 0; i < MAX_EMAILS_PER_HOUR; i++) {
      const check = checkRateLimit();
      expect(check.allowed).toBe(true);
      recordEmailSentTimestamp();
    }

    const blockedCheck = checkRateLimit();
    expect(blockedCheck.allowed).toBe(false);
    expect(blockedCheck.error).toContain('Maximum 5 emails per hour');
  });
});

describe('emailService - Scheduled reminder evaluation (getTasksDueForReminder)', () => {
  const makeTask = (overrides: Partial<Task> = {}): Task => ({
    id: overrides.id ?? 'task-1',
    customerId: 'cust-1',
    title: 'Scheduled Coaching Task',
    dueDate: '2026-06-15',
    priority: 'medium',
    status: 'todo',
    assignee: 'Energy Champion',
    emailReminderInterval: 'on_due_date',
    reminderStatus: 'scheduled',
    ...overrides,
  });

  // Helper: local Date at 09:00 AM
  const localDate = (year: number, month: number, day: number, hour = 9, minute = 0) =>
    new Date(year, month - 1, day, hour, minute, 0, 0);

  it('evaluates on_due_date accurately (due day only)', () => {
    const task = makeTask({ id: 't-on', dueDate: '2026-06-15', emailReminderInterval: 'on_due_date' });

    expect(getTasksDueForReminder([task], localDate(2026, 6, 14))).toHaveLength(0);
    expect(getTasksDueForReminder([task], localDate(2026, 6, 15)).map(t => t.id)).toEqual(['t-on']);
  });

  it('evaluates 1_day_before accurately (1 day prior only, until overdue)', () => {
    const task = makeTask({ id: 't-1d', dueDate: '2026-06-15', emailReminderInterval: '1_day_before' });

    expect(getTasksDueForReminder([task], localDate(2026, 6, 13))).toHaveLength(0);
    expect(getTasksDueForReminder([task], localDate(2026, 6, 14)).map(t => t.id)).toEqual(['t-1d']);
    expect(getTasksDueForReminder([task], localDate(2026, 6, 15))).toHaveLength(0);
  });

  it('evaluates 3_days_before accurately (3 days prior only, until overdue)', () => {
    const task = makeTask({ id: 't-3d', dueDate: '2026-06-15', emailReminderInterval: '3_days_before' });

    expect(getTasksDueForReminder([task], localDate(2026, 6, 11))).toHaveLength(0);
    expect(getTasksDueForReminder([task], localDate(2026, 6, 12)).map(t => t.id)).toEqual(['t-3d']);
    expect(getTasksDueForReminder([task], localDate(2026, 6, 13))).toHaveLength(0);
  });

  it('evaluates 1_week_before accurately (7 days prior only, until overdue)', () => {
    const task = makeTask({ id: 't-7d', dueDate: '2026-06-15', emailReminderInterval: '1_week_before' });

    expect(getTasksDueForReminder([task], localDate(2026, 6, 7))).toHaveLength(0);
    expect(getTasksDueForReminder([task], localDate(2026, 6, 8)).map(t => t.id)).toEqual(['t-7d']);
    expect(getTasksDueForReminder([task], localDate(2026, 6, 9))).toHaveLength(0);
  });

  it('evaluates daily for any day up to and including the due date', () => {
    const task = makeTask({ id: 't-daily', dueDate: '2026-06-15', emailReminderInterval: 'daily' });

    expect(getTasksDueForReminder([task], localDate(2026, 6, 1)).map(t => t.id)).toEqual(['t-daily']);
    expect(getTasksDueForReminder([task], localDate(2026, 6, 14)).map(t => t.id)).toEqual(['t-daily']);
    expect(getTasksDueForReminder([task], localDate(2026, 6, 15)).map(t => t.id)).toEqual(['t-daily']);
  });

  it('includes overdue tasks for any interval other than none', () => {
    const now = localDate(2026, 6, 18); // 3 days overdue
    const tasks: Task[] = [
      makeTask({ id: 'ov-1d', dueDate: '2026-06-15', emailReminderInterval: '1_day_before' }),
      makeTask({ id: 'ov-3d', dueDate: '2026-06-15', emailReminderInterval: '3_days_before' }),
      makeTask({ id: 'ov-1w', dueDate: '2026-06-15', emailReminderInterval: '1_week_before' }),
      makeTask({ id: 'ov-on', dueDate: '2026-06-15', emailReminderInterval: 'on_due_date' }),
      makeTask({ id: 'ov-daily', dueDate: '2026-06-15', emailReminderInterval: 'daily' }),
      makeTask({ id: 'ov-none', dueDate: '2026-06-15', emailReminderInterval: 'none' }),
    ];

    const dueIds = getTasksDueForReminder(tasks, now).map(t => t.id);
    expect(dueIds).toEqual(['ov-1d', 'ov-3d', 'ov-1w', 'ov-on', 'ov-daily']);
    expect(dueIds).not.toContain('ov-none');
  });

  it('skips completed tasks and none intervals even if due or overdue', () => {
    const now = localDate(2026, 6, 15);
    const tasks: Task[] = [
      makeTask({ id: 'done-today', dueDate: '2026-06-15', status: 'completed', emailReminderInterval: 'on_due_date' }),
      makeTask({ id: 'done-overdue', dueDate: '2026-06-10', status: 'completed', emailReminderInterval: 'daily' }),
      makeTask({ id: 'none-today', dueDate: '2026-06-15', status: 'in_progress', emailReminderInterval: 'none' }),
      makeTask({ id: 'active-today', dueDate: '2026-06-15', status: 'in_progress', emailReminderInterval: 'on_due_date' }),
    ];

    expect(getTasksDueForReminder(tasks, now).map(t => t.id)).toEqual(['active-today']);
  });

  it('skips tasks already reminded for the same occurrence (duplicate-send guard)', () => {
    const june14 = localDate(2026, 6, 14);
    const june15 = localDate(2026, 6, 15);

    const task = makeTask({
      id: 't-dup',
      dueDate: '2026-06-15',
      emailReminderInterval: 'daily',
      lastReminderKey: getTaskReminderKey('t-dup', june14),
    });

    // Already reminded on June 14 -> skipped on June 14
    expect(getTasksDueForReminder([task], june14)).toHaveLength(0);

    // New day (June 15) has different occurrence key -> included
    expect(getTasksDueForReminder([task], june15).map(t => t.id)).toEqual(['t-dup']);
  });

  it('supports MM-DD-YYYY dueDate strings', () => {
    const task = makeTask({ id: 't-us', dueDate: '06-15-2026', emailReminderInterval: '1_day_before' });
    expect(getTasksDueForReminder([task], localDate(2026, 6, 14)).map(t => t.id)).toEqual(['t-us']);
  });

  it('evaluates isAtOrAfterSendTime properly against local clock', () => {
    expect(isAtOrAfterSendTime('08:00', localDate(2026, 6, 15, 7, 59))).toBe(false);
    expect(isAtOrAfterSendTime('08:00', localDate(2026, 6, 15, 8, 0))).toBe(true);
    expect(isAtOrAfterSendTime('08:00', localDate(2026, 6, 15, 14, 30))).toBe(true);
    expect(isAtOrAfterSendTime('14:30', localDate(2026, 6, 15, 14, 29))).toBe(false);
    expect(isAtOrAfterSendTime('14:30', localDate(2026, 6, 15, 14, 30))).toBe(true);
    expect(isAtOrAfterSendTime(undefined, localDate(2026, 6, 15, 8, 0))).toBe(true);
  });

  it('loads legacy data files without reminderSendTime or lastReminderKey using defaults', () => {
    const legacyPayload = {
      schemaVersion: 3,
      customers: [],
      teamMembers: [],
      internalDirectory: [],
      programTemplates: [],
      programElements: [],
      projects: [],
      tasks: [
        {
          id: 'legacy-task-1',
          customerId: 'cust-1',
          title: 'Legacy task without lastReminderKey',
          dueDate: '2026-06-20',
          priority: 'medium',
          status: 'todo',
          assignee: 'Coach',
          emailReminderInterval: 'on_due_date',
          reminderStatus: 'scheduled',
        },
      ],
      meetings: [],
      meetingTemplates: [],
      personalGoals: [],
      reminderSettings: {
        enabled: true,
        includeCustomerNames: false,
        sendDailyDigest: false,
      },
    };

    const result = validateAppDataPayload(legacyPayload);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.reminderSettings?.reminderSendTime).toBe('08:00');
      expect(result.data.reminderSettings?.sendDailyDigest).toBe(false);
      expect(result.data.tasks[0].lastReminderKey).toBeUndefined();
    }
  });
});

