import React, { useState } from 'react';
import { P2PConnectionState } from './MultiplayerManager';
import { soundManager } from './AudioEffects';

interface RoomLobbyModalProps {
  isOpen: boolean;
  playerName: string;
  isAdmin: boolean;
  connectionState: P2PConnectionState;
  onCreateRoom: () => Promise<void>;
  onJoinRoom: (code: string) => Promise<void>;
  onEnterGame: () => void;
  onResetConnection: () => void;
}

export const RoomLobbyModal: React.FC<RoomLobbyModalProps> = ({
  isOpen,
  playerName,
  isAdmin,
  connectionState,
  onCreateRoom,
  onJoinRoom,
  onEnterGame,
  onResetConnection,
}) => {
  const [joinCode, setJoinCode] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  if (!isOpen) return null;

  const { status, role, roomCode, peerCount, statusMessage, errorMessage } = connectionState;
  const activeError = localError || errorMessage;
  const isBusy = status === 'creating_room' || status === 'connecting';
  const isHostActive = role === 'host' && (status === 'waiting_guest' || status === 'ready') && !!roomCode;
  const isConnectionReady = status === 'ready';

  const handleCreateClick = async () => {
    soundManager.playClick();
    setLocalError(null);
    try {
      await onCreateRoom();
      soundManager.playCoin();
    } catch (err: any) {
      setLocalError(err?.message || 'No se pudo crear la sala P2P.');
    }
  };

  const handleJoinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    soundManager.playClick();
    const cleaned = joinCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (cleaned.length !== 4) {
      setLocalError('Introduce el código de 4 letras o números del anfitrión.');
      return;
    }
    setLocalError(null);
    try {
      await onJoinRoom(cleaned);
      soundManager.playCoin();
    } catch (err: any) {
      setLocalError(err?.message || `No se pudo unir a la sala ${cleaned}.`);
    }
  };

  const handleCopyCode = () => {
    if (!roomCode) return;
    soundManager.playCoin();
    try {
      navigator.clipboard?.writeText(roomCode);
    } catch (_) {}
    setCopiedCode(true);
    window.setTimeout(() => setCopiedCode(false), 2200);
  };

  return (
    <div
      id="room-lobby-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 backdrop-blur-[5px] p-3 sm:p-5 select-none overflow-y-auto"
    >
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at center, rgba(15,23,42,0.18) 0%, rgba(2,6,23,0.75) 100%)',
        }}
      />

      <div
        id="room-lobby-card"
        className="relative z-10 w-full max-w-2xl bg-slate-950/95 border-2 border-slate-700/80 shadow-[0_24px_80px_rgba(0,0,0,0.85)] rounded-3xl p-5 sm:p-7 text-white backdrop-blur-xl my-auto"
      >
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-2xl" aria-hidden="true">🌐</span>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight uppercase text-white">
                Menú de Sala P2P
              </h2>
            </div>
            <p className="text-xs text-slate-300 mt-0.5">
              Juega en red entre dos dispositivos distintos mediante WebRTC (PeerJS)
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-center bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5">
            <span className="text-sm" aria-hidden="true">{isAdmin ? '👑' : '👤'}</span>
            <span className="text-xs font-black text-slate-100 whitespace-nowrap">
              {playerName || 'Jugador'}
            </span>
          </div>
        </div>

        {/* Visual Connection Status / Ready / Error Banner */}
        <div className="mt-4">
          {activeError ? (
            <div
              role="alert"
              className="rounded-2xl bg-rose-950/80 border-2 border-rose-500/80 p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-start gap-2.5">
                <span className="text-xl shrink-0" aria-hidden="true">⚠️</span>
                <div>
                  <div className="text-xs font-black uppercase tracking-wider text-rose-200">
                    Error de Conexión
                  </div>
                  <p className="text-xs text-rose-100 font-medium mt-0.5 leading-relaxed">
                    {activeError}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundManager.playClick();
                  setLocalError(null);
                  onResetConnection();
                }}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-black whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              >
                Reintentar
              </button>
            </div>
          ) : isConnectionReady ? (
            <div
              role="status"
              className="rounded-2xl bg-emerald-950/80 border-2 border-emerald-400 p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-[0_0_25px_rgba(16,185,129,0.28)]"
            >
              <div className="flex items-start gap-2.5">
                <span className="text-xl shrink-0" aria-hidden="true">✅</span>
                <div>
                  <div className="text-xs font-black uppercase tracking-wider text-emerald-300">
                    ¡Conexión Lista Para Empezar!
                  </div>
                  <p className="text-xs text-emerald-100 font-medium mt-0.5">
                    {role === 'host'
                      ? `Sala ${roomCode} activa (${peerCount} invitado conectado). Reglas, colisiones y puntuación listas.`
                      : `Conectado en tiempo real a la sala ${roomCode}. ¡Ya puedes entrar a jugar!`}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundManager.playCoin();
                  onEnterGame();
                }}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 text-xs font-black uppercase tracking-wide whitespace-nowrap shrink-0 cursor-pointer shadow-lg transition-all active:scale-95"
              >
                ¡Entrar al Mapa! ▶
              </button>
            </div>
          ) : isHostActive ? (
            <div
              role="status"
              className="rounded-2xl bg-sky-950/75 border border-sky-400/70 p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-start gap-2.5">
                <span className="text-xl shrink-0" aria-hidden="true">📡</span>
                <div>
                  <div className="text-xs font-black uppercase tracking-wider text-sky-300">
                    Sala Lista · Esperando Invitado
                  </div>
                  <p className="text-xs text-slate-200 mt-0.5">
                    Comparte el código <strong className="text-white font-mono">{roomCode}</strong> con otro dispositivo o entra ya a la partida.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundManager.playClick();
                  onEnterGame();
                }}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 text-xs font-black uppercase tracking-wide whitespace-nowrap shrink-0 cursor-pointer transition-all active:scale-95"
              >
                Entrar a la Partida ▶
              </button>
            </div>
          ) : isBusy ? (
            <div
              role="status"
              className="rounded-2xl bg-amber-950/60 border border-amber-400/60 p-3.5 flex items-center gap-3"
            >
              <span className="w-4 h-4 rounded-full border-2 border-amber-300 border-t-transparent animate-spin shrink-0" />
              <div className="text-xs font-bold text-amber-100">{statusMessage}</div>
            </div>
          ) : null}
        </div>

        {/* Two Options: Create Room (Host) & Join Room (Guest) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          {/* Card 1: Crear Sala (Host) */}
          <div className="bg-slate-900/90 border border-slate-700/80 rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <h3 className="text-base font-black text-white uppercase tracking-tight">
                  1. Crear Sala
                </h3>
                <span className="text-[11px] font-bold text-emerald-300 bg-emerald-500/15 border border-emerald-400/30 px-2 py-0.5 rounded-md whitespace-nowrap">
                  ANFITRIÓN (HOST)
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Genera un código de 4 caracteres. Actúas como Host: calculas reglas, colisiones y puntuación en tiempo real.
              </p>

              {isHostActive && (
                <div className="mt-4 bg-slate-950 border-2 border-emerald-500/70 rounded-xl p-3 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Código de Sala
                    </div>
                    <div className="text-2xl font-black font-mono tabular-nums tracking-[0.25em] text-emerald-300">
                      {roomCode}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="min-h-[40px] px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold text-white whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {copiedCode ? '✓ Copiado' : '📋 Copiar'}
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              disabled={isBusy}
              onClick={handleCreateClick}
              className="w-full min-h-[48px] py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 disabled:opacity-50 text-slate-950 font-black text-sm uppercase tracking-wider whitespace-nowrap shrink-0 cursor-pointer shadow-lg transition-all active:scale-[0.98]"
            >
              {status === 'creating_room'
                ? 'Creando Sala...'
                : isHostActive
                ? 'Generar Nuevo Código'
                : 'Crear Sala'}
            </button>
          </div>

          {/* Card 2: Unirse a Sala (Guest) */}
          <form
            onSubmit={handleJoinSubmit}
            className="bg-slate-900/90 border border-slate-700/80 rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <h3 className="text-base font-black text-white uppercase tracking-tight">
                  2. Unirse a Sala
                </h3>
                <span className="text-[11px] font-bold text-sky-300 bg-sky-500/15 border border-sky-400/30 px-2 py-0.5 rounded-md whitespace-nowrap">
                  INVITADO
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Introduce el código corto de 4 letras o números del anfitrión para conectarte entre dispositivos.
              </p>

              <div className="mt-4">
                <label
                  htmlFor="room-code-input"
                  className="block text-[11px] font-black uppercase tracking-wider text-slate-300 mb-1.5"
                >
                  Código de la Sala:
                </label>
                <input
                  id="room-code-input"
                  type="text"
                  maxLength={4}
                  value={joinCode}
                  onChange={(e) => {
                    const cleaned = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
                    setJoinCode(cleaned);
                    if (localError) setLocalError(null);
                  }}
                  placeholder="Ej: K7M4"
                  className="w-full min-h-[48px] px-4 py-2.5 bg-slate-950 border-2 border-slate-700 focus:border-sky-400 rounded-xl text-center text-xl font-black font-mono tabular-nums tracking-[0.35em] text-white uppercase outline-none transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isBusy}
              className="w-full min-h-[48px] py-3 px-4 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-500 hover:from-sky-400 hover:to-indigo-400 disabled:opacity-50 text-white font-black text-sm uppercase tracking-wider whitespace-nowrap shrink-0 cursor-pointer shadow-lg transition-all active:scale-[0.98]"
            >
              {status === 'connecting' ? 'Conectando...' : 'Unirse a Sala'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
