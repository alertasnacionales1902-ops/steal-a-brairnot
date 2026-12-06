import React, { useState } from 'react';
import { EmoteId, EmoteInfo } from '../types';
import { soundManager } from './AudioEffects';

export const EMOTE_LIST: EmoteInfo[] = [
  {
    id: 'take_the_l',
    name: 'Take The L',
    subtitle: 'Haz la L en la frente y salta',
    emoji: '🇱',
    color: '#8b5cf6', // Epic purple
  },
  {
    id: 'default_dance',
    name: 'Dance Moves',
    subtitle: 'El clásico baile de Fortnite',
    emoji: '🕺',
    color: '#3b82f6', // Rare blue
  },
  {
    id: 'orange_justice',
    name: 'Orange Justice',
    subtitle: '¡Gran ejercicio y puro ritmo!',
    emoji: '🍊',
    color: '#f97316', // Legendary orange
  },
  {
    id: 'floss',
    name: 'The Floss',
    subtitle: 'Brazos cruzados a toda velocidad',
    emoji: '🦷',
    color: '#06b6d4', // Cyan
  },
  {
    id: 'laugh_it_up',
    name: 'Laugh It Up',
    subtitle: 'Carcajada de burro imparable',
    emoji: '🤣',
    color: '#eab308', // Gold / Yellow
  },
];

interface EmoteWheelProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectEmote: (emoteId: EmoteId) => void;
  activeEmote: EmoteId | null;
}

