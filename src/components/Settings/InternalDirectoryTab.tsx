import React, { useState } from 'react';
import { InternalDirectoryContact } from '../../types';
import { useApp } from '../../context/AppContext';
import { ConfirmDeleteModal } from '../Modals/ConfirmDeleteModal';
import { TestEmailModal } from '../Modals/TestEmailModal';
import { PhoneInput } from '../Common/PhoneInput';
import { formatPhoneNumber } from '../../utils/dateAndPhoneUtils';
import {
  Users,
  Plus,
  Mail,
  Phone,
  Edit2,
  Trash2,
  X,
  ShieldCheck,
  Send,
} from 'lucide-react';

export const InternalDirectoryTab: React.FC = () => {
  const {
    internalDirectory,
    addInternalContact,
    updateInternalContact,
    deleteInternalContact,
    teamMembers,
    customers,
    theme,
  } = useApp();

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingContact, setEditingContact] = useState<InternalDirectoryContact | null>(null);
  const [contactToDelete, setContactToDelete] = useState<InternalDirectoryContact | null>(null);
  const [testingContact, setTestingContact] = useState<InternalDirectoryContact | null>(null);
  const [isTestModalOpen, setIsTestModalOpen] = useState(false);

  return (
    <div className="space-y-5">
      {/* Description Banner */}
      <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h4 className="text-sm font-bold text-slate-900 dark:text-white">
            Internal Energy Coaching Staff Directory
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Reusable roster of SEM coaches, M&V analysts, and utility PMs available to attach to site customer teams.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0 self-start sm:self-auto">
          <button
            onClick={() => {
              setTestingContact(internalDirectory[0] || null);
              setIsTestModalOpen(true);
            }}
            className="bg-surface dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center space-x-1.5 shadow-2xs transition-all active:scale-95"
            title="Dispatch a test verification email directly to your Outlook"
          >
            <Send className="w-3.5 h-3.5 text-amber-500" />
            <span>Test Email to Outlook</span>
          </button>

          <button
            onClick={() => setIsAddModalOpen(true)}
            style={{ backgroundColor: theme.primaryColor }}
            className="hover:opacity-90 text-white text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center space-x-1 shadow-2xs transition-opacity"
          >
            <Plus className="w-3.5 h-3.5" style={{ color: theme.accentColor }} />
            <span>Add Staff Member</span>
          </button>
        </div>
      </div>

      {/* Directory Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {internalDirectory.map(contact => {
          const assignedSites = teamMembers
            .filter(
              tm =>
                tm.isInternal &&
                (tm.email.toLowerCase() === contact.email.toLowerCase() ||
                  tm.name.toLowerCase() === contact.name.toLowerCase())
            )
            .map(tm => customers.find(c => c.id === tm.customerId)?.name)
            .filter(Boolean);

          return (
            <div
              key={contact.id}
              className="bg-surface dark:bg-surface border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-2xs hover:border-slate-300 dark:hover:border-slate-700 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="min-w-0">
                    <span className="text-[10px] font-bold uppercase px-2 py-0.2 rounded-full border bg-amber-50 dark:bg-amber-950/50 text-amber-900 dark:text-amber-300 border-amber-200 dark:border-amber-800 inline-flex items-center gap-1">
                      <ShieldCheck className="w-2.5 h-2.5 text-amber-600 dark:text-amber-400" />
                      {contact.organization || 'Internal Delivery Team'}
                    </span>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white mt-1.5">
                      {contact.name}
                    </h4>
                    <p className="text-xs font-semibold" style={{ color: theme.accentColor }}>
                      {contact.role}
                    </p>
                    {contact.title && (
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {contact.title}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center space-x-1 shrink-0">
                    <button
                      onClick={() => {
                        setTestingContact(contact);
                        setIsTestModalOpen(true);
                      }}
                      className="p-1 text-slate-400 hover:text-amber-600 dark:hover:text-amber-400 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      title="Send Test Verification Email to Outlook"
                    >
                      <Send className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setEditingContact(contact)}
                      className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
                      title="Edit"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setContactToDelete(contact)}
                      className="p-1 text-slate-400 hover:text-red-700 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      title="Delete Contact"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {assignedSites.length > 0 && (
                  <div className="my-2.5 pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px]">
                    <span className="text-slate-500 dark:text-slate-400 font-medium">Assigned Sites:</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {assignedSites.map((siteName, idx) => (
                        <span
                          key={idx}
                          className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded text-[10px] font-medium"
                        >
                          {siteName}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
                <div className="flex items-center space-x-2.5 min-w-0 pr-2">
                  <a
                    href={`mailto:${contact.email}`}
                    className="hover:text-slate-900 dark:hover:text-white flex items-center space-x-1.5 transition-colors truncate"
                  >
                    <Mail className="w-3.5 h-3.5 shrink-0" style={{ color: theme.accentColor }} />
                    <span className="truncate">{contact.email}</span>
                  </a>
                  <button
                    onClick={() => {
                      setTestingContact(contact);
                      setIsTestModalOpen(true);
                    }}
                    className="text-[10px] font-semibold text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1 shrink-0"
                    title="Send test verification email from this contact to your Outlook"
                  >
                    <Send className="w-2.5 h-2.5" />
                    <span>Test</span>
                  </button>
                </div>

                {contact.phone && (
                  <a
                    href={`tel:${contact.phone}`}
                    className="hover:text-slate-900 dark:hover:text-white flex items-center space-x-1 shrink-0"
                  >
                    <Phone className="w-3 h-3 text-slate-400" />
                    <span className="text-[11px]">{formatPhoneNumber(contact.phone)}</span>
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Staff Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-surface dark:bg-surface border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-xl text-slate-900 dark:text-white text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Add Internal Staff Contact</h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={e => {
                e.preventDefault();
                const form = e.target as HTMLFormElement;
                const fd = new FormData(form);

                addInternalContact({
                  name: fd.get('name') as string,
                  role: fd.get('role') as string,
                  title: (fd.get('title') as string) || undefined,
                  organization: (fd.get('organization') as string) || undefined,
                  email: fd.get('email') as string,
                  phone: (fd.get('phone') as string) || '',
                });
                setIsAddModalOpen(false);
              }}
              className="space-y-3.5"
            >
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Full Name *</label>
                <input
                  type="text"
                  name="name"
                  required
                  placeholder="e.g. Sarah Jenkins, CMVP"
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Role *</label>
                <input
                  type="text"
                  name="role"
                  required
                  placeholder="e.g. M&V Modeling Specialist"
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Professional Title</label>
                  <input
                    type="text"
                    name="title"
                    placeholder="e.g. Energy Analyst"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Organization</label>
                  <input
                    type="text"
                    name="organization"
                    defaultValue="Cascade Energy Consulting"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Email *</label>
                  <input
                    type="email"
                    name="email"
                    required
                    placeholder="sarah@company.com"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Phone</label>
                  <PhoneInput
                    name="phone"
                    placeholder="(503) 555-0188"
                  />
                </div>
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
                  Save Contact
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Staff Modal */}
      {editingContact && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-surface dark:bg-surface border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-xl text-slate-900 dark:text-white text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Edit Staff Contact</h3>
              <button onClick={() => setEditingContact(null)} className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={e => {
                e.preventDefault();
                updateInternalContact(editingContact);
                setEditingContact(null);
              }}
              className="space-y-3.5"
            >
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={editingContact.name}
                  onChange={e => setEditingContact({ ...editingContact, name: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Role *</label>
                <input
                  type="text"
                  required
                  value={editingContact.role}
                  onChange={e => setEditingContact({ ...editingContact, role: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Title</label>
                  <input
                    type="text"
                    value={editingContact.title || ''}
                    onChange={e => setEditingContact({ ...editingContact, title: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Organization</label>
                  <input
                    type="text"
                    value={editingContact.organization || ''}
                    onChange={e => setEditingContact({ ...editingContact, organization: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Email</label>
                  <input
                    type="email"
                    value={editingContact.email}
                    onChange={e => setEditingContact({ ...editingContact, email: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:bg-surface dark:focus:bg-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Phone</label>
                  <PhoneInput
                    value={editingContact.phone}
                    onChange={val => setEditingContact({ ...editingContact, phone: val })}
                    placeholder="(503) 555-0188"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    const toDel = editingContact;
                    setEditingContact(null);
                    setContactToDelete(toDel);
                  }}
                  className="text-rose-600 dark:text-rose-400 hover:text-rose-800 dark:hover:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 px-2.5 py-1.5 rounded-lg font-semibold text-xs flex items-center space-x-1 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Contact</span>
                </button>
                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => setEditingContact(null)}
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
        isOpen={!!contactToDelete}
        title="Delete Internal Contact"
        itemName={contactToDelete?.name}
        message="Are you sure you want to delete this staff contact from the internal energy team directory?"
        confirmLabel="Delete Contact"
        onConfirm={() => {
          if (contactToDelete) {
            deleteInternalContact(contactToDelete.id);
            setContactToDelete(null);
          }
        }}
        onCancel={() => setContactToDelete(null)}
      />

      {/* Test Email Modal */}
      <TestEmailModal
        isOpen={isTestModalOpen}
        contact={testingContact}
        onClose={() => {
          setIsTestModalOpen(false);
          setTestingContact(null);
        }}
      />
    </div>
  );
};
