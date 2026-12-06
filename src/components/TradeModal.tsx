import React, { useState } from 'react';
import {
  ArrowLeftRight,
  X,
  Share2,
  Copy,
  Check,
  Users,
  AlertCircle,
  Clock,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  Send,
  UserCheck,
} from 'lucide-react';
import { RemotePlayer } from './MultiplayerManager';
import { BasePedestalItemInfo } from './FuseMachineModal';
import { BRAINROT_TYPES, formatEntityMoney } from './BrainrotEntity';
import { soundManager } from './AudioEffects';

export interface ActiveTradeSessionData {
  tradeId: string;
  partnerId: string;
  partnerName: string;
  partnerOffer: Array<{ type: string; name: string }>;
  myOffer: Array<{ type: string; name: string }>;
  partnerReady: boolean;
  myReady: boolean;
  countdown: number | null;
}

interface TradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onlinePlayers: RemotePlayer[];
  currentSocketId: string;
  baseBrainrots: BasePedestalItemInfo[];
  activeTradeSession: ActiveTradeSessionData | null;
  pendingRequestPlayerId: string | null;
  pendingRequestPlayerName: string | null;
  errorMessage?: string | null;
  onRequestTrade: (targetPlayerId: string) => void;
  onCancelRequest: () => void;
  onUpdateMyOffer: (newOffer: Array<{ type: string; name: string }>) => void;
  onToggleReady: (ready: boolean) => void;
  onCancelTrade: () => void;
}

