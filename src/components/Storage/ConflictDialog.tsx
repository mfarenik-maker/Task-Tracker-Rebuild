import React from 'react';
import { RefreshCw, Upload, Download, ShieldAlert } from 'lucide-react';

interface ConflictDialogProps {
  isOpen: boolean;
  onLoadSaved: () => void;
  onOverwrite: () => void;
  onDownloadMine: () => void;
}

export const ConflictDialog: React.FC<ConflictDialogProps> = ({
  isOpen,
  onLoadSaved,
  onOverwrite,
  onDownloadMine,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs animate-fadeIn font-sans">
      <div className="w-full max-w-lg bg-surface border border-amber-300 rounded-2xl shadow-2xl p-6 text-slate-900 space-y-5">
        {/* Header */}
        <div className="flex items-start space-x-3">
          <div className="w-10 h-10 rounded-xl bg-amber-100 border border-amber-300 flex items-center justify-center text-amber-700 shrink-0">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              File Changed on Disk
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              sem-coach-data.json has been modified by OneDrive or another application.
            </p>
          </div>
        </div>

        {/* Warning callout */}
        <div className="bg-amber-100 border border-amber-300 rounded-xl p-3.5 text-xs text-amber-700 leading-relaxed">
          To prevent accidentally overwriting newer changes made on another computer or synced via OneDrive, automatic saving has been safely paused. Choose how you would like to proceed:
        </div>

        {/* Action Options */}
        <div className="space-y-2.5">
          {/* Action 1: Load the file on disk (discard my unsaved edits) */}
          <button
            type="button"
            onClick={onLoadSaved}
            className="w-full p-3.5 rounded-xl border border-slate-300 bg-slate-200/80 hover:bg-slate-200 hover:border-slate-300 text-left transition-all flex items-center justify-between group cursor-pointer"
          >
            <div className="flex items-center space-x-3">
              <RefreshCw className="w-4 h-4 text-cyan-700 shrink-0 group-hover:rotate-45 transition-transform" />
              <div>
                <div className="text-xs font-bold text-slate-900">
                  Load the file on disk (discard my unsaved edits)
                </div>
                <div className="text-[11px] text-slate-500">
                  Discards edits in this browser and loads the newer version from disk.
                </div>
              </div>
            </div>
          </button>

          {/* Action 2: Overwrite with mine */}
          <button
            type="button"
            onClick={onOverwrite}
            className="w-full p-3.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-50 hover:border-rose-700 text-left transition-all flex items-center justify-between group cursor-pointer"
          >
            <div className="flex items-center space-x-3">
              <Upload className="w-4 h-4 text-rose-700 shrink-0 group-hover:-translate-y-0.5 transition-transform" />
              <div>
                <div className="text-xs font-bold text-rose-700">
                  Overwrite with mine
                </div>
                <div className="text-[11px] text-rose-700">
                  Forces an update using the current state in this browser window.
                </div>
              </div>
            </div>
          </button>

          {/* Action 3: Save mine as a separate file */}
          <button
            type="button"
            onClick={onDownloadMine}
            className="w-full p-3.5 rounded-xl border border-slate-300 bg-slate-200/80 hover:bg-slate-200 hover:border-slate-300 text-left transition-all flex items-center justify-between group cursor-pointer"
          >
            <div className="flex items-center space-x-3">
              <Download className="w-4 h-4 text-amber-700 shrink-0 group-hover:translate-y-0.5 transition-transform" />
              <div>
                <div className="text-xs font-bold text-slate-900">
                  Save mine as a separate file
                </div>
                <div className="text-[11px] text-slate-500">
                  Safely exports a backup JSON copy to your Downloads before choosing.
                </div>
              </div>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};
