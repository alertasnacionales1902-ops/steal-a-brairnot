import * as THREE from 'three';
import { io, Socket } from 'socket.io-client';
import { RobloxCharacter } from './RobloxCharacter';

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
  character?: RobloxCharacter;
}

export class MultiplayerManager {
  private socket: Socket;
  private players: Map<string, RemotePlayer> = new Map();
  private scene: THREE.Scene;
  public onPlayersUpdated?: (players: RemotePlayer[]) => void;
  public onBaseAssigned?: (baseId: string) => void;
  public onBasesUpdated?: (bases: Record<string, any>) => void;
  public onPlayerHitWithBat?: (data: { targetPlayerId: string; attackerId: string; knockbackX: number; knockbackZ: number }) => void;
  public onLocalPlayerHit?: (dir: THREE.Vector3) => void;
  public onPlayerSwungBat?: (data: { playerId: string }) => void;
  public onStealAlert?: (data: { victimBaseId: string; brainrotName: string; thiefName: string; thiefId: string; brainrotType?: string; pedestalIndex?: number }) => void;
  public onStealRecovered?: (data: { victimBaseId: string; brainrotType: string; brainrotName: string }) => void;
  public onStealCompleted?: (data: { victimBaseId: string; thiefBaseId: string; thiefId: string; brainrotType: string; brainrotName: string }) => void;
  public onWalkingBrainrotContested?: (data: { entityId: string; targetBaseId: string; ownerName: string }) => void;
  public onNewPlayerJoined?: () => void;
  public onTradeRequestIncoming?: (data: { fromPlayerId: string; fromPlayerName: string }) => void;
  public onTradeRequestDeclined?: (data: { byPlayerName: string }) => void;
  public onTradeStarted?: (data: { tradeId: string; partnerId: string; partnerName: string; yourRole: 'A' | 'B' }) => void;
  public onTradePartnerOfferUpdated?: (data: { offer: Array<{ type: string; name: string }>; partnerReady: boolean; yourReady: boolean }) => void;
  public onTradePartnerReadyChanged?: (data: { ready: boolean }) => void;
  public onTradeCountdownStarted?: (data: { seconds: number }) => void;
  public onTradeCountdownAborted?: () => void;
  public onTradeCompleted?: (data: { received: Array<{ type: string; name: string }>; given: Array<{ type: string; name: string }>; partnerName: string }) => void;
  public onTradeCancelled?: (data: { reason: string }) => void;
  public onTradeError?: (data: { message: string }) => void;
  public onConveyorSpawn?: (data: { id: string; type: string; customDrop?: string; mutation?: string | null; spawnTime: number; isAdminSpawn?: boolean }) => void;
  public onInitialConveyorState?: (data: { brainrots: Array<{ id: string; type: string; customDrop?: string; mutation?: string | null; spawnTime: number }>; isCheeseEventActive?: boolean; cheeseTimeRemaining?: number }) => void;
  public onConveyorBrainrotBought?: (data: { id: string; buyerId: string; targetBaseId: string; buyerName: string }) => void;
  public onCheeseEventUpdate?: (data: { active: boolean; durationSeconds: number }) => void;
  private lastSentBrainrotsMap: Map<string, string> = new Map();

