import { useEffect, useRef, useState, useCallback } from 'react';
import { MapScene } from './components/MapScene';
import { MapUI } from './components/MapUI';
import { TouchControls } from './components/TouchControls';
import { EmoteWheel, EMOTE_LIST } from './components/EmoteWheel';
import { AccountCreationModal, saveUserProgress } from './components/AccountCreationModal';
import { ShopModal, ShopItemId } from './components/ShopModal';
import { CodeModal } from './components/CodeModal';
import { PlayerGuideModal, hasSeenPlayerGuide } from './components/PlayerGuideModal';
import { AdminPanelModal } from './components/AdminPanelModal';
import { LocalMultiplayerModal, LocalPlayerInfo } from './components/LocalMultiplayerModal';
import { RoomLobbyModal } from './components/RoomLobbyModal';
import { SkinCustomizerModal } from './components/SkinCustomizerModal';
import { AvatarCustomization, DEFAULT_AVATAR_CUSTOMIZATION } from './components/RobloxCharacter';
import { RemotePlayer, P2PConnectionState } from './components/MultiplayerManager';
import { soundManager } from './components/AudioEffects';
import { backgroundMusic } from './utils/BackgroundMusicManager';
import { BrainrotEntity, BrainrotType, BRAINROT_TYPES, WaveMutationType, formatSimplifiedMoney } from './components/BrainrotEntity';
import { ToolItemType } from './components/InventoryBar';
import {
  DailyRouletteModal,
  RouletteSlice,
  ROULETTE_SLICES,
  getRouletteSpinState,
  recordRouletteSpinUsed,
  formatCooldownHMS,
} from './components/DailyRouletteModal';
import { FuseMachineModal, BasePedestalItemInfo } from './components/FuseMachineModal';
import { FuseMachineState } from './components/FuseMachineBooth';
import { TradeModal, ActiveTradeSessionData } from './components/TradeModal';
import { TradeRequestNotification, IncomingTradeRequest } from './components/TradeRequestNotification';
import { MapConfig, EmoteId } from './types';

const DEFAULT_CONFIG: MapConfig = {
  arenaWidth: 220,
  arenaLength: 380,
  wallHeight: 36, // Imposing tall walls
  wallThickness: 3.0,
  pathStyle: 'straight',
  pathWidth: 14,
  pathColor: '#e11d48',
  grassColor: '#2e9e30',
  wallColor: '#475569',
  showStudsGrid: true,
  timeOfDay: 'day',
  playerSpeed: 16,
  sprintMultiplier: 1.8,
};

