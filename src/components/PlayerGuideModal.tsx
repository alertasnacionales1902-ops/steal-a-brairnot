import React, { useState } from 'react';
import { soundManager } from './AudioEffects';

interface PlayerGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

let sessionPlayerGuideSeen = false;

export function hasSeenPlayerGuide(): boolean {
  return sessionPlayerGuideSeen;
}

export function markPlayerGuideSeen(): void {
  sessionPlayerGuideSeen = true;
}

export const PlayerGuideModal: React.FC<PlayerGuideModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'money' | 'controls' | 'map'>('money');
  const [dontShowAgain, setDontShowAgain] = useState<boolean>(true);

  if (!isOpen) return null;

  const handleFinish = () => {
    soundManager.playClick();
    if (dontShowAgain) {
      markPlayerGuideSeen();
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-3 sm:p-5 animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleFinish();
      }}
    >
      <div className="relative w-full max-w-2xl bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 border-2 border-amber-400/70 rounded-3xl shadow-[0_0_50px_rgba(245,158,11,0.35)] overflow-hidden flex flex-col max-h-[90vh]">
        {/* Glow Header */}
        <div className="relative px-5 py-4 border-b border-amber-500/30 bg-gradient-to-r from-amber-500/20 via-pink-500/20 to-cyan-500/20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-3xl animate-bounce">📖</span>
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-amber-300 tracking-wide drop-shadow-[0_2px_8px_rgba(245,158,11,0.5)]">
                GUÍA DEL JUGADOR
              </h2>
              <p className="text-xs text-slate-300 font-semibold">
                ¡Aprende cómo hacerte rico y dominar la arena!
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleFinish}
            className="w-9 h-9 rounded-full bg-slate-800/80 hover:bg-rose-600 text-slate-300 hover:text-white transition-all flex items-center justify-center font-bold text-lg border border-slate-700 hover:border-rose-400 shadow-md cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-800 bg-slate-950/60 p-1.5 gap-1.5">
          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              setActiveTab('money');
            }}
            className={`flex-1 py-2 rounded-xl text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'money'
                ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 shadow-[0_0_15px_rgba(245,158,11,0.5)] scale-[1.02]'
                : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <span>💰</span>
            <span>CÓMO GANAR DINERO</span>
          </button>
          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              setActiveTab('controls');
            }}
            className={`flex-1 py-2 rounded-xl text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'controls'
                ? 'bg-gradient-to-r from-cyan-500 to-sky-500 text-slate-950 shadow-[0_0_15px_rgba(6,182,212,0.5)] scale-[1.02]'
                : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <span>🎮</span>
            <span>CONTROLES</span>
          </button>
          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              setActiveTab('map');
            }}
            className={`flex-1 py-2 rounded-xl text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'map'
                ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-slate-950 shadow-[0_0_15px_rgba(168,85,247,0.5)] scale-[1.02]'
                : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <span>🗺️</span>
            <span>ARENA Y ZONAS</span>
          </button>
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 text-slate-200 text-sm">
          {/* TAB 1: CÓMO GANAR DINERO */}
          {activeTab === 'money' && (
            <div className="space-y-4 animate-fade-in">
              <div className="bg-slate-900/80 border border-amber-500/30 rounded-2xl p-4 flex gap-3.5 items-start">
                <span className="text-3xl p-2 bg-amber-500/20 rounded-xl border border-amber-500/40">🏗️</span>
                <div className="space-y-1">
                  <h3 className="font-black text-amber-300 text-base">1. Tu Base Tycoon Genera Dinero Pasivo</h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    Al entrar tienes asignada tu propia base. Cada <strong>Brainrot</strong> que compres o robes se coloca en un pedestal y genera euros de forma continua <strong>cada segundo</strong> (€/s).
                  </p>
                </div>
              </div>

              <div className="bg-slate-900/80 border border-green-500/30 rounded-2xl p-4 flex gap-3.5 items-start">
                <span className="text-3xl p-2 bg-green-500/20 rounded-xl border border-green-500/40">🪙</span>
                <div className="space-y-1">
                  <h3 className="font-black text-green-300 text-base">2. Recoger las Ganancias</h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    Tus pedestales van acumulando dinero. Acércate a ellos y presiona <strong>[E]</strong> (o el botón de acción en móvil) para recoger tus ganancias y transferirlas a tu saldo disponible.
                  </p>
                </div>
              </div>

              <div className="bg-slate-900/80 border border-cyan-500/30 rounded-2xl p-4 flex gap-3.5 items-start">
                <span className="text-3xl p-2 bg-cyan-500/20 rounded-xl border border-cyan-500/40">📦</span>
                <div className="space-y-1">
                  <h3 className="font-black text-cyan-300 text-base">3. Cinta Transportadora Central</h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    Por la gran pista roja central van saliendo Brainrots de la cueva oscura. Acércate a uno y mantén pulsada la <strong>[E]</strong> para comprarlo. ¡Correrá felizmente directo a ocupar un pedestal libre en tu base!
                  </p>
                </div>
              </div>

              <div className="bg-slate-900/80 border border-purple-500/30 rounded-2xl p-4 flex gap-3.5 items-start">
                <span className="text-3xl p-2 bg-purple-500/20 rounded-xl border border-purple-500/40">🥷</span>
                <div className="space-y-1">
                  <h3 className="font-black text-purple-300 text-base">4. ¡Robar a Rivales!</h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    Puedes entrar a las bases de otros jugadores. Si su escudo láser está apagado, ¡puedes robarles un Brainrot y llevártelo cargado a tu base! Pero cuidado: si te golpean con el bate de béisbol, te lo arrebatarán.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: CONTROLES */}
          {activeTab === 'controls' && (
            <div className="space-y-4 animate-fade-in">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {/* PC Controls */}
                <div className="bg-slate-900/80 border border-sky-500/30 rounded-2xl p-4 space-y-2.5">
                  <div className="flex items-center gap-2 text-sky-300 font-black text-sm border-b border-slate-800 pb-2">
                    <span>💻</span>
                    <span>CONTROLES PC</span>
                  </div>
                  <ul className="space-y-2 text-xs sm:text-sm text-slate-300">
                    <li className="flex justify-between items-center">
                      <span>Moverse:</span>
                      <span className="flex gap-1 font-mono font-bold text-sky-200">
                        <kbd className="bg-slate-800 px-1.5 py-0.5 rounded border border-slate-700">W</kbd>
                        <kbd className="bg-slate-800 px-1.5 py-0.5 rounded border border-slate-700">A</kbd>
                        <kbd className="bg-slate-800 px-1.5 py-0.5 rounded border border-slate-700">S</kbd>
                        <kbd className="bg-slate-800 px-1.5 py-0.5 rounded border border-slate-700">D</kbd>
                      </span>
                    </li>
                    <li className="flex justify-between items-center">
                      <span>Correr / Sprint:</span>
                      <kbd className="bg-slate-800 px-2 py-0.5 rounded border border-slate-700 font-mono font-bold text-sky-200">Shift</kbd>
                    </li>
                    <li className="flex justify-between items-center">
                      <span>Saltar:</span>
                      <kbd className="bg-slate-800 px-2 py-0.5 rounded border border-slate-700 font-mono font-bold text-sky-200">Espacio</kbd>
                    </li>
                    <li className="flex justify-between items-center">
                      <span>Comprar / Cobrar / Robar:</span>
                      <kbd className="bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded border border-amber-500/40 font-mono font-bold">E (Mantener)</kbd>
                    </li>
                    <li className="flex justify-between items-center">
                      <span>Rotar Cámara:</span>
                      <span className="text-slate-400 font-semibold">Arrastrar Ratón</span>
                    </li>
                    <li className="flex justify-between items-center">
                      <span>Cambiar Ropa / Skin:</span>
                      <kbd className="bg-slate-800 px-2 py-0.5 rounded border border-slate-700 font-mono font-bold text-sky-200">L</kbd>
                    </li>
                    <li className="flex justify-between items-center">
                      <span>Rueda de Emotes / Baile:</span>
                      <kbd className="bg-slate-800 px-2 py-0.5 rounded border border-slate-700 font-mono font-bold text-sky-200">B (Mantener)</kbd>
                    </li>
                    <li className="flex justify-between items-center">
                      <span>Chat con Jugadores:</span>
                      <kbd className="bg-slate-800 px-2 py-0.5 rounded border border-slate-700 font-mono font-bold text-sky-200">T</kbd>
                    </li>
                  </ul>
                </div>

                {/* Mobile Controls */}
                <div className="bg-slate-900/80 border border-pink-500/30 rounded-2xl p-4 space-y-2.5">
                  <div className="flex items-center gap-2 text-pink-300 font-black text-sm border-b border-slate-800 pb-2">
                    <span>📱</span>
                    <span>CONTROLES MÓVIL</span>
                  </div>
                  <ul className="space-y-2.5 text-xs sm:text-sm text-slate-300">
                    <li className="flex items-start gap-2">
                      <span className="text-lg">🕹️</span>
                      <div>
                        <strong className="text-pink-200">Joystick Virtual:</strong> Desliza el dedo en la zona izquierda para mover a tu personaje.
                      </div>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-lg">👆</span>
                      <div>
                        <strong className="text-pink-200">Girar Cámara:</strong> Arrastra el dedo en cualquier punto de la derecha para mirar a tu alrededor.
                      </div>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-lg">🟢</span>
                      <div>
                        <strong className="text-green-300">Botón de Acción:</strong> Pulsa el botón grande para interactuar, comprar y recoger dinero.
                      </div>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-lg">🦘</span>
                      <div>
                        <strong className="text-amber-300">Botones Salto y Sprint:</strong> Salta obstáculos y corre a toda velocidad.
                      </div>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: ARENA Y ZONAS */}
          {activeTab === 'map' && (
            <div className="space-y-3.5 animate-fade-in">
              <div className="bg-slate-900/80 border border-slate-800 hover:border-amber-500/40 rounded-2xl p-3.5 flex items-center gap-3">
                <span className="text-2xl p-2 bg-amber-500/20 rounded-xl">🎡</span>
                <div>
                  <h4 className="font-black text-amber-300 text-sm">Ruleta Diaria de la Fortuna</h4>
                  <p className="text-xs text-slate-300">Gira gratis cada día para ganar premios millonarios y Brainrots exclusivos.</p>
                </div>
              </div>

              <div className="bg-slate-900/80 border border-slate-800 hover:border-purple-500/40 rounded-2xl p-3.5 flex items-center gap-3">
                <span className="text-2xl p-2 bg-purple-500/20 rounded-xl">🧪</span>
                <div>
                  <h4 className="font-black text-purple-300 text-sm">Máquina de Fusiones</h4>
                  <p className="text-xs text-slate-300">Inserta 4 Brainrots de tu base para sintetizar criaturas Míticas, Secretas y Eternas.</p>
                </div>
              </div>

              <div className="bg-slate-900/80 border border-slate-800 hover:border-blue-500/40 rounded-2xl p-3.5 flex items-center gap-3">
                <span className="text-2xl p-2 bg-blue-500/20 rounded-xl">🏪</span>
                <div>
                  <h4 className="font-black text-blue-300 text-sm">Tienda de Fishini Mechinini</h4>
                  <p className="text-xs text-slate-300">Compra mejoras permanentes de velocidad, supersalto y bates de defensa.</p>
                </div>
              </div>

              <div className="bg-slate-900/80 border border-slate-800 hover:border-cyan-500/40 rounded-2xl p-3.5 flex items-center gap-3">
                <span className="text-2xl p-2 bg-cyan-500/20 rounded-xl">🤝</span>
                <div>
                  <h4 className="font-black text-cyan-300 text-sm">Estación de Trade</h4>
                  <p className="text-xs text-slate-300">Intercambia Brainrots de forma 100% segura con amigos y otros jugadores del servidor.</p>
                </div>
              </div>

              <div className="bg-slate-900/80 border border-slate-800 hover:border-emerald-500/40 rounded-2xl p-3.5 flex items-center gap-3">
                <span className="text-2xl p-2 bg-emerald-500/20 rounded-xl">🪑</span>
                <div>
                  <h4 className="font-black text-emerald-300 text-sm">Bancos de Parque</h4>
                  <p className="text-xs text-slate-300">Siéntate en los bancos de madera para descansar, observar la arena o charlar.</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-3.5 border-t border-slate-800 bg-slate-950 flex flex-col sm:flex-row items-center justify-between gap-3">
          <label className="flex items-center gap-2 text-xs text-slate-400 select-none cursor-pointer">
            <input
              type="checkbox"
              checked={dontShowAgain}
              onChange={(e) => setDontShowAgain(e.target.checked)}
              className="w-4 h-4 rounded bg-slate-800 border-slate-700 text-amber-500 focus:ring-amber-400 focus:ring-offset-slate-950"
            />
            <span>No volver a mostrar automáticamente</span>
          </label>

          <button
            type="button"
            onClick={handleFinish}
            className="w-full sm:w-auto px-7 py-2.5 rounded-2xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 text-slate-950 font-black text-sm shadow-[0_0_20px_rgba(245,158,11,0.5)] hover:brightness-110 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <span>¡ENTENDIDO, A JUGAR!</span>
            <span>🚀</span>
          </button>
        </div>
      </div>
    </div>
  );
};
