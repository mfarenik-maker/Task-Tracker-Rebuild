import React from 'react';
import { useApp } from '../../context/AppContext';
import { GlobalSearchBar } from './GlobalSearchBar';
import {
  LayoutDashboard,
  Building2,
  Settings,
  Plus,
  ChevronRight,
  FolderSync,
  CheckCircle2,
  AlertCircle,
  ShieldAlert,
  Loader2,
  Sun,
  Moon,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  Target,
  Lightbulb,
  RefreshCw,
  FolderKey,
  X,
} from 'lucide-react';
import { trackStyle } from '../../utils/trackColors';

export const TopNavbar: React.FC = () => {
  const {
    currentView,
    setCurrentView,
    selectedCustomerId,
    setSelectedCustomerId,
    customers,
    setIsAddCustomerOpen,
    syncStatus,
    lastSavedAt,
    saveNow,
    theme,
    toggleThemeMode,
    navigateToSettings,
    coachProfile,
    setIsEditProfileModalOpen,
    isSidebarHidden,
    toggleSidebar,
    personalGoals,
    improvementInitiatives,
    externalChangeDetected,
    loadSavedVersion,
    dismissExternalChangeBanner,
    reconnectFolder,
    saveError,
    dismissSaveError,
  } = useApp();

  const currentCustomer = selectedCustomerId
    ? customers.find(c => c.id === selectedCustomerId)
    : null;

  const activeCustomers = customers.filter(c => c.status === 'active');


  return (
    <>
      {/* External Change Safety Banner (detected every 30s) */}
      {externalChangeDetected && (
        <div className="bg-amber-500 text-slate-950 px-4 py-2 text-xs font-bold flex items-center justify-between sticky top-0 z-40 shadow-md animate-fadeIn">
          <div className="flex items-center space-x-2">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>Data file changed on disk – reload?</span>
            <span className="font-normal opacity-90 hidden sm:inline">
              (OneDrive or another device updated sem-coach-data.json)
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={loadSavedVersion}
              className="px-2.5 py-1 rounded bg-slate-950 hover:bg-slate-900 text-amber-400 font-bold text-xs flex items-center gap-1 shadow-xs cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Reload Now</span>
            </button>
            <button
              type="button"
              onClick={dismissExternalChangeBanner}
              className="p-1 hover:bg-amber-600 rounded text-slate-950 cursor-pointer"
              title="Dismiss banner"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Save failure banner: edits stay in the app and can be retried (no data is thrown away) */}
      {saveError && syncStatus === 'error' && (
        <div
          role="alert"
          className="bg-rose-50 dark:bg-rose-950/80 text-rose-900 dark:text-rose-100 border-b border-rose-200 dark:border-rose-900 px-4 py-2 text-xs font-semibold flex items-center justify-between gap-3 sticky top-0 z-40 animate-fadeIn"
        >
          <div className="flex items-center gap-2 min-w-0">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span className="truncate">
              Couldn't save your latest changes. They're still here in the app. ({saveError.message})
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => saveNow()}
              className="px-3 py-1 rounded-full bg-rose-700 hover:bg-rose-800 text-white font-bold text-xs flex items-center gap-1 cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Try saving again</span>
            </button>
            <button
              type="button"
              onClick={dismissSaveError}
              className="p-1 rounded-full hover:bg-rose-100 dark:hover:bg-rose-900 cursor-pointer"
              title="Hide this message"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      <header className="bg-surface dark:bg-surface border-b border-slate-200/90 dark:border-slate-800 sticky top-0 z-30 px-3 sm:px-6 py-2.5 flex items-center justify-between gap-3 sm:gap-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors duration-200">
        {/* Left: Location & Breadcrumb Navigation */}
        <div className="flex items-center space-x-2 shrink-0 min-w-0 max-w-xs sm:max-w-md">
          {/* Toggle Sidebar Button */}
          <button
            type="button"
            onClick={toggleSidebar}
            className={`p-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 transition-all shadow-2xs shrink-0 cursor-pointer ${
              isSidebarHidden
                ? 'bg-amber-500/10 border-amber-500/40 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20'
                : 'border-slate-200 dark:border-slate-700/80 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
            title={
              isSidebarHidden
                ? 'Show sidebar navigation menu (Ctrl+B)'
                : 'Hide sidebar navigation menu (Ctrl+B)'
            }
            aria-label={isSidebarHidden ? 'Show sidebar navigation menu' : 'Hide sidebar navigation menu'}
          >
            {isSidebarHidden ? (
              <>
                <PanelLeftOpen className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span className="text-[11px] font-bold text-amber-700 dark:text-amber-300 hidden sm:inline">
                  Show Menu
                </span>
              </>
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>

          {selectedCustomerId && currentCustomer ? (
            <div className="flex items-center space-x-2 truncate">
              <button
                onClick={() => {
                  setSelectedCustomerId(null);
                  setCurrentView('customers');
                }}
                className="text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors flex items-center gap-1 shrink-0 cursor-pointer"
                title="Return to customer sites list"
              >
                <Building2 className="w-3.5 h-3.5 text-slate-400" />
                <span className="hidden sm:inline">Sites</span>
              </button>

              <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />

              <div className="flex items-center space-x-2 truncate">
                <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                  {currentCustomer.name}
                </span>
                <span
                  className={`hidden md:inline text-[10px] font-semibold px-2 py-0.5 rounded-full border track-badge`}
                  style={trackStyle(currentCustomer.program, theme.preset)}
                >
                  {currentCustomer.program}
                </span>
              </div>
            </div>
          ) : currentView === 'dashboard' ? (
            <div className="flex items-center space-x-2">
              <div
                className="w-7 h-7 rounded-lg flex items-center justify-center shadow-xs transition-colors shrink-0"
                style={{ backgroundColor: theme.primaryColor, color: theme.accentColor }}
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-900 dark:text-white tracking-tight">
                  Cohort Dashboard
                </div>
                <div className="text-[10px] text-slate-400 dark:text-slate-500 font-medium hidden sm:block">
                  All Enrolled Industrial Sites
                </div>
              </div>
            </div>
          ) : currentView === 'customers' ? (
            <div className="flex items-center space-x-2">
              <div
                className="w-7 h-7 rounded-lg flex items-center justify-center shadow-xs transition-colors shrink-0"
                style={{ backgroundColor: theme.primaryColor, color: theme.accentColor }}
              >
                <Building2 className="w-3.5 h-3.5" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-1.5">
                  <span>Customer Sites</span>
                  <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                    {activeCustomers.length}
                  </span>
                </div>
                <div className="text-[10px] text-slate-400 dark:text-slate-500 font-medium hidden sm:block">
                  Industrial Facility Faceplates
                </div>
              </div>
            </div>
          ) : currentView === 'goals' ? (
            <div className="flex items-center space-x-2">
              <div
                className="w-7 h-7 rounded-lg flex items-center justify-center shadow-xs transition-colors shrink-0"
                style={{ backgroundColor: theme.primaryColor, color: theme.accentColor }}
              >
                <Target className="w-3.5 h-3.5" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-1.5">
                  <span>Personal Goals</span>
                  <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                    {personalGoals.filter(g => g.status !== 'completed').length} active
                  </span>
                </div>
                <div className="text-[10px] text-slate-400 dark:text-slate-500 font-medium hidden sm:block">
                  Professional Milestones &amp; Resources
                </div>
              </div>
            </div>
          ) : currentView === 'initiatives' ? (
            <div className="flex items-center space-x-2">
              <div
                className="w-7 h-7 rounded-lg flex items-center justify-center shadow-xs transition-colors shrink-0"
                style={{ backgroundColor: theme.primaryColor, color: theme.accentColor }}
              >
                <Lightbulb className="w-3.5 h-3.5" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-1.5">
                  <span>Improvement Initiatives</span>
                  <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                    {improvementInitiatives.filter(i => i.status !== 'completed').length} active
                  </span>
                </div>
                <div className="text-[10px] text-slate-400 dark:text-slate-500 font-medium hidden sm:block">
                  Committees, Steps &amp; Resources
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center space-x-2">
              <div
                className="w-7 h-7 rounded-lg flex items-center justify-center shadow-xs transition-colors shrink-0"
                style={{ backgroundColor: theme.primaryColor, color: theme.accentColor }}
              >
                <Settings className="w-3.5 h-3.5" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-900 dark:text-white tracking-tight">
                  Settings &amp; Templates
                </div>
                <div className="text-[10px] text-slate-400 dark:text-slate-500 font-medium hidden sm:block">
                  Cohort Templates, Directory &amp; Data Vault
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Center: Global Search Bar */}
        <div className="flex-1 max-w-xl mx-2 flex justify-center">
          <GlobalSearchBar />
        </div>

        {/* Right: Quick Actions & Honest Storage Status */}
        <div className="flex items-center space-x-2 shrink-0">
          {/* Dark / Light Mode Toggle Button */}
          <button
            onClick={toggleThemeMode}
            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors shadow-2xs cursor-pointer"
            title={`Switch to ${theme.mode === 'dark' ? 'Light' : 'Dark'} mode`}
            aria-label="Toggle dark mode"
          >
            {theme.mode === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-slate-600" />
            )}
          </button>

          {/* Quick Palette Settings Jump */}
          <button
            onClick={() => navigateToSettings('appearance')}
            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors shadow-2xs relative hidden sm:flex items-center justify-center cursor-pointer"
            title="Open Look & Feel Settings"
            aria-label="Open appearance settings"
          >
            <Palette className="w-4 h-4 text-slate-600 dark:text-slate-300" />
            <span
              className="w-2 h-2 rounded-full absolute top-1 right-1 border border-white dark:border-slate-800"
              style={{ backgroundColor: theme.accentColor }}
            />
          </button>

          {/* HONEST STATUS INDICATOR: Driven ONLY by real file operations */}
          <div className="hidden lg:flex items-center space-x-1.5">
            {syncStatus === 'saving' && (
              <div className="flex items-center space-x-1.5 text-[11px] font-bold px-2.5 py-1.5 rounded-lg border border-blue-200 dark:border-blue-900 bg-blue-50 dark:bg-blue-950/50 text-blue-800 dark:text-blue-300 shadow-2xs">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600 dark:text-blue-400" />
                <span>Saving...</span>
              </div>
            )}

            {syncStatus === 'unsaved' && (
              <button
                type="button"
                onClick={() => saveNow()}
                className="flex items-center space-x-1.5 text-[11px] font-bold px-2.5 py-1.5 rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/60 hover:bg-amber-100 dark:hover:bg-amber-900/80 text-amber-900 dark:text-amber-200 shadow-2xs transition-all cursor-pointer"
                title="Unsaved changes. Click to save now or auto-saves in ~3 seconds."
              >
                <FolderSync className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                <span>Unsaved changes (Save now)</span>
              </button>
            )}

            {syncStatus === 'saved' && (
              <button
                type="button"
                onClick={() => navigateToSettings('security')}
                className="flex items-center space-x-1.5 text-[11px] font-bold px-2.5 py-1.5 rounded-lg border border-emerald-200 dark:border-emerald-800 bg-emerald-50/80 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-950 transition-colors shadow-2xs cursor-pointer"
                title={
                  lastSavedAt
                    ? `Saved to sem-coach-data.json at ${new Date(lastSavedAt).toLocaleTimeString()}`
                    : 'Saved to disk'
                }
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>Saved</span>
                {lastSavedAt && (
                  <span className="hidden 2xl:inline text-[9px] text-emerald-700 dark:text-emerald-400 opacity-80">
                    ({new Date(lastSavedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})
                  </span>
                )}
              </button>
            )}

            {syncStatus === 'disconnected' && (
              <button
                type="button"
                onClick={reconnectFolder}
                className="flex items-center space-x-1.5 text-[11px] font-bold px-2.5 py-1.5 rounded-lg border border-amber-400 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/60 hover:bg-amber-100 text-amber-900 dark:text-amber-200 shadow-2xs transition-all cursor-pointer"
                title="Folder permission needed. Click to reconnect."
              >
                <FolderKey className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                <span>Disconnected (Reconnect)</span>
              </button>
            )}

            {syncStatus === 'error' && (
              <button
                type="button"
                onClick={() => saveNow()}
                className="flex items-center space-x-1.5 text-[11px] font-bold px-2.5 py-1.5 rounded-lg border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-100 text-rose-900 dark:text-rose-200 shadow-2xs transition-all cursor-pointer"
                title="Save to folder failed. Click to retry now."
              >
                <AlertCircle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                <span>Error (Retry)</span>
              </button>
            )}

            {syncStatus === 'conflict' && (
              <button
                type="button"
                onClick={() => saveNow()}
                className="flex items-center space-x-1.5 text-[11px] font-bold px-2.5 py-1.5 rounded-lg border border-amber-400 dark:border-amber-700 bg-amber-100 dark:bg-amber-950 text-amber-950 dark:text-amber-200 shadow-2xs transition-all cursor-pointer animate-pulse"
                title="Conflict detected: file modified on disk. Click to resolve."
              >
                <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />
                <span>Conflict (Resolve)</span>
              </button>
            )}
          </div>

          {/* Enroll Customer Quick Button */}
          <button
            onClick={() => setIsAddCustomerOpen(true)}
            style={{ backgroundColor: theme.primaryColor }}
            className="text-white hover:opacity-90 font-semibold text-xs py-1.5 px-3 rounded-lg shadow-xs flex items-center space-x-1.5 transition-all active:scale-95 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" style={{ color: theme.accentColor }} />
            <span className="hidden sm:inline">Enroll Site</span>
          </button>

          {/* Coach Avatar Badge (Click to Edit) */}
          <button
            type="button"
            onClick={() => setIsEditProfileModalOpen(true)}
            className="flex items-center space-x-2 pl-2 pr-1.5 py-1 rounded-xl border-l border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-left group cursor-pointer"
            title="Click to change coach name, email, and credentials"
          >
            <div
              className="w-7 h-7 rounded-lg font-bold text-[11px] flex items-center justify-center shadow-xs transition-transform group-hover:scale-105 shrink-0"
              style={{ backgroundColor: theme.primaryColor, color: theme.accentColor }}
            >
              {coachProfile.initials || 'SC'}
            </div>
            <div className="hidden md:block text-left">
              <div className="text-xs font-bold text-slate-900 dark:text-white leading-none group-hover:underline">
                {coachProfile.name || 'SEM Coach'}
              </div>
              <div className="text-[10px] text-slate-400 dark:text-slate-500 leading-none mt-0.5">
                {coachProfile.role || 'Lead SEM Coach'}
              </div>
            </div>
          </button>
        </div>
      </header>
    </>
  );
};
