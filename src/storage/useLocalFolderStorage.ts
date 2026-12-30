import { useState, useEffect, useRef, useCallback } from 'react';
import {
  AppDataPayload,
  BackupItem,
  StorageError,
  StorageSyncStatus,
} from './StorageTypes';
import { LocalFolderProvider, DATA_FILE_NAME } from './LocalFolderProvider';
import {
  DEFAULT_CUSTOMERS,
  DEFAULT_PROJECTS,
  DEFAULT_TASKS,
  DEFAULT_MEETINGS,
  DEFAULT_TEAM_MEMBERS,
  DEFAULT_INTERNAL_DIRECTORY,
  DEFAULT_PROGRAM_TEMPLATES,
  DEFAULT_PROGRAM_ELEMENTS,
  DEFAULT_MEETING_TEMPLATES,
  DEFAULT_PERSONAL_GOALS,
  DEFAULT_IMPROVEMENT_INITIATIVES,
  DEFAULT_REMINDER_SETTINGS,
} from '../data/defaultData';
import { CURRENT_SCHEMA_VERSION } from './schemaValidator';

interface UseLocalFolderStorageProps {
  getCurrentData: () => AppDataPayload;
  onDataLoaded: (data: AppDataPayload) => void;
  isDataDirty: boolean;
  /**
   * Increases by one on every in-memory data change. Used to (a) restart the 3-second
   * autosave timer after each edit and (b) tell whether edits happened while a save
   * was running, so those edits are never marked as saved without being written.
   */
  dataRevision: number;
  onSaveSuccess: () => void;
}