  constructor(scene: THREE.Scene) {
    this.scene = scene;

    // Connect to same origin
    this.socket = io(window.location.origin);

    this.socket.on('connect', () => {
      console.log('Connected to multiplayer server, id:', this.socket.id);
    });

    this.socket.on('conveyorSpawn', (data: any) => {
      this.onConveyorSpawn?.(data);
    });

    this.socket.on('initialConveyorState', (data: any) => {
      this.onInitialConveyorState?.(data);
    });

    this.socket.on('conveyorBrainrotBought', (data: any) => {
      this.onConveyorBrainrotBought?.(data);
    });

    this.socket.on('cheeseEventUpdate', (data: any) => {
      this.onCheeseEventUpdate?.(data);
    });

    this.socket.on('baseAssigned', (data: { baseId: string }) => {
      this.onBaseAssigned?.(data.baseId);
    });

    this.socket.on('basesStateUpdate', (bases: Record<string, any>) => {
      this.onBasesUpdated?.(bases);
    });

    this.socket.on('playerSwungBat', (data: { playerId: string }) => {
      const player = this.players.get(data.playerId);
      if (player && player.character) {
        player.character.hasBat = true;
        player.character.swingBat();
      }
      this.onPlayerSwungBat?.(data);
    });

    this.socket.on('playerHitWithBat', (data: { targetPlayerId: string; attackerId: string; knockbackX: number; knockbackZ: number }) => {
      const dir = new THREE.Vector3(data.knockbackX, 0, data.knockbackZ).normalize();
      // If local player was hit
      if (data.targetPlayerId === this.socket.id) {
        this.onLocalPlayerHit?.(dir);
      } else {
        // If one of the remote players was hit
        const targetPlayer = this.players.get(data.targetPlayerId);
        if (targetPlayer && targetPlayer.character) {
          targetPlayer.character.knockDown(dir, 3.0);
        }
      }
      this.onPlayerHitWithBat?.(data);
    });

    this.socket.on('playerStealAlert', (data: { victimBaseId: string; brainrotName: string; thiefName: string; thiefId: string; brainrotType?: string; pedestalIndex?: number }) => {
      const thief = this.players.get(data.thiefId);
      if (thief && thief.character) {
        thief.character.setCarriedBrainrot((data.brainrotType as any) || 'cocofanto_elefanto', data.brainrotName);
      }
      this.onStealAlert?.(data);
    });

    this.socket.on('playerStealRecovered', (data: { victimBaseId: string; brainrotType: string; brainrotName: string }) => {
      this.players.forEach((p) => {
        if (p.character && p.character.carriedBrainrotType) {
          p.character.setCarriedBrainrot(null);
        }
      });
      this.onStealRecovered?.(data);
    });

    this.socket.on('playerStealCompleted', (data: { victimBaseId: string; thiefBaseId: string; thiefId: string; brainrotType: string; brainrotName: string }) => {
      const thief = this.players.get(data.thiefId);
      if (thief) {
        thief.carriedBrainrotType = null;
        thief.carriedBrainrotName = '';
        if (thief.character) {
          thief.character.setCarriedBrainrot(null);
        }
      }
      this.onStealCompleted?.(data);
    });

    this.socket.on('playerContestedWalkingBrainrot', (data: { entityId: string; targetBaseId: string; ownerName: string }) => {
      this.onWalkingBrainrotContested?.(data);
    });

    this.socket.on('currentPlayers', (serverPlayers: Record<string, RemotePlayer>) => {
      Object.values(serverPlayers).forEach((p) => {
        if (p.id !== this.socket.id) {
          this.addPlayer(p);
        }
      });
      this.onPlayersUpdated?.(this.getRemotePlayers());
    });

    this.socket.on('playerJoined', (p: RemotePlayer) => {
      if (p.id !== this.socket.id) {
        this.addPlayer(p);
        this.onPlayersUpdated?.(this.getRemotePlayers());
        this.onNewPlayerJoined?.();
      }
    });

    this.socket.on('playerMoved', (p: RemotePlayer) => {
      const player = this.players.get(p.id);
      if (player) {
        player.x = p.x;
        player.y = p.y;
        player.z = p.z;
        player.yaw = p.yaw;
        player.isMoving = p.isMoving;
        player.isSprinting = p.isSprinting;
        player.isGrounded = p.isGrounded;
        player.activeEmote = p.activeEmote;
        player.isSliding = p.isSliding;
        player.isSitting = p.isSitting;
        player.sittingBenchId = p.sittingBenchId;
        player.sittingSlot = p.sittingSlot;
        player.isTalkingWithFriend = p.isTalkingWithFriend;
        player.hasBat = !!p.hasBat;
        player.carriedBrainrotType = p.carriedBrainrotType || null;
        player.carriedBrainrotName = p.carriedBrainrotName || '';
      }
    });

    this.socket.on('playerEmote', (data: { id: string; emoteId: string | null }) => {
      const player = this.players.get(data.id);
      if (player) {
        player.activeEmote = data.emoteId;
        if (player.character) {
          player.character.activeEmote = data.emoteId;
          player.character.emoteTime = 0;
        }
      }
    });

    this.socket.on('playerSkinChanged', (data: { id: string; skin: string }) => {
      const player = this.players.get(data.id);
      if (player) {
        player.skin = data.skin;
        if (player.character) {
          player.character.setSkin(data.skin);
        }
        this.onPlayersUpdated?.(this.getRemotePlayers());
      }
    });

    this.socket.on('playerChat', (data: { id: string; message: string }) => {
      const player = this.players.get(data.id);
      if (player && player.character) {
        player.character.sayChatMessage(data.message, 6.0);
      }
    });

    this.socket.on('playerLeft', (id: string) => {
      this.removePlayer(id);
      this.onPlayersUpdated?.(this.getRemotePlayers());
    });

    // Trade system listeners
    this.socket.on('tradeRequestIncoming', (data: { fromPlayerId: string; fromPlayerName: string }) => {
      this.onTradeRequestIncoming?.(data);
    });

    this.socket.on('tradeRequestDeclined', (data: { byPlayerName: string }) => {
      this.onTradeRequestDeclined?.(data);
    });

    this.socket.on('tradeStarted', (data: { tradeId: string; partnerId: string; partnerName: string; yourRole: 'A' | 'B' }) => {
      this.onTradeStarted?.(data);
    });

    this.socket.on('tradePartnerOfferUpdated', (data: { offer: Array<{ type: string; name: string }>; partnerReady: boolean; yourReady: boolean }) => {
      this.onTradePartnerOfferUpdated?.(data);
    });

    this.socket.on('tradePartnerReadyChanged', (data: { ready: boolean }) => {
      this.onTradePartnerReadyChanged?.(data);
    });

    this.socket.on('tradeCountdownStarted', (data: { seconds: number }) => {
      this.onTradeCountdownStarted?.(data);
    });

    this.socket.on('tradeCountdownAborted', () => {
      this.onTradeCountdownAborted?.();
    });

    this.socket.on('tradeCompleted', (data: { received: Array<{ type: string; name: string }>; given: Array<{ type: string; name: string }>; partnerName: string }) => {
      this.onTradeCompleted?.(data);
    });

    this.socket.on('tradeCancelled', (data: { reason: string }) => {
      this.onTradeCancelled?.(data);
    });

    this.socket.on('tradeError', (data: { message: string }) => {
      this.onTradeError?.(data);
    });
  }

