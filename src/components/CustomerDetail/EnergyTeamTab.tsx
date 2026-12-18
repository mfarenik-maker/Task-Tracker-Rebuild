import React, { useState } from 'react';
import { Customer, EnergyTeamMember } from '../../types';
import { useApp } from '../../context/AppContext';
import { ConfirmDeleteModal } from '../Modals/ConfirmDeleteModal';
import { CustomerInfoPdfModal } from './CustomerInfoPdfModal';
import { PhoneInput } from '../Common/PhoneInput';
import { formatPhoneNumber } from '../../utils/dateAndPhoneUtils';
import {
  Users,
  Plus,
  Mail,
  Phone,
  ShieldCheck,
  Building,
  Edit2,
  Trash2,
  X,
  UserCheck,
  Download,
  Info,
  FileDown,
} from 'lucide-react';

interface EnergyTeamTabProps {
  customer: Customer;
}

export const EnergyTeamTab: React.FC<EnergyTeamTabProps> = ({ customer }) => {
  const {
    teamMembers,
    addTeamMember,
    updateTeamMember,
    deleteTeamMember,
    internalDirectory,
    theme,
  } = useApp();

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<EnergyTeamMember | null>(null);
  const [memberToDelete, setMemberToDelete] = useState<EnergyTeamMember | null>(null);

  const siteTeam = teamMembers.filter(m => m.customerId === customer.id);

  const availableInternal = internalDirectory.filter(
    ic => !siteTeam.some(st => st.email.toLowerCase() === ic.email.toLowerCase())
  );

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-3">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Site Energy Team & Delivery Staff
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Customer champions, executive sponsors, facility engineering staff, and internal energy coach leads
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setIsPdfModalOpen(true)}
            className="bg-surface dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center space-x-1.5 transition-colors shadow-2xs"
            title="Export clean 1-pager briefing with faceplate details, connected tools, and customer team (PDF)"
          >
            <FileDown className="w-3.5 h-3.5 text-amber-500" />
            <span>Export PDF Briefing</span>
          </button>

          {availableInternal.length > 0 && (
            <button
              onClick={() => setIsImportModalOpen(true)}
              className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center space-x-1 transition-colors"
            >
              <Download className="w-3.5 h-3.5" style={{ color: theme.accentColor }} />
              <span>Import Coach ({availableInternal.length})</span>
            </button>
          )}

          <button
            onClick={() => setIsAddModalOpen(true)}
            style={{ backgroundColor: theme.primaryColor }}
            className="hover:opacity-90 text-white text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center space-x-1 shadow-2xs transition-opacity"
          >
            <Plus className="w-3.5 h-3.5" style={{ color: theme.accentColor }} />
            <span>Add Member</span>
          </button>
        </div>
      </div>

      {/* Team Cards Grid */}
      {siteTeam.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {siteTeam.map(member => (
            <div
              key={member.id}
              className="bg-surface dark:bg-surface border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-2xs hover:border-slate-300 dark:hover:border-slate-700 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="min-w-0">
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-0.2 rounded-full border inline-flex items-center gap-1 ${
                        member.isInternal
                          ? 'bg-amber-50 text-amber-900 border-amber-200'
                          : 'bg-blue-50 text-blue-800 border-blue-200'
                      }`}
                    >
                      {member.isInternal ? (
                        <>
                          <ShieldCheck className="w-2.5 h-2.5 text-amber-600" />
                          Internal Coach / Staff
                        </>
                      ) : (
                        <>
                          <Building className="w-2.5 h-2.5 text-blue-600" />
                          Site Personnel
                        </>
                      )}
                    </span>
                    <h4 className="text-sm font-bold text-slate-900 mt-1.5 truncate">
                      {member.name}
                    </h4>
                    <p className="text-xs text-amber-700 font-semibold line-clamp-1">
                      {member.role}
                    </p>
                  </div>

                  <div className="flex items-center space-x-1 shrink-0">
                    <button
                      onClick={() => setEditingMember(member)}
                      className="p-1 text-slate-400 hover:text-slate-700 rounded hover:bg-slate-100"
                      title="Edit"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setMemberToDelete(member)}
                      className="p-1 text-slate-400 hover:text-red-700 rounded hover:bg-slate-100 transition-colors"
                      title="Remove Member"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {member.notes && (
                  <p className="text-xs text-slate-500 mb-2 line-clamp-2">
                    {member.notes}
                  </p>
                )}
              </div>

              {/* Contact Footer */}
              <div className="pt-2.5 border-t border-slate-100 space-y-1 text-xs text-slate-600">
                {member.email && (
                  <a
                    href={`mailto:${member.email}`}
                    className="flex items-center text-slate-600 hover:text-slate-900 transition-colors truncate"
                  >
                    <Mail className="w-3.5 h-3.5 mr-2 text-slate-400 shrink-0" />
                    <span className="truncate">{member.email}</span>
                  </a>
                )}
                {member.phone && (
                  <a
                    href={`tel:${member.phone}`}
                    className="flex items-center text-slate-600 hover:text-slate-900 transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5 mr-2 text-slate-400 shrink-0" />
                    <span>{formatPhoneNumber(member.phone)}</span>
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-8 text-center text-slate-500 text-xs">
          No energy team members recorded for this site yet.
        </div>
      )}

      {/* Add Team Member Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-surface border border-slate-200 rounded-2xl w-full max-w-md p-6 shadow-xl text-slate-900 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="text-base font-bold text-slate-900">Add Team Member</h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={e => {
                e.preventDefault();
                const form = e.target as HTMLFormElement;
                const fd = new FormData(form);

                addTeamMember({
                  customerId: customer.id,
                  name: fd.get('name') as string,
                  role: fd.get('role') as string,
                  email: fd.get('email') as string,
                  phone: fd.get('phone') as string,
                  isInternal: fd.get('isInternal') === 'true',
                  notes: fd.get('notes') as string,
                });
                setIsAddModalOpen(false);
              }}
              className="space-y-3.5"
            >
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Full Name *</label>
                <input
                  type="text"
                  name="name"
                  required
                  placeholder="e.g. John Doe, CEM"
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-surface"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Role / Responsibility *</label>
                <input
                  type="text"
                  name="role"
                  required
                  placeholder="e.g. Energy Champion or Lead Coach"
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-surface"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Email *</label>
                  <input
                    type="email"
                    name="email"
                    required
                    placeholder="john@plant.com"
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-surface"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Phone</label>
                  <PhoneInput
                    name="phone"
                    placeholder="(555) 000-0000"
                  />
                </div>
              </div>

              <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 space-y-2">
                <label className="block text-slate-700 font-semibold">Contact Type *</label>
                <div className="grid grid-cols-2 gap-2">
                  <label className="flex items-center space-x-2 bg-surface p-2 rounded border border-slate-200 cursor-pointer">
                    <input
                      type="radio"
                      name="isInternal"
                      value="false"
                      defaultChecked
                      className="text-amber-500 focus:ring-amber-500"
                    />
                    <div>
                      <div className="font-bold text-slate-900">External</div>
                      <div className="text-[10px] text-slate-500">Site Customer</div>
                    </div>
                  </label>

                  <label className="flex items-center space-x-2 bg-surface p-2 rounded border border-slate-200 cursor-pointer">
                    <input
                      type="radio"
                      name="isInternal"
                      value="true"
                      className="text-amber-500 focus:ring-amber-500"
                    />
                    <div>
                      <div className="font-bold text-amber-700">Internal</div>
                      <div className="text-[10px] text-slate-500">Auto-saved to dir</div>
                    </div>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Notes</label>
                <input
                  type="text"
                  name="notes"
                  placeholder="Preferences, availability..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-surface"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 px-3 py-1.5 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ backgroundColor: theme.primaryColor }}
                  className="hover:opacity-90 text-white px-4 py-1.5 rounded-lg font-semibold shadow-xs"
                >
                  Add Member
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Import Modal */}
      {isImportModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-surface dark:bg-surface border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-xl text-slate-900 dark:text-white text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Import from Internal Directory
              </h3>
              <button onClick={() => setIsImportModalOpen(false)} className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5 max-h-72 overflow-y-auto">
              {availableInternal.map(contact => (
                <div
                  key={contact.id}
                  className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex items-center justify-between"
                >
                  <div>
                    <h5 className="font-bold text-slate-900">{contact.name}</h5>
                    <p className="text-amber-700 font-semibold">{contact.role}</p>
                    <p className="text-slate-500 text-[11px]">{contact.email}</p>
                  </div>

                  <button
                    onClick={() => {
                      addTeamMember({
                        customerId: customer.id,
                        name: contact.name,
                        role: contact.role,
                        email: contact.email,
                        phone: contact.phone,
                        isInternal: true,
                        notes: `Imported from internal directory`,
                      });
                      setIsImportModalOpen(false);
                    }}
                    className="bg-slate-900 hover:bg-slate-800 text-white px-3 py-1.5 rounded-lg font-semibold"
                  >
                    Attach
                  </button>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-slate-100 text-right mt-3">
              <button
                onClick={() => setIsImportModalOpen(false)}
                className="bg-slate-100 text-slate-700 px-3.5 py-1.5 rounded-lg"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Member Modal */}
      {editingMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-surface border border-slate-200 rounded-2xl w-full max-w-md p-6 shadow-xl text-slate-900 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="text-base font-bold text-slate-900">Edit Team Member</h3>
              <button onClick={() => setEditingMember(null)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={e => {
                e.preventDefault();
                updateTeamMember(editingMember);
                setEditingMember(null);
              }}
              className="space-y-3.5"
            >
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={editingMember.name}
                  onChange={e => setEditingMember({ ...editingMember, name: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-surface"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Role *</label>
                <input
                  type="text"
                  required
                  value={editingMember.role}
                  onChange={e => setEditingMember({ ...editingMember, role: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-surface"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Email</label>
                  <input
                    type="email"
                    value={editingMember.email}
                    onChange={e => setEditingMember({ ...editingMember, email: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-surface"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Phone</label>
                  <PhoneInput
                    value={editingMember.phone}
                    onChange={val => setEditingMember({ ...editingMember, phone: val })}
                    placeholder="(555) 000-0000"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Notes</label>
                <input
                  type="text"
                  value={editingMember.notes || ''}
                  onChange={e => setEditingMember({ ...editingMember, notes: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-surface"
                />
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    const toDel = editingMember;
                    setEditingMember(null);
                    setMemberToDelete(toDel);
                  }}
                  className="text-rose-600 hover:text-rose-800 hover:bg-rose-50 px-2.5 py-1.5 rounded-lg font-semibold text-xs flex items-center space-x-1 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove Member</span>
                </button>
                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => setEditingMember(null)}
                    className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 px-3 py-1.5 rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    style={{ backgroundColor: theme.primaryColor }}
                    className="hover:opacity-90 text-white px-4 py-1.5 rounded-lg font-semibold shadow-xs"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirm Delete Modal */}
      <ConfirmDeleteModal
        isOpen={!!memberToDelete}
        title="Remove Energy Team Member"
        itemName={memberToDelete?.name}
        message="Are you sure you want to remove this member from the site's energy team roster?"
        confirmLabel="Remove Member"
        onConfirm={() => {
          if (memberToDelete) {
            deleteTeamMember(memberToDelete.id);
            setMemberToDelete(null);
          }
        }}
        onCancel={() => setMemberToDelete(null)}
      />

      {/* Customer Info One-Pager PDF Export Modal */}
      <CustomerInfoPdfModal
        isOpen={isPdfModalOpen}
        onClose={() => setIsPdfModalOpen(false)}
        customer={customer}
      />
    </div>
  );
};
