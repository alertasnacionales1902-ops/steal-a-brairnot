import React, { useState } from 'react';
import { soundManager } from './AudioEffects';

interface CodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  playerName: string;
  secretAdminUsername: string;
  onOpenAdminPanel: () => void;
  onAddMoney: (amount: number, message: string) => void;
}

export const CodeModal: React.FC<CodeModalProps> = ({
  isOpen,
  onClose,
  playerName,
  secretAdminUsername,
  onOpenAdminPanel,
  onAddMoney,
}) => {
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [showPasswordStep, setShowPasswordStep] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; text: string } | null>(null);

  if (!isOpen) return null;

  const isAaron = secretAdminUsername === '08082014Aaron' || playerName === 'Xdeder3' || playerName === '08082014Aaron';

  const handleVerifyCode = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const trimmed = code.trim();

    if (!trimmed) {
      setFeedback({ type: 'error', text: 'Por favor ingresa un código.' });
      return;
    }

    if (trimmed === '08082014') {
      if (isAaron) {
        // Con la cuenta del admin (Xdeder3), no pide nada! Abre directamente el panel de admin
        soundManager.playCoin();
        setFeedback(null);
        setCode('');
        onClose();
        onOpenAdminPanel();
        return;
      }

      // Si no es la cuenta de admin, pide contraseña
      setShowPasswordStep(true);
      setFeedback({
        type: 'success',
        text: '🔑 Código reconocido. Por favor ingresa la contraseña secreta de Admin.',
      });
      return;
    }

    // Secondary public bonus codes
    if (trimmed.toUpperCase() === 'BRAINROT100') {
      soundManager.playCoin();
      onAddMoney(100, '¡Código BRAINROT100 canjeado! +100 €');
      setFeedback({ type: 'success', text: '✅ ¡Has recibido +100 €!' });
      setCode('');
      return;
    }

    if (trimmed.toUpperCase() === 'FISHINI') {
      soundManager.playCoin();
      onAddMoney(250, '¡Código FISHINI canjeado! +250 €');
      setFeedback({ type: 'success', text: '✅ ¡Has recibido +250 €!' });
      setCode('');
      return;
    }

    soundManager.playClick();
    setFeedback({ type: 'error', text: '❌ Código inválido o expirado.' });
  };

  const handleVerifyPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === 'bestbrainrotforever' || password === 'bestbrainrotforever26') {
      soundManager.playCoin();
      setShowPasswordStep(false);
      setPassword('');
      setCode('');
      setFeedback(null);
      onClose();
      onOpenAdminPanel();
    } else {
      soundManager.playClick();
      setFeedback({
        type: 'error',
        text: '❌ Contraseña incorrecta.',
      });
    }
  };

  return (
    <div
      id="code-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200"
    >
      <div
        id="code-modal-card"
        className="relative w-full max-w-md bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border-2 border-amber-500/50 shadow-[0_0_50px_rgba(245,158,11,0.25)] rounded-3xl p-6 sm:p-8 text-white flex flex-col select-none"
      >
        <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-xl">
              🔑
            </div>
            <div>
              <h2 className="text-xl font-black text-white">TERMINAL DE CÓDIGOS</h2>
              <p className="text-[11px] text-slate-400">Ingresa tu código en la barra</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 active:scale-95 transition-all flex items-center justify-center text-slate-300 hover:text-white cursor-pointer"
          >
            ✕
          </button>
        </div>

        {!showPasswordStep ? (
          <form onSubmit={handleVerifyCode} className="flex flex-col gap-4">
            <div>
              <label htmlFor="code-input" className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                Código:
              </label>
              <input
                id="code-input"
                type="text"
                autoFocus
                value={code}
                onChange={(e) => {
                  setCode(e.target.value);
                  if (feedback) setFeedback(null);
                }}
                placeholder="Ingresa el código aquí..."
                className="w-full px-4 py-3.5 bg-slate-950/90 border-2 border-slate-700 focus:border-amber-400 focus:ring-4 focus:ring-amber-500/20 rounded-2xl text-white placeholder-slate-500 font-bold text-base outline-none transition-all tracking-wider"
              />
            </div>

            {feedback && (
              <div
                className={`p-3 rounded-xl text-xs font-bold ${
                  feedback.type === 'success'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                }`}
              >
                {feedback.text}
              </div>
            )}

            <button
              id="submit-code-btn"
              type="submit"
              className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-black text-base shadow-lg active:scale-[0.98] transition-all cursor-pointer"
            >
              CANJEAR CÓDIGO
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyPassword} className="flex flex-col gap-4">
            <div className="bg-amber-500/10 border border-amber-400/30 rounded-2xl p-3 flex items-center gap-2.5">
              <span className="text-xl">🛡️</span>
              <span className="text-xs text-amber-200">
                Verificación de identidad para <span className="font-bold text-white">Aaron (Xdeder3)</span>
              </span>
            </div>

            <div>
              <label htmlFor="admin-pass-input" className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                Contraseña Secreta:
              </label>
              <input
                id="admin-pass-input"
                type="password"
                autoFocus
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (feedback) setFeedback(null);
                }}
                placeholder="Introduce tu contraseña..."
                className="w-full px-4 py-3.5 bg-slate-950/90 border-2 border-slate-700 focus:border-amber-400 focus:ring-4 focus:ring-amber-500/20 rounded-2xl text-white placeholder-slate-500 font-bold text-base outline-none transition-all"
              />
            </div>

            {feedback && (
              <div
                className={`p-3 rounded-xl text-xs font-bold ${
                  feedback.type === 'success'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                }`}
              >
                {feedback.text}
              </div>
            )}

            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setShowPasswordStep(false);
                  setPassword('');
                  setFeedback(null);
                }}
                className="w-1/3 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 transition-all cursor-pointer"
              >
                Volver
              </button>
              <button
                id="submit-admin-pass-btn"
                type="submit"
                className="w-2/3 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-black text-sm shadow-lg active:scale-[0.98] transition-all cursor-pointer"
              >
                ACCEDER AL ADMIN
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