  public sendTradeRequest(targetPlayerId: string) {
    this.socket.emit('tradeRequest', { targetPlayerId });
  }

  public sendTradeResponse(fromPlayerId: string, accepted: boolean) {
    this.socket.emit('tradeResponse', { fromPlayerId, accepted });
  }

  public sendTradeUpdateOffer(tradeId: string, offer: Array<{ type: string; name: string }>) {
    this.socket.emit('tradeUpdateOffer', { tradeId, offer });
  }

  public sendTradeSetReady(tradeId: string, ready: boolean) {
    this.socket.emit('tradeSetReady', { tradeId, ready });
  }

  public sendTradeCancel(tradeId: string) {
    this.socket.emit('tradeCancel', { tradeId });
  }

  public getRemotePlayers(): RemotePlayer[] {
    return Array.from(this.players.values());
  }

  public getSocketId(): string {
    return this.socket.id;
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
    this.socket.emit('playerJoin', { name, skin, isAdmin, x, y, z, yaw });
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
    if (this.socket.connected) {
      this.socket.emit('playerMove', {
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
      });
    }
  }

  public sendEmote(emoteId: string | null) {
    if (this.socket.connected) {
      this.socket.emit('playerEmote', emoteId);
    }
  }

  public sendSkin(skin: string) {
    if (this.socket.connected) {
      this.socket.emit('playerSkin', skin);
    }
  }

