import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Search,
  X,
  Building2,
  FolderKanban,
  User,
  Users,
  MapPin,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { Customer, Project } from '../../types';

export const GlobalSearchBar: React.FC = () => {
  const {
    customers,
    projects,
    teamMembers,
    internalDirectory,
    navigateToCustomer,
    setCurrentView,
    setSelectedCustomerId,
    theme,
  } = useApp();

  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState<'all' | 'customers' | 'projects' | 'contacts'>('all');
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Keyboard shortcut listener (/ or Cmd+K / Ctrl+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isInput =
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable;

      if ((e.key === '/' && !isInput) || ((e.metaKey || e.ctrlKey) && e.key === 'k')) {
        e.preventDefault();
        setIsOpen(true);
        setTimeout(() => inputRef.current?.focus(), 50);
      } else if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
        inputRef.current?.blur();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  // Handle clicking outside to close
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const cleanQuery = query.trim().toLowerCase();

  // Search Customers
  const matchedCustomers: Customer[] = cleanQuery
    ? customers.filter(c => {
        return (
          c.name.toLowerCase().includes(cleanQuery) ||
          c.siteAddress.toLowerCase().includes(cleanQuery) ||
          c.program.toLowerCase().includes(cleanQuery) ||
          (c.description && c.description.toLowerCase().includes(cleanQuery)) ||
          (c.mvMethod && c.mvMethod.toLowerCase().includes(cleanQuery))
        );
      })
    : [];

  // Search Projects
  const matchedProjects: Array<{ project: Project; customerName: string }> = cleanQuery
    ? projects
        .filter(p => {
          const cust = customers.find(c => c.id === p.customerId);
          const custName = cust ? cust.name.toLowerCase() : '';
          return (
            p.name.toLowerCase().includes(cleanQuery) ||
            p.category.toLowerCase().includes(cleanQuery) ||
            p.owner.toLowerCase().includes(cleanQuery) ||
            p.status.toLowerCase().includes(cleanQuery) ||
            (p.notes && p.notes.toLowerCase().includes(cleanQuery)) ||
            custName.includes(cleanQuery)
          );
        })
        .map(p => {
          const cust = customers.find(c => c.id === p.customerId);
          return {
            project: p,
            customerName: cust ? cust.name : 'Unknown Site',
          };
        })
    : [];

  // Search Contacts (both Customer Site Members & Internal Coaching Directory)
  interface MatchedContact {
    id: string;
    name: string;
    role: string;
    email: string;
    phone: string;
    type: 'site_member' | 'internal_coach';
    siteName?: string;
    customerId?: string;
    organization?: string;
  }

  const matchedContacts: MatchedContact[] = cleanQuery
    ? [
        // Site Team Members
        ...teamMembers
          .filter(m => {
            const cust = customers.find(c => c.id === m.customerId);
            const custName = cust ? cust.name.toLowerCase() : '';
            return (
              m.name.toLowerCase().includes(cleanQuery) ||
              m.role.toLowerCase().includes(cleanQuery) ||
              m.email.toLowerCase().includes(cleanQuery) ||
              m.phone.toLowerCase().includes(cleanQuery) ||
              (m.notes && m.notes.toLowerCase().includes(cleanQuery)) ||
              custName.includes(cleanQuery)
            );
          })
          .map(m => {
            const cust = customers.find(c => c.id === m.customerId);
            return {
              id: m.id,
              name: m.name,
              role: m.role,
              email: m.email,
              phone: m.phone,
              type: 'site_member' as const,
              siteName: cust ? cust.name : undefined,
              customerId: m.customerId,
            };
          }),
        // Internal Directory Staff
        ...internalDirectory
          .filter(ic => {
            return (
              ic.name.toLowerCase().includes(cleanQuery) ||
              ic.role.toLowerCase().includes(cleanQuery) ||
              (ic.title && ic.title.toLowerCase().includes(cleanQuery)) ||
              ic.email.toLowerCase().includes(cleanQuery) ||
              ic.phone.toLowerCase().includes(cleanQuery) ||
              (ic.organization && ic.organization.toLowerCase().includes(cleanQuery))
            );
          })
          .map(ic => ({
            id: ic.id,
            name: ic.name,
            role: ic.title || ic.role,
            email: ic.email,
            phone: ic.phone,
            type: 'internal_coach' as const,
            organization: ic.organization || 'SEM Coaching Staff',
          })),
      ]
    : [];

  const totalResults =
    matchedCustomers.length + matchedProjects.length + matchedContacts.length;

  const handleSelectCustomer = (customerId: string) => {
    navigateToCustomer(customerId, 'milestones');
    setIsOpen(false);
    setQuery('');
  };

  const handleSelectProject = (customerId: string) => {
    navigateToCustomer(customerId, 'projects');
    setIsOpen(false);
    setQuery('');
  };

  const handleSelectContact = (contact: MatchedContact) => {
    if (contact.customerId) {
      navigateToCustomer(contact.customerId, 'team');
    } else {
      setSelectedCustomerId(null);
      setCurrentView('settings');
    }
    setIsOpen(false);
    setQuery('');
  };

  const showCustomers = activeFilter === 'all' || activeFilter === 'customers';
  const showProjects = activeFilter === 'all' || activeFilter === 'projects';
  const showContacts = activeFilter === 'all' || activeFilter === 'contacts';

  return (
    <div ref={searchContainerRef} className="relative w-full max-w-xl">
      {/* Search Input Bar */}
      <div
        style={isOpen ? { borderColor: theme.accentColor, boxShadow: `0 0 0 2px ${theme.accentColor}25` } : undefined}
        className={`relative flex items-center w-full bg-slate-50/90 dark:bg-slate-800/80 hover:bg-slate-50 dark:hover:bg-slate-800 focus-within:bg-surface dark:focus-within:bg-slate-800 rounded-xl border transition-all duration-200 shadow-xs ${
          isOpen
            ? 'bg-surface dark:bg-slate-800 shadow-md'
            : 'border-slate-200/90 dark:border-slate-700/80 hover:border-slate-300 dark:hover:border-slate-600'
        }`}
      >
        <div className="pl-3.5 pr-2 flex items-center pointer-events-none text-slate-400">
          <Search className="w-4 h-4 text-slate-400 dark:text-slate-500" />
        </div>

        <input
          ref={inputRef}
          type="text"
          value={query}
          onFocus={() => setIsOpen(true)}
          onChange={e => {
            setQuery(e.target.value);
            if (!isOpen) setIsOpen(true);
          }}
          placeholder="Search customers, projects, or team contacts..."
          className="w-full py-2 text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 bg-transparent focus:outline-none pr-10 font-medium"
        />

        <div className="pr-2.5 flex items-center space-x-1.5">
          {query ? (
            <button
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-md transition-colors"
              title="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          ) : (
            <div className="hidden sm:flex items-center space-x-0.5 text-[10px] text-slate-400 dark:text-slate-500 bg-surface dark:bg-slate-700 border border-slate-200 dark:border-slate-600 px-1.5 py-0.5 rounded font-mono font-medium shadow-2xs">
              <span className="text-[9px]">⌘</span>K
            </div>
          )}
        </div>
      </div>

      {/* Search Dropdown Modal */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-surface dark:bg-surface rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xl z-50 overflow-hidden max-h-[82vh] flex flex-col animate-in fade-in slide-in-from-top-2 duration-150">
          {/* Filter Chips Bar (when query is present) */}
          {cleanQuery && (
            <div className="p-2.5 bg-slate-50 dark:bg-slate-900/80 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
              <div className="flex items-center space-x-1.5 overflow-x-auto scrollbar-none">
                <button
                  onClick={() => setActiveFilter('all')}
                  style={activeFilter === 'all' ? { backgroundColor: theme.primaryColor, color: '#ffffff' } : undefined}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
                    activeFilter === 'all'
                      ? 'shadow-2xs'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  All ({totalResults})
                </button>
                <button
                  onClick={() => setActiveFilter('customers')}
                  style={activeFilter === 'customers' ? { backgroundColor: theme.primaryColor, color: '#ffffff' } : undefined}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1 ${
                    activeFilter === 'customers'
                      ? 'shadow-2xs'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  <Building2 className="w-3 h-3" style={{ color: theme.accentColor }} />
                  <span>Sites ({matchedCustomers.length})</span>
                </button>
                <button
                  onClick={() => setActiveFilter('projects')}
                  style={activeFilter === 'projects' ? { backgroundColor: theme.primaryColor, color: '#ffffff' } : undefined}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1 ${
                    activeFilter === 'projects'
                      ? 'shadow-2xs'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  <FolderKanban className="w-3 h-3" style={{ color: theme.accentColor }} />
                  <span>Projects ({matchedProjects.length})</span>
                </button>
                <button
                  onClick={() => setActiveFilter('contacts')}
                  style={activeFilter === 'contacts' ? { backgroundColor: theme.primaryColor, color: '#ffffff' } : undefined}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1 ${
                    activeFilter === 'contacts'
                      ? 'shadow-2xs'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  <Users className="w-3 h-3" style={{ color: theme.accentColor }} />
                  <span>Contacts ({matchedContacts.length})</span>
                </button>
              </div>
            </div>
          )}

          {/* Results Scroll Area */}
          <div className="overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 p-2 space-y-3">
            {/* When No Query: Quick Jump & Recent Suggestions */}
            {!cleanQuery && (
              <div className="p-4 space-y-4">
                <div>
                  <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" style={{ color: theme.accentColor }} />
                    <span>Quick Jump to Enrolled Sites</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {customers.slice(0, 4).map(cust => (
                      <button
                        key={cust.id}
                        onClick={() => handleSelectCustomer(cust.id)}
                        className="text-left p-2.5 rounded-lg border border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-surface dark:bg-slate-900/60 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-all flex items-start space-x-2.5 group"
                      >
                        <div
                          className="w-7 h-7 rounded bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 transition-colors shrink-0 mt-0.5"
                        >
                          <Building2 className="w-3.5 h-3.5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                            {cust.name}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate flex items-center gap-1">
                            <span className="font-medium" style={{ color: theme.accentColor }}>{cust.program}</span>
                            <span>•</span>
                            <span>{(cust.kwhBaseload / 1000000).toFixed(1)}M kWh</span>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                    Suggested Searches
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      'Compressed Air',
                      'First Year',
                      'Chiller',
                      'Kurt Lindqvist',
                      'Foundry',
                      'Continuous',
                    ].map(tag => (
                      <button
                        key={tag}
                        onClick={() => {
                          setQuery(tag);
                          inputRef.current?.focus();
                        }}
                        className="text-[11px] bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 px-2.5 py-1 rounded-md font-medium transition-colors"
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Empty State when search has no matches */}
            {cleanQuery && totalResults === 0 && (
              <div className="py-10 text-center px-4">
                <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto mb-3">
                  <Search className="w-5 h-5 text-slate-400" />
                </div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  No matching results for "{query}"
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
                  Try searching by industrial plant name, technology (e.g. "air", "chiller", "lighting"), or contact name.
                </p>
              </div>
            )}

            {/* CUSTOMERS SECTION */}
            {cleanQuery && showCustomers && matchedCustomers.length > 0 && (
              <div className="pt-2 first:pt-0">
                <div className="text-[11px] font-extrabold uppercase tracking-wider px-3 py-1 flex items-center justify-between" style={{ color: theme.mode === 'dark' ? '#ffffff' : theme.primaryColor }}>
                  <span className="flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5" style={{ color: theme.accentColor }} />
                    <span>Customer Sites ({matchedCustomers.length})</span>
                  </span>
                  <span className="text-[10px] text-slate-400 lowercase font-normal">
                    Click to view faceplate
                  </span>
                </div>
                <div className="space-y-1 mt-1">
                  {matchedCustomers.map(c => (
                    <button
                      key={c.id}
                      onClick={() => handleSelectCustomer(c.id)}
                      className="w-full text-left p-2.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors flex items-center justify-between group"
                    >
                      <div className="flex items-center space-x-3 min-w-0 pr-3">
                        <div
                          className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors shrink-0"
                          style={{ backgroundColor: `${theme.accentColor}20`, color: theme.accentColor }}
                        >
                          <Building2 className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-900 dark:text-white truncate flex items-center gap-2">
                            <span>{c.name}</span>
                            <span className="text-[10px] font-semibold px-2 py-0.2 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                              {c.program}
                            </span>
                            {c.status === 'archived' && (
                              <span className="text-[10px] font-semibold px-1.5 py-0.2 rounded bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                                Archived
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate flex items-center gap-2 mt-0.5">
                            <span className="flex items-center gap-0.5">
                              <MapPin className="w-3 h-3 text-slate-400" />
                              {c.siteAddress}
                            </span>
                            <span>•</span>
                            <span className="text-slate-600 dark:text-slate-300">
                              Baseload: {(c.kwhBaseload / 1000000).toFixed(1)}M kWh / {c.thermsBaseload.toLocaleString()} therms
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="shrink-0 text-slate-400 group-hover:translate-x-0.5 transition-all">
                        <ArrowRight className="w-4 h-4" />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* PROJECTS SECTION */}
            {cleanQuery && showProjects && matchedProjects.length > 0 && (
              <div className="pt-2 first:pt-0">
                <div className="text-[11px] font-extrabold uppercase tracking-wider px-3 py-1 flex items-center justify-between" style={{ color: theme.mode === 'dark' ? '#ffffff' : theme.primaryColor }}>
                  <span className="flex items-center gap-1.5">
                    <FolderKanban className="w-3.5 h-3.5" style={{ color: theme.accentColor }} />
                    <span>Energy Projects ({matchedProjects.length})</span>
                  </span>
                  <span className="text-[10px] text-slate-400 lowercase font-normal">
                    Click to view project register
                  </span>
                </div>
                <div className="space-y-1 mt-1">
                  {matchedProjects.map(({ project, customerName }) => (
                    <button
                      key={project.id}
                      onClick={() => handleSelectProject(project.customerId)}
                      className="w-full text-left p-2.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors flex items-center justify-between group"
                    >
                      <div className="flex items-center space-x-3 min-w-0 pr-3">
                        <div
                          className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors"
                          style={{ backgroundColor: `${theme.accentColor}20`, color: theme.accentColor }}
                        >
                          <FolderKanban className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-900 dark:text-white truncate flex items-center gap-2">
                            <span>{project.name}</span>
                            <span className="text-[10px] font-semibold px-2 py-0.2 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                              {customerName}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate flex items-center gap-2 mt-0.5">
                            <span className="font-semibold text-slate-700 dark:text-slate-300">
                              {project.category}
                            </span>
                            <span>•</span>
                            <span>Owner: {project.owner}</span>
                            <span>•</span>
                            <span className="font-bold" style={{ color: theme.accentColor }}>
                              {project.kwhSavingsEstimated > 0
                                ? `${(project.kwhSavingsEstimated / 1000).toFixed(0)}k kWh`
                                : `${project.thermsSavingsEstimated.toLocaleString()} th`}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="shrink-0 text-slate-400 group-hover:translate-x-0.5 transition-all">
                        <ArrowRight className="w-4 h-4" />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* CONTACTS SECTION */}
            {cleanQuery && showContacts && matchedContacts.length > 0 && (
              <div className="pt-2 first:pt-0">
                <div className="text-[11px] font-extrabold uppercase tracking-wider px-3 py-1 flex items-center justify-between" style={{ color: theme.mode === 'dark' ? '#ffffff' : theme.primaryColor }}>
                  <span className="flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" style={{ color: theme.accentColor }} />
                    <span>Team Contacts ({matchedContacts.length})</span>
                  </span>
                  <span className="text-[10px] text-slate-400 lowercase font-normal">
                    Click to view team member
                  </span>
                </div>
                <div className="space-y-1 mt-1">
                  {matchedContacts.map(contact => (
                    <button
                      key={contact.id}
                      onClick={() => handleSelectContact(contact)}
                      className="w-full text-left p-2.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors flex items-center justify-between group"
                    >
                      <div className="flex items-center space-x-3 min-w-0 pr-3">
                        <div
                          className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors"
                          style={{
                            backgroundColor: contact.type === 'internal_coach' ? `${theme.primaryColor}20` : `${theme.accentColor}20`,
                            color: contact.type === 'internal_coach' ? (theme.mode === 'dark' ? '#ffffff' : theme.primaryColor) : theme.accentColor,
                          }}
                        >
                          <User className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-900 dark:text-white truncate flex items-center gap-2">
                            <span>{contact.name}</span>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.2 rounded-full border ${
                                contact.type === 'internal_coach'
                                  ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-800 dark:text-blue-300 border-blue-200 dark:border-blue-800'
                                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                              }`}
                            >
                              {contact.type === 'internal_coach' ? 'Internal Coach' : 'Site Team'}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate flex items-center gap-2 mt-0.5">
                            <span className="font-semibold text-slate-700 dark:text-slate-300">
                              {contact.role}
                            </span>
                            <span>•</span>
                            <span>{contact.siteName ? contact.siteName : contact.organization}</span>
                            <span>•</span>
                            <span className="text-slate-600 dark:text-slate-300">{contact.email}</span>
                          </div>
                        </div>
                      </div>

                      <div className="shrink-0 text-slate-400 group-hover:translate-x-0.5 transition-all">
                        <ArrowRight className="w-4 h-4" />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Search Footer info */}
          <div className="p-2.5 bg-slate-50/80 dark:bg-slate-900/80 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span>
              Searching across customers, energy projects, and contacts
            </span>
            <span className="font-medium text-slate-700 dark:text-slate-300">
              {totalResults} items found
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
