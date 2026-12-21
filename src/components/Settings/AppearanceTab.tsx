import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { THEME_PRESETS, ThemePresetOption } from '../../data/defaultData';
import { getTrackPalette } from '../../utils/trackColors';
import { PRIMARY_PROGRAM_TRACKS } from '../../utils/customerGrouping';
import { ThemePreset, TimelineStyle, ThemeMode } from '../../types';
import {
  Palette,
  Check,
  RotateCcw,
  Sparkles,
  Sliders,
  CheckCircle2,
  Clock,
  TrendingUp,
  Award,
  Zap,
  Layout,
  Layers,
  ArrowRight,
  Eye,
  Sun,
  Moon,
  Laptop,
} from 'lucide-react';

export const AppearanceTab: React.FC = () => {
  const { theme, updateTheme, setThemePreset, resetThemeToDefault, toggleThemeMode, setThemeMode } = useApp();
  const [showSavedToast, setShowSavedToast] = useState(false);

  const handleModeChange = (mode: ThemeMode) => {
    setThemeMode(mode);
    triggerSavedFeedback();
  };

  const handlePresetSelect = (presetId: ThemePreset) => {
    setThemePreset(presetId);
    triggerSavedFeedback();
  };

  const handleCustomPrimary = (hex: string) => {
    updateTheme({
      preset: 'custom',
      primaryColor: hex,
    });
    triggerSavedFeedback();
  };

  const handleCustomAccent = (hex: string) => {
    updateTheme({
      preset: 'custom',
      accentColor: hex,
    });
    triggerSavedFeedback();
  };

  const handleTimelineStyleSelect = (style: TimelineStyle) => {
    updateTheme({ timelineStyle: style });
    triggerSavedFeedback();
  };

  const triggerSavedFeedback = () => {
    setShowSavedToast(true);
    setTimeout(() => setShowSavedToast(false), 2200);
  };

  const activePreset = THEME_PRESETS.find(p => p.id === theme.preset);

  return (
    <div className="space-y-8 animate-fadeIn text-slate-800 dark:text-slate-100">
      {/* Top Banner & Introduction */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 gap-3">
        <div>
          <div className="flex items-center space-x-2">
            <div
              className="p-1.5 rounded-lg text-white shadow-2xs transition-colors"
              style={{ backgroundColor: theme.primaryColor }}
            >
              <Palette className="w-4 h-4" style={{ color: theme.accentColor }} />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Look & Feel Appearance Settings
            </h3>
            {showSavedToast && (
              <span className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-2 py-0.5 rounded-full animate-fadeIn flex items-center gap-1">
                <Check className="w-3 h-3 stroke-[3]" />
                Auto-saved
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Personalize your SEM coaching workspace: switch between Light & Dark mode, choose calibrated industrial palettes, or tune custom brand hex colors.
          </p>
        </div>

        <button
          onClick={resetThemeToDefault}
          className="self-start sm:self-auto flex items-center space-x-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-surface dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors shadow-2xs"
        >
          <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
          <span>Reset Default Colors</span>
        </button>
      </div>

      {/* 1. Dark vs Light Mode Toggle Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              {theme.mode === 'dark' ? (
                <Moon className="w-4 h-4 text-blue-400" />
              ) : (
                <Sun className="w-4 h-4 text-amber-500" />
              )}
              Display Mode: Light vs Dark Theme
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Toggle between high-contrast daylight cards and low-eyestrain midnight slate. Works harmoniously with all color presets and custom palettes.
            </p>
          </div>
          <div className="flex items-center space-x-1 text-xs font-bold px-2.5 py-1 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
            <span>Active:</span>
            <span className="capitalize font-extrabold" style={{ color: theme.accentColor }}>
              {theme.mode} Mode
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Light Mode Card */}
          <div
            onClick={() => handleModeChange('light')}
            className={`relative rounded-2xl p-4.5 border-2 cursor-pointer transition-all flex flex-col justify-between ${
              theme.mode === 'light'
                ? 'bg-surface border-amber-500 shadow-md ring-2 ring-amber-500/20'
                : 'bg-surface/80 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 opacity-80 hover:opacity-100'
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-2.5">
                  <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 shadow-2xs">
                    <Sun className="w-5 h-5" />
                  </div>
                  <div>
                    <h5 className="text-sm font-bold text-slate-900">
                      Light Mode
                    </h5>
                    <span className="text-[10px] text-slate-500 font-medium">
                      Crisp daylight presentation
                    </span>
                  </div>
                </div>

                {theme.mode === 'light' ? (
                  <span className="w-6 h-6 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center font-bold shadow-xs">
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  </span>
                ) : (
                  <span className="w-5 h-5 rounded-full border-2 border-slate-300 dark:border-slate-600" />
                )}
              </div>

              <p className="text-xs text-slate-600 mb-3 leading-relaxed">
                Clean white cards, slate borders, and vibrant accents. Ideal for bright offices, video conference presentations, and executive summaries.
              </p>
            </div>

            {/* Visual Micro Preview for Light Mode */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 space-y-2 text-[11px] text-slate-800">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-1.5">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: theme.primaryColor }}
                  />
                  <span className="font-bold text-slate-900">Acme Foundry SEM</span>
                </div>
                <span
                  className="text-[10px] font-bold px-1.5 py-0.2 rounded"
                  style={{ backgroundColor: `${theme.accentColor}25`, color: theme.primaryColor }}
                >
                  Active Site
                </span>
              </div>
              <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{ width: '68%', backgroundColor: theme.accentColor }}
                />
              </div>
            </div>
          </div>

          {/* Dark Mode Card */}
          <div
            onClick={() => handleModeChange('dark')}
            className={`relative rounded-2xl p-4.5 border-2 cursor-pointer transition-all flex flex-col justify-between ${
              theme.mode === 'dark'
                ? 'bg-surface border-blue-500 shadow-md ring-2 ring-blue-500/20'
                : 'bg-surface/80 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 opacity-80 hover:opacity-100'
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-2.5">
                  <div className="w-9 h-9 rounded-xl bg-blue-950/70 border border-blue-800 flex items-center justify-center text-blue-400 shadow-2xs">
                    <Moon className="w-5 h-5" />
                  </div>
                  <div>
                    <h5 className="text-sm font-bold text-slate-900 dark:text-white">
                      Dark Mode
                    </h5>
                    <span className="text-[10px] text-slate-400 font-medium">
                      Low-eyestrain midnight slate
                    </span>
                  </div>
                </div>

                {theme.mode === 'dark' ? (
                  <span className="w-6 h-6 rounded-full bg-blue-500 text-white flex items-center justify-center font-bold shadow-xs">
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  </span>
                ) : (
                  <span className="w-5 h-5 rounded-full border-2 border-slate-300 dark:border-slate-600" />
                )}
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400 mb-3 leading-relaxed">
                Deep midnight slate surfaces, subdued borders, and luminous highlights. Designed for plant floor walkthroughs, night shifts, and reduced glare.
              </p>
            </div>

            {/* Visual Micro Preview for Dark Mode */}
            <div className="rounded-xl border border-slate-800 bg-[var(--page-bg)] p-2.5 space-y-2 text-[11px] text-slate-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-1.5">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: theme.accentColor }}
                  />
                  <span className="font-bold text-white">Acme Foundry SEM</span>
                </div>
                <span
                  className="text-[10px] font-bold px-1.5 py-0.2 rounded"
                  style={{ backgroundColor: `${theme.accentColor}30`, color: theme.accentColor }}
                >
                  Active Site
                </span>
              </div>
              <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{ width: '68%', backgroundColor: theme.accentColor }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Preset Palettes Grid */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-500" />
              Standard Industrial & Enterprise Palettes
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Select a calibrated palette that dynamically applies across your top navigation, sidebar, milestone timeline, buttons, and site dashboards.
            </p>
          </div>
          {theme.preset === 'custom' && (
            <span className="text-xs font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-full border border-slate-200 dark:border-slate-700">
              Custom Theme Active
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {THEME_PRESETS.map((preset: ThemePresetOption) => {
            const isSelected = theme.preset === preset.id;

            return (
              <div
                key={preset.id}
                onClick={() => handlePresetSelect(preset.id)}
                className={`relative rounded-xl p-4 border cursor-pointer transition-all hover:scale-[1.01] flex flex-col justify-between ${
                  isSelected
                    ? 'bg-slate-50/80 dark:bg-slate-800/80 border-slate-900 dark:border-white shadow-sm ring-2 ring-slate-900/10 dark:ring-white/10'
                    : 'bg-surface dark:bg-slate-900/70 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-2xs'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      {/* Color dots preview */}
                      <div className="flex items-center -space-x-1">
                        <span
                          className="w-5 h-5 rounded-full border-2 border-white dark:border-slate-900 shadow-2xs"
                          style={{ backgroundColor: preset.primaryColor }}
                          title={`Primary: ${preset.primaryColor}`}
                        />
                        <span
                          className="w-5 h-5 rounded-full border-2 border-white dark:border-slate-900 shadow-2xs"
                          style={{ backgroundColor: preset.accentColor }}
                          title={`Accent: ${preset.accentColor}`}
                        />
                      </div>
                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                        {preset.name}
                      </span>
                    </div>

                    {isSelected ? (
                      <span className="w-5 h-5 rounded-full bg-slate-900 dark:bg-surface text-white dark:text-slate-900 flex items-center justify-center shrink-0">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </span>
                    ) : (
                      <span className="w-4 h-4 rounded-full border border-slate-300 dark:border-slate-700 shrink-0" />
                    )}
                  </div>

                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed mb-2">
                    {preset.description}
                  </p>

                  {/* Program track colors that come with this theme */}
                  <div className="flex flex-wrap items-center gap-1 mb-3" aria-label="Program track colors">
                    {PRIMARY_PROGRAM_TRACKS.map(track => (
                      <span
                        key={track}
                        className="track-badge border text-[9.5px] font-bold px-1.5 py-0.5 rounded-full flex items-center gap-1"
                        style={{ ['--track' as string]: getTrackPalette(preset.id)[track] } as React.CSSProperties}
                      >
                        <span className="w-1.5 h-1.5 rounded-full track-dot" />
                        {track}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Color swatches strip with preview tokens */}
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[10px]">
                  <div className="flex items-center space-x-1.5 font-mono text-slate-500 dark:text-slate-400">
                    <span
                      className="w-2.5 h-2.5 rounded-xs"
                      style={{ backgroundColor: preset.primaryColor }}
                    />
                    <span>{preset.primaryColor}</span>
                    <span className="text-slate-300 dark:text-slate-600">•</span>
                    <span
                      className="w-2.5 h-2.5 rounded-xs"
                      style={{ backgroundColor: preset.accentColor }}
                    />
                    <span>{preset.accentColor}</span>
                  </div>
                  <span className="font-semibold text-slate-600 dark:text-slate-300 bg-slate-100/80 dark:bg-slate-800 px-1.5 py-0.5 rounded">
                    {preset.accentLabel}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Custom Color Tuning */}
      <div className="bg-slate-50/70 dark:bg-slate-900/60 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex items-center space-x-2">
          <Sliders className="w-4 h-4 text-slate-700 dark:text-slate-300" />
          <h4 className="text-sm font-bold text-slate-900 dark:text-white">
            Custom Brand Color Picker
          </h4>
          <span className="text-[10px] text-slate-500 dark:text-slate-400 bg-surface dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2 py-0.5 rounded-full font-medium">
            Hex / Color Swatch
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Primary Color Picker */}
          <div className="bg-surface dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 rounded-xl p-4 space-y-2.5 shadow-2xs">
            <div className="flex items-center justify-between">
              <div>
                <label className="text-xs font-bold text-slate-900 dark:text-white block">
                  Primary Brand Color
                </label>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Headers, brand emblem, active menu buttons, and structural cards
                </p>
              </div>
              <div
                className="w-8 h-8 rounded-lg shadow-inner border border-slate-200 dark:border-slate-600 shrink-0"
                style={{ backgroundColor: theme.primaryColor }}
              />
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="color"
                value={theme.primaryColor}
                onChange={e => handleCustomPrimary(e.target.value)}
                className="w-10 h-9 p-0.5 rounded border border-slate-300 dark:border-slate-600 cursor-pointer bg-surface dark:bg-slate-700"
                title="Choose color"
              />
              <input
                type="text"
                value={theme.primaryColor}
                onChange={e => handleCustomPrimary(e.target.value)}
                placeholder="#0a192f"
                className="flex-1 bg-surface dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-1.5 text-xs font-mono font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:border-slate-800 dark:focus:border-slate-400"
              />
            </div>
          </div>

          {/* Accent Color Picker */}
          <div className="bg-surface dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 rounded-xl p-4 space-y-2.5 shadow-2xs">
            <div className="flex items-center justify-between">
              <div>
                <label className="text-xs font-bold text-slate-900 dark:text-white block">
                  Accent Highlight Color
                </label>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Milestone progress bars, action icons, notification dots, and badges
                </p>
              </div>
              <div
                className="w-8 h-8 rounded-lg shadow-inner border border-slate-200 dark:border-slate-600 shrink-0"
                style={{ backgroundColor: theme.accentColor }}
              />
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="color"
                value={theme.accentColor}
                onChange={e => handleCustomAccent(e.target.value)}
                className="w-10 h-9 p-0.5 rounded border border-slate-300 dark:border-slate-600 cursor-pointer bg-surface dark:bg-slate-700"
                title="Choose color"
              />
              <input
                type="text"
                value={theme.accentColor}
                onChange={e => handleCustomAccent(e.target.value)}
                placeholder="#f59e0b"
                className="flex-1 bg-surface dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-1.5 text-xs font-mono font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:border-slate-800 dark:focus:border-slate-400"
              />
            </div>
          </div>
        </div>
      </div>

      {/* 4. Milestone Completion Timeline Style Setting */}
      <div className="space-y-3">
        <div>
          <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
            <Layout className="w-4 h-4 text-slate-700 dark:text-slate-300" />
            Milestone Completion Timeline Presentation Style
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Configure how the milestone progress timeline displays at the top of customer site faceplates.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* Light Enterprise Card (Recommended) */}
          <div
            onClick={() => handleTimelineStyleSelect('light')}
            className={`p-4 rounded-xl border cursor-pointer transition-all flex flex-col justify-between ${
              theme.timelineStyle === 'light'
                ? 'bg-surface dark:bg-slate-800 border-slate-900 dark:border-white shadow-sm ring-2 ring-slate-900/10 dark:ring-white/10'
                : 'bg-surface dark:bg-slate-900/70 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-2xs'
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-bold text-slate-900 dark:text-white">
                  Clean White Card (Recommended)
                </span>
                {theme.timelineStyle === 'light' ? (
                  <span className="w-4 h-4 rounded-full bg-slate-900 dark:bg-surface text-white dark:text-slate-900 flex items-center justify-center">
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </span>
                ) : (
                  <span className="w-3.5 h-3.5 rounded-full border border-slate-300 dark:border-slate-700" />
                )}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed mb-3">
                Seamlessly matches the white card styling of the customer faceplate, tabs, and rest of the app.
              </p>
            </div>

            {/* Mini preview */}
            <div className="bg-slate-50 dark:bg-slate-950/60 p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-[10px]">
              <div className="flex justify-between font-bold text-slate-700 dark:text-slate-300 mb-1">
                <span>Progress: 75%</span>
                <span style={{ color: theme.accentColor }}>3 of 4 Done</span>
              </div>
              <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{ width: '75%', backgroundColor: theme.accentColor }}
                />
              </div>
            </div>
          </div>

          {/* Subtle Tint Card */}
          <div
            onClick={() => handleTimelineStyleSelect('subtle')}
            className={`p-4 rounded-xl border cursor-pointer transition-all flex flex-col justify-between ${
              theme.timelineStyle === 'subtle'
                ? 'bg-surface dark:bg-slate-800 border-slate-900 dark:border-white shadow-sm ring-2 ring-slate-900/10 dark:ring-white/10'
                : 'bg-surface dark:bg-slate-900/70 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-2xs'
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-bold text-slate-900 dark:text-white">
                  Soft Tinted Surface
                </span>
                {theme.timelineStyle === 'subtle' ? (
                  <span className="w-4 h-4 rounded-full bg-slate-900 dark:bg-surface text-white dark:text-slate-900 flex items-center justify-center">
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </span>
                ) : (
                  <span className="w-3.5 h-3.5 rounded-full border border-slate-300 dark:border-slate-700" />
                )}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed mb-3">
                Soft slate and tinted background with crisp outline for gentle visual hierarchy.
              </p>
            </div>

            {/* Mini preview */}
            <div className="bg-slate-100/90 dark:bg-slate-900 p-2 rounded-lg border border-slate-300/80 dark:border-slate-700 text-[10px]">
              <div className="flex justify-between font-bold text-slate-800 dark:text-slate-200 mb-1">
                <span>Progress: 75%</span>
                <span style={{ color: theme.accentColor }}>Active Focus</span>
              </div>
              <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{ width: '75%', backgroundColor: theme.accentColor }}
                />
              </div>
            </div>
          </div>

          {/* High-Contrast Hero Banner */}
          <div
            onClick={() => handleTimelineStyleSelect('contrast')}
            className={`p-4 rounded-xl border cursor-pointer transition-all flex flex-col justify-between ${
              theme.timelineStyle === 'contrast'
                ? 'bg-surface dark:bg-slate-800 border-slate-900 dark:border-white shadow-sm ring-2 ring-slate-900/10 dark:ring-white/10'
                : 'bg-surface dark:bg-slate-900/70 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-2xs'
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-bold text-slate-900 dark:text-white">
                  High-Contrast Branded Hero
                </span>
                {theme.timelineStyle === 'contrast' ? (
                  <span className="w-4 h-4 rounded-full bg-slate-900 dark:bg-surface text-white dark:text-slate-900 flex items-center justify-center">
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </span>
                ) : (
                  <span className="w-3.5 h-3.5 rounded-full border border-slate-300 dark:border-slate-700" />
                )}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed mb-3">
                Inverted dark header banner using your custom primary brand color as an authoritative backdrop.
              </p>
            </div>

            {/* Mini preview */}
            <div
              className="p-2 rounded-lg border text-[10px] text-white"
              style={{ backgroundColor: theme.primaryColor, borderColor: '#334155' }}
            >
              <div className="flex justify-between font-bold text-white mb-1">
                <span>Progress: 75%</span>
                <span style={{ color: theme.accentColor }}>3 of 4 Done</span>
              </div>
              <div className="w-full bg-slate-700/60 h-1.5 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{ width: '75%', backgroundColor: theme.accentColor }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 5. Live Interactive Preview Sandbox */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Eye className="w-4 h-4 text-slate-700 dark:text-slate-300" />
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              Live Workspace Preview Sandbox
            </h4>
            <span className="text-[10px] text-slate-500 dark:text-slate-400">
              Real-time reflection in {theme.mode.toUpperCase()} mode
            </span>
          </div>

          <button
            onClick={toggleThemeMode}
            className="flex items-center space-x-1.5 text-xs font-bold px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-surface dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 shadow-2xs"
          >
            {theme.mode === 'dark' ? (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-400" />
                <span>Switch to Light View</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-blue-500" />
                <span>Switch to Dark View</span>
              </>
            )}
          </button>
        </div>

        <div className="bg-slate-50/60 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
          {/* Milestone Timeline preview component */}
          <div
            className={`rounded-xl p-4 sm:p-5 border transition-all ${
              theme.timelineStyle === 'contrast'
                ? 'text-white border-slate-800 shadow-sm'
                : theme.timelineStyle === 'subtle'
                ? 'bg-slate-100/70 dark:bg-slate-800 text-slate-800 dark:text-slate-100 border-slate-300 dark:border-slate-700 shadow-2xs'
                : 'bg-surface dark:bg-slate-900 text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-800 shadow-xs'
            }`}
            style={
              theme.timelineStyle === 'contrast'
                ? { backgroundColor: theme.primaryColor }
                : undefined
            }
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200/50 dark:border-slate-800">
              <div className="flex items-center space-x-2.5">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs shadow-2xs"
                  style={{
                    backgroundColor: `${theme.accentColor}25`,
                    color: theme.accentColor,
                    borderColor: `${theme.accentColor}40`,
                    borderWidth: 1,
                  }}
                >
                  <TrendingUp className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-bold">
                      Mandatory Milestones & Curriculum Completion
                    </span>
                    <span
                      className="text-[10px] font-semibold px-2 py-0.5 rounded-full border"
                      style={{
                        backgroundColor: `${theme.accentColor}15`,
                        color: theme.timelineStyle === 'contrast' ? theme.accentColor : theme.accentColor,
                        borderColor: `${theme.accentColor}30`,
                      }}
                    >
                      Fall Continuous Track
                    </span>
                  </div>
                  <div className="text-[11px] opacity-70">
                    Cohort workshops, baseline deliverables, and coaching check-ins
                  </div>
                </div>
              </div>

              <div className="text-right">
                <div className="text-[10px] uppercase font-bold tracking-wider opacity-60">
                  Completion
                </div>
                <div className="text-base font-black" style={{ color: theme.accentColor }}>
                  75%
                </div>
              </div>
            </div>

            {/* Progress bar line */}
            <div className="mt-3 space-y-2">
              <div className="w-full bg-slate-200/70 dark:bg-slate-800 rounded-full h-2.5 overflow-hidden relative">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: '75%',
                    backgroundColor: theme.accentColor,
                  }}
                />
              </div>

              {/* Step cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-[11px]">
                <div className="p-2 rounded-lg border bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800">
                  <div className="flex justify-between items-center text-[10px] font-bold">
                    <span>STEP 1</span>
                    <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <div className="font-semibold truncate mt-0.5">Kickoff & Charter</div>
                </div>

                <div className="p-2 rounded-lg border bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800">
                  <div className="flex justify-between items-center text-[10px] font-bold">
                    <span>STEP 2</span>
                    <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <div className="font-semibold truncate mt-0.5">Treasure Hunt</div>
                </div>

                <div
                  className="p-2 rounded-lg border font-medium"
                  style={{
                    backgroundColor: `${theme.accentColor}15`,
                    borderColor: theme.accentColor,
                  }}
                >
                  <div className="flex justify-between items-center text-[10px] font-bold">
                    <span style={{ color: theme.accentColor }}>STEP 3 (ACTIVE)</span>
                    <Clock className="w-3 h-3 animate-pulse" style={{ color: theme.accentColor }} />
                  </div>
                  <div className="font-bold truncate mt-0.5">Energy Model True-Up</div>
                </div>

                <div className="p-2 rounded-lg border bg-surface dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
                  <div className="flex justify-between items-center text-[10px] font-bold text-slate-400">
                    <span>STEP 4</span>
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-600" />
                  </div>
                  <div className="font-medium truncate mt-0.5">Sponsor Review</div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick buttons preview */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              className="text-white text-xs font-semibold px-3.5 py-2 rounded-xl flex items-center space-x-1.5 shadow-2xs hover:opacity-90 transition-opacity"
              style={{ backgroundColor: theme.primaryColor }}
            >
              <Zap className="w-3.5 h-3.5" style={{ color: theme.accentColor }} />
              <span>Primary Button Sample</span>
            </button>

            <button
              className="text-xs font-bold px-3.5 py-2 rounded-xl flex items-center space-x-1.5 border shadow-2xs"
              style={{
                backgroundColor: `${theme.accentColor}20`,
                borderColor: `${theme.accentColor}60`,
                color: theme.mode === 'dark' ? '#ffffff' : theme.primaryColor,
              }}
            >
              <span>Accent Highlight Button</span>
            </button>

            <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center space-x-1 pl-2">
              <span>Theme Applied:</span>
              <strong className="text-slate-800 dark:text-slate-200">
                {activePreset?.name || 'Custom Colors'} ({theme.mode} mode)
              </strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
