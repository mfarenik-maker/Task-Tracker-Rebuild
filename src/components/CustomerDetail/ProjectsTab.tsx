import React, { useState } from 'react';
import { Customer, Project, ProjectStatus } from '../../types';
import { useApp } from '../../context/AppContext';
import { ConfirmDeleteModal } from '../Modals/ConfirmDeleteModal';
import { DatePicker } from '../Common/DatePicker';
import { NoteEditor } from '../Common/NoteEditor';
import { formatDisplayDate } from '../../utils/dateAndPhoneUtils';
import {
  FolderKanban,
  Plus,
  Zap,
  Flame,
  Calendar,
  User,
  Edit2,
  Trash2,
  CheckCircle2,
  X,
  FileSpreadsheet,
  Download,
} from 'lucide-react';

interface ProjectsTabProps {
  customer: Customer;
}

export const ProjectsTab: React.FC<ProjectsTabProps> = ({ customer }) => {
  const { projects, addProject, updateProject, deleteProject, exportProjectsExcel, theme } = useApp();

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [addDueDate, setAddDueDate] = useState('');
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const siteProjects = projects.filter(p => p.customerId === customer.id);

  const handleExportExcel = () => {
    exportProjectsExcel(customer.id);
    setExportNotice(`Opportunity Register for ${customer.name} exported to Excel!`);
    setTimeout(() => setExportNotice(null), 3500);
  };

  const filteredProjects = siteProjects.filter(p => {
    if (statusFilter === 'all') return true;
    return p.status === statusFilter;
  });

  let totalKwh = 0;
  let totalTherms = 0;
  let weightedKwh = 0;
  let weightedTherms = 0;
  let verifiedKwh = 0;
  let verifiedTherms = 0;

  siteProjects.forEach(p => {
    const kwh = Number(p.kwhSavingsEstimated) || 0;
    const th = Number(p.thermsSavingsEstimated) || 0;
    const prob = (Number(p.probability) || 0) / 100;

    totalKwh += kwh;
    totalTherms += th;
    weightedKwh += Math.round(kwh * prob);
    weightedTherms += Math.round(th * prob);

    if (p.status === 'verified' || p.status === 'completed') {
      verifiedKwh += Number(p.verifiedSavingsKwh) || kwh;
      verifiedTherms += Number(p.verifiedSavingsTherms) || th;
    }
  });

  const getStatusBadge = (status: ProjectStatus) => {
    switch (status) {
      case 'verified':
        return 'bg-emerald-50 text-emerald-800 border-emerald-200';
      case 'completed':
        return 'bg-teal-50 text-teal-800 border-teal-200';
      case 'implementing':
        return 'bg-blue-50 text-blue-800 border-blue-200';
      case 'approved':
        return 'bg-amber-50 text-amber-900 border-amber-200';
      case 'investigating':
        return 'bg-purple-50 text-purple-800 border-purple-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="space-y-5">
      {/* Metrics Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-slate-50 dark:bg-slate-900/60 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">Pipeline Electric</div>
          <div className="text-base font-black text-slate-900 dark:text-white mt-0.5">
            {(totalKwh / 1000).toFixed(0)}k kWh
          </div>
          <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
            Weighted: {(weightedKwh / 1000).toFixed(0)}k kWh
          </div>
        </div>

        <div className="bg-slate-50 dark:bg-slate-900/60 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">Pipeline Gas</div>
          <div className="text-base font-black text-slate-900 dark:text-white mt-0.5">
            {totalTherms.toLocaleString()} th
          </div>
          <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
            Weighted: {weightedTherms.toLocaleString()} th
          </div>
        </div>

        <div className="bg-slate-50 dark:bg-slate-900/60 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">Verified Electric</div>
          <div className="text-base font-black text-emerald-700 dark:text-emerald-400 mt-0.5 flex items-center gap-1">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            {(verifiedKwh / 1000).toFixed(0)}k kWh
          </div>
          <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
            Goal: {(customer.kwhGoal / 1000).toFixed(0)}k kWh
          </div>
        </div>

        <div className="bg-slate-50 dark:bg-slate-900/60 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">Verified Gas</div>
          <div className="text-base font-black text-emerald-700 dark:text-emerald-400 mt-0.5 flex items-center gap-1">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            {verifiedTherms.toLocaleString()} th
          </div>
          <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
            Goal: {customer.thermsGoal.toLocaleString()} th
          </div>
        </div>
      </div>

      {/* Export Notification Toast */}
      {exportNotice && (
        <div className="bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 p-3 rounded-xl text-xs flex items-center justify-between shadow-2xs">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="font-medium">{exportNotice}</span>
          </div>
          <button
            onClick={() => setExportNotice(null)}
            className="text-emerald-600 dark:text-emerald-400 hover:text-emerald-900 text-xs font-bold"
          >
            ✕
          </button>
        </div>
      )}

      {/* Filter and Action Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
        <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 sm:pb-0">
          {(['all', 'identified', 'approved', 'implementing', 'completed', 'verified'] as const).map(st => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              style={
                statusFilter === st
                  ? { backgroundColor: theme.primaryColor, color: '#ffffff' }
                  : undefined
              }
              className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize transition-colors ${
                statusFilter === st
                  ? 'shadow-2xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="flex items-center space-x-2 self-start sm:self-auto">
          <button
            onClick={handleExportExcel}
            className="bg-surface dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 hover:border-emerald-500 hover:text-emerald-800 text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center space-x-1.5 transition-all shadow-2xs active:scale-95"
            title="Download formatted Excel workbook (.xlsx) with project details, probability weighting and site overview"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Export to Excel</span>
          </button>

          <button
            onClick={() => setIsAddModalOpen(true)}
            style={{ backgroundColor: theme.primaryColor }}
            className="hover:opacity-90 text-white text-xs font-semibold px-3.5 py-1.5 rounded-lg flex items-center space-x-1.5 transition-all active:scale-95 shadow-2xs border border-transparent"
          >
            <Plus className="w-3.5 h-3.5 stroke-[3]" style={{ color: theme.accentColor }} />
            <span>Add Project</span>
          </button>
        </div>
      </div>

      {/* Projects Table */}
      {filteredProjects.length > 0 ? (
        <div className="bg-surface dark:bg-surface border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-2xs transition-colors">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700 dark:text-slate-300">
              <thead className="bg-slate-50 dark:bg-slate-900/90 text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 font-bold">
                <tr>
                  <th className="py-3 px-4">Project Name & Category</th>
                  <th className="py-3 px-4">Estimated Savings</th>
                  <th className="py-3 px-4">Probability</th>
                  <th className="py-3 px-4">Owner & Due Date</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredProjects.map(proj => (
                  <tr key={proj.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-900/40 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900 dark:text-white">
                        {proj.name}
                      </div>
                      <div className="flex items-center space-x-2 mt-1">
                        <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded capitalize font-medium">
                          {proj.category.replace('_', ' ')}
                        </span>
                        {proj.notes && (
                          <span className="text-[11px] text-slate-400 dark:text-slate-500 truncate max-w-[240px]">
                            {proj.notes}
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap">
                      {proj.kwhSavingsEstimated > 0 && (
                        <div className="flex items-center space-x-1 font-bold text-slate-900">
                          <Zap className="w-3 h-3 text-amber-500" />
                          <span>{(proj.kwhSavingsEstimated / 1000).toFixed(0)}k kWh</span>
                        </div>
                      )}
                      {proj.thermsSavingsEstimated > 0 && (
                        <div className="flex items-center space-x-1 font-bold text-slate-900 mt-0.5">
                          <Flame className="w-3 h-3 text-orange-500" />
                          <span>{proj.thermsSavingsEstimated.toLocaleString()} th</span>
                        </div>
                      )}
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        <div className="w-14 bg-slate-200 rounded-full h-1.5 overflow-hidden">
                          <div
                            className="bg-amber-500 h-1.5 rounded-full"
                            style={{ width: `${proj.probability}%` }}
                          />
                        </div>
                        <span className="font-bold text-slate-900">{proj.probability}%</span>
                      </div>
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="font-semibold text-slate-900">
                        {proj.owner}
                      </div>
                      <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                        <Calendar className="w-3 h-3 text-slate-400" />
                        <span>{formatDisplayDate(proj.dueDate)}</span>
                      </div>
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border capitalize ${getStatusBadge(proj.status)}`}>
                        {proj.status}
                      </span>
                    </td>

                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end space-x-1">
                        <button
                          onClick={() => setEditingProject(proj)}
                          className="p-1.5 text-slate-500 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 rounded border border-slate-200"
                          title="Edit"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setProjectToDelete(proj)}
                          className="p-1.5 text-slate-400 hover:text-red-700 bg-slate-50 hover:bg-slate-100 rounded border border-slate-200 transition-colors"
                          title="Delete Project"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-8 text-center text-slate-500 text-xs">
          No energy efficiency projects found in this filter category.
        </div>
      )}

      {/* Add Project Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-surface border border-slate-200 rounded-2xl w-full max-w-lg p-6 shadow-xl text-slate-900 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="text-base font-bold text-slate-900">Add Energy Efficiency Project</h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={e => {
                e.preventDefault();
                const form = e.target as HTMLFormElement;
                const fd = new FormData(form);

                addProject({
                  customerId: customer.id,
                  name: fd.get('name') as string,
                  kwhSavingsEstimated: Number(fd.get('kwhSavingsEstimated')) || 0,
                  thermsSavingsEstimated: Number(fd.get('thermsSavingsEstimated')) || 0,
                  probability: Number(fd.get('probability')) || 80,
                  owner: fd.get('owner') as string,
                  dueDate: addDueDate || (fd.get('dueDate') as string),
                  status: fd.get('status') as ProjectStatus,
                  category: fd.get('category') as any,
                  notes: fd.get('notes') as string,
                  costEstimated: Number(fd.get('costEstimated')) || 0,
                });
                setAddDueDate('');
                setIsAddModalOpen(false);
              }}
              className="space-y-3.5"
            >
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Project Name *</label>
                <input
                  type="text"
                  name="name"
                  required
                  placeholder="e.g. Compressor Pressure Deadband Optimization"
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-surface"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Estimated kWh Savings</label>
                  <input
                    type="number"
                    name="kwhSavingsEstimated"
                    min="0"
                    defaultValue="0"
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-surface"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Estimated Therms Savings</label>
                  <input
                    type="number"
                    name="thermsSavingsEstimated"
                    min="0"
                    defaultValue="0"
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-surface"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Probability (%) *</label>
                  <input
                    type="number"
                    name="probability"
                    min="0"
                    max="100"
                    defaultValue="80"
                    required
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-surface"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">System Category</label>
                  <select
                    name="category"
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-surface"
                  >
                    <option value="compressed_air">Compressed Air</option>
                    <option value="hvac_refrigeration">HVAC / Refrigeration</option>
                    <option value="process_heat">Process Heating / Boilers</option>
                    <option value="motors_drives">Motors & VFDs</option>
                    <option value="operational_setpoint">Operational / Setpoints</option>
                    <option value="behavioral">Behavioral / SOP</option>
                    <option value="lighting">Lighting</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Project Owner *</label>
                  <input
                    type="text"
                    name="owner"
                    required
                    placeholder="e.g. Lead Facility Engineer"
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-surface"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Due Date *</label>
                  <DatePicker
                    value={addDueDate}
                    onChange={setAddDueDate}
                    name="dueDate"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Status</label>
                  <select
                    name="status"
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-surface"
                  >
                    <option value="identified">Identified</option>
                    <option value="investigating">Investigating</option>
                    <option value="approved">Approved</option>
                    <option value="implementing">Implementing</option>
                    <option value="completed">Completed</option>
                    <option value="verified">Verified</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Estimated Cost ($)</label>
                  <input
                    type="number"
                    name="costEstimated"
                    min="0"
                    placeholder="e.g. 5000"
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-surface"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Notes</label>
                <NoteEditor
                  name="notes"
                  rows={2}
                  placeholder="Measurement approach, baseline assumptions..."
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
                  Add Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Project Modal */}
      {editingProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-surface dark:bg-surface border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-lg p-6 shadow-xl text-slate-900 dark:text-white text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Edit Energy Project</h3>
              <button onClick={() => setEditingProject(null)} className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={e => {
                e.preventDefault();
                updateProject(editingProject);
                setEditingProject(null);
              }}
              className="space-y-3.5"
            >
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Project Name *</label>
                <input
                  type="text"
                  required
                  value={editingProject.name}
                  onChange={e => setEditingProject({ ...editingProject, name: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-surface"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Estimated kWh</label>
                  <input
                    type="number"
                    value={editingProject.kwhSavingsEstimated}
                    onChange={e =>
                      setEditingProject({ ...editingProject, kwhSavingsEstimated: Number(e.target.value) || 0 })
                    }
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-surface"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Estimated Therms</label>
                  <input
                    type="number"
                    value={editingProject.thermsSavingsEstimated}
                    onChange={e =>
                      setEditingProject({ ...editingProject, thermsSavingsEstimated: Number(e.target.value) || 0 })
                    }
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-surface"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Probability (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={editingProject.probability}
                    onChange={e =>
                      setEditingProject({ ...editingProject, probability: Number(e.target.value) || 0 })
                    }
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-surface"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Status</label>
                  <select
                    value={editingProject.status}
                    onChange={e =>
                      setEditingProject({ ...editingProject, status: e.target.value as ProjectStatus })
                    }
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-surface"
                  >
                    <option value="identified">Identified</option>
                    <option value="investigating">Investigating</option>
                    <option value="approved">Approved</option>
                    <option value="implementing">Implementing</option>
                    <option value="completed">Completed</option>
                    <option value="verified">Verified</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Owner</label>
                  <input
                    type="text"
                    value={editingProject.owner}
                    onChange={e => setEditingProject({ ...editingProject, owner: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-surface"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Due Date</label>
                  <DatePicker
                    value={editingProject.dueDate}
                    onChange={val => setEditingProject({ ...editingProject, dueDate: val })}
                  />
                </div>
              </div>

              {(editingProject.status === 'completed' || editingProject.status === 'verified') && (
                <div className="grid grid-cols-2 gap-3 p-3 bg-emerald-50 rounded-lg border border-emerald-200">
                  <div>
                    <label className="block text-emerald-900 font-semibold mb-1">Verified kWh Savings</label>
                    <input
                      type="number"
                      value={editingProject.verifiedSavingsKwh || editingProject.kwhSavingsEstimated}
                      onChange={e =>
                        setEditingProject({ ...editingProject, verifiedSavingsKwh: Number(e.target.value) || 0 })
                      }
                      className="w-full bg-surface border border-emerald-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-emerald-900 font-semibold mb-1">Verified Therms Savings</label>
                    <input
                      type="number"
                      value={editingProject.verifiedSavingsTherms || editingProject.thermsSavingsEstimated}
                      onChange={e =>
                        setEditingProject({ ...editingProject, verifiedSavingsTherms: Number(e.target.value) || 0 })
                      }
                      className="w-full bg-surface border border-emerald-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Notes</label>
                <NoteEditor
                  rows={2}
                  value={editingProject.notes || ''}
                  onChange={e => setEditingProject({ ...editingProject, notes: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-surface"
                />
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    const toDel = editingProject;
                    setEditingProject(null);
                    setProjectToDelete(toDel);
                  }}
                  className="text-rose-600 hover:text-rose-800 hover:bg-rose-50 px-2.5 py-1.5 rounded-lg font-semibold text-xs flex items-center space-x-1 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Project</span>
                </button>
                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => setEditingProject(null)}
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
        isOpen={!!projectToDelete}
        title="Delete Energy Project"
        itemName={projectToDelete?.name}
        message="Are you sure you want to delete this project? It will be removed from this site's opportunity register and savings calculations."
        confirmLabel="Delete Project"
        onConfirm={() => {
          if (projectToDelete) {
            deleteProject(projectToDelete.id);
            setProjectToDelete(null);
          }
        }}
        onCancel={() => setProjectToDelete(null)}
      />
    </div>
  );
};
