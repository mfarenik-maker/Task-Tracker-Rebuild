import React, { useState } from 'react';
import { Customer } from '../../types';
import { useApp } from '../../context/AppContext';
import { CustomerFaceplate } from './CustomerFaceplate';
import { EditFaceplateModal } from './EditFaceplateModal';
import { MilestonesTab } from './MilestonesTab';
import { MilestoneProgressBar } from './MilestoneProgressBar';
import { ProjectsTab } from './ProjectsTab';
import { TasksTab } from './TasksTab';
import { MeetingsTab } from './MeetingsTab';
import { EnergyTeamTab } from './EnergyTeamTab';
import {
  Calendar,
  FolderKanban,
  CheckSquare,
  MessageSquare,
  Users,
} from 'lucide-react';

interface CustomerDetailProps {
  customer: Customer;
}

type TabType = 'milestones' | 'projects' | 'tasks' | 'meetings' | 'team';

export const CustomerDetail: React.FC<CustomerDetailProps> = ({ customer }) => {
  const {
    programElements,
    projects,
    tasks,
    meetings,
    teamMembers,
    customerActiveTab,
    setCustomerActiveTab,
    theme,
  } = useApp();

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const activeTab = customerActiveTab || 'milestones';
  const setActiveTab = setCustomerActiveTab;

  const elementCount = programElements.filter(pe => pe.customerId === customer.id).length;
  const projectCount = projects.filter(p => p.customerId === customer.id).length;
  const taskCount = tasks.filter(t => t.customerId === customer.id && t.status !== 'completed').length;
  const meetingCount = meetings.filter(m => m.customerId === customer.id).length;
  const teamCount = teamMembers.filter(m => m.customerId === customer.id).length;

  return (
    <div className="space-y-6">
      {/* Top Customer Faceplate */}
      <CustomerFaceplate customer={customer} onEdit={() => setIsEditModalOpen(true)} />

      {/* Visual Dynamic Milestone & Curriculum Progress Bar */}
      <MilestoneProgressBar
        programElements={programElements.filter(pe => pe.customerId === customer.id)}
        meetings={meetings.filter(m => m.customerId === customer.id)}
        programName={customer.program}
        onNavigateToTab={tab => setActiveTab(tab)}
      />

      {/* Tabs Bar */}
      <div className="bg-surface dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-xl shadow-xs overflow-hidden transition-colors">
        <div className="px-4 pt-4 pb-3 border-b border-slate-200/70 dark:border-slate-800 overflow-x-auto scrollbar-none">
        <div role="tablist" className="inline-flex items-center gap-1 p-1 rounded-full bg-slate-100 dark:bg-slate-800/80 shadow-[inset_0_1px_2px_rgb(60_52_30/0.08)]">
          <button
            onClick={() => setActiveTab('milestones')}
            style={
              activeTab === 'milestones'
                ? { backgroundColor: theme.primaryColor, color: '#ffffff' }
                : undefined
            }
            data-shape="segment"
            className={`py-2 px-4 rounded-full text-xs sm:text-sm font-semibold flex items-center space-x-2 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'milestones'
                ? ''
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-surface/70 dark:hover:bg-slate-700/60'
            }`}
          >
            <Calendar
              className="w-4 h-4"
              style={activeTab === 'milestones' ? { color: '#b7d9c1' } : undefined}
            />
            <span>Program Milestones & Workshops</span>
            <span
              style={activeTab === 'milestones' ? { backgroundColor: 'rgba(255,255,255,0.2)', color: '#ffffff' } : undefined}
              className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                activeTab === 'milestones'
                  ? ''
                  : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              {elementCount}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('projects')}
            style={
              activeTab === 'projects'
                ? { backgroundColor: theme.primaryColor, color: '#ffffff' }
                : undefined
            }
            data-shape="segment"
            className={`py-2 px-4 rounded-full text-xs sm:text-sm font-semibold flex items-center space-x-2 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'projects'
                ? ''
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-surface/70 dark:hover:bg-slate-700/60'
            }`}
          >
            <FolderKanban
              className="w-4 h-4"
              style={activeTab === 'projects' ? { color: '#b7d9c1' } : undefined}
            />
            <span>Projects & Opportunities</span>
            <span
              style={activeTab === 'projects' ? { backgroundColor: 'rgba(255,255,255,0.2)', color: '#ffffff' } : undefined}
              className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                activeTab === 'projects'
                  ? ''
                  : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              {projectCount}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('tasks')}
            style={
              activeTab === 'tasks'
                ? { backgroundColor: theme.primaryColor, color: '#ffffff' }
                : undefined
            }
            data-shape="segment"
            className={`py-2 px-4 rounded-full text-xs sm:text-sm font-semibold flex items-center space-x-2 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'tasks'
                ? ''
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-surface/70 dark:hover:bg-slate-700/60'
            }`}
          >
            <CheckSquare
              className="w-4 h-4"
              style={activeTab === 'tasks' ? { color: '#b7d9c1' } : undefined}
            />
            <span>Tasks & Reminders</span>
            {taskCount > 0 ? (
              <span
                style={{ backgroundColor: `${theme.accentColor}25`, borderColor: `${theme.accentColor}50`, color: theme.mode === 'dark' ? theme.accentColor : '#92400e' }}
                className="text-[10px] border px-1.5 py-0.5 rounded-full font-bold"
              >
                {taskCount}
              </span>
            ) : (
              <span
                style={activeTab === 'tasks' ? { backgroundColor: 'rgba(255,255,255,0.2)', color: '#ffffff' } : undefined}
                className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                  activeTab === 'tasks'
                    ? ''
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                0
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('meetings')}
            style={
              activeTab === 'meetings'
                ? { backgroundColor: theme.primaryColor, color: '#ffffff' }
                : undefined
            }
            data-shape="segment"
            className={`py-2 px-4 rounded-full text-xs sm:text-sm font-semibold flex items-center space-x-2 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'meetings'
                ? ''
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-surface/70 dark:hover:bg-slate-700/60'
            }`}
          >
            <MessageSquare
              className="w-4 h-4"
              style={activeTab === 'meetings' ? { color: '#b7d9c1' } : undefined}
            />
            <span>Meeting Logs & Notes</span>
            <span
              style={activeTab === 'meetings' ? { backgroundColor: 'rgba(255,255,255,0.2)', color: '#ffffff' } : undefined}
              className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                activeTab === 'meetings'
                  ? ''
                  : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              {meetingCount}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('team')}
            style={
              activeTab === 'team'
                ? { backgroundColor: theme.primaryColor, color: '#ffffff' }
                : undefined
            }
            data-shape="segment"
            className={`py-2 px-4 rounded-full text-xs sm:text-sm font-semibold flex items-center space-x-2 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'team'
                ? ''
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-surface/70 dark:hover:bg-slate-700/60'
            }`}
          >
            <Users
              className="w-4 h-4"
              style={activeTab === 'team' ? { color: '#b7d9c1' } : undefined}
            />
            <span>Energy Team</span>
            <span
              style={activeTab === 'team' ? { backgroundColor: 'rgba(255,255,255,0.2)', color: '#ffffff' } : undefined}
              className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                activeTab === 'team'
                  ? ''
                  : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              {teamCount}
            </span>
          </button>
        </div>
        </div>

        {/* Tab Body */}
        <div className="p-6">
          {activeTab === 'milestones' && <MilestonesTab customer={customer} />}
          {activeTab === 'projects' && <ProjectsTab customer={customer} />}
          {activeTab === 'tasks' && <TasksTab customer={customer} />}
          {activeTab === 'meetings' && <MeetingsTab customer={customer} />}
          {activeTab === 'team' && <EnergyTeamTab customer={customer} />}
        </div>
      </div>

      {/* Edit Faceplate Modal */}
      {isEditModalOpen && (
        <EditFaceplateModal
          customer={customer}
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
        />
      )}
    </div>
  );
};
