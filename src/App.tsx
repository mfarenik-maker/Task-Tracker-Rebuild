import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Sidebar } from './components/Sidebar';
import { TopNavbar } from './components/Navigation/TopNavbar';
import { Dashboard } from './components/Dashboard/Dashboard';
import { CustomersView } from './components/Customers/CustomersView';
import { CustomerDetail } from './components/CustomerDetail/CustomerDetail';
import { SettingsView } from './components/Settings/SettingsView';
import { PersonalGoalsView } from './components/PersonalGoals/PersonalGoalsView';
import { InitiativesView } from './components/Initiatives/InitiativesView';
import { AddCustomerModal } from './components/Modals/AddCustomerModal';
import { EmailReminderModal } from './components/Modals/EmailReminderModal';
import { EditProfileModal } from './components/Modals/EditProfileModal';
import { FolderSelectScreen } from './components/Storage/FolderSelectScreen';
import { ReconnectFolderScreen } from './components/Storage/ReconnectFolderScreen';
import { PassphraseScreen } from './components/Storage/PassphraseScreen';
import { FolderErrorScreen } from './components/Storage/FolderErrorScreen';
import { WorkspaceInitScreen } from './components/Storage/WorkspaceInitScreen';
import { ConflictDialog } from './components/Storage/ConflictDialog';
import { ChevronRight } from 'lucide-react';

const AppContent: React.FC = () => {
  const {
    currentView,
    selectedCustomerId,
    customers,
    emailModalTask,
    setEmailModalTask,
    isEditProfileModalOpen,
    setIsEditProfileModalOpen,
    isSidebarHidden,
    toggleSidebar,
    // Storage & Startup flow states
    isSupported,
    hasFolderHandle,
    isDisconnected,
    needsPassphrase,
    folderName,
    startupError,
    chooseFolder,
    reconnectFolder,
    submitPassphrase,
    retryStartup,
    isWorkspaceUninitialized,
    initializeWorkspace,
    showConflictModal,
    loadSavedVersion,
    overwriteWithMine,
    downloadMineAsFile,
  } = useApp();

  // 1. Browser unsupported OR no folder chosen yet
  if (!isSupported || !hasFolderHandle) {
    return (
      <FolderSelectScreen
        isSupported={isSupported}
        onChooseFolder={chooseFolder}
        onManualImportFallback={(payload) => {
          initializeWorkspace('import_json', payload);
        }}
      />
    );
  }

  // 2. Folder handle exists in IndexedDB, but permission needs to be re-granted by user click
  if (isDisconnected) {
    return (
      <ReconnectFolderScreen
        folderName={folderName}
        onReconnect={reconnectFolder}
        onChooseDifferentFolder={chooseFolder}
      />
    );
  }

  // 3. Data file exists but is AES-GCM encrypted
  if (needsPassphrase) {
    return (
      <PassphraseScreen
        onSubmit={submitPassphrase}
        onResetFolder={chooseFolder}
      />
    );
  }

  // 4. Blocking Error Screen if folder read encountered an unexpected I/O or syntax error
  if (startupError) {
    return (
      <FolderErrorScreen
        error={startupError}
        onRetry={retryStartup}
        onChooseDifferentFolder={chooseFolder}
      />
    );
  }

  // 5. One-time Workspace Initialization Screen if sem-coach-data.json does not exist
  if (isWorkspaceUninitialized) {
    return (
      <WorkspaceInitScreen
        folderName={folderName || 'Selected Folder'}
        onInitialize={initializeWorkspace}
      />
    );
  }

  const currentCustomer = selectedCustomerId
    ? customers.find(c => c.id === selectedCustomerId)
    : null;

  return (
    <div className="flex min-h-screen bg-[var(--page-bg)] dark:bg-[var(--page-bg)] text-slate-800 dark:text-slate-100 font-sans transition-colors duration-200 relative">
      {/* Sidebar Navigation */}
      <Sidebar />

      {/* Outside edge arrow button to show/restore sidebar when hidden */}
      {isSidebarHidden && (
        <button
          type="button"
          onClick={toggleSidebar}
          className="fixed left-0 top-20 z-40 h-8 px-2.5 bg-surface dark:bg-slate-800 border border-l-0 border-slate-300 dark:border-slate-700 hover:border-amber-500/80 dark:hover:border-amber-400 shadow-md hover:shadow-xl rounded-r-xl flex items-center gap-1.5 text-slate-700 hover:text-amber-600 dark:text-slate-200 dark:hover:text-amber-400 transition-all hover:pr-3.5 cursor-pointer group focus:outline-hidden"
          title="Click arrow to show sidebar (Ctrl+B)"
          aria-label="Click arrow to show sidebar"
        >
          <ChevronRight className="w-4 h-4 stroke-[2.5] text-amber-500 group-hover:translate-x-0.5 transition-transform" />
          <span className="text-[11px] font-bold">
            Show Sidebar
          </span>
        </button>
      )}

      {/* Main Workspace Area */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Top Navigation Bar with Global Search & Sidebar Toggle */}
        <TopNavbar />

        <main
          className={`flex-1 p-4 sm:p-6 md:p-8 w-full mx-auto transition-all ${
            isSidebarHidden ? 'max-w-[1600px]' : 'max-w-7xl'
          }`}
        >
          {selectedCustomerId && currentCustomer ? (
            <CustomerDetail key={currentCustomer.id} customer={currentCustomer} />
          ) : currentView === 'customers' ? (
            <CustomersView />
          ) : currentView === 'goals' ? (
            <PersonalGoalsView />
          ) : currentView === 'initiatives' ? (
            <InitiativesView />
          ) : currentView === 'settings' ? (
            <SettingsView />
          ) : (
            <Dashboard />
          )}
        </main>
      </div>

      {/* Modals */}
      <AddCustomerModal />
      {emailModalTask && (
        <EmailReminderModal
          task={emailModalTask}
          onClose={() => setEmailModalTask(null)}
        />
      )}
      <EditProfileModal
        isOpen={isEditProfileModalOpen}
        onClose={() => setIsEditProfileModalOpen(false)}
      />
      <ConflictDialog
        isOpen={showConflictModal}
        onLoadSaved={loadSavedVersion}
        onOverwrite={overwriteWithMine}
        onDownloadMine={downloadMineAsFile}
      />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
