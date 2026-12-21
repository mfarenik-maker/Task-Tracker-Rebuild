/**
 * Email Service for SEM Coach Sidekick
 *
 * Privacy & Security Architecture:
 * - Single-user app: Customer utility data (account numbers, kWh baseloads, meter numbers, notes)
 *   must NEVER be sent over the network.
 * - Power Automate HTTP trigger integration with strict data minimization:
 *   - Only sends task title, due date, status, and project name (customer name ONLY if opted in).
 *   - No account numbers, kWh, notes, addresses, or contacts ever included.
 *   - Payload capped at 50 KB with HTML escaping on all user fields.
 *   - URL validated against strict hostname allowlist (*.logic.azure.com, *.api.powerplatform.com).
 *   - Transport uses CORS (never no-cors) with text/plain to avoid preflight, and verifies { status: "sent", requestId }.
 *   - URL stored exclusively in browser localStorage ("sem_reminder_flow_v1"). Never in files, exports, or logs.
 *   - Fallback to client-side mailto: Outlook launcher if flow is not configured or fails.
 *   - Max 5 emails per hour total.
 */

import { Task, Project, Customer } from '../types';
import { stripFormatting } from './richText';

export const REMINDER_FLOW_STORAGE_KEY = 'sem_reminder_flow_v1';
export const REMINDER_LAST_STATUS_KEY = 'sem_reminder_last_status_v1';
export const REMINDER_LAST_AUTO_DIGEST_KEY = 'sem_reminder_last_auto_digest_v1';
export const REMINDER_RATE_LIMIT_KEY = 'sem_reminder_rate_limit_v1';

export const DEFAULT_REMINDER_SEND_TIME = '08:00';
export const MAX_EMAILS_PER_HOUR = 5;
export const MAX_PAYLOAD_BYTES = 50 * 1024; // 50 KB cap

export interface FlowReminderPayload {
  type: 'digest' | 'test';
  requestId: string;
  subject: string;
  htmlBody: string;
  textBody: string;
  generatedAt: string;
}

export interface FlowDispatchResult {
  success: boolean;
  message: string;
  requestId?: string;
  error?: string;
}

export interface EmailDispatchResult {
  success: boolean;
  message: string;
  methodUsed: 'flow' | 'mailto';
  error?: string;
  requestId?: string;
}

export interface LastDeliveryStatus {
  status: 'confirmed' | 'failed';
  message: string;
  timestamp: string;
}

export interface LastAutoDigestResult {
  status: 'confirmed' | 'failed';
  message: string;
  timestamp: string;
  itemCount?: number;
}

/**
 * Escapes characters for safe inclusion inside HTML templates to prevent injection.
 */
