import React, { useState, useEffect, useRef } from 'react';
import { soundManager } from './AudioEffects';

export type RoulettePrizeId =
  | 'stack_of_cash'
  | 'cash_2x_multi'
  | 'aqua_slap'
  | 'server_luck_2x'
  | 'darkness_base'
  | 'firework_event'
  | 'secret_lucky_rot'
  | 'grande_lucky_rot';

export interface RouletteSlice {
  id: RoulettePrizeId;
  title: string;
  subtitle: string;
  probability: number; // Percentage weight (e.g. 43, 30, 10, 5, 5, 4, 2, 0.5)
  probLabel: string;
  color1: string;
  color2: string;
  textColor: string;
  emoji: string;
  badgeText: string;
}

export const ROULETTE_SLICES: RouletteSlice[] = [
  {
    id: 'server_luck_2x',
    title: '2x Server Luck',
    subtitle: '(10min)',
    probability: 5,
    probLabel: '5%',
    color1: '#f97316',
    color2: '#ea580c',
    textColor: '#ffffff',
    emoji: '🍀',
    badgeText: 'SUERTE X2 (10 MIN) + $25K',
  },
  {
    id: 'secret_lucky_rot',
    title: 'Secret Lucky Rot',
    subtitle: '(Neon)',
    probability: 2,
    probLabel: '2%',
    color1: '#e879f9',
    color2: '#a21caf',
    textColor: '#ffffff',
    emoji: '🪽⬛',
    badgeText: 'SECRET LUCKY ROT (NEON)',
  },
  {
    id: 'darkness_base',
    title: 'Darkness Base',
    subtitle: '(Exclusivo)',
    probability: 5,
    probLabel: '5%',
    color1: '#991b1b',
    color2: '#1c1917',
    textColor: '#fca5a5',
    emoji: '🏰🌑',
    badgeText: 'DARKNESS BASE SHIELD + $50K',
  },
  {
    id: 'cash_2x_multi',
    title: '2x Cash Multi',
    subtitle: '(30min)',
    probability: 30,
    probLabel: '30%',
    color1: '#22c55e',
    color2: '#15803d',
    textColor: '#ffffff',
    emoji: '💵💵',
    badgeText: 'MULTIPLICADOR X2 CASH (30 MIN)',
  },
  {
    id: 'firework_event',
    title: 'Firework Event',
    subtitle: '(5min)',
    probability: 4,
    probLabel: '4%',
    color1: '#ef4444',
    color2: '#b91c1c',
    textColor: '#fef08a',
    emoji: '🎆🚀',
    badgeText: 'EVENTO FUEGOS Y OLAS (5 MIN)',
  },
  {
    id: 'grande_lucky_rot',
    title: 'Grande Lucky Rot',
    subtitle: '(Secret)',
    probability: 0.5,
    probLabel: '0.5%',
    color1: '#fef08a',
    color2: '#ca8a04',
    textColor: '#422006',
    emoji: '👑🪽',
    badgeText: '¡GRANDE LUCKY ROT (SECRET)!',
  },
  {
    id: 'aqua_slap',
    title: 'Aqua Slap',
    subtitle: '(Exclusivo Evento)',
    probability: 10,
    probLabel: '10%',
    color1: '#06b6d4',
    color2: '#0369a1',
    textColor: '#ffffff',
    emoji: '🖐️🌊',
    badgeText: 'ARMA EXCLUSIVA: AQUA SLAP',
  },
  {
    id: 'stack_of_cash',
    title: 'Stack of Cash',
    subtitle: '($5K)',
    probability: 43,
    probLabel: '43%',
    color1: '#16a34a',
    color2: '#14532d',
    textColor: '#ffffff',
    emoji: '💸💰',
    badgeText: 'STACK OF CASH (+5,000 €)',
  },
];

const ONE_DAY_MS = 24 * 60 * 60 * 1000;
const STORAGE_KEY_NEXT_SPIN = 'brainrot_daily_roulette_next_spin_ts';
const STORAGE_KEY_LAST_DAY = 'brainrot_daily_roulette_last_day_str';

