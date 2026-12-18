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
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center items-center p-4 sm:p-6 font-sans">
      <div className="w-full max-w-lg bg-slate-900/95 border border-slate-800 rounded-2xl shadow-2xl p-6 sm:p-8 backdrop-blur-md space-y-6">
        {/* Header Icon */}
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 rounded-xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-center text-amber-400 shadow-lg shadow-amber-500/10 shrink-0">
            <FolderKey className="w-6 h-6 stroke-[2.2]" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
              Reconnect to data folder
            </h1>
            <p className="text-xs text-slate-400 font-medium">
              Browser Security Permission Required
            </p>
          </div>
        </div>

        {/* Message */}
        <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 text-xs text-slate-300 space-y-2 leading-relaxed">
          <p>
            SEM Coach Pro is linked to your folder:{' '}
            <strong className="text-amber-400 font-mono">{folderName || 'Selected Folder'}</strong>.
          </p>
          <p className="text-slate-400 text-[11px]">
            To protect your files, modern browsers require you to confirm file access permissions each time you reopen the app. Click below to reconnect.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          <button
            type="button"
            onClick={onReconnect}
            className="w-full py-3.5 px-4 rounded-xl font-bold text-sm bg-linear-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 shadow-lg shadow-amber-500/25 flex items-center justify-center gap-2 transition-all transform active:scale-98 cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Reconnect to data folder</span>
          </button>

          <button
            type="button"
            onClick={onChooseDifferentFolder}
            className="w-full py-2.5 px-4 rounded-xl font-semibold text-xs border border-slate-800 hover:border-slate-700 hover:bg-slate-800/60 text-slate-400 hover:text-slate-200 flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <FolderSearch className="w-3.5 h-3.5" />
            <span>Choose a different folder</span>
          </button>
        </div>
      </div>
    </div>
  );
};
