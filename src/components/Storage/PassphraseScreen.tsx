import React, { useState } from 'react';
import { Lock, Key, AlertTriangle, Eye, EyeOff, Loader2 } from 'lucide-react';

interface PassphraseScreenProps {
  onSubmit: (passphrase: string) => Promise<boolean>;
  onResetFolder?: () => void;
}

export const PassphraseScreen: React.FC<PassphraseScreenProps> = ({
  onSubmit,
  onResetFolder,
}) => {
  const [passphrase, setPassphrase] = useState('');
  const [showPassphrase, setShowPassphrase] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passphrase) return;

    setError(null);
    setIsSubmitting(true);
    try {
      const ok = await onSubmit(passphrase);
      if (!ok) {
        setError('Incorrect passphrase or corrupted database. Please try again.');
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Decryption failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center items-center p-4 sm:p-6 font-sans">
      <div className="w-full max-w-md bg-slate-900/95 border border-slate-800 rounded-2xl shadow-2xl p-6 sm:p-8 backdrop-blur-md space-y-6">
        {/* Header Icon */}
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 rounded-xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-center text-amber-400 shadow-lg shadow-amber-500/10 shrink-0">
            <Lock className="w-6 h-6 stroke-[2.2]" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
              Encrypted Database
            </h1>
            <p className="text-xs text-slate-400 font-medium">
              AES-GCM-256 Passphrase Required
            </p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-300">
              Master Passphrase
            </label>
            <div className="relative">
              <input
                type={showPassphrase ? 'text' : 'password'}
                value={passphrase}
                onChange={e => setPassphrase(e.target.value)}
                placeholder="Enter passphrase..."
                required
                autoFocus
                className="w-full bg-slate-950 border border-slate-750 focus:border-amber-500 rounded-xl px-3.5 pr-10 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-hidden"
              />
              <button
                type="button"
                onClick={() => setShowPassphrase(!showPassphrase)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
              >
                {showPassphrase ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-950/50 border border-rose-800/80 text-rose-300 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          {/* Warning */}
          <div className="p-3 rounded-xl bg-amber-950/30 border border-amber-900/50 text-amber-300/80 text-[11px] leading-relaxed">
            <strong>Security Notice:</strong> Encryption is processed locally using AES-GCM 256-bit with PBKDF2 key derivation. A forgotten passphrase cannot be recovered or reset.
          </div>

          <button
            type="submit"
            disabled={isSubmitting || !passphrase}
            className="w-full py-3 px-4 rounded-xl font-bold text-sm bg-linear-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 disabled:opacity-50 text-slate-950 shadow-lg shadow-amber-500/25 flex items-center justify-center gap-2 transition-all transform active:scale-98 cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Decrypting Database...</span>
              </>
            ) : (
              <>
                <Key className="w-4 h-4" />
                <span>Unlock &amp; Load Workspace</span>
              </>
            )}
          </button>
        </form>

        {onResetFolder && (
          <div className="pt-2 text-center border-t border-slate-800">
            <button
              type="button"
              onClick={onResetFolder}
              className="text-xs text-slate-500 hover:text-slate-300 underline"
            >
              Choose a different folder
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
