import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  ArrowUp,
  RotateCw,
  ShoppingBag,
  ShoppingCart,
  Coins,
  Zap,
  Footprints,
  Sparkles,
  Swords,
  Smartphone,
  KeyRound,
  Dices,
  ArrowLeftRight,
} from 'lucide-react';

interface TouchControlsProps {
  onMove: (dir: { x: number; z: number }) => void;
  onJump: () => void;
  isSprinting: boolean;
  onToggleSprint: () => void;
  onCameraRotate: (deltaYaw: number, deltaPitch: number) => void;
  onCameraZoom: (deltaZoom: number) => void;
  isNearCoconut?: boolean;
  isNearShop?: boolean;
  isNearPedestal?: boolean;
  isNearRoulette?: boolean;
  isNearCodeTerminal?: boolean;
  isNearFuseMachine?: boolean;
  isNearTradeMachine?: boolean;
  isNearSteal?: boolean;
  canSitBench?: boolean;
  onInteract?: () => void;
  onSwingBat?: () => void;
  onOpenEmotes?: () => void;
  isModalOpen?: boolean;
  isLandscape?: boolean;
  onToggleLandscape?: () => void;
  isMobileAssistVisible?: boolean;
  onToggleMobileAssist?: () => void;
  isFlyingCarpet?: boolean;
  onFlyAscend?: (active: boolean) => void;
  onFlyDescend?: (active: boolean) => void;
}

