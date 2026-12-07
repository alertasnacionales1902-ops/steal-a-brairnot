import React, { useState, useMemo } from 'react';
import { soundManager } from './AudioEffects';
import { BrainrotType, BRAINROT_TYPES, WaveMutationType, formatSimplifiedMoney, parseMoneyString } from './BrainrotEntity';

interface AdminPanelModalProps {
  isOpen: boolean;
  onClose: () => void;
  playerName?: string;
  isAdminTag?: boolean;
  isAdminTagActive?: boolean;
  onToggleAdminTag: (active: boolean) => void;
  speedMultiplier?: number;
  currentSpeedMultiplier?: number;
  onSetSpeedMultiplier: (mult: number) => void;
  jumpMultiplier?: number;
  currentJumpMultiplier?: number;
  onSetJumpMultiplier: (mult: number) => void;
  onSpawnBrainrot: (type: BrainrotType, customDrop?: BrainrotType, mutation?: WaveMutationType | null) => void;
  onAddMoney: (amount: number, message: string) => void;
  onSetMoney?: (amount: number, message: string) => void;
  isAdminSkin?: boolean;
  onToggleAdminSkin?: (active: boolean) => void;
  adminLuckyBlockReward?: BrainrotType;
  onSetAdminLuckyBlockReward?: (type: BrainrotType) => void;
  currentMoney?: number;
  onStartWaveEvent?: (durationSeconds: number) => void;
  onStopWaveEvent?: () => void;
  onSpawnWave?: (type: WaveMutationType) => void;
  isWaveActive?: boolean;
  waveTimeRemaining?: number;
  fuseMachineState?: string;
  fuseTimeRemaining?: number;
  fuseForcedOutcome?: BrainrotType | null;
  onSkipFuseMachineTime?: () => void;
  onSetFuseForcedOutcome?: (type: BrainrotType | null) => void;
  luckBoostMultiplier?: number;
  onSetLuckBoostMultiplier?: (mult: number) => void;
  isCheeseEventActive?: boolean;
  cheeseEventTimeRemaining?: number;
  onStartCheeseEvent?: (durationSeconds: number) => void;
  onStopCheeseEvent?: () => void;
  basePedestals?: { index: number; name: string; type: BrainrotType; mutation?: { type: WaveMutationType; label: string; emoji: string } }[];
  conveyorBrainrots?: { id: string; name: string; type: BrainrotType; mutation?: { type: WaveMutationType; label: string; emoji: string } }[];
  onApplyMutation?: (targetType: 'conveyor' | 'pedestal' | 'spawn', targetId: string | number, mutation: WaveMutationType | null) => void;
}

