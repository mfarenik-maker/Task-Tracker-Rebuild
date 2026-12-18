import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { Customer, normalizeMvMethod } from '../../types';
import { PRIMARY_PROGRAM_TRACKS, getCustomerProgramGroup } from '../../utils/customerGrouping';
import { ConfirmDeleteModal } from '../Modals/ConfirmDeleteModal';
import {
  Building2,
  Search,
  Plus,
  MapPin,
  Zap,
  Flame,
  ChevronRight,
  Archive,
  ExternalLink,
  Lock,
  Layers,
  Calendar,
  FileDown,
} from 'lucide-react';
import { CustomerInfoPdfModal } from '../CustomerDetail/CustomerInfoPdfModal';

export const CustomersView: React.FC = () => {
  const {
    customers,
    setSelectedCustomerId,
    setIsAddCustomerOpen,
    archiveCustomer,
    getCustomerSavingsStats,
    programElements,
    theme,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCohort, setSelectedCohort] = useState<string>('All');
  const [customerToArchive, setCustomerToArchive] = useState<Customer | null>(null);
  const [customerForPdf, setCustomerForPdf] = useState<Customer | null>(null);

  const activeCustomers = customers.filter(c => c.status === 'active');
  const otherCustomersCount = activeCustomers.filter(
    c => getCustomerProgramGroup(c.program) === 'Other'
  ).length;

  useEffect(() => {
    if (selectedCohort === 'Other' && otherCustomersCount === 0) {
      setSelectedCohort('All');
    }
  }, [selectedCohort, otherCustomersCount]);

  const cohortTabs =
    otherCustomersCount > 0
      ? (['All', ...PRIMARY_PROGRAM_TRACKS, 'Other'] as const)
      : (['All', ...PRIMARY_PROGRAM_TRACKS] as const);

  const filteredCustomers = activeCustomers.filter(c => {
    const matchesCohort =
      selectedCohort === 'All' ||
      (selectedCohort === 'Other'
        ? getCustomerProgramGroup(c.program) === 'Other'
        : c.program === selectedCohort);
    const matchesSearch =
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.siteAddress.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCohort && matchesSearch;
  });

  const getProgramBadge = (program: string) => {
    switch (program) {
      case 'First Year':
        return 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800';
      case 'Fall Continuous':
        return 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800';
      case 'Winter Continuous':
        return 'bg-cyan-50 dark:bg-cyan-950/60 text-cyan-800 dark:text-cyan-300 border-cyan-200 dark:border-cyan-800';
      default:
        return 'bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800';
    }
  };

  const getMvBadge = (method?: string) => {
    const type = normalizeMvMethod(method);
    switch (type) {
      case 'Energy Model':
        return {
          label: 'Energy Model',
          cls: 'bg-blue-50 dark:bg-blue-950/60 text-blue-900 dark:text-blue-300 border-blue-200 dark:border-blue-800',
        };
      case 'Project-Based Calcs':
        return {
          label: 'Project Calcs',
          cls: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
        };
      case 'Combination':
        return {
          label: 'Combination',
          cls: 'bg-amber-50 dark:bg-amber-950/60 text-amber-950 dark:text-amber-300 border-amber-300 dark:border-amber-800',
        };
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <span>Enrolled Industrial Customers</span>
            <span
              className="w-2.5 h-2.5 rounded-full inline-block"
              style={{ backgroundColor: theme.accentColor }}
            />
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Manage participating industrial sites, view faceplates, baseload metrics, and track M&V progress
          </p>
        </div>

        <button
          onClick={() => setIsAddCustomerOpen(true)}
          style={{ backgroundColor: theme.primaryColor }}
          className="hover:opacity-90 text-white font-semibold text-xs px-4 py-2.5 rounded-xl shadow-xs flex items-center space-x-1.5 transition-all self-start sm:self-auto active:scale-95 border border-transparent"
        >
          <Plus className="w-4 h-4 stroke-[3]" style={{ color: theme.accentColor }} />
          <span>Enroll New Customer</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-surface dark:bg-surface p-4 rounded-xl border border-slate-200/90 dark:border-slate-800 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3 transition-colors">
        {/* Cohort Tabs */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
          {cohortTabs.map(cohort => {
            const isSelected = selectedCohort === cohort;
            const count =
              cohort === 'All'
                ? activeCustomers.length
                : cohort === 'Other'
                  ? otherCustomersCount
                  : activeCustomers.filter(c => c.program === cohort).length;

            return (
              <button
                key={cohort}
                onClick={() => setSelectedCohort(cohort)}
                style={
                  isSelected
                    ? { backgroundColor: theme.primaryColor, color: '#ffffff' }
                    : undefined
                }
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all flex items-center space-x-1.5 ${
                  isSelected
                    ? 'shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <span>{cohort}</span>
                <span
                  style={
                    isSelected
                      ? { backgroundColor: theme.accentColor, color: '#0f172a' }
                      : undefined
                  }
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                    isSelected ? '' : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search customer, address..."
            className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400 dark:focus:ring-slate-500"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-xs"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Customer Cards Grid */}
      {filteredCustomers.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredCustomers.map(customer => {
            const stats = getCustomerSavingsStats(customer.id);
            const siteElements = programElements.filter(pe => pe.customerId === customer.id);
            const nextMilestone = siteElements.find(
              pe => pe.status === 'upcoming' || pe.status === 'in_progress'
            );

            return (
              <div
                key={customer.id}
                onClick={() => setSelectedCustomerId(customer.id)}
                className="bg-surface dark:bg-surface hover:bg-slate-50/50 dark:hover:bg-slate-900/60 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-xl p-5 shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col justify-between group"
              >
                <div>
                  {/* Top Badges */}
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${getProgramBadge(customer.program)}`}>
                        {customer.program}
                      </span>
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${getMvBadge(customer.mvMethod).cls}`}>
                        {getMvBadge(customer.mvMethod).label}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-1 font-medium bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded shrink-0">
                      <Lock className="w-2.5 h-2.5 text-emerald-600 dark:text-emerald-400" />
                      SharePoint
                    </span>
                  </div>

                  {/* Title & Address */}
                  <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:opacity-90 transition-opacity line-clamp-1 mt-1">
                    {customer.name}
                  </h3>
                  <div className="flex items-center text-xs text-slate-500 dark:text-slate-400 mt-1 mb-3">
                    <MapPin className="w-3.5 h-3.5 mr-1 text-slate-400 shrink-0" />
                    <span className="truncate">{customer.siteAddress}</span>
                  </div>

                  {/* Baseload Snapshot Bar */}
                  <div className="grid grid-cols-2 gap-2 p-2.5 bg-slate-50 dark:bg-slate-900/60 rounded-lg border border-slate-100 dark:border-slate-800 text-xs my-2">
                    <div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                        <Zap className="w-3 h-3" style={{ color: theme.accentColor }} />
                        <span>Electric Baseload</span>
                      </div>
                      <div className="font-bold text-slate-900 dark:text-white mt-0.5">
                        {(customer.kwhBaseload / 1000000).toFixed(2)}M kWh
                      </div>
                    </div>

                    <div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                        <Flame className="w-3 h-3 text-orange-500" />
                        <span>Gas Baseload</span>
                      </div>
                      <div className="font-bold text-slate-900 dark:text-white mt-0.5">
                        {customer.thermsBaseload.toLocaleString()} th
                      </div>
                    </div>
                  </div>

                  {/* Savings Progress Bars */}
                  <div className="space-y-2.5 my-3 text-xs">
                    <div>
                      <div className="flex justify-between items-center text-[11px] mb-1">
                        <span className="text-slate-600 dark:text-slate-400 font-medium">Electric Savings</span>
                        <span className="font-bold text-slate-900 dark:text-white">
                          {(stats.estimatedKwh / 1000).toFixed(0)}k / {(customer.kwhGoal / 1000).toFixed(0)}k kWh
                          <span className="ml-1" style={{ color: theme.accentColor }}>
                            ({stats.kwhGoalPercent}%)
                          </span>
                        </span>
                      </div>
                      <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
                        <div
                          className="h-2 rounded-full transition-all duration-300"
                          style={{
                            width: `${Math.min(100, stats.kwhGoalPercent)}%`,
                            backgroundColor: theme.accentColor,
                          }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between items-center text-[11px] mb-1">
                        <span className="text-slate-600 dark:text-slate-400 font-medium">Gas Savings</span>
                        <span className="font-bold text-slate-900 dark:text-white">
                          {stats.estimatedTherms.toLocaleString()} / {customer.thermsGoal.toLocaleString()} th
                          <span className="text-orange-500 ml-1">({stats.thermsGoalPercent}%)</span>
                        </span>
                      </div>
                      <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
                        <div
                          className="bg-orange-500 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${Math.min(100, stats.thermsGoalPercent)}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Next Milestone */}
                  {nextMilestone && (
                    <div className="flex items-center space-x-2 text-xs bg-slate-50 dark:bg-slate-900/60 p-2 rounded-lg border border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-300 mt-2">
                      <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <div className="truncate">
                        <strong className="text-slate-700 dark:text-slate-200">Next:</strong> {nextMilestone.name}
                      </div>
                    </div>
                  )}
                </div>

                {/* Footer Buttons */}
                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <span
                    className="text-xs font-semibold flex items-center gap-1 group-hover:underline"
                    style={{ color: theme.accentColor }}
                  >
                    <span>View Customer Faceplate</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </span>

                  <div className="flex items-center space-x-1">
                    <button
                      onClick={e => {
                        e.stopPropagation();
                        setCustomerForPdf(customer);
                      }}
                      className="p-1.5 text-slate-400 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition-colors"
                      title="Export One-Pager PDF Briefing"
                    >
                      <FileDown className="w-4 h-4 text-amber-500" />
                    </button>

                    <button
                      onClick={e => {
                        e.stopPropagation();
                        setCustomerToArchive(customer);
                      }}
                      className="p-1.5 text-slate-400 hover:text-amber-700 dark:hover:text-amber-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition-colors"
                      title="Archive Customer"
                    >
                      <Archive className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-surface dark:bg-surface border border-slate-200 dark:border-slate-800 rounded-xl p-12 text-center transition-colors">
          <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto text-slate-400 mb-3">
            <Building2 className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">No customer sites found</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto mb-4">
            {searchQuery
              ? `No sites match "${searchQuery}".`
              : `There are currently no active sites enrolled in the ${selectedCohort} program.`}
          </p>
          <button
            onClick={() => setIsAddCustomerOpen(true)}
            style={{ backgroundColor: theme.primaryColor }}
            className="text-white hover:opacity-90 text-xs font-semibold px-4 py-2 rounded-lg shadow-sm transition-opacity"
          >
            Enroll New Customer
          </button>
        </div>
      )}

      {/* Confirm Archive Modal */}
      <ConfirmDeleteModal
        isOpen={!!customerToArchive}
        title="Archive Customer Site"
        itemName={customerToArchive?.name}
        message="Are you sure you want to archive this site? It will be removed from your active cohort dashboard and can be accessed or restored anytime under Settings > Archived Sites."
        confirmLabel="Archive Site"
        isDestructive={false}
        onConfirm={() => {
          if (customerToArchive) {
            archiveCustomer(customerToArchive.id);
            setCustomerToArchive(null);
          }
        }}
        onCancel={() => setCustomerToArchive(null)}
      />

      {/* Customer Info One-Pager PDF Export Modal */}
      {customerForPdf && (
        <CustomerInfoPdfModal
          isOpen={!!customerForPdf}
          onClose={() => setCustomerForPdf(null)}
          customer={customerForPdf}
        />
      )}
    </div>
  );
};