export const TouchControls: React.FC<TouchControlsProps> = ({
  onMove,
  onJump,
  isSprinting,
  onToggleSprint,
  onCameraRotate,
  onCameraZoom,
  isNearCoconut = false,
  isNearShop = false,
  isNearPedestal = false,
  isNearRoulette = false,
  isNearCodeTerminal = false,
  isNearFuseMachine = false,
  isNearTradeMachine = false,
  isNearSteal = false,
  canSitBench = false,
  onInteract,
  onSwingBat,
  onOpenEmotes,
  isModalOpen = false,
  isLandscape = false,
  onToggleLandscape,
  isMobileAssistVisible = true,
  onToggleMobileAssist,
  isFlyingCarpet = false,
  onFlyAscend,
  onFlyDescend,
}) => {
  // Joystick refs & states
  const joystickRef = useRef<HTMLDivElement>(null);
  const [knobPos, setKnobPos] = useState({ x: 0, y: 0 });
  const [isJoystickActive, setIsJoystickActive] = useState(false);
  const activeJoystickTouchIdRef = useRef<number | null>(null);

  // Camera swipe/drag refs ("mover la camara tocando la pantalla")
  const cameraTouchIdRef = useRef<number | null>(null);
  const pinchTouchIdRef = useRef<number | null>(null);
  const lastCameraPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const lastPinchDistRef = useRef<number>(0);

  // Also support touch-drag / pointer-drag anywhere on the canvas for hybrid touchscreens
  const isPointerDraggingCameraRef = useRef<boolean>(false);
  const lastPointerPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const maxRadius = isLandscape ? 42 : 48;

  // Smooth, responsive touch sensitivity for rotating the 3D camera by touching the screen
  const TOUCH_LOOK_SENSITIVITY_X = 0.0065;
  const TOUCH_LOOK_SENSITIVITY_Y = 0.0048;

  const updateJoystick = useCallback(
    (clientX: number, clientY: number) => {
      if (!joystickRef.current) return;
      const rect = joystickRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      const dx = clientX - centerX;
      const dy = clientY - centerY;
      const dist = Math.hypot(dx, dy);

      let normX = 0;
      let normY = 0;

      if (dist > 0) {
        const clampedDist = Math.min(dist, maxRadius);
        const angle = Math.atan2(dy, dx);
        normX = Math.cos(angle) * (clampedDist / maxRadius);
        normY = Math.sin(angle) * (clampedDist / maxRadius);

        setKnobPos({
          x: Math.cos(angle) * clampedDist,
          y: Math.sin(angle) * clampedDist,
        });
      } else {
        setKnobPos({ x: 0, y: 0 });
      }

      onMove({ x: normX, z: -normY });
    },
    [maxRadius, onMove]
  );

  // Helper to check if a touch target is an interactive UI button or input
  const isInteractiveElement = (target: EventTarget | null): boolean => {
    if (!(target instanceof HTMLElement)) return false;
    return Boolean(
      target.closest('button, input, select, textarea, a, [data-ui-interactive="true"]')
    );
  };

  // Global touchstart listener so touching ANYWHERE on the screen (except UI buttons or joystick) moves the camera!
  const handleGlobalTouchStart = useCallback(
    (e: TouchEvent) => {
      if (isModalOpen) return;

      for (let i = 0; i < e.changedTouches.length; i++) {
        const touch = e.changedTouches[i];

        // Ignore touches that started directly on a button/input
        if (isInteractiveElement(touch.target)) {
          continue;
        }

        // 1. Check if touch started inside the virtual joystick bounding box
        if (
          isMobileAssistVisible &&
          joystickRef.current &&
          activeJoystickTouchIdRef.current === null
        ) {
          const rect = joystickRef.current.getBoundingClientRect();
          const pad = 26;
          if (
            touch.clientX >= rect.left - pad &&
            touch.clientX <= rect.right + pad &&
            touch.clientY >= rect.top - pad &&
            touch.clientY <= rect.bottom + pad
          ) {
            activeJoystickTouchIdRef.current = touch.identifier;
            setIsJoystickActive(true);
            updateJoystick(touch.clientX, touch.clientY);
            continue;
          }
        }

        // 2. Camera Touch Drag ("mover la camara tocando la pantalla")
        if (cameraTouchIdRef.current === null) {
          cameraTouchIdRef.current = touch.identifier;
          lastCameraPosRef.current = { x: touch.clientX, y: touch.clientY };
        } else if (pinchTouchIdRef.current === null) {
          // Second finger in camera area => Pinch to zoom
          pinchTouchIdRef.current = touch.identifier;
          const dist = Math.hypot(
            touch.clientX - lastCameraPosRef.current.x,
            touch.clientY - lastCameraPosRef.current.y
          );
          lastPinchDistRef.current = dist > 0 ? dist : 50;
        }
      }
    },
    [isModalOpen, isMobileAssistVisible, updateJoystick]
  );

  const handleGlobalTouchMove = useCallback(
    (e: TouchEvent) => {
      if (isModalOpen) return;

      // Check for pinch-to-zoom if 2 camera fingers are active
      if (cameraTouchIdRef.current !== null && pinchTouchIdRef.current !== null) {
        let t1: Touch | null = null;
        let t2: Touch | null = null;
        for (let i = 0; i < e.touches.length; i++) {
          if (e.touches[i].identifier === cameraTouchIdRef.current) t1 = e.touches[i];
          if (e.touches[i].identifier === pinchTouchIdRef.current) t2 = e.touches[i];
        }

        if (t1 && t2) {
          const currentDist = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
          if (lastPinchDistRef.current > 0) {
            const deltaZoom = (lastPinchDistRef.current - currentDist) * 0.045;
            onCameraZoom(deltaZoom);
          }
          lastPinchDistRef.current = currentDist;
        }
      }

      // Handle individual touch moves
      for (let i = 0; i < e.changedTouches.length; i++) {
        const touch = e.changedTouches[i];

        // Joystick move
        if (touch.identifier === activeJoystickTouchIdRef.current) {
          if (e.cancelable) e.preventDefault();
          updateJoystick(touch.clientX, touch.clientY);
        }

        // Camera Look Drag (Single finger swiping to rotate camera 360)
        if (
          touch.identifier === cameraTouchIdRef.current &&
          pinchTouchIdRef.current === null
        ) {
          if (e.cancelable) e.preventDefault();
          const dx = touch.clientX - lastCameraPosRef.current.x;
          const dy = touch.clientY - lastCameraPosRef.current.y;

          const clampedDx = Math.max(-90, Math.min(90, dx));
          const clampedDy = Math.max(-90, Math.min(90, dy));

          onCameraRotate(
            clampedDx * TOUCH_LOOK_SENSITIVITY_X,
            clampedDy * TOUCH_LOOK_SENSITIVITY_Y
          );

          lastCameraPosRef.current = { x: touch.clientX, y: touch.clientY };
        }
      }
    },
    [isModalOpen, onCameraRotate, onCameraZoom, updateJoystick]
  );

  const handleGlobalTouchEnd = useCallback(
    (e: TouchEvent) => {
      for (let i = 0; i < e.changedTouches.length; i++) {
        const touch = e.changedTouches[i];

        // End Joystick
        if (touch.identifier === activeJoystickTouchIdRef.current) {
          activeJoystickTouchIdRef.current = null;
          setIsJoystickActive(false);
          setKnobPos({ x: 0, y: 0 });
          onMove({ x: 0, z: 0 });
        }

        // End Camera Primary Touch
        if (touch.identifier === cameraTouchIdRef.current) {
          cameraTouchIdRef.current = null;
          if (pinchTouchIdRef.current !== null) {
            cameraTouchIdRef.current = pinchTouchIdRef.current;
            pinchTouchIdRef.current = null;
            for (let j = 0; j < e.touches.length; j++) {
              if (e.touches[j].identifier === cameraTouchIdRef.current) {
                lastCameraPosRef.current = {
                  x: e.touches[j].clientX,
                  y: e.touches[j].clientY,
                };
                break;
              }
            }
          }
        }

        // End Camera Pinch Touch
        if (touch.identifier === pinchTouchIdRef.current) {
          pinchTouchIdRef.current = null;
        }
      }
    },
    [onMove]
  );

  // Pointer events fallback for touch/pen/mouse dragging on screen when pointer lock is not active
  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      if (isModalOpen) return;
      if (e.pointerType === 'touch') return; // Handled by touch events
      if (document.pointerLockElement) return;
      if (isInteractiveElement(e.target)) return;

      // Check if inside joystick
      if (isMobileAssistVisible && joystickRef.current) {
        const rect = joystickRef.current.getBoundingClientRect();
        if (
          e.clientX >= rect.left - 15 &&
          e.clientX <= rect.right + 15 &&
          e.clientY >= rect.top - 15 &&
          e.clientY <= rect.bottom + 15
        ) {
          return;
        }
      }

      isPointerDraggingCameraRef.current = true;
      lastPointerPosRef.current = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isPointerDraggingCameraRef.current || isModalOpen) return;
      if (e.pointerType === 'touch') return;
      if (document.pointerLockElement) return;

      const dx = e.clientX - lastPointerPosRef.current.x;
      const dy = e.clientY - lastPointerPosRef.current.y;
      lastPointerPosRef.current = { x: e.clientX, y: e.clientY };

      onCameraRotate(dx * 0.0055, dy * 0.0042);
    };

    const onPointerUp = () => {
      isPointerDraggingCameraRef.current = false;
    };

    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, [isModalOpen, isMobileAssistVisible, onCameraRotate]);

  useEffect(() => {
    window.addEventListener('touchstart', handleGlobalTouchStart, { passive: false });
    window.addEventListener('touchmove', handleGlobalTouchMove, { passive: false });
    window.addEventListener('touchend', handleGlobalTouchEnd);
    window.addEventListener('touchcancel', handleGlobalTouchEnd);
    return () => {
      window.removeEventListener('touchstart', handleGlobalTouchStart);
      window.removeEventListener('touchmove', handleGlobalTouchMove);
      window.removeEventListener('touchend', handleGlobalTouchEnd);
      window.removeEventListener('touchcancel', handleGlobalTouchEnd);
    };
  }, [handleGlobalTouchStart, handleGlobalTouchMove, handleGlobalTouchEnd]);

  // Contextual action details for mobile assistance
  const hasAction =
    isNearCoconut ||
    isNearShop ||
    isNearPedestal ||
    isNearRoulette ||
    isNearCodeTerminal ||
    isNearFuseMachine ||
    isNearTradeMachine ||
    isNearSteal ||
    canSitBench;

  const actionLabel = isNearShop
    ? 'TIENDA'
    : isNearRoulette
    ? 'GIRAR'
    : isNearFuseMachine
    ? 'FUSIONAR'
    : isNearTradeMachine
    ? 'TRADE'
    : isNearCodeTerminal
    ? 'CÓDIGOS'
    : isNearCoconut
    ? 'COMPRAR'
    : isNearPedestal
    ? 'VENDER'
    : isNearSteal
    ? 'ROBAR'
    : canSitBench
    ? 'SENTAR'
    : null;

  if (!isMobileAssistVisible) {
    return null;
  }

  return (
    <div
      id="touch-controls-root"
      className={`fixed inset-0 select-none z-20 overflow-hidden pointer-events-none flex flex-col justify-between ${
        isLandscape ? 'p-3 sm:p-5' : 'p-4 sm:p-6'
      }`}
    >
      {/* Top Right Mobile Assistance Indicator & Orientation Toggle */}
      <div className="w-full flex justify-end items-start gap-2 pointer-events-none mt-14 sm:mt-16">
        {onToggleLandscape && (
          <button
            id="toggle-landscape-touch-btn"
            type="button"
            onTouchStart={(e) => {
              e.stopPropagation();
              onToggleLandscape();
            }}
            onClick={(e) => {
              e.stopPropagation();
              onToggleLandscape();
            }}
            className="pointer-events-auto bg-slate-950/85 hover:bg-slate-900 border border-amber-400/60 active:border-amber-400 text-amber-300 px-3 py-1.5 rounded-xl text-[11px] font-black shadow-lg flex items-center gap-1.5 active:scale-95 transition-transform"
          >
            <RotateCw className="w-3.5 h-3.5" />
            <span>{isLandscape ? 'HORIZONTAL ✓' : 'ROTAR VISTA'}</span>
          </button>
        )}

        {onToggleMobileAssist && (
          <button
            id="toggle-mobile-assist-btn"
            type="button"
            onTouchStart={(e) => {
              e.stopPropagation();
              onToggleMobileAssist();
            }}
            onClick={(e) => {
              e.stopPropagation();
              onToggleMobileAssist();
            }}
            className="pointer-events-auto bg-emerald-950/90 hover:bg-emerald-900 border border-emerald-400/70 text-emerald-300 px-3 py-1.5 rounded-xl text-[11px] font-black shadow-lg flex items-center gap-1.5 active:scale-95 transition-transform"
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>CONTROLES MÓVIL ✓</span>
          </button>
        )}
      </div>

      {/* Bottom Mobile Assistance Controls Area (Joystick on Left, Assist Action Cluster on Right) */}
      <div className="w-full flex justify-between items-end pointer-events-none mt-auto pb-1">
        {/* Virtual Thumbstick / Joystick (Bottom Left) */}
        <div className="flex flex-col items-center gap-1.5 pointer-events-none">
          <span className="text-[10px] font-black uppercase tracking-widest text-white/75 bg-slate-950/70 px-2.5 py-0.5 rounded-full border border-white/15">
            MOVER
          </span>
          <div
            id="virtual-joystick"
            ref={joystickRef}
            data-ui-interactive="false"
            onTouchStart={(e) => {
              e.stopPropagation();
              if (activeJoystickTouchIdRef.current === null && e.changedTouches[0]) {
                activeJoystickTouchIdRef.current = e.changedTouches[0].identifier;
                setIsJoystickActive(true);
                updateJoystick(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
              }
            }}
            className={`pointer-events-auto relative rounded-full bg-slate-950/70 backdrop-blur-md border-2 flex items-center justify-center shadow-[0_0_30px_rgba(0,0,0,0.65)] transition-colors ${
              isJoystickActive
                ? 'border-cyan-400/90 shadow-[0_0_25px_rgba(34,211,238,0.45)]'
                : 'border-white/30'
            } ${isLandscape ? 'w-28 h-28 ml-1' : 'w-32 h-32 ml-1'}`}
            style={{ touchAction: 'none' }}
          >
            {/* Outer subtle ring */}
            <div className="absolute inset-2.5 rounded-full border border-white/15 pointer-events-none" />

            {/* Direction indicators */}
            <div className="absolute top-2 w-2 h-2 rounded-full bg-cyan-400/60" />
            <div className="absolute bottom-2 w-2 h-2 rounded-full bg-white/40" />
            <div className="absolute left-2 w-2 h-2 rounded-full bg-white/40" />
            <div className="absolute right-2 w-2 h-2 rounded-full bg-white/40" />

            {/* Joystick Thumb Knob */}
            <div
              className={`rounded-full bg-gradient-to-b from-cyan-400 via-sky-500 to-blue-600 border-2 border-white shadow-xl flex items-center justify-center transition-transform duration-75 ${
                isLandscape ? 'w-12 h-12' : 'w-14 h-14'
              }`}
              style={{
                transform: `translate3d(${knobPos.x}px, ${knobPos.y}px, 0)`,
              }}
            >
              <div className="w-5 h-5 rounded-full bg-white/45 shadow-inner" />
            </div>
          </div>
        </div>

        {/* Mobile Assistance Action Cluster (Bottom Right) */}
        <div className="pointer-events-auto flex flex-col items-end gap-2.5 mr-1">
          {/* Upper Row: Contextual Interact + Emote + Bat Attack */}
          <div className="flex items-center gap-2.5">
            {/* Contextual Interact Button (Shop / Roulette / Buy / Collect / Steal / Codes) */}
            {hasAction && onInteract && (
              <button
                id="touch-action-interact-btn"
                type="button"
                onTouchStart={(e) => {
                  e.stopPropagation();
                  onInteract();
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  onInteract();
                }}
                className={`rounded-2xl border-2 shadow-2xl flex flex-col items-center justify-center font-black active:scale-90 transition-transform ${
                  isLandscape ? 'w-15 h-15' : 'w-16 h-16'
                } ${
                  isNearShop
                    ? 'bg-gradient-to-b from-purple-500 to-indigo-700 border-purple-200 text-white animate-pulse'
                    : isNearRoulette
                    ? 'bg-gradient-to-b from-amber-400 via-pink-500 to-purple-700 border-yellow-200 text-white animate-bounce'
                    : isNearCoconut
                    ? 'bg-gradient-to-b from-emerald-500 to-teal-700 border-emerald-200 text-white animate-pulse'
                    : isNearCodeTerminal
                    ? 'bg-gradient-to-b from-amber-500 to-orange-700 border-amber-200 text-white animate-pulse'
                    : isNearTradeMachine
                    ? 'bg-gradient-to-b from-cyan-500 to-blue-700 border-cyan-200 text-white animate-pulse'
                    : 'bg-gradient-to-b from-amber-400 to-yellow-600 border-yellow-200 text-slate-950 animate-bounce'
                }`}
              >
                {isNearShop && <ShoppingBag className="w-5 h-5 mb-0.5" />}
                {isNearRoulette && <Dices className="w-5 h-5 mb-0.5" />}
                {isNearCodeTerminal && <KeyRound className="w-5 h-5 mb-0.5" />}
                {isNearTradeMachine && <ArrowLeftRight className="w-5 h-5 mb-0.5" />}
                {isNearCoconut && <ShoppingCart className="w-5 h-5 mb-0.5" />}
                {isNearPedestal && <Coins className="w-5 h-5 mb-0.5" />}
                {!isNearShop &&
                  !isNearRoulette &&
                  !isNearCodeTerminal &&
                  !isNearTradeMachine &&
                  !isNearCoconut &&
                  !isNearPedestal && <Sparkles className="w-5 h-5 mb-0.5" />}
                <span className="text-[9px] uppercase font-black tracking-wider leading-none">
                  {actionLabel}
                </span>
              </button>
            )}

            {/* Emotes Wheel Quick Button */}
            {onOpenEmotes && (
              <button
                id="touch-emote-assist-btn"
                type="button"
                onTouchStart={(e) => {
                  e.stopPropagation();
                  onOpenEmotes();
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenEmotes();
                }}
                className="w-13 h-13 rounded-2xl bg-slate-900/85 hover:bg-slate-800 border-2 border-pink-400/70 text-pink-300 shadow-xl flex flex-col items-center justify-center active:scale-90 transition-transform"
              >
                <Sparkles className="w-5 h-5" />
                <span className="text-[9px] font-black uppercase mt-0.5">BAILAR</span>
              </button>
            )}

            {/* Attack / Swing Bat Button */}
            {onSwingBat && (
              <button
                id="touch-attack-assist-btn"
                type="button"
                onTouchStart={(e) => {
                  e.stopPropagation();
                  onSwingBat();
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  onSwingBat();
                }}
                className="w-14 h-14 rounded-2xl bg-gradient-to-b from-orange-500 to-rose-700 border-2 border-orange-200 text-white shadow-xl flex flex-col items-center justify-center active:scale-90 transition-transform"
              >
                <Swords className="w-5 h-5" />
                <span className="text-[9px] font-black uppercase mt-0.5">GOLPEAR</span>
              </button>
            )}
          </div>

          {/* Lower Row: Sprint Toggle + Flight Controls (if on carpet) + Large Jump Button */}
          <div className="flex items-end gap-2.5 sm:gap-3">
            {/* Carpet Flight Up/Down Vertical Controls */}
            {isFlyingCarpet && (
              <div className="flex flex-col gap-2">
                <button
                  id="touch-fly-ascend-btn"
                  type="button"
                  onTouchStart={(e) => {
                    e.stopPropagation();
                    onFlyAscend?.(true);
                  }}
                  onTouchEnd={(e) => {
                    e.stopPropagation();
                    onFlyAscend?.(false);
                  }}
                  onMouseDown={() => onFlyAscend?.(true)}
                  onMouseUp={() => onFlyAscend?.(false)}
                  className="w-13 h-13 rounded-2xl bg-gradient-to-b from-cyan-400 to-blue-600 border-2 border-white text-white shadow-xl flex flex-col items-center justify-center active:scale-90 font-black cursor-pointer"
                >
                  <span className="text-base leading-none">⬆️</span>
                  <span className="text-[8px] uppercase tracking-wider font-black">SUBIR</span>
                </button>
                <button
                  id="touch-fly-descend-btn"
                  type="button"
                  onTouchStart={(e) => {
                    e.stopPropagation();
                    onFlyDescend?.(true);
                  }}
                  onTouchEnd={(e) => {
                    e.stopPropagation();
                    onFlyDescend?.(false);
                  }}
                  onMouseDown={() => onFlyDescend?.(true)}
                  onMouseUp={() => onFlyDescend?.(false)}
                  className="w-13 h-13 rounded-2xl bg-gradient-to-b from-purple-500 to-indigo-700 border-2 border-white text-white shadow-xl flex flex-col items-center justify-center active:scale-90 font-black cursor-pointer"
                >
                  <span className="text-base leading-none">⬇️</span>
                  <span className="text-[8px] uppercase tracking-wider font-black">BAJAR</span>
                </button>
              </div>
            )}

            {/* Sprint / Run Toggle Assist Button */}
            <button
              id="touch-sprint-assist-btn"
              type="button"
              onTouchStart={(e) => {
                e.stopPropagation();
                onToggleSprint();
              }}
              onClick={(e) => {
                e.stopPropagation();
                onToggleSprint();
              }}
              className={`w-14 h-14 sm:w-15 sm:h-15 rounded-2xl border-2 shadow-xl flex flex-col items-center justify-center font-black active:scale-90 transition-transform ${
                isSprinting
                  ? 'bg-gradient-to-b from-amber-400 to-amber-600 border-white text-slate-950 shadow-amber-500/40'
                  : 'bg-slate-900/85 border-white/30 text-white'
              }`}
            >
              {isSprinting ? (
                <Zap className="w-5 h-5 fill-slate-950" />
              ) : (
                <Footprints className="w-5 h-5" />
              )}
              <span className="text-[9px] uppercase font-black mt-0.5">
                {isSprinting ? 'CORRER' : 'ANDAR'}
              </span>
            </button>

            {/* Primary Jump Button */}
            <button
              id="touch-jump-assist-btn"
              type="button"
              onTouchStart={(e) => {
                e.stopPropagation();
                onJump();
              }}
              onClick={(e) => {
                e.stopPropagation();
                onJump();
              }}
              className={`rounded-full bg-gradient-to-b from-red-500 via-red-600 to-rose-700 border-3 border-white text-white shadow-[0_0_25px_rgba(239,68,68,0.55)] flex flex-col items-center justify-center active:scale-90 transition-transform ${
                isLandscape ? 'w-16 h-16 sm:w-18 sm:h-18' : 'w-18 h-18 sm:w-20 sm:h-20'
              }`}
            >
              <ArrowUp className="w-7 h-7 stroke-[3]" />
              <span className="text-[10px] font-black uppercase tracking-wider leading-none">
                SALTAR
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