export function formatCooldownHMS(ms: number): string {
  if (ms <= 0) return '00:00:00';
  const totalSec = Math.ceil(ms / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':');
}

export function recordRouletteSpinUsed(): void {
  const now = Date.now();
  const todayStr = new Date(now).toISOString().slice(0, 10);
  localStorage.setItem(STORAGE_KEY_LAST_DAY, todayStr);
  localStorage.setItem(STORAGE_KEY_NEXT_SPIN, String(now + ONE_DAY_MS));
}

export function getRouletteSpinState(): {
  canSpin: boolean;
  isFirstFreeSpin: boolean;
  remainingMs: number;
} {
  const now = Date.now();
  const nextSpinRaw = localStorage.getItem(STORAGE_KEY_NEXT_SPIN);
  const nextSpinTs = nextSpinRaw ? parseInt(nextSpinRaw, 10) : 0;
  const todayStr = new Date(now).toISOString().slice(0, 10);
  const lastDayStr = localStorage.getItem(STORAGE_KEY_LAST_DAY);

  // If spun within the last 24h OR already spun on today's calendar date
  if (nextSpinTs && now < nextSpinTs) {
    return {
      canSpin: false,
      isFirstFreeSpin: false,
      remainingMs: Math.max(0, nextSpinTs - now),
    };
  }

  if (lastDayStr === todayStr) {
    // Calculate time remaining until midnight if nextSpinTs wasn't set
    const tomorrow = new Date(now);
    tomorrow.setHours(24, 0, 0, 0);
    return {
      canSpin: false,
      isFirstFreeSpin: false,
      remainingMs: Math.max(0, tomorrow.getTime() - now),
    };
  }

  return {
    canSpin: true,
    isFirstFreeSpin: !lastDayStr,
    remainingMs: 0,
  };
}

interface DailyRouletteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPrizeWon: (prize: RouletteSlice) => void;
  isAdmin?: boolean;
}

