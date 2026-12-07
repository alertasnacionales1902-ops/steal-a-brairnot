import * as THREE from 'three';
import { RobloxCharacter } from './RobloxCharacter';
import { DataConnection, PeerError, PeerInstance } from '../types/peerjs';
import { BRAINROT_TYPES, BrainrotType } from './BrainrotEntity';

export interface RemotePlayer {
  id: string;
  name: string;
  skin: string;
  isAdmin?: boolean;
  x: number;
  y: number;
  z: number;
  yaw: number;
  isMoving: boolean;
  isSprinting?: boolean;
  isGrounded?: boolean;
  activeEmote?: string | null;
  isSliding?: boolean;
  isSitting?: boolean;
  sittingBenchId?: string | null;
  sittingSlot?: number;
  isTalkingWithFriend?: boolean;
  isKnockedDown?: boolean;
  baseId?: string;
  hasBat?: boolean;
  carriedBrainrotType?: string | null;
  carriedBrainrotName?: string;
  money?: number;
  incomePerSec?: number;
  character?: RobloxCharacter;
}

export type P2PRole = 'none' | 'host' | 'guest';

export type P2PStatus =
  | 'idle'
  | 'creating_room'
  | 'waiting_guest'
  | 'connecting'
  | 'ready'
  | 'error'
  | 'disconnected';

export interface P2PConnectionState {
  status: P2PStatus;
  role: P2PRole;
  roomCode: string;
  peerCount: number;
  statusMessage: string;
  errorMessage: string | null;
}

interface HostBaseInfo {
  id: string;
  side: 'left' | 'right';
  ownerId: string | null;
  ownerName: string;
  isLocked: boolean;
  lockTimer: number;
  rebirthLevel?: number;
  brainrots: { type: string; accumulatedCash?: number }[];
}

export interface ConveyorBrainrotItem {
  id: string;
  type: string;
  customDrop?: string;
  mutation?: string | null;
  spawnTime: number;
  z?: number;
}

export interface WalkingBrainrotItem {
  id: string;
  type: string;
  customDrop?: string;
  mutation?: string | null;
  x: number;
  y: number;
  z: number;
  targetBaseId: string;
  buyerName: string;
}

interface TradeItem {
  type: string;
  name: string;
}

interface HostTradeSession {
  tradeId: string;
  playerA: string;
  playerB: string;
  offerA: TradeItem[];
  offerB: TradeItem[];
  readyA: boolean;
  readyB: boolean;
  countdownTimer?: number;
}

const PEER_ID_PREFIX = 'stealbrainrot-sala-';
const ROOM_CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const PEER_CDN_URL = 'https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js';

const ICE_SERVERS: RTCIceServer[] = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
  { urls: 'stun:global.stun.twilio.com:3478' },
];

function generateRoomCode(): string {
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += ROOM_CODE_CHARS.charAt(Math.floor(Math.random() * ROOM_CODE_CHARS.length));
  }
  return code;
}

function createInitialHostBases(): Record<string, HostBaseInfo> {
  return {
    base_1: { id: 'base_1', side: 'left', ownerId: null, ownerName: '', isLocked: false, lockTimer: 0, brainrots: [] },
    base_2: { id: 'base_2', side: 'left', ownerId: null, ownerName: '', isLocked: false, lockTimer: 0, brainrots: [] },
    base_3: { id: 'base_3', side: 'left', ownerId: null, ownerName: '', isLocked: false, lockTimer: 0, brainrots: [] },
    base_4: { id: 'base_4', side: 'left', ownerId: null, ownerName: '', isLocked: false, lockTimer: 0, brainrots: [] },
    base_5: { id: 'base_5', side: 'right', ownerId: null, ownerName: '', isLocked: false, lockTimer: 0, brainrots: [] },
    base_6: { id: 'base_6', side: 'right', ownerId: null, ownerName: '', isLocked: false, lockTimer: 0, brainrots: [] },
    base_7: { id: 'base_7', side: 'right', ownerId: null, ownerName: '', isLocked: false, lockTimer: 0, brainrots: [] },
    base_8: { id: 'base_8', side: 'right', ownerId: null, ownerName: '', isLocked: false, lockTimer: 0, brainrots: [] },
  };
}

export class MultiplayerManager {
  private peer: PeerInstance | null = null;
  private hostConn: DataConnection | null = null;
  private guestConns: Map<string, DataConnection> = new Map();
  private players: Map<string, RemotePlayer> = new Map();
  private scene: THREE.Scene;

  private role: P2PRole = 'none';
  private roomCode: string = '';
  private localPeerId: string = 'local_host';
  private connectionState: P2PConnectionState = {
    status: 'idle',
    role: 'none',
    roomCode: '',
    peerCount: 0,
    statusMessage: 'Sin sala activa',
    errorMessage: null,
  };

  // Host-authoritative state
  private hostBases: Record<string, HostBaseInfo> = createInitialHostBases();
  private hostConveyorBrainrots: ConveyorBrainrotItem[] = [];
  private hostTrades: Record<string, HostTradeSession> = {};
  private hostIsCheeseEventActive: boolean = false;
  private hostCheeseTimeRemaining: number = 0;
  private hostLocalPlayer: RemotePlayer | null = null;
  private hostScores: Record<string, { money: number; incomePerSec: number }> = {};
  private hostHeartbeatInterval: number | null = null;
  private hostSnapshotInterval: number | null = null;
  private hostSnapshotTick: number = 0;
  private guestConnectTimeout: number | null = null;

  // Callbacks to MapScene & React UI
  public getHostConveyorSnapshot?: () => {
    conveyorItems: ConveyorBrainrotItem[];
    walkingItems: WalkingBrainrotItem[];
  };
  public onConveyorSnapshotSync?: (data: {
    conveyorItems: ConveyorBrainrotItem[];
    walkingItems: WalkingBrainrotItem[];
  }) => void;
  public onAdminSpawnRequested?: (data: {
    type: string;
    customDrop?: string;
    mutation?: string | null;
  }) => void;
  public onRareSpawnAlert?: (message: string) => void;
  public onConnectionStateChanged?: (state: P2PConnectionState) => void;
  public onPlayersUpdated?: (players: RemotePlayer[]) => void;
  public onBaseAssigned?: (baseId: string) => void;
  public onBasesUpdated?: (bases: Record<string, any>) => void;
  public onPlayerHitWithBat?: (data: {
    targetPlayerId: string;
    attackerId: string;
    knockbackX: number;
    knockbackZ: number;
    knockbackForce?: number;
    weapon?: 'bat' | 'aqua_slap';
    targetName?: string;
  }) => void;
  public onLocalPlayerHit?: (dir: THREE.Vector3, force?: number) => void;
  public onPlayerSwungBat?: (data: { playerId: string }) => void;
  public onStealAlert?: (data: {
    victimBaseId: string;
    brainrotName: string;
    thiefName: string;
    thiefId: string;
    brainrotType?: string;
    pedestalIndex?: number;
  }) => void;
  public onStealRecovered?: (data: { victimBaseId: string; brainrotType: string; brainrotName: string }) => void;
  public onStealCompleted?: (data: {
    victimBaseId: string;
    thiefBaseId: string;
    thiefId: string;
    brainrotType: string;
    brainrotName: string;
  }) => void;
  public onWalkingBrainrotContested?: (data: { entityId: string; targetBaseId: string; ownerName: string }) => void;
  public onNewPlayerJoined?: () => void;
  public onTradeRequestIncoming?: (data: { fromPlayerId: string; fromPlayerName: string }) => void;
  public onTradeRequestDeclined?: (data: { byPlayerName: string }) => void;
  public onTradeStarted?: (data: { tradeId: string; partnerId: string; partnerName: string; yourRole: 'A' | 'B' }) => void;
  public onTradePartnerOfferUpdated?: (data: {
    offer: Array<{ type: string; name: string }>;
    partnerReady: boolean;
    yourReady: boolean;
  }) => void;
  public onTradePartnerReadyChanged?: (data: { ready: boolean }) => void;
  public onTradeCountdownStarted?: (data: { seconds: number }) => void;
  public onTradeCountdownAborted?: () => void;
  public onTradeCompleted?: (data: {
    received: Array<{ type: string; name: string }>;
    given: Array<{ type: string; name: string }>;
    partnerName: string;
  }) => void;
  public onTradeCancelled?: (data: { reason: string }) => void;
  public onTradeError?: (data: { message: string }) => void;
  public onConveyorSpawn?: (data: {
    id: string;
    type: string;
    customDrop?: string;
    mutation?: string | null;
    spawnTime: number;
    z?: number;
    isAdminSpawn?: boolean;
  }) => void;
  public onInitialConveyorState?: (data: {
    brainrots: ConveyorBrainrotItem[];
    walkingBrainrots?: WalkingBrainrotItem[];
    isCheeseEventActive?: boolean;
    cheeseTimeRemaining?: number;
  }) => void;
  public onConveyorBrainrotBought?: (data: {
    id: string;
    buyerId: string;
    targetBaseId: string;
    buyerName: string;
    isContesting?: boolean;
  }) => void;
  public onCheeseEventUpdate?: (data: { active: boolean; durationSeconds: number }) => void;
  public onAuthoritativeScoreSync?: (data: { money: number; incomePerSec: number; notice?: string }) => void;

  private lastSentBrainrotsMap: Map<string, string> = new Map();
  private lastMoveSentAt: number = 0;
  private lastJoinInfo: {
    name: string;
    skin: string;
    isAdmin?: boolean;
    x: number;
    y: number;
    z: number;
    yaw: number;
    money?: number;
    incomePerSec?: number;
  } | null = null;

  constructor(scene: THREE.Scene) {
    this.scene = scene;
  }

  private emitConnectionState(patch: Partial<P2PConnectionState>) {
    this.connectionState = {
      ...this.connectionState,
      ...patch,
      role: this.role,
      roomCode: this.roomCode,
      peerCount: this.role === 'host' ? this.guestConns.size : this.hostConn?.open ? 1 : 0,
    };
    this.onConnectionStateChanged?.(this.connectionState);
  }

  public getConnectionState(): P2PConnectionState {
    return this.connectionState;
  }

  public getRole(): P2PRole {
    return this.role;
  }

  public getRoomCode(): string {
    return this.roomCode;
  }

  public isHost(): boolean {
    return this.role === 'host';
  }

  public isGuest(): boolean {
    return this.role === 'guest';
  }

  public isConnected(): boolean {
    if (this.role === 'guest') {
      return !!(this.hostConn && this.hostConn.open && this.connectionState.status === 'ready');
    }
    if (this.role === 'host') {
      return this.guestConns.size > 0;
    }
    return false;
  }