export const AdminPanelModal: React.FC<AdminPanelModalProps> = ({
  isOpen,
  onClose,
  playerName = 'Xdeder3',
  isAdminTag = false,
  isAdminTagActive,
  onToggleAdminTag,
  speedMultiplier = 1.0,
  currentSpeedMultiplier,
  onSetSpeedMultiplier,
  jumpMultiplier = 1.0,
  currentJumpMultiplier,
  onSetJumpMultiplier,
  onSpawnBrainrot,
  onAddMoney,
  onSetMoney,
  isAdminSkin = false,
  onToggleAdminSkin,
  adminLuckyBlockReward = 'gigalitraktros_spidodobos',
  onSetAdminLuckyBlockReward,
  currentMoney = 0,
  onStartWaveEvent,
  onStopWaveEvent,
  onSpawnWave,
  isWaveActive = false,
  waveTimeRemaining = 0,
  fuseMachineState = 'idle',
  fuseTimeRemaining = 0,
  fuseForcedOutcome = null,
  onSkipFuseMachineTime,
  onSetFuseForcedOutcome,
  luckBoostMultiplier = 1,
  onSetLuckBoostMultiplier,
  isCheeseEventActive = false,
  cheeseEventTimeRemaining = 0,
  onStartCheeseEvent,
  onStopCheeseEvent,
  basePedestals = [],
  conveyorBrainrots = [],
  onApplyMutation,
}) => {
  const [view, setView] = useState<'main' | 'brainrots'>('main');
  const [searchQuery, setSearchQuery] = useState('');
  const [spawnNotice, setSpawnNotice] = useState<string | null>(null);

  // Spawn with Mutation Pop-up Modal state (User request: pop-up de seleccionar mutaciones al spawnear brainrot)
  const [spawnModalBrainrot, setSpawnModalBrainrot] = useState<BrainrotType | null>(null);
  const [spawnModalCustomDrop, setSpawnModalCustomDrop] = useState<BrainrotType | undefined>(undefined);
  const [spawnModalMutation, setSpawnModalMutation] = useState<WaveMutationType | 'none'>('none');
  const [spawnModalCount, setSpawnModalCount] = useState<number>(1);

  const handleOpenSpawnModal = (type: BrainrotType, customDrop?: BrainrotType) => {
    soundManager.playClick();
    setSpawnModalBrainrot(type);
    setSpawnModalCustomDrop(customDrop);
    setSpawnModalMutation('none');
    setSpawnModalCount(1);
  };

  const handleConfirmSpawnModal = () => {
    if (!spawnModalBrainrot) return;
    soundManager.playRareSpawnChime();
    const mutation = spawnModalMutation === 'none' ? null : spawnModalMutation;
    for (let i = 0; i < spawnModalCount; i++) {
      onSpawnBrainrot(spawnModalBrainrot, spawnModalCustomDrop, mutation);
    }
    const bData = BRAINROT_TYPES[spawnModalBrainrot];
    const mutLabel = mutation ? ` [${mutation.toUpperCase()}]` : '';
    setSpawnNotice(`¡Spawneado ${spawnModalCount}x: ${bData?.name || spawnModalBrainrot}${mutLabel}!`);
    setSpawnModalBrainrot(null);
    setTimeout(() => setSpawnNotice(null), 3000);
  };

  // Mutation selector state
  const [mutationTargetCategory, setMutationTargetCategory] = useState<'pedestal' | 'conveyor' | 'spawn'>('pedestal');
  const [selectedPedestalIndex, setSelectedPedestalIndex] = useState<number>(0);
  const [selectedConveyorId, setSelectedConveyorId] = useState<string>('');
  const [chosenMutation, setChosenMutation] = useState<WaveMutationType | 'none'>('cheese');
  const [mutationNotice, setMutationNotice] = useState<string | null>(null);

  // Custom money amount input
  const [customMoneyAmount, setCustomMoneyAmount] = useState<string>('1000000');
  // Wave duration in minutes (User request: "puedes activar olas por los minutos que quieras en el admin panel")
  const [customWaveMinutes, setCustomWaveMinutes] = useState<number>(1);
  // Custom Luck Boost input (1X to 100X max)
  const [customLuckInput, setCustomLuckInput] = useState<number>(luckBoostMultiplier || 1);
  // Custom lucky block drop selector
  const [customLuckyDrop, setCustomLuckyDrop] = useState<BrainrotType>('gigalitraktros_spidodobos');
  // Admin Lucky Block store reward setting
  const [selectedAdminLuckyReward, setSelectedAdminLuckyReward] = useState<BrainrotType>(
    adminLuckyBlockReward || 'gigalitraktros_spidodobos'
  );

  const brainrotIcons: Record<string, string> = {
    coconut: '🥥',
    liri_liri_larila: '🐘',
    pipi_kiw: '🥝',
    boneca_ambalabu: '🐸',
    six_seven: '✨',
    capuchino_asasino: '☕',
    ballerina_capuchina: '🩰',
    mastodontico_telepidione: '📺🦶',
    agarrini_la_palini: '✋⛏️',
    le_abrancinni_patatas: '🍟',
    la_esok_sekolah: '🏫',
    fishini_mechinini: '⚡🐟',
    lucky_block: '❓',
    lucky_block_mythic: '🔥❓',
    lucky_block_secret: '🌌❓',
    lucky_block_eternal: '⚡❓',
    lucky_block_admin: '👑❓',
    cocofanto_elefanto: '🐘🥥',
    tralalero_tralala: '🦈',
    la_vaca_saturno: '🪐🐮',
    tirilikalika_tirilikalika: '🐔❄️',
    rhino_tosterino: '🦏🍞',
    frigo_camelo: '🐪🧊',
    antonioo: '👔👓',
    garbagzilla: '🚛🤖',
    gigalitraktros_spidodobos: '🚜🗿',
    canneloni_dragoni: '🐉🔥',
    sunculus_ferris: '☀️🎡',
    diggoblock: '🏗️🦾',
    tractoro_dinosauro: '🦖🚜',
    la_superior_combinacion: '👑⚡',
    job_job_job_sahur: '📄💼',
    orcalero_orcala: '🐋👟',
    tiramisubmarini: '🍰🚢',
    bearini_guardini: '🐻🔨',
    hot_hotspot: '💀📱',
    los_gigalitraktros: '🕷️🚜🕷️',
    los_tractoritos: '🦖🦖🦖',
    jetzilla: '✈️🤖',
    el_toro_pistoloro: '🤠🐂',
    wreckzilla: '🏗️💣',
    vulkarion: '🐉🔥',
    strawberry_elephant: '🍓🐘',
    la_grande_combinacion: '👑⚡',
    il_chancle_di_mama: '🩴👀',
    las_vacas_saturno_saturnitas: '🪐🐄',
    blabla_car: '🚗🗣️',
    la_correa_di_papa: '🩴😡',
    rodelo_dona: '🍩✨',
    el_castigo_combinacion: '🩴⚡',
    toc_toc_sahur: '🚪🚪',
    din_gori_gorgoni: '🪖💥',
    timer_octopusi: '🐙⏰',
    super_cannone: '💣🔥',
  };

  const parseMoneyValue = (inputStr: string): number => {
    const res = parseMoneyString(inputStr);
    if (res > 0) return res;
    const clean = inputStr.trim().toLowerCase().replace(/€|\$|eur/g, '').replace(/,/g, '.').replace(/\s+/g, '');
    if (!clean) return 0;
    if (clean.endsWith('qi')) return (parseFloat(clean) || 0) * 1e18;
    if (clean.endsWith('qa')) return (parseFloat(clean) || 0) * 1e15;
    if (clean.endsWith('t')) return (parseFloat(clean) || 0) * 1e12;
    if (clean.endsWith('b')) return (parseFloat(clean) || 0) * 1e9;
    if (clean.endsWith('m')) return (parseFloat(clean) || 0) * 1e6;
    if (clean.endsWith('k')) return (parseFloat(clean) || 0) * 1e3;
    const num = parseFloat(clean);
    return isNaN(num) || !isFinite(num) ? 0 : Math.round(num);
  };

  const filteredBrainrots = useMemo(() => {
    const list = Object.entries(BRAINROT_TYPES);
    if (!searchQuery.trim()) return list;
    const q = searchQuery.toLowerCase();
    return list.filter(([id, data]) => {
      return (
        data.name.toLowerCase().includes(q) ||
        data.rarity.toLowerCase().includes(q) ||
        id.toLowerCase().includes(q)
      );
    });
  }, [searchQuery]);

  const renderSpawnMutationModal = () => {
    if (!spawnModalBrainrot) return null;
    const bData = BRAINROT_TYPES[spawnModalBrainrot];
    const icon = brainrotIcons[spawnModalBrainrot] || '🌀';

    return (
      <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-in fade-in duration-200">
        <div className="relative w-full max-w-lg max-h-[92vh] overflow-y-auto bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border-2 border-amber-500/80 shadow-[0_0_50px_rgba(245,158,11,0.4)] rounded-3xl p-5 sm:p-6 text-white flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-400/50 flex items-center justify-center text-3xl">
                {icon}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base sm:text-lg font-black text-white">
                    {bData?.name || spawnModalBrainrot}
                  </h3>
                  <span className="text-[10px] font-black px-2 py-0.5 rounded bg-white/10 text-amber-300">
                    {bData?.rarity}
                  </span>
                </div>
                <p className="text-xs text-amber-300/80 font-bold">
                  Selecciona la mutación antes de spawnearlo en la cinta
                </p>
              </div>
            </div>
            <button
              onClick={() => {
                soundManager.playClick();
                setSpawnModalBrainrot(null);
              }}
              className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white flex items-center justify-center cursor-pointer transition-all font-bold"
            >
              ✕
            </button>
          </div>

          {/* Mutation Selection Grid */}
          <div className="mb-4">
            <label className="text-xs font-black text-slate-300 uppercase tracking-wider mb-2 block">
              🧬 Mutación a Aplicar:
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {/* Normal */}
              <button
                type="button"
                onClick={() => {
                  soundManager.playClick();
                  setSpawnModalMutation('none');
                }}
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                  spawnModalMutation === 'none'
                    ? 'bg-slate-800 border-white text-white shadow-[0_0_15px_rgba(255,255,255,0.4)] scale-[1.02]'
                    : 'bg-slate-950/70 border-slate-700/60 text-slate-300 hover:bg-slate-900'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-lg">⚪</span>
                  <span className="font-black text-xs text-white">Normal</span>
                </div>
                <div className="text-[10px] text-slate-400 font-medium">Aspecto original estándar</div>
              </button>

              {/* Queso */}
              <button
                type="button"
                onClick={() => {
                  soundManager.playClick();
                  setSpawnModalMutation('cheese');
                }}
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                  spawnModalMutation === 'cheese'
                    ? 'bg-amber-950/80 border-yellow-400 text-yellow-200 shadow-[0_0_15px_rgba(250,204,21,0.5)] scale-[1.02]'
                    : 'bg-slate-950/70 border-yellow-500/30 text-yellow-300 hover:bg-yellow-950/40'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-lg">🧀</span>
                  <span className="font-black text-xs text-yellow-300">Queso</span>
                </div>
                <div className="text-[10px] text-yellow-400/80 font-medium">Amarillo cheddar + migas</div>
              </button>

              {/* Arcoíris */}
              <button
                type="button"
                onClick={() => {
                  soundManager.playClick();
                  setSpawnModalMutation('rainbow');
                }}
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                  spawnModalMutation === 'rainbow'
                    ? 'bg-gradient-to-r from-pink-950 via-purple-950 to-sky-950 border-pink-400 text-white shadow-[0_0_20px_rgba(236,72,153,0.6)] scale-[1.02]'
                    : 'bg-slate-950/70 border-pink-500/40 text-pink-300 hover:bg-pink-950/30'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-lg">🌈</span>
                  <span className="font-black text-xs text-pink-300">Arcoíris (+20%)</span>
                </div>
                <div className="text-[10px] text-pink-200/80 font-medium">Cambio continuo de colores HSL</div>
              </button>

              {/* Dorado */}
              <button
                type="button"
                onClick={() => {
                  soundManager.playClick();
                  setSpawnModalMutation('gold');
                }}
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                  spawnModalMutation === 'gold'
                    ? 'bg-amber-950/80 border-amber-300 text-amber-200 shadow-[0_0_15px_rgba(245,158,11,0.6)] scale-[1.02]'
                    : 'bg-slate-950/70 border-amber-500/30 text-amber-300 hover:bg-amber-950/30'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-lg">✨</span>
                  <span className="font-black text-xs text-amber-300">Dorado (+15%)</span>
                </div>
                <div className="text-[10px] text-amber-200/80 font-medium">Oro radiante + estrellas</div>
              </button>

              {/* Galáctica */}
              <button
                type="button"
                onClick={() => {
                  soundManager.playClick();
                  setSpawnModalMutation('galactica');
                }}
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                  spawnModalMutation === 'galactica'
                    ? 'bg-purple-950/80 border-purple-400 text-purple-200 shadow-[0_0_15px_rgba(168,85,247,0.6)] scale-[1.02]'
                    : 'bg-slate-950/70 border-purple-500/30 text-purple-300 hover:bg-purple-950/30'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-lg">🌌</span>
                  <span className="font-black text-xs text-purple-300">Galáctica (+8.2%)</span>
                </div>
                <div className="text-[10px] text-purple-200/80 font-medium">Nebulosa cósmica + polvo estelar</div>
              </button>

              {/* Congelado */}
              <button
                type="button"
                onClick={() => {
                  soundManager.playClick();
                  setSpawnModalMutation('frost');
                }}
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                  spawnModalMutation === 'frost'
                    ? 'bg-sky-950/80 border-cyan-400 text-cyan-200 shadow-[0_0_15px_rgba(56,189,248,0.6)] scale-[1.02]'
                    : 'bg-slate-950/70 border-cyan-500/30 text-cyan-300 hover:bg-cyan-950/30'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-lg">❄️</span>
                  <span className="font-black text-xs text-cyan-300">Congelado (+10%)</span>
                </div>
                <div className="text-[10px] text-cyan-200/80 font-medium">Hielo cian + copos de nieve</div>
              </button>

              {/* Magma */}
              <button
                type="button"
                onClick={() => {
                  soundManager.playClick();
                  setSpawnModalMutation('magma');
                }}
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                  spawnModalMutation === 'magma'
                    ? 'bg-red-950/80 border-red-500 text-red-200 shadow-[0_0_15px_rgba(239,68,68,0.6)] scale-[1.02]'
                    : 'bg-slate-950/70 border-red-500/30 text-red-300 hover:bg-red-950/30'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-lg">🔥</span>
                  <span className="font-black text-xs text-red-400">Magma (+12%)</span>
                </div>
                <div className="text-[10px] text-red-200/80 font-medium">Fuego incandescente + chispas</div>
              </button>

              {/* Zombie */}
              <button
                type="button"
                onClick={() => {
                  soundManager.playClick();
                  setSpawnModalMutation('zombie');
                }}
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                  spawnModalMutation === 'zombie'
                    ? 'bg-emerald-950/80 border-emerald-400 text-emerald-200 shadow-[0_0_15px_rgba(16,185,129,0.6)] scale-[1.02]'
                    : 'bg-slate-950/70 border-emerald-500/30 text-emerald-300 hover:bg-emerald-950/30'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-lg">🧟</span>
                  <span className="font-black text-xs text-emerald-400">Zombie (+7.4%)</span>
                </div>
                <div className="text-[10px] text-emerald-200/80 font-medium">Verde radiactivo + esporas</div>
              </button>

              {/* Ola Azul */}
              <button
                type="button"
                onClick={() => {
                  soundManager.playClick();
                  setSpawnModalMutation('normal');
                }}
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                  spawnModalMutation === 'normal'
                    ? 'bg-blue-950/80 border-blue-400 text-blue-200 shadow-[0_0_15px_rgba(59,130,246,0.6)] scale-[1.02]'
                    : 'bg-slate-950/70 border-blue-500/30 text-blue-300 hover:bg-blue-950/30'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-lg">🌊</span>
                  <span className="font-black text-xs text-blue-400">Ola Azul (+5%)</span>
                </div>
                <div className="text-[10px] text-blue-200/80 font-medium">Brillo de ola oceánica</div>
              </button>
            </div>
          </div>

          {/* Quantity Selector */}
          <div className="flex items-center justify-between bg-slate-950/80 border border-white/10 rounded-2xl p-3 mb-5">
            <span className="text-xs font-black text-slate-300">Cantidad a spawnear:</span>
            <div className="flex items-center gap-2">
              {[1, 2, 5].map((count) => (
                <button
                  key={count}
                  type="button"
                  onClick={() => {
                    soundManager.playClick();
                    setSpawnModalCount(count);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                    spawnModalCount === count
                      ? 'bg-amber-500 text-slate-950 shadow-[0_0_10px_rgba(245,158,11,0.5)]'
                      : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {count}x
                </button>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                soundManager.playClick();
                setSpawnModalBrainrot(null);
              }}
              className="flex-1 py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs uppercase transition-all cursor-pointer"
            >
              ✕ Cancelar
            </button>
            <button
              type="button"
              onClick={handleConfirmSpawnModal}
              className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-black text-xs uppercase tracking-wider transition-all cursor-pointer active:scale-95 shadow-[0_0_20px_rgba(245,158,11,0.5)] flex items-center justify-center gap-2"
            >
              <span>🚀</span>
              <span>SPAWNEAR ({spawnModalCount}x)</span>
            </button>
          </div>
        </div>
      </div>
    );
  };

  if (!isOpen) {
    if (view !== 'main') setView('main');
    return null;
  }

  const actualAdminTag = isAdminTagActive !== undefined ? isAdminTagActive : isAdminTag;
  const actualSpeed = currentSpeedMultiplier !== undefined ? currentSpeedMultiplier : speedMultiplier;
  const actualJump = currentJumpMultiplier !== undefined ? currentJumpMultiplier : jumpMultiplier;

  // Render the Brainrots list view
  if (view === 'brainrots') {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-in fade-in duration-200">
        <div className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-slate-900 border-2 border-sky-500/70 shadow-[0_0_60px_rgba(14,165,233,0.35)] rounded-3xl p-6 text-white flex flex-col select-none">
          <div className="flex items-center justify-between border-b border-sky-500/30 pb-4 mb-4 sticky top-0 bg-slate-900/95 backdrop-blur z-10 pt-2">
            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  soundManager.playClick();
                  setView('main');
                }}
                className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-all cursor-pointer font-bold text-sky-300"
              >
                ←
              </button>
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-sky-400 flex items-center gap-2">
                  <span>🌀 TODOS LOS BRAINROTS</span>
                  <span className="text-xs bg-sky-500/20 text-sky-300 px-2.5 py-0.5 rounded-full border border-sky-400/40">
                    {filteredBrainrots.length} DISPONIBLES
                  </span>
                </h2>
                <p className="text-xs text-slate-300">
                  Haz clic en cualquier brainrot para spawnearlo directamente en la cinta roja
                </p>
              </div>
            </div>
            <button
              onClick={() => {
                soundManager.playClick();
                onClose();
              }}
              className="w-10 h-10 rounded-xl bg-red-500/20 hover:bg-red-500/40 text-red-400 flex items-center justify-center transition-all cursor-pointer font-bold"
            >
              ✕
            </button>
          </div>

          {/* Search bar & notification */}
          <div className="flex flex-col sm:flex-row gap-3 mb-4">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar brainrot por nombre o rareza (ej. 67, God, Secret)..."
              className="flex-1 bg-slate-950/80 border border-slate-700 focus:border-sky-400 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-400 outline-none transition-all"
            />
            {spawnNotice && (
              <div className="bg-emerald-600/90 text-white px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2 animate-in fade-in">
                <span>✨</span>
                <span>{spawnNotice}</span>
              </div>
            )}
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 max-h-[60vh] overflow-y-auto pr-1">
            {filteredBrainrots.map(([id, data]) => {
              const bId = id as BrainrotType;
              const icon = brainrotIcons[bId] || '🌀';
              return (
                <button
                  key={bId}
                  onClick={() => {
                    handleOpenSpawnModal(bId);
                  }}
                  className="p-3.5 rounded-2xl bg-slate-950/70 hover:bg-slate-800/90 border border-slate-700/80 hover:border-sky-400 transition-all text-left flex flex-col justify-between min-h-[120px] shadow-sm hover:shadow-[0_0_15px_rgba(14,165,233,0.25)] active:scale-95 cursor-pointer"
                >
                  <div>
                    <div className="flex items-center justify-between gap-1 mb-1.5">
                      <span className="text-2xl">{icon}</span>
                      <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-white/10 text-sky-300">
                        {data.rarity}
                      </span>
                    </div>
                    <div className="font-black text-xs sm:text-sm text-white line-clamp-2 leading-tight">
                      {data.name}
                    </div>
                  </div>
                  <div className="mt-2 pt-2 border-t border-white/5 flex items-center justify-between text-[11px]">
                    <span className="text-emerald-400 font-black">
                      {formatSimplifiedMoney(data.price)}
                    </span>
                    <span className="text-slate-400 text-[10px] font-medium">
                      +{data.incomePerSec}€/s
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
          {renderSpawnMutationModal()}
        </div>
      </div>
    );
  }

  return (
    <div
      id="admin-panel-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-in fade-in duration-200"
    >
      <div
        id="admin-panel-card"
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border-2 border-red-500/70 shadow-[0_0_60px_rgba(239,68,68,0.35)] rounded-3xl p-6 sm:p-8 text-white flex flex-col select-none"
      >
        {/* Top Header */}
        <div className="flex items-center justify-between border-b border-red-500/30 pb-4 mb-5">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-red-600 to-amber-500 flex items-center justify-center text-2xl shadow-lg border border-red-300">
              👑
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                  ADMIN PANEL
                </h2>
                <span className="bg-red-600/30 text-red-400 border border-red-500/50 text-[10px] font-black uppercase px-2 py-0.5 rounded-md tracking-wider">
                  Aaron / Xdeder3
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Panel de control exclusivo de desarrollador
              </p>
            </div>
          </div>

          <button
            id="close-admin-panel-btn"
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 active:scale-95 transition-all flex items-center justify-center text-slate-300 hover:text-white cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="space-y-6">
          {/* Section 1: Aparecer Brainrots */}
          <div className="bg-slate-950/70 border border-red-500/20 rounded-2xl p-4">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-lg">🌀</span>
              <h3 className="text-sm font-black text-white uppercase tracking-wider">
                Aparecer Brainrots en la Cinta
              </h3>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <button
                type="button"
                onClick={() => setView('brainrots')}
                className="col-span-2 sm:col-span-4 p-4 rounded-xl bg-sky-900 hover:bg-sky-800 border-2 border-sky-400 text-center transition-all active:scale-95 cursor-pointer shadow-[0_0_15px_rgba(14,165,233,0.3)] mb-2"
              >
                <div className="text-sm font-black text-white uppercase tracking-widest flex items-center justify-center gap-2">
                  <span>Abrir Lista Completa de Brainrots</span>
                  <span className="text-xl">👉</span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleOpenSpawnModal('coconut')}
                className="p-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-left transition-all active:scale-95 cursor-pointer"
              >
                <div className="text-xl mb-1">🥥</div>
                <div className="text-xs font-black text-white">Coconut</div>
                <div className="text-[10px] text-emerald-400 font-bold">Común (15€)</div>
              </button>

              <button
                type="button"
                onClick={() => handleOpenSpawnModal('six_seven')}
                className="p-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-sky-500/40 text-left transition-all active:scale-95 cursor-pointer"
              >
                <div className="text-xl mb-1">✨</div>
                <div className="text-xs font-black text-sky-300">67</div>
                <div className="text-[10px] text-sky-400 font-bold">Raro (67€)</div>
              </button>

              <button
                type="button"
                onClick={() => handleOpenSpawnModal('fishini_mechinini')}
                className="p-3 rounded-xl bg-gradient-to-br from-red-950 to-slate-900 hover:from-red-900 hover:to-slate-800 border border-red-500 text-left transition-all active:scale-95 cursor-pointer col-span-2 shadow-[0_0_15px_rgba(239,68,68,0.3)]"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xl">⚡</span>
                  <span className="bg-red-600 text-white font-black text-[9px] px-1.5 py-0.5 rounded">
                    1/1000 ETERNAL
                  </span>
                </div>
                <div className="text-xs font-black text-red-400">Fishini Mechinini</div>
                <div className="text-[10px] text-slate-300 font-bold">Generador Épico (1.000€)</div>
              </button>

              {/* El Toro Pistoloro (Absolute) */}
              <button
                type="button"
                onClick={() => handleOpenSpawnModal('el_toro_pistoloro')}
                className="p-3 rounded-xl bg-gradient-to-br from-emerald-950 via-slate-900 to-emerald-950 hover:from-emerald-900 hover:to-slate-800 border-2 border-emerald-500 text-left transition-all active:scale-95 cursor-pointer col-span-2 shadow-[0_0_20px_rgba(34,197,94,0.4)]"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xl">🤠🐂</span>
                  <span className="bg-emerald-500 text-slate-950 font-black text-[9px] px-1.5 py-0.5 rounded tracking-wider">
                    ABSOLUTE ($250M/s)
                  </span>
                </div>
                <div className="text-xs font-black text-emerald-400">El Toro Pistoloro</div>
                <div className="text-[10px] text-emerald-200/90 font-bold">Vaquero Mágico & Corcel ($1.1T)</div>
              </button>

              {/* Timer Octopusi (Absolute - $255M/s) */}
              <button
                type="button"
                onClick={() => handleOpenSpawnModal('timer_octopusi')}
                className="p-3 rounded-xl bg-gradient-to-br from-emerald-950 via-teal-950 to-slate-900 hover:from-emerald-900 hover:to-teal-900 border-2 border-emerald-400 text-left transition-all active:scale-95 cursor-pointer col-span-2 shadow-[0_0_20px_rgba(34,197,94,0.45)]"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xl">🐙⏰</span>
                  <span className="bg-emerald-500 text-slate-950 font-black text-[9px] px-1.5 py-0.5 rounded tracking-wider">
                    ABSOLUTE ($255M/s)
                  </span>
                </div>
                <div className="text-xs font-black text-emerald-300">Timer Octopusi</div>
                <div className="text-[10px] text-emerald-200/90 font-bold">Pulpo Reloj Cronómetro ($1.2T) (+$255M/s)</div>
              </button>

              {/* Jetzilla */}
              <button
                type="button"
                onClick={() => handleOpenSpawnModal('jetzilla')}
                className="p-3 rounded-xl bg-gradient-to-br from-red-950 to-slate-900 hover:from-red-900 hover:to-slate-800 border border-red-500 text-left transition-all active:scale-95 cursor-pointer col-span-2 shadow-[0_0_15px_rgba(239,68,68,0.3)]"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xl">✈️🤖</span>
                  <span className="bg-red-600 text-white font-black text-[9px] px-1.5 py-0.5 rounded">
                    ETERNAL ($165M/s)
                  </span>
                </div>
                <div className="text-xs font-black text-red-400">Jetzilla Transformer</div>
                <div className="text-[10px] text-slate-300 font-bold">Caza Supersónico ($19B)</div>
              </button>

              {/* New Brainrots */}
              <button
                type="button"
                onClick={() => handleOpenSpawnModal('lucky_block')}
                className="p-3 rounded-xl bg-gradient-to-br from-yellow-950 to-slate-900 hover:from-yellow-900 hover:to-slate-800 border border-yellow-500 text-left transition-all active:scale-95 cursor-pointer shadow-[0_0_15px_rgba(234,179,8,0.3)]"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xl">❓</span>
                  <span className="bg-yellow-500 text-slate-950 font-black text-[9px] px-1.5 py-0.5 rounded">
                    MÍTICO
                  </span>
                </div>
                <div className="text-xs font-black text-yellow-300">Lucky Block</div>
                <div className="text-[10px] text-yellow-500/90 font-bold">Espera 5m o abre (500€)</div>
              </button>

              <button
                type="button"
                onClick={() => handleOpenSpawnModal('tralalero_tralala')}
                className="p-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-sky-400 text-left transition-all active:scale-95 cursor-pointer"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xl">🦈</span>
                  <span className="bg-sky-500 text-slate-950 font-black text-[9px] px-1.5 py-0.5 rounded">
                    GOD (45%)
                  </span>
                </div>
                <div className="text-xs font-black text-sky-300">Tralalero Tralala</div>
                <div className="text-[10px] text-slate-300 font-bold">Tiburón con Zapatos (5.000€)</div>
              </button>

              <button
                type="button"
                onClick={() => handleOpenSpawnModal('cocofanto_elefanto')}
                className="p-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-purple-400 text-left transition-all active:scale-95 cursor-pointer"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xl">🐘</span>
                  <span className="bg-purple-500 text-white font-black text-[9px] px-1.5 py-0.5 rounded">
                    GOD (60%)
                  </span>
                </div>
                <div className="text-xs font-black text-purple-300">Cocofanto Elefanto</div>
                <div className="text-[10px] text-slate-300 font-bold">Elefante Coco Volador (3.500€)</div>
              </button>

              <button
                type="button"
                onClick={() => handleOpenSpawnModal('la_vaca_saturno')}
                className="p-3 rounded-xl bg-gradient-to-br from-pink-950 to-purple-950 hover:from-pink-900 hover:to-purple-900 border border-pink-500 text-left transition-all active:scale-95 cursor-pointer shadow-[0_0_15px_rgba(236,72,153,0.3)]"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xl">🪐</span>
                  <span className="bg-pink-600 text-white font-black text-[9px] px-1.5 py-0.5 rounded">
                    SECRET (25%)
                  </span>
                </div>
                <div className="text-xs font-black text-pink-300">La Vaca Saturno</div>
                <div className="text-[10px] text-pink-400/90 font-bold">Vaca Cósmica (10.000€)</div>
              </button>

              {/* Lirilì Larilà */}
              <button
                type="button"
                onClick={() => {
                  soundManager.playRareSpawnChime();
                  onSpawnBrainrot('liri_liri_larila');
                }}
                className="p-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-emerald-500 text-left transition-all active:scale-95 cursor-pointer"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xl">🐘</span>
                  <span className="bg-emerald-600 text-white font-black text-[9px] px-1.5 py-0.5 rounded">
                    COMÚN (2 cocos)
                  </span>
                </div>
                <div className="text-xs font-black text-emerald-300">Lirilì Larilà</div>
                <div className="text-[10px] text-slate-300 font-bold">Elefantito con Botas (150€)</div>
              </button>

              {/* Pipi Kiw */}
              <button
                type="button"
                onClick={() => handleOpenSpawnModal('pipi_kiw')}
                className="p-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-sky-400 text-left transition-all active:scale-95 cursor-pointer"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xl">🥝</span>
                  <span className="bg-sky-500 text-slate-950 font-black text-[9px] px-1.5 py-0.5 rounded">
                    RARO
                  </span>
                </div>
                <div className="text-xs font-black text-sky-300">Pipi Kiw</div>
                <div className="text-[10px] text-slate-300 font-bold">Kiwi Peludo (300€)</div>
              </button>

              {/* Capuchino Asasino */}
              <button
                type="button"
                onClick={() => handleOpenSpawnModal('capuchino_asasino')}
                className="p-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-purple-500 text-left transition-all active:scale-95 cursor-pointer"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xl">☕</span>
                  <span className="bg-purple-600 text-white font-black text-[9px] px-1.5 py-0.5 rounded">
                    ÉPICO (5m)
                  </span>
                </div>
                <div className="text-xs font-black text-purple-300">Capuchino Asasino</div>
                <div className="text-[10px] text-slate-300 font-bold">Ninja Café Katanas (1.200€)</div>
              </button>

              {/* Ballerina Capuchina */}
              <button
                type="button"
                onClick={() => handleOpenSpawnModal('ballerina_capuchina')}
                className="p-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-amber-500 text-left transition-all active:scale-95 cursor-pointer shadow-[0_0_12px_rgba(245,158,11,0.2)]"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xl">🩰</span>
                  <span className="bg-amber-500 text-slate-950 font-black text-[9px] px-1.5 py-0.5 rounded">
                    LEGENDARIO (10m)
                  </span>
                </div>
                <div className="text-xs font-black text-amber-300">Ballerina Capuchina</div>
                <div className="text-[10px] text-slate-300 font-bold">Bailarina Tutú Café (4.500€)</div>
              </button>

              {/* Mastodontico Telepidione */}
              <button
                type="button"
                onClick={() => handleOpenSpawnModal('mastodontico_telepidione')}
                className="p-3 rounded-xl bg-gradient-to-br from-pink-950 to-slate-900 hover:from-pink-900 hover:to-slate-800 border border-pink-500 text-left transition-all active:scale-95 cursor-pointer shadow-[0_0_15px_rgba(236,72,153,0.3)]"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xl">🦶</span>
                  <span className="bg-pink-600 text-white font-black text-[9px] px-1.5 py-0.5 rounded">
                    BRAINROT GOD (20m)
                  </span>
                </div>
                <div className="text-xs font-black text-pink-300">Mastodontico Telepidione</div>
                <div className="text-[10px] text-slate-300 font-bold">Pie Titánico + TV (25.000€)</div>
              </button>

              {/* Agarrini La Palini */}
              <button
                type="button"
                onClick={() => handleOpenSpawnModal('agarrini_la_palini')}
                className="p-3 rounded-xl bg-gradient-to-br from-pink-950 to-slate-900 hover:from-pink-900 hover:to-slate-800 border border-pink-500 text-left transition-all active:scale-95 cursor-pointer shadow-[0_0_15px_rgba(236,72,153,0.3)]"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xl">✋</span>
                  <span className="bg-pink-600 text-white font-black text-[9px] px-1.5 py-0.5 rounded">
                    BRAINROT GOD (20m)
                  </span>
                </div>
                <div className="text-xs font-black text-pink-300">Agarrini La Palini</div>
                <div className="text-[10px] text-slate-300 font-bold">Manos con Palas (30.000€)</div>
              </button>

              {/* Le Abrancinni Patatas */}
              <button
                type="button"
                onClick={() => handleOpenSpawnModal('le_abrancinni_patatas')}
                className="p-3 rounded-xl bg-gradient-to-br from-rose-950 to-amber-950 hover:from-rose-900 hover:to-amber-900 border border-rose-500 text-left transition-all active:scale-95 cursor-pointer col-span-2 shadow-[0_0_15px_rgba(244,63,94,0.3)]"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xl">🍟</span>
                  <span className="bg-rose-600 text-white font-black text-[9px] px-1.5 py-0.5 rounded">
                    MODDED
                  </span>
                </div>
                <div className="text-xs font-black text-rose-300">Le Abrancinni qe il come patatas fritinis</div>
                <div className="text-[10px] text-amber-300/90 font-bold">Niño con bolsa de patatas fritas (15.000€)</div>
              </button>

              {/* NUEVO: Gigalitraktos Spidorobos */}
              <button
                type="button"
                onClick={() => handleOpenSpawnModal('gigalitraktros_spidodobos')}
                className="p-3 rounded-xl bg-gradient-to-br from-purple-950 via-slate-900 to-indigo-950 hover:from-purple-900 hover:to-indigo-900 border-2 border-purple-500 text-left transition-all active:scale-95 cursor-pointer col-span-2 shadow-[0_0_20px_rgba(168,85,247,0.4)]"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xl">🚜🗿</span>
                  <span className="bg-purple-600 text-white font-black text-[9px] px-2 py-0.5 rounded-full uppercase tracking-wider">
                    ⚡ ETERNAL
                  </span>
                </div>
                <div className="text-xs font-black text-purple-300">Gigalitraktos Spidorobos</div>
                <div className="text-[10px] text-purple-200/90 font-bold">Cara Sigma Gigante, Ojos Luz Amarilla y Chasis Tembloroso (120B €) (+170M€/s)</div>
              </button>

              {/* NUEVO: Cannelloni Dragoni (GOAT - Voz Exclusiva) */}
              <button
                type="button"
                onClick={() => handleOpenSpawnModal('canneloni_dragoni')}
                className="p-3 rounded-xl bg-gradient-to-br from-sky-950 via-blue-950 to-amber-950 hover:from-sky-900 hover:to-amber-900 border-2 border-sky-400 text-left transition-all active:scale-95 cursor-pointer col-span-2 shadow-[0_0_25px_rgba(14,165,233,0.45)]"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xl">🐉🔥</span>
                  <span className="bg-sky-500 text-slate-950 font-black text-[9px] px-2 py-0.5 rounded-full uppercase tracking-wider">
                    💎 TIER GOAT (VOZ EXCLUSIVA)
                  </span>
                </div>
                <div className="text-xs font-black text-amber-300">Cannelloni Dragoni</div>
                <div className="text-[10px] text-sky-200/90 font-bold">Dragón Dorado con Voz Exclusiva y Alas en Vuelo ($500B) (+$500M/s)</div>
              </button>

              {/* NUEVO: La Superior Combinación (GOAT - $1.1B/s) */}
              <button
                type="button"
                onClick={() => handleOpenSpawnModal('la_superior_combinacion')}
                className="p-3 rounded-xl bg-gradient-to-br from-cyan-950 via-purple-950 to-amber-950 hover:from-cyan-900 hover:to-amber-900 border-2 border-yellow-400 text-left transition-all active:scale-95 cursor-pointer col-span-2 shadow-[0_0_25px_rgba(250,204,21,0.45)]"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xl">👑⚡</span>
                  <span className="bg-yellow-400 text-slate-950 font-black text-[9px] px-2 py-0.5 rounded-full uppercase tracking-wider">
                    👑 TIER GOAT SUPREMO ($1.1B/s)
                  </span>
                </div>
                <div className="text-xs font-black text-yellow-300">La Superior Combinación</div>
                <div className="text-[10px] text-cyan-200/90 font-bold">Fusión Suprema de todos los Brainrots Legendarios ($900B) (+$1.1B/s)</div>
              </button>

              {/* NUEVO: El Toro Pistoloro (ABSOLUTE - $250M/s - VERDE) */}
              <button
                type="button"
                onClick={() => handleOpenSpawnModal('el_toro_pistoloro')}
                className="p-3 rounded-xl bg-gradient-to-br from-emerald-950 via-slate-900 to-green-950 hover:from-emerald-900 hover:to-green-900 border-2 border-emerald-400 text-left transition-all active:scale-95 cursor-pointer col-span-2 shadow-[0_0_25px_rgba(52,211,153,0.45)]"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xl">🤠🐂</span>
                  <span className="bg-emerald-500 text-slate-950 font-black text-[9px] px-2 py-0.5 rounded-full uppercase tracking-wider">
                    🌟 ABSOLUTE ($250M/s)
                  </span>
                </div>
                <div className="text-xs font-black text-emerald-300">El Toro Pistoloro</div>
                <div className="text-[10px] text-emerald-200/90 font-bold">Vaquero Oscuro con Revólver montado en Caballo ($1.1T) (+$250M/s)</div>
              </button>

              {/* NUEVO: Timer Octopusi (ABSOLUTE - $255M/s - VERDE) */}
              <button
                type="button"
                onClick={() => handleOpenSpawnModal('timer_octopusi')}
                className="p-3 rounded-xl bg-gradient-to-br from-emerald-950 via-teal-950 to-green-950 hover:from-emerald-900 hover:to-teal-900 border-2 border-emerald-400 text-left transition-all active:scale-95 cursor-pointer col-span-2 shadow-[0_0_25px_rgba(52,211,153,0.45)]"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xl">🐙⏰</span>
                  <span className="bg-emerald-500 text-slate-950 font-black text-[9px] px-2 py-0.5 rounded-full uppercase tracking-wider">
                    🌟 ABSOLUTE ($255M/s)
                  </span>
                </div>
                <div className="text-xs font-black text-emerald-300">Timer Octopusi</div>
                <div className="text-[10px] text-emerald-200/90 font-bold">Pulpo Fusionado con Reloj Cronómetro ($1.2T) (+$255M/s)</div>
              </button>

              {/* NUEVO: Super Cannone (ETERNAL ALTO - $215M/s) */}
              <button
                type="button"
                onClick={() => handleOpenSpawnModal('super_cannone')}
                className="p-3 rounded-xl bg-gradient-to-br from-red-950 via-zinc-900 to-slate-950 hover:from-red-900 hover:to-zinc-800 border-2 border-red-500 text-left transition-all active:scale-95 cursor-pointer col-span-2 shadow-[0_0_24px_rgba(239,68,68,0.45)]"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xl">💣🔥</span>
                  <span className="bg-red-600 text-white font-black text-[9px] px-2 py-0.5 rounded-full uppercase tracking-wider">
                    ⚡ ETERNAL SUPREMO ($215M/s)
                  </span>
                </div>
                <div className="text-xs font-black text-red-300">Super Cannone</div>
                <div className="text-[10px] text-red-200/90 font-bold">Bestia Triple Blindada con Cañones de Bomba ($35B) (+$215M/s)</div>
              </button>

              {/* NUEVO: Vulkarion (ETERNAL - $200M/s) */}
              <button
                type="button"
                onClick={() => handleOpenSpawnModal('vulkarion')}
                className="p-3 rounded-xl bg-gradient-to-br from-red-950 via-orange-950 to-slate-900 hover:from-red-900 hover:to-orange-900 border-2 border-red-500 text-left transition-all active:scale-95 cursor-pointer shadow-[0_0_20px_rgba(239,68,68,0.4)]"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xl">🐉🔥</span>
                  <span className="bg-red-600 text-white font-black text-[9px] px-2 py-0.5 rounded-full uppercase tracking-wider">
                    ⚡ ETERNAL
                  </span>
                </div>
                <div className="text-xs font-black text-red-300">Vulkarion</div>
                <div className="text-[10px] text-red-200/90 font-bold">Dragón Tricéfalo Magmático que escupe fuego ($25B) (+$200M/s)</div>
              </button>

              {/* NUEVO: Wreckzilla (ETERNAL - $177M/s) */}
              <button
                type="button"
                onClick={() => handleOpenSpawnModal('wreckzilla')}
                className="p-3 rounded-xl bg-gradient-to-br from-yellow-950 via-amber-950 to-slate-900 hover:from-yellow-900 hover:to-amber-900 border-2 border-yellow-400 text-left transition-all active:scale-95 cursor-pointer shadow-[0_0_20px_rgba(250,204,21,0.4)]"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xl">🏗️💣</span>
                  <span className="bg-red-600 text-white font-black text-[9px] px-2 py-0.5 rounded-full uppercase tracking-wider">
                    ⚡ ETERNAL
                  </span>
                </div>
                <div className="text-xs font-black text-yellow-300">Wreckzilla</div>
                <div className="text-[10px] text-yellow-200/90 font-bold">Monster Bulldozer con 2 Bolas Demoledoras ($22B) (+$177M/s)</div>
              </button>

              {/* NUEVO: Jetzilla (ETERNAL - $165M/s) */}
              <button
                type="button"
                onClick={() => handleOpenSpawnModal('jetzilla')}
                className="p-3 rounded-xl bg-gradient-to-br from-lime-950 via-zinc-900 to-slate-950 hover:from-lime-900 hover:to-zinc-800 border-2 border-lime-400 text-left transition-all active:scale-95 cursor-pointer shadow-[0_0_20px_rgba(163,230,53,0.35)]"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xl">✈️🤖</span>
                  <span className="bg-red-600 text-white font-black text-[9px] px-2 py-0.5 rounded-full uppercase tracking-wider">
                    ⚡ ETERNAL
                  </span>
                </div>
                <div className="text-xs font-black text-lime-300">Jetzilla</div>
                <div className="text-[10px] text-lime-200/90 font-bold">Caza Supersónico Transformer ($19B) (+$165M/s)</div>
              </button>

              {/* NUEVO: Din Gori Gorgoni (ETERNAL - $95M/s) */}
              <button
                type="button"
                onClick={() => handleOpenSpawnModal('din_gori_gorgoni')}
                className="p-3 rounded-xl bg-gradient-to-br from-emerald-950 via-stone-900 to-slate-950 hover:from-emerald-900 hover:to-stone-800 border-2 border-lime-600 text-left transition-all active:scale-95 cursor-pointer shadow-[0_0_20px_rgba(101,163,13,0.4)]"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xl">🪖💥</span>
                  <span className="bg-red-600 text-white font-black text-[9px] px-2 py-0.5 rounded-full uppercase tracking-wider">
                    ⚡ ETERNAL
                  </span>
                </div>
                <div className="text-xs font-black text-lime-300">Din Gori Gorgoni</div>
                <div className="text-[10px] text-lime-200/90 font-bold">Gong Militar con Bazookas (1B€) (+$95M/s)</div>
              </button>

              {/* NUEVO: Sunculus Ferris (ETERNAL - $95M/s) */}
              <button
                type="button"
                onClick={() => handleOpenSpawnModal('sunculus_ferris')}
                className="p-3 rounded-xl bg-gradient-to-br from-red-950 via-amber-950 to-slate-900 hover:from-red-900 hover:to-amber-900 border-2 border-amber-400 text-left transition-all active:scale-95 cursor-pointer shadow-[0_0_20px_rgba(251,191,36,0.35)]"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xl">☀️🎡</span>
                  <span className="bg-red-600 text-white font-black text-[9px] px-2 py-0.5 rounded-full uppercase tracking-wider">
                    ⚡ ETERNAL
                  </span>
                </div>
                <div className="text-xs font-black text-amber-300">Sunculus Ferris</div>
                <div className="text-[10px] text-amber-200/90 font-bold">Coloso Solar con Noria ($55.1B) (+$95M/s)</div>
              </button>

              {/* NUEVO: DiggoBlock (ETERNAL - $87M/s) */}
              <button
                type="button"
                onClick={() => handleOpenSpawnModal('diggoblock')}
                className="p-3 rounded-xl bg-gradient-to-br from-yellow-950 via-zinc-900 to-slate-950 hover:from-yellow-900 hover:to-zinc-800 border-2 border-yellow-500 text-left transition-all active:scale-95 cursor-pointer shadow-[0_0_20px_rgba(234,179,8,0.35)]"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xl">🏗️🦾</span>
                  <span className="bg-red-600 text-white font-black text-[9px] px-2 py-0.5 rounded-full uppercase tracking-wider">
                    ⚡ ETERNAL
                  </span>
                </div>
                <div className="text-xs font-black text-yellow-300">DiggoBlock</div>
                <div className="text-[10px] text-yellow-200/90 font-bold">Mecha Excavadora Amarilla ($140B) (+$87M/s)</div>
              </button>

              {/* NUEVO: Tractoro Dinosauro (SECRET - $46M/s) */}
              <button
                type="button"
                onClick={() => handleOpenSpawnModal('tractoro_dinosauro')}
                className="p-3 rounded-xl bg-gradient-to-br from-purple-950 via-slate-900 to-amber-950 hover:from-purple-900 hover:to-amber-900 border-2 border-purple-400 text-left transition-all active:scale-95 cursor-pointer col-span-2 shadow-[0_0_20px_rgba(192,132,252,0.35)]"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xl">🦖🚜</span>
                  <span className="bg-purple-600 text-white font-black text-[9px] px-2 py-0.5 rounded-full uppercase tracking-wider">
                    🌌 SECRET
                  </span>
                </div>
                <div className="text-xs font-black text-amber-200">Tractoro Dinosauro</div>
                <div className="text-[10px] text-purple-200/90 font-bold">T-Rex Blanco y Dorado con Tractor de Ruedas Gigantes ($14.5B) (+$46M/s)</div>
              </button>

              {/* NUEVOS LUCKY BLOCKS */}
              <button
                type="button"
                onClick={() => handleOpenSpawnModal('lucky_block_mythic')}
                className="p-3 rounded-xl bg-gradient-to-br from-orange-950 to-slate-900 hover:from-orange-900 hover:to-slate-800 border border-orange-500 text-left transition-all active:scale-95 cursor-pointer shadow-[0_0_15px_rgba(249,115,22,0.3)]"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xl">🔥❓</span>
                  <span className="bg-orange-500 text-slate-950 font-black text-[9px] px-1.5 py-0.5 rounded">
                    MÍTICO
                  </span>
                </div>
                <div className="text-xs font-black text-orange-300">Lucky Block Mítico</div>
                <div className="text-[10px] text-orange-200/80 font-bold">Da Míticos (Tirilikalika, Rhino, Frigo, Antonioo)</div>
              </button>

              <button
                type="button"
                onClick={() => handleOpenSpawnModal('lucky_block_secret')}
                className="p-3 rounded-xl bg-gradient-to-br from-purple-950 to-slate-900 hover:from-purple-900 hover:to-slate-800 border border-purple-500 text-left transition-all active:scale-95 cursor-pointer shadow-[0_0_15px_rgba(168,85,247,0.3)]"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xl">🌌❓</span>
                  <span className="bg-purple-600 text-white font-black text-[9px] px-1.5 py-0.5 rounded">
                    SECRETO
                  </span>
                </div>
                <div className="text-xs font-black text-purple-300">Lucky Block Secreto</div>
                <div className="text-[10px] text-purple-200/80 font-bold">Da Secretos (67, Esok, La Vaca)</div>
              </button>

              <button
                type="button"
                onClick={() => handleOpenSpawnModal('lucky_block_eternal')}
                className="p-3 rounded-xl bg-gradient-to-br from-cyan-950 to-slate-900 hover:from-cyan-900 hover:to-slate-800 border border-cyan-400 text-left transition-all active:scale-95 cursor-pointer shadow-[0_0_15px_rgba(6,182,212,0.3)]"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xl">⚡❓</span>
                  <span className="bg-cyan-500 text-slate-950 font-black text-[9px] px-1.5 py-0.5 rounded">
                    ETERNAL
                  </span>
                </div>
                <div className="text-xs font-black text-cyan-300">Lucky Block Eternal</div>
                <div className="text-[10px] text-cyan-200/80 font-bold">000.000.001% (Fishini, Garbag, Gigalitraktros)</div>
              </button>

              <button
                type="button"
                onClick={() => handleOpenSpawnModal('lucky_block_admin')}
                className="p-3 rounded-xl bg-gradient-to-br from-red-950 to-slate-950 hover:from-red-900 hover:to-slate-900 border-2 border-red-500 text-left transition-all active:scale-95 cursor-pointer shadow-[0_0_20px_rgba(239,68,68,0.4)]"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xl">👑❓</span>
                  <span className="bg-red-600 text-white font-black text-[9px] px-1.5 py-0.5 rounded uppercase">
                    ADMIN
                  </span>
                </div>
                <div className="text-xs font-black text-red-300">Lucky Block ADMIN</div>
                <div className="text-[10px] text-amber-300/90 font-bold">Recompensa configurada por el Admin</div>
              </button>
            </div>
          </div>

          {/* Section 2: Poner Velocidad */}
          <div className="bg-slate-950/70 border border-sky-500/20 rounded-2xl p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="text-lg">⚡</span>
                <h3 className="text-sm font-black text-white uppercase tracking-wider">
                  Poner Velocidad de Personaje
                </h3>
              </div>
              <span className="text-xs font-black text-sky-400 bg-sky-500/10 border border-sky-400/30 px-2 py-0.5 rounded">
                Actual: {speedMultiplier}X
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {[
                { label: 'Normal', mult: 1.0 },
                { label: '2X Rápido', mult: 2.0 },
                { label: '4X Sonic', mult: 4.0 },
                { label: '8X Flash', mult: 8.0 },
              ].map((s) => (
                <button
                  key={s.mult}
                  type="button"
                  onClick={() => {
                    soundManager.playClick();
                    onSetSpeedMultiplier(s.mult);
                  }}
                  className={`py-2 px-1 rounded-xl text-xs font-black transition-all cursor-pointer ${
                    speedMultiplier === s.mult
                      ? 'bg-sky-500 text-slate-950 shadow-md scale-105'
                      : 'bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Section 3: Poner Salto */}
          <div className="bg-slate-950/70 border border-amber-500/20 rounded-2xl p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="text-lg">🦘</span>
                <h3 className="text-sm font-black text-white uppercase tracking-wider">
                  Poner Altura de Salto
                </h3>
              </div>
              <span className="text-xs font-black text-amber-400 bg-amber-500/10 border border-amber-400/30 px-2 py-0.5 rounded">
                Actual: {jumpMultiplier}X
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {[
                { label: 'Normal', mult: 1.0 },
                { label: '2X Salto', mult: 2.0 },
                { label: '3.5X Base', mult: 3.5 },
                { label: '6X Lunar', mult: 6.0 },
              ].map((j) => (
                <button
                  key={j.mult}
                  type="button"
                  onClick={() => {
                    soundManager.playClick();
                    onSetJumpMultiplier(j.mult);
                  }}
                  className={`py-2 px-1 rounded-xl text-xs font-black transition-all cursor-pointer ${
                    jumpMultiplier === j.mult
                      ? 'bg-amber-500 text-slate-950 shadow-md scale-105'
                      : 'bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300'
                  }`}
                >
                  {j.label}
                </button>
              ))}
            </div>
          </div>

          {/* Section 4: Poner ADMIN en el nombre */}
          <div className="bg-slate-950/70 border border-yellow-500/30 rounded-2xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-yellow-500/20 border border-yellow-400/40 flex items-center justify-center text-xl">
                🏷️
              </div>
              <div>
                <h3 className="text-sm font-black text-white">
                  Que en tu nombre ponga ADMIN
                </h3>
                <p className="text-xs text-yellow-300/80 mt-0.5">
                  Muestra <span className="font-bold text-white">👑 [ADMIN] {playerName}</span> con placa dorada 3D
                </p>
              </div>
            </div>

            <button
              id="toggle-admin-tag-btn"
              type="button"
              onClick={() => {
                soundManager.playCoin();
                onToggleAdminTag(!actualAdminTag);
              }}
              className={`px-4 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                actualAdminTag
                  ? 'bg-gradient-to-r from-amber-400 to-yellow-400 text-slate-950 shadow-[0_0_20px_rgba(251,191,36,0.6)]'
                  : 'bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-300'
              }`}
            >
              {actualAdminTag ? '👑 ADMIN ACTIVO' : 'ACTIVAR ADMIN'}
            </button>
          </div>

          {/* Section 4.5: Skin Única del Admin (Araña Roja 3D) */}
          <div className="bg-slate-950/70 border border-red-500/40 rounded-2xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-600/25 border border-red-500/50 flex items-center justify-center text-xl">
                🕷️
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-black text-white">
                    Skin Única Admin (Araña Roja)
                  </h3>
                  <span className="text-[10px] bg-red-600 text-white font-black px-1.5 py-0.5 rounded uppercase">
                    Exclusiva
                  </span>
                </div>
                <p className="text-xs text-red-300/80 mt-0.5">
                  Sombrero de copa rojo, auriculares DJ blancos, araña en la cara, collar cubano y katanas
                </p>
              </div>
            </div>

            {onToggleAdminSkin && (
              <button
                id="toggle-admin-skin-btn"
                type="button"
                onClick={() => {
                  soundManager.playCoin();
                  onToggleAdminSkin(!isAdminSkin);
                }}
                className={`px-4 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                  isAdminSkin
                    ? 'bg-gradient-to-r from-red-600 to-rose-500 text-white shadow-[0_0_20px_rgba(239,68,68,0.6)]'
                    : 'bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-300'
                }`}
              >
                {isAdminSkin ? '🕷️ SKIN PUESTA' : 'PONER SKIN'}
              </button>
            )}
          </div>

          {/* Section 5: Mi Saldo de Dinero (ADMIN ONLY) */}
          {/* User request: "quita lo de dar dinero a los jugadores. que solo le afecte al player (osea que el ADMIN pueda solo poner su cantidad de dinero solo para el)" */}
          {/* User request: "y en los mensajes no ponga tantos detalles." */}
          <div className="bg-slate-950/70 border-2 border-emerald-500/40 rounded-2xl p-4 shadow-[0_0_20px_rgba(16,185,129,0.2)]">
            <div className="flex items-center justify-between mb-3 border-b border-white/10 pb-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-xl">
                  💰
                </div>
                <div>
                  <h3 className="text-sm font-black text-white uppercase tracking-wider">
                    Mi Saldo de Dinero (Admin)
                  </h3>
                  <p className="text-xs text-slate-300">
                    Establece tu propia cantidad de dinero directamente
                  </p>
                </div>
              </div>
              <div className="bg-emerald-950/80 border border-emerald-400/50 rounded-xl px-3 py-1 text-right">
                <span className="text-[10px] text-emerald-400 block font-bold uppercase">Mi Saldo Actual</span>
                <span className="text-xs font-black text-white">{formatSimplifiedMoney(currentMoney)}</span>
              </div>
            </div>

            {/* Custom Amount Input & Action Buttons */}
            <div className="mb-3">
              <label className="text-[11px] font-bold text-slate-300 mb-1 block">
                Introduce tu saldo deseado (ej: 500000, 10M, 1B, 5T, 1Qi):
              </label>
              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  value={customMoneyAmount}
                  onChange={(e) => setCustomMoneyAmount(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      const parsed = parseMoneyValue(customMoneyAmount);
                      if (onSetMoney) {
                        onSetMoney(parsed, `👑 Saldo: ${formatSimplifiedMoney(parsed)}`);
                      } else {
                        onAddMoney(parsed - currentMoney, `👑 Saldo: ${formatSimplifiedMoney(parsed)}`);
                      }
                      soundManager.playCoin();
                    }
                  }}
                  placeholder="Introduce cantidad (ej: 10M, 500000)..."
                  className="flex-1 min-w-[180px] bg-slate-900 border border-slate-700 focus:border-emerald-400 rounded-xl px-3 py-2 text-sm text-white font-mono outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    const parsed = parseMoneyValue(customMoneyAmount);
                    soundManager.playCoin();
                    if (onSetMoney) {
                      onSetMoney(parsed, `👑 Saldo: ${formatSimplifiedMoney(parsed)}`);
                    } else {
                      onAddMoney(parsed - currentMoney, `👑 Saldo: ${formatSimplifiedMoney(parsed)}`);
                    }
                  }}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 hover:from-amber-300 hover:to-yellow-400 active:scale-95 text-slate-950 font-black text-xs transition-all cursor-pointer shadow-md flex items-center gap-1.5"
                >
                  <span>⚡</span>
                  <span>ESTABLECER MI SALDO</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const parsed = parseMoneyValue(customMoneyAmount);
                    if (parsed <= 0) return;
                    soundManager.playCoin();
                    onAddMoney(parsed, `👑 +${formatSimplifiedMoney(parsed)}`);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 active:scale-95 text-slate-950 font-black text-xs transition-all cursor-pointer shadow-md flex items-center gap-1.5"
                >
                  <span>➕</span>
                  <span>AÑADIR</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const parsed = parseMoneyValue(customMoneyAmount);
                    if (parsed <= 0) return;
                    soundManager.playClick();
                    onAddMoney(-parsed, `👑 -${formatSimplifiedMoney(parsed)}`);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 active:scale-95 text-white font-black text-xs transition-all cursor-pointer shadow-md flex items-center gap-1.5"
                >
                  <span>➖</span>
                  <span>QUITAR</span>
                </button>
              </div>
            </div>

            {/* Quick Presets for Setting Direct Balance */}
            <div>
              <span className="text-[10px] font-black text-emerald-400 uppercase tracking-wider block mb-1">
                Atajos Rápidos de Saldo (Poner directamente):
              </span>
              <div className="grid grid-cols-3 sm:grid-cols-7 gap-1.5">
                {[
                  { label: '50 Mil', val: 50_000 },
                  { label: '10 Millones', val: 10_000_000 },
                  { label: '1 Billón', val: 1_000_000_000 },
                  { label: '100 Billones', val: 100_000_000_000 },
                  { label: '5 Trillones', val: 5_000_000_000_000 },
                  { label: '1 Quintillón', val: 1_000_000_000_000_000_000 },
                  { label: 'Vaciar a 0 €', val: 0 },
                ].map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => {
                      if (item.val === 0) {
                        soundManager.playClick();
                      } else {
                        soundManager.playCoin();
                      }
                      if (onSetMoney) {
                        onSetMoney(item.val, `👑 Saldo: ${formatSimplifiedMoney(item.val)}`);
                      } else {
                        onAddMoney(item.val - currentMoney, `👑 Saldo: ${formatSimplifiedMoney(item.val)}`);
                      }
                    }}
                    className={`py-1.5 px-1 rounded-lg border text-[11px] font-black transition-all active:scale-95 cursor-pointer text-center ${
                      item.val === 0
                        ? 'bg-rose-950/80 hover:bg-rose-900 border-rose-500/50 text-rose-300'
                        : 'bg-emerald-950/80 hover:bg-emerald-900 border-emerald-500/50 text-emerald-300'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Section 5.5: ACTIVADOR DE OLAS (ADMIN) */}
          {/* User request: "las olas... cada ciertos minutos,hay 1 minuto de olas...
              puedes activar olas por los minutos que quieras en el admin panel.
              Ola normal. (+ 5% de generacion)
              Ola zombie ( + 7.4 de generacion) es de color verde.
              Ola galactica (+ 8.2 de generacion) es de el espacio." */}
          <div className="bg-slate-950/70 border-2 border-sky-500/50 rounded-2xl p-4 shadow-[0_0_20px_rgba(14,165,233,0.25)]">
            <div className="flex items-center justify-between mb-3 border-b border-white/10 pb-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-sky-500/20 border border-sky-400/40 flex items-center justify-center text-xl">
                  🌊
                </div>
                <div>
                  <h3 className="text-sm font-black text-white uppercase tracking-wider">
                    Activador de Olas (Admin)
                  </h3>
                  <p className="text-xs text-sky-200/80">
                    Genera tsunamis en la franja roja que mutan y mejoran brainrots
                  </p>
                </div>
              </div>
              <div className="bg-sky-950/80 border border-sky-400/50 rounded-xl px-3 py-1 text-right">
                <span className="text-[10px] text-sky-400 block font-bold uppercase">Estado</span>
                <span className="text-xs font-black text-white">
                  {isWaveActive ? `🌊 Activo (${Math.ceil(waveTimeRemaining)}s)` : '💤 En espera'}
                </span>
              </div>
            </div>

            {/* Timed wave event activation */}
            <div className="mb-3">
              <label className="text-[11px] font-bold text-slate-300 mb-1 block">
                Activar Evento de Olas Continuas por los Minutos que Quieras:
              </label>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2">
                  <input
                    type="number"
                    min={1}
                    max={60}
                    value={customWaveMinutes}
                    onChange={(e) => setCustomWaveMinutes(Math.max(1, parseInt(e.target.value, 10) || 1))}
                    className="w-16 bg-transparent text-sm text-white font-mono font-bold outline-none text-center"
                  />
                  <span className="text-xs text-slate-400 font-bold">min</span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const sec = Math.max(1, customWaveMinutes) * 60;
                    onStartWaveEvent?.(sec);
                    soundManager.playCelebration();
                  }}
                  className="flex-1 py-2 px-4 rounded-xl bg-gradient-to-r from-sky-500 via-cyan-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 active:scale-95 text-slate-950 font-black text-xs transition-all cursor-pointer shadow-lg flex items-center justify-center gap-2"
                >
                  <span>🌊</span>
                  <span>ACTIVAR OLAS POR {customWaveMinutes} MIN</span>
                </button>

                {onStopWaveEvent && (
                  <button
                    type="button"
                    onClick={() => {
                      onStopWaveEvent();
                      soundManager.playClick();
                    }}
                    className="py-2 px-3 rounded-xl bg-rose-600 hover:bg-rose-500 active:scale-95 text-white font-black text-xs transition-all cursor-pointer shadow-lg"
                  >
                    🛑 PARAR
                  </button>
                )}
              </div>
            </div>

            {/* Launch individual wave immediately */}
            <div>
              <span className="text-[10px] font-black text-sky-300 uppercase tracking-wider block mb-1">
                Lanzar Ola Individual Inmediata:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onSpawnWave?.('normal');
                    soundManager.playRareSpawnChime();
                  }}
                  className="p-2.5 rounded-xl bg-gradient-to-br from-sky-900/90 to-blue-950 border border-sky-400/60 hover:border-sky-300 text-left transition-all active:scale-95 cursor-pointer shadow"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-black text-sky-300">🌊 Ola Normal</span>
                    <span className="text-[10px] font-black bg-sky-500/20 text-sky-200 px-1.5 py-0.5 rounded border border-sky-400/40">
                      +5%
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-300">Agua azul + emoji de ola azul 🌊</p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onSpawnWave?.('zombie');
                    soundManager.playRareSpawnChime();
                  }}
                  className="p-2.5 rounded-xl bg-gradient-to-br from-emerald-950 to-green-950 border border-emerald-500/60 hover:border-emerald-300 text-left transition-all active:scale-95 cursor-pointer shadow"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-black text-emerald-300">🧟 Ola Zombie</span>
                    <span className="text-[10px] font-black bg-emerald-500/20 text-emerald-200 px-1.5 py-0.5 rounded border border-emerald-400/40">
                      +7.4%
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-300">Verde radiactiva + emoji zombie 🧟</p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onSpawnWave?.('galactica');
                    soundManager.playRareSpawnChime();
                  }}
                  className="p-2.5 rounded-xl bg-gradient-to-br from-purple-950 to-indigo-950 border border-purple-500/60 hover:border-purple-300 text-left transition-all active:scale-95 cursor-pointer shadow"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-black text-purple-300">🌌 Ola Galáctica</span>
                    <span className="text-[10px] font-black bg-purple-500/20 text-purple-200 px-1.5 py-0.5 rounded border border-purple-400/40">
                      +8.2%
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-300">Violeta estelar del espacio 🌌</p>
                </button>
              </div>
            </div>
          </div>

          {/* Section 5.6: EVENTO DE QUESO ("CHESSE EVENT" - 20 MIN) */}
          <div className="bg-slate-950/70 border-2 border-amber-500/60 rounded-2xl p-4 shadow-[0_0_25px_rgba(245,158,11,0.3)]">
            <div className="flex items-center justify-between mb-3 border-b border-white/10 pb-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/50 flex items-center justify-center text-xl animate-pulse">
                  🧀
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-black text-white uppercase tracking-wider">
                      Chesse Event (Evento de Queso)
                    </h3>
                    <span className="text-[10px] bg-amber-500 text-slate-950 font-black px-1.5 py-0.5 rounded uppercase">
                      20 Minutos
                    </span>
                  </div>
                  <p className="text-xs text-amber-200/80">
                    Suelo de queso con agujeros, niebla dorada, cuñas gigantes de queso y 70% de mutación de queso
                  </p>
                </div>
              </div>
              <div className="bg-amber-950/80 border border-amber-400/50 rounded-xl px-3 py-1 text-right">
                <span className="text-[10px] text-amber-400 block font-bold uppercase">Estado</span>
                <span className="text-xs font-black text-white">
                  {isCheeseEventActive
                    ? `🧀 Activo (${Math.floor(cheeseEventTimeRemaining / 60)}:${Math.floor(cheeseEventTimeRemaining % 60).toString().padStart(2, '0')})`
                    : '💤 En espera'}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  soundManager.playCelebration();
                  onStartCheeseEvent?.(1200); // 20 minutes = 1200s
                }}
                className={`flex-1 min-w-[200px] py-2.5 px-4 rounded-xl font-black text-xs transition-all active:scale-95 cursor-pointer shadow-lg flex items-center justify-center gap-2 ${
                  isCheeseEventActive
                    ? 'bg-amber-500/30 border border-amber-400/50 text-amber-300 hover:bg-amber-500/40'
                    : 'bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 hover:from-amber-400 hover:to-yellow-300 text-slate-950 shadow-[0_0_20px_rgba(245,158,11,0.5)]'
                }`}
              >
                <span className="text-base">🧀</span>
                <span>{isCheeseEventActive ? 'REINICIAR CHESSE EVENT (20 MIN)' : 'ACTIVAR CHESSE EVENT (20 MIN)'}</span>
              </button>

              {isCheeseEventActive && onStopCheeseEvent && (
                <button
                  type="button"
                  onClick={() => {
                    soundManager.playClick();
                    onStopCheeseEvent();
                  }}
                  className="py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 active:scale-95 text-white font-black text-xs transition-all cursor-pointer shadow-lg flex items-center gap-1.5"
                >
                  <span>🛑</span>
                  <span>DETENER EVENTO</span>
                </button>
              )}
            </div>
          </div>

          {/* Section 5.7: MUTACIONES Y EFECTOS PARA BRAINROTS */}
          <div className="bg-slate-950/70 border-2 border-purple-500/50 rounded-2xl p-4 shadow-[0_0_25px_rgba(168,85,247,0.25)]">
            <div className="flex items-center justify-between mb-3 border-b border-white/10 pb-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-500/20 border border-purple-400/40 flex items-center justify-center text-xl">
                  🧬
                </div>
                <div>
                  <h3 className="text-sm font-black text-white uppercase tracking-wider">
                    Mutaciones y Efectos para Brainrots
                  </h3>
                  <p className="text-xs text-purple-200/80">
                    Selecciona cualquier brainrot (en tu base o en la cinta) y aplícale una mutación o efecto visual
                  </p>
                </div>
              </div>
            </div>

            {/* Notification alert */}
            {mutationNotice && (
              <div className="mb-3 p-2.5 rounded-xl bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-xs font-black flex items-center gap-2 animate-in fade-in">
                <span>✨</span>
                <span>{mutationNotice}</span>
              </div>
            )}

            {/* Step 1: Select Target Category */}
            <div className="mb-3">
              <label className="text-[11px] font-bold text-slate-300 mb-1.5 block">
                1. ¿A quién quieres aplicar la mutación?
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setMutationTargetCategory('pedestal')}
                  className={`py-2 px-2 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    mutationTargetCategory === 'pedestal'
                      ? 'bg-purple-600 text-white shadow-md border border-purple-300'
                      : 'bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300'
                  }`}
                >
                  <span>🏛️</span>
                  <span>En Mi Base ({basePedestals.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMutationTargetCategory('conveyor')}
                  className={`py-2 px-2 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    mutationTargetCategory === 'conveyor'
                      ? 'bg-purple-600 text-white shadow-md border border-purple-300'
                      : 'bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300'
                  }`}
                >
                  <span>🚶</span>
                  <span>En la Cinta ({conveyorBrainrots.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMutationTargetCategory('spawn')}
                  className={`py-2 px-2 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    mutationTargetCategory === 'spawn'
                      ? 'bg-purple-600 text-white shadow-md border border-purple-300'
                      : 'bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300'
                  }`}
                >
                  <span>⚡</span>
                  <span>Próximos Spawns</span>
                </button>
              </div>
            </div>

            {/* Target Item Dropdown */}
            {mutationTargetCategory === 'pedestal' && (
              <div className="mb-3">
                <label className="text-[11px] font-bold text-slate-300 mb-1 block">
                  Selecciona el Pedestal de tu Base:
                </label>
                {basePedestals.length === 0 ? (
                  <p className="text-xs text-amber-300/80 italic p-2 bg-slate-900 rounded-xl border border-slate-800">
                    No tienes brainrots colocados en los pedestales de tu base todavía.
                  </p>
                ) : (
                  <select
                    value={selectedPedestalIndex}
                    onChange={(e) => setSelectedPedestalIndex(parseInt(e.target.value, 10))}
                    className="w-full bg-slate-900 border border-purple-500/50 focus:border-purple-400 rounded-xl px-3 py-2 text-xs text-white outline-none cursor-pointer font-bold"
                  >
                    {basePedestals.map((p) => (
                      <option key={p.index} value={p.index} className="bg-slate-900 text-white">
                        Pedestal #{p.index + 1}: {p.name} {p.mutation ? `[${p.mutation.emoji} ${p.mutation.label}]` : '(Sin mutación)'}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            )}

            {mutationTargetCategory === 'conveyor' && (
              <div className="mb-3">
                <label className="text-[11px] font-bold text-slate-300 mb-1 block">
                  Selecciona el Brainrot activo en la cinta transportadora:
                </label>
                {conveyorBrainrots.length === 0 ? (
                  <p className="text-xs text-amber-300/80 italic p-2 bg-slate-900 rounded-xl border border-slate-800">
                    No hay brainrots caminando por la cinta en este instante.
                  </p>
                ) : (
                  <select
                    value={selectedConveyorId}
                    onChange={(e) => setSelectedConveyorId(e.target.value)}
                    className="w-full bg-slate-900 border border-purple-500/50 focus:border-purple-400 rounded-xl px-3 py-2 text-xs text-white outline-none cursor-pointer font-bold"
                  >
                    <option value="">-- Elige un brainrot de la cinta --</option>
                    {conveyorBrainrots.map((c) => (
                      <option key={c.id} value={c.id} className="bg-slate-900 text-white">
                        {c.name} {c.mutation ? `[${c.mutation.emoji} ${c.mutation.label}]` : ''}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            )}

            {mutationTargetCategory === 'spawn' && (
              <div className="mb-3 p-2 bg-slate-900/80 rounded-xl border border-purple-500/30 text-xs text-purple-200">
                ⚡ Todos los brainrots que nazcan en la cueva tendrán la mutación seleccionada garantizada.
              </div>
            )}

            {/* Step 2: Choose Mutation */}
            <div className="mb-3">
              <label className="text-[11px] font-bold text-slate-300 mb-1.5 block">
                2. Selecciona la Mutación o Efecto:
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {[
                  { id: 'cheese', name: 'Queso', emoji: '🧀', desc: 'Amarillo cheddar + bits flotantes', color: 'border-yellow-400 text-yellow-300' },
                  { id: 'gold', name: 'Dorado', emoji: '✨', desc: 'Oro brillante (+300% Cash)', color: 'border-amber-400 text-amber-300' },
                  { id: 'rainbow', name: 'Arcoíris', emoji: '🌈', desc: 'Neón multicolor (+400% Cash)', color: 'border-pink-400 text-pink-300' },
                  { id: 'galactica', name: 'Galáctico', emoji: '🌌', desc: 'Púrpura estelar (+300% Cash)', color: 'border-purple-400 text-purple-300' },
                  { id: 'frost', name: 'Congelado', emoji: '❄️', desc: 'Hielo ártico (+100% Cash)', color: 'border-cyan-400 text-cyan-300' },
                  { id: 'magma', name: 'Magma', emoji: '🔥', desc: 'Rojo ardiente (+150% Cash)', color: 'border-red-400 text-red-300' },
                  { id: 'zombie', name: 'Zombie', emoji: '🧟', desc: 'Verde tóxico (+50% Cash)', color: 'border-emerald-400 text-emerald-300' },
                  { id: 'normal', name: 'Ola Marina', emoji: '🌊', desc: 'Azul acuático (+20% Cash)', color: 'border-blue-400 text-blue-300' },
                  { id: 'none', name: 'Quitar Mutación', emoji: '❌', desc: 'Restaurar normal', color: 'border-slate-500 text-slate-300' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setChosenMutation(m.id as WaveMutationType | 'none')}
                    className={`p-2.5 rounded-xl border text-left transition-all active:scale-95 cursor-pointer ${
                      chosenMutation === m.id
                        ? 'bg-purple-900/70 border-white shadow-[0_0_15px_rgba(168,85,247,0.5)] ring-2 ring-purple-400'
                        : `bg-slate-900/90 hover:bg-slate-800 ${m.color}`
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-black text-xs">
                      <span>{m.emoji}</span>
                      <span>{m.name}</span>
                    </div>
                    <p className="text-[10px] text-slate-400 font-normal mt-0.5">{m.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Apply Button */}
            <button
              type="button"
              onClick={() => {
                const mut = chosenMutation === 'none' ? null : chosenMutation;
                let targetId: string | number = selectedPedestalIndex;
                if (mutationTargetCategory === 'conveyor') {
                  if (!selectedConveyorId && conveyorBrainrots.length > 0) {
                    targetId = conveyorBrainrots[0].id;
                  } else {
                    targetId = selectedConveyorId;
                  }
                } else if (mutationTargetCategory === 'spawn') {
                  targetId = 'spawn';
                }

                if (mutationTargetCategory === 'conveyor' && !targetId) {
                  setMutationNotice('⚠️ Selecciona un brainrot de la cinta primero');
                  return;
                }

                if (onApplyMutation) {
                  onApplyMutation(mutationTargetCategory, targetId, mut);
                  soundManager.playCelebration();
                  setMutationNotice(
                    `✨ Mutación [${chosenMutation.toUpperCase()}] aplicada con éxito`
                  );
                  setTimeout(() => setMutationNotice(null), 3500);
                }
              }}
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-purple-500 via-pink-500 to-indigo-500 hover:from-purple-400 hover:to-indigo-400 active:scale-95 text-white font-black text-xs transition-all cursor-pointer shadow-lg flex items-center justify-center gap-2"
            >
              <span>🧬</span>
              <span>APLICAR MUTACIÓN / EFECTO AL BRAINROT</span>
            </button>
          </div>

          {/* Section 6: Crear Lucky Block Personalizado (Seleccionar Brainrot) */}
          {/* User request: "tambien añade que puedas crear un lucky block (puedas seleccionar el brainrot que salga)" */}
          <div className="bg-slate-950/70 border-2 border-yellow-500/40 rounded-2xl p-4 shadow-[0_0_20px_rgba(234,179,8,0.2)]">
            <div className="flex items-center gap-3 mb-3 border-b border-white/10 pb-2">
              <div className="w-10 h-10 rounded-xl bg-yellow-500/20 border border-yellow-400/40 flex items-center justify-center text-xl">
                🎁
              </div>
              <div>
                <h3 className="text-sm font-black text-white uppercase tracking-wider">
                  Crear Lucky Block Personalizado
                </h3>
                <p className="text-xs text-yellow-300/80">
                  Selecciona exactamente qué Brainrot saldrá cuando el jugador abra este Lucky Block
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 items-center">
              <div className="flex-1 w-full">
                <label className="text-[11px] font-bold text-slate-300 mb-1 block">
                  Recompensa que saldrá del Lucky Block:
                </label>
                <select
                  value={customLuckyDrop}
                  onChange={(e) => setCustomLuckyDrop(e.target.value as BrainrotType)}
                  className="w-full bg-slate-900 border border-yellow-500/50 focus:border-yellow-400 rounded-xl px-3 py-2.5 text-xs text-white outline-none cursor-pointer font-bold"
                >
                  {Object.entries(BRAINROT_TYPES)
                    .filter(([id]) => !id.startsWith('lucky_block'))
                    .map(([id, data]) => (
                      <option key={id} value={id} className="bg-slate-900 text-white py-1">
                        {brainrotIcons[id] || '🌀'} {data.name} — [{data.rarity}] (${formatSimplifiedMoney(data.price)})
                      </option>
                    ))}
                </select>
              </div>

              <div className="w-full sm:w-auto pt-0 sm:pt-5">
                <button
                  type="button"
                  onClick={() => {
                    soundManager.playRareSpawnChime();
                    onSpawnBrainrot('lucky_block', customLuckyDrop);
                    setSpawnNotice(`¡Lucky Block con [${BRAINROT_TYPES[customLuckyDrop]?.name}] spawneado!`);
                    setTimeout(() => setSpawnNotice(null), 3500);
                  }}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-yellow-500 to-amber-500 hover:from-yellow-400 hover:to-amber-400 active:scale-95 text-slate-950 font-black text-xs transition-all cursor-pointer shadow-lg flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <span>🎁</span>
                  <span>SPAWNEAR LUCKY BLOCK PERSONALIZADO</span>
                </button>
              </div>
            </div>
          </div>

          {/* Section 7: Configuración de Recompensa del Lucky Block ADMIN */}
          {/* User request: "y el ADMIN (cuesta mucho) pero solo el admin puede poner el brainrot del lucky block admin." */}
          <div className="bg-slate-950/70 border-2 border-red-500/50 rounded-2xl p-4 shadow-[0_0_20px_rgba(239,68,68,0.25)]">
            <div className="flex items-center gap-3 mb-3 border-b border-white/10 pb-2">
              <div className="w-10 h-10 rounded-xl bg-red-600/20 border border-red-500/50 flex items-center justify-center text-xl">
                👑
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-black text-white uppercase tracking-wider">
                    Recompensa del Lucky Block ADMIN de la Tienda
                  </h3>
                  <span className="text-[10px] bg-red-600 text-white font-black px-1.5 py-0.5 rounded uppercase">
                    Admin Only
                  </span>
                </div>
                <p className="text-xs text-red-300/80">
                  Solo el Admin tiene autorización para configurar qué Brainrot otorgará el Lucky Block Admin
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 items-center">
              <div className="flex-1 w-full">
                <label className="text-[11px] font-bold text-slate-300 mb-1 block">
                  Brainrot actual configurado para el Lucky Block ADMIN:
                </label>
                <select
                  value={selectedAdminLuckyReward}
                  onChange={(e) => setSelectedAdminLuckyReward(e.target.value as BrainrotType)}
                  className="w-full bg-slate-900 border border-red-500/50 focus:border-red-400 rounded-xl px-3 py-2.5 text-xs text-white outline-none cursor-pointer font-bold"
                >
                  {Object.entries(BRAINROT_TYPES)
                    .filter(([id]) => !id.startsWith('lucky_block'))
                    .map(([id, data]) => (
                      <option key={id} value={id} className="bg-slate-900 text-white py-1">
                        {brainrotIcons[id] || '🌀'} {data.name} — [{data.rarity}]
                      </option>
                    ))}
                </select>
              </div>

              <div className="w-full sm:w-auto pt-0 sm:pt-5">
                <button
                  type="button"
                  onClick={() => {
                    soundManager.playCelebration();
                    if (onSetAdminLuckyBlockReward) {
                      onSetAdminLuckyBlockReward(selectedAdminLuckyReward);
                    }
                    setSpawnNotice(`👑 Recompensa del Lucky Block Admin fijada a: ${BRAINROT_TYPES[selectedAdminLuckyReward]?.name}`);
                    setTimeout(() => setSpawnNotice(null), 3500);
                  }}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-red-600 via-rose-600 to-amber-500 hover:from-red-500 hover:to-amber-400 active:scale-95 text-white font-black text-xs transition-all cursor-pointer shadow-lg flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <span>👑</span>
                  <span>GUARDAR RECOMPENSA ADMIN</span>
                </button>
              </div>
            </div>
          </div>

          {/* Section 8: Máquina de Fusiones (Fuse Machine Admin Controls) */}
          {/* User request: "añade que en el admin panel,puedas quitar el tiempo o modificar el brainrot que salga" */}
          <div className="bg-slate-950/70 border-2 border-purple-500/60 rounded-2xl p-4 shadow-[0_0_25px_rgba(168,85,247,0.3)]">
            <div className="flex items-center justify-between mb-3 border-b border-white/10 pb-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-600/25 border border-purple-400/50 flex items-center justify-center text-xl">
                  🧪
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-black text-white uppercase tracking-wider">
                      Control de Máquina de Fusiones (Fuse Machine)
                    </h3>
                    <span className="text-[10px] bg-purple-600 text-white font-black px-1.5 py-0.5 rounded uppercase">
                      Admin
                    </span>
                  </div>
                  <p className="text-xs text-purple-300/80">
                    Quita los 15 minutos de espera o elige qué Brainrot saldrá de la Máquina de Fusiones
                  </p>
                </div>
              </div>

              <div className="bg-purple-950/80 border border-purple-400/50 rounded-xl px-3 py-1 text-right">
                <span className="text-[10px] text-purple-300 block font-bold uppercase">Estado Fusión</span>
                <span className="text-xs font-black text-white">
                  {fuseMachineState === 'fusing'
                    ? `🔥 ${Math.ceil(fuseTimeRemaining)}s`
                    : fuseMachineState === 'ready'
                    ? '✨ ¡LISTA!'
                    : '💤 Apagada'}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
              <div>
                <label className="text-[11px] font-bold text-slate-300 mb-1 block">
                  Modificar Brainrot que salga de la Máquina:
                </label>
                <select
                  value={fuseForcedOutcome || 'auto'}
                  onChange={(e) => {
                    const val = e.target.value;
                    const nextType = val === 'auto' ? null : (val as BrainrotType);
                    onSetFuseForcedOutcome?.(nextType);
                    soundManager.playClick();
                    setSpawnNotice(
                      nextType
                        ? `🧪 Fusión forzada a: ${BRAINROT_TYPES[nextType]?.name}`
                        : '🧪 Fusión en modo Automático (Probabilidades)'
                    );
                    setTimeout(() => setSpawnNotice(null), 3000);
                  }}
                  className="w-full bg-slate-900 border border-purple-500/60 focus:border-purple-400 rounded-xl px-3 py-2.5 text-xs text-white outline-none cursor-pointer font-bold"
                >
                  <option value="auto" className="bg-slate-900 text-yellow-300">
                    🎲 Automático (Job Sahur | Tractoro | Los Tractoritos | Los Gigalitraktros | Superior)
                  </option>
                  <optgroup label="🔥 Premios y Recetas de la Máquina de Fusiones" className="bg-slate-950 text-purple-300">
                    <option value="los_gigalitraktros" className="bg-slate-900 text-white">
                      🕷️🚜🕷️ Los Gigalitraktros (NUEVO x2 Gigalitr.) — [Eternal] ($200M/s)
                    </option>
                    <option value="los_tractoritos" className="bg-slate-900 text-white">
                      🦖🦖🦖 Los Tractoritos (NUEVO x2 Tractoros) — [Eternal] ($120M/s)
                    </option>
                    <option value="tractoro_dinosauro" className="bg-slate-900 text-white">
                      🦖🚜 Tractoro Dinosauro (Solo Máquina) — [Secret] ($46M/s)
                    </option>
                    <option value="job_job_job_sahur" className="bg-slate-900 text-white">
                      📄💼 Job Job Job Sahur — [Brainrot God] ($880K/s)
                    </option>
                    <option value="la_superior_combinacion" className="bg-slate-900 text-white">
                      👑⚡ La Superior Combinacion — [Eternal] ($1.1B/s)
                    </option>
                  </optgroup>
                  <optgroup label="🌀 Todos los demás Brainrots" className="bg-slate-950 text-sky-300">
                    {Object.entries(BRAINROT_TYPES)
                      .filter(
                        ([id]) =>
                          !id.startsWith('lucky_block') &&
                          id !== 'job_job_job_sahur' &&
                          id !== 'tractoro_dinosauro' &&
                          id !== 'los_gigalitraktros' &&
                          id !== 'los_tractoritos' &&
                          id !== 'la_superior_combinacion'
                      )
                      .map(([id, data]) => (
                        <option key={id} value={id} className="bg-slate-900 text-white">
                          {brainrotIcons[id] || '🌀'} {data.name} — [{data.rarity}]
                        </option>
                      ))}
                  </optgroup>
                </select>
              </div>

              <button
                type="button"
                onClick={() => {
                  soundManager.playCelebration();
                  onSkipFuseMachineTime?.();
                  setSpawnNotice('⚡ ¡Tiempo de la Máquina de Fusiones eliminado! ¡Lista para abrir con [E]!');
                  setTimeout(() => setSpawnNotice(null), 3500);
                }}
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-blue-600 via-sky-500 to-cyan-400 hover:from-blue-500 hover:to-cyan-300 active:scale-95 text-slate-950 font-black text-xs transition-all cursor-pointer shadow-lg flex items-center justify-center gap-2"
              >
                <span>⚡</span>
                <span>QUITAR TIEMPO DE ESPERA (TERMINAR 15M YA)</span>
              </button>
            </div>
          </div>

          {/* Section 9: LUCK BOOST (1X a 100X Máx.) - Exclusivo del Panel de Admin */}
          {/* User request:
              "-luck boost
               solo se puede activar desde el panel de admin
               que basicamente aumente la probabilidad de spanw de los brainrots en la cinta. que se pueda hasta x100 (max.)
               por ejemplo:
               5X luck boost... etc" */}
          <div className="bg-slate-950/70 border-2 border-emerald-500/60 rounded-2xl p-4 shadow-[0_0_25px_rgba(16,185,129,0.3)]">
            <div className="flex items-center justify-between mb-3 border-b border-white/10 pb-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/25 border border-emerald-400/50 flex items-center justify-center text-xl">
                  🍀
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-black text-white uppercase tracking-wider">
                      Luck Boost de la Cinta Roja (Máx. 100X)
                    </h3>
                    <span className="text-[10px] bg-emerald-600 text-white font-black px-1.5 py-0.5 rounded uppercase">
                      Admin Only
                    </span>
                  </div>
                  <p className="text-xs text-emerald-300/80">
                    Aumenta la probabilidad de spawn de Brainrots raros, Míticos, Secret y Eternal en la cinta (hasta 100X)
                  </p>
                </div>
              </div>

              <div className="bg-emerald-950/80 border border-emerald-400/60 rounded-xl px-3 py-1 text-right">
                <span className="text-[10px] text-emerald-300 block font-bold uppercase">Suerte Actual</span>
                <span className="text-sm font-black text-yellow-300">
                  🍀 {luckBoostMultiplier}X LUCK BOOST
                </span>
              </div>
            </div>

            {/* Quick Preset Luck Boost Buttons */}
            <div className="grid grid-cols-3 sm:grid-cols-7 gap-2 mb-3">
              {[1, 2, 5, 10, 25, 50, 100].map((mult) => {
                const isSelected = luckBoostMultiplier === mult;
                return (
                  <button
                    key={mult}
                    type="button"
                    onClick={() => {
                      soundManager.playCelebration();
                      setCustomLuckInput(mult);
                      onSetLuckBoostMultiplier?.(mult);
                      setSpawnNotice(
                        mult === 1
                          ? '🍀 Luck Boost desactivado (1X Normal)'
                          : `🍀 ¡${mult}X LUCK BOOST ACTIVADO en la cinta roja!`
                      );
                      setTimeout(() => setSpawnNotice(null), 3000);
                    }}
                    className={`py-2.5 px-2 rounded-xl font-black text-xs transition-all cursor-pointer active:scale-95 border ${
                      isSelected
                        ? 'bg-gradient-to-r from-emerald-400 via-lime-400 to-yellow-300 text-slate-950 border-white shadow-[0_0_20px_rgba(52,211,153,0.6)]'
                        : 'bg-slate-900 hover:bg-slate-800 text-emerald-300 border-emerald-500/40'
                    }`}
                  >
                    {mult === 1 ? '1X (Normal)' : `${mult}X LUCK`}
                  </button>
                );
              })}
            </div>

            {/* Custom Slider & Number Input (1 to 100X) */}
            <div className="flex flex-col sm:flex-row items-center gap-3 bg-slate-900/90 border border-emerald-500/30 rounded-xl p-3">
              <div className="flex-1 w-full">
                <div className="flex justify-between text-[11px] font-bold text-slate-300 mb-1">
                  <span>Ajustar Multiplicador Personalizado (1X - 100X):</span>
                  <span className="text-emerald-400 font-black">{customLuckInput}X Luck Boost</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={100}
                  value={customLuckInput}
                  onChange={(e) => {
                    const v = Math.max(1, Math.min(100, parseInt(e.target.value, 10) || 1));
                    setCustomLuckInput(v);
                  }}
                  className="w-full accent-emerald-400 cursor-pointer"
                />
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <div className="flex items-center bg-slate-950 border border-emerald-500/50 rounded-xl px-2.5 py-1.5">
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={customLuckInput}
                    onChange={(e) => {
                      const v = Math.max(1, Math.min(100, parseInt(e.target.value, 10) || 1));
                      setCustomLuckInput(v);
                    }}
                    className="w-12 bg-transparent text-sm text-white font-mono font-black outline-none text-center"
                  />
                  <span className="text-xs font-black text-emerald-400">X</span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const clamped = Math.max(1, Math.min(100, customLuckInput));
                    soundManager.playCelebration();
                    onSetLuckBoostMultiplier?.(clamped);
                    setSpawnNotice(`🍀 ¡${clamped}X LUCK BOOST ACTIVADO en la cinta roja!`);
                    setTimeout(() => setSpawnNotice(null), 3000);
                  }}
                  className="flex-1 sm:flex-initial px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg cursor-pointer active:scale-95 whitespace-nowrap"
                >
                  🍀 APLICAR {customLuckInput}X LUCK
                </button>
              </div>
            </div>
          </div>
        </div>
        {renderSpawnMutationModal()}
      </div>
    </div>
  );
};
