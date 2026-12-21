import React from 'react';
import { FolderKey, RefreshCw, FolderSearch } from 'lucide-react';

interface ReconnectFolderScreenProps {
  folderName: string | null;
  onReconnect: () => Promise<void>;
  onChooseDifferentFolder: () => Promise<void>;
}

export const ReconnectFolderScreen: React.FC<ReconnectFolderScreenProps> = ({
  folderName,
  onReconnect,
  onChooseDifferentFolder,
}) => {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-center items-center p-4 sm:p-6 font-sans">
      <div className="w-full max-w-lg bg-surface/95 border border-slate-200 rounded-2xl shadow-2xl p-6 sm:p-8 backdrop-blur-md space-y-6">
        {/* Header Icon */}
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 rounded-xl bg-amber-100 border border-amber-300 flex items-center justify-center text-amber-700 shadow-lg shadow-amber-900/10 shrink-0">
            <FolderKey className="w-6 h-6 stroke-[2.2]" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
              Reconnect to data folder
            </h1>
            <p className="text-xs text-slate-500 font-medium">
              Browser Security Permission Required
            </p>
          </div>
        </div>

        {/* Message */}
        <div className="bg-slate-100/70 border border-slate-200 rounded-xl p-4 text-xs text-slate-600 space-y-2 leading-relaxed">
          <p>
            SEM Coach Sidekick is linked to your folder:{' '}
            <strong className="text-amber-700 font-mono">{folderName || 'Selected Folder'}</strong>.
          </p>
          <p className="text-slate-500 text-[11px]">
            To protect your files, modern browsers require you to confirm file access permissions each time you reopen the app. Click below to reconnect.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          <button
            type="button"
            onClick={onReconnect}
            className="w-full py-3.5 px-4 rounded-full font-bold text-sm bg-[var(--brand-primary)] hover:opacity-90 text-white shadow-lg shadow-amber-900/10 flex items-center justify-center gap-2 transition-all transform active:scale-98 cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Reconnect to data folder</span>
          </button>

          <button
            type="button"
            onClick={onChooseDifferentFolder}
            className="w-full py-2.5 px-4 rounded-xl font-semibold text-xs border border-slate-200 hover:border-slate-300 hover:bg-slate-200/60 text-slate-500 hover:text-slate-700 flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <FolderSearch className="w-3.5 h-3.5" />
            <span>Choose a different folder</span>
          </button>
        </div>
      </div>
    </div>
  );
};
