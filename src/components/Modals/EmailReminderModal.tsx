import React, { useState } from 'react';
import { Task, ReminderInterval } from '../../types';
import { useApp } from '../../context/AppContext';
import { getStoredFlowUrl, validateFlowUrl } from '../../utils/emailService';
import {
  Mail,
  X,
  Clock,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Calendar,
  Building2,
  Zap,
  Loader2,
} from 'lucide-react';
import { formatDisplayDate } from '../../utils/dateAndPhoneUtils';

interface EmailReminderModalProps {
  task: Task | null;
  onClose: () => void;
}

export const EmailReminderModal: React.FC<EmailReminderModalProps> = ({ task, onClose }) => {
  const {
    customers,
    dispatchTaskReminder,
    coachEmailSettings,
    reminderSettings,
    theme,
  } = useApp();

  const [interval, setInterval] = useState<ReminderInterval>(
    task?.emailReminderInterval || '1_day_before'
  );

  const defaultRecipient =
    task?.reminderRecipientEmail ||
    coachEmailSettings.defaultOutlookEmail ||
    '';

  const [recipient, setRecipient] = useState<string>(defaultRecipient);
  const [isSending, setIsSending] = useState<boolean>(false);
  const [dispatchStatus, setDispatchStatus] = useState<{
    success: boolean;
    message: string;
    method?: string;
  } | null>(null);

  if (!task) return null;

  const customer = customers.find(c => c.id === task.customerId);

  const flowUrl = getStoredFlowUrl();
  const isFlowConfigured =
    reminderSettings.enabled && Boolean(flowUrl && validateFlowUrl(flowUrl).isValid);

  const handleSendReminder = async () => {
    setIsSending(true);
    setDispatchStatus(null);
    try {
      const result = await dispatchTaskReminder(task.id, interval, recipient);
      setDispatchStatus({
        success: result.success,
        message: result.message,
        method: result.methodUsed,
      });
      if (result.success) {
        setTimeout(() => {
          onClose();
        }, 1800);
      }
    } catch (err: unknown) {
      setDispatchStatus({
        success: false,
        message: err instanceof Error ? err.message : 'Failed to dispatch reminder',
      });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-surface dark:bg-surface border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl text-slate-900 dark:text-white overflow-hidden text-xs animate-fadeIn">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
          <div className="flex items-center space-x-2">
            <div
              className="p-1.5 rounded-lg text-white"
              style={{ backgroundColor: theme.primaryColor }}
            >
              <Mail className="w-4 h-4" style={{ color: theme.accentColor }} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Task Email Reminder Dispatch
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {isFlowConfigured
                  ? 'Delivers reminder through your personal Power Automate flow'
                  : 'Launches prefilled message draft in your system Outlook client'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {/* Status Alert Banner */}
          {dispatchStatus && (
            <div
              className={`p-3 rounded-xl flex items-start space-x-2.5 animate-fadeIn font-medium text-xs border ${
                dispatchStatus.success
                  ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
                  : 'bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200'
              }`}
            >
              {dispatchStatus.success ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
              )}
              <div className="space-y-0.5">
                <div className="font-bold">
                  {dispatchStatus.success
                    ? dispatchStatus.method === 'flow'
                      ? 'Delivery Confirmed by Flow'
                      : 'Outlook Draft Ready'
                    : 'Dispatch Failed'}
                </div>
                <div>{dispatchStatus.message}</div>
              </div>
            </div>
          )}

          {/* Delivery Route Mode Badge */}
          <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 text-[11px]">
            <div className="flex items-center space-x-2">
              {isFlowConfigured ? (
                <Zap className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              ) : (
                <ExternalLink className="w-3.5 h-3.5 text-sky-500 shrink-0" />
              )}
              <span className="text-slate-600 dark:text-slate-300">
                Channel:{' '}
                <strong className="text-slate-900 dark:text-white">
                  {isFlowConfigured
                    ? 'Power Automate Flow (HTTPS Trigger)'
                    : 'Direct Outlook Client (mailto: Draft Launcher)'}
                </strong>
              </span>
            </div>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                isFlowConfigured
                  ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 border-amber-200 dark:border-amber-700'
                  : 'bg-sky-100 dark:bg-sky-900/60 text-sky-800 dark:text-sky-300 border border-sky-200 dark:border-sky-700'
              }`}
            >
              {isFlowConfigured ? 'Flow Active' : 'Client Mailto'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                Reminder Interval
              </label>
              <select
                value={interval}
                onChange={e => setInterval(e.target.value as ReminderInterval)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-900"
              >
                <option value="1_day_before">1 Day Before Due Date</option>
                <option value="3_days_before">3 Days Before Due Date</option>
                <option value="1_week_before">1 Week Before Due Date</option>
                <option value="on_due_date">On Due Date Morning (8:00 AM)</option>
                <option value="daily">Daily Until Completed</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                Recipient Email (Mailto Fallback)
              </label>
              <input
                type="email"
                value={recipient}
                onChange={e => setRecipient(e.target.value)}
                placeholder="coach@cohort.local"
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-900"
              />
            </div>
          </div>

          {/* Email Preview */}
          <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-slate-50/70 dark:bg-slate-900/40 shadow-2xs">
            <div className="bg-slate-100 dark:bg-slate-800/80 px-4 py-2 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
              <div className="flex items-center space-x-2">
                <span className="font-semibold text-slate-700 dark:text-slate-300">Action:</span>
                <span className="text-slate-900 dark:text-white font-semibold text-[11px] truncate max-w-[200px]">
                  {task.title}
                </span>
              </div>
              <span className="bg-surface dark:bg-slate-700 px-2 py-0.5 rounded text-[10px] text-slate-600 dark:text-slate-300 font-semibold border border-slate-200 dark:border-slate-600">
                Data Minimized Preview
              </span>
            </div>

            <div className="p-4 space-y-2.5 font-sans text-slate-700 dark:text-slate-300">
              <div className="space-y-2 text-xs leading-relaxed">
                <div className="bg-surface dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-3 my-1 space-y-1.5 shadow-2xs">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500 dark:text-slate-400">Action Item:</span>
                    <strong className="text-slate-900 dark:text-white">{task.title}</strong>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500 dark:text-slate-400">Due Date:</span>
                    <strong className="text-amber-700 dark:text-amber-400 flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {formatDisplayDate(task.dueDate)}
                    </strong>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500 dark:text-slate-400">Priority:</span>
                    <strong className="text-rose-700 dark:text-rose-400 uppercase font-bold text-[11px]">
                      {task.priority}
                    </strong>
                  </div>
                  {reminderSettings.includeCustomerNames && customer && (
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500 dark:text-slate-400">Customer Facility:</span>
                      <strong className="text-slate-900 dark:text-white">{customer.name}</strong>
                    </div>
                  )}
                </div>

                <div className="pt-2 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
                  <span>SEM Delivery Team • Strategic Energy Management</span>
                  {customer && (
                    <span className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
                      <Building2 className="w-3 h-3" />
                      {reminderSettings.includeCustomerNames ? customer.name : 'Facility Name Suppressed'}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
            <span className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              Interval: {interval.replace(/_/g, ' ')}
            </span>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 px-3 py-1.5 rounded-lg font-semibold"
              >
                Close
              </button>

              <button
                type="button"
                onClick={handleSendReminder}
                disabled={isSending}
                style={{ backgroundColor: theme.primaryColor }}
                className="hover:opacity-90 text-white px-4 py-1.5 rounded-lg font-bold flex items-center space-x-1.5 shadow-xs transition-all active:scale-95 disabled:opacity-50"
              >
                {isSending ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Transmitting...</span>
                  </>
                ) : isFlowConfigured ? (
                  <>
                    <Zap className="w-3.5 h-3.5" style={{ color: theme.accentColor }} />
                    <span>Send via Flow</span>
                  </>
                ) : (
                  <>
                    <ExternalLink className="w-3.5 h-3.5" style={{ color: theme.accentColor }} />
                    <span>Open in Outlook Draft</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