export const TradeModal: React.FC<TradeModalProps> = ({
  isOpen,
  onClose,
  onlinePlayers,
  currentSocketId,
  baseBrainrots,
  activeTradeSession,
  pendingRequestPlayerId,
  pendingRequestPlayerName,
  errorMessage,
  onRequestTrade,
  onCancelRequest,
  onUpdateMyOffer,
  onToggleReady,
  onCancelTrade,
}) => {
  const [copiedLink, setCopiedLink] = useState(false);

  if (!isOpen) return null;

  // Filter out ourselves from the online players list
  const otherPlayers = onlinePlayers.filter((p) => p.id !== currentSocketId);

  // Sharing handlers
  const handleCopyLink = () => {
    try {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {}
  };

  const handleShareWhatsApp = () => {
    const text = `¡Ven a jugar Brainrot Tycoon conmigo e intercambiemos Brainrots legendarios! Únete aquí: ${window.location.href}`;
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank');
  };

  const handleShareTwitter = () => {
    const text = `¡Estoy jugando Brainrot Tycoon! Entra al servidor para intercambiar Brainrots: ${window.location.href}`;
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`, '_blank');
  };

  const handleShareGmail = () => {
    const subject = '¡Juega a Brainrot Tycoon conmigo!';
    const body = `Hola,\n\n¡Estoy jugando Brainrot Tycoon! Únete al servidor para hacer trades de brainrots:\n${window.location.href}`;
    window.open(`mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`, '_blank');
  };

  // Toggle item in local offer
  const handleToggleOfferItem = (item: BasePedestalItemInfo) => {
    if (!activeTradeSession || activeTradeSession.myReady) return;

    const currentOffer = activeTradeSession.myOffer;
    const exists = currentOffer.some((o) => o.type === item.type && o.name === item.name);
    let updatedOffer: Array<{ type: string; name: string }>;

    if (exists) {
      // Remove first matching item
      const idx = currentOffer.findIndex((o) => o.type === item.type && o.name === item.name);
      updatedOffer = currentOffer.filter((_, i) => i !== idx);
    } else {
      // Add to offer
      updatedOffer = [...currentOffer, { type: item.type, name: item.name }];
    }

    onUpdateMyOffer(updatedOffer);
  };

  return (
    <div className="fixed inset-0 z-[9990] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 font-sans select-none animate-fade-in">
      <div className="relative w-full max-w-4xl bg-gradient-to-b from-slate-900 via-slate-950 to-black border-2 border-cyan-500/80 rounded-3xl shadow-[0_0_50px_rgba(6,182,212,0.35)] overflow-hidden flex flex-col max-h-[92vh]">
        {/* Top Glow & Header */}
        <div className="relative bg-gradient-to-r from-slate-950 via-cyan-950 to-slate-950 p-4 border-b border-cyan-500/30 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-cyan-500/20 border border-cyan-400 flex items-center justify-center text-cyan-300 shadow-[0_0_15px_rgba(6,182,212,0.5)]">
              <ArrowLeftRight className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-black uppercase tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-teal-200 to-amber-300">
                  {activeTradeSession
                    ? `Trade con ${activeTradeSession.partnerName}`
                    : 'Máquina de Intercambio'}
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest bg-cyan-500/20 text-cyan-300 border border-cyan-400/40">
                  {activeTradeSession ? 'En Sesión' : 'Servidor Online'}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                {activeTradeSession
                  ? 'Selecciona Brainrots de tu base para ofrecer y confirma cuando estés listo'
                  : 'Intercambia Brainrots de tu base con otros jugadores del servidor'}
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              if (activeTradeSession) {
                onCancelTrade();
              }
              onClose();
            }}
            className="w-10 h-10 rounded-xl bg-slate-800/80 hover:bg-rose-900/60 border border-slate-700 hover:border-rose-500 text-slate-400 hover:text-rose-200 flex items-center justify-center transition-all cursor-pointer"
            title="Cerrar ventana"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Global Error Banner */}
        {errorMessage && (
          <div className="bg-rose-950/80 border-b border-rose-500/50 px-4 py-2 flex items-center gap-2 text-rose-200 text-xs font-semibold">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Main Body */}
        <div className="flex-1 overflow-y-auto p-5 text-white">
          {!activeTradeSession ? (
            /* ========================================================= */
            /* VIEW A: LOBBY / PLAYER BROWSER                           */
            /* ========================================================= */
            <div>
              {/* If no other players connected */}
              {otherPlayers.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 px-4 text-center max-w-lg mx-auto">
                  <div className="w-20 h-20 rounded-3xl bg-cyan-500/10 border-2 border-cyan-400/40 flex items-center justify-center text-cyan-400 mb-4 shadow-[0_0_30px_rgba(6,182,212,0.2)]">
                    <Users className="w-10 h-10 stroke-[1.5] animate-pulse" />
                  </div>

                  <h3 className="text-2xl font-black text-white mb-2 tracking-tight">
                    No hay nadie... ¿Y si invitaras a tus amigos a jugar?
                  </h3>
                  <p className="text-sm text-slate-400 mb-8 max-w-md">
                    ¡Comparte el enlace de la partida con tus amigos en redes sociales o mensajería
                    para que se unan a tu servidor y puedan intercambiar Brainrots!
                  </p>

                  {/* Social Share Buttons */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full mb-6">
                    {/* WhatsApp */}
                    <button
                      onClick={handleShareWhatsApp}
                      className="flex flex-col items-center justify-center gap-2 p-3.5 rounded-2xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/50 hover:border-emerald-400 text-emerald-300 font-bold text-xs transition-all hover:scale-105 active:scale-95 cursor-pointer shadow-lg shadow-emerald-950/40"
                    >
                      <span className="text-2xl">📱</span>
                      <span>WhatsApp</span>
                    </button>

                    {/* X / Twitter */}
                    <button
                      onClick={handleShareTwitter}
                      className="flex flex-col items-center justify-center gap-2 p-3.5 rounded-2xl bg-sky-600/20 hover:bg-sky-600/30 border border-sky-500/50 hover:border-sky-400 text-sky-300 font-bold text-xs transition-all hover:scale-105 active:scale-95 cursor-pointer shadow-lg shadow-sky-950/40"
                    >
                      <span className="text-2xl">𝕏</span>
                      <span>X (Twitter)</span>
                    </button>

                    {/* Gmail */}
                    <button
                      onClick={handleShareGmail}
                      className="flex flex-col items-center justify-center gap-2 p-3.5 rounded-2xl bg-rose-600/20 hover:bg-rose-600/30 border border-rose-500/50 hover:border-rose-400 text-rose-300 font-bold text-xs transition-all hover:scale-105 active:scale-95 cursor-pointer shadow-lg shadow-rose-950/40"
                    >
                      <span className="text-2xl">✉️</span>
                      <span>Gmail</span>
                    </button>

                    {/* Copy Link */}
                    <button
                      onClick={handleCopyLink}
                      className="flex flex-col items-center justify-center gap-2 p-3.5 rounded-2xl bg-cyan-600/20 hover:bg-cyan-600/30 border border-cyan-500/50 hover:border-cyan-400 text-cyan-300 font-bold text-xs transition-all hover:scale-105 active:scale-95 cursor-pointer shadow-lg shadow-cyan-950/40"
                    >
                      {copiedLink ? (
                        <Check className="w-6 h-6 text-emerald-400" />
                      ) : (
                        <Copy className="w-6 h-6 text-cyan-300" />
                      )}
                      <span>{copiedLink ? '¡Copiado!' : 'Copiar Link'}</span>
                    </button>
                  </div>

                  {/* Direct Link Input Box */}
                  <div className="w-full flex items-center gap-2 bg-slate-900 border border-slate-700 rounded-xl p-2 px-3 text-xs text-slate-400">
                    <span className="truncate flex-1 font-mono">{typeof window !== 'undefined' ? window.location.href : ''}</span>
                    <button
                      onClick={handleCopyLink}
                      className="py-1 px-3 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-[11px] shrink-0 cursor-pointer transition-all"
                    >
                      {copiedLink ? 'Copiado' : 'Copiar'}
                    </button>
                  </div>
                </div>
              ) : (
                /* Online players list */
                <div className="max-w-2xl mx-auto space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                      <Users className="w-4 h-4 text-cyan-400" />
                      Jugadores Conectados ({otherPlayers.length})
                    </h3>
                    <button
                      onClick={handleCopyLink}
                      className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1 font-medium cursor-pointer"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      {copiedLink ? '¡Enlace copiado!' : 'Invitar más amigos'}
                    </button>
                  </div>

                  <div className="grid gap-3">
                    {otherPlayers.map((player) => {
                      const isPending = pendingRequestPlayerId === player.id;

                      return (
                        <div
                          key={player.id}
                          className="flex items-center justify-between p-4 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-cyan-500/50 transition-all shadow-md group"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-600 to-cyan-600 flex items-center justify-center text-white font-black text-lg shadow-inner">
                              {player.name ? player.name[0].toUpperCase() : 'J'}
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-black text-base text-white group-hover:text-cyan-300 transition-colors">
                                  {player.name || 'Jugador'}
                                </span>
                                {player.isAdmin && (
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-rose-500/20 text-rose-300 border border-rose-500/40">
                                    ADMIN
                                  </span>
                                )}
                              </div>
                              <span className="text-xs text-slate-400 font-medium">
                                Conectado en el servidor • {player.baseId || 'En mapa'}
                              </span>
                            </div>
                          </div>

                          <div>
                            {isPending ? (
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-amber-300 flex items-center gap-1 animate-pulse">
                                  <Clock className="w-3.5 h-3.5" />
                                  Esperando...
                                </span>
                                <button
                                  onClick={onCancelRequest}
                                  className="py-2 px-3 rounded-xl bg-slate-800 hover:bg-rose-900/60 border border-slate-700 hover:border-rose-500 text-rose-300 font-bold text-xs uppercase tracking-wider transition-all cursor-pointer"
                                >
                                  Cancelar
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => {
                                  soundManager.playClick();
                                  onRequestTrade(player.id);
                                }}
                                className="py-2.5 px-5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-black text-xs uppercase tracking-wider shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/50 flex items-center gap-2 transition-all hover:scale-105 active:scale-95 cursor-pointer"
                              >
                                <ArrowLeftRight className="w-4 h-4 stroke-[2.5]" />
                                Trade
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* ========================================================= */
            /* VIEW B: ACTIVE 2-PLAYER TRADE MODAL                       */
            /* ========================================================= */
            <div className="space-y-6">
              {/* Mutual Countdown Banner */}
              {activeTradeSession.countdown !== null && (
                <div className="bg-gradient-to-r from-emerald-600 via-teal-500 to-green-600 text-white p-4 rounded-2xl text-center shadow-[0_0_30px_rgba(16,185,129,0.5)] animate-bounce-in">
                  <h3 className="text-2xl font-black tracking-wider uppercase mb-1">
                    ¡Completando Intercambio en {activeTradeSession.countdown}s!
                  </h3>
                  <p className="text-xs font-semibold text-emerald-100">
                    Ambos jugadores han aceptado. No muevas la oferta o se cancelará el temporizador.
                  </p>
                </div>
              )}

              {/* Trade Columns: Split View */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* ---------------------------------------------------- */}
                {/* LEFT: YOUR OFFER                                      */}
                {/* ---------------------------------------------------- */}
                <div className="bg-slate-900/80 border-2 border-indigo-500/40 rounded-2xl p-4 flex flex-col">
                  <div className="flex items-center justify-between pb-3 border-b border-indigo-500/20 mb-3">
                    <div>
                      <h4 className="font-black text-sm uppercase tracking-wider text-indigo-300">
                        Tu Oferta
                      </h4>
                      <p className="text-[11px] text-slate-400">
                        {activeTradeSession.myOffer.length} Brainrots ofrecidos
                      </p>
                    </div>

                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-black uppercase tracking-wider border ${
                        activeTradeSession.myReady
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400'
                          : 'bg-amber-500/20 text-amber-300 border-amber-400/40'
                      }`}
                    >
                      {activeTradeSession.myReady ? '✓ Listo' : 'Modificando'}
                    </span>
                  </div>

                  {/* Selected items to give */}
                  <div className="min-h-[110px] p-2 bg-slate-950/60 rounded-xl border border-slate-800 mb-4 flex flex-wrap gap-2 items-start content-start">
                    {activeTradeSession.myOffer.length === 0 ? (
                      <p className="text-xs text-slate-500 italic p-3 m-auto text-center">
                        Toca los Brainrots de abajo para añadirlos a tu oferta de intercambio
                      </p>
                    ) : (
                      activeTradeSession.myOffer.map((item, idx) => {
                        const proto = BRAINROT_TYPES[item.type as any];
                        return (
                          <div
                            key={idx}
                            onClick={() => {
                              if (!activeTradeSession.myReady) {
                                const newOffer = activeTradeSession.myOffer.filter((_, i) => i !== idx);
                                onUpdateMyOffer(newOffer);
                              }
                            }}
                            className={`p-2 rounded-xl bg-slate-800 border border-indigo-400/50 flex items-center gap-2 group transition-all ${
                              activeTradeSession.myReady ? 'opacity-90' : 'cursor-pointer hover:border-rose-400 hover:bg-rose-950/40'
                            }`}
                          >
                            <span className="text-lg">🥥</span>
                            <div className="text-left">
                              <p className="text-xs font-black text-white">{item.name}</p>
                              <p className="text-[10px] text-indigo-300 font-semibold">
                                +${formatEntityMoney(proto?.incomePerSec || 1)}/s
                              </p>
                            </div>
                            {!activeTradeSession.myReady && (
                              <X className="w-3.5 h-3.5 text-slate-400 group-hover:text-rose-300 ml-1" />
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* Player's Base Brainrots Picker */}
                  <div className="flex-1">
                    <p className="text-xs font-bold text-slate-300 mb-2 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                      Brainrots disponibles en tu base:
                    </p>

                    <div className="grid grid-cols-2 gap-2 max-h-52 overflow-y-auto pr-1">
                      {baseBrainrots.length === 0 ? (
                        <p className="col-span-2 text-xs text-slate-500 italic p-3 text-center">
                          No tienes Brainrots en tus pedestales para intercambiar.
                        </p>
                      ) : (
                        baseBrainrots.map((b, idx) => {
                          const isOffered = activeTradeSession.myOffer.some(
                            (o) => o.type === b.type && o.name === b.name
                          );

                          return (
                            <button
                              key={idx}
                              disabled={activeTradeSession.myReady}
                              onClick={() => handleToggleOfferItem(b)}
                              className={`p-2.5 rounded-xl border text-left flex items-center gap-2 transition-all ${
                                isOffered
                                  ? 'bg-indigo-950/80 border-indigo-400 shadow-md ring-1 ring-indigo-400'
                                  : 'bg-slate-800/70 hover:bg-slate-800 border-slate-700/80 hover:border-indigo-400/60'
                              } ${activeTradeSession.myReady ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer active:scale-95'}`}
                            >
                              <span className="text-lg">🥥</span>
                              <div className="truncate flex-1">
                                <p className="text-xs font-black text-white truncate">{b.name}</p>
                                <div className="flex items-center gap-1.5">
                                  <span className="text-[9px] font-bold text-amber-300 uppercase">
                                    {b.rarity}
                                  </span>
                                  <span className="text-[9px] text-emerald-400 font-mono">
                                    +${formatEntityMoney(b.incomePerSec)}/s
                                  </span>
                                </div>
                              </div>
                              {isOffered && (
                                <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
                              )}
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>
                </div>

                {/* ---------------------------------------------------- */}
                {/* RIGHT: PARTNER'S OFFER                               */}
                {/* ---------------------------------------------------- */}
                <div className="bg-slate-900/80 border-2 border-cyan-500/40 rounded-2xl p-4 flex flex-col">
                  <div className="flex items-center justify-between pb-3 border-b border-cyan-500/20 mb-3">
                    <div>
                      <h4 className="font-black text-sm uppercase tracking-wider text-cyan-300">
                        Oferta de {activeTradeSession.partnerName}
                      </h4>
                      <p className="text-[11px] text-slate-400">
                        {activeTradeSession.partnerOffer.length} Brainrots ofrecidos
                      </p>
                    </div>

                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-black uppercase tracking-wider border ${
                        activeTradeSession.partnerReady
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400'
                          : 'bg-amber-500/20 text-amber-300 border-amber-400/40'
                      }`}
                    >
                      {activeTradeSession.partnerReady ? '✓ Listo' : 'Modificando'}
                    </span>
                  </div>

                  {/* Partner's items offered */}
                  <div className="flex-1 min-h-[160px] p-2 bg-slate-950/60 rounded-xl border border-slate-800 flex flex-wrap gap-2 items-start content-start">
                    {activeTradeSession.partnerOffer.length === 0 ? (
                      <div className="m-auto text-center p-6 text-slate-500">
                        <ArrowLeftRight className="w-8 h-8 mx-auto mb-2 opacity-30 animate-pulse" />
                        <p className="text-xs italic">
                          Esperando a que {activeTradeSession.partnerName} añada Brainrots a su oferta...
                        </p>
                      </div>
                    ) : (
                      activeTradeSession.partnerOffer.map((item, idx) => {
                        const proto = BRAINROT_TYPES[item.type as any];
                        return (
                          <div
                            key={idx}
                            className="p-2.5 rounded-xl bg-slate-800/90 border border-cyan-500/40 flex items-center gap-2 shadow-sm"
                          >
                            <span className="text-xl">🥥</span>
                            <div className="text-left">
                              <p className="text-xs font-black text-white">{item.name}</p>
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] text-amber-300 font-bold uppercase">
                                  {proto?.rarity || 'Común'}
                                </span>
                                <span className="text-[10px] text-emerald-400 font-semibold font-mono">
                                  +${formatEntityMoney(proto?.incomePerSec || 1)}/s
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>

              {/* Bottom Trade Controls ("tienes para rechazar, aceptar y cancelar trade") */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-800">
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <ShieldCheck className="w-4 h-4 text-cyan-400" />
                  <span>Protección Anti-Estafas: Cambiar tu oferta reinicia la confirmación de ambos.</span>
                </div>

                <div className="flex items-center gap-3">
                  {/* Cancel / Reject Button */}
                  <button
                    onClick={() => {
                      soundManager.playClick();
                      onCancelTrade();
                    }}
                    className="py-3 px-5 rounded-2xl bg-slate-800 hover:bg-rose-950/70 border border-slate-700 hover:border-rose-500 text-slate-300 hover:text-rose-200 font-black text-xs uppercase tracking-wider flex items-center gap-2 transition-all active:scale-95 cursor-pointer"
                  >
                    <X className="w-4 h-4 stroke-[2.5]" />
                    Cancelar / Rechazar Trade
                  </button>

                  {/* Accept / Ready Button */}
                  <button
                    onClick={() => {
                      soundManager.playClick();
                      onToggleReady(!activeTradeSession.myReady);
                    }}
                    className={`py-3 px-8 rounded-2xl font-black text-xs uppercase tracking-wider flex items-center gap-2 shadow-xl transition-all transform active:scale-95 cursor-pointer ${
                      activeTradeSession.myReady
                        ? 'bg-amber-600 hover:bg-amber-500 text-white shadow-amber-600/30'
                        : 'bg-gradient-to-r from-emerald-500 via-green-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white shadow-emerald-500/40 hover:shadow-emerald-500/60'
                    }`}
                  >
                    <Check className="w-5 h-5 stroke-[3]" />
                    {activeTradeSession.myReady ? 'Deshacer Listo' : 'Aceptar Trade'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