  public sendChat(message: string) {
    if (this.socket.connected) {
      this.socket.emit('playerChat', message);
    }
  }

  public sendBatSwing() {
    if (this.socket.connected) {
      this.socket.emit('playerBatSwing');
    }
  }

  public sendBatHit(targetPlayerId: string, knockbackX: number, knockbackZ: number) {
    if (this.socket.connected) {
      this.socket.emit('playerBatHit', { targetPlayerId, knockbackX, knockbackZ });
    }
  }

  public sendBaseLock(baseId: string, duration: number) {
    if (this.socket.connected) {
      this.socket.emit('lockBase', { baseId, duration });
    }
  }

  public sendBaseUnlock(baseId: string) {
    if (this.socket.connected) {
      this.socket.emit('unlockBase', { baseId });
    }
  }

  public sendBaseBrainrots(baseId: string, brainrots: { type: string; accumulatedCash?: number }[], force: boolean = false) {
    if (this.socket.connected) {
      const serialized = (brainrots || []).map((b) => b.type).join(',');
      if (!force && this.lastSentBrainrotsMap.get(baseId) === serialized) {
        return;
      }
      this.lastSentBrainrotsMap.set(baseId, serialized);
      this.socket.emit('updateBaseBrainrots', { baseId, brainrots });
    }
  }

  public invalidateBaseBrainrotsCache(baseId: string) {
    this.lastSentBrainrotsMap.delete(baseId);
  }

  public sendStealStart(victimBaseId: string, brainrotName: string, thiefName: string, brainrotType?: string, pedestalIndex?: number) {
    if (this.socket.connected) {
      this.socket.emit('playerStartSteal', { victimBaseId, brainrotName, thiefName, brainrotType, pedestalIndex });
    }
  }

  public sendContestWalkingBrainrot(entityId: string, targetBaseId: string, ownerName: string) {
    if (this.socket.connected) {
      this.socket.emit('playerContestWalkingBrainrot', { entityId, targetBaseId, ownerName });
    }
  }

  public sendStealRecovered(victimBaseId: string, brainrotType: string, brainrotName: string) {
    if (this.socket.connected) {
      this.socket.emit('playerStealPrevented', { victimBaseId, brainrotType, brainrotName });
    }
  }

  public sendStealDelivered(victimBaseId: string, thiefBaseId: string, brainrotType: string, brainrotName: string) {
    if (this.socket.connected) {
      this.socket.emit('playerStealDelivered', { victimBaseId, thiefBaseId, brainrotType, brainrotName });
    }
  }

  public sendBaseRebirth(baseId: string, rebirthLevel: number) {
    if (this.socket.connected) {
      this.socket.emit('setBaseRebirth', { baseId, rebirthLevel });
    }
  }

  public getPlayersMap(): Map<string, RemotePlayer> {
    return this.players;
  }

  private addPlayer(p: RemotePlayer) {
    if (this.players.has(p.id)) return;

    // Instantiate a full 3D RobloxCharacter model for this remote player!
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

  public isConnected(): boolean {
    return this.socket.connected;
  }

  public sendBuyConveyorBrainrot(id: string, targetBaseId: string, buyerName: string) {
    this.socket.emit('buyConveyorBrainrot', { id, targetBaseId, buyerName });
  }

  public sendAdminSpawnConveyorBrainrot(type: string, customDrop?: string, mutation?: string | null) {
    this.socket.emit('adminSpawnConveyorBrainrot', { type, customDrop, mutation });
  }

  public sendCheeseEventUpdate(active: boolean, durationSeconds: number) {
    this.socket.emit('cheeseEventUpdate', { active, durationSeconds });
  }

  public dispose() {
    this.players.forEach((p) => {
      if (p.character) {
        this.scene.remove(p.character.group);
        p.character.dispose();
      }
    });
    this.players.clear();
    this.socket.disconnect();
  }
}