export default function App() {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<MapScene | null>(null);

  // Player Name State & Modal
  const [playerName, setPlayerName] = useState<string>('');
  const playerNameRef = useRef('');
  playerNameRef.current = playerName;
  const [isNameModalOpen, setIsNameModalOpen] = useState<boolean>(true);
  const isNameModalOpenRef = useRef(true);
  isNameModalOpenRef.current = isNameModalOpen;

  // P2P Room Lobby Modal ("Menú de Sala" shown right after login/account creation)
  const [isRoomLobbyOpen, setIsRoomLobbyOpen] = useState<boolean>(false);
  const isRoomLobbyOpenRef = useRef(false);
  isRoomLobbyOpenRef.current = isRoomLobbyOpen;

  const [p2pConnectionState, setP2pConnectionState] = useState<P2PConnectionState>({
    status: 'idle',
    role: 'none',
    roomCode: '',
    peerCount: 0,
    statusMessage: 'Sin sala activa',
    errorMessage: null,
  });

  // Player Money State: Defaults to 100€ free for new players (in-memory, no localStorage)
  const [money, setMoney] = useState<number>(100);
  const moneyRef = useRef(money);
  moneyRef.current = money;

  const [incomePerSec, setIncomePerSec] = useState<number>(0);

  // Nearby Brainrot for interaction (Coconut, 67, etc.)
  const [nearbyBrainrot, setNearbyBrainrot] = useState<BrainrotEntity | null>(null);
  const nearbyBrainrotRef = useRef<BrainrotEntity | null>(null);
  nearbyBrainrotRef.current = nearbyBrainrot;

  // E Hold Progress (0 to 1 for 0.50s)
  const [eHoldProgress, setEHoldProgress] = useState<number>(0);
  const eHoldAccumulatorRef = useRef<number>(0);

  // Nearby Pedestal with cash in TU BASE
  const [nearbyPedestal, setNearbyPedestal] = useState<{
    index: number;
    name: string;
    cash: number;
    cost?: number;
    incomePerSec?: number;
  } | null>(null);
  const nearbyPedestalRef = useRef(nearbyPedestal);
  nearbyPedestalRef.current = nearbyPedestal;

  // Steal Brainrot from rival base
  const [nearbySteal, setNearbySteal] = useState<{
    baseId: string;
    baseName: string;
    pedestalIndex: number;
    itemName: string;
    itemType: BrainrotType;
    isLocked: boolean;
  } | null>(null);
  const nearbyStealRef = useRef(nearbySteal);
  nearbyStealRef.current = nearbySteal;

  // Base defense alert banner
  const [rivalAlert, setRivalAlert] = useState<{ message: string; type: 'warning' | 'laser_repel' | 'stolen' } | null>(null);
  const rivalAlertTimerRef = useRef<number | null>(null);

  // Rare Spawn Banner (e.g. 67 legendario)
  const [rareSpawnNotice, setRareSpawnNotice] = useState<string | null>(null);
  const rareSpawnTimerRef = useRef<number | null>(null);

  // Base Interaction Banner
  const [interactionNotice, setInteractionNotice] = useState<string | null>(null);
  const noticeTimerRef = useRef<number | null>(null);

  const [isSprinting, setIsSprinting] = useState(false);
  const isSprintingRef = useRef(false);

  // Emote Wheel state
  const [isEmoteWheelOpen, setIsEmoteWheelOpen] = useState(false);
  const isEmoteWheelOpenRef = useRef(false);
  isEmoteWheelOpenRef.current = isEmoteWheelOpen;
  const [activeEmote, setActiveEmote] = useState<EmoteId | null>(null);
  const activeEmoteRef = useRef<EmoteId | null>(null);
  activeEmoteRef.current = activeEmote;
  const bPressTimerRef = useRef<number | null>(null);
  const isBKeyPressedRef = useRef(false);

  // Secret Admin & Admin Panel state
  const [secretAdminUsername, setSecretAdminUsername] = useState<string>('');
  const [isAdminTag, setIsAdminTag] = useState<boolean>(false);
  const isAdminTagRef = useRef<boolean>(false);
  isAdminTagRef.current = isAdminTag;

  const [isAdminSkin, setIsAdminSkin] = useState<boolean>(false);
  const isAdminSkinRef = useRef<boolean>(false);
  isAdminSkinRef.current = isAdminSkin;

  // Gamepad Controller (Mando) Support
  const [isGamepadConnected, setIsGamepadConnected] = useState<boolean>(false);
  const [gamepadName, setGamepadName] = useState<string>('');
  const prevGamepadButtonsRef = useRef<{ [btnIdx: number]: boolean }>({});
  const gamepadDpadDownHoldRef = useRef<number>(0);
  const gamepadDpadEmoteTriggeredRef = useRef<boolean>(false);

  const [isCodeModalOpen, setIsCodeModalOpen] = useState<boolean>(false);
  const isCodeModalOpenRef = useRef(false);
  isCodeModalOpenRef.current = isCodeModalOpen;
  const [isGuideOpen, setIsGuideOpen] = useState<boolean>(false);
  const isGuideOpenRef = useRef(false);
  isGuideOpenRef.current = isGuideOpen;
  const [isAdminPanelOpen, setIsAdminPanelOpen] = useState<boolean>(false);
  const isAdminPanelOpenRef = useRef(false);
  isAdminPanelOpenRef.current = isAdminPanelOpen;

  // Shop state (Fishini Mechinini)
  const [isShopOpen, setIsShopOpen] = useState<boolean>(false);
  const isShopOpenRef = useRef(false);
  isShopOpenRef.current = isShopOpen;
  const [isNearShop, setIsNearShop] = useState<boolean>(false);
  const isNearShopRef = useRef(false);
  isNearShopRef.current = isNearShop;
  const [eHoldShopProgress, setEHoldShopProgress] = useState<number>(0);
  const eHoldShopAccumulatorRef = useRef<number>(0);

  // Interactive Code Terminal Proximity
  const [isNearCodeTerminal, setIsNearCodeTerminal] = useState<boolean>(false);
  const isNearCodeTerminalRef = useRef(false);
  isNearCodeTerminalRef.current = isNearCodeTerminal;

  // Fuse Machine (Máquina de Fusiones) State & Proximity
  const [isFuseModalOpen, setIsFuseModalOpen] = useState<boolean>(false);
  const isFuseModalOpenRef = useRef(false);
  isFuseModalOpenRef.current = isFuseModalOpen;
  const [isNearFuseMachine, setIsNearFuseMachine] = useState<boolean>(false);
  const isNearFuseMachineRef = useRef(false);
  isNearFuseMachineRef.current = isNearFuseMachine;
  const [fuseMachineState, setFuseMachineState] = useState<FuseMachineState>('idle');
  const fuseMachineStateRef = useRef<FuseMachineState>('idle');
  fuseMachineStateRef.current = fuseMachineState;
  const [fuseRemainingSeconds, setFuseRemainingSeconds] = useState<number>(0);
  const [fuseForcedOutcome, setFuseForcedOutcome] = useState<BrainrotType | null>(null);
  const [basePedestalsForFuse, setBasePedestalsForFuse] = useState<BasePedestalItemInfo[]>([]);

  // Trade Machine Station State ("Pantalla con un altar al lado de bloquear base")
  const [isTradeModalOpen, setIsTradeModalOpen] = useState<boolean>(false);
  const isTradeModalOpenRef = useRef(false);
  isTradeModalOpenRef.current = isTradeModalOpen;
  const [isNearTradeMachine, setIsNearTradeMachine] = useState<boolean>(false);
  const isNearTradeMachineRef = useRef(false);
  isNearTradeMachineRef.current = isNearTradeMachine;
  const [activeTradeSession, setActiveTradeSession] = useState<ActiveTradeSessionData | null>(null);
  const activeTradeSessionRef = useRef<ActiveTradeSessionData | null>(null);
  activeTradeSessionRef.current = activeTradeSession;
  const [pendingTradePlayerId, setPendingTradePlayerId] = useState<string | null>(null);
  const [pendingTradePlayerName, setPendingTradePlayerName] = useState<string | null>(null);
  const [incomingTradeRequest, setIncomingTradeRequest] = useState<IncomingTradeRequest | null>(null);
  const [tradeErrorMessage, setTradeErrorMessage] = useState<string | null>(null);
  const [basePedestalsForTrade, setBasePedestalsForTrade] = useState<BasePedestalItemInfo[]>([]);

  // Character Stat Upgrades
  const [speedLevel, setSpeedLevel] = useState<number>(0);
  const speedLevelRef = useRef(0);
  speedLevelRef.current = speedLevel;

  const [jumpLevel, setJumpLevel] = useState<number>(0);
  const [hasSpeedJump, setHasSpeedJump] = useState<boolean>(false);
  const hasSpeedJumpRef = useRef(false);
  hasSpeedJumpRef.current = hasSpeedJump;

  const pendingSavedBrainrotsRef = useRef<{ type: BrainrotType; accumulatedCash?: number }[]>([]);
  const [speedMultiplier, setSpeedMultiplier] = useState<number>(1.0);
  const [jumpMultiplier, setJumpMultiplier] = useState<number>(1.0);
  const [luckBoostMultiplier, setLuckBoostMultiplier] = useState<number>(1);
  const [adminLuckyBlockReward, setAdminLuckyBlockReward] = useState<BrainrotType>('gigalitraktros_spidodobos');

  // Chesse Event State (20 min countdown, 70% cheese mutation rate)
  const [isCheeseEventActive, setIsCheeseEventActive] = useState<boolean>(false);
  const [cheeseEventTimeRemaining, setCheeseEventTimeRemaining] = useState<number>(0);

  // Saturno 3-player Ritual Altar & Carried Brainrot state
  const [saturnoRitualInfo, setSaturnoRitualInfo] = useState<{ isNear: boolean; canStart: boolean; message: string }>({
    isNear: false,
    canStart: false,
    message: '',
  });
  const saturnoRitualInfoRef = useRef(saturnoRitualInfo);
  saturnoRitualInfoRef.current = saturnoRitualInfo;
  const [carriedBrainrotName, setCarriedBrainrotName] = useState<string | null>(null);

  // Admin spawn sequence queue tracker (4s delay, conveyor spacing, red smoke + sound 2s before spawn, sound on spawn, music pause & resume 2s after)
  const adminSpawnQueueRef = useRef<{
    lastScheduledSpawnTime: number;
    activeTimers: number[];
  }>({
    lastScheduledSpawnTime: 0,
    activeTimers: [],
  });

  // Sync background music track mode (Normal Sala vs Chesse Event)
  useEffect(() => {
    backgroundMusic.setMode(isCheeseEventActive ? 'cheese' : 'normal');
  }, [isCheeseEventActive]);

  // Local Multiplayer & Skins State
  const [isMultiplayerModalOpen, setIsMultiplayerModalOpen] = useState<boolean>(false);
  const isMultiplayerModalOpenRef = useRef(false);
  isMultiplayerModalOpenRef.current = isMultiplayerModalOpen;

  // Skin Customizer Modal State (Key [L])
  const [isSkinModalOpen, setIsSkinModalOpen] = useState<boolean>(false);
  const isSkinModalOpenRef = useRef(false);
  isSkinModalOpenRef.current = isSkinModalOpen;

  const [avatarCustomization, setAvatarCustomization] = useState<AvatarCustomization>(DEFAULT_AVATAR_CUSTOMIZATION);
  const avatarCustomizationRef = useRef(avatarCustomization);
  avatarCustomizationRef.current = avatarCustomization;

  const [playerSkin, setPlayerSkin] = useState<string>('classic_noob');
  const playerSkinRef = useRef(playerSkin);
  playerSkinRef.current = playerSkin;

  const [connectedPlayers, setConnectedPlayers] = useState<LocalPlayerInfo[]>([]);

  // Bench Sitting Proximity & State
  const [canSitBench, setCanSitBench] = useState<boolean>(false);
  const canSitBenchRef = useRef(false);
  canSitBenchRef.current = canSitBench;

  const [isSittingBench, setIsSittingBench] = useState<boolean>(false);

  // Roblox Tool Inventory State: Bat (1), Speed (2), SpeedJump (3), Aqua Slap (4)
  const [activeToolItem, setActiveToolItem] = useState<ToolItemType>('bat');
  const activeToolItemRef = useRef<ToolItemType>('bat');
  activeToolItemRef.current = activeToolItem;

  // Exclusive Event Item: Aqua Slap (Unlocked via Daily Roulette)
  const [hasAquaSlap, setHasAquaSlap] = useState<boolean>(false);
  const hasAquaSlapRef = useRef(hasAquaSlap);
  hasAquaSlapRef.current = hasAquaSlap;

  // Daily Roulette Modal & 3D Booth State
  const [isRouletteOpen, setIsRouletteOpen] = useState<boolean>(false);
  const isRouletteOpenRef = useRef(false);
  isRouletteOpenRef.current = isRouletteOpen;
  const [isNearRoulette, setIsNearRoulette] = useState<boolean>(false);
  const isNearRouletteRef = useRef(false);
  isNearRouletteRef.current = isNearRoulette;
  const [isSpinningRoulette3D, setIsSpinningRoulette3D] = useState<boolean>(false);
  const isSpinningRoulette3DRef = useRef(false);
  isSpinningRoulette3DRef.current = isSpinningRoulette3D;
  const [rouletteStatus, setRouletteStatus] = useState(() => getRouletteSpinState());

  // TAB Server Players Popup State
  const [isTabPlayersOpen, setIsTabPlayersOpen] = useState<boolean>(false);

  // Mobile / Touch device detection & Mobile Assistance Controls state
  const [isMobileAssist, setIsMobileAssist] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const uaMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent
    );
    const coarsePointer = window.matchMedia?.('(pointer: coarse)')?.matches ?? false;
    const hasTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    const narrowScreen = window.innerWidth <= 920;
    return uaMobile || coarsePointer || (hasTouch && narrowScreen);
  });
  const isMobileAssistRef = useRef(isMobileAssist);
  isMobileAssistRef.current = isMobileAssist;

  const [isLandscapeMode, setIsLandscapeMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth > window.innerHeight;
  });

  useEffect(() => {
    const checkOrientationAndTouch = () => {
      setIsLandscapeMode(window.innerWidth > window.innerHeight);
    };
    const onFirstTouch = () => {
      setIsMobileAssist(true);
    };
    window.addEventListener('resize', checkOrientationAndTouch);
    window.addEventListener('touchstart', onFirstTouch, { once: true, passive: true });
    return () => {
      window.removeEventListener('resize', checkOrientationAndTouch);
      window.removeEventListener('touchstart', onFirstTouch);
    };
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setRouletteStatus(getRouletteSpinState());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Handle Baseball Bat or Aqua Slap Swing Combat:
  // Knocks down thieves / rivals for 3 seconds and shoves them backward!
  const handleSwingBat = useCallback(() => {
    if (!sceneRef.current) return;
    const isAqua = activeToolItemRef.current === 'aqua_slap';
    if (isAqua) {
      soundManager.playAquaSlap();
    }
    const res = sceneRef.current.swingBat(isAqua ? 'aqua_slap' : 'bat');
    if (res?.hitPlayerName) {
      setInteractionNotice(
        isAqua
          ? `🌊🖐️ ¡AQUA SLAP A ${res.hitPlayerName.toUpperCase()}! Empujado por la ola`
          : `💥 ¡BATAZO A ${res.hitPlayerName.toUpperCase()}! Se cayó al suelo por 3s`
      );
      setTimeout(() => setInteractionNotice(null), 3200);
    }
  }, []);

  // Synchronize equipped item capabilities with 3D character (bat mesh, speed, jump)
  useEffect(() => {
    if (!sceneRef.current) return;
    if (activeToolItem === 'bat') {
      sceneRef.current.setHasBat(true);
      sceneRef.current.setSpeedMultiplier(1.0);
      sceneRef.current.setJumpMultiplier(1.0);
    } else if (activeToolItem === 'speed') {
      sceneRef.current.setHasBat(false);
      sceneRef.current.setSpeedMultiplier(1.8);
      sceneRef.current.setJumpMultiplier(1.0);
    } else if (activeToolItem === 'speed_jump') {
      sceneRef.current.setHasBat(false);
      sceneRef.current.setSpeedMultiplier(1.85);
      sceneRef.current.setJumpMultiplier(1.85);
    } else {
      sceneRef.current.setHasBat(false);
      sceneRef.current.setSpeedMultiplier(1.0);
      sceneRef.current.setJumpMultiplier(1.0);
    }
  }, [activeToolItem]);

  // Chat State
  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);
  const isChatOpenRef = useRef<boolean>(false);
  isChatOpenRef.current = isChatOpen;

  // Key tracking
  const keysRef = useRef<{ [key: string]: boolean }>({});
  // Touch joystick input
  const touchDirRef = useRef<{ x: number; z: number }>({ x: 0, z: 0 });

  // Mouse interaction for camera rotation
  const lastMousePosRef = useRef({ x: 0, y: 0 });

  // Note: Passive auto-income removed per user requirement ("solo puedas generar dinero recojiendolo tu mismo")
  // Money accumulates on the brainrot pedestals in TU BASE and must be collected manually with [I]!

  // Touch joystick inputs
  const handleTouchMove = useCallback((dir: { x: number; z: number }) => {
    touchDirRef.current = dir;
    if (Math.hypot(dir.x, dir.z) > 0.1) {
      setActiveEmote(null);
    }
  }, []);

  const handleTouchJump = useCallback(() => {
    if (sceneRef.current) {
      sceneRef.current.character.jump();
      setActiveEmote(null);
    }
  }, []);

  const handleToggleSprint = useCallback(() => {
    setIsSprinting((prev) => {
      const next = !prev;
      isSprintingRef.current = next;
      return next;
    });
  }, []);

  // Touch / Drag Camera Rotation & Zoom handlers ("Haz que pueda mover la camara tocando la pantalla")
  const handleTouchCameraRotate = useCallback((deltaYaw: number, deltaPitch: number) => {
    if (!sceneRef.current) return;
    sceneRef.current.cameraYaw -= deltaYaw;
    sceneRef.current.cameraPitch = Math.max(
      -0.35,
      Math.min(1.25, sceneRef.current.cameraPitch + deltaPitch)
    );
  }, []);

  const handleTouchCameraZoom = useCallback((deltaZoom: number) => {
    if (!sceneRef.current) return;
    sceneRef.current.cameraDistance = Math.max(
      6,
      Math.min(38, sceneRef.current.cameraDistance + deltaZoom)
    );
  }, []);

  const handleToggleLandscape = useCallback(() => {
    setIsLandscapeMode((prev) => !prev);
    try {
      const orientation = (screen as any)?.orientation;
      if (orientation?.lock) {
        orientation.lock('landscape').catch(() => {});
      }
    } catch (_) {}
  }, []);

  const handleSelectEmote = useCallback((emoteId: EmoteId) => {
    setActiveEmote(emoteId);
    activeEmoteRef.current = emoteId;
    if (sceneRef.current) {
      sceneRef.current.playEmote(emoteId);
    }
    // Release pointer lock so mouse is visible during dances without pressing Esc!
    if (document.pointerLockElement) {
      document.exitPointerLock?.();
    }
  }, []);

  const handleOpenEmotes = useCallback(() => {
    if (document.pointerLockElement) {
      document.exitPointerLock?.();
    }
    soundManager.playEmoteOpen();
    setIsEmoteWheelOpen(true);
  }, []);

  const handleCloseEmotes = useCallback(() => {
    setIsEmoteWheelOpen(false);
  }, []);

  const handleAccountSubmit = useCallback((accountData: {
    username: string;
    money: number;
    brainrots: { type: BrainrotType; accumulatedCash?: number }[];
    isAdmin: boolean;
    isAdminSkin: boolean;
  }) => {
    const { username, money: savedMoney, brainrots: savedBrainrots, isAdmin } = accountData;

    setPlayerName(username);
    setMoney(savedMoney);
    moneyRef.current = savedMoney;

    const isAdminUser = isAdmin || username.toLowerCase() === 'xdeder3' || username === '08082014Aaron';

    if (isAdminUser) {
      setSecretAdminUsername('08082014Aaron');
      setIsAdminTag(true);
      setIsAdminSkin(true);
      isAdminTagRef.current = true;
      isAdminSkinRef.current = true;
      if (sceneRef.current) {
        sceneRef.current.setPlayerName('Xdeder3');
        sceneRef.current.setIsAdminTag(true);
        sceneRef.current.setAdminSkin(true);
      }
      soundManager.playRareSpawnChime();
    } else {
      setSecretAdminUsername('');
      setIsAdminTag(false);
      setIsAdminSkin(false);
      isAdminTagRef.current = false;
      isAdminSkinRef.current = false;
      if (sceneRef.current) {
        sceneRef.current.setPlayerName(username);
        sceneRef.current.setIsAdminTag(false);
        sceneRef.current.setAdminSkin(false);
      }
    }

    pendingSavedBrainrotsRef.current = savedBrainrots || [];

    const chosenSkin = isAdminUser ? 'admin' : (playerSkinRef.current || 'classic_noob');
    if (sceneRef.current) {
      sceneRef.current.setLocalPlayerInfo(username, chosenSkin, isAdminUser);
    }

    // Restore saved brainrots in player's base pedestals (or clear to 0 if new account)
    if (sceneRef.current && sceneRef.current.playerBase) {
      sceneRef.current.restorePlayerBaseBrainrots(savedBrainrots || []);
    }

    setIsNameModalOpen(false);
    isNameModalOpenRef.current = false;

    // Open the P2P Room Lobby right after login/account creation!
    setIsRoomLobbyOpen(true);
    isRoomLobbyOpenRef.current = true;
    if (sceneRef.current) {
      sceneRef.current.isLoginCornerCamera = true;
    }

    // Start background music automatically
    backgroundMusic.resumeContext();
  }, []);

  const handleEnterGameFromLobby = useCallback(() => {
    setIsRoomLobbyOpen(false);
    isRoomLobbyOpenRef.current = false;
    if (sceneRef.current) {
      sceneRef.current.isLoginCornerCamera = false;
      const mp = sceneRef.current.getMultiplayerManager();
      mp?.reportLocalScore(moneyRef.current, sceneRef.current.playerBase?.getTotalIncomePerSec() || 0);
    }

    if (!hasSeenPlayerGuide()) {
      setTimeout(() => {
        setIsGuideOpen(true);
      }, 250);
    } else {
      setTimeout(() => {
        try {
          containerRef.current?.requestPointerLock?.();
        } catch (_) {}
      }, 120);
    }
  }, []);

  const handleCreateRoom = useCallback(async () => {
    const scene = sceneRef.current;
    if (!scene) return;
    const mp = scene.getMultiplayerManager();
    const isAdm = isAdminTagRef.current;
    const chosenSkin = isAdm ? 'admin' : playerSkinRef.current || 'classic_noob';
    await mp.createRoom({
      name: playerNameRef.current || 'Anfitrión',
      skin: chosenSkin,
      isAdmin: isAdm,
      x: scene.character.position.x,
      y: scene.character.position.y,
      z: scene.character.position.z,
      yaw: scene.character.group.rotation.y,
      money: moneyRef.current,
      incomePerSec: scene.playerBase?.getTotalIncomePerSec() || 0,
    });
  }, []);

  const handleJoinRoom = useCallback(async (code: string) => {
    const scene = sceneRef.current;
    if (!scene) return;
    const mp = scene.getMultiplayerManager();
    const isAdm = isAdminTagRef.current;
    const chosenSkin = isAdm ? 'admin' : playerSkinRef.current || 'classic_noob';
    await mp.joinRoom(code, {
      name: playerNameRef.current || 'Invitado',
      skin: chosenSkin,
      isAdmin: isAdm,
      x: scene.character.position.x,
      y: scene.character.position.y,
      z: scene.character.position.z,
      yaw: scene.character.group.rotation.y,
      money: moneyRef.current,
      incomePerSec: scene.playerBase?.getTotalIncomePerSec() || 0,
    });
  }, []);

  const handleResetRoomConnection = useCallback(() => {
    sceneRef.current?.getMultiplayerManager()?.disconnectRoom();
  }, []);

  const handleOpenGuide = useCallback(() => {
    if (document.pointerLockElement) {
      document.exitPointerLock?.();
    }
    soundManager.playClick();
    setIsGuideOpen(true);
  }, []);

  // Auto-sync user money, score and brainrots in memory and over P2P
  useEffect(() => {
    if (!playerName || isNameModalOpen) return;

    const syncCurrent = () => {
      if (!playerName) return;
      const brs = sceneRef.current ? sceneRef.current.getPlayerBaseBrainrots() : [];
      saveUserProgress(playerName, moneyRef.current, brs);
      if (sceneRef.current && sceneRef.current.playerBase) {
        const mp = sceneRef.current.getMultiplayerManager();
        mp?.sendBaseBrainrots(
          sceneRef.current.playerBase.id,
          sceneRef.current.playerBase.getSavedBrainrots()
        );
        mp?.reportLocalScore(moneyRef.current, sceneRef.current.playerBase.getTotalIncomePerSec());
      }
    };

    const interval = setInterval(syncCurrent, 3500);
    return () => {
      clearInterval(interval);
      syncCurrent();
    };
  }, [playerName, isNameModalOpen]);

  // Immediately report score changes (money / incomePerSec) to PeerJS Host
  useEffect(() => {
    sceneRef.current?.getMultiplayerManager()?.reportLocalScore(money, incomePerSec);
  }, [money, incomePerSec]);

  const handleOpenShop = useCallback(() => {
    if (document.pointerLockElement) {
      document.exitPointerLock?.();
    }
    soundManager.playClick();
    setIsShopOpen(true);
  }, []);
  const handleOpenShopRef = useRef(handleOpenShop);
  handleOpenShopRef.current = handleOpenShop;

  const reacquirePointerLock = useCallback(() => {
    setTimeout(() => {
      try {
        if (
          !isShopOpenRef.current &&
          !isCodeModalOpenRef.current &&
          !isGuideOpenRef.current &&
          !isAdminPanelOpenRef.current &&
          !isEmoteWheelOpenRef.current &&
          !isNameModalOpenRef.current &&
          !isRoomLobbyOpenRef.current &&
          !isMultiplayerModalOpenRef.current
        ) {
          containerRef.current?.requestPointerLock?.();
        }
      } catch (_) {}
    }, 80);
  }, []);

  const handleOpenMultiplayer = useCallback(() => {
    if (document.pointerLockElement) {
      document.exitPointerLock?.();
    }
    soundManager.playClick();
    setIsMultiplayerModalOpen(true);
  }, []);

  const handleCloseMultiplayer = useCallback(() => {
    setIsMultiplayerModalOpen(false);
    reacquirePointerLock();
  }, [reacquirePointerLock]);

  const handleSelectSkin = useCallback((skinId: string) => {
    setPlayerSkin(skinId);
    playerSkinRef.current = skinId;
    if (sceneRef.current) {
      sceneRef.current.setSkin(skinId);
    }
    setConnectedPlayers((prev) =>
      prev.map((p) => (p.isSelf ? { ...p, skin: skinId } : p))
    );
  }, []);

  const handleSaveAvatarCustomization = useCallback((config: AvatarCustomization) => {
    setAvatarCustomization(config);
    avatarCustomizationRef.current = config;
    const skinString = `custom:${JSON.stringify(config)}`;
    setPlayerSkin(skinString);
    playerSkinRef.current = skinString;

    if (sceneRef.current) {
      sceneRef.current.character.applyAvatarCustomization(config);
      if (sceneRef.current.multiplayerManager) {
        sceneRef.current.multiplayerManager.sendSkin(skinString);
      }
    }
    setConnectedPlayers((prev) =>
      prev.map((p) => (p.isSelf ? { ...p, skin: skinString } : p))
    );
  }, []);

  const handleToggleSit = useCallback(() => {
    if (sceneRef.current) {
      const sitting = sceneRef.current.toggleSit();
      setIsSittingBench(sitting);
    }
  }, []);

  const handleCloseShop = useCallback(() => {
    setIsShopOpen(false);
    reacquirePointerLock();
  }, [reacquirePointerLock]);

  const handleOpenCodes = useCallback(() => {
    if (document.pointerLockElement) {
      document.exitPointerLock?.();
    }
    soundManager.playClick();
    setIsCodeModalOpen(true);
  }, []);
  const handleOpenCodesRef = useRef(handleOpenCodes);
  handleOpenCodesRef.current = handleOpenCodes;

  const handleCloseCodes = useCallback(() => {
    setIsCodeModalOpen(false);
    reacquirePointerLock();
  }, [reacquirePointerLock]);

  const refreshBasePedestalsForFuse = useCallback(() => {
    const pBase = sceneRef.current?.playerBase;
    if (!pBase) {
      setBasePedestalsForFuse([]);
      return;
    }
    const items = pBase.getBrainrots().map((br, idx) => ({
      pedestalIndex: idx,
      type: br.type,
      name: br.name,
      rarity: br.rarity || BRAINROT_TYPES[br.type]?.rarity || 'Común',
      incomePerSec: br.incomePerSec || BRAINROT_TYPES[br.type]?.incomePerSec || 1,
    }));
    setBasePedestalsForFuse(items);
  }, []);

  const handleInteractFuseMachine = useCallback(() => {
    const booth = sceneRef.current?.fuseMachineBooth;
    if (!booth) return;

    // If the Fuse Machine is READY (15m finished), pressing E or interacting claims it and triggers the 3s Smoke!
    if (booth.state === 'ready') {
      booth.triggerClaimReveal();
      return;
    }

    if (booth.state === 'smoking' || booth.state === 'emerging') {
      return;
    }

    // Otherwise open the Fuse Machine pop-up modal
    if (document.pointerLockElement) {
      document.exitPointerLock?.();
    }
    refreshBasePedestalsForFuse();
    soundManager.playClick();
    setIsFuseModalOpen(true);
  }, [refreshBasePedestalsForFuse]);
  const handleInteractFuseMachineRef = useRef(handleInteractFuseMachine);
  handleInteractFuseMachineRef.current = handleInteractFuseMachine;

  const handleCloseFuseModal = useCallback(() => {
    setIsFuseModalOpen(false);
    reacquirePointerLock();
  }, [reacquirePointerLock]);

  const refreshBasePedestalsForTrade = useCallback(() => {
    const pBase = sceneRef.current?.playerBase;
    if (!pBase) {
      setBasePedestalsForTrade([]);
      return;
    }
    const items = pBase.getBrainrots().map((br, idx) => ({
      pedestalIndex: idx,
      type: br.type,
      name: br.name,
      rarity: br.rarity || BRAINROT_TYPES[br.type]?.rarity || 'Común',
      incomePerSec: br.incomePerSec || BRAINROT_TYPES[br.type]?.incomePerSec || 1,
    }));
    setBasePedestalsForTrade(items);
  }, []);

  const handleOpenTrade = useCallback(() => {
    if (document.pointerLockElement) {
      document.exitPointerLock?.();
    }
    refreshBasePedestalsForTrade();
    setTradeErrorMessage(null);
    soundManager.playClick();
    setIsTradeModalOpen(true);
  }, [refreshBasePedestalsForTrade]);
  const handleOpenTradeRef = useRef(handleOpenTrade);
  handleOpenTradeRef.current = handleOpenTrade;

  const handleCloseTradeModal = useCallback(() => {
    if (activeTradeSessionRef.current && sceneRef.current?.multiplayerManager) {
      sceneRef.current.multiplayerManager.sendTradeCancel(activeTradeSessionRef.current.tradeId);
      setActiveTradeSession(null);
    }
    setIsTradeModalOpen(false);
    reacquirePointerLock();
  }, [reacquirePointerLock]);

  const handleRequestTrade = useCallback((targetPlayerId: string) => {
    if (!sceneRef.current?.multiplayerManager) return;
    const target = connectedPlayers.find((p) => p.id === targetPlayerId);
    setPendingTradePlayerId(targetPlayerId);
    setPendingTradePlayerName(target?.name || 'Jugador');
    sceneRef.current.multiplayerManager.sendTradeRequest(targetPlayerId);
  }, [connectedPlayers]);

  const handleCancelTradeRequest = useCallback(() => {
    setPendingTradePlayerId(null);
    setPendingTradePlayerName(null);
  }, []);

  const handleAcceptIncomingTrade = useCallback((fromPlayerId: string) => {
    if (!sceneRef.current?.multiplayerManager) return;
    setIncomingTradeRequest(null);
    refreshBasePedestalsForTrade();
    sceneRef.current.multiplayerManager.sendTradeResponse(fromPlayerId, true);
  }, [refreshBasePedestalsForTrade]);

  const handleDeclineIncomingTrade = useCallback((fromPlayerId: string) => {
    if (!sceneRef.current?.multiplayerManager) return;
    setIncomingTradeRequest(null);
    sceneRef.current.multiplayerManager.sendTradeResponse(fromPlayerId, false);
  }, []);

  const handleUpdateMyTradeOffer = useCallback((newOffer: Array<{ type: string; name: string }>) => {
    if (!sceneRef.current?.multiplayerManager || !activeTradeSessionRef.current) return;
    const tradeId = activeTradeSessionRef.current.tradeId;
    setActiveTradeSession((prev) => (prev ? { ...prev, myOffer: newOffer, myReady: false, countdown: null } : null));
    sceneRef.current.multiplayerManager.sendTradeUpdateOffer(tradeId, newOffer);
  }, []);

  const handleToggleTradeReady = useCallback((ready: boolean) => {
    if (!sceneRef.current?.multiplayerManager || !activeTradeSessionRef.current) return;
    const tradeId = activeTradeSessionRef.current.tradeId;
    setActiveTradeSession((prev) => (prev ? { ...prev, myReady: ready } : null));
    sceneRef.current.multiplayerManager.sendTradeSetReady(tradeId, ready);
  }, []);

  const handleCancelActiveTrade = useCallback(() => {
    if (!sceneRef.current?.multiplayerManager || !activeTradeSessionRef.current) return;
    const tradeId = activeTradeSessionRef.current.tradeId;
    sceneRef.current.multiplayerManager.sendTradeCancel(tradeId);
    setActiveTradeSession(null);
    setIsTradeModalOpen(false);
  }, []);

  const handleStartFusion = useCallback(
    (selectedPedestalIndices: number[], rolledOutcome: BrainrotType) => {
      const scene = sceneRef.current;
      if (!scene || !scene.fuseMachineBooth) return;

      // Consume the selected brainrots from the player's base pedestals
      if (scene.playerBase && selectedPedestalIndices.length > 0) {
        const { removedIncomePerSec } = scene.playerBase.removeBrainrotsByIndices(selectedPedestalIndices);
        if (removedIncomePerSec > 0) {
          setIncomePerSec((prev) => Math.max(0, prev - removedIncomePerSec));
        }
        scene.multiplayerManager?.sendBaseBrainrots(
          scene.playerBase.id,
          scene.playerBase.getSavedBrainrots()
        );
        if (playerNameRef.current) {
          saveUserProgress(
            playerNameRef.current,
            moneyRef.current,
            scene.getPlayerBaseBrainrots()
          );
        }
      }

      // Start the 15-minute (900s) fusion countdown
      scene.fuseMachineBooth.startFusion(rolledOutcome, 900);
      setFuseMachineState('fusing');
      setFuseRemainingSeconds(900);
      setIsFuseModalOpen(false);
      reacquirePointerLock();

      // Exact requested message: "¡Maquina de fusiones encendida! espera 15m..."
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
      setInteractionNotice('🔥 ¡Máquina de fusiones encendida!\nEspera 15m...');
      noticeTimerRef.current = window.setTimeout(() => setInteractionNotice(null), 5000);
    },
    [reacquirePointerLock]
  );

  const handleAdminSkipFuseTime = useCallback(() => {
    const booth = sceneRef.current?.fuseMachineBooth;
    if (!booth) return;
    booth.skipWaitTime();
    setFuseMachineState(booth.state);
    setFuseRemainingSeconds(0);
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    setInteractionNotice('🔔 ¡La Máquina de Fusiones está LISTA! Ve a la máquina y pulsa [E]');
    noticeTimerRef.current = window.setTimeout(() => setInteractionNotice(null), 5000);
  }, []);

  const handleAdminSetFuseForcedOutcome = useCallback((type: BrainrotType | null) => {
    setFuseForcedOutcome(type);
    sceneRef.current?.fuseMachineBooth?.setAdminForcedOutcome(type);
  }, []);

  const handleAdminSetLuckBoost = useCallback((mult: number) => {
    const clamped = Math.max(1, Math.min(100, Math.round(mult)));
    setLuckBoostMultiplier(clamped);
    sceneRef.current?.setLuckBoostMultiplier(clamped);
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    setInteractionNotice(
      clamped === 1
        ? '🍀 Admin: Luck Boost desactivado (1X Normal)'
        : `🍀 Admin: ¡${clamped}X LUCK BOOST ACTIVADO en la cinta roja!`
    );
    noticeTimerRef.current = window.setTimeout(() => setInteractionNotice(null), 3500);
  }, []);

  const handleOpenAdminPanel = useCallback(() => {
    if (document.pointerLockElement) {
      document.exitPointerLock?.();
    }
    soundManager.playRareSpawnChime();
    setIsAdminPanelOpen(true);
  }, []);

  const handleCloseAdminPanel = useCallback(() => {
    setIsAdminPanelOpen(false);
    reacquirePointerLock();
  }, [reacquirePointerLock]);

  const handleToggleChat = useCallback(() => {
    setIsChatOpen((prev) => {
      const next = !prev;
      isChatOpenRef.current = next;
      if (next) {
        document.exitPointerLock?.();
      } else {
        reacquirePointerLock();
      }
      return next;
    });
  }, [reacquirePointerLock]);

  const handleCloseChat = useCallback(() => {
    setIsChatOpen(false);
    isChatOpenRef.current = false;
    reacquirePointerLock();
  }, [reacquirePointerLock]);

  const handleSendChatMessage = useCallback((message: string) => {
    if (!message.trim()) return;
    // 1. Trigger 3D speech bubble over player's head
    if (sceneRef.current) {
      sceneRef.current.character.sayChatMessage(message, 6.0);
    }
    // 2. Broadcast to multiplayer players
    if (sceneRef.current) {
      const mp = sceneRef.current.getMultiplayerManager();
      if (mp) {
        mp.sendChat(message);
      }
    }
    // 3. Close mini input and restore camera lock
    setIsChatOpen(false);
    isChatOpenRef.current = false;
    reacquirePointerLock();
  }, [reacquirePointerLock]);

  const handleBuyShopItem = useCallback((itemId: ShopItemId, cost: number) => {
    if (moneyRef.current < cost) return;

    setMoney((prev) => {
      const next = Math.max(0, prev - cost);
      moneyRef.current = next;
      return next;
    });

    if (itemId === 'speed') {
      setSpeedLevel((prev) => prev + 1);
      setSpeedMultiplier((prev) => {
        const next = prev + 1.0;
        sceneRef.current?.setSpeedMultiplier(next);
        return next;
      });
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
      setInteractionNotice('⚡ ¡Compraste SPEED! Corres +1X más rápido');
      noticeTimerRef.current = window.setTimeout(() => setInteractionNotice(null), 3000);
    } else if (itemId === 'jump') {
      setJumpLevel((prev) => prev + 1);
      setJumpMultiplier((prev) => {
        const next = Math.max(prev, 3.5);
        sceneRef.current?.setJumpMultiplier(next);
        return next;
      });
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
      setInteractionNotice('🦘 ¡Compraste JUMP! Salto super alto (puedes llegar hasta una base)');
      noticeTimerRef.current = window.setTimeout(() => setInteractionNotice(null), 3000);
    } else if (itemId === 'speed_jump') {
      setHasSpeedJump(true);
      setSpeedMultiplier((prev) => {
        const next = prev + 1.5;
        sceneRef.current?.setSpeedMultiplier(next);
        return next;
      });
      setJumpMultiplier((prev) => {
        const next = Math.max(prev, 3.8);
        sceneRef.current?.setJumpMultiplier(next);
        return next;
      });
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
      setInteractionNotice('🚀 ¡Compraste SpeedxJump! Combo 2 en 1 activado');
      noticeTimerRef.current = window.setTimeout(() => setInteractionNotice(null), 3000);
    } else {
      const rawItemId = itemId as string;
      if (
        rawItemId === 'lucky_block' ||
        rawItemId === 'lucky_block_mythic' ||
        rawItemId === 'lucky_block_secret' ||
        rawItemId === 'lucky_block_eternal' ||
        rawItemId === 'lucky_block_admin'
      ) {
        const blockType = rawItemId as BrainrotType;
        const customDrop = blockType === 'lucky_block_admin' ? adminLuckyBlockReward : undefined;
        const luckyEntity = sceneRef.current?.spawnRandomBrainrot(blockType, customDrop);
        if (luckyEntity) {
          sceneRef.current?.buyBrainrot(luckyEntity);
        }
        if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
        const blockName = BRAINROT_TYPES[blockType]?.name || 'Lucky Block';
        setInteractionNotice(`❓ ¡Compraste un ${blockName}! Caminando a TU BASE (Espera 5m para desbloquearlo)`);
        noticeTimerRef.current = window.setTimeout(() => setInteractionNotice(null), 3500);
      }
    }
  }, [reacquirePointerLock, adminLuckyBlockReward]);

  const handleAdminSpawnBrainrot = useCallback((type: BrainrotType, customDrop?: BrainrotType, mutation?: WaveMutationType | null) => {
    if (!sceneRef.current) return;

    const brainrotData = BRAINROT_TYPES[type];
    const rarity = brainrotData?.rarity || 'Común';
    const isGod = rarity === 'Brainrot God';
    const isEternalOrHigher =
      rarity === 'Eternal' ||
      rarity === 'GOAT' ||
      rarity === 'Absolute' ||
      type === 'canneloni_dragoni' ||
      type === 'la_superior_combinacion';

    const now = Date.now();
    const brainrotName = brainrotData?.name || type;
    const dropText = customDrop ? ` con recompensa [${BRAINROT_TYPES[customDrop]?.name || customDrop}]` : '';
    const mutText = mutation ? ` [Mutación: ${mutation.toUpperCase()}]` : '';

    if (isEternalOrHigher) {
      // 1. "eternal hasta goat - humo rojo + sonido" (y música se pausa y reanuda 2s después)
      backgroundMusic.pauseMusic();

      const baseDelay = 4000; // 4 seconds delay
      const minSpacing = 2800; // 2.8s spacing between queued brainrots on conveyor
      const targetSpawnTime = Math.max(now + baseDelay, adminSpawnQueueRef.current.lastScheduledSpawnTime + minSpacing);
      adminSpawnQueueRef.current.lastScheduledSpawnTime = targetSpawnTime;

      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
      setInteractionNotice(`⏳ Preparando ${brainrotName}${mutText} en la cueva (aparece en 4s)...`);

      // +2s antes que spawnee: humo rojo
      const warningDelay = Math.max(0, targetSpawnTime - 2000 - now);
      const tWarning = window.setTimeout(() => {
        sceneRef.current?.triggerCaveRedSmoke(4.5);
        if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
        setInteractionNotice(`⚠️ ¡${brainrotName} (${rarity}) saldrá de la cueva en 2s!`);
      }, warningDelay);

      // Al aparecer en la cinta: humo rojo + sonido
      const spawnDelay = targetSpawnTime - now;
      const tSpawn = window.setTimeout(() => {
        sceneRef.current?.triggerCaveRedSmoke(2.5);
        soundManager.playAdminSpawnSound();
        if (sceneRef.current?.multiplayerManager?.isConnected()) {
          sceneRef.current.multiplayerManager.sendAdminSpawnConveyorBrainrot(type, customDrop, mutation);
        } else {
          sceneRef.current?.spawnRandomBrainrot(type, customDrop, mutation, true);
        }

        if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
        setInteractionNotice(`👑 Admin: ¡${brainrotName}${mutText}${dropText} ha aparecido en la cinta!`);
        noticeTimerRef.current = window.setTimeout(() => setInteractionNotice(null), 3500);
      }, spawnDelay);

      // Reanudar música 2s después de aparecer
      const resumeDelay = targetSpawnTime + 2000 - now;
      const tResume = window.setTimeout(() => {
        if (Date.now() >= adminSpawnQueueRef.current.lastScheduledSpawnTime + 1800) {
          backgroundMusic.resumeMusic();
        }
      }, resumeDelay);

      adminSpawnQueueRef.current.activeTimers.push(tWarning, tSpawn, tResume);
    } else if (isGod) {
      // 2. "brainrotgod - solo sale humo arcoirirs (sin snido)"
      // Humo arcoíris místico en la cueva, sin sonido y sin pausar música
      const baseDelay = 3500;
      const minSpacing = 2600;
      const targetSpawnTime = Math.max(now + baseDelay, adminSpawnQueueRef.current.lastScheduledSpawnTime + minSpacing);
      adminSpawnQueueRef.current.lastScheduledSpawnTime = targetSpawnTime;

      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
      setInteractionNotice(`🌈 Convocando Dios ${brainrotName}${mutText} en la cueva...`);

      // +1.8s antes que spawnee: humo arcoíris
      const warningDelay = Math.max(0, targetSpawnTime - 1800 - now);
      const tWarning = window.setTimeout(() => {
        sceneRef.current?.triggerCaveRainbowSmoke(5.5);
        if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
        setInteractionNotice(`🌈 ¡${brainrotName} (Brainrot God) emergerá con humo arcoíris en 2s!`);
      }, warningDelay);

      // Al aparecer en la cinta: humo arcoíris (SIN sonido estridente ni pausa de música)
      const spawnDelay = targetSpawnTime - now;
      const tSpawn = window.setTimeout(() => {
        sceneRef.current?.triggerCaveRainbowSmoke(3.5);
        if (sceneRef.current?.multiplayerManager?.isConnected()) {
          sceneRef.current.multiplayerManager.sendAdminSpawnConveyorBrainrot(type, customDrop, mutation);
        } else {
          sceneRef.current?.spawnRandomBrainrot(type, customDrop, mutation, true);
        }

        if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
        setInteractionNotice(`👑 Admin: ¡${brainrotName}${mutText}${dropText} ha aparecido en la cinta!`);
        noticeTimerRef.current = window.setTimeout(() => setInteractionNotice(null), 3500);
      }, spawnDelay);

      adminSpawnQueueRef.current.activeTimers.push(tWarning, tSpawn);
    } else {
      // 3. Demás brainrots (Común, Raro, Épico, Legendario, Mítico, Secret):
      // Spawnean limpiamente sin humo rojo/arcoíris ni sonidos estridentes
      if (sceneRef.current?.multiplayerManager?.isConnected()) {
        sceneRef.current.multiplayerManager.sendAdminSpawnConveyorBrainrot(type, customDrop, mutation);
      } else {
        sceneRef.current?.spawnRandomBrainrot(type, customDrop, mutation, true);
      }
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
      setInteractionNotice(`👑 Admin: ¡${brainrotName}${mutText}${dropText} spawneado en la cinta!`);
      noticeTimerRef.current = window.setTimeout(() => setInteractionNotice(null), 3000);
    }
  }, []);

  const handleAdminSetSpeed = useCallback((mult: number) => {
    setSpeedMultiplier(mult);
    sceneRef.current?.setSpeedMultiplier(mult);
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    setInteractionNotice(`⚡ Admin: Velocidad cambiada a ${mult}X`);
    noticeTimerRef.current = window.setTimeout(() => setInteractionNotice(null), 2500);
  }, []);

  const handleAdminSetJump = useCallback((mult: number) => {
    setJumpMultiplier(mult);
    sceneRef.current?.setJumpMultiplier(mult);
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    setInteractionNotice(`🦘 Admin: Salto cambiado a ${mult}X`);
    noticeTimerRef.current = window.setTimeout(() => setInteractionNotice(null), 2500);
  }, []);

  const handleAdminToggleTag = useCallback((active: boolean) => {
    setIsAdminTag(active);
    sceneRef.current?.setIsAdminTag(active);
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    setInteractionNotice(active ? '👑 Admin: ¡Nombre cambiado a ADMIN!' : '👑 Admin: Nombre normal');
    noticeTimerRef.current = window.setTimeout(() => setInteractionNotice(null), 2500);
  }, []);

  const handleAdminToggleSkin = useCallback((active: boolean) => {
    setIsAdminSkin(active);
    sceneRef.current?.setAdminSkin(active);
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    setInteractionNotice(active ? '🕷️ Admin: ¡Skin Única Equipada!' : '🕷️ Admin: Skin clásica');
    noticeTimerRef.current = window.setTimeout(() => setInteractionNotice(null), 2500);
  }, []);

  const handleSetMoney = useCallback((newAmount: number, message: string) => {
    const val = Math.max(0, isFinite(newAmount) ? newAmount : 0);
    setMoney(val);
    moneyRef.current = val;
    if (playerNameRef.current) {
      const brs = sceneRef.current ? sceneRef.current.getPlayerBaseBrainrots() : [];
      saveUserProgress(playerNameRef.current, val, brs);
    }
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    setInteractionNotice(message);
    noticeTimerRef.current = window.setTimeout(() => setInteractionNotice(null), 2500);
  }, []);

  const handleAddMoney = useCallback((amount: number, message: string) => {
    setMoney((prev) => {
      const next = Math.max(0, (isFinite(prev) ? prev : 0) + (isFinite(amount) ? amount : 0));
      moneyRef.current = next;
      if (playerNameRef.current) {
        const brs = sceneRef.current ? sceneRef.current.getPlayerBaseBrainrots() : [];
        saveUserProgress(playerNameRef.current, next, brs);
      }
      return next;
    });
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    setInteractionNotice(message);
    noticeTimerRef.current = window.setTimeout(() => setInteractionNotice(null), 2500);
  }, []);

  const handleAdminStartWaveEvent = useCallback((durationSeconds: number) => {
    if (!sceneRef.current) return;
    sceneRef.current.startWaveEvent(durationSeconds);
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    setInteractionNotice(`🌊 ¡Olas activadas por ${Math.round(durationSeconds / 60)} min!`);
    noticeTimerRef.current = window.setTimeout(() => setInteractionNotice(null), 3000);
  }, []);

  const handleAdminStopWaveEvent = useCallback(() => {
    if (!sceneRef.current) return;
    sceneRef.current.stopWaveEvent();
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    setInteractionNotice(`🛑 ¡Evento de olas detenido!`);
    noticeTimerRef.current = window.setTimeout(() => setInteractionNotice(null), 2500);
  }, []);

  const handleAdminSpawnWave = useCallback((type: WaveMutationType) => {
    if (!sceneRef.current) return;
    sceneRef.current.spawnWave(type);
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    const waveName = type === 'normal' ? 'Normal' : type === 'zombie' ? 'Zombie' : 'Galáctica';
    setInteractionNotice(`🌊 ¡Ola ${waveName} lanzada!`);
    noticeTimerRef.current = window.setTimeout(() => setInteractionNotice(null), 2500);
  }, []);

  const handleAdminStartCheeseEvent = useCallback((durationSeconds: number = 1200) => {
    if (!sceneRef.current) return;
    sceneRef.current.startCheeseEvent(durationSeconds);
    setIsCheeseEventActive(true);
    setCheeseEventTimeRemaining(durationSeconds);
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    setInteractionNotice('🧀 ¡CHESSE EVENT ACTIVADO! (20 MIN) 🧀');
    noticeTimerRef.current = window.setTimeout(() => setInteractionNotice(null), 3500);
  }, []);

  const handleAdminStopCheeseEvent = useCallback(() => {
    if (!sceneRef.current) return;
    sceneRef.current.stopCheeseEvent();
    setIsCheeseEventActive(false);
    setCheeseEventTimeRemaining(0);
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    setInteractionNotice('🛑 Chesse Event detenido');
    noticeTimerRef.current = window.setTimeout(() => setInteractionNotice(null), 2500);
  }, []);

  const handleAdminApplyMutation = useCallback((
    targetType: 'conveyor' | 'pedestal' | 'spawn',
    targetId: string | number,
    mutation: WaveMutationType | null
  ) => {
    if (!sceneRef.current) return;
    const res = sceneRef.current.applyMutationToBrainrot(targetType, targetId, mutation);
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    setInteractionNotice(res.message);
    noticeTimerRef.current = window.setTimeout(() => setInteractionNotice(null), 3200);
  }, []);

  // Buying a Brainrot (or battling/reclaiming a contested brainrot walking slowly to a rival base!)
  const handleBuyBrainrot = useCallback(() => {
    const target = nearbyBrainrotRef.current;
    if (!target || !sceneRef.current) return;

    const isContesting =
      target.isWalkingToBase && target.walkingTargetBaseId !== sceneRef.current.playerBase?.id;
    const price = isContesting ? 0 : target.data.price;
    const currentMoney = moneyRef.current;

    if (!isContesting && currentMoney < price) {
      soundManager.playClick();
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
      setInteractionNotice(`❌ Dinero insuficiente (${target.data.name}: ${price}€)`);
      noticeTimerRef.current = window.setTimeout(() => setInteractionNotice(null), 2500);
      return;
    }

    // Ensure Host has our exact up-to-date cash before processing action:buyConveyorBrainrot
    sceneRef.current
      .getMultiplayerManager()
      ?.reportLocalScore(currentMoney, sceneRef.current.playerBase?.getTotalIncomePerSec() || 0);

    const bought = sceneRef.current.buyBrainrot(target);
    if (bought) {
      if (!isContesting) {
        setMoney((prev) => {
          const next = Math.max(0, prev - price);
          moneyRef.current = next;
          if (playerNameRef.current) {
            const brs = sceneRef.current ? sceneRef.current.getPlayerBaseBrainrots() : [];
            saveUserProgress(playerNameRef.current, next, brs);
          }
          return next;
        });
        setIncomePerSec((prev) => prev + target.data.incomePerSec);
      }
      soundManager.playCoin();
      soundManager.speakBrainrotName(target.data.name);

      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
      setInteractionNotice(
        isContesting
          ? `⚔️ ¡Ganaste la batalla por ${target.data.name}! Ahora camina 🐢 hacia TU BASE`
          : `🎉 ¡Compraste ${target.data.name}! Caminando 🐢 a tu base (¡Defiéndelo!)`
      );
      noticeTimerRef.current = window.setTimeout(() => setInteractionNotice(null), 3000);
      setNearbyBrainrot(null);
    }
  }, []);

  const handleBuyBrainrotRef = useRef(handleBuyBrainrot);
  handleBuyBrainrotRef.current = handleBuyBrainrot;

  // Collecting cash from base pedestal by pressing 'I'
  const handleCollectPedestalCash = useCallback(() => {
    if (!sceneRef.current) return;
    const collected = sceneRef.current.collectCashFromNearbyPedestal();
    if (collected > 0) {
      setMoney((prev) => {
        const next = (isFinite(prev) ? prev : 0) + collected;
        moneyRef.current = next;
        if (playerNameRef.current) {
          const brs = sceneRef.current ? sceneRef.current.getPlayerBaseBrainrots() : [];
          saveUserProgress(playerNameRef.current, next, brs);
        }
        return next;
      });
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
      setInteractionNotice(`💰 +${formatSimplifiedMoney(collected)}`);
      noticeTimerRef.current = window.setTimeout(() => setInteractionNotice(null), 2500);
    } else {
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
      setInteractionNotice(`⏳ Generando dinero...`);
      noticeTimerRef.current = window.setTimeout(() => setInteractionNotice(null), 1800);
    }
  }, []);
  const handleCollectPedestalCashRef = useRef(handleCollectPedestalCash);
  handleCollectPedestalCashRef.current = handleCollectPedestalCash;

  // Selling a Brainrot from the player's base pedestal
  const handleSellBrainrot = useCallback(() => {
    if (!sceneRef.current) return;
    const res = sceneRef.current.sellNearbyBrainrot();
    if (res.success) {
      setMoney((prev) => {
        const next = (isFinite(prev) ? prev : 0) + res.refund;
        moneyRef.current = next;
        if (playerNameRef.current) {
          const brs = sceneRef.current ? sceneRef.current.getPlayerBaseBrainrots() : [];
          saveUserProgress(playerNameRef.current, next, brs);
        }
        return next;
      });
      setIncomePerSec((prev) => Math.max(0, prev - (res.incomeLost || 0)));
      setNearbyPedestal(null);
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
      setInteractionNotice(`💸 ¡Vendiste ${res.name} por +${formatSimplifiedMoney(res.refund)} €!`);
      noticeTimerRef.current = window.setTimeout(() => setInteractionNotice(null), 3200);
    }
  }, []);
  const handleSellBrainrotRef = useRef(handleSellBrainrot);
  handleSellBrainrotRef.current = handleSellBrainrot;

  // Daily Roulette Prize Handler
  const handleRoulettePrizeWon = useCallback(
    (prize: RouletteSlice) => {
      setRouletteStatus(getRouletteSpinState());
      switch (prize.id) {
        case 'stack_of_cash': {
          handleAddMoney(5000, '🎉 ¡Has ganado Stack of Cash (+5.000 €)!');
          break;
        }
        case 'cash_2x_multi': {
          setIncomePerSec((prev) => Math.max(100, prev * 2));
          handleAddMoney(25000, '🎉 ¡Has ganado 2x Cash Multi (+25.000 €)!');
          break;
        }
        case 'aqua_slap': {
          setHasAquaSlap(true);
          hasAquaSlapRef.current = true;
          setActiveToolItem('aqua_slap');
          soundManager.playAquaSlap();
          handleAddMoney(15000, '🎉 ¡Has ganado Aqua Slap (Arma Exclusiva + 15.000 €)!');
          break;
        }
        case 'server_luck_2x': {
          sceneRef.current?.spawnRandomBrainrot('la_esok_sekolah');
          handleAddMoney(25000, '🎉 ¡Has ganado 2x Server Luck (+25.000 €)!');
          break;
        }
        case 'darkness_base': {
          if (sceneRef.current?.playerBase) {
            sceneRef.current.playerBase.lockBase(120);
          }
          handleAddMoney(50000, '🎉 ¡Has ganado Darkness Base (+50.000 €)!');
          break;
        }
        case 'firework_event': {
          sceneRef.current?.startWaveEvent(300);
          handleAddMoney(100000, '🎉 ¡Has ganado Firework Event (+100.000 €)!');
          break;
        }
        case 'secret_lucky_rot': {
          if (sceneRef.current?.playerBase) {
            sceneRef.current.playerBase.addBrainrotToPedestal(BRAINROT_TYPES['lucky_block_secret']);
            const brs = sceneRef.current.getPlayerBaseBrainrots();
            if (playerNameRef.current) {
              saveUserProgress(playerNameRef.current, moneyRef.current, brs);
            }
          }
          if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
          setInteractionNotice('🎉 ¡Has ganado Secret Lucky Rot (Neon)!');
          noticeTimerRef.current = window.setTimeout(() => setInteractionNotice(null), 4500);
          break;
        }
        case 'grande_lucky_rot': {
          if (sceneRef.current?.playerBase) {
            sceneRef.current.playerBase.addBrainrotToPedestal({
              ...BRAINROT_TYPES['lucky_block_secret'],
              name: 'Grande Lucky Rot (Secret)',
              customDrop: 'canneloni_dragoni',
            });
            const brs = sceneRef.current.getPlayerBaseBrainrots();
            if (playerNameRef.current) {
              saveUserProgress(playerNameRef.current, moneyRef.current, brs);
            }
          }
          handleAddMoney(5000000, '🎉 ¡Has ganado Grande Lucky Rot (Secret + 5M €)!');
          break;
        }
      }
    },
    [handleAddMoney]
  );

  // Spin the 3D Roulette Wheel directly on the map (max 1 spin per day, takes ~2.5s and awards a prize!)
  const handleSpinRoulette3D = useCallback(() => {
    const booth = sceneRef.current?.rouletteBooth;
    if (!booth || booth.isWheelSpinning() || isSpinningRoulette3DRef.current) return;

    const currentSpinState = getRouletteSpinState();
    if (!currentSpinState.canSpin) {
      soundManager.playError();
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
      setInteractionNotice(
        `⏳ Ya usaste tu girada diaria (máx. 1 al día). Próximo giro en ${formatCooldownHMS(currentSpinState.remainingMs)}`
      );
      noticeTimerRef.current = window.setTimeout(() => setInteractionNotice(null), 4000);
      return;
    }

    // Record daily spin used (max 1 per day)
    recordRouletteSpinUsed();
    setRouletteStatus(getRouletteSpinState());

    // Pick weighted prize
    const totalWeight = ROULETTE_SLICES.reduce((acc, s) => acc + s.probability, 0);
    let r = Math.random() * totalWeight;
    let chosenPrize = ROULETTE_SLICES[ROULETTE_SLICES.length - 1];
    for (let i = 0; i < ROULETTE_SLICES.length; i++) {
      r -= ROULETTE_SLICES[i].probability;
      if (r <= 0) {
        chosenPrize = ROULETTE_SLICES[i];
        break;
      }
    }

    setIsSpinningRoulette3D(true);
    isSpinningRoulette3DRef.current = true;
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    setInteractionNotice('🎡 Girando ruleta...');

    booth.spinWheel(chosenPrize, 2.5, (wonPrize) => {
      setIsSpinningRoulette3D(false);
      isSpinningRoulette3DRef.current = false;
      soundManager.playCelebration();
      handleRoulettePrizeWon(wonPrize);
    });
  }, [handleRoulettePrizeWon]);
  const handleSpinRoulette3DRef = useRef(handleSpinRoulette3D);
  handleSpinRoulette3DRef.current = handleSpinRoulette3D;

  const handleStealBrainrot = useCallback(() => {
    const target = nearbyStealRef.current;
    if (!target || !sceneRef.current) return;
    const res = sceneRef.current.stealBrainrot(target.baseId, target.pedestalIndex);
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    setInteractionNotice(res.message);
    noticeTimerRef.current = window.setTimeout(() => setInteractionNotice(null), 5000);
    if (res.success) {
      setNearbySteal(null);
    }
  }, []);
  const handleStealBrainrotRef = useRef(handleStealBrainrot);
  handleStealBrainrotRef.current = handleStealBrainrot;

  // Toggle Carry Brainrot in Hands (Key [G] or Button)
  const handleToggleCarryBrainrot = useCallback(() => {
    if (!sceneRef.current) return;
    const res = sceneRef.current.toggleCarryBrainrot();
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    setInteractionNotice(res.message);
    noticeTimerRef.current = window.setTimeout(() => setInteractionNotice(null), 4000);
  }, []);
  const handleToggleCarryBrainrotRef = useRef(handleToggleCarryBrainrot);
  handleToggleCarryBrainrotRef.current = handleToggleCarryBrainrot;

  // Start Saturno 3-Player Ritual (Key [R] or Button)
  const handleStartSaturnoRitual = useCallback(() => {
    if (!sceneRef.current) return;
    const res = sceneRef.current.startSaturnoRitual();
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    setInteractionNotice(res.message);
    noticeTimerRef.current = window.setTimeout(() => setInteractionNotice(null), 5500);
  }, []);
  const handleStartSaturnoRitualRef = useRef(handleStartSaturnoRitual);
  handleStartSaturnoRitualRef.current = handleStartSaturnoRitual;

  // Initialize Three.js Scene: Runs ONCE and is never reloaded by money generation
  useEffect(() => {
    if (!containerRef.current) return;

    const scene = new MapScene(containerRef.current, DEFAULT_CONFIG);
    scene.isLoginCornerCamera = isNameModalOpenRef.current || isRoomLobbyOpenRef.current;
    sceneRef.current = scene;

    if (playerSkinRef.current) {
      scene.setSkin(playerSkinRef.current);
    }

    // Listen for nearby brainrot detection
    scene.onNearbyCoconut = (brainrot) => {
      setNearbyBrainrot(brainrot);
    };

    // Listen for nearby pedestal with cash in player's base
    scene.onNearbyPedestal = (pedestal) => {
      setNearbyPedestal(pedestal);
    };

    // Listen for nearby stealable brainrot in opponent base
    scene.onNearbySteal = (stealInfo) => {
      setNearbySteal(stealInfo);
    };

    // Listen for stolen brainrot delivered to player's base
    scene.onStolenDelivered = (info) => {
      const bData = BRAINROT_TYPES[info.type];
      if (bData) {
        setIncomePerSec((prev) => prev + bData.incomePerSec);
      }
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
      setInteractionNotice(`🎉 ¡Llegaste a tu base con éxito! ¡${info.name} ya está en tu pedestal!`);
      noticeTimerRef.current = window.setTimeout(() => setInteractionNotice(null), 5500);
    };

    // Listen for shop booth proximity
    scene.onShopProximity = (isNear) => {
      setIsNearShop(isNear);
      isNearShopRef.current = isNear;
    };

    // Listen for roulette booth proximity
    scene.onRouletteProximity = (isNear) => {
      setIsNearRoulette(isNear);
      isNearRouletteRef.current = isNear;
    };

    // Listen for code terminal platform proximity
    scene.onCodeTerminalProximity = (isNear) => {
      setIsNearCodeTerminal(isNear);
      isNearCodeTerminalRef.current = isNear;
    };

    // Listen for Fuse Machine proximity & state updates
    scene.onFuseMachineProximity = (isNear, state, remainingSec) => {
      setIsNearFuseMachine(isNear);
      isNearFuseMachineRef.current = isNear;
      setFuseMachineState(state);
      fuseMachineStateRef.current = state;
      setFuseRemainingSeconds(remainingSec);
    };

    // Listen for Trade Machine proximity in player base
    scene.onTradeMachineProximity = (isNear) => {
      setIsNearTradeMachine(isNear);
      isNearTradeMachineRef.current = isNear;
    };

    // Listen for Saturno 3-player Ritual Altar proximity & readiness
    scene.onSaturnoRitualProximity = (isNear, canStart, message) => {
      setSaturnoRitualInfo({ isNear, canStart, message });
    };

    // Listen for carried brainrot changes
    scene.onCarriedBrainrotChanged = (_type, name) => {
      setCarriedBrainrotName(name || null);
    };

    // When the 15 minutes finish on the Fuse Machine ("y cuando pasen los 15 minutos... te salga una aviso de la maquina esta lista")
    scene.onFuseMachineReady = () => {
      setFuseMachineState('ready');
      setFuseRemainingSeconds(0);
      setRareSpawnNotice('🔔 ¡AVISO: La Máquina de Fusiones está LISTA!\nVe a la máquina y pulsa [E] para abrirla');
      if (rareSpawnTimerRef.current) clearTimeout(rareSpawnTimerRef.current);
      rareSpawnTimerRef.current = window.setTimeout(() => setRareSpawnNotice(null), 7000);
    };

    // When player presses E on the ready Fuse Machine and the 3s smoke starts
    scene.onFuseSmokeStarted = (_resultType, rarity) => {
      const isEternal = rarity === 'Eternal' || rarity === 'GOAT';
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
      setInteractionNotice(
        isEternal
          ? '🔴💨 ¡HUMO ROJO! ¡Algo ETERNAL está saliendo de la Máquina de Fusiones...!'
          : '⚫💨 ¡HUMO NEGRO! ¡Algo SECRET está saliendo de la Máquina de Fusiones...!'
      );
      noticeTimerRef.current = window.setTimeout(() => setInteractionNotice(null), 3500);
    };

    // After the 3s smoke, the Brainrot emerges from the machine and walks to TU BASE!
    scene.onFuseBrainrotEmerged = (resultType, name, rarity) => {
      const bData = BRAINROT_TYPES[resultType];
      if (bData) {
        setIncomePerSec((prev) => prev + bData.incomePerSec);
      }
      setRareSpawnNotice(`🎉 ¡De la Máquina de Fusiones te ha salido: ${name} (${rarity})!\n¡Ya va caminando hacia TU BASE!`);
      if (rareSpawnTimerRef.current) clearTimeout(rareSpawnTimerRef.current);
      rareSpawnTimerRef.current = window.setTimeout(() => setRareSpawnNotice(null), 6500);
    };

    // Listen for rare spawn notifications (e.g. 67 legendario)
    scene.onRareSpawn = (msg) => {
      setRareSpawnNotice(msg);
      if (rareSpawnTimerRef.current) clearTimeout(rareSpawnTimerRef.current);
      rareSpawnTimerRef.current = window.setTimeout(() => setRareSpawnNotice(null), 4500);
      if (scene.getMultiplayerManager()?.isHost()) {
        scene.getMultiplayerManager().broadcastRareSpawnAlert(msg);
      }
    };

    // Show clear notification when another player buys a brainrot from the shared carpa
    scene.onConveyorBuyNotice = (buyerName, brainrotName, _targetBaseId, isContesting) => {
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
      setInteractionNotice(
        isContesting
          ? `⚔️ ¡${buyerName} reclamó ${brainrotName} y va hacia su base!`
          : `🛒 ¡${buyerName} compró ${brainrotName} de la carpa!`
      );
      noticeTimerRef.current = window.setTimeout(() => setInteractionNotice(null), 3500);
    };

    // Dramatic entrance for any natural Eternal / GOAT / Absolute brainrot
    scene.onEternalSpawned = (_brainrot) => {
      backgroundMusic.pauseMusic();
      soundManager.playAdminSpawnSound(); // Plays strictly ONCE
      window.setTimeout(() => {
        backgroundMusic.resumeMusic();
      }, 2000);
    };

    // Listen for rival thief and security alerts ("¡TE ESTAN ROBANDO UN BRAINROT!")
    scene.onRivalAlert = (msg, alertType) => {
      setRivalAlert({ message: msg, type: alertType });
      if (rivalAlertTimerRef.current) clearTimeout(rivalAlertTimerRef.current);
      rivalAlertTimerRef.current = window.setTimeout(() => setRivalAlert(null), 5000);
    };

    // Wave Manager Event Callbacks (User request: "en los mensajes no ponga tantos detalles")
    if (scene.waveManager) {
      scene.waveManager.onWaveSpawned = (type) => {
        const wName = type === 'normal' ? 'Normal' : type === 'zombie' ? 'Zombie' : 'Galáctica';
        if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
        setInteractionNotice(`🌊 ¡Ola ${wName}!`);
        noticeTimerRef.current = window.setTimeout(() => setInteractionNotice(null), 2500);
      };

      scene.waveManager.onBrainrotMutated = (brainrotName, mutType, boost) => {
        if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
        const icon = mutType === 'normal' ? '🌊' : mutType === 'zombie' ? '🧟' : '🌌';
        setInteractionNotice(`${icon} ¡${brainrotName} mutó! (+${boost}%)`);
        noticeTimerRef.current = window.setTimeout(() => setInteractionNotice(null), 3000);
      };
    }

    // Chesse Event change listener (updates live countdown and HUD banner)
    scene.onCheeseEventChange = (isActive, timeRemaining) => {
      setIsCheeseEventActive(isActive);
      setCheeseEventTimeRemaining(timeRemaining);
    };

    // When server assigns base to this player, set owner name on sign & restore their saved brainrots
    scene.onPlayerBaseAssigned = (_baseId: string) => {
      const currentName = playerNameRef.current;
      if (currentName) {
        scene.setPlayerName(currentName);
      }
      if (pendingSavedBrainrotsRef.current && pendingSavedBrainrotsRef.current.length > 0) {
        scene.restorePlayerBaseBrainrots(pendingSavedBrainrotsRef.current);
      }
    };

    // When brainrots change on player's base (bought, stolen, recovered, fused, delivered)
    scene.onBrainrotListChanged = () => {
      if (scene.playerBase) {
        const totalInc = scene.playerBase.getTotalIncomePerSec();
        setIncomePerSec(totalInc);
      }
      if (playerNameRef.current) {
        saveUserProgress(
          playerNameRef.current,
          moneyRef.current,
          scene.getPlayerBaseBrainrots()
        );
      }
    };

    // Setup multiplayer player list listener
    const mp = scene.getMultiplayerManager();
    if (mp) {
      const updatePlayersList = (remotePlayers: RemotePlayer[]) => {
        const list: LocalPlayerInfo[] = [
          {
            id: mp.getSocketId() || 'self',
            name: scene.character.playerName || 'Tú',
            skin: playerSkinRef.current,
            isSitting: scene.character.isSitting,
            isTalkingWithFriend: scene.character.isTalkingWithFriend,
            isSelf: true,
          },
          ...remotePlayers.map((rp) => ({
            id: rp.id,
            name: rp.name,
            skin: rp.skin,
            isSitting: rp.isSitting,
            isTalkingWithFriend: rp.isTalkingWithFriend,
            isSelf: false,
          })),
        ];
        setConnectedPlayers(list);
      };

      mp.onPlayersUpdated = updatePlayersList;
      mp.onConnectionStateChanged = (nextState) => {
        setP2pConnectionState(nextState);
        if (!isRoomLobbyOpenRef.current && !isNameModalOpenRef.current) {
          if (nextState.status === 'ready') {
            if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
            setInteractionNotice(`✅ ${nextState.statusMessage}`);
            noticeTimerRef.current = window.setTimeout(() => setInteractionNotice(null), 4000);
          } else if (nextState.status === 'error' || nextState.status === 'disconnected') {
            if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
            setInteractionNotice(`⚠️ ${nextState.errorMessage || nextState.statusMessage}`);
            noticeTimerRef.current = window.setTimeout(() => setInteractionNotice(null), 5000);
          }
        }
      };
      mp.onAuthoritativeScoreSync = (data) => {
        setMoney(data.money);
        moneyRef.current = data.money;
        if (typeof data.incomePerSec === 'number') {
          setIncomePerSec(data.incomePerSec);
        }
        if (data.notice) {
          if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
          setInteractionNotice(data.notice);
          noticeTimerRef.current = window.setTimeout(() => setInteractionNotice(null), 3500);
        }
      };
      updatePlayersList(mp.getRemotePlayers());

      // Trade events
      mp.onTradeRequestIncoming = (data) => {
        setIncomingTradeRequest(data);
      };

      mp.onTradeRequestDeclined = (data) => {
        setPendingTradePlayerId(null);
        setPendingTradePlayerName(null);
        setTradeErrorMessage(`${data.byPlayerName} rechazó la solicitud de trade.`);
        setTimeout(() => setTradeErrorMessage(null), 4000);
      };

      mp.onTradeError = (data) => {
        setTradeErrorMessage(data.message);
        setTimeout(() => setTradeErrorMessage(null), 4000);
      };

      mp.onTradeStarted = (data) => {
        setPendingTradePlayerId(null);
        setPendingTradePlayerName(null);
        setIncomingTradeRequest(null);
        refreshBasePedestalsForTrade();
        setActiveTradeSession({
          tradeId: data.tradeId,
          partnerId: data.partnerId,
          partnerName: data.partnerName,
          partnerOffer: [],
          myOffer: [],
          partnerReady: false,
          myReady: false,
          countdown: null,
        });
        setIsTradeModalOpen(true);
        isTradeModalOpenRef.current = true;
        soundManager.playTradeChime();
      };

      mp.onTradePartnerOfferUpdated = (data) => {
        setActiveTradeSession((prev) => {
          if (!prev) return null;
          return {
            ...prev,
            partnerOffer: data.offer || [],
            partnerReady: !!data.partnerReady,
            myReady: !!data.yourReady,
            countdown: null,
          };
        });
      };

      mp.onTradePartnerReadyChanged = (data) => {
        setActiveTradeSession((prev) => {
          if (!prev) return null;
          return {
            ...prev,
            partnerReady: !!data.ready,
          };
        });
      };

      mp.onTradeCountdownStarted = (data) => {
        setActiveTradeSession((prev) => (prev ? { ...prev, countdown: data.seconds } : null));
        let sec = data.seconds;
        const cTimer = setInterval(() => {
          sec -= 1;
          if (sec <= 0) {
            clearInterval(cTimer);
          } else {
            setActiveTradeSession((prev) => (prev ? { ...prev, countdown: sec } : null));
          }
        }, 1000);
      };

      mp.onTradeCountdownAborted = () => {
        setActiveTradeSession((prev) => (prev ? { ...prev, countdown: null } : null));
      };

      mp.onTradeCompleted = (data) => {
        soundManager.playTradeSuccess();
        const pBase = sceneRef.current?.playerBase;
        if (pBase) {
          // Remove given items
          const currentItems = pBase.getBrainrots();
          const toRemove: number[] = [];
          data.given.forEach((g: any) => {
            const idx = currentItems.findIndex(
              (item, i) => !toRemove.includes(i) && (item.type === g.type || item.name === g.name)
            );
            if (idx !== -1) {
              toRemove.push(idx);
            }
          });
          if (toRemove.length > 0) {
            const rem = pBase.removeBrainrotsByIndices(toRemove);
            if (rem.removedIncomePerSec > 0) {
              setIncomePerSec((prev) => Math.max(1, prev - rem.removedIncomePerSec));
            }
          }

          // Add received items
          let totalAdded = 0;
          data.received.forEach((r: any) => {
            const proto = BRAINROT_TYPES[r.type as BrainrotType];
            const added = pBase.addBrainrotToPedestal({
              id: r.type,
              name: r.name,
              incomePerSec: proto?.incomePerSec || 1,
            });
            if (added) {
              totalAdded += proto?.incomePerSec || 1;
            }
          });
          if (totalAdded > 0) {
            setIncomePerSec((prev) => prev + totalAdded);
          }

          // Sync base state and save progress
          mp.sendBaseBrainrots(pBase.id, pBase.getSavedBrainrots());
          if (playerNameRef.current) {
            saveUserProgress(
              playerNameRef.current,
              moneyRef.current,
              pBase.getSavedBrainrots()
            );
          }
        }

        setActiveTradeSession(null);
        setIsTradeModalOpen(false);
        isTradeModalOpenRef.current = false;
        if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
        setInteractionNotice(`🎉 ¡Trade completado con éxito! Recibiste ${data.received.length} Brainrots de ${data.partnerName}.`);
        noticeTimerRef.current = window.setTimeout(() => setInteractionNotice(null), 6000);
      };

      mp.onTradeCancelled = (data) => {
        setActiveTradeSession(null);
        setIsTradeModalOpen(false);
        isTradeModalOpenRef.current = false;
        if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
        setInteractionNotice(`❌ ${data.reason}`);
        noticeTimerRef.current = window.setTimeout(() => setInteractionNotice(null), 4500);
      };
    }

    // Listen for base interactions (yellow lock pad, entrance)
    scene.onBaseInteraction = (type: string) => {
      if (noticeTimerRef.current) {
        clearTimeout(noticeTimerRef.current);
      }
      if (type.startsWith('locked_')) {
        soundManager.playLaser();
        setInteractionNotice('🛡️ ¡BASE BLOQUEADA (60s)! Los rayos láser impiden que roben tus brainrots.');
      } else if (type.startsWith('already_locked_')) {
        setInteractionNotice('⚡ La base ya está protegida con láseres activos.');
      } else if (type.startsWith('yellow_')) {
        soundManager.playCoin();
        setMoney((prev) => {
          const bonus = 15;
          const next = prev + bonus;
          moneyRef.current = next;
          return next;
        });
        setInteractionNotice(`⭐ ¡Cobraste +15€ en TU BASE!`);
      } else if (type.startsWith('cash_')) {
        const collected = parseInt(type.replace('cash_', ''), 10) || 0;
        if (collected > 0) {
          soundManager.playCoin();
          setMoney((prev) => {
            const next = (isFinite(prev) ? prev : 0) + collected;
            moneyRef.current = next;
            if (playerNameRef.current) {
              const brs = sceneRef.current ? sceneRef.current.getPlayerBaseBrainrots() : [];
              saveUserProgress(playerNameRef.current, next, brs);
            }
            return next;
          });
          setInteractionNotice(`💰 +${formatSimplifiedMoney(collected)}`);
        }
      } else if (type.startsWith('green_')) {
        // Silently stepped onto pedestal mat - notice eliminated as requested
      }
      noticeTimerRef.current = window.setTimeout(() => {
        setInteractionNotice(null);
      }, 2600);
    };

    let animationFrameId: number;
    let lastTime = performance.now();

    const animate = (time: number) => {
      animationFrameId = requestAnimationFrame(animate);
      const delta = Math.min((time - lastTime) / 1000, 0.1);
      lastTime = time;

      // 1. Calculate input vector from keys
      const keys = keysRef.current;
      let kbX = 0;
      let kbZ = 0;

      if (keys['KeyW'] || keys['ArrowUp']) kbZ += 1;
      if (keys['KeyS'] || keys['ArrowDown']) kbZ -= 1;
      if (keys['KeyA'] || keys['ArrowLeft']) kbX -= 1;
      if (keys['KeyD'] || keys['ArrowRight']) kbX += 1;

      // Normalize keyboard vector if moving diagonally
      const kbLen = Math.hypot(kbX, kbZ);
      if (kbLen > 0) {
        kbX /= kbLen;
        kbZ /= kbLen;
        // Movement cancels dance emote
        setActiveEmote(null);
        activeEmoteRef.current = null;
      }

      // Gamepad Controller (Mando) Polling
      const gamepads = typeof navigator.getGamepads === 'function' ? navigator.getGamepads() : [];
      let gpX = 0;
      let gpZ = 0;
      let gpCamYaw = 0;
      let gpCamPitch = 0;
      let gpSprint = false;
      let gpBuyHeld = false;

      const applyDeadzone = (val: number, deadzone = 0.16) => {
        if (Math.abs(val) < deadzone) return 0;
        const sign = Math.sign(val);
        return sign * ((Math.abs(val) - deadzone) / (1 - deadzone));
      };

      const prevButtons = prevGamepadButtonsRef.current;

      for (let g = 0; g < gamepads.length; g++) {
        const gp = gamepads[g];
        if (!gp || !gp.connected) continue;

        // Left Analog Stick (Movement)
        const lx = applyDeadzone(gp.axes[0] || 0);
        const ly = applyDeadzone(gp.axes[1] || 0);
        if (Math.hypot(lx, ly) > 0.05) {
          gpX += lx;
          gpZ -= ly; // Gamepad Stick up is negative Y
          setActiveEmote(null);
          activeEmoteRef.current = null;
        }

        // D-Pad buttons: 12 Up, 14 Left, 15 Right for movement
        if (gp.buttons[12]?.pressed) { gpZ += 1; setActiveEmote(null); activeEmoteRef.current = null; }
        if (gp.buttons[14]?.pressed) { gpX -= 1; setActiveEmote(null); activeEmoteRef.current = null; }
        if (gp.buttons[15]?.pressed) { gpX += 1; setActiveEmote(null); activeEmoteRef.current = null; }

        // D-Pad Down (Btn 13): Mantener 0.50s para abrir la Rueda de Emotes
        if (gp.buttons[13]?.pressed) {
          gamepadDpadDownHoldRef.current += delta;
          if (gamepadDpadDownHoldRef.current >= 0.5 && !gamepadDpadEmoteTriggeredRef.current) {
            gamepadDpadEmoteTriggeredRef.current = true;
            soundManager.playEmoteOpen();
            setIsEmoteWheelOpen((prev) => !prev);
          }
        } else {
          gamepadDpadDownHoldRef.current = 0;
          gamepadDpadEmoteTriggeredRef.current = false;
        }

        // Right Analog Stick (Camera Look / Rotation)
        const rx = applyDeadzone(gp.axes[2] || 0);
        const ry = applyDeadzone(gp.axes[3] || 0);
        if (Math.hypot(rx, ry) > 0.05) {
          gpCamYaw += rx * delta * 2.8;
          // Arriba/Abajo corregido (no invertido): empujar stick arriba mira hacia arriba, empujar abajo mira hacia abajo
          gpCamPitch += ry * delta * 2.0;
        }

        // Gamepad Buttons:
        // A / Cross (Btn 0): Salto
        if (gp.buttons[0]?.pressed && !prevButtons[0]) {
          scene.character.jump();
          setActiveEmote(null);
          activeEmoteRef.current = null;
        }

        // R Stick Click / R3 (Btn 11) & B / Circle (Btn 1): Deslizarse en el suelo (Barrida / Slide)
        if ((gp.buttons[11]?.pressed && !prevButtons[11]) || (gp.buttons[1]?.pressed && !prevButtons[1])) {
          scene.character.triggerSlide(scene.cameraYaw);
        }

        // X / Square (Btn 2): Recoger Dinero de Pedestal
        if (gp.buttons[2]?.pressed && !prevButtons[2]) {
          handleCollectPedestalCashRef.current();
        }

        // Y / Triangle (Btn 3): Comprar Brainrot o Recoger Dinero
        if (gp.buttons[3]?.pressed && !prevButtons[3]) {
          if (nearbyBrainrotRef.current) {
            handleBuyBrainrotRef.current();
          }
          handleCollectPedestalCashRef.current();
        }
        if (gp.buttons[3]?.pressed) {
          gpBuyHeld = true;
        }

        // LB (Btn 4), LT (Btn 6 > 0.25), L3 (Btn 10): Correr / Sprint
        if (
          gp.buttons[4]?.pressed ||
          (gp.buttons[6] && gp.buttons[6].value > 0.25) ||
          gp.buttons[10]?.pressed
        ) {
          gpSprint = true;
        }

        // RB (Btn 5), RT (Btn 7 > 0.25): Mantener para Comprar Brainrot o Abrir Tienda
        if (
          gp.buttons[5]?.pressed ||
          (gp.buttons[7] && gp.buttons[7].value > 0.25)
        ) {
          gpBuyHeld = true;
        }

        // Select / Back / Share (Btn 8): Abrir Terminal de Códigos
        if (gp.buttons[8]?.pressed && !prevButtons[8]) {
          handleOpenCodesRef.current();
        }

        // Start / Menu / Options (Btn 9): Abrir Panel Admin si tiene acceso
        if (gp.buttons[9]?.pressed && !prevButtons[9]) {
          if (isAdminTagRef.current) {
            handleOpenAdminPanel();
          }
        }

        // Update button history for rising edge detection
        for (let b = 0; b < gp.buttons.length; b++) {
          prevButtons[b] = gp.buttons[b]?.pressed || false;
        }
      }

      // Rotate camera from Right Stick
      if (gpCamYaw !== 0 || gpCamPitch !== 0) {
        scene.rotateCamera(gpCamYaw, gpCamPitch);
      }

      // Merge keyboard, touch joystick, and gamepad
      const touch = touchDirRef.current;
      let finalX = kbX + touch.x + gpX;
      let finalZ = kbZ + touch.z + gpZ;

      const finalLen = Math.hypot(finalX, finalZ);
      if (finalLen > 1) {
        finalX /= finalLen;
        finalZ /= finalLen;
      }

      const activeSprinting =
        keys['ShiftLeft'] || keys['ShiftRight'] || isSprintingRef.current || gpSprint;

      const isBuyActionActive = keys['KeyE'] || gpBuyHeld;

      // 2. Hold 'E' or Gamepad RB/RT to Buy logic (0.50 seconds duration)
      if (isBuyActionActive && nearbyBrainrotRef.current) {
        eHoldAccumulatorRef.current += delta;
        const progress = Math.min(eHoldAccumulatorRef.current / 0.5, 1.0);
        setEHoldProgress(progress);
        if (eHoldAccumulatorRef.current >= 0.5) {
          handleBuyBrainrotRef.current();
          eHoldAccumulatorRef.current = 0;
          setEHoldProgress(0);
        }
      } else if (eHoldAccumulatorRef.current > 0 && !isBuyActionActive) {
        eHoldAccumulatorRef.current = 0;
        setEHoldProgress(0);
      }

      // 3. Hold 'E' or Gamepad RB/RT to Open Shop (Fishini Mechinini) (0.35 seconds duration)
      if (isBuyActionActive && isNearShopRef.current && !nearbyBrainrotRef.current) {
        eHoldShopAccumulatorRef.current += delta;
        const sProgress = Math.min(eHoldShopAccumulatorRef.current / 0.35, 1.0);
        setEHoldShopProgress(sProgress);
        if (eHoldShopAccumulatorRef.current >= 0.35) {
          handleOpenShopRef.current();
          eHoldShopAccumulatorRef.current = 0;
          setEHoldShopProgress(0);
        }
      } else if (eHoldShopAccumulatorRef.current > 0 && !isBuyActionActive) {
        eHoldShopAccumulatorRef.current = 0;
        setEHoldShopProgress(0);
      }

      // Update scene & physics
      scene.isLoginCornerCamera = isNameModalOpenRef.current || isRoomLobbyOpenRef.current;
      scene.update(delta, { x: finalX, z: finalZ }, activeSprinting);

      // Check sitting & bench status
      const isSittingNow = scene.character.isSitting;
      setIsSittingBench(isSittingNow);
      if (!isSittingNow && scene.benchManager) {
        const nearBench = scene.benchManager.getNearestBench(scene.character.position, 3.8);
        const canSit = !!nearBench && !nearBench.bench.isFull();
        setCanSitBench(canSit);
        canSitBenchRef.current = canSit;
      } else {
        setCanSitBench(false);
        canSitBenchRef.current = false;
      }
    };

    animationFrameId = requestAnimationFrame(animate);

    // Resize observer
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        scene.handleResize(width, height);
      }
    });
    resizeObserver.observe(containerRef.current);

    // Keyboard handlers
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;

      // Open / Toggle Chat on 'KeyT'
      if (e.code === 'KeyT') {
        e.preventDefault();
        setIsChatOpen((prev) => {
          const next = !prev;
          isChatOpenRef.current = next;
          if (next) {
            document.exitPointerLock?.();
          }
          return next;
        });
        return;
      }

      keysRef.current[e.code] = true;

      // Slide on Ctrl (Athletic slide while running)
      if (e.code === 'ControlLeft' || e.code === 'ControlRight') {
        scene.character.triggerSlide(scene.cameraYaw);
      }

      // Collect cash from brainrot pedestal in base on 'I'
      if (e.code === 'KeyI') {
        handleCollectPedestalCashRef.current();
      }

      // Sell brainrot from base pedestal on 'V'
      if (e.code === 'KeyV') {
        handleSellBrainrotRef.current();
      }

      // Carry brainrot toggle on 'KeyG' (pick up from base pedestal or put down)
      if (e.code === 'KeyG') {
        handleToggleCarryBrainrotRef.current();
      }

      // Trigger Saturno Ritual if near altar on 'KeyR', otherwise open Daily Roulette
      if (e.code === 'KeyR') {
        if (!isChatOpenRef.current && !isNameModalOpenRef.current) {
          if (saturnoRitualInfoRef.current?.isNear) {
            handleStartSaturnoRitualRef.current();
          } else {
            setIsRouletteOpen((prev) => !prev);
          }
        }
      }

      // Toggle Server Players Popup on 'Tab'
      if (e.code === 'Tab') {
        e.preventDefault();
        setIsTabPlayersOpen((prev) => !prev);
        return;
      }

      // Tool Hotkeys: 1 (Bate - default), 2 (Speed - if bought), 3 (SpeedJump - if bought), 4 (Aqua Slap - if won)
      if (e.code === 'Digit1') {
        setActiveToolItem((prev) => (prev === 'bat' ? null : 'bat'));
      } else if (e.code === 'Digit2') {
        if (speedLevelRef.current > 0) {
          setActiveToolItem((prev) => (prev === 'speed' ? null : 'speed'));
        }
      } else if (e.code === 'Digit3') {
        if (hasSpeedJumpRef.current) {
          setActiveToolItem((prev) => (prev === 'speed_jump' ? null : 'speed_jump'));
        }
      } else if (e.code === 'Digit4') {
        if (hasAquaSlapRef.current) {
          setActiveToolItem((prev) => (prev === 'aqua_slap' ? null : 'aqua_slap'));
        }
      }

      // Swing Baseball Bat or Aqua Slap on KeyF or Left Click
      if (
        e.code === 'KeyF' &&
        (activeToolItemRef.current === 'bat' || activeToolItemRef.current === 'aqua_slap')
      ) {
        handleSwingBat();
      }

      // Steal Brainrot on 'E' when near an opponent's pedestal
      if (
        e.code === 'KeyE' &&
        nearbyStealRef.current &&
        !nearbyStealRef.current.isLocked &&
        !nearbyBrainrotRef.current
      ) {
        handleStealBrainrotRef.current();
        return;
      }

      // Sit on or stand up from bench on 'E'
      if (
        e.code === 'KeyE' &&
        !nearbyBrainrotRef.current &&
        !isNearShopRef.current &&
        !isNearCodeTerminalRef.current
      ) {
        if (scene.character.isSitting || canSitBenchRef.current) {
          const sitting = scene.toggleSit();
          setIsSittingBench(sitting);
        }
      }

      // Open Shop on E if near shop and not near brainrot
      if (e.code === 'KeyE' && isNearShopRef.current && !nearbyBrainrotRef.current) {
        handleOpenShopRef.current();
      }

      // Spin 3D Roulette on E if near roulette booth and not near brainrot
      if (e.code === 'KeyE' && isNearRouletteRef.current && !nearbyBrainrotRef.current && !isNearShopRef.current) {
        handleSpinRoulette3DRef.current();
      }

      // Open Code Terminal on E if near terminal platform and not near brainrot
      if (e.code === 'KeyE' && isNearCodeTerminalRef.current && !nearbyBrainrotRef.current) {
        handleOpenCodesRef.current();
      }

      // Interact with Fuse Machine on E (opens popup if idle, or triggers 3s smoke & brainrot reveal if ready!)
      if (
        e.code === 'KeyE' &&
        isNearFuseMachineRef.current &&
        !nearbyBrainrotRef.current &&
        !isNearShopRef.current &&
        !isNearCodeTerminalRef.current
      ) {
        handleInteractFuseMachineRef.current();
      }

      // Open Trade Machine Station on E
      if (
        e.code === 'KeyE' &&
        isNearTradeMachineRef.current &&
        !nearbyBrainrotRef.current &&
        !isNearShopRef.current &&
        !isNearRouletteRef.current &&
        !isNearCodeTerminalRef.current &&
        !isNearFuseMachineRef.current
      ) {
        handleOpenTradeRef.current();
      }

      // Open / Toggle Skin Customizer on 'KeyL'
      if (e.code === 'KeyL') {
        if (!isChatOpenRef.current && !isNameModalOpenRef.current) {
          setIsSkinModalOpen((prev) => !prev);
        }
      }

      // Check 'B' key hold for > 0.50s (500ms)
      if (e.code === 'KeyB') {
        if (!e.repeat && !isBKeyPressedRef.current) {
          isBKeyPressedRef.current = true;
          if (bPressTimerRef.current) {
            clearTimeout(bPressTimerRef.current);
          }
          bPressTimerRef.current = window.setTimeout(() => {
            soundManager.playEmoteOpen();
            setIsEmoteWheelOpen(true);
            bPressTimerRef.current = null;
          }, 500);
        }
      }

      if (e.code === 'Space') {
        e.preventDefault();
        scene.character.jump();
        setActiveEmote(null);
        activeEmoteRef.current = null;
      }

      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        isSprintingRef.current = true;
        setIsSprinting(true);
      }

      if (e.code === 'Escape') {
        setIsChatOpen(false);
        isChatOpenRef.current = false;
        setIsEmoteWheelOpen(false);
        setIsShopOpen(false);
        setIsCodeModalOpen(false);
        setIsAdminPanelOpen(false);
        setIsSkinModalOpen(false);
        setIsRouletteOpen(false);
        setIsFuseModalOpen(false);
        setIsTabPlayersOpen(false);
        scene.stopEmote();
        setActiveEmote(null);
        activeEmoteRef.current = null;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;

      if (e.code === 'KeyE') {
        eHoldAccumulatorRef.current = 0;
        setEHoldProgress(0);
        eHoldShopAccumulatorRef.current = 0;
        setEHoldShopProgress(0);
      }

      if (e.code === 'KeyB') {
        isBKeyPressedRef.current = false;
        if (bPressTimerRef.current) {
          clearTimeout(bPressTimerRef.current);
          bPressTimerRef.current = null;
        }
      }

      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        isSprintingRef.current = false;
        setIsSprinting(false);
      }
    };

    const handleGamepadConnected = (e: GamepadEvent) => {
      setIsGamepadConnected(true);
      const name = e.gamepad.id || 'Mando USB / Bluetooth';
      setGamepadName(name);
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
      setInteractionNotice(`🎮 ¡Mando Detectado! (${name.split('(')[0]?.trim()})`);
      noticeTimerRef.current = window.setTimeout(() => setInteractionNotice(null), 3500);
    };

    const handleGamepadDisconnected = () => {
      setIsGamepadConnected(false);
      setGamepadName('');
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('gamepadconnected', handleGamepadConnected);
    window.addEventListener('gamepaddisconnected', handleGamepadDisconnected);

    return () => {
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('gamepadconnected', handleGamepadConnected);
      window.removeEventListener('gamepaddisconnected', handleGamepadDisconnected);
      if (bPressTimerRef.current) {
        clearTimeout(bPressTimerRef.current);
      }
      scene.dispose();
    };
  }, []); // Run once on mount: NEVER re-mounts on money generation!

  // Mouse camera listeners: move camera by just moving the mouse ("sin tocar nada")
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const onMouseMove = (e: MouseEvent) => {
      // Don't turn camera when name modal, emote wheel, shop, code, admin or multiplayer modal is open
      if (
        isNameModalOpenRef.current ||
        isRoomLobbyOpenRef.current ||
        isEmoteWheelOpenRef.current ||
        isShopOpenRef.current ||
        isCodeModalOpenRef.current ||
        isAdminPanelOpenRef.current ||
        isMultiplayerModalOpenRef.current ||
        isSkinModalOpenRef.current ||
        isRouletteOpenRef.current ||
        isFuseModalOpenRef.current ||
        !sceneRef.current
      ) {
        lastMousePosRef.current = { x: e.clientX, y: e.clientY };
        return;
      }

      let dx = e.movementX;
      let dy = e.movementY;

      // Fallback if movementX is not supported or was 0 while cursor is not locked
      if (dx === undefined || (dx === 0 && dy === 0 && !document.pointerLockElement)) {
        if (lastMousePosRef.current.x !== 0 || lastMousePosRef.current.y !== 0) {
          dx = e.clientX - lastMousePosRef.current.x;
          dy = e.clientY - lastMousePosRef.current.y;
        } else {
          dx = 0;
          dy = 0;
        }
      }
      lastMousePosRef.current = { x: e.clientX, y: e.clientY };

      // Avoid erratic jump on cursor entry
      if (Math.abs(dx) > 120) dx = Math.sign(dx) * 20;
      if (Math.abs(dy) > 120) dy = Math.sign(dy) * 20;

      const scene = sceneRef.current;
      scene.cameraYaw -= dx * 0.0032;
      scene.cameraPitch += dy * 0.0024;
      scene.cameraPitch = Math.max(-0.35, Math.min(1.2, scene.cameraPitch));
    };

    // "puedes cambiar de objeto con la ruleta del mouse."
    const onWheel = (e: WheelEvent) => {
      if (
        !isNameModalOpenRef.current &&
        !isEmoteWheelOpenRef.current &&
        !isShopOpenRef.current &&
        !isCodeModalOpenRef.current &&
        !isAdminPanelOpenRef.current &&
        !isMultiplayerModalOpenRef.current &&
        !isChatOpenRef.current
      ) {
        const slots: ToolItemType[] = ['bat'];
        if (speedLevelRef.current > 0) slots.push('speed');
        if (hasSpeedJumpRef.current) slots.push('speed_jump');

        setActiveToolItem((current) => {
          const curIdx = slots.indexOf(current);
          const nextIdx = e.deltaY > 0 ? (curIdx + 1) % slots.length : (curIdx - 1 + slots.length) % slots.length;
          return slots[nextIdx];
        });
      }
    };

    const onContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };

    const onContainerClick = (e: MouseEvent) => {
      // Check if the player clicked directly on the 3D Fuse Machine ("cuando clickees la maquina,que te aparezca un pop up")
      if (
        sceneRef.current &&
        !isNameModalOpenRef.current &&
        !isFuseModalOpenRef.current &&
        !isShopOpenRef.current &&
        !isAdminPanelOpenRef.current
      ) {
        if (
          !document.pointerLockElement &&
          sceneRef.current.checkFuseMachineClicked(e.clientX, e.clientY)
        ) {
          handleInteractFuseMachineRef.current();
          return;
        } else if (
          document.pointerLockElement &&
          isNearFuseMachineRef.current &&
          sceneRef.current.checkFuseMachineClicked(window.innerWidth / 2, window.innerHeight / 2)
        ) {
          handleInteractFuseMachineRef.current();
          return;
        }
      }

      // Check click on 3D Trade Machine
      if (
        sceneRef.current &&
        !isNameModalOpenRef.current &&
        !isFuseModalOpenRef.current &&
        !isTradeModalOpenRef.current &&
        !isShopOpenRef.current &&
        !isAdminPanelOpenRef.current
      ) {
        if (
          !document.pointerLockElement &&
          sceneRef.current.checkTradeMachineClicked(e.clientX, e.clientY)
        ) {
          handleOpenTradeRef.current();
          return;
        } else if (
          document.pointerLockElement &&
          isNearTradeMachineRef.current &&
          sceneRef.current.checkTradeMachineClicked(window.innerWidth / 2, window.innerHeight / 2)
        ) {
          handleOpenTradeRef.current();
          return;
        }
      }

      // On mobile/touch devices, tapping the screen is for looking around with the camera, not locking the mouse pointer
      if (isMobileAssistRef.current) return;

      // Lock pointer on click for seamless 360 camera feel if modals are closed and not currently dancing
      if (
        !isNameModalOpenRef.current &&
        !isRoomLobbyOpenRef.current &&
        !isEmoteWheelOpenRef.current &&
        !isShopOpenRef.current &&
        !isCodeModalOpenRef.current &&
        !isAdminPanelOpenRef.current &&
        !isMultiplayerModalOpenRef.current &&
        !isRouletteOpenRef.current &&
        !isFuseModalOpenRef.current &&
        !activeEmoteRef.current &&
        !isChatOpenRef.current
      ) {
        // Swing baseball bat or Aqua Slap when equipped
        if (activeToolItemRef.current === 'bat' || activeToolItemRef.current === 'aqua_slap') {
          handleSwingBat();
        }

        if (!document.pointerLockElement && containerRef.current) {
          try {
            containerRef.current.requestPointerLock?.();
          } catch (_) {}
        }
      }
    };

    window.addEventListener('mousemove', onMouseMove);
    container.addEventListener('click', onContainerClick);
    container.addEventListener('wheel', onWheel, { passive: true });
    container.addEventListener('contextmenu', onContextMenu);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      container.removeEventListener('click', onContainerClick);
      container.removeEventListener('wheel', onWheel);
      container.removeEventListener('contextmenu', onContextMenu);
    };
  }, []);

  const activeEmoteObj = EMOTE_LIST.find((e) => e.id === activeEmote);

  // Build real server players list (NO fake/invented players!)
  const serverPlayersList = (() => {
    const remote = connectedPlayers.filter((p) => !p.isSelf);
    const list = [
      {
        id: 'local_player',
        name: playerName || 'Jugador',
        incomePerSec: incomePerSec,
        isLocal: true,
        isAdmin: isAdminTag,
      },
      ...remote.map((rp) => {
        // Calculate remote player's €/s from their base in the scene
        let remoteIncome = 0;
        const bases = sceneRef.current?.bases || [];
        const ownedBase = bases.find(
          (b) => b.ownerName && b.ownerName.toLowerCase().includes(rp.name.toLowerCase())
        );
        if (ownedBase) {
          for (const br of ownedBase.getSavedBrainrots()) {
            remoteIncome += BRAINROT_TYPES[br.type]?.incomePerSec || 0;
          }
        }
        return {
          id: rp.id,
          name: rp.name,
          incomePerSec: remoteIncome,
          isLocal: false,
          isAdmin: rp.skin === 'admin' || rp.name.toLowerCase() === 'xdeder3',
        };
      }),
    ];
    return list;
  })();

  const rouletteBadgeText = rouletteStatus.isFirstFreeSpin
    ? '🎁 ¡1ª GRATIS!'
    : rouletteStatus.canSpin
    ? '¡LISTA!'
    : formatCooldownHMS(rouletteStatus.remainingMs);

  return (
    <div id="app-root" className="relative w-screen h-screen overflow-hidden bg-slate-950 select-none">
      {/* 3D WebGL Canvas Container (blurred corner view while on Create Account or Room Lobby screen) */}
      <div
        id="three-canvas-container"
        ref={containerRef}
        className={`w-full h-full cursor-crosshair transition-all duration-500 ${
          isNameModalOpen || isRoomLobbyOpen ? 'blur-[6px] scale-[1.03] brightness-90' : 'blur-0 scale-100'
        }`}
      />

      {/* Clean Controls Instructions & Player Overlay & Money HUD (hidden while on Create Account / Room Lobby screen) */}
      {!isNameModalOpen && !isRoomLobbyOpen && (
        <MapUI
          onOpenMultiplayer={handleOpenMultiplayer}
          roomCode={p2pConnectionState.roomCode}
          p2pStatus={p2pConnectionState.status}
          onToggleChat={handleToggleChat}
          isChatOpen={isChatOpen}
          onCloseChat={handleCloseChat}
          onSendChatMessage={handleSendChatMessage}
          playerCount={serverPlayersList.length}
          canSitBench={canSitBench}
          isSittingBench={isSittingBench}
          onToggleSit={handleToggleSit}
          isNearShop={isNearShop}
          isNearRoulette={isNearRoulette}
          isSpinningRoulette={isSpinningRoulette3D}
          onSpinRoulette3D={handleSpinRoulette3D}
          isNearCodeTerminal={isNearCodeTerminal}
          isNearFuseMachine={isNearFuseMachine}
          fuseMachineState={fuseMachineState}
          fuseRemainingSeconds={fuseRemainingSeconds}
          onInteractFuseMachine={handleInteractFuseMachine}
          isNearTradeMachine={isNearTradeMachine}
          onOpenTrade={handleOpenTrade}
          eHoldProgressShop={eHoldShopProgress}
          activeEmoteName={activeEmoteObj ? activeEmoteObj.name : null}
          playerName={playerName}
          isAdminTag={isAdminTag}
          isGamepadConnected={isGamepadConnected}
          gamepadName={gamepadName}
          interactionNotification={interactionNotice}
          rareSpawnNotification={rareSpawnNotice}
          rivalAlert={rivalAlert}
          money={money}
          incomePerSec={incomePerSec}
          eHoldProgress={eHoldProgress}
          nearbyPedestal={nearbyPedestal}
          onCollectPedestalCash={handleCollectPedestalCash}
          onSellBrainrot={handleSellBrainrot}
          nearbySteal={nearbySteal}
          onStealBrainrot={handleStealBrainrot}
          nearbyCoconut={
            nearbyBrainrot
              ? {
                  id: nearbyBrainrot.data.id,
                  name: nearbyBrainrot.data.name,
                  rarity: nearbyBrainrot.data.rarity,
                  cost: nearbyBrainrot.data.price,
                  income: nearbyBrainrot.data.incomePerSec,
                  icon:
                    nearbyBrainrot.data.id === 'super_cannone'
                      ? '💣'
                      : nearbyBrainrot.data.id === 'timer_octopusi'
                      ? '🐙'
                      : nearbyBrainrot.data.id === 'din_gori_gorgoni'
                      ? '🪖'
                      : nearbyBrainrot.data.id === 'wreckzilla'
                      ? '🏗️'
                      : nearbyBrainrot.data.id === 'vulkarion'
                      ? '🐉'
                      : nearbyBrainrot.data.id === 'el_toro_pistoloro'
                      ? '🤠'
                      : nearbyBrainrot.data.id === 'jetzilla'
                      ? '✈️'
                      : nearbyBrainrot.data.id === 'canneloni_dragoni'
                      ? '🐉'
                      : nearbyBrainrot.data.id === 'fishini_mechinini'
                      ? '🐟'
                      : nearbyBrainrot.data.id === 'six_seven'
                      ? '✨'
                      : '🥥',
                }
              : null
          }
          onBuyCoconut={handleBuyBrainrot}
          activeToolItem={activeToolItem}
          onSelectToolItem={setActiveToolItem}
          onSwingBat={handleSwingBat}
          hasSpeed={speedLevel > 0}
          hasSpeedJump={hasSpeedJump}
          hasAquaSlap={hasAquaSlap}
          isSprinting={isSprinting}
          onToggleSprint={handleToggleSprint}
          onJump={handleTouchJump}
          onOpenSkinCustomizer={() => setIsSkinModalOpen(true)}
          onOpenRoulette={() => setIsRouletteOpen(true)}
          rouletteCanSpin={rouletteStatus.canSpin}
          rouletteBadgeText={rouletteBadgeText}
          isTabPlayersOpen={isTabPlayersOpen}
          onCloseTabPlayers={() => setIsTabPlayersOpen(false)}
          serverPlayersList={serverPlayersList}
          isMobileAssist={isMobileAssist}
          onToggleMobileAssist={() => setIsMobileAssist((prev) => !prev)}
          luckBoostMultiplier={luckBoostMultiplier}
          isCheeseEventActive={isCheeseEventActive}
          cheeseEventTimeRemaining={cheeseEventTimeRemaining}
          onOpenGuide={handleOpenGuide}
          carriedBrainrotName={carriedBrainrotName}
          onToggleCarryBrainrot={handleToggleCarryBrainrot}
          saturnoRitualInfo={saturnoRitualInfo}
          onStartSaturnoRitual={handleStartSaturnoRitual}
        />
      )}

      {/* Player Guide Modal (First-time player onboarding & accessible anytime via HUD button) */}
      <PlayerGuideModal
        isOpen={isGuideOpen}
        onClose={() => {
          setIsGuideOpen(false);
          reacquirePointerLock();
        }}
      />

      {/* Daily Roulette Modal (Every 3 Hours, 1st Spin Free!) */}
      <DailyRouletteModal
        isOpen={isRouletteOpen}
        onClose={() => setIsRouletteOpen(false)}
        onPrizeWon={handleRoulettePrizeWon}
        isAdmin={isAdminTag}
      />

      {/* Fuse Machine Modal (Máquina de Fusiones - 4 Brainrots Mythic to Eternal) */}
      <FuseMachineModal
        isOpen={isFuseModalOpen}
        onClose={handleCloseFuseModal}
        baseBrainrots={basePedestalsForFuse}
        machineState={fuseMachineState}
        remainingSeconds={fuseRemainingSeconds}
        onStartFusion={handleStartFusion}
        onClaimReadyFusion={() => {
          sceneRef.current?.fuseMachineBooth?.triggerClaimReveal();
        }}
        isAdmin={isAdminTag}
        onAdminSkipTime={handleAdminSkipFuseTime}
      />

      {/* Skin Customizer Modal (Triggered by pressing 'L' or clicking the Skin button) */}
      <SkinCustomizerModal
        isOpen={isSkinModalOpen}
        onClose={() => setIsSkinModalOpen(false)}
        currentCustomization={avatarCustomization}
        onSave={handleSaveAvatarCustomization}
        characterName={playerName || 'Jugador'}
      />

      {/* Account Creation / Login Modal */}
      <AccountCreationModal
        isOpen={isNameModalOpen}
        onSubmit={handleAccountSubmit}
      />

      {/* PeerJS P2P Room Lobby Modal ("Menú de Sala" right after login/account creation) */}
      <RoomLobbyModal
        isOpen={isRoomLobbyOpen}
        playerName={playerName}
        isAdmin={isAdminTag}
        connectionState={p2pConnectionState}
        onCreateRoom={handleCreateRoom}
        onJoinRoom={handleJoinRoom}
        onEnterGame={handleEnterGameFromLobby}
        onResetConnection={handleResetRoomConnection}
      />

      {/* Circular Emote Wheel Popup (Triggered when B is held > 0.50s) */}
      <EmoteWheel
        isOpen={isEmoteWheelOpen}
        onClose={handleCloseEmotes}
        onSelectEmote={handleSelectEmote}
        activeEmote={activeEmote}
      />

      {/* Fishini Mechinini Shop Modal */}
      <ShopModal
        isOpen={isShopOpen}
        onClose={handleCloseShop}
        money={money}
        onBuyItem={handleBuyShopItem}
        speedLevel={speedLevel}
        jumpLevel={jumpLevel}
        hasSpeedJump={hasSpeedJump}
      />

      {/* Secret Codes Modal */}
      <CodeModal
        isOpen={isCodeModalOpen}
        onClose={handleCloseCodes}
        onOpenAdminPanel={handleOpenAdminPanel}
        onAddMoney={handleAddMoney}
        secretAdminUsername={secretAdminUsername}
        playerName={playerName}
      />

      {/* Admin Panel Modal (Restricted to Aaron / password bestbrainrotforever26) */}
      <AdminPanelModal
        isOpen={isAdminPanelOpen}
        onClose={handleCloseAdminPanel}
        onSpawnBrainrot={handleAdminSpawnBrainrot}
        onSetSpeedMultiplier={handleAdminSetSpeed}
        onSetJumpMultiplier={handleAdminSetJump}
        onToggleAdminTag={handleAdminToggleTag}
        isAdminTagActive={isAdminTag}
        isAdminSkin={isAdminSkin}
        onToggleAdminSkin={handleAdminToggleSkin}
        currentSpeedMultiplier={speedMultiplier}
        currentJumpMultiplier={jumpMultiplier}
        onAddMoney={handleAddMoney}
        onSetMoney={handleSetMoney}
        currentMoney={money}
        onStartWaveEvent={handleAdminStartWaveEvent}
        onStopWaveEvent={handleAdminStopWaveEvent}
        onSpawnWave={handleAdminSpawnWave}
        isWaveActive={sceneRef.current?.isWaveEventActive() ?? false}
        waveTimeRemaining={sceneRef.current?.getWaveEventRemaining() ?? 0}
        adminLuckyBlockReward={adminLuckyBlockReward}
        onSetAdminLuckyBlockReward={(reward) => {
          setAdminLuckyBlockReward(reward);
          if (sceneRef.current?.playerBase) {
            sceneRef.current.playerBase.adminLuckyBlockReward = reward;
          }
        }}
        fuseMachineState={fuseMachineState}
        fuseTimeRemaining={fuseRemainingSeconds}
        fuseForcedOutcome={fuseForcedOutcome}
        onSkipFuseMachineTime={handleAdminSkipFuseTime}
        onSetFuseForcedOutcome={handleAdminSetFuseForcedOutcome}
        luckBoostMultiplier={luckBoostMultiplier}
        onSetLuckBoostMultiplier={handleAdminSetLuckBoost}
        isCheeseEventActive={isCheeseEventActive}
        cheeseEventTimeRemaining={cheeseEventTimeRemaining}
        onStartCheeseEvent={handleAdminStartCheeseEvent}
        onStopCheeseEvent={handleAdminStopCheeseEvent}
        basePedestals={(sceneRef.current?.playerBase?.getBrainrots() || []).map((b, idx) => ({
          index: idx,
          name: b.name,
          type: b.type,
          mutation: b.mutation ? { type: b.mutation.type, label: b.mutation.label, emoji: b.mutation.emoji } : undefined,
        }))}
        conveyorBrainrots={(sceneRef.current?.brainrots || []).map((b) => ({
          id: b.data.id || b.type,
          name: b.data.name,
          type: b.type,
          mutation: b.data.mutation ? { type: b.data.mutation.type, label: b.data.mutation.label, emoji: b.data.mutation.emoji } : undefined,
        }))}
        onApplyMutation={handleAdminApplyMutation}
      />

      {/* P2P Multiplayer & Skins Modal */}
      <LocalMultiplayerModal
        isOpen={isMultiplayerModalOpen}
        onClose={handleCloseMultiplayer}
        players={connectedPlayers}
        currentSkin={playerSkin}
        onSelectSkin={handleSelectSkin}
        isAdmin={isAdminTag}
        connectionState={p2pConnectionState}
        onOpenRoomLobby={() => {
          setIsRoomLobbyOpen(true);
          isRoomLobbyOpenRef.current = true;
        }}
      />

      {/* Touch Camera & Mobile Assistance Controls */}
      <TouchControls
        onMove={handleTouchMove}
        onJump={handleTouchJump}
        isSprinting={isSprinting}
        onToggleSprint={handleToggleSprint}
        onCameraRotate={handleTouchCameraRotate}
        onCameraZoom={handleTouchCameraZoom}
        isNearCoconut={Boolean(nearbyBrainrot)}
        isNearShop={isNearShop}
        isNearPedestal={Boolean(nearbyPedestal)}
        isNearRoulette={isNearRoulette}
        isNearCodeTerminal={isNearCodeTerminal}
        isNearFuseMachine={isNearFuseMachine}
        isNearTradeMachine={isNearTradeMachine}
        isNearSteal={Boolean(nearbySteal && !nearbySteal.isLocked)}
        canSitBench={canSitBench && !isSittingBench}
        onInteract={() => {
          if (isNearShop) {
            handleOpenShop();
          } else if (isNearRoulette) {
            handleSpinRoulette3D();
          } else if (isNearFuseMachine) {
            handleInteractFuseMachine();
          } else if (isNearTradeMachine) {
            handleOpenTrade();
          } else if (isNearCodeTerminal) {
            handleOpenCodes();
          } else if (nearbyBrainrot) {
            handleBuyBrainrot();
          } else if (nearbyPedestal) {
            handleSellBrainrot();
          } else if (nearbySteal && !nearbySteal.isLocked) {
            handleStealBrainrot();
          } else if (canSitBench) {
            handleToggleSit();
          }
        }}
        onSwingBat={handleSwingBat}
        onOpenEmotes={handleOpenEmotes}
        isModalOpen={
          isNameModalOpen ||
          isRoomLobbyOpen ||
          isGuideOpen ||
          isShopOpen ||
          isCodeModalOpen ||
          isAdminPanelOpen ||
          isMultiplayerModalOpen ||
          isSkinModalOpen ||
          isRouletteOpen ||
          isFuseModalOpen ||
          isTradeModalOpen ||
          isEmoteWheelOpen
        }
        isLandscape={isLandscapeMode}
        onToggleLandscape={handleToggleLandscape}
        isMobileAssistVisible={isMobileAssist}
        onToggleMobileAssist={() => setIsMobileAssist((prev) => !prev)}
      />

      {/* Incoming Trade Request Toast / Notification */}
      <TradeRequestNotification
        request={incomingTradeRequest}
        onAccept={handleAcceptIncomingTrade}
        onDecline={handleDeclineIncomingTrade}
      />

      {/* Trade Station Modal (Lobby with invite sharing + Active 2-player trade modal) */}
      <TradeModal
        isOpen={isTradeModalOpen}
        onClose={handleCloseTradeModal}
        onlinePlayers={sceneRef.current?.multiplayerManager?.getRemotePlayers() || []}
        currentSocketId={sceneRef.current?.multiplayerManager?.getSocketId() || ''}
        baseBrainrots={basePedestalsForTrade}
        activeTradeSession={activeTradeSession}
        pendingRequestPlayerId={pendingTradePlayerId}
        pendingRequestPlayerName={pendingTradePlayerName}
        errorMessage={tradeErrorMessage}
        onRequestTrade={handleRequestTrade}
        onCancelRequest={handleCancelTradeRequest}
        onUpdateMyOffer={handleUpdateMyTradeOffer}
        onToggleReady={handleToggleTradeReady}
        onCancelTrade={handleCancelActiveTrade}
      />
    </div>
  );
}

