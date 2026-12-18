import React from 'react';
import { AlertTriangle, RefreshCw, FolderX, ShieldAlert, FolderSearch } from 'lucide-react';
import { StorageError } from '../../storage/StorageTypes';

interface FolderErrorScreenProps {
  error: StorageError;
  onRetry: () => void;
  onChooseDifferentFolder?: () => void;
}

export const FolderErrorScreen: React.FC<FolderErrorScreenProps> = ({
  error,
  onRetry,
  onChooseDifferentFolder,
}) => {
  return (
    <div className="min-h-screen bg-linear-to-br from-slate-950 via-slate-900 to-slate-950 text-slate-100 flex flex-col justify-center items-center p-4 sm:p-6 font-sans">
      <div className="w-full max-w-lg bg-slate-900/95 border border-rose-900/60 rounded-2xl shadow-2xl p-6 sm:p-8 backdrop-blur-md space-y-6">
        {/* Header Icon */}
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 rounded-xl bg-rose-950/80 border border-rose-800/80 flex items-center justify-center text-rose-400 shadow-lg shadow-rose-950/50 shrink-0">
            <FolderX className="w-6 h-6 stroke-[2.2]" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
              Data Folder Access Error
            </h1>
            <p className="text-xs text-rose-300 font-medium">
              Save Guard Active • Saving Disabled
            </p>
          </div>
        </div>

        {/* Blocking Security Notice */}
        <div className="bg-slate-950/70 border border-rose-900/40 rounded-xl p-4 space-y-2 text-xs text-slate-300">
          <div className="flex items-center gap-1.5 font-bold text-rose-400">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>Customer Data Isolation Guard</span>
          </div>
          <p className="text-slate-300 text-[11px] leading-relaxed">
            The data folder could not be read or the database file failed validation. To protect proprietary customer baseloads and records, the application will not load sample data and saving is strictly disabled.
          </p>
        </div>

        {/* Technical Error Details */}
        <div className="bg-rose-950/40 border border-rose-800/60 rounded-xl p-4 text-xs text-rose-200 space-y-2">
          <div className="flex items-center justify-between font-mono text-[11px]">
            <span className="font-bold text-rose-300">Error Description:</span>
          </div>
          <p className="font-mono text-[11px] bg-black/40 p-2.5 rounded-lg text-rose-300 break-words border border-rose-900/40">
            {error.message || 'Unknown folder read error.'}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          <button
            type="button"
            onClick={onRetry}
            className="w-full py-3 px-4 rounded-xl font-bold text-sm bg-linear-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 transition-all transform active:scale-98 cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Retry Access</span>
          </button>

          {onChooseDifferentFolder && (
            <button
              type="button"
              onClick={onChooseDifferentFolder}
              className="w-full py-2.5 px-4 rounded-xl font-medium text-xs border border-slate-700 hover:bg-slate-800 text-slate-300 hover:text-white flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <FolderSearch className="w-3.5 h-3.5" />
              <span>Choose a different folder</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
