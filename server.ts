import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { createServer } from 'http';
import { Server } from 'socket.io';

interface PlayerState {
  id: string;
  name: string;
  skin: string;
  isAdmin: boolean;
  x: number;
  y: number;
  z: number;
  yaw: number;
  isMoving: boolean;
  isSprinting: boolean;
  isGrounded: boolean;
  activeEmote: string | null;
  isSliding: boolean;
  isSitting?: boolean;
  sittingBenchId?: string | null;
  sittingSlot?: number;
  isTalkingWithFriend?: boolean;
  baseId?: string;
  isKnockedDown?: boolean;
  hasBat?: boolean;
  carriedBrainrotType?: string | null;
  carriedBrainrotName?: string;
}

interface BaseInfo {
  id: string; // 'base_1' to 'base_6'
  side: 'left' | 'right';
  ownerId: string | null;
  ownerName: string;
  isLocked: boolean;
  lockTimer: number;
  brainrots: { type: string; accumulatedCash?: number }[];
}

interface TradeItem {
  type: string;
  name: string;
}

interface TradeSession {
  tradeId: string;
  playerA: string;
  playerB: string;
  offerA: TradeItem[];
  offerB: TradeItem[];
  readyA: boolean;
  readyB: boolean;
  countdownTimer?: any;
}

interface ConveyorBrainrotItem {
  id: string;
  type: string;
  customDrop?: string;
  mutation?: string | null;
  spawnTime: number;
}

const PORT = 3000;

