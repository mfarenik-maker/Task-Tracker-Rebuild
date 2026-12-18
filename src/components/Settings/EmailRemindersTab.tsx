import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import {
  getStoredFlowUrl,
  setStoredFlowUrl,
  validateFlowUrl,
} from '../../utils/emailService';
import {
  Mail,
  Zap,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Save,
  Send,
  RotateCcw,
  ShieldCheck,
  Lock,
  Clock,
  Building2,
  Calendar,
  Loader2,
} from 'lucide-react';

export const EmailRemindersTab: React.FC = () => {
  const {
    reminderSettings,
    updateReminderSettings,
    lastDigestSentAt,
    nextScheduledCheckAt,
    lastAutoDigestResult,
    sendTestEmailFlow,
    sendRemindersNowFlow,
    lastDeliveryStatus,
    refreshLastDeliveryStatus,
    theme,
  } = useApp();

  const savedFlowUrl = getStoredFlowUrl();
  const hasValidSavedFlowUrl = Boolean(savedFlowUrl && validateFlowUrl(savedFlowUrl).isValid);

  // Local state for masked secret URL
  const [flowUrl, setFlowUrl] = useState<string>(() => getStoredFlowUrl());
  const [showUrl, setShowUrl] = useState<boolean>(false);
  const [urlSaveMessage, setUrlSaveMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const [isSendingTest, setIsSendingTest] = useState<boolean>(false);
  const [isSendingDigest, setIsSendingDigest] = useState<boolean>(false);
  const [actionFeedback, setActionFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    refreshLastDeliveryStatus();
  }, [refreshLastDeliveryStatus]);

  const handleSaveUrl = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setUrlSaveMessage(null);

    const trimmed = flowUrl.trim();
    if (!trimmed) {
      setStoredFlowUrl('');
      setUrlSaveMessage({
        type: 'success',
        text: 'Flow URL cleared. Reminders will fall back to desktop Outlook drafts.',
      });
      return;
    }

    const validation = validateFlowUrl(trimmed);
    if (!validation.isValid) {
      setUrlSaveMessage({
        type: 'error',
        text: validation.error || 'Invalid Power Automate flow URL.',
      });
      return;
    }

    setStoredFlowUrl(trimmed);
    setUrlSaveMessage({
      type: 'success',
      text: 'Flow URL saved securely in browser storage.',
    });

    setTimeout(() => {
      setUrlSaveMessage(null);
    }, 4000);
  };

  const handleSendTest = async () => {
    setIsSendingTest(true);
    setActionFeedback(null);
    try {
      const res = await sendTestEmailFlow();
      if (res.success) {
        setActionFeedback({
          type: 'success',
          text: res.message,
        });
      } else {
        setActionFeedback({
          type: 'error',
          text: res.message,
        });
      }
    } catch (err: unknown) {
      setActionFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Error transmitting test email',
      });
    } finally {
      setIsSendingTest(false);
      refreshLastDeliveryStatus();
    }
  };

  const handleSendRemindersNow = async () => {
    setIsSendingDigest(true);
    setActionFeedback(null);
    try {
      const res = await sendRemindersNowFlow();
      if (res.success) {
        setActionFeedback({
          type: 'success',
          text: res.message,
        });
      } else {
        setActionFeedback({
          type: 'error',
          text: res.message,
        });
      }
    } catch (err: unknown) {
      setActionFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Error transmitting reminder digest',
      });
    } finally {
      setIsSendingDigest(false);
      refreshLastDeliveryStatus();
    }
  };

  return (
    <div className="space-y-6">
      {/* Description Banner */}
      <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-500" />
            <span>Power Automate Email Reminders</span>
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Automated milestone alerts and daily digests delivered to your email through your personal Power Automate flow with strict data protection.
          </p>
        </div>

        <div className="flex items-center space-x-2 shrink-0">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            {reminderSettings.enabled ? 'Reminders Active' : 'Reminders Disabled'}
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={reminderSettings.enabled}
            onClick={() => updateReminderSettings({ enabled: !reminderSettings.enabled })}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden ${
              reminderSettings.enabled ? 'bg-amber-600' : 'bg-slate-300 dark:bg-slate-700'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-surface shadow-md ring-0 transition duration-200 ease-in-out ${
                reminderSettings.enabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Honest Delivery Result Line */}
      {lastDeliveryStatus && (
        <div
          className={`p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs shadow-2xs ${
            lastDeliveryStatus.status === 'confirmed'
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
              : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200'
          }`}
        >
          <div className="flex items-start space-x-2.5">
            {lastDeliveryStatus.status === 'confirmed' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
            )}
            <div>
              <div className="font-bold">
                {lastDeliveryStatus.status === 'confirmed'
                  ? lastDeliveryStatus.message
                  : `Failed: ${lastDeliveryStatus.message}`}
              </div>
              <div className="text-[11px] opacity-85 mt-0.5">
                Timestamp: {lastDeliveryStatus.timestamp}
              </div>
            </div>
          </div>

          {lastDeliveryStatus.status === 'failed' && (
            <button
              onClick={handleSendTest}
              disabled={isSendingTest}
              className="bg-surface dark:bg-slate-800 border border-rose-300 dark:border-rose-700 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-slate-700 px-3 py-1 rounded-lg text-xs font-semibold flex items-center space-x-1 shrink-0 self-start sm:self-auto"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Retry</span>
            </button>
          )}
        </div>
      )}

      {/* Action Feedback Banner */}
      {actionFeedback && (
        <div
          className={`p-3 rounded-xl border text-xs flex items-center space-x-2 ${
            actionFeedback.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
              : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200'
          }`}
        >
          {actionFeedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
          )}
          <span>{actionFeedback.text}</span>
        </div>
      )}

      {/* Secret Flow URL Card */}
      <div className="bg-surface dark:bg-surface border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-2xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Lock className="w-4 h-4 text-amber-500" />
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              Power Automate Flow HTTP Trigger URL
            </h4>
          </div>
          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
            Browser Secret Only
          </span>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400">
          Paste the HTTP POST URL generated by your Power Automate "When an HTTP request is received" trigger.
        </p>

        <form onSubmit={handleSaveUrl} className="space-y-3">
          <div className="relative">
            <input
              type={showUrl ? 'text' : 'password'}
              value={flowUrl}
              onChange={e => setFlowUrl(e.target.value)}
              placeholder="https://prod-XX.westus.logic.azure.com:443/workflows/.../triggers/manual/paths/invoke?api-version=2016-06-01..."
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg pl-3 pr-20 py-2 text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-900"
            />
            <div className="absolute right-2 top-1.5 flex items-center space-x-1">
              <button
                type="button"
                onClick={() => setShowUrl(!showUrl)}
                className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded transition-colors"
                title={showUrl ? 'Hide secret URL' : 'Show secret URL'}
              >
                {showUrl ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-1">
            <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>
                Allowed hosts: <strong className="text-slate-700 dark:text-slate-300">*.logic.azure.com</strong> or <strong className="text-slate-700 dark:text-slate-300">*.api.powerplatform.com</strong>
              </span>
            </div>

            <div className="flex items-center space-x-2">
              <button
                type="submit"
                style={{ backgroundColor: theme.primaryColor }}
                className="hover:opacity-90 text-white text-xs font-bold px-3.5 py-1.5 rounded-lg flex items-center space-x-1.5 shadow-2xs transition-opacity"
              >
                <Save className="w-3.5 h-3.5" style={{ color: theme.accentColor }} />
                <span>Save Flow URL</span>
              </button>
            </div>
          </div>

          {urlSaveMessage && (
            <div
              className={`p-2.5 rounded-lg text-xs flex items-center space-x-2 border ${
                urlSaveMessage.type === 'success'
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
                  : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200'
              }`}
            >
              {urlSaveMessage.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
              )}
              <span>{urlSaveMessage.text}</span>
            </div>
          )}
        </form>

        <div className="bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-lg p-3 text-[11px] text-slate-600 dark:text-slate-400 space-y-1">
          <div className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
            <Lock className="w-3 h-3 text-amber-500" />
            <span>Anti-Exfiltration & Secret Protection Policy</span>
          </div>
          <p>
            The Flow URL is saved <strong>ONLY</strong> in this browser's local storage (<code className="text-amber-700 dark:text-amber-400 font-mono">sem_reminder_flow_v1</code>).
            It is never included in exports, database files, backups, .semvault archives, or console logs.
          </p>
        </div>
      </div>

      {/* Reminder Options Card */}
      <div className="bg-surface dark:bg-surface border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-2xs space-y-4">
        <h4 className="text-sm font-bold text-slate-900 dark:text-white">
          Data Minimization & Digest Preferences
        </h4>

        <div className="space-y-3.5 text-xs">
          {/* Checkbox: Include Customer Names */}
          <label className="flex items-start space-x-3 cursor-pointer p-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-900/60 transition-colors border border-transparent hover:border-slate-200 dark:hover:border-slate-800">
            <input
              type="checkbox"
              checked={reminderSettings.includeCustomerNames}
              onChange={e => updateReminderSettings({ includeCustomerNames: e.target.checked })}
              className="mt-0.5 rounded border-slate-300 dark:border-slate-700 text-amber-600 focus:ring-amber-500"
            />
            <div className="space-y-0.5">
              <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-slate-500" />
                <span>Include customer names in reminders</span>
                <span className="text-[10px] font-normal text-slate-400">(Default: OFF)</span>
              </span>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                When unchecked, notifications contain only task titles, due dates, statuses, and project names.
                Confidential utility data (account numbers, kWh baseloads, notes, addresses) is never transmitted regardless of this setting.
              </p>
            </div>
          </label>

          {/* Checkbox: Send Scheduled Reminders */}
          <label className="flex items-start space-x-3 cursor-pointer p-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-900/60 transition-colors border border-transparent hover:border-slate-200 dark:hover:border-slate-800">
            <input
              type="checkbox"
              checked={reminderSettings.sendDailyDigest}
              onChange={e => updateReminderSettings({ sendDailyDigest: e.target.checked })}
              className="mt-0.5 rounded border-slate-300 dark:border-slate-700 text-amber-600 focus:ring-amber-500"
            />
            <div className="space-y-0.5">
              <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-500" />
                <span>Send scheduled reminders</span>
                <span className="text-[10px] font-normal text-slate-400">(Default: ON)</span>
              </span>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                Automatically sends one combined daily digest at or after your reminder send time for non-completed tasks due per their reminder interval (on due date, 1 day / 3 days / 1 week before, daily, or overdue), only after your data file loads successfully.
              </p>
            </div>
          </label>

          {/* Time Picker: Reminder Send Time */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-lg bg-slate-50/70 dark:bg-slate-900/40 border border-slate-200/80 dark:border-slate-800">
            <div className="space-y-0.5">
              <label
                htmlFor="reminder-send-time"
                className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5"
              >
                <Clock className="w-3.5 h-3.5 text-slate-500" />
                <span>Reminder send time</span>
                <span className="text-[10px] font-normal text-slate-400">(Default: 8:00 AM local)</span>
              </label>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Local time of day after which the daily scheduled digest is eligible to send.
              </p>
            </div>
            <input
              id="reminder-send-time"
              type="time"
              value={reminderSettings.reminderSendTime || '08:00'}
              onChange={e =>
                updateReminderSettings({
                  reminderSendTime: e.target.value || '08:00',
                })
              }
              className="bg-surface dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500/40 shrink-0"
            />
          </div>

          {/* Scheduler Status & Browser Tab Notice */}
          <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-2 text-[11px] text-slate-600 dark:text-slate-400">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                Next scheduled check:
              </span>
              <span className="font-medium text-slate-900 dark:text-slate-100">
                {!reminderSettings.enabled
                  ? 'Paused (Reminders disabled)'
                  : !reminderSettings.sendDailyDigest
                    ? 'Paused (Scheduled reminders off)'
                    : !hasValidSavedFlowUrl
                      ? 'Waiting for valid Power Automate Flow URL'
                      : nextScheduledCheckAt
                        ? `${new Date(nextScheduledCheckAt).toLocaleTimeString([], {
                            hour: 'numeric',
                            minute: '2-digit',
                          })} (checks every 5 min & on tab focus)`
                        : 'Pending workspace load'}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                Last automatic digest:
              </span>
              <span
                className={`font-medium ${
                  lastAutoDigestResult?.status === 'failed'
                    ? 'text-rose-700 dark:text-rose-300'
                    : lastAutoDigestResult?.status === 'confirmed'
                      ? 'text-emerald-700 dark:text-emerald-300'
                      : 'text-slate-800 dark:text-slate-200'
                }`}
              >
                {lastAutoDigestResult
                  ? `${lastAutoDigestResult.status === 'confirmed' ? 'Sent' : 'Failed'} (${lastAutoDigestResult.timestamp}) — ${lastAutoDigestResult.message}`
                  : lastDigestSentAt
                    ? `Confirmed at ${new Date(lastDigestSentAt).toLocaleString()}`
                    : 'No automatic digest sent yet'}
              </span>
            </div>

            <div className="pt-1.5 border-t border-slate-200/80 dark:border-slate-800 flex items-start gap-1.5 text-slate-500 dark:text-slate-400">
              <AlertCircle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
              <span>
                Automatic reminders only send while SEM Coach Pro is open in a browser tab. If you miss a day while the app is closed, due or overdue reminders will catch up automatically the next time you open the app.
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons & Manual Triggers */}
      <div className="bg-surface dark:bg-surface border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              Dispatch Verification & Manual Trigger
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Rate limited to a maximum of 5 emails per hour total.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Send Test Email Button */}
            <button
              onClick={handleSendTest}
              disabled={isSendingTest || isSendingDigest || !flowUrl}
              className="bg-surface dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center space-x-1.5 shadow-2xs transition-all active:scale-95 disabled:opacity-50"
              title="Dispatches fake sample payload to verify flow delivery"
            >
              {isSendingTest ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-500" />
                  <span>Testing Flow...</span>
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5 text-amber-500" />
                  <span>Send Test Email</span>
                </>
              )}
            </button>

            {/* Send Reminders Now Button */}
            <button
              onClick={handleSendRemindersNow}
              disabled={isSendingTest || isSendingDigest || !flowUrl || !reminderSettings.enabled}
              style={{ backgroundColor: theme.primaryColor }}
              className="hover:opacity-90 text-white text-xs font-bold px-3.5 py-1.5 rounded-lg flex items-center space-x-1.5 shadow-2xs transition-all active:scale-95 disabled:opacity-50"
              title="Dispatches digest of all pending action items"
            >
              {isSendingDigest ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Dispatching...</span>
                </>
              ) : (
                <>
                  <Mail className="w-3.5 h-3.5" style={{ color: theme.accentColor }} />
                  <span>Send Reminders Now</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="p-3 rounded-lg bg-amber-50/60 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900/50 text-[11px] text-amber-900 dark:text-amber-300 flex items-start space-x-2">
          <Clock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <p>
            <strong>Desktop Mailto Fallback:</strong> If automated reminders are disabled or no flow URL is configured, clicking "Send Reminder" on tasks launches a pre-filled draft directly in your desktop Outlook / mail client via <code>mailto:</code>.
          </p>
        </div>
      </div>
    </div>
  );
};
