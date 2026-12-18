import React, { useState, useRef, useEffect } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  X,
  Check,
  RotateCcw,
} from 'lucide-react';
import {
  toDDMMYYYY,
  formatDisplayDate,
  parseDate,
} from '../../utils/dateAndPhoneUtils';
import { useApp } from '../../context/AppContext';

export interface DatePickerProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  required?: boolean;
  className?: string;
  disabled?: boolean;
  id?: string;
  name?: string;
  allowRange?: boolean;
}

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const DAY_NAMES = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export const DatePicker: React.FC<DatePickerProps> = ({
  value,
  onChange,
  placeholder = 'MM-DD-YYYY',
  required = false,
  className = '',
  disabled = false,
  id,
  name,
  allowRange = true,
}) => {
  const { theme } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Detect if current value is already a range
  const isExistingRange = Boolean(
    value && (value.includes(' to ') || value.includes(' - '))
  );

  const [isRangeNeeded, setIsRangeNeeded] = useState<boolean>(isExistingRange);

  // Range selection temp state
  const [rangeStart, setRangeStart] = useState<Date | null>(null);
  const [rangeEnd, setRangeEnd] = useState<Date | null>(null);
  const [hoverDate, setHoverDate] = useState<Date | null>(null);

  // Calendar View month & year
  const initialDate = parseDate(
    value?.includes(' to ')
      ? value.split(' to ')[0]
      : value?.includes(' - ')
      ? value.split(' - ')[0]
      : value
  ) || new Date();

  const [viewYear, setViewYear] = useState<number>(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState<number>(initialDate.getMonth());

  // Direct typed text state for manual input flexibility
  const [typedInput, setTypedInput] = useState<string>(formatDisplayDate(value));

  // Sync typedInput when value prop changes externally
  useEffect(() => {
    const formatted = formatDisplayDate(value);
    setTypedInput(formatted);
    if (value && (value.includes(' to ') || value.includes(' - '))) {
      setIsRangeNeeded(true);
      const parts = value.includes(' to ') ? value.split(' to ') : value.split(' - ');
      setRangeStart(parseDate(parts[0]));
      setRangeEnd(parseDate(parts[1]));
    } else if (value) {
      const parsed = parseDate(value);
      if (parsed) {
        setRangeStart(parsed);
        setRangeEnd(null);
      }
    } else {
      setRangeStart(null);
      setRangeEnd(null);
    }
  }, [value]);

  // Click outside listener to close calendar popup
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  // Navigation handlers
  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear(prev => prev - 1);
    } else {
      setViewMonth(prev => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear(prev => prev + 1);
    } else {
      setViewMonth(prev => prev + 1);
    }
  };

  // Days in month calculation
  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (year: number, month: number) => {
    return new Date(year, month, 1).getDay();
  };

  const daysInCurrentMonth = getDaysInMonth(viewYear, viewMonth);
  const firstDayOfWeek = getFirstDayOfMonth(viewYear, viewMonth);
  const daysInPrevMonth = getDaysInMonth(
    viewMonth === 0 ? viewYear - 1 : viewYear,
    viewMonth === 0 ? 11 : viewMonth - 1
  );

  const isSameDay = (d1: Date | null, d2: Date | null) => {
    if (!d1 || !d2) return false;
    return (
      d1.getFullYear() === d2.getFullYear() &&
      d1.getMonth() === d2.getMonth() &&
      d1.getDate() === d2.getDate()
    );
  };

  const isDateBetween = (date: Date, start: Date | null, end: Date | null) => {
    if (!start || !end) return false;
    const time = date.getTime();
    const startTime = new Date(start.getFullYear(), start.getMonth(), start.getDate()).getTime();
    const endTime = new Date(end.getFullYear(), end.getMonth(), end.getDate()).getTime();
    const min = Math.min(startTime, endTime);
    const max = Math.max(startTime, endTime);
    return time >= min && time <= max;
  };

  // Date selection
  const handleSelectDate = (date: Date) => {
    if (!isRangeNeeded) {
      // Single Date Selection
      const formatted = toDDMMYYYY(date);
      setTypedInput(formatted);
      onChange(formatted);
      setRangeStart(date);
      setRangeEnd(null);
      setIsOpen(false);
    } else {
      // Date Range Selection
      if (!rangeStart || (rangeStart && rangeEnd)) {
        // Start new range selection
        setRangeStart(date);
        setRangeEnd(null);
      } else {
        // Complete range selection
        let finalStart = rangeStart;
        let finalEnd = date;
        if (date.getTime() < rangeStart.getTime()) {
          finalStart = date;
          finalEnd = rangeStart;
        }
        setRangeStart(finalStart);
        setRangeEnd(finalEnd);

        const formattedRange = `${toDDMMYYYY(finalStart)} to ${toDDMMYYYY(finalEnd)}`;
        setTypedInput(formattedRange);
        onChange(formattedRange);
      }
    }
  };

  const handleApplyRange = () => {
    if (rangeStart && rangeEnd) {
      const formattedRange = `${toDDMMYYYY(rangeStart)} to ${toDDMMYYYY(rangeEnd)}`;
      setTypedInput(formattedRange);
      onChange(formattedRange);
    } else if (rangeStart) {
      const formatted = toDDMMYYYY(rangeStart);
      setTypedInput(formatted);
      onChange(formatted);
    }
    setIsOpen(false);
  };

  const handleSelectToday = () => {
    const today = new Date();
    setViewYear(today.getFullYear());
    setViewMonth(today.getMonth());
    if (isRangeNeeded) {
      setRangeStart(today);
      setRangeEnd(today);
      const formattedRange = `${toDDMMYYYY(today)} to ${toDDMMYYYY(today)}`;
      setTypedInput(formattedRange);
      onChange(formattedRange);
    } else {
      const formatted = toDDMMYYYY(today);
      setTypedInput(formatted);
      onChange(formatted);
      setIsOpen(false);
    }
  };

  const handleClear = () => {
    setTypedInput('');
    setRangeStart(null);
    setRangeEnd(null);
    onChange('');
  };

  const handleToggleRangeCheckbox = (checked: boolean) => {
    setIsRangeNeeded(checked);
    if (!checked) {
      // Switching from range to single date
      if (rangeStart) {
        const formatted = toDDMMYYYY(rangeStart);
        setTypedInput(formatted);
        onChange(formatted);
        setRangeEnd(null);
      }
    } else {
      // Switching from single to range
      if (rangeStart) {
        setRangeEnd(null);
      }
    }
  };

  const handleManualInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    setTypedInput(raw);
    onChange(raw);
  };

  const handleManualInputBlur = () => {
    if (typedInput.trim()) {
      const formatted = formatDisplayDate(typedInput);
      setTypedInput(formatted);
      onChange(formatted);
    }
  };

  // Year options for fast dropdown jump
  const currentYear = new Date().getFullYear();
  const yearOptions = Array.from({ length: 16 }, (_, i) => currentYear - 4 + i);

  return (
    <div ref={containerRef} className="relative w-full">
      {/* Hidden input to ensure native form data submission if wrapped in <form> */}
      {name && <input type="hidden" name={name} value={typedInput} />}

      {/* Main Input Display */}
      <div className="relative flex items-center">
        <button
          type="button"
          disabled={disabled}
          onClick={() => setIsOpen(prev => !prev)}
          className="absolute left-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
          title="Open calendar picker"
          aria-label="Open calendar picker"
        >
          <CalendarIcon className="w-4 h-4" style={{ color: isOpen ? theme.accentColor : undefined }} />
        </button>

        <input
          id={id}
          type="text"
          value={typedInput}
          onChange={handleManualInputChange}
          onBlur={handleManualInputBlur}
          onClick={() => setIsOpen(true)}
          placeholder={isRangeNeeded ? 'MM-DD-YYYY to MM-DD-YYYY' : placeholder}
          required={required}
          disabled={disabled}
          className={`w-full bg-slate-50 dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 rounded-lg pl-9 pr-8 py-2 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:bg-surface dark:focus:bg-slate-800 text-xs sm:text-sm font-mono tracking-wide transition-all ${
            isOpen ? 'ring-2 ring-amber-500/30 border-amber-500' : ''
          } ${className}`}
        />

        {typedInput && !disabled && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute right-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded transition-colors"
            title="Clear date"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Calendar Picker Box Popover */}
      {isOpen && (
        <div
          className="absolute z-50 mt-1.5 left-0 w-80 sm:w-84 bg-surface dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl p-3.5 text-slate-900 dark:text-white text-xs animate-in fade-in zoom-in-95 duration-100"
          style={{ minWidth: '310px' }}
        >
          {/* Header Bar: Range Checkbox & Quick Format Info */}
          <div className="pb-2.5 mb-2.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            {allowRange ? (
              <label className="flex items-center space-x-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isRangeNeeded}
                  onChange={e => handleToggleRangeCheckbox(e.target.checked)}
                  className="w-3.5 h-3.5 rounded text-amber-600 focus:ring-amber-500 border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 cursor-pointer"
                />
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Date range needed
                </span>
              </label>
            ) : (
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Select Date (MM-DD-YYYY)
              </span>
            )}

            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
              MM-DD-YYYY
            </span>
          </div>

          {/* Range Selected Status Bar */}
          {isRangeNeeded && (
            <div className="mb-3 px-2.5 py-1.5 rounded-lg bg-amber-50/80 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800/80 flex items-center justify-between text-[11px]">
              <div>
                <span className="font-semibold text-amber-900 dark:text-amber-200">
                  {rangeStart && rangeEnd
                    ? `${toDDMMYYYY(rangeStart)} to ${toDDMMYYYY(rangeEnd)}`
                    : rangeStart
                    ? `Start: ${toDDMMYYYY(rangeStart)} (Pick end date)`
                    : 'Click start date, then end date'}
                </span>
              </div>
              {rangeStart && !rangeEnd && (
                <span className="text-[10px] text-amber-700 dark:text-amber-400 animate-pulse font-medium">
                  Selecting End...
                </span>
              )}
            </div>
          )}

          {/* Month / Year Header Navigation */}
          <div className="flex items-center justify-between mb-3 px-1">
            <div className="flex items-center space-x-1">
              <select
                value={viewMonth}
                onChange={e => setViewMonth(Number(e.target.value))}
                className="bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded px-2 py-1 text-xs font-semibold border-none focus:outline-none cursor-pointer"
              >
                {MONTH_NAMES.map((name, i) => (
                  <option key={name} value={i}>
                    {name}
                  </option>
                ))}
              </select>

              <select
                value={viewYear}
                onChange={e => setViewYear(Number(e.target.value))}
                className="bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded px-1.5 py-1 text-xs font-semibold border-none focus:outline-none cursor-pointer font-mono"
              >
                {yearOptions.map(y => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center space-x-1">
              <button
                type="button"
                onClick={handlePrevMonth}
                className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors"
                title="Previous month"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNextMonth}
                className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors"
                title="Next month"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Days of Week Header */}
          <div className="grid grid-cols-7 gap-1 text-center mb-1">
            {DAY_NAMES.map(day => (
              <div
                key={day}
                className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider py-0.5"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-1">
            {/* Previous Month Padded Days */}
            {Array.from({ length: firstDayOfWeek }).map((_, idx) => {
              const dayNum = daysInPrevMonth - firstDayOfWeek + idx + 1;
              const date = new Date(
                viewMonth === 0 ? viewYear - 1 : viewYear,
                viewMonth === 0 ? 11 : viewMonth - 1,
                dayNum
              );
              return (
                <button
                  key={`prev-${idx}`}
                  type="button"
                  onClick={() => handleSelectDate(date)}
                  className="h-8 text-center text-slate-300 dark:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-xs transition-colors flex items-center justify-center font-mono"
                >
                  {dayNum}
                </button>
              );
            })}

            {/* Current Month Days */}
            {Array.from({ length: daysInCurrentMonth }).map((_, idx) => {
              const dayNum = idx + 1;
              const date = new Date(viewYear, viewMonth, dayNum);
              const isToday = isSameDay(date, new Date());

              const isStart = isSameDay(date, rangeStart);
              const isEnd = isSameDay(date, rangeEnd);
              const inRange =
                isRangeNeeded &&
                isDateBetween(
                  date,
                  rangeStart,
                  rangeEnd || (rangeStart ? hoverDate : null)
                );

              const isSingleSelected = !isRangeNeeded && isStart;

              let cellClasses =
                'h-8 text-center text-xs font-mono rounded-lg transition-all flex items-center justify-center relative ';

              if (isStart || isEnd || isSingleSelected) {
                cellClasses += ' text-white font-bold shadow-xs z-10';
              } else if (inRange) {
                cellClasses +=
                  ' bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 font-semibold';
              } else {
                cellClasses +=
                  ' text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800';
              }

              return (
                <button
                  key={`day-${dayNum}`}
                  type="button"
                  onClick={() => handleSelectDate(date)}
                  onMouseEnter={() => {
                    if (isRangeNeeded && rangeStart && !rangeEnd) {
                      setHoverDate(date);
                    }
                  }}
                  style={
                    isStart || isEnd || isSingleSelected
                      ? { backgroundColor: theme.primaryColor }
                      : undefined
                  }
                  className={cellClasses}
                >
                  <span>{dayNum}</span>
                  {isToday && !isStart && !isEnd && !isSingleSelected && (
                    <span
                      className="w-1 h-1 rounded-full absolute bottom-1 bg-amber-500"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Footer Shortcuts & Action Buttons */}
          <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={handleSelectToday}
                className="text-slate-600 dark:text-slate-300 hover:text-amber-600 dark:hover:text-amber-400 font-semibold transition-colors flex items-center gap-1 text-[11px]"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Today</span>
              </button>

              <button
                type="button"
                onClick={handleClear}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors text-[11px]"
              >
                Clear
              </button>
            </div>

            <div className="flex items-center space-x-1.5">
              {isRangeNeeded && rangeStart && (
                <button
                  type="button"
                  onClick={handleApplyRange}
                  style={{ backgroundColor: theme.primaryColor }}
                  className="text-white hover:opacity-90 px-3 py-1 rounded-md font-bold text-[11px] shadow-2xs flex items-center gap-1"
                >
                  <Check className="w-3 h-3" style={{ color: theme.accentColor }} />
                  <span>Done</span>
                </button>
              )}
              {!isRangeNeeded && (
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 px-2.5 py-1 rounded-md font-semibold text-[11px]"
                >
                  Close
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