export const EmoteWheel: React.FC<EmoteWheelProps> = ({
  isOpen,
  onClose,
  onSelectEmote,
  activeEmote,
}) => {
  const [hoveredEmote, setHoveredEmote] = useState<EmoteInfo | null>(null);

  if (!isOpen) return null;

  const totalEmotes = EMOTE_LIST.length;
  // Distribute items in a circle (radius ~ 130px)
  const radius = 135;

  const handleSelect = (emote: EmoteInfo) => {
    soundManager.playEmoteSelect();
    onSelectEmote(emote.id);
    onClose();
  };

  const currentHighlight = hoveredEmote || (activeEmote ? EMOTE_LIST.find(e => e.id === activeEmote) : EMOTE_LIST[0]);

  return (
    <div
      id="emote-wheel-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm select-none"
      onClick={onClose}
    >
      <div
        id="emote-wheel-modal"
        className="relative flex flex-col items-center justify-center"
        onClick={e => e.stopPropagation()}
      >
        {/* Outer Wheel Container */}
        <div className="relative w-[380px] h-[380px] flex items-center justify-center">
          {/* Subtle Outer Glow & Radial Guides */}
          <div
            className="absolute inset-4 rounded-full border border-white/15 bg-gradient-to-br from-slate-900/90 to-slate-950/90 shadow-2xl pointer-events-none"
            style={{
              boxShadow: currentHighlight
                ? `0 0 50px ${currentHighlight.color}33, inset 0 0 30px rgba(0,0,0,0.8)`
                : '0 0 40px rgba(0,0,0,0.6)',
            }}
          />

          {/* SVG Radial Web Dividers */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 380 380">
            <circle cx="190" cy="190" r="160" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="1.5" />
            <circle cx="190" cy="190" r="75" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" />
            {EMOTE_LIST.map((_, idx) => {
              const angleDeg = (idx * 360) / totalEmotes - 90 + 36;
              const rad = (angleDeg * Math.PI) / 180;
              const x1 = 190 + Math.cos(rad) * 75;
              const y1 = 190 + Math.sin(rad) * 75;
              const x2 = 190 + Math.cos(rad) * 160;
              const y2 = 190 + Math.sin(rad) * 160;
              return (
                <line
                  key={idx}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="rgba(255,255,255,0.12)"
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                />
              );
            })}
          </svg>

          {/* Emote Buttons distributed along circle */}
          {EMOTE_LIST.map((emote, idx) => {
            const angleDeg = (idx * 360) / totalEmotes - 90;
            const angleRad = (angleDeg * Math.PI) / 180;
            const x = Math.cos(angleRad) * radius;
            const y = Math.sin(angleRad) * radius;
            const isHovered = hoveredEmote?.id === emote.id;
            const isActive = activeEmote === emote.id;

            return (
              <button
                key={emote.id}
                id={`emote-btn-${emote.id}`}
                type="button"
                onMouseEnter={() => {
                  setHoveredEmote(emote);
                  soundManager.playEmoteOpen();
                }}
                onMouseLeave={() => setHoveredEmote(null)}
                onClick={() => handleSelect(emote)}
                className={`group absolute z-20 flex flex-col items-center justify-center w-20 h-20 rounded-2xl transition-all duration-200 cursor-pointer ${
                  isHovered
                    ? 'scale-115 -translate-y-1 shadow-2xl'
                    : isActive
                    ? 'scale-105 shadow-lg'
                    : 'scale-100 hover:scale-110 opacity-90 hover:opacity-100'
                }`}
                style={{
                  transform: `translate(${x}px, ${y}px) ${
                    isHovered ? 'scale(1.18)' : isActive ? 'scale(1.08)' : 'scale(1)'
                  }`,
                  backgroundColor: isHovered ? `${emote.color}35` : 'rgba(15, 23, 42, 0.85)',
                  borderWidth: '2px',
                  borderColor: isHovered ? emote.color : isActive ? '#38bdf8' : 'rgba(255, 255, 255, 0.15)',
                  boxShadow: isHovered
                    ? `0 10px 25px -5px ${emote.color}80, 0 0 15px ${emote.color}50`
                    : '0 4px 12px rgba(0,0,0,0.4)',
                }}
              >
                {/* Emoji / Graphic */}
                <span className="text-3xl filter drop-shadow-md select-none transition-transform duration-200 group-hover:scale-125">
                  {emote.emoji}
                </span>
                <span
                  className="text-[11px] font-bold tracking-tight mt-1 text-slate-200 truncate max-w-[72px]"
                  style={{ color: isHovered ? '#ffffff' : '#cbd5e1' }}
                >
                  {emote.name}
                </span>
              </button>
            );
          })}

          {/* Center Hub: Information & Preview of Hovered Emote */}
          <div
            id="emote-wheel-center-hub"
            className="z-10 flex flex-col items-center justify-center w-36 h-36 rounded-full bg-slate-900/95 border-2 transition-colors duration-200 shadow-xl px-2 text-center"
            style={{
              borderColor: currentHighlight?.color || '#64748b',
              boxShadow: currentHighlight
                ? `0 0 20px ${currentHighlight.color}40, inset 0 0 15px rgba(0,0,0,0.6)`
                : 'inset 0 0 15px rgba(0,0,0,0.6)',
            }}
          >
            {currentHighlight ? (
              <>
                <span className="text-3xl animate-bounce">{currentHighlight.emoji}</span>
                <span
                  className="font-extrabold text-xs uppercase tracking-wider mt-1 line-clamp-1"
                  style={{ color: currentHighlight.color }}
                >
                  {currentHighlight.name}
                </span>
                <span className="text-[10px] text-slate-400 leading-tight mt-0.5 line-clamp-2 px-1">
                  {currentHighlight.subtitle}
                </span>
              </>
            ) : (
              <>
                <span className="text-2xl">⚡</span>
                <span className="text-xs font-bold text-slate-300">EMOTES</span>
                <span className="text-[10px] text-slate-400">Elige un baile</span>
              </>
            )}
          </div>
        </div>

        {/* Footer Hint */}
        <div className="mt-4 flex items-center gap-2 bg-slate-900/90 border border-white/10 px-4 py-1.5 rounded-full text-xs text-slate-300 shadow-md">
          <kbd className="px-2 py-0.5 bg-slate-800 border border-slate-700 rounded text-[11px] font-mono font-bold text-amber-300">
            B
          </kbd>
          <span>Selecciona con clic o pulsa <b>ESC</b> para cerrar</span>
        </div>
      </div>
    </div>
  );
};
