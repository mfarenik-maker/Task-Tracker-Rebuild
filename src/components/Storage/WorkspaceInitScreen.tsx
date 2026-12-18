import React, { useState, useRef } from 'react';
import {
  FolderPlus,
  FileSpreadsheet,
  Sparkles,
  CheckCircle2,
  Shield,
  Loader2,
  Upload,
  Database,
  Lock,
  Eye,
  EyeOff,
} from 'lucide-react';
import { AppDataPayload } from '../../storage/StorageTypes';
import {
  hasLegacyLocalStorageData,
  extractLegacyLocalStoragePayload,
  purgeAllLegacyKeys,
} from '../../storage/legacyMigration';
import { validateAppDataPayload } from '../../storage/schemaValidator';

interface WorkspaceInitScreenProps {
  folderName: string;
  onInitialize: (
    choice: 'empty' | 'sample' | 'import_json' | 'import_legacy',
    importedPayload?: AppDataPayload,
    passphrase?: string
  ) => Promise<void>;
}

export const WorkspaceInitScreen: React.FC<WorkspaceInitScreenProps> = ({
  folderName,
  onInitialize,
}) => {
  const [selectedChoice, setSelectedChoice] = useState<
    'empty' | 'sample' | 'import_json' | 'import_legacy'
  >('empty');
  const [isInitializing, setIsInitializing] = useState(false);
  const [hasLegacy] = useState(() => hasLegacyLocalStorageData());

  // JSON Import state
  const [importedJsonPayload, setImportedJsonPayload] = useState<AppDataPayload | null>(null);
  const [importedFileName, setImportedFileName] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Optional Encryption on creation
  const [enableEncryption, setEnableEncryption] = useState(false);
  const [passphrase, setPassphrase] = useState('');
  const [confirmPassphrase, setConfirmPassphrase] = useState('');
  const [showPassphrase, setShowPassphrase] = useState(false);
  const [passphraseError, setPassphraseError] = useState<string | null>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImportError(null);
    const reader = new FileReader();
    reader.onload = ev => {
      try {
        const text = ev.target?.result as string;
        const parsed = JSON.parse(text);
        const validation = validateAppDataPayload(parsed);

        if (validation.success) {
          setImportedJsonPayload(validation.data);
          setImportedFileName(file.name);
          setSelectedChoice('import_json');
        } else {
          setImportError(
            `Validation error in [${validation.failedSection}]: ${validation.errorMessage}`
          );
        }
      } catch (err: unknown) {
        setImportError(
          `Invalid JSON file: ${err instanceof Error ? err.message : String(err)}`
        );
      }
    };
    reader.readAsText(file);
  };

  const handleConfirm = async () => {
    if (enableEncryption) {
      if (!passphrase || passphrase.length < 8) {
        setPassphraseError('Passphrase must be at least 8 characters.');
        return;
      }
      if (passphrase !== confirmPassphrase) {
        setPassphraseError('Passphrases do not match.');
        return;
      }
    }

    setIsInitializing(true);
    try {
      if (selectedChoice === 'import_legacy') {
        const legacyResult = extractLegacyLocalStoragePayload();
        if (legacyResult.found && legacyResult.payload) {
          await onInitialize('import_legacy', legacyResult.payload, enableEncryption ? passphrase : undefined);
          purgeAllLegacyKeys();
        } else {
          setImportError(legacyResult.error || 'Failed to extract legacy browser data.');
          setIsInitializing(false);
          return;
        }
      } else if (selectedChoice === 'import_json') {
        if (!importedJsonPayload) {
          setImportError('Please select a valid JSON backup file first.');
          setIsInitializing(false);
          return;
        }
        await onInitialize('import_json', importedJsonPayload, enableEncryption ? passphrase : undefined);
      } else {
        await onInitialize(selectedChoice, undefined, enableEncryption ? passphrase : undefined);
      }
    } finally {
      setIsInitializing(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center items-center p-4 sm:p-6 font-sans">
      <div className="w-full max-w-2xl bg-slate-900/95 border border-slate-800 rounded-2xl shadow-2xl p-6 sm:p-8 backdrop-blur-md space-y-6">
        {/* Header Icon */}
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 rounded-xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-center text-amber-400 shadow-lg shadow-amber-500/10 shrink-0">
            <FolderPlus className="w-6 h-6 stroke-[2.2]" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
              Initialize your SEM Workspace
            </h1>
            <p className="text-xs text-slate-400 font-medium">
              Data Folder: <span className="text-amber-400 font-mono font-semibold">{folderName}</span>
            </p>
          </div>
        </div>

        {/* Informational Message */}
        <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 text-xs text-slate-300 space-y-2">
          <p className="leading-relaxed">
            Connected to your selected folder, but no active database file (
            <code className="text-amber-300 font-mono text-[11px]">sem-coach-data.json</code>) was
            found.
          </p>
          <p className="text-slate-400 text-[11px] leading-relaxed">
            Choose how you would like to start your workspace. The file will only be created on disk
            once you confirm below.
          </p>
        </div>

        {/* Choice Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Choice 1: Start empty */}
          <button
            type="button"
            onClick={() => setSelectedChoice('empty')}
            className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
              selectedChoice === 'empty'
                ? 'bg-amber-500/15 border-amber-500 shadow-lg shadow-amber-500/10'
                : 'bg-slate-950/40 border-slate-800 hover:border-slate-700'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center text-amber-400">
                <FileSpreadsheet className="w-4 h-4" />
              </div>
              <div
                className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                  selectedChoice === 'empty'
                    ? 'border-amber-500 bg-amber-500'
                    : 'border-slate-600'
                }`}
              >
                {selectedChoice === 'empty' && (
                  <div className="w-1.5 h-1.5 rounded-full bg-slate-950" />
                )}
              </div>
            </div>
            <div className="font-bold text-sm text-white mb-1">Start Empty</div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Creates a clean database with standard SEM milestone templates and 0 customer records.
            </p>
          </button>

          {/* Choice 2: Load sample data */}
          <button
            type="button"
            onClick={() => setSelectedChoice('sample')}
            className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
              selectedChoice === 'sample'
                ? 'bg-amber-500/15 border-amber-500 shadow-lg shadow-amber-500/10'
                : 'bg-slate-950/40 border-slate-800 hover:border-slate-700'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center text-amber-400">
                <Sparkles className="w-4 h-4" />
              </div>
              <div
                className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                  selectedChoice === 'sample'
                    ? 'border-amber-500 bg-amber-500'
                    : 'border-slate-600'
                }`}
              >
                {selectedChoice === 'sample' && (
                  <div className="w-1.5 h-1.5 rounded-full bg-slate-950" />
                )}
              </div>
            </div>
            <div className="font-bold text-sm text-white mb-1">Load Sample Data</div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Prepopulates demonstration energy facilities, M&amp;V models, and projects to explore SEM workflows.
            </p>
          </button>

          {/* Choice 3: Import from JSON file */}
          <button
            type="button"
            onClick={() => {
              setSelectedChoice('import_json');
              if (!importedJsonPayload) fileInputRef.current?.click();
            }}
            className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
              selectedChoice === 'import_json'
                ? 'bg-amber-500/15 border-amber-500 shadow-lg shadow-amber-500/10'
                : 'bg-slate-950/40 border-slate-800 hover:border-slate-700'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center text-amber-400">
                <Upload className="w-4 h-4" />
              </div>
              <div
                className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                  selectedChoice === 'import_json'
                    ? 'border-amber-500 bg-amber-500'
                    : 'border-slate-600'
                }`}
              >
                {selectedChoice === 'import_json' && (
                  <div className="w-1.5 h-1.5 rounded-full bg-slate-950" />
                )}
              </div>
            </div>
            <div className="font-bold text-sm text-white mb-1">Import from JSON File</div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              {importedFileName ? (
                <span className="text-emerald-400 font-semibold truncate block">
                  ✓ {importedFileName} ({importedJsonPayload?.customers.length || 0} sites)
                </span>
              ) : (
                'Select a previous database export file (.json) to restore.'
              )}
            </p>
            <input
              type="file"
              ref={fileInputRef}
              accept=".json"
              onChange={handleFileSelect}
              className="hidden"
            />
          </button>

          {/* Choice 4: Import existing browser data (ONLY shown if legacy keys exist) */}
          {hasLegacy && (
            <button
              type="button"
              onClick={() => setSelectedChoice('import_legacy')}
              className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                selectedChoice === 'import_legacy'
                  ? 'bg-amber-500/15 border-amber-500 shadow-lg shadow-amber-500/10'
                  : 'bg-slate-950/40 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center text-amber-400">
                  <Database className="w-4 h-4" />
                </div>
                <div
                  className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                    selectedChoice === 'import_legacy'
                      ? 'border-amber-500 bg-amber-500'
                      : 'border-slate-600'
                  }`}
                >
                  {selectedChoice === 'import_legacy' && (
                    <div className="w-1.5 h-1.5 rounded-full bg-slate-950" />
                  )}
                </div>
              </div>
              <div className="font-bold text-sm text-white mb-1">Import Browser Data</div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Found existing records in browser storage. Migrate them into your folder file and purge browser cache.
              </p>
            </button>
          )}
        </div>

        {importError && (
          <div className="p-3 rounded-xl bg-rose-950/50 border border-rose-800 text-rose-300 text-xs">
            {importError}
          </div>
        )}

        {/* Optional Local Encryption Option */}
        <div className="p-4 rounded-xl bg-slate-950/50 border border-slate-800 space-y-3">
          <label className="flex items-center space-x-2 text-xs font-semibold text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={enableEncryption}
              onChange={e => setEnableEncryption(e.target.checked)}
              className="rounded border-slate-750 text-amber-500 focus:ring-amber-400"
            />
            <span className="flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-amber-400" />
              <span>Encrypt this file with a passphrase (AES-GCM-256)</span>
            </span>
          </label>

          {enableEncryption && (
            <div className="pt-2 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Passphrase (min 8 chars)</label>
                  <div className="relative">
                    <input
                      type={showPassphrase ? 'text' : 'password'}
                      value={passphrase}
                      onChange={e => setPassphrase(e.target.value)}
                      placeholder="Enter passphrase..."
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 pr-8 py-2 text-xs text-white"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassphrase(!showPassphrase)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400"
                    >
                      {showPassphrase ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Confirm Passphrase</label>
                  <input
                    type={showPassphrase ? 'text' : 'password'}
                    value={confirmPassphrase}
                    onChange={e => setConfirmPassphrase(e.target.value)}
                    placeholder="Confirm passphrase..."
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>

              {passphraseError && (
                <p className="text-[11px] text-rose-400 font-medium">{passphraseError}</p>
              )}

              <p className="text-[10px] text-amber-400/90 leading-relaxed">
                Notice: When encryption is enabled, all data sections are sealed. A forgotten passphrase cannot be recovered.
              </p>
            </div>
          )}
        </div>

        {/* Confirmation Button */}
        <button
          type="button"
          onClick={handleConfirm}
          disabled={isInitializing}
          className="w-full py-3.5 px-4 rounded-xl font-bold text-sm bg-linear-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 disabled:opacity-60 text-slate-950 shadow-lg shadow-amber-500/25 flex items-center justify-center gap-2 transition-all transform active:scale-98 cursor-pointer"
        >
          {isInitializing ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Creating sem-coach-data.json...</span>
            </>
          ) : (
            <>
              <CheckCircle2 className="w-4 h-4 stroke-[2.5]" />
              <span>
                Initialize Workspace (
                {selectedChoice === 'empty'
                  ? 'Empty'
                  : selectedChoice === 'sample'
                  ? 'Sample Data'
                  : selectedChoice === 'import_json'
                  ? 'Imported JSON'
                  : 'Import Browser Data'}
                )
              </span>
            </>
          )}
        </button>

        <div className="text-center">
          <p className="text-[11px] text-slate-500 flex items-center justify-center gap-1.5">
            <Shield className="w-3.5 h-3.5 text-emerald-400" />
            <span>Files are written locally with zero network calls</span>
          </p>
        </div>
      </div>
    </div>
  );
};
