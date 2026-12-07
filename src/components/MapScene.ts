import * as THREE from 'three';
import { MapConfig, CameraMode } from '../types';
import { createStudGrassTexture, createWallTexture, createRedPathTexture, createCheeseFloorTexture } from '../utils/textureGenerator';
import { RobloxCharacter } from './RobloxCharacter';
import { TycoonBase } from './TycoonBase';
import { CaveScene, ExitCaveScene } from './CaveScene';
import { ShopBooth } from './ShopBooth';
import { RouletteBooth } from './RouletteBooth';
import { CodeTerminal } from './CodeTerminal';
import { FuseMachineBooth, FuseMachineState } from './FuseMachineBooth';
import { BrainrotEntity, BrainrotData, BrainrotType, BRAINROT_TYPES, WaveMutationType } from './BrainrotEntity';
import { soundManager } from './AudioEffects';
import { MultiplayerManager } from './MultiplayerManager';
import { BenchManager } from './BenchManager';
import { WaveManager } from './WaveManager';

export class MapScene {
  public scene: THREE.Scene;
  public camera: THREE.PerspectiveCamera;
  public renderer: THREE.WebGLRenderer;
  public character: RobloxCharacter;
  public bases: TycoonBase[] = [];
  public playerBase: TycoonBase | null = null;
  public caveScene!: CaveScene;
  public exitCaveScene!: ExitCaveScene;
  public shopBooth!: ShopBooth;
  public rouletteBooth!: RouletteBooth;
  public codeTerminal!: CodeTerminal;
  public fuseMachineBooth!: FuseMachineBooth;
  public brainrots: BrainrotEntity[] = [];
  public multiplayerManager: MultiplayerManager;
  public benchManager: BenchManager;
  public waveManager: WaveManager;

  public onBaseInteraction?: (type: string, baseName: string) => void;
  public onNearbyCoconut?: (entity: BrainrotEntity | null) => void;
  public onShopProximity?: (isNear: boolean) => void;
  public onRouletteProximity?: (isNear: boolean) => void;
  public onCodeTerminalProximity?: (isNear: boolean) => void;
  public onTradeMachineProximity?: (isNear: boolean) => void;
  public onFuseMachineProximity?: (isNear: boolean, state: FuseMachineState, remainingSec: number) => void;
  public onFuseMachineReady?: () => void;
  public onFuseSmokeStarted?: (resultType: BrainrotType, rarity: string) => void;
  public onFuseBrainrotEmerged?: (resultType: BrainrotType, name: string, rarity: string) => void;
  public onBenchProximity?: (canSit: boolean, isSitting: boolean) => void;
  public onEternalSpawned?: (entity: BrainrotEntity) => void;
  public onSaturnoRitualProximity?: (isNear: boolean, canStart: boolean, message: string) => void;
  public onCarriedBrainrotChanged?: (type: BrainrotType | null, name: string) => void;

  // Saturno Ritual Altar beside Fuse Machine
  public saturnoRitualGroup: THREE.Group = new THREE.Group();
  public saturnoPads: THREE.Mesh[] = [];
  public saturnoHoloBeams: THREE.Mesh[] = [];
  public saturnoRuneRings: THREE.Mesh[] = [];
  public isRitualInProgress: boolean = false;
  public ritualTimer: number = 0;
  public ritualAcolytes: THREE.Group[] = [];
  public carriedFromPedestalInfo: {
    baseId: string;
    index: number;
    type: BrainrotType;
    name: string;
    rarity: string;
    incomePerSec: number;
    cost: number;
  } | null = null;

  private floorMesh: THREE.Mesh | null = null;
  private pathMesh: THREE.Mesh | null = null;
  private conveyorTexture: THREE.CanvasTexture | null = null;
  private conveyorChevrons: THREE.Mesh[] = [];
  private wallsGroup: THREE.Group;
  private basesGroup: THREE.Group;
  private walkwaysGroup: THREE.Group;
  private lightingGroup: THREE.Group;
  private coconutsGroup: THREE.Group;
  private propsGroup: THREE.Group;

  private config: MapConfig;
  private cameraMode: CameraMode = 'third_person';
  private lastSpawnTime: number = 0;
  private lastConveyorSpawnAt: number = 0;
  private nextSpawnDelay: number = 7500;

  private walkingBrainrots: BrainrotEntity[] = [];
  private coconutsSpawnedCount: number = 0;
  private totalBrainrotsSpawnedCount: number = 0;

  // Countdown timers for Billboard & guaranteed spawns
  // CHESSE EVENT countdown starts at 15 minutes (900s) on player spawn
  public cheeseCountdownTimer: number = 15 * 60;
  public legendaryTimer: number = 300; // 5m countdown for next Legendary
  public mythicTimer: number = 540; // 9m countdown for next Mythic

  // Legacy timers maintained for safety
  public capuchinoTimer: number = 300;
  public ballerinaTimer: number = 600;
  public godTimer: number = 1200;

  // Luck Boost Multiplier (1X to 100X max) - Only activatable from the Admin Panel!
  // Increases the probability of spawning rarer brainrots on the red conveyor belt.
  public luckBoostMultiplier: number = 1;

  // Chesse Event (20 min countdown, 70% cheese mutation spawn rate, cheese themed map)
  public isCheeseEventActive: boolean = false;
  public cheeseEventTimeRemaining: number = 0;
  public forcedSpawnMutation: WaveMutationType | null = null;
  public onCheeseEventChange?: (isActive: boolean, timeRemaining: number) => void;
  private cheeseFloorTexture: THREE.CanvasTexture | null = null;
  private cheesePropsGroup: THREE.Group = new THREE.Group();
  private cheeseParticlesGroup: THREE.Group = new THREE.Group();

  public onRareSpawn?: (message: string) => void;
  public onNearbyPedestal?: (pedestal: { index: number; name: string; cash: number } | null) => void;
  public onNearbySteal?: (stealInfo: { baseId: string; baseName: string; pedestalIndex: number; itemName: string; itemType: BrainrotType; isLocked: boolean } | null) => void;
  public onStolenDelivered?: (info: { type: BrainrotType; name: string }) => void;
  public carriedStolenBrainrot: { type: BrainrotType; name: string; victimBaseId?: string } | null = null;
  public onRivalAlert?: (message: string, alertType: 'warning' | 'laser_repel' | 'stolen') => void;
  public onConveyorBuyNotice?: (buyerName: string, brainrotName: string, targetBaseId: string, isContesting?: boolean) => void;
  public onBrainrotListChanged?: () => void;
  private activeStealFromMe: { thiefId: string; brainrotType: BrainrotType; brainrotName: string } | null = null;
  private recentSpawnHistory: BrainrotType[] = [];
  public onPlayerBaseAssigned?: (baseId: string) => void;
  private lastLaserZapTime: number = 0;

  // Camera control angles
  public cameraYaw: number = 0;
  public cameraPitch: number = 0.35;
  public cameraDistance: number = 18;

  // Orbit camera angles
  public orbitYaw: number = 0.8;
  public orbitPitch: number = 0.6;
  public orbitDistance: number = 90;

  // Corner camera view for the Account Creation / Login screen
  public isLoginCornerCamera: boolean = false;
  private loginCamTime: number = 0;

  private sunLight!: THREE.DirectionalLight;
  private hemiLight!: THREE.HemisphereLight;
  private ambientLight!: THREE.AmbientLight;
  public isMobile: boolean = false;

