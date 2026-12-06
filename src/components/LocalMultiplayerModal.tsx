import React, { useState } from 'react';
import { soundManager } from './AudioEffects';

export interface LocalPlayerInfo {
  id: string;
  name: string;
  skin?: string;
  isSitting?: boolean;
  isTalkingWithFriend?: boolean;
  isSelf?: boolean;
}

interface LocalMultiplayerModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentSkin: string;
  onSelectSkin: (skinId: string) => void;
  players: LocalPlayerInfo[];
  isAdmin?: boolean;
}

export interface SkinOption {
  id: string;
  name: string;
  description: string;
  previewColors: { torso: string; arms: string; legs: string };
  badge?: string;
  requiresAdmin?: boolean;
}

export const AVAILABLE_SKINS: SkinOption[] = [
  {
    id: 'classic_noob',
    name: 'Noob Clásico',
    description: 'El legendario avatar amarillo, azul y verde de Roblox.',
    previewColors: { torso: '#2563eb', arms: '#facc15', legs: '#16a34a' },
    badge: 'CLÁSICO',
  },
  {
    id: 'bacon_hair',
    name: 'Bacon Hair (Pelo Tocino)',
    description: 'Chaqueta naranja, piel melocotón y vaqueros oscuros.',
    previewColors: { torso: '#e65100', arms: '#f5d0a9', legs: '#1e293b' },
    badge: 'POPULAR',
  },
  {
    id: 'cool_blue',
    name: 'Cool Boy Azul',
    description: 'Sudadera cian eléctrico y pantalones jogger negros.',
    previewColors: { torso: '#0284c7', arms: '#38bdf8', legs: '#0f172a' },
    badge: 'ESTILO',
  },
  {
    id: 'gamer_pink',
    name: 'Chica Gamer Rosa',
    description: 'Sudadera rosa neón magenta con tonos pastel.',
    previewColors: { torso: '#db2777', arms: '#fbcfe8', legs: '#701a75' },
    badge: 'GAMER',
  },
  {
    id: 'shadow_ninja',
    name: 'Ninja de las Sombras',
    description: 'Traje de sigilo completamente oscuro y sigiloso.',
    previewColors: { torso: '#111827', arms: '#1f2937', legs: '#030712' },
    badge: 'SIGILO',
  },
  {
    id: 'hacker_green',
    name: 'Hacker Matrix Verde',
    description: 'Estilo cibernético con verde neón radioactivo.',
    previewColors: { torso: '#166534', arms: '#22c55e', legs: '#052e16' },
    badge: 'CYBER',
  },
  {
    id: 'admin',
    name: 'Admin Supremo Xdeder3',
    description: 'Traje rojo, katanas dobles en la espalda, araña y corona.',
    previewColors: { torso: '#dc2626', arms: '#dc2626', legs: '#dc2626' },
    badge: '👑 ADMIN',
    requiresAdmin: true,
  },
];

