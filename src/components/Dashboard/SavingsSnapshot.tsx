import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  Zap,
  Flame,
  BarChart3,
  Globe,
  Leaf,
  CheckCircle2,
} from 'lucide-react';

export const SavingsSnapshot: React.FC = () => {
  const { getGlobalSavingsStats, theme } = useApp();
  const stats = getGlobalSavingsStats();

  const totalMMBtuGoal = Math.round(stats.totalKwhGoal * 0.003412 + stats.totalThermsGoal * 0.1);
  const totalMMBtuProjected = Math.round(
    stats.totalEstimatedKwh * 0.003412 + stats.totalEstimatedTherms * 0.1
  );
  const mmbtuPercent = totalMMBtuGoal > 0 ? Math.round((totalMMBtuProjected / totalMMBtuGoal) * 100) : 0;

  const co2AvoidedMT = Math.round(
    stats.totalEstimatedKwh * 0.000709 + stats.totalEstimatedTherms * 0.0053
  );

  return (
    <div className="bg-surface dark:bg-surface border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm transition-colors">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 gap-3">
        <div>
          <div className="flex items-center space-x-2">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center shadow-xs transition-colors shrink-0"
              style={{ backgroundColor: theme.primaryColor, color: theme.accentColor }}
            >
              <BarChart3 className="w-4 h-4" />
            </div>
            <h2 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
              Cohort Portfolio Savings Snapshot
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Aggregated performance tracking across all {stats.activeCustomers} enrolled industrial sites
          </p>
        </div>

        <div className="flex items-center space-x-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-700 dark:text-slate-300">
          <Leaf className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span>
            <strong className="text-slate-900 dark:text-white">{co2AvoidedMT.toLocaleString()} MT</strong> CO₂e Emissions Avoided
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-5">
        {/* Electric Savings Card */}
        <div className="bg-slate-50/70 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4.5">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-2">
              <div
                className="p-1.5 rounded-lg"
                style={{ backgroundColor: `${theme.accentColor}20`, color: theme.accentColor }}
              >
                <Zap className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Electricity (kWh)
              </span>
            </div>
            <span
              className="text-xs font-extrabold px-2.5 py-0.5 rounded-full border"
              style={{
                backgroundColor: `${theme.accentColor}15`,
                color: theme.mode === 'dark' ? theme.accentColor : '#b45309',
                borderColor: `${theme.accentColor}30`,
              }}
            >
              {stats.overallKwhGoalPercent}% of Goal
            </span>
          </div>

          <div className="mt-3">
            <div className="flex items-baseline justify-between">
              <div>
                <span className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                  {(stats.totalEstimatedKwh / 1000000).toFixed(2)}M
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400 ml-1">kWh projected</span>
              </div>
              <div className="text-right text-xs text-slate-500 dark:text-slate-400">
                Goal: <strong className="text-slate-800 dark:text-slate-200">{(stats.totalKwhGoal / 1000000).toFixed(2)}M kWh</strong>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-2 mt-2.5 overflow-hidden">
              <div
                className="h-2 rounded-full transition-all duration-500"
                style={{
                  width: `${Math.min(100, stats.overallKwhGoalPercent)}%`,
                  backgroundColor: theme.accentColor,
                }}
              />
            </div>

            <div className="grid grid-cols-2 gap-2 mt-3.5 pt-3 border-t border-slate-200 dark:border-slate-800 text-xs">
              <div>
                <div className="text-slate-500 dark:text-slate-400 text-[11px]">Weighted Pipeline:</div>
                <div className="font-bold text-slate-800 dark:text-slate-200">
                  {(stats.totalWeightedKwh / 1000000).toFixed(2)}M kWh
                </div>
              </div>
              <div className="text-right">
                <div className="text-slate-500 dark:text-slate-400 text-[11px]">Verified Savings:</div>
                <div className="font-bold text-slate-900 dark:text-white flex items-center justify-end gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 inline" />
                  {(stats.totalVerifiedKwh / 1000000).toFixed(2)}M kWh
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Natural Gas Savings Card */}
        <div className="bg-slate-50/70 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4.5">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-2">
              <div className="p-1.5 bg-orange-100 dark:bg-orange-950/60 rounded-lg text-orange-700 dark:text-orange-400">
                <Flame className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Natural Gas (Therms)
              </span>
            </div>
            <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-orange-100 dark:bg-orange-950/50 text-orange-900 dark:text-orange-300 border border-orange-200 dark:border-orange-800">
              {stats.overallThermsGoalPercent}% of Goal
            </span>
          </div>

          <div className="mt-3">
            <div className="flex items-baseline justify-between">
              <div>
                <span className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                  {stats.totalEstimatedTherms.toLocaleString()}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400 ml-1">therms projected</span>
              </div>
              <div className="text-right text-xs text-slate-500 dark:text-slate-400">
                Goal: <strong className="text-slate-800 dark:text-slate-200">{stats.totalThermsGoal.toLocaleString()} th</strong>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-2 mt-2.5 overflow-hidden">
              <div
                className="bg-orange-400 h-2 rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, stats.overallThermsGoalPercent)}%` }}
              />
            </div>

            <div className="grid grid-cols-2 gap-2 mt-3.5 pt-3 border-t border-slate-200 dark:border-slate-800 text-xs">
              <div>
                <div className="text-slate-500 dark:text-slate-400 text-[11px]">Weighted Pipeline:</div>
                <div className="font-bold text-slate-800 dark:text-slate-200">
                  {stats.totalWeightedTherms.toLocaleString()} th
                </div>
              </div>
              <div className="text-right">
                <div className="text-slate-500 dark:text-slate-400 text-[11px]">Verified Savings:</div>
                <div className="font-bold text-slate-900 dark:text-white flex items-center justify-end gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 inline" />
                  {stats.totalVerifiedTherms.toLocaleString()} th
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Combined Source MMBtu Card */}
        <div className="bg-slate-50/70 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4.5">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-2">
              <div className="p-1.5 bg-blue-100 dark:bg-blue-950/60 rounded-lg text-blue-700 dark:text-blue-400">
                <Globe className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Combined Source (MMBtu)
              </span>
            </div>
            <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950/50 text-blue-900 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
              {mmbtuPercent}% of Goal
            </span>
          </div>

          <div className="mt-3">
            <div className="flex items-baseline justify-between">
              <div>
                <span className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                  {totalMMBtuProjected.toLocaleString()}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400 ml-1">MMBtu saved</span>
              </div>
              <div className="text-right text-xs text-slate-500 dark:text-slate-400">
                Goal: <strong className="text-slate-800 dark:text-slate-200">{totalMMBtuGoal.toLocaleString()} MMBtu</strong>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-2 mt-2.5 overflow-hidden">
              <div
                className="bg-blue-500 h-2 rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, mmbtuPercent)}%` }}
              />
            </div>

            <div className="grid grid-cols-2 gap-2 mt-3.5 pt-3 border-t border-slate-200 dark:border-slate-800 text-xs">
              <div>
                <div className="text-slate-500 dark:text-slate-400 text-[11px]">Electric Baseload:</div>
                <div className="font-bold text-slate-800 dark:text-slate-200">
                  {(stats.totalKwhBaseload / 1000000).toFixed(1)}M kWh
                </div>
              </div>
              <div className="text-right">
                <div className="text-slate-500 dark:text-slate-400 text-[11px]">Gas Baseload:</div>
                <div className="font-bold text-slate-800 dark:text-slate-200">
                  {stats.totalThermsBaseload.toLocaleString()} th
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
