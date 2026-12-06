import React, { useEffect, useState } from 'react';
import { ArrowLeftRight, Check, X } from 'lucide-react';
import { soundManager } from './AudioEffects';

export interface IncomingTradeRequest {
  fromPlayerId: string;
  fromPlayerName: string;
}

interface TradeRequestNotificationProps {
  request: IncomingTradeRequest | null;
  onAccept: (fromPlayerId: string) => void;
  onDecline: (fromPlayerId: string) => void;
}

export const TradeRequestNotification: React.FC<TradeRequestNotificationProps> = ({
  request,
  onAccept,
  onDecline,
}) => {
  const [timeLeft, setTimeLeft] = useState(25);

  useEffect(() => {
    if (request) {
      soundManager.playTradeChime();
      setTimeLeft(25);
      const timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            onDecline(request.fromPlayerId);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [request, onDecline]);

  if (!request) return null;

  return (
    <div className="fixed top-20 right-4 z-[9999] max-w-sm w-full animate-bounce-in font-sans">
      <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 border-2 border-cyan-400 rounded-2xl shadow-2xl p-4 text-white backdrop-blur-md">
        {/* Top Header */}
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-cyan-500/30">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-cyan-500/20 border border-cyan-400 flex items-center justify-center text-cyan-300 shadow-inner">
              <ArrowLeftRight className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h4 className="text-sm font-black uppercase tracking-wider text-cyan-300">
                ¡Solicitud de Trade!
              </h4>
              <p className="text-[11px] text-slate-400">Intercambio de Brainrots</p>
            </div>
          </div>
          <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-cyan-300 border border-cyan-500/30 font-mono">
            {timeLeft}s
          </span>
        </div>

        {/* Content */}
        <div className="py-3">
          <p className="text-sm text-slate-200">
            <span className="font-extrabold text-amber-300 underline decoration-cyan-400 decoration-2">
              {request.fromPlayerName}
            </span>{' '}
            te ha enviado una propuesta de intercambio.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 pt-1">
          <button
            onClick={() => onAccept(request.fromPlayerId)}
            className="flex-1 py-2 px-3 rounded-xl bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-white font-black text-xs uppercase tracking-wider shadow-lg shadow-emerald-500/30 hover:shadow-emerald-500/50 flex items-center justify-center gap-1.5 transition-all transform active:scale-95 cursor-pointer"
          >
            <Check className="w-4 h-4 stroke-[3]" />
            Aceptar Trade
          </button>
          <button
            onClick={() => onDecline(request.fromPlayerId)}
            className="py-2 px-3 rounded-xl bg-slate-800 hover:bg-rose-900/60 border border-slate-700 hover:border-rose-500 text-slate-300 hover:text-rose-200 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1 transition-all active:scale-95 cursor-pointer"
          >
            <X className="w-4 h-4 stroke-[2]" />
            Rechazar
          </button>
        </div>

        {/* Progress bar */}
        <div className="w-full bg-slate-800/80 rounded-full h-1 mt-3 overflow-hidden">
          <div
            className="bg-cyan-400 h-full transition-all duration-1000 ease-linear rounded-full"
            style={{ width: `${(timeLeft / 25) * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
};
