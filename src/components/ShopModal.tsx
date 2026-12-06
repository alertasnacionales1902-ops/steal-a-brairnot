import React from 'react';
import { soundManager } from './AudioEffects';
import { formatSimplifiedMoney } from './BrainrotEntity';

export type ShopItemId =
  | 'speed'
  | 'jump'
  | 'speed_jump'
  | 'magic_carpet';

interface ShopModalProps {
  isOpen: boolean;
  onClose: () => void;
  money: number;
  speedLevel: number;
  jumpLevel: number;
  hasSpeedJump: boolean;
  hasMagicCarpet?: boolean;
  onBuyItem: (itemId: ShopItemId, cost: number) => void;
}

export const ShopModal: React.FC<ShopModalProps> = ({
  isOpen,
  onClose,
  money,
  speedLevel,
  jumpLevel,
  hasSpeedJump,
  hasMagicCarpet = false,
  onBuyItem,
}) => {
  if (!isOpen) return null;

  const SPEED_COST = 50;
  const JUMP_COST = 50;
  const SPEED_JUMP_COST = 150;
  const MAGIC_CARPET_COST = 25_000;

  const handlePurchase = (itemId: ShopItemId, cost: number) => {
    if (money < cost) {
      soundManager.playClick();
      return;
    }
    soundManager.playCoin();
    onBuyItem(itemId, cost);
  };

  return (
    <div
      id="shop-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200"
    >
      <div
        id="shop-modal-container"
        className="relative w-full max-w-2xl bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border-2 border-purple-500/60 shadow-[0_0_60px_rgba(168,85,247,0.35)] rounded-3xl p-6 sm:p-8 text-white flex flex-col select-none overflow-hidden"
      >
        {/* Top Header with Fishini Mechinini Shopkeeper */}
        <div className="flex items-center justify-between border-b border-white/10 pb-5 mb-5">
          <div className="flex items-center gap-4">
            {/* Mech Avatar Box */}
            <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-tr from-emerald-600 to-lime-400 p-0.5 shadow-lg border border-lime-300 flex items-center justify-center overflow-hidden">
              <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center text-3xl">
                🤖
              </div>
              <span className="absolute -bottom-1 -right-1 bg-red-600 text-white font-black text-[9px] px-1.5 py-0.5 rounded-full border border-red-400">
                ETERNAL
              </span>
            </div>

            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                  TIENDA MECHININI
                </h2>
                <span className="bg-red-600/20 text-red-400 border border-red-500/40 text-[10px] font-black uppercase px-2 py-0.5 rounded-md tracking-wider">
                  ⚡ ETERNAL ⚡
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Atendido por: <span className="text-lime-400 font-bold">Fishini Mechinini</span>
              </p>
            </div>
          </div>

          {/* Close button & Player money */}
          <div className="flex items-center gap-3">
            <div className="bg-amber-400/10 border border-amber-400/40 rounded-xl px-3.5 py-1.5 flex items-center gap-2">
              <span className="text-base">💰</span>
              <span className="text-base font-black text-amber-300">
                {formatSimplifiedMoney(money)}
              </span>
            </div>

            <button
              id="close-shop-modal-btn"
              type="button"
              onClick={onClose}
              className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 active:scale-95 transition-all flex items-center justify-center text-slate-300 hover:text-white text-lg font-bold cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Shop Items List */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6 max-h-[60vh] overflow-y-auto pr-1">
          {/* Item 1: SPEED */}
          <div className="bg-slate-950/80 border border-sky-500/30 hover:border-sky-400/70 transition-all rounded-2xl p-4 flex flex-col justify-between shadow-lg">
            <div>
              <div className="w-12 h-12 rounded-xl bg-sky-500/20 border border-sky-400/40 flex items-center justify-center text-2xl mb-3">
                ⚡
              </div>
              <h3 className="text-lg font-black text-white">SPEED</h3>
              <span className="text-[10px] font-black text-sky-400 uppercase tracking-wider block mb-1">
                Nivel {speedLevel}
              </span>
              <p className="text-xs text-slate-300 leading-relaxed">
                Puedes correr un <span className="text-sky-300 font-bold">1X+ más rápido</span> que el normal.
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between">
              <span className="text-lg font-black text-lime-400">{SPEED_COST} €</span>
              <button
                id="buy-speed-item-btn"
                type="button"
                onClick={() => handlePurchase('speed', SPEED_COST)}
                disabled={money < SPEED_COST}
                className={`px-3 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                  money >= SPEED_COST
                    ? 'bg-sky-500 hover:bg-sky-400 active:scale-95 text-slate-950 shadow-md'
                    : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                }`}
              >
                {money >= SPEED_COST ? 'Comprar 1X+' : 'Faltan €'}
              </button>
            </div>
          </div>

          {/* Item 2: JUMP */}
          <div className="bg-slate-950/80 border border-amber-500/30 hover:border-amber-400/70 transition-all rounded-2xl p-4 flex flex-col justify-between shadow-lg">
            <div>
              <div className="w-12 h-12 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-2xl mb-3">
                🦘
              </div>
              <h3 className="text-lg font-black text-white">JUMP</h3>
              <span className="text-[10px] font-black text-amber-400 uppercase tracking-wider block mb-1">
                Nivel {jumpLevel}
              </span>
              <p className="text-xs text-slate-300 leading-relaxed">
                Puedes saltar más alto. <span className="text-amber-300 font-bold">¡Llega hasta una base de alto!</span>
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between">
              <span className="text-lg font-black text-lime-400">{JUMP_COST} €</span>
              <button
                id="buy-jump-item-btn"
                type="button"
                onClick={() => handlePurchase('jump', JUMP_COST)}
                disabled={money < JUMP_COST}
                className={`px-3 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                  money >= JUMP_COST
                    ? 'bg-amber-500 hover:bg-amber-400 active:scale-95 text-slate-950 shadow-md'
                    : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                }`}
              >
                {money >= JUMP_COST ? 'Super Salto' : 'Faltan €'}
              </button>
            </div>
          </div>

          {/* Item 3: SPEED x JUMP (Combo) */}
          <div className="relative bg-gradient-to-b from-purple-950/60 to-slate-950/90 border-2 border-purple-500 hover:border-purple-400 transition-all rounded-2xl p-4 flex flex-col justify-between shadow-[0_0_25px_rgba(168,85,247,0.25)]">
            <span className="absolute -top-2.5 right-3 bg-gradient-to-r from-pink-500 to-purple-600 text-white font-black text-[9px] uppercase px-2 py-0.5 rounded-full border border-pink-300 shadow">
              COMBO 2 EN 1
            </span>

            <div>
              <div className="w-12 h-12 rounded-xl bg-purple-500/20 border border-purple-400/40 flex items-center justify-center text-2xl mb-3">
                🚀
              </div>
              <h3 className="text-lg font-black text-white">SpeedxJump</h3>
              <span className="text-[10px] font-black text-purple-400 uppercase tracking-wider block mb-1">
                {hasSpeedJump ? 'Comprado (Activo)' : 'Triple Coste'}
              </span>
              <p className="text-xs text-slate-300 leading-relaxed">
                Cuesta el triple que los demás, <span className="text-purple-300 font-bold">¡hace los 2 en 1!</span>
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between">
              <span className="text-lg font-black text-lime-400">{SPEED_JUMP_COST} €</span>
              <button
                id="buy-speed-jump-item-btn"
                type="button"
                onClick={() => handlePurchase('speed_jump', SPEED_JUMP_COST)}
                disabled={money < SPEED_JUMP_COST}
                className={`px-3 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                  money >= SPEED_JUMP_COST
                    ? 'bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-400 hover:to-pink-400 active:scale-95 text-white shadow-lg'
                    : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                }`}
              >
                {money >= SPEED_JUMP_COST ? 'Comprar Pack' : 'Faltan €'}
              </button>
            </div>
          </div>

          {/* Item 4: ALFOMBRA MÁGICA (Vuelo 3D por todo el mapa) */}
          <div className="relative bg-gradient-to-b from-indigo-950/80 via-purple-950/70 to-slate-950/90 border-2 border-amber-400 hover:border-amber-300 transition-all rounded-2xl p-4 flex flex-col justify-between shadow-[0_0_35px_rgba(245,158,11,0.35)]">
            <span className="absolute -top-2.5 right-3 bg-gradient-to-r from-amber-400 via-rose-500 to-cyan-400 text-slate-950 font-black text-[9px] uppercase px-2 py-0.5 rounded-full border border-amber-200 shadow">
              ✨ VUELO LIBRE 3D
            </span>

            <div>
              <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-amber-500/20 via-cyan-500/20 to-purple-500/20 border border-amber-400/50 flex items-center justify-center text-2xl mb-3 shadow">
                🌈
              </div>
              <h3 className="text-lg font-black bg-gradient-to-r from-amber-300 via-rose-300 to-cyan-300 bg-clip-text text-transparent">
                ALFOMBRA MÁGICA
              </h3>
              <span className="text-[10px] font-black text-amber-400 uppercase tracking-wider block mb-1">
                ¡Vuela por el Cielo!
              </span>
              <p className="text-xs text-slate-300 leading-relaxed">
                ¡Surca los cielos de la isla y de todas las bases libremente! Equípala desde el slot <span className="text-amber-300 font-bold">[5]</span> y asciende con <span className="text-cyan-300 font-bold">Espacio</span> o desciende con <span className="text-pink-300 font-bold">Shift</span>.
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between">
              <span className="text-base font-black text-lime-400">{MAGIC_CARPET_COST.toLocaleString('es-ES')} €</span>
              <button
                id="buy-magic-carpet-btn"
                type="button"
                onClick={() => handlePurchase('magic_carpet', MAGIC_CARPET_COST)}
                disabled={hasMagicCarpet || money < MAGIC_CARPET_COST}
                className={`px-3 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                  hasMagicCarpet
                    ? 'bg-emerald-800 text-emerald-200 cursor-default border border-emerald-600'
                    : money >= MAGIC_CARPET_COST
                    ? 'bg-gradient-to-r from-amber-500 via-rose-500 to-cyan-500 hover:from-amber-400 hover:to-cyan-400 active:scale-95 text-slate-950 shadow-lg'
                    : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                }`}
              >
                {hasMagicCarpet ? 'Ya Comprada' : money >= MAGIC_CARPET_COST ? 'Comprar Alfombra' : 'Faltan €'}
              </button>
            </div>
          </div>
        </div>

        {/* Footer Note */}
        <div className="bg-slate-950/60 border border-white/5 rounded-xl p-3 text-center text-xs text-slate-400">
          💡 Puedes pulsar <span className="text-white font-bold">[ESC]</span> o el botón de cerrar para volver a la pista.
        </div>
      </div>
    </div>
  );
};
