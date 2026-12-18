import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  User,
  Mail,
  ShieldCheck,
  CheckCircle2,
  X,
  Save,
  Briefcase,
  Sparkles,
} from 'lucide-react';

interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const EditProfileModal: React.FC<EditProfileModalProps> = ({ isOpen, onClose }) => {
  const {
    coachProfile,
    setCoachProfile,
    coachEmailSettings,
    setCoachEmailSettings,
    theme,
  } = useApp();

  const [name, setName] = useState(coachProfile.name);
  const [role, setRole] = useState(coachProfile.role);
  const [title, setTitle] = useState(coachProfile.title || '');
  const [email, setEmail] = useState(coachProfile.email);
  const [initials, setInitials] = useState(coachProfile.initials);
  const [saveSuccess, setSaveSuccess] = useState(false);

  if (!isOpen) return null;

  const handleNameChange = (newName: string) => {
    setName(newName);
    // Auto-calculate initials if initials were default or match previous name
    const parts = newName.trim().split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      const calculated = (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
      setInitials(calculated);
    } else if (parts.length === 1 && parts[0].length > 0) {
      setInitials(parts[0].slice(0, 2).toUpperCase());
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const updated = {
      name: name.trim() || 'Micah Farenik',
      role: role.trim() || 'SEM Coach',
      title: title.trim() || 'Lead Industrial SEM Energy Coach',
      email: email.trim() || 'mjfarenik@gmail.com',
      initials: initials.trim() || 'MF',
    };

    setCoachProfile(updated);

    // Keep default outlook email synced
    setCoachEmailSettings(prev => ({
      ...prev,
      defaultOutlookEmail: updated.email,
    }));

    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs overflow-y-auto animate-fadeIn">
      <div className="bg-white dark:bg-[#0b1222] border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-md shadow-2xl text-slate-900 dark:text-white overflow-hidden text-xs">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
          <div className="flex items-center space-x-2">
            <div
              className="p-1.5 rounded-lg text-white"
              style={{ backgroundColor: theme.primaryColor }}
            >
              <User className="w-4 h-4" style={{ color: theme.accentColor }} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Edit Coach User Profile
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Update the active account name shown in the navigation bar & sidebar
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

        <form onSubmit={handleSave} className="p-6 space-y-4">
          {saveSuccess && (
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs font-semibold flex items-center space-x-2 animate-fadeIn">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>User profile updated to {name}!</span>
            </div>
          )}

          {/* Live Preview Card */}
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-2">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-amber-500" />
              <span>Header & Sidebar Appearance Preview</span>
            </div>

            <div className="flex items-center space-x-3 p-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 shadow-2xs">
              <div
                className="w-9 h-9 rounded-lg font-bold text-xs flex items-center justify-center shadow-xs shrink-0"
                style={{ backgroundColor: theme.primaryColor, color: theme.accentColor }}
              >
                {initials || 'MF'}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                  {name || 'Micah Farenik'}
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate flex items-center gap-1.5">
                  <span className="font-medium text-amber-600 dark:text-amber-400">{role || 'SEM Coach'}</span>
                  <span>•</span>
                  <span className="truncate">{email || 'mjfarenik@gmail.com'}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                Full Name / Display Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={e => handleNameChange(e.target.value)}
                placeholder="e.g. Micah Farenik or Micah Farenik, PE"
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-white dark:focus:bg-slate-900 text-xs font-semibold"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                  Avatar Initials
                </label>
                <input
                  type="text"
                  maxLength={3}
                  value={initials}
                  onChange={e => setInitials(e.target.value.toUpperCase())}
                  placeholder="MF"
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-white dark:focus:bg-slate-900 text-xs font-bold tracking-wider uppercase text-center"
                />
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                  Role Label
                </label>
                <input
                  type="text"
                  value={role}
                  onChange={e => setRole(e.target.value)}
                  placeholder="SEM Coach"
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-white dark:focus:bg-slate-900 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                Professional Title
              </label>
              <input
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="Lead SEM Coach & Industrial Energy Consultant"
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-white dark:focus:bg-slate-900 text-xs"
              />
            </div>

            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                Coach Email Address *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="mjfarenik@gmail.com"
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-white dark:focus:bg-slate-900 text-xs font-mono"
              />
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                Used for email reminders, verification tests, and coach notes.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 px-3 py-1.5 rounded-lg font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              style={{ backgroundColor: theme.primaryColor }}
              className="hover:opacity-90 text-white px-4 py-1.5 rounded-lg font-bold flex items-center space-x-1.5 shadow-xs transition-opacity"
            >
              <Save className="w-3.5 h-3.5" style={{ color: theme.accentColor }} />
              <span>Save Profile</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
