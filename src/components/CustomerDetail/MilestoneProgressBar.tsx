import React from 'react';
import { ProgramElement, MeetingLog } from '../../types';
import { useApp } from '../../context/AppContext';
import {
  CheckCircle2,
  Calendar,
  Clock,
  Sparkles,
  Award,
  Video,
  AlertCircle,
  TrendingUp,
  Pencil,
} from 'lucide-react';
import { formatDisplayDate } from '../../utils/dateAndPhoneUtils';

interface MilestoneProgressBarProps {
  programElements: ProgramElement[];
  meetings: MeetingLog[];
  programName: string;
  onNavigateToTab?: (tab: 'meetings') => void;
  /** Opens the milestone editing window; with an id, opens that milestone's edit form. */
  onEditMilestones?: (elementId?: string) => void;
}

export const MilestoneProgressBar: React.FC<MilestoneProgressBarProps> = ({
  programElements,
  meetings,
  programName,
  onNavigateToTab,
  onEditMilestones,
}) => {
  const { theme } = useApp();

  // 1. Mandatory Program Milestones / Workshops
  const mandatoryElements = programElements
    .filter(pe => pe.isMandatory)
    .sort((a, b) => a.order - b.order);

  const totalMandatoryMilestones = mandatoryElements.length;
  const completedMandatoryMilestones = mandatoryElements.filter(pe => pe.status === 'completed').length;
  const inProgressMandatoryMilestones = mandatoryElements.filter(pe => pe.status === 'in_progress').length;

  // 2. Mandatory Coaching Meetings
  const coachingMeetings = meetings.filter(
    m => m.type === 'monthly_coaching' || m.type === 'sponsor_review' || m.type === 'energy_team'
  );
  const totalMeetingsLogged = meetings.length;

  // 3. Combined Progress Score
  const milestoneScore = totalMandatoryMilestones > 0
    ? (completedMandatoryMilestones / totalMandatoryMilestones) * 100
    : 0;

  // Next upcoming or active mandatory milestone
  const currentOrNextMilestone =
    mandatoryElements.find(pe => pe.status === 'in_progress') ||
    mandatoryElements.find(pe => pe.status === 'upcoming') ||
    null;

  const isComplete = totalMandatoryMilestones > 0 && completedMandatoryMilestones === totalMandatoryMilestones;

  // Check style presentation preference
  const isContrastMode = theme.timelineStyle === 'contrast';
  const isSubtleMode = theme.timelineStyle === 'subtle';

  return (
    <div
      className={`rounded-xl p-4 sm:p-5 shadow-xs border transition-colors duration-200 ${
        isContrastMode
          ? 'text-white border-slate-800 shadow-md'
          : isSubtleMode
          ? 'bg-slate-50/90 dark:bg-slate-900/90 text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-800'
          : 'bg-surface dark:bg-slate-900 text-slate-800 dark:text-slate-100 border-slate-200/90 dark:border-slate-800'
      }`}
      style={isContrastMode ? { backgroundColor: theme.primaryColor } : undefined}
    >
      {/* Top Header Row */}
      <div
        className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b ${
          isContrastMode
            ? 'border-white/10'
            : 'border-slate-100 dark:border-slate-800/80'
        }`}
      >
        <div className="flex items-center space-x-3">
          <div
            className="w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 transition-colors shadow-2xs"
            style={{
              backgroundColor: isContrastMode ? `${theme.accentColor}25` : `${theme.accentColor}15`,
              borderColor: `${theme.accentColor}40`,
              color: theme.accentColor,
            }}
          >
            {isComplete ? <Award className="w-5 h-5" /> : <TrendingUp className="w-5 h-5" />}
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2
                className={`text-sm font-bold tracking-tight ${
                  isContrastMode ? 'text-white' : 'text-slate-900 dark:text-white'
                }`}
              >
                Mandatory Milestones & Curriculum Completion
              </h2>
              <span
                className="text-[10px] font-semibold px-2 py-0.5 rounded-full border transition-colors"
                style={{
                  backgroundColor: `${theme.accentColor}18`,
                  color: isContrastMode || theme.mode === 'dark' ? theme.accentColor : '#78350f',
                  borderColor: `${theme.accentColor}35`,
                }}
              >
                {programName} Track
              </span>
            </div>
            <p
              className={`text-xs mt-0.5 ${
                isContrastMode ? 'text-slate-300' : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              Tracks required cohort workshops, technical deliverables, and active coaching engagements
            </p>
          </div>
        </div>

        {/* Score & Counter Badge */}
        <div className="flex items-center space-x-4 self-start sm:self-auto">
          <div className="text-right">
            <div
              className={`text-[10px] uppercase font-bold tracking-wider ${
                isContrastMode ? 'text-slate-300' : 'text-slate-400 dark:text-slate-500'
              }`}
            >
              Curriculum Progress
            </div>
            <div
              className="text-lg font-black leading-tight"
              style={{ color: theme.accentColor }}
            >
              {Math.round(milestoneScore)}%
            </div>
          </div>
          <div
            className={`px-3 py-1.5 rounded-lg border text-right transition-colors ${
              isContrastMode
                ? 'bg-black/30 border-white/10 text-white'
                : 'bg-slate-50 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700/80 text-slate-800 dark:text-white'
            }`}
          >
            <div className="text-xs font-bold">
              {completedMandatoryMilestones}{' '}
              <span
                className={
                  isContrastMode ? 'text-slate-400 font-normal' : 'text-slate-400 dark:text-slate-500 font-normal'
                }
              >
                of
              </span>{' '}
              {totalMandatoryMilestones}
            </div>
            <div
              className={`text-[10px] ${
                isContrastMode ? 'text-slate-400' : 'text-slate-400 dark:text-slate-500'
              }`}
            >
              Milestones Done
            </div>
          </div>
        </div>
      </div>

      {/* Main Continuous Progress Bar */}
      <div className="mt-4 space-y-2">
        <div
          className={`w-full rounded-full h-3 p-0.5 overflow-hidden border relative ${
            isContrastMode
              ? 'bg-black/30 border-white/10'
              : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700/70'
          }`}
        >
          <div
            className="h-full rounded-full transition-all duration-500 shadow-2xs"
            style={{
              width: `${Math.min(100, Math.max(3, milestoneScore))}%`,
              backgroundColor: isComplete ? '#10b981' : theme.accentColor,
            }}
          />
        </div>

        {/* Visual Segment Markers / Stepper */}
        {totalMandatoryMilestones > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 pt-2">
            {mandatoryElements.map((el, idx) => {
              const isDone = el.status === 'completed';
              const isInProgress = el.status === 'in_progress';
              const isDelayed = el.status === 'delayed';

              let cardStyle = isContrastMode
                ? 'bg-surface/5 text-slate-300 border-white/10 hover:bg-surface/10'
                : 'bg-surface dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700/80 hover:border-slate-300 dark:hover:border-slate-600';
              let iconNode = <span className="w-2 h-2 rounded-full bg-slate-300 dark:bg-slate-600" />;

              if (isDone) {
                cardStyle = isContrastMode
                  ? 'bg-emerald-950/40 text-emerald-300 border-emerald-500/40'
                  : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 border-emerald-300 dark:border-emerald-700/50';
                iconNode = <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />;
              } else if (isInProgress) {
                cardStyle = isContrastMode
                  ? 'border-white/40 ring-1'
                  : 'ring-1 border-slate-300 dark:border-slate-600';
                iconNode = <Clock className="w-3.5 h-3.5 animate-pulse" style={{ color: theme.accentColor }} />;
              } else if (isDelayed) {
                cardStyle = isContrastMode
                  ? 'bg-rose-950/40 text-rose-300 border-rose-500/40'
                  : 'bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200 border-rose-300 dark:border-rose-700/50';
                iconNode = <AlertCircle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />;
              }

              return (
                <div
                  key={el.id}
                  onClick={() => onEditMilestones?.(el.id)}
                  style={
                    isInProgress
                      ? {
                          backgroundColor: `${theme.accentColor}14`,
                          borderColor: theme.accentColor,
                          boxShadow: `0 0 0 1px ${theme.accentColor}40`,
                        }
                      : undefined
                  }
                  className={`p-2 rounded-lg border text-left cursor-pointer transition-all hover:scale-[1.02] flex flex-col justify-between ${cardStyle}`}
                  title={`${el.name} (${el.status}) - click to edit`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span
                      className={`text-[10px] font-black uppercase tracking-wider ${
                        isContrastMode ? 'text-slate-400' : 'text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      Step {idx + 1}
                    </span>
                    {iconNode}
                  </div>
                  <div
                    className={`text-[11px] font-semibold leading-tight line-clamp-2 ${
                      isContrastMode ? 'text-white' : 'text-slate-900 dark:text-white'
                    }`}
                  >
                    {el.name}
                  </div>
                  <div
                    className={`text-[9px] mt-1.5 flex items-center justify-between pt-1 border-t ${
                      isContrastMode
                        ? 'text-slate-400 border-white/10'
                        : 'text-slate-400 dark:text-slate-500 border-slate-100 dark:border-slate-700/50'
                    }`}
                  >
                    <span className="capitalize">{el.type.replace('_', ' ')}</span>
                    <span
                      className={`font-mono ${
                        isContrastMode ? 'text-slate-300' : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {formatDisplayDate(el.dateOrRange)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Dynamic Summary Strip: Next Milestone & Coaching Meetings Status */}
      <div
        className={`mt-4 pt-3 border-t flex flex-wrap items-center justify-between gap-3 text-xs ${
          isContrastMode
            ? 'border-white/10 text-slate-300'
            : 'border-slate-100 dark:border-slate-800/80 text-slate-600 dark:text-slate-300'
        }`}
      >
        <div className="flex items-center space-x-2 min-w-0">
          <Sparkles className="w-4 h-4 shrink-0" style={{ color: theme.accentColor }} />
          {currentOrNextMilestone ? (
            <div className="truncate">
              <span className={isContrastMode ? 'text-slate-400' : 'text-slate-500 dark:text-slate-400'}>
                Current Focus:{' '}
              </span>
              <strong className={isContrastMode ? 'text-white' : 'text-slate-900 dark:text-white'}>
                {currentOrNextMilestone.name}
              </strong>
              <span
                className={`ml-1.5 ${
                  isContrastMode ? 'text-slate-400' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                (
                {currentOrNextMilestone.status === 'in_progress'
                  ? 'Active / In Progress'
                  : `Target: ${formatDisplayDate(currentOrNextMilestone.dateOrRange)}`}
                )
              </span>
            </div>
          ) : (
            <span className="text-emerald-500 font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> All required cohort curriculum milestones achieved!
            </span>
          )}
        </div>

        {/* Meeting & Coaching Stats Action */}
        <div className="flex items-center space-x-3 shrink-0">
          <button
            onClick={() => onNavigateToTab?.('meetings')}
            className={`flex items-center space-x-1.5 px-2.5 py-1 rounded-lg transition-colors border ${
              isContrastMode
                ? 'bg-surface/10 hover:bg-surface/15 text-white border-white/10'
                : 'bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
            }`}
          >
            <Video className="w-3.5 h-3.5 text-blue-500 dark:text-blue-400" />
            <span className="text-[11px] font-semibold">
              {totalMeetingsLogged} Coaching Meetings Logged
            </span>
          </button>

          <button
            type="button"
            onClick={() => onEditMilestones?.()}
            style={{ backgroundColor: theme.primaryColor, color: '#ffffff' }}
            className="flex items-center gap-1.5 px-3 py-1 text-[11px] font-semibold transition-opacity hover:opacity-90"
          >
            <Pencil className="w-3.5 h-3.5" style={{ color: theme.accentColor }} />
            <span>Edit Milestones</span>
          </button>
        </div>
      </div>
    </div>
  );
};