  private async ensurePeerJsLoaded(): Promise<void> {
    if (typeof window !== 'undefined' && window.Peer) {
      return;
    }

    await new Promise<void>((resolve, reject) => {
      if (typeof document === 'undefined') {
        reject(new Error('PeerJS requiere un navegador.'));
        return;
      }

      const existing = document.querySelector(`script[src*="peerjs"]`) as HTMLScriptElement | null;
      if (existing) {
        if (window.Peer) {
          resolve();
          return;
        }
        const onLoad = () => {
          if (window.Peer) resolve();
          else reject(new Error('No se pudo inicializar PeerJS desde CDN.'));
        };
        const onErr = () => reject(new Error('No se pudo cargar PeerJS desde https://unpkg.com.'));
        existing.addEventListener('load', onLoad, { once: true });
        existing.addEventListener('error', onErr, { once: true });
        window.setTimeout(() => {
          if (window.Peer) resolve();
          else reject(new Error('Tiempo agotado cargando PeerJS desde CDN.'));
        }, 7000);
        return;
      }

      const script = document.createElement('script');
      script.src = PEER_CDN_URL;
      script.async = true;
      script.onload = () => {
        if (window.Peer) resolve();
        else reject(new Error('PeerJS no se definió tras cargar el script.'));
      };
      script.onerror = () => reject(new Error('Error de red al cargar PeerJS desde https://unpkg.com.'));
      document.head.appendChild(script);
    });
  }

  private translatePeerError(err: PeerError | Error, attemptedCode?: string): string {
    const errType = (err as PeerError)?.type || '';
    switch (errType) {
      case 'peer-unavailable':
        return attemptedCode
          ? `No se encontró ninguna sala activa con el código "${attemptedCode}". Comprueba el código o pide al anfitrión que cree la sala.`
          : 'No se encontró al jugador anfitrión.';
      case 'unavailable-id':
        return 'Ese código de sala está ocupado en este momento. Inténtalo de nuevo.';
      case 'network':
      case 'socket-error':
      case 'socket-closed':
      case 'server-error':
        return 'No se pudo conectar con el servidor de señalización PeerJS. Revisa tu conexión a internet.';
      case 'webrtc':
        return 'Error de conexión directa WebRTC entre dispositivos. Intenta reconectar.';
      case 'browser-incompatible':
        return 'Tu navegador no soporta WebRTC para multijugador Peer-to-Peer.';
      default:
        return err?.message || 'Error inesperado de conexión Peer-to-Peer.';
    }
  }

  public disconnectRoom(silent: boolean = false) {
    if (this.hostHeartbeatInterval) {
      clearInterval(this.hostHeartbeatInterval);
      this.hostHeartbeatInterval = null;
    }
    if (this.hostSnapshotInterval) {
      clearInterval(this.hostSnapshotInterval);
      this.hostSnapshotInterval = null;
    }
    this.hostSnapshotTick = 0;
    if (this.guestConnectTimeout) {
      clearTimeout(this.guestConnectTimeout);
      this.guestConnectTimeout = null;
    }

    Object.values(this.hostTrades).forEach((t) => {
      if (t.countdownTimer) clearTimeout(t.countdownTimer);
    });
    this.hostTrades = {};

    this.guestConns.forEach((conn) => {
      try {
        conn.close();
      } catch (_) {}
    });
    this.guestConns.clear();

    if (this.hostConn) {
      try {
        this.hostConn.close();
      } catch (_) {}
      this.hostConn = null;
    }

    if (this.peer) {
      try {
        this.peer.destroy();
      } catch (_) {}
      this.peer = null;
    }

    this.players.forEach((p) => {
      if (p.character) {
        this.scene.remove(p.character.group);
        p.character.dispose();
      }
    });
    this.players.clear();

    this.role = 'none';
    this.roomCode = '';
    this.localPeerId = 'local_host';
    this.hostBases = createInitialHostBases();
    this.hostConveyorBrainrots = [];
    this.hostLocalPlayer = null;
    this.hostScores = {};
    this.lastSentBrainrotsMap.clear();

    this.onPlayersUpdated?.([]);
    if (!silent) {
      this.emitConnectionState({
        status: 'idle',
        statusMessage: 'Sin sala activa',
        errorMessage: null,
      });
    }
  }

  // ============================================================================
  // HOST FLOW: CREATE ROOM (4-CHAR CODE) & RUN AUTHORITATIVE SIMULATION
  // ============================================================================
  public async createRoom(playerInfo?: {
    name: string;
    skin: string;
    isAdmin?: boolean;
    x?: number;
    y?: number;
    z?: number;
    yaw?: number;
    money?: number;
    incomePerSec?: number;
  }): Promise<string> {
    this.disconnectRoom(true);

    if (playerInfo) {
      this.lastJoinInfo = {
        name: playerInfo.name,
        skin: playerInfo.skin,
        isAdmin: playerInfo.isAdmin,
        x: playerInfo.x ?? -31.5,
        y: playerInfo.y ?? 0.5,
        z: playerInfo.z ?? -120,
        yaw: playerInfo.yaw ?? Math.PI / 2,
        money: playerInfo.money ?? 100,
        incomePerSec: playerInfo.incomePerSec ?? 0,
      };
    }

    this.role = 'host';
    this.emitConnectionState({
      status: 'creating_room',
      statusMessage: 'Creando sala PeerJS en la red...',
      errorMessage: null,
    });

    try {
      await this.ensurePeerJsLoaded();
    } catch (err: any) {
      this.role = 'none';
      const msg = this.translatePeerError(err);
      this.emitConnectionState({
        status: 'error',
        statusMessage: 'No se pudo iniciar PeerJS',
        errorMessage: msg,
      });
      throw new Error(msg);
    }

    return this.attemptCreateHostPeer(0);
  }

  private attemptCreateHostPeer(attempt: number): Promise<string> {
    return new Promise((resolve, reject) => {
      if (!window.Peer) {
        const msg = 'PeerJS no está disponible en este navegador.';
        this.emitConnectionState({ status: 'error', statusMessage: 'Error PeerJS', errorMessage: msg });
        reject(new Error(msg));
        return;
      }

      const code = generateRoomCode();
      const fullPeerId = `${PEER_ID_PREFIX}${code}`;
      this.roomCode = code;

      let settled = false;
      const peer = new window.Peer(fullPeerId, {
        debug: 1,
        config: { iceServers: ICE_SERVERS },
      });
      this.peer = peer;

      peer.on('open', (id: string) => {
        if (settled) return;
        settled = true;
        this.localPeerId = id;
        this.initializeHostAuthoritativeState(id);
        this.emitConnectionState({
          status: 'waiting_guest',
          statusMessage: `Sala ${code} lista. Esperando a otro jugador...`,
          errorMessage: null,
        });
        resolve(code);
      });

      peer.on('connection', (conn: DataConnection) => {
        this.handleIncomingGuestConnection(conn);
      });

      peer.on('disconnected', () => {
        if (!peer.destroyed && this.role === 'host') {
          try {
            peer.reconnect();
          } catch (_) {}
        }
      });

      peer.on('error', (err: PeerError) => {
        if (!settled && err.type === 'unavailable-id' && attempt < 4) {
          settled = true;
          try {
            peer.destroy();
          } catch (_) {}
          this.attemptCreateHostPeer(attempt + 1).then(resolve).catch(reject);
          return;
        }

        const msg = this.translatePeerError(err);
        if (!settled) {
          settled = true;
          this.role = 'none';
          this.roomCode = '';
          this.emitConnectionState({
            status: 'error',
            statusMessage: 'Error al crear sala',
            errorMessage: msg,
          });
          reject(new Error(msg));
        } else {
          this.emitConnectionState({
            status: 'error',
            statusMessage: 'Error de conexión en sala',
            errorMessage: msg,
          });
        }
      });
    });
  }

  private initializeHostAuthoritativeState(hostId: string) {
    this.hostBases = createInitialHostBases();
    const liveConveyor = this.getHostConveyorSnapshot?.();
    this.hostConveyorBrainrots = liveConveyor ? [...liveConveyor.conveyorItems] : [];
    this.hostTrades = {};
    this.hostSnapshotTick = 0;

    const join = this.lastJoinInfo || {
      name: 'Anfitrión',
      skin: 'classic_noob',
      isAdmin: false,
      x: -31.5,
      y: 0.5,
      z: -120,
      yaw: Math.PI / 2,
      money: 100,
      incomePerSec: 0,
    };

    const isAdm =
      !!join.isAdmin ||
      join.skin === 'admin' ||
      join.name.toLowerCase() === 'xdeder3' ||
      join.name === '08082014Aaron';

    const hostBaseId = 'base_1';
    this.hostBases[hostBaseId].ownerId = hostId;
    this.hostBases[hostBaseId].ownerName = join.name;

    this.hostLocalPlayer = {
      id: hostId,
      name: join.name,
      skin: isAdm ? 'admin' : join.skin,
      isAdmin: isAdm,
      x: join.x,
      y: join.y,
      z: join.z,
      yaw: join.yaw,
      isMoving: false,
      isSprinting: false,
      isGrounded: true,
      activeEmote: null,
      isSliding: false,
      baseId: hostBaseId,
      money: join.money ?? 100,
      incomePerSec: join.incomePerSec ?? 0,
    };
    this.hostScores[hostId] = {
      money: join.money ?? 100,
      incomePerSec: join.incomePerSec ?? 0,
    };

    this.onBaseAssigned?.(hostBaseId);
    this.onBasesUpdated?.(this.hostBases);

    // Host 1-second authoritative timers (cheese event + base lock timers)
    if (this.hostHeartbeatInterval) clearInterval(this.hostHeartbeatInterval);
    this.hostHeartbeatInterval = window.setInterval(() => {
      if (this.role !== 'host') return;
      let basesChanged = false;

      Object.values(this.hostBases).forEach((b) => {
        if (b.isLocked && b.lockTimer > 0) {
          b.lockTimer = Math.max(0, b.lockTimer - 1);
          if (b.lockTimer <= 0) {
            b.isLocked = false;
            basesChanged = true;
          }
        }
      });

      if (basesChanged) {
        this.broadcastToGuests({ type: 'basesStateUpdate', payload: this.hostBases });
        this.onBasesUpdated?.(this.hostBases);
      }

      if (this.hostIsCheeseEventActive && this.hostCheeseTimeRemaining > 0) {
        this.hostCheeseTimeRemaining = Math.max(0, this.hostCheeseTimeRemaining - 1);
        if (this.hostCheeseTimeRemaining <= 0) {
          this.hostIsCheeseEventActive = false;
          this.broadcastToGuests({
            type: 'cheeseEventUpdate',
            payload: { active: false, durationSeconds: 0 },
          });
          this.onCheeseEventUpdate?.({ active: false, durationSeconds: 0 });
        }
      }
    }, 1000);

    // Host 20Hz real-time game state snapshot via conn.send() (includes live conveyor & walking sync at 5Hz)
    if (this.hostSnapshotInterval) clearInterval(this.hostSnapshotInterval);
    this.hostSnapshotInterval = window.setInterval(() => {
      if (this.role !== 'host' || this.guestConns.size === 0) return;
      this.broadcastHostStateSnapshot();
    }, 50);
  }

