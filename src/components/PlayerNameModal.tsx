import React, { useState } from 'react';
import { soundManager } from './AudioEffects';

interface PlayerNameModalProps {
  isOpen: boolean;
  onSubmit: (name: string) => void;
}

const FUN_NAMES = [
  'SkibidiRizzler',
  'SigmaGamer',
  'BrainrotMaster',
  'ProRobloxian',
  'NoobKing',
  'MewingLegend',
  'Gigachad99',
  'FanumTaxer',
];

export const PlayerNameModal: React.FC<PlayerNameModalProps> = ({ isOpen, onSubmit }) => {
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleStart = (chosenName?: string) => {
    const finalName = (chosenName || name).trim();
    if (!finalName) {
      setError('¡Por favor ingresa un nombre para jugar!');
      return;
    }
    soundManager.playCoin();
    onSubmit(finalName);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleStart();
    }
  };

  const handleRandomName = () => {
    soundManager.playClick();
    const random = FUN_NAMES[Math.floor(Math.random() * FUN_NAMES.length)];
    setName(random);
    setError('');
  };

  return (
    <div
      id="player-name-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-300"
    >
      <div
        id="player-name-modal-card"
        className="relative w-full max-w-md bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border-2 border-emerald-500/40 shadow-[0_0_50px_rgba(16,185,129,0.25)] rounded-3xl p-6 sm:p-8 text-white flex flex-col items-center select-none"
      >
        {/* Top Glow & Badge */}
        <div className="absolute -top-3.5 px-4 py-1 rounded-full bg-emerald-500 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg border border-emerald-300">
          Steal the Brainrot • Roblox Edition
        </div>

        {/* Avatar Graphic Header */}
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-4xl shadow-inner mt-2 mb-4 border-2 border-amber-300/60 ring-4 ring-emerald-500/20">
          😎
        </div>

        {/* Title */}
        <h2 className="text-2xl sm:text-3xl font-black text-center tracking-tight text-white mb-1">
          ¡ELIGE TU NOMBRE!
        </h2>
        <p className="text-xs sm:text-sm text-slate-400 text-center mb-6">
          Tu nombre aparecerá en tu personaje Roblox y en tu propia Base Tycoon.
        </p>

        {/* Input Field */}
        <div className="w-full mb-3">
          <label htmlFor="player-name-input" className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
            Nombre de Jugador / Nickname:
          </label>
          <div className="relative">
            <input
              id="player-name-input"
              type="text"
              autoFocus
              maxLength={16}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              onKeyDown={handleKeyDown}
              placeholder="Ej: Gamer123, Skibidi..."
              className="w-full px-4 py-3.5 bg-slate-950/90 border-2 border-slate-700 focus:border-emerald-400 focus:ring-4 focus:ring-emerald-500/20 rounded-2xl text-white placeholder-slate-500 font-bold text-base outline-none transition-all"
            />
            <button
              type="button"
              onClick={handleRandomName}
              title="Generar nombre aleatorio"
              className="absolute right-2 top-1/2 -translate-y-1/2 px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-semibold text-amber-400 hover:text-amber-300 transition-all flex items-center gap-1"
            >
              <span>🎲</span>
              <span className="hidden sm:inline">Aleatorio</span>
            </button>
          </div>
          {error && <p className="text-rose-400 text-xs mt-1.5 font-medium">{error}</p>}
        </div>

        {/* Quick Suggestion Chips */}
        <div className="w-full flex flex-wrap gap-1.5 mb-6 justify-center">
          {FUN_NAMES.slice(0, 4).map((fun) => (
            <button
              key={fun}
              type="button"
              onClick={() => {
                soundManager.playClick();
                setName(fun);
                setError('');
              }}
              className="px-2.5 py-1 rounded-lg bg-slate-800/80 hover:bg-slate-700 border border-slate-700 text-[11px] text-slate-300 hover:text-white transition-all"
            >
              {fun}
            </button>
          ))}
        </div>

        {/* Submit / Play Button */}
        <button
          id="start-game-submit-btn"
          type="button"
          onClick={() => handleStart()}
          className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-slate-950 font-black text-lg tracking-wide shadow-[0_6px_20px_rgba(16,185,129,0.4)] active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2 border border-emerald-300/40"
        >
          <span>¡ENTRAR A JUGAR!</span>
          <span className="text-xl">▶</span>
        </button>

        <p className="text-[11px] text-slate-500 mt-4 text-center">
          Usa W, A, S, D para moverte y mueve el mouse para girar la cámara.
        </p>
      </div>
    </div>
  );
};
