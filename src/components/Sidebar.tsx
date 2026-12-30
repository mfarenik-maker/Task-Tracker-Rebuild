import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import {
  groupCustomersByProgramTrack,
  getCustomerProgramGroup,
  SidebarProgramGroupKey,
} from '../utils/customerGrouping';
import { trackStyle } from '../utils/trackColors';
import { SETTINGS_SECTIONS } from './Settings/settingsSections';
import {
  LayoutDashboard,
  Building2,
  Settings,
  Plus,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  ShieldCheck,
  FolderKanban,
  CheckCircle2,
  Calendar,
  Palette,
  Sun,
  Moon,
  PanelLeftClose,
  Target,
  Lightbulb,
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const {
    currentView,
    setCurrentView,
    selectedCustomerId,
    setSelectedCustomerId,
    customers,
    setIsAddCustomerOpen,
    navigateToCustomer,
    theme,
    toggleThemeMode,
    navigateToSettings,
    settingsActiveTab,
    coachProfile,
    setIsEditProfileModalOpen,
    isSidebarHidden,
    toggleSidebar,
    personalGoals,
    improvementInitiatives,
  } = useApp();

  const [isCustomersExpanded, setIsCustomersExpanded] = useState(true);
  const [isSettingsExpanded, setIsSettingsExpanded] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<Record<SidebarProgramGroupKey, boolean>>({
    'First Year': true,
    'Fall Continuous': true,
    'Winter Continuous': true,
    Other: true,
  });

  const activeCustomers = customers.filter(c => c.status === 'active');
  const programGroups = groupCustomersByProgramTrack(customers);
  const selectedCustomer = selectedCustomerId
    ? activeCustomers.find(c => c.id === selectedCustomerId)
    : undefined;
  const selectedCustomerGroup = selectedCustomer
    ? getCustomerProgramGroup(selectedCustomer.program)
    : null;

  useEffect(() => {
    if (selectedCustomerGroup) {
      setExpandedGroups(prev =>
        prev[selectedCustomerGroup] ? prev : { ...prev, [selectedCustomerGroup]: true }
      );
    }
  }, [selectedCustomerId, selectedCustomerGroup]);

  const toggleGroup = (groupKey: SidebarProgramGroupKey) => {
    setExpandedGroups(prev => ({
      ...prev,
      [groupKey]: !prev[groupKey],
    }));
  };

  const isAppearanceActive = currentView === 'settings' && settingsActiveTab === 'appearance' && !selectedCustomerId;
  const isSettingsActive = currentView === 'settings' && settingsActiveTab !== 'appearance' && !selectedCustomerId;

  // Open the settings list whenever a settings page is showing
  useEffect(() => {
    if (isSettingsActive) setIsSettingsExpanded(true);
  }, [isSettingsActive]);

  if (isSidebarHidden) {
    return null;
  }

  return (
    <aside className="w-64 bg-surface dark:bg-surface text-slate-700 dark:text-slate-300 border-r border-slate-200 dark:border-slate-800/80 flex flex-col justify-between shrink-0 min-h-screen sticky top-0 h-screen z-20 select-none shadow-[1px_0_4px_rgba(0,0,0,0.02)] transition-colors duration-200 relative">
      {/* Arrow Button on the Outside Edge to Hide Sidebar */}
      <button
        type="button"
        onClick={toggleSidebar}
        className="absolute -right-3.5 top-20 z-40 w-7 h-7 rounded-full bg-surface dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:border-amber-500/80 dark:hover:border-amber-400 shadow-md hover:shadow-lg flex items-center justify-center text-slate-600 hover:text-amber-600 dark:text-slate-300 dark:hover:text-amber-400 transition-all hover:scale-110 active:scale-95 cursor-pointer group"
        title="Click arrow to hide sidebar (Ctrl+B)"
        aria-label="Click arrow to hide sidebar"
      >
        <ChevronLeft className="w-4 h-4 stroke-[2.5] group-hover:-translate-x-0.5 transition-transform" />
      </button>

      {/* Brand & Top Header */}
      <div className="flex flex-col min-h-0 flex-1">
        {/* Brand Header */}
        <div className="p-3.5 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
          <div className="flex items-center space-x-2.5 min-w-0">
            <div className="w-10 h-10 rounded-full flex items-center justify-center bg-ivory shadow-sm shrink-0 ring-1 ring-black/5">
              <img
                src={`${import.meta.env.BASE_URL}logo.png`}
                alt="SEM Coach Sidekick logo"
                className="w-9 h-9 object-contain"
                draggable={false}
              />
            </div>
            <div className="min-w-0">
              <h1 className="font-extrabold text-sm tracking-tight text-slate-900 dark:text-white flex items-center gap-1 truncate">
                SEM Coach <span style={{ color: theme.accentColor }} className="font-bold">Sidekick</span>
              </h1>
              <p className="text-[10px] text-slate-400 font-medium truncate">
                Industrial Energy Management
              </p>
            </div>
          </div>

          {/* Hide Sidebar Action Button */}
          <button
            type="button"
            onClick={toggleSidebar}
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors ml-1 shrink-0"
            title="Hide sidebar navigation (Ctrl+B)"
            aria-label="Hide sidebar navigation"
          >
            <PanelLeftClose className="w-4 h-4" />
          </button>
        </div>

        {/* Enroll Quick Button */}
        <div className="p-3">
          <button
            onClick={() => setIsAddCustomerOpen(true)}
            style={{ backgroundColor: theme.primaryColor }}
            className="w-full hover:opacity-90 text-white font-semibold text-xs py-2 px-3 rounded-xl shadow-xs flex items-center justify-center space-x-2 transition-all active:scale-95"
          >
            <Plus className="w-3.5 h-3.5 stroke-[3]" style={{ color: theme.accentColor }} />
            <span>Enroll Customer</span>
          </button>
        </div>

        {/* Primary Navigation Menu */}
        <nav className="px-3 space-y-1 overflow-y-auto flex-1 scrollbar-thin">
          {/* Dashboard */}
          <button
            onClick={() => {
              setSelectedCustomerId(null);
              setCurrentView('dashboard');
            }}
            style={
              currentView === 'dashboard' && !selectedCustomerId
                ? { backgroundColor: theme.primaryColor, color: '#ffffff' }
                : undefined
            }
            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
              currentView === 'dashboard' && !selectedCustomerId
                ? 'shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <div className="flex items-center space-x-2.5">
              <LayoutDashboard
                className="w-4 h-4"
                style={
                  currentView === 'dashboard' && !selectedCustomerId
                    ? { color: theme.accentColor }
                    : undefined
                }
              />
              <span>Full Dashboard</span>
            </div>
          </button>

          {/* Customers Portfolio Section */}
          <div className="pt-1">
            <div className="flex items-center justify-between">
              <button
                onClick={() => {
                  setSelectedCustomerId(null);
                  setCurrentView('customers');
                }}
                style={
                  currentView === 'customers' && !selectedCustomerId
                    ? { backgroundColor: theme.primaryColor, color: '#ffffff' }
                    : undefined
                }
                className={`flex-1 flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                  currentView === 'customers' && !selectedCustomerId
                    ? 'shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <div className="flex items-center space-x-2.5">
                  <Building2
                    className="w-4 h-4"
                    style={
                      currentView === 'customers' && !selectedCustomerId
                        ? { color: theme.accentColor }
                        : undefined
                    }
                  />
                  <span>Customer Sites</span>
                </div>
                <span
                  style={
                    currentView === 'customers' && !selectedCustomerId
                      ? { backgroundColor: theme.accentColor, color: '#090d16' }
                      : undefined
                  }
                  className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full ${
                    currentView === 'customers' && !selectedCustomerId
                      ? ''
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {activeCustomers.length}
                </span>
              </button>

              <button
                onClick={() => setIsCustomersExpanded(!isCustomersExpanded)}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-md ml-1"
                title={isCustomersExpanded ? 'Collapse sites' : 'Expand sites'}
              >
                {isCustomersExpanded ? (
                  <ChevronDown className="w-3.5 h-3.5" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5" />
                )}
              </button>
            </div>

            {/* Sub-groups of customers by program track */}
            {isCustomersExpanded && (
              <div className="mt-1 pl-2 pr-1 space-y-1.5 border-l-2 border-slate-100 dark:border-slate-800 ml-4">
                {programGroups.map(group => {
                  const isGroupExpanded = expandedGroups[group.key];
                  const isEmpty = group.customers.length === 0;

                  return (
                    <div key={group.key} className="space-y-0.5">
                      <button
                        type="button"
                        onClick={() => toggleGroup(group.key)}
                        aria-expanded={isGroupExpanded}
                        style={trackStyle(group.label, theme.preset)}
                        className={`w-full flex items-center justify-between px-2 py-1 rounded-lg text-[11px] font-bold transition-colors hover:brightness-95 dark:hover:brightness-125 ${
                          isEmpty ? 'opacity-60' : 'track-group'
                        }`}
                      >
                        <div className="flex items-center space-x-1.5 min-w-0">
                          {isGroupExpanded ? (
                            <ChevronDown className="w-3 h-3 text-slate-400 shrink-0" />
                          ) : (
                            <ChevronRight className="w-3 h-3 text-slate-400 shrink-0" />
                          )}
                          <span className="w-2 h-2 rounded-full shrink-0 track-dot" />
                          <span className="truncate track-text">{group.label}</span>
                        </div>
                        <span
                          className={`text-[10px] font-bold px-1.5 rounded-full shrink-0 ${
                            isEmpty
                              ? 'text-slate-400 dark:text-slate-600 bg-slate-100/70 dark:bg-slate-800/50'
                              : 'text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800'
                          }`}
                        >
                          {group.customers.length}
                        </span>
                      </button>

                      {isGroupExpanded && group.customers.length > 0 && (
                        <div className="pl-3 space-y-0.5">
                          {group.customers.map(cust => {
                            const isSelected = selectedCustomerId === cust.id;
                            return (
                              <button
                                key={cust.id}
                                onClick={() => navigateToCustomer(cust.id, 'projects')}
                                style={{
                                  ...trackStyle(cust.program, theme.preset),
                                  ...(isSelected
                                    ? { backgroundColor: theme.primaryColor, color: '#ffffff' }
                                    : {}),
                                }}
                                className={`w-full text-left px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-all flex items-center justify-between group ${
                                  isSelected
                                    ? 'font-bold shadow-2xs'
                                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                                }`}
                              >
                                <div className="flex items-center space-x-2 min-w-0 pr-1">
                                  <span
                                    className={`w-2 h-2 rounded-full shrink-0 track-dot ${
                                      isSelected ? 'ring-2 ring-white/80' : ''
                                    }`}
                                  />
                                  <span className="truncate">{cust.name}</span>
                                </div>
                                {isSelected && (
                                  <span
                                    className="w-1.5 h-1.5 rounded-full shrink-0"
                                    style={{ backgroundColor: theme.accentColor }}
                                  />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Personal Goals Navigation Item (Separated from customers) */}
          <div className="pt-1">
            <button
              onClick={() => {
                setSelectedCustomerId(null);
                setCurrentView('goals');
              }}
              style={
                currentView === 'goals' && !selectedCustomerId
                  ? { backgroundColor: theme.primaryColor, color: '#ffffff' }
                  : undefined
              }
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                currentView === 'goals' && !selectedCustomerId
                  ? 'shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <div className="flex items-center space-x-2.5">
                <Target
                  className="w-4 h-4"
                  style={
                    currentView === 'goals' && !selectedCustomerId
                      ? { color: theme.accentColor }
                      : undefined
                  }
                />
                <span>Personal Goals</span>
              </div>
              <span
                style={
                  currentView === 'goals' && !selectedCustomerId
                    ? { backgroundColor: theme.accentColor, color: '#090d16' }
                    : undefined
                }
                className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full ${
                  currentView === 'goals' && !selectedCustomerId
                    ? ''
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
                title={`${personalGoals.filter(g => g.status !== 'completed').length} active goals`}
              >
                {personalGoals.filter(g => g.status !== 'completed').length}
              </span>
            </button>
          </div>

          {/* Continuous Improvement Initiatives */}
          <div className="pt-1">
            <button
              onClick={() => {
                setSelectedCustomerId(null);
                setCurrentView('initiatives');
              }}
              style={
                currentView === 'initiatives' && !selectedCustomerId
                  ? { backgroundColor: theme.primaryColor, color: '#ffffff' }
                  : undefined
              }
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                currentView === 'initiatives' && !selectedCustomerId
                  ? 'shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <div className="flex items-center space-x-2.5">
                <Lightbulb
                  className="w-4 h-4"
                  style={
                    currentView === 'initiatives' && !selectedCustomerId
                      ? { color: theme.accentColor }
                      : undefined
                  }
                />
                <span>Improvement Initiatives</span>
              </div>
              <span
                style={
                  currentView === 'initiatives' && !selectedCustomerId
                    ? { backgroundColor: theme.accentColor, color: '#090d16' }
                    : undefined
                }
                className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full ${
                  currentView === 'initiatives' && !selectedCustomerId
                    ? ''
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
                title={`${improvementInitiatives.filter(i => i.status !== 'completed').length} active initiatives`}
              >
                {improvementInitiatives.filter(i => i.status !== 'completed').length}
              </span>
            </button>
          </div>

          {/* Look & Feel (Theme & Colors) */}
          <div className="pt-1">
            <button
              onClick={() => navigateToSettings('appearance')}
              style={
                isAppearanceActive
                  ? { backgroundColor: theme.primaryColor, color: '#ffffff' }
                  : undefined
              }
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                isAppearanceActive
                  ? 'shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <div className="flex items-center space-x-2.5">
                <Palette
                  className="w-4 h-4"
                  style={isAppearanceActive ? { color: theme.accentColor } : { color: theme.accentColor }}
                />
                <span>Look & Feel (Colors)</span>
              </div>
              <span
                className="w-2.5 h-2.5 rounded-full border border-white/20 shadow-2xs"
                style={{ backgroundColor: theme.accentColor }}
                title="Current theme accent color"
              />
            </button>
          </div>

          {/* Settings & Templates: expands to list every settings page */}
          <div className="pt-0.5">
            <button
              type="button"
              onClick={() => setIsSettingsExpanded(prev => !prev)}
              aria-expanded={isSettingsExpanded}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                isSettingsActive
                  ? 'text-slate-900 dark:text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <div className="flex items-center space-x-2.5">
                <Settings
                  className="w-4 h-4"
                  style={isSettingsActive ? { color: theme.accentColor } : undefined}
                />
                <span>Settings & Templates</span>
              </div>
              {isSettingsExpanded ? (
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              )}
            </button>

            {isSettingsExpanded && (
              <div className="mt-1 pl-2 pr-1 space-y-0.5 border-l-2 border-slate-100 dark:border-slate-800 ml-4">
                {SETTINGS_SECTIONS.filter(section => section.id !== 'appearance').map(section => {
                  const isActive = isSettingsActive && settingsActiveTab === section.id;
                  const Icon = section.icon;
                  return (
                    <button
                      key={section.id}
                      type="button"
                      onClick={() => navigateToSettings(section.id)}
                      aria-current={isActive ? 'page' : undefined}
                      style={isActive ? { backgroundColor: theme.primaryColor, color: '#ffffff' } : undefined}
                      className={`w-full text-left px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-all flex items-center gap-2 ${
                        isActive
                          ? 'font-bold shadow-2xs'
                          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <Icon
                        className="w-3.5 h-3.5 shrink-0"
                        style={isActive ? { color: theme.accentColor } : undefined}
                      />
                      <span className="truncate">{section.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </nav>
      </div>

      {/* Footer Coach Profile & Dark Mode Quick Switcher */}
      <div className="p-3 border-t border-slate-100 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/60 space-y-2.5">
        {/* Quick Dark Mode Toggle Button */}
        <button
          onClick={toggleThemeMode}
          className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-slate-600 dark:text-slate-300 bg-surface dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700/80 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors shadow-2xs"
          title={`Switch to ${theme.mode === 'dark' ? 'Light' : 'Dark'} mode`}
        >
          <div className="flex items-center space-x-2">
            {theme.mode === 'dark' ? (
              <Moon className="w-3.5 h-3.5 text-blue-400" />
            ) : (
              <Sun className="w-3.5 h-3.5 text-amber-500" />
            )}
            <span>{theme.mode === 'dark' ? 'Dark Mode' : 'Light Mode'}</span>
          </div>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 capitalize">
            Toggle ☼
          </span>
        </button>

        {/* Coach Profile Card (Click to Edit) */}
        <button
          type="button"
          onClick={() => setIsEditProfileModalOpen(true)}
          className="w-full flex items-center space-x-2.5 p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-left group"
          title="Click to edit coach profile details"
        >
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs shadow-2xs group-hover:scale-105 transition-transform shrink-0"
            style={{ backgroundColor: theme.primaryColor, color: theme.accentColor }}
          >
            {coachProfile.initials || 'MF'}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-bold text-slate-900 dark:text-white truncate group-hover:underline">
              {coachProfile.name || 'SEM Coach'}
            </div>
            <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate flex items-center gap-1">
              <span>{coachProfile.role || 'SEM Coach'}</span>
              <span>•</span>
              <span className="text-emerald-700 dark:text-emerald-400 font-medium">Click to Edit</span>
            </div>
          </div>
        </button>
      </div>
    </aside>
  );
};
