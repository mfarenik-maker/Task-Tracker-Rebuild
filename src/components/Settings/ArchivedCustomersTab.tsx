import React, { useState } from 'react';
import { Customer } from '../../types';
import { useApp } from '../../context/AppContext';
import { ConfirmDeleteModal } from '../Modals/ConfirmDeleteModal';
import {
  RotateCcw,
  Trash2,
  MapPin,
  Zap,
  Flame,
} from 'lucide-react';

export const ArchivedCustomersTab: React.FC = () => {
  const { customers, restoreCustomer, deleteCustomer, theme } = useApp();
  const [customerToDelete, setCustomerToDelete] = useState<Customer | null>(null);
  const [customerToRestore, setCustomerToRestore] = useState<Customer | null>(null);

  const archivedCustomers = customers.filter(c => c.status === 'archived');

  return (
    <div className="space-y-5">
      {/* Banner */}
      <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
        <h4 className="text-sm font-bold text-slate-900 dark:text-white">
          Archived Industrial Sites ({archivedCustomers.length})
        </h4>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Completed, graduated, or paused industrial SEM customer sites. All historical data, baseload metrics, and M&V logs are preserved and can be restored back to your active roster at any time.
        </p>
      </div>

      {/* Grid */}
      {archivedCustomers.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {archivedCustomers.map(cust => (
            <div
              key={cust.id}
              className="bg-white dark:bg-[#0b1222] border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-2xs hover:border-slate-300 dark:hover:border-slate-700 transition-all flex flex-col justify-between text-xs"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.2 rounded-full border bg-amber-50 dark:bg-amber-950/50 text-amber-900 dark:text-amber-300 border-amber-200 dark:border-amber-800">
                      Archived • {cust.program}
                    </span>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white mt-1">
                      {cust.name}
                    </h4>
                    <div className="flex items-center text-slate-500 dark:text-slate-400 text-[11px] mt-0.5">
                      <MapPin className="w-3 h-3 mr-1 text-slate-400" />
                      <span className="truncate">{cust.siteAddress}</span>
                    </div>
                  </div>
                </div>

                {cust.description && (
                  <p className="text-slate-600 dark:text-slate-300 text-[11px] line-clamp-2 my-2 bg-slate-50 dark:bg-slate-900/60 p-2 rounded border border-slate-100 dark:border-slate-800">
                    {cust.description}
                  </p>
                )}

                <div className="grid grid-cols-2 gap-2 my-2.5 p-2 bg-slate-50 dark:bg-slate-900/60 rounded-lg border border-slate-100 dark:border-slate-800">
                  <div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                      <Zap className="w-2.5 h-2.5 text-amber-600 dark:text-amber-400" />
                      Electric Baseload:
                    </div>
                    <div className="font-bold text-slate-900 dark:text-white mt-0.5">
                      {(cust.kwhBaseload / 1000000).toFixed(2)}M kWh
                    </div>
                  </div>

                  <div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                      <Flame className="w-2.5 h-2.5 text-orange-600 dark:text-orange-400" />
                      Gas Baseload:
                    </div>
                    <div className="font-bold text-slate-900 dark:text-white mt-0.5">
                      {cust.thermsBaseload.toLocaleString()} th
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer Actions */}
              <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between mt-2">
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Archived Record Preserved
                </span>

                <div className="flex items-center space-x-1.5">
                  <button
                    onClick={() => setCustomerToRestore(cust)}
                    style={{ backgroundColor: theme.primaryColor }}
                    className="hover:opacity-90 text-white px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1 transition-opacity shadow-2xs"
                  >
                    <RotateCcw className="w-3 h-3" style={{ color: theme.accentColor }} />
                    <span>Restore Site</span>
                  </button>

                  <button
                    onClick={() => setCustomerToDelete(cust)}
                    className="p-1.5 text-slate-400 hover:text-red-700 dark:hover:text-red-400 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 rounded border border-slate-200 dark:border-slate-700 transition-colors"
                    title="Permanently Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center text-slate-500 dark:text-slate-400 text-xs">
          No archived customer sites found. Use "Archive" on any customer faceplate to move completed sites here.
        </div>
      )}

      {/* Confirm Permanent Delete Modal */}
      <ConfirmDeleteModal
        isOpen={!!customerToDelete}
        title="Permanently Delete Site"
        itemName={customerToDelete?.name}
        message="Are you sure you want to permanently delete this customer site, along with all associated projects, tasks, milestones, and meeting notes? This action cannot be undone."
        confirmLabel="Permanently Delete"
        onConfirm={() => {
          if (customerToDelete) {
            deleteCustomer(customerToDelete.id);
            setCustomerToDelete(null);
          }
        }}
        onCancel={() => setCustomerToDelete(null)}
      />

      {/* Confirm Restore Modal */}
      <ConfirmDeleteModal
        isOpen={!!customerToRestore}
        title="Restore Customer Site"
        itemName={customerToRestore?.name}
        message="Are you sure you want to restore this site back to your active cohort roster?"
        confirmLabel="Restore to Active Roster"
        isDestructive={false}
        onConfirm={() => {
          if (customerToRestore) {
            restoreCustomer(customerToRestore.id);
            setCustomerToRestore(null);
          }
        }}
        onCancel={() => setCustomerToRestore(null)}
      />
    </div>
  );
};
