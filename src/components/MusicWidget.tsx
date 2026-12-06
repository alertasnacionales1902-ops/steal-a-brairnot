import React, { useState, useEffect, useRef } from 'react';
import { backgroundMusic } from '../utils/BackgroundMusicManager';
import { soundManager } from './AudioEffects';

interface MusicWidgetProps {
  isCheeseEventActive?: boolean;
}

export const MusicWidget: React.FC<MusicWidgetProps> = ({ isCheeseEventActive = false }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [musicState, setMusicState] = useState(backgroundMusic.getState());
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);

  useEffect(() => {
    backgroundMusic.setMode(isCheeseEventActive ? 'cheese' : 'normal');
  }, [isCheeseEventActive]);

  useEffect(() => {
    const unsubscribe = backgroundMusic.subscribe((state) => {
      setMusicState(state);
    });
    return unsubscribe;
  }, []);

  const handleToggleMute = () => {
    soundManager.playClick();
    backgroundMusic.toggleMute();
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    backgroundMusic.setVolume(val);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files[0]) {
      const file = files[0];
      await backgroundMusic.setCustomNormalTrack(file);
      soundManager.playCelebration();
      setUploadNotice(`¡${file.name} cargado para la sala!`);
      setTimeout(() => setUploadNotice(null), 3000);
    }
  };

  return (
    <div className="relative pointer-events-auto">
      {/* Main HUD Music Button */}
      <button
        id="hud-music-widget-btn"
        type="button"
        onClick={() => {
          soundManager.playClick();
          backgroundMusic.resumeContext();
          setIsOpen(!isOpen);
        }}
        className={`px-3 py-1.5 rounded-2xl border flex items-center gap-2 text-xs font-black shadow-lg transition-all active:scale-95 cursor-pointer backdrop-blur-md ${
          musicState.isMuted
            ? 'bg-slate-950/85 border-red-500/40 text-red-400 hover:border-red-400'
            : isCheeseEventActive
            ? 'bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 text-slate-950 border-white shadow-[0_0_20px_rgba(245,158,11,0.6)] animate-pulse'
            : 'bg-slate-950/85 border-sky-400/60 hover:border-sky-400 text-sky-300 shadow-[0_0_15px_rgba(56,189,248,0.25)]'
        }`}
        title="Control de Música de Fondo"
      >
        <span className="text-sm">
          {musicState.isMuted ? '🔇' : isCheeseEventActive ? '🧀' : '🎵'}
        </span>

        {/* Animated Sound Bars when playing and unmuted */}
        {!musicState.isMuted && musicState.isPlaying && (
          <span className="flex items-end gap-0.5 h-3">
            <span className="w-0.5 h-2 bg-current animate-pulse" />
            <span className="w-0.5 h-3 bg-current animate-bounce" />
            <span className="w-0.5 h-1.5 bg-current animate-pulse" />
          </span>
        )}

        <span className="hidden sm:inline">
          {musicState.isMuted
            ? 'MUTE'
            : isCheeseEventActive
            ? 'QUESO OST'
            : 'MÚSICA MP3'}
        </span>
      </button>

      {/* Floating Pop-up Settings Card */}
      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          <div
            id="music-settings-popup"
            className="absolute left-0 mt-2 z-50 w-72 sm:w-80 bg-slate-950/95 backdrop-blur-xl border-2 border-sky-400/80 rounded-3xl p-4 shadow-[0_10px_40px_rgba(0,0,0,0.85)] text-white flex flex-col gap-3.5 animate-in fade-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <div className="flex items-center gap-2">
                <span className="text-xl">
                  {isCheeseEventActive ? '🧀' : '🎵'}
                </span>
                <div>
                  <h4 className="text-xs font-black tracking-wider uppercase text-white">
                    Música de Fondo
                  </h4>
                  <p className="text-[10px] text-slate-300">
                    BGM en bucle continuo (Formato MP3 Oficial)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="w-7 h-7 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 flex items-center justify-center text-xs font-bold transition-all cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Currently Playing Card */}
            <div
              className={`p-3 rounded-2xl border flex flex-col gap-1.5 ${
                isCheeseEventActive
                  ? 'bg-amber-950/60 border-amber-400/60 text-amber-200'
                  : 'bg-sky-950/60 border-sky-400/50 text-sky-200'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-300">
                  {isCheeseEventActive ? '🧀 Modo Chesse Event' : '🎵 Modo Sala Normal'}
                </span>
                <span
                  className={`text-[9px] font-black px-1.5 py-0.5 rounded-full ${
                    musicState.isMuted
                      ? 'bg-red-500/20 text-red-300 border border-red-500/40'
                      : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  }`}
                >
                  {musicState.isMuted ? 'Silenciado' : 'Sonando'}
                </span>
              </div>
              <div className="text-xs font-black text-white truncate">
                {isCheeseEventActive
                  ? '🧀 videoplayback (1).mp3'
                  : musicState.hasCustomNormalTrack
                  ? musicState.currentTrackTitle
                  : '🎵 Sala steal a brainrot.mp3'}
              </div>
              <div className="flex items-center gap-1.5 text-[10px] text-emerald-300 font-bold">
                <span>✓</span>
                <span>Pista oficial configurada automáticamente</span>
              </div>
            </div>

            {/* Controls: Mute & Volume */}
            <div className="bg-slate-900/90 border border-white/10 rounded-2xl p-3 flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-300">Volumen:</span>
                <span className="text-xs font-mono font-black text-sky-400">
                  {Math.round(musicState.volume * 100)}%
                </span>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleToggleMute}
                  className={`w-9 h-9 rounded-xl flex items-center justify-center text-base transition-all active:scale-95 cursor-pointer border ${
                    musicState.isMuted
                      ? 'bg-red-600/30 border-red-500 text-red-400'
                      : 'bg-sky-500/20 border-sky-400 text-sky-300 hover:bg-sky-500/30'
                  }`}
                  title={musicState.isMuted ? 'Desmutear' : 'Mutear'}
                >
                  {musicState.isMuted ? '🔇' : '🔊'}
                </button>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={musicState.volume}
                  onChange={handleVolumeChange}
                  className="flex-1 accent-sky-400 cursor-pointer"
                />
              </div>
            </div>

            {/* Optional Custom Track Uploader */}
            <div className="border border-white/10 bg-slate-900/70 rounded-2xl p-3 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-300">
                  Pista alternativa (opcional):
                </span>
                {musicState.hasCustomNormalTrack && (
                  <span className="text-[9px] bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 px-1.5 py-0.5 rounded font-black">
                    ✓ PERSONALIZADA
                  </span>
                )}
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*,.mp3,.m4a,.ogg,.wav"
                onChange={handleFileChange}
                className="hidden"
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 active:scale-95 border border-sky-400/30 text-sky-200 text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <span>📂</span>
                <span>Cambiar música personalizada (opcional)</span>
              </button>

              {uploadNotice && (
                <div className="text-[10px] text-emerald-400 font-bold text-center animate-in fade-in">
                  ✨ {uploadNotice}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