  private getAvailableHostBase(playerId: string, playerName: string): string {
    const existing = Object.values(this.hostBases).find((b) => b.ownerId === playerId);
    if (existing) {
      existing.ownerName = playerName;
      return existing.id;
    }

    const occupied = Object.values(this.hostBases).filter((b) => b.ownerId && b.ownerId !== playerId);
    if (occupied.length === 0) {
      this.hostBases['base_1'].ownerId = playerId;
      this.hostBases['base_1'].ownerName = playerName;
      return 'base_1';
    }

    if (occupied.length === 1) {
      const oppositeSide = occupied[0].side === 'left' ? 'right' : 'left';
      const opp = Object.values(this.hostBases).filter((b) => b.side === oppositeSide && !b.ownerId);
      if (opp.length > 0) {
        opp[0].ownerId = playerId;
        opp[0].ownerName = playerName;
        return opp[0].id;
      }
    }

    const leftCount = occupied.filter((b) => b.side === 'left').length;
    const rightCount = occupied.filter((b) => b.side === 'right').length;
    const preferredSide = leftCount <= rightCount ? 'left' : 'right';
    let avail = Object.values(this.hostBases).filter((b) => b.side === preferredSide && !b.ownerId);
    if (avail.length === 0) {
      avail = Object.values(this.hostBases).filter((b) => !b.ownerId);
    }
    if (avail.length > 0) {
      avail[0].ownerId = playerId;
      avail[0].ownerName = playerName;
      return avail[0].id;
    }

    return 'base_5';
  }

  private broadcastToGuests(message: { type: string; payload?: any }, excludePeerId?: string) {
    this.guestConns.forEach((conn, peerId) => {
      if (excludePeerId && peerId === excludePeerId) return;
      if (conn.open) {
        try {
          conn.send(message);
        } catch (err) {
          console.warn('Error enviando estado a invitado:', err);
        }
      }
    });
  }

  private sendToPeer(peerId: string, message: { type: string; payload?: any }) {
    if (peerId === this.localPeerId) {
      this.dispatchLocalEventMessage(message);
      return;
    }
    const conn = this.guestConns.get(peerId);
    if (conn && conn.open) {
      try {
        conn.send(message);
      } catch (err) {
        console.warn('Error enviando mensaje directo al peer:', err);
      }
    }
  }

  private dispatchLocalEventMessage(msg: { type: string; payload?: any }) {
    switch (msg.type) {
      case 'tradeRequestIncoming':
        this.onTradeRequestIncoming?.(msg.payload);
        break;
      case 'tradeRequestDeclined':
        this.onTradeRequestDeclined?.(msg.payload);
        break;
      case 'tradeStarted':
        this.onTradeStarted?.(msg.payload);
        break;
      case 'tradePartnerOfferUpdated':
        this.onTradePartnerOfferUpdated?.(msg.payload);
        break;
      case 'tradePartnerReadyChanged':
        this.onTradePartnerReadyChanged?.(msg.payload);
        break;
      case 'tradeCountdownStarted':
        this.onTradeCountdownStarted?.(msg.payload);
        break;
      case 'tradeCountdownAborted':
        this.onTradeCountdownAborted?.();
        break;
      case 'tradeCompleted':
        this.onTradeCompleted?.(msg.payload);
        break;
      case 'tradeCancelled':
        this.onTradeCancelled?.(msg.payload);
        break;
      case 'tradeError':
        this.onTradeError?.(msg.payload);
        break;
    }
  }

  private broadcastHostStateSnapshot() {
    const playersMap: Record<string, RemotePlayer> = {};
    if (this.hostLocalPlayer) {
      const sc = this.hostScores[this.localPeerId];
      playersMap[this.localPeerId] = {
        ...this.hostLocalPlayer,
        money: sc?.money ?? this.hostLocalPlayer.money ?? 100,
        incomePerSec: sc?.incomePerSec ?? this.hostLocalPlayer.incomePerSec ?? 0,
      };
    }
    this.players.forEach((p, id) => {
      const sc = this.hostScores[id];
      playersMap[id] = {
        id: p.id,
        name: p.name,
        skin: p.skin,
        isAdmin: p.isAdmin,
        x: p.x,
        y: p.y,
        z: p.z,
        yaw: p.yaw,
        isMoving: p.isMoving,
        isSprinting: p.isSprinting,
        isGrounded: p.isGrounded,
        activeEmote: p.activeEmote,
        isSliding: p.isSliding,
        isSitting: p.isSitting,
        sittingBenchId: p.sittingBenchId,
        sittingSlot: p.sittingSlot,
        isTalkingWithFriend: p.isTalkingWithFriend,
        isKnockedDown: p.isKnockedDown,
        baseId: p.baseId,
        hasBat: p.hasBat,
        carriedBrainrotType: p.carriedBrainrotType,
        carriedBrainrotName: p.carriedBrainrotName,
        money: sc?.money ?? p.money ?? 100,
        incomePerSec: sc?.incomePerSec ?? p.incomePerSec ?? 0,
      };
    });

    this.hostSnapshotTick++;
    const includeConveyor = this.hostSnapshotTick % 4 === 0;
    const liveConveyor = includeConveyor ? this.getHostConveyorSnapshot?.() : undefined;
    if (liveConveyor) {
      this.hostConveyorBrainrots = [...liveConveyor.conveyorItems];
    }

    this.broadcastToGuests({
      type: 'state:snapshot',
      payload: {
        players: playersMap,
        scores: this.hostScores,
        isCheeseEventActive: this.hostIsCheeseEventActive,
        cheeseTimeRemaining: this.hostCheeseTimeRemaining,
        ...(liveConveyor
          ? {
              conveyorItems: liveConveyor.conveyorItems,
              walkingItems: liveConveyor.walkingItems,
            }
          : {}),
      },
    });
  }

  private handleIncomingGuestConnection(conn: DataConnection) {
    const guestId = conn.peer;

    conn.on('open', () => {
      this.guestConns.set(guestId, conn);
      this.emitConnectionState({
        status: 'ready',
        statusMessage: `¡Conexión lista para empezar! (${this.guestConns.size} jugador${this.guestConns.size > 1 ? 'es' : ''} conectado${this.guestConns.size > 1 ? 's' : ''})`,
        errorMessage: null,
      });
    });

    conn.on('data', (msg: any) => {
      if (!msg || typeof msg !== 'object') return;
      this.handleGuestActionOnHost(guestId, conn, msg);
    });

    conn.on('close', () => {
      this.handleGuestDisconnectedOnHost(guestId);
    });

    conn.on('error', (err: PeerError) => {
      console.warn('Error en conexión de invitado:', err);
      this.handleGuestDisconnectedOnHost(guestId);
    });
  }

  private handleGuestDisconnectedOnHost(guestId: string) {
    this.guestConns.delete(guestId);
    this.removePlayer(guestId);
    delete this.hostScores[guestId];

    // Cancel trades involving disconnected guest
    Object.values(this.hostTrades).forEach((trade) => {
      if (trade.playerA === guestId || trade.playerB === guestId) {
        const partnerId = trade.playerA === guestId ? trade.playerB : trade.playerA;
        if (trade.countdownTimer) clearTimeout(trade.countdownTimer);
        this.sendToPeer(partnerId, {
          type: 'tradeCancelled',
          payload: { reason: 'El otro jugador se desconectó.' },
        });
        delete this.hostTrades[trade.tradeId];
      }
    });

    // Free base owned by disconnected guest
    Object.values(this.hostBases).forEach((b) => {
      if (b.ownerId === guestId) {
        b.ownerId = null;
        b.ownerName = '';
        b.isLocked = false;
        b.lockTimer = 0;
        b.brainrots = [];
      }
    });

    this.broadcastToGuests({ type: 'basesStateUpdate', payload: this.hostBases });
    this.broadcastToGuests({ type: 'playerLeft', payload: guestId });
    this.onBasesUpdated?.(this.hostBases);
    this.onPlayersUpdated?.(this.getRemotePlayers());

    if (this.role === 'host') {
      this.emitConnectionState({
        status: this.guestConns.size > 0 ? 'ready' : 'waiting_guest',
        statusMessage:
          this.guestConns.size > 0
            ? `¡Conexión lista para empezar! (${this.guestConns.size} conectado${this.guestConns.size > 1 ? 's' : ''})`
            : `El invitado salió. Sala ${this.roomCode} esperando jugador...`,
        errorMessage: null,
      });
    }
  }

  public registerHostConveyorItem(item: ConveyorBrainrotItem) {
    if (this.hostConveyorBrainrots.some((b) => b.id === item.id)) return;
    this.hostConveyorBrainrots.push(item);

    const now = Date.now();
    for (let i = this.hostConveyorBrainrots.length - 1; i >= 0; i--) {
      if (now - this.hostConveyorBrainrots[i].spawnTime > 75000) {
        this.hostConveyorBrainrots.splice(i, 1);
      }
    }
    if (this.hostConveyorBrainrots.length > 40) {
      this.hostConveyorBrainrots.splice(0, this.hostConveyorBrainrots.length - 40);
    }
  }