export const DailyRouletteModal: React.FC<DailyRouletteModalProps> = ({
  isOpen,
  onClose,
  onPrizeWon,
  isAdmin = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [rotationDeg, setRotationDeg] = useState<number>(0);
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [wonPrize, setWonPrize] = useState<RouletteSlice | null>(null);
  const [pointerBounce, setPointerBounce] = useState<boolean>(false);
  const [spinStatus, setSpinStatus] = useState(() => getRouletteSpinState());

  const animFrameRef = useRef<number | null>(null);
  const lastSliceIdxRef = useRef<number>(-1);

  // Update countdown every second
  useEffect(() => {
    if (!isOpen) return;
    setSpinStatus(getRouletteSpinState());
    const interval = window.setInterval(() => {
      setSpinStatus(getRouletteSpinState());
    }, 500);
    return () => clearInterval(interval);
  }, [isOpen]);

  // Draw the high-detail Roulette wheel on Canvas whenever rotationDeg changes
  useEffect(() => {
    if (!isOpen) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = canvas.width;
    const cx = size / 2;
    const cy = size / 2;
    const outerRadius = size / 2 - 8;
    const wheelRadius = outerRadius - 18;
    const numSlices = ROULETTE_SLICES.length;
    const sliceAngle = (Math.PI * 2) / numSlices;

    ctx.clearRect(0, 0, size, size);

    // 1. Outer Black Casing Ring
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, outerRadius, 0, Math.PI * 2);
    ctx.fillStyle = '#09090b';
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#000000';
    ctx.stroke();
    ctx.restore();

    // 2. Rainbow Neon Ring (matching user's image!)
    ctx.save();
    const rainbowGrad = ctx.createConicGradient(0, cx, cy);
    rainbowGrad.addColorStop(0, '#ff0055');
    rainbowGrad.addColorStop(0.16, '#ffdd00');
    rainbowGrad.addColorStop(0.33, '#00ff66');
    rainbowGrad.addColorStop(0.5, '#00d9ff');
    rainbowGrad.addColorStop(0.66, '#7700ff');
    rainbowGrad.addColorStop(0.83, '#ff00ee');
    rainbowGrad.addColorStop(1, '#ff0055');

    ctx.beginPath();
    ctx.arc(cx, cy, outerRadius - 9, 0, Math.PI * 2);
    ctx.lineWidth = 10;
    ctx.strokeStyle = rainbowGrad;
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 12;
    ctx.stroke();
    ctx.restore();

    // 3. Inner White Ring Border
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, wheelRadius + 3, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.restore();

    // 4. Rotate Wheel Canvas for Slices
    ctx.save();
    ctx.translate(cx, cy);
    // Offset by -PI/2 so slice 0 starts centered at top (12 o'clock) when rotationDeg = 0
    const rad = (rotationDeg * Math.PI) / 180 - Math.PI / 2 - sliceAngle / 2;
    ctx.rotate(rad);

    for (let i = 0; i < numSlices; i++) {
      const slice = ROULETTE_SLICES[i];
      const startAngle = i * sliceAngle;
      const endAngle = startAngle + sliceAngle;
      const midAngle = startAngle + sliceAngle / 2;

      // Wedge fill gradient
      const grad = ctx.createRadialGradient(0, 0, 15, 0, 0, wheelRadius);
      grad.addColorStop(0, slice.color1);
      grad.addColorStop(1, slice.color2);

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, wheelRadius, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();

      // White divider line between wedges
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();

      // Draw Slice Contents along midAngle
      ctx.save();
      ctx.rotate(midAngle);

      // Percentage near inner hub
      ctx.font = '900 16px "Inter", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#000000';
      ctx.strokeText(slice.probLabel, wheelRadius * 0.34, 0);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(slice.probLabel, wheelRadius * 0.34, 0);

      // Emoji / Icon in middle of wedge
      ctx.font = '28px sans-serif';
      ctx.fillText(slice.emoji, wheelRadius * 0.58, 0);

      // Title & Subtitle near outer edge of wedge (rotated tangentially)
      ctx.save();
      ctx.translate(wheelRadius * 0.82, 0);
      ctx.rotate(Math.PI / 2);

      ctx.font = '900 13px "Inter", system-ui, sans-serif';
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#000000';
      ctx.strokeText(slice.title, 0, -7);
      ctx.fillStyle = slice.textColor;
      ctx.fillText(slice.title, 0, -7);

      ctx.font = '800 11px "Inter", system-ui, sans-serif';
      ctx.strokeText(slice.subtitle, 0, 8);
      ctx.fillStyle = '#fef08a';
      ctx.fillText(slice.subtitle, 0, 8);

      ctx.restore();
      ctx.restore();
    }

    // Pegs on slice boundaries
    for (let i = 0; i < numSlices; i++) {
      const angle = i * sliceAngle;
      const px = Math.cos(angle) * (wheelRadius - 2);
      const py = Math.sin(angle) * (wheelRadius - 2);
      ctx.beginPath();
      ctx.arc(px, py, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#facc15';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#000000';
      ctx.stroke();
    }

    ctx.restore();

    // 5. Center White Hub Cap
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, 26, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 8;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#e2e8f0';
    ctx.stroke();
    ctx.restore();
  }, [isOpen, rotationDeg]);

  useEffect(() => {
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

  if (!isOpen) return null;

  const pickWeightedSliceIndex = (): number => {
    const totalWeight = ROULETTE_SLICES.reduce((acc, s) => acc + s.probability, 0);
    let r = Math.random() * totalWeight;
    for (let i = 0; i < ROULETTE_SLICES.length; i++) {
      r -= ROULETTE_SLICES[i].probability;
      if (r <= 0) return i;
    }
    return ROULETTE_SLICES.length - 1;
  };

  const triggerSpin = () => {
    if (isSpinning) return;
    const currentStatus = getRouletteSpinState();
    if (!currentStatus.canSpin) {
      soundManager.playError();
      return;
    }

    // Mark today's daily spin (max 1 spin per day) as used
    recordRouletteSpinUsed();
    setSpinStatus(getRouletteSpinState());

    setWonPrize(null);
    setIsSpinning(true);

    const winningIdx = pickWeightedSliceIndex();
    const numSlices = ROULETTE_SLICES.length;
    const sliceDeg = 360 / numSlices; // 45 deg per slice

    // Slice i is centered at top when wheel rotation mod 360 === (360 - i * sliceDeg) % 360
    const targetModDeg = (360 - winningIdx * sliceDeg) % 360;
    // Add slight random jitter inside the wedge (-14 deg to +14 deg) so it feels natural
    const jitter = (Math.random() - 0.5) * (sliceDeg * 0.55);

    const startRotation = rotationDeg;
    const currentMod = ((startRotation % 360) + 360) % 360;
    let deltaToTarget = targetModDeg - currentMod;
    if (deltaToTarget < 0) deltaToTarget += 360;

    // 5 to 6 full spins over 2.5 seconds (2500ms) as requested by user ("que tarde más o menos 2.5s y te toque un premio")
    const extraSpins = (5 + Math.floor(Math.random() * 2)) * 360;
    const finalRotation = startRotation + extraSpins + deltaToTarget + jitter;

    const durationMs = 2500;
    const startTime = performance.now();
    lastSliceIdxRef.current = -1;

    const step = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / durationMs);
      // Cubic-quartic ease-out for realistic roulette wheel deceleration
      const easeOut = 1 - Math.pow(1 - t, 4);
      const currentDeg = startRotation + (finalRotation - startRotation) * easeOut;

      setRotationDeg(currentDeg);

      // Detect passing pegs for tick sound & pointer bounce
      const normalized = (((currentDeg + sliceDeg / 2) % 360) + 360) % 360;
      const sliceTickIdx = Math.floor(normalized / sliceDeg);
      if (sliceTickIdx !== lastSliceIdxRef.current) {
        lastSliceIdxRef.current = sliceTickIdx;
        soundManager.playRouletteTick();
        setPointerBounce(true);
        window.setTimeout(() => setPointerBounce(false), 65);
      }

      if (t < 1) {
        animFrameRef.current = requestAnimationFrame(step);
      } else {
        setIsSpinning(false);
        const prize = ROULETTE_SLICES[winningIdx];
        setWonPrize(prize);
        soundManager.playCelebration();
        onPrizeWon(prize);
      }
    };

    animFrameRef.current = requestAnimationFrame(step);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-4 select-none animate-in fade-in duration-200 pointer-events-auto"
      onClick={() => {
        if (!isSpinning) onClose();
      }}
    >
      <div
        className="relative w-full max-w-xl bg-gradient-to-b from-slate-900 via-slate-950 to-black border-2 border-cyan-400/70 rounded-3xl p-5 sm:p-6 shadow-[0_0_60px_rgba(6,182,212,0.35)] flex flex-col items-center"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          disabled={isSpinning}
          onClick={onClose}
          className="absolute top-4 right-4 w-9 h-9 rounded-xl bg-slate-800/90 hover:bg-rose-600 text-slate-300 hover:text-white font-black text-base flex items-center justify-center transition-all cursor-pointer disabled:opacity-40"
        >
          ✕
        </button>

        {/* Header */}
        <div className="text-center mb-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gradient-to-r from-pink-500/20 via-amber-500/20 to-cyan-500/20 border border-cyan-400/40 text-xs font-black text-cyan-300 uppercase tracking-widest mb-1">
            <span>🎡</span>
            <span>RULETA DIARIA • MÁX. 1 GIRADA AL DÍA</span>
            <span>✨</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            {spinStatus.canSpin ? (
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-yellow-200 to-emerald-300">
                🎁 ¡TU GIRADA DIARIA ESTÁ DISPONIBLE!
              </span>
            ) : (
              <span className="text-slate-200">
                ⏳ Próxima girada en {formatCooldownHMS(spinStatus.remainingMs)}
              </span>
            )}
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Máximo 1 girada al día (cada 24h) para ganar Stack of Cash ($5K), Aqua Slap o Grande Lucky Rot
          </p>
        </div>

        {/* Wheel Container */}
        <div className="relative flex items-center justify-center my-1">
          {/* Top Red Pointer Arrow (matches user's image!) */}
          <div
            className={`absolute -top-3 z-20 transition-transform duration-75 origin-top ${
              pointerBounce ? '-rotate-12 scale-110' : 'rotate-0'
            }`}
          >
            <div className="w-8 h-11 bg-gradient-to-b from-red-500 to-red-700 border-2 border-black rounded-t-md shadow-[0_4px_12px_rgba(0,0,0,0.8)] flex items-end justify-center pb-1"
              style={{
                clipPath: 'polygon(0% 0%, 100% 0%, 100% 62%, 50% 100%, 0% 62%)',
              }}
            >
              <div className="w-2 h-2 rounded-full bg-red-200/80 mb-2" />
            </div>
          </div>

          <canvas
            ref={canvasRef}
            width={380}
            height={380}
            className="w-[290px] h-[290px] sm:w-[360px] sm:h-[360px] rounded-full drop-shadow-[0_0_30px_rgba(56,189,248,0.3)]"
          />
        </div>

        {/* Prize Won Banner */}
        {wonPrize && (
          <div className="w-full my-2 p-3.5 rounded-2xl bg-gradient-to-r from-amber-500/25 via-emerald-500/30 to-cyan-500/25 border-2 border-amber-400 text-center animate-in zoom-in-95 duration-200 shadow-[0_0_25px_rgba(250,204,21,0.35)]">
            <div className="text-xs font-black text-amber-300 uppercase tracking-wider">
              🎉 ¡PREMIO DE LA RULETA!
            </div>
            <div className="text-lg sm:text-xl font-black text-white mt-0.5 flex items-center justify-center gap-2">
              <span>{wonPrize.emoji}</span>
              <span>Has ganado {wonPrize.title} {wonPrize.subtitle}</span>
            </div>
          </div>
        )}

        {/* Spin Button ("GIRAR RULETA" - max 1 per day) */}
        <div className="w-full flex flex-col sm:flex-row items-center gap-2.5 mt-3">
          <button
            type="button"
            disabled={isSpinning || !spinStatus.canSpin}
            onClick={() => triggerSpin()}
            className={`w-full py-3.5 px-6 rounded-2xl font-black text-sm sm:text-base uppercase tracking-wider transition-all shadow-xl flex items-center justify-center gap-2 ${
              isSpinning
                ? 'bg-slate-800 text-slate-400 border border-slate-700 cursor-wait'
                : !spinStatus.canSpin
                ? 'bg-slate-900 text-slate-400 border border-slate-700/80 cursor-not-allowed opacity-80'
                : 'bg-gradient-to-r from-emerald-400 via-yellow-400 to-amber-500 hover:from-emerald-300 hover:to-amber-400 text-slate-950 border-2 border-white shadow-[0_0_25px_rgba(250,204,21,0.6)] active:scale-95 cursor-pointer'
            }`}
          >
            {isSpinning ? (
              <>
                <span className="animate-spin text-lg">🎡</span>
                <span>GIRANDO RULETA...</span>
              </>
            ) : !spinStatus.canSpin ? (
              <>
                <span className="text-lg">⏳</span>
                <span>YA GIRASTE HOY • VOLVER EN {formatCooldownHMS(spinStatus.remainingMs)}</span>
              </>
            ) : (
              <>
                <span className="text-xl">🎡</span>
                <span>GIRAR RULETA (1 AL DÍA)</span>
              </>
            )}
          </button>
        </div>

        {/* Odds Legend */}
        <div className="w-full mt-3 pt-2.5 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-[10px]">
          {ROULETTE_SLICES.map((s) => (
            <div
              key={s.id}
              className="flex items-center justify-between bg-slate-900/90 border border-white/10 rounded-lg px-2 py-1"
            >
              <span className="truncate font-bold text-slate-200">
                {s.emoji} {s.title}
              </span>
              <span className="font-black text-amber-300 ml-1">{s.probLabel}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
