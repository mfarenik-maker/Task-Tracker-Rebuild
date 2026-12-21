import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { getTasksDueForReminder, isTaskDueOrOverdue, openOutlookClient } from '../../utils/emailService';
import { formatDisplayDate } from '../../utils/dateAndPhoneUtils';
import {
  Mail,
  Building2,
  Calendar,
  Clock,
  Monitor,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
} from 'lucide-react';

// "HEAD" means the repository's default branch, so this link keeps working
// whatever that branch is called. The folder page shows the files and the
// setup steps (README) underneath.
const REMINDERS_README_URL = 'https://github.com/mfarenik-maker/Task-Tracker-Rebuild/tree/HEAD/reminders';

/** mailto: links get unreliable past ~1,800 characters, so long lists are trimmed. */
const MAX_MAILTO_BODY = 1600;

/**
 * Email Reminders settings.
 *
 * Daily reminder emails are sent by the separate "reminders" tool that runs on the user's
 * Windows PC and emails through Outlook. It reads these same settings (and each task's
 * reminder choice) from the data file, so the switches here still control it.
 * The old Power Automate flow setup was removed.
 */
export const EmailRemindersTab: React.FC = () => {
  const { reminderSettings, updateReminderSettings, tasks, customers, coachProfile, coachEmailSettings } =
    useApp();
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const recipient = (coachEmailSettings.defaultOutlookEmail || coachProfile.email || '').trim();

  const dueToday = getTasksDueForReminder(tasks);
  const overdueOrDue = tasks.filter(t => t.status !== 'completed' && isTaskDueOrOverdue(t.dueDate));
  const digestTasks = [...new Map([...overdueOrDue, ...dueToday].map(t => [t.id, t])).values()];

  const handleOpenDigestDraft = () => {
    if (digestTasks.length === 0) {
      setFeedback({ ok: true, text: 'Nothing is due or overdue right now, so there is nothing to email.' });
      return;
    }
    const lines = digestTasks.map(t => {
      const customer = reminderSettings.includeCustomerNames
        ? customers.find(c => c.id === t.customerId)?.name
        : undefined;
      return `- ${t.title} (due ${formatDisplayDate(t.dueDate)}, ${t.priority} priority)${
        customer ? ` - ${customer}` : ''
      }`;
    });
    let body = `Tasks due soon or overdue:\n\n${lines.join('\n')}`;
    if (body.length > MAX_MAILTO_BODY) {
      body = `${body.slice(0, MAX_MAILTO_BODY)}\n...\n(List shortened. Open the task tracker to see everything.)`;
    }
    const result = openOutlookClient(recipient, `Task reminders: ${digestTasks.length} due or overdue`, body);
    setFeedback({ ok: result.success, text: result.message });
  };

  return (
    <div className="space-y-6">
      {/* On / off */}
      <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Mail className="w-4 h-4 text-amber-500" />
            <span>Daily Email Reminders</span>
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Each morning, a small helper on your Windows PC checks your tasks and emails you through Outlook about
            anything coming up or overdue. Nothing goes through any outside service.
          </p>
        </div>

        <div className="flex items-center space-x-2 shrink-0">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            {reminderSettings.enabled ? 'Reminders on' : 'Reminders off'}
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={reminderSettings.enabled}
            aria-label="Turn email reminders on or off"
            onClick={() => updateReminderSettings({ enabled: !reminderSettings.enabled })}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${
              reminderSettings.enabled ? 'bg-emerald-700' : 'bg-slate-300 dark:bg-slate-700'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                reminderSettings.enabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Setup */}
      <div className="bg-surface border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-2xs space-y-3">
        <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Monitor className="w-4 h-4 text-slate-500" />
          <span>Set up the reminder helper (one time, about 2 minutes)</span>
        </h4>
        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
          The helper runs on your computer, not in this page, so it emails you even when the app is closed. It only
          reads your data file and never changes it. It needs Windows and Outlook (classic, desktop).
        </p>
        <a
          href={REMINDERS_README_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2 rounded-full border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 transition-colors"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          <span>Open the setup steps</span>
        </a>
      </div>

      {/* Options read by the helper */}
      <div className="bg-surface border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-2xs space-y-4">
        <h4 className="text-sm font-bold text-slate-900 dark:text-white">What the reminder emails include</h4>

        <div className="space-y-3.5 text-xs">
          <label className="flex items-start space-x-3 cursor-pointer p-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-900/60 transition-colors border border-transparent hover:border-slate-200 dark:hover:border-slate-800">
            <input
              type="checkbox"
              checked={reminderSettings.includeCustomerNames}
              onChange={e => updateReminderSettings({ includeCustomerNames: e.target.checked })}
              className="mt-0.5 rounded border-slate-300 dark:border-slate-700"
            />
            <div className="space-y-0.5">
              <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-slate-500" />
                <span>Include customer names in reminders</span>
                <span className="text-[10px] font-normal text-slate-400">(Default: off)</span>
              </span>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                When off, emails list only task titles, due dates, priorities and statuses. Notes, account numbers,
                usage figures, addresses and contacts are never included either way.
              </p>
            </div>
          </label>

          <label className="flex items-start space-x-3 cursor-pointer p-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-900/60 transition-colors border border-transparent hover:border-slate-200 dark:hover:border-slate-800">
            <input
              type="checkbox"
              checked={reminderSettings.sendDailyDigest}
              onChange={e => updateReminderSettings({ sendDailyDigest: e.target.checked })}
              className="mt-0.5 rounded border-slate-300 dark:border-slate-700"
            />
            <div className="space-y-0.5">
              <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-500" />
                <span>Send the daily reminder email</span>
                <span className="text-[10px] font-normal text-slate-400">(Default: on)</span>
              </span>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                One combined email a day, only on days when something needs a reminder. Which tasks are included
                follows each task's reminder choice (on the due date, 1 day, 3 days or 1 week before, daily) plus
                anything overdue.
              </p>
            </div>
          </label>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-lg bg-slate-50/70 dark:bg-slate-900/40 border border-slate-200/80 dark:border-slate-800">
            <div className="space-y-0.5">
              <label
                htmlFor="reminder-send-time"
                className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5"
              >
                <Clock className="w-3.5 h-3.5 text-slate-500" />
                <span>Suggested send time</span>
                <span className="text-[10px] font-normal text-slate-400">(Default: 8:00 AM)</span>
              </label>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Offered as the default when you set up the helper. Change the actual time by running its setup again.
              </p>
            </div>
            <input
              id="reminder-send-time"
              type="time"
              value={reminderSettings.reminderSendTime || '08:00'}
              onChange={e => updateReminderSettings({ reminderSendTime: e.target.value || '08:00' })}
              className="bg-surface dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-900 dark:text-white shrink-0"
            />
          </div>
        </div>
      </div>

      {/* Manual: email now */}
      <div className="bg-surface border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-2xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">Email me what's due right now</h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Opens a ready-to-send Outlook email listing the {digestTasks.length}{' '}
              {digestTasks.length === 1 ? 'task' : 'tasks'} due today, coming up, or overdue. You press Send.
            </p>
          </div>
          <button
            type="button"
            onClick={handleOpenDigestDraft}
            className="shrink-0 inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2 rounded-full bg-[var(--brand-primary)] text-white hover:opacity-90 transition-opacity cursor-pointer"
          >
            <Mail className="w-3.5 h-3.5" />
            <span>Open email in Outlook</span>
          </button>
        </div>
        {feedback && (
          <div
            role="status"
            className={`p-3 rounded-xl text-xs font-medium flex items-start gap-2 border ${
              feedback.ok
                ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
                : 'bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200'
            }`}
          >
            {feedback.ok ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
            <span>{feedback.text}</span>
          </div>
        )}
        <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
          <span>
            {recipient
              ? `Addressed to ${recipient} (from your coach profile).`
              : 'Add your email address in your coach profile so the email is addressed to you.'}
          </span>
        </p>
      </div>
    </div>
  );
};
