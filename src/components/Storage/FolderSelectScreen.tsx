import React, { useRef } from 'react';
import { Folder, HardDrive, ShieldCheck, AlertTriangle, Download, Upload } from 'lucide-react';
import { AppDataPayload } from '../../storage/StorageTypes';
import { validateAppDataPayload } from '../../storage/schemaValidator';

interface FolderSelectScreenProps {
  isSupported: boolean;
  onChooseFolder: () => Promise<void>;
  onManualImportFallback?: (payload: AppDataPayload) => void;
  onManualExportFallback?: () => void;
}

export const FolderSelectScreen: React.FC<FolderSelectScreenProps> = ({
  isSupported,
  onChooseFolder,
  onManualImportFallback,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFallbackFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !onManualImportFallback) return;

    const reader = new FileReader();
    reader.onload = ev => {
      try {
        const text = ev.target?.result as string;
        const parsed = JSON.parse(text);
        const validation = validateAppDataPayload(parsed);
        if (validation.success) {
          onManualImportFallback(validation.data);
        } else {
          alert(`File validation failed in [${validation.failedSection}]: ${validation.errorMessage}`);
        }
      } catch (err: unknown) {
        alert(`Failed to parse JSON file: ${err instanceof Error ? err.message : String(err)}`);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-center items-center p-4 sm:p-6 font-sans">
      <div className="w-full max-w-xl bg-surface/95 border border-slate-200 rounded-2xl shadow-2xl p-6 sm:p-8 backdrop-blur-md">
        {/* Header Icon */}
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-12 h-12 rounded-xl bg-amber-100 border border-amber-300 flex items-center justify-center text-amber-700 shadow-lg shadow-amber-900/10">
            <Folder className="w-6 h-6 stroke-[2.2]" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
              Choose your data folder
            </h1>
            <p className="text-xs text-slate-500 font-medium">
              SEM Coach Sidekick • Local Storage Security
            </p>
          </div>
        </div>

        {/* Browser Unsupported Warning */}
        {!isSupported ? (
          <div className="space-y-4">
            <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 text-xs text-rose-700 space-y-2">
              <div className="flex items-center gap-2 font-bold text-rose-700 text-sm">
                <AlertTriangle className="w-4 h-4 text-rose-700 shrink-0" />
                <span>Unsupported Browser</span>
              </div>
              <p className="leading-relaxed">
                Please open this app in <strong>Microsoft Edge</strong> or <strong>Google Chrome</strong>.
              </p>
              <p className="text-[11px] text-rose-700">
                SEM Coach Sidekick uses the standard File System Access API to store your cohort data directly inside your synced company OneDrive folder with zero cloud network leaks.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-100/60 border border-slate-200 space-y-2 text-xs">
              <span className="font-semibold text-slate-600">Manual Fallback (Temporary Session):</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3.5 py-2 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-900 font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Import JSON File</span>
                </button>
                <input
                  type="file"
                  ref={fileInputRef}
                  accept=".json"
                  onChange={handleFallbackFile}
                  className="hidden"
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Explanatory Box */}
            <div className="bg-slate-100/70 border border-slate-200 rounded-xl p-4 text-xs text-slate-600 space-y-3 leading-relaxed">
              <div className="flex items-center gap-2 text-emerald-700 font-bold">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>100% Client-Side Privacy Guaranteed</span>
              </div>
              <p>
                Customer utility data (account numbers, kWh baseloads, and facility names) is saved directly into a file (<code>sem-coach-data.json</code>) in a local folder you choose on your computer.
              </p>
              <p className="text-slate-500 text-[11px]">
                <strong>Recommendation:</strong> Choose a folder inside your company OneDrive (for example, <code>OneDrive - Company/SEM Coach Data</code>). Your files will stay securely backed up and synced through corporate OneDrive without any third-party network exposure.
              </p>
            </div>

            {/* Choose Folder Action Button */}
            <button
              type="button"
              onClick={onChooseFolder}
              className="w-full py-3.5 px-4 rounded-full font-bold text-sm bg-[var(--brand-primary)] hover:opacity-90 text-white shadow-lg shadow-amber-900/10 flex items-center justify-center gap-2 transition-all transform active:scale-98 cursor-pointer"
            >
              <HardDrive className="w-4 h-4" />
              <span>Select Data Folder (OneDrive or Local)</span>
            </button>

            <div className="text-center">
              <p className="text-[11px] text-slate-500">
                You will be prompted by your browser to grant read &amp; write access to the selected folder.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
