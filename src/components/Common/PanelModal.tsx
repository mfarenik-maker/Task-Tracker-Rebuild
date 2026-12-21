import React from 'react';
import { X } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface PanelModalProps {
  title: string;
  icon?: LucideIcon;
  onClose: () => void;
  children: React.ReactNode;
}

/**
 * A large window that shows a whole section (for example milestones or the
 * energy team) on top of the customer page.
 *
 * The dimmed, blurred backdrop is a separate layer behind the panel, not a
 * parent of it, so the section's own pop-up windows still open full screen.
 */
export const PanelModal: React.FC<PanelModalProps> = ({ title, icon: Icon, onClose, children }) => {
  const { theme } = useApp();
  return (
    <div className="fixed inset-0 z-40 flex items-start justify-center p-4 sm:p-8 overflow-y-auto" role="dialog" aria-modal="true" aria-label={title}>
      <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs" onClick={onClose} aria-hidden="true" />
      <div className="relative w-full max-w-5xl bg-surface dark:bg-surface border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl my-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-lg text-slate-900 dark:text-white flex items-center gap-2">
            {Icon && <Icon className="w-5 h-5" style={{ color: theme.accentColor }} />}
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Close"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
};