  // Host receives ONLY actions/controls from Guests, evaluates rules/collisions/scores, and broadcasts state!
  private handleGuestActionOnHost(guestId: string, conn: DataConnection, msg: { type: string; payload?: any }) {
    const data = msg.payload || {};

    switch (msg.type) {
      case 'action:join': {
        const isAdm =
          !!data.isAdmin ||
          data.skin === 'admin' ||
          (data.name || '').toLowerCase() === 'xdeder3' ||
          data.name === '08082014Aaron';

        const assignedBaseId = this.getAvailableHostBase(guestId, data.name || 'Invitado');
        const guestMoney = typeof data.money === 'number' && isFinite(data.money) ? data.money : 100;
        const guestIncome = typeof data.incomePerSec === 'number' && isFinite(data.incomePerSec) ? data.incomePerSec : 0;

        const remotePlayer: RemotePlayer = {
          id: guestId,
          name: data.name || 'Invitado',
          skin: isAdm ? 'admin' : data.skin || 'classic_noob',
          isAdmin: isAdm,
          x: typeof data.x === 'number' ? data.x : 31.5,
          y: typeof data.y === 'number' ? data.y : 0.5,
          z: typeof data.z === 'number' ? data.z : -120,
          yaw: typeof data.yaw === 'number' ? data.yaw : -Math.PI / 2,
          isMoving: false,
          isSprinting: false,
          isGrounded: true,
          activeEmote: null,
          isSliding: false,
          baseId: assignedBaseId,
          money: guestMoney,
          incomePerSec: guestIncome,
        };

        this.hostScores[guestId] = { money: guestMoney, incomePerSec: guestIncome };
        this.addPlayer(remotePlayer);

        // Build full players dictionary and live conveyor snapshot for the newly joined guest
        const allPlayers: Record<string, RemotePlayer> = {};
        if (this.hostLocalPlayer) {
          allPlayers[this.localPeerId] = { ...this.hostLocalPlayer };
        }
        this.players.forEach((p, id) => {
          allPlayers[id] = { ...p, character: undefined };
        });

        const liveSnapshot = this.getHostConveyorSnapshot?.();
        const conveyorBrainrots = liveSnapshot ? liveSnapshot.conveyorItems : this.hostConveyorBrainrots;
        const walkingBrainrots = liveSnapshot ? liveSnapshot.walkingItems : [];
        if (liveSnapshot) {
          this.hostConveyorBrainrots = [...liveSnapshot.conveyorItems];
        }

        // Send authoritative welcome package via conn.send()
        conn.send({
          type: 'welcome',
          payload: {
            yourId: guestId,
            assignedBaseId,
            players: allPlayers,
            bases: this.hostBases,
            conveyorBrainrots,
            walkingBrainrots,
            isCheeseEventActive: this.hostIsCheeseEventActive,
            cheeseTimeRemaining: this.hostCheeseTimeRemaining,
            scores: this.hostScores,
          },
        });

        // Notify other guests & update Host UI
        this.broadcastToGuests({ type: 'playerJoined', payload: { ...remotePlayer, character: undefined } }, guestId);
        this.broadcastToGuests({ type: 'basesStateUpdate', payload: this.hostBases });
        this.onBasesUpdated?.(this.hostBases);
        this.onPlayersUpdated?.(this.getRemotePlayers());
        this.onNewPlayerJoined?.();
        this.emitConnectionState({
          status: 'ready',
          statusMessage: `¡Conexión lista para empezar! (${remotePlayer.name} conectado)`,
          errorMessage: null,
        });
        break;
      }

      case 'action:controls': {
        const p = this.players.get(guestId);
        if (!p) return;
        // Clamp within arena walls on Host (authoritative bounds rule)
        p.x = Math.max(-108, Math.min(108, Number(data.x) || 0));
        p.y = Math.max(0, Math.min(80, Number(data.y) || 0));
        p.z = Math.max(-188, Math.min(188, Number(data.z) || 0));
        p.yaw = Number(data.yaw) || 0;
        p.isMoving = !!data.isMoving;
        p.isSprinting = !!data.isSprinting;
        p.isGrounded = data.isGrounded !== undefined ? !!data.isGrounded : true;
        p.activeEmote = data.activeEmote !== undefined ? data.activeEmote : p.activeEmote;
        p.isSliding = !!data.isSliding;
        p.isSitting = !!data.isSitting;
        p.sittingBenchId = data.sittingBenchId || null;
        p.sittingSlot = data.sittingSlot !== undefined ? data.sittingSlot : 0;
        p.isTalkingWithFriend = !!data.isTalkingWithFriend;
        p.hasBat = !!data.hasBat;
        p.carriedBrainrotType = data.carriedBrainrotType || null;
        p.carriedBrainrotName = data.carriedBrainrotName || '';
        break;
      }

      case 'action:batSwing': {
        // Guest triggers swing -> Host broadcasts swing animation and authoritatively evaluates collisions!
        const guestPlayer = this.players.get(guestId);
        if (guestPlayer?.character) {
          guestPlayer.character.hasBat = true;
          guestPlayer.character.swingBat();
        }
        this.onPlayerSwungBat?.({ playerId: guestId });
        this.broadcastToGuests({ type: 'playerSwungBat', payload: { playerId: guestId } }, guestId);

        const weapon: 'bat' | 'aqua_slap' = data.weapon === 'aqua_slap' ? 'aqua_slap' : 'bat';
        const attackerPos = guestPlayer
          ? new THREE.Vector3(guestPlayer.x, guestPlayer.y, guestPlayer.z)
          : new THREE.Vector3(Number(data.posX) || 0, Number(data.posY) || 0, Number(data.posZ) || 0);
        const forward = new THREE.Vector3(Number(data.forwardX) || 0, 0, Number(data.forwardZ) || 1).normalize();
        this.evaluateHostMeleeHit(guestId, weapon, forward, attackerPos);
        break;
      }

      case 'action:buyConveyorBrainrot': {
        const entityId = data.id;
        const targetBaseId = this.players.get(guestId)?.baseId || data.targetBaseId;
        const buyerName = this.players.get(guestId)?.name || data.buyerName || 'Invitado';
        const isContesting = !!data.isContesting;

        const liveSnapshot = this.getHostConveyorSnapshot?.();
        const conveyorItem =
          this.hostConveyorBrainrots.find((b) => b.id === entityId) ||
          liveSnapshot?.conveyorItems.find((b) => b.id === entityId);

        if (conveyorItem && !isContesting) {
          const proto = BRAINROT_TYPES[conveyorItem.type as BrainrotType];
          const price = proto?.price ?? 0;
          const currentScore = this.hostScores[guestId] || { money: 100, incomePerSec: 0 };

          // Authoritative affordability check on Host!
          if (currentScore.money < price) {
            this.sendToPeer(guestId, {
              type: 'authoritativeScoreSync',
              payload: {
                money: currentScore.money,
                incomePerSec: currentScore.incomePerSec,
                notice: `❌ Dinero insuficiente (${proto?.name || conveyorItem.type}: ${price}€)`,
              },
            });
            return;
          }

          currentScore.money = Math.max(0, currentScore.money - price);
          currentScore.incomePerSec += proto?.incomePerSec ?? 0;
          this.hostScores[guestId] = currentScore;

          const idx = this.hostConveyorBrainrots.findIndex((b) => b.id === entityId);
          if (idx >= 0) {
            this.hostConveyorBrainrots.splice(idx, 1);
          }

          this.sendToPeer(guestId, {
            type: 'authoritativeScoreSync',
            payload: { money: currentScore.money, incomePerSec: currentScore.incomePerSec },
          });
        }

        const boughtEvent = {
          id: entityId,
          buyerId: guestId,
          targetBaseId,
          buyerName,
          isContesting,
        };
        this.broadcastToGuests({ type: 'conveyorBrainrotBought', payload: boughtEvent }, guestId);
        this.onConveyorBrainrotBought?.(boughtEvent);
        break;
      }

      case 'action:scoreReport': {
        if (typeof data.money === 'number' && isFinite(data.money)) {
          const prev = this.hostScores[guestId] || { money: 100, incomePerSec: 0 };
          this.hostScores[guestId] = {
            money: Math.max(0, data.money),
            incomePerSec: typeof data.incomePerSec === 'number' && isFinite(data.incomePerSec)
              ? Math.max(0, data.incomePerSec)
              : prev.incomePerSec,
          };
          const p = this.players.get(guestId);
          if (p) {
            p.money = this.hostScores[guestId].money;
            p.incomePerSec = this.hostScores[guestId].incomePerSec;
          }
        }
        break;
      }

      case 'action:lockBase': {
        const b = this.hostBases[data.baseId];
        if (b && b.ownerId === guestId) {
          b.isLocked = true;
          b.lockTimer = Number(data.duration) || 60;
          this.broadcastToGuests({ type: 'basesStateUpdate', payload: this.hostBases });
          this.onBasesUpdated?.(this.hostBases);
        }
        break;
      }

      case 'action:unlockBase': {
        const b = this.hostBases[data.baseId];
        if (b && b.ownerId === guestId) {
          b.isLocked = false;
          b.lockTimer = 0;
          this.broadcastToGuests({ type: 'basesStateUpdate', payload: this.hostBases });
          this.onBasesUpdated?.(this.hostBases);
        }
        break;
      }

      case 'action:updateBaseBrainrots': {
        const playerAssignedBaseId = this.players.get(guestId)?.baseId;
        const targetBaseId = data.baseId || playerAssignedBaseId;
        const targetBase = targetBaseId ? this.hostBases[targetBaseId] : null;
        if (targetBase) {
          if (targetBase.ownerId && targetBase.ownerId !== guestId) {
            if (data.brainrots && data.brainrots.length < (targetBase.brainrots?.length || 0)) {
              targetBase.brainrots = data.brainrots;
              this.broadcastToGuests({ type: 'basesStateUpdate', payload: this.hostBases });
              this.onBasesUpdated?.(this.hostBases);
            }
            return;
          }
          const oldTypes = (targetBase.brainrots || []).map((b) => b.type).join(',');
          const newTypes = (data.brainrots || []).map((b) => b.type).join(',');
          targetBase.brainrots = data.brainrots || [];
          if (oldTypes !== newTypes) {
            this.broadcastToGuests({ type: 'basesStateUpdate', payload: this.hostBases });
            this.onBasesUpdated?.(this.hostBases);
          }
        }
        break;
      }

      case 'action:startSteal': {
        const victimBase = this.hostBases[data.victimBaseId];
        // Host enforces lock protection rule!
        if (!victimBase || victimBase.isLocked) {
          return;
        }
        if (victimBase.brainrots) {
          if (
            data.pedestalIndex !== undefined &&
            data.pedestalIndex >= 0 &&
            data.pedestalIndex < victimBase.brainrots.length
          ) {
            victimBase.brainrots.splice(data.pedestalIndex, 1);
          } else {
            const idx = victimBase.brainrots.findIndex(
              (b) => b.type === data.brainrotType || (b as any).name === data.brainrotName
            );
            if (idx >= 0) victimBase.brainrots.splice(idx, 1);
          }
        }
        const stealPayload = {
          victimBaseId: data.victimBaseId,
          brainrotName: data.brainrotName,
          thiefName: data.thiefName,
          thiefId: guestId,
          brainrotType: data.brainrotType,
          pedestalIndex: data.pedestalIndex,
        };
        const thief = this.players.get(guestId);
        if (thief?.character) {
          thief.character.setCarriedBrainrot((data.brainrotType as any) || 'cocofanto_elefanto', data.brainrotName);
        }
        this.onStealAlert?.(stealPayload);
        this.broadcastToGuests({ type: 'playerStealAlert', payload: stealPayload }, guestId);
        this.broadcastToGuests({ type: 'basesStateUpdate', payload: this.hostBases });
        this.onBasesUpdated?.(this.hostBases);
        break;
      }

      case 'action:stealRecovered': {
        const victimBase = this.hostBases[data.victimBaseId];
        if (victimBase) {
          if (!victimBase.brainrots) victimBase.brainrots = [];
          const exists = victimBase.brainrots.some((b) => b.type === data.brainrotType);
          if (!exists && victimBase.brainrots.length < 8) {
            victimBase.brainrots.push({ type: data.brainrotType, accumulatedCash: 0 });
          }
        }
        const payload = {
          victimBaseId: data.victimBaseId,
          brainrotType: data.brainrotType,
          brainrotName: data.brainrotName,
        };
        this.onStealRecovered?.(payload);
        this.broadcastToGuests({ type: 'playerStealRecovered', payload });
        this.broadcastToGuests({ type: 'basesStateUpdate', payload: this.hostBases });
        this.onBasesUpdated?.(this.hostBases);
        break;
      }

      case 'action:stealDelivered': {
        const payload = {
          victimBaseId: data.victimBaseId,
          thiefBaseId: data.thiefBaseId,
          thiefId: guestId,
          brainrotType: data.brainrotType,
          brainrotName: data.brainrotName,
        };
        const thief = this.players.get(guestId);
        if (thief) {
          thief.carriedBrainrotType = null;
          thief.carriedBrainrotName = '';
          thief.character?.setCarriedBrainrot(null);
        }
        this.onStealCompleted?.(payload);
        this.broadcastToGuests({ type: 'playerStealCompleted', payload });
        break;
      }

      case 'action:contestWalkingBrainrot': {
        this.onWalkingBrainrotContested?.(data);
        this.broadcastToGuests({ type: 'playerContestedWalkingBrainrot', payload: data }, guestId);
        break;
      }

      case 'action:emote': {
        const p = this.players.get(guestId);
        if (p) {
          p.activeEmote = data.emoteId;
          if (p.character) {
            p.character.activeEmote = data.emoteId;
            p.character.emoteTime = 0;
          }
        }
        this.broadcastToGuests({ type: 'playerEmote', payload: { id: guestId, emoteId: data.emoteId } }, guestId);
        break;
      }

      case 'action:skin': {
        const p = this.players.get(guestId);
        if (p) {
          p.skin = data.skin;
          if (p.character) p.character.setSkin(data.skin);
          this.onPlayersUpdated?.(this.getRemotePlayers());
        }
        this.broadcastToGuests({ type: 'playerSkinChanged', payload: { id: guestId, skin: data.skin } }, guestId);
        break;
      }

      case 'action:chat': {
        const p = this.players.get(guestId);
        if (p?.character) {
          p.character.sayChatMessage(data.message, 6.0);
        }
        this.broadcastToGuests({ type: 'playerChat', payload: { id: guestId, message: data.message } }, guestId);
        break;
      }

      case 'action:adminSpawn': {
        this.onAdminSpawnRequested?.({
          type: data.type,
          customDrop: data.customDrop,
          mutation: data.mutation || null,
        });
        break;
      }

      case 'action:cheeseEventUpdate': {
        this.hostIsCheeseEventActive = !!data.active;
        this.hostCheeseTimeRemaining = Number(data.durationSeconds) || 0;
        this.onCheeseEventUpdate?.(data);
        this.broadcastToGuests({ type: 'cheeseEventUpdate', payload: data }, guestId);
        break;
      }

      // Trade actions routed to Host authoritative trade state machine
      case 'action:tradeRequest':
        this.processHostTradeRequest(guestId, data.targetPlayerId);
        break;
      case 'action:tradeResponse':
        this.processHostTradeResponse(guestId, data.fromPlayerId, !!data.accepted);
        break;
      case 'action:tradeUpdateOffer':
        this.processHostTradeUpdateOffer(guestId, data.tradeId, data.offer || []);
        break;
      case 'action:tradeSetReady':
        this.processHostTradeSetReady(guestId, data.tradeId, !!data.ready);
        break;
      case 'action:tradeCancel':
        this.processHostTradeCancel(guestId, data.tradeId);
        break;
    }
  }