export function useLocalFolderStorage({
  getCurrentData,
  onDataLoaded,
  isDataDirty,
  dataRevision,
  onSaveSuccess,
}: UseLocalFolderStorageProps) {
  const [provider] = useState(() => new LocalFolderProvider());

  const [syncStatus, setSyncStatus] = useState<StorageSyncStatus>('uninitialized');
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(null);
  const [folderName, setFolderName] = useState<string | null>(null);
  const [isSupported, setIsSupported] = useState<boolean>(() => provider.isSupported());
  const [hasFolderHandle, setHasFolderHandle] = useState<boolean>(false);
  const [isDisconnected, setIsDisconnected] = useState<boolean>(false);
  const [isWorkspaceUninitialized, setIsWorkspaceUninitialized] = useState(false);
  const [startupError, setStartupError] = useState<StorageError | null>(null);
  const [showConflictModal, setShowConflictModal] = useState(false);
  const [conflictDiskTime, setConflictDiskTime] = useState<number | null>(null);
  const [externalChangeDetected, setExternalChangeDetected] = useState(false);

  // Optional Encryption State
  const [encryptionPassphrase, setEncryptionPassphraseState] = useState<string | null>(() => {
    // Session in-memory only
    return null;
  });
  // Ref copy so a save started right after changing the passphrase uses the NEW value
  // (previously the first save after turning the lock on was still written unencrypted).
  const encryptionPassphraseRef = useRef<string | null>(null);
  const setEncryptionPassphrase = useCallback((passphrase: string | null) => {
    encryptionPassphraseRef.current = passphrase;
    setEncryptionPassphraseState(passphrase);
  }, []);

  // Non-blocking save error (shown as a banner; edits stay in memory and can be retried)
  const [saveError, setSaveError] = useState<StorageError | null>(null);

  // Always-current references used by the save worker
  const getCurrentDataRef = useRef(getCurrentData);
  getCurrentDataRef.current = getCurrentData;
  const onSaveSuccessRef = useRef(onSaveSuccess);
  onSaveSuccessRef.current = onSaveSuccess;
  const dataRevisionRef = useRef(dataRevision);
  dataRevisionRef.current = dataRevision;
  const [needsPassphrase, setNeedsPassphrase] = useState(false);
  const [pendingEncryptedPkg, setPendingEncryptedPkg] = useState<{
    salt: string;
    iv: string;
    ciphertext: string;
    checksum: string;
  } | null>(null);

  const [backups, setBackups] = useState<BackupItem[]>([]);
  const [isBackupsLoading, setIsBackupsLoading] = useState(false);

  const isSavingRef = useRef(false);
  const hasPendingSaveRef = useRef(false);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // STARTUP FLOW
  const runStartupLoad = useCallback(async () => {
    setStartupError(null);
    setIsWorkspaceUninitialized(false);
    setNeedsPassphrase(false);
    setExternalChangeDetected(false);

    if (!provider.isSupported()) {
      setIsSupported(false);
      setSyncStatus('error');
      setStartupError({
        message: 'Please open this app in Microsoft Edge or Google Chrome (File System Access API required).',
      });
      return;
    }

    const hasHandle = await provider.hasStoredHandle();
    setHasFolderHandle(hasHandle);

    if (!hasHandle) {
      // Step 3a: No folder chosen yet. Show "Choose your data folder" screen.
      setSyncStatus('uninitialized');
      return;
    }

    setSyncStatus('loading');
    const loadRes = await provider.load();

    if (loadRes.status === 'unsupported') {
      setIsSupported(false);
      setSyncStatus('error');
      setStartupError({
        message: 'Please open this app in Microsoft Edge or Google Chrome.',
      });
      return;
    }

    if (loadRes.status === 'disconnected') {
      // Step 3b: Needs permission reconnect
      setIsDisconnected(true);
      setSyncStatus('disconnected');
      setFolderName(provider.getFolderName());
      return;
    }

    if (loadRes.status === 'not_found') {
      // Step 3d: sem-coach-data.json does not exist yet. One-time setup screen.
      setIsWorkspaceUninitialized(true);
      setSyncStatus('uninitialized');
      setFolderName(provider.getFolderName());
      return;
    }

    if (loadRes.status === 'needs_passphrase') {
      // Encrypted file requires passphrase
      setNeedsPassphrase(true);
      setPendingEncryptedPkg({
        salt: loadRes.salt,
        iv: loadRes.iv,
        ciphertext: loadRes.ciphertext,
        checksum: loadRes.checksum,
      });
      setFolderName(provider.getFolderName());
      setSyncStatus('uninitialized');
      return;
    }

    if (loadRes.status === 'error') {
      setStartupError(loadRes.error);
      setSyncStatus('error');
      setFolderName(provider.getFolderName());
      return;
    }

    if (loadRes.status === 'success') {
      onDataLoaded(loadRes.data);
      setLastSavedAt(loadRes.lastModified);
      setFolderName(provider.getFolderName());
      setSyncStatus('saved');
      setIsDisconnected(false);
      setIsWorkspaceUninitialized(false);
    }
  }, [provider, onDataLoaded]);

  useEffect(() => {
    runStartupLoad();
  }, [runStartupLoad]);

  // SINGLE-FLIGHT SAVE WORKER
  // Reads data, passphrase and revision through refs so it always saves the latest state,
  // including the follow-up save queued while another save was running.
  const executeSaveRef = useRef<(forceOverwrite?: boolean) => Promise<void>>(async () => {});
  const executeSave = useCallback(
    (forceOverwrite: boolean = false): Promise<void> => executeSaveRef.current(forceOverwrite),
    []
  );
  executeSaveRef.current = async (forceOverwrite: boolean = false): Promise<void> => {
    if (!provider.canSave()) {
      console.warn('[Save Guard] Saving rejected: workspace is not loaded or initialized.');
      return;
    }

    if (isSavingRef.current) {
      hasPendingSaveRef.current = true;
      return;
    }

    isSavingRef.current = true;
    setSyncStatus('saving');

    let savedEverything = false;
    try {
      const revisionAtStart = dataRevisionRef.current;
      const payload = getCurrentDataRef.current();
      const result = await provider.save(payload, forceOverwrite, encryptionPassphraseRef.current);

      if (result.status === 'success') {
        setLastSavedAt(result.lastModified);
        setShowConflictModal(false);
        setExternalChangeDetected(false);
        setSaveError(null);
        if (dataRevisionRef.current === revisionAtStart) {
          // Nothing changed while saving: everything in memory is now on disk.
          savedEverything = true;
          setSyncStatus('saved');
          onSaveSuccessRef.current();
        } else {
          // Edits arrived during the save: keep them marked unsaved and save again.
          setSyncStatus('unsaved');
          hasPendingSaveRef.current = true;
        }
      } else if (result.status === 'conflict') {
        setSyncStatus('conflict');
        setConflictDiskTime(result.diskLastModified);
        setShowConflictModal(true);
      } else if (result.status === 'disconnected') {
        setSyncStatus('disconnected');
        setIsDisconnected(true);
      } else {
        setSyncStatus('error');
        setSaveError(result.error);
      }
    } catch (err: unknown) {
      console.error('[Storage Save Error]', err);
      setSyncStatus('error');
      setSaveError({
        message: err instanceof Error ? err.message : String(err),
      });
    } finally {
      isSavingRef.current = false;
      if (hasPendingSaveRef.current && !savedEverything) {
        hasPendingSaveRef.current = false;
        void executeSaveRef.current(false);
      } else {
        hasPendingSaveRef.current = false;
      }
    }
  };

  // DEBOUNCED SAVE: ~3 seconds after last edit
  useEffect(() => {
    if (!isDataDirty || !provider.canSave()) {
      return;
    }

    setSyncStatus('unsaved');

    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    saveTimeoutRef.current = setTimeout(() => {
      executeSave(false);
    }, 3000);

    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, [isDataDirty, dataRevision, provider, executeSave]);

  // BEFOREUNLOAD WARNING FOR UNSAVED CHANGES
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (
        syncStatus === 'unsaved' ||
        syncStatus === 'saving' ||
        syncStatus === 'error' ||
        syncStatus === 'conflict' ||
        isDataDirty
      ) {
        e.preventDefault();
        e.returnValue = 'You have unsaved changes that have not yet written to disk.';
        return e.returnValue;
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [syncStatus, isDataDirty]);

  // PERIODIC LOCAL DISK CHECK: every 30 seconds
  useEffect(() => {
    if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);

    pollIntervalRef.current = setInterval(async () => {
      if (provider.canSave() && !isSavingRef.current) {
        const check = await provider.checkExternalChange();
        if (check.changed) {
          setExternalChangeDetected(true);
          setConflictDiskTime(check.diskLastModified || null);
        }
      }
    }, 30000);

    return () => {
      if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
    };
  }, [provider]);

  // USER ACTION: CHOOSE FOLDER
  const chooseFolder = async (): Promise<void> => {
    try {
      const res = await provider.chooseFolder();
      setFolderName(res.folderName);
      setHasFolderHandle(true);
      await runStartupLoad();
    } catch (err: unknown) {
      const storageErr = err as StorageError;
      if (storageErr?.code !== 'USER_CANCELLED') {
        setStartupError(storageErr);
        setSyncStatus('error');
      }
    }
  };

  // USER ACTION: RECONNECT PERMISSION
  const reconnectFolder = async (): Promise<void> => {
    const res = await provider.reconnect();
    if (res.success) {
      setIsDisconnected(false);
      if (res.folderName) setFolderName(res.folderName);
      await runStartupLoad();
    } else {
      setStartupError({
        message: 'Permission was not granted to the data folder. Please click Reconnect and allow access.',
      });
      setSyncStatus('disconnected');
    }
  };

  // USER ACTION: SUBMIT PASSPHRASE FOR ENCRYPTED FILE
  const submitPassphrase = async (passphrase: string): Promise<boolean> => {
    if (!pendingEncryptedPkg) return false;
    setSyncStatus('loading');

    let res;
    try {
      res = await provider.decryptAndLoad(pendingEncryptedPkg, passphrase);
    } catch (err: unknown) {
      setSyncStatus('uninitialized');
      throw err;
    }
    if (res.status === 'success') {
      setStartupError(null);
      setEncryptionPassphrase(passphrase);
      onDataLoaded(res.data);
      setLastSavedAt(res.lastModified);
      setNeedsPassphrase(false);
      setPendingEncryptedPkg(null);
      setSyncStatus('saved');
      return true;
    }
    // Wrong passphrase: stay on the passphrase screen (it shows its own message)
    // instead of setting a blocking error that survives a later correct attempt.
    setSyncStatus('uninitialized');
    return false;
  };

  // USER ACTION: INITIALIZE WORKSPACE (One-Time Setup on Not Found)
  const initializeWorkspace = async (
    choice: 'empty' | 'sample' | 'import_json' | 'import_legacy',
    importedPayload?: AppDataPayload,
    passphrase?: string
  ): Promise<void> => {
    setSyncStatus('saving');
    let initialPayload: AppDataPayload;

    if (choice === 'sample') {
      initialPayload = {
        schemaVersion: CURRENT_SCHEMA_VERSION,
        customers: DEFAULT_CUSTOMERS,
        teamMembers: DEFAULT_TEAM_MEMBERS,
        internalDirectory: DEFAULT_INTERNAL_DIRECTORY,
        programTemplates: DEFAULT_PROGRAM_TEMPLATES,
        programElements: DEFAULT_PROGRAM_ELEMENTS,
        projects: DEFAULT_PROJECTS,
        tasks: DEFAULT_TASKS,
        meetings: DEFAULT_MEETINGS,
        meetingTemplates: DEFAULT_MEETING_TEMPLATES,
        personalGoals: DEFAULT_PERSONAL_GOALS,
        improvementInitiatives: DEFAULT_IMPROVEMENT_INITIATIVES,
        reminderSettings: DEFAULT_REMINDER_SETTINGS,
        exportedAt: new Date().toISOString(),
      };
    } else if ((choice === 'import_json' || choice === 'import_legacy') && importedPayload) {
      initialPayload = {
        ...importedPayload,
        schemaVersion: CURRENT_SCHEMA_VERSION,
        exportedAt: new Date().toISOString(),
      };
    } else {
      // Start empty
      initialPayload = {
        schemaVersion: CURRENT_SCHEMA_VERSION,
        customers: [],
        teamMembers: [],
        internalDirectory: [],
        programTemplates: DEFAULT_PROGRAM_TEMPLATES,
        programElements: DEFAULT_PROGRAM_ELEMENTS,
        projects: [],
        tasks: [],
        meetings: [],
        meetingTemplates: DEFAULT_MEETING_TEMPLATES,
        personalGoals: [],
        improvementInitiatives: [],
        reminderSettings: DEFAULT_REMINDER_SETTINGS,
        exportedAt: new Date().toISOString(),
      };
    }

    try {
      const activePassphrase = passphrase || encryptionPassphraseRef.current;
      if (passphrase) setEncryptionPassphrase(passphrase);

      const res = await provider.initializeWorkspace(initialPayload, activePassphrase);
      onDataLoaded(initialPayload);
      setLastSavedAt(res.lastModified);
      setIsWorkspaceUninitialized(false);
      setSyncStatus('saved');
      onSaveSuccess();
    } catch (err: unknown) {
      const storageErr = err as StorageError;
      setStartupError({
        message: storageErr?.message || 'Failed to initialize master file in folder.',
      });
      setSyncStatus('error');
    }
  };

  // CONFLICT RESOLUTION: "Load the file on disk (discard my unsaved edits)"
  const loadSavedVersion = async () => {
    setShowConflictModal(false);
    setExternalChangeDetected(false);
    setSyncStatus('loading');
    const loadRes = await provider.load();
    if (loadRes.status === 'success') {
      onDataLoaded(loadRes.data);
      setLastSavedAt(loadRes.lastModified);
      setSyncStatus('saved');
      onSaveSuccess();
    } else if (loadRes.status === 'error') {
      setStartupError(loadRes.error);
      setSyncStatus('error');
    }
  };

  // CONFLICT RESOLUTION: "Overwrite with mine"
  const overwriteWithMine = async () => {
    setShowConflictModal(false);
    setExternalChangeDetected(false);
    await executeSave(true);
  };

  // CONFLICT RESOLUTION: "Save mine as a separate file"
  const downloadMineAsFile = () => {
    const payload = getCurrentData();
    const jsonStr = JSON.stringify(payload, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sem-coach-conflict-backup-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // BACKUPS MANAGEMENT
  const refreshBackups = useCallback(async () => {
    if (!provider.canSave()) return;
    setIsBackupsLoading(true);
    try {
      const list = await provider.listBackups();
      setBackups(list);
    } catch (err) {
      console.warn('[Fetch Backups Notice]', err);
    } finally {
      setIsBackupsLoading(false);
    }
  }, [provider]);

  const restoreFromBackup = async (backupName: string): Promise<boolean> => {
    setSyncStatus('loading');
    try {
      const res = await provider.restoreBackup(backupName, encryptionPassphraseRef.current);
      if (res.status === 'success') {
        onDataLoaded(res.data);
        const saveRes = await provider.save(res.data, true, encryptionPassphraseRef.current);
        if (saveRes.status === 'success') {
          setSyncStatus('saved');
          setLastSavedAt(saveRes.lastModified);
          setSaveError(null);
          onSaveSuccess();
          return true;
        }
        // Restored into the app but NOT written to disk: report failure honestly.
        if (saveRes.status === 'disconnected') {
          setIsDisconnected(true);
          setSyncStatus('disconnected');
        } else {
          setSyncStatus('error');
          setSaveError(
            saveRes.status === 'error' || saveRes.status === 'conflict'
              ? saveRes.error
              : { message: 'Restored backup could not be written to the data folder.' }
          );
        }
        return false;
      }
      setSyncStatus(provider.canSave() ? 'saved' : 'error');
      if (res.status === 'error') {
        setSaveError(res.error);
      }
    } catch (err) {
      console.error('[Restore Backup Error]', err);
      setSyncStatus('error');
    }
    return false;
  };

  return {
    syncStatus,
    lastSavedAt,
    folderName,
    dataFileName: DATA_FILE_NAME,
    isSupported,
    hasFolderHandle,
    isDisconnected,
    isWorkspaceUninitialized,
    startupError,
    saveError,
    dismissSaveError: () => setSaveError(null),
    showConflictModal,
    conflictDiskTime,
    externalChangeDetected,
    dismissExternalChangeBanner: () => setExternalChangeDetected(false),
    needsPassphrase,
    submitPassphrase,
    encryptionPassphrase,
    setEncryptionPassphrase,
    backups,
    isBackupsLoading,
    chooseFolder,
    reconnectFolder,
    retryStartup: runStartupLoad,
    saveNow: () => executeSave(false),
    initializeWorkspace,
    loadSavedVersion,
    overwriteWithMine,
    downloadMineAsFile,
    refreshBackups,
    restoreFromBackup,
  };
}
