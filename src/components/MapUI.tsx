import React from 'react';
import { BrainrotType, formatSimplifiedMoney, getMoneyTierLabel } from './BrainrotEntity';
import { InventoryBar, ToolItemType } from './InventoryBar';
import { MusicWidget } from './MusicWidget';

export interface BrainrotPromptData {
  id?: string;
  name: string;
  rarity: string;
  cost: number;
  income: number;
  icon?: string;
}

export interface NearbyPedestalData {
  index: number;
  name: string;
  cash: number;
  cost?: number;
  incomePerSec?: number;
}

export interface ServerPlayerSummary {
  id: string;
  name: string;
  incomePerSec: number;
  isLocal?: boolean;
  isAdmin?: boolean;
}

export interface NearbyStealData {
  baseId: string;
  baseName: string;
  pedestalIndex: number;
  itemName: string;
  itemType: BrainrotType;
  isLocked: boolean;
}

interface MapUIProps {
  onOpenGuide?: () => void;
  onOpenEmotes?: () => void;
  onOpenCodes?: () => void;
  onOpenShop?: () => void;
  onOpenMultiplayer?: () => void;
  onOpenSkinCustomizer?: () => void;
  onToggleChat?: () => void;
  isChatOpen?: boolean;
  onCloseChat?: () => void;
  onSendChatMessage?: (message: string) => void;
  playerCount?: number;
  canSitBench?: boolean;
  isSittingBench?: boolean;
  onToggleSit?: () => void;
  isNearShop?: boolean;
  isNearRoulette?: boolean;
  isSpinningRoulette?: boolean;
  onSpinRoulette3D?: () => void;
  isNearCodeTerminal?: boolean;
  isNearFuseMachine?: boolean;
  fuseMachineState?: string;
  fuseRemainingSeconds?: number;
  onInteractFuseMachine?: () => void;
  isNearTradeMachine?: boolean;
  onOpenTrade?: () => void;
  eHoldProgressShop?: number;
  activeEmoteName?: string | null;
  playerName?: string;
  isAdminTag?: boolean;
  interactionNotification?: string | null;
  rareSpawnNotification?: string | null;
  rivalAlert?: { message: string; type: 'warning' | 'laser_repel' | 'stolen' } | null;
  isGamepadConnected?: boolean;
  gamepadName?: string;
  money: number;
  incomePerSec: number;
  nearbyCoconut?: BrainrotPromptData | null;
  eHoldProgress?: number; // 0 to 1
  nearbyPedestal?: NearbyPedestalData | null;
  nearbySteal?: NearbyStealData | null;
  onBuyCoconut?: () => void;
  onCollectPedestalCash?: () => void;
  onSellBrainrot?: () => void;
  onStealBrainrot?: () => void;
  activeToolItem?: ToolItemType;
  onSelectToolItem?: (item: ToolItemType) => void;
  onSwingBat?: () => void;
  hasSpeed?: boolean;
  hasSpeedJump?: boolean;
  hasAquaSlap?: boolean;
  isSprinting?: boolean;
  onToggleSprint?: () => void;
  onJump?: () => void;
  onOpenRoulette?: () => void;
  rouletteCanSpin?: boolean;
  rouletteBadgeText?: string;
  isTabPlayersOpen?: boolean;
  onCloseTabPlayers?: () => void;
  serverPlayersList?: ServerPlayerSummary[];
  isMobileAssist?: boolean;
  onToggleMobileAssist?: () => void;
  luckBoostMultiplier?: number;
  isCheeseEventActive?: boolean;
  cheeseEventTimeRemaining?: number;
  carriedBrainrotName?: string | null;
  onToggleCarryBrainrot?: () => void;
  saturnoRitualInfo?: { isNear: boolean; canStart: boolean; message: string } | null;
  onStartSaturnoRitual?: () => void;
  hasMagicCarpet?: boolean;
  roomCode?: string | null;
  p2pStatus?: 'idle' | 'creating_room' | 'waiting_guest' | 'connecting' | 'ready' | 'error' | 'disconnected';
}