async function startServer() {
  const app = express();
  const httpServer = createServer(app);
  
  // Socket.io for multiplayer
  const io = new Server(httpServer, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
    },
  });

  const players: Record<string, PlayerState> = {};
  const activeTrades: Record<string, TradeSession> = {};
  const conveyorBrainrots: ConveyorBrainrotItem[] = [];
  let isCheeseEventActive = false;
  let cheeseTimeRemaining = 0;
  const bases: Record<string, BaseInfo> = {
    base_1: { id: 'base_1', side: 'left', ownerId: null, ownerName: '', isLocked: false, lockTimer: 0, brainrots: [] },
    base_2: { id: 'base_2', side: 'left', ownerId: null, ownerName: '', isLocked: false, lockTimer: 0, brainrots: [] },
    base_3: { id: 'base_3', side: 'left', ownerId: null, ownerName: '', isLocked: false, lockTimer: 0, brainrots: [] },
    base_4: { id: 'base_4', side: 'left', ownerId: null, ownerName: '', isLocked: false, lockTimer: 0, brainrots: [] },
    base_5: { id: 'base_5', side: 'right', ownerId: null, ownerName: '', isLocked: false, lockTimer: 0, brainrots: [] },
    base_6: { id: 'base_6', side: 'right', ownerId: null, ownerName: '', isLocked: false, lockTimer: 0, brainrots: [] },
    base_7: { id: 'base_7', side: 'right', ownerId: null, ownerName: '', isLocked: false, lockTimer: 0, brainrots: [] },
    base_8: { id: 'base_8', side: 'right', ownerId: null, ownerName: '', isLocked: false, lockTimer: 0, brainrots: [] },
  };

  const getAvailableBase = (socketId: string, playerName: string): string => {
    const cleanName = (playerName || '').trim().toLowerCase();

    // 1. Clear any stale base only if the previous owner is completely disconnected
    Object.values(bases).forEach((b) => {
      if (b.ownerId && b.ownerId !== socketId && !players[b.ownerId]) {
        b.ownerId = null;
        b.ownerName = '';
        b.isLocked = false;
        b.lockTimer = 0;
        b.brainrots = [];
      }
    });

    // 2. If this socket already owns a base, keep it and clear any accidental second base
    const existing = Object.values(bases).find((b) => b.ownerId === socketId);
    if (existing) {
      Object.values(bases).forEach((b) => {
        if (b.id !== existing.id && b.ownerId === socketId) {
          b.ownerId = null;
          b.ownerName = '';
          b.isLocked = false;
          b.lockTimer = 0;
          b.brainrots = [];
        }
      });
      existing.ownerName = playerName;
      return existing.id;
    }

    const occupiedBases = Object.values(bases).filter((b) => b.ownerId && b.ownerId !== socketId);
    
    // Case 1: 1 player total -> always assign base_1 first so it matches client default and never duplicates!
    if (occupiedBases.length === 0) {
      const chosen = bases['base_1'];
      chosen.ownerId = socketId;
      chosen.ownerName = playerName;
      return chosen.id;
    }

    // Case 2: 2 players -> player 2 gets first available base on OPPOSITE side
    if (occupiedBases.length === 1) {
      const firstPlayerSide = occupiedBases[0].side;
      const oppositeSide = firstPlayerSide === 'left' ? 'right' : 'left';
      const availableOpposite = Object.values(bases).filter((b) => b.side === oppositeSide && !b.ownerId);
      if (availableOpposite.length > 0) {
        const chosen = availableOpposite[0];
        chosen.ownerId = socketId;
        chosen.ownerName = playerName;
        return chosen.id;
      }
    }

    // Case 3: 3 to 8 players -> balance left and right sides deterministically
    const leftCount = occupiedBases.filter((b) => b.side === 'left').length;
    const rightCount = occupiedBases.filter((b) => b.side === 'right').length;
    const preferredSide = leftCount <= rightCount ? 'left' : 'right';
    
    let available = Object.values(bases).filter((b) => b.side === preferredSide && !b.ownerId);
    if (available.length === 0) {
      available = Object.values(bases).filter((b) => !b.ownerId);
    }

    if (available.length > 0) {
      const chosen = available[0];
      chosen.ownerId = socketId;
      chosen.ownerName = playerName;
      return chosen.id;
    }

    // Fallback if all 8 bases are full
    return occupiedBases[0].id;
  };

  // Server-Authoritative Conveyor Belt Brainrot Spawner
  // Synchronizes identical brainrots across all players!
  const SPAWN_POOLS = {
    common: ['coconut', 'noobinini_pizzanini', 'tim_chesse', 'fluriflura', 'talpa_di_fero', 'svinina_bombardino', 'liri_liri_larila'],
    rare: ['pipi_kiw', 'boneca_ambalabu'],
    epic: ['capuchino_asasino'],
    legendary: ['ballerina_capuchina', 'tralalero_tralala'],
    mythic: ['frigo_camelo', 'rhino_tosterino', 'tirilikalika_tirilikalika', 'antonioo'],
    god: [
      'la_correa_di_papa',
      'rodelo_dona',
      'toc_toc_sahur',
      'il_chancle_di_mama',
      'las_vacas_saturno_saturnitas',
      'job_job_job_sahur',
      'mastodontico_telepidione',
      'agarrini_la_palini',
      'cocofanto_elefanto',
      'le_abrancinni_patatas',
    ],
    secret: [
      'el_castigo_combinacion',
      'la_grande_combinacion',
      'strawberry_elephant',
      'six_seven',
      'la_esok_sekolah',
      'hot_hotspot',
      'orcalero_orcala',
      'la_vaca_saturno',
    ],
    eternal: [
      'din_gori_gorgoni',
      'blabla_car',
      'vulkarion',
      'wreckzilla',
      'jetzilla',
      'garbagzilla',
      'sunculus_ferris',
      'tiramisubmarini',
      'diggoblock',
      'bearini_guardini',
      'gigalitraktros_spidodobos',
      'fishini_mechinini',
    ],
    absolute: ['el_toro_pistoloro', 'timer_octopusi'],
    goat: ['canneloni_dragoni', 'la_superior_combinacion'],
  };

  const spawnServerBrainrot = (forcedType?: string, customDrop?: string, explicitMutation?: string | null, isAdmin: boolean = false) => {
    try {
      let chosen = forcedType;
      if (!chosen) {
        const roll = Math.random() * 100;
        if (roll < 0.02) {
          chosen = SPAWN_POOLS.goat[Math.floor(Math.random() * SPAWN_POOLS.goat.length)];
        } else if (roll < 0.08) {
          chosen = SPAWN_POOLS.absolute[Math.floor(Math.random() * SPAWN_POOLS.absolute.length)];
        } else if (roll < 0.30) {
          // Eternals are rare (~0.22%), with Super Cannone ultra-rare within Eternal
          chosen =
            Math.random() < 0.06
              ? 'super_cannone'
              : SPAWN_POOLS.eternal[Math.floor(Math.random() * SPAWN_POOLS.eternal.length)];
        } else if (roll < 2.8) {
          chosen = SPAWN_POOLS.secret[Math.floor(Math.random() * SPAWN_POOLS.secret.length)];
        } else if (roll < 6.8) {
          chosen = SPAWN_POOLS.god[Math.floor(Math.random() * SPAWN_POOLS.god.length)];
        } else if (roll < 13.0) {
          chosen = SPAWN_POOLS.mythic[Math.floor(Math.random() * SPAWN_POOLS.mythic.length)];
        } else if (roll < 21.5) {
          chosen = SPAWN_POOLS.legendary[Math.floor(Math.random() * SPAWN_POOLS.legendary.length)];
        } else if (roll < 35.0) {
          chosen = SPAWN_POOLS.epic[Math.floor(Math.random() * SPAWN_POOLS.epic.length)];
        } else if (roll < 55.0) {
          chosen = SPAWN_POOLS.rare[Math.floor(Math.random() * SPAWN_POOLS.rare.length)];
        } else {
          chosen = SPAWN_POOLS.common[Math.floor(Math.random() * SPAWN_POOLS.common.length)];
        }
      }

      let mutation = explicitMutation;
      if (mutation === undefined) {
        if (isCheeseEventActive && Math.random() < 0.70) {
          mutation = 'cheese';
        } else {
          mutation = null;
        }
      }

      const item: ConveyorBrainrotItem = {
        id: `cbr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        type: chosen,
        customDrop,
        mutation,
        spawnTime: Date.now(),
      };

      conveyorBrainrots.push(item);

      // Clean up expired belt items (travel time is ~68s at 5.2 speed, so >75s is deep inside exit cave)
      const now = Date.now();
      for (let i = conveyorBrainrots.length - 1; i >= 0; i--) {
        if (now - conveyorBrainrots[i].spawnTime > 75000) {
          conveyorBrainrots.splice(i, 1);
        }
      }
      if (conveyorBrainrots.length > 40) {
        conveyorBrainrots.splice(0, conveyorBrainrots.length - 40);
      }

      io.emit('conveyorSpawn', { ...item, isAdminSpawn: isAdmin });
    } catch (err) {
      console.error('Error in spawnServerBrainrot:', err);
    }
  };

  // Run server conveyor interval every 7.5 seconds
  setInterval(() => {
    // Only spawn if at least one player is connected
    if (Object.keys(players).length > 0) {
      spawnServerBrainrot();
    }
  }, 7500);

  // 1-second server heartbeat for cheese event timers
  setInterval(() => {
    if (isCheeseEventActive && cheeseTimeRemaining > 0) {
      cheeseTimeRemaining = Math.max(0, cheeseTimeRemaining - 1);
      if (cheeseTimeRemaining <= 0) {
        isCheeseEventActive = false;
        io.emit('cheeseEventUpdate', { active: false, durationSeconds: 0 });
      }
    }
  }, 1000);

  io.on('connection', (socket) => {
    console.log(`Player connected: ${socket.id}`);

    // Send existing players & bases state to the new player
    socket.emit('currentPlayers', players);
    socket.emit('basesStateUpdate', bases);
    socket.emit('initialConveyorState', {
      brainrots: conveyorBrainrots,
      isCheeseEventActive,
      cheeseTimeRemaining,
    });

    // Broadcast new player to others
    socket.on('playerJoin', (data: { name: string; skin: string; isAdmin?: boolean; x: number; y: number; z: number; yaw: number }) => {
      const isAdm = !!data.isAdmin || data.skin === 'admin' || data.name.toLowerCase() === 'xdeder3' || data.name === '08082014Aaron';
      const assignedBaseId = getAvailableBase(socket.id, data.name);
      
      // Update assigned base with owner name
      if (bases[assignedBaseId]) {
        bases[assignedBaseId].ownerId = socket.id;
        bases[assignedBaseId].ownerName = data.name;
      }

      players[socket.id] = {
        id: socket.id,
        name: data.name,
        skin: isAdm ? 'admin' : data.skin,
        isAdmin: isAdm,
        x: data.x,
        y: data.y,
        z: data.z,
        yaw: data.yaw,
        isMoving: false,
        isSprinting: false,
        isGrounded: true,
        activeEmote: null,
        isSliding: false,
        baseId: assignedBaseId,
      };

      // Notify this player of their assigned base
      socket.emit('baseAssigned', { baseId: assignedBaseId });
      // Notify all players of updated bases
      io.emit('basesStateUpdate', bases);

      socket.broadcast.emit('playerJoined', players[socket.id]);
    });

    // Handle player movement & animation state
    socket.on('playerMove', (data: {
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
      hasBat?: boolean;
      carriedBrainrotType?: string | null;
      carriedBrainrotName?: string;
    }) => {
      const p = players[socket.id];
      if (p) {
        p.x = data.x;
        p.y = data.y;
        p.z = data.z;
        p.yaw = data.yaw;
        p.isMoving = data.isMoving;
        p.isSprinting = !!data.isSprinting;
        p.isGrounded = data.isGrounded !== undefined ? data.isGrounded : true;
        p.activeEmote = data.activeEmote !== undefined ? data.activeEmote : p.activeEmote;
        p.isSliding = !!data.isSliding;
        p.isSitting = !!data.isSitting;
        p.sittingBenchId = data.sittingBenchId || null;
        p.sittingSlot = data.sittingSlot !== undefined ? data.sittingSlot : 0;
        p.isTalkingWithFriend = !!data.isTalkingWithFriend;
        p.isKnockedDown = !!data.isKnockedDown;
        p.hasBat = !!data.hasBat;
        p.carriedBrainrotType = data.carriedBrainrotType || null;
        p.carriedBrainrotName = data.carriedBrainrotName || '';
        
        socket.broadcast.emit('playerMoved', p);
      }
    });

    // Baseball Bat swing animation broadcast
    socket.on('playerBatSwing', () => {
      socket.broadcast.emit('playerBatSwung', { playerId: socket.id });
    });

    // Baseball Bat hit on another player: knocks them back and downs them for 3s
    socket.on('playerBatHit', (data: { targetPlayerId: string; knockbackX: number; knockbackZ: number }) => {
      io.emit('playerHitWithBat', {
        targetPlayerId: data.targetPlayerId,
        attackerId: socket.id,
        knockbackX: data.knockbackX,
        knockbackZ: data.knockbackZ,
      });
    });

    // Alert victim player when someone starts stealing their brainrot & remove on server immediately
    socket.on('playerStartSteal', (data: { victimBaseId: string; brainrotName: string; thiefName: string; brainrotType?: string; pedestalIndex?: number }) => {
      const victimBase = bases[data.victimBaseId];
      if (victimBase && victimBase.brainrots) {
        if (data.pedestalIndex !== undefined && data.pedestalIndex >= 0 && data.pedestalIndex < victimBase.brainrots.length) {
          victimBase.brainrots.splice(data.pedestalIndex, 1);
        } else {
          const idx = victimBase.brainrots.findIndex(
            (b) => b.type === data.brainrotType || (b as any).name === data.brainrotName
          );
          if (idx >= 0) {
            victimBase.brainrots.splice(idx, 1);
          }
        }
      }

      socket.broadcast.emit('playerStealAlert', {
        victimBaseId: data.victimBaseId,
        brainrotName: data.brainrotName,
        thiefName: data.thiefName,
        thiefId: socket.id,
        brainrotType: data.brainrotType,
        pedestalIndex: data.pedestalIndex,
      });

      // Notify all clients of the updated victim base state immediately
      io.emit('basesStateUpdate', bases);
    });

    // When a real player manually contests a walking brainrot
    socket.on('playerContestWalkingBrainrot', (data: { entityId: string; targetBaseId: string; ownerName: string }) => {
      socket.broadcast.emit('playerContestedWalkingBrainrot', data);
    });

    // When thief is hit with bat and brainrot returns to victim base
    socket.on('playerStealPrevented', (data: { victimBaseId: string; brainrotType: string; brainrotName: string }) => {
      const victimBase = bases[data.victimBaseId];
      if (victimBase) {
        if (!victimBase.brainrots) victimBase.brainrots = [];
        const alreadyExists = victimBase.brainrots.some((b) => b.type === data.brainrotType);
        if (!alreadyExists && victimBase.brainrots.length < 8) {
          victimBase.brainrots.push({ type: data.brainrotType, accumulatedCash: 0 });
        }
      }
      io.emit('playerStealRecovered', {
        victimBaseId: data.victimBaseId,
        brainrotType: data.brainrotType,
        brainrotName: data.brainrotName,
      });
      io.emit('basesStateUpdate', bases);
    });

    // When thief successfully brings the stolen brainrot to their base (theft completed)
    socket.on('playerStealDelivered', (data: { victimBaseId: string; thiefBaseId: string; brainrotType: string; brainrotName: string }) => {
      io.emit('playerStealCompleted', {
        victimBaseId: data.victimBaseId,
        thiefBaseId: data.thiefBaseId,
        thiefId: socket.id,
        brainrotType: data.brainrotType,
        brainrotName: data.brainrotName,
      });
    });

    // Base lock / unlock synchronization
    socket.on('lockBase', (data: { baseId: string; duration: number }) => {
      if (bases[data.baseId]) {
        bases[data.baseId].isLocked = true;
        bases[data.baseId].lockTimer = data.duration;
        io.emit('basesStateUpdate', bases);
      }
    });

    socket.on('unlockBase', (data: { baseId: string }) => {
      if (bases[data.baseId]) {
        bases[data.baseId].isLocked = false;
        bases[data.baseId].lockTimer = 0;
        io.emit('basesStateUpdate', bases);
      }
    });

    socket.on('playerEmote', (emoteId: string | null) => {
      const p = players[socket.id];
      if (p) {
        p.activeEmote = emoteId;
        socket.broadcast.emit('playerEmote', { id: socket.id, emoteId });
      }
    });

    socket.on('playerSkin', (skin: string) => {
      const p = players[socket.id];
      if (p) {
        p.skin = skin;
        socket.broadcast.emit('playerSkinChanged', { id: socket.id, skin });
      }
    });

    // Base Brainrots synchronization across multiplayer clients (with change-detection deduplication)
    socket.on('updateBaseBrainrots', (data: { baseId: string; brainrots: { type: string; accumulatedCash?: number }[] }) => {
      const playerAssignedBaseId = players[socket.id]?.baseId;
      const targetBaseId = data.baseId || playerAssignedBaseId;
      if (targetBaseId && bases[targetBaseId]) {
        // Prevent another player from overwriting someone else's base unless they are the owner
        if (bases[targetBaseId].ownerId && bases[targetBaseId].ownerId !== socket.id) {
          // If the target base belongs to someone else, only allow updates if this player has fewer brainrots (e.g. steal took 1)
          if (data.brainrots && data.brainrots.length < (bases[targetBaseId].brainrots?.length || 0)) {
            bases[targetBaseId].brainrots = data.brainrots;
            io.emit('basesStateUpdate', bases);
          }
          return;
        }

        const oldTypes = (bases[targetBaseId].brainrots || []).map((b) => b.type).join(',');
        const newTypes = (data.brainrots || []).map((b) => b.type).join(',');

        bases[targetBaseId].brainrots = data.brainrots || [];

        // Only broadcast if the brainrots types actually changed to avoid laggy update loops!
        if (oldTypes !== newTypes) {
          io.emit('basesStateUpdate', bases);
        }
      }
    });

    socket.on('playerChat', (message: string) => {
      socket.broadcast.emit('playerChat', { id: socket.id, message });
    });

    // Conveyor synchronization events
    socket.on('buyConveyorBrainrot', (data: { id: string; targetBaseId: string; buyerName: string }) => {
      const idx = conveyorBrainrots.findIndex((b) => b.id === data.id);
      if (idx >= 0) {
        conveyorBrainrots.splice(idx, 1);
      }
      io.emit('conveyorBrainrotBought', {
        id: data.id,
        buyerId: socket.id,
        targetBaseId: data.targetBaseId,
        buyerName: data.buyerName,
      });
    });

    socket.on('adminSpawnConveyorBrainrot', (data: { type: string; customDrop?: string; mutation?: string | null }) => {
      spawnServerBrainrot(data.type, data.customDrop, data.mutation || null, true);
    });

    socket.on('cheeseEventUpdate', (data: { active: boolean; durationSeconds: number }) => {
      isCheeseEventActive = data.active;
      cheeseTimeRemaining = data.durationSeconds;
      io.emit('cheeseEventUpdate', data);
    });

    // ==========================================
    // TRADE SYSTEM SOCKET EVENTS
    // ==========================================
    socket.on('tradeRequest', (data: { targetPlayerId: string }) => {
      const target = players[data.targetPlayerId];
      const sender = players[socket.id];
      if (!target || !sender) return;

      // Check if target is already in a trade
      const alreadyInTrade = Object.values(activeTrades).some(
        (t) => t.playerA === data.targetPlayerId || t.playerB === data.targetPlayerId
      );
      if (alreadyInTrade) {
        socket.emit('tradeError', { message: `${target.name} ya está en un intercambio.` });
        return;
      }

      io.to(data.targetPlayerId).emit('tradeRequestIncoming', {
        fromPlayerId: socket.id,
        fromPlayerName: sender.name,
      });
    });

    socket.on('tradeResponse', (data: { fromPlayerId: string; accepted: boolean }) => {
      const sender = players[data.fromPlayerId];
      const responder = players[socket.id];
      if (!sender || !responder) return;

      if (!data.accepted) {
        io.to(data.fromPlayerId).emit('tradeRequestDeclined', {
          byPlayerName: responder.name,
        });
        return;
      }

      // Check if either is already in a trade
      const alreadyA = Object.values(activeTrades).some(
        (t) => t.playerA === data.fromPlayerId || t.playerB === data.fromPlayerId
      );
      const alreadyB = Object.values(activeTrades).some(
        (t) => t.playerA === socket.id || t.playerB === socket.id
      );
      if (alreadyA || alreadyB) {
        socket.emit('tradeError', { message: 'Uno de los jugadores ya está en un intercambio activo.' });
        return;
      }

      // Start trade session
      const tradeId = `trade_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
      activeTrades[tradeId] = {
        tradeId,
        playerA: data.fromPlayerId,
        playerB: socket.id,
        offerA: [],
        offerB: [],
        readyA: false,
        readyB: false,
      };

      io.to(data.fromPlayerId).emit('tradeStarted', {
        tradeId,
        partnerId: socket.id,
        partnerName: responder.name,
        yourRole: 'A',
      });
      io.to(socket.id).emit('tradeStarted', {
        tradeId,
        partnerId: data.fromPlayerId,
        partnerName: sender.name,
        yourRole: 'B',
      });
    });

    socket.on('tradeUpdateOffer', (data: { tradeId: string; offer: Array<{ type: string; name: string }> }) => {
      const trade = activeTrades[data.tradeId];
      if (!trade) return;

      const isPlayerA = trade.playerA === socket.id;
      const isPlayerB = trade.playerB === socket.id;
      if (!isPlayerA && !isPlayerB) return;

      // Reset ready state when offer changes (fair trade protection)
      trade.readyA = false;
      trade.readyB = false;
      if (trade.countdownTimer) {
        clearTimeout(trade.countdownTimer);
        trade.countdownTimer = undefined;
        io.to(trade.playerA).emit('tradeCountdownAborted');
        io.to(trade.playerB).emit('tradeCountdownAborted');
      }

      if (isPlayerA) {
        trade.offerA = data.offer || [];
        io.to(trade.playerB).emit('tradePartnerOfferUpdated', {
          offer: trade.offerA,
          partnerReady: false,
          yourReady: false,
        });
      } else {
        trade.offerB = data.offer || [];
        io.to(trade.playerA).emit('tradePartnerOfferUpdated', {
          offer: trade.offerB,
          partnerReady: false,
          yourReady: false,
        });
      }
    });

    socket.on('tradeSetReady', (data: { tradeId: string; ready: boolean }) => {
      const trade = activeTrades[data.tradeId];
      if (!trade) return;

      const isPlayerA = trade.playerA === socket.id;
      const isPlayerB = trade.playerB === socket.id;
      if (!isPlayerA && !isPlayerB) return;

      if (isPlayerA) {
        trade.readyA = !!data.ready;
        io.to(trade.playerB).emit('tradePartnerReadyChanged', { ready: trade.readyA });
      } else {
        trade.readyB = !!data.ready;
        io.to(trade.playerA).emit('tradePartnerReadyChanged', { ready: trade.readyB });
      }

      // If both ready, start 3-second countdown
      if (trade.readyA && trade.readyB) {
        io.to(trade.playerA).emit('tradeCountdownStarted', { seconds: 3 });
        io.to(trade.playerB).emit('tradeCountdownStarted', { seconds: 3 });

        trade.countdownTimer = setTimeout(() => {
          if (activeTrades[trade.tradeId] && trade.readyA && trade.readyB) {
            // Execute trade!
            io.to(trade.playerA).emit('tradeCompleted', {
              received: trade.offerB,
              given: trade.offerA,
              partnerName: players[trade.playerB]?.name || 'Jugador',
            });
            io.to(trade.playerB).emit('tradeCompleted', {
              received: trade.offerA,
              given: trade.offerB,
              partnerName: players[trade.playerA]?.name || 'Jugador',
            });
            delete activeTrades[trade.tradeId];
          }
        }, 3000);
      } else if (trade.countdownTimer) {
        clearTimeout(trade.countdownTimer);
        trade.countdownTimer = undefined;
        io.to(trade.playerA).emit('tradeCountdownAborted');
        io.to(trade.playerB).emit('tradeCountdownAborted');
      }
    });

    socket.on('tradeCancel', (data: { tradeId: string }) => {
      const trade = activeTrades[data.tradeId];
      if (!trade) return;

      const partnerId = trade.playerA === socket.id ? trade.playerB : trade.playerA;
      if (trade.countdownTimer) clearTimeout(trade.countdownTimer);
      delete activeTrades[data.tradeId];

      io.to(partnerId).emit('tradeCancelled', {
        reason: `${players[socket.id]?.name || 'El otro jugador'} canceló el intercambio.`,
      });
    });

    socket.on('disconnect', () => {
      console.log(`Player disconnected: ${socket.id}`);
      delete players[socket.id];

      // Cancel any active trades this player was in
      Object.values(activeTrades).forEach((trade) => {
        if (trade.playerA === socket.id || trade.playerB === socket.id) {
          const partnerId = trade.playerA === socket.id ? trade.playerB : trade.playerA;
          if (trade.countdownTimer) clearTimeout(trade.countdownTimer);
          io.to(partnerId).emit('tradeCancelled', {
            reason: 'El jugador se desconectó.',
          });
          delete activeTrades[trade.tradeId];
        }
      });
      
      // Free base if this player owned it
      Object.values(bases).forEach((b) => {
        if (b.ownerId === socket.id) {
          b.ownerId = null;
          b.ownerName = '';
          b.isLocked = false;
          b.lockTimer = 0;
          b.brainrots = [];
        }
      });
      io.emit('basesStateUpdate', bases);
      io.emit('playerLeft', socket.id);
    });
  });

  // API Routes
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', players: Object.keys(players).length });
  });

  // Vite Middleware
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Multiplayer Server running on port ${PORT}`);
  });
}

startServer();