  // Authoritative melee collision & knockback calculation (executed strictly by Host!)
  public evaluateHostMeleeHit(
    attackerId: string,
    weapon: 'bat' | 'aqua_slap',
    forwardDir: THREE.Vector3,
    attackerPos: THREE.Vector3
  ): { hitPlayerName?: string } {
    if (this.role === 'guest') return {};

    const range = weapon === 'aqua_slap' ? 6.0 : 4.8;
    const knockbackForce = weapon === 'aqua_slap' ? 4.6 : 3.0;
    const forward = forwardDir.clone().setY(0).normalize();
    if (forward.lengthSq() < 0.01) forward.set(0, 0, 1);

    const candidates: Array<{ id: string; name: string; pos: THREE.Vector3 }> = [];

    if (attackerId !== this.localPeerId && this.hostLocalPlayer) {
      candidates.push({
        id: this.localPeerId,
        name: this.hostLocalPlayer.name,
        pos: new THREE.Vector3(this.hostLocalPlayer.x, this.hostLocalPlayer.y, this.hostLocalPlayer.z),
      });
    }

    this.players.forEach((rp, id) => {
      if (id === attackerId) return;
      const pos = rp.character
        ? rp.character.position.clone()
        : new THREE.Vector3(rp.x, rp.y, rp.z);
      candidates.push({ id, name: rp.name, pos });
    });

    for (const target of candidates) {
      const toTarget = target.pos.clone().sub(attackerPos);
      const dist = toTarget.length();
      if (dist < range) {
        const horizToTarget = toTarget.clone().setY(0);
        const normToTarget =
          horizToTarget.lengthSq() > 0.001 ? horizToTarget.normalize() : forward.clone();
        const dot = forward.dot(normToTarget);
        if (dot > -0.35) {
          const hitPayload = {
            targetPlayerId: target.id,
            attackerId,
            knockbackX: normToTarget.x,
            knockbackZ: normToTarget.z,
            knockbackForce,
            weapon,
            targetName: target.name,
          };

          // Apply locally if target is Host or remote player visible on Host
          if (target.id === this.localPeerId) {
            this.onLocalPlayerHit?.(normToTarget, knockbackForce);
          } else {
            const rp = this.players.get(target.id);
            rp?.character?.knockDown(normToTarget, knockbackForce);
          }

          this.onPlayerHitWithBat?.(hitPayload);
          this.broadcastToGuests({ type: 'playerHitWithBat', payload: hitPayload });
          return { hitPlayerName: target.name };
        }
      }
    }

    return {};
  }

  // ============================================================================
  // GUEST FLOW: JOIN ROOM BY 4-CHAR CODE & RECEIVE HOST STATE
  // ============================================================================
  public async joinRoom(
    rawCode: string,
    playerInfo?: {
      name: string;
      skin: string;
      isAdmin?: boolean;
      x?: number;
      y?: number;
      z?: number;
      yaw?: number;
      money?: number;
      incomePerSec?: number;
    }
  ): Promise<void> {
    const cleanCode = rawCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (cleanCode.length !== 4) {
      const msg = 'Introduce un código de sala válido de 4 letras/números.';
      this.emitConnectionState({ status: 'error', statusMessage: 'Código inválido', errorMessage: msg });
      throw new Error(msg);
    }

    this.disconnectRoom(true);

    if (playerInfo) {
      this.lastJoinInfo = {
        name: playerInfo.name,
        skin: playerInfo.skin,
        isAdmin: playerInfo.isAdmin,
        x: playerInfo.x ?? 31.5,
        y: playerInfo.y ?? 0.5,
        z: playerInfo.z ?? -120,
        yaw: playerInfo.yaw ?? -Math.PI / 2,
        money: playerInfo.money ?? 100,
        incomePerSec: playerInfo.incomePerSec ?? 0,
      };
    }

    this.role = 'guest';
    this.roomCode = cleanCode;
    this.emitConnectionState({
      status: 'connecting',
      statusMessage: `Conectando a la sala ${cleanCode} por WebRTC...`,
      errorMessage: null,
    });

    try {
      await this.ensurePeerJsLoaded();
    } catch (err: any) {
      this.role = 'none';
      this.roomCode = '';
      const msg = this.translatePeerError(err);
      this.emitConnectionState({
        status: 'error',
        statusMessage: 'Error cargando PeerJS',
        errorMessage: msg,
      });
      throw new Error(msg);
    }

    return new Promise<void>((resolve, reject) => {
      if (!window.Peer) {
        const msg = 'PeerJS no está disponible en este navegador.';
        this.emitConnectionState({ status: 'error', statusMessage: 'Error PeerJS', errorMessage: msg });
        reject(new Error(msg));
        return;
      }

      let settled = false;
      const peer = new window.Peer(undefined, {
        debug: 1,
        config: { iceServers: ICE_SERVERS },
      });
      this.peer = peer;

      const failConnection = (errorMessage: string, status: P2PStatus = 'error') => {
        if (this.guestConnectTimeout) {
          clearTimeout(this.guestConnectTimeout);
          this.guestConnectTimeout = null;
        }
        this.emitConnectionState({
          status,
          statusMessage: status === 'disconnected' ? 'Desconectado de la sala' : 'Error de conexión',
          errorMessage,
        });
        if (!settled) {
          settled = true;
          reject(new Error(errorMessage));
        }
      };

      this.guestConnectTimeout = window.setTimeout(() => {
        if (!settled) {
          failConnection(
            `No se pudo conectar a la sala "${cleanCode}". Verifica que el anfitrión esté conectado y vuelve a intentarlo.`
          );
          try {
            peer.destroy();
          } catch (_) {}
        }
      }, 12000);

      peer.on('open', (myId: string) => {
        this.localPeerId = myId;
        const targetPeerId = `${PEER_ID_PREFIX}${cleanCode}`;
        const conn = peer.connect(targetPeerId, { reliable: true });
        this.hostConn = conn;

        conn.on('open', () => {
          const joinPayload = this.lastJoinInfo || {
            name: 'Invitado',
            skin: 'classic_noob',
            isAdmin: false,
            x: 31.5,
            y: 0.5,
            z: -120,
            yaw: -Math.PI / 2,
            money: 100,
            incomePerSec: 0,
          };
          conn.send({ type: 'action:join', payload: joinPayload });
        });

        conn.on('data', (msg: any) => {
          if (!msg || typeof msg !== 'object') return;
          if (msg.type === 'welcome' && !settled) {
            settled = true;
            if (this.guestConnectTimeout) {
              clearTimeout(this.guestConnectTimeout);
              this.guestConnectTimeout = null;
            }
            this.handleHostMessageOnGuest(msg);
            this.emitConnectionState({
              status: 'ready',
              statusMessage: `¡Conexión lista para empezar! Conectado a la sala ${cleanCode}.`,
              errorMessage: null,
            });
            resolve();
            return;
          }
          this.handleHostMessageOnGuest(msg);
        });

        conn.on('close', () => {
          this.players.forEach((p) => {
            if (p.character) {
              this.scene.remove(p.character.group);
              p.character.dispose();
            }
          });
          this.players.clear();
          this.onPlayersUpdated?.([]);
          failConnection('El anfitrión cerró la sala o se perdió la conexión.', 'disconnected');
        });

        conn.on('error', (err: PeerError) => {
          failConnection(this.translatePeerError(err, cleanCode));
        });
      });

      peer.on('error', (err: PeerError) => {
        failConnection(this.translatePeerError(err, cleanCode));
      });
    });
  }

