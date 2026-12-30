import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Search,
  X,
  Building2,
  FolderKanban,
  Users,
  CheckSquare,
  MessageSquareText,
  Flag,
  Target,
  Lightbulb,
  CornerDownLeft,
} from 'lucide-react';
import { searchAll, highlightParts, SearchKind, SearchResult } from '../../utils/search';

/**
 * Whole-app search. Runs entirely in the browser over the loaded data (no AI, no network).
 * Searches customers, projects, tasks, meeting notes/agendas/action items, milestones,
 * contacts, personal goals and improvement initiatives. Type several words to narrow down; use "quotes" for an exact phrase.
 */

const KIND_META: Record<SearchKind, { label: string; plural: string; icon: React.ElementType }> = {
  customer: { label: 'Customer', plural: 'Customers', icon: Building2 },
  project: { label: 'Project', plural: 'Projects', icon: FolderKanban },
  task: { label: 'Task', plural: 'Tasks', icon: CheckSquare },
  meeting: { label: 'Meeting', plural: 'Meetings & notes', icon: MessageSquareText },
  milestone: { label: 'Milestone', plural: 'Milestones', icon: Flag },
  contact: { label: 'Contact', plural: 'Contacts', icon: Users },
  goal: { label: 'Goal', plural: 'Goals', icon: Target },
  initiative: { label: 'Initiative', plural: 'Initiatives', icon: Lightbulb },
};
const KIND_ORDER: SearchKind[] = ['customer', 'task', 'meeting', 'project', 'milestone', 'contact', 'goal', 'initiative'];

const Highlighted: React.FC<{ text: string; query: string }> = ({ text, query }) => (
  <>
    {highlightParts(text, query).map((p, i) =>
      p.match ? (
        <mark key={i} className="bg-mint/70 dark:bg-emerald-800/70 text-inherit rounded-sm px-0.5">
          {p.text}
        </mark>
      ) : (
        <React.Fragment key={i}>{p.text}</React.Fragment>
      )
    )}
  </>
);

