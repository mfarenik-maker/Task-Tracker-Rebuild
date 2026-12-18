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
      <div className="bg-white dark:bg-[#0f172a] border border-slate-200/90 dark:border-slate-800 rounded-xl shadow-xs overflow-hidden transition-colors">
        <div className="flex border-b border-slate-200/80 dark:border-slate-800 px-4 space-x-1 sm:space-x-3 overflow-x-auto scrollbar-none bg-slate-50/50 dark:bg-slate-900/60">
          <button
            onClick={() => setActiveTab('milestones')}
            style={
              activeTab === 'milestones'
                ? { borderColor: theme.accentColor, color: theme.mode === 'dark' ? '#ffffff' : theme.primaryColor }
                : undefined
            }
            className={`py-3 px-3 text-xs sm:text-sm font-bold flex items-center space-x-2 border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'milestones'
                ? ''
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Calendar
              className="w-4 h-4"
              style={activeTab === 'milestones' ? { color: theme.accentColor } : undefined}
            />
            <span>Program Milestones & Workshops</span>
            <span
              style={activeTab === 'milestones' ? { backgroundColor: theme.primaryColor, color: '#ffffff' } : undefined}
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
                ? { borderColor: theme.accentColor, color: theme.mode === 'dark' ? '#ffffff' : theme.primaryColor }
                : undefined
            }
            className={`py-3 px-3 text-xs sm:text-sm font-bold flex items-center space-x-2 border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'projects'
                ? ''
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <FolderKanban
              className="w-4 h-4"
              style={activeTab === 'projects' ? { color: theme.accentColor } : undefined}
            />
            <span>Projects & Opportunities</span>
            <span
              style={activeTab === 'projects' ? { backgroundColor: theme.primaryColor, color: '#ffffff' } : undefined}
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
                ? { borderColor: theme.accentColor, color: theme.mode === 'dark' ? '#ffffff' : theme.primaryColor }
                : undefined
            }
            className={`py-3 px-3 text-xs sm:text-sm font-bold flex items-center space-x-2 border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'tasks'
                ? ''
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <CheckSquare
              className="w-4 h-4"
              style={activeTab === 'tasks' ? { color: theme.accentColor } : undefined}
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
                style={activeTab === 'tasks' ? { backgroundColor: theme.primaryColor, color: '#ffffff' } : undefined}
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
                ? { borderColor: theme.accentColor, color: theme.mode === 'dark' ? '#ffffff' : theme.primaryColor }
                : undefined
            }
            className={`py-3 px-3 text-xs sm:text-sm font-bold flex items-center space-x-2 border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'meetings'
                ? ''
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <MessageSquare
              className="w-4 h-4"
              style={activeTab === 'meetings' ? { color: theme.accentColor } : undefined}
            />
            <span>Meeting Logs & Notes</span>
            <span
              style={activeTab === 'meetings' ? { backgroundColor: theme.primaryColor, color: '#ffffff' } : undefined}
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
                ? { borderColor: theme.accentColor, color: theme.mode === 'dark' ? '#ffffff' : theme.primaryColor }
                : undefined
            }
            className={`py-3 px-3 text-xs sm:text-sm font-bold flex items-center space-x-2 border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'team'
                ? ''
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Users
              className="w-4 h-4"
              style={activeTab === 'team' ? { color: theme.accentColor } : undefined}
            />
            <span>Energy Team</span>
            <span
              style={activeTab === 'team' ? { backgroundColor: theme.primaryColor, color: '#ffffff' } : undefined}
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
