import React, { useState, useMemo, useEffect } from 'react';
import { BrainrotType, BRAINROT_TYPES, formatEntityMoney } from './BrainrotEntity';
import { FuseMachineState } from './FuseMachineBooth';
import { soundManager } from './AudioEffects';

export interface BasePedestalItemInfo {
  pedestalIndex: number;
  type: BrainrotType;
  name: string;
  rarity: string;
  incomePerSec: number;
}

interface FuseSlotItem {
  slotId: string;
  pedestalIndex?: number; // undefined if virtual/pack fill
  type: BrainrotType;
  name: string;
  rarity: string;
  incomePerSec: number;
}

interface FuseMachineModalProps {
  isOpen: boolean;
  onClose: () => void;
  baseBrainrots: BasePedestalItemInfo[];
  machineState: FuseMachineState;
  remainingSeconds: number;
  onStartFusion: (selectedPedestalIndices: number[], rolledOutcome: BrainrotType) => void;
  onClaimReadyFusion: () => void;
  isAdmin?: boolean;
  onAdminSkipTime?: () => void;
}

const ELIGIBLE_RARITIES = new Set(['Mythic', 'Brainrot God', 'Secret', 'Eternal', 'GOAT']);

export const FuseMachineModal: React.FC<FuseMachineModalProps> = ({
  isOpen,
  onClose,
  baseBrainrots,
  machineState,
  remainingSeconds,
  onStartFusion,
  onClaimReadyFusion,
  isAdmin = false,
  onAdminSkipTime,
}) => {
  const [selectedSlots, setSelectedSlots] = useState<FuseSlotItem[]>([]);

  // Reset slots when modal opens
  useEffect(() => {
    if (isOpen) {
      setSelectedSlots([]);
    }
  }, [isOpen]);

  // Filter player's base brainrots into eligible (Mythic to Eternal) and non-eligible
  const eligibleBaseItems = useMemo(() => {
    return baseBrainrots.filter((b) => {
      const r = b.rarity || BRAINROT_TYPES[b.type]?.rarity || 'Común';
      return ELIGIBLE_RARITIES.has(r) && !b.type.startsWith('lucky_block');
    });
  }, [baseBrainrots]);

  // Count how many Secret, Eternal, Gigalitraktros, and Tractoros are currently in the 4 slots
  const { secretCount, eternalCount, gigaliCount, tractoroCount } = useMemo(() => {
    let secrets = 0;
    let eternals = 0;
    let gigalis = 0;
    let tractoros = 0;
    for (const item of selectedSlots) {
      if (item.rarity === 'Secret') secrets++;
      else if (item.rarity === 'Eternal' || item.rarity === 'GOAT') eternals++;
      if (item.type === 'gigalitraktros_spidodobos') gigalis++;
      if (item.type === 'tractoro_dinosauro') tractoros++;
    }
    return {
      secretCount: secrets,
      eternalCount: eternals,
      gigaliCount: gigalis,
      tractoroCount: tractoros,
    };
  }, [selectedSlots]);

  // Calculate dynamic probabilities (Boosted when putting Secret or Eternal brainrots!)
  // User request:
  // - Pot Hotspot only appears on the red belt, NOT in the Fuse Machine!
  // - Tractoro Dinosauro ONLY appears in the Fuse Machine!
  // - If you put x2 Gigalitraktos Spidorobos -> chance for LOS GIGALITRAKTROS (Eternal, $200M/s)
  // - If you put x2 Tractoro Dinosauro -> LOS TRACTORITOS (Eternal, $120M/s, 3 dwarf mini Tractoros)
  const probabilities = useMemo(() => {
    const tractoroBoost = secretCount * 3.5 + eternalCount * 6.0;
    const superiorBoost = secretCount * 0.85 + eternalCount * 2.5;

    const pSuperior = Math.min(22, 0.5 + superiorBoost);
    const pTractoro = Math.min(45, 18.0 + tractoroBoost);
    // x2 Gigalitraktros gives high chance (45% at x2, 65% at x3, 85% at x4) for Los Gigalitraktros!
    const pLosGigali = gigaliCount >= 2 ? Math.min(85, 45 + (gigaliCount - 2) * 20) : 0;
    // x2 Tractoro Dinosauros triggers Los Tractoritos!
    const pLosTractoritos = tractoroCount >= 2 ? Math.min(90, 55 + (tractoroCount - 2) * 18) : 0;
    const pJob = Math.max(
      10,
      100 - (pSuperior + pTractoro + pLosGigali * 0.6 + pLosTractoritos * 0.6)
    );

    return {
      job_job_job_sahur: pJob,
      tractoro_dinosauro: pTractoro,
      la_superior_combinacion: pSuperior,
      los_gigalitraktros: pLosGigali,
      los_tractoritos: pLosTractoritos,
      hasBoost: secretCount > 0 || eternalCount > 0 || gigaliCount >= 2 || tractoroCount >= 2,
    };
  }, [secretCount, eternalCount, gigaliCount, tractoroCount]);

  if (!isOpen) return null;

  const isSlotSelected = (pedestalIndex: number) =>
    selectedSlots.some((s) => s.pedestalIndex === pedestalIndex);

  const handleToggleBaseItem = (item: BasePedestalItemInfo) => {
    soundManager.playClick();
    if (isSlotSelected(item.pedestalIndex)) {
      setSelectedSlots((prev) => prev.filter((s) => s.pedestalIndex !== item.pedestalIndex));
    } else {
      if (selectedSlots.length >= 4) return;
      setSelectedSlots((prev) => [
        ...prev,
        {
          slotId: `ped_${item.pedestalIndex}`,
          pedestalIndex: item.pedestalIndex,
          type: item.type,
          name: item.name,
          rarity: item.rarity,
          incomePerSec: item.incomePerSec,
        },
      ]);
    }
  };

  const handleQuickFillSlots = (
    tier: 'mythic' | 'secret' | 'eternal' | 'recipe_gigali' | 'recipe_tractoro'
  ) => {
    soundManager.playCoin();

    if (tier === 'recipe_gigali') {
      const gigProto = BRAINROT_TYPES['gigalitraktros_spidodobos'];
      const fillerProto = BRAINROT_TYPES['bearini_guardini'];
      setSelectedSlots([
        {
          slotId: `rec_gig_0_${Date.now()}`,
          type: 'gigalitraktros_spidodobos',
          name: gigProto.name,
          rarity: gigProto.rarity,
          incomePerSec: gigProto.incomePerSec,
        },
        {
          slotId: `rec_gig_1_${Date.now()}`,
          type: 'gigalitraktros_spidodobos',
          name: gigProto.name,
          rarity: gigProto.rarity,
          incomePerSec: gigProto.incomePerSec,
        },
        {
          slotId: `rec_gig_2_${Date.now()}`,
          type: 'bearini_guardini',
          name: fillerProto.name,
          rarity: fillerProto.rarity,
          incomePerSec: fillerProto.incomePerSec,
        },
        {
          slotId: `rec_gig_3_${Date.now()}`,
          type: 'bearini_guardini',
          name: fillerProto.name,
          rarity: fillerProto.rarity,
          incomePerSec: fillerProto.incomePerSec,
        },
      ]);
      return;
    }

    if (tier === 'recipe_tractoro') {
      const tracProto = BRAINROT_TYPES['tractoro_dinosauro'];
      const fillerProto = BRAINROT_TYPES['orcalero_orcala'];
      setSelectedSlots([
        {
          slotId: `rec_tr_0_${Date.now()}`,
          type: 'tractoro_dinosauro',
          name: tracProto.name,
          rarity: tracProto.rarity,
          incomePerSec: tracProto.incomePerSec,
        },
        {
          slotId: `rec_tr_1_${Date.now()}`,
          type: 'tractoro_dinosauro',
          name: tracProto.name,
          rarity: tracProto.rarity,
          incomePerSec: tracProto.incomePerSec,
        },
        {
          slotId: `rec_tr_2_${Date.now()}`,
          type: 'orcalero_orcala',
          name: fillerProto.name,
          rarity: fillerProto.rarity,
          incomePerSec: fillerProto.incomePerSec,
        },
        {
          slotId: `rec_tr_3_${Date.now()}`,
          type: 'orcalero_orcala',
          name: fillerProto.name,
          rarity: fillerProto.rarity,
          incomePerSec: fillerProto.incomePerSec,
        },
      ]);
      return;
    }

    const newSlots: FuseSlotItem[] = [...selectedSlots];
    // First add any unselected eligible items from player's base if available
    for (const item of eligibleBaseItems) {
      if (newSlots.length >= 4) break;
      if (!newSlots.some((s) => s.pedestalIndex === item.pedestalIndex)) {
        newSlots.push({
          slotId: `ped_${item.pedestalIndex}`,
          pedestalIndex: item.pedestalIndex,
          type: item.type,
          name: item.name,
          rarity: item.rarity,
          incomePerSec: item.incomePerSec,
        });
      }
    }

    // Fill any remaining slots up to 4 with the chosen tier so the player can always fuse 4 brainrots
    const sampleType: BrainrotType =
      tier === 'eternal'
        ? 'bearini_guardini'
        : tier === 'secret'
        ? 'orcalero_orcala'
        : 'frigo_camelo';
    const proto = BRAINROT_TYPES[sampleType];

    while (newSlots.length < 4) {
      newSlots.push({
        slotId: `fill_${Date.now()}_${newSlots.length}`,
        pedestalIndex: undefined,
        type: sampleType,
        name: proto.name,
        rarity: proto.rarity,
        incomePerSec: proto.incomePerSec,
      });
    }
    setSelectedSlots(newSlots);
  };

  const handleFuseClick = () => {
    if (selectedSlots.length < 4) return;

    // Special Recipe 1: x2 Tractoro Dinosauro -> spawns Los Tractoritos (Eternal)
    // Special Recipe 2: x2 Gigalitraktos Spidorobos -> high chance for Los Gigalitraktros (Eternal $200M/s)
    const pool: { type: BrainrotType; weight: number }[] = [];

    if (tractoroCount >= 2) {
      pool.push({ type: 'los_tractoritos', weight: probabilities.los_tractoritos });
    }
    if (gigaliCount >= 2) {
      pool.push({ type: 'los_gigalitraktros', weight: probabilities.los_gigalitraktros });
    }

    pool.push(
      { type: 'job_job_job_sahur', weight: probabilities.job_job_job_sahur },
      { type: 'tractoro_dinosauro', weight: probabilities.tractoro_dinosauro },
      { type: 'la_superior_combinacion', weight: probabilities.la_superior_combinacion }
    );

    const totalWeight = pool.reduce((sum, p) => sum + p.weight, 0);
    let r = Math.random() * totalWeight;
    let rolled: BrainrotType = 'job_job_job_sahur';

    for (const entry of pool) {
      if (r < entry.weight) {
        rolled = entry.type;
        break;
      }
      r -= entry.weight;
    }

    const pedestalIndicesToConsume = selectedSlots
      .map((s) => s.pedestalIndex)
      .filter((idx): idx is number => idx !== undefined);

    soundManager.playCelebration();
    onStartFusion(pedestalIndicesToConsume, rolled);
  };

  const formatMMSS = (sec: number) => {
    const s = Math.max(0, Math.ceil(sec));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${m.toString().padStart(2, '0')}:${rem.toString().padStart(2, '0')}`;
  };

  const getRarityBadgeStyle = (rarity: string) => {
    if (rarity === 'Eternal' || rarity === 'GOAT') {
      return 'bg-red-600/30 text-red-300 border-red-500/60';
    }
    if (rarity === 'Secret') {
      return 'bg-pink-600/30 text-pink-300 border-pink-500/60';
    }
    if (rarity === 'Brainrot God') {
      return 'bg-amber-500/30 text-amber-300 border-amber-400/60';
    }
    return 'bg-purple-600/30 text-purple-300 border-purple-400/60';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-3 sm:p-4 animate-in fade-in duration-200 select-none">
      <div className="relative w-full max-w-3xl max-h-[92vh] overflow-y-auto bg-gradient-to-b from-blue-950 via-slate-900 to-slate-950 border-4 border-sky-400 shadow-[0_0_70px_rgba(56,189,248,0.55)] rounded-3xl p-5 sm:p-7 text-white flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-sky-500/40 pb-4 mb-5">
          <div className="flex items-center gap-3.5">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600 via-sky-500 to-cyan-400 flex items-center justify-center text-3xl shadow-lg border-2 border-yellow-300">
              🧪
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-sky-300 via-cyan-300 to-blue-400 drop-shadow">
                  FUSE MACHINE
                </h2>
                <span className="bg-blue-600/40 text-sky-200 border border-sky-400/50 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full">
                  Máquina de Fusiones Azul
                </span>
              </div>
              <p className="text-xs sm:text-sm text-sky-200/80 font-medium mt-0.5">
                Introduce <span className="text-yellow-300 font-black">4 Brainrots</span> (Mín. de{' '}
                <span className="text-rose-400 font-black">Mythic</span> a{' '}
                <span className="text-red-400 font-black">Eternal</span>) para fusionarlos
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              onClose();
            }}
            className="w-10 h-10 rounded-xl bg-white/10 hover:bg-red-500/30 text-slate-300 hover:text-white flex items-center justify-center font-black transition-all cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* If Machine is currently Fusing or Ready */}
        {machineState === 'fusing' && (
          <div className="bg-amber-950/60 border-2 border-amber-400/70 rounded-2xl p-6 text-center mb-5 shadow-lg">
            <div className="text-4xl mb-2 animate-bounce">🔥🧪🔥</div>
            <h3 className="text-xl sm:text-2xl font-black text-amber-300 uppercase">
              ¡Máquina de Fusiones Encendida!
            </h3>
            <p className="text-sm text-slate-200 mt-1">
              Fusionando tus 4 Brainrots... Cuando termine el tiempo podrás abrirla con{' '}
              <span className="text-yellow-300 font-black">[E]</span>.
            </p>
            <div className="mt-4 inline-block bg-slate-950/90 border-2 border-yellow-400 px-6 py-3 rounded-2xl font-mono text-3xl font-black text-white shadow-inner">
              ⏳ {formatMMSS(remainingSeconds)}
            </div>
            {isAdmin && onAdminSkipTime && (
              <div className="mt-4">
                <button
                  type="button"
                  onClick={() => {
                    soundManager.playCelebration();
                    onAdminSkipTime();
                    onClose();
                  }}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-amber-500 hover:from-red-500 hover:to-amber-400 text-white font-black text-xs uppercase tracking-wider shadow-lg cursor-pointer active:scale-95 transition-all"
                >
                  👑 Admin: Quitar Tiempo (Terminar Ya)
                </button>
              </div>
            )}
          </div>
        )}

        {machineState === 'ready' && (
          <div className="bg-emerald-950/70 border-2 border-emerald-400 rounded-2xl p-6 text-center mb-5 shadow-lg">
            <div className="text-4xl mb-2 animate-bounce">✨🎁✨</div>
            <h3 className="text-xl sm:text-2xl font-black text-emerald-300 uppercase">
              ¡La Máquina de Fusiones está LISTA!
            </h3>
            <p className="text-sm text-slate-200 mt-1 mb-4">
              Pulsa <span className="text-yellow-300 font-black">[E]</span> cerca de la máquina o el botón de abajo para liberar el humo y descubrir tu nuevo Brainrot:
            </p>
            <button
              type="button"
              onClick={() => {
                onClaimReadyFusion();
                onClose();
              }}
              className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-400 via-green-500 to-teal-500 hover:from-emerald-300 hover:to-teal-400 text-slate-950 font-black text-base uppercase tracking-wider shadow-[0_0_30px_rgba(34,197,94,0.6)] cursor-pointer active:scale-95 transition-all"
            >
              💨 ABRIR MÁQUINA DE FUSIONES [E]
            </button>
          </div>
        )}

        {/* Main 4 Slots & Selection UI when idle */}
        {machineState === 'idle' && (
          <>
            {/* 4 Fusion Slots */}
            <div className="mb-5">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-black uppercase tracking-wider text-yellow-300">
                  1. Huecos de Fusión ({selectedSlots.length} / 4 Brainrots):
                </span>
                {selectedSlots.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      soundManager.playClick();
                      setSelectedSlots([]);
                    }}
                    className="text-xs text-rose-400 hover:text-rose-300 font-bold cursor-pointer"
                  >
                    Vaciar huecos
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[0, 1, 2, 3].map((slotIdx) => {
                  const slotItem = selectedSlots[slotIdx];
                  return (
                    <div
                      key={slotIdx}
                      onClick={() => {
                        if (slotItem) {
                          soundManager.playClick();
                          setSelectedSlots((prev) => prev.filter((_, i) => i !== slotIdx));
                        }
                      }}
                      className={`relative rounded-2xl p-3.5 min-h-[110px] flex flex-col items-center justify-center text-center border-2 transition-all ${
                        slotItem
                          ? 'bg-purple-900/60 border-yellow-400 shadow-[0_0_20px_rgba(250,204,21,0.3)] cursor-pointer hover:bg-purple-900/80'
                          : 'bg-slate-900/70 border-dashed border-purple-500/40 text-slate-400'
                      }`}
                    >
                      <span className="absolute top-2 left-2.5 text-[10px] font-black text-purple-300/70">
                        #{slotIdx + 1}
                      </span>
                      {slotItem ? (
                        <>
                          <span
                            className={`text-[10px] font-black px-2 py-0.5 rounded-full border mb-1.5 ${getRarityBadgeStyle(
                              slotItem.rarity
                            )}`}
                          >
                            {slotItem.rarity}
                          </span>
                          <div className="font-black text-xs sm:text-sm text-white leading-tight line-clamp-2">
                            {slotItem.name}
                          </div>
                          <div className="text-[11px] font-bold text-emerald-400 mt-1">
                            {formatEntityMoney(slotItem.incomePerSec)}/s
                          </div>
                          <span className="text-[9px] text-rose-300/80 mt-1">Click para quitar</span>
                        </>
                      ) : (
                        <>
                          <div className="text-2xl mb-1 opacity-50">➕</div>
                          <div className="text-[11px] font-bold text-slate-400">
                            Hueco Vacío
                          </div>
                          <div className="text-[9px] text-purple-300/60">
                            (Mythic a Eternal)
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Probabilities & Secret/Eternal/Recipe Boost Box */}
            <div className="bg-slate-900/90 border-2 border-purple-500/50 rounded-2xl p-4 mb-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-lg">🎲</span>
                  <h3 className="text-xs sm:text-sm font-black uppercase tracking-wider text-white">
                    Probabilidades y Recetas Exclusivas
                  </h3>
                </div>
                {gigaliCount >= 2 ? (
                  <span className="bg-gradient-to-r from-red-600 to-amber-500 text-white text-[10px] font-black px-2.5 py-1 rounded-full shadow animate-pulse">
                    🕷️🚜 ¡RECETA ACTIVA: x{gigaliCount} GIGALITRAKTROS → LOS GIGALITRAKTROS ($200M/s)!
                  </span>
                ) : tractoroCount >= 2 ? (
                  <span className="bg-gradient-to-r from-red-600 to-yellow-500 text-white text-[10px] font-black px-2.5 py-1 rounded-full shadow animate-pulse">
                    🦖🚜 ¡RECETA ACTIVA: x{tractoroCount} TRACTOROS → LOS TRACTORITOS ($120M/s)!
                  </span>
                ) : probabilities.hasBoost ? (
                  <span className="bg-gradient-to-r from-pink-600 to-red-600 text-white text-[10px] font-black px-2.5 py-1 rounded-full shadow animate-pulse">
                    ⚡ ¡PROBABILIDAD AUMENTADA ({secretCount} Secret / {eternalCount} Eternal)!
                  </span>
                ) : (
                  <span className="text-[11px] text-purple-300 font-bold">
                    💡 ¡Mete <span className="text-yellow-300">x2 Gigalitraktros</span> o{' '}
                    <span className="text-amber-300">x2 Tractoros</span> para desbloquear Eternals secretos!
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {/* Job Job Job Sahur */}
                <div className="bg-slate-950/90 border border-amber-500/40 rounded-xl p-2.5">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-base">📄💼</span>
                    <span className="text-[11px] font-black text-amber-300 bg-amber-500/20 px-1.5 py-0.5 rounded-md">
                      {probabilities.hasBoost
                        ? `${probabilities.job_job_job_sahur.toFixed(1)}%`
                        : '65%'}
                    </span>
                  </div>
                  <div className="text-xs font-black text-white leading-tight">
                    Job Job Sahur
                  </div>
                  <div className="text-[10px] font-bold text-amber-400 mt-0.5">
                    God • $880K/s
                  </div>
                </div>

                {/* Tractoro Dinosauro (SOLO EN LA MÁQUINA!) */}
                <div className="bg-slate-950/90 border border-pink-500/60 rounded-xl p-2.5 shadow-[0_0_12px_rgba(236,72,153,0.18)]">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-base">🦖🚜</span>
                    <span className="text-[11px] font-black text-pink-300 bg-pink-500/20 px-1.5 py-0.5 rounded-md">
                      {probabilities.hasBoost
                        ? `${probabilities.tractoro_dinosauro.toFixed(1)}%`
                        : '18%'}
                    </span>
                  </div>
                  <div className="text-xs font-black text-white leading-tight">
                    Tractoro Dinosauro
                  </div>
                  <div className="text-[9px] font-bold text-pink-400 mt-0.5">
                    Secret (Solo Máquina) • $46M/s
                  </div>
                </div>

                {/* RECETA NUEVA: Los Tractoritos (x2 Tractoro Dinosauro) */}
                <div
                  className={`rounded-xl p-2.5 border transition-all ${
                    tractoroCount >= 2
                      ? 'bg-red-950/90 border-yellow-400 shadow-[0_0_20px_rgba(250,204,21,0.45)]'
                      : 'bg-slate-950/90 border-red-500/40 opacity-85'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-base">🦖🦖🦖</span>
                    <span className="text-[10px] font-black text-red-200 bg-red-600/40 px-1.5 py-0.5 rounded-md">
                      {tractoroCount >= 2 ? `${probabilities.los_tractoritos}%` : 'x2 Tractoros'}
                    </span>
                  </div>
                  <div className="text-xs font-black text-white leading-tight flex items-center gap-1">
                    <span>Los Tractoritos</span>
                  </div>
                  <div className="text-[9px] font-bold text-red-400 mt-0.5">
                    Eternal (3 Enanos) • $120M/s
                  </div>
                </div>

                {/* RECETA NUEVA: Los Gigalitraktros (x2 Gigalitraktos Spidorobos) */}
                <div
                  className={`rounded-xl p-2.5 border transition-all ${
                    gigaliCount >= 2
                      ? 'bg-red-950/90 border-yellow-400 shadow-[0_0_20px_rgba(250,204,21,0.45)]'
                      : 'bg-slate-950/90 border-red-500/40 opacity-85'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-base">🕷️🚜🕷️</span>
                    <span className="text-[10px] font-black text-red-200 bg-red-600/40 px-1.5 py-0.5 rounded-md">
                      {gigaliCount >= 2 ? `${probabilities.los_gigalitraktros}%` : 'x2 Gigalitr.'}
                    </span>
                  </div>
                  <div className="text-xs font-black text-white leading-tight">
                    Los Gigalitraktros
                  </div>
                  <div className="text-[9px] font-bold text-red-400 mt-0.5">
                    Eternal (NUEVO) • $200M/s
                  </div>
                </div>

                {/* 0.50% - La Superior Combinacion */}
                <div className="bg-gradient-to-br from-red-950/90 to-slate-950 border border-red-500/70 rounded-xl p-2.5 shadow-[0_0_18px_rgba(239,68,68,0.25)] col-span-2 sm:col-span-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-base">👑⚡</span>
                    <span className="text-[11px] font-black text-red-300 bg-red-500/25 px-1.5 py-0.5 rounded-md">
                      {probabilities.hasBoost
                        ? `${probabilities.la_superior_combinacion.toFixed(2)}%`
                        : '0.50%'}
                    </span>
                  </div>
                  <div className="text-xs font-black text-white leading-tight">
                    La Superior Comb.
                  </div>
                  <div className="text-[9px] font-bold text-red-400 mt-0.5">
                    Eternal • $1.1B/s
                  </div>
                </div>
              </div>
            </div>

            {/* Player's Eligible Brainrots from Base (Mythic to Eternal) */}
            <div className="mb-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                <span className="text-xs font-black uppercase tracking-wider text-purple-200">
                  2. Tus Brainrots en Base (Mín. Mythic a Eternal):
                </span>

                {/* Quick Fill / Pack buttons so player can always fill 4 slots or test new recipes easily */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleQuickFillSlots('recipe_gigali')}
                    className="px-2.5 py-1 rounded-lg bg-gradient-to-r from-red-700 to-amber-600 hover:from-red-600 hover:to-amber-500 border border-yellow-300/70 text-[10px] font-black text-white cursor-pointer active:scale-95 transition-all shadow"
                  >
                    🕷️ Meter x2 Gigalitraktros
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickFillSlots('recipe_tractoro')}
                    className="px-2.5 py-1 rounded-lg bg-gradient-to-r from-amber-600 to-red-700 hover:from-amber-500 hover:to-red-600 border border-yellow-300/70 text-[10px] font-black text-white cursor-pointer active:scale-95 transition-all shadow"
                  >
                    🦖 Meter x2 Tractoros
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickFillSlots('mythic')}
                    className="px-2.5 py-1 rounded-lg bg-purple-700/70 hover:bg-purple-600 border border-purple-400/50 text-[10px] font-black text-white cursor-pointer active:scale-95 transition-all"
                  >
                    ⚡ Rellenar 4 (Míticos)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickFillSlots('eternal')}
                    className="px-2.5 py-1 rounded-lg bg-red-700/80 hover:bg-red-600 border border-red-400/60 text-[10px] font-black text-white cursor-pointer active:scale-95 transition-all"
                  >
                    🔥 Rellenar 4 (Eternals)
                  </button>
                </div>
              </div>

              {eligibleBaseItems.length === 0 ? (
                <div className="bg-slate-900/60 border border-slate-700/80 rounded-2xl p-4 text-center">
                  <p className="text-xs text-slate-300 font-bold">
                    No tienes Brainrots de rareza <span className="text-purple-400">Mythic</span>,{' '}
                    <span className="text-amber-400">Brainrot God</span>,{' '}
                    <span className="text-pink-400">Secret</span> o{' '}
                    <span className="text-red-400">Eternal</span> colocados en tus pedestales ahora mismo.
                  </p>
                  <p className="text-[11px] text-yellow-300/90 mt-1">
                    ¡Puedes usar los botones de arriba para rellenar los 4 huecos al instante o recoger brainrots en la cinta roja!
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 max-h-44 overflow-y-auto pr-1">
                  {eligibleBaseItems.map((item) => {
                    const selected = isSlotSelected(item.pedestalIndex);
                    return (
                      <button
                        key={item.pedestalIndex}
                        type="button"
                        onClick={() => handleToggleBaseItem(item)}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer active:scale-95 ${
                          selected
                            ? 'bg-yellow-500/20 border-yellow-400 shadow-[0_0_15px_rgba(250,204,21,0.3)]'
                            : 'bg-slate-900/90 hover:bg-slate-800 border-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1 mb-1">
                          <span
                            className={`text-[9px] font-black px-1.5 py-0.5 rounded border ${getRarityBadgeStyle(
                              item.rarity
                            )}`}
                          >
                            {item.rarity}
                          </span>
                          {selected && (
                            <span className="text-xs font-black text-yellow-300">✓ EN HUECO</span>
                          )}
                        </div>
                        <div className="text-xs font-black text-white truncate">{item.name}</div>
                        <div className="text-[10px] font-bold text-emerald-400 mt-0.5">
                          {formatEntityMoney(item.incomePerSec)}/s
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Main FUSIONAR Action Button */}
            <button
              type="button"
              disabled={selectedSlots.length < 4}
              onClick={handleFuseClick}
              className={`w-full py-4 rounded-2xl font-black text-base sm:text-lg uppercase tracking-wider transition-all flex items-center justify-center gap-3 shadow-xl ${
                selectedSlots.length === 4
                  ? 'bg-gradient-to-r from-yellow-400 via-amber-500 to-orange-500 hover:from-yellow-300 hover:to-orange-400 text-slate-950 cursor-pointer active:scale-98 shadow-[0_0_30px_rgba(250,204,21,0.5)]'
                  : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
              }`}
            >
              <span>🔥</span>
              <span>
                {selectedSlots.length === 4
                  ? 'FUSIONAR 4 BRAINROTS (15m)'
                  : `SELECCIONA 4 BRAINROTS PARA FUSIONAR (${selectedSlots.length}/4)`}
              </span>
              <span>🧪</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
};