export const GlobalSearchBar: React.FC = () => {
  const {
    customers,
    projects,
    tasks,
    meetings,
    programElements,
    teamMembers,
    internalDirectory,
    personalGoals,
    improvementInitiatives,
    navigateToCustomer,
    navigateToSettings,
    setCurrentView,
    setSelectedCustomerId,
  } = useApp();

  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState<'all' | SearchKind>('all');
  const [activeIndex, setActiveIndex] = useState(0);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Keyboard shortcut: "/" or Ctrl+K / Cmd+K opens search; Escape closes it
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isInput = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable;
      if ((e.key === '/' && !isInput) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) {
        e.preventDefault();
        setIsOpen(true);
        setTimeout(() => inputRef.current?.focus(), 30);
      } else if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
        inputRef.current?.blur();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  // Click outside closes
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const allResults = useMemo(
    () =>
      searchAll(
        { customers, projects, tasks, meetings, programElements, teamMembers, internalDirectory, personalGoals, improvementInitiatives },
        query,
        200
      ),
    [customers, projects, tasks, meetings, programElements, teamMembers, internalDirectory, personalGoals, improvementInitiatives, query]
  );

  const counts = useMemo(() => {
    const c = {} as Record<SearchKind, number>;
    for (const r of allResults) c[r.kind] = (c[r.kind] || 0) + 1;
    return c;
  }, [allResults]);

  const visible = (activeFilter === 'all' ? allResults : allResults.filter(r => r.kind === activeFilter)).slice(0, 50);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, activeFilter]);

  useEffect(() => {
    if (activeFilter !== 'all' && !counts[activeFilter]) setActiveFilter('all');
  }, [counts, activeFilter]);

  const close = () => {
    setIsOpen(false);
    setQuery('');
    inputRef.current?.blur();
  };

  const openResult = (r: SearchResult) => {
    switch (r.kind) {
      case 'customer':
        navigateToCustomer(r.id, 'projects');
        break;
      case 'project':
        navigateToCustomer(r.customerId!, 'projects');
        break;
      case 'task':
        navigateToCustomer(r.customerId!, 'tasks');
        break;
      case 'meeting':
        navigateToCustomer(r.customerId!, 'meetings');
        break;
      case 'milestone':
        navigateToCustomer(r.customerId!, 'milestones');
        break;
      case 'contact':
        if (r.customerId) navigateToCustomer(r.customerId, 'team');
        else navigateToSettings('directory');
        break;
      case 'goal':
        setSelectedCustomerId(null);
        setCurrentView('goals');
        break;
      case 'initiative':
        setSelectedCustomerId(null);
        setCurrentView('initiatives');
        break;
    }
    close();
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!visible.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex(i => Math.min(visible.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex(i => Math.max(0, i - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      openResult(visible[activeIndex] || visible[0]);
    }
  };

  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-index="${activeIndex}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex]);

  const hasQuery = query.trim().length > 0;

  return (
    <div ref={searchContainerRef} className="relative w-full max-w-xl">
      <div
        className={`relative flex items-center w-full rounded-full bg-slate-100/80 dark:bg-slate-800/80 transition-all duration-200 ${
          isOpen ? 'ring-2 ring-amber-400/50' : ''
        }`}
        style={{ boxShadow: 'var(--field-raised)' }}
      >
        <div className="pl-4 pr-2 flex items-center pointer-events-none">
          <Search className="w-4 h-4 text-slate-500 dark:text-slate-400" />
        </div>
        <input
          ref={inputRef}
          type="search"
          role="combobox"
          aria-expanded={isOpen && hasQuery}
          aria-controls="global-search-results"
          aria-label="Search everything"
          value={query}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleInputKeyDown}
          onChange={e => {
            setQuery(e.target.value);
            if (!isOpen) setIsOpen(true);
          }}
          placeholder="Search notes, tasks, meetings, contacts..."
          className="w-full py-2 text-xs text-slate-800 dark:text-slate-100 placeholder-slate-500 dark:placeholder-slate-500 bg-transparent focus:outline-none pr-10 font-medium [&::-webkit-search-cancel-button]:hidden"
          style={{ boxShadow: 'none' }}
        />
        <div className="pr-3 flex items-center">
          {query ? (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              className="p-1 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 rounded-full"
              title="Clear search"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          ) : (
            <kbd className="hidden sm:inline whitespace-nowrap text-[10px] text-slate-500 bg-surface border border-slate-200 dark:border-slate-700 px-1.5 py-0.5 rounded-md font-mono">
              Ctrl K
            </kbd>
          )}
        </div>
      </div>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-3 bg-surface rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl z-50 overflow-hidden max-h-[78vh] flex flex-col animate-fadeIn">
          {!hasQuery ? (
            <div className="p-4 space-y-2 text-xs text-slate-600 dark:text-slate-300">
              <div className="font-bold text-slate-900 dark:text-white">Search everything in your tracker</div>
              <p>
                Finds words in customers, tasks, meeting notes and action items, projects, milestones, contacts,
                goals and improvement initiatives. Everything stays on your computer.
              </p>
              <ul className="list-disc pl-4 space-y-0.5 text-slate-500 dark:text-slate-400">
                <li>Type several words to narrow it down, in any order.</li>
                <li>Put words in "quotes" to find that exact phrase.</li>
                <li>Use the arrow keys and Enter to open a result.</li>
              </ul>
            </div>
          ) : (
            <>
              {/* Filter chips */}
              <div className="p-2.5 border-b border-slate-200 dark:border-slate-800 flex items-center gap-1.5 overflow-x-auto">
                <button
                  type="button"
                  data-shape="segment"
                  onClick={() => setActiveFilter('all')}
                  className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${
                    activeFilter === 'all'
                      ? 'bg-[var(--brand-primary)] text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  All ({allResults.length})
                </button>
                {KIND_ORDER.filter(k => counts[k]).map(k => {
                  const Icon = KIND_META[k].icon;
                  return (
                    <button
                      key={k}
                      type="button"
                      data-shape="segment"
                      onClick={() => setActiveFilter(k)}
                      className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap flex items-center gap-1 ${
                        activeFilter === k
                          ? 'bg-[var(--brand-primary)] text-white'
                          : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Icon className="w-3 h-3" />
                      <span>
                        {KIND_META[k].plural} ({counts[k]})
                      </span>
                    </button>
                  );
                })}
              </div>

              <div ref={listRef} id="global-search-results" role="listbox" className="overflow-y-auto p-2">
                {visible.length === 0 ? (
                  <div className="py-10 text-center px-4">
                    <div className="text-sm font-bold text-slate-900 dark:text-white">Nothing matches "{query}"</div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Try fewer words, or check the spelling.
                    </p>
                  </div>
                ) : (
                  visible.map((r, i) => {
                    const Icon = KIND_META[r.kind].icon;
                    const active = i === activeIndex;
                    return (
                      <button
                        key={`${r.kind}-${r.id}`}
                        type="button"
                        role="option"
                        aria-selected={active}
                        data-index={i}
                        data-shape="row"
                        onMouseEnter={() => setActiveIndex(i)}
                        onClick={() => openResult(r)}
                        className={`w-full text-left p-2.5 rounded-xl flex items-start gap-3 transition-colors ${
                          active ? 'bg-slate-100 dark:bg-slate-800' : ''
                        }`}
                      >
                        <div className="w-8 h-8 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                              <Highlighted text={r.title} query={query} />
                            </span>
                            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 shrink-0">
                              {KIND_META[r.kind].label}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{r.subtitle}</div>
                          {r.snippet && (
                            <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 line-clamp-2">
                              <Highlighted text={r.snippet} query={query} />
                            </div>
                          )}
                        </div>
                        {active && <CornerDownLeft className="w-3.5 h-3.5 text-slate-400 mt-1 shrink-0" />}
                      </button>
                    );
                  })
                )}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};