export function escapeHtml(str?: string | null): string {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Validates basic email address format.
 */
export function isValidEmail(email?: string | null): boolean {
  if (!email) return false;
  const trimmed = email.trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(trimmed);
}

/**
 * Anti-exfiltration URL validation:
 * Only accepts a flow URL that (a) uses HTTPS and (b) has a hostname ending in
 * ".logic.azure.com" or ".api.powerplatform.com".
 * Rejects all other domains and protocols.
 */
export function validateFlowUrl(urlString: string): { isValid: boolean; error?: string } {
  if (!urlString || typeof urlString !== 'string') {
    return { isValid: false, error: 'Flow URL is required.' };
  }
  const trimmed = urlString.trim();
  if (!trimmed) {
    return { isValid: false, error: 'Flow URL cannot be empty.' };
  }

  try {
    const parsed = new URL(trimmed);

    // Rule A: Must use HTTPS
    if (parsed.protocol !== 'https:') {
      return {
        isValid: false,
        error: 'URL rejected: Power Automate flow URL must use HTTPS.',
      };
    }

    // Rule B: Hostname must end in .logic.azure.com or .api.powerplatform.com
    const hostname = parsed.hostname.toLowerCase();
    const isAllowedHost =
      hostname === 'logic.azure.com' ||
      hostname.endsWith('.logic.azure.com') ||
      hostname === 'api.powerplatform.com' ||
      hostname.endsWith('.api.powerplatform.com');

    if (!isAllowedHost) {
      return {
        isValid: false,
        error:
          'URL rejected: Power Automate flow URL hostname must end in .logic.azure.com or .api.powerplatform.com. App will not send data to any other host.',
      };
    }

    return { isValid: true };
  } catch {
    return { isValid: false, error: 'URL rejected: Invalid URL format.' };
  }
}

/**
 * LocalStorage Secret Management for Flow URL
 * Stored ONLY in browser localStorage under key "sem_reminder_flow_v1".
 * Never placed in source code, .env, data file, or exports.
 */
export function getStoredFlowUrl(): string {
  try {
    return localStorage.getItem(REMINDER_FLOW_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredFlowUrl(url: string): void {
  try {
    const trimmed = url.trim();
    if (!trimmed) {
      localStorage.removeItem(REMINDER_FLOW_STORAGE_KEY);
    } else {
      localStorage.setItem(REMINDER_FLOW_STORAGE_KEY, trimmed);
    }
  } catch {
    // LocalStorage quota or access error
  }
}

export function clearStoredFlowUrl(): void {
  try {
    localStorage.removeItem(REMINDER_FLOW_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

/**
 * Last delivery status tracking
 */
export function getLastDeliveryStatus(): LastDeliveryStatus | null {
  try {
    const raw = localStorage.getItem(REMINDER_LAST_STATUS_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function setLastDeliveryStatus(status: LastDeliveryStatus): void {
  try {
    localStorage.setItem(REMINDER_LAST_STATUS_KEY, JSON.stringify(status));
  } catch {
    // Ignore
  }
}

export function getLastAutoDigestResult(): LastAutoDigestResult | null {
  try {
    const raw = localStorage.getItem(REMINDER_LAST_AUTO_DIGEST_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function setLastAutoDigestResult(result: LastAutoDigestResult): void {
  try {
    localStorage.setItem(REMINDER_LAST_AUTO_DIGEST_KEY, JSON.stringify(result));
  } catch {
    // Ignore
  }
}

/**
 * Rate Limiting: Max 5 emails per hour total, regardless of source
 */
export function checkRateLimit(): { allowed: boolean; count: number; error?: string } {
  try {
    const raw = localStorage.getItem(REMINDER_RATE_LIMIT_KEY);
    const now = Date.now();
    const oneHourAgo = now - 60 * 60 * 1000;

    let timestamps: number[] = raw ? JSON.parse(raw) : [];
    timestamps = timestamps.filter(ts => typeof ts === 'number' && ts > oneHourAgo);

    if (timestamps.length >= MAX_EMAILS_PER_HOUR) {
      return {
        allowed: false,
        count: timestamps.length,
        error: `Rate limit reached: Maximum ${MAX_EMAILS_PER_HOUR} emails per hour. Please wait before sending again.`,
      };
    }

    return { allowed: true, count: timestamps.length };
  } catch {
    return { allowed: true, count: 0 };
  }
}

export function recordEmailSentTimestamp(): void {
  try {
    const raw = localStorage.getItem(REMINDER_RATE_LIMIT_KEY);
    const now = Date.now();
    const oneHourAgo = now - 60 * 60 * 1000;

    let timestamps: number[] = raw ? JSON.parse(raw) : [];
    timestamps = timestamps.filter(ts => typeof ts === 'number' && ts > oneHourAgo);
    timestamps.push(now);

    localStorage.setItem(REMINDER_RATE_LIMIT_KEY, JSON.stringify(timestamps));
  } catch {
    // Ignore
  }
}

/**
 * Minimal reminder item interface (strictly data-minimized).
 * Notice: NO account numbers, NO kWh, NO meter numbers, NO notes, NO addresses, NO contacts.
 */
export interface MinimizedReminderItem {
  title: string;
  dueDate: string;
  status: string;
  projectName: string;
  customerName?: string;
}

/**
 * Builds the Power Automate reminder payload in ONE function with strict data minimization:
 * Exactly these fields:
 * { "type": "digest" | "test", "requestId": <random UUID>, "subject": string, "htmlBody": string, "textBody": string, "generatedAt": ISO timestamp }
 *
 * Rules:
 * - NO recipient (flow decides recipient)
 * - Content per reminder: task title, due date, status, and project name only
 * - Customer name included ONLY if includeCustomerNames is true
 * - NEVER include: utility account numbers, meter numbers, addresses, kWh/baseload/usage values, task or meeting notes, internal goals, or directory contacts
 * - HTML-escape every user-supplied value in htmlBody
 * - Cap payload at 50 KB (truncate list and say "and N more")
 * - Test email uses clearly fake sample content only, never real data
 */
export function buildReminderPayload(params: {
  type: 'digest' | 'test';
  tasks?: Task[];
  projects?: Project[];
  customers?: Customer[];
  includeCustomerNames?: boolean;
}): FlowReminderPayload {
  const requestId =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `req-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;

  const generatedAt = new Date().toISOString();
  const includeCustomers = Boolean(params.includeCustomerNames);

  // 1. Build sanitized items list
  let items: MinimizedReminderItem[] = [];

  if (params.type === 'test') {
    // Clearly fake sample content ONLY. Never real data.
    items = [
      {
        title: 'Sample Energy Performance Inspection (Test)',
        dueDate: '2026-11-01',
        status: 'pending',
        projectName: 'Sample Compressed Air System Optimization',
        customerName: includeCustomers ? 'Sample Facility Alpha' : undefined,
      },
    ];
  } else {
    // Real digest: extract ONLY allowed fields
    const taskList = params.tasks || [];
    const projectMap = new Map<string, string>();
    (params.projects || []).forEach(p => {
      projectMap.set(p.id, p.name || (p as any).title || 'Efficiency Project');
    });

    const customerMap = new Map<string, string>();
    (params.customers || []).forEach(c => {
      customerMap.set(c.id, c.name);
    });

    items = taskList.map(t => {
      // Find project title if task is associated with customer's projects
      let projectName = 'General SEM Coaching Milestone';
      if (params.projects) {
        const matchingProject = params.projects.find(p => p.customerId === t.customerId);
        if (matchingProject) {
          projectName = matchingProject.name || (matchingProject as any).title || 'Efficiency Project';
        }
      }

      const item: MinimizedReminderItem = {
        title: t.title,
        dueDate: t.dueDate || 'Unscheduled',
        status: t.status || 'pending',
        projectName,
      };

      if (includeCustomers && t.customerId) {
        const cName = customerMap.get(t.customerId);
        if (cName) {
          item.customerName = cName;
        }
      }

      return item;
    });
  }

  // 2. Assemble Subject
  let subject = '';
  if (params.type === 'test') {
    subject = '[SEM Test] Power Automate Verification Notification';
  } else {
    const count = items.length;
    subject = `[SEM Action Digest] ${count} Action ${count === 1 ? 'Item' : 'Items'} Due or Scheduled`;
  }

  // 3. Assemble Bodies with 50 KB Cap Enforcement
  const buildBodies = (itemList: MinimizedReminderItem[], truncatedCount: number) => {
    // Text body
    const textLines: string[] = [
      params.type === 'test'
        ? 'SEM COACH PRO - POWER AUTOMATE TEST NOTIFICATION'
        : 'STRATEGIC ENERGY MANAGEMENT - ACTION ITEMS SUMMARY',
      '------------------------------------------------------------',
      `Generated: ${new Date(generatedAt).toLocaleString()}`,
      `Items:     ${itemList.length}${truncatedCount > 0 ? ` (+${truncatedCount} more)` : ''}`,
      '------------------------------------------------------------',
    ];

    itemList.forEach((item, idx) => {
      textLines.push(`[${idx + 1}] ${item.title}`);
      textLines.push(`    Due Date: ${item.dueDate} | Status: ${item.status}`);
      textLines.push(`    Project:  ${item.projectName}`);
      if (item.customerName) {
        textLines.push(`    Facility: ${item.customerName}`);
      }
      textLines.push('');
    });

    if (truncatedCount > 0) {
      textLines.push(`... and ${truncatedCount} more tasks (truncated for data minimization)`);
      textLines.push('------------------------------------------------------------');
    }

    textLines.push('Automated reminder generated by SEM Coach Sidekick.');

    // HTML body with strict escaping
    const itemRowsHtml = itemList
      .map((item, idx) => {
        const safeTitle = escapeHtml(item.title);
        const safeDue = escapeHtml(item.dueDate);
        const safeStatus = escapeHtml(item.status);
        const safeProject = escapeHtml(item.projectName);
        const safeCustomer = item.customerName ? escapeHtml(item.customerName) : null;

        return `
        <tr style="border-bottom: 1px solid #e2e8f0;">
          <td style="padding: 10px 12px; font-weight: 700; color: #0f172a; font-size: 13px;">
            <div style="margin-bottom: 2px;">#${idx + 1}. ${safeTitle}</div>
            <div style="font-size: 11px; color: #64748b; font-weight: 500;">
              Project: <span style="color: #334155;">${safeProject}</span>
              ${safeCustomer ? ` • Facility: <span style="color: #334155;">${safeCustomer}</span>` : ''}
            </div>
          </td>
          <td style="padding: 10px 12px; font-size: 12px; color: #b45309; font-weight: 600; white-space: nowrap;">
            ${safeDue}
          </td>
          <td style="padding: 10px 12px; font-size: 11px; font-weight: 700; text-transform: uppercase; color: #475569; white-space: nowrap;">
            ${safeStatus}
          </td>
        </tr>`;
      })
      .join('\n');

    const htmlBody = `
<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1e293b; max-width: 640px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; background-color: #ffffff;">
  <div style="background-color: #0f172a; padding: 22px 28px; color: #ffffff;">
    <div style="color: #f59e0b; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 4px;">
      Strategic Energy Management (SEM) • Coach Digest
    </div>
    <h2 style="margin: 0; font-size: 19px; font-weight: 700; color: #ffffff;">
      ${escapeHtml(subject)}
    </h2>
    <div style="font-size: 12px; color: #94a3b8; margin-top: 4px;">
      Generated: ${escapeHtml(new Date(generatedAt).toLocaleString())}
    </div>
  </div>

  <div style="padding: 20px 24px;">
    <table style="width: 100%; border-collapse: collapse; text-align: left;">
      <thead>
        <tr style="border-bottom: 2px solid #cbd5e1; font-size: 11px; text-transform: uppercase; color: #64748b;">
          <th style="padding: 8px 12px;">Action Item & Project</th>
          <th style="padding: 8px 12px;">Due Date</th>
          <th style="padding: 8px 12px;">Status</th>
        </tr>
      </thead>
      <tbody>
        ${itemRowsHtml}
      </tbody>
    </table>

    ${
      truncatedCount > 0
        ? `<div style="margin-top: 16px; padding: 10px 14px; background-color: #f8fafc; border: 1px dashed #cbd5e1; border-radius: 6px; font-size: 12px; color: #64748b;">
            ... and <strong>${truncatedCount} more</strong> tasks (truncated to preserve payload limits).
          </div>`
        : ''
    }
  </div>

  <div style="background-color: #f8fafc; padding: 14px 24px; border-top: 1px solid #e2e8f0; font-size: 11px; color: #64748b;">
    Delivered via Power Automate • SEM Coach Sidekick Single-User Storage
  </div>
</div>`.trim();

    return { textBody: textLines.join('\n'), htmlBody };
  };

  // Test fits within cap easily
  let currentItems = [...items];
  let truncatedCount = 0;
  let bodies = buildBodies(currentItems, truncatedCount);

  // Payload check loop: if > 50 KB, truncate items until under 50 KB
  let payload: FlowReminderPayload = {
    type: params.type,
    requestId,
    subject,
    htmlBody: bodies.htmlBody,
    textBody: bodies.textBody,
    generatedAt,
  };

  // Payload check: if > 50 KB, truncate items until under 50 KB
  let payloadStr = JSON.stringify(payload);
  if (payloadStr.length > MAX_PAYLOAD_BYTES && currentItems.length > 1) {
    while (payloadStr.length > MAX_PAYLOAD_BYTES && currentItems.length > 1) {
      const excess = payloadStr.length - MAX_PAYLOAD_BYTES;
      const dropCount = Math.max(1, Math.min(Math.ceil(excess / 250), currentItems.length - 1));
      currentItems.splice(currentItems.length - dropCount, dropCount);
      truncatedCount += dropCount;
      bodies = buildBodies(currentItems, truncatedCount);
      payload = {
        type: params.type,
        requestId,
        subject,
        htmlBody: bodies.htmlBody,
        textBody: bodies.textBody,
        generatedAt,
      };
      payloadStr = JSON.stringify(payload);
    }
  }

  return payload;
}

/**
 * Transport: Dispatches the reminder payload to the user's Power Automate HTTP trigger flow.
 *
 * Rules:
 * - POST with fetch, mode "cors", credentials "omit"
 * - Content-Type: "text/plain;charset=UTF-8" (avoids CORS preflight)
 * - Body: JSON.stringify(payload)
 * - 15-second timeout using AbortController
 * - Successful ONLY if response is readable, HTTP 2xx, and JSON body is {"status":"sent"} with matching requestId
 * - NEVER use mode "no-cors"
 * - Honest failure messages, never displays success on unconfirmed responses
 * - Never logs URL or payload to console
 */
export async function sendReminderViaFlow(
  flowUrl: string,
  payload: FlowReminderPayload
): Promise<FlowDispatchResult> {
  // 1. Anti-exfiltration check
  const urlCheck = validateFlowUrl(flowUrl);
  if (!urlCheck.isValid) {
    const failStatus: LastDeliveryStatus = {
      status: 'failed',
      message: urlCheck.error || 'Invalid flow URL',
      timestamp: new Date().toLocaleTimeString(),
    };
    setLastDeliveryStatus(failStatus);
    return {
      success: false,
      message: urlCheck.error || 'Invalid flow URL',
      error: 'URL_VALIDATION_FAILED',
    };
  }

  // 2. Hourly Rate limit check (max 5 per hour)
  const rateLimit = checkRateLimit();
  if (!rateLimit.allowed) {
    const failStatus: LastDeliveryStatus = {
      status: 'failed',
      message: rateLimit.error || 'Rate limit exceeded',
      timestamp: new Date().toLocaleTimeString(),
    };
    setLastDeliveryStatus(failStatus);
    return {
      success: false,
      message: rateLimit.error || 'Rate limit exceeded',
      error: 'RATE_LIMIT_EXCEEDED',
    };
  }

  // 3. HTTP Dispatch with 15-second timeout
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 15000);

  try {
    const response = await fetch(flowUrl.trim(), {
      method: 'POST',
      mode: 'cors',
      credentials: 'omit',
      headers: {
        'Content-Type': 'text/plain;charset=UTF-8',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    // Check HTTP status code
    if (!response.ok) {
      const failMsg = `HTTP ${response.status} (${response.statusText || 'Request failed'})`;
      const failStatus: LastDeliveryStatus = {
        status: 'failed',
        message: failMsg,
        timestamp: new Date().toLocaleTimeString(),
      };
      setLastDeliveryStatus(failStatus);
      return {
        success: false,
        message: `Could not confirm delivery: ${failMsg}`,
        error: `HTTP_${response.status}`,
      };
    }

    // Parse JSON response body
    let data: any;
    try {
      data = await response.json();
    } catch {
      const failMsg =
        "response unreadable – check the flow's Response action and CORS header";
      setLastDeliveryStatus({
        status: 'failed',
        message: failMsg,
        timestamp: new Date().toLocaleTimeString(),
      });
      return {
        success: false,
        message: `Could not confirm delivery: ${failMsg}`,
        error: 'RESPONSE_UNREADABLE',
      };
    }

    // Verify { status: "sent", requestId: ... }
    if (data && data.status === 'sent' && data.requestId === payload.requestId) {
      recordEmailSentTimestamp();
      const timeStr = new Date().toLocaleTimeString();
      const confirmMsg = `Delivery confirmed by flow at ${timeStr}`;
      setLastDeliveryStatus({
        status: 'confirmed',
        message: confirmMsg,
        timestamp: timeStr,
      });
      return {
        success: true,
        message: confirmMsg,
        requestId: payload.requestId,
      };
    }

    // Response arrived but did not match expected confirmation contract
    const detail =
      data?.status !== 'sent'
        ? `flow status was '${data?.status || 'missing'}'`
        : 'requestId mismatch';
    const failMsg = `response unreadable – check the flow's Response action and CORS header (${detail})`;
    setLastDeliveryStatus({
      status: 'failed',
      message: failMsg,
      timestamp: new Date().toLocaleTimeString(),
    });
    return {
      success: false,
      message: `Could not confirm delivery: ${failMsg}`,
      error: 'CONFIRMATION_CONTRACT_MISMATCH',
    };
  } catch (err: unknown) {
    clearTimeout(timeoutId);
    let reason = 'Network error or flow connection failed';
    if (err instanceof Error) {
      if (err.name === 'AbortError') {
        reason = 'Request timed out after 15 seconds';
      } else if (err.message) {
        reason = err.message;
      }
    }

    const failStatus: LastDeliveryStatus = {
      status: 'failed',
      message: reason,
      timestamp: new Date().toLocaleTimeString(),
    };
    setLastDeliveryStatus(failStatus);

    return {
      success: false,
      message: `Could not confirm delivery: ${reason}`,
      error: 'NETWORK_ERROR',
    };
  }
}

/**
 * Formats task reminder email content for mailto: fallback
 */
export function formatTaskReminderEmail(params: {
  taskTitle: string;
  dueDate: string;
  priority: string;
  assignee: string;
  customerName?: string;
  notes?: string;
  coachName?: string;
  coachEmail?: string;
  interval?: string;
}): { subject: string; plainText: string; htmlBody: string } {
  const customerLabel = params.customerName ? params.customerName : 'Energy Customer Site';
  const subject = `[SEM Action Reminder] ${customerLabel}: ${params.taskTitle}`;

  const plainText = [
    `STRATEGIC ENERGY MANAGEMENT (SEM) - ACTION ITEM REMINDER`,
    `------------------------------------------------------------`,
    `Site / Facility: ${customerLabel}`,
    `Action Item:    ${params.taskTitle}`,
    `Assigned To:    ${params.assignee || 'Energy Team Lead'}`,
    `Due Date:       ${params.dueDate} (${params.interval ? params.interval.replace(/_/g, ' ') : 'Scheduled'})`,
    `Priority:       ${params.priority.toUpperCase()}`,
    params.notes ? `Notes:          ${stripFormatting(params.notes)}\n` : '',
    `------------------------------------------------------------`,
    `This coaching action reminder was generated by SEM Coach Sidekick.`,
    `For updates, please log your milestone progress in the SEM Action Tracker.`,
    `\nLead Energy Coach: ${params.coachName || 'Industrial Energy Coaching Office'}`,
    params.coachEmail ? `Email: ${params.coachEmail}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const safeCustomer = escapeHtml(customerLabel);
  const safeAssignee = escapeHtml(params.assignee || 'SEM Champion');
  const safeTitle = escapeHtml(params.taskTitle);
  const safeDueDate = escapeHtml(params.dueDate);
  const safePriority = escapeHtml(params.priority);
  const safeNotes = escapeHtml(stripFormatting(params.notes));
  const safeCoachName = escapeHtml(params.coachName || 'Industrial Energy Coaching Office');
  const safeCoachEmail = escapeHtml(params.coachEmail);

  const htmlBody = `
<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1e293b; max-width: 620px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; background-color: #ffffff;">
  <div style="background-color: #0f172a; padding: 24px 28px; color: #ffffff;">
    <div style="color: #f59e0b; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 6px;">
      Strategic Energy Management (SEM) • Coach Alert
    </div>
    <h2 style="margin: 0; font-size: 20px; font-weight: 700; color: #ffffff; line-height: 1.3;">
      Action Item Due Reminder
    </h2>
    <div style="font-size: 13px; color: #94a3b8; margin-top: 6px;">
      Facility: <strong style="color: #f8fafc;">${safeCustomer}</strong>
    </div>
  </div>

  <div style="padding: 24px 28px; background-color: #ffffff;">
    <p style="font-size: 14px; margin-top: 0; color: #334155; line-height: 1.5;">
      Hello <strong>${safeAssignee}</strong>,
    </p>
    <p style="font-size: 13px; color: #475569; line-height: 1.6;">
      This is a scheduled coaching milestone reminder for the Strategic Energy Management program at <strong>${safeCustomer}</strong>.
    </p>

    <div style="background-color: #f8fafc; border-left: 4px solid #f59e0b; border-radius: 6px; padding: 16px 20px; margin: 20px 0;">
      <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
        <tr>
          <td style="padding: 6px 0; color: #64748b; width: 110px; font-weight: 600;">Action Item:</td>
          <td style="padding: 6px 0; color: #0f172a; font-weight: 700; font-size: 14px;">${safeTitle}</td>
        </tr>
        <tr>
          <td style="padding: 6px 0; color: #64748b; font-weight: 600;">Due Date:</td>
          <td style="padding: 6px 0; color: #b45309; font-weight: 700;">${safeDueDate}</td>
        </tr>
        <tr>
          <td style="padding: 6px 0; color: #64748b; font-weight: 600;">Priority:</td>
          <td style="padding: 6px 0; color: #be123c; font-weight: 700; text-transform: uppercase;">${safePriority}</td>
        </tr>
        ${
          safeNotes
            ? `
        <tr>
          <td style="padding: 6px 0; color: #64748b; font-weight: 600; vertical-align: top;">Notes:</td>
          <td style="padding: 6px 0; color: #334155; white-space: pre-wrap;">${safeNotes}</td>
        </tr>`
            : ''
        }
      </table>
    </div>

    <p style="font-size: 12px; color: #64748b; line-height: 1.6; margin-bottom: 0;">
      Please verify progress during your next energy team check-in or update your milestone in the SEM action log.
    </p>
  </div>

  <div style="background-color: #f1f5f9; padding: 14px 28px; border-top: 1px solid #e2e8f0; font-size: 11px; color: #64748b; text-align: left;">
    <strong>SEM Delivery Team</strong> • ${safeCoachName}
    ${safeCoachEmail ? ` • <a href="mailto:${safeCoachEmail}" style="color: #2563eb; text-decoration: none;">${safeCoachEmail}</a>` : ''}
  </div>
</div>`.trim();

  return { subject, plainText, htmlBody };
}

/**
 * Formats a directory verification test email (mailto fallback)
 */
export function formatDirectoryTestEmail(params: {
  contactName?: string;
  role?: string;
  organization?: string;
  recipientEmail: string;
  customNote?: string;
  timestamp?: string;
}): { subject: string; plainText: string; htmlBody: string } {
  const ts = params.timestamp || new Date().toLocaleString();
  const subject = `[SEM Verification Test] Energy Team Notification Check: ${params.contactName || 'Staff Directory'}`;

  const plainText = [
    `SEM COACH DIRECTORY - EMAIL VERIFICATION TEST`,
    `------------------------------------------------------------`,
    `Verification Timestamp: ${ts}`,
    `Recipient Address:      ${params.recipientEmail}`,
    params.contactName ? `Staff Member:           ${params.contactName}` : '',
    params.role ? `Role:                   ${params.role}` : '',
    params.organization ? `Organization:           ${params.organization}` : '',
    `\nTest Status:`,
    `This test email confirms that your Outlook / mail client draft launcher is actively working.`,
    params.customNote ? `\nCoach Note:\n${params.customNote}` : '',
    `------------------------------------------------------------`,
    `SEM Coach Sidekick • Utility Energy Delivery`,
  ]
    .filter(Boolean)
    .join('\n');

  const safeTs = escapeHtml(ts);
  const safeRecipient = escapeHtml(params.recipientEmail);
  const safeContact = escapeHtml(params.contactName);
  const safeRole = escapeHtml(params.role);
  const safeOrg = escapeHtml(params.organization);
  const safeNote = escapeHtml(params.customNote);

  const htmlBody = `
<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1e293b; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; background-color: #ffffff;">
  <div style="background-color: #047857; padding: 22px 26px; color: #ffffff;">
    <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; opacity: 0.9; margin-bottom: 4px;">
      SEM Notification Service • Verification Test
    </div>
    <h2 style="margin: 0; font-size: 19px; font-weight: 700; color: #ffffff;">
      Test Email Pre-Filled
    </h2>
    <div style="font-size: 12px; opacity: 0.85; margin-top: 4px;">
      Recipient: <strong style="color: #ffffff;">${safeRecipient}</strong>
    </div>
  </div>

  <div style="padding: 24px 26px;">
    <div style="background-color: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 8px; padding: 14px 18px; margin-bottom: 18px; color: #065f46; font-size: 13px;">
      <strong>✓ Connection Verified:</strong> Your Outlook address is correctly linked to SEM Coach Sidekick. Reminders and notifications launch directly into your email client.
    </div>

    <table style="width: 100%; border-collapse: collapse; font-size: 13px; color: #334155; margin-bottom: 16px;">
      <tr>
        <td style="padding: 6px 0; color: #64748b; width: 140px; font-weight: 600;">Timestamp:</td>
        <td style="padding: 6px 0; font-family: monospace;">${safeTs}</td>
      </tr>
      ${
        safeContact
          ? `
      <tr>
        <td style="padding: 6px 0; color: #64748b; font-weight: 600;">Directory Staff:</td>
        <td style="padding: 6px 0; font-weight: 600; color: #0f172a;">${safeContact}</td>
      </tr>`
          : ''
      }
      ${
        safeRole
          ? `
      <tr>
        <td style="padding: 6px 0; color: #64748b; font-weight: 600;">Role:</td>
        <td style="padding: 6px 0;">${safeRole}</td>
      </tr>`
          : ''
      }
      ${
        safeOrg
          ? `
      <tr>
        <td style="padding: 6px 0; color: #64748b; font-weight: 600;">Organization:</td>
        <td style="padding: 6px 0;">${safeOrg}</td>
      </tr>`
          : ''
      }
    </table>

    ${
      safeNote
        ? `
    <div style="background-color: #f8fafc; border-left: 3px solid #0284c7; padding: 10px 14px; font-size: 12px; color: #334155; margin-top: 10px; white-space: pre-wrap;">
      <strong>Note:</strong> ${safeNote}
    </div>`
        : ''
    }
  </div>

  <div style="background-color: #f8fafc; padding: 12px 26px; border-top: 1px solid #e2e8f0; font-size: 11px; color: #64748b;">
    Industrial Energy Coaching Platform • Notification Service
  </div>
</div>`.trim();

  return { subject, plainText, htmlBody };
}

/**
 * Builds a strictly URL-encoded mailto link that opens Outlook / desktop client
 */
export function generateOutlookMailtoUri(to: string, subject: string, body: string): string {
  const cleanTo = encodeURIComponent((to || '').trim());
  const cleanSubject = encodeURIComponent((subject || '').trim());
  const cleanBody = encodeURIComponent((body || '').trim());
  return `mailto:${cleanTo}?subject=${cleanSubject}&body=${cleanBody}`;
}

/**
 * Launches the default desktop email client with pre-filled content via mailto:
 */
export function openOutlookClient(to: string, subject: string, body: string): EmailDispatchResult {
  if (to && !isValidEmail(to)) {
    return {
      success: false,
      message: `Invalid recipient email address: "${to}"`,
      methodUsed: 'mailto',
      error: 'Invalid email address',
    };
  }

  const uri = generateOutlookMailtoUri(to, subject, body);
  const link = document.createElement('a');
  link.href = uri;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  setTimeout(() => {
    if (document.body.contains(link)) {
      document.body.removeChild(link);
    }
  }, 300);

  return {
    success: true,
    message: `Opened pre-filled draft in your email client for ${to || 'recipient'}`,
    methodUsed: 'mailto',
  };
}

/**
 * Formats a Date into local YYYY-MM-DD string.
 */
export function formatLocalDateYYYYMMDD(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Builds the deterministic occurrence key "<taskId>:<YYYY-MM-DD>" (local time)
 * used to prevent sending duplicate scheduled reminders for the same occurrence.
 */
export function getTaskReminderKey(taskId: string, now: Date = new Date()): string {
  return `${taskId}:${formatLocalDateYYYYMMDD(now)}`;
}

/**
 * Parses a task due date string (YYYY-MM-DD, MM-DD-YYYY, or standard Date string)
 * into a local Date set to end-of-day (23:59:59.999).
 */
export function parseTaskDueDate(dueDateStr?: string): Date | null {
  if (!dueDateStr) return null;

  const parts = dueDateStr.trim().split(/[-/]/);
  let taskDate: Date | null = null;
  if (parts.length === 3) {
    if (parts[0].length === 4) {
      // YYYY-MM-DD
      taskDate = new Date(
        parseInt(parts[0], 10),
        parseInt(parts[1], 10) - 1,
        parseInt(parts[2], 10),
        23,
        59,
        59,
        999
      );
    } else {
      // MM-DD-YYYY
      taskDate = new Date(
        parseInt(parts[2], 10),
        parseInt(parts[0], 10) - 1,
        parseInt(parts[1], 10),
        23,
        59,
        59,
        999
      );
    }
  } else {
    taskDate = new Date(dueDateStr);
  }

  if (!taskDate || isNaN(taskDate.getTime())) return null;
  return taskDate;
}

/**
 * Helper to check whether a task is due today or overdue in local time
 */
export function isTaskDueOrOverdue(dueDateStr?: string, now: Date = new Date()): boolean {
  const taskDate = parseTaskDueDate(dueDateStr);
  if (!taskDate) return false;

  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
  const endOfToday = d.getTime();
  return taskDate.getTime() <= endOfToday;
}

/**
 * Checks if a given ISO timestamp occurred on the same calendar day (local time) as `now` (defaults to today)
 */
export function isSameLocalDay(isoDateStr?: string | null, now: Date = new Date()): boolean {
  if (!isoDateStr) return false;
  const sentDate = new Date(isoDateStr);
  if (isNaN(sentDate.getTime())) return false;
  return (
    sentDate.getFullYear() === now.getFullYear() &&
    sentDate.getMonth() === now.getMonth() &&
    sentDate.getDate() === now.getDate()
  );
}

/**
 * Checks if the local current time `now` is at or after the configured "HH:MM" send time.
 */
export function isAtOrAfterSendTime(sendTime?: string, now: Date = new Date()): boolean {
  const timeStr = sendTime && /^([01]\d|2[0-3]):([0-5]\d)$/.test(sendTime.trim())
    ? sendTime.trim()
    : DEFAULT_REMINDER_SEND_TIME;

  const [hourStr, minStr] = timeStr.split(':');
  const targetMinutes = parseInt(hourStr, 10) * 60 + parseInt(minStr, 10);
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  return currentMinutes >= targetMinutes;
}

/**
 * Pure helper evaluating which non-completed tasks are due for a scheduled reminder
 * at `now` (local time), honoring each task's `emailReminderInterval` and `dueDate`:
 * - on_due_date: today is the due date
 * - 1_day_before / 3_days_before / 1_week_before: today equals dueDate minus 1/3/7 days
 * - daily: any day up to and including the due date
 * - overdue tasks (dueDate < today) are included for any interval other than 'none'
 * - 'none' is skipped
 * - tasks already reminded for today's occurrence (lastReminderKey === "<taskId>:<YYYY-MM-DD>") are skipped
 */
export function getTasksDueForReminder(tasks: Task[], now: Date = new Date()): Task[] {
  const nowUtcMidnight = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());

  return tasks.filter(task => {
    if (task.status === 'completed') {
      return false;
    }

    const interval = task.emailReminderInterval;
    if (!interval || interval === 'none') {
      return false;
    }

    const occurrenceKey = getTaskReminderKey(task.id, now);
    if (task.lastReminderKey === occurrenceKey) {
      return false;
    }

    const dueDate = parseTaskDueDate(task.dueDate);
    if (!dueDate) {
      return false;
    }

    const dueUtcMidnight = Date.UTC(
      dueDate.getFullYear(),
      dueDate.getMonth(),
      dueDate.getDate()
    );
    const daysUntilDue = Math.round((dueUtcMidnight - nowUtcMidnight) / 86400000);

    // Overdue tasks with any active interval are included
    if (daysUntilDue < 0) {
      return true;
    }

    switch (interval) {
      case 'on_due_date':
        return daysUntilDue === 0;
      case '1_day_before':
        return daysUntilDue === 1;
      case '3_days_before':
        return daysUntilDue === 3;
      case '1_week_before':
        return daysUntilDue === 7;
      case 'daily':
        return daysUntilDue >= 0;
      default:
        return false;
    }
  });
}

