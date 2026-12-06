import React from 'react';

export type ToolItemType = 'bat' | 'speed' | 'speed_jump' | 'aqua_slap' | 'magic_carpet' | null;

interface InventoryBarProps {
  activeItem: ToolItemType;
  onSelectItem: (item: ToolItemType) => void;
  hasSpeed?: boolean;
  hasSpeedJump?: boolean;
  hasAquaSlap?: boolean;
  hasMagicCarpet?: boolean;
}

export const InventoryBar: React.FC<InventoryBarProps> = ({
  activeItem,
  onSelectItem,
  hasSpeed = false,
  hasSpeedJump = false,
  hasAquaSlap = false,
  hasMagicCarpet = false,
}) => {
  const allItems: {
    id: ToolItemType;
    keyNum: number;
    title: string;
    sub: string;
    color: string;
    unlocked: boolean;
    icon: React.ReactNode;
  }[] = [
    {
      id: 'bat',
      keyNum: 1,
      title: 'Bate',
      sub: 'Derriba 3s',
      color: 'amber',
      unlocked: true, // Default equipped!
      icon: (
        <div className="relative flex items-center justify-center">
          <span className="text-2xl filter drop-shadow">🏏</span>
          <span className="absolute -bottom-1 -right-1 text-xs">⚾</span>
        </div>
      ),
    },
    {
      id: 'speed',
      keyNum: 2,
      title: 'Speed',
      sub: 'x1.8 Vel',
      color: 'cyan',
      unlocked: hasSpeed, // Must be bought in shop
      icon: (
        <div className="relative flex items-center justify-center">
          <span className="text-2xl filter drop-shadow">👟</span>
          <span className="absolute -top-1 -right-2 text-base animate-pulse">🪽</span>
        </div>
      ),
    },
    {
      id: 'speed_jump',
      keyNum: 3,
      title: 'SpeedJump',
      sub: 'Vel + Salto',
      color: 'fuchsia',
      unlocked: hasSpeedJump, // Must be bought in shop
      icon: (
        <div className="relative flex items-center justify-center">
          <span className="text-2xl filter drop-shadow">👟</span>
          <span className="absolute -top-1.5 -right-2.5 text-base text-yellow-300 animate-bounce">🪽</span>
          <span className="absolute -top-2 left-0 text-[10px] text-yellow-300">✨</span>
        </div>
      ),
    },
    {
      id: 'aqua_slap',
      keyNum: 4,
      title: 'Aqua Slap',
      sub: 'Derriba 5.5s + Ola',
      color: 'sky',
      unlocked: hasAquaSlap, // Exclusive Roulette Event item!
      icon: (
        <div className="relative flex items-center justify-center">
          <span className="text-2xl filter drop-shadow-[0_0_8px_rgba(56,189,248,0.9)]">🌊</span>
          <span className="absolute -top-1.5 -right-2 text-sm animate-bounce">🖐️</span>
          <span className="absolute -bottom-1 -left-1 text-[10px]">🫧</span>
        </div>
      ),
    },
    {
      id: 'magic_carpet',
      keyNum: 5,
      title: 'Alfombra',
      sub: '¡Volar 3D!',
      color: 'rainbow',
      unlocked: hasMagicCarpet,
      icon: (
        <div className="relative flex items-center justify-center">
          <span className="text-2xl filter drop-shadow-[0_0_8px_rgba(234,179,8,0.9)]">✨</span>
          <span className="absolute -top-1 -right-1 text-sm">🌈</span>
          <span className="absolute -bottom-1 -left-1 text-[11px]">🪄</span>
        </div>
      ),
    },
  ];

  // Only render items that are unlocked (Bat by default, Speed and SpeedJump only when bought)
  const items = allItems.filter((i) => i.unlocked);

  return (
    <div className="pointer-events-none flex items-center select-none">
      {/* Inventory slots dock */}
      <div className="flex items-center gap-2 p-1.5 bg-slate-950/85 backdrop-blur-md rounded-2xl border border-white/20 shadow-[0_8px_32px_rgba(0,0,0,0.6)] pointer-events-auto">
        {items.map((slot) => {
          const isActive = activeItem === slot.id;
          return (
            <button
              key={slot.keyNum}
              type="button"
              onClick={() => onSelectItem(isActive ? null : slot.id)}
              className={`relative flex flex-col items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-xl transition-all duration-150 cursor-pointer ${
                isActive
                  ? 'bg-gradient-to-b from-white/30 to-white/10 border-2 border-white shadow-[0_0_18px_rgba(255,255,255,0.7)] scale-105'
                  : 'bg-slate-900/90 hover:bg-slate-800/90 border border-white/20 text-slate-300 hover:border-white/40'
              }`}
            >
              {/* Hotkey number top-left */}
              <span className="absolute top-1 left-1.5 text-[10px] font-black text-white/80 font-mono">
                {slot.keyNum}
              </span>

              {/* Icon */}
              <div className="my-auto transition-transform group-hover:scale-110">
                {slot.icon}
              </div>

              {/* Title label */}
              <div className="flex flex-col items-center leading-none pb-1">
                <span
                  className={`text-[9px] sm:text-[10px] font-black tracking-wider uppercase ${
                    isActive ? 'text-white' : 'text-slate-300'
                  }`}
                >
                  {slot.title}
                </span>
              </div>

              {/* Active selection dot indicator */}
              {isActive && (
                <div className="absolute -bottom-1 w-2.5 h-1 bg-yellow-400 rounded-full shadow-[0_0_8px_#facc15]" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