export const MapUI: React.FC<MapUIProps> = ({
  onOpenGuide,
  onOpenEmotes,
  onOpenCodes,
  onOpenShop,
  onOpenMultiplayer,
  onOpenSkinCustomizer,
  onToggleChat,
  isChatOpen = false,
  carriedBrainrotName,
  onToggleCarryBrainrot,
  saturnoRitualInfo,
  onStartSaturnoRitual,
  onCloseChat,
  onSendChatMessage,
  playerCount = 1,
  canSitBench = false,
  isSittingBench = false,
  onToggleSit,
  isNearShop = false,
  isNearRoulette = false,
  isSpinningRoulette = false,
  onSpinRoulette3D,
  isNearCodeTerminal = false,
  isNearFuseMachine = false,
  fuseMachineState = 'idle',
  fuseRemainingSeconds = 0,
  onInteractFuseMachine,
  isNearTradeMachine = false,
  onOpenTrade,
  eHoldProgressShop = 0,
  activeEmoteName,
  playerName,
  isAdminTag = false,
  interactionNotification,
  rareSpawnNotification,
  rivalAlert,
  isGamepadConnected = false,
  gamepadName,
  money,
  incomePerSec,
  nearbyCoconut,
  eHoldProgress = 0,
  nearbyPedestal,
  nearbySteal,
  onBuyCoconut,
  onCollectPedestalCash,
  onSellBrainrot,
  onStealBrainrot,
  activeToolItem = null,
  onSelectToolItem,
  onSwingBat,
  hasSpeed = false,
  hasSpeedJump = false,
  hasAquaSlap = false,
  isSprinting = false,
  onToggleSprint,
  onJump,
  onOpenRoulette,
  rouletteCanSpin = true,
  rouletteBadgeText = '¡GIRO GRATIS!',
  isTabPlayersOpen = false,
  onCloseTabPlayers,
  serverPlayersList = [],
  isMobileAssist = false,
  onToggleMobileAssist,
  luckBoostMultiplier = 1,
  isCheeseEventActive = false,
  cheeseEventTimeRemaining = 0,
  hasMagicCarpet = false,
  roomCode = null,
  p2pStatus = 'idle',
}) => {
  const [chatText, setChatText] = React.useState('');
  const chatInputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (isChatOpen) {
      setTimeout(() => chatInputRef.current?.focus(), 50);
    }
  }, [isChatOpen]);

  const handleSendChat = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = chatText.trim();
    if (trimmed && onSendChatMessage) {
      onSendChatMessage(trimmed);
      setChatText('');
    }
  };
  const canAffordCoconut = nearbyCoconut ? money >= nearbyCoconut.cost : false;
  const isSixSeven = nearbyCoconut?.name === '67';

  // SVG circular progress calculation for 0.5s hold E
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - eHoldProgress * circumference;
  const shopStrokeDashoffset = circumference - eHoldProgressShop * circumference;

  return (
    <div className="absolute inset-0 pointer-events-none select-none z-10 flex flex-col justify-between p-3 sm:p-6 font-sans">
      {/* Top Bar: Player Profile & Money HUD & Rare Spawn Alert */}
      <div className="w-full flex flex-col gap-2.5 sm:gap-3">
        <div className="w-full flex justify-between items-start gap-2 sm:gap-3">
          {/* Left: Player Name Pill & Buttons (Minimized on Mobile) */}
          <div className="flex flex-col gap-2 pointer-events-auto">
            <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
              {/* Chat Button */}
              {onToggleChat && (
                <button
                  id="open-chat-btn"
                  type="button"
                  onClick={onToggleChat}
                  className={`border px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl sm:rounded-2xl shadow-lg flex items-center gap-1.5 sm:gap-2 text-xs font-black transition-all active:scale-95 cursor-pointer ${
                    isChatOpen
                      ? 'bg-sky-500 text-slate-950 border-sky-300 shadow-[0_0_18px_rgba(56,189,248,0.5)]'
                      : 'bg-slate-950/85 hover:bg-slate-900 border-sky-400/60 hover:border-sky-400 text-sky-300'
                  }`}
                  title="Abrir Chat"
                >
                  <span className="text-sm">💬</span>
                  <span className="hidden sm:inline">CHAT</span>
                  <kbd className="hidden md:inline bg-sky-500/20 text-sky-200 border border-sky-400/40 text-[10px] px-1.5 py-0.5 rounded font-mono font-bold">
                    T
                  </kbd>
                </button>
              )}

              {/* Skin Customizer Button [L] */}
              {onOpenSkinCustomizer && (
                <button
                  id="open-skin-customizer-btn"
                  type="button"
                  onClick={onOpenSkinCustomizer}
                  className="bg-slate-950/85 hover:bg-slate-900 border border-cyan-400/60 hover:border-cyan-400 text-cyan-300 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl sm:rounded-2xl shadow-lg flex items-center gap-1.5 sm:gap-2 text-xs font-black transition-all active:scale-95 cursor-pointer"
                  title="Personalizar Skin"
                >
                  <span className="text-sm">👕</span>
                  <span className="hidden sm:inline">SKIN</span>
                  <kbd className="hidden md:inline bg-cyan-500/20 text-cyan-200 border border-cyan-400/40 text-[10px] px-1.5 py-0.5 rounded font-mono font-bold">
                    L
                  </kbd>
                </button>
              )}

              {/* Trade Machine Button */}
              {onOpenTrade && (
                <button
                  id="open-trade-station-btn"
                  type="button"
                  onClick={onOpenTrade}
                  className="bg-slate-950/85 hover:bg-slate-900 border border-cyan-400/60 hover:border-cyan-400 text-cyan-300 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl sm:rounded-2xl shadow-lg flex items-center gap-1.5 sm:gap-2 text-xs font-black transition-all active:scale-95 cursor-pointer"
                  title="Abrir Máquina de Intercambio"
                >
                  <span className="text-sm">🤝</span>
                  <span className="hidden sm:inline">TRADE</span>
                </button>
              )}

              {/* Daily Roulette Button [R] */}
              {onOpenRoulette && (
                <button
                  id="open-daily-roulette-btn"
                  type="button"
                  onClick={onOpenRoulette}
                  className={`border px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl sm:rounded-2xl shadow-lg flex items-center gap-1.5 sm:gap-2 text-xs font-black transition-all active:scale-95 cursor-pointer ${
                    rouletteCanSpin
                      ? 'bg-gradient-to-r from-amber-500 via-pink-500 to-cyan-500 text-slate-950 border-white shadow-[0_0_20px_rgba(245,158,11,0.6)] animate-pulse'
                      : 'bg-slate-950/85 hover:bg-slate-900 border-amber-400/60 text-amber-300'
                  }`}
                  title="Ruleta Diaria"
                >
                  <span className="text-sm">🎡</span>
                  <span className="hidden sm:inline">RULETA</span>
                  <span
                    className={`text-[9px] sm:text-[10px] px-1.5 py-0.5 rounded font-mono font-black ${
                      rouletteCanSpin
                        ? 'bg-slate-950 text-amber-300'
                        : 'bg-amber-500/20 text-amber-200 border border-amber-400/30'
                    }`}
                  >
                    {rouletteCanSpin ? 'GIRO' : rouletteBadgeText}
                  </span>
                </button>
              )}

              {/* Player Guide Button */}
              {onOpenGuide && (
                <button
                  id="open-player-guide-btn"
                  type="button"
                  onClick={onOpenGuide}
                  className="bg-slate-950/85 hover:bg-slate-900 border border-amber-400/60 hover:border-amber-400 text-amber-300 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl sm:rounded-2xl shadow-lg flex items-center gap-1.5 sm:gap-2 text-xs font-black transition-all active:scale-95 cursor-pointer"
                  title="Abrir Guía del Jugador"
                >
                  <span className="text-sm">📖</span>
                  <span className="hidden sm:inline">GUÍA</span>
                </button>
              )}

              {/* P2P Room / Multiplayer Button */}
              {onOpenMultiplayer && (
                <button
                  id="open-p2p-room-btn"
                  type="button"
                  onClick={onOpenMultiplayer}
                  className={`border px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl sm:rounded-2xl shadow-lg flex items-center gap-1.5 sm:gap-2 text-xs font-black transition-all active:scale-95 cursor-pointer whitespace-nowrap shrink-0 ${
                    p2pStatus === 'ready'
                      ? 'bg-emerald-950/90 hover:bg-emerald-900 border-emerald-400/70 text-emerald-300'
                      : p2pStatus === 'error'
                      ? 'bg-rose-950/90 hover:bg-rose-900 border-rose-400/70 text-rose-300'
                      : 'bg-slate-950/85 hover:bg-slate-900 border-indigo-400/60 hover:border-indigo-400 text-indigo-300'
                  }`}
                  title="Menú de Sala P2P (PeerJS)"
                >
                  <span className="text-sm">🌐</span>
                  <span className="hidden sm:inline">
                    {roomCode ? `SALA ${roomCode}` : 'SALA P2P'}
                  </span>
                  {playerCount > 1 && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-200 border border-emerald-400/30 font-mono">
                      {playerCount}
                    </span>
                  )}
                </button>
              )}

              {/* Background Music Widget */}
              <MusicWidget isCheeseEventActive={isCheeseEventActive} />

              {/* Mobile Assistance Toggle Button */}
              {onToggleMobileAssist && !isMobileAssist && (
                <button
                  id="enable-mobile-assist-btn"
                  type="button"
                  onClick={onToggleMobileAssist}
                  className="bg-slate-950/85 hover:bg-slate-900 border border-emerald-400/60 hover:border-emerald-400 text-emerald-300 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl sm:rounded-2xl shadow-lg flex items-center gap-1.5 text-xs font-black transition-all active:scale-95 cursor-pointer"
                >
                  <span className="text-sm">📱</span>
                  <span className="hidden sm:inline">MÓVIL</span>
                </button>
              )}

              {/* Active Admin Luck Boost Badge on HUD */}
              {luckBoostMultiplier > 1 && (
                <div
                  id="active-luck-boost-badge"
                  className="bg-gradient-to-r from-emerald-500 via-lime-400 to-yellow-300 text-slate-950 border-2 border-white shadow-[0_0_22px_rgba(52,211,153,0.75)] px-3.5 py-2 rounded-2xl flex items-center gap-1.5 text-xs font-black animate-pulse"
                >
                  <span className="text-sm">🍀</span>
                  <span>{luckBoostMultiplier}X LUCK BOOST</span>
                </div>
              )}

              {/* Gamepad Connected Status Badge */}
              {isGamepadConnected && (
                <div
                  id="gamepad-status-badge"
                  title="Controles: Y = Comprar / Recoger | R-Stick Click = Deslizarse | Flecha Abajo 0.5s = Emotes | R-Stick = Cámara"
                  className="bg-slate-950/90 border border-indigo-400/60 shadow-[0_0_15px_rgba(99,102,241,0.4)] px-3 py-1.5 rounded-2xl flex items-center gap-2 cursor-help"
                >
                  <span className="text-sm animate-pulse">🎮</span>
                  <div className="flex flex-col">
                    <span className="text-[10px] font-black text-indigo-300 uppercase tracking-wider">
                      Mando Activo
                    </span>
                    <span className="text-[9px] text-slate-300 font-medium hidden sm:inline truncate max-w-[130px]">
                      {gamepadName ? gamepadName.split('(')[0] : 'Control USB/BT'}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Mini Pop-up en la esquina de escribir */}
            {isChatOpen && (
              <div
                id="mini-chat-corner-popup"
                className="bg-slate-950/95 backdrop-blur-xl border-2 border-sky-400/70 p-3 rounded-2xl shadow-[0_0_30px_rgba(56,189,248,0.35)] flex flex-col gap-2.5 w-72 sm:w-84 animate-in fade-in slide-in-from-top-2 duration-150"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between pb-1.5 border-b border-white/10">
                  <div className="flex items-center gap-1.5 text-xs font-black text-sky-300">
                    <span>💬</span>
                    <span>ESCRIBE TU MENSAJE</span>
                  </div>
                  {onCloseChat && (
                    <button
                      id="close-chat-popup-btn"
                      type="button"
                      onClick={onCloseChat}
                      className="text-slate-400 hover:text-white text-xs px-1.5 py-0.5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
                    >
                      ✕
                    </button>
                  )}
                </div>

                <form onSubmit={handleSendChat} className="flex items-center gap-2">
                  <input
                    ref={chatInputRef}
                    id="chat-message-input"
                    type="text"
                    value={chatText}
                    onChange={(e) => setChatText(e.target.value)}
                    onKeyDown={(e) => {
                      e.stopPropagation();
                      if (e.key === 'Escape' && onCloseChat) {
                        onCloseChat();
                      }
                    }}
                    onKeyUp={(e) => e.stopPropagation()}
                    placeholder="Escribe aquí... (Enter)"
                    maxLength={48}
                    className="flex-1 bg-slate-900 border border-sky-400/40 focus:border-sky-300 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-400 outline-none transition-colors shadow-inner"
                  />
                  <button
                    id="send-chat-message-btn"
                    type="submit"
                    disabled={!chatText.trim()}
                    className="bg-sky-500 hover:bg-sky-400 disabled:opacity-40 disabled:hover:bg-sky-500 text-slate-950 font-black text-xs px-3.5 py-2 rounded-xl transition-all cursor-pointer shadow-md active:scale-95"
                  >
                    Enviar
                  </button>
                </form>

                <div className="text-[10px] text-slate-400 flex justify-between items-center px-0.5">
                  <span>
                    Pulsa <kbd className="text-sky-300 font-mono font-bold">Enter</kbd> para enviar
                  </span>
                  <span>
                    <kbd className="text-slate-300 font-mono">Esc</kbd> cerrar
                  </span>
                </div>
              </div>
            )}

            {/* Dynamic Base / Interaction Banner */}
            {interactionNotification && (
              <div className="animate-in fade-in slide-in-from-top-4 duration-300 bg-emerald-600/90 backdrop-blur-md text-white px-5 py-2.5 rounded-2xl border border-emerald-300 shadow-[0_0_25px_rgba(16,185,129,0.5)] flex items-center gap-2 text-xs font-black">
                <span>✨</span>
                <span>{interactionNotification}</span>
              </div>
            )}

            {/* Base Security & Thief Alert Banner */}
            {rivalAlert && (
              <div
                id="thief-stealing-alert-banner"
                className={`animate-in fade-in slide-in-from-top-4 duration-300 px-3.5 sm:px-6 py-2 sm:py-3.5 rounded-xl sm:rounded-2xl border-2 sm:border-4 shadow-2xl flex items-center gap-2 sm:gap-3.5 uppercase tracking-wider ${
                  rivalAlert.type === 'laser_repel'
                    ? 'bg-amber-600/95 border-yellow-300 text-white shadow-amber-500/40'
                    : 'bg-red-600 border-red-300 text-white shadow-[0_0_45px_rgba(239,68,68,1)] animate-pulse ring-2 sm:ring-4 ring-red-500/60'
                }`}
              >
                <span className="text-xl sm:text-3xl animate-bounce">🚨</span>
                <div className="flex flex-col">
                  <span className="text-xs sm:text-lg font-black text-white drop-shadow-md tracking-wider">
                    {rivalAlert.type === 'stolen' ? '¡TE ESTAN ROBANDO UN BRAINROT!' : rivalAlert.message}
                  </span>
                  {rivalAlert.type === 'stolen' && (
                    <span className="hidden sm:inline text-xs text-yellow-200 normal-case font-bold tracking-normal drop-shadow">
                      ¡Usa el bate para darle al jugador que te roba y el brainrot aparecerá en tu base!
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Chesse Event Active Live Banner */}
            {isCheeseEventActive && (
              <div
                id="cheese-event-hud-banner"
                className="animate-in fade-in slide-in-from-top-4 duration-300 bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 text-slate-950 font-black px-3 sm:px-5 py-1.5 sm:py-2.5 rounded-xl sm:rounded-2xl border-2 border-white shadow-[0_0_30px_rgba(250,204,21,0.85)] flex items-center gap-2 text-xs sm:text-sm animate-pulse"
              >
                <span className="text-lg sm:text-xl animate-bounce">🧀</span>
                <div className="flex flex-col sm:flex-row sm:items-center sm:gap-2">
                  <span className="uppercase tracking-wider font-black text-slate-950 drop-shadow-sm">
                    ¡CHESSE EVENT!
                  </span>
                  <span className="bg-slate-950 text-amber-300 font-mono text-xs px-2 py-0.5 rounded-lg border border-amber-400/40 font-black">
                    ⏱️ {Math.floor(cheeseEventTimeRemaining / 60)}:{(Math.floor(cheeseEventTimeRemaining % 60)).toString().padStart(2, '0')}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Spacer Center */}
          <div className="flex-1" />

          {/* Right: Player Money HUD (Minimized on Mobile) */}
          <div
            id="player-money-hud"
            className="bg-slate-950/90 backdrop-blur-md border-2 border-amber-400/50 rounded-2xl px-3 sm:px-5 py-1.5 sm:py-2.5 shadow-[0_8px_30px_rgba(251,191,36,0.25)] flex items-center gap-2 sm:gap-3.5"
          >
            {/* Animated Coin Icon */}
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-yellow-300 flex items-center justify-center text-lg sm:text-xl shadow-md border border-yellow-200">
              💶
            </div>

            <div className="flex flex-col">
              <div className="hidden sm:flex items-center gap-1.5">
                <span className="text-[10px] uppercase font-black tracking-wider text-amber-300/80">
                  Dinero del Jugador
                </span>
                {getMoneyTierLabel(money) && (
                  <span className="text-[9px] font-black uppercase px-1.5 py-0.2 bg-amber-400/20 text-amber-300 border border-amber-400/40 rounded tracking-wider">
                    {getMoneyTierLabel(money)}
                  </span>
                )}
              </div>
              <div className="flex items-baseline gap-1.5 sm:gap-2">
                <span className="text-lg sm:text-2xl font-black text-amber-300 tracking-tight drop-shadow-sm">
                  {formatSimplifiedMoney(money)}
                </span>
                {incomePerSec > 0 && (
                  <span className="text-[10px] sm:text-xs font-black text-emerald-400 bg-emerald-500/20 border border-emerald-400/30 px-1 sm:px-1.5 py-0.5 rounded-md">
                    +{formatSimplifiedMoney(incomePerSec, false)}/s
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Rare Spawn Chime Banner (CLINCK!) */}
        {rareSpawnNotification && (
          <div className="w-full flex justify-center animate-bounce duration-500">
            <div className="bg-gradient-to-r from-sky-600 via-cyan-500 to-sky-600 text-white font-black px-6 py-3 rounded-2xl border-2 border-cyan-200 shadow-[0_0_40px_rgba(56,189,248,0.8)] flex items-center gap-3 text-sm sm:text-base tracking-wide uppercase">
              <span className="text-xl">🔔</span>
              <span>{rareSpawnNotification}</span>
              <span className="text-xl">✨</span>
            </div>
          </div>
        )}
      </div>

      {/* Floating Center Interaction Zones */}
      <div className="w-full flex flex-col items-center justify-center gap-4 my-auto pointer-events-auto">
        {/* 1. HOLD E CIRCLE FOR PURCHASING BRAINROT (matches image.png style) */}
        {nearbyCoconut && (
          <div className="animate-in zoom-in-95 duration-200 flex flex-col items-center gap-3">
            {/* Circular Hold E Key Indicator */}
            <div className="relative flex items-center justify-center w-20 h-20 bg-slate-950/90 rounded-full border-2 border-white/20 shadow-[0_0_30px_rgba(0,0,0,0.8)]">
              {/* Circular Progress Ring */}
              <svg className="w-20 h-20 -rotate-90">
                <circle
                  cx="40"
                  cy="40"
                  r={radius}
                  className="stroke-slate-800"
                  strokeWidth="5"
                  fill="transparent"
                />
                <circle
                  cx="40"
                  cy="40"
                  r={radius}
                  className={isSixSeven ? 'stroke-cyan-400' : 'stroke-emerald-400'}
                  strokeWidth="5"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  fill="transparent"
                  style={{ transition: 'stroke-dashoffset 0.05s linear' }}
                />
              </svg>

              {/* Keycap Center */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-xl font-black text-white drop-shadow">E</span>
                <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                  {eHoldProgress > 0 ? `${Math.round(eHoldProgress * 100)}%` : 'Mantén'}
                </span>
              </div>
            </div>

            {/* Brainrot Info Card (Direct match with image.png aesthetic) */}
            <div
              onClick={onBuyCoconut}
              className={`p-4 rounded-3xl backdrop-blur-xl border-2 shadow-2xl flex flex-col items-center text-center cursor-pointer transition-transform active:scale-95 ${
                isSixSeven
                  ? 'bg-slate-950/95 border-sky-400 shadow-cyan-500/30'
                  : 'bg-slate-950/95 border-emerald-400 shadow-emerald-500/30'
              }`}
              style={{ minWidth: '240px' }}
            >
              {/* Title */}
              <h2 className="text-2xl font-black tracking-wider text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                {nearbyCoconut.name.toUpperCase()}
              </h2>

              {/* Rarity */}
              <span
                className={`text-xs font-black uppercase tracking-widest mt-0.5 ${
                  isSixSeven ? 'text-sky-300' : 'text-emerald-400'
                }`}
              >
                {nearbyCoconut.rarity.toUpperCase()}
              </span>

              {/* Income per sec */}
              <div className="text-sky-400 font-black text-lg mt-1 drop-shadow">
                +{nearbyCoconut.income} €/s
              </div>

              {/* Price */}
              <div className="text-lime-400 font-black text-2xl drop-shadow mt-0.5">
                {nearbyCoconut.cost} €
              </div>

              <div className="mt-2 text-[10px] font-bold text-slate-300 bg-white/10 px-3 py-1 rounded-full border border-white/10">
                {canAffordCoconut ? (
                  <span>
                    Pulsa <span className="text-amber-300 font-black">[Y]</span>, o Mantén <span className="text-white font-black">[E]</span> / <span className="text-indigo-300 font-black">[RB]</span>
                  </span>
                ) : (
                  'Dinero Insuficiente'
                )}
              </div>
            </div>
          </div>
        )}

        {/* 2. SELL BRAINROT PROMPT IN BASE [V] (Cash is collected automatically on green pads) */}
        {nearbyPedestal && !nearbyCoconut && onSellBrainrot && (
          <div className="animate-in zoom-in-95 duration-200 flex flex-col items-center gap-2 pointer-events-auto">
            <div className="bg-slate-950/95 backdrop-blur-md border-2 border-rose-400/80 px-5 py-3 rounded-2xl shadow-xl text-center flex flex-col items-center gap-2">
              <span className="text-xs uppercase font-black text-amber-300 tracking-wider block">
                {nearbyPedestal.name}
              </span>

              {/* Pick up / carry brainrot button [G] */}
              {onToggleCarryBrainrot && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleCarryBrainrot();
                  }}
                  className="w-full py-2 px-4 rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 active:scale-95 text-white font-black text-xs border border-sky-300/60 shadow-lg flex items-center justify-center gap-1.5 cursor-pointer transition-all"
                >
                  <span>🎒</span>
                  <span>COGER BRAINROT EN MANOS</span>
                  <kbd className="bg-black/40 text-sky-200 px-1.5 py-0.5 rounded text-[10px] font-mono">
                    G
                  </kbd>
                </button>
              )}

              {/* Only the Sell Brainrot Button [V] */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSellBrainrot();
                }}
                className="w-full py-2 px-4 rounded-xl bg-gradient-to-r from-rose-600 to-orange-600 hover:from-rose-500 hover:to-orange-500 active:scale-95 text-white font-black text-xs border border-rose-300/60 shadow-lg flex items-center justify-center gap-1.5 cursor-pointer transition-all"
              >
                <span>💸</span>
                <span>
                  VENDER BRAINROT (+
                  {formatSimplifiedMoney(
                    (nearbyPedestal.cost || 50) + (nearbyPedestal.cash || 0)
                  )}{' '}
                  €)
                </span>
                <kbd className="bg-black/40 text-amber-200 px-1.5 py-0.5 rounded text-[10px] font-mono">
                  V
                </kbd>
              </button>
            </div>
          </div>
        )}

        {/* CARRIED BRAINROT BANNER [G] */}
        {carriedBrainrotName && !nearbyCoconut && (
          <div className="animate-in zoom-in-95 duration-200 flex flex-col items-center gap-2 pointer-events-auto">
            <div className="bg-slate-950/95 backdrop-blur-md border-2 border-amber-400/80 px-5 py-3 rounded-2xl shadow-[0_0_25px_rgba(250,204,21,0.5)] text-center flex flex-col items-center gap-2">
              <span className="text-xs uppercase font-black text-amber-300 tracking-wider flex items-center gap-1">
                <span>🎒</span> LLEVANDO EN MANOS: <span className="text-white">{carriedBrainrotName}</span>
              </span>
              <button
                type="button"
                onClick={onToggleCarryBrainrot}
                className="py-1.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 active:scale-95 text-slate-950 font-black text-xs border border-white shadow flex items-center justify-center gap-1.5 cursor-pointer transition-all"
              >
                <span>Colocar en pedestal de tu base [G]</span>
              </button>
            </div>
          </div>
        )}

        {/* 3. SHOP INTERACTION PROMPT: CIRCLE [E] FOR TIENDA FISHINI MECHININI */}
        {isNearShop && !nearbyCoconut && !nearbyPedestal && (
          <div
            onClick={onOpenShop}
            className="animate-in zoom-in-95 duration-200 flex flex-col items-center gap-3 cursor-pointer pointer-events-auto"
          >
            {/* Circular Hold E Key Indicator */}
            <div className="relative flex items-center justify-center w-20 h-20 bg-slate-950/90 rounded-full border-2 border-purple-400/80 shadow-[0_0_35px_rgba(168,85,247,0.6)] animate-pulse">
              <svg className="w-20 h-20 -rotate-90">
                <circle
                  cx="40"
                  cy="40"
                  r={radius}
                  className="stroke-slate-800"
                  strokeWidth="5"
                  fill="transparent"
                />
                <circle
                  cx="40"
                  cy="40"
                  r={radius}
                  className="stroke-purple-400"
                  strokeWidth="5"
                  strokeDasharray={circumference}
                  strokeDashoffset={shopStrokeDashoffset}
                  strokeLinecap="round"
                  fill="transparent"
                  style={{ transition: 'stroke-dashoffset 0.05s linear' }}
                />
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-xl font-black text-white drop-shadow">E</span>
                <span className="text-[9px] font-bold uppercase tracking-wider text-purple-300">
                  {eHoldProgressShop > 0 ? `${Math.round(eHoldProgressShop * 100)}%` : 'Abrir'}
                </span>
              </div>
            </div>

            {/* Shop Info Card */}
            <div
              className="p-4 rounded-3xl backdrop-blur-xl border-2 border-purple-400 shadow-[0_0_30px_rgba(168,85,247,0.35)] bg-slate-950/95 flex flex-col items-center text-center transition-transform active:scale-95"
              style={{ minWidth: '240px' }}
            >
              <div className="flex items-center gap-1.5">
                <span className="text-base">🏪</span>
                <h2 className="text-xl font-black tracking-wider text-white">
                  TIENDA DE MEJORAS
                </h2>
              </div>
              <span className="text-[10px] font-black uppercase tracking-widest text-red-400 mt-0.5">
                ⚡ Fishini Mechinini (ETERNAL) ⚡
              </span>
              <p className="text-xs text-slate-300 mt-1">
                Speed (1X+), Jump y SpeedxJump
              </p>
              <div className="mt-2 text-[10px] font-bold text-purple-200 bg-purple-500/20 px-3 py-1 rounded-full border border-purple-400/30">
                Pulsa [E] o [RB/RT] para Abrir
              </div>
            </div>
          </div>
        )}

        {/* 3.5 ROULETTE BOOTH PROMPT: DIRECT "GIRAR RULETA" BUTTON WHEN NEAR THE 3D ROULETTE */}
        {isNearRoulette && !nearbyCoconut && !nearbyPedestal && !isNearShop && (
          <div className="animate-in zoom-in-95 duration-200 flex flex-col items-center gap-3 pointer-events-auto">
            <button
              id="spin-3d-roulette-btn"
              type="button"
              disabled={isSpinningRoulette || !rouletteCanSpin}
              onClick={onSpinRoulette3D}
              className={`p-5 rounded-3xl backdrop-blur-xl border-2 shadow-2xl flex flex-col items-center text-center transition-all ${
                isSpinningRoulette
                  ? 'bg-slate-950/95 border-amber-400/60 opacity-90 cursor-wait'
                  : !rouletteCanSpin
                  ? 'bg-slate-950/90 border-slate-700 opacity-85 cursor-not-allowed'
                  : 'bg-slate-950/95 border-amber-400 shadow-[0_0_35px_rgba(250,204,21,0.5)] hover:scale-105 active:scale-95 cursor-pointer'
              }`}
              style={{ minWidth: '260px' }}
            >
              <div className="flex items-center gap-2">
                <span className={`text-2xl ${isSpinningRoulette ? 'animate-spin' : ''}`}>🎡</span>
                <h2 className="text-xl font-black tracking-wider text-white">
                  RULETA DIARIA
                </h2>
              </div>
              <p className="text-xs text-amber-200/90 mt-1 font-bold">
                {rouletteCanSpin
                  ? '¡Máximo 1 girada al día disponible!'
                  : 'Ya has usado tu girada de hoy (máx. 1 al día)'}
              </p>
              <div
                className={`mt-3 w-full py-2.5 px-5 rounded-2xl font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg ${
                  isSpinningRoulette
                    ? 'bg-slate-800 text-amber-300 border border-amber-400/40'
                    : !rouletteCanSpin
                    ? 'bg-slate-800/90 text-slate-400 border border-slate-700'
                    : 'bg-gradient-to-r from-emerald-400 via-yellow-400 to-amber-500 text-slate-950 border-2 border-white shadow-[0_0_20px_rgba(250,204,21,0.6)]'
                }`}
              >
                <span>
                  {isSpinningRoulette
                    ? '🎡 GIRANDO RULETA...'
                    : !rouletteCanSpin
                    ? `⏳ PRÓXIMO GIRO: ${rouletteBadgeText}`
                    : '🎡 GIRAR RULETA (1 AL DÍA) [E]'}
                </span>
              </div>
            </button>
          </div>
        )}

        {/* 4. CODE TERMINAL PROMPT: CIRCLE [E] FOR TERMINAL DE CÓDIGOS */}
        {isNearCodeTerminal && !nearbyCoconut && !nearbyPedestal && !isNearShop && !isNearRoulette && (
          <div
            onClick={onOpenCodes}
            className="animate-in zoom-in-95 duration-200 flex flex-col items-center gap-3 cursor-pointer pointer-events-auto"
          >
            <div className="relative flex items-center justify-center w-20 h-20 bg-slate-950/90 rounded-full border-2 border-amber-400/80 shadow-[0_0_35px_rgba(245,158,11,0.6)] animate-pulse">
              <span className="text-2xl font-black text-amber-300">E</span>
            </div>

            <div
              className="p-4 rounded-3xl backdrop-blur-xl border-2 border-amber-400 shadow-[0_0_30px_rgba(245,158,11,0.35)] bg-slate-950/95 flex flex-col items-center text-center transition-transform active:scale-95"
              style={{ minWidth: '240px' }}
            >
              <div className="flex items-center gap-1.5">
                <span className="text-base">🔑</span>
                <h2 className="text-xl font-black tracking-wider text-white">
                  TERMINAL DE CÓDIGOS
                </h2>
              </div>
              <p className="text-xs text-slate-300 mt-1">
                Plataforma con Pantalla
              </p>
              <div className="mt-2 text-[10px] font-bold text-amber-200 bg-amber-500/20 px-3 py-1 rounded-full border border-amber-400/30">
                Pulsa [E] o [RB/RT] para Canjear Código
              </div>
            </div>
          </div>
        )}

        {/* 4.5 FUSE MACHINE PROMPT: CIRCLE [E] OR BUTTON FOR MÁQUINA DE FUSIONES */}
        {isNearFuseMachine && !nearbyCoconut && !nearbyPedestal && !isNearShop && !isNearRoulette && !isNearCodeTerminal && (
          <div
            onClick={onInteractFuseMachine}
            className="animate-in zoom-in-95 duration-200 flex flex-col items-center gap-3 cursor-pointer pointer-events-auto"
          >
            <div className="relative flex items-center justify-center w-20 h-20 bg-slate-950/90 rounded-full border-2 border-sky-400/90 shadow-[0_0_35px_rgba(56,189,248,0.75)] animate-pulse">
              <span className="text-2xl font-black text-sky-300">E</span>
            </div>

            <div
              className="p-4 rounded-3xl backdrop-blur-xl border-2 border-sky-400 shadow-[0_0_30px_rgba(56,189,248,0.45)] bg-slate-950/95 flex flex-col items-center text-center transition-transform active:scale-95"
              style={{ minWidth: '250px' }}
            >
              <div className="flex items-center gap-1.5">
                <span className="text-xl">🧪</span>
                <h2 className="text-xl font-black tracking-wider text-sky-300">
                  MÁQUINA DE FUSIONES
                </h2>
              </div>
              {fuseMachineState === 'ready' ? (
                <>
                  <p className="text-xs text-emerald-300 font-black mt-1">
                    ✨ ¡TU FUSIÓN ESTÁ LISTA! ✨
                  </p>
                  <div className="mt-2 text-xs font-black text-slate-950 bg-gradient-to-r from-emerald-400 to-green-500 px-4 py-1.5 rounded-full border border-white shadow">
                    Pulsa [E] o Click para Reclamar Brainrot
                  </div>
                </>
              ) : fuseMachineState === 'fusing' ? (
                <>
                  <p className="text-xs text-amber-300 font-bold mt-1">
                    🔥 Fusionando... ({Math.floor(fuseRemainingSeconds / 60)}m {Math.ceil(fuseRemainingSeconds % 60)}s)
                  </p>
                  <div className="mt-2 text-[10px] font-bold text-purple-200 bg-purple-500/20 px-3 py-1 rounded-full border border-purple-400/30">
                    Pulsa [E] o Click para ver estado
                  </div>
                </>
              ) : (
                <>
                  <p className="text-xs text-slate-300 mt-1">
                    Mete 4 Brainrots (Mythic a Eternal)
                  </p>
                  <div className="mt-2 text-[10px] font-bold text-yellow-200 bg-purple-600/30 px-3 py-1 rounded-full border border-yellow-400/40">
                    Pulsa [E] o Click en la Máquina para Fusionar
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* 4.6 TRADE MACHINE PROMPT: CIRCLE [E] OR BUTTON FOR MÁQUINA DE TRADE */}
        {isNearTradeMachine && !nearbyCoconut && !nearbyPedestal && !isNearShop && !isNearRoulette && !isNearCodeTerminal && !isNearFuseMachine && (
          <div
            onClick={onOpenTrade}
            className="animate-in zoom-in-95 duration-200 flex flex-col items-center gap-3 cursor-pointer pointer-events-auto"
          >
            <div className="relative flex items-center justify-center w-20 h-20 bg-slate-950/90 rounded-full border-2 border-cyan-400/90 shadow-[0_0_35px_rgba(6,182,212,0.85)] animate-pulse">
              <span className="text-2xl font-black text-cyan-300">E</span>
            </div>

            <div
              className="p-4 rounded-3xl backdrop-blur-xl border-2 border-cyan-400 shadow-[0_0_30px_rgba(6,182,212,0.5)] bg-slate-950/95 flex flex-col items-center text-center transition-transform active:scale-95"
              style={{ minWidth: '250px' }}
            >
              <div className="flex items-center gap-1.5">
                <span className="text-xl">🤝</span>
                <h2 className="text-xl font-black tracking-wider text-cyan-300">
                  MÁQUINA DE TRADE
                </h2>
              </div>
              <p className="text-xs text-slate-300 mt-1">
                Intercambia Brainrots con otros jugadores
              </p>
              <div className="mt-2 text-[10px] font-black text-slate-950 bg-gradient-to-r from-cyan-400 to-teal-300 px-4 py-1.5 rounded-full border border-white shadow">
                Pulsa [E] o Click para Intercambiar
              </div>
            </div>
          </div>
        )}

        {/* SATURNO 3-PLAYER RITUAL ALTAR PROMPT (Beside Fuse Machine) */}
        {saturnoRitualInfo?.isNear && !nearbyCoconut && (
          <div className="animate-in zoom-in-95 duration-200 flex flex-col items-center gap-3 pointer-events-auto">
            <div className="relative flex items-center justify-center w-20 h-20 bg-slate-950/90 rounded-full border-2 border-sky-400/90 shadow-[0_0_40px_rgba(56,189,248,0.85)] animate-pulse">
              <span className="text-2xl font-black text-sky-300">🪐</span>
            </div>

            <div
              className="p-5 rounded-3xl backdrop-blur-xl border-2 border-sky-400 shadow-[0_0_40px_rgba(56,189,248,0.45)] bg-slate-950/95 flex flex-col items-center text-center max-w-sm"
            >
              <div className="flex items-center gap-2">
                <span className="text-2xl">🪐🐄</span>
                <h2 className="text-xl font-black tracking-wider text-sky-300">
                  RITUAL SATURNITA
                </h2>
              </div>
              <p className="text-xs text-slate-200 mt-1 font-medium whitespace-pre-line">
                {saturnoRitualInfo.message}
              </p>
              {saturnoRitualInfo.canStart ? (
                <button
                  type="button"
                  onClick={onStartSaturnoRitual}
                  className="mt-3 w-full py-2.5 px-5 rounded-2xl font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2 bg-gradient-to-r from-sky-400 via-indigo-400 to-amber-300 text-slate-950 border-2 border-white shadow-[0_0_25px_rgba(56,189,248,0.8)] active:scale-95 cursor-pointer animate-pulse"
                >
                  <span>✨ INICIAR RITUAL (2 JUGADORES) [R]</span>
                </button>
              ) : (
                <div className="mt-3 text-[11px] font-bold text-amber-300 bg-amber-500/20 px-3 py-1.5 rounded-xl border border-amber-400/40">
                  🪐 Ve a tu base, pulsa [G] junto a tu Vaca Saturno para cogerla y vuelve.
                </div>
              )}
            </div>
          </div>
        )}

        {/* BENCH SITTING PROMPT [E] (Only show when standing near bench, hides when sitting) */}
        {canSitBench && !isSittingBench && !nearbyCoconut && !nearbyPedestal && !isNearShop && !isNearCodeTerminal && !isNearFuseMachine && (
          <div
            onClick={onToggleSit}
            className="animate-in zoom-in-95 duration-200 flex flex-col items-center gap-3 cursor-pointer pointer-events-auto"
          >
            <div className="relative flex items-center justify-center w-20 h-20 bg-slate-950/90 rounded-full border-2 border-sky-400/90 shadow-[0_0_35px_rgba(56,189,248,0.7)] animate-pulse">
              <span className="text-2xl font-black text-sky-300">E</span>
            </div>

            <div
              className="p-4 rounded-3xl backdrop-blur-xl border-2 border-sky-400 shadow-[0_0_30px_rgba(56,189,248,0.35)] bg-slate-950/95 flex flex-col items-center text-center transition-transform active:scale-95"
              style={{ minWidth: '240px' }}
            >
              <div className="flex items-center gap-1.5">
                <span className="text-base">🪑</span>
                <h2 className="text-xl font-black tracking-wider text-white">
                  SENTARSE EN EL BANCO
                </h2>
              </div>
              <p className="text-xs text-slate-300 mt-1">
                Capacidad para 2 jugadores con animación de risas
              </p>
              <div className="mt-2 text-[10px] font-bold text-sky-200 bg-sky-500/20 px-3 py-1 rounded-full border border-sky-400/30">
                Pulsa [E] o toca aquí para sentarte
              </div>
            </div>
          </div>
        )}

        {/* 7. STEAL BRAINROT PROMPT [E] */}
        {nearbySteal && !nearbyCoconut && !nearbyPedestal && (
          <div
            onClick={!nearbySteal.isLocked ? onStealBrainrot : undefined}
            className={`animate-in zoom-in-95 duration-200 flex flex-col items-center gap-3 ${
              nearbySteal.isLocked ? 'cursor-not-allowed opacity-90' : 'cursor-pointer pointer-events-auto'
            }`}
          >
            <div
              className={`relative flex items-center justify-center w-20 h-20 bg-slate-950/90 rounded-full border-2 shadow-[0_0_35px_rgba(239,68,68,0.6)] ${
                nearbySteal.isLocked
                  ? 'border-amber-400 text-amber-300'
                  : 'border-rose-500 text-rose-400 animate-pulse'
              }`}
            >
              <span className="text-2xl font-black">{nearbySteal.isLocked ? '🛡️' : 'E'}</span>
            </div>

            <div
              className={`p-4 rounded-3xl backdrop-blur-xl border-2 shadow-2xl bg-slate-950/95 flex flex-col items-center text-center transition-transform active:scale-95 ${
                nearbySteal.isLocked
                  ? 'border-amber-400 shadow-amber-500/30'
                  : 'border-rose-500 shadow-rose-500/30'
              }`}
              style={{ minWidth: '240px' }}
            >
              <div className="flex items-center gap-1.5">
                <span className="text-base">{nearbySteal.isLocked ? '🔒' : '🥷'}</span>
                <h2 className="text-xl font-black tracking-wider text-white">
                  {nearbySteal.isLocked ? 'BASE BLOQUEADA' : 'ROBAR BRAINROT'}
                </h2>
              </div>

              <span className="text-[10px] font-black uppercase tracking-widest text-slate-300 mt-0.5">
                {nearbySteal.itemName}
              </span>

              {nearbySteal.isLocked ? (
                <p className="text-xs text-amber-300 mt-1 font-bold">
                  🛡️ Rayos láser ACTIVOS (60s). ¡No puedes robar!
                </p>
              ) : (
                <>
                  <p className="text-xs text-rose-300 mt-1 font-bold">
                    Base sin proteger. ¡Roba este brainrot para TU BASE!
                  </p>
                  <div className="mt-2 text-[10px] font-bold text-white bg-rose-600/70 hover:bg-rose-600 px-4 py-1.5 rounded-full border border-rose-400 shadow cursor-pointer">
                    Pulsa [E] o toca aquí para ROBAR
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Floating Bar */}
      <div className="w-full flex flex-col items-center pointer-events-none mb-3">
        {/* Active Emote Floating Badge */}
        {activeEmoteName && (
          <div className="w-full flex justify-center mb-2 pointer-events-auto">
            <div className="bg-slate-900/90 border border-amber-400/40 px-4 py-1.5 rounded-full shadow-lg flex items-center gap-2 animate-bounce">
              <span className="text-amber-400 text-sm">🕺</span>
              <span className="text-white text-xs font-bold tracking-wide">
                Bailando: <span className="text-amber-300">{activeEmoteName}</span>
              </span>
              <span className="text-slate-400 text-[10px]">(Muévete para parar)</span>
            </div>
          </div>
        )}

        {/* Unified Bottom Bar: Walk on left, Inventory in the middle, Salto on right */}
        <div className="flex items-center gap-2.5 sm:gap-3.5 pointer-events-auto">
          {/* Walk / Sprint Toggle Button (hidden when Mobile Assist controls are active to avoid duplication) */}
          {onToggleSprint && !isMobileAssist && (
            <button
              id="hud-walk-btn"
              type="button"
              onClick={onToggleSprint}
              className={`rounded-2xl flex flex-col items-center justify-center font-black uppercase tracking-wider transition-all shadow-xl active:scale-95 border-2 w-14 h-14 sm:w-16 sm:h-16 cursor-pointer ${
                isSprinting
                  ? 'bg-amber-500 text-slate-950 border-amber-300 shadow-amber-500/40'
                  : 'bg-slate-900/90 text-white border-white/20 hover:border-white/40 shadow-black/60'
              }`}
            >
              <span className="text-base sm:text-lg leading-none">{isSprinting ? '⚡' : '🚶'}</span>
              <span className="text-[10px] leading-tight font-black mt-0.5">
                {isSprinting ? 'RUN' : 'WALK'}
              </span>
              <kbd className="hidden sm:inline text-[8px] opacity-60 font-mono">Shift</kbd>
            </button>
          )}

          {/* Roblox Tool Inventory Bar (ONLY at bottom, in the middle) */}
          {onSelectToolItem && (
            <InventoryBar
              activeItem={activeToolItem}
              hasSpeed={hasSpeed}
              hasSpeedJump={hasSpeedJump}
              hasAquaSlap={hasAquaSlap}
              hasMagicCarpet={hasMagicCarpet}
              onSelectItem={onSelectToolItem}
            />
          )}

          {/* Jump / Salto Button (hidden when Mobile Assist controls are active) */}
          {onJump && !isMobileAssist && (
            <button
              id="hud-jump-btn"
              type="button"
              onClick={onJump}
              className="rounded-2xl bg-gradient-to-b from-red-500 to-red-600 hover:from-red-400 hover:to-red-500 active:scale-95 text-white border-2 border-white/90 flex flex-col items-center justify-center shadow-2xl transition-all w-14 h-14 sm:w-16 sm:h-16 shadow-red-500/30 cursor-pointer"
            >
              <span className="text-base sm:text-lg leading-none">🦘</span>
              <span className="text-[10px] font-black uppercase tracking-wider leading-tight mt-0.5">
                SALTO
              </span>
              <kbd className="hidden sm:inline text-[8px] opacity-75 font-mono">Espacio</kbd>
            </button>
          )}
        </div>
      </div>

      {/* TAB SERVER PLAYERS POPUP (Real players in the server ONLY + money per second) */}
      {isTabPlayersOpen && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm pointer-events-auto"
          onClick={onCloseTabPlayers}
        >
          <div
            className="w-full max-w-md bg-slate-950/95 border-2 border-cyan-400/70 rounded-3xl p-5 shadow-[0_0_45px_rgba(34,211,238,0.3)] animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-3">
              <div className="flex items-center gap-2.5">
                <span className="text-xl">🌐</span>
                <div>
                  <h3 className="text-base font-black text-white uppercase tracking-wider">
                    Jugadores en el Servidor ({serverPlayersList.length})
                  </h3>
                  <p className="text-[11px] text-cyan-300/80 font-bold">
                    Pulsa [TAB] para cerrar la tabla de clasificación
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-cyan-500/20 border border-cyan-400/40 text-cyan-300 text-xs font-mono font-black">
                TAB
              </span>
            </div>

            <div className="flex flex-col gap-2 max-h-72 overflow-y-auto pr-1">
              {serverPlayersList.map((pl, idx) => (
                <div
                  key={pl.id}
                  className={`flex items-center justify-between px-4 py-2.5 rounded-2xl border ${
                    pl.isLocal
                      ? 'bg-cyan-950/60 border-cyan-400/60 shadow-[0_0_15px_rgba(34,211,238,0.2)]'
                      : 'bg-slate-900/90 border-white/10'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-full bg-slate-800 border border-white/20 text-xs font-black text-slate-300 flex items-center justify-center">
                      {idx + 1}
                    </span>
                    <div>
                      <div className="flex items-center gap-1.5">
                        {pl.isAdmin && <span className="text-xs">👑</span>}
                        <span className="text-sm font-black text-white">{pl.name}</span>
                        {pl.isLocal && (
                          <span className="text-[10px] font-black bg-cyan-500/20 text-cyan-300 px-1.5 py-0.5 rounded border border-cyan-400/30">
                            TÚ
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-black text-emerald-400 bg-emerald-950/80 border border-emerald-500/40 px-2.5 py-1 rounded-xl">
                      +{formatSimplifiedMoney(pl.incomePerSec)} €/s
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

