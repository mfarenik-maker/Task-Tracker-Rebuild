import React, { useState } from 'react';
import { InternalDirectoryContact } from '../../types';
import { useApp } from '../../context/AppContext';
import {
  Send,
  X,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  ShieldCheck,
  User,
} from 'lucide-react';
import { NoteEditor } from '../Common/NoteEditor';

interface TestEmailModalProps {
  contact: InternalDirectoryContact | null;
  isOpen: boolean;
  onClose: () => void;
}

export const TestEmailModal: React.FC<TestEmailModalProps> = ({
  contact,
  isOpen,
  onClose,
}) => {
  const {
    coachEmailSettings,
    sendTestEmail,
    theme,
  } = useApp();

  const initialRecipient =
    coachEmailSettings.defaultOutlookEmail ||
    contact?.email ||
    '';

  const [recipient, setRecipient] = useState<string>(initialRecipient);
  const [subject, setSubject] = useState<string>(
    contact
      ? `[SEM Verification Test] Energy Team Notification Check: ${contact.name}`
      : `[SEM Verification Test] Energy Team Notification Check`
  );
  const [customNote, setCustomNote] = useState<string>(
    'Verification of SEM email reminders and coach alert routing to Outlook.'
  );
  const [isSending, setIsSending] = useState<boolean>(false);
  const [dispatchStatus, setDispatchStatus] = useState<{
    success: boolean;
    message: string;
  } | null>(null);

  if (!isOpen) return null;

  const handleOpenOutlook = async () => {
    setIsSending(true);
    try {
      const result = await sendTestEmail(
        recipient,
        subject,
        customNote,
        contact?.name
      );
      setDispatchStatus({
        success: result.success,
        message: result.message,
      });
      if (result.success) {
        setTimeout(() => {
          onClose();
        }, 1800);
      }
    } catch (err: any) {
      setDispatchStatus({
        success: false,
        message: err.message || 'Error generating test email draft',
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
              <Send className="w-4 h-4" style={{ color: theme.accentColor }} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Dispatch Test Verification Email
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Launches pre-filled message draft in your system Outlook / default mail client (Zero Network Privacy)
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
                  {dispatchStatus.success ? 'Outlook Draft Ready' : 'Transmission Notice'}
                </div>
                <div>{dispatchStatus.message}</div>
              </div>
            </div>
          )}

          {/* Contact Context Banner (if triggered from a specific contact) */}
          {contact && (
            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
              <div className="flex items-center space-x-2">
                <User className="w-4 h-4 text-slate-400" />
                <div>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {contact.name}
                  </span>
                  <span className="text-slate-500 dark:text-slate-400 text-[11px] ml-1.5">
                    ({contact.role} • {contact.organization || 'Delivery Team'})
                  </span>
                </div>
              </div>
              <span className="text-[10px] font-semibold text-slate-500 font-mono">
                {contact.email}
              </span>
            </div>
          )}

          {/* Delivery Channel Badge */}
          <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 text-[11px]">
            <div className="flex items-center space-x-2">
              <ExternalLink className="w-3.5 h-3.5 text-sky-500 shrink-0" />
              <span className="text-slate-600 dark:text-slate-300">
                Channel:{' '}
                <strong className="text-slate-900 dark:text-white">
                  Direct Outlook / Mailto Draft (Safe Client Launch)
                </strong>
              </span>
            </div>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-100 dark:bg-sky-900/60 text-sky-800 dark:text-sky-300 border border-sky-200 dark:border-sky-700">
              100% Client-Side
            </span>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                Recipient Outlook Address
              </label>
              <input
                type="email"
                value={recipient}
                onChange={e => setRecipient(e.target.value)}
                placeholder="coach@cohort.local or corporate address"
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-900"
              />
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                The test email draft is addressed directly to you at this Outlook destination.
              </p>
            </div>

            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                Subject Line
              </label>
              <input
                type="text"
                value={subject}
                onChange={e => setSubject(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-900"
              />
            </div>

            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                Optional Custom Note / Message
              </label>
              <NoteEditor
                value={customNote}
                onChange={e => setCustomNote(e.target.value)}
                rows={2}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-900"
              />
            </div>
          </div>

          {/* Email Preview */}
          <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-slate-50/70 dark:bg-slate-900/40 shadow-2xs">
            <div className="bg-slate-100 dark:bg-slate-800/80 px-4 py-2 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
              <div className="flex items-center space-x-2">
                <span className="font-semibold text-slate-700 dark:text-slate-300">To:</span>
                <span className="text-slate-900 dark:text-white font-mono text-[10px]">{recipient}</span>
              </div>
              <span className="bg-surface dark:bg-slate-700 px-2 py-0.5 rounded text-[10px] text-slate-600 dark:text-slate-300 font-semibold border border-slate-200 dark:border-slate-600">
                Message Preview
              </span>
            </div>

            <div className="p-4 space-y-2 text-xs text-slate-700 dark:text-slate-300">
              <div className="font-bold text-slate-900 dark:text-white">{subject}</div>
              <div className="p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-[11px] text-emerald-800 dark:text-emerald-300 flex items-center space-x-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>
                  SEM coaching reminders and directory notifications verified for Outlook delivery.
                </span>
              </div>
              {customNote && (
                <div className="text-slate-600 dark:text-slate-400 italic text-[11px] pt-1">
                  "{customNote}"
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              Testing will not disrupt active cohort data.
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
                onClick={handleOpenOutlook}
                disabled={isSending}
                style={{ backgroundColor: theme.primaryColor }}
                className="hover:opacity-90 text-white px-4 py-1.5 rounded-lg font-bold flex items-center space-x-1.5 shadow-xs transition-all active:scale-95 disabled:opacity-50"
              >
                <ExternalLink className="w-3.5 h-3.5" style={{ color: theme.accentColor }} />
                <span>Open in Outlook Draft</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