  private handleHostMessageOnGuest(msg: { type: string; payload?: any }) {
    const data = msg.payload;

    switch (msg.type) {
      case 'welcome': {
        if (data.yourId) this.localPeerId = data.yourId;
        if (data.players) {
          Object.values(data.players as Record<string, RemotePlayer>).forEach((p) => {
            if (p.id !== this.localPeerId) {
              this.addPlayer(p);
            }
          });
          this.onPlayersUpdated?.(this.getRemotePlayers());
        }
        if (data.assignedBaseId) {
          this.onBaseAssigned?.(data.assignedBaseId);
        }
        if (data.bases) {
          this.onBasesUpdated?.(data.bases);
        }
        if (data.conveyorBrainrots !== undefined) {
          this.onInitialConveyorState?.({
            brainrots: data.conveyorBrainrots || [],
            walkingBrainrots: data.walkingBrainrots || [],
            isCheeseEventActive: data.isCheeseEventActive,
            cheeseTimeRemaining: data.cheeseTimeRemaining,
          });
        }
        break;
      }

      case 'state:snapshot': {
        if (data?.players) {
          const remoteMap = data.players as Record<string, RemotePlayer>;
          const activeIds = new Set<string>();
          Object.values(remoteMap).forEach((p) => {
            if (p.id === this.localPeerId) return;
            activeIds.add(p.id);
            const existing = this.players.get(p.id);
            if (!existing) {
              this.addPlayer(p);
            } else {
              existing.x = p.x;
              existing.y = p.y;
              existing.z = p.z;
              existing.yaw = p.yaw;
              existing.isMoving = p.isMoving;
              existing.isSprinting = p.isSprinting;
              existing.isGrounded = p.isGrounded;
              existing.activeEmote = p.activeEmote;
              existing.isSliding = p.isSliding;
              existing.isSitting = p.isSitting;
              existing.sittingBenchId = p.sittingBenchId;
              existing.sittingSlot = p.sittingSlot;
              existing.isTalkingWithFriend = p.isTalkingWithFriend;
              existing.hasBat = !!p.hasBat;
              existing.carriedBrainrotType = p.carriedBrainrotType || null;
              existing.carriedBrainrotName = p.carriedBrainrotName || '';
              existing.money = p.money;
              existing.incomePerSec = p.incomePerSec;
            }
          });
          Array.from(this.players.keys()).forEach((id) => {
            if (!activeIds.has(id)) {
              this.removePlayer(id);
            }
          });
        }
        if (data?.conveyorItems !== undefined || data?.walkingItems !== undefined) {
          this.onConveyorSnapshotSync?.({
            conveyorItems: data.conveyorItems || [],
            walkingItems: data.walkingItems || [],
          });
        }
        break;
      }

      case 'authoritativeScoreSync': {
        this.onAuthoritativeScoreSync?.(data);
        break;
      }

      case 'conveyorSpawn': {
        this.onConveyorSpawn?.(data);
        break;
      }

      case 'rareSpawnAlert': {
        if (data?.message) {
          this.onRareSpawnAlert?.(data.message);
        }
        break;
      }

      case 'initialConveyorState': {
        this.onInitialConveyorState?.(data);
        break;
      }

      case 'conveyorBrainrotBought': {
        this.onConveyorBrainrotBought?.(data);
        break;
      }

      case 'cheeseEventUpdate': {
        this.onCheeseEventUpdate?.(data);
        break;
      }

      case 'baseAssigned': {
        this.onBaseAssigned?.(data.baseId);
        break;
      }

      case 'basesStateUpdate': {
        this.onBasesUpdated?.(data);
        break;
      }

      case 'playerSwungBat': {
        const player = this.players.get(data.playerId);
        if (player?.character) {
          player.character.hasBat = true;
          player.character.swingBat();
        }
        this.onPlayerSwungBat?.(data);
        break;
      }

      case 'playerHitWithBat': {
        const dir = new THREE.Vector3(data.knockbackX, 0, data.knockbackZ).normalize();
        const force = Number(data.knockbackForce) || 3.0;
        if (data.targetPlayerId === this.localPeerId) {
          this.onLocalPlayerHit?.(dir, force);
        } else {
          const targetPlayer = this.players.get(data.targetPlayerId);
          targetPlayer?.character?.knockDown(dir, force);
        }
        this.onPlayerHitWithBat?.(data);
        break;
      }

      case 'playerStealAlert': {
        const thief = this.players.get(data.thiefId);
        thief?.character?.setCarriedBrainrot((data.brainrotType as any) || 'cocofanto_elefanto', data.brainrotName);
        this.onStealAlert?.(data);
        break;
      }

      case 'playerStealRecovered': {
        this.players.forEach((p) => {
          if (p.character && p.character.carriedBrainrotType) {
            p.character.setCarriedBrainrot(null);
          }
        });
        this.onStealRecovered?.(data);
        break;
      }

      case 'playerStealCompleted': {
        const thief = this.players.get(data.thiefId);
        if (thief) {
          thief.carriedBrainrotType = null;
          thief.carriedBrainrotName = '';
          thief.character?.setCarriedBrainrot(null);
        }
        this.onStealCompleted?.(data);
        break;
      }

      case 'playerContestedWalkingBrainrot': {
        this.onWalkingBrainrotContested?.(data);
        break;
      }

      case 'playerJoined': {
        if (data.id !== this.localPeerId) {
          this.addPlayer(data);
          this.onPlayersUpdated?.(this.getRemotePlayers());
          this.onNewPlayerJoined?.();
        }
        break;
      }

      case 'playerEmote': {
        const player = this.players.get(data.id);
        if (player) {
          player.activeEmote = data.emoteId;
          if (player.character) {
            player.character.activeEmote = data.emoteId;
            player.character.emoteTime = 0;
          }
        }
        break;
      }

      case 'playerSkinChanged': {
        const player = this.players.get(data.id);
        if (player) {
          player.skin = data.skin;
          player.character?.setSkin(data.skin);
          this.onPlayersUpdated?.(this.getRemotePlayers());
        }
        break;
      }

      case 'playerChat': {
        const player = this.players.get(data.id);
        player?.character?.sayChatMessage(data.message, 6.0);
        break;
      }

      case 'playerLeft': {
        this.removePlayer(data);
        this.onPlayersUpdated?.(this.getRemotePlayers());
        break;
      }

      case 'tradeRequestIncoming':
      case 'tradeRequestDeclined':
      case 'tradeStarted':
      case 'tradePartnerOfferUpdated':
      case 'tradePartnerReadyChanged':
      case 'tradeCountdownStarted':
      case 'tradeCountdownAborted':
      case 'tradeCompleted':
      case 'tradeCancelled':
      case 'tradeError': {
        this.dispatchLocalEventMessage({ type: msg.type, payload: data });
        break;
      }
    }
  }

  // ============================================================================
  // HOST AUTHORITATIVE TRADE STATE MACHINE
  // ============================================================================
  private findPlayerName(id: string): string {
    if (id === this.localPeerId && this.hostLocalPlayer) return this.hostLocalPlayer.name;
    return this.players.get(id)?.name || 'Jugador';
  }

  private processHostTradeRequest(senderId: string, targetPlayerId: string) {
    const senderName = this.findPlayerName(senderId);
    const targetExists = targetPlayerId === this.localPeerId || this.players.has(targetPlayerId);
    if (!targetExists) return;

    const alreadyInTrade = Object.values(this.hostTrades).some(
      (t) => t.playerA === targetPlayerId || t.playerB === targetPlayerId
    );
    if (alreadyInTrade) {
      this.sendToPeer(senderId, {
        type: 'tradeError',
        payload: { message: `${this.findPlayerName(targetPlayerId)} ya está en un intercambio.` },
      });
      return;
    }

    this.sendToPeer(targetPlayerId, {
      type: 'tradeRequestIncoming',
      payload: { fromPlayerId: senderId, fromPlayerName: senderName },
    });
  }