export const LocalMultiplayerModal: React.FC<LocalMultiplayerModalProps> = ({
  isOpen,
  onClose,
  currentSkin,
  onSelectSkin,
  players,
  isAdmin = false,
}) => {
  const [activeTab, setActiveTab] = useState<'lobby' | 'skins'>('lobby');
  const [copiedLink, setCopiedLink] = useState(false);

  if (!isOpen) return null;

  const handleCopyLink = () => {
    try {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      soundManager.playCoin();
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      // Fallback
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  const handleOpenSecondPlayerTab = () => {
    soundManager.playClick();
    window.open(window.location.href, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border-2 border-emerald-500/70 shadow-[0_0_50px_rgba(16,185,129,0.35)] rounded-3xl p-6 text-white flex flex-col select-none">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-emerald-500/30 pb-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center text-2xl shadow-lg border border-emerald-300">
              👥
            </div>
            <div>
              <h2 className="text-xl font-black text-white uppercase tracking-wider flex items-center gap-2">
                <span>Juego Multijugador Local</span>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 px-2 py-0.5 rounded-full font-bold">
                  EN LÍNEA
                </span>
              </h2>
              <p className="text-xs text-slate-300 font-medium">
                Conecta amigos en la misma red local, cámbiate de skin y disfruta juntos
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              soundManager.playClick();
              onClose();
            }}
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white flex items-center justify-center transition-all cursor-pointer font-bold"
          >
            ✕
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex gap-2 mb-5 bg-slate-950/70 p-1.5 rounded-2xl border border-slate-800">
          <button
            onClick={() => {
              soundManager.playClick();
              setActiveTab('lobby');
            }}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-2 ${
              activeTab === 'lobby'
                ? 'bg-emerald-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <span>🌐</span>
            <span>SALA LOCAL ({players.length} JUGADOR{players.length !== 1 ? 'ES' : ''})</span>
          </button>

          <button
            onClick={() => {
              soundManager.playClick();
              setActiveTab('skins');
            }}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-2 ${
              activeTab === 'skins'
                ? 'bg-emerald-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <span>👕</span>
            <span>SKINS DE PERSONAJE</span>
          </button>
        </div>

        {/* Tab 1: Local Multiplayer Lobby */}
        {activeTab === 'lobby' && (
          <div className="space-y-4">
            {/* Connection Status Box */}
            <div className="bg-slate-950/70 border border-emerald-500/30 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="relative flex h-3.5 w-3.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-500"></span>
                </span>
                <div>
                  <div className="text-xs font-black text-white">Servidor Local Conectado</div>
                  <div className="text-[11px] text-slate-400">
                    Sincronización en tiempo real vía WebSockets activa
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopyLink}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-emerald-400/40 hover:border-emerald-400 text-emerald-300 text-xs font-bold transition-all active:scale-95 cursor-pointer flex items-center gap-1.5"
                >
                  <span>📋</span>
                  <span>{copiedLink ? '¡Enlace Copiado!' : 'Copiar Enlace Local'}</span>
                </button>

                <button
                  onClick={handleOpenSecondPlayerTab}
                  className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black transition-all active:scale-95 cursor-pointer flex items-center gap-1.5 shadow-md"
                >
                  <span>🚀</span>
                  <span>Abrir 2º Jugador</span>
                </button>
              </div>
            </div>

            {/* Players List */}
            <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-black text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <span>🎮</span>
                  <span>Jugadores Conectados en este Servidor</span>
                </h3>
                <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                  {players.length} online
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {players.map((p) => {
                  const skin = AVAILABLE_SKINS.find((s) => s.id === p.skin) || AVAILABLE_SKINS[0];
                  return (
                    <div
                      key={p.id}
                      className={`p-3 rounded-xl border flex items-center justify-between gap-3 ${
                        p.isSelf
                          ? 'bg-emerald-950/30 border-emerald-500/50'
                          : 'bg-slate-900 border-slate-700/60'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        {/* Mini avatar representation */}
                        <div
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-black shadow-inner border border-white/20"
                          style={{ backgroundColor: skin.previewColors.torso }}
                        >
                          👤
                        </div>
                        <div>
                          <div className="text-xs font-black text-white flex items-center gap-1.5">
                            <span>{p.name}</span>
                            {p.isSelf && (
                              <span className="text-[9px] bg-emerald-500 text-slate-950 font-black px-1 rounded">
                                TÚ
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] text-slate-400">
                            Skin: <span className="text-emerald-300 font-bold">{skin.name}</span>
                          </div>
                        </div>
                      </div>

                      {/* State status */}
                      <div className="text-right">
                        {p.isSitting ? (
                          <span className="text-[10px] bg-sky-500/20 text-sky-300 border border-sky-400/40 px-2 py-0.5 rounded font-bold flex items-center gap-1">
                            <span>🪑</span>
                            <span>{p.isTalkingWithFriend ? 'Charlando' : 'Sentado'}</span>
                          </span>
                        ) : (
                          <span className="text-[10px] text-slate-400 font-medium">
                            En el mapa
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* How to play local tips */}
            <div className="bg-slate-950/40 border border-slate-800/80 rounded-2xl p-4 text-xs text-slate-300 space-y-2">
              <div className="font-black text-emerald-400 flex items-center gap-1.5">
                <span>💡</span>
                <span>¿Cómo jugar en Multijugador Local con amigos?</span>
              </div>
              <ul className="list-disc list-inside space-y-1 text-[11px] text-slate-400 leading-relaxed">
                <li>
                  <strong className="text-slate-200">Mismo PC o Navegador:</strong> Haz clic en <span className="text-emerald-300">"Abrir 2º Jugador"</span> o abre el enlace en una nueva pestaña.
                </li>
                <li>
                  <strong className="text-slate-200">Misma Red Wi-Fi:</strong> Comparte el enlace de la aplicación con un móvil u ordenador conectado a tu misma red.
                </li>
                <li>
                  <strong className="text-slate-200">Bancos y Animaciones:</strong> Sentaos juntos en el mismo banco del parque para activar automáticamente la animación especial de risas y conversación social.
                </li>
              </ul>
            </div>
          </div>
        )}

        {/* Tab 2: Skin Selection */}
        {activeTab === 'skins' && (
          <div className="space-y-4">
            <div className="text-xs text-slate-300">
              Selecciona la skin de tu personaje para que todos los jugadores en la partida local te vean con tu estilo:
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[55vh] overflow-y-auto pr-1">
              {AVAILABLE_SKINS.map((skin) => {
                const isEquipped = currentSkin === skin.id;
                const isLocked = skin.requiresAdmin && !isAdmin;

                return (
                  <button
                    key={skin.id}
                    disabled={isLocked}
                    onClick={() => {
                      if (!isLocked) {
                        soundManager.playCoin();
                        onSelectSkin(skin.id);
                      }
                    }}
                    className={`p-3.5 rounded-2xl border text-left transition-all flex flex-col justify-between cursor-pointer ${
                      isEquipped
                        ? 'bg-emerald-950/40 border-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.3)] ring-1 ring-emerald-400'
                        : isLocked
                        ? 'bg-slate-950/40 border-slate-800 opacity-60 cursor-not-allowed'
                        : 'bg-slate-900/90 hover:bg-slate-850 border-slate-700/70 hover:border-emerald-500/50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2.5">
                        {/* 3D Color Preview Swatch */}
                        <div className="flex flex-col items-center gap-0.5 p-1 bg-slate-950 rounded-xl border border-white/10">
                          {/* Torso */}
                          <div
                            className="w-5 h-5 rounded-t-sm shadow-sm"
                            style={{ backgroundColor: skin.previewColors.torso }}
                          />
                          {/* Legs */}
                          <div
                            className="w-5 h-3 rounded-b-sm shadow-sm"
                            style={{ backgroundColor: skin.previewColors.legs }}
                          />
                        </div>

                        <div>
                          <div className="text-xs font-black text-white flex items-center gap-1.5">
                            <span>{skin.name}</span>
                            {skin.badge && (
                              <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-white/10 text-emerald-300">
                                {skin.badge}
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-400 leading-tight mt-0.5">
                            {skin.description}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-2 pt-2 border-t border-white/5 flex items-center justify-between">
                      {isLocked ? (
                        <span className="text-[10px] text-red-400 font-bold flex items-center gap-1">
                          <span>🔒</span>
                          <span>Requiere Código Admin</span>
                        </span>
                      ) : isEquipped ? (
                        <span className="text-[10px] font-black text-emerald-400 flex items-center gap-1">
                          <span>✓</span>
                          <span>EQUIPADA</span>
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold text-slate-400 hover:text-white">
                          Clic para equipar
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
