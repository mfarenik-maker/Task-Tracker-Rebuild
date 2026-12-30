import React, { useState, useRef, useEffect } from 'react';
import { toLocalDateString } from '../../utils/localDate';
import { useApp } from '../../context/AppContext';
import { encryptData, decryptData, EncryptedPackage } from '../../utils/security';
import { validateAppDataPayload, CURRENT_SCHEMA_VERSION } from '../../storage/schemaValidator';
import {
  Lock,
  ShieldCheck,
  Key,
  FileSpreadsheet,
  Download,
  Upload,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  FolderSync,
  HardDrive,
  Check,
  RefreshCw,
  Mail,
  Send,
  Clock,
  Loader2,
  ShieldAlert,
  History,
  Folder,
} from 'lucide-react';

export const SecurityVaultTab: React.FC = () => {
  const {
    customers,
    teamMembers,
    programTemplates,
    programElements,
    projects,
    tasks,
    meetings,
    meetingTemplates,
    personalGoals,
    improvementInitiatives,
    internalDirectory,
    theme,
    syncStatus,
    lastSavedAt,
    folderName,
    dataFileName,
    saveNow,
    isSaving,
    backups,
    isBackupsLoading,
    refreshBackups,
    restoreFromBackup,
    coachEmailSettings,
    setCoachEmailSettings,
    coachProfile,
    setCoachProfile,
    setIsEditProfileModalOpen,
    sendTestEmail,
    importDatabaseJson,
    encryptionPassphrase,
    setEncryptionPassphrase,
    chooseFolder,
    reconnectFolder,
  } = useApp();

  const [selectedBackupToRestore, setSelectedBackupToRestore] = useState<string | null>(null);
  const [isRestoringBackup, setIsRestoringBackup] = useState(false);

  useEffect(() => {
    refreshBackups();
  }, [refreshBackups]);

  // Encryption setup state
  const [masterPassphrase, setMasterPassphrase] = useState('');
  const [confirmPassphrase, setConfirmPassphrase] = useState('');
  const [showPassphrase, setShowPassphrase] = useState(false);
  const [isEncrypting, setIsEncrypting] = useState(false);
  const [isDecrypting, setIsDecrypting] = useState(false);

  // Restore/Import vault state
  const [restorePassphrase, setRestorePassphrase] = useState('');
  const [showRestorePassphrase, setShowRestorePassphrase] = useState(false);
  const [selectedVaultFile, setSelectedVaultFile] = useState<File | null>(null);

  const [securityMessage, setSecurityMessage] = useState<{
    text: string;
    type: 'success' | 'error';
  } | null>(null);

  const [isSendingEmailTest, setIsSendingEmailTest] = useState(false);

  const handleSendTestEmailToOutlook = () => {
    setIsSendingEmailTest(true);
    try {
      const res = sendTestEmail(
        coachEmailSettings.defaultOutlookEmail,
        undefined,
        'Verification ping dispatched from SEM Coach Security & Data Vault.',
        coachProfile.name
      );
      setSecurityMessage({
        text: res.message,
        type: res.success ? 'success' : 'error',
      });
    } catch (err: unknown) {
      setSecurityMessage({
        text: `Email test error: ${err instanceof Error ? err.message : String(err)}`,
        type: 'error',
      });
    } finally {
      setIsSendingEmailTest(false);
    }
  };

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Encrypted .semvault file export (includes ALL sections + schemaVersion)
  const handleExportEncryptedVault = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!masterPassphrase || masterPassphrase.length < 8) {
      setSecurityMessage({
        text: 'Master Passphrase must be at least 8 characters for AES-256 security.',
        type: 'error',
      });
      return;
    }
    if (masterPassphrase !== confirmPassphrase) {
      setSecurityMessage({ text: 'Passphrases do not match. Please verify.', type: 'error' });
      return;
    }

    try {
      setIsEncrypting(true);
      const rawPayload = JSON.stringify({
        schemaVersion: CURRENT_SCHEMA_VERSION,
        exportedAt: new Date().toISOString(),
        customers,
        teamMembers,
        internalDirectory,
        programTemplates,
        programElements,
        projects,
        tasks,
        meetings,
        meetingTemplates,
        personalGoals,
        improvementInitiatives,
        coachProfile,
        theme,
      });

      const encryptedPackage: EncryptedPackage = await encryptData(rawPayload, masterPassphrase);

      const blob = new Blob([JSON.stringify(encryptedPackage, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sem-encrypted-vault-${toLocalDateString()}.semvault`;
      a.click();
      URL.revokeObjectURL(url);

      setSecurityMessage({
        text: 'Encrypted Vault (.semvault) generated with AES-GCM-256! Contains all portfolio data, templates, and settings.',
        type: 'success',
      });
    } catch (err: unknown) {
      setSecurityMessage({
        text: `Encryption error: ${err instanceof Error ? err.message : String(err)}`,
        type: 'error',
      });
    } finally {
      setIsEncrypting(false);
    }
  };

  const handleConfirmRestoreBackup = async () => {
    if (!selectedBackupToRestore) return;
    setIsRestoringBackup(true);
    try {
      const ok = await restoreFromBackup(selectedBackupToRestore);
      if (ok) {
        setSecurityMessage({
          text: `Successfully restored database snapshot: "${selectedBackupToRestore}"`,
          type: 'success',
        });
        setSelectedBackupToRestore(null);
      } else {
        setSecurityMessage({
          text: `Failed to restore snapshot "${selectedBackupToRestore}". Please check folder permissions.`,
          type: 'error',
        });
      }
    } catch (err: unknown) {
      setSecurityMessage({
        text: `Error restoring backup: ${err instanceof Error ? err.message : String(err)}`,
        type: 'error',
      });
    } finally {
      setIsRestoringBackup(false);
    }
  };

  // Restore Encrypted Vault (.semvault) with Zod validation
  const handleDecryptVault = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVaultFile) {
      setSecurityMessage({ text: 'Please select a .semvault file from your computer.', type: 'error' });
      return;
    }
    if (!restorePassphrase) {
      setSecurityMessage({ text: 'Enter the master passphrase used to encrypt this vault.', type: 'error' });
      return;
    }

    try {
      setIsDecrypting(true);
      const text = await selectedVaultFile.text();
      let pkg: EncryptedPackage;
      try {
        pkg = JSON.parse(text);
      } catch {
        throw new Error('Selected file is not valid JSON.');
      }

      const decryptedJson = await decryptData(pkg, restorePassphrase);
      let parsed: unknown;
      try {
        parsed = JSON.parse(decryptedJson);
      } catch {
        throw new Error('Decrypted content is not valid JSON.');
      }

      const validation = validateAppDataPayload(parsed);
      if (!validation.success) {
        throw new Error(
          `Validation failed in section [${validation.failedSection}]: ${validation.errorMessage}`
        );
      }

      const res = importDatabaseJson(validation.data);
      if (res.success) {
        setSecurityMessage({
          text: `Vault decrypted with AES-256 and verified via SHA-256 checksum! ${res.message}`,
          type: 'success',
        });
        setSelectedVaultFile(null);
        setRestorePassphrase('');
      } else {
        setSecurityMessage({ text: res.message, type: 'error' });
      }
    } catch (err: unknown) {
      setSecurityMessage({
        text: `Decryption failed: ${err instanceof Error ? err.message : String(err)}`,
        type: 'error',
      });
    } finally {
      setIsDecrypting(false);
    }
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Top Architecture Banner */}
      <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex items-start space-x-3">
        <div
          className="p-2 rounded-lg shrink-0 mt-0.5 shadow-2xs text-white"
          style={{ backgroundColor: theme.primaryColor }}
        >
          <ShieldCheck className="w-5 h-5" style={{ color: theme.accentColor }} />
        </div>
        <div>
          <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <span>Client-Side Local Storage & Privacy Isolation</span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full border bg-emerald-100 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200 border-emerald-300 dark:border-emerald-800">
              Local Data Protection Active
            </span>
          </h4>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
            Customer data is saved only to the chosen local folder in your synced company OneDrive. This page makes no network requests with your data. Daily reminder emails are sent by the optional helper on your PC through your own Outlook, and include only task titles, dates, priorities and statuses (customer names only if you opt in).
          </p>
        </div>
      </div>

      {securityMessage && (
        <div
          className={`p-3 rounded-xl border text-xs flex items-center justify-between shadow-2xs ${
            securityMessage.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
              : 'bg-red-50 dark:bg-red-950/50 border-red-200 dark:border-red-800 text-red-800 dark:text-red-200'
          }`}
        >
          <div className="flex items-center space-x-2">
            {securityMessage.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
            )}
            <span className="font-medium">{securityMessage.text}</span>
          </div>
          <button
            onClick={() => setSecurityMessage(null)}
            className="text-xs font-bold px-1.5 py-0.5 hover:opacity-75 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* SECTION 1: Local Data Folder Status & Verified Properties */}
      <div className="bg-surface dark:bg-surface border border-slate-200/90 dark:border-slate-800 rounded-xl p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 gap-2">
          <div className="flex items-center space-x-2">
            <HardDrive className="w-4 h-4 text-amber-500" />
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              Data Folder & File System Status
            </h4>
          </div>

          {/* Honest Status Badge */}
          <div className="flex items-center gap-2">
            {syncStatus === 'saved' && (
              <span className="text-[11px] font-bold px-2.5 py-1 rounded-full border bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800 flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>Saved to Disk</span>
              </span>
            )}
            {syncStatus === 'saving' && (
              <span className="text-[11px] font-bold px-2.5 py-1 rounded-full border bg-blue-50 dark:bg-blue-950/50 text-blue-800 dark:text-blue-300 border-blue-200 dark:border-blue-800 flex items-center gap-1.5">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600 dark:text-blue-400" />
                <span>Saving to Disk...</span>
              </span>
            )}
            {syncStatus === 'unsaved' && (
              <span className="text-[11px] font-bold px-2.5 py-1 rounded-full border bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                <span>Unsaved changes</span>
              </span>
            )}
            {syncStatus === 'disconnected' && (
              <span className="text-[11px] font-bold px-2.5 py-1 rounded-full border bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                <span>Disconnected (needs reconnect)</span>
              </span>
            )}
            {syncStatus === 'error' && (
              <span className="text-[11px] font-bold px-2.5 py-1 rounded-full border bg-red-50 dark:bg-red-950/50 text-red-800 dark:text-red-300 border-red-200 dark:border-red-800 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 text-red-600 dark:text-red-400" />
                <span>Save Error</span>
              </span>
            )}
            {syncStatus === 'conflict' && (
              <span className="text-[11px] font-bold px-2.5 py-1 rounded-full border bg-purple-50 dark:bg-purple-950/50 text-purple-800 dark:text-purple-300 border-purple-200 dark:border-purple-800 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                <span>Conflict Detected</span>
              </span>
            )}
          </div>
        </div>

        {/* Verified Facts Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          {/* Chosen Folder Name */}
          <div className="p-3 bg-slate-50/80 dark:bg-slate-900/60 rounded-xl border border-slate-200/80 dark:border-slate-800 space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-400">Chosen Folder Name</span>
            <div className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <Folder className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span className="truncate">{folderName || 'Not selected'}</span>
            </div>
            <p className="text-[11px] text-slate-500">
              Connected via File System Access API.
            </p>
          </div>

          {/* Data File Name */}
          <div className="p-3 bg-slate-50/80 dark:bg-slate-900/60 rounded-xl border border-slate-200/80 dark:border-slate-800 space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-400">Data File Name</span>
            <div className="font-semibold text-slate-800 dark:text-slate-200 font-mono flex items-center gap-1.5">
              <HardDrive className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              <span>{dataFileName}</span>
            </div>
            <p className="text-[11px] text-slate-500">
              Source of truth inside chosen folder.
            </p>
          </div>

          {/* Last Verified Save Time */}
          <div className="p-3 bg-slate-50/80 dark:bg-slate-900/60 rounded-xl border border-slate-200/80 dark:border-slate-800 space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-400">Last Verified Save</span>
            <div className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-blue-500 shrink-0" />
              <span>{lastSavedAt ? new Date(lastSavedAt).toLocaleString() : 'No save yet in session'}</span>
            </div>
            <p className="text-[11px] text-slate-500">
              Only verified writes update this timestamp.
            </p>
          </div>

          {/* Save Status */}
          <div className="p-3 bg-slate-50/80 dark:bg-slate-900/60 rounded-xl border border-slate-200/80 dark:border-slate-800 space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-400">Real-Time Save Status</span>
            <div className="font-semibold text-slate-800 dark:text-slate-200 capitalize">
              {syncStatus}
            </div>
            <p className="text-[11px] text-slate-500">
              Single-flight queue with ~3s debounce.
            </p>
          </div>

          {/* Encryption Status */}
          <div className="p-3 bg-slate-50/80 dark:bg-slate-900/60 rounded-xl border border-slate-200/80 dark:border-slate-800 space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-400">File Encryption</span>
            <div className="font-semibold flex items-center gap-1.5">
              <Lock className={`w-3.5 h-3.5 ${encryptionPassphrase ? 'text-amber-500' : 'text-slate-400'}`} />
              <span className={encryptionPassphrase ? 'text-amber-600 dark:text-amber-400' : 'text-slate-600 dark:text-slate-300'}>
                {encryptionPassphrase ? 'AES-GCM-256 (Enabled)' : 'Plaintext JSON (Default OFF)'}
              </span>
            </div>
            <p className="text-[11px] text-slate-500">
              {encryptionPassphrase ? 'Master file encrypted on disk.' : 'Standard JSON readability.'}
            </p>
          </div>

          {/* Schema Version */}
          <div className="p-3 bg-slate-50/80 dark:bg-slate-900/60 rounded-xl border border-slate-200/80 dark:border-slate-800 space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-400">Database Schema</span>
            <div className="font-semibold text-slate-800 dark:text-slate-200 font-mono">
              Version {CURRENT_SCHEMA_VERSION} (Validated via Zod)
            </div>
            <p className="text-[11px] text-slate-500">
              Strict schema validation enforced on load.
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={chooseFolder}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 transition-colors"
            >
              Change Data Folder
            </button>
            {syncStatus === 'disconnected' && (
              <button
                type="button"
                onClick={reconnectFolder}
                className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition-colors"
              >
                Reconnect Folder
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => saveNow()}
            disabled={isSaving || syncStatus === 'saving'}
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-slate-950 font-bold text-xs flex items-center space-x-2 shadow-xs transition-all active:scale-95 cursor-pointer"
          >
            {isSaving || syncStatus === 'saving' ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Saving to Disk...</span>
              </>
            ) : (
              <>
                <FolderSync className="w-3.5 h-3.5" />
                <span>Save Now</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* SECTION 2: Optional Encryption Configuration */}
      <div className="bg-surface dark:bg-surface border border-slate-200/90 dark:border-slate-800 rounded-xl p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center space-x-2">
            <Lock className="w-4 h-4 text-amber-500" />
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              Data File Encryption (Default OFF)
            </h4>
          </div>
          <span className="text-[11px] bg-amber-50 dark:bg-amber-950/50 text-amber-900 dark:text-amber-200 border border-amber-200 dark:border-amber-800 px-2 py-0.5 rounded-full font-medium">
            PBKDF2 + AES-GCM-256
          </span>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
          You can optionally encrypt your local <code className="font-mono bg-slate-100 dark:bg-slate-800 px-1 border border-slate-200 dark:border-slate-700 rounded">sem-coach-data.json</code> file on disk with a master passphrase. When enabled, the file stores only ciphertext and the app will ask for your passphrase upon each launch.
        </p>

        <div className="p-3.5 rounded-xl bg-amber-50/80 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-900 text-xs text-amber-900 dark:text-amber-200 space-y-1">
          <div className="font-bold flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>Important Security Notice</span>
          </div>
          <p className="text-[11px] leading-relaxed">
            All encryption keys are derived locally using PBKDF2 (100,000 iterations). <strong>A forgotten passphrase cannot be recovered or reset by anyone.</strong>
          </p>
        </div>

        {encryptionPassphrase ? (
          <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-900 dark:text-emerald-200">
            <span className="font-semibold">Encryption is currently ACTIVE for your data file.</span>
            <button
              type="button"
              onClick={() => {
                if (confirm('Disable encryption? Your data file will be saved as standard plaintext JSON.')) {
                  setEncryptionPassphrase(null);
                  saveNow();
                }
              }}
              className="px-3 py-1 rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-semibold text-xs transition-colors"
            >
              Disable Encryption (Save as Plaintext)
            </button>
          </div>
        ) : (
          <div className="space-y-3 pt-1">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                  Set Encryption Passphrase (min 8 chars)
                </label>
                <input
                  type="password"
                  value={masterPassphrase}
                  onChange={e => setMasterPassphrase(e.target.value)}
                  placeholder="Enter passphrase..."
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white text-xs"
                />
              </div>
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                  Confirm Passphrase
                </label>
                <input
                  type="password"
                  value={confirmPassphrase}
                  onChange={e => setConfirmPassphrase(e.target.value)}
                  placeholder="Confirm passphrase..."
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white text-xs"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                if (!masterPassphrase || masterPassphrase.length < 8) {
                  setSecurityMessage({ text: 'Passphrase must be at least 8 characters.', type: 'error' });
                  return;
                }
                if (masterPassphrase !== confirmPassphrase) {
                  setSecurityMessage({ text: 'Passphrases do not match.', type: 'error' });
                  return;
                }
                setEncryptionPassphrase(masterPassphrase);
                setMasterPassphrase('');
                setConfirmPassphrase('');
                saveNow();
                setSecurityMessage({ text: 'Encryption enabled! Your file is now saved as ciphertext.', type: 'success' });
              }}
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs flex items-center space-x-1.5 transition-colors cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Enable File Encryption</span>
            </button>
          </div>
        )}
      </div>

      {/* SECTION 3: Rolling Backups (backups/ folder) */}
      <div className="bg-surface dark:bg-surface border border-slate-200/90 dark:border-slate-800 rounded-xl p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center space-x-2">
            <History className="w-4 h-4 text-amber-500" />
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              Rolling Backups (<code className="font-mono text-xs">backups/</code> subfolder)
            </h4>
          </div>

          <button
            type="button"
            onClick={() => refreshBackups()}
            disabled={isBackupsLoading}
            className="text-xs font-semibold px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center space-x-1.5 transition-all cursor-pointer"
          >
            <RefreshCw className={`w-3 h-3 ${isBackupsLoading ? 'animate-spin text-amber-500' : ''}`} />
            <span>{isBackupsLoading ? 'Refreshing...' : 'Refresh Backups'}</span>
          </button>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400">
          Before each save, the application captures an hourly snapshot into the <code className="font-mono bg-slate-100 dark:bg-slate-800 px-1 border border-slate-200 dark:border-slate-700 rounded">backups/</code> folder inside your data directory. Each snapshot is a copy of the file as it was just before being overwritten, so you can undo a bad change. At most one snapshot per hour is generated, retaining the 30 most recent files. While encryption is active, new snapshots are encrypted too; snapshots made before you turned it on stay readable until you delete them.
        </p>

        {isBackupsLoading && backups.length === 0 ? (
          <div className="py-6 text-center text-xs text-slate-400 flex items-center justify-center space-x-2">
            <Loader2 className="w-4 h-4 animate-spin text-amber-500" />
            <span>Reading backups folder...</span>
          </div>
        ) : backups.length === 0 ? (
          <div className="p-4 rounded-xl bg-slate-50/80 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-center text-xs text-slate-500 dark:text-slate-400">
            No previous snapshots found in the <code className="font-mono">backups/</code> folder yet. Snapshots are created automatically before saves.
          </div>
        ) : (
          <div className="overflow-x-auto max-h-64 border border-slate-200 dark:border-slate-800 rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800 text-slate-500 font-semibold">
                <tr>
                  <th className="px-3.5 py-2.5">Snapshot Filename</th>
                  <th className="px-3.5 py-2.5">Timestamp</th>
                  <th className="px-3.5 py-2.5">Size</th>
                  <th className="px-3.5 py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                {backups.map(b => (
                  <tr key={b.name} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/40">
                    <td className="px-3.5 py-2 font-mono text-[11px] font-semibold text-slate-900 dark:text-white">
                      {b.name}
                    </td>
                    <td className="px-3.5 py-2 text-slate-500 text-[11px]">
                      {b.createdDateTime ? new Date(b.createdDateTime).toLocaleString() : '—'}
                    </td>
                    <td className="px-3.5 py-2 text-slate-500 text-[11px]">
                      {b.size ? `${(b.size / 1024).toFixed(1)} KB` : '—'}
                    </td>
                    <td className="px-3.5 py-2 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedBackupToRestore(b.name)}
                        className="px-2.5 py-1 text-[11px] font-bold rounded bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/60 dark:hover:bg-amber-900 text-amber-800 dark:text-amber-200 border border-amber-200 dark:border-amber-800 transition-colors cursor-pointer"
                      >
                        Restore
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Restore Backup Confirmation Modal */}
      {selectedBackupToRestore && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-surface dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-start space-x-3">
              <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 shrink-0">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Restore Database from Backup?
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                  You are about to restore the snapshot: <code className="font-mono font-bold text-slate-800 dark:text-slate-200">{selectedBackupToRestore}</code>.
                </p>
                <div className="p-2.5 mt-2 rounded-lg bg-amber-50/70 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-900 text-[11px] text-amber-900 dark:text-amber-200">
                  <strong>Warning:</strong> This will replace all active in-memory customer accounts, projects, baseloads, and tasks with this snapshot and save to disk.
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end space-x-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setSelectedBackupToRestore(null)}
                disabled={isRestoringBackup}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmRestoreBackup}
                disabled={isRestoringBackup}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white flex items-center space-x-1.5 transition-colors shadow-xs"
              >
                {isRestoringBackup ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Restoring Snapshot...</span>
                  </>
                ) : (
                  <span>Confirm &amp; Restore</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 4: Coach Profile & Desktop Outlook Notifications */}
      <div className="bg-surface dark:bg-surface border border-slate-200/90 dark:border-slate-800 rounded-xl p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center space-x-2">
            <Mail className="w-4 h-4 text-amber-500" />
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              Coach Profile &amp; Outlook Reminders (mailto: client)
            </h4>
          </div>
          <button
            type="button"
            onClick={() => setIsEditProfileModalOpen(true)}
            className="text-[11px] bg-amber-50 dark:bg-amber-950/50 text-amber-900 dark:text-amber-200 border border-amber-200 dark:border-amber-800 hover:bg-amber-100 px-2.5 py-0.5 rounded-full font-semibold transition-colors flex items-center gap-1 cursor-pointer"
          >
            <span>Edit Profile</span>
          </button>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400">
          Daily reminder emails are sent by the reminder helper on your PC (see the Email Reminders tab). Single reminders open as ready-to-send drafts in your desktop Outlook.
        </p>

        {/* Coach Identity Fields */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-slate-50/60 dark:bg-slate-900/40 p-3.5 rounded-xl border border-slate-200/70 dark:border-slate-800">
          <div>
            <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
              Coach Display Name *
            </label>
            <input
              type="text"
              value={coachProfile.name}
              onChange={e => {
                const val = e.target.value;
                const parts = val.trim().split(/\s+/).filter(Boolean);
                const calcInitials = parts.length >= 2 ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase() : val.slice(0, 2).toUpperCase();
                setCoachProfile(prev => ({ ...prev, name: val, initials: calcInitials || prev.initials }));
              }}
              placeholder="e.g. SEM Coach"
              className="w-full bg-surface dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white text-xs font-semibold"
            />
          </div>

          <div>
            <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
              Avatar Initials
            </label>
            <input
              type="text"
              maxLength={3}
              value={coachProfile.initials}
              onChange={e =>
                setCoachProfile(prev => ({
                  ...prev,
                  initials: e.target.value.toUpperCase(),
                }))
              }
              placeholder="SC"
              className="w-full bg-surface dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white text-xs font-bold uppercase tracking-wider text-center"
            />
          </div>

          <div>
            <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
              Coach Role Label
            </label>
            <input
              type="text"
              value={coachProfile.role}
              onChange={e =>
                setCoachProfile(prev => ({
                  ...prev,
                  role: e.target.value,
                }))
              }
              placeholder="Lead SEM Coach"
              className="w-full bg-surface dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white text-xs"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div>
            <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
              Your Outlook / Email Address
            </label>
            <input
              type="email"
              value={coachEmailSettings.defaultOutlookEmail}
              onChange={e => {
                const newEmail = e.target.value;
                setCoachEmailSettings(prev => ({
                  ...prev,
                  defaultOutlookEmail: newEmail,
                }));
                setCoachProfile(prev => ({
                  ...prev,
                  email: newEmail,
                }));
              }}
              placeholder="coach@cohort.local"
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white text-xs"
            />
          </div>

          <div className="flex items-end">
            <button
              type="button"
              onClick={handleSendTestEmailToOutlook}
              disabled={isSendingEmailTest}
              className="w-full py-2 px-3.5 rounded-lg bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-slate-950 font-bold text-xs flex items-center justify-center space-x-1.5 shadow-2xs transition-all active:scale-95 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isSendingEmailTest ? 'Opening Draft...' : 'Open Test Draft in Email Client'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* SECTION 5: Encrypted Archive (.semvault) Export & Restore */}
      <div className="bg-surface dark:bg-surface border border-slate-200/90 dark:border-slate-800 rounded-xl p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center space-x-2">
            <Lock className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              Encrypted Archive (.semvault) Export &amp; Restore
            </h4>
          </div>
          <span className="text-[11px] bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 px-2 py-0.5 rounded-full font-medium">
            Includes ALL Sections + Schema {CURRENT_SCHEMA_VERSION}
          </span>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400">
          Create a standalone AES-GCM 256-bit encrypted snapshot file (<code className="font-mono bg-slate-100 dark:bg-slate-800 px-1 border border-slate-200 dark:border-slate-700 rounded">.semvault</code>) containing all customer facilities, projects, tasks, meetings, curriculum templates, personal goals, improvement initiatives, and theme configuration.
        </p>

        {/* Generate .semvault */}
        <form onSubmit={handleExportEncryptedVault} className="space-y-3 text-xs pt-1 border-b border-slate-100 dark:border-slate-800 pb-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                Set Vault Passphrase (min 8 chars) *
              </label>
              <div className="relative">
                <input
                  type={showPassphrase ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={masterPassphrase}
                  onChange={e => setMasterPassphrase(e.target.value)}
                  placeholder="Enter strong passphrase..."
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg pl-3 pr-10 py-2 text-slate-900 dark:text-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPassphrase(!showPassphrase)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                >
                  {showPassphrase ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                Confirm Vault Passphrase *
              </label>
              <input
                type={showPassphrase ? 'text' : 'password'}
                required
                minLength={8}
                value={confirmPassphrase}
                onChange={e => setConfirmPassphrase(e.target.value)}
                placeholder="Confirm passphrase..."
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <span className="text-[11px] text-slate-500 flex items-center gap-1">
              <Key className="w-3.5 h-3.5 text-amber-500" />
              <span>Sealed with SHA-256 integrity checksum</span>
            </span>

            <button
              type="submit"
              disabled={isEncrypting}
              className="bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-slate-950 text-xs font-bold px-4 py-2 rounded-lg flex items-center space-x-1.5 transition-all shadow-xs cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{isEncrypting ? 'Generating Vault...' : 'Export Encrypted .semvault'}</span>
            </button>
          </div>
        </form>

        {/* Restore .semvault */}
        <form onSubmit={handleDecryptVault} className="space-y-3 text-xs pt-1">
          <h5 className="font-bold text-slate-800 dark:text-slate-200">
            Restore from an Encrypted .semvault File
          </h5>
          <input
            type="file"
            ref={fileInputRef}
            accept=".semvault,.json"
            onChange={e => setSelectedVaultFile(e.target.files?.[0] || null)}
            className="hidden"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                Select .semvault File
              </label>
              <div
                onClick={() => fileInputRef.current?.click()}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-dashed border-slate-300 dark:border-slate-700 hover:border-amber-500 rounded-lg p-2.5 flex items-center justify-between cursor-pointer transition-colors"
              >
                <div className="flex items-center space-x-2 min-w-0 pr-2">
                  <FileSpreadsheet className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span className="truncate text-slate-700 dark:text-slate-300 font-medium">
                    {selectedVaultFile ? selectedVaultFile.name : 'Choose .semvault file...'}
                  </span>
                </div>
                <span className="bg-surface dark:bg-slate-700 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-600 text-[10px] font-bold text-slate-600 dark:text-slate-300 shrink-0">
                  Browse
                </span>
              </div>
            </div>

            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                Vault Passphrase *
              </label>
              <div className="relative">
                <input
                  type={showRestorePassphrase ? 'text' : 'password'}
                  required
                  value={restorePassphrase}
                  onChange={e => setRestorePassphrase(e.target.value)}
                  placeholder="Enter passphrase..."
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg pl-3 pr-10 py-2 text-slate-900 dark:text-white"
                />
                <button
                  type="button"
                  onClick={() => setShowRestorePassphrase(!showRestorePassphrase)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                >
                  {showRestorePassphrase ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end pt-2">
            <button
              type="submit"
              disabled={isDecrypting || !selectedVaultFile}
              className="bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white text-xs font-semibold px-4 py-2 rounded-lg flex items-center space-x-1.5 transition-all shadow-xs cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5 text-emerald-200" />
              <span>{isDecrypting ? 'Decrypting & Validating...' : 'Decrypt & Restore Database'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