  private processHostTradeResponse(responderId: string, fromPlayerId: string, accepted: boolean) {
    const responderName = this.findPlayerName(responderId);
    const senderName = this.findPlayerName(fromPlayerId);
    if (!accepted) {
      this.sendToPeer(fromPlayerId, {
        type: 'tradeRequestDeclined',
        payload: { byPlayerName: responderName },
      });
      return;
    }

    const busy = Object.values(this.hostTrades).some(
      (t) =>
        t.playerA === fromPlayerId ||
        t.playerB === fromPlayerId ||
        t.playerA === responderId ||
        t.playerB === responderId
    );
    if (busy) {
      this.sendToPeer(responderId, {
        type: 'tradeError',
        payload: { message: 'Uno de los jugadores ya está en un intercambio activo.' },
      });
      return;
    }

    const tradeId = `trade_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    this.hostTrades[tradeId] = {
      tradeId,
      playerA: fromPlayerId,
      playerB: responderId,
      offerA: [],
      offerB: [],
      readyA: false,
      readyB: false,
    };

    this.sendToPeer(fromPlayerId, {
      type: 'tradeStarted',
      payload: { tradeId, partnerId: responderId, partnerName: responderName, yourRole: 'A' },
    });
    this.sendToPeer(responderId, {
      type: 'tradeStarted',
      payload: { tradeId, partnerId: fromPlayerId, partnerName: senderName, yourRole: 'B' },
    });
  }

  private processHostTradeUpdateOffer(senderId: string, tradeId: string, offer: TradeItem[]) {
    const trade = this.hostTrades[tradeId];
    if (!trade) return;
    const isA = trade.playerA === senderId;
    const isB = trade.playerB === senderId;
    if (!isA && !isB) return;

    trade.readyA = false;
    trade.readyB = false;
    if (trade.countdownTimer) {
      clearTimeout(trade.countdownTimer);
      trade.countdownTimer = undefined;
      this.sendToPeer(trade.playerA, { type: 'tradeCountdownAborted' });
      this.sendToPeer(trade.playerB, { type: 'tradeCountdownAborted' });
    }

    if (isA) {
      trade.offerA = offer;
      this.sendToPeer(trade.playerB, {
        type: 'tradePartnerOfferUpdated',
        payload: { offer: trade.offerA, partnerReady: false, yourReady: false },
      });
    } else {
      trade.offerB = offer;
      this.sendToPeer(trade.playerA, {
        type: 'tradePartnerOfferUpdated',
        payload: { offer: trade.offerB, partnerReady: false, yourReady: false },
      });
    }
  }

  private processHostTradeSetReady(senderId: string, tradeId: string, ready: boolean) {
    const trade = this.hostTrades[tradeId];
    if (!trade) return;
    const isA = trade.playerA === senderId;
    const isB = trade.playerB === senderId;
    if (!isA && !isB) return;

    if (isA) {
      trade.readyA = ready;
      this.sendToPeer(trade.playerB, { type: 'tradePartnerReadyChanged', payload: { ready } });
    } else {
      trade.readyB = ready;
      this.sendToPeer(trade.playerA, { type: 'tradePartnerReadyChanged', payload: { ready } });
    }

    if (trade.readyA && trade.readyB) {
      this.sendToPeer(trade.playerA, { type: 'tradeCountdownStarted', payload: { seconds: 3 } });
      this.sendToPeer(trade.playerB, { type: 'tradeCountdownStarted', payload: { seconds: 3 } });

      trade.countdownTimer = window.setTimeout(() => {
        if (this.hostTrades[tradeId] && trade.readyA && trade.readyB) {
          this.sendToPeer(trade.playerA, {
            type: 'tradeCompleted',
            payload: {
              received: trade.offerB,
              given: trade.offerA,
              partnerName: this.findPlayerName(trade.playerB),
            },
          });
          this.sendToPeer(trade.playerB, {
            type: 'tradeCompleted',
            payload: {
              received: trade.offerA,
              given: trade.offerB,
              partnerName: this.findPlayerName(trade.playerA),
            },
          });
          delete this.hostTrades[tradeId];
        }
      }, 3000);
    } else if (trade.countdownTimer) {
      clearTimeout(trade.countdownTimer);
      trade.countdownTimer = undefined;
      this.sendToPeer(trade.playerA, { type: 'tradeCountdownAborted' });
      this.sendToPeer(trade.playerB, { type: 'tradeCountdownAborted' });
    }
  }

  private processHostTradeCancel(senderId: string, tradeId: string) {
    const trade = this.hostTrades[tradeId];
    if (!trade) return;
    const partnerId = trade.playerA === senderId ? trade.playerB : trade.playerA;
    if (trade.countdownTimer) clearTimeout(trade.countdownTimer);
    delete this.hostTrades[tradeId];
    this.sendToPeer(partnerId, {
      type: 'tradeCancelled',
      payload: { reason: `${this.findPlayerName(senderId)} canceló el intercambio.` },
    });
  }

  // ============================================================================
  // PUBLIC MULTIPLAYER API USED BY MAPSCENE & APP
  // ============================================================================
  public sendTradeRequest(targetPlayerId: string) {
    if (this.role === 'host') {
      this.processHostTradeRequest(this.localPeerId, targetPlayerId);
    } else if (this.role === 'guest' && this.hostConn?.open) {
      this.hostConn.send({ type: 'action:tradeRequest', payload: { targetPlayerId } });
    }
  }

  public sendTradeResponse(fromPlayerId: string, accepted: boolean) {
    if (this.role === 'host') {
      this.processHostTradeResponse(this.localPeerId, fromPlayerId, accepted);
    } else if (this.role === 'guest' && this.hostConn?.open) {
      this.hostConn.send({ type: 'action:tradeResponse', payload: { fromPlayerId, accepted } });
    }
  }

  public sendTradeUpdateOffer(tradeId: string, offer: Array<{ type: string; name: string }>) {
    if (this.role === 'host') {
      this.processHostTradeUpdateOffer(this.localPeerId, tradeId, offer);
    } else if (this.role === 'guest' && this.hostConn?.open) {
      this.hostConn.send({ type: 'action:tradeUpdateOffer', payload: { tradeId, offer } });
    }
  }

  public sendTradeSetReady(tradeId: string, ready: boolean) {
    if (this.role === 'host') {
      this.processHostTradeSetReady(this.localPeerId, tradeId, ready);
    } else if (this.role === 'guest' && this.hostConn?.open) {
      this.hostConn.send({ type: 'action:tradeSetReady', payload: { tradeId, ready } });
    }
  }

  public sendTradeCancel(tradeId: string) {
    if (this.role === 'host') {
      this.processHostTradeCancel(this.localPeerId, tradeId);
    } else if (this.role === 'guest' && this.hostConn?.open) {
      this.hostConn.send({ type: 'action:tradeCancel', payload: { tradeId } });
    }
  }

  public getRemotePlayers(): RemotePlayer[] {
    return Array.from(this.players.values());
  }

  public getSocketId(): string {
    return this.localPeerId;
  }

  public joinGame(
    name: string,
    skin: string,
    isAdmin: boolean | undefined,
    x: number,
    y: number,
    z: number,
    yaw: number
  ) {
    this.lastJoinInfo = {
      name,
      skin,
      isAdmin,
      x,
      y,
      z,
      yaw,
      money: this.lastJoinInfo?.money ?? 100,
      incomePerSec: this.lastJoinInfo?.incomePerSec ?? 0,
    };

    if (this.role === 'host') {
      const isAdm =
        !!isAdmin ||
        skin === 'admin' ||
        name.toLowerCase() === 'xdeder3' ||
        name === '08082014Aaron';
      if (this.hostLocalPlayer) {
        this.hostLocalPlayer.name = name;
        this.hostLocalPlayer.skin = isAdm ? 'admin' : skin;
        this.hostLocalPlayer.isAdmin = isAdm;
      }
      if (this.hostBases['base_1']) {
        this.hostBases['base_1'].ownerId = this.localPeerId;
        this.hostBases['base_1'].ownerName = name;
        this.broadcastToGuests({ type: 'basesStateUpdate', payload: this.hostBases });
      }
    } else if (this.role === 'guest' && this.hostConn?.open) {
      this.hostConn.send({ type: 'action:join', payload: this.lastJoinInfo });
    }
  }

  public reportLocalScore(money: number, incomePerSec: number) {
    const cleanMoney = Math.max(0, isFinite(money) ? money : 0);
    const cleanIncome = Math.max(0, isFinite(incomePerSec) ? incomePerSec : 0);

    if (this.lastJoinInfo) {
      this.lastJoinInfo.money = cleanMoney;
      this.lastJoinInfo.incomePerSec = cleanIncome;
    }

    if (this.role === 'host') {
      this.hostScores[this.localPeerId] = { money: cleanMoney, incomePerSec: cleanIncome };
      if (this.hostLocalPlayer) {
        this.hostLocalPlayer.money = cleanMoney;
        this.hostLocalPlayer.incomePerSec = cleanIncome;
      }
    } else if (this.role === 'guest' && this.hostConn?.open) {
      this.hostConn.send({
        type: 'action:scoreReport',
        payload: { money: cleanMoney, incomePerSec: cleanIncome },
      });
    }
  }

  public sendMove(
    x: number,
    y: number,
    z: number,
    yaw: number,
    isMoving: boolean,
    isSprinting: boolean = false,
    isGrounded: boolean = true,
    activeEmote: string | null = null,
    isSliding: boolean = false,
    isSitting: boolean = false,
    sittingBenchId: string | null = null,
    sittingSlot: number = 0,
    isTalkingWithFriend: boolean = false,
    hasBat: boolean = false,
    carriedBrainrotType: string | null = null,
    carriedBrainrotName: string = ''
  ) {
    if (this.role === 'host') {
      if (this.hostLocalPlayer) {
        this.hostLocalPlayer.x = x;
        this.hostLocalPlayer.y = y;
        this.hostLocalPlayer.z = z;
        this.hostLocalPlayer.yaw = yaw;
        this.hostLocalPlayer.isMoving = isMoving;
        this.hostLocalPlayer.isSprinting = isSprinting;
        this.hostLocalPlayer.isGrounded = isGrounded;
        this.hostLocalPlayer.activeEmote = activeEmote;
        this.hostLocalPlayer.isSliding = isSliding;
        this.hostLocalPlayer.isSitting = isSitting;
        this.hostLocalPlayer.sittingBenchId = sittingBenchId;
        this.hostLocalPlayer.sittingSlot = sittingSlot;
        this.hostLocalPlayer.isTalkingWithFriend = isTalkingWithFriend;
        this.hostLocalPlayer.hasBat = hasBat;
        this.hostLocalPlayer.carriedBrainrotType = carriedBrainrotType;
        this.hostLocalPlayer.carriedBrainrotName = carriedBrainrotName;
      }
      return;
    }

    if (this.role === 'guest' && this.hostConn?.open) {
      const now = performance.now();
      if (now - this.lastMoveSentAt < 33) return; // Cap control packet rate to ~30Hz
      this.lastMoveSentAt = now;

      this.hostConn.send({
        type: 'action:controls',
        payload: {
          x,
          y,
          z,
          yaw,
          isMoving,
          isSprinting,
          isGrounded,
          activeEmote,
          isSliding,
          isSitting,
          sittingBenchId,
          sittingSlot,
          isTalkingWithFriend,
          hasBat,
          carriedBrainrotType,
          carriedBrainrotName,
        },
      });
    }
  }

  public sendEmote(emoteId: string | null) {
    if (this.role === 'host') {
      if (this.hostLocalPlayer) this.hostLocalPlayer.activeEmote = emoteId;
      this.broadcastToGuests({ type: 'playerEmote', payload: { id: this.localPeerId, emoteId } });
    } else if (this.role === 'guest' && this.hostConn?.open) {
      this.hostConn.send({ type: 'action:emote', payload: { emoteId } });
    }
  }

  public sendSkin(skin: string) {
    if (this.role === 'host') {
      if (this.hostLocalPlayer) this.hostLocalPlayer.skin = skin;
      this.broadcastToGuests({ type: 'playerSkinChanged', payload: { id: this.localPeerId, skin } });
    } else if (this.role === 'guest' && this.hostConn?.open) {
      this.hostConn.send({ type: 'action:skin', payload: { skin } });
    }
  }

  public sendChat(message: string) {
    if (this.role === 'host') {
      this.broadcastToGuests({ type: 'playerChat', payload: { id: this.localPeerId, message } });
    } else if (this.role === 'guest' && this.hostConn?.open) {
      this.hostConn.send({ type: 'action:chat', payload: { message } });
    }
  }

  public sendBatSwing(
    weapon: 'bat' | 'aqua_slap' = 'bat',
    forwardX: number = 0,
    forwardZ: number = 1,
    posX: number = 0,
    posY: number = 0,
    posZ: number = 0
  ) {
    if (this.role === 'host') {
      this.broadcastToGuests({ type: 'playerSwungBat', payload: { playerId: this.localPeerId } });
    } else if (this.role === 'guest' && this.hostConn?.open) {
      // Guest sends ONLY its swing control/action to Host; Host computes collision!
      this.hostConn.send({
        type: 'action:batSwing',
        payload: { weapon, forwardX, forwardZ, posX, posY, posZ },
      });
    }
  }

  public sendBatHit(
    targetPlayerId: string,
    knockbackX: number,
    knockbackZ: number,
    knockbackForce: number = 3.0,
    weapon: 'bat' | 'aqua_slap' = 'bat'
  ) {
    if (this.role === 'host') {
      const payload = {
        targetPlayerId,
        attackerId: this.localPeerId,
        knockbackX,
        knockbackZ,
        knockbackForce,
        weapon,
        targetName: this.findPlayerName(targetPlayerId),
      };
      this.broadcastToGuests({ type: 'playerHitWithBat', payload });
    }
    // Note: Guest never emits direct hits — Host authoritatively computes hits when receiving action:batSwing!
  }

  public sendBaseLock(baseId: string, duration: number) {
    if (this.role === 'host') {
      if (this.hostBases[baseId]) {
        this.hostBases[baseId].isLocked = true;
        this.hostBases[baseId].lockTimer = duration;
        this.broadcastToGuests({ type: 'basesStateUpdate', payload: this.hostBases });
      }
    } else if (this.role === 'guest' && this.hostConn?.open) {
      this.hostConn.send({ type: 'action:lockBase', payload: { baseId, duration } });
    }
  }

  public sendBaseUnlock(baseId: string) {
    if (this.role === 'host') {
      if (this.hostBases[baseId]) {
        this.hostBases[baseId].isLocked = false;
        this.hostBases[baseId].lockTimer = 0;
        this.broadcastToGuests({ type: 'basesStateUpdate', payload: this.hostBases });
      }
    } else if (this.role === 'guest' && this.hostConn?.open) {
      this.hostConn.send({ type: 'action:unlockBase', payload: { baseId } });
    }
  }

  public sendBaseBrainrots(
    baseId: string,
    brainrots: { type: string; accumulatedCash?: number }[],
    force: boolean = false
  ) {
    const serialized = (brainrots || []).map((b) => b.type).join(',');
    if (!force && this.lastSentBrainrotsMap.get(baseId) === serialized) {
      return;
    }
    this.lastSentBrainrotsMap.set(baseId, serialized);

    if (this.role === 'host') {
      const target = this.hostBases[baseId];
      if (target) {
        target.brainrots = brainrots || [];
        this.broadcastToGuests({ type: 'basesStateUpdate', payload: this.hostBases });
      }
    } else if (this.role === 'guest' && this.hostConn?.open) {
      this.hostConn.send({ type: 'action:updateBaseBrainrots', payload: { baseId, brainrots } });
    }
  }

  public invalidateBaseBrainrotsCache(baseId: string) {
    this.lastSentBrainrotsMap.delete(baseId);
  }

  public sendStealStart(
    victimBaseId: string,
    brainrotName: string,
    thiefName: string,
    brainrotType?: string,
    pedestalIndex?: number
  ) {
    if (this.role === 'host') {
      const victimBase = this.hostBases[victimBaseId];
      if (victimBase?.brainrots) {
        if (
          pedestalIndex !== undefined &&
          pedestalIndex >= 0 &&
          pedestalIndex < victimBase.brainrots.length
        ) {
          victimBase.brainrots.splice(pedestalIndex, 1);
        } else {
          const idx = victimBase.brainrots.findIndex(
            (b) => b.type === brainrotType || (b as any).name === brainrotName
          );
          if (idx >= 0) victimBase.brainrots.splice(idx, 1);
        }
      }
      this.broadcastToGuests({
        type: 'playerStealAlert',
        payload: {
          victimBaseId,
          brainrotName,
          thiefName,
          thiefId: this.localPeerId,
          brainrotType,
          pedestalIndex,
        },
      });
      this.broadcastToGuests({ type: 'basesStateUpdate', payload: this.hostBases });
    } else if (this.role === 'guest' && this.hostConn?.open) {
      this.hostConn.send({
        type: 'action:startSteal',
        payload: { victimBaseId, brainrotName, thiefName, brainrotType, pedestalIndex },
      });
    }
  }

  public sendContestWalkingBrainrot(entityId: string, targetBaseId: string, ownerName: string) {
    if (this.role === 'host') {
      this.broadcastToGuests({
        type: 'playerContestedWalkingBrainrot',
        payload: { entityId, targetBaseId, ownerName },
      });
    } else if (this.role === 'guest' && this.hostConn?.open) {
      this.hostConn.send({
        type: 'action:contestWalkingBrainrot',
        payload: { entityId, targetBaseId, ownerName },
      });
    }
  }

  public sendStealRecovered(victimBaseId: string, brainrotType: string, brainrotName: string) {
    if (this.role === 'host') {
      const victimBase = this.hostBases[victimBaseId];
      if (victimBase) {
        if (!victimBase.brainrots) victimBase.brainrots = [];
        const exists = victimBase.brainrots.some((b) => b.type === brainrotType);
        if (!exists && victimBase.brainrots.length < 8) {
          victimBase.brainrots.push({ type: brainrotType, accumulatedCash: 0 });
        }
      }
      this.broadcastToGuests({
        type: 'playerStealRecovered',
        payload: { victimBaseId, brainrotType, brainrotName },
      });
      this.broadcastToGuests({ type: 'basesStateUpdate', payload: this.hostBases });
    } else if (this.role === 'guest' && this.hostConn?.open) {
      this.hostConn.send({
        type: 'action:stealRecovered',
        payload: { victimBaseId, brainrotType, brainrotName },
      });
    }
  }

  public sendStealDelivered(victimBaseId: string, thiefBaseId: string, brainrotType: string, brainrotName: string) {
    if (this.role === 'host') {
      this.broadcastToGuests({
        type: 'playerStealCompleted',
        payload: {
          victimBaseId,
          thiefBaseId,
          thiefId: this.localPeerId,
          brainrotType,
          brainrotName,
        },
      });
    } else if (this.role === 'guest' && this.hostConn?.open) {
      this.hostConn.send({
        type: 'action:stealDelivered',
        payload: { victimBaseId, thiefBaseId, brainrotType, brainrotName },
      });
    }
  }

  public broadcastHostConveyorSpawn(item: {
    id: string;
    type: string;
    customDrop?: string;
    mutation?: string | null;
    spawnTime: number;
    z?: number;
    isAdminSpawn?: boolean;
  }) {
    if (this.role !== 'host') return;
    this.registerHostConveyorItem({
      id: item.id,
      type: item.type,
      customDrop: item.customDrop,
      mutation: item.mutation,
      spawnTime: item.spawnTime,
      z: item.z,
    });
    if (this.guestConns.size > 0) {
      this.broadcastToGuests({ type: 'conveyorSpawn', payload: item });
    }
  }

  public broadcastRareSpawnAlert(message: string) {
    if (this.role === 'host' && this.guestConns.size > 0) {
      this.broadcastToGuests({ type: 'rareSpawnAlert', payload: { message } });
    }
  }

  public sendBuyConveyorBrainrot(
    id: string,
    targetBaseId: string,
    buyerName: string,
    isContesting: boolean = false
  ) {
    if (this.role === 'host') {
      const idx = this.hostConveyorBrainrots.findIndex((b) => b.id === id);
      if (idx >= 0) {
        this.hostConveyorBrainrots.splice(idx, 1);
      }
      this.broadcastToGuests({
        type: 'conveyorBrainrotBought',
        payload: {
          id,
          buyerId: this.localPeerId,
          targetBaseId,
          buyerName,
          isContesting,
        },
      });
    } else if (this.role === 'guest' && this.hostConn?.open) {
      this.hostConn.send({
        type: 'action:buyConveyorBrainrot',
        payload: { id, targetBaseId, buyerName, isContesting },
      });
    }
  }

  public sendAdminSpawnConveyorBrainrot(type: string, customDrop?: string, mutation?: string | null) {
    if (this.role === 'host') {
      this.onAdminSpawnRequested?.({ type, customDrop, mutation: mutation || null });
    } else if (this.role === 'guest' && this.hostConn?.open) {
      this.hostConn.send({
        type: 'action:adminSpawn',
        payload: { type, customDrop, mutation },
      });
    }
  }

  public sendCheeseEventUpdate(active: boolean, durationSeconds: number) {
    if (this.role === 'host') {
      this.hostIsCheeseEventActive = active;
      this.hostCheeseTimeRemaining = durationSeconds;
      this.broadcastToGuests({ type: 'cheeseEventUpdate', payload: { active, durationSeconds } });
    } else if (this.role === 'guest' && this.hostConn?.open) {
      this.hostConn.send({
        type: 'action:cheeseEventUpdate',
        payload: { active, durationSeconds },
      });
    }
  }

  public getPlayersMap(): Map<string, RemotePlayer> {
    return this.players;
  }

  private addPlayer(p: RemotePlayer) {
    if (this.players.has(p.id)) return;

    const char = new RobloxCharacter();
    char.setPlayerName(p.name);

    const isAdmin =
      p.isAdmin ||
      p.skin === 'admin' ||
      p.name.toLowerCase() === 'xdeder3' ||
      p.name === '08082014Aaron';

    if (isAdmin) {
      char.setAdminSkin(true);
      char.setIsAdminTag(true);
    } else if (p.skin) {
      char.setSkin(p.skin);
    }

    char.position.set(p.x, p.y, p.z);
    char.group.position.copy(char.position);
    char.group.rotation.y = p.yaw;

    this.scene.add(char.group);

    p.character = char;
    this.players.set(p.id, p);
  }

  private removePlayer(id: string) {
    const p = this.players.get(id);
    if (p && p.character) {
      this.scene.remove(p.character.group);
      p.character.dispose();
    }
    this.players.delete(id);
  }

  public update(delta: number, _cameraPos: THREE.Vector3) {
    this.players.forEach((p) => {
      if (p.character) {
        p.character.updateRemote(
          delta,
          new THREE.Vector3(p.x, p.y, p.z),
          p.yaw,
          p.isMoving,
          !!p.isSprinting,
          p.isGrounded !== undefined ? p.isGrounded : true,
          p.activeEmote || null,
          !!p.isSliding,
          !!p.isSitting,
          p.sittingBenchId || null,
          p.sittingSlot !== undefined ? p.sittingSlot : 0,
          !!p.isTalkingWithFriend,
          !!p.hasBat,
          p.carriedBrainrotType || null,
          p.carriedBrainrotName || ''
        );
      }
    });
  }

  public dispose() {
    this.disconnectRoom(true);
  }
}
