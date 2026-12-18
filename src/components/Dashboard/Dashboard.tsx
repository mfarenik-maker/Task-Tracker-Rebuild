import React from 'react';
import { useApp } from '../../context/AppContext';
import { SavingsSnapshot } from './SavingsSnapshot';
import {
  AlertTriangle,
  Calendar,
  Building2,
  ChevronRight,
  ArrowRight,
  Zap,
  CheckCircle2,
  Plus,
} from 'lucide-react';
import { formatDisplayDate } from '../../utils/dateAndPhoneUtils';

export const Dashboard: React.FC = () => {
  const {
    customers,
    tasks,
    programElements,
    setSelectedCustomerId,
    setCurrentView,
    setIsAddCustomerOpen,
    setEmailModalTask,
    theme,
  } = useApp();

  const activeCustomers = customers.filter(c => c.status === 'active');

  // Pending urgent/high priority tasks
  const pendingTasks = tasks
    .filter(t => t.status !== 'completed')
    .slice(0, 4);

  // Upcoming milestones
  const activeCustomerIds = new Set(activeCustomers.map(c => c.id));
  const upcomingElements = programElements
    .filter(pe => activeCustomerIds.has(pe.customerId) && pe.status === 'upcoming')
    .slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <span>SEM Program Overview</span>
            <span
              className="w-2.5 h-2.5 rounded-full inline-block"
              style={{ backgroundColor: theme.accentColor }}
            />
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Aggregated performance tracking, savings pipeline, and milestone deadlines across active cohort sites
          </p>
        </div>

        <div className="flex items-center space-x-3 self-start sm:self-auto">
          <button
            onClick={() => setCurrentView('customers')}
            className="bg-surface dark:bg-slate-800/90 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 font-semibold text-xs px-3.5 py-2.5 rounded-xl shadow-xs flex items-center space-x-1.5 transition-all"
          >
            <Building2 className="w-4 h-4 text-slate-500 dark:text-slate-400" />
            <span>View All Sites ({activeCustomers.length})</span>
          </button>

          <button
            onClick={() => setIsAddCustomerOpen(true)}
            style={{ backgroundColor: theme.primaryColor }}
            className="hover:opacity-90 text-white font-semibold text-xs px-4 py-2.5 rounded-xl shadow-xs flex items-center space-x-1.5 transition-all active:scale-95 border border-transparent"
          >
            <Plus className="w-4 h-4 stroke-[3]" style={{ color: theme.accentColor }} />
            <span>Enroll Customer</span>
          </button>
        </div>
      </div>

      {/* High Level Savings Snapshot */}
      <SavingsSnapshot />

      {/* Clean Two-Column Layout: Priority Action Items & Upcoming Workshops */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Priority Coach Tasks Card */}
        <div className="bg-surface dark:bg-surface border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm transition-colors">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center space-x-2">
              <div
                className="p-1.5 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: `${theme.accentColor}20`, color: theme.accentColor }}
              >
                <AlertTriangle className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Action Items & Reminders
              </h3>
            </div>
            <span
              className="text-xs font-bold px-2 py-0.5 rounded-full border"
              style={{
                backgroundColor: `${theme.accentColor}15`,
                color: theme.mode === 'dark' ? theme.accentColor : '#b45309',
                borderColor: `${theme.accentColor}30`,
              }}
            >
              {pendingTasks.length} Pending
            </span>
          </div>

          {pendingTasks.length > 0 ? (
            <div className="space-y-2.5">
              {pendingTasks.map(t => {
                const site = customers.find(c => c.id === t.customerId);

                return (
                  <div
                    key={t.id}
                    className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition-colors flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="font-bold text-slate-900 dark:text-white truncate">
                        {t.title}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-2 mt-0.5">
                        <span className="font-semibold" style={{ color: theme.accentColor }}>
                          {site?.name}
                        </span>
                        <span>•</span>
                        <span>Due: {formatDisplayDate(t.dueDate)}</span>
                      </div>
                    </div>

                    <div className="flex items-center space-x-1.5 shrink-0">
                      <button
                        onClick={() => setEmailModalTask(t)}
                        className="bg-surface dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 px-2.5 py-1 rounded-md text-[11px] font-medium shadow-2xs transition-colors"
                      >
                        Reminder
                      </button>
                      <button
                        onClick={() => {
                          setSelectedCustomerId(t.customerId);
                          setCurrentView('customers');
                        }}
                        style={{ backgroundColor: theme.primaryColor }}
                        className="text-white hover:opacity-90 px-2.5 py-1 rounded-md text-[11px] font-medium transition-opacity"
                      >
                        Site
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8 text-xs text-slate-400 dark:text-slate-500">
              No pending urgent action items. All tasks are up to date.
            </div>
          )}
        </div>

        {/* Upcoming Milestones & Workshops */}
        <div className="bg-surface dark:bg-surface border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm transition-colors">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center space-x-2">
              <div
                className="p-1.5 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: `${theme.accentColor}20`, color: theme.accentColor }}
              >
                <Calendar className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Upcoming Program Elements
              </h3>
            </div>
            <span
              className="text-xs font-bold px-2 py-0.5 rounded-full border"
              style={{
                backgroundColor: `${theme.accentColor}15`,
                color: theme.mode === 'dark' ? theme.accentColor : theme.accentColor,
                borderColor: `${theme.accentColor}30`,
              }}
            >
              Scheduled
            </span>
          </div>

          {upcomingElements.length > 0 ? (
            <div className="space-y-2.5">
              {upcomingElements.map(el => {
                const site = customers.find(c => c.id === el.customerId);

                return (
                  <div
                    key={el.id}
                    className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition-colors flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="font-bold text-slate-900 dark:text-white truncate">
                        {el.name}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-2 mt-0.5">
                        <span className="font-semibold text-slate-700 dark:text-slate-300">{site?.name}</span>
                        <span>•</span>
                        <span className="font-medium" style={{ color: theme.accentColor }}>
                          {formatDisplayDate(el.dateOrRange)}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        setSelectedCustomerId(el.customerId);
                        setCurrentView('customers');
                      }}
                      style={{ backgroundColor: theme.primaryColor }}
                      className="text-white hover:opacity-90 px-2.5 py-1 rounded-md text-[11px] font-medium shrink-0 transition-opacity"
                    >
                      Workspace
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8 text-xs text-slate-400 dark:text-slate-500">
              No upcoming scheduled milestones in the immediate horizon.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