  constructor(container: HTMLElement, config: MapConfig) {
    this.config = config;

    // Detect mobile device to apply performance limits while preserving all models and features
    this.isMobile =
      typeof window !== 'undefined' &&
      (window.innerWidth <= 768 ||
        /Android|iPhone|iPad|iPod|Mobile|webOS|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
        ('ontouchstart' in window && navigator.maxTouchPoints > 0 && window.innerWidth <= 1024));

    // 1. Scene
    this.scene = new THREE.Scene();

    // 2. Camera
    this.camera = new THREE.PerspectiveCamera(
      60,
      container.clientWidth / container.clientHeight,
      0.5,
      600
    );
    this.camera.position.set(0, 15, 30);

    // 3. Renderer (Mobile tuned: DPR capped at 1.0, PCFShadowMap, high-performance power preference)
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isMobile,
      alpha: false,
      powerPreference: 'high-performance',
      precision: this.isMobile ? 'mediump' : 'highp',
    });
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.setPixelRatio(this.isMobile ? Math.min(window.devicePixelRatio, 1.0) : Math.min(window.devicePixelRatio, 2.0));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = this.isMobile ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);

    // 4. Groups
    this.wallsGroup = new THREE.Group();
    this.basesGroup = new THREE.Group();
    this.walkwaysGroup = new THREE.Group();
    this.lightingGroup = new THREE.Group();
    this.coconutsGroup = new THREE.Group();
    this.propsGroup = new THREE.Group();

    this.scene.add(this.wallsGroup);
    this.scene.add(this.basesGroup);
    this.scene.add(this.walkwaysGroup);
    this.scene.add(this.lightingGroup);
    this.scene.add(this.coconutsGroup);
    this.scene.add(this.propsGroup);

    // 5. Build Environment (Green Floor, Red Straight Path, Cave, Tycoon Bases, and Perimeter Walls)
    this.setupLighting();
    this.buildFloor();
    this.buildRedPath();
    this.buildWalls();
    this.buildCave();
    this.buildExitCave();
    this.buildTycoonBases();

    // Default player base assignment so playerBase is NEVER null even offline or before multiplayer response!
    this.setAssignedPlayerBase('base_1');

    // 6. Shop Booth with Fishini Mechinini Shopkeeper (Right side of red path)
    this.shopBooth = new ShopBooth(new THREE.Vector3(25, 0, -25));
    this.scene.add(this.shopBooth.group);

    // 6.5 Daily Roulette Booth directly on the OTHER SIDE of Fishini Mechinini (Left side of red path)
    this.rouletteBooth = new RouletteBooth(new THREE.Vector3(-25, 0, -25));
    this.scene.add(this.rouletteBooth.group);

    // 7. Interactive Code Platform with Screen
    this.codeTerminal = new CodeTerminal(new THREE.Vector3(-25, 0, 5));
    this.scene.add(this.codeTerminal.group);

    // 7.5 Fuse Machine (Máquina de Fusiones) on the right side of the red path opposite the Code Terminal
    this.fuseMachineBooth = new FuseMachineBooth(new THREE.Vector3(25, 0, 5));
    this.fuseMachineBooth.onFuseReady = () => {
      this.onFuseMachineReady?.();
    };
    this.fuseMachineBooth.onSmokeStarted = (resultType, rarity) => {
      this.onFuseSmokeStarted?.(resultType, rarity);
    };
    this.fuseMachineBooth.onFuseRevealed = (resultType) => {
      this.spawnEmergingFusedBrainrot(resultType);
    };
    this.scene.add(this.fuseMachineBooth.group);

    // 7.6 Saturno Ritual Altar beside Fuse Machine
    this.buildSaturnoRitualAltar();

    // 8. Park Benches across map with sitting and social mechanics
    this.benchManager = new BenchManager();
    this.scene.add(this.benchManager.group);

    // 8.5 Wave Manager (Las Olas en la franja roja)
    this.waveManager = new WaveManager(this.scene);

    // 9. Avatar
    this.character = new RobloxCharacter();
    this.scene.add(this.character.group);

    // 10. Spawn initial Brainrot (Host/Solo only; Guests receive conveyor from Host)
    this.spawnRandomBrainrot('coconut');

    // 11. Multiplayer setup
    this.multiplayerManager = new MultiplayerManager(this.scene);
    this.multiplayerManager.onBaseAssigned = (baseId) => {
      this.setAssignedPlayerBase(baseId);
      this.onPlayerBaseAssigned?.(baseId);
    };
    this.multiplayerManager.onBasesUpdated = (bases) => {
      this.updateBasesFromServer(bases);
    };
    this.multiplayerManager.onLocalPlayerHit = (dir, force) => {
      this.onLocalPlayerKnockedDown(dir, force);
    };
    this.multiplayerManager.onPlayerHitWithBat = (data) => {
      // Host-authoritative check: if a thief carrying a stolen brainrot was hit, recover it back to victim's base
      if (this.multiplayerManager.isHost() && this.playerBase && data.targetPlayerId !== this.multiplayerManager.getSocketId()) {
        const rp = this.multiplayerManager.getPlayersMap().get(data.targetPlayerId);
        const carriedType = rp?.character?.carriedBrainrotType || rp?.carriedBrainrotType;
        const carriedName = rp?.character?.carriedBrainrotName || rp?.carriedBrainrotName;
        if (carriedType && this.activeStealFromMe?.thiefId === data.targetPlayerId) {
          if (rp?.character) rp.character.setCarriedBrainrot(null);
          if (rp) {
            rp.carriedBrainrotType = null;
            rp.carriedBrainrotName = '';
          }
          this.activeStealFromMe = null;
          this.playerBase.addBrainrotToPedestal({
            id: carriedType as BrainrotType,
            name: carriedName || carriedType,
          });
          this.multiplayerManager.invalidateBaseBrainrotsCache(this.playerBase.id);
          this.multiplayerManager.sendBaseBrainrots(this.playerBase.id, this.playerBase.getSavedBrainrots(), true);
          this.multiplayerManager.sendStealRecovered(this.playerBase.id, carriedType, carriedName || carriedType);
          this.onBrainrotListChanged?.();
          soundManager.playCoin();
          this.onRivalAlert?.(`🛡️ ¡${carriedName || carriedType} volvió a tu base!`, 'laser_repel');
        }
      }
    };
    this.multiplayerManager.onStealAlert = (data) => {
      if (this.playerBase && this.playerBase.id === data.victimBaseId) {
        soundManager.playSteal();
        this.activeStealFromMe = {
          thiefId: data.thiefId,
          brainrotType: (data.brainrotType as BrainrotType) || 'cocofanto_elefanto',
          brainrotName: data.brainrotName,
        };

        // CRITICAL FIX: Remove the stolen brainrot from victim's own base pedestal immediately!
        let removed = null;
        if (data.pedestalIndex !== undefined && data.pedestalIndex >= 0 && data.pedestalIndex < this.playerBase.getBrainrots().length) {
          removed = this.playerBase.removeBrainrotFromPedestal(data.pedestalIndex);
        }
        if (!removed) {
          const brs = this.playerBase.getBrainrots();
          const idx = brs.findIndex((b) => b && (b.type === data.brainrotType || b.name === data.brainrotName));
          if (idx >= 0) {
            this.playerBase.removeBrainrotFromPedestal(idx);
          }
        }

        // Invalidate cache so next sync doesn't push the old brainrot back
        this.multiplayerManager?.invalidateBaseBrainrotsCache?.(this.playerBase.id);
        this.onBrainrotListChanged?.();

        // User request: "te salga un aviso en rojo diciendo: ¡TE ESTAN ROBANDO UN BRAINROT!"
        this.onRivalAlert?.('¡TE ESTAN ROBANDO UN BRAINROT!', 'stolen');
      }
    };
    this.multiplayerManager.onStealRecovered = (data) => {
      this.activeStealFromMe = null;
      // If local player was the thief, drop carried brainrot
      if (this.carriedStolenBrainrot) {
        this.carriedStolenBrainrot = null;
        this.character.setCarriedBrainrot(null);
      }
      if (this.playerBase && this.playerBase.id === data.victimBaseId) {
        const alreadyHas = this.playerBase.getBrainrots().some((b) => b && b.type === data.brainrotType);
        if (!alreadyHas) {
          this.playerBase.addBrainrotToPedestal({
            id: data.brainrotType as BrainrotType,
            name: data.brainrotName,
          });
          this.multiplayerManager?.invalidateBaseBrainrotsCache?.(this.playerBase.id);
          this.onBrainrotListChanged?.();
        }
        soundManager.playCoin();
        this.onRivalAlert?.(`🛡️ ¡RECUPERASTE A ${data.brainrotName}! Ha vuelto a tu base.`, 'laser_repel');
      }
    };
    this.multiplayerManager.onStealCompleted = (data) => {
      if (this.playerBase && this.playerBase.id === data.victimBaseId) {
        this.activeStealFromMe = null;
        this.onRivalAlert?.(`🏴‍☠️ ¡El rival aseguró a ${data.brainrotName} en su base!`, 'warning');
      }
    };
    this.multiplayerManager.onWalkingBrainrotContested = (data) => {
      const targetBase = this.bases.find((b) => b.id === data.targetBaseId);
      if (!targetBase) return;
      const entity =
        this.walkingBrainrots.find((w) => w.entityId === data.entityId || w.data.id === data.entityId) ||
        this.brainrots.find((b) => b.entityId === data.entityId || b.data.id === data.entityId);
      if (entity) {
        this.redirectWalkingBrainrotToBase(entity, targetBase, data.ownerName);
      }
    };
    this.multiplayerManager.onNewPlayerJoined = () => {
      if (this.playerBase) {
        this.multiplayerManager?.sendBaseBrainrots(this.playerBase.id, this.playerBase.getSavedBrainrots());
      }
    };

    // Host provides exact live conveyor & walking brainrots to MultiplayerManager
    this.multiplayerManager.getHostConveyorSnapshot = () => {
      const nowMs = Date.now();
      return {
        conveyorItems: this.brainrots
          .filter((b) => !b.isCollected)
          .map((b) => ({
            id: b.entityId,
            type: b.type,
            customDrop: b.data.customDrop,
            mutation: b.data.mutation?.type || null,
            spawnTime: nowMs,
            z: b.position.z,
          })),
        walkingItems: this.walkingBrainrots
          .filter((w) => w.isWalkingToBase && w.walkingTargetBaseId)
          .map((w) => ({
            id: w.entityId,
            type: w.type,
            customDrop: w.data.customDrop,
            mutation: w.data.mutation?.type || null,
            x: w.position.x,
            y: w.position.y,
            z: w.position.z,
            targetBaseId: w.walkingTargetBaseId,
            buyerName: w.walkingTargetOwnerName || 'Jugador',
          })),
      };
    };

    this.multiplayerManager.onAdminSpawnRequested = (data) => {
      this.spawnRandomBrainrot(
        data.type as BrainrotType,
        data.customDrop as BrainrotType,
        (data.mutation as WaveMutationType | null) ?? null,
        true
      );
    };

    this.multiplayerManager.onRareSpawnAlert = (message) => {
      soundManager.playRareSpawnChime();
      this.onRareSpawn?.(message);
    };

    // Authoritative Conveyor Belt Synchronization across all players (Welcome / Reset)
    this.multiplayerManager.onInitialConveyorState = (data) => {
      if (data.isCheeseEventActive !== undefined) {
        this.isCheeseEventActive = data.isCheeseEventActive;
        if (data.cheeseTimeRemaining !== undefined) {
          this.cheeseEventTimeRemaining = data.cheeseTimeRemaining;
        }
      }

      // Always wipe pre-join local brainrots so Guest has the exact same carpa as Host
      for (const br of this.brainrots) {
        br.dispose();
      }
      this.brainrots = [];
      for (const wbr of this.walkingBrainrots) {
        wbr.dispose();
      }
      this.walkingBrainrots = [];

      const items = data.brainrots || [];
      const now = Date.now();
      for (const item of items) {
        const currentZ =
          typeof item.z === 'number'
            ? item.z
            : -182 + 5.2 * Math.max(0, (now - item.spawnTime) / 1000);
        if (currentZ < 176) {
          const spawnPos = new THREE.Vector3(0, 0.4, currentZ);
          this.spawnRandomBrainrot(
            item.type as BrainrotType,
            item.customDrop as BrainrotType,
            item.mutation as WaveMutationType | null,
            false,
            item.id,
            spawnPos
          );
        }
      }

      const walkingItems = data.walkingBrainrots || [];
      for (const wItem of walkingItems) {
        const targetBase = this.bases.find((b) => b.id === wItem.targetBaseId);
        if (!targetBase) continue;
        const spawnPos = new THREE.Vector3(wItem.x, wItem.y, wItem.z);
        const entity = this.spawnRandomBrainrot(
          wItem.type as BrainrotType,
          wItem.customDrop as BrainrotType,
          wItem.mutation as WaveMutationType | null,
          false,
          wItem.id,
          spawnPos
        );
        if (entity) {
          this.processRemoteBuyBrainrot(entity, targetBase, wItem.buyerName);
        }
      }

      this.lastConveyorSpawnAt = performance.now();
    };

    // Periodic 5Hz snapshot reconciliation from Host -> eliminates clock skew or missed events
    this.multiplayerManager.onConveyorSnapshotSync = (snapshot) => {
      if (!this.multiplayerManager.isGuest()) return;

      const conveyorIds = new Set(snapshot.conveyorItems.map((i) => i.id));
      const walkingMap = new Map(snapshot.walkingItems.map((w) => [w.id, w]));

      // 1. Reconcile active conveyor items
      for (const item of snapshot.conveyorItems) {
        const walkingMatch = this.walkingBrainrots.find((w) => w.entityId === item.id);
        if (walkingMatch) continue;

        const existing = this.brainrots.find((b) => b.entityId === item.id);
        const targetZ = typeof item.z === 'number' ? item.z : -182;
        if (!existing) {
          if (targetZ < 176) {
            this.spawnRandomBrainrot(
              item.type as BrainrotType,
              item.customDrop as BrainrotType,
              item.mutation as WaveMutationType | null,
              false,
              item.id,
              new THREE.Vector3(0, 0.4, targetZ)
            );
          }
        } else {
          const dz = Math.abs(existing.position.z - targetZ);
          if (dz > 5.5) {
            existing.position.z = targetZ;
            existing.group.position.z = targetZ;
          } else if (dz > 1.4) {
            existing.position.z = THREE.MathUtils.lerp(existing.position.z, targetZ, 0.35);
            existing.group.position.z = existing.position.z;
          }
        }
      }

      // 2. Remove or transition local belt brainrots that are no longer on Host's belt
      for (let i = this.brainrots.length - 1; i >= 0; i--) {
        const br = this.brainrots[i];
        if (!conveyorIds.has(br.entityId)) {
          const walkingInfo = walkingMap.get(br.entityId);
          if (walkingInfo) {
            const targetBase = this.bases.find((b) => b.id === walkingInfo.targetBaseId);
            if (targetBase) {
              this.processRemoteBuyBrainrot(br, targetBase, walkingInfo.buyerName);
              continue;
            }
          }
          br.dispose();
          this.brainrots.splice(i, 1);
        }
      }

      // 3. Reconcile walking (bought) brainrots across all players
      for (const wItem of snapshot.walkingItems) {
        const targetBase = this.bases.find((b) => b.id === wItem.targetBaseId);
        if (!targetBase) continue;

        const existingWalk = this.walkingBrainrots.find((w) => w.entityId === wItem.id);
        if (!existingWalk) {
          const entity = this.spawnRandomBrainrot(
            wItem.type as BrainrotType,
            wItem.customDrop as BrainrotType,
            wItem.mutation as WaveMutationType | null,
            false,
            wItem.id,
            new THREE.Vector3(wItem.x, wItem.y, wItem.z)
          );
          if (entity) {
            this.processRemoteBuyBrainrot(entity, targetBase, wItem.buyerName);
          }
        } else if (existingWalk.walkingTargetBaseId !== wItem.targetBaseId) {
          this.processRemoteBuyBrainrot(existingWalk, targetBase, wItem.buyerName);
        }
      }
    };

    this.multiplayerManager.onConveyorSpawn = (data) => {
      this.lastConveyorSpawnAt = performance.now();
      this.lastSpawnTime = this.lastConveyorSpawnAt;
      if (
        this.brainrots.some((b) => b.entityId === data.id) ||
        this.walkingBrainrots.some((w) => w.entityId === data.id)
      ) {
        return;
      }

      const rarity = BRAINROT_TYPES[data.type as BrainrotType]?.rarity;
      const isGod = rarity === 'Brainrot God';
      const isEternalOrHigher =
        rarity === 'Eternal' ||
        rarity === 'Absolute' ||
        rarity === 'GOAT' ||
        data.type === 'canneloni_dragoni' ||
        data.type === 'la_superior_combinacion';

      if (data.isAdminSpawn) {
        if (isGod) {
          this.triggerCaveRainbowSmoke(3.5);
        } else if (isEternalOrHigher) {
          this.triggerCaveRedSmoke(2.5);
          soundManager.playAdminSpawnSound();
        }
      } else if (isEternalOrHigher) {
        this.triggerCaveRedSmoke(4.5);
      }

      const spawnPos = typeof data.z === 'number' ? new THREE.Vector3(0, 0.4, data.z) : undefined;
      this.spawnRandomBrainrot(
        data.type as BrainrotType,
        data.customDrop as BrainrotType,
        data.mutation as WaveMutationType | null,
        data.isAdminSpawn || false,
        data.id,
        spawnPos
      );
    };

    this.multiplayerManager.onConveyorBrainrotBought = (data) => {
      const entity =
        this.brainrots.find((b) => b.entityId === data.id) ||
        this.walkingBrainrots.find((w) => w.entityId === data.id);
      if (!entity) return;

      const targetBase = this.bases.find((b) => b.id === data.targetBaseId);
      if (targetBase) {
        this.processRemoteBuyBrainrot(entity, targetBase, data.buyerName);
        if (targetBase.id !== this.playerBase?.id) {
          this.onConveyorBuyNotice?.(data.buyerName, entity.data.name, data.targetBaseId, data.isContesting);
        }
      }
    };
    
    // 12. Apply Sky & Fog
    this.updateTimeOfDay(config.timeOfDay);
  }

  public toggleSit(): boolean {
    if (this.character.isSitting) {
      const benchId = this.character.sittingBenchId;
      const slot = this.character.sittingSlot;
      this.character.standUp();
      if (benchId) {
        const b = this.benchManager.getBenchById(benchId);
        if (b) {
          b.vacate(slot);
        }
      }
      return false;
    } else {
      const match = this.benchManager.getNearestBench(this.character.position, 3.5);
      if (match) {
        const { bench, slot } = match;
        const seatPos = bench.getSeatWorldPosition(slot);
        const seatRotY = bench.getSeatRotationY();
        bench.occupy(slot, 'local_player');
        this.character.sitDown(bench.id, slot, seatPos, seatRotY);
        return true;
      }
    }
    return false;
  }

  public buildCave() {
    if (this.caveScene) {
      this.scene.remove(this.caveScene.group);
    }
    // Placed at the start of the red path (Z = -165)
    this.caveScene = new CaveScene(-165);
    this.scene.add(this.caveScene.group);
  }

  public buildExitCave() {
    if (this.exitCaveScene) {
      this.scene.remove(this.exitCaveScene.group);
    }
    // Placed at the end of the red path conveyor (Z = 160)
    this.exitCaveScene = new ExitCaveScene(160);
    this.scene.add(this.exitCaveScene.group);
  }

  public triggerCaveRedSmoke(durationSec: number = 4.5) {
    if (this.caveScene) {
      this.caveScene.triggerRedSmoke(durationSec);
    }
  }

  public setLuckBoostMultiplier(mult: number) {
    this.luckBoostMultiplier = Math.max(1, Math.min(100, Math.round(mult)));
  }

  public getLuckBoostMultiplier(): number {
    return this.luckBoostMultiplier;
  }

  public spawnNextBrainrot() {
    this.totalBrainrotsSpawnedCount++;
    this.coconutsSpawnedCount++;

    const luck = Math.max(1, Math.min(100, this.luckBoostMultiplier));
    let typeToSpawn: BrainrotType = 'coconut';

    // 0. Guaranteed spawn by timer countdown (Signboard timers: Legendario & Mitico)
    if (this.mythicTimer <= 0) {
      this.mythicTimer = 540; // Reset to 9m
      const mythicPool: BrainrotType[] = ['frigo_camelo', 'rhino_tosterino', 'tirilikalika_tirilikalika', 'antonioo'];
      typeToSpawn = mythicPool[Math.floor(Math.random() * mythicPool.length)];
      soundManager.playRareSpawnChime();
      this.onRareSpawn?.(`¡Ha aparecido un brainrot MÍTICO garantizado por el cartel!\n(${typeToSpawn})`);
    } else if (this.legendaryTimer <= 0) {
      this.legendaryTimer = 300; // Reset to 5m
      const legPool: BrainrotType[] = ['ballerina_capuchina', 'tralalero_tralala'];
      typeToSpawn = legPool[Math.floor(Math.random() * legPool.length)];
      soundManager.playRareSpawnChime();
      this.onRareSpawn?.(`¡Ha aparecido un brainrot LEGENDARIO garantizado por el cartel!\n(${typeToSpawn})`);
    }
    // 1. Cannelloni Dragoni (GOAT - $500M/s) -> Ultra rare even with 100X Luck Boost!
    else if (luck >= 100 && Math.random() < 0.004 && !this.recentSpawnHistory.includes('canneloni_dragoni')) {
      typeToSpawn = 'canneloni_dragoni';
      soundManager.playRareSpawnChime();
      this.onRareSpawn?.('🐉 ¡Ha aparecido el brainrot GOAT más exclusivo (100X LUCK)!\n(Cannelloni Dragoni - $500M/s)');
    }
    // 1.5. Absolute Tier (Between Eternal & GOAT - Verde) - El Toro Pistoloro $250M/s & Timer Octopusi $255M/s
    else if (luck >= 75 && Math.random() < 0.007) {
      const absPool: BrainrotType[] = ['el_toro_pistoloro', 'timer_octopusi'];
      const pickableAbs = absPool.filter((id) => !this.recentSpawnHistory.includes(id));
      const finalAbs = pickableAbs.length > 0 ? pickableAbs : absPool;
      typeToSpawn = finalAbs[Math.floor(Math.random() * finalAbs.length)];
      soundManager.playRareSpawnChime();
      const absLabel =
        typeToSpawn === 'timer_octopusi'
          ? '🐙⏰ ¡Ha aparecido el brainrot ABSOLUTE sin recoger!\n(Timer Octopusi - $255M/s)'
          : '🤠🐂 ¡Ha aparecido el brainrot ABSOLUTE sin recoger!\n(El Toro Pistoloro - $250M/s)';
      this.onRareSpawn?.(absLabel);
    }
    // 2. Eternal Tier - Rare, starts appearing from 50X Luck Boost (0.7% at 50X up to 2.2% at 100X)
    else if (luck >= 50 && Math.random() < Math.min(0.024, 0.007 + ((luck - 50) / 50) * 0.015)) {
      const eternalPool: BrainrotType[] = [
        'vulkarion',
        'wreckzilla',
        'jetzilla',
        'bearini_guardini',
        'tiramisubmarini',
        'diggoblock',
        'sunculus_ferris',
        'garbagzilla',
        'fishini_mechinini',
        'gigalitraktros_spidodobos',
        'blabla_car',
        'din_gori_gorgoni',
      ];
      if (luck >= 75 && Math.random() < 0.05 && !this.recentSpawnHistory.includes('super_cannone')) {
        typeToSpawn = 'super_cannone';
      } else if (luck >= 75 && Math.random() < 0.12) {
        typeToSpawn = 'la_superior_combinacion';
      } else {
        const pickable = eternalPool.filter((id) => !this.recentSpawnHistory.includes(id));
        const finalPool = pickable.length > 0 ? pickable : eternalPool;
        typeToSpawn = finalPool[Math.floor(Math.random() * finalPool.length)];
      }
      soundManager.playRareSpawnChime();
      const eternalNames: Record<string, string> = {
        la_superior_combinacion: '👑⚡ La Superior Combinacion - $1.1B/s',
        super_cannone: '💣🔥 Super Cannone - $215M/s',
        vulkarion: '🐉🔥 Vulkarion Hydra - $200M/s',
        wreckzilla: '🏗️💣 Wreckzilla Demolisher - $177M/s',
        jetzilla: '✈️🤖 Jetzilla Transformer - $165M/s',
        din_gori_gorgoni: '🪖💥 Din Gori Gorgoni - $95M/s',
        blabla_car: '🚗🗣️ Blabla Car - $1.5M/s',
        garbagzilla: '🤖 Garbagzilla Transformer - $100M/s',
        sunculus_ferris: '☀️🎡 Sunculus Ferris - $95M/s',
        tiramisubmarini: '🍰🚢 Tiramisubmarini - $90M/s',
        diggoblock: '🏗️🦾 DiggoBlock - $87M/s',
        bearini_guardini: '🐻🌴 Bearini Guardini Plamirinni - $85M/s',
        gigalitraktros_spidodobos: '🕷️🚜 Gigalitraktos Spidorobos - $75M/s',
        fishini_mechinini: '🐟🤖 Fishini Mechinini - $210K/s',
      };
      this.onRareSpawn?.(`¡Ha aparecido un brainrot ETERNAL sin recoger!\n(${eternalNames[typeToSpawn] || typeToSpawn})`);
    } else {
      // 3. Dynamic Balanced Weighted Random Hierarchy
      // User request: "que no aparezcan los mismos de siempre, que todo sea TOTALMENTE ALEATORIA (pero tampoco te pases)"
      const godChance = 0.7 * Math.min(5, 1 + (luck - 1) * 0.08);
      const secretChance = 2.2 * Math.min(4, 1 + (luck - 1) * 0.05);
      const mythicChance = 5.0 * Math.min(3, 1 + (luck - 1) * 0.03);
      const legChance = 10.0 * Math.min(2.5, 1 + (luck - 1) * 0.02);
      const epicChance = 16.0;
      const rareChance = 26.0;

      const roll = Math.random() * 100;
      let pool: BrainrotType[] = [];

      if (roll < godChance) {
        // Brainrot God Pool (Includes Il chancle di mama, La correa di papa, Rodelo Dona, Toc Toc Sahur)
        pool = [
          'il_chancle_di_mama',
          'la_correa_di_papa',
          'rodelo_dona',
          'toc_toc_sahur',
          'job_job_job_sahur',
          'mastodontico_telepidione',
          'agarrini_la_palini',
          'cocofanto_elefanto',
          'le_abrancinni_patatas',
        ];
        soundManager.playRareSpawnChime();
      } else if (roll < godChance + secretChance) {
        // Secret Pool (Includes El Castigo Combinación)
        pool = [
          'el_castigo_combinacion',
          'la_grande_combinacion',
          'strawberry_elephant',
          'six_seven',
          'la_esok_sekolah',
          'hot_hotspot',
          'orcalero_orcala',
          'la_vaca_saturno',
        ];
        soundManager.playRareSpawnChime();
      } else if (roll < godChance + secretChance + mythicChance) {
        // Mythic Pool
        pool = ['frigo_camelo', 'rhino_tosterino', 'tirilikalika_tirilikalika', 'antonioo'];
        soundManager.playRareSpawnChime();
      } else if (roll < godChance + secretChance + mythicChance + legChance) {
        // Legendary Pool
        pool = ['ballerina_capuchina', 'tralalero_tralala'];
        soundManager.playRareSpawnChime();
      } else if (roll < godChance + secretChance + mythicChance + legChance + epicChance) {
        // Epic Pool
        pool = ['capuchino_asasino'];
      } else if (roll < godChance + secretChance + mythicChance + legChance + epicChance + rareChance) {
        // Rare Pool
        pool = ['pipi_kiw', 'boneca_ambalabu'];
      } else {
        // Common Pool
        pool = [
          'coconut',
          'noobinini_pizzanini',
          'tim_chesse',
          'fluriflura',
          'talpa_di_fero',
          'svinina_bombardino',
          'liri_liri_larila',
        ];
      }

      // Filter out recent spawns to guarantee fresh variety and prevent back-to-back duplicates
      const pickable = pool.filter((id) => !this.recentSpawnHistory.includes(id));
      const finalPool = pickable.length > 0 ? pickable : pool;
      typeToSpawn = finalPool[Math.floor(Math.random() * finalPool.length)];

      // Trigger notifications for rare and above
      if (roll < godChance) {
        const godNames: Record<string, string> = {
          il_chancle_di_mama: '🩴👀 Il chancle di mama - $1M/s',
          la_correa_di_papa: '🩴😡 La correa di papa - $1.2M/s',
          rodelo_dona: '🍩✨ Rodelo Dona - $1.1M/s',
          toc_toc_sahur: '🚪🚪 Toc Toc Sahur - $1.3M/s',
          job_job_job_sahur: 'Job Job Job Sahur - $880K/s',
          mastodontico_telepidione: 'Mastodontico Telepidione',
          agarrini_la_palini: 'Agarrini La Pedini',
          cocofanto_elefanto: 'Cocofanto Elefanto',
          le_abrancinni_patatas: 'Le Abrancinni qe il come patatas fritinis',
        };
        this.onRareSpawn?.(`¡Ha aparecido un BRAINROT GOD sin recoger!\n(${godNames[typeToSpawn] || typeToSpawn})`);
      } else if (roll < godChance + secretChance) {
        if (typeToSpawn === 'el_castigo_combinacion') {
          this.onRareSpawn?.('🩴⚡ ¡Ha aparecido el brainrot SECRET El Castigo Combinación! ($3.5M/s)');
        } else if (typeToSpawn === 'la_grande_combinacion') {
          this.onRareSpawn?.('👑⚡ ¡Ha aparecido el brainrot SECRET La Grande Combinación! ($2.5M/s)');
        } else if (typeToSpawn === 'strawberry_elephant') {
          this.onRareSpawn?.('🍓🐘 ¡Ha aparecido el brainrot SECRET Strawberry Elephant! ($250M/s)');
        } else if (typeToSpawn === 'hot_hotspot') {
          this.onRareSpawn?.('💀📱 ¡Ha aparecido un brainrot SECRET sin recoger!\n(Pot Hotspot - $2.5M/s)');
        } else if (typeToSpawn === 'orcalero_orcala') {
          this.onRareSpawn?.('🐋👟 ¡Ha aparecido un brainrot SECRET sin recoger!\n(Orcalero Orcala - $1.2M/s)');
        } else if (typeToSpawn === 'la_esok_sekolah') {
          this.onRareSpawn?.('¡Ha aparecido un brainrot SECRET sin recoger!\n(La Esok Sekolah)');
        }
      } else if (roll < godChance + secretChance + mythicChance) {
        const mythicNames: Record<string, string> = {
          antonioo: 'Antonioo - $1.8K/s',
          tirilikalika_tirilikalika: 'Tirilikalika Tirilikalika - $1.4K/s',
          rhino_tosterino: 'Rhino Tosterino - $1.25K/s',
          frigo_camelo: 'Frigo Camelo - $1.2K/s',
        };
        this.onRareSpawn?.(`¡Ha aparecido un brainrot MÍTICO sin recoger!\n(${mythicNames[typeToSpawn] || typeToSpawn})`);
      } else if (roll < godChance + secretChance + mythicChance + legChance) {
        if (typeToSpawn === 'ballerina_capuchina') {
          this.onRareSpawn?.('¡Ha aparecido un brainrot LEGENDARIO sin recoger!\n(Ballerina Capuchina)');
        }
      }
    }

    // Keep history of last 3 spawns
    this.recentSpawnHistory.push(typeToSpawn);
    if (this.recentSpawnHistory.length > 3) {
      this.recentSpawnHistory.shift();
    }

    return this.spawnRandomBrainrot(typeToSpawn);
  }

  public getPlayerBaseBrainrots(): { type: BrainrotType; accumulatedCash: number }[] {
    return this.playerBase ? this.playerBase.getSavedBrainrots() : [];
  }

  public restorePlayerBaseBrainrots(items: { type: BrainrotType; accumulatedCash?: number }[]) {
    if (this.playerBase) {
      this.playerBase.restoreBrainrots(items);
      this.multiplayerManager?.sendBaseBrainrots(this.playerBase.id, this.playerBase.getSavedBrainrots());
    }
  }

  public spawnRandomBrainrot(
    preferredType?: BrainrotType,
    customDrop?: BrainrotType,
    explicitMutation?: WaveMutationType | null,
    isAdminSpawn: boolean = false,
    serverId?: string,
    overrideSpawnPos?: THREE.Vector3
  ) {
    const type: BrainrotType = preferredType || (Math.random() < 0.5 ? 'six_seven' : 'coconut');
    // Spawns deep inside the cave black smoke so it emerges walking out from the dark smoke
    const defaultPos = this.caveScene ? this.caveScene.spawnPosition.clone() : new THREE.Vector3(0, 0.4, -182);
    const spawnPos = overrideSpawnPos ? overrideSpawnPos.clone() : defaultPos;
    const brainrot = new BrainrotEntity(type, spawnPos, serverId);
    if (customDrop) {
      brainrot.data.customDrop = customDrop;
    }

    // Apply explicit mutation if requested, or Admin forced mutation, or 70% cheese during cheese event
    if (explicitMutation !== undefined) {
      if (explicitMutation) {
        brainrot.applyMutation(explicitMutation);
      }
    } else if (this.forcedSpawnMutation) {
      brainrot.applyMutation(this.forcedSpawnMutation);
    } else if (this.isCheeseEventActive && Math.random() < 0.70) {
      brainrot.applyMutation('cheese');
    }

    this.brainrots.push(brainrot);
    this.coconutsGroup.add(brainrot.group);
    this.lastConveyorSpawnAt = performance.now();

    // If Host spawned this locally, register & broadcast via PeerJS conn.send()
    if (!serverId && this.multiplayerManager?.isHost()) {
      this.multiplayerManager.broadcastHostConveyorSpawn({
        id: brainrot.entityId,
        type,
        customDrop,
        mutation: brainrot.data.mutation?.type || null,
        spawnTime: Date.now(),
        z: spawnPos.z,
        isAdminSpawn,
      });
    }

    const rarity = brainrot.data.rarity;
    const isEternalOrHigher =
      rarity === 'Eternal' ||
      rarity === 'Absolute' ||
      rarity === 'GOAT' ||
      brainrot.type === 'canneloni_dragoni' ||
      brainrot.type === 'la_superior_combinacion';

    // When an Eternal or GOAT brainrot appears, trigger dramatic Eternal effect
    // (Red smoke billowing from cave, background music paused, eternal sound plays once, resumes 2s later)
    if (isEternalOrHigher && !isAdminSpawn) {
      this.triggerCaveRedSmoke(4.5);
      this.onEternalSpawned?.(brainrot);
    }

    // Read aloud the name (including exclusive voice for Cannelloni Dragoni GOAT tier!)
    if (
      rarity === 'Épico' ||
      rarity === 'Legendario' ||
      rarity === 'Mythic' ||
      rarity === 'Brainrot God' ||
      rarity === 'Secret' ||
      rarity === 'Modded' ||
      rarity === 'Eternal' ||
      rarity === 'Absolute' ||
      rarity === 'GOAT'
    ) {
      soundManager.speakBrainrotName(brainrot.data.name);
    }

    return brainrot;
  }

  // Alias for backward compatibility
  public spawnCoconut() {
    return this.spawnRandomBrainrot('coconut');
  }

  public buyCoconut(entity: BrainrotEntity): boolean {
    return this.buyBrainrot(entity);
  }

  public buyBrainrot(entity: BrainrotEntity): boolean {
    // Allow buying from wild belt OR contesting/stealing a brainrot that is currently walking slowly to a base!
    const isContesting = entity.isWalkingToBase && entity.walkingTargetBaseId !== this.playerBase?.id;
    if (entity.isCollected && !isContesting) return false;
    entity.isCollected = true;

    // Speak brainrot name aloud on buy for every brainrot!
    soundManager.speakBrainrotName(entity.data.name);

    // Remove from wild brainrots array if it was still on the belt
    const idx = this.brainrots.indexOf(entity);
    if (idx >= 0) {
      this.brainrots.splice(idx, 1);
    }

    // Ensure it is in walkingBrainrots list
    if (!this.walkingBrainrots.includes(entity)) {
      this.walkingBrainrots.push(entity);
    }

    const baseZ = this.playerBase ? this.playerBase.position.z : 0;
    const isLeft = this.playerBase ? this.playerBase.position.x < 0 : true;
    const entranceX = isLeft ? -35 : 35;
    const destPedestal =
      this.playerBase?.getNextEmptyPedestalWorldPosition() ||
      new THREE.Vector3(isLeft ? -62 : 62, 0.4, baseZ);

    // Waypoints:
    // 1. Move on the red road until aligned with walkway
    // 2. Turn and enter the walkway to TU BASE
    // 3. Walk directly onto the pedestal in TU BASE!
    const waypoints: THREE.Vector3[] = [
      new THREE.Vector3(0, 0.4, baseZ),
      new THREE.Vector3(entranceX, 0.4, baseZ),
      destPedestal,
    ];

    const myBaseId = this.playerBase?.id || 'base_1';
    const myName = this.character?.playerName || 'TÚ';

    entity.startWalkingToBase(
      waypoints,
      () => {
        // Arrived at base!
        if (this.playerBase) {
          this.playerBase.addBrainrotToPedestal(entity.data);
          this.multiplayerManager?.sendBaseBrainrots(this.playerBase.id, this.playerBase.getSavedBrainrots());
        }
        entity.dispose();
        const wIdx = this.walkingBrainrots.indexOf(entity);
        if (wIdx >= 0) {
          this.walkingBrainrots.splice(wIdx, 1);
        }
      },
      myName,
      myBaseId
    );

    // Broadcast manual purchase/contest to other players so they see it walk to the buyer's base
    if (this.multiplayerManager) {
      this.multiplayerManager.sendBuyConveyorBrainrot(
        entity.entityId,
        myBaseId,
        myName,
        isContesting
      );
      if (isContesting) {
        this.multiplayerManager.sendContestWalkingBrainrot(
          entity.entityId,
          myBaseId,
          myName
        );
      }
    }

    return true;
  }

  public processRemoteBuyBrainrot(entity: BrainrotEntity, targetBase: TycoonBase, buyerName: string) {
    if (!entity || !targetBase) return;
    if (entity.isCollected && entity.walkingTargetBaseId === targetBase.id) return;
    entity.isCollected = true;

    soundManager.speakBrainrotName(entity.data.name);

    const idx = this.brainrots.indexOf(entity);
    if (idx >= 0) {
      this.brainrots.splice(idx, 1);
    }
    if (!this.walkingBrainrots.includes(entity)) {
      this.walkingBrainrots.push(entity);
    }

    const baseZ = targetBase.position.z;
    const isLeft = targetBase.position.x < 0;
    const entranceX = isLeft ? -35 : 35;
    const destPedestal =
      targetBase.getNextEmptyPedestalWorldPosition() ||
      new THREE.Vector3(isLeft ? -62 : 62, 0.4, baseZ);

    const waypoints: THREE.Vector3[] = [
      new THREE.Vector3(0, 0.4, baseZ),
      new THREE.Vector3(entranceX, 0.4, baseZ),
      destPedestal,
    ];

    entity.startWalkingToBase(
      waypoints,
      () => {
        targetBase.addBrainrotToPedestal(entity.data);
        if (targetBase.id === this.playerBase?.id) {
          this.multiplayerManager?.sendBaseBrainrots(targetBase.id, targetBase.getSavedBrainrots());
        }
        entity.dispose();
        const wIdx = this.walkingBrainrots.indexOf(entity);
        if (wIdx >= 0) {
          this.walkingBrainrots.splice(wIdx, 1);
        }
      },
      buyerName,
      targetBase.id,
      targetBase.id === this.playerBase?.id
    );
  }

  // Allow rival/other players to battle for a brainrot that is slowly walking to base!
  public redirectWalkingBrainrotToBase(entity: BrainrotEntity, targetBase: TycoonBase, ownerLabel: string) {
    if (!entity || !targetBase) return;
    entity.isCollected = true;

    const idx = this.brainrots.indexOf(entity);
    if (idx >= 0) {
      this.brainrots.splice(idx, 1);
    }
    if (!this.walkingBrainrots.includes(entity)) {
      this.walkingBrainrots.push(entity);
    }

    const baseZ = targetBase.position.z;
    const isLeft = targetBase.position.x < 0;
    const entranceX = isLeft ? -35 : 35;
    const destPedestal =
      targetBase.getNextEmptyPedestalWorldPosition() ||
      new THREE.Vector3(isLeft ? -62 : 62, 0.4, baseZ);

    const waypoints: THREE.Vector3[] = [
      new THREE.Vector3(0, 0.4, baseZ),
      new THREE.Vector3(entranceX, 0.4, baseZ),
      destPedestal,
    ];

    soundManager.playSteal();
    if (this.onRivalAlert) {
      this.onRivalAlert(
        `⚔️ ¡${ownerLabel} está batallando y se lleva a ${entity.data.name}! ¡Acércate y pulsa E o usa tu bate para recuperarlo!`,
        'warning'
      );
    }

    entity.startWalkingToBase(
      waypoints,
      () => {
        targetBase.addBrainrotToPedestal(entity.data);
        this.multiplayerManager?.sendBaseBrainrots(targetBase.id, targetBase.getSavedBrainrots());
        entity.dispose();
        const wIdx = this.walkingBrainrots.indexOf(entity);
        if (wIdx >= 0) {
          this.walkingBrainrots.splice(wIdx, 1);
        }
      },
      ownerLabel,
      targetBase.id,
      targetBase.id === this.playerBase?.id
    );
  }

  // Spawn the fused Brainrot emerging out of the Fuse Machine portal after the 3-second smoke!
  public spawnEmergingFusedBrainrot(type: BrainrotType) {
    const portalPos = this.fuseMachineBooth
      ? this.fuseMachineBooth.getPortalSpawnWorldPosition()
      : new THREE.Vector3(22, 0.4, 5);

    const entity = new BrainrotEntity(type, portalPos);
    entity.isCollected = true;
    this.coconutsGroup.add(entity.group);
    this.walkingBrainrots.push(entity);

    // Speak name & notify UI
    soundManager.speakBrainrotName(entity.data.name);
    this.onFuseBrainrotEmerged?.(type, entity.data.name, entity.data.rarity);

    const baseZ = this.playerBase ? this.playerBase.position.z : 0;
    const isLeft = this.playerBase ? this.playerBase.position.x < 0 : true;
    const entranceX = isLeft ? -35 : 35;
    const destPedestal =
      this.playerBase?.getNextEmptyPedestalWorldPosition() ||
      new THREE.Vector3(isLeft ? -62 : 62, 0.4, baseZ);

    // Waypoints:
    // 1. Step out of the Fuse Machine portal onto the front pad
    // 2. Walk onto the central red strip
    // 3. Walk along the red strip to the player's base entrance
    // 4. Walk onto the pedestal in TU BASE!
    const waypoints: THREE.Vector3[] = [
      new THREE.Vector3(16, 0.4, 5),
      new THREE.Vector3(0, 0.4, 5),
      new THREE.Vector3(0, 0.4, baseZ),
      new THREE.Vector3(entranceX, 0.4, baseZ),
      destPedestal,
    ];

    const myBaseId = this.playerBase?.id || 'base_1';
    const myName = this.character?.playerName || 'TÚ';

    entity.startWalkingToBase(
      waypoints,
      () => {
        if (this.playerBase) {
          this.playerBase.addBrainrotToPedestal(entity.data);
          this.multiplayerManager?.sendBaseBrainrots(
            this.playerBase.id,
            this.playerBase.getSavedBrainrots()
          );
        }
        entity.dispose();
        const wIdx = this.walkingBrainrots.indexOf(entity);
        if (wIdx >= 0) {
          this.walkingBrainrots.splice(wIdx, 1);
        }
      },
      myName,
      myBaseId,
      true
    );
  }

  // Raycast check if the player clicked directly on the 3D Fuse Machine
  public checkFuseMachineClicked(clientX: number, clientY: number): boolean {
    if (!this.fuseMachineBooth || !this.renderer?.domElement) return false;
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return false;

    const ndc = new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1
    );
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(ndc, this.camera);
    const hits = raycaster.intersectObjects(this.fuseMachineBooth.getHitTargets(), true);
    if (hits.length > 0 && hits[0].distance < 85) {
      return true;
    }
    return false;
  }

  public checkTradeMachineClicked(clientX: number, clientY: number): boolean {
    if (!this.playerBase?.tradeMachineGroup || !this.renderer?.domElement) return false;
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return false;

    const ndc = new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1
    );
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(ndc, this.camera);
    const hits = raycaster.intersectObjects(this.playerBase.tradeMachineGroup.children, true);
    if (hits.length > 0 && hits[0].distance < 85) {
      return true;
    }
    return false;
  }

  public collectCashFromNearbyPedestal(): number {
    const nearbyPed = this.playerBase?.getNearbyBrainrotPedestal(this.character.position);
    if (nearbyPed && this.playerBase) {
      const collected = this.playerBase.collectCashFromPedestal(nearbyPed.index);
      if (collected > 0) {
        soundManager.playCoin();
      }
      return collected;
    }
    return 0;
  }

  // Sell nearby brainrot on base pedestal
  public sellNearbyBrainrot(): { success: boolean; refund: number; name: string; incomeLost: number } {
    const nearbyPed = this.playerBase?.getNearbyBrainrotPedestal(this.character.position);
    if (nearbyPed && this.playerBase) {
      const res = this.playerBase.sellBrainrot(nearbyPed.index);
      if (res.success) {
        soundManager.playCoin();
        this.multiplayerManager?.sendBaseBrainrots(this.playerBase.id, this.playerBase.getSavedBrainrots());
      }
      return res;
    }
    return { success: false, refund: 0, name: '', incomeLost: 0 };
  }

  public setIsAdminTag(active: boolean) {
    this.character.setIsAdminTag(active);
    if (this.playerBase) {
      this.playerBase.setOwnerName(
        active ? `👑 [ADMIN] ${this.character.playerName}` : this.character.playerName,
        true
      );
      this.playerBase.setAdminTheme(active);
    }
  }

  public setAdminSkin(active: boolean) {
    this.character.setAdminSkin(active);
  }

  public setAdminLuckyBlockReward(reward: BrainrotType) {
    this.playerBase?.setAdminLuckyBlockReward(reward);
  }

  public setSpeedMultiplier(mult: number) {
    this.character.speedMultiplier = mult;
  }

  public setJumpMultiplier(mult: number) {
    this.character.jumpMultiplier = mult;
  }

  public setSkin(skinId: string) {
    this.character.setSkin(skinId);
    if (this.multiplayerManager) {
      this.multiplayerManager.sendSkin(skinId);
    }
  }

  public getMultiplayerManager(): MultiplayerManager {
    return this.multiplayerManager;
  }

  public setHasBat(hasBat: boolean) {
    if (this.character) {
      this.character.hasBat = hasBat;
      if (this.character.batGroup) {
        this.character.batGroup.visible = hasBat;
      }
    }
  }

  public swingBat(weapon: 'bat' | 'aqua_slap' = 'bat'): { hitPlayerName?: string } | null {
    if (!this.character) return null;
    this.character.swingBat();
    if (weapon !== 'aqua_slap') {
      soundManager.playBatSwing();
    }

    const myPos = this.character.position;
    const forward = new THREE.Vector3(0, 0, 1).applyAxisAngle(
      new THREE.Vector3(0, 1, 0),
      this.character.rotationY
    );

    // GUEST MODE: Send ONLY the swing control/action to Host; Host calculates collisions & knockdowns!
    if (this.multiplayerManager?.isGuest()) {
      this.multiplayerManager.sendBatSwing(
        weapon,
        forward.x,
        forward.z,
        myPos.x,
        myPos.y,
        myPos.z
      );
      return {};
    }

    if (this.multiplayerManager) {
      this.multiplayerManager.sendBatSwing(
        weapon,
        forward.x,
        forward.z,
        myPos.x,
        myPos.y,
        myPos.z
      );
    }

    // Check if swinging near a contested brainrot walking to a rival base -> reclaim it!
    for (const wBr of this.walkingBrainrots) {
      if (wBr.walkingTargetBaseId && wBr.walkingTargetBaseId !== this.playerBase?.id) {
        if (myPos.distanceTo(wBr.position) < 6.0) {
          soundManager.playBatHit();
          this.buyBrainrot(wBr);
          return { hitPlayerName: `${wBr.walkingTargetOwnerName || 'Rival'} (¡Recuperaste ${wBr.data.name}!)` };
        }
      }
    }

    // HOST / SOLO AUTHORITATIVE COLLISION CHECK:
    const meleeRange = weapon === 'aqua_slap' ? 6.0 : 4.8;
    const knockbackForce = weapon === 'aqua_slap' ? 4.6 : 3.0;
    const remotePlayers = this.multiplayerManager?.getRemotePlayers() || [];

    for (const rp of remotePlayers) {
      if (!rp.character) continue;
      const targetPos = rp.character.position;
      const toTarget = targetPos.clone().sub(myPos);
      const dist = toTarget.length();

      if (dist < meleeRange) {
        const dot = forward.dot(toTarget.clone().normalize());
        if (dot > -0.35) {
          soundManager.playBatHit();
          const knockbackDir = toTarget.clone().setY(0).normalize();
          if (knockbackDir.lengthSq() < 0.01) {
            knockbackDir.copy(forward);
          }
          rp.character.knockDown(knockbackDir, knockbackForce);
          if (this.multiplayerManager) {
            this.multiplayerManager.sendBatHit(rp.id, knockbackDir.x, knockbackDir.z, knockbackForce, weapon);
          }

          const carriedType = rp.character.carriedBrainrotType || rp.carriedBrainrotType;
          const carriedName = rp.character.carriedBrainrotName || rp.carriedBrainrotName;

          if (carriedType && this.playerBase) {
            rp.character.setCarriedBrainrot(null);
            rp.carriedBrainrotType = null;
            rp.carriedBrainrotName = '';
            this.activeStealFromMe = null;

            this.playerBase.addBrainrotToPedestal({
              id: carriedType as BrainrotType,
              name: carriedName || carriedType,
            });
            this.multiplayerManager?.invalidateBaseBrainrotsCache?.(this.playerBase.id);
            this.multiplayerManager?.sendBaseBrainrots(this.playerBase.id, this.playerBase.getSavedBrainrots(), true);
            this.multiplayerManager?.sendStealRecovered(this.playerBase.id, carriedType, carriedName || carriedType);
            this.onBrainrotListChanged?.();
            soundManager.playCoin();
            this.onRivalAlert?.(`🛡️ ¡LE DISTE CON EL BATE! ¡${carriedName || carriedType} volvió a tu base!`, 'laser_repel');
            return { hitPlayerName: `${rp.name} (¡Le diste y ${carriedName || carriedType} volvió a tu base!)` };
          }

          return { hitPlayerName: rp.name };
        }
      }
    }

    return {};
  }

  public onLocalPlayerKnockedDown(dir: THREE.Vector3, force: number = 3.0) {
    if (this.character) {
      this.character.knockDown(dir, force);
      soundManager.playBatHit();

      // If local player was carrying a stolen brainrot, dropping it and returning it to the victim base
      if (this.carriedStolenBrainrot) {
        const item = this.carriedStolenBrainrot;
        this.carriedStolenBrainrot = null;
        this.character.setCarriedBrainrot(null);
        if (item.victimBaseId) {
          const victimBase = this.bases.find((b) => b.id === item.victimBaseId);
          if (victimBase) {
            victimBase.addBrainrotToPedestal({
              id: item.type,
              name: item.name,
            });
            this.multiplayerManager?.invalidateBaseBrainrotsCache?.(victimBase.id);
            this.multiplayerManager?.sendBaseBrainrots(victimBase.id, victimBase.getSavedBrainrots(), true);
            this.multiplayerManager?.sendStealRecovered(item.victimBaseId, item.type, item.name);
          }
        }
      }
    }
  }

  public setCameraMode(mode: CameraMode) {
    this.cameraMode = mode;
    if (mode === 'top_down') {
      const maxDim = Math.max(this.config.arenaWidth || 220, this.config.arenaLength || 380);
      this.camera.position.set(0, maxDim * 1.15, 0.001);
      this.camera.lookAt(0, 0, 0);
    }
  }

  public getCameraMode(): CameraMode {
    return this.cameraMode;
  }

  public resize(width: number, height: number) {
    if (width <= 0 || height <= 0) return;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(this.isMobile ? Math.min(window.devicePixelRatio, 1.0) : Math.min(window.devicePixelRatio, 2.0));
  }

  public rotateCamera(deltaYaw: number, deltaPitch: number) {
    this.cameraYaw -= deltaYaw;
    this.cameraPitch += deltaPitch;
    this.cameraPitch = Math.max(-0.35, Math.min(1.2, this.cameraPitch));
  }

  public zoomCamera(deltaDistance: number) {
    this.cameraDistance = Math.max(6, Math.min(45, this.cameraDistance + deltaDistance));
  }

  private setupLighting() {
    this.ambientLight = new THREE.AmbientLight(0xffffff, 0.45);
    this.lightingGroup.add(this.ambientLight);

    this.hemiLight = new THREE.HemisphereLight(0xffffff, 0x334155, 0.55);
    this.lightingGroup.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfffaed, 1.25);
    this.sunLight.position.set(70, 130, 70);
    this.sunLight.castShadow = true;

    // Soft shadow frustum covering the large arena with tall walls
    const maxDim = Math.max(this.config.arenaWidth || 220, this.config.arenaLength || 380);
    const d = maxDim * 0.65;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.camera.near = 10;
    this.sunLight.shadow.camera.far = maxDim * 2.2;
    const shadowRes = this.isMobile ? 1024 : 2048;
    this.sunLight.shadow.mapSize.width = shadowRes;
    this.sunLight.shadow.mapSize.height = shadowRes;
    this.sunLight.shadow.bias = -0.0005;

    this.lightingGroup.add(this.sunLight);
  }

  public updateTimeOfDay(time: 'day' | 'sunset' | 'night') {
    this.config.timeOfDay = time;
    if (time === 'day') {
      const skyCol = new THREE.Color('#7dd3fc');
      this.scene.background = skyCol;
      this.scene.fog = new THREE.FogExp2(skyCol, 0.002);
      this.sunLight.color.set('#fffbeb');
      this.sunLight.intensity = 1.3;
      this.sunLight.position.set(65, 120, 65);
      this.hemiLight.color.set('#ffffff');
      this.hemiLight.groundColor.set('#2e9e30');
      this.ambientLight.intensity = 0.45;
    } else if (time === 'sunset') {
      const skyCol = new THREE.Color('#fdba74');
      this.scene.background = skyCol;
      this.scene.fog = new THREE.FogExp2(skyCol, 0.0025);
      this.sunLight.color.set('#fb923c');
      this.sunLight.intensity = 1.1;
      this.sunLight.position.set(90, 45, 60);
      this.hemiLight.color.set('#ffedd5');
      this.hemiLight.groundColor.set('#166534');
      this.ambientLight.intensity = 0.35;
    } else {
      // Night
      const skyCol = new THREE.Color('#090d16');
      this.scene.background = skyCol;
      this.scene.fog = new THREE.FogExp2(skyCol, 0.0035);
      this.sunLight.color.set('#60a5fa');
      this.sunLight.intensity = 0.45;
      this.sunLight.position.set(-50, 90, -50);
      this.hemiLight.color.set('#1e293b');
      this.hemiLight.groundColor.set('#0f172a');
      this.ambientLight.intensity = 0.25;
    }
  }

  public buildFloor() {
    if (this.floorMesh) {
      this.scene.remove(this.floorMesh);
      this.floorMesh.geometry.dispose();
      this.floorMesh = null;
    }

    const { arenaWidth = 220, arenaLength = 380, grassColor, showStudsGrid } = this.config;

    // Grass texture
    const grassTex = createStudGrassTexture(grassColor, showStudsGrid);
    grassTex.repeat.set(Math.round(arenaWidth / 10), Math.round(arenaLength / 10));

    const floorGeo = new THREE.BoxGeometry(arenaWidth, 1.5, arenaLength);
    const floorMat = new THREE.MeshLambertMaterial({
      map: grassTex,
    });

    this.floorMesh = new THREE.Mesh(floorGeo, floorMat);
    this.floorMesh.position.y = -0.75;
    this.floorMesh.receiveShadow = true;
    this.scene.add(this.floorMesh);
  }

  private buildGiantCheeseWedge(scale: number = 1.0): THREE.Group {
    const wedgeGroup = new THREE.Group();

    // Triangular wedge shape
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(4.0, 0);
    shape.lineTo(0, 5.0);
    shape.closePath();

    const extrudeSettings = {
      depth: 3.2,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.2,
      bevelThickness: 0.2,
    };

    const wedgeGeo = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    const cheeseMat = new THREE.MeshLambertMaterial({ color: 0xf59e0b }); // Cheddar gold
    const wedgeMesh = new THREE.Mesh(wedgeGeo, cheeseMat);
    wedgeMesh.castShadow = true;
    wedgeMesh.receiveShadow = true;
    wedgeMesh.rotation.x = -Math.PI / 2; // Lie flat on ground
    wedgeGroup.add(wedgeMesh);

    // Darker crater holes on cheese faces
    const holeMat = new THREE.MeshLambertMaterial({ color: 0xd97706 });
    const holeGeo = new THREE.SphereGeometry(0.45, 8, 8);
    const holePositions: [number, number, number][] = [
      [1.2, 0.3, 0.6],
      [2.2, 0.4, 1.4],
      [0.8, 0.3, 2.2],
      [0.6, 1.5, 1.0],
      [1.6, 1.0, 2.0],
      [0.4, 2.5, 0.8],
    ];
    for (const [hx, hy, hz] of holePositions) {
      const hole = new THREE.Mesh(holeGeo, holeMat);
      hole.scale.set(1.0, 0.35, 1.0);
      hole.position.set(hx, hy, hz);
      wedgeGroup.add(hole);
    }

    wedgeGroup.scale.set(scale, scale, scale);
    return wedgeGroup;
  }

  private buildCheeseParticles() {
    this.cheeseParticlesGroup.clear();
    const count = 45;
    const bitGeo = new THREE.BoxGeometry(0.35, 0.35, 0.35);
    const bitMat = new THREE.MeshLambertMaterial({ color: 0xfde047 });
    for (let i = 0; i < count; i++) {
      const bit = new THREE.Mesh(bitGeo, bitMat);
      bit.position.set(
        (Math.random() - 0.5) * 140,
        1.5 + Math.random() * 9.0,
        (Math.random() - 0.5) * 280
      );
      bit.userData = {
        baseY: bit.position.y,
        speed: 0.8 + Math.random() * 1.5,
        rotSpeed: 1.0 + Math.random() * 2.0,
        phase: Math.random() * Math.PI * 2,
      };
      this.cheeseParticlesGroup.add(bit);
    }
  }

  public startCheeseEvent(durationSec: number = 1200) {
    this.isCheeseEventActive = true;
    this.cheeseEventTimeRemaining = durationSec;

    // Apply cheese floor texture
    if (this.floorMesh) {
      if (!this.cheeseFloorTexture) {
        this.cheeseFloorTexture = createCheeseFloorTexture();
        const { arenaWidth = 220, arenaLength = 380 } = this.config;
        this.cheeseFloorTexture.repeat.set(Math.round(arenaWidth / 10), Math.round(arenaLength / 10));
      }
      (this.floorMesh.material as THREE.MeshLambertMaterial).map = this.cheeseFloorTexture;
      (this.floorMesh.material as THREE.MeshLambertMaterial).needsUpdate = true;
    }

    // Sky & Fog: Cheddar golden yellow
    const cheeseSky = new THREE.Color('#fef08a');
    this.scene.background = cheeseSky;
    this.scene.fog = new THREE.FogExp2(cheeseSky, 0.002);
    this.sunLight.color.set('#f59e0b');
    this.sunLight.intensity = 1.4;
    this.ambientLight.intensity = 0.55;

    // Giant Cheese Wedges props across the arena
    this.cheesePropsGroup.clear();
    const wedgePositions: [number, number, number, number, number][] = [
      [-32, 0, -50, 0.4, 1.8],
      [30, 0, -65, -0.6, 2.2],
      [-38, 0, 45, 1.2, 1.8],
      [34, 0, 55, -1.1, 1.6],
      [-48, 0, -110, 0.8, 2.4],
      [46, 0, -115, -0.4, 2.0],
      [-28, 0, 115, 2.1, 1.9],
      [28, 0, 125, -1.8, 2.5],
      [-20, 0, -12, 0.5, 1.3],
      [22, 0, 18, -0.7, 1.4],
    ];
    for (const [wx, wy, wz, wRot, wScale] of wedgePositions) {
      const wedge = this.buildGiantCheeseWedge(wScale);
      wedge.position.set(wx, wy, wz);
      wedge.rotation.y = wRot;
      this.cheesePropsGroup.add(wedge);
    }
    this.buildCheeseParticles();

    if (!this.scene.children.includes(this.cheesePropsGroup)) {
      this.scene.add(this.cheesePropsGroup);
    }
    if (!this.scene.children.includes(this.cheeseParticlesGroup)) {
      this.scene.add(this.cheeseParticlesGroup);
    }

    soundManager.playCelebration();
    this.onCheeseEventChange?.(true, durationSec);
  }

  public stopCheeseEvent() {
    this.isCheeseEventActive = false;
    this.cheeseEventTimeRemaining = 0;
    this.cheeseCountdownTimer = 15 * 60;

    // Restore normal grass floor
    if (this.floorMesh) {
      const { arenaWidth = 220, arenaLength = 380, grassColor, showStudsGrid } = this.config;
      const grassTex = createStudGrassTexture(grassColor, showStudsGrid);
      grassTex.repeat.set(Math.round(arenaWidth / 10), Math.round(arenaLength / 10));
      (this.floorMesh.material as THREE.MeshLambertMaterial).map = grassTex;
      (this.floorMesh.material as THREE.MeshLambertMaterial).needsUpdate = true;
    }

    // Restore original sky & lighting
    this.updateTimeOfDay(this.config.timeOfDay);

    // Remove cheese props and particles
    if (this.scene.children.includes(this.cheesePropsGroup)) {
      this.scene.remove(this.cheesePropsGroup);
    }
    if (this.scene.children.includes(this.cheeseParticlesGroup)) {
      this.scene.remove(this.cheeseParticlesGroup);
    }

    this.onCheeseEventChange?.(false, 0);
  }

  public applyMutationToBrainrot(
    targetType: 'conveyor' | 'pedestal' | 'spawn',
    targetId: string | number,
    mutation: WaveMutationType | null
  ): { success: boolean; message: string } {
    if (targetType === 'spawn') {
      this.forcedSpawnMutation = mutation;
      return {
        success: true,
        message: mutation ? `Próximos spawns forzados a mutación: ${mutation.toUpperCase()}` : 'Spawns restaurados a mutación normal/aleatoria',
      };
    }
    if (targetType === 'pedestal') {
      const idx = typeof targetId === 'number' ? targetId : parseInt(targetId as string, 10);
      if (this.playerBase) {
        const result = this.playerBase.setPedestalMutation(idx, mutation);
        if (result.success) {
          this.multiplayerManager?.sendBaseBrainrots(this.playerBase.id, this.playerBase.getSavedBrainrots());
          this.onBrainrotListChanged?.();
        }
        return result;
      }
      return { success: false, message: 'No se encontró la base del jugador' };
    }
    if (targetType === 'conveyor') {
      const entity = this.brainrots.find((b) => b.data.id === targetId || b.type === targetId);
      if (entity) {
        if (mutation) {
          entity.applyMutation(mutation);
        } else {
          entity.removeMutation();
        }
        return { success: true, message: `Mutación aplicada a ${entity.data.name}` };
      }
      return { success: false, message: 'Brainrot en cinta transportadora no encontrado' };
    }
    return { success: false, message: 'Objetivo no válido' };
  }

  public buildRedPath() {
    if (this.pathMesh) {
      this.scene.remove(this.pathMesh);
      this.pathMesh.geometry.dispose();
      this.pathMesh = null;
    }

    // Clear props group
    while (this.propsGroup.children.length > 0) {
      const obj = this.propsGroup.children[0] as THREE.Mesh;
      if (obj.geometry) obj.geometry.dispose();
      this.propsGroup.remove(obj);
    }

    const { arenaLength = 380, pathWidth = 14, pathColor } = this.config;

    // 1. High-saturation red main asphalt strip with dynamic conveyor texture
    const pathThickness = 0.12;
    const geo = new THREE.BoxGeometry(pathWidth, pathThickness, arenaLength);
    this.conveyorTexture = createRedPathTexture(pathColor || '#e11d48');
    this.conveyorTexture.repeat.set(1, 24);
    const mat = new THREE.MeshLambertMaterial({
      map: this.conveyorTexture,
      color: 0xffffff,
    });

    this.pathMesh = new THREE.Mesh(geo, mat);
    this.pathMesh.position.set(0, pathThickness / 2 + 0.005, 0);
    this.pathMesh.receiveShadow = true;
    this.scene.add(this.pathMesh);

    // 2. Glowing Neon Cyber Curbs (Cyan & Gold strips along road edges)
    const curbW = 0.5;
    const curbH = 0.28;
    const curbGeo = new THREE.BoxGeometry(curbW, curbH, arenaLength);
    const curbMatLeft = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const curbMatRight = new THREE.MeshBasicMaterial({ color: 0xfacc15 });

    const leftCurb = new THREE.Mesh(curbGeo, curbMatLeft);
    leftCurb.position.set(-pathWidth / 2 - curbW / 2, curbH / 2, 0);
    this.propsGroup.add(leftCurb);

    const rightCurb = new THREE.Mesh(curbGeo, curbMatRight);
    rightCurb.position.set(pathWidth / 2 + curbW / 2, curbH / 2, 0);
    this.propsGroup.add(rightCurb);

    // 3. Directional Chevron Runway Markings down the center
    this.conveyorChevrons = [];
    const chevronGeo = new THREE.BoxGeometry(2.4, 0.02, 1.2);
    const chevronMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const chevronGoldMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });

    for (let z = -arenaLength / 2 + 20; z < arenaLength / 2 - 20; z += 18) {
      const isGold = Math.abs(z % 36) < 5;
      const chevron = new THREE.Mesh(chevronGeo, isGold ? chevronGoldMat : chevronMat);
      chevron.position.set(0, pathThickness + 0.02, z);
      this.propsGroup.add(chevron);
      this.conveyorChevrons.push(chevron);
    }

    // 4. Futuristic Tycoon Streetlights along the road
    const lampPostGeo = new THREE.CylinderGeometry(0.18, 0.25, 8.5, 8);
    const lampPostMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });
    const lanternGeo = new THREE.BoxGeometry(1.2, 0.8, 1.2);
    const lanternMat = new THREE.MeshBasicMaterial({ color: 0x67e8f9 });

    for (let z = -150; z <= 150; z += 35) {
      // Don't block base walkway entrances around z = -120, -40, 40, 120
      if (
        Math.abs(z - (-120)) < 12 ||
        Math.abs(z - (-40)) < 12 ||
        Math.abs(z - 40) < 12 ||
        Math.abs(z - 120) < 12
      ) continue;

      // Left light
      const postL = new THREE.Mesh(lampPostGeo, lampPostMat);
      postL.position.set(-pathWidth / 2 - 1.8, 4.25, z);
      postL.castShadow = true;
      this.propsGroup.add(postL);

      const headL = new THREE.Mesh(lanternGeo, lanternMat);
      headL.position.set(-pathWidth / 2 - 1.8, 8.4, z);
      this.propsGroup.add(headL);

      // Right light
      const postR = new THREE.Mesh(lampPostGeo, lampPostMat);
      postR.position.set(pathWidth / 2 + 1.8, 4.25, z);
      postR.castShadow = true;
      this.propsGroup.add(postR);

      const headR = new THREE.Mesh(lanternGeo, lanternMat);
      headR.position.set(pathWidth / 2 + 1.8, 8.4, z);
      this.propsGroup.add(headR);
    }

    // 5. Light Entrance Posts at the start of Runway (non-obstructive, keeping cave board fully visible)
    const pLeft = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.4, 4.5, 8), new THREE.MeshLambertMaterial({ color: 0x0f172a }));
    pLeft.position.set(-pathWidth / 2 - 1.8, 2.25, -148);
    this.propsGroup.add(pLeft);

    const pRight = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.4, 4.5, 8), new THREE.MeshLambertMaterial({ color: 0x0f172a }));
    pRight.position.set(pathWidth / 2 + 1.8, 2.25, -148);
    this.propsGroup.add(pRight);

    this.buildRealisticScenery();
  }

  private buildRealisticScenery() {
    // 1. Procedural Realistic Pine & Oak Trees across the grass
    const trunkGeo = new THREE.CylinderGeometry(0.35, 0.55, 3.8, 8);
    const trunkMat = new THREE.MeshLambertMaterial({ color: 0x3e2723 });

    const foliageColors = [0x166534, 0x15803d, 0x14532d, 0x1e3a1e];
    const foliageConeGeo1 = new THREE.ConeGeometry(2.4, 3.2, 8);
    const foliageConeGeo2 = new THREE.ConeGeometry(1.8, 2.6, 8);
    const foliageConeGeo3 = new THREE.ConeGeometry(1.2, 2.0, 8);

    const treePositions = [
      // Left grass area (X between -26 and -58)
      [-26, -145], [-35, -130], [-48, -140], [-28, -110], [-42, -95], [-55, -115],
      [-26, -75], [-40, -60], [-52, -70], [-30, -35], [-46, -30], [-58, -45],
      [-26, 35], [-44, 40], [-56, 30], [-28, 70], [-42, 65], [-54, 80],
      [-26, 110], [-38, 125], [-50, 105], [-32, 140], [-46, 145], [-58, 135],
      // Right grass area (X between 26 and 58)
      [26, -145], [35, -130], [48, -140], [28, -110], [42, -95], [55, -115],
      [26, -75], [40, -60], [52, -70], [30, -35], [46, -30], [58, -45],
      [26, 35], [44, 40], [56, 30], [28, 70], [42, 65], [54, 80],
      [26, 110], [38, 125], [50, 105], [32, 140], [46, 145], [58, 135],
    ];

    const isInsideBaseOrWalkway = (x: number, z: number) => {
      for (const bz of [-120, -40, 40, 120]) {
        if (Math.abs(z - bz) < 24) {
          if (Math.abs(x) > 6) return true;
        }
      }
      return false;
    };

    treePositions.forEach(([x, z], idx) => {
      if (isInsideBaseOrWalkway(x, z)) return;
      const tree = new THREE.Group();
      tree.position.set(x, 0, z);

      const trunk = new THREE.Mesh(trunkGeo, trunkMat);
      trunk.position.y = 1.9;
      trunk.castShadow = true;
      trunk.receiveShadow = true;
      tree.add(trunk);

      const folMat1 = new THREE.MeshLambertMaterial({ color: foliageColors[idx % foliageColors.length] });
      const folMat2 = new THREE.MeshLambertMaterial({ color: foliageColors[(idx + 1) % foliageColors.length] });
      const folMat3 = new THREE.MeshLambertMaterial({ color: foliageColors[(idx + 2) % foliageColors.length] });

      const c1 = new THREE.Mesh(foliageConeGeo1, folMat1);
      c1.position.y = 3.6;
      c1.castShadow = true;
      tree.add(c1);

      const c2 = new THREE.Mesh(foliageConeGeo2, folMat2);
      c2.position.y = 5.0;
      c2.castShadow = true;
      tree.add(c2);

      const c3 = new THREE.Mesh(foliageConeGeo3, folMat3);
      c3.position.y = 6.2;
      c3.castShadow = true;
      tree.add(c3);

      const s = 0.85 + (idx % 5) * 0.12;
      tree.scale.set(s, s, s);
      tree.rotation.y = (idx * 1.3) % (Math.PI * 2);

      this.propsGroup.add(tree);
    });

    // 2. Realistic Rocks & Boulders
    const rockGeo1 = new THREE.DodecahedronGeometry(1.2, 0);
    const rockGeo2 = new THREE.DodecahedronGeometry(0.8, 0);
    const rockMat = new THREE.MeshLambertMaterial({ color: 0x64748b });
    const mossMat = new THREE.MeshLambertMaterial({ color: 0x475569 });

    const rockPositions = [
      [-16, -120], [-20, -85], [-18, -40], [-22, 45], [-17, 95], [-20, 130],
      [16, -120], [20, -85], [18, -40], [22, 45], [17, 95], [20, 130],
      [-36, -15], [36, -15], [-36, 15], [36, 15],
    ];

    rockPositions.forEach(([rx, rz], i) => {
      if (isInsideBaseOrWalkway(rx, rz)) return;
      const rock = new THREE.Mesh(i % 2 === 0 ? rockGeo1 : rockGeo2, i % 3 === 0 ? mossMat : rockMat);
      rock.position.set(rx, 0.4, rz);
      rock.rotation.set((i * 0.7) % 3, (i * 1.2) % 3, (i * 0.5) % 3);
      rock.castShadow = true;
      rock.receiveShadow = true;
      this.propsGroup.add(rock);
    });

    // 3. Realistic Park Benches near walkways (scaled to half player height)
    const benchWoodMat = new THREE.MeshLambertMaterial({ color: 0x854d0e });
    const benchMetalMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });
    const seatGeo = new THREE.BoxGeometry(5.2, 0.22, 1.3);
    const backGeo = new THREE.BoxGeometry(5.2, 1.1, 0.22);
    const legGeo = new THREE.BoxGeometry(0.26, 1.5, 1.3);

    const benchCoords = [
      [-12.5, -60, Math.PI / 2], [-12.5, 60, Math.PI / 2],
      [12.5, -60, -Math.PI / 2], [12.5, 60, -Math.PI / 2],
    ];

    benchCoords.forEach(([bx, bz, rotY]) => {
      const bench = new THREE.Group();
      bench.position.set(bx, 0, bz);
      bench.rotation.y = rotY;

      const seat = new THREE.Mesh(seatGeo, benchWoodMat);
      seat.position.set(0, 1.1, 0);
      seat.castShadow = true;
      bench.add(seat);

      const back = new THREE.Mesh(backGeo, benchWoodMat);
      back.position.set(0, 1.85, -0.55);
      back.castShadow = true;
      bench.add(back);

      const legL = new THREE.Mesh(legGeo, benchMetalMat);
      legL.position.set(-2.2, 0.75, 0);
      bench.add(legL);

      const legR = new THREE.Mesh(legGeo, benchMetalMat);
      legR.position.set(2.2, 0.75, 0);
      bench.add(legR);

      this.propsGroup.add(bench);
    });
  }

  public buildWalls() {
    // Clear existing walls
    while (this.wallsGroup.children.length > 0) {
      const obj = this.wallsGroup.children[0] as THREE.Mesh;
      if (obj.geometry) obj.geometry.dispose();
      this.wallsGroup.remove(obj);
    }

    const { arenaWidth = 220, arenaLength = 380, wallHeight, wallThickness, wallColor } = this.config;
    const halfW = arenaWidth / 2;
    const halfL = arenaLength / 2;
    const halfH = wallHeight / 2;

    const wallTex = createWallTexture(wallColor);
    const wallMat = new THREE.MeshLambertMaterial({
      map: wallTex,
    });
    const trimMat = new THREE.MeshLambertMaterial({
      color: 0x334155,
    });

    const createWallSegment = (w: number, h: number, d: number, x: number, y: number, z: number) => {
      // Main wall body
      const geo = new THREE.BoxGeometry(w, h, d);
      const wallMesh = new THREE.Mesh(geo, wallMat);
      wallMesh.position.set(x, y, z);
      wallMesh.castShadow = true;
      wallMesh.receiveShadow = true;
      this.wallsGroup.add(wallMesh);

      // Top trim / capstone
      const trimW = d > w ? w + 0.6 : w;
      const trimD = w > d ? d + 0.6 : d;
      const trimGeo = new THREE.BoxGeometry(trimW, 0.8, trimD);
      const trimMesh = new THREE.Mesh(trimGeo, trimMat);
      trimMesh.position.set(x, y + h / 2 + 0.4, z);
      trimMesh.castShadow = true;
      trimMesh.receiveShadow = true;
      this.wallsGroup.add(trimMesh);
    };

    // North Wall (along X, at +Z)
    createWallSegment(arenaWidth + wallThickness, wallHeight, wallThickness, 0, halfH, halfL + wallThickness / 2);

    // South Wall (along X, at -Z)
    createWallSegment(arenaWidth + wallThickness, wallHeight, wallThickness, 0, halfH, -halfL - wallThickness / 2);

    // East Wall (along Z, at +X)
    createWallSegment(wallThickness, wallHeight, arenaLength, halfW + wallThickness / 2, halfH, 0);

    // West Wall (along Z, at -X)
    createWallSegment(wallThickness, wallHeight, arenaLength, -halfW - wallThickness / 2, halfH, 0);

    // Corner Pillars (Clean Roblox block pillars)
    const pillarSize = wallThickness * 1.5;
    const pillarH = wallHeight + 1.8;
    const pillarGeo = new THREE.BoxGeometry(pillarSize, pillarH, pillarSize);
    const pillarMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });

    const cornerCoords = [
      [halfW + wallThickness / 2, halfL + wallThickness / 2],
      [-halfW - wallThickness / 2, halfL + wallThickness / 2],
      [halfW + wallThickness / 2, -halfL - wallThickness / 2],
      [-halfW - wallThickness / 2, -halfL - wallThickness / 2],
    ];

    cornerCoords.forEach(([cx, cz]) => {
      const pillar = new THREE.Mesh(pillarGeo, pillarMat);
      pillar.position.set(cx, pillarH / 2, cz);
      pillar.castShadow = true;
      pillar.receiveShadow = true;
      this.wallsGroup.add(pillar);
    });

    // Clean structural wall pillars along each side
    const pillarSpacing = 24;
    const numPillarsX = Math.floor(arenaWidth / pillarSpacing);
    const numPillarsZ = Math.floor(arenaLength / pillarSpacing);
    const subPillarGeo = new THREE.BoxGeometry(wallThickness * 1.2, wallHeight + 0.6, wallThickness * 1.2);

    // Pillars along North & South walls
    for (let i = 1; i < numPillarsX; i++) {
      const offset = -halfW + i * (arenaWidth / numPillarsX);
      const p1 = new THREE.Mesh(subPillarGeo, pillarMat);
      p1.position.set(offset, (wallHeight + 0.6) / 2, halfL + wallThickness / 2);
      p1.castShadow = true;
      this.wallsGroup.add(p1);

      const p2 = new THREE.Mesh(subPillarGeo, pillarMat);
      p2.position.set(offset, (wallHeight + 0.6) / 2, -halfL - wallThickness / 2);
      p2.castShadow = true;
      this.wallsGroup.add(p2);
    }

    // Pillars along East & West walls (long corridor sides)
    for (let j = 1; j < numPillarsZ; j++) {
      const offset = -halfL + j * (arenaLength / numPillarsZ);
      const p3 = new THREE.Mesh(subPillarGeo, pillarMat);
      p3.position.set(halfW + wallThickness / 2, (wallHeight + 0.6) / 2, offset);
      p3.castShadow = true;
      this.wallsGroup.add(p3);

      const p4 = new THREE.Mesh(subPillarGeo, pillarMat);
      p4.position.set(-halfW - wallThickness / 2, (wallHeight + 0.6) / 2, offset);
      p4.castShadow = true;
      this.wallsGroup.add(p4);
    }
  }

  public setPlayerName(name: string) {
    this.character.setPlayerName(name);
    const isAdmin =
      this.character.isAdminTag ||
      name.toLowerCase() === 'xdeder3' ||
      name.toLowerCase() === 'aaron';
    const finalName = isAdmin ? `👑 [ADMIN] ${name}` : name;
    if (this.playerBase) {
      this.playerBase.setOwnerName(finalName, true);
      this.playerBase.setAdminTheme(isAdmin);
    }
  }

  public buildTycoonBases() {
    // Clear previous bases & walkways
    while (this.basesGroup.children.length > 0) {
      const obj = this.basesGroup.children[0];
      this.basesGroup.remove(obj);
    }
    while (this.walkwaysGroup.children.length > 0) {
      const obj = this.walkwaysGroup.children[0];
      this.walkwaysGroup.remove(obj);
    }
    this.bases = [];

    const walkwayMat = new THREE.MeshLambertMaterial({ color: 0x64748b });
    const walkwayBorderMat = new THREE.MeshLambertMaterial({ color: 0x334155 });

    // Bases definitions: EIGHT bases (4 on Left at X = -62, 4 on Right at X = +62)
    // User request: "ahora haz el mapa mucho mas ancho. que las bases no esten tan pegadas ala cinta roja."
    // With BASE_LENGTH = 56, each base spans X from ±34 to ±90 (27m away from the ±7m red belt, and 20m inside the ±110m walls!)
    const baseDefs = [
      { id: 'base_1', side: 'left', x: -62, z: -120, rotY: Math.PI / 2 },
      { id: 'base_2', side: 'left', x: -62, z: -40, rotY: Math.PI / 2 },
      { id: 'base_3', side: 'left', x: -62, z: 40, rotY: Math.PI / 2 },
      { id: 'base_4', side: 'left', x: -62, z: 120, rotY: Math.PI / 2 },
      { id: 'base_5', side: 'right', x: 62, z: -120, rotY: -Math.PI / 2 },
      { id: 'base_6', side: 'right', x: 62, z: -40, rotY: -Math.PI / 2 },
      { id: 'base_7', side: 'right', x: 62, z: 40, rotY: -Math.PI / 2 },
      { id: 'base_8', side: 'right', x: 62, z: 120, rotY: -Math.PI / 2 },
    ];

    baseDefs.forEach((def) => {
      const base = new TycoonBase({
        id: def.id,
        name: '',
        isPlayerBase: false,
        position: { x: def.x, y: 0, z: def.z },
        rotationY: def.rotY,
      });

      this.bases.push(base);
      this.basesGroup.add(base.group);

      // Paved Walkway connecting base entrance (at X = -34 or +34) to the central red road (edges at -7 and +7)
      const isLeft = def.x < 0;
      const walkWidth = 8.5;
      const walkLen = 28.0;
      const walkCenterX = isLeft ? -20.5 : 20.5;

      // Walkway slab
      const walkGeo = new THREE.BoxGeometry(walkLen, 0.08, walkWidth);
      const walkMesh = new THREE.Mesh(walkGeo, walkwayMat);
      walkMesh.position.set(walkCenterX, 0.04, def.z);
      walkMesh.receiveShadow = true;
      this.walkwaysGroup.add(walkMesh);

      // Walkway borders
      const borderGeo = new THREE.BoxGeometry(walkLen, 0.14, 0.5);
      const borderNorth = new THREE.Mesh(borderGeo, walkwayBorderMat);
      borderNorth.position.set(walkCenterX, 0.07, def.z + walkWidth / 2);
      this.walkwaysGroup.add(borderNorth);

      const borderSouth = new THREE.Mesh(borderGeo, walkwayBorderMat);
      borderSouth.position.set(walkCenterX, 0.07, def.z - walkWidth / 2);
      this.walkwaysGroup.add(borderSouth);
    });
  }

  public setAssignedPlayerBase(baseId: string, playerName?: string) {
    const raw = playerName || this.character?.playerName || '';
    const effectiveName = (raw && raw !== 'Tu Base') ? raw : (this.character?.playerName && this.character.playerName !== 'Tu Base') ? this.character.playerName : '';
    const isAdmin =
      this.character?.isAdminTag ||
      effectiveName.toLowerCase().includes('[admin]') ||
      effectiveName.toLowerCase().includes('xdeder3') ||
      effectiveName.toLowerCase().includes('aaron');

    const baseDefs = [
      { id: 'base_1', x: -62, z: -120 },
      { id: 'base_2', x: -62, z: -40 },
      { id: 'base_3', x: -62, z: 40 },
      { id: 'base_4', x: -62, z: 120 },
      { id: 'base_5', x: 62, z: -120 },
      { id: 'base_6', x: 62, z: -40 },
      { id: 'base_7', x: 62, z: 40 },
      { id: 'base_8', x: 62, z: 120 },
    ];
    const def = baseDefs.find((d) => d.id === baseId);
    const oldPlayerBase = this.playerBase;
    const savedBrainrotsToMigrate =
      oldPlayerBase && oldPlayerBase.id !== baseId
        ? oldPlayerBase.getSavedBrainrots()
        : null;

    this.bases.forEach((b) => {
      if (b.id === baseId) {
        b.isPlayerBase = true;
        b.baseName = isAdmin && !effectiveName.includes('[ADMIN]') && effectiveName ? `👑 [ADMIN] ${effectiveName}` : effectiveName;
        b.setAdminTheme(isAdmin);
        this.playerBase = b;
        if (savedBrainrotsToMigrate && savedBrainrotsToMigrate.length > 0 && b.getBrainrots().length === 0) {
          b.restoreBrainrots(savedBrainrotsToMigrate);
        }
      } else {
        b.isPlayerBase = false;
      }
      b.updateSignTexture();
    });

    // Sync the newly assigned base's brainrots to the server
    if (this.playerBase) {
      this.multiplayerManager?.sendBaseBrainrots(this.playerBase.id, this.playerBase.getSavedBrainrots());
    }

    // Move player spawn point based on assigned base entrance
    if (def && this.character) {
      const isLeft = def.x < 0;
      const spawnX = isLeft ? -31.5 : 31.5;
      this.character.position.set(spawnX, 0.5, def.z);
      this.character.group.position.set(spawnX, 0.5, def.z);
      this.character.rotationY = isLeft ? Math.PI / 2 : -Math.PI / 2;
    }
  }

  public updateBasesFromServer(serverBases: Record<string, any>) {
    const mySocketId = this.multiplayerManager?.getSocketId?.() || '';

    Object.entries(serverBases).forEach(([bId, data]) => {
      const b = this.bases.find((base) => base.id === bId);
      if (b) {
        if (!b.isPlayerBase && b !== this.playerBase) {
          const remoteOwnerRaw = (data.ownerName || '').trim();
          const remoteOwnerLower = remoteOwnerRaw.toLowerCase();

          // A base has an active rival owner if ownerId is set and it's not our own socket
          const isOwnedByOther = !!data.ownerId && data.ownerId !== mySocketId;

          if (!isOwnedByOther) {
            if (b.baseName !== '' || b.isAdminBase || b.isLocked() || b.getBrainrots().length > 0) {
              b.baseName = '';
              b.setAdminTheme(false);
              b.unlockBase();
              b.clearAllPedestals();
              b.updateSignTexture();
            }
          } else {
            const desiredName = remoteOwnerRaw || 'Jugador Rival';
            const isRemoteAdmin =
              remoteOwnerLower.includes('[admin]') ||
              remoteOwnerLower.includes('xdeder3') ||
              remoteOwnerLower.includes('aaron');

            if (b.baseName !== desiredName || b.isAdminBase !== isRemoteAdmin) {
              b.baseName = desiredName;
              b.setAdminTheme(isRemoteAdmin);
              b.updateSignTexture();
            }

            if (data.isLocked && !b.isLocked()) {
              b.lockBase(data.lockTimer || 60);
            } else if (!data.isLocked && b.isLocked()) {
              b.unlockBase();
            }
            // Synchronize remote brainrots on this rival base (restoreBrainrots skips if identical)
            b.restoreBrainrots(data.brainrots || []);
          }
        } else {
          if (this.character?.playerName) {
            const isAdmin =
              this.character.isAdminTag ||
              this.character.playerName.toLowerCase() === 'xdeder3' ||
              this.character.playerName.toLowerCase() === 'aaron';
            const desiredName = isAdmin ? `👑 [ADMIN] ${this.character.playerName}` : this.character.playerName;
            if (b.baseName !== desiredName || b.isAdminBase !== isAdmin) {
              b.baseName = desiredName;
              b.setAdminTheme(isAdmin);
              b.updateSignTexture();
            }
          }
        }
      }
    });
  }

  // Find stealable brainrot near the character in other players' bases
  public getNearbyStealableBrainrot(): {
    baseId: string;
    baseName: string;
    pedestalIndex: number;
    itemName: string;
    itemType: BrainrotType;
    isLocked: boolean;
  } | null {
    const charPos = this.character.position;
    let closest: {
      baseId: string;
      baseName: string;
      pedestalIndex: number;
      itemName: string;
      itemType: BrainrotType;
      isLocked: boolean;
    } | null = null;
    let minDist = 4.2;

    for (const base of this.bases) {
      // Cannot steal from your own base!
      if (base === this.playerBase) continue;

      const brainrots = base.getBrainrots();
      for (let i = 0; i < brainrots.length; i++) {
        const item = brainrots[i];
        if (!item || !item.group) continue;
        const itemWorld = base.group.localToWorld(item.group.position.clone());
        const d = charPos.distanceTo(itemWorld);
        if (d < minDist) {
          minDist = d;
          closest = {
            baseId: base.id,
            baseName: base.baseName || 'Rival Base',
            pedestalIndex: i,
            itemName: item.name,
            itemType: item.type,
            isLocked: base.isLocked(),
          };
        }
      }
    }
    return closest;
  }

  // Steal Brainrot Action: Placed above player's head, must be carried to player's base!
  public stealBrainrot(baseId: string, pedestalIndex: number): { success: boolean; message: string; type?: BrainrotType } {
    if (this.carriedStolenBrainrot) {
      return {
        success: false,
        message: `¡Ya estás llevando a ${this.carriedStolenBrainrot.name}! Llévalo a tu base primero.`,
      };
    }

    const base = this.bases.find((b) => b.id === baseId);
    if (!base) return { success: false, message: 'Base no encontrada' };

    if (base.isLocked()) {
      soundManager.playLaser();
      return { success: false, message: '🛡️ ¡La base está bloqueada con láseres! No puedes robar ahora.' };
    }

    if (!this.playerBase) return { success: false, message: 'Error en tu base' };

    const brainrots = base.getBrainrots();
    const target = brainrots[pedestalIndex];
    if (!target) return { success: false, message: 'El brainrot ya no está en el pedestal' };

    const removed = base.removeBrainrotFromPedestal(pedestalIndex);
    if (!removed) return { success: false, message: 'No se pudo robar' };

    this.multiplayerManager?.invalidateBaseBrainrotsCache?.(base.id);
    this.multiplayerManager?.sendStealStart(base.id, removed.name, this.character.playerName || 'Un Jugador', removed.type, pedestalIndex);
    soundManager.playSteal();

    // Place on top of player (carry above head)
    this.carriedStolenBrainrot = { type: removed.type, name: removed.name, victimBaseId: base.id };
    this.character.setCarriedBrainrot(removed.type, removed.name);

    return {
      success: true,
      message: `🥷 ¡ROBASTE ${removed.name}! Lo llevas encima. ¡Corre a TU BASE para colocarlo!`,
      type: removed.type,
    };
  }

  public updateConfig(newConfig: Partial<MapConfig>) {
    const oldConfig = { ...this.config };
    this.config = { ...this.config, ...newConfig };

    let needRebuildFloor = false;
    let needRebuildWalls = false;
    let needRebuildPath = false;

    if (
      oldConfig.arenaWidth !== this.config.arenaWidth ||
      oldConfig.arenaLength !== this.config.arenaLength ||
      oldConfig.grassColor !== this.config.grassColor ||
      oldConfig.showStudsGrid !== this.config.showStudsGrid
    ) {
      needRebuildFloor = true;
    }

    if (
      oldConfig.arenaWidth !== this.config.arenaWidth ||
      oldConfig.arenaLength !== this.config.arenaLength ||
      oldConfig.wallHeight !== this.config.wallHeight ||
      oldConfig.wallThickness !== this.config.wallThickness ||
      oldConfig.wallColor !== this.config.wallColor
    ) {
      needRebuildWalls = true;
    }

    if (
      oldConfig.arenaLength !== this.config.arenaLength ||
      oldConfig.pathWidth !== this.config.pathWidth ||
      oldConfig.pathColor !== this.config.pathColor
    ) {
      needRebuildPath = true;
    }

    if (needRebuildFloor) this.buildFloor();
    if (needRebuildPath) this.buildRedPath();
    if (needRebuildWalls) this.buildWalls();

    if (oldConfig.timeOfDay !== this.config.timeOfDay) {
      this.updateTimeOfDay(this.config.timeOfDay);
    }
  }

  public playEmote(emoteId: string) {
    this.character.playEmote(emoteId);
    this.multiplayerManager?.sendEmote(emoteId);
  }

  public setLocalPlayerInfo(name: string, skin: string, isAdmin?: boolean) {
    if (this.multiplayerManager) {
      this.multiplayerManager.joinGame(
        name,
        skin,
        isAdmin,
        this.character.position.x,
        this.character.position.y,
        this.character.position.z,
        this.character.group.rotation.y
      );
    }
  }

  public stopEmote() {
    this.character.stopEmote();
    this.multiplayerManager?.sendEmote(null);
  }

  public getConfig(): MapConfig {
    return this.config;
  }

  public handleResize(width: number, height: number) {
    if (height <= 0) return;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  public update(
    delta: number,
    inputDir: { x: number; z: number },
    isSprinting: boolean
  ) {
    // 1. Collect all solid wall colliders and active laser door barriers from bases
    const allColliders = this.bases.flatMap((b) => {
      const boxes = [...b.getWallBoundingBoxes()];
      if (!b.isPlayerBase && b.isLocked()) {
        const door = b.getLaserDoorBoundingBox();
        if (door) boxes.push(door);
      }
      return boxes;
    });
    const getFloorHeight = (x: number, z: number, currentY: number = 0) => {
      for (const b of this.bases) {
        const h = b.getFloorHeight(x, z, currentY);
        if (h > 0) return h;
      }
      return 0;
    };

    // 2. Character update with wall collision boundary and base collisions
    const wallMargin = this.config.wallThickness + 1.6;
    const arenaBound = {
      width: this.config.arenaWidth || 220,
      length: this.config.arenaLength || 380,
    };
    this.character.update(
      delta,
      inputDir,
      this.cameraYaw,
      isSprinting,
      arenaBound,
      wallMargin,
      allColliders,
      getFloorHeight
    );

    // Bench updates: collision, prompts, and social interactions
    if (this.benchManager) {
      this.benchManager.updatePrompts(this.character.position, this.character.isSitting);
      if (!this.character.isSitting) {
        this.benchManager.resolveCollision(this.character.position);
      }

      // Reconcile bench occupancy with local and remote players
      this.benchManager.benches.forEach((b) => {
        for (let s = 0; s < 2; s++) {
          if (b.occupied[s] !== 'local_player') {
            b.occupied[s] = null;
          }
        }
      });

      if (this.character.isSitting && this.character.sittingBenchId) {
        const myBench = this.benchManager.getBenchById(this.character.sittingBenchId);
        if (myBench) {
          myBench.occupied[this.character.sittingSlot] = 'local_player';
        }
      }

      const remotePlayers = this.multiplayerManager.getRemotePlayers();
      remotePlayers.forEach((rp) => {
        if (rp.isSitting && rp.sittingBenchId) {
          const b = this.benchManager.getBenchById(rp.sittingBenchId);
          if (b && rp.sittingSlot !== undefined && rp.sittingSlot >= 0 && rp.sittingSlot < 2) {
            b.occupied[rp.sittingSlot] = rp.id;
          }
        }
      });

      // Synchronize talking and laughing animation when 2 players are on the same bench
      if (this.character.isSitting && this.character.sittingBenchId) {
        const myBench = this.benchManager.getBenchById(this.character.sittingBenchId);
        const hasCompanion = myBench ? myBench.isBothOccupied() : false;
        this.character.setIsTalkingWithFriend(hasCompanion);
      } else {
        this.character.setIsTalkingWithFriend(false);
      }

      remotePlayers.forEach((rp) => {
        if (rp.character && rp.isSitting && rp.sittingBenchId) {
          const b = this.benchManager.getBenchById(rp.sittingBenchId);
          const hasComp = b ? b.isBothOccupied() : false;
          rp.character.setIsTalkingWithFriend(hasComp);
        }
      });

      const nearBench = this.benchManager.getNearestBench(this.character.position, 3.5);
      if (this.onBenchProximity) {
        this.onBenchProximity(
          !!nearBench && (!nearBench.bench.isFull() || this.character.isSitting),
          this.character.isSitting
        );
      }
    }

    // Update Multiplayer
    if (this.multiplayerManager) {
      this.multiplayerManager.update(delta, this.camera.position);
      const isMoving = inputDir.x !== 0 || inputDir.z !== 0;
      this.multiplayerManager.sendMove(
        this.character.position.x,
        this.character.position.y,
        this.character.position.z,
        this.character.group.rotation.y,
        isMoving,
        isSprinting,
        this.character.isGrounded,
        this.character.activeEmote,
        this.character.isSliding,
        this.character.isSitting,
        this.character.sittingBenchId,
        this.character.sittingSlot,
        this.character.isTalkingWithFriend,
        this.character.hasBat,
        this.carriedStolenBrainrot?.type || null,
        this.carriedStolenBrainrot?.name || ''
      );
    }

    // 3. Update all tycoon bases (pedestal spawn animations, trophy idling)
    for (const base of this.bases) {
      base.update(delta);
    }

    // Dynamic conveyor belt motion along the central red road
    if (this.conveyorTexture) {
      this.conveyorTexture.offset.y -= delta * 0.45;
    }
    if (this.conveyorChevrons.length > 0) {
      for (const ch of this.conveyorChevrons) {
        ch.position.z += delta * 6.5;
        if (ch.position.z > 165) {
          ch.position.z -= 320;
        }
      }
    }

    // 3.5 Update Waves along the red strip
    if (this.waveManager) {
      this.waveManager.update(delta, this.brainrots);
    }

    // 3.6 Update Chesse Event timer and ambient floating cheese particles
    const now = performance.now();
    if (this.isCheeseEventActive) {
      this.cheeseEventTimeRemaining = Math.max(0, this.cheeseEventTimeRemaining - delta);
      for (const child of this.cheeseParticlesGroup.children) {
        const u = child.userData as { baseY: number; speed: number; rotSpeed: number; phase: number };
        if (u) {
          child.rotation.x += delta * u.rotSpeed;
          child.rotation.y += delta * u.rotSpeed * 0.7;
          child.position.y = u.baseY + Math.sin(now * 0.002 * u.speed + u.phase) * 0.8;
        }
      }
      if (this.cheeseEventTimeRemaining <= 0) {
        this.stopCheeseEvent();
      }
    } else {
      this.cheeseCountdownTimer = Math.max(0, this.cheeseCountdownTimer - delta);
      if (this.cheeseCountdownTimer <= 0) {
        this.startCheeseEvent(20 * 60); // Auto-start 20 min cheese event when 15m countdown expires
      }
    }

    // Decrement guaranteed spawn countdown timers for Legendary & Mythic
    this.legendaryTimer = Math.max(0, this.legendaryTimer - delta);
    this.mythicTimer = Math.max(0, this.mythicTimer - delta);

    // 4. Camera & Objects update
    const charPos = this.character.position;

    // Update cave black smoke billowing animation & dynamic scoreboard above cave mouth
    if (this.caveScene) {
      this.caveScene.update(delta);
      const displayCheeseTime = this.isCheeseEventActive
        ? this.cheeseEventTimeRemaining
        : this.cheeseCountdownTimer;
      this.caveScene.updateBoard(
        displayCheeseTime,
        this.isCheeseEventActive,
        this.legendaryTimer,
        this.mythicTimer
      );
    }

    // Update exit cave smoke billowing at the end of the conveyor
    if (this.exitCaveScene) {
      this.exitCaveScene.update(delta);
    }

    // Infinite Spawner: Host/Solo spawns every 7 to 8.5 seconds; Guests strictly receive spawns from Host!
    if (this.lastSpawnTime === 0) {
      this.lastSpawnTime = now;
    }
    if (this.lastConveyorSpawnAt === 0) {
      this.lastConveyorSpawnAt = now;
    }
    const isGuestClient = this.multiplayerManager?.isGuest();
    if (!isGuestClient && now - this.lastSpawnTime > this.nextSpawnDelay) {
      this.lastSpawnTime = now;
      this.lastConveyorSpawnAt = now;
      this.nextSpawnDelay = 7000 + Math.random() * 1500; // 7 - 8.5 seconds interval

      // Never allow stale/excess entities to stall future conveyor spawns
      if (this.brainrots.length >= 35) {
        for (let i = this.brainrots.length - 1; i >= 0; i--) {
          if (this.brainrots[i].isCollected || this.brainrots[i].position.z > 165) {
            this.brainrots[i].dispose();
            this.brainrots.splice(i, 1);
          }
        }
        if (this.brainrots.length >= 35) {
          const oldest = this.brainrots.shift();
          oldest?.dispose();
        }
      }

      try {
        this.spawnNextBrainrot();
      } catch (err) {
        console.error('Error spawning conveyor brainrot:', err);
      }
    }

    // Update active wild Brainrots walking down the red road
    let nearbyBrainrot: BrainrotEntity | null = null;
    let closestDist = Infinity;

    for (let i = this.brainrots.length - 1; i >= 0; i--) {
      const br = this.brainrots[i];
      const stillActive = br.update(delta);
      if (!stillActive) {
        br.dispose();
        this.brainrots.splice(i, 1);
        continue;
      }

      // Check proximity to player for buy interaction
      const dist = charPos.distanceTo(br.position);
      if (dist < 5.2 && dist < closestDist) {
        closestDist = dist;
        nearbyBrainrot = br;
      }
    }

    // Update purchased Brainrots walking slowly (🐢) to base & allow players/rivals to battle for them!
    const remotePlayers = this.multiplayerManager?.getRemotePlayers() || [];
    for (let i = this.walkingBrainrots.length - 1; i >= 0; i--) {
      const wBr = this.walkingBrainrots[i];
      const walking = wBr.update(delta);
      if (!walking) {
        const wIdx = this.walkingBrainrots.indexOf(wBr);
        if (wIdx >= 0) this.walkingBrainrots.splice(wIdx, 1);
        continue;
      }

      // If this brainrot is walking to a RIVAL base, the local player can approach and press E to steal/battle it back!
      if (wBr.walkingTargetBaseId && wBr.walkingTargetBaseId !== this.playerBase?.id) {
        const distToPlayer = charPos.distanceTo(wBr.position);
        if (distToPlayer < 5.5 && distToPlayer < closestDist) {
          closestDist = distToPlayer;
          nearbyBrainrot = wBr;
        }
      }
      // Note: Automatic simulation of rival purchases removed per user request:
      // ("quita la simulacion esa de 'compra de rivales' que solo funcione cuando haya 2 jugadores y tenga que pulsarlo otro jugador, no una simulacion")
      // Contesting is now triggered only when a real player manually presses [E] near it.
    }

    if (this.onNearbyCoconut) {
      this.onNearbyCoconut(nearbyBrainrot);
    }

    // Check if player is near any pedestal with accumulated money in TU BASE
    const nearbyPedestal = this.playerBase?.getNearbyBrainrotPedestal(charPos) || null;
    if (this.onNearbyPedestal) {
      this.onNearbyPedestal(nearbyPedestal);
    }

    // Check if player is near any stealable Brainrot in a rival base
    const nearbySteal = this.getNearbyStealableBrainrot();
    if (this.onNearbySteal) {
      this.onNearbySteal(nearbySteal);
    }

    // Check base interactions (yellow lock/cash pad, green upgrades)
    for (const base of this.bases) {
      const interaction = base.checkPlayerInteraction(charPos, now);
      if (interaction && this.onBaseInteraction) {
        this.onBaseInteraction(interaction, base.baseName);
      }
    }

    // Check delivery of carried stolen brainrot to player's base
    if (this.carriedStolenBrainrot && this.playerBase) {
      if (this.playerBase.isPlayerInside(charPos)) {
        const item = this.carriedStolenBrainrot;
        this.character.setCarriedBrainrot(null);
        this.carriedStolenBrainrot = null;

        const added = this.playerBase.addBrainrotToPedestal({
          id: item.type,
          name: item.name,
        });

        this.multiplayerManager?.invalidateBaseBrainrotsCache?.(this.playerBase.id);
        this.multiplayerManager?.sendBaseBrainrots(this.playerBase.id, this.playerBase.getSavedBrainrots(), true);
        if (item.victimBaseId) {
          this.multiplayerManager?.sendStealDelivered(item.victimBaseId, this.playerBase.id, item.type, item.name);
        }
        this.onBrainrotListChanged?.();
        soundManager.playCoin();

        if (this.onStolenDelivered) {
          this.onStolenDelivered(item);
        }
      }
    }

    // Update Shop Booth with Fishini Mechinini Shopkeeper
    if (this.shopBooth) {
      this.shopBooth.update(delta);
      const isNearShop = this.shopBooth.isPlayerNear(charPos);
      if (this.onShopProximity) {
        this.onShopProximity(isNearShop);
      }
    }

    // Update Daily Roulette Booth (opposite side of Fishini Mechinini)
    if (this.rouletteBooth) {
      this.rouletteBooth.update(delta);
      const isNearRoulette = this.rouletteBooth.isPlayerNear(charPos);
      if (this.onRouletteProximity) {
        this.onRouletteProximity(isNearRoulette);
      }
    }

    // Update Interactive Code Terminal with Screen
    if (this.codeTerminal) {
      this.codeTerminal.update(delta);
      const isNearTerminal = this.codeTerminal.isPlayerNear(charPos);
      if (this.onCodeTerminalProximity) {
        this.onCodeTerminalProximity(isNearTerminal);
      }
    }

    // Update Fuse Machine Booth (Máquina de Fusiones)
    if (this.fuseMachineBooth) {
      this.fuseMachineBooth.update(delta);
      const isNearFuse = this.fuseMachineBooth.isPlayerNear(charPos);
      if (this.onFuseMachineProximity) {
        this.onFuseMachineProximity(
          isNearFuse,
          this.fuseMachineBooth.state,
          this.fuseMachineBooth.remainingSeconds
        );
      }
    }

    // Update Trade Machine Proximity in Player Base
    if (this.playerBase) {
      const isNearTrade = this.playerBase.isPlayerNearTradeMachine(charPos);
      if (this.onTradeMachineProximity) {
        this.onTradeMachineProximity(isNearTrade);
      }
    }

    // Update Saturno 3-Player Ritual Altar (beside Fuse Machine at 25, 0, 21)
    if (this.isRitualInProgress) {
      this.ritualTimer -= delta;

      // Animate spinning rune rings and pulsing celestial beams
      for (const r of this.saturnoRuneRings) {
        r.rotation.z += delta * 4.0;
      }
      for (const b of this.saturnoHoloBeams) {
        b.rotation.y += delta * 2.5;
        (b.material as THREE.MeshBasicMaterial).opacity = 0.5 + Math.sin(now * 0.015) * 0.35;
      }

      // Vibrate acolytes during chant
      for (const ac of this.ritualAcolytes) {
        ac.position.y = 0.2 + Math.sin(now * 0.02) * 0.15;
      }

      if (this.ritualTimer <= 0) {
        this.isRitualInProgress = false;

        // Disappear animation! Acolytes disappear
        for (const ac of this.ritualAcolytes) {
          ac.visible = false;
        }
        for (const b of this.saturnoHoloBeams) {
          (b.material as THREE.MeshBasicMaterial).opacity = 0;
        }

        // Drop carried cow
        this.character.setCarriedBrainrot(null);
        this.carriedFromPedestalInfo = null;
        this.onCarriedBrainrotChanged?.(null, '');

        // 1. First trigger RAINBOW SMOKE in the cave mouth
        this.triggerCaveRainbowSmoke(6.0);

        // 2. Spawn Las Vacas Saturno Saturnitas on the conveyor belt!
        this.spawnRandomBrainrot('las_vacas_saturno_saturnitas');

        // Fanfare & TTS
        soundManager.playRainbowFanfare();
        soundManager.speakBrainrotName('Las Vacas Saturno Saturnitas');
        this.onRareSpawn?.('🪐✨ ¡EL RITUAL SATURNITA HA TENIDO ÉXITO!\n¡Las Vacas Saturno Saturnitas (900k/s) han aparecido en la cinta!');
      }
    }

    // Saturno Ritual Proximity detection
    const distToAltar = charPos.distanceTo(new THREE.Vector3(25, 0, 21));
    if (distToAltar < 9.5) {
      const carried = this.character?.carriedBrainrotType;
      const isHoldingSaturnoCow = carried === 'la_vaca_saturno' || carried === 'las_vacas_saturno_saturnitas';
      const isHoldingOther = !!carried && !isHoldingSaturnoCow;

      let msg = '';
      if (this.isRitualInProgress) {
        msg = '✨ ¡Ritual en marcha! Las energías celestiales convergen...';
      } else if (isHoldingSaturnoCow) {
        msg = '✨ ¡Sostienes la Vaca Saturno! Pulsa [R] para comenzar el Ritual con 2 jugadores.';
      } else if (isHoldingOther) {
        msg = '🪐 Necesitas sostener una Vaca Saturno para el Ritual. Pulsa [G] para soltar.';
      } else {
        msg = '🪐 Coge tu Vaca Saturno en el pedestal de tu base con [G] y vuelve aquí.';
      }

      this.onSaturnoRitualProximity?.(true, isHoldingSaturnoCow && !this.isRitualInProgress, msg);
    } else {
      this.onSaturnoRitualProximity?.(false, false, '');
    }

    if (this.isLoginCornerCamera) {
      // Position camera in an elevated corner of the map looking diagonally across the arena,
      // showing the bases, red conveyor strip, Fuse Machine, Shop, Roulette and walking Brainrots
      this.loginCamTime += delta;
      const cornerX = -82 + Math.sin(this.loginCamTime * 0.35) * 6;
      const cornerY = 34 + Math.cos(this.loginCamTime * 0.25) * 2.5;
      const cornerZ = -92 + Math.cos(this.loginCamTime * 0.3) * 6;
      this.camera.position.set(cornerX, cornerY, cornerZ);
      this.camera.lookAt(new THREE.Vector3(6, 4.5, -8));
    } else if (this.cameraMode === 'third_person') {
      // Calculate target camera position behind avatar
      const horizontalDist = this.cameraDistance * Math.cos(this.cameraPitch);
      const verticalDist = this.cameraDistance * Math.sin(this.cameraPitch);

      const targetCamX = charPos.x - Math.sin(this.cameraYaw) * horizontalDist;
      const targetCamZ = charPos.z - Math.cos(this.cameraYaw) * horizontalDist;
      const targetCamY = Math.max(charPos.y + verticalDist + 3.8, 1.5);

      // Smooth camera follow
      this.camera.position.x = THREE.MathUtils.lerp(this.camera.position.x, targetCamX, 12 * delta);
      this.camera.position.y = THREE.MathUtils.lerp(this.camera.position.y, targetCamY, 12 * delta);
      this.camera.position.z = THREE.MathUtils.lerp(this.camera.position.z, targetCamZ, 12 * delta);

      const lookTarget = new THREE.Vector3(charPos.x, charPos.y + 3.6, charPos.z);
      this.camera.lookAt(lookTarget);
    } else if (this.cameraMode === 'first_person') {
      // Position at avatar head height
      this.camera.position.set(charPos.x, charPos.y + 6.67, charPos.z);
      const lookDist = 20;
      const lookTarget = new THREE.Vector3(
        charPos.x + Math.sin(this.cameraYaw) * lookDist * Math.cos(this.cameraPitch),
        charPos.y + 6.67 - Math.sin(this.cameraPitch) * lookDist,
        charPos.z + Math.cos(this.cameraYaw) * lookDist * Math.cos(this.cameraPitch)
      );
      this.camera.lookAt(lookTarget);
    } else if (this.cameraMode === 'orbit') {
      // Free orbit around the center of the arena (or avatar)
      const hDist = this.orbitDistance * Math.cos(this.orbitPitch);
      const vDist = this.orbitDistance * Math.sin(this.orbitPitch);

      this.camera.position.x = Math.sin(this.orbitYaw) * hDist;
      this.camera.position.y = Math.max(vDist, 4);
      this.camera.position.z = Math.cos(this.orbitYaw) * hDist;
      this.camera.lookAt(0, 2, 0);
    } else if (this.cameraMode === 'top_down') {
      // Cenital top-down view
      const maxDim = Math.max(this.config.arenaWidth || 220, this.config.arenaLength || 380);
      const targetY = maxDim * 1.15;
      this.camera.position.set(0, targetY, 0.001);
      this.camera.lookAt(0, 0, 0);
    }

    // 3. Render
    this.renderer.render(this.scene, this.camera);
  }

  public startWaveEvent(durationSeconds: number = 60.0) {
    this.waveManager.startWaveEvent(durationSeconds);
  }

  public stopWaveEvent() {
    this.waveManager.stopWaveEvent();
  }

  public spawnWave(type?: WaveMutationType) {
    return this.waveManager.spawnWave(type);
  }

  public isWaveEventActive(): boolean {
    return this.waveManager.isWaveEventActive();
  }

  // -----------------------------------------------------------------
  // SATURNO RITUAL ALTAR & 3 PADS (Beside the Fuse Machine)
  // "necesitan 3 jugadores. uno se pone al lado del otro cojiendo la vaca saturno saturnita,
  // al lado de la fuse machine y despues de 2s como que desaparecen con una animacion y aparece en la cinta
  // (primero humo arcoiris) y las vacas saturno saturnitas"
  // -----------------------------------------------------------------
  public buildSaturnoRitualAltar() {
    this.saturnoRitualGroup = new THREE.Group();
    // Positioned beside the Fuse Machine (which is at (25, 0, 5)): placed at (25, 0, 21)
    this.saturnoRitualGroup.position.set(25, 0, 21);

    const padMat = new THREE.MeshLambertMaterial({ color: 0x0f172a }); // Dark mystic obsidian base
    const goldTrimMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 }); // Gold accent

    // Base cosmic stone platform (2 players side by side)
    const platform = new THREE.Mesh(new THREE.BoxGeometry(11.5, 0.45, 7.5), padMat);
    platform.position.set(0, 0.22, 0);
    platform.receiveShadow = true;
    this.saturnoRitualGroup.add(platform);

    const goldBorder = new THREE.Mesh(new THREE.BoxGeometry(11.8, 0.2, 7.8), goldTrimMat);
    goldBorder.position.set(0, 0.1, 0);
    this.saturnoRitualGroup.add(goldBorder);

    // 2 Ritual Rune Pads side by side along X ("solo se necesitan 2 jugadores")
    this.saturnoPads = [];
    this.saturnoRuneRings = [];
    this.saturnoHoloBeams = [];
    this.ritualAcolytes = [];

    const padOffsets = [-2.8, 2.8];
    for (let i = 0; i < 2; i++) {
      const px = padOffsets[i];

      // Raised circular rune cylinder
      const cPad = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 1.75, 0.28, 24), padMat);
      cPad.position.set(px, 0.55, 0);
      cPad.receiveShadow = true;
      this.saturnoRitualGroup.add(cPad);
      this.saturnoPads.push(cPad);

      // Glowing circular trim
      const ringMesh = new THREE.Mesh(
        new THREE.TorusGeometry(1.58, 0.06, 8, 32),
        new THREE.MeshBasicMaterial({ color: i === 0 ? 0x38bdf8 : 0xfacc15 })
      );
      ringMesh.rotation.x = Math.PI / 2;
      ringMesh.position.set(px, 0.72, 0);
      this.saturnoRitualGroup.add(ringMesh);
      this.saturnoRuneRings.push(ringMesh);

      // Celestial Vertical Light Beam (Shoots upward during ritual)
      const beamGeo = new THREE.CylinderGeometry(1.2, 1.4, 22, 16);
      const beamMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
      });
      const beam = new THREE.Mesh(beamGeo, beamMat);
      beam.position.set(px, 11, 0);
      this.saturnoRitualGroup.add(beam);
      this.saturnoHoloBeams.push(beam);

      // Holographic Companion Partner Acolyte on Pad 2 (Right side)
      if (i === 1) {
        const acolyteGroup = new THREE.Group();
        acolyteGroup.position.set(px, 0.6, 0);
        acolyteGroup.visible = false; // Hidden until ritual starts

        const ghostMat = new THREE.MeshLambertMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.85,
        });
        const ghostHead = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.2, 1.2), ghostMat);
        ghostHead.position.set(0, 4.2, 0);
        acolyteGroup.add(ghostHead);

        const ghostTorso = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.2, 0.9), ghostMat);
        ghostTorso.position.set(0, 2.4, 0);
        acolyteGroup.add(ghostTorso);

        const armL = new THREE.Mesh(new THREE.BoxGeometry(0.5, 2.0, 0.5), ghostMat);
        armL.position.set(-1.25, 3.2, 0);
        armL.rotation.z = -0.4;
        acolyteGroup.add(armL);

        const armR = new THREE.Mesh(new THREE.BoxGeometry(0.5, 2.0, 0.5), ghostMat);
        armR.position.set(1.25, 3.2, 0);
        armR.rotation.z = 0.4;
        acolyteGroup.add(armR);

        // Held Vaca Saturno above head
        const cowHold = new THREE.Group();
        cowHold.position.set(0, 5.2, 0);
        const cowMesh = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.2, 1.6), new THREE.MeshLambertMaterial({ color: 0x7dd3fc }));
        cowHold.add(cowMesh);
        const saturnRing = new THREE.Mesh(
          new THREE.TorusGeometry(1.3, 0.08, 8, 24),
          new THREE.MeshBasicMaterial({ color: 0xfef08a })
        );
        saturnRing.rotation.x = Math.PI / 2;
        cowHold.add(saturnRing);
        acolyteGroup.add(cowHold);

        this.saturnoRitualGroup.add(acolyteGroup);
        this.ritualAcolytes.push(acolyteGroup);
      }
    }

    // Overhead Ritual Billboard
    const signCanvas = document.createElement('canvas');
    signCanvas.width = 640;
    signCanvas.height = 200;
    const sCtx = signCanvas.getContext('2d');
    if (sCtx) {
      sCtx.fillStyle = 'rgba(15, 23, 42, 0.94)';
      sCtx.beginPath();
      sCtx.roundRect(16, 16, 608, 168, 28);
      sCtx.fill();
      sCtx.lineWidth = 6;
      sCtx.strokeStyle = '#38bdf8';
      sCtx.stroke();

      sCtx.fillStyle = '#facc15';
      sCtx.font = '900 36px "Arial Black", sans-serif';
      sCtx.textAlign = 'center';
      sCtx.textBaseline = 'middle';
      sCtx.fillText('🪐 RITUAL SATURNITA', 320, 65);

      sCtx.fillStyle = '#ffffff';
      sCtx.font = 'bold 24px sans-serif';
      sCtx.fillText('2 JUGADORES CON VACA SATURNO', 320, 115);

      sCtx.fillStyle = '#38bdf8';
      sCtx.font = 'bold 18px sans-serif';
      sCtx.fillText('Desaparecen en 2s y aparece Las Vacas Saturno', 320, 150);
    }
    const signTexture = new THREE.CanvasTexture(signCanvas);
    const signSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: signTexture, depthTest: false }));
    signSprite.scale.set(7.5, 2.4, 1);
    signSprite.position.set(0, 5.8, 0);
    this.saturnoRitualGroup.add(signSprite);

    this.scene.add(this.saturnoRitualGroup);
  }

  public triggerCaveRainbowSmoke(durationSec: number = 5.5) {
    this.caveScene?.triggerRainbowSmoke(durationSec);
  }

  // Pick up or place down a brainrot on base pedestals
  public toggleCarryBrainrot(): { success: boolean; message: string; carriedType?: BrainrotType; carriedName?: string } {
    if (!this.character) return { success: false, message: 'Personaje no listo' };

    // 1. If currently carrying a brainrot -> Put it down onto a pedestal!
    if (this.character.carriedBrainrotType) {
      const carriedType = this.character.carriedBrainrotType;
      const carriedName = this.character.carriedBrainrotName || carriedType;

      if (this.playerBase) {
        this.playerBase.addBrainrotToPedestal({
          id: carriedType,
          name: carriedName,
        });
        this.multiplayerManager?.sendBaseBrainrots(this.playerBase.id, this.playerBase.getSavedBrainrots());
        this.onBrainrotListChanged?.();
      }

      this.character.setCarriedBrainrot(null);
      this.carriedFromPedestalInfo = null;
      this.onCarriedBrainrotChanged?.(null, '');
      soundManager.playCoin();
      return { success: true, message: `Colocaste ${carriedName} en el pedestal de tu base.` };
    }

    // 2. If character is NOT carrying anything -> Pick up from nearby pedestal in TU BASE!
    const nearbyPed = this.playerBase?.getNearbyBrainrotPedestal(this.character.position);
    if (nearbyPed && this.playerBase) {
      const type = nearbyPed.type as BrainrotType;
      const name = nearbyPed.name || type;

      this.character.setCarriedBrainrot(type, name);
      this.carriedFromPedestalInfo = {
        baseId: this.playerBase.id,
        index: nearbyPed.index,
        type,
        name,
        rarity: nearbyPed.rarity || 'Común',
        incomePerSec: nearbyPed.incomePerSec || 0,
        cost: nearbyPed.cost || 0,
      };

      // Temporarily remove from pedestal while carried
      this.playerBase.sellBrainrot(nearbyPed.index);
      this.multiplayerManager?.sendBaseBrainrots(this.playerBase.id, this.playerBase.getSavedBrainrots());
      this.onBrainrotListChanged?.();

      this.onCarriedBrainrotChanged?.(type, name);
      soundManager.playCoin();
      return {
        success: true,
        message: `🎒 ¡Cogiste ${name}! Llévalo en tus manos (Pulsa [G] para soltar / Ve al Altar del Ritual al lado de la Fuse Machine)`,
        carriedType: type,
        carriedName: name,
      };
    }

    return {
      success: false,
      message: 'Acércate a un pedestal con un Brainrot en tu base para cogerlo con [G].',
    };
  }

  // Start Saturno 3-player Ritual
  public startSaturnoRitual(): { success: boolean; message: string } {
    if (this.isRitualInProgress) {
      return { success: false, message: 'El Ritual Saturnita ya está en progreso...' };
    }

    const carried = this.character?.carriedBrainrotType;
    if (!carried) {
      return {
        success: false,
        message: 'Debes estar cojiendo una Vaca Saturno para realizar el ritual. Cógela en tu base con [G].',
      };
    }

    const charPos = this.character.position;
    const altarPos = new THREE.Vector3(25, 0, 21);
    const dist = charPos.distanceTo(altarPos);
    if (dist > 12.0) {
      return {
        success: false,
        message: 'Debes estar en el Altar del Ritual al lado de la Fuse Machine.',
      };
    }

    this.isRitualInProgress = true;
    this.ritualTimer = 2.0;

    // Show companion acolytes side by side
    for (const ac of this.ritualAcolytes) {
      ac.visible = true;
    }

    // Light up vertical celestial beams
    for (const beam of this.saturnoHoloBeams) {
      (beam.material as THREE.MeshBasicMaterial).opacity = 0.85;
    }

    soundManager.playRitualChant();

    return {
      success: true,
      message: '✨ ¡RITUAL SATURNITA INICIADO! 2 jugadores reunidos al lado de la Fuse Machine (2s)...',
    };
  }

  public getWaveEventRemaining(): number {
    return this.waveManager.getEventTimeRemaining();
  }

  public dispose() {
    this.waveManager?.dispose();
    this.multiplayerManager?.dispose();
    this.character.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentElement) {
      this.renderer.domElement.parentElement.removeChild(this.renderer.domElement);
    }
  }
}
