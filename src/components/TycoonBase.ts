import * as THREE from 'three';
import { soundManager } from './AudioEffects';
import { BrainrotData, BrainrotType, BRAINROT_TYPES, BrainrotMutation, WaveMutationType, formatEntityMoney, formatSimplifiedMoney } from './BrainrotEntity';
import {
  buildLuckyBlockModel,
  buildTralaleroTralalaModel,
  buildCocofantoElefantoModel,
  buildLaVacaSaturnoModel,
  buildLiriliLarilaModel,
  buildCapuchinoAssassinoModel,
  buildPipiKiwModel,
  buildBallerinaCapuchinaModel,
  buildMastodonticoTelepiedoneModel,
  buildAgarriniLaPaliniModel,
  buildLeAbrancinniPatatasModel,
  buildBonecaAmbalabuModel,
  buildLaEsokSekolahModel,
  buildTimChesseModel,
  buildNoobininiPizzaniniModel,
  buildFlurifluraModel,
  buildTalpaDiFeroModel,
  buildSvininaBombardinoModel,
  buildFishiniMechininiModel,
  buildCoconutModel,
  buildTirilikalikaModel,
  buildRhinoTosterinoModel,
  buildFrigoCameloModel,
  buildAntoniooModel,
  buildGarbagzillaModel,
  buildGigalitraktrosSpidodobosModel,
  buildCanneloniDragoniModel,
  buildSunculusFerrisModel,
  buildDiggoBlockModel,
  buildTractoroDinosauroModel,
  buildLaSuperiorCombinacionModel,
  buildJobJobJobSahurModel,
  buildOrcaleroOrcalaModel,
  buildTiramisubmariniModel,
  buildBeariniGuardiniModel,
  buildHotHotspotModel,
  buildLosGigalitraktrosModel,
  buildLosTractoritosModel,
  buildJetzillaModel,
  buildElToroPistoloroModel,
  buildWreckzillaModel,
  buildVulkarionModel,
  buildStrawberryElephantModel,
  buildLaGrandeCombinacionModel,
  buildIlChancleDiMamaModel,
  buildLasVacasSaturnoSaturnitasModel,
  buildBlablaCarModel,
  buildLaCorreaDiPapaModel,
  buildRodeloDonaModel,
  buildElCastigoCombinacionModel,
  buildTocTocSahurModel,
  buildDinGoriGorgoniModel,
  buildTimerOctopusiModel,
  buildSuperCannoneModel,
  BrainrotModelNodes,
} from './BrainrotModels';

export interface BaseOptions {
  id: string;
  name: string;
  isPlayerBase?: boolean;
  position: { x: number; y: number; z: number };
  rotationY?: number; // rotation in radians (e.g. facing center road)
}

export interface DisplayedBrainrot {
  group: THREE.Group;
  innerModel: THREE.Group;
  type: BrainrotType;
  baseY: number;
  animTime: number;
  spawnProgress: number; // 0 to 1
  isSpawning: boolean;
  name: string;
  incomePerSec: number;
  cost: number;
  rarity: string;
  accumulatedCash: number;
  cashSecondTimer?: number;
  cashCanvas?: HTMLCanvasElement;
  cashTexture?: THREE.CanvasTexture;
  cashSprite?: THREE.Sprite;
  pedestalWorldPos: THREE.Vector3;
  lastCanvasUpdate: number;
  // Dynamic nodes & animations
  modelNodes?: BrainrotModelNodes;
  number6?: THREE.Group;
  number7?: THREE.Group;
  rightArm?: THREE.Group;
  leftArm?: THREE.Group;
  coconutLeaves?: THREE.Group;
  sparkles?: THREE.Points;
  // Lucky block mechanics
  isLuckyBlock?: boolean;
  customDrop?: BrainrotType;
  mutation?: BrainrotMutation;
  mutationEffectGroup?: THREE.Group;
  tintedMaterials?: (THREE.Material & { color: THREE.Color })[];
  originalColors?: Map<THREE.Material, number>;
  unlockTimer: number; // starts at 300s (5 minutes)
  isUnlocked: boolean; // unlocked when timer reaches 0
  isOpening: boolean;
  openProgress: number; // 0 to 2.2s
  glowBeamMesh?: THREE.Mesh;
}

export class TycoonBase {
  public group: THREE.Group;
  public id: string;
  public baseName: string;
  public isPlayerBase: boolean;
  public position: THREE.Vector3;
  public adminLuckyBlockReward: BrainrotType = 'gigalitraktros_spidodobos';

  private signMesh!: THREE.Mesh;
  private signTexture!: THREE.CanvasTexture;
  private yellowPadMesh!: THREE.Mesh;
  private greenMats: THREE.Mesh[] = [];
  private greenPadCanvases: HTMLCanvasElement[] = [];
  private greenPadTextures: THREE.CanvasTexture[] = [];
  private baseFloor1GreenMats: THREE.Mesh[] = [];
  private baseFloor1GreenCanvases: HTMLCanvasElement[] = [];
  private baseFloor1GreenTextures: THREE.CanvasTexture[] = [];

  // Dimensions: Much longer corridor (BASE_LENGTH = 56) with widely separated pedestals!
  // Fits cleanly inside the 380m map without colliding with walls or neighbor bases.
  public readonly BASE_WIDTH = 34;
  public readonly BASE_LENGTH = 56;
  public readonly BASE_HEIGHT = 18.0;

  // Admin Red & Royal Crowns Theme
  public isAdminBase: boolean = false;
  private themeableSlabMats: THREE.MeshLambertMaterial[] = [];
  private themeableFrameMats: THREE.MeshLambertMaterial[] = [];
  private themeableAccentMats: THREE.MeshBasicMaterial[] = [];
  private adminCrownsGroup: THREE.Group = new THREE.Group();

  private pedestalPositions: THREE.Vector3[] = [];
  private brainrotsOnDisplay: DisplayedBrainrot[] = [];
  private lastYellowTriggerTime = 0;
  private lastGreenTriggerTime = 0;

  // Base Locking System (Yellow floor button + Laser rays at the door + Timer)
  public lockTimer: number = 0;
  public readonly DEFAULT_LOCK_DURATION: number = 60.0;
  private laserBeamsGroup: THREE.Group = new THREE.Group();
  private laserShieldPlane?: THREE.Mesh;
  private laserBeams: THREE.Mesh[] = [];
  private yellowButtonMesh?: THREE.Mesh;
  private yellowButtonTimerCanvas?: HTMLCanvasElement;
  private yellowButtonTimerTexture?: THREE.CanvasTexture;
  private yellowButtonTimerSprite?: THREE.Sprite;
  private yellowTimerTextPrev: string = '';

  // Trade Machine Station (Altar with Screen beside the Base Lock Console)
  public tradeMachinePos: THREE.Vector3 = new THREE.Vector3();
  private tradeHoloRings: THREE.Mesh[] = [];
  private tradeScreenTexture?: THREE.CanvasTexture;
  private tradeSpriteBadge?: THREE.Sprite;
  public tradeMachineGroup: THREE.Group = new THREE.Group();

  // Rebirth System: Multiplier & Floor Expansion (up to 3 floors)
  public rebirthLevel: number = 0;
  public rebirthMultiplier: number = 1.0;
  private baseFloor1Pedestals: THREE.Vector3[] = [];
  private rebirthFloorsGroup: THREE.Group = new THREE.Group();
  private floor1Roof?: THREE.Mesh;
  private stairLaserDoors: THREE.Group[] = [];

  constructor(options: BaseOptions) {
    this.id = options.id;
    this.baseName = options.name;
    this.isPlayerBase = !!options.isPlayerBase;
    this.position = new THREE.Vector3(options.position.x, options.position.y, options.position.z);

    this.group = new THREE.Group();
    this.group.position.copy(this.position);
    if (options.rotationY) {
      this.group.rotation.y = options.rotationY;
    }

    this.group.add(this.rebirthFloorsGroup);
    this.group.add(this.laserBeamsGroup);
    this.group.add(this.adminCrownsGroup);
    this.buildBase();
    this.buildAdminCrownsDecor();
    this.buildLaserDoor();
    this.buildYellowLockButton();
    this.buildTradeMachine();
    this.baseFloor1Pedestals = [...this.pedestalPositions];
    this.baseFloor1GreenMats = [...this.greenMats];
    this.baseFloor1GreenCanvases = [...this.greenPadCanvases];
    this.baseFloor1GreenTextures = [...this.greenPadTextures];
  }

  public isLocked(): boolean {
    return this.lockTimer > 0;
  }

  public lockBase(duration: number = 60.0): void {
    this.lockTimer = duration;
    this.laserBeamsGroup.visible = true;
    this.renderYellowButtonTimerCanvas();
  }

  public unlockBase(): void {
    this.lockTimer = 0;
    this.laserBeamsGroup.visible = false;
    this.renderYellowButtonTimerCanvas();
  }

  public setBaseOwnerName(name: string) {
    this.baseName = name;
    const isAdmin =
      name.toLowerCase().includes('[admin]') ||
      name.toLowerCase().includes('xdeder3') ||
      name.toLowerCase().includes('aaron');
    this.setAdminTheme(isAdmin);
    this.updateSignTexture();
  }

  public setOwnerName(name: string, isPlayer: boolean = true) {
    this.baseName = name;
    this.isPlayerBase = isPlayer;
    const isAdmin =
      name.toLowerCase().includes('[admin]') ||
      name.toLowerCase().includes('xdeder3') ||
      name.toLowerCase().includes('aaron');
    this.setAdminTheme(isAdmin);
    this.updateSignTexture();
  }

  public setAdminTheme(isAdmin: boolean) {
    this.isAdminBase = isAdmin;
    this.adminCrownsGroup.visible = isAdmin;
    // Update slab/column materials (Red Royal Crimson for Admin vs Slate for normal)
    for (const mat of this.themeableSlabMats) {
      mat.color.setHex(isAdmin ? 0xb91c1c : 0x94a3b8);
    }
    // Update frame/pillar materials (Deep Royal Ruby Red for Admin vs Dark Navy for normal)
    for (const mat of this.themeableFrameMats) {
      mat.color.setHex(isAdmin ? 0x7f1d1d : 0x0f172a);
    }
    // Update pedestal underglow rims (Royal Gold for Admin vs Cyan for normal)
    for (const mat of this.themeableAccentMats) {
      mat.color.setHex(isAdmin ? 0xfacc15 : 0x38bdf8);
    }
    this.updateSignTexture();
  }

  private lastRenderedSignName: string = '__unset__';
  private lastRenderedIsAdmin: boolean = false;

  public updateSignTexture(force = false) {
    if (!force && this.lastRenderedSignName === this.baseName && this.lastRenderedIsAdmin === this.isAdminBase) {
      return;
    }
    this.lastRenderedSignName = this.baseName;
    this.lastRenderedIsAdmin = this.isAdminBase;

    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 320;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Wood or Royal Red Admin background with planks effect
    ctx.fillStyle = this.isAdminBase ? '#7f1d1d' : '#78350f'; // Crimson Royal Red for Admin vs Dark amber wood
    ctx.fillRect(0, 0, 1024, 320);

    ctx.fillStyle = this.isAdminBase ? '#dc2626' : '#92400e'; // Vibrant Red interior for Admin vs Warm wood
    ctx.fillRect(18, 18, 1024 - 36, 320 - 36);

    // Subtle grain lines
    ctx.strokeStyle = this.isAdminBase ? 'rgba(69, 10, 10, 0.45)' : 'rgba(69, 26, 3, 0.4)';
    ctx.lineWidth = 4;
    for (let y = 35; y < 310; y += 40) {
      ctx.beginPath();
      ctx.moveTo(20, y);
      ctx.bezierCurveTo(300, y + 6, 700, y - 6, 1004, y);
      ctx.stroke();
    }

    if (this.isAdminBase) {
      // Draw Royal Golden Crowns in the corners of the Admin Signboard!
      ctx.font = '72px "Arial"';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('👑', 82, 82);
      ctx.fillText('👑', 1024 - 82, 82);
      ctx.fillText('👑', 82, 320 - 72);
      ctx.fillText('👑', 1024 - 82, 320 - 72);
    }

    // If it's NOT player base:
    if (!this.isPlayerBase) {
      const rivalName = (this.baseName && this.baseName.trim() && this.baseName !== 'Tu Base')
        ? this.baseName.trim().toUpperCase()
        : '';

      if (rivalName) {
        // Occupied by rival player
        ctx.strokeStyle = '#38bdf8'; // Cyan border
        ctx.lineWidth = 12;
        ctx.strokeRect(22, 22, 1024 - 44, 320 - 44);

        ctx.fillStyle = '#bae6fd';
        const fontSize = rivalName.length > 15 ? 72 : 92;
        ctx.font = `900 ${fontSize}px "Arial Black", Impact, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.shadowColor = 'rgba(0, 0, 0, 0.95)';
        ctx.shadowBlur = 18;
        ctx.shadowOffsetX = 5;
        ctx.shadowOffsetY = 5;
        ctx.fillText(`BASE DE ${rivalName}`, 512, 132);

        ctx.shadowBlur = 6;
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 38px "Arial Black", Roboto, sans-serif';
        ctx.fillText('★ JUGADOR RIVAL • ¡PUEDES ROBAR SUS BRAINROTS! ★', 512, 245);
      } else {
        // Empty Base (exactly as seen in Image 1)
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.lineWidth = 10;
        ctx.strokeRect(22, 22, 1024 - 44, 320 - 44);

        ctx.fillStyle = '#ffffff';
        ctx.font = '900 100px "Arial Black", Impact, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.shadowColor = 'rgba(0, 0, 0, 0.95)';
        ctx.shadowBlur = 20;
        ctx.shadowOffsetX = 5;
        ctx.shadowOffsetY = 5;
        ctx.fillText('BASE DISPONIBLE', 512, 132);

        ctx.shadowBlur = 6;
        ctx.fillStyle = '#94a3b8';
        ctx.font = 'bold 36px "Arial Black", Roboto, sans-serif';
        ctx.fillText('★ ESPERANDO JUGADOR ★', 512, 245);
      }

      if (this.signTexture) {
        this.signTexture.needsUpdate = true;
      } else {
        this.signTexture = new THREE.CanvasTexture(canvas);
        this.signTexture.minFilter = THREE.LinearFilter;
      }
      return;
    }

    // Header on player base: Displays selected username in the base sign
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 14;
    ctx.strokeRect(22, 22, 1024 - 44, 320 - 44);

    const rawName = (this.baseName || '').trim();
    const displayName = (rawName && rawName !== 'Tu Base') ? rawName.toUpperCase() : 'JUGADOR';
    const mainTitle = `BASE DE ${displayName}`;

    ctx.fillStyle = '#fde047';
    const fontSize = mainTitle.length > 22 ? 64 : mainTitle.length > 16 ? 78 : mainTitle.length > 12 ? 90 : 105;
    ctx.font = `900 ${fontSize}px "Arial Black", Impact, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.95)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetX = 5;
    ctx.shadowOffsetY = 5;
    ctx.fillText(mainTitle, 512, 132);

    // Subtitle: Status & Owner Username
    ctx.shadowBlur = 6;
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = 2;
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 38px "Arial Black", Roboto, sans-serif';
    const ownerText = `★ JUGADOR: ${displayName} • PROPIEDAD PRIVADA ★`;
    ctx.fillText(ownerText, 512, 245);

    if (this.signTexture) {
      this.signTexture.needsUpdate = true;
    } else {
      this.signTexture = new THREE.CanvasTexture(canvas);
      this.signTexture.minFilter = THREE.LinearFilter;
    }
  }

  private buildBase() {
    const floorH = 1.0;
    const halfW = this.BASE_WIDTH / 2;
    const halfL = this.BASE_LENGTH / 2;

    // Materials
    const concreteMat = new THREE.MeshLambertMaterial({ color: 0x94a3b8 }); // Slate light gray (or Red for Admin)
    const darkFrameMat = new THREE.MeshLambertMaterial({ color: 0x0f172a }); // Dark navy frame (or Dark Red for Admin)
    this.themeableSlabMats.push(concreteMat);
    this.themeableFrameMats.push(darkFrameMat);
    const redCarpetMat = new THREE.MeshLambertMaterial({ color: 0xe11d48 }); // Red runner
    const greenMat = new THREE.MeshLambertMaterial({ color: 0x22c55e }); // Neon green pads
    const yellowMat = new THREE.MeshLambertMaterial({ color: 0xeab308 }); // Golden collection pad
    const whiteMat = new THREE.MeshLambertMaterial({ color: 0xf8fafc }); // Brainrot pedestals
    const glassMat = new THREE.MeshLambertMaterial({
      color: 0x93c5fd,
      transparent: true,
      opacity: 0.35,
    });
    const stepMat = new THREE.MeshLambertMaterial({ color: 0x475569 });
    this.themeableSlabMats.push(stepMat);

    // 1. Raised Concrete Slab Foundation
    const slabGeo = new THREE.BoxGeometry(this.BASE_WIDTH, floorH, this.BASE_LENGTH);
    const slab = new THREE.Mesh(slabGeo, concreteMat);
    slab.position.set(0, floorH / 2, 0);
    slab.receiveShadow = true;
    slab.castShadow = true;
    this.group.add(slab);

    // 2. Front Green Welcome Mat (on grass right in front of entrance steps)
    const matBorderGeo = new THREE.BoxGeometry(11.5, 0.1, 5.0);
    const matBorder = new THREE.Mesh(matBorderGeo, darkFrameMat);
    matBorder.position.set(0, 0.05, halfL + 3.0);
    matBorder.receiveShadow = true;
    this.group.add(matBorder);

    const matGreenGeo = new THREE.BoxGeometry(10.2, 0.14, 4.0);
    const matGreen = new THREE.Mesh(matGreenGeo, greenMat);
    matGreen.position.set(0, 0.08, halfL + 3.0);
    matGreen.receiveShadow = true;
    this.group.add(matGreen);
    this.greenMats.push(matGreen);

    // 3. Entrance Steps (2 steps leading up to floorH)
    const step1Geo = new THREE.BoxGeometry(6.5, floorH * 0.45, 1.4);
    const step1 = new THREE.Mesh(step1Geo, stepMat);
    step1.position.set(0, (floorH * 0.45) / 2, halfL + 0.7);
    step1.receiveShadow = true;
    this.group.add(step1);

    const step2Geo = new THREE.BoxGeometry(6.5, floorH * 0.85, 1.4);
    const step2 = new THREE.Mesh(step2Geo, stepMat);
    step2.position.set(0, (floorH * 0.85) / 2, halfL - 0.7);
    step2.receiveShadow = true;
    this.group.add(step2);

    // Steps Red Runner
    const stepRedGeo = new THREE.BoxGeometry(4.8, 0.08, 2.8);
    const stepRed = new THREE.Mesh(stepRedGeo, redCarpetMat);
    stepRed.position.set(0, floorH * 0.85 + 0.04, halfL);
    this.group.add(stepRed);

    // 4. Central Red Carpet (runs down the entire wide interior corridor)
    const carpetLen = this.BASE_LENGTH - 3.5;
    const carpetGeo = new THREE.BoxGeometry(9.5, 0.08, carpetLen);
    const carpet = new THREE.Mesh(carpetGeo, redCarpetMat);
    carpet.position.set(0, floorH + 0.04, -0.8);
    carpet.receiveShadow = true;
    this.group.add(carpet);

    // 5. Red carpet ends cleanly at the back security lock console
    // (Detailed lock console built in buildYellowLockButton)

    // 6. Left and Right Stepped Wings with Pedestals & Green Buy Pads
    // User request: "Las bases que sean mucho mas largas y separa mas los pedrestales de la base."
    const pedestalSpacing = 10.6;
    const startZ = halfL - 5.6;
    const pRimMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    this.themeableAccentMats.push(pRimMat);

    for (let i = 0; i < 5; i++) {
      const pZ = startZ - i * pedestalSpacing;

      // --- LEFT WING (Negative X) ---
      // Pedestal Base (black frame)
      const pFrameGeo = new THREE.BoxGeometry(4.0, 0.45, 3.2);
      const pLeftFrame = new THREE.Mesh(pFrameGeo, darkFrameMat);
      pLeftFrame.position.set(-halfW + 6.0, floorH + 0.22, pZ);
      pLeftFrame.castShadow = true;
      pLeftFrame.receiveShadow = true;
      this.group.add(pLeftFrame);

      // Glowing underglow trim around pedestal
      const pRimGeo = new THREE.BoxGeometry(4.1, 0.08, 3.3);
      const pLeftRim = new THREE.Mesh(pRimGeo, pRimMat);
      pLeftRim.position.set(-halfW + 6.0, floorH + 0.06, pZ);
      this.group.add(pLeftRim);

      // White plate on pedestal
      const pPlateGeo = new THREE.BoxGeometry(3.2, 0.15, 2.4);
      const pLeftPlate = new THREE.Mesh(pPlateGeo, whiteMat);
      pLeftPlate.position.set(-halfW + 6.0, floorH + 0.48, pZ);
      pLeftPlate.receiveShadow = true;
      this.group.add(pLeftPlate);

      // Brass front plaque facing the central corridor (+X direction)
      const plaqueGeo = new THREE.BoxGeometry(0.08, 0.22, 1.6);
      const plaqueMat = new THREE.MeshLambertMaterial({ color: 0xfbbf24 });
      const pLeftPlaque = new THREE.Mesh(plaqueGeo, plaqueMat);
      pLeftPlaque.position.set(-halfW + 8.04, floorH + 0.24, pZ);
      this.group.add(pLeftPlaque);

      // Mini corner spotlights pointing up at pedestal
      const spotMat = new THREE.MeshLambertMaterial({ color: 0x475569 });
      const spotGlowMat = new THREE.MeshBasicMaterial({ color: 0xfffbeb });
      const spotGeo = new THREE.CylinderGeometry(0.1, 0.12, 0.2, 8);
      [[-1.4, -1.1], [-1.4, 1.1], [1.4, -1.1], [1.4, 1.1]].forEach(([ox, oz]) => {
        const spot = new THREE.Mesh(spotGeo, spotMat);
        spot.position.set(-halfW + 6.0 + ox, floorH + 0.48, pZ + oz);
        this.group.add(spot);
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), spotGlowMat);
        bulb.position.set(-halfW + 6.0 + ox, floorH + 0.58, pZ + oz);
        this.group.add(bulb);
      });

      this.pedestalPositions.push(new THREE.Vector3(-halfW + 6.0, floorH + 0.55, pZ));

      // BIG Green Square Cash Pad beside left pedestal (towards center red carpet)
      const greenLeft = this.createGreenCashPad(-halfW + 10.6, floorH + 0.08, pZ, Math.PI / 2);
      this.group.add(greenLeft);

      // --- RIGHT WING (Positive X) ---
      // Pedestal Base (black frame)
      const pRightFrame = new THREE.Mesh(pFrameGeo, darkFrameMat);
      pRightFrame.position.set(halfW - 6.0, floorH + 0.22, pZ);
      pRightFrame.castShadow = true;
      pRightFrame.receiveShadow = true;
      this.group.add(pRightFrame);

      // Glowing underglow trim around right pedestal
      const pRightRim = new THREE.Mesh(pRimGeo, pRimMat);
      pRightRim.position.set(halfW - 6.0, floorH + 0.06, pZ);
      this.group.add(pRightRim);

      // White plate on pedestal
      const pRightPlate = new THREE.Mesh(pPlateGeo, whiteMat);
      pRightPlate.position.set(halfW - 6.0, floorH + 0.48, pZ);
      pRightPlate.receiveShadow = true;
      this.group.add(pRightPlate);

      // Brass front plaque facing central corridor (-X direction)
      const pRightPlaque = new THREE.Mesh(plaqueGeo, plaqueMat);
      pRightPlaque.position.set(halfW - 8.04, floorH + 0.24, pZ);
      this.group.add(pRightPlaque);

      // Mini corner spotlights
      [[-1.4, -1.1], [-1.4, 1.1], [1.4, -1.1], [1.4, 1.1]].forEach(([ox, oz]) => {
        const spot = new THREE.Mesh(spotGeo, spotMat);
        spot.position.set(halfW - 6.0 + ox, floorH + 0.48, pZ + oz);
        this.group.add(spot);
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), spotGlowMat);
        bulb.position.set(halfW - 6.0 + ox, floorH + 0.58, pZ + oz);
        this.group.add(bulb);
      });

      this.pedestalPositions.push(new THREE.Vector3(halfW - 6.0, floorH + 0.55, pZ));

      // BIG Green Square Cash Pad beside right pedestal (towards center red carpet)
      const greenRight = this.createGreenCashPad(halfW - 10.6, floorH + 0.08, pZ, -Math.PI / 2);
      this.group.add(greenRight);
    }

    // 7. Corner Pillars & Framework (TALL and imposing, reaches high above players)
    const pillarSize = 2.4;
    const pillarH = this.BASE_HEIGHT;
    const pillarGeo = new THREE.BoxGeometry(pillarSize, pillarH, pillarSize);

    // 4 Corner Pillars
    const corners = [
      [-halfW + pillarSize / 2, -halfL + pillarSize / 2],
      [halfW - pillarSize / 2, -halfL + pillarSize / 2],
      [-halfW + pillarSize / 2, halfL - pillarSize / 2],
      [halfW - pillarSize / 2, halfL - pillarSize / 2],
    ];

    corners.forEach(([cx, cz]) => {
      const pillar = new THREE.Mesh(pillarGeo, darkFrameMat);
      pillar.position.set(cx, pillarH / 2, cz);
      pillar.castShadow = true;
      pillar.receiveShadow = true;
      this.group.add(pillar);
    });

    // Outer concrete side columns (flanking front entrance)
    const colGeo = new THREE.BoxGeometry(4.5, pillarH, 3.0);
    const leftCol = new THREE.Mesh(colGeo, concreteMat);
    leftCol.position.set(-halfW + 2.25, pillarH / 2, halfL - 1.5);
    leftCol.castShadow = true;
    this.group.add(leftCol);

    const rightCol = new THREE.Mesh(colGeo, concreteMat);
    rightCol.position.set(halfW - 2.25, pillarH / 2, halfL - 1.5);
    rightCol.castShadow = true;
    this.group.add(rightCol);

    // 8. Glass Windows with Thick Dark Frames (Left, Right, Back)
    const windowH = pillarH * 0.65;
    const windowY = floorH + windowH / 2 + 0.8;

    // Left Wall Glass & Frame
    const sideGlassGeo = new THREE.BoxGeometry(0.2, windowH, this.BASE_LENGTH - 5);
    const leftGlass = new THREE.Mesh(sideGlassGeo, glassMat);
    leftGlass.position.set(-halfW + 0.4, windowY, 0);
    this.group.add(leftGlass);

    const sideFrameGeo = new THREE.BoxGeometry(1.0, 0.9, this.BASE_LENGTH - 4.8);
    const leftFrameTop = new THREE.Mesh(sideFrameGeo, darkFrameMat);
    leftFrameTop.position.set(-halfW + 0.4, windowY + windowH / 2 + 0.45, 0);
    this.group.add(leftFrameTop);

    const leftFrameBot = new THREE.Mesh(sideFrameGeo, darkFrameMat);
    leftFrameBot.position.set(-halfW + 0.4, windowY - windowH / 2 - 0.45, 0);
    this.group.add(leftFrameBot);

    // Right Wall Glass & Frame
    const rightGlass = new THREE.Mesh(sideGlassGeo, glassMat);
    rightGlass.position.set(halfW - 0.4, windowY, 0);
    this.group.add(rightGlass);

    const rightFrameTop = new THREE.Mesh(sideFrameGeo, darkFrameMat);
    rightFrameTop.position.set(halfW - 0.4, windowY + windowH / 2 + 0.45, 0);
    this.group.add(rightFrameTop);

    const rightFrameBot = new THREE.Mesh(sideFrameGeo, darkFrameMat);
    rightFrameBot.position.set(halfW - 0.4, windowY - windowH / 2 - 0.45, 0);
    this.group.add(rightFrameBot);

    // Back Wall Glass & Frame
    const backGlassGeo = new THREE.BoxGeometry(this.BASE_WIDTH - 5, windowH, 0.2);
    const backGlass = new THREE.Mesh(backGlassGeo, glassMat);
    backGlass.position.set(0, windowY, -halfL + 0.4);
    this.group.add(backGlass);

    const backFrameGeo = new THREE.BoxGeometry(this.BASE_WIDTH - 4.8, 0.9, 1.0);
    const backFrameTop = new THREE.Mesh(backFrameGeo, darkFrameMat);
    backFrameTop.position.set(0, windowY + windowH / 2 + 0.45, -halfL + 0.4);
    this.group.add(backFrameTop);

    const backFrameBot = new THREE.Mesh(backFrameGeo, darkFrameMat);
    backFrameBot.position.set(0, windowY - windowH / 2 - 0.45, -halfL + 0.4);
    this.group.add(backFrameBot);

    // 9. Roof & Ceiling Structure
    const roofGeo = new THREE.BoxGeometry(this.BASE_WIDTH + 1.8, 1.2, this.BASE_LENGTH + 1.8);
    const roof = new THREE.Mesh(roofGeo, concreteMat);
    roof.position.set(0, pillarH + 0.6, 0);
    roof.castShadow = true;
    roof.receiveShadow = true;
    this.group.add(roof);
    this.floor1Roof = roof; // Save a reference so we can hide it during rebirth

    // 10. The Big Brown Wooden Overhead Signboard (With TU BASE on player's base)
    const signW = 23.0;
    const signH = 6.2;
    const signThick = 1.0;

    const signBoxGeo = new THREE.BoxGeometry(signW, signH, signThick);

    this.updateSignTexture();

    const woodDarkMat = new THREE.MeshLambertMaterial({ color: 0x5a2d0c });
    const signFrontMat = new THREE.MeshLambertMaterial({ map: this.signTexture });

    const signMats = [
      woodDarkMat, // right
      woodDarkMat, // left
      woodDarkMat, // top
      woodDarkMat, // bottom
      signFrontMat, // FRONT facing +Z
      woodDarkMat, // back
    ];

    this.signMesh = new THREE.Mesh(signBoxGeo, signMats);
    this.signMesh.position.set(0, pillarH - 1.2, halfL + signThick / 2);
    this.signMesh.castShadow = true;
    this.group.add(this.signMesh);

    // Wooden sign mounting beams
    const beamGeo = new THREE.BoxGeometry(1.0, 2.5, 1.0);
    const beamMat = new THREE.MeshLambertMaterial({ color: 0x3f1d0b });

    const beamL = new THREE.Mesh(beamGeo, beamMat);
    beamL.position.set(-signW / 2 + 2.5, pillarH + 1.1, halfL);
    this.group.add(beamL);

    const beamR = new THREE.Mesh(beamGeo, beamMat);
    beamR.position.set(signW / 2 - 2.5, pillarH + 1.1, halfL);
    this.group.add(beamR);
  }

  // Build Royal Red & Golden Crowns Decoration for the Admin Base!
  // User request: "despues,añade que el color de la base del admin sea color rojo con tematica de coronas"
  private buildAdminCrownsDecor() {
    this.adminCrownsGroup.clear();
    const halfW = this.BASE_WIDTH / 2;
    const halfL = this.BASE_LENGTH / 2;
    const pillarH = this.BASE_HEIGHT;

    const royalGoldMat = new THREE.MeshLambertMaterial({ color: 0xfacc15, emissive: 0x713f12 });
    const brightGoldMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    const rubyGemMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const crimsonVelvetMat = new THREE.MeshLambertMaterial({ color: 0xdc2626 });

    // Helper to build a 3D Royal Golden Crown with Ruby Gems & Spikes
    const createRoyalCrown = (scale: number = 1.0): THREE.Group => {
      const crown = new THREE.Group();

      // Golden circlet base
      const baseRing = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.1, 0.48, 12), royalGoldMat);
      baseRing.position.y = 0.24;
      crown.add(baseRing);

      // Inner red royal velvet cushion cap
      const velvet = new THREE.Mesh(new THREE.SphereGeometry(1.05, 12, 10), crimsonVelvetMat);
      velvet.scale.set(1, 0.55, 1);
      velvet.position.y = 0.35;
      crown.add(velvet);

      // 8 Crown Spikes with Golden Orbs & Ruby Gems around the circlet
      const numSpikes = 8;
      for (let i = 0; i < numSpikes; i++) {
        const angle = (i / numSpikes) * Math.PI * 2;
        const r = 1.15;
        const sx = Math.cos(angle) * r;
        const sz = Math.sin(angle) * r;

        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.75, 5), royalGoldMat);
        spike.position.set(sx, 0.78, sz);
        crown.add(spike);

        const tipOrb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), brightGoldMat);
        tipOrb.position.set(sx, 1.18, sz);
        crown.add(tipOrb);

        // Glowing Ruby Gem on the outer band
        const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), rubyGemMat);
        gem.position.set(Math.cos(angle) * 1.24, 0.25, Math.sin(angle) * 1.24);
        crown.add(gem);
      }

      crown.scale.set(scale, scale, scale);
      return crown;
    };

    // 1. Colossal Sovereign Crown atop the Front Overhead Signboard!
    const centerSignCrown = createRoyalCrown(1.85);
    centerSignCrown.position.set(0, pillarH + 2.1, halfL + 0.5);
    this.adminCrownsGroup.add(centerSignCrown);

    // 2. Two Flanking Royal Crowns on the Front Entrance Columns
    const leftGateCrown = createRoyalCrown(1.15);
    leftGateCrown.position.set(-halfW + 2.25, pillarH + 1.2, halfL - 1.5);
    this.adminCrownsGroup.add(leftGateCrown);

    const rightGateCrown = createRoyalCrown(1.15);
    rightGateCrown.position.set(halfW - 2.25, pillarH + 1.2, halfL - 1.5);
    this.adminCrownsGroup.add(rightGateCrown);

    // 3. Four Corner Pillar Roof Crowns
    const cornerOffsets = [
      [-halfW + 1.2, -halfL + 1.2],
      [halfW - 1.2, -halfL + 1.2],
      [-halfW + 1.2, halfL - 1.2],
      [halfW - 1.2, halfL - 1.2],
    ];
    cornerOffsets.forEach(([cx, cz]) => {
      const cornerCrown = createRoyalCrown(1.05);
      cornerCrown.position.set(cx, pillarH + 1.2, cz);
      this.adminCrownsGroup.add(cornerCrown);
    });

    // 4. Red & Gold Royal Roof Trim Border
    const roofTrim = new THREE.Mesh(
      new THREE.BoxGeometry(this.BASE_WIDTH + 2.2, 0.45, this.BASE_LENGTH + 2.2),
      royalGoldMat
    );
    roofTrim.position.set(0, pillarH + 1.25, 0);
    this.adminCrownsGroup.add(roofTrim);

    // 5. Golden Carpet Side Borders along the Central Red Runner
    const carpetBorderGeo = new THREE.BoxGeometry(0.45, 0.1, this.BASE_LENGTH - 3.5);
    const carpetBorderL = new THREE.Mesh(carpetBorderGeo, royalGoldMat);
    carpetBorderL.position.set(-4.85, 1.05, -0.8);
    this.adminCrownsGroup.add(carpetBorderL);

    const carpetBorderR = new THREE.Mesh(carpetBorderGeo, royalGoldMat);
    carpetBorderR.position.set(4.85, 1.05, -0.8);
    this.adminCrownsGroup.add(carpetBorderR);

    this.adminCrownsGroup.visible = this.isAdminBase;
  }

  public addBrainrotToPedestal(
    input: BrainrotData | { id?: string; name: string; incomePerSec?: number; price?: number; customDrop?: BrainrotType; mutation?: BrainrotMutation }
  ): boolean {
    const index = this.brainrotsOnDisplay.length;
    if (index >= this.pedestalPositions.length) {
      return false; // all pedestals filled
    }

    let type: BrainrotType = 'coconut';
    if (input.id && input.id in BRAINROT_TYPES) {
      type = input.id as BrainrotType;
    } else if (input.name === 'Lucky Block') {
      type = 'lucky_block';
    } else if (input.name === 'Tralalero Tralala') {
      type = 'tralalero_tralala';
    } else if (input.name === 'Cocofanto Elefanto') {
      type = 'cocofanto_elefanto';
    } else if (input.name === 'La Vacca Saturno Saturnita' || input.name?.includes('Saturno')) {
      type = 'la_vaca_saturno';
    } else if (input.name === 'Fishini Mechinini') {
      type = 'fishini_mechinini';
    } else if (input.name === '67') {
      type = 'six_seven';
    } else if (input.name === 'Boneca Ambalabu' || input.name?.toLowerCase().includes('boneca')) {
      type = 'boneca_ambalabu';
    } else if (input.name === 'La Esok Sekolah' || input.name?.toLowerCase().includes('esok')) {
      type = 'la_esok_sekolah';
    } else if (input.name === 'Jetzilla' || input.name?.toLowerCase().includes('jetzilla')) {
      type = 'jetzilla';
    } else if (input.name === 'El Toro Pistoloro' || input.name?.toLowerCase().includes('toro')) {
      type = 'el_toro_pistoloro';
    } else if (input.name === 'Wreckzilla' || input.name?.toLowerCase().includes('wreckzilla')) {
      type = 'wreckzilla';
    } else if (input.name === 'Vulkarion' || input.name?.toLowerCase().includes('vulkarion')) {
      type = 'vulkarion';
    } else if (input.name === 'Strawberry Elephant' || input.name?.toLowerCase().includes('strawberry') || input.name?.toLowerCase().includes('elefant')) {
      type = 'strawberry_elephant';
    } else if (input.name === 'La Grande Combinacion' || input.name?.toLowerCase().includes('grande')) {
      type = 'la_grande_combinacion';
    } else if (input.name === 'Din Gori Gorgoni' || input.name?.toLowerCase().includes('din gori')) {
      type = 'din_gori_gorgoni';
    } else if (input.name === 'Timer Octopusi' || input.name?.toLowerCase().includes('octopusi') || input.name?.toLowerCase().includes('timer octo')) {
      type = 'timer_octopusi';
    } else if (input.name === 'Super Cannone' || input.name?.toLowerCase().includes('super cannone') || input.name?.toLowerCase().includes('cannone')) {
      type = 'super_cannone';
    }

    const proto = BRAINROT_TYPES[type];
    const name = proto?.name || input.name || 'Brainrot';
    let income = proto ? proto.incomePerSec : (input.incomePerSec ?? 1);
    // Apply wave mutation income boost (Ola normal +5%, zombie +7.4%, galactica +8.2%)
    if (input.mutation?.boostPercent) {
      income = Math.max(1, Math.round(income * (1 + input.mutation.boostPercent / 100)));
    }
    const cost = proto ? proto.price : (input.price ?? 50);
    const rarity = proto ? proto.rarity : 'Común';

    const pos = this.pedestalPositions[index];
    const itemGroup = new THREE.Group();
    itemGroup.position.copy(pos);
    // Face forward looking directly across at player in the aisle and toward opposite wall (straight, not sideways!)
    itemGroup.rotation.y = pos.x < 0 ? Math.PI / 2 : -Math.PI / 2;

    // Initial scale starts small for spawn pop animation
    itemGroup.scale.set(0.05, 0.05, 0.05);

    const innerModel = new THREE.Group();
    itemGroup.add(innerModel);

    let modelNodes: BrainrotModelNodes | undefined;
    let number6: THREE.Group | undefined;
    let number7: THREE.Group | undefined;
    let rightArm: THREE.Group | undefined;
    let leftArm: THREE.Group | undefined;
    let coconutLeaves: THREE.Group | undefined;
    const isLuckyBlock =
      type === 'lucky_block' ||
      type === 'lucky_block_mythic' ||
      type === 'lucky_block_secret' ||
      type === 'lucky_block_eternal' ||
      type === 'lucky_block_admin';

    if (type === 'lucky_block') {
      modelNodes = buildLuckyBlockModel('default');
      innerModel.add(modelNodes.mainGroup);
    } else if (type === 'lucky_block_mythic') {
      modelNodes = buildLuckyBlockModel('mythic');
      innerModel.add(modelNodes.mainGroup);
    } else if (type === 'lucky_block_secret') {
      modelNodes = buildLuckyBlockModel('secret');
      innerModel.add(modelNodes.mainGroup);
    } else if (type === 'lucky_block_eternal') {
      modelNodes = buildLuckyBlockModel('eternal');
      innerModel.add(modelNodes.mainGroup);
    } else if (type === 'lucky_block_admin') {
      modelNodes = buildLuckyBlockModel('admin');
      innerModel.add(modelNodes.mainGroup);
    } else if (type === 'gigalitraktros_spidodobos') {
      modelNodes = buildGigalitraktrosSpidodobosModel();
      innerModel.add(modelNodes.mainGroup);
    } else if (type === 'canneloni_dragoni') {
      modelNodes = buildCanneloniDragoniModel();
      innerModel.add(modelNodes.mainGroup);
    } else if (type === 'sunculus_ferris') {
      modelNodes = buildSunculusFerrisModel();
      innerModel.add(modelNodes.mainGroup);
    } else if (type === 'diggoblock') {
      modelNodes = buildDiggoBlockModel();
      innerModel.add(modelNodes.mainGroup);
    } else if (type === 'tractoro_dinosauro') {
      modelNodes = buildTractoroDinosauroModel();
      innerModel.add(modelNodes.mainGroup);
    } else if (type === 'la_superior_combinacion') {
      modelNodes = buildLaSuperiorCombinacionModel();
      innerModel.add(modelNodes.mainGroup);
    } else if (type === 'job_job_job_sahur') {
      modelNodes = buildJobJobJobSahurModel();
      innerModel.add(modelNodes.mainGroup);
    } else if (type === 'orcalero_orcala') {
      modelNodes = buildOrcaleroOrcalaModel();
      innerModel.add(modelNodes.mainGroup);
    } else if (type === 'tiramisubmarini') {
      modelNodes = buildTiramisubmariniModel();
      innerModel.add(modelNodes.mainGroup);
    } else if (type === 'bearini_guardini') {
      modelNodes = buildBeariniGuardiniModel();
      innerModel.add(modelNodes.mainGroup);
    } else if (type === 'hot_hotspot') {
      modelNodes = buildHotHotspotModel();
      innerModel.add(modelNodes.mainGroup);
    } else if (type === 'los_gigalitraktros') {
      modelNodes = buildLosGigalitraktrosModel();
      innerModel.add(modelNodes.mainGroup);
    } else if (type === 'los_tractoritos') {
      modelNodes = buildLosTractoritosModel();
      innerModel.add(modelNodes.mainGroup);
    } else if (type === 'liri_liri_larila') {
      modelNodes = buildLiriliLarilaModel();
      innerModel.add(modelNodes.mainGroup);
    } else if (type === 'pipi_kiw') {
      modelNodes = buildPipiKiwModel();
      innerModel.add(modelNodes.mainGroup);
    } else if (type === 'capuchino_asasino') {
      modelNodes = buildCapuchinoAssassinoModel();
      innerModel.add(modelNodes.mainGroup);
    } else if (type === 'ballerina_capuchina') {
      modelNodes = buildBallerinaCapuchinaModel();
      innerModel.add(modelNodes.mainGroup);
    } else if (type === 'mastodontico_telepidione') {
      modelNodes = buildMastodonticoTelepiedoneModel();
      innerModel.add(modelNodes.mainGroup);
    } else if (type === 'agarrini_la_palini') {
      modelNodes = buildAgarriniLaPaliniModel();
      innerModel.add(modelNodes.mainGroup);
    } else if (type === 'le_abrancinni_patatas') {
      modelNodes = buildLeAbrancinniPatatasModel();
      innerModel.add(modelNodes.mainGroup);
    } else if (type === 'tralalero_tralala') {
      modelNodes = buildTralaleroTralalaModel();
      innerModel.add(modelNodes.mainGroup);
    } else if (type === 'cocofanto_elefanto') {
      modelNodes = buildCocofantoElefantoModel();
      innerModel.add(modelNodes.mainGroup);
    } else if (type === 'la_vaca_saturno') {
      modelNodes = buildLaVacaSaturnoModel();
      innerModel.add(modelNodes.mainGroup);
    } else if (type === 'boneca_ambalabu') {
      modelNodes = buildBonecaAmbalabuModel();
      innerModel.add(modelNodes.mainGroup);
    } else if (type === 'la_esok_sekolah') {
      modelNodes = buildLaEsokSekolahModel();
      innerModel.add(modelNodes.mainGroup);
    } else if (type === 'tim_chesse') {
      modelNodes = buildTimChesseModel();
      innerModel.add(modelNodes.mainGroup);
    } else if (type === 'noobinini_pizzanini') {
      modelNodes = buildNoobininiPizzaniniModel();
      innerModel.add(modelNodes.mainGroup);
    } else if (type === 'fluriflura') {
      modelNodes = buildFlurifluraModel();
      innerModel.add(modelNodes.mainGroup);
    } else if (type === 'talpa_di_fero') {
      modelNodes = buildTalpaDiFeroModel();
      innerModel.add(modelNodes.mainGroup);
    } else if (type === 'svinina_bombardino') {
      modelNodes = buildSvininaBombardinoModel();
      innerModel.add(modelNodes.mainGroup);
    } else if (type === 'fishini_mechinini') {
      modelNodes = buildFishiniMechininiModel();
      innerModel.add(modelNodes.mainGroup);
    } else if (type === 'coconut') {
      modelNodes = buildCoconutModel();
      innerModel.add(modelNodes.mainGroup);
    } else if (type === 'tirilikalika_tirilikalika') {
      modelNodes = buildTirilikalikaModel();
      innerModel.add(modelNodes.mainGroup);
    } else if (type === 'rhino_tosterino') {
      modelNodes = buildRhinoTosterinoModel();
      innerModel.add(modelNodes.mainGroup);
    } else if (type === 'frigo_camelo') {
      modelNodes = buildFrigoCameloModel();
      innerModel.add(modelNodes.mainGroup);
    } else if (type === 'antonioo') {
      modelNodes = buildAntoniooModel();
      innerModel.add(modelNodes.mainGroup);
    } else if (type === 'garbagzilla') {
      modelNodes = buildGarbagzillaModel(true); // Always robot mode on the pedestal!
      innerModel.add(modelNodes.mainGroup);
    } else if (type === 'jetzilla') {
      modelNodes = buildJetzillaModel(true); // Always full robot mode on the pedestal!
      innerModel.add(modelNodes.mainGroup);
    } else if (type === 'el_toro_pistoloro') {
      modelNodes = buildElToroPistoloroModel(true);
      innerModel.add(modelNodes.mainGroup);
    } else if (type === 'wreckzilla') {
      innerModel.scale.set(2.4, 2.4, 2.4);
      modelNodes = buildWreckzillaModel(true);
      innerModel.add(modelNodes.mainGroup);
    } else if (type === 'vulkarion') {
      innerModel.scale.set(2.4, 2.4, 2.4);
      modelNodes = buildVulkarionModel(true);
      innerModel.add(modelNodes.mainGroup);
    } else if (type === 'strawberry_elephant') {
      innerModel.scale.set(2.4, 2.4, 2.4);
      modelNodes = buildStrawberryElephantModel(true);
      innerModel.add(modelNodes.mainGroup);
    } else if (type === 'la_grande_combinacion') {
      innerModel.scale.set(2.4, 2.4, 2.4);
      modelNodes = buildLaGrandeCombinacionModel(true);
      innerModel.add(modelNodes.mainGroup);
    } else if (type === 'il_chancle_di_mama') {
      innerModel.scale.set(1.4, 1.4, 1.4);
      modelNodes = buildIlChancleDiMamaModel();
      innerModel.add(modelNodes.mainGroup);
    } else if (type === 'las_vacas_saturno_saturnitas') {
      innerModel.scale.set(1.2, 1.2, 1.2);
      modelNodes = buildLasVacasSaturnoSaturnitasModel();
      innerModel.add(modelNodes.mainGroup);
    } else if (type === 'blabla_car') {
      innerModel.scale.set(1.1, 1.1, 1.1);
      modelNodes = buildBlablaCarModel(true);
      innerModel.add(modelNodes.mainGroup);
    } else if (type === 'la_correa_di_papa') {
      innerModel.scale.set(1.3, 1.3, 1.3);
      modelNodes = buildLaCorreaDiPapaModel(true);
      innerModel.add(modelNodes.mainGroup);
    } else if (type === 'rodelo_dona') {
      innerModel.scale.set(1.2, 1.2, 1.2);
      modelNodes = buildRodeloDonaModel(true);
      innerModel.add(modelNodes.mainGroup);
    } else if (type === 'el_castigo_combinacion') {
      innerModel.scale.set(1.2, 1.2, 1.2);
      modelNodes = buildElCastigoCombinacionModel(true);
      innerModel.add(modelNodes.mainGroup);
    } else if (type === 'toc_toc_sahur') {
      innerModel.scale.set(1.1, 1.1, 1.1);
      modelNodes = buildTocTocSahurModel(true);
      innerModel.add(modelNodes.mainGroup);
    } else if (type === 'din_gori_gorgoni') {
      innerModel.scale.set(2.4, 2.4, 2.4);
      modelNodes = buildDinGoriGorgoniModel(true);
      innerModel.add(modelNodes.mainGroup);
    } else if (type === 'timer_octopusi') {
      innerModel.scale.set(2.4, 2.4, 2.4);
      modelNodes = buildTimerOctopusiModel(true);
      innerModel.add(modelNodes.mainGroup);
    } else if (type === 'super_cannone') {
      innerModel.scale.set(2.4, 2.4, 2.4);
      modelNodes = buildSuperCannoneModel(true);
      innerModel.add(modelNodes.mainGroup);
    } else if (type === 'six_seven') {
      // Create life-sized "67" trophy (scaled up to match player size)
      const cyanMat = new THREE.MeshLambertMaterial({ color: 0x38bdf8 });
      const darkCyanMat = new THREE.MeshLambertMaterial({ color: 0x0284c7 });
      const whiteMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
      const blackMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });
      const shoeMat = new THREE.MeshLambertMaterial({ color: 0xe2e8f0 });
      const soleMat = new THREE.MeshLambertMaterial({ color: 0xffffff });

      const trophyScale = 0.52; // Scaled to match player and other brainrots proportionally
      const sGroup = new THREE.Group();
      sGroup.scale.set(trophyScale, trophyScale, trophyScale);
      sGroup.position.y = 0.2;
      innerModel.add(sGroup);

      // Number 6
      number6 = new THREE.Group();
      number6.position.set(-0.85, 1.6, 0);

      const lBottom = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.35, 0.5), cyanMat);
      lBottom.position.set(0, -0.6, 0);
      number6.add(lBottom);
      const lLeft = new THREE.Mesh(new THREE.BoxGeometry(0.38, 1.1, 0.5), cyanMat);
      lLeft.position.set(-0.55, 0, 0);
      number6.add(lLeft);
      const lRight = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.7, 0.5), cyanMat);
      lRight.position.set(0.55, -0.25, 0);
      number6.add(lRight);
      const lMid = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.35, 0.5), cyanMat);
      lMid.position.set(0, 0.1, 0);
      number6.add(lMid);
      const lTop = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.7, 0.5), cyanMat);
      lTop.position.set(-0.55, 0.6, 0);
      number6.add(lTop);
      const lBar = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.35, 0.5), cyanMat);
      lBar.position.set(-0.15, 0.9, 0);
      number6.add(lBar);

      // Eye on 6
      const eye6 = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 12), whiteMat);
      eye6.scale.set(1, 1.2, 0.4);
      eye6.position.set(-0.1, 0.5, 0.32);
      number6.add(eye6);
      const pupil6 = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), blackMat);
      pupil6.scale.set(1, 1.2, 0.4);
      pupil6.position.set(-0.06, 0.5, 0.44);
      number6.add(pupil6);
      sGroup.add(number6);

      // Number 7
      number7 = new THREE.Group();
      number7.position.set(0.85, 1.6, 0);

      const top7 = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.38, 0.5), cyanMat);
      top7.position.set(0.1, 0.9, 0);
      number7.add(top7);
      const stem7 = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.5, 0.5), cyanMat);
      stem7.position.set(-0.05, 0.05, 0);
      stem7.rotation.z = -0.22;
      number7.add(stem7);

      const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.35, 0.45), darkCyanMat);
      bridge.position.set(-0.55, 0.1, 0);
      number7.add(bridge);

      // Eye on 7
      const eye7 = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 12), whiteMat);
      eye7.scale.set(1, 1.2, 0.4);
      eye7.position.set(0.3, 0.65, 0.32);
      number7.add(eye7);
      const pupil7 = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), blackMat);
      pupil7.scale.set(1, 1.2, 0.4);
      pupil7.position.set(0.32, 0.65, 0.44);
      number7.add(pupil7);
      sGroup.add(number7);

      // Arms
      rightArm = new THREE.Group();
      rightArm.position.set(1.65, 1.9, 0);
      const rUp = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.7, 0.3), cyanMat);
      rUp.position.set(0.15, -0.25, 0);
      rUp.rotation.z = -0.4;
      rightArm.add(rUp);
      const rHand = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 0.22), whiteMat);
      rHand.position.set(0.4, -0.65, 0.1);
      rightArm.add(rHand);
      sGroup.add(rightArm);

      leftArm = new THREE.Group();
      leftArm.position.set(-1.65, 1.9, 0);
      const lUp = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.7, 0.3), cyanMat);
      lUp.position.set(-0.15, -0.25, 0);
      lUp.rotation.z = 0.4;
      leftArm.add(lUp);
      const lHand = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 0.22), whiteMat);
      lHand.position.set(-0.4, -0.65, 0.1);
      leftArm.add(lHand);
      sGroup.add(leftArm);

      // Legs & Shoes
      const legGeo = new THREE.BoxGeometry(0.35, 0.9, 0.35);
      const legL = new THREE.Mesh(legGeo, cyanMat);
      legL.position.set(-0.65, 0.5, 0);
      sGroup.add(legL);
      const shoeL = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.3, 0.7), shoeMat);
      shoeL.position.set(-0.65, 0.15, 0.12);
      sGroup.add(shoeL);
      const soleL = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.08, 0.74), soleMat);
      soleL.position.set(-0.65, 0.04, 0.12);
      sGroup.add(soleL);

      const legR = new THREE.Mesh(legGeo, cyanMat);
      legR.position.set(0.65, 0.5, 0);
      sGroup.add(legR);
      const shoeR = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.3, 0.7), shoeMat);
      shoeR.position.set(0.65, 0.15, 0.12);
      sGroup.add(shoeR);
      const soleR = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.08, 0.74), soleMat);
      soleR.position.set(0.65, 0.04, 0.12);
      sGroup.add(soleR);
    } else if (type === 'fishini_mechinini') {
      // Fishini Mechinini on pedestal
      const mGroup = new THREE.Group();
      mGroup.scale.set(1.5, 1.5, 1.5);
      mGroup.position.y = 0.35;
      innerModel.add(mGroup);

      const limeMat = new THREE.MeshLambertMaterial({ color: 0x4ade80 });
      const purpleMat = new THREE.MeshLambertMaterial({ color: 0xa855f7 });
      const yellowMat = new THREE.MeshLambertMaterial({ color: 0xfacc15 });
      const suitMat = new THREE.MeshLambertMaterial({ color: 0x2563eb });
      const skinMat = new THREE.MeshLambertMaterial({ color: 0xfde047 });
      const blackMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });

      // Torso
      const chest = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.0, 1.2), limeMat);
      chest.position.set(0, 1.2, 0);
      mGroup.add(chest);

      // Arc-reactor power core on chest (cyan glow)
      const reactorGeo = new THREE.CylinderGeometry(0.25, 0.25, 0.1, 16);
      const reactorMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
      const reactor = new THREE.Mesh(reactorGeo, reactorMat);
      reactor.rotation.x = Math.PI / 2;
      reactor.position.set(0, 1.2, 0.62);
      mGroup.add(reactor);

      // Dual shoulder rocket pods / pauldrons
      const pPodGeo = new THREE.BoxGeometry(0.55, 0.35, 0.55);
      const pPodL = new THREE.Mesh(pPodGeo, purpleMat);
      pPodL.position.set(-1.15, 1.85, 0);
      mGroup.add(pPodL);
      const pPodR = new THREE.Mesh(pPodGeo, purpleMat);
      pPodR.position.set(1.15, 1.85, 0);
      mGroup.add(pPodR);

      // Backpack jet thrusters with glowing nozzles
      const jetMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });
      const nozzleMat = new THREE.MeshBasicMaterial({ color: 0x06b6d4 });
      const jetL = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.8, 12), jetMat);
      jetL.position.set(-0.45, 1.25, -0.65);
      mGroup.add(jetL);
      const nL = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.15, 12), nozzleMat);
      nL.position.set(-0.45, 0.8, -0.65);
      mGroup.add(nL);

      const jetR = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.8, 12), jetMat);
      jetR.position.set(0.45, 1.25, -0.65);
      mGroup.add(jetR);
      const nR = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.15, 12), nozzleMat);
      nR.position.set(0.45, 0.8, -0.65);
      mGroup.add(nR);

      const collar = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.2, 1.1), purpleMat);
      collar.position.set(0, 1.75, 0);
      mGroup.add(collar);

      // Glass Dome
      const domeMat = new THREE.MeshLambertMaterial({ color: 0xcffafe, transparent: true, opacity: 0.5 });
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.8, 16, 16), domeMat);
      dome.position.set(0, 1.85, 0);
      mGroup.add(dome);

      // Glowing cyan visor strip on dome
      const visorGeo = new THREE.BoxGeometry(0.45, 0.08, 0.1);
      const visorMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
      const visor = new THREE.Mesh(visorGeo, visorMat);
      visor.position.set(0, 1.9, 0.72);
      mGroup.add(visor);

      // Pilot inside
      const pilot = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.3), suitMat);
      pilot.position.set(0, 1.7, 0);
      mGroup.add(pilot);
      const pHead = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.3), skinMat);
      pHead.position.set(0, 2.05, 0);
      mGroup.add(pHead);

      // Arms
      const armL = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.0, 0.4), limeMat);
      armL.position.set(-1.15, 1.2, 0);
      mGroup.add(armL);
      const handL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.3, 0.35), yellowMat);
      handL.position.set(-1.15, 0.6, 0);
      mGroup.add(handL);

      const armR = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.0, 0.4), limeMat);
      armR.position.set(1.15, 1.2, 0);
      mGroup.add(armR);
      const handR = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.3, 0.35), yellowMat);
      handR.position.set(1.15, 0.6, 0);
      mGroup.add(handR);

      // Legs with knee armor plates
      const kneeGeo = new THREE.BoxGeometry(0.48, 0.22, 0.15);
      const kneeMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });

      const legL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.8, 0.45), limeMat);
      legL.position.set(-0.5, 0.5, 0);
      mGroup.add(legL);
      const kL = new THREE.Mesh(kneeGeo, kneeMat);
      kL.position.set(-0.5, 0.55, 0.24);
      mGroup.add(kL);

      const bootL = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.3, 0.65), yellowMat);
      bootL.position.set(-0.5, 0.15, 0.1);
      mGroup.add(bootL);

      const legR = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.8, 0.45), limeMat);
      legR.position.set(0.5, 0.5, 0);
      mGroup.add(legR);
      const kR = new THREE.Mesh(kneeGeo, kneeMat);
      kR.position.set(0.5, 0.55, 0.24);
      mGroup.add(kR);

      const bootR = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.3, 0.65), yellowMat);
      bootR.position.set(0.5, 0.15, 0.1);
      mGroup.add(bootR);
    } else {
      // Life-sized Coconut on pedestal
      const cGroup = new THREE.Group();
      cGroup.scale.set(1.65, 1.65, 1.65);
      cGroup.position.y = 0.4;
      innerModel.add(cGroup);

      const bodyGeo = new THREE.SphereGeometry(1.0, 16, 16);
      bodyGeo.scale(1, 1.15, 1);
      const mat = new THREE.MeshLambertMaterial({ color: 0x603813 });
      const body = new THREE.Mesh(bodyGeo, mat);
      body.position.y = 1.0;
      body.castShadow = true;
      cGroup.add(body);

      // Cute cartoon eyes
      const eyeWhiteGeo = new THREE.SphereGeometry(0.24, 10, 10);
      const eyeWhiteMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
      const pupilGeo = new THREE.SphereGeometry(0.12, 8, 8);
      const pupilMat = new THREE.MeshLambertMaterial({ color: 0x000000 });

      const leftEye = new THREE.Mesh(eyeWhiteGeo, eyeWhiteMat);
      leftEye.position.set(-0.32, 1.1, 0.88);
      cGroup.add(leftEye);
      const leftPupil = new THREE.Mesh(pupilGeo, pupilMat);
      leftPupil.position.set(-0.3, 1.1, 0.98);
      cGroup.add(leftPupil);

      const rightEye = new THREE.Mesh(eyeWhiteGeo, eyeWhiteMat);
      rightEye.position.set(0.32, 1.1, 0.88);
      cGroup.add(rightEye);
      const rightPupil = new THREE.Mesh(pupilGeo, pupilMat);
      rightPupil.position.set(0.3, 1.1, 0.98);
      cGroup.add(rightPupil);

      // Green leaves on top
      coconutLeaves = new THREE.Group();
      coconutLeaves.position.y = 2.0;
      const leafGeo = new THREE.ConeGeometry(0.28, 1.1, 4);
      leafGeo.rotateX(Math.PI / 2);
      const leafMat = new THREE.MeshLambertMaterial({ color: 0x22c55e });
      for (let i = 0; i < 4; i++) {
        const leaf = new THREE.Mesh(leafGeo, leafMat);
        const angle = (i * Math.PI) / 2;
        leaf.rotation.y = angle;
        leaf.rotation.x = 0.5;
        leaf.position.set(Math.sin(angle) * 0.28, 0, Math.cos(angle) * 0.28);
        coconutLeaves.add(leaf);
      }
      cGroup.add(coconutLeaves);
    }

    // Scale all models on pedestals to player height (life-sized)
    innerModel.scale.set(2.4, 2.4, 2.4);

    // Overhead Cash & Collection Nametag (512x260 for ultra crisp text)
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 260;
    const tex = new THREE.CanvasTexture(canvas);
    tex.minFilter = THREE.LinearFilter;
    const spriteMat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
    const sprite = new THREE.Sprite(spriteMat);
    sprite.scale.set(5.4, 2.74, 1);
    sprite.position.set(0, 7.0, 0);
    itemGroup.add(sprite);

    // Golden / colorful sparkle particles for spawn fanfare
    const particleCount = 32;
    const pGeo = new THREE.BufferGeometry();
    const pPositions = new Float32Array(particleCount * 3);
    for (let p = 0; p < particleCount; p++) {
      const angle = (p / particleCount) * Math.PI * 2;
      const r = 1.0 + Math.random() * 1.2;
      pPositions[p * 3] = Math.cos(angle) * r;
      pPositions[p * 3 + 1] = 0.8 + Math.random() * 2.2;
      pPositions[p * 3 + 2] = Math.sin(angle) * r;
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    const pMat = new THREE.PointsMaterial({
      color:
        type === 'lucky_block' ? 0xfde047 :
        type === 'lucky_block_mythic' ? 0xea580c :
        type === 'lucky_block_secret' ? 0x7c3aed :
        type === 'lucky_block_eternal' ? 0x0891b2 :
        type === 'lucky_block_admin' ? 0xdc2626 :
        type === 'gigalitraktros_spidodobos' ? 0x9333ea :
        type === 'la_vaca_saturno' ? 0xf43f5e : 0x38bdf8,
      size: 0.35,
      transparent: true,
      opacity: 1.0,
    });
    const sparkles = new THREE.Points(pGeo, pMat);
    itemGroup.add(sparkles);

    this.group.add(itemGroup);

    const worldPos = this.group.localToWorld(pos.clone());

    const displayedItem: DisplayedBrainrot = {
      group: itemGroup,
      innerModel,
      type,
      baseY: pos.y,
      animTime: Math.random() * 10,
      spawnProgress: 0,
      isSpawning: true,
      name,
      incomePerSec: income,
      cost,
      rarity,
      accumulatedCash: isLuckyBlock ? 0 : Math.max(15, Math.round(income * 2)),
      cashSecondTimer: 0,
      cashCanvas: canvas,
      cashTexture: tex,
      cashSprite: sprite,
      pedestalWorldPos: worldPos,
      lastCanvasUpdate: 0,
      modelNodes,
      number6,
      number7,
      rightArm,
      leftArm,
      coconutLeaves,
      sparkles,
      isLuckyBlock,
      customDrop: input.customDrop,
      mutation: input.mutation,
      unlockTimer: isLuckyBlock ? 300 : 0, // 5 minutes!
      isUnlocked: false,
      isOpening: false,
      openProgress: 0,
    };

    if (input.mutation) {
      this.applyPedestalMutationVisuals(displayedItem, input.mutation.type);
    }

    this.renderCashCanvas(displayedItem);
    this.brainrotsOnDisplay.push(displayedItem);
    this.renderGreenPadCash(index);

    // Play celebration sound!
    soundManager.playCelebration();
    return true;
  }

  private createGreenCashPad(x: number, y: number, z: number, topTextRotationY: number = 0): THREE.Mesh {
    const padSize = 3.2; // Much larger green collection pedestal pad (was 2.0)
    const padHeight = 0.16;

    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const tex = new THREE.CanvasTexture(canvas);
    tex.minFilter = THREE.LinearFilter;
    if (topTextRotationY !== 0) {
      tex.center.set(0.5, 0.5);
      tex.rotation = topTextRotationY;
    }

    const sideMat = new THREE.MeshLambertMaterial({ color: 0x16a34a });
    const topMat = new THREE.MeshBasicMaterial({ map: tex });

    const padGeo = new THREE.BoxGeometry(padSize, padHeight, padSize);
    const padMesh = new THREE.Mesh(padGeo, [
      sideMat,
      sideMat,
      topMat, // +Y top surface with live cash display
      sideMat,
      sideMat,
      sideMat,
    ]);
    padMesh.position.set(x, y, z);
    padMesh.receiveShadow = true;

    const padIdx = this.greenPadCanvases.length;
    this.greenMats.push(padMesh);
    this.greenPadCanvases.push(canvas);
    this.greenPadTextures.push(tex);
    this.renderGreenPadCash(padIdx);

    return padMesh;
  }

  private renderGreenPadCash(pedestalIdx: number) {
    const canvas = this.greenPadCanvases[pedestalIdx];
    const tex = this.greenPadTextures[pedestalIdx];
    if (!canvas || !tex) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Vibrant neon green background with dark emerald inner frame
    ctx.fillStyle = '#16a34a';
    ctx.fillRect(0, 0, 256, 256);

    ctx.fillStyle = '#22c55e';
    ctx.fillRect(12, 12, 232, 232);

    ctx.strokeStyle = '#86efac';
    ctx.lineWidth = 6;
    ctx.strokeRect(18, 18, 220, 220);

    const item = this.brainrotsOnDisplay[pedestalIdx];
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (!item) {
      ctx.font = '900 44px "Arial Black", Impact, sans-serif';
      ctx.strokeStyle = '#052e16';
      ctx.lineWidth = 8;
      ctx.strokeText('$0', 128, 128);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.fillText('$0', 128, 128);
    } else if (item.isLuckyBlock) {
      ctx.font = '900 34px "Arial Black", Impact, sans-serif';
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 8;
      const label = item.unlockTimer > 0 ? '⏳ CAJA' : '⭐ ABRIR';
      ctx.strokeText(label, 128, 128);
      ctx.fillStyle = '#fde047';
      ctx.fillText(label, 128, 128);
    } else {
      const cashAmt = Math.floor(item.accumulatedCash || 0);
      const cashStr = `$${formatSimplifiedMoney(cashAmt)}`;

      // Top label
      ctx.font = '900 26px "Arial Black", Impact, sans-serif';
      ctx.strokeStyle = '#052e16';
      ctx.lineWidth = 6;
      ctx.strokeText('DINERO', 128, 66);
      ctx.fillStyle = '#dcfce7';
      ctx.fillText('DINERO', 128, 66);

      // Big Generated Cash Amount
      const fontSize = cashStr.length > 8 ? 44 : cashStr.length > 6 ? 54 : 64;
      ctx.font = `900 ${fontSize}px "Arial Black", Impact, sans-serif`;
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 10;
      ctx.lineJoin = 'round';
      ctx.strokeText(cashStr, 128, 134);
      ctx.fillStyle = cashAmt > 0 ? '#fde047' : '#ffffff';
      ctx.fillText(cashStr, 128, 134);

      // Income rate at bottom
      const rateStr = `+${formatSimplifiedMoney(Math.round(item.incomePerSec * this.rebirthMultiplier))}/s`;
      ctx.font = '900 24px "Arial Black", sans-serif';
      ctx.strokeStyle = '#052e16';
      ctx.lineWidth = 6;
      ctx.strokeText(rateStr, 128, 198);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(rateStr, 128, 198);
    }

    tex.needsUpdate = true;
  }

  private renderCashCanvas(item: DisplayedBrainrot) {
    if (!item.cashCanvas || !item.cashTexture) return;
    const ctx = item.cashCanvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, 512, 260);

    // Simplified billboard overhead HUD matching image.png:
    // Name on top, rarity above brainrot, green generation amount, green cost/value, simplified!
    let rarityColor = '#38bdf8';
    if (item.rarity === 'Eternal') rarityColor = '#ef4444';
    else if (item.rarity === 'Absolute') rarityColor = '#22c55e';
    else if (item.rarity === 'Secret') rarityColor = '#ec4899';
    else if (item.rarity === 'Mythic') rarityColor = '#ef4444';
    else if (item.rarity === 'Brainrot God') rarityColor = '#facc15';
    else if (item.rarity === 'GOAT') rarityColor = '#0284c7';
    else if (item.rarity === 'Raro') rarityColor = '#38bdf8';
    else if (item.rarity === 'Común') rarityColor = '#22c55e';

    const drawText = (text: string, y: number, font: string, fill: string, strokeWidth = 8) => {
      ctx.font = font;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = strokeWidth;
      ctx.lineJoin = 'round';
      ctx.miterLimit = 2;
      ctx.strokeText(text, 256, y);
      ctx.fillStyle = fill;
      ctx.fillText(text, 256, y);
    };

    // User requirement: Display wave mutation emoji directly above brainrot name
    if (item.mutation) {
      drawText(item.mutation.emoji, 18, '900 32px "Arial", sans-serif', '#ffffff', 6);
      drawText(item.name, 48, '900 32px "Arial Black", Impact, sans-serif', '#ffffff', 8);
      drawText(item.rarity, 84, '900 28px "Arial Black", Impact, sans-serif', rarityColor, 7);
    } else {
      // 1. Title / Brainrot Name (Crisp white with thick black outline)
      drawText(item.name, 38, '900 36px "Arial Black", Impact, sans-serif', '#ffffff', 8);
      // 2. Rarity directly below name
      drawText(item.rarity, 82, '900 30px "Arial Black", Impact, sans-serif', rarityColor, 7);
    }

    if (item.isLuckyBlock) {
      if (item.isOpening) {
        drawText('✨ ¡ABRIENDO...! ✨', 136, '900 34px "Arial Black", Impact, sans-serif', '#facc15', 8);
        drawText('60% Cocofanto | 45% Tralalero | 25% La Vacca', 186, '900 20px "Arial Black", sans-serif', '#ffffff', 6);
      } else if (item.unlockTimer > 0) {
        const mins = Math.floor(item.unlockTimer / 60);
        const secs = Math.floor(item.unlockTimer % 60);
        const timerStr = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        // Timer countdown
        drawText(`⏳ ${timerStr}`, 136, '900 36px monospace', '#ef4444', 8);
        // Green status info
        drawText('5m para abrir', 186, '900 32px "Arial Black", Impact, sans-serif', '#22c55e', 8);
      } else {
        // READY!
        drawText('⭐ LISTO ⭐', 136, '900 38px "Arial Black", Impact, sans-serif', '#22c55e', 8);
        drawText('[I] ABRIR', 186, '900 34px "Arial Black", Impact, sans-serif', '#facc15', 8);
      }
    } else {
      // "en lo verde pone lo que genera,elnombre,la rareza encima del brainrot,simplificado. contodos los brainrots."
      // Line 3: What it generates in GREEN (e.g. $170M/s, $1/s, $3/s, etc.)
      drawText(`${formatEntityMoney(item.incomePerSec)}/s`, 136, '900 42px "Arial Black", Impact, sans-serif', '#22c55e', 9);

      // Line 4: Cost / Value in GREEN (e.g. $500M, $50, $120, etc.)
      drawText(`${formatEntityMoney(item.cost)}`, 188, '900 36px "Arial Black", Impact, sans-serif', '#4ade80', 8);

      // Line 5: Accumulated cash notification when ready to collect by stepping on the green pad
      if (item.accumulatedCash >= 1) {
        drawText(`💰 +${formatSimplifiedMoney(item.accumulatedCash)}`, 232, '900 22px "Arial Black", sans-serif', '#facc15', 6);
      }
    }

    item.cashTexture.needsUpdate = true;

    const idx = this.brainrotsOnDisplay.indexOf(item);
    if (idx !== -1) {
      this.renderGreenPadCash(idx);
    }
  }

  public setAdminLuckyBlockReward(reward: BrainrotType) {
    this.adminLuckyBlockReward = reward;
  }

  public openLuckyBlock(index: number): boolean {
    if (index >= 0 && index < this.brainrotsOnDisplay.length) {
      const item = this.brainrotsOnDisplay[index];
      if (item.isLuckyBlock && !item.isOpening) {
        item.isOpening = true;
        item.openProgress = 0;
        soundManager.playRareSpawnChime();

        // Add upward shining light beam
        const beamGeo = new THREE.CylinderGeometry(0.6, 1.8, 14, 16);
        const beamMat = new THREE.MeshBasicMaterial({
          color: 0xfacc15,
          transparent: true,
          opacity: 0.6,
          side: THREE.DoubleSide,
        });
        const beam = new THREE.Mesh(beamGeo, beamMat);
        beam.position.set(0, 7.0, 0);
        item.group.add(beam);
        item.glowBeamMesh = beam;

        return true;
      }
    }
    return false;
  }

  public unlockAllLuckyBlocks() {
    for (let i = 0; i < this.brainrotsOnDisplay.length; i++) {
      const item = this.brainrotsOnDisplay[i];
      if (item.isLuckyBlock) {
        item.unlockTimer = 0;
        item.isUnlocked = true;
        this.renderCashCanvas(item);
      }
    }
  }

  public transformPedestalToBrainrot(index: number, newType: BrainrotType) {
    if (index < 0 || index >= this.brainrotsOnDisplay.length) return;
    const item = this.brainrotsOnDisplay[index];

    // Remove beam
    if (item.glowBeamMesh) {
      item.group.remove(item.glowBeamMesh);
      item.glowBeamMesh = undefined;
    }

    // Clear old model children
    while (item.innerModel.children.length > 0) {
      item.innerModel.remove(item.innerModel.children[0]);
    }

    const proto = BRAINROT_TYPES[newType];
    item.type = newType;
    item.name = proto.name;
    item.incomePerSec = proto.incomePerSec;
    item.cost = proto.price;
    item.rarity = proto.rarity;
    item.isLuckyBlock = false;
    item.isOpening = false;
    item.isUnlocked = false;
    item.unlockTimer = 0;

    let modelNodes: BrainrotModelNodes | undefined;
    if (newType === 'tralalero_tralala') {
      modelNodes = buildTralaleroTralalaModel();
      item.innerModel.add(modelNodes.mainGroup);
    } else if (newType === 'cocofanto_elefanto') {
      modelNodes = buildCocofantoElefantoModel();
      item.innerModel.add(modelNodes.mainGroup);
    } else if (newType === 'la_vaca_saturno') {
      modelNodes = buildLaVacaSaturnoModel();
      item.innerModel.add(modelNodes.mainGroup);
    } else if (newType === 'gigalitraktros_spidodobos') {
      modelNodes = buildGigalitraktrosSpidodobosModel();
      item.innerModel.add(modelNodes.mainGroup);
    } else if (newType === 'canneloni_dragoni') {
      modelNodes = buildCanneloniDragoniModel();
      item.innerModel.add(modelNodes.mainGroup);
    } else if (newType === 'sunculus_ferris') {
      modelNodes = buildSunculusFerrisModel();
      item.innerModel.add(modelNodes.mainGroup);
    } else if (newType === 'diggoblock') {
      modelNodes = buildDiggoBlockModel();
      item.innerModel.add(modelNodes.mainGroup);
    } else if (newType === 'tractoro_dinosauro') {
      modelNodes = buildTractoroDinosauroModel();
      item.innerModel.add(modelNodes.mainGroup);
    } else if (newType === 'la_superior_combinacion') {
      modelNodes = buildLaSuperiorCombinacionModel();
      item.innerModel.add(modelNodes.mainGroup);
    } else if (newType === 'job_job_job_sahur') {
      modelNodes = buildJobJobJobSahurModel();
      item.innerModel.add(modelNodes.mainGroup);
    } else if (newType === 'orcalero_orcala') {
      modelNodes = buildOrcaleroOrcalaModel();
      item.innerModel.add(modelNodes.mainGroup);
    } else if (newType === 'tiramisubmarini') {
      modelNodes = buildTiramisubmariniModel();
      item.innerModel.add(modelNodes.mainGroup);
    } else if (newType === 'bearini_guardini') {
      modelNodes = buildBeariniGuardiniModel();
      item.innerModel.add(modelNodes.mainGroup);
    } else if (newType === 'hot_hotspot') {
      modelNodes = buildHotHotspotModel();
      item.innerModel.add(modelNodes.mainGroup);
    } else if (newType === 'garbagzilla') {
      modelNodes = buildGarbagzillaModel(true);
      item.innerModel.add(modelNodes.mainGroup);
    } else if (newType === 'jetzilla') {
      modelNodes = buildJetzillaModel(true);
      item.innerModel.add(modelNodes.mainGroup);
    } else if (newType === 'el_toro_pistoloro') {
      modelNodes = buildElToroPistoloroModel(true);
      item.innerModel.add(modelNodes.mainGroup);
    } else if (newType === 'wreckzilla') {
      item.innerModel.scale.set(2.4, 2.4, 2.4);
      modelNodes = buildWreckzillaModel(true);
      item.innerModel.add(modelNodes.mainGroup);
    } else if (newType === 'vulkarion') {
      item.innerModel.scale.set(2.4, 2.4, 2.4);
      modelNodes = buildVulkarionModel(true);
      item.innerModel.add(modelNodes.mainGroup);
    } else if (newType === 'strawberry_elephant') {
      item.innerModel.scale.set(2.4, 2.4, 2.4);
      modelNodes = buildStrawberryElephantModel(true);
      item.innerModel.add(modelNodes.mainGroup);
    } else if (newType === 'din_gori_gorgoni') {
      item.innerModel.scale.set(2.4, 2.4, 2.4);
      modelNodes = buildDinGoriGorgoniModel(true);
      item.innerModel.add(modelNodes.mainGroup);
    } else if (newType === 'timer_octopusi') {
      item.innerModel.scale.set(2.4, 2.4, 2.4);
      modelNodes = buildTimerOctopusiModel(true);
      item.innerModel.add(modelNodes.mainGroup);
    } else if (newType === 'super_cannone') {
      item.innerModel.scale.set(2.4, 2.4, 2.4);
      modelNodes = buildSuperCannoneModel(true);
      item.innerModel.add(modelNodes.mainGroup);
    } else if (newType === 'antonioo') {
      modelNodes = buildAntoniooModel();
      item.innerModel.add(modelNodes.mainGroup);
    } else if (newType === 'frigo_camelo') {
      modelNodes = buildFrigoCameloModel();
      item.innerModel.add(modelNodes.mainGroup);
    } else if (newType === 'rhino_tosterino') {
      modelNodes = buildRhinoTosterinoModel();
      item.innerModel.add(modelNodes.mainGroup);
    } else if (newType === 'tirilikalika_tirilikalika') {
      modelNodes = buildTirilikalikaModel();
      item.innerModel.add(modelNodes.mainGroup);
    } else if (newType === 'fishini_mechinini') {
      modelNodes = buildFishiniMechininiModel();
      item.innerModel.add(modelNodes.mainGroup);
    } else if (newType === 'la_esok_sekolah') {
      modelNodes = buildLaEsokSekolahModel();
      item.innerModel.add(modelNodes.mainGroup);
    } else if (newType === 'boneca_ambalabu') {
      modelNodes = buildBonecaAmbalabuModel();
      item.innerModel.add(modelNodes.mainGroup);
    } else if (newType === 'le_abrancinni_patatas') {
      modelNodes = buildLeAbrancinniPatatasModel();
      item.innerModel.add(modelNodes.mainGroup);
    } else if (newType === 'agarrini_la_palini') {
      modelNodes = buildAgarriniLaPaliniModel();
      item.innerModel.add(modelNodes.mainGroup);
    } else if (newType === 'mastodontico_telepidione') {
      modelNodes = buildMastodonticoTelepiedoneModel();
      item.innerModel.add(modelNodes.mainGroup);
    } else if (newType === 'ballerina_capuchina') {
      modelNodes = buildBallerinaCapuchinaModel();
      item.innerModel.add(modelNodes.mainGroup);
    } else if (newType === 'capuchino_asasino') {
      modelNodes = buildCapuchinoAssassinoModel();
      item.innerModel.add(modelNodes.mainGroup);
    } else if (newType === 'pipi_kiw') {
      modelNodes = buildPipiKiwModel();
      item.innerModel.add(modelNodes.mainGroup);
    } else if (newType === 'liri_liri_larila') {
      modelNodes = buildLiriliLarilaModel();
      item.innerModel.add(modelNodes.mainGroup);
    } else if (newType === 'svinina_bombardino') {
      modelNodes = buildSvininaBombardinoModel();
      item.innerModel.add(modelNodes.mainGroup);
    } else if (newType === 'talpa_di_fero') {
      modelNodes = buildTalpaDiFeroModel();
      item.innerModel.add(modelNodes.mainGroup);
    } else if (newType === 'fluriflura') {
      modelNodes = buildFlurifluraModel();
      item.innerModel.add(modelNodes.mainGroup);
    } else if (newType === 'tim_chesse') {
      modelNodes = buildTimChesseModel();
      item.innerModel.add(modelNodes.mainGroup);
    } else if (newType === 'noobinini_pizzanini') {
      modelNodes = buildNoobininiPizzaniniModel();
      item.innerModel.add(modelNodes.mainGroup);
    } else if (newType === 'coconut') {
      modelNodes = buildCoconutModel();
      item.innerModel.add(modelNodes.mainGroup);
    } else {
      modelNodes = buildCocofantoElefantoModel();
      item.innerModel.add(modelNodes.mainGroup);
    }
    item.modelNodes = modelNodes;

    // Reset bounce
    item.isSpawning = true;
    item.spawnProgress = 0;

    this.renderCashCanvas(item);
    soundManager.playCelebration();
  }

  public getNearbyBrainrotPedestal(playerPos: THREE.Vector3): {
    index: number;
    name: string;
    cash: number;
    position: THREE.Vector3;
    isLuckyBlock?: boolean;
    isUnlocked?: boolean;
    unlockTimer?: number;
    isOpening?: boolean;
    cost: number;
    incomePerSec: number;
    type: BrainrotType;
    rarity: string;
  } | null {
    if (!this.isPlayerBase) return null;
    for (let i = 0; i < this.brainrotsOnDisplay.length; i++) {
      const br = this.brainrotsOnDisplay[i];
      const dist = playerPos.distanceTo(br.pedestalWorldPos);
      if (dist < 6.5) {
        return {
          index: i,
          name: br.name,
          cash: Math.floor(br.accumulatedCash),
          position: br.pedestalWorldPos.clone(),
          isLuckyBlock: br.isLuckyBlock,
          isUnlocked: br.unlockTimer <= 0,
          unlockTimer: br.unlockTimer,
          isOpening: br.isOpening,
          cost: br.cost || BRAINROT_TYPES[br.type]?.price || 50,
          incomePerSec: br.incomePerSec || 1,
          type: br.type,
          rarity: br.rarity,
        };
      }
    }
    return null;
  }

  // Sell Brainrot function (User request: "tambien,añade que puedas vender el brainrot de tu base.")
  public sellBrainrot(index: number): { success: boolean; refund: number; name: string; incomeLost: number } {
    if (index < 0 || index >= this.brainrotsOnDisplay.length) {
      return { success: false, refund: 0, name: '', incomeLost: 0 };
    }
    const target = this.brainrotsOnDisplay[index];
    const basePrice = target.cost || BRAINROT_TYPES[target.type]?.price || 50;
    const refund = basePrice + Math.floor(target.accumulatedCash || 0);
    const name = target.name;
    const incomeLost = target.incomePerSec || BRAINROT_TYPES[target.type]?.incomePerSec || 0;

    // Dispose meshes
    if (target.group) {
      this.group.remove(target.group);
      target.group.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry?.dispose();
        }
      });
    }

    // Remove from array
    this.brainrotsOnDisplay.splice(index, 1);

    // Re-place remaining brainrots to their new sequential pedestal positions
    const remaining = [...this.brainrotsOnDisplay];
    this.clearAllPedestals();
    for (const item of remaining) {
      this.addBrainrotToPedestal({
        id: item.type,
        name: item.name,
        mutation: item.mutation,
      });
      if (item.accumulatedCash > 0 && this.brainrotsOnDisplay.length > 0) {
        this.brainrotsOnDisplay[this.brainrotsOnDisplay.length - 1].accumulatedCash = item.accumulatedCash;
      }
    }

    soundManager.playCoin();
    return { success: true, refund, name, incomeLost };
  }

  public collectCashFromPedestal(index: number): number {
    if (index >= 0 && index < this.brainrotsOnDisplay.length) {
      const br = this.brainrotsOnDisplay[index];
      if (br.isLuckyBlock) {
        // If Lucky Block is unlocked and player presses [I], trigger open animation!
        if (br.unlockTimer <= 0 && !br.isOpening) {
          this.openLuckyBlock(index);
        }
        return 0;
      }
      const amt = Math.floor(br.accumulatedCash);
      if (amt > 0) {
        br.accumulatedCash = 0;
        this.renderCashCanvas(br);
        return amt;
      }
    }
    return 0;
  }

  public getNextEmptyPedestalWorldPosition(): THREE.Vector3 | null {
    const index = this.brainrotsOnDisplay.length;
    if (index < this.pedestalPositions.length) {
      const localPos = this.pedestalPositions[index].clone();
      return this.group.localToWorld(localPos);
    }
    return null;
  }

  public update(delta: number) {
    // 0. Update base locking timer & laser barrier
    if (this.lockTimer > 0) {
      this.lockTimer = Math.max(0, this.lockTimer - delta);
      if (this.lockTimer === 0) {
        this.laserBeamsGroup.visible = false;
        this.stairLaserDoors.forEach((door) => {
          door.visible = false;
        });
        this.renderYellowButtonTimerCanvas();
      } else {
        const textCur = `${Math.ceil(this.lockTimer)}`;
        if (textCur !== this.yellowTimerTextPrev) {
          this.yellowTimerTextPrev = textCur;
          this.renderYellowButtonTimerCanvas();
        }
      }

      const pulseTime = performance.now() * 0.001;
      const beamPulse = 0.75 + Math.sin(pulseTime * 22) * 0.22;
      for (const beam of this.laserBeams) {
        if (beam.material instanceof THREE.MeshBasicMaterial) {
          beam.material.opacity = beamPulse;
        }
      }
      if (this.laserShieldPlane && this.laserShieldPlane.material instanceof THREE.MeshBasicMaterial) {
        this.laserShieldPlane.material.opacity = 0.2 + Math.sin(pulseTime * 14) * 0.12;
      }

      // Update stair laser doors on upper floors
      for (const door of this.stairLaserDoors) {
        door.visible = true;
        if (door.userData.laserBeams) {
          for (const bm of door.userData.laserBeams) {
            if (bm.material instanceof THREE.MeshBasicMaterial) {
              bm.material.opacity = beamPulse;
            }
          }
        }
        if (door.userData.shieldPlane && door.userData.shieldPlane.material instanceof THREE.MeshBasicMaterial) {
          door.userData.shieldPlane.material.opacity = 0.2 + Math.sin(pulseTime * 14) * 0.12;
        }
      }
    } else {
      for (const door of this.stairLaserDoors) {
        door.visible = false;
      }
    }

    // Animate trade machine holographic rings
    if (this.tradeHoloRings.length >= 2) {
      this.tradeHoloRings[0].rotation.z += delta * 1.6;
      this.tradeHoloRings[0].rotation.y += delta * 0.8;
      this.tradeHoloRings[1].rotation.x += delta * 1.3;
      this.tradeHoloRings[1].rotation.z -= delta * 0.7;
    }

    for (let i = 0; i < this.brainrotsOnDisplay.length; i++) {
      const item = this.brainrotsOnDisplay[i];
      item.animTime += delta;

      // Lucky block timer countdown (5 minutes = 300 seconds)
      if (item.isLuckyBlock) {
        if (item.unlockTimer > 0) {
          item.unlockTimer = Math.max(0, item.unlockTimer - delta);
          if (item.unlockTimer === 0) {
            item.isUnlocked = true;
            this.openLuckyBlock(i);
          }
        }

        // Opening animation when triggered
        if (item.isOpening) {
          item.openProgress += delta;
          // Shake box vigorously
          const shake = Math.sin(item.openProgress * 38) * 0.28;
          item.innerModel.position.x = shake;
          item.innerModel.rotation.y = Math.sin(item.openProgress * 20) * 0.35;

          // Grow light beam
          if (item.glowBeamMesh) {
            item.glowBeamMesh.rotation.y += delta * 6;
            const pulse = 1.0 + Math.sin(item.openProgress * 15) * 0.3;
            item.glowBeamMesh.scale.set(pulse, 1.0 + item.openProgress * 0.5, pulse);
          }

          // At 2.2 seconds, box pops open and transforms into rolled Brainrot!
          if (item.openProgress >= 2.2) {
            let rolledType: BrainrotType = 'cocofanto_elefanto';

            if (item.customDrop && item.customDrop in BRAINROT_TYPES) {
              // Forced drop set by Admin
              rolledType = item.customDrop;
            } else if (item.type === 'lucky_block_admin') {
              // User request: "solo el admin puede poner el brainrot del lucky block admin."
              rolledType = this.adminLuckyBlockReward || 'gigalitraktros_spidodobos';
            } else if (item.type === 'lucky_block_mythic') {
              // Drops Mythic Brainrots
              const mythicPool: BrainrotType[] = ['tirilikalika_tirilikalika', 'rhino_tosterino', 'frigo_camelo', 'antonioo'];
              rolledType = mythicPool[Math.floor(Math.random() * mythicPool.length)];
            } else if (item.type === 'lucky_block_secret') {
              // Drops Secret Brainrots
              const secretPool: BrainrotType[] = ['strawberry_elephant', 'six_seven', 'la_esok_sekolah', 'la_vaca_saturno'];
              rolledType = secretPool[Math.floor(Math.random() * secretPool.length)];
            } else if (item.type === 'lucky_block_eternal') {
              // Drops Eternal Brainrots (000.000.001%)
              const eternalPool: BrainrotType[] = ['fishini_mechinini', 'garbagzilla', 'jetzilla', 'gigalitraktros_spidodobos'];
              rolledType = eternalPool[Math.floor(Math.random() * eternalPool.length)];
            } else {
              // Classic Lucky Block (God & Secret pool)
              const roll = Math.random() * 130;
              if (roll < 60) {
                rolledType = 'cocofanto_elefanto';
              } else if (roll < 105) {
                rolledType = 'tralalero_tralala';
              } else {
                rolledType = 'la_vaca_saturno';
              }
            }

            this.transformPedestalToBrainrot(i, rolledType);
            continue;
          }
        }
      } else if (this.isPlayerBase) {
        // Accumulate cash on a precise 1-second cadence (only for player base)
        item.cashSecondTimer = (item.cashSecondTimer || 0) + delta;
        if (item.cashSecondTimer >= 1.0) {
          const ticks = Math.floor(item.cashSecondTimer);
          item.cashSecondTimer -= ticks;
          item.accumulatedCash += Math.round(item.incomePerSec * ticks * this.rebirthMultiplier);
          this.renderCashCanvas(item);
        }
      }

      // 1. Spawn Bounce Animation
      if (item.isSpawning) {
        item.spawnProgress = Math.min(item.spawnProgress + delta * 2.2, 1.0);
        const p = item.spawnProgress;

        let scale = 1.0;
        if (p < 0.6) {
          scale = (p / 0.6) * 1.32;
        } else {
          const t = (p - 0.6) / 0.4;
          scale = 1.32 - t * 0.32;
        }
        item.group.scale.set(scale, scale, scale);

        if (item.sparkles) {
          const pMat = item.sparkles.material as THREE.PointsMaterial;
          pMat.opacity = Math.max(1.0 - p * 1.2, 0);
          item.sparkles.rotation.y += delta * 4;
        }

        if (p >= 1.0) {
          item.isSpawning = false;
          if (item.sparkles) {
            item.group.remove(item.sparkles);
            item.sparkles = undefined;
          }
        }
      }

      // Dynamic mutation per-frame visual effects & particles (rainbow cycling, magma fire pulse, frost sheen, etc.)
      if (item.mutation && item.tintedMaterials && item.tintedMaterials.length > 0) {
        const mType = item.mutation.type;
        const mt = item.animTime;
        if (mType === 'rainbow') {
          const hue = (mt * 0.45) % 1.0;
          for (const mat of item.tintedMaterials) mat.color.setHSL(hue, 1.0, 0.55);
          if (item.mutationEffectGroup) item.mutationEffectGroup.rotation.y += delta * 2.8;
        } else if (mType === 'magma') {
          const heat = (Math.sin(mt * 5.0) + 1.0) * 0.5;
          for (const mat of item.tintedMaterials) mat.color.setRGB(1.0, 0.12 + heat * 0.48, heat * 0.08);
          if (item.mutationEffectGroup) {
            item.mutationEffectGroup.rotation.y += delta * 1.5;
            for (const child of item.mutationEffectGroup.children) {
              child.position.y += delta * 0.6;
              if (child.position.y > 3.0) child.position.y = 0.3;
            }
          }
        } else if (mType === 'frost') {
          const f = (Math.sin(mt * 3.0) + 1.0) * 0.5;
          for (const mat of item.tintedMaterials) mat.color.setRGB(0.22 + f * 0.68, 0.74 + f * 0.24, 0.98);
          if (item.mutationEffectGroup) {
            item.mutationEffectGroup.rotation.y += delta * 1.2;
            for (const child of item.mutationEffectGroup.children) {
              child.position.y -= delta * 0.35;
              if (child.position.y < 0.2) child.position.y = 2.8;
            }
          }
        } else if (mType === 'gold') {
          const g = (Math.sin(mt * 4.0) + 1.0) * 0.5;
          for (const mat of item.tintedMaterials) mat.color.setRGB(0.96 + g * 0.04, 0.82 + g * 0.15, 0.18 + g * 0.2);
          if (item.mutationEffectGroup) item.mutationEffectGroup.rotation.y += delta * 2.2;
        } else if (mType === 'galactica') {
          const neb = (0.72 + Math.sin(mt * 1.4) * 0.12) % 1.0;
          for (const mat of item.tintedMaterials) mat.color.setHSL(neb, 0.95, 0.55);
          if (item.mutationEffectGroup) item.mutationEffectGroup.rotation.y += delta * 1.8;
        } else if (mType === 'zombie') {
          const s = (Math.sin(mt * 3.2) + 1.0) * 0.5;
          for (const mat of item.tintedMaterials) mat.color.setRGB(0.12, 0.7 + s * 0.28, 0.18);
          if (item.mutationEffectGroup) item.mutationEffectGroup.rotation.y += delta * 1.4;
        } else if (mType === 'cheese') {
          for (const mat of item.tintedMaterials) mat.color.setHex(0xfacc15);
          if (item.mutationEffectGroup) item.mutationEffectGroup.rotation.y += delta * 2.2;
        }
      }

      // 2. Idle Animations on pedestal:
      // Brainrots rest quietly on the pedestal with their unique signature brainrot animations
      if (!item.isOpening) {
        const t = item.animTime;
        const type = item.type;

        // Grounded firmly on pedestal without jumping
        item.innerModel.position.set(0, 0, 0);
        item.innerModel.scale.set(2.4, 2.4, 2.4);

        const isAnyLuckyBlock =
          type === 'lucky_block' ||
          type === 'lucky_block_mythic' ||
          type === 'lucky_block_secret' ||
          type === 'lucky_block_eternal' ||
          type === 'lucky_block_admin';

        if (isAnyLuckyBlock) {
          // Floating mystical hover in place
          item.innerModel.position.y = Math.sin(t * 1.8) * 0.08 + 0.05;
          item.innerModel.rotation.y = t * 0.4;
        } else if (type === 'gigalitraktros_spidodobos') {
          // User request: "haz que se mueva el cuerpo (tractor) temblando pero lo demas quieto. y a los ojos añade como luces amarillas."
          // The base stays firmly grounded while the tractor engine trembles
          item.innerModel.scale.set(2.4, 2.4, 2.4);
          item.innerModel.position.set(0, 0, 0);
        } else if (type === 'canneloni_dragoni') {
          // User request: "genial,pero que la animacion de el canneloni dragoni en la base,que este volando mientras se mueven las alas"
          const flyBob = Math.sin(t * 4.8) * 0.42;
          const flySwayX = Math.cos(t * 2.4) * 0.14;
          item.innerModel.position.set(flySwayX, 1.75 + flyBob, 0);
          item.innerModel.rotation.x = 0.14 + Math.sin(t * 4.8) * 0.08;
          item.innerModel.rotation.z = Math.cos(t * 2.4) * 0.05;

          if (item.modelNodes?.wingL && item.modelNodes?.wingR) {
            const flap = Math.sin(t * 8.2) * 0.56;
            item.modelNodes.wingL.rotation.z = flap;
            item.modelNodes.wingL.rotation.y = Math.cos(t * 8.2) * 0.22;
            item.modelNodes.wingR.rotation.z = -flap;
            item.modelNodes.wingR.rotation.y = -Math.cos(t * 8.2) * 0.22;
          }
          if (item.modelNodes?.tailFin) {
            item.modelNodes.tailFin.rotation.y = Math.sin(t * 3.8) * 0.25;
          }
          if (item.modelNodes?.auraParticles) {
            item.modelNodes.auraParticles.rotation.y += delta * 2.0;
          }
        } else if (type === 'sunculus_ferris') {
          // Sunculus Ferris: Rotating Ferris wheel sun-halo with upright cabins & divine solar hover
          const breath = 1.0 + Math.sin(t * 2.2) * 0.015;
          item.innerModel.scale.set(2.4, 2.4 * breath, 2.4);
          item.innerModel.position.set(0, Math.sin(t * 2.2) * 0.08, 0);

          if (item.modelNodes?.propeller) {
            item.modelNodes.propeller.rotation.z += delta * 0.95;
            const wheelRot = item.modelNodes.propeller.rotation.z;
            if (item.modelNodes.spiderLegs) {
              for (const gondola of item.modelNodes.spiderLegs) {
                gondola.rotation.z = -wheelRot + Math.sin(t * 2.5) * 0.06;
              }
            }
          }
          if (item.modelNodes?.armL && item.modelNodes?.armR) {
            item.modelNodes.armL.rotation.z = Math.sin(t * 2.0) * 0.06;
            item.modelNodes.armR.rotation.z = -Math.sin(t * 2.0) * 0.06;
          }
          if (item.modelNodes?.auraParticles) {
            item.modelNodes.auraParticles.rotation.y += delta * 1.4;
          }
        } else if (type === 'diggoblock') {
          // User request: "El diggoblock sea mas alto y tenga una animacion mas detallada"
          // Towering Colossal Excavator Mech on pedestal: Hydraulic boom & bucket curl cycle, swivel cab scan, engine rumble & rotating beacon!
          const breath = 1.0 + Math.sin(t * 2.4) * 0.015;
          item.innerModel.scale.set(2.4, 2.4 * breath, 2.4);
          item.innerModel.position.set(0, Math.sin(t * 32.0) * 0.01, 0);

          if (item.modelNodes?.chassisGroup) {
            item.modelNodes.chassisGroup.rotation.y = Math.sin(t * 1.6) * 0.16;
          }
          if (item.modelNodes?.head) {
            item.modelNodes.head.rotation.set(0, 0, 0);
          }
          if (item.modelNodes?.armL) {
            item.modelNodes.armL.rotation.x = Math.sin(t * 2.6) * 0.26 - 0.08;
          }
          if (item.modelNodes?.jaw) {
            item.modelNodes.jaw.rotation.x = Math.sin(t * 2.6 - 1.0) * 0.42 + 0.12;
          }
          if (item.modelNodes?.propeller) {
            item.modelNodes.propeller.rotation.y += delta * 8.5;
          }
          if (item.modelNodes?.auraParticles) {
            item.modelNodes.auraParticles.rotation.y += delta * 1.6;
          }
        } else if (type === 'job_job_job_sahur') {
          // Job Job Job Sahur in base: Paper sheet subtle sway & stick arms waving
          const breath = 1.0 + Math.sin(t * 2.4) * 0.016;
          item.innerModel.scale.set(2.4, 2.4 * breath, 2.4);
          item.innerModel.position.set(0, 0, 0);
          if (item.modelNodes?.head) {
            item.modelNodes.head.rotation.set(0, 0, 0);
          }
          if (item.modelNodes?.armL && item.modelNodes?.armR) {
            item.modelNodes.armL.rotation.z = Math.sin(t * 3.5) * 0.16;
            item.modelNodes.armR.rotation.z = -Math.sin(t * 3.5) * 0.16;
          }
          if (item.modelNodes?.auraParticles) {
            item.modelNodes.auraParticles.rotation.y += delta * 1.5;
          }
        } else if (type === 'orcalero_orcala') {
          // Orcalero Orcala in base: Killer Whale in Nike sneakers gentle breath, tail fluke & flipper motion
          const breath = 1.0 + Math.sin(t * 2.2) * 0.018;
          item.innerModel.scale.set(2.4, 2.4 * breath, 2.4);
          item.innerModel.position.set(0, 0, 0);
          if (item.modelNodes?.wingL && item.modelNodes?.wingR) {
            const flap = Math.sin(t * 3.2) * 0.16;
            item.modelNodes.wingL.rotation.z = flap;
            item.modelNodes.wingR.rotation.z = -flap;
          }
          if (item.modelNodes?.tailFin) {
            item.modelNodes.tailFin.rotation.x = Math.sin(t * 3.6) * 0.18;
          }
          if (item.modelNodes?.auraParticles) {
            item.modelNodes.auraParticles.rotation.y += delta * 1.6;
          }
        } else if (type === 'tiramisubmarini') {
          // Tiramisubmarini in base: Hovering Angry Tiramisu submarine, spinning propeller, rolling wagon wheels & conning tower
          const hover = Math.sin(t * 2.6) * 0.14;
          item.innerModel.scale.set(2.4, 2.4, 2.4);
          item.innerModel.position.set(0, 0.2 + hover, 0);
          if (item.modelNodes?.propeller) {
            item.modelNodes.propeller.rotation.z += delta * 9.0;
          }
          if (item.modelNodes?.spiderLegs) {
            for (const wheel of item.modelNodes.spiderLegs) {
              wheel.rotation.x += delta * 3.5;
            }
          }
          if (item.modelNodes?.head) {
            item.modelNodes.head.rotation.set(0, 0, 0);
          }
          if (item.modelNodes?.jaw) {
            const grinPulse = 1.0 + Math.sin(t * 5.0) * 0.05;
            item.modelNodes.jaw.scale.set(1.0, grinPulse, 1.0);
          }
          if (item.modelNodes?.auraParticles) {
            item.modelNodes.auraParticles.rotation.y += delta * 1.8;
          }
        } else if (type === 'bearini_guardini') {
          // Bearini Plammini Guardini in base: Hot-Pink Armored Bear Paladin sentinel scan & warhammer heft
          const breath = 1.0 + Math.sin(t * 2.0) * 0.016;
          item.innerModel.scale.set(2.4, 2.4 * breath, 2.4);
          item.innerModel.position.set(0, 0, 0);
          if (item.modelNodes?.head) {
            item.modelNodes.head.rotation.set(0, 0, 0);
          }
          if (item.modelNodes?.armL && item.modelNodes?.armR) {
            item.modelNodes.armL.rotation.x = -0.15 + Math.sin(t * 2.0) * 0.08;
            item.modelNodes.armR.rotation.x = Math.sin(t * 2.0) * 0.06;
          }
          if (item.modelNodes?.auraParticles) {
            item.modelNodes.auraParticles.rotation.y += delta * 1.5;
          }
        } else if (type === 'hot_hotspot') {
          // Hot Hotspot in base: Skeleton panicking over No-WiFi phone & floating No-WiFi hologram
          const breath = 1.0 + Math.sin(t * 2.5) * 0.018;
          item.innerModel.scale.set(2.4, 2.4 * breath, 2.4);
          item.innerModel.position.set(0, 0, 0);
          if (item.modelNodes?.head) {
            item.modelNodes.head.rotation.set(0, 0, 0);
          }
          if (item.modelNodes?.jaw) {
            item.modelNodes.jaw.position.y = -0.52 - Math.abs(Math.sin(t * 6.0)) * 0.05;
          }
          if (item.modelNodes?.armR) {
            item.modelNodes.armR.rotation.x = Math.sin(t * 4.5) * 0.14;
          }
          if (item.modelNodes?.propeller) {
            const pulse = 1.0 + Math.sin(t * 6.0) * 0.1;
            item.modelNodes.propeller.scale.set(pulse, pulse, pulse);
            item.modelNodes.propeller.position.y = 1.38 + Math.sin(t * 3.5) * 0.08;
          }
          if (item.modelNodes?.auraParticles) {
            item.modelNodes.auraParticles.rotation.y += delta * 1.8;
          }
        } else if (type === 'los_gigalitraktros') {
          const rumble = Math.sin(t * 16.0) * 0.04;
          item.innerModel.scale.set(2.4, 2.4, 2.4);
          item.innerModel.position.set(0, Math.abs(rumble), 0);
          if (item.modelNodes?.spiderLegs) {
            for (let l = 0; l < item.modelNodes.spiderLegs.length; l++) {
              const leg = item.modelNodes.spiderLegs[l];
              const phase = (l % 2 === 0 ? 0 : Math.PI) + l * 0.4;
              leg.rotation.z = (l % 8 >= 4 ? -0.05 : 0.05) + Math.sin(t * 20.0 + phase) * 0.14;
            }
          }
          if (item.modelNodes?.auraParticles) {
            item.modelNodes.auraParticles.rotation.y += delta * 2.0;
          }
        } else if (type === 'los_tractoritos') {
          const rumble = Math.sin(t * 15.0) * 0.05;
          item.innerModel.scale.set(2.4, 2.4, 2.4);
          item.innerModel.position.set(0, Math.abs(rumble), 0);
          if (item.modelNodes?.jaw) {
            item.modelNodes.jaw.rotation.x = -0.35 - Math.abs(Math.sin(t * 4.5)) * 0.25;
          }
          if (item.modelNodes?.tailFin) {
            item.modelNodes.tailFin.rotation.y = Math.sin(t * 9.0) * 0.35;
          }
          if (item.modelNodes?.auraParticles) {
            item.modelNodes.auraParticles.rotation.y += delta * 2.0;
          }
        } else if (type === 'tractoro_dinosauro') {
          // Tractoro Dinosauro in base: Golden tractor rumble & roaring T-Rex jaws
          const rumble = Math.sin(t * 16.0) * 0.04;
          item.innerModel.scale.set(2.4, 2.4, 2.4);
          item.innerModel.position.set(0, Math.abs(rumble), 0);
          if (item.modelNodes?.jaw) {
            item.modelNodes.jaw.rotation.x = -0.38 - Math.abs(Math.sin(t * 3.2)) * 0.22;
          }
          if (item.modelNodes?.armL && item.modelNodes?.armR) {
            item.modelNodes.armL.rotation.x = Math.sin(t * 4.5) * 0.25;
            item.modelNodes.armR.rotation.x = -Math.sin(t * 4.5) * 0.25;
          }
          if (item.modelNodes?.auraParticles) {
            item.modelNodes.auraParticles.rotation.y += delta * 1.8;
          }
        } else if (type === 'la_superior_combinacion') {
          // User request: "y weno... la animacion base,es como esta quieto pero con alguna microanimacion"
          // Stands firmly planted on the pedestal (quieto) with subtle breathing, head micro-scan, and resting arm/horn micro-twitches!
          const breath = 1.0 + Math.sin(t * 1.8) * 0.014;
          item.innerModel.scale.set(2.4, 2.4 * breath, 2.4);
          item.innerModel.position.set(0, 0, 0);
          item.innerModel.rotation.y = Math.sin(t * 0.85) * 0.06;

          // Keep colossal green legs firmly planted (quieto!)
          if (item.modelNodes?.legL && item.modelNodes?.legR) {
            item.modelNodes.legL.rotation.set(0, 0, 0);
            item.modelNodes.legR.rotation.set(0, 0, 0);
          }

          // Smokestack turret head stays focused forward
          if (item.modelNodes?.head) {
            item.modelNodes.head.rotation.set(0, 0, 0);
          }

          // Subtle micro-breathing on the white cannon arm & pink energy fist
          if (item.modelNodes?.armR && item.modelNodes?.armL) {
            item.modelNodes.armR.rotation.x = Math.sin(t * 1.8) * 0.06;
            item.modelNodes.armL.rotation.x = -Math.sin(t * 1.8) * 0.06;
            item.modelNodes.armR.rotation.z = -0.04;
            item.modelNodes.armL.rotation.z = 0.04;
          }

          // Subtle micro-twitch on the golden banana/dragon shoulder horns
          if (item.modelNodes?.wingL && item.modelNodes?.wingR) {
            const microTwitch = Math.sin(t * 2.2) * 0.035;
            item.modelNodes.wingL.rotation.z = microTwitch;
            item.modelNodes.wingR.rotation.z = -microTwitch;
          }

          // Front bronze waist wheels gentle micro-rocking
          if (item.modelNodes?.spiderLegs) {
            for (const wheel of item.modelNodes.spiderLegs) {
              wheel.rotation.z = Math.sin(t * 1.5) * 0.12;
            }
          }

          if (item.modelNodes?.auraParticles) {
            item.modelNodes.auraParticles.rotation.y += delta * 1.4;
          }
        } else if (type === 'ballerina_capuchina') {
          // Gentle graceful slow rotation
          item.innerModel.rotation.y += delta * 1.2;
          item.innerModel.rotation.z = Math.sin(t * 2.0) * 0.04;
        } else if (type === 'la_vaca_saturno') {
          // Cosmic slow gentle float
          item.innerModel.position.y = Math.sin(t * 1.5) * 0.06;
          item.innerModel.rotation.y = Math.sin(t * 0.8) * 0.15;
        } else if (type === 'fishini_mechinini') {
          // Cybernetic subtle idle
          item.innerModel.rotation.y = Math.sin(t * 1.2) * 0.12;
        } else if (type === 'tralalero_tralala') {
          // Gentle swimming rhythm in place
          item.innerModel.rotation.y = Math.sin(t * 2.0) * 0.18;
        } else if (type === 'garbagzilla') {
          // Imposing sentinel robot on pedestal with subtle hum
          const breath = 1.0 + Math.sin(t * 1.8) * 0.015;
          item.innerModel.scale.set(2.4, 2.4 * breath, 2.4);
          item.innerModel.rotation.y = Math.sin(t * 0.9) * 0.08;
        } else if (type === 'jetzilla') {
          // Jetzilla on pedestal:
          // User request:
          // "que cuando se haga un avion que saltey las piernas,brazos se ponganen el avion.
          //  tambien,que la vuelta que da que sea hacia un lado. osea que gire rapidamente.
          //  y que cuando se haga un transformer que las partes del cuerop salgan del avion."
          const cycleDuration = 8.5;
          const cycle = t % cycleDuration;
          const limbs = item.modelNodes?.robotLimbsGroup;
          const thruster = item.modelNodes?.jetFlame;
          const armL = item.modelNodes?.armL;
          const armR = item.modelNodes?.armR;
          const legL = item.modelNodes?.legL;
          const legR = item.modelNodes?.legR;

          if (limbs) {
            limbs.visible = true;
            limbs.scale.set(1, 1, 1);
          }

          if (cycle < 2.4) {
            // PHASE 1: Robot mode with subtle idling breathing hum (0.0s - 2.4s)
            const hum = 1.0 + Math.sin(t * 2.2) * 0.012;
            item.innerModel.scale.set(2.4, 2.4 * hum, 2.4);
            item.innerModel.position.set(0, Math.sin(t * 14.0) * 0.005, 0);
            item.innerModel.rotation.set(0, Math.sin(t * 1.2) * 0.02, 0);

            if (thruster) {
              thruster.visible = false;
            }
            if (armL && armR) {
              armL.position.set(-1.25, 3.1, 0);
              armR.position.set(1.25, 3.1, 0);
              armL.rotation.set(0.08 + Math.sin(t * 1.8) * 0.04, 0, 0.1);
              armR.rotation.set(0.08 - Math.sin(t * 1.8) * 0.04, 0, -0.1);
            }
            if (legL && legR) {
              legL.position.set(-0.62, 1.95, 0);
              legR.position.set(0.62, 1.95, 0);
              legL.rotation.set(0, 0, 0);
              legR.rotation.set(0, 0, 0);
            }
            if (item.modelNodes?.head) {
              item.modelNodes.head.rotation.set(0, 0, 0);
            }
          } else if (cycle < 3.6) {
            // PHASE 2: Jump into air & limbs fold flush into the plane (2.4s - 3.6s, 1.2s)
            const tJump = (cycle - 2.4) / 1.2; // 0 -> 1
            const jumpArc = Math.sin(tJump * Math.PI) * 1.6 + tJump * 1.1;
            item.innerModel.position.set(0, jumpArc, 0);
            item.innerModel.rotation.x = -0.42 * tJump;
            item.innerModel.rotation.z = Math.sin(tJump * Math.PI) * 0.08;
            item.innerModel.rotation.y = 0;

            if (thruster) {
              thruster.visible = true;
              const flameScale = Math.min(1.0, tJump * 1.4);
              thruster.scale.set(flameScale, flameScale, flameScale * 1.3);
            }

            // Legs fold backward under fuselage
            if (legL && legR) {
              const legFoldX = -1.65 * tJump;
              legL.rotation.set(legFoldX, 0, -0.18 * tJump);
              legR.rotation.set(legFoldX, 0, 0.18 * tJump);
              legL.position.set(-0.62 + tJump * 0.15, 1.95 + tJump * 0.45, -tJump * 0.65);
              legR.position.set(0.62 - tJump * 0.15, 1.95 + tJump * 0.45, -tJump * 0.65);
            }

            // Arms sweep and fold tight into side wings & fuselage
            if (armL && armR) {
              armL.rotation.set(-0.45 * tJump, -0.6 * tJump, -1.45 * tJump);
              armR.rotation.set(-0.45 * tJump, 0.6 * tJump, 1.45 * tJump);
              armL.position.set(-1.25 + tJump * 0.48, 3.1 + tJump * 0.15, -tJump * 0.35);
              armR.position.set(1.25 - tJump * 0.48, 3.1 + tJump * 0.15, -tJump * 0.35);
            }
          } else if (cycle < 4.6) {
            // PHASE 3: Rapid lateral side barrel roll ("gire rapidamente hacia un lado") (3.6s - 4.6s, 1.0s)
            const tRoll = (cycle - 3.6) / 1.0; // 0 -> 1
            const sideRollAngle = tRoll * Math.PI * 2; // Full 360-degree snap roll to the side

            item.innerModel.position.set(0, 1.1 + Math.sin(tRoll * Math.PI) * 0.3, 0);
            item.innerModel.rotation.z = sideRollAngle;
            item.innerModel.rotation.x = -0.42 + Math.sin(tRoll * Math.PI) * 0.08;
            item.innerModel.rotation.y = Math.sin(tRoll * Math.PI) * 0.15;

            if (thruster) {
              thruster.visible = true;
              const rollBoost = 1.25 + Math.sin(t * 30.0) * 0.2;
              thruster.scale.set(rollBoost, rollBoost, rollBoost * 1.5);
            }

            if (legL && legR) {
              legL.rotation.set(-1.65, 0, -0.18);
              legR.rotation.set(-1.65, 0, 0.18);
              legL.position.set(-0.47, 2.4, -0.65);
              legR.position.set(0.47, 2.4, -0.65);
            }
            if (armL && armR) {
              armL.rotation.set(-0.45, -0.6, -1.45);
              armR.rotation.set(-0.45, 0.6, 1.45);
              armL.position.set(-0.77, 3.25, -0.35);
              armR.position.set(0.77, 3.25, -0.35);
            }
          } else if (cycle < 5.8) {
            // PHASE 4: Supersonic jet cruising & banking above pedestal (4.6s - 5.8s, 1.2s)
            const tCruise = cycle - 4.6;
            item.innerModel.position.set(0, 1.1 + Math.sin(tCruise * 3.5) * 0.12, 0);
            item.innerModel.rotation.x = -0.42 + Math.sin(tCruise * 3.0) * 0.04;
            item.innerModel.rotation.z = Math.sin(tCruise * 3.5) * 0.1;
            item.innerModel.rotation.y = 0;

            if (thruster) {
              thruster.visible = true;
              const pulse = 1.0 + Math.sin(t * 25.0) * 0.2;
              thruster.scale.set(pulse, pulse, pulse * 1.3);
            }

            if (legL && legR) {
              legL.rotation.set(-1.65, 0, -0.18);
              legR.rotation.set(-1.65, 0, 0.18);
              legL.position.set(-0.47, 2.4, -0.65);
              legR.position.set(0.47, 2.4, -0.65);
            }
            if (armL && armR) {
              armL.rotation.set(-0.45, -0.6, -1.45);
              armR.rotation.set(-0.45, 0.6, 1.45);
              armL.position.set(-0.77, 3.25, -0.35);
              armR.position.set(0.77, 3.25, -0.35);
            }
          } else if (cycle < 7.0) {
            // PHASE 5: Transformer deployment - parts emerge and unfold from the jet back to robot! (5.8s - 7.0s, 1.2s)
            const tDeploy = (cycle - 5.8) / 1.2; // 0 -> 1
            const unfold = 1.0 - tDeploy; // 1 -> 0

            const landingThump = tDeploy > 0.85 ? Math.sin((tDeploy - 0.85) / 0.15 * Math.PI) * 0.1 : 0;
            item.innerModel.position.set(0, 1.1 * unfold + landingThump, 0);
            item.innerModel.rotation.x = -0.42 * unfold;
            item.innerModel.rotation.z = 0;
            item.innerModel.rotation.y = 0;

            if (thruster) {
              thruster.visible = tDeploy < 0.7;
              const dim = Math.max(0.01, 1.0 - tDeploy * 1.4);
              thruster.scale.set(dim, dim, dim);
            }

            // Legs unfold down out from fuselage
            if (legL && legR) {
              const legUnfoldX = -1.65 * unfold;
              legL.rotation.set(legUnfoldX, 0, -0.18 * unfold);
              legR.rotation.set(legUnfoldX, 0, 0.18 * unfold);
              legL.position.set(-0.47 - 0.15 * tDeploy, 2.4 - 0.45 * tDeploy, -0.65 * unfold);
              legR.position.set(0.47 + 0.15 * tDeploy, 2.4 - 0.45 * tDeploy, -0.65 * unfold);
            }

            // Arms pop out & unfold outward from wings and fuselage
            if (armL && armR) {
              armL.rotation.set(-0.45 * unfold, -0.6 * unfold, -1.45 * unfold + 0.1 * tDeploy);
              armR.rotation.set(-0.45 * unfold, 0.6 * unfold, 1.45 * unfold - 0.1 * tDeploy);
              armL.position.set(-0.77 - 0.48 * tDeploy, 3.25 - 0.15 * tDeploy, -0.35 * unfold);
              armR.position.set(0.77 + 0.48 * tDeploy, 3.25 - 0.15 * tDeploy, -0.35 * unfold);
            }
          } else {
            // PHASE 6: Robot stance continuation (7.0s - 8.5s)
            item.innerModel.position.set(0, 0, 0);
            item.innerModel.rotation.set(0, 0, 0);
            if (thruster) {
              thruster.visible = false;
            }
            if (legL && legR) {
              legL.position.set(-0.62, 1.95, 0);
              legR.position.set(0.62, 1.95, 0);
              legL.rotation.set(0, 0, 0);
              legR.rotation.set(0, 0, 0);
            }
            if (armL && armR) {
              armL.position.set(-1.25, 3.1, 0);
              armR.position.set(1.25, 3.1, 0);
              armL.rotation.set(0.08, 0, 0.1);
              armR.rotation.set(0.08, 0, -0.1);
            }
          }

          if (item.modelNodes?.auraParticles) {
            item.modelNodes.auraParticles.rotation.y += delta * 1.5;
          }
        } else if (type === 'el_toro_pistoloro') {
          // El Toro Pistoloro on pedestal: every 4s horse rears up ("iiiiha!") and returns smoothly to normal standing pose
          // Micro-animations on body during idle standing; heads strictly motionless (NO DE LA CABEZA)
          const cycle = t % 4.0;
          const isRearing = cycle >= 2.8 && cycle <= 3.8;
          let rearFactor = 0;
          if (isRearing) {
            const progress = (cycle - 2.8) / 1.0;
            rearFactor = Math.sin(progress * Math.PI);
          }

          // Living horse breathing & gentle idle rhythm on body while standing
          const horseBreath = 1.0 + Math.sin(t * 2.5) * 0.016;
          const idleBob = Math.sin(t * 2.5) * 0.018;
          item.innerModel.scale.set(2.4, 2.4 * (1.0 + (1.0 - rearFactor) * (horseBreath - 1.0)), 2.4);

          // Pitch entire horse body up and lift front off pedestal
          item.innerModel.position.set(0, 0.58 * rearFactor + (1.0 - rearFactor) * idleBob, 0);
          item.innerModel.rotation.set(-0.62 * rearFactor, 0, (1.0 - rearFactor) * Math.sin(t * 1.2) * 0.015);

          // Head completely motionless relative to body (STRICT CONSTRAINT: NO DE LA CABEZA)
          if (item.modelNodes?.horseHead) {
            item.modelNodes.horseHead.rotation.set(0, 0, 0);
          }
          if (item.modelNodes?.head) {
            item.modelNodes.head.rotation.set(0, 0, 0);
          }

          // Front legs lift up high and kick in the air during rearing
          if (item.modelNodes?.horseLegFL) {
            const kickFL = rearFactor > 0.25 ? Math.sin(t * 16.0) * 0.15 * rearFactor : 0;
            item.modelNodes.horseLegFL.rotation.x = -0.85 * rearFactor + kickFL;
          }
          if (item.modelNodes?.horseLegFR) {
            const kickFR = rearFactor > 0.25 ? Math.sin(t * 16.0) * 0.15 * rearFactor : 0;
            item.modelNodes.horseLegFR.rotation.x = -0.68 * rearFactor - kickFR;
          }

          // Hind legs support the weight and angle forward
          if (item.modelNodes?.horseLegBL) {
            item.modelNodes.horseLegBL.rotation.x = 0.42 * rearFactor;
          }
          if (item.modelNodes?.horseLegBR) {
            item.modelNodes.horseLegBR.rotation.x = 0.42 * rearFactor;
          }

          // Cowboy body balances and rears with horse
          if (item.modelNodes?.cowboyGroup) {
            item.modelNodes.cowboyGroup.rotation.x = 0.22 * rearFactor;
          }

          // Horse tail & cape billow with rearing motion + idle breeze swish
          if (item.modelNodes?.horseTail) {
            const idleTail = Math.sin(t * 3.5) * 0.12;
            item.modelNodes.horseTail.rotation.set(0.25 + 0.35 * rearFactor, (1.0 - rearFactor) * idleTail, 0);
          }
          if (item.modelNodes?.capeGroup) {
            const idleCape = Math.sin(t * 4.0) * 0.08;
            item.modelNodes.capeGroup.rotation.set(0.35 + 0.45 * rearFactor, 0, (1.0 - rearFactor) * idleCape);
          }

          // Revolver held ready, raised triumphantly to the sky during "iiiiha!"
          if (item.modelNodes?.armR) {
            const idleArmR = Math.sin(t * 1.8) * 0.04;
            item.modelNodes.armR.rotation.set(-1.1 - 0.45 * rearFactor + (1.0 - rearFactor) * idleArmR, 0, -0.25 * rearFactor);
          }
          if (item.modelNodes?.armL) {
            const idleArmL = Math.sin(t * 1.8) * 0.04;
            item.modelNodes.armL.rotation.set(-0.75 - 0.18 * rearFactor - (1.0 - rearFactor) * idleArmL, 0.12, 0);
          }

          // Green aura particles rotation
          if (item.modelNodes?.auraParticles) {
            item.modelNodes.auraParticles.rotation.y += delta * 1.5;
          }
        } else if (type === 'wreckzilla') {
          // STRICT NO-ANIMATION CONSTRAINT ON HEAD: Head/cab and jaw are 100% locked and motionless (NO DE LA CABEZA)
          // Heavy diesel engine idling rumble and hydraulic breathing on chassis/body
          const heavyBreathing = 1.0 + Math.sin(t * 2.0) * 0.016;
          const engineRumbleY = Math.sin(t * 16.0) * 0.008;
          const chassisSway = Math.sin(t * 1.2) * 0.015;

          item.innerModel.scale.set(2.4, 2.4 * heavyBreathing, 2.4);
          item.innerModel.rotation.set(0, chassisSway, 0);
          item.innerModel.position.set(0, engineRumbleY, 0);

          // Head and jaw completely locked (STRICT CONSTRAINT: NO DE LA CABEZA)
          if (item.modelNodes?.head) {
            item.modelNodes.head.rotation.set(0, 0, 0);
          }
          if (item.modelNodes?.jaw) {
            item.modelNodes.jaw.rotation.set(0, 0, 0);
          }

          // ONLY wrecking balls swing on their heavy chains in realistic counter-phase:
          if (item.modelNodes?.wreckingBallFront) {
            item.modelNodes.wreckingBallFront.rotation.x = Math.sin(t * 2.5) * 0.38;
            item.modelNodes.wreckingBallFront.rotation.z = Math.cos(t * 1.5) * 0.12;
          }

          if (item.modelNodes?.wreckingBallBack) {
            item.modelNodes.wreckingBallBack.rotation.x = -Math.sin(t * 2.5 + 0.6) * 0.38;
            item.modelNodes.wreckingBallBack.rotation.z = -Math.cos(t * 1.5) * 0.12;
          }

          if (item.modelNodes?.auraParticles) {
            item.modelNodes.auraParticles.rotation.y += delta * 1.5;
          }
        } else if (type === 'vulkarion') {
          // Vulkarion on pedestal: Draconic body breathing & magma hovering
          // STRICT CONSTRAINT: Heads are 100% locked and stationary (NO DE LA CABEZA)
          const dragonBreath = 1.0 + Math.sin(t * 2.2) * 0.018;
          const magmaHoverY = Math.sin(t * 1.6) * 0.028;
          const majesticSway = Math.sin(t * 1.1) * 0.02;

          item.innerModel.scale.set(2.4, 2.4 * dragonBreath, 2.4);
          item.innerModel.rotation.set(0, majesticSway, 0);
          item.innerModel.position.set(0, magmaHoverY, 0);

          // Heads and tail strictly locked (NO DE LA CABEZA)
          if (item.modelNodes?.dragonHeadC) {
            item.modelNodes.dragonHeadC.rotation.set(0, 0, 0);
          }
          if (item.modelNodes?.dragonHeadL) {
            item.modelNodes.dragonHeadL.rotation.set(0, 0, 0);
          }
          if (item.modelNodes?.dragonHeadR) {
            item.modelNodes.dragonHeadR.rotation.set(0, 0, 0);
          }
          if (item.modelNodes?.tailFin) {
            item.modelNodes.tailFin.rotation.set(0, 0, 0);
          }

          // Dragon wings micro-breathing flex (body wings, NOT head)
          if (item.modelNodes?.wingL && item.modelNodes?.wingR) {
            const wingFlex = Math.sin(t * 2.2) * 0.06;
            item.modelNodes.wingL.rotation.z = -0.12 + wingFlex;
            item.modelNodes.wingR.rotation.z = 0.12 - wingFlex;
          }

          // 2-second fire cycle on pedestal: shoots blazing streams of fire for ~0.85s every 2s
          const fireCycle = (t % 2.0);
          const isFiring = fireCycle >= 0.9 && fireCycle <= 1.8;
          const fireProgress = isFiring ? (fireCycle - 0.9) / 0.9 : 0;
          const flameScale = isFiring ? Math.sin(fireProgress * Math.PI) * 1.45 : 0.001;

          // Unleash roaring fire emitters from all 3 heads
          if (item.modelNodes?.fireEmitters) {
            for (const emitter of item.modelNodes.fireEmitters) {
              emitter.visible = isFiring;
              emitter.scale.set(flameScale, flameScale, flameScale * 1.35);
              if (isFiring) {
                emitter.rotation.z = Math.sin(t * 26.0) * 0.22;
              }
            }
          }

          if (item.modelNodes?.auraParticles) {
            item.modelNodes.auraParticles.rotation.y += delta * 1.5;
          }
        } else if (type === 'strawberry_elephant') {
          // STRICT NO-ANIMATION CONSTRAINT ON HEAD: Head completely stationary and locked! (NO DE LA CABEZA)
          // Body organic breathing pulse and gentle idle hovering weight shifts
          const breath = 1.0 + Math.sin(t * 2.0) * 0.02;
          const subtleHoverY = Math.sin(t * 1.5) * 0.035;
          const gentleYaw = Math.sin(t * 1.0) * 0.025;

          item.innerModel.scale.set(2.4, 2.4 * breath, 2.4);
          item.innerModel.rotation.set(0, gentleYaw, 0);
          item.innerModel.position.set(0, subtleHoverY, 0);

          // Head strictly locked and motionless (NO DE LA CABEZA!)
          if (item.modelNodes?.head) {
            item.modelNodes.head.rotation.set(0, 0, 0);
          }
          if (item.modelNodes?.earL) {
            item.modelNodes.earL.rotation.set(0, 0, 0);
          }
          if (item.modelNodes?.earR) {
            item.modelNodes.earR.rotation.set(0, 0, 0);
          }
          if (item.modelNodes?.leafCrown) {
            item.modelNodes.leafCrown.rotation.set(0, 0, 0);
          }

          // Trunk gentle micro-motion only, head does NOT move
          if (item.modelNodes?.trunk) {
            item.modelNodes.trunk.rotation.x = -0.15 + Math.sin(t * 1.6) * 0.09;
            item.modelNodes.trunk.rotation.y = 0;
          }

          // Tail gentle breeze swish (body tail, not head)
          if (item.modelNodes?.tailFin) {
            item.modelNodes.tailFin.rotation.z = Math.sin(t * 2.4) * 0.14;
          }

          // Strawberry Sparkle Aura rotation
          if (item.modelNodes?.auraParticles) {
            item.modelNodes.auraParticles.rotation.y += delta * 1.6;
          }
        } else if (type === 'la_grande_combinacion') {
          // La Grande Combinacion: Grand Secret Titan on pedestal
          // STRICT CONSTRAINT: Head and jaw are completely motionless and locked! (NO DE LA CABEZA)
          // Grand cosmic body breathing, gentle levitation hover & sentinel arm/shark micro-movements
          const breath = 1.0 + Math.sin(t * 2.0) * 0.018;
          const titanHoverY = Math.sin(t * 1.4) * 0.035;
          const titanSway = Math.sin(t * 0.9) * 0.03;

          item.innerModel.scale.set(2.4, 2.4 * breath, 2.4);
          item.innerModel.rotation.set(0, titanSway, 0);
          item.innerModel.position.set(0, titanHoverY, 0);

          // Head strictly locked (NO DE LA CABEZA)
          if (item.modelNodes?.head) {
            item.modelNodes.head.rotation.set(0, 0, 0);
          }
          if (item.modelNodes?.jaw) {
            item.modelNodes.jaw.rotation.set(0, 0, 0);
          }

          // Body micro-animations:
          // Shark body & pectoral fin (armL) gentle swimming undulation / breathing flex
          if (item.modelNodes?.armL) {
            item.modelNodes.armL.rotation.set(
              0.18 + Math.sin(t * 1.6) * 0.04,
              Math.sin(t * 1.2) * 0.03,
              0.12 + Math.cos(t * 1.6) * 0.03
            );
          }

          // Waffle arm (armR) rhythmic sentinel posture flex
          if (item.modelNodes?.armR) {
            item.modelNodes.armR.rotation.set(
              -0.35 + Math.sin(t * 1.8) * 0.04,
              0,
              -0.15 + Math.cos(t * 1.5) * 0.03
            );
          }

          // Secret energy aura particles rotation
          if (item.modelNodes?.auraParticles) {
            item.modelNodes.auraParticles.rotation.y += delta * 1.8;
          }
        } else if (type === 'frigo_camelo') {
          // Refrigerator camel breathing and compressor rhythm
          const breath = 1.0 + Math.sin(t * 2.0) * 0.018;
          item.innerModel.scale.set(2.4, 2.4 * breath, 2.4);
          item.innerModel.position.set(0, Math.sin(t * 2.0) * 0.02, 0);
          item.innerModel.rotation.y = Math.sin(t * 1.0) * 0.06;
        } else if (type === 'rhino_tosterino') {
          // Heavy steel rhino steady presence & body breathing
          const breath = 1.0 + Math.sin(t * 1.8) * 0.018;
          item.innerModel.scale.set(2.4, 2.4 * breath, 2.4);
          item.innerModel.position.set(0, Math.sin(t * 1.8) * 0.018, 0);
          item.innerModel.rotation.y = Math.sin(t * 0.9) * 0.06;
        } else if (type === 'antonioo') {
          // Executive businessman standing tall with dignified body breathing & poise
          const breath = 1.0 + Math.sin(t * 2.2) * 0.018;
          item.innerModel.scale.set(2.4, 2.4 * breath, 2.4);
          item.innerModel.position.set(0, Math.sin(t * 2.2) * 0.015, 0);
          item.innerModel.rotation.y = Math.sin(t * 1.0) * 0.06;
        } else if (type === 'tirilikalika_tirilikalika') {
          // Mechanical frost bird body calm hover & breathing
          const breath = 1.0 + Math.sin(t * 2.4) * 0.02;
          item.innerModel.scale.set(2.4, 2.4 * breath, 2.4);
          item.innerModel.position.set(0, Math.sin(t * 2.4) * 0.025, 0);
          item.innerModel.rotation.y = Math.sin(t * 1.2) * 0.07;
        } else if (type === 'blabla_car') {
          const breath = 1.0 + Math.sin(t * 2.0) * 0.015;
          item.innerModel.scale.set(1.1, 1.1 * breath, 1.1);
        } else if (type === 'la_correa_di_papa') {
          const hop = Math.abs(Math.sin(t * 4.0)) * 0.15;
          item.innerModel.scale.set(1.3, 1.3, 1.3);
          item.innerModel.position.set(0, hop, 0);
        } else if (type === 'rodelo_dona') {
          const hover = Math.sin(t * 2.5) * 0.12;
          item.innerModel.scale.set(1.2, 1.2, 1.2);
          item.innerModel.position.set(0, hover, 0);
        } else if (type === 'el_castigo_combinacion') {
          const hover = Math.sin(t * 2.2) * 0.1;
          item.innerModel.scale.set(1.2, 1.2, 1.2);
          item.innerModel.position.set(0, hover, 0);
        } else if (type === 'toc_toc_sahur') {
          const breath = 1.0 + Math.sin(t * 1.8) * 0.012;
          item.innerModel.scale.set(1.1, 1.1 * breath, 1.1);
        } else if (type === 'din_gori_gorgoni') {
          // 5.5s Cycle: Normal Idle -> Aiming ("apunta") -> Firing L & R ("dispara") -> Return Normal ("se pone normal")
          const cycle = t % 5.5;
          const breath = 1.0 + Math.sin(t * 2.0) * 0.012;
          let aimBlend = 0;
          let recoilLean = 0;
          if (cycle >= 2.2 && cycle < 2.9) {
            aimBlend = (cycle - 2.2) / 0.7; // Raising weapons to aim
          } else if (cycle >= 2.9 && cycle < 4.1) {
            aimBlend = 1.0; // Locked & firing
            if (cycle < 3.45) {
              const pL = (cycle - 2.9) / 0.55;
              recoilLean = Math.sin(Math.min(1, pL * 2.5) * Math.PI) * 0.05;
            } else {
              const pR = (cycle - 3.45) / 0.55;
              recoilLean = Math.sin(Math.min(1, pR * 2.5) * Math.PI) * 0.05;
            }
          } else if (cycle >= 4.1 && cycle < 4.85) {
            aimBlend = 1.0 - (cycle - 4.1) / 0.75; // Lowering arms back to normal
          }
          item.innerModel.scale.set(2.4, 2.4 * breath, 2.4);
          item.innerModel.position.set(0, Math.sin(t * 2.0) * 0.018, -recoilLean * 1.4);
          item.innerModel.rotation.x = 0.05 * aimBlend - recoilLean * 0.6;
          item.innerModel.rotation.y = (1.0 - aimBlend) * Math.sin(t * 1.0) * 0.06;
        } else if (type === 'timer_octopusi') {
          const breath = 1.0 + Math.sin(t * 2.2) * 0.015;
          item.innerModel.scale.set(2.4, 2.4 * breath, 2.4);
          item.innerModel.position.set(0, Math.sin(t * 2.2) * 0.025, 0);
          item.innerModel.rotation.y = Math.sin(t * 0.9) * 0.07;
        } else if (type === 'super_cannone') {
          // Completely still sentinel stance on pedestal!
          item.innerModel.scale.set(2.4, 2.4, 2.4);
          item.innerModel.position.set(0, 0, 0);
          item.innerModel.rotation.set(0, 0, 0);
        } else if (type === 'il_chancle_di_mama') {
          const hop = Math.abs(Math.sin(t * 4.0)) * 0.2;
          item.innerModel.scale.set(1.4, 1.4, 1.4);
          item.innerModel.position.set(0, hop, 0);
        } else if (type === 'las_vacas_saturno_saturnitas') {
          const breath = 1.0 + Math.sin(t * 2.0) * 0.015;
          item.innerModel.scale.set(1.2, 1.2 * breath, 1.2);
          item.innerModel.position.set(0, Math.sin(t * 1.5) * 0.03, 0);
        } else {
          // Default calm idle body breathing & gentle hover
          const breath = 1.0 + Math.sin(t * 2.5) * 0.02;
          item.innerModel.scale.set(2.4, 2.4 * breath, 2.4);
          item.innerModel.position.set(0, Math.sin(t * 2.5) * 0.02, 0);
          item.innerModel.rotation.y = Math.sin(t * 1.6) * 0.08;
        }
      }

      // Dynamic sub-part animations tailored to each character
      if (item.modelNodes) {
        const t = item.animTime;
        const type = item.type;

        // Blabla Car: 7s Cycle (3s looking around -> 4s mouth open + "¡BLA BLA!" speech bubble)
        if (type === 'blabla_car') {
          const cycle = t % 7.0;
          const nodes = item.modelNodes;
          if (cycle < 3.0) {
            // PHASE 1: 3 SECONDS LOOKING AROUND (mouth closed, bubble hidden, eyes scanning)
            if (nodes.blablaMouth) {
              nodes.blablaMouth.rotation.x = THREE.MathUtils.lerp(nodes.blablaMouth.rotation.x, 0, delta * 12);
            }
            if (nodes.blablaBubble) {
              nodes.blablaBubble.scale.set(0.001, 0.001, 0.001);
            }
            if (nodes.blablaEyeL && nodes.blablaEyeR) {
              let targetLookX = 0;
              let targetLookY = 0;
              if (cycle < 1.0) {
                targetLookX = -0.16;
                targetLookY = 0.04;
              } else if (cycle < 2.0) {
                targetLookX = 0.16;
                targetLookY = -0.02;
              } else {
                targetLookX = 0;
                targetLookY = 0.12;
              }
              nodes.blablaEyeL.position.x = THREE.MathUtils.lerp(nodes.blablaEyeL.position.x, targetLookX, delta * 10);
              nodes.blablaEyeL.position.y = THREE.MathUtils.lerp(nodes.blablaEyeL.position.y, targetLookY, delta * 10);
              nodes.blablaEyeR.position.x = THREE.MathUtils.lerp(nodes.blablaEyeR.position.x, targetLookX, delta * 10);
              nodes.blablaEyeR.position.y = THREE.MathUtils.lerp(nodes.blablaEyeR.position.y, targetLookY, delta * 10);
            }
            item.innerModel.position.y = Math.sin(t * 3.5) * 0.02;
            item.innerModel.rotation.z = Math.sin(t * 2.0) * 0.015;
            item.innerModel.rotation.x = 0;
          } else {
            // PHASE 2: 4 SECONDS MOUTH OPEN + SPEECH BUBBLE "¡BLA BLA!"
            const speakTime = cycle - 3.0;
            if (nodes.blablaMouth) {
              const openTransition = speakTime < 0.25 ? (speakTime / 0.25) : speakTime > 3.7 ? (4.0 - speakTime) / 0.3 : 1.0;
              const chatter = Math.sin(speakTime * 14.0) * 0.12;
              nodes.blablaMouth.rotation.x = (0.52 + chatter) * openTransition;
            }
            if (nodes.blablaBubble) {
              const popIn = speakTime < 0.25 ? (speakTime / 0.25) : speakTime > 3.7 ? (4.0 - speakTime) / 0.3 : 1.0;
              const wobble = 1.0 + Math.sin(speakTime * 12.0) * 0.08;
              const s = Math.max(0.001, popIn * wobble);
              nodes.blablaBubble.scale.set(s * 4.2, s * 2.1, 1.0);
            }
            if (nodes.blablaEyeL && nodes.blablaEyeR) {
              nodes.blablaEyeL.position.x = THREE.MathUtils.lerp(nodes.blablaEyeL.position.x, 0, delta * 12);
              nodes.blablaEyeL.position.y = THREE.MathUtils.lerp(nodes.blablaEyeL.position.y, 0, delta * 12);
              nodes.blablaEyeR.position.x = THREE.MathUtils.lerp(nodes.blablaEyeR.position.x, 0, delta * 12);
              nodes.blablaEyeR.position.y = THREE.MathUtils.lerp(nodes.blablaEyeR.position.y, 0, delta * 12);
            }
            item.innerModel.position.y = Math.abs(Math.sin(speakTime * 14.0)) * 0.08;
            item.innerModel.rotation.x = Math.sin(speakTime * 14.0) * 0.02;
          }
          if (nodes.auraParticles) {
            nodes.auraParticles.rotation.y += delta * 2.0;
          }
        } else if (type === 'la_correa_di_papa') {
          const nodes = item.modelNodes;
          if (nodes.correaTail) {
            nodes.correaTail.rotation.z = Math.sin(t * 10.0) * 0.55;
            nodes.correaTail.rotation.x = Math.cos(t * 7.0) * 0.35;
          }
          if (nodes.correaEyes) {
            nodes.correaEyes.position.y = 1.45 + Math.sin(t * 4.0) * 0.05;
          }
          if (nodes.auraParticles) {
            nodes.auraParticles.rotation.y += delta * 2.0;
          }
        } else if (type === 'rodelo_dona') {
          const nodes = item.modelNodes;
          if (nodes.donutMesh) {
            nodes.donutMesh.rotation.z += delta * 4.5;
            nodes.donutMesh.rotation.y = Math.sin(t * 1.8) * 0.2;
          }
          if (nodes.auraParticles) {
            nodes.auraParticles.rotation.y += delta * 2.2;
          }
        } else if (type === 'el_castigo_combinacion') {
          const nodes = item.modelNodes;
          if (nodes.castigoChancla) {
            nodes.castigoChancla.rotation.z = Math.sin(t * 5.0) * 0.3;
            nodes.castigoChancla.position.y = 1.25 + Math.abs(Math.sin(t * 5.0)) * 0.25;
          }
          if (nodes.castigoCorrea) {
            nodes.castigoCorrea.rotation.z = -Math.sin(t * 6.0) * 0.3;
            nodes.castigoCorrea.rotation.x = Math.sin(t * 8.0) * 0.2;
          }
          if (nodes.auraParticles) {
            nodes.auraParticles.rotation.y += delta * 2.5;
          }
        } else if (type === 'toc_toc_sahur') {
          const cycle = t % 6.0;
          const nodes = item.modelNodes;
          if (nodes.doorKnocker) {
            if (cycle < 1.2) {
              nodes.doorKnocker.rotation.x = Math.abs(Math.sin(cycle * 16.0)) * 0.5;
            } else {
              nodes.doorKnocker.rotation.x = 0;
            }
          }
          if (nodes.doorPanel) {
            if (cycle < 2.5) {
              nodes.doorPanel.rotation.y = THREE.MathUtils.lerp(nodes.doorPanel.rotation.y, 0, delta * 10);
            } else if (cycle < 3.2) {
              const progress = (cycle - 2.5) / 0.7;
              nodes.doorPanel.rotation.y = progress * Math.PI;
            } else if (cycle < 5.3) {
              nodes.doorPanel.rotation.y = THREE.MathUtils.lerp(nodes.doorPanel.rotation.y, Math.PI, delta * 10);
            } else {
              const progress = (cycle - 5.3) / 0.7;
              nodes.doorPanel.rotation.y = Math.PI + progress * Math.PI;
            }
          }
          if (nodes.auraParticles) {
            nodes.auraParticles.rotation.y += delta * 2.0;
          }
        }

        // Gigalitraktos Spidorobos: Trembling tractor body & glowing yellow eyes
        // User request: "y que no se mueva la cara en la bse... solo el tractor (las patas.. bueno que tiemblen un poco)"
        if (type === 'gigalitraktros_spidodobos') {
          if (item.modelNodes.chassisGroup) {
            const rumbleY = Math.sin(t * 38) * 0.016;
            const rumbleX = Math.cos(t * 42) * 0.012;
            const rumbleRotZ = Math.sin(t * 35) * 0.009;
            item.modelNodes.chassisGroup.position.set(rumbleX, 1.35 + rumbleY, 0);
            item.modelNodes.chassisGroup.rotation.z = rumbleRotZ;
          }
          if (item.modelNodes.yellowEyes) {
            const eyePulse = 1.0 + Math.sin(t * 12) * 0.2;
            item.modelNodes.yellowEyes.forEach((el) => {
              el.scale.set(eyePulse, eyePulse, eyePulse);
            });
          }
          // Spider legs tremble a little bit in place
          // User request: "(las patas.. bueno que tiemblen un poco)"
          if (item.modelNodes.spiderLegs) {
            for (let l = 0; l < item.modelNodes.spiderLegs.length; l++) {
              const isRight = l >= 4;
              const trembleY = Math.sin(t * 36 + l * 0.8) * 0.012;
              const trembleZ = Math.sin(t * 32 + l * 0.8) * 0.008;
              item.modelNodes.spiderLegs[l].position.y = 1.35 + trembleY;
              item.modelNodes.spiderLegs[l].rotation.z = (isRight ? -0.05 : 0.05) + trembleZ;
            }
          }
        }

        if (item.modelNodes.head) {
          // STRICT CONSTRAINT: "NO DE LA CABEZA" — Heads remain strictly stationary and locked at (0,0,0)
          // All life and motion is expressed through the body, arms, wings, legs, tails, and breath!
          item.modelNodes.head.rotation.set(0, 0, 0);
          if (type === 'gigalitraktros_spidodobos') {
            item.modelNodes.head.position.set(0, 2.35, -0.15);
          }
        }
        if (item.modelNodes.armL && item.modelNodes.armR) {
          if (type === 'garbagzilla') {
            // Powerful robotic sentinel pose with hydraulic breathing & flashing beacons
            item.modelNodes.armL.rotation.x = 0.14 + Math.sin(t * 2.0) * 0.1;
            item.modelNodes.armR.rotation.x = 0.14 - Math.sin(t * 2.0) * 0.1;
            item.modelNodes.armL.rotation.z = 0.09;
            item.modelNodes.armR.rotation.z = -0.09;
            if (item.modelNodes.backContainer) {
              item.modelNodes.backContainer.rotation.x = Math.sin(t * 1.8) * 0.025;
            }
            if (item.modelNodes.gzBeacons) {
              item.modelNodes.gzBeacons.forEach((bcn, bIdx) => {
                const mat = bcn.material as THREE.MeshStandardMaterial;
                if (mat && 'emissiveIntensity' in mat) {
                  mat.emissiveIntensity = Math.sin(t * 6.0 + bIdx * Math.PI) > 0 ? 1.8 : 0.45;
                }
              });
            }
          } else if (type === 'jetzilla') {
            item.modelNodes.armL.rotation.x = 0.12 + Math.sin(t * 1.6) * 0.08;
            item.modelNodes.armR.rotation.x = 0.12 - Math.sin(t * 1.6) * 0.08;
            item.modelNodes.armL.rotation.z = 0.06;
            item.modelNodes.armR.rotation.z = -0.06;
          } else if (type === 'din_gori_gorgoni') {
            // Aim & Fire Cycle (5.5s): 0-2.2 normal -> 2.2-2.9 aim -> 2.9-3.45 fire L -> 3.45-4.1 fire R -> 4.1-4.85 return normal
            const cycle = t % 5.5;
            let aimFactor = 0;
            let fireL = 0;
            let fireR = 0;
            let rocketProgL = 0;
            let rocketProgR = 0;

            if (cycle >= 2.2 && cycle < 2.9) {
              aimFactor = (cycle - 2.2) / 0.7;
            } else if (cycle >= 2.9 && cycle < 4.1) {
              aimFactor = 1.0;
              if (cycle < 3.45) {
                const pL = (cycle - 2.9) / 0.55;
                fireL = pL < 0.32 ? Math.sin((pL / 0.32) * Math.PI) : 0;
                rocketProgL = pL;
              } else {
                const pR = (cycle - 3.45) / 0.65;
                fireR = pR < 0.3 ? Math.sin((pR / 0.3) * Math.PI) : 0;
                rocketProgR = pR;
              }
            } else if (cycle >= 4.1 && cycle < 4.85) {
              aimFactor = 1.0 - (cycle - 4.1) / 0.75;
            }

            const baseIdleL = 0.08 + Math.sin(t * 2.2) * 0.05;
            const baseIdleR = 0.08 - Math.sin(t * 2.2) * 0.05;
            // Raised aim pitches forward arm up (-0.52 rad) + recoil kicks arm upward (-0.36 rad)
            item.modelNodes.armL.rotation.x = THREE.MathUtils.lerp(baseIdleL, -0.42, aimFactor) - fireL * 0.34;
            item.modelNodes.armR.rotation.x = THREE.MathUtils.lerp(baseIdleR, -0.42, aimFactor) - fireR * 0.34;
            item.modelNodes.armL.position.z = -fireL * 0.16;
            item.modelNodes.armR.position.z = -fireR * 0.16;
            item.modelNodes.armL.rotation.z = 0.04;
            item.modelNodes.armR.rotation.z = -0.04;

            if (item.modelNodes.dinGoriFlashL) {
              item.modelNodes.dinGoriFlashL.visible = fireL > 0.08;
              const fScale = 0.6 + fireL * 1.1;
              item.modelNodes.dinGoriFlashL.scale.set(fScale, fScale, fScale * 1.3);
            }
            if (item.modelNodes.dinGoriFlashR) {
              item.modelNodes.dinGoriFlashR.visible = fireR > 0.08;
              const fScaleR = 0.6 + fireR * 1.1;
              item.modelNodes.dinGoriFlashR.scale.set(fScaleR, fScaleR, fScaleR * 1.3);
            }
            if (item.modelNodes.dinGoriRocketL) {
              item.modelNodes.dinGoriRocketL.visible = rocketProgL > 0.01 && rocketProgL < 0.92;
              item.modelNodes.dinGoriRocketL.position.z = 0.82 + rocketProgL * 3.8;
            }
            if (item.modelNodes.dinGoriRocketR) {
              item.modelNodes.dinGoriRocketR.visible = rocketProgR > 0.01 && rocketProgR < 0.92;
              item.modelNodes.dinGoriRocketR.position.z = 0.82 + rocketProgR * 3.8;
            }
          }
        }
        if (type === 'timer_octopusi') {
          const nodes = item.modelNodes;
          if (nodes.clockSecondHand) nodes.clockSecondHand.rotation.z = -t * 1.8;
          if (nodes.clockMinuteHand) nodes.clockMinuteHand.rotation.z = -t * 0.35;
          if (nodes.clockHourHand) nodes.clockHourHand.rotation.z = -t * 0.08;
          if (nodes.clockGears) {
            nodes.clockGears.forEach((g, idx) => {
              g.rotation.y += delta * (idx % 2 === 0 ? 1.8 : -1.8);
            });
          }
          if (nodes.bellHammer) {
            nodes.bellHammer.rotation.z = Math.sin(t * 26.0) * 0.32;
          }
          if (nodes.octoTentacles) {
            nodes.octoTentacles.forEach((tentacle, idx) => {
              const phase = t * 2.8 + idx * 0.8;
              tentacle.rotation.x = Math.sin(phase) * 0.08;
              tentacle.rotation.z = Math.cos(phase * 0.85) * 0.06;
            });
          }
        }
        if (type === 'super_cannone') {
          // On Base: compact siege cart with subtle hydraulic breathing, head scanning micro-animations, and periodic mouth cannon fire!
          const nodes = item.modelNodes;
          const baseY = [2.62, 2.54, 2.62];
          const baseZ = [0.4, 0.52, 0.4];
          const cycle = t % 5.0;
          if (nodes.scCartGroup) {
            nodes.scCartGroup.position.y = Math.sin(t * 2.4) * 0.032;
            nodes.scCartGroup.rotation.x = Math.sin(t * 1.2) * 0.012;
          }
          if (nodes.scLegs) {
            nodes.scLegs.forEach((leg, lIdx) => {
              leg.rotation.x = Math.sin(t * 2.4 + lIdx * 0.5) * 0.022;
            });
          }
          if (nodes.scWheels) {
            nodes.scWheels.forEach((wheel) => {
              wheel.rotation.x = Math.sin(t * 1.8) * 0.028;
            });
          }
          if (nodes.scHeads && nodes.scHeads.length === 3) {
            const idleFreqs = [2.6, 3.2, 2.9];
            for (let i = 0; i < 3; i++) {
              // Firing windows: Head 0 @ 2.2..3.0, Head 1 @ 2.7..3.5, Head 2 @ 3.2..4.0
              const startT = 2.2 + i * 0.5;
              let prog = -1;
              if (cycle >= startT && cycle < startT + 0.8) {
                prog = (cycle - startT) / 0.8;
              }
              const flashVal =
                prog >= 0 && prog < 0.28 ? Math.sin((prog / 0.28) * Math.PI) : 0;

              const idleBob = Math.sin(t * idleFreqs[i] + i * 1.35) * 0.045;
              const idleYaw = Math.sin(t * 1.15 + i * 2.1) * 0.055;
              const idlePitch = Math.cos(t * 1.9 + i * 0.9) * 0.035;

              nodes.scHeads[i].position.y = baseY[i] + idleBob;
              nodes.scHeads[i].position.z = baseZ[i] - flashVal * 0.14;
              nodes.scHeads[i].rotation.y = idleYaw * (1 - flashVal);
              nodes.scHeads[i].rotation.x = idlePitch - flashVal * 0.2;

              if (nodes.scFlashes && nodes.scFlashes[i]) {
                nodes.scFlashes[i].visible = flashVal > 0.08;
                const fs = 0.65 + flashVal * 1.15;
                nodes.scFlashes[i].scale.set(fs, fs, fs * 1.35);
              }
              if (nodes.scBombs && nodes.scBombs[i]) {
                const showBomb = prog >= 0.02 && prog < 0.94;
                nodes.scBombs[i].visible = showBomb;
                if (showBomb) {
                  nodes.scBombs[i].position.z = 0.82 + prog * 4.4;
                  nodes.scBombs[i].position.y = Math.sin(prog * Math.PI) * 0.3 - prog * 0.14;
                  nodes.scBombs[i].rotation.x += delta * 10.0;
                }
              }
            }
          }
        }
        if (item.modelNodes.wingL && item.modelNodes.wingR) {
          const isAnyLucky =
            type === 'lucky_block' ||
            type === 'lucky_block_mythic' ||
            type === 'lucky_block_secret' ||
            type === 'lucky_block_eternal' ||
            type === 'lucky_block_admin';

          if (isAnyLucky) {
            const flap = Math.sin(t * 18) * 0.75;
            item.modelNodes.wingL.rotation.z = -0.2 + flap;
            item.modelNodes.wingR.rotation.z = 0.2 - flap;
          } else if (type === 'ballerina_capuchina') {
            const tutusway = Math.sin(t * 6) * 0.35;
            item.modelNodes.wingL.rotation.z = tutusway;
            item.modelNodes.wingR.rotation.z = -tutusway;
          } else if (type === 'capuchino_asasino') {
            // Twin katanas slashing
            item.modelNodes.wingL.rotation.x = Math.sin(t * 5.5) * 0.6;
            item.modelNodes.wingR.rotation.x = -Math.sin(t * 5.5) * 0.6;
          } else if (type === 'tim_chesse') {
            // Suited rat swagger groove arm swing
            item.modelNodes.wingL.rotation.x = Math.sin(t * 5.5) * 0.6;
            item.modelNodes.wingR.rotation.x = -Math.sin(t * 5.5) * 0.6;
            item.modelNodes.wingL.rotation.z = 0.15 + Math.cos(t * 4.0) * 0.2;
            item.modelNodes.wingR.rotation.z = -0.15 - Math.cos(t * 4.0) * 0.2;
          } else if (type === 'noobinini_pizzanini') {
            // Waving pizza slice in right hand, dancing left hand
            item.modelNodes.wingR.rotation.x = -0.3 + Math.sin(t * 6.0) * 0.5;
            item.modelNodes.wingR.rotation.z = -0.2 + Math.cos(t * 5.0) * 0.3;
            item.modelNodes.wingL.rotation.x = Math.sin(t * 5.0) * 0.45;
          } else if (type === 'fluriflura') {
            // Penguin flippers flapping rapidly
            const flap = Math.sin(t * 12.0) * 0.65;
            item.modelNodes.wingL.rotation.z = flap;
            item.modelNodes.wingR.rotation.z = -flap;
            item.modelNodes.wingL.rotation.x = Math.cos(t * 8.0) * 0.3;
            item.modelNodes.wingR.rotation.x = Math.cos(t * 8.0) * 0.3;
          } else if (type === 'talpa_di_fero') {
            // Steampunk mole digging motion with brass claws and drill
            item.modelNodes.wingL.rotation.x = Math.sin(t * 6.5) * 0.7;
            item.modelNodes.wingR.rotation.x = -Math.sin(t * 6.5) * 0.7;
            item.modelNodes.wingL.rotation.y = Math.cos(t * 5.0) * 0.25;
            item.modelNodes.wingR.rotation.y = -Math.cos(t * 5.0) * 0.25;
          } else if (type === 'fishini_mechinini') {
            // Mech waving friendly greeting with right arm
            item.modelNodes.wingR.rotation.z = -0.4 + Math.sin(t * 7.0) * 0.45;
            item.modelNodes.wingR.rotation.x = -0.2 + Math.cos(t * 5.0) * 0.25;
            item.modelNodes.wingL.rotation.x = Math.sin(t * 3.5) * 0.25;
          } else if (type === 'agarrini_la_palini') {
            // Pickaxe swinging mining motion
            item.modelNodes.wingR.rotation.x = Math.sin(t * 6.0) * 0.8;
            item.modelNodes.wingL.rotation.x = -Math.sin(t * 4.0) * 0.3;
          } else if (type === 'le_abrancinni_patatas') {
            // Eating delicious french fries motion
            item.modelNodes.wingR.rotation.x = -0.7 + Math.sin(t * 4.5) * 0.35;
            item.modelNodes.wingL.rotation.x = Math.sin(t * 3.5) * 0.25;
          } else if (type === 'antonioo') {
            // Subtle arm touch / cuff adjustment micro-motion
            item.modelNodes.wingR.rotation.x = -0.25 + Math.sin(t * 0.8) * 0.05;
            item.modelNodes.wingL.rotation.x = Math.sin(t * 0.8) * 0.04;
          } else if (type === 'tirilikalika_tirilikalika') {
            // Subtle wing feather twitch
            item.modelNodes.wingL.rotation.z = Math.sin(t * 2.2) * 0.04;
            item.modelNodes.wingR.rotation.z = -Math.sin(t * 2.2) * 0.04;
          } else if (type === 'jetzilla') {
            // Swept mecha delta-wing flare & subtle thruster hum on pedestal
            item.modelNodes.wingL.rotation.y = Math.sin(t * 2.0) * 0.05;
            item.modelNodes.wingR.rotation.y = -Math.sin(t * 2.0) * 0.05;
            item.modelNodes.wingL.rotation.z = 0.06 + Math.sin(t * 2.4) * 0.03;
            item.modelNodes.wingR.rotation.z = -0.06 - Math.sin(t * 2.4) * 0.03;
            if (item.modelNodes.jetFlame) {
              const p = 0.45 + Math.sin(t * 14.0) * 0.14;
              item.modelNodes.jetFlame.scale.set(0.6, 0.6, p);
            }
          } else if (
            type === 'la_superior_combinacion' ||
            type === 'canneloni_dragoni' ||
            type === 'orcalero_orcala' ||
            type === 'tiramisubmarini'
          ) {
            // Handled in custom block above
          } else {
            const flap = Math.sin(t * 8.0) * 0.45;
            item.modelNodes.wingL.rotation.z = flap;
            item.modelNodes.wingR.rotation.z = -flap;
          }
        }
        if (item.modelNodes.trunk && type !== 'strawberry_elephant') {
          item.modelNodes.trunk.rotation.x = 0.35 + Math.sin(t * 6) * 0.45;
          item.modelNodes.trunk.rotation.y = Math.sin(t * 4) * 0.25;
        }
        if (item.modelNodes.earL && item.modelNodes.earR && type !== 'strawberry_elephant') {
          const earWiggle = Math.sin(t * 8.0) * 0.35;
          item.modelNodes.earL.rotation.y = earWiggle;
          item.modelNodes.earR.rotation.y = -earWiggle;
        }
        if (item.modelNodes.tailFin && type !== 'strawberry_elephant' && type !== 'vulkarion') {
          const tailRate = type === 'tralalero_tralala' ? 12.0 : 8.0;
          item.modelNodes.tailFin.rotation.y = Math.sin(t * tailRate) * 0.6;
        }
        if (item.modelNodes.wheelGroup) {
          // On pedestal: wheels stay stationary in place! ("que esten en su sitio")
          item.modelNodes.wheelGroup.rotation.x = 0;
        }
        if (item.modelNodes.auraSphere) {
          item.modelNodes.auraSphere.rotation.y += delta * 3.0;
          const auraPulse = 1.0 + Math.sin(t * 4.0) * 0.15;
          item.modelNodes.auraSphere.scale.set(auraPulse, auraPulse, auraPulse);
        }
        if (item.modelNodes.auraParticles) {
          item.modelNodes.auraParticles.rotation.y += delta * 4.0;
        }
        if (item.modelNodes.legFL && item.modelNodes.legFR) {
          // On pedestal: stationary legs
          if (
            type === 'garbagzilla' ||
            type === 'jetzilla' ||
            type === 'antonioo' ||
            type === 'frigo_camelo' ||
            type === 'rhino_tosterino' ||
            type === 'tirilikalika_tirilikalika' ||
            type === 'tim_chesse' ||
            type === 'noobinini_pizzanini' ||
            type === 'talpa_di_fero' ||
            type === 'fluriflura' ||
            type === 'wreckzilla' ||
            type === 'vulkarion' ||
            type === 'el_toro_pistoloro' ||
            type === 'strawberry_elephant' ||
            type === 'la_grande_combinacion' ||
            type === 'din_gori_gorgoni'
          ) {
            item.modelNodes.legFL.rotation.x = 0;
            item.modelNodes.legFR.rotation.x = 0;
            if (item.modelNodes.legBL) item.modelNodes.legBL.rotation.x = 0;
            if (item.modelNodes.legBR) item.modelNodes.legBR.rotation.x = 0;
          } else {
            const legStomp = Math.sin(t * 5) * 0.25;
            item.modelNodes.legFL.rotation.x = legStomp;
            item.modelNodes.legFR.rotation.x = -legStomp;
          }
        }
      } else if (item.type === 'six_seven') {
        const t = item.animTime;
        const groove = Math.sin(t * 6.0) * 0.22;
        const hop6 = Math.abs(Math.sin(t * 6.0)) * 0.25;
        const hop7 = Math.abs(Math.sin(t * 6.0 + Math.PI / 2)) * 0.25;
        if (item.number6) {
          item.number6.position.y = 1.6 + hop6;
          item.number6.rotation.z = groove;
        }
        if (item.number7) {
          item.number7.position.y = 1.6 + hop7;
          item.number7.rotation.z = -groove;
        }
        if (item.rightArm) item.rightArm.rotation.z = -0.3 + Math.sin(t * 7.5) * 0.45;
        if (item.leftArm) item.leftArm.rotation.z = 0.3 - Math.sin(t * 7.5) * 0.45;
      } else if (item.coconutLeaves) {
        item.coconutLeaves.rotation.y += delta * 4.5;
        item.coconutLeaves.rotation.z = Math.sin(item.animTime * 3.5) * 0.2;
      }
    }
  }

  // Solid Collision Boxes for Base walls (dynamically computed from position, BASE_WIDTH and BASE_LENGTH!)
  public getWallBoundingBoxes(): { minX: number; maxX: number; minZ: number; maxZ: number }[] {
    const x0 = this.position.x;
    const z0 = this.position.z;
    const halfW = this.BASE_WIDTH / 2;   // 17 (along global Z)
    const halfL = this.BASE_LENGTH / 2;  // 28 (along global X)
    const isLeft = x0 < 0;

    if (isLeft) {
      const frontX = x0 + halfL; // -38 + 28 = -10
      const backX = x0 - halfL;  // -38 - 28 = -66
      return [
        // Back wall
        { minX: backX - 1.5, maxX: backX + 0.8, minZ: z0 - halfW - 0.5, maxZ: z0 + halfW + 0.5 },
        // South side wall
        { minX: backX - 0.5, maxX: frontX + 0.5, minZ: z0 - halfW - 0.8, maxZ: z0 - halfW + 1.2 },
        // North side wall
        { minX: backX - 0.5, maxX: frontX + 0.5, minZ: z0 + halfW - 1.2, maxZ: z0 + halfW + 0.8 },
        // Front wall wing south
        { minX: frontX - 1.2, maxX: frontX + 0.5, minZ: z0 - halfW - 0.5, maxZ: z0 - 3.6 },
        // Front wall wing north
        { minX: frontX - 1.2, maxX: frontX + 0.5, minZ: z0 + 3.6, maxZ: z0 + halfW + 0.5 },
      ];
    } else {
      const frontX = x0 - halfL; // 38 - 28 = 10
      const backX = x0 + halfL;  // 38 + 28 = 66
      return [
        // Back wall
        { minX: backX - 0.8, maxX: backX + 1.5, minZ: z0 - halfW - 0.5, maxZ: z0 + halfW + 0.5 },
        // South side wall
        { minX: frontX - 0.5, maxX: backX + 0.5, minZ: z0 - halfW - 0.8, maxZ: z0 - halfW + 1.2 },
        // North side wall
        { minX: frontX - 0.5, maxX: backX + 0.5, minZ: z0 + halfW - 1.2, maxZ: z0 + halfW + 0.8 },
        // Front wall wing south
        { minX: frontX - 0.5, maxX: frontX + 1.2, minZ: z0 - halfW - 0.5, maxZ: z0 - 3.6 },
        // Front wall wing north
        { minX: frontX - 0.5, maxX: frontX + 1.2, minZ: z0 + 3.6, maxZ: z0 + halfW + 0.5 },
      ];
    }
  }

  // Laser Door barrier bounding box when locked (spans the full 15.2m doorway)
  public getLaserDoorBoundingBox(): { minX: number; maxX: number; minZ: number; maxZ: number } | null {
    if (!this.isLocked()) return null;
    const x0 = this.position.x;
    const z0 = this.position.z;
    const halfL = this.BASE_LENGTH / 2;
    const isLeft = x0 < 0;
    if (isLeft) {
      const frontX = x0 + halfL;
      return { minX: frontX - 1.0, maxX: frontX + 1.0, minZ: z0 - 7.6, maxZ: z0 + 7.6 };
    } else {
      const frontX = x0 - halfL;
      return { minX: frontX - 1.0, maxX: frontX + 1.0, minZ: z0 - 7.6, maxZ: z0 + 7.6 };
    }
  }

  public isPlayerInside(pos: THREE.Vector3): boolean {
    const x0 = this.position.x;
    const z0 = this.position.z;
    const halfW = this.BASE_WIDTH / 2;
    const halfL = this.BASE_LENGTH / 2;
    const inBaseX = Math.abs(pos.x - x0) <= halfL + 1.0;
    const inBaseZ = Math.abs(pos.z - z0) <= halfW + 0.5;
    return inBaseX && inBaseZ;
  }

  // Ground elevation inside the base, stairs, and multi-story rebirth floors
  public getFloorHeight(worldX: number, worldZ: number, currentY: number = 0): number {
    const local = this.group.worldToLocal(new THREE.Vector3(worldX, currentY, worldZ));
    const halfW = this.BASE_WIDTH / 2; // 16.0
    const halfL = this.BASE_LENGTH / 2; // 24.0

    // 1. Staircase: Ground to Floor 2 (along right side, localX in [15.0, 21.0])
    if (this.rebirthLevel >= 2 && local.x >= 14.8 && local.x <= 21.2) {
      // Ascending flight from z = 18.0 down to z = -6.0
      if (local.z <= 18.5 && local.z >= -6.0) {
        const t = (18.0 - local.z) / (18.0 - (-6.0));
        const stairY = 0.5 + t * 7.5;
        if (Math.abs(currentY - stairY) < 3.2) {
          return stairY;
        }
      }
      // Landing at Floor 2 (z between -6.0 and -10.5)
      if (local.z < -6.0 && local.z >= -10.5) {
        if (Math.abs(currentY - 8.4) < 3.2) {
          return 8.4;
        }
      }
    }

    // 2. Staircase: Floor 2 to Floor 3 (when rebirthLevel >= 3)
    if (this.rebirthLevel >= 3 && local.x >= 14.8 && local.x <= 21.2) {
      if (local.z >= -6.0 && local.z <= 14.5 && currentY >= 6.5) {
        const t = (local.z - (-6.0)) / (14.0 - (-6.0));
        const stairY = 8.4 + t * 8.0;
        if (Math.abs(currentY - stairY) < 3.2) {
          return stairY;
        }
      }
      // Landing at Floor 3 (z between 12.0 and 16.5)
      if (local.z > 12.0 && local.z <= 16.5 && currentY >= 14.0) {
        return 16.4;
      }
    }

    // 3. Inside the base boundaries (abs(x) <= halfW, abs(z) <= halfL)
    if (Math.abs(local.x) <= halfW + 0.5 && Math.abs(local.z) <= halfL + 0.5) {
      // Floor 3 (Rebirth 3)
      if (this.rebirthLevel >= 3 && currentY >= 12.5) {
        return 16.4;
      }
      // Floor 2 (Rebirth 2)
      if (this.rebirthLevel >= 2 && currentY >= 4.5) {
        return 8.4;
      }
      // Floor 1 (Ground)
      return 1.0;
    }

    // Front Entrance Ramp
    if (Math.abs(local.x) <= 8.0 && local.z >= halfL && local.z <= halfL + 3.5) {
      return 0.5;
    }

    return 0.0;
  }

  // Create Small Doorway with Laser Security for stairs entrance into upper floors
  private createStairLaserDoor(x: number, y: number, z: number, rotY: number = 0): THREE.Group {
    const doorGroup = new THREE.Group();
    doorGroup.position.set(x, y, z);
    doorGroup.rotation.y = rotY;

    const doorW = 3.4;
    const doorH = 4.6;
    const darkMetalMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });
    const cyanEmitterMat = new THREE.MeshBasicMaterial({ color: 0x00d4ff });

    // Door Frame: Left post, Right post, Top header arch
    const postGeo = new THREE.BoxGeometry(0.4, doorH, 0.6);
    const postL = new THREE.Mesh(postGeo, darkMetalMat);
    postL.position.set(-doorW / 2, doorH / 2, 0);
    doorGroup.add(postL);

    const postR = new THREE.Mesh(postGeo, darkMetalMat);
    postR.position.set(doorW / 2, doorH / 2, 0);
    doorGroup.add(postR);

    const header = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.4, 0.5, 0.7), darkMetalMat);
    header.position.set(0, doorH + 0.25, 0);
    doorGroup.add(header);

    // Glowing cyan security emitter strip on header
    const strip = new THREE.Mesh(new THREE.BoxGeometry(doorW - 0.4, 0.12, 0.72), cyanEmitterMat);
    strip.position.set(0, doorH + 0.1, 0);
    doorGroup.add(strip);

    // Vertical Blue Laser Beams across the small door
    const laserMat = new THREE.MeshBasicMaterial({
      color: 0x00d4ff,
      transparent: true,
      opacity: 0.92,
    });
    const laserBeams: THREE.Mesh[] = [];
    const beamCount = 6;
    const startX = -doorW / 2 + 0.4;
    const stepX = (doorW - 0.8) / (beamCount - 1);

    for (let i = 0; i < beamCount; i++) {
      const bx = startX + i * stepX;
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, doorH, 8), laserMat);
      beam.position.set(bx, doorH / 2, 0);
      doorGroup.add(beam);
      laserBeams.push(beam);
    }

    // Forcefield plane
    const shieldMat = new THREE.MeshBasicMaterial({
      color: 0x0284c7,
      transparent: true,
      opacity: 0.35,
      side: THREE.DoubleSide,
    });
    const shieldPlane = new THREE.Mesh(new THREE.PlaneGeometry(doorW - 0.2, doorH), shieldMat);
    shieldPlane.position.set(0, doorH / 2, 0);
    doorGroup.add(shieldPlane);

    doorGroup.userData = { laserBeams, shieldPlane };
    doorGroup.visible = this.lockTimer > 0;
    return doorGroup;
  }

  // Build Extra Pedestal on Upper Floors
  private buildExtraPedestal(parentGroup: THREE.Group, x: number, y: number, z: number) {
    const whiteMat = new THREE.MeshLambertMaterial({ color: 0xf8fafc });
    const greenMat = new THREE.MeshLambertMaterial({ color: 0x22c55e });

    // Pedestal stand
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.8, 1.2, 16), whiteMat);
    stand.position.set(x, y + 0.6, z);
    stand.castShadow = true;
    stand.receiveShadow = true;
    parentGroup.add(stand);

    // Green collection pad in front of pedestal (Larger & shows generated money!)
    const greenPad = this.createGreenCashPad(x, y + 0.08, z + (z > 0 ? -3.2 : 3.2), 0);
    parentGroup.add(greenPad);
  }

  // Rebirth multi-floor building:
  // Rebirth 1: 1 floor
  // Rebirth 2: 2 floors + staircase + small door with lasers
  // Rebirth 3: 3 floors + staircase to floor 3 + small door with lasers
  public buildRebirthFloors() {
    while (this.rebirthFloorsGroup.children.length > 0) {
      this.rebirthFloorsGroup.remove(this.rebirthFloorsGroup.children[0]);
    }
    this.stairLaserDoors = [];

    // Reset pedestal positions to base floor 1 pedestals
    this.pedestalPositions = [...this.baseFloor1Pedestals];
    this.greenMats = [...this.baseFloor1GreenMats];
    this.greenPadCanvases = [...this.baseFloor1GreenCanvases];
    this.greenPadTextures = [...this.baseFloor1GreenTextures];

    if (this.rebirthLevel < 2) {
      if (this.floor1Roof) this.floor1Roof.visible = true;
      return;
    }

    // Floor 1 roof removed to connect to upper floors
    if (this.floor1Roof) {
      this.floor1Roof.visible = false;
    }

    const halfW = this.BASE_WIDTH / 2; // 16
    const halfL = this.BASE_LENGTH / 2; // 24
    const darkFrameMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });
    const concreteMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });
    const whiteTrimMat = new THREE.MeshLambertMaterial({ color: 0xf8fafc });
    const redCarpetMat = new THREE.MeshLambertMaterial({ color: 0xe11d48 });
    const steelMat = new THREE.MeshLambertMaterial({ color: 0x475569 });
    const handrailMat = new THREE.MeshLambertMaterial({ color: 0xfacc15 });

    // ==========================================
    // 1. STAIRCASE: GROUND (Y=0) TO FLOOR 2 (Y=8.0)
    // ==========================================
    // Positioned along the right side wall (x = halfW + 1.8 = 17.8)
    const stairX = halfW + 1.8;
    const stairGroup = new THREE.Group();
    const numSteps = 20;
    const stepW = 3.6;
    const zStart = 18.0;
    const zEnd = -6.0;
    const yStart = 0.5;
    const yEnd = 8.0;

    for (let i = 0; i < numSteps; i++) {
      const p = i / (numSteps - 1);
      const stepZ = zStart + (zEnd - zStart) * p;
      const stepY = yStart + (yEnd - yStart) * p;

      const stepMesh = new THREE.Mesh(new THREE.BoxGeometry(stepW, 0.4, 1.25), steelMat);
      stepMesh.position.set(stairX, stepY, stepZ);
      stepMesh.castShadow = true;
      stepMesh.receiveShadow = true;
      stairGroup.add(stepMesh);

      // Handrail posts on outer edge
      if (i % 3 === 0 || i === numSteps - 1) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.2, 8), darkFrameMat);
        post.position.set(stairX + stepW / 2 - 0.2, stepY + 0.8, stepZ);
        stairGroup.add(post);
      }
    }

    // Outer safety handrail running the diagonal
    const stairDiagonal = Math.hypot(zEnd - zStart, yEnd - yStart);
    const stairAngle = Math.atan2(yEnd - yStart, -(zEnd - zStart));
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, stairDiagonal, 12), handrailMat);
    rail.position.set(stairX + stepW / 2 - 0.2, (yStart + yEnd) / 2 + 1.4, (zStart + zEnd) / 2);
    rail.rotation.x = -stairAngle;
    stairGroup.add(rail);

    // Diagonal structural support stringers underneath
    const stringerL = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.6, stairDiagonal), darkFrameMat);
    stringerL.position.set(stairX - stepW / 2 + 0.2, (yStart + yEnd) / 2 - 0.2, (zStart + zEnd) / 2);
    stringerL.rotation.x = -stairAngle;
    stairGroup.add(stringerL);

    const stringerR = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.6, stairDiagonal), darkFrameMat);
    stringerR.position.set(stairX + stepW / 2 - 0.2, (yStart + yEnd) / 2 - 0.2, (zStart + zEnd) / 2);
    stringerR.rotation.x = -stairAngle;
    stairGroup.add(stringerR);

    // Landing platform at top of stairs leading into Floor 2 (z = -6.0 to -10.0, y = 8.0)
    const landingMesh = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.6, 4.5), steelMat);
    landingMesh.position.set(stairX - 0.6, 7.8, -8.2);
    landingMesh.receiveShadow = true;
    stairGroup.add(landingMesh);

    // Landing safety rails
    const landingRail = new THREE.Mesh(new THREE.BoxGeometry(0.15, 1.2, 4.5), darkFrameMat);
    landingRail.position.set(stairX + stepW / 2 - 0.2, 8.7, -8.2);
    stairGroup.add(landingRail);

    this.rebirthFloorsGroup.add(stairGroup);

    // ==========================================
    // 2. FLOOR 2 STRUCTURE (At Y = 8.0)
    // ==========================================
    const floor2Group = new THREE.Group();

    // Floor 2 Slab (32 x 48 x 0.8)
    const slab2 = new THREE.Mesh(new THREE.BoxGeometry(this.BASE_WIDTH, 0.8, this.BASE_LENGTH), concreteMat);
    slab2.position.set(0, 8.0, 0);
    slab2.receiveShadow = true;
    floor2Group.add(slab2);

    // White perimeter fascia trim matching Image 1
    const trimTop = new THREE.Mesh(new THREE.BoxGeometry(this.BASE_WIDTH + 0.8, 0.5, this.BASE_LENGTH + 0.8), whiteTrimMat);
    trimTop.position.set(0, 8.5, 0);
    floor2Group.add(trimTop);

    // Red Carpet Runner on Floor 2
    const runner2 = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.08, this.BASE_LENGTH - 4), redCarpetMat);
    runner2.position.set(0, 8.45, 0);
    floor2Group.add(runner2);

    // Floor 2 Columns
    const colH = 8.0;
    const colGeo = new THREE.BoxGeometry(2.0, colH, 2.0);
    const colCoords = [
      [-halfW + 1.2, -halfL + 1.2],
      [halfW - 1.2, -halfL + 1.2],
      [-halfW + 1.2, halfL - 1.2],
      [halfW - 1.2, halfL - 1.2],
      [-halfW + 1.2, 0],
      [halfW - 1.2, 4.0], // Leave gap around z = -8 for the stair door
    ];
    colCoords.forEach(([cx, cz]) => {
      const col = new THREE.Mesh(colGeo, darkFrameMat);
      col.position.set(cx, 8.4 + colH / 2, cz);
      col.castShadow = true;
      floor2Group.add(col);
    });

    // Floor 2 Safety Railings around perimeter
    const railWest1 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.2, halfL - 2), darkFrameMat);
    railWest1.position.set(halfW - 0.2, 8.4 + 0.6, 12);
    floor2Group.add(railWest1);

    const railWest2 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.2, 10), darkFrameMat);
    railWest2.position.set(halfW - 0.2, 8.4 + 0.6, -18);
    floor2Group.add(railWest2);

    const railEast = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.2, this.BASE_LENGTH - 2), darkFrameMat);
    railEast.position.set(-halfW + 0.2, 8.4 + 0.6, 0);
    floor2Group.add(railEast);

    // Small Door with Laser Security on Floor 2 (at x = halfW, z = -8.0)
    const door2Group = this.createStairLaserDoor(halfW, 8.4, -8.0, Math.PI / 2);
    floor2Group.add(door2Group);
    this.stairLaserDoors.push(door2Group);

    // Floor 2 Pedestals (6 additional pedestals)
    const floor2Pedestals = [
      { x: -7.0, y: 8.4, z: 10.0 },
      { x: 7.0, y: 8.4, z: 10.0 },
      { x: -7.0, y: 8.4, z: -2.0 },
      { x: 7.0, y: 8.4, z: -2.0 },
      { x: -7.0, y: 8.4, z: -14.0 },
      { x: 7.0, y: 8.4, z: -14.0 },
    ];
    floor2Pedestals.forEach((p) => {
      this.buildExtraPedestal(floor2Group, p.x, p.y, p.z);
      this.pedestalPositions.push(new THREE.Vector3(p.x, p.y, p.z));
    });

    this.rebirthFloorsGroup.add(floor2Group);

    // ==========================================
    // 3. REBIRTH 3: 3 PISOS + ESCALERAS AL PISO 3
    // ==========================================
    if (this.rebirthLevel >= 3) {
      // Staircase 2: Floor 2 (Y=8.4) to Floor 3 (Y=16.4)
      const stair2Group = new THREE.Group();
      const zStart2 = -6.0;
      const zEnd2 = 14.0;
      const yStart2 = 8.4;
      const yEnd2 = 16.4;

      for (let i = 0; i < numSteps; i++) {
        const p = i / (numSteps - 1);
        const stepZ = zStart2 + (zEnd2 - zStart2) * p;
        const stepY = yStart2 + (yEnd2 - yStart2) * p;

        const stepMesh = new THREE.Mesh(new THREE.BoxGeometry(stepW, 0.4, 1.25), steelMat);
        stepMesh.position.set(stairX, stepY, stepZ);
        stair2Group.add(stepMesh);

        if (i % 3 === 0 || i === numSteps - 1) {
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.2, 8), darkFrameMat);
          post.position.set(stairX + stepW / 2 - 0.2, stepY + 0.8, stepZ);
          stair2Group.add(post);
        }
      }

      // Handrail on stair 2
      const stair2Diag = Math.hypot(zEnd2 - zStart2, yEnd2 - yStart2);
      const stair2Angle = Math.atan2(yEnd2 - yStart2, zEnd2 - zStart2);
      const rail2 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, stair2Diag, 12), handrailMat);
      rail2.position.set(stairX + stepW / 2 - 0.2, (yStart2 + yEnd2) / 2 + 1.4, (zStart2 + zEnd2) / 2);
      rail2.rotation.x = stair2Angle;
      stair2Group.add(rail2);

      // Landing at Floor 3
      const landing3 = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.6, 4.5), steelMat);
      landing3.position.set(stairX - 0.6, 15.8, 14.0);
      stair2Group.add(landing3);

      this.rebirthFloorsGroup.add(stair2Group);

      // Floor 3 Group
      const floor3Group = new THREE.Group();

      // Floor 3 Slab
      const slab3 = new THREE.Mesh(new THREE.BoxGeometry(this.BASE_WIDTH, 0.8, this.BASE_LENGTH), concreteMat);
      slab3.position.set(0, 16.0, 0);
      floor3Group.add(slab3);

      const trim3 = new THREE.Mesh(new THREE.BoxGeometry(this.BASE_WIDTH + 0.8, 0.5, this.BASE_LENGTH + 0.8), whiteTrimMat);
      trim3.position.set(0, 16.5, 0);
      floor3Group.add(trim3);

      const runner3 = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.08, this.BASE_LENGTH - 4), redCarpetMat);
      runner3.position.set(0, 16.45, 0);
      floor3Group.add(runner3);

      // Columns for Floor 3
      colCoords.forEach(([cx, cz]) => {
        const col = new THREE.Mesh(colGeo, darkFrameMat);
        col.position.set(cx, 16.4 + colH / 2, cz);
        floor3Group.add(col);
      });

      // Small Door with Laser Security on Floor 3
      const door3Group = this.createStairLaserDoor(halfW, 16.4, 14.0, Math.PI / 2);
      floor3Group.add(door3Group);
      this.stairLaserDoors.push(door3Group);

      // Floor 3 Pedestals (6 additional pedestals)
      const floor3Pedestals = [
        { x: -7.0, y: 16.4, z: 10.0 },
        { x: 7.0, y: 16.4, z: 10.0 },
        { x: -7.0, y: 16.4, z: -2.0 },
        { x: 7.0, y: 16.4, z: -2.0 },
        { x: -7.0, y: 16.4, z: -14.0 },
        { x: 7.0, y: 16.4, z: -14.0 },
      ];
      floor3Pedestals.forEach((p) => {
        this.buildExtraPedestal(floor3Group, p.x, p.y, p.z);
        this.pedestalPositions.push(new THREE.Vector3(p.x, p.y, p.z));
      });

      // Roof on top of Floor 3 (Y = 24.4)
      const roof3 = new THREE.Mesh(new THREE.BoxGeometry(this.BASE_WIDTH + 1.5, 1.0, this.BASE_LENGTH + 1.5), darkFrameMat);
      roof3.position.set(0, 24.4, 0);
      floor3Group.add(roof3);

      // Golden rooftop crown / decorative trim
      const crown = new THREE.Mesh(new THREE.BoxGeometry(this.BASE_WIDTH + 2.0, 0.6, this.BASE_LENGTH + 2.0), whiteTrimMat);
      crown.position.set(0, 25.0, 0);
      floor3Group.add(crown);

      this.rebirthFloorsGroup.add(floor3Group);
    } else {
      // Rebirth 2 Roof over Floor 2
      const roof2 = new THREE.Mesh(new THREE.BoxGeometry(this.BASE_WIDTH + 1.5, 1.0, this.BASE_LENGTH + 1.5), darkFrameMat);
      roof2.position.set(0, 16.4, 0);
      floor2Group.add(roof2);
    }
  }

  // Configure Rebirth Level: Income Multiplier & Physical Floor Expansion (1 Piso, 2 Pisos, 3 Pisos)
  public setRebirthLevel(level: number) {
    this.rebirthLevel = Math.max(0, Math.min(level, 3));
    this.rebirthMultiplier = this.rebirthLevel === 0 ? 1.0 : this.rebirthLevel === 1 ? 1.75 : this.rebirthLevel === 2 ? 2.75 : 4.5;

    // Physically build the floors based on rebirth level
    this.buildRebirthFloors();

    // Update sign banner text with current Rebirth status
    this.updateSignTexture();
  }

  public checkPlayerInteraction(playerPos: THREE.Vector3, now: number): string | null {
    // Transform player pos to local base coordinates
    const localPos = this.group.worldToLocal(playerPos.clone());
    const halfL = this.BASE_LENGTH / 2;

    // Button at the DEEP BACK of the base only (x: 0, z: -halfL + 3.5)
    // Never at the entrance door
    const yellowDist = Math.hypot(localPos.x - 0, localPos.z - (-halfL + 3.5));
    if (yellowDist < 1.9 && Math.abs(localPos.y - 1.0) < 1.8) {
      if (now - this.lastYellowTriggerTime > 1500) {
        this.lastYellowTriggerTime = now;
        if (this.lockTimer <= 0) {
          this.lockBase(60.0);
          soundManager.playLaser();
          return `locked_${this.id}`;
        } else {
          return `already_locked_${this.id}`;
        }
      }
    }

    // Check green pedestal pads across all floors:
    // If this is the player's base, stepping over a green pedestal pad automatically collects its money!
    if (this.isPlayerBase && Math.abs(localPos.x) < this.BASE_WIDTH / 2) {
      // Index 0 in this.greenMats is the front welcome mat; indices 1..N correspond to pedestal positions 0..N-1
      for (let m = 1; m < this.greenMats.length; m++) {
        const mat = this.greenMats[m];
        const pedIdx = m - 1;
        const dx = localPos.x - mat.position.x;
        const dz = localPos.z - mat.position.z;
        const dy = Math.abs(localPos.y - mat.position.y);
        if (Math.hypot(dx, dz) < 2.6 && dy < 2.2) {
          const collected = this.collectCashFromPedestal(pedIdx);
          if (collected > 0) {
            return `cash_${collected}`;
          }
        }
      }
    }

    return null;
  }

  // Laser Door Security barrier: prevents strangers from entering when locked (covers full 15.2m doorway and upper stair doors)
  public checkLaserCollision(charPos: THREE.Vector3, isOwner: boolean = false): boolean {
    if (!this.isLocked() || isOwner) return false;
    const local = this.group.worldToLocal(charPos.clone());
    const halfW = this.BASE_WIDTH / 2;
    const halfL = this.BASE_LENGTH / 2;

    // 1. Ground floor entrance doorway (z = halfL, x in [-7.6, 7.6], y in [0.2, 9.2])
    if (Math.abs(local.x) < 7.6 && local.y >= 0.2 && local.y <= 9.2 && Math.abs(local.z - halfL) < 2.0) {
      return true;
    }

    // 2. Floor 2 stair doorway (if rebirthLevel >= 2)
    if (this.rebirthLevel >= 2) {
      if (Math.abs(local.x - halfW) < 1.8 && Math.abs(local.z - (-8.0)) < 2.2 && local.y >= 7.8 && local.y <= 13.0) {
        return true;
      }
    }

    // 3. Floor 3 stair doorway (if rebirthLevel >= 3)
    if (this.rebirthLevel >= 3) {
      if (Math.abs(local.x - halfW) < 1.8 && Math.abs(local.z - 14.0) < 2.2 && local.y >= 15.8 && local.y <= 21.0) {
        return true;
      }
    }

    return false;
  }

  // Steal Brainrot mechanics
  public removeBrainrotFromPedestal(index: number): DisplayedBrainrot | null {
    if (index < 0 || index >= this.brainrotsOnDisplay.length) return null;
    const removed = this.brainrotsOnDisplay.splice(index, 1)[0];
    if (removed && removed.group) {
      this.group.remove(removed.group);
    }
    return removed;
  }

  public getBrainrots(): DisplayedBrainrot[] {
    return this.brainrotsOnDisplay;
  }

  public removeBrainrotsByIndices(indices: number[]): { removedIncomePerSec: number } {
    const indexSet = new Set(indices);
    let removedIncomePerSec = 0;
    const remaining: { type: BrainrotType; name: string; accumulatedCash: number; mutation?: BrainrotMutation }[] = [];

    for (let i = 0; i < this.brainrotsOnDisplay.length; i++) {
      const item = this.brainrotsOnDisplay[i];
      if (indexSet.has(i)) {
        removedIncomePerSec += item.incomePerSec || BRAINROT_TYPES[item.type]?.incomePerSec || 0;
      } else {
        remaining.push({
          type: item.type,
          name: item.name,
          accumulatedCash: item.accumulatedCash,
          mutation: item.mutation,
        });
      }
    }

    this.clearAllPedestals();
    for (const item of remaining) {
      this.addBrainrotToPedestal({
        id: item.type,
        name: item.name,
        mutation: item.mutation,
      });
      if (item.accumulatedCash > 0 && this.brainrotsOnDisplay.length > 0) {
        this.brainrotsOnDisplay[this.brainrotsOnDisplay.length - 1].accumulatedCash = item.accumulatedCash;
      }
    }

    return { removedIncomePerSec };
  }

  public clearAllPedestals() {
    if (this.brainrotsOnDisplay.length === 0) return;
    for (const item of this.brainrotsOnDisplay) {
      this.group.remove(item.group);
    }
    this.brainrotsOnDisplay = [];
    for (let i = 0; i < this.greenPadCanvases.length; i++) {
      this.renderGreenPadCash(i);
    }
  }

  public getTotalIncomePerSec(): number {
    return this.brainrotsOnDisplay.reduce((sum, item) => sum + (item.incomePerSec || 0), 0);
  }

  public getSavedBrainrots(): { type: BrainrotType; accumulatedCash: number; mutation?: BrainrotMutation }[] {
    return this.brainrotsOnDisplay.map((item) => ({
      type: item.type,
      accumulatedCash: Math.floor(item.accumulatedCash),
      mutation: item.mutation,
    }));
  }

  public restoreBrainrots(items: { type: BrainrotType; accumulatedCash?: number; mutation?: BrainrotMutation }[]) {
    const cur = this.brainrotsOnDisplay;
    if (cur.length === items.length) {
      let isIdentical = true;
      for (let i = 0; i < cur.length; i++) {
        if (cur[i].type !== items[i].type || cur[i].mutation?.type !== items[i].mutation?.type) {
          isIdentical = false;
          break;
        }
      }
      if (isIdentical) {
        for (let i = 0; i < cur.length; i++) {
          if (items[i].accumulatedCash !== undefined) {
            cur[i].accumulatedCash = items[i].accumulatedCash!;
          }
        }
        return;
      }
    }

    this.clearAllPedestals();
    for (const item of items) {
      if (this.brainrotsOnDisplay.length >= 8) break;
      const bData = BRAINROT_TYPES[item.type] || BRAINROT_TYPES.coconut;
      this.addBrainrotToPedestal({
        id: item.type,
        name: bData.name,
        mutation: item.mutation,
      });
      if (item.accumulatedCash && this.brainrotsOnDisplay.length > 0) {
        this.brainrotsOnDisplay[this.brainrotsOnDisplay.length - 1].accumulatedCash = item.accumulatedCash;
      }
    }
  }

  public applyPedestalMutationVisuals(item: DisplayedBrainrot, mutationType: WaveMutationType | null) {
    // Record original colors once
    if (!item.originalColors || item.originalColors.size === 0) {
      item.originalColors = new Map();
      item.innerModel.traverse((child) => {
        if (child instanceof THREE.Mesh && child.material) {
          const mats = Array.isArray(child.material) ? child.material : [child.material];
          mats.forEach((m) => {
            if ('color' in m && m.color) {
              item.originalColors!.set(m, m.color.getHex());
            }
          });
        }
      });
    }

    // Clean up previous mutation aura
    if (item.mutationEffectGroup) {
      item.innerModel.remove(item.mutationEffectGroup);
      item.mutationEffectGroup = undefined;
    }
    const oldAura = item.innerModel.getObjectByName('CheeseBitsAura') || item.innerModel.getObjectByName('MutationAura');
    if (oldAura) item.innerModel.remove(oldAura);

    if (!mutationType) {
      // Restore original colors
      if (item.originalColors) {
        item.originalColors.forEach((hex, m) => {
          if ('color' in m && (m as any).color) (m as any).color.setHex(hex);
        });
      }
      item.tintedMaterials = [];
      return;
    }

    // Collect materials
    item.tintedMaterials = [];
    let baseHex = 0x0284c7;
    if (mutationType === 'cheese') baseHex = 0xfacc15;
    else if (mutationType === 'zombie') baseHex = 0x22c55e;
    else if (mutationType === 'galactica') baseHex = 0x9333ea;
    else if (mutationType === 'gold') baseHex = 0xfde047;
    else if (mutationType === 'rainbow') baseHex = 0xec4899;
    else if (mutationType === 'frost') baseHex = 0x38bdf8;
    else if (mutationType === 'magma') baseHex = 0xef4444;

    item.innerModel.traverse((child) => {
      if (child instanceof THREE.Mesh && child.material) {
        const mats = Array.isArray(child.material) ? child.material : [child.material];
        mats.forEach((m) => {
          if ('color' in m && m.color) {
            item.tintedMaterials!.push(m as THREE.Material & { color: THREE.Color });
            m.color.setHex(baseHex);
          }
        });
      }
    });

    // Create aura group
    const aura = new THREE.Group();
    aura.name = 'MutationAura';

    if (mutationType === 'rainbow') {
      const rainbowColors = [0xff0000, 0xff7700, 0xffff00, 0x00ff00, 0x00ffff, 0x0000ff, 0x8b00ff, 0xff1493];
      const sparkGeo = new THREE.BoxGeometry(0.18, 0.18, 0.18);
      for (let i = 0; i < 14; i++) {
        const sparkMat = new THREE.MeshBasicMaterial({ color: rainbowColors[i % rainbowColors.length] });
        const spark = new THREE.Mesh(sparkGeo, sparkMat);
        const a = (i / 14) * Math.PI * 2;
        spark.position.set(Math.cos(a) * 1.5, 0.6 + (i % 4) * 0.5, Math.sin(a) * 1.5);
        aura.add(spark);
      }
    } else if (mutationType === 'magma') {
      const emberGeo = new THREE.BoxGeometry(0.16, 0.16, 0.16);
      const emberColors = [0xef4444, 0xf97316, 0xfacc15];
      for (let i = 0; i < 12; i++) {
        const emberMat = new THREE.MeshBasicMaterial({ color: emberColors[i % emberColors.length] });
        const ember = new THREE.Mesh(emberGeo, emberMat);
        const a = (i / 12) * Math.PI * 2;
        ember.position.set(Math.cos(a) * 1.4, 0.4 + (i % 5) * 0.45, Math.sin(a) * 1.4);
        aura.add(ember);
      }
    } else if (mutationType === 'frost') {
      const shardGeo = new THREE.OctahedronGeometry(0.15, 0);
      const shardMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.9 });
      for (let i = 0; i < 12; i++) {
        const shard = new THREE.Mesh(shardGeo, shardMat);
        const a = (i / 12) * Math.PI * 2;
        shard.position.set(Math.cos(a) * 1.5, 0.5 + (i % 4) * 0.5, Math.sin(a) * 1.5);
        aura.add(shard);
      }
    } else if (mutationType === 'gold') {
      const starGeo = new THREE.BoxGeometry(0.2, 0.2, 0.08);
      const starMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
      for (let i = 0; i < 12; i++) {
        const star = new THREE.Mesh(starGeo, starMat);
        const a = (i / 12) * Math.PI * 2;
        star.position.set(Math.cos(a) * 1.5, 0.6 + (i % 4) * 0.5, Math.sin(a) * 1.5);
        star.rotation.z = Math.PI / 4;
        aura.add(star);
      }
    } else if (mutationType === 'galactica') {
      const starGeo = new THREE.BoxGeometry(0.16, 0.16, 0.16);
      const starColors = [0x9333ea, 0xd946ef, 0x06b6d4];
      for (let i = 0; i < 14; i++) {
        const starMat = new THREE.MeshBasicMaterial({ color: starColors[i % starColors.length] });
        const star = new THREE.Mesh(starGeo, starMat);
        const a = (i / 14) * Math.PI * 2;
        star.position.set(Math.cos(a) * 1.5, 0.5 + (i % 4) * 0.5, Math.sin(a) * 1.5);
        aura.add(star);
      }
    } else if (mutationType === 'zombie') {
      const sporeGeo = new THREE.SphereGeometry(0.12, 8, 8);
      const sporeMat = new THREE.MeshBasicMaterial({ color: 0x4ade80 });
      for (let i = 0; i < 10; i++) {
        const spore = new THREE.Mesh(sporeGeo, sporeMat);
        const a = (i / 10) * Math.PI * 2;
        spore.position.set(Math.cos(a) * 1.4, 0.4 + (i % 4) * 0.5, Math.sin(a) * 1.4);
        aura.add(spore);
      }
    } else if (mutationType === 'cheese') {
      const cBitGeo = new THREE.BoxGeometry(0.2, 0.2, 0.2);
      const cBitMat = new THREE.MeshLambertMaterial({ color: 0xf59e0b });
      const holeMat = new THREE.MeshBasicMaterial({ color: 0xb45309 });
      for (let i = 0; i < 10; i++) {
        const bit = new THREE.Mesh(cBitGeo, cBitMat);
        const a = (i / 10) * Math.PI * 2;
        bit.position.set(Math.cos(a) * 1.5, 0.6 + (i % 3) * 0.6, Math.sin(a) * 1.5);
        aura.add(bit);
        const hole = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.22), holeMat);
        hole.position.copy(bit.position);
        aura.add(hole);
      }
    }

    item.mutationEffectGroup = aura;
    item.innerModel.add(aura);
  }

  public setPedestalMutation(pedestalIndex: number, mutationType: WaveMutationType | null): { success: boolean; message: string } {
    if (pedestalIndex < 0 || pedestalIndex >= this.brainrotsOnDisplay.length) {
      return { success: false, message: 'Pedestal vacío o índice inválido' };
    }
    const item = this.brainrotsOnDisplay[pedestalIndex];
    if (!item) return { success: false, message: 'No hay brainrot en este pedestal' };

    // Create mutation object
    if (!mutationType) {
      item.mutation = undefined;
    } else {
      const mult = mutationType === 'gold' ? 3.0 : mutationType === 'rainbow' ? 5.0 : mutationType === 'galactica' ? 4.0 : mutationType === 'magma' ? 2.5 : mutationType === 'frost' ? 2.0 : mutationType === 'zombie' ? 1.5 : 1.0;
      const emoji = mutationType === 'cheese' ? '🧀' : mutationType === 'gold' ? '✨' : mutationType === 'rainbow' ? '🌈' : mutationType === 'galactica' ? '🌌' : mutationType === 'frost' ? '❄️' : mutationType === 'magma' ? '🔥' : mutationType === 'zombie' ? '🧟' : '🌊';
      const label = mutationType === 'cheese' ? 'Queso' : mutationType === 'gold' ? 'Dorado' : mutationType === 'rainbow' ? 'Arcoíris' : mutationType === 'galactica' ? 'Galáctico' : mutationType === 'frost' ? 'Frost' : mutationType === 'magma' ? 'Magma' : mutationType === 'zombie' ? 'Zombie' : 'Ola';
      item.mutation = {
        type: mutationType,
        name: label,
        emoji,
        boostPercent: Math.round((mult - 1) * 100),
        label,
        incomeMultiplier: mult,
      };
    }

    // Apply visual effects
    this.applyPedestalMutationVisuals(item, mutationType);

    // Recalculate income
    const baseIncome = BRAINROT_TYPES[item.type]?.incomePerSec || 10;
    const mult = item.mutation?.incomeMultiplier || 1.0;
    item.incomePerSec = Math.round(baseIncome * mult);

    this.renderCashCanvas(item);
    this.renderGreenPadCash(pedestalIndex);

    return {
      success: true,
      message: `Mutación ${item.mutation ? item.mutation.label : 'removida'} aplicada al pedestal #${pedestalIndex + 1}`,
    };
  }


  // Build Laser Door with glowing vertical and diagonal laser beams and forcefield covering the ENTIRE base doorway
  private buildLaserDoor() {
    this.laserBeamsGroup.clear();
    this.laserBeams = [];

    const floorH = 1.0;
    const halfL = this.BASE_LENGTH / 2;
    const doorZ = halfL - 0.15;
    // Entire doorway width between pillars is 15.2m, height 8.2m up to header
    const doorH = 8.2;
    const doorW = 15.2;
    const doorY = floorH + doorH / 2;

    const barMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });
    const emitterLensMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff });

    const topBar = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.6, 0.55, 0.6), barMat);
    topBar.position.set(0, floorH + doorH, doorZ);
    this.laserBeamsGroup.add(topBar);

    const botBar = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.6, 0.35, 0.6), barMat);
    botBar.position.set(0, floorH + 0.17, doorZ);
    this.laserBeamsGroup.add(botBar);

    // Vertical Laser Rays (16 glowing beams covering the entire 15.2m door span)
    const beamGeo = new THREE.CylinderGeometry(0.07, 0.07, doorH - 0.5, 12);
    const laserMat = new THREE.MeshBasicMaterial({
      color: 0x00d4ff, // Vibrant cyan-blue lasers as requested
      transparent: true,
      opacity: 0.92,
    });

    const beamCount = 16;
    const startX = -doorW / 2 + 0.5;
    const stepX = (doorW - 1.0) / (beamCount - 1);

    for (let i = 0; i < beamCount; i++) {
      const bx = startX + i * stepX;
      const beam = new THREE.Mesh(beamGeo, laserMat);
      beam.position.set(bx, doorY, doorZ);
      this.laserBeamsGroup.add(beam);
      this.laserBeams.push(beam);

      const topLens = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.08, 12), emitterLensMat);
      topLens.position.set(bx, floorH + doorH - 0.25, doorZ);
      this.laserBeamsGroup.add(topLens);

      const botLens = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.08, 12), emitterLensMat);
      botLens.position.set(bx, floorH + 0.32, doorZ);
      this.laserBeamsGroup.add(botLens);
    }

    // 2 Diagonal Laser Cross Beams ("X" barrier spanning full width)
    const diagLen = Math.hypot(doorW - 0.8, doorH - 0.6);
    const diagAngle = Math.atan2(doorH - 0.6, doorW - 0.8);
    const diagGeo = new THREE.CylinderGeometry(0.06, 0.06, diagLen, 12);

    const diag1 = new THREE.Mesh(diagGeo, laserMat);
    diag1.position.set(0, doorY, doorZ);
    diag1.rotation.z = diagAngle - Math.PI / 2;
    this.laserBeamsGroup.add(diag1);
    this.laserBeams.push(diag1);

    const diag2 = new THREE.Mesh(diagGeo, laserMat);
    diag2.position.set(0, doorY, doorZ);
    diag2.rotation.z = -(diagAngle - Math.PI / 2);
    this.laserBeamsGroup.add(diag2);
    this.laserBeams.push(diag2);

    // Glowing Full-Door Blue Semi-transparent Laser Forcefield
    const shieldGeo = new THREE.PlaneGeometry(doorW, doorH - 0.2);
    const shieldMat = new THREE.MeshBasicMaterial({
      color: 0x0284c7, // Full glowing blue forcefield covering entire doorway
      transparent: true,
      opacity: 0.35,
      side: THREE.DoubleSide,
    });
    this.laserShieldPlane = new THREE.Mesh(shieldGeo, shieldMat);
    this.laserShieldPlane.position.set(0, doorY, doorZ);
    this.laserBeamsGroup.add(this.laserShieldPlane);

    this.laserBeamsGroup.visible = this.lockTimer > 0;
  }

  // Build highly-detailed Cyber Security Lock Console at the DEEP BACK of the base only (x: 0, z: -halfL + 3.5)
  // Completely removed from the front entrance door!
  private buildYellowLockButton() {
    const floorH = 1.0;
    const halfL = this.BASE_LENGTH / 2;
    const btnX = 0;
    const btnZ = -halfL + 3.5;

    // 1. Heavy Octagonal Industrial Base Pedestal (Dark Slate & Titanium)
    const baseMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.5, 0.22, 16), baseMat);
    pedestal.position.set(btnX, floorH + 0.06, btnZ);
    pedestal.receiveShadow = true;
    this.group.add(pedestal);

    // 2. Outer Glowing Neon Ring (Cyan/Gold emissive)
    const neonRingMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const neonRing = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.06, 12, 32), neonRingMat);
    neonRing.rotation.x = Math.PI / 2;
    neonRing.position.set(btnX, floorH + 0.17, btnZ);
    this.group.add(neonRing);

    // 3. Middle Stepped Hazard Bevel Rim
    const hazardMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });
    const hazardRim = new THREE.Mesh(new THREE.CylinderGeometry(1.85, 1.95, 0.18, 32), hazardMat);
    hazardRim.position.set(btnX, floorH + 0.12, btnZ);
    this.group.add(hazardRim);

    // 4. Vibrant Golden Activation Pad (Steps on this to lock)
    const padMat = new THREE.MeshLambertMaterial({
      color: 0xfacc15,
      emissive: 0x713f12,
    });
    this.yellowButtonMesh = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.22, 32), padMat);
    this.yellowButtonMesh.position.set(btnX, floorH + 0.18, btnZ);
    this.yellowPadMesh = this.yellowButtonMesh;
    this.group.add(this.yellowButtonMesh);

    // 5. 4 Corner Heavy Chrome Anchor Bolts
    const boltMat = new THREE.MeshLambertMaterial({ color: 0x94a3b8 });
    const boltGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.14, 8);
    const boltOffsets = [
      [-1.5, -1.5],
      [1.5, -1.5],
      [-1.5, 1.5],
      [1.5, 1.5],
    ];
    boltOffsets.forEach(([ox, oz]) => {
      const bolt = new THREE.Mesh(boltGeo, boltMat);
      bolt.position.set(btnX + ox, floorH + 0.22, btnZ + oz);
      this.group.add(bolt);
    });

    // 6. Left & Right Cyber Security Sensor Pylons with Glowing LED Beacons
    const pylonMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });
    const pylonGeo = new THREE.CylinderGeometry(0.14, 0.18, 1.8, 12);
    const beaconMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
    const beaconGeo = new THREE.SphereGeometry(0.18, 12, 12);

    [-2.3, 2.3].forEach((px) => {
      const pylon = new THREE.Mesh(pylonGeo, pylonMat);
      pylon.position.set(btnX + px, floorH + 0.9, btnZ);
      this.group.add(pylon);

      const beacon = new THREE.Mesh(beaconGeo, beaconMat);
      beacon.position.set(btnX + px, floorH + 1.85, btnZ);
      this.group.add(beacon);
    });

    // 7. 3D Metallic Padlock Icon mounted in center of activation pad
    const lockGroup = new THREE.Group();
    lockGroup.position.set(btnX, floorH + 0.32, btnZ);

    const lockBodyMat = new THREE.MeshLambertMaterial({ color: 0xd97706 });
    const lockBody = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.55, 0.25), lockBodyMat);
    lockGroup.add(lockBody);

    const shackleMat = new THREE.MeshLambertMaterial({ color: 0xe2e8f0 });
    const shackle = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.06, 12, 24, Math.PI), shackleMat);
    shackle.position.set(0, 0.3, 0);
    lockGroup.add(shackle);

    this.group.add(lockGroup);

    // 8. 3D Canvas Digital Timer floating above the Security Console
    this.yellowButtonTimerCanvas = document.createElement('canvas');
    this.yellowButtonTimerCanvas.width = 512;
    this.yellowButtonTimerCanvas.height = 256;
    this.yellowButtonTimerTexture = new THREE.CanvasTexture(this.yellowButtonTimerCanvas);
    this.yellowButtonTimerTexture.minFilter = THREE.LinearFilter;

    const spriteMat = new THREE.SpriteMaterial({
      map: this.yellowButtonTimerTexture,
      transparent: true,
      depthTest: false,
    });
    this.yellowButtonTimerSprite = new THREE.Sprite(spriteMat);
    this.yellowButtonTimerSprite.position.set(btnX, floorH + 3.4, btnZ);
    this.yellowButtonTimerSprite.scale.set(4.5, 2.25, 1.0);
    this.group.add(this.yellowButtonTimerSprite);

    this.renderYellowButtonTimerCanvas();
  }

  public renderYellowButtonTimerCanvas() {
    if (!this.yellowButtonTimerCanvas || !this.yellowButtonTimerTexture) return;
    const ctx = this.yellowButtonTimerCanvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, 512, 256);

    const isLock = this.lockTimer > 0;
    const remaining = Math.ceil(this.lockTimer);

    // Card background
    ctx.fillStyle = isLock ? 'rgba(15, 23, 42, 0.94)' : 'rgba(15, 23, 42, 0.9)';
    ctx.beginPath();
    ctx.roundRect(14, 14, 512 - 28, 256 - 28, 24);
    ctx.fill();

    // Border
    ctx.lineWidth = 10;
    ctx.strokeStyle = isLock ? '#00d4ff' : '#facc15';
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (isLock) {
      // Locked State
      ctx.fillStyle = '#38bdf8';
      ctx.font = '900 36px "Arial Black", Impact, sans-serif';
      ctx.shadowColor = 'rgba(56, 189, 248, 0.8)';
      ctx.shadowBlur = 14;
      ctx.fillText('🛡️ BASE BLOQUEADA 🛡️', 256, 56);
      ctx.shadowBlur = 0;

      // Countdown Timer
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 84px "Arial Black", Impact, monospace';
      ctx.shadowColor = 'rgba(0, 212, 255, 0.9)';
      ctx.shadowBlur = 20;
      ctx.fillText(`${remaining}s`, 256, 136);
      ctx.shadowBlur = 0;

      // Bottom note
      ctx.fillStyle = '#bae6fd';
      ctx.font = 'bold 24px sans-serif';
      ctx.fillText('⚡ LÁSERES ACTIVOS EN PUERTA ⚡', 256, 205);
    } else {
      // Ready to Lock State
      ctx.fillStyle = '#facc15';
      ctx.font = '900 36px "Arial Black", Impact, sans-serif';
      ctx.fillText('🔒 BLOQUEAR BASE', 256, 56);

      // Subtext
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 52px "Arial Black", Impact, sans-serif';
      ctx.shadowColor = 'rgba(250, 204, 21, 0.8)';
      ctx.shadowBlur = 16;
      ctx.fillText('PISA AQUÍ (60s)', 256, 134);
      ctx.shadowBlur = 0;

      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 24px sans-serif';
      ctx.fillText('Protege tus brainrots de robos', 256, 205);
    }

    this.yellowButtonTimerTexture.needsUpdate = true;
  }

  // Build 3D Trade Machine: "Pantalla con un altar dentro de la base, al lado de bloquear la base"
  private buildTradeMachine() {
    const floorH = 1.0;
    const halfL = this.BASE_LENGTH / 2;
    // Position beside the yellow lock button (btnX: 0, btnZ: -halfL + 3.5)
    const tmX = 4.4;
    const tmZ = -halfL + 3.5;
    this.tradeMachinePos.set(tmX, floorH, tmZ);

    this.tradeMachineGroup = new THREE.Group();
    this.tradeMachineGroup.position.set(tmX, floorH, tmZ);

    // 1. Cyber Altar Base (tiered octagonal high-tech altar)
    const altarDarkMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });
    const altarCobaltMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });
    const neonCyanMat = new THREE.MeshBasicMaterial({ color: 0x06b6d4 });
    const neonPurpleMat = new THREE.MeshBasicMaterial({ color: 0xa855f7 });

    // Lower altar step
    const lowerStep = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.9, 0.22, 16), altarDarkMat);
    lowerStep.position.y = 0.11;
    lowerStep.receiveShadow = true;
    this.tradeMachineGroup.add(lowerStep);

    // Glowing cyan base ring
    const baseGlowRing = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.05, 8, 32), neonCyanMat);
    baseGlowRing.rotation.x = Math.PI / 2;
    baseGlowRing.position.y = 0.22;
    this.tradeMachineGroup.add(baseGlowRing);

    // Middle altar pillar (console pedestal)
    const pillarPedestal = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.4, 0.7, 16), altarCobaltMat);
    pillarPedestal.position.y = 0.55;
    pillarPedestal.castShadow = true;
    this.tradeMachineGroup.add(pillarPedestal);

    // Upper altar platform table
    const tableTop = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.2, 1.6), altarDarkMat);
    tableTop.position.y = 0.95;
    this.tradeMachineGroup.add(tableTop);

    // Table edge neon trim
    const tableTrim = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.06, 1.66), neonPurpleMat);
    tableTrim.position.y = 0.95;
    this.tradeMachineGroup.add(tableTrim);

    // 2. High-Tech Dual Pylons with Energy Beacons (Flanking Altar)
    const pylonMat = new THREE.MeshLambertMaterial({ color: 0x334155 });
    const pylonGeo = new THREE.CylinderGeometry(0.08, 0.12, 1.6, 8);
    const beaconMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const beaconGeo = new THREE.SphereGeometry(0.14, 12, 12);

    [-1.2, 1.2].forEach((px) => {
      const pylon = new THREE.Mesh(pylonGeo, pylonMat);
      pylon.position.set(px, 1.15, -0.1);
      this.tradeMachineGroup.add(pylon);

      const beacon = new THREE.Mesh(beaconGeo, beaconMat);
      beacon.position.set(px, 1.95, -0.1);
      this.tradeMachineGroup.add(beacon);
    });

    // 3. Angled Screen Console ("haz como una pantalla con un altar")
    const monitorFrameGeo = new THREE.BoxGeometry(2.0, 1.35, 0.16);
    const monitorFrameMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });
    const monitorMesh = new THREE.Mesh(monitorFrameGeo, monitorFrameMat);
    // Tilted backwards 20 degrees facing +Z (front towards player approaching)
    monitorMesh.rotation.x = -0.32;
    monitorMesh.position.set(0, 1.75, -0.1);
    this.tradeMachineGroup.add(monitorMesh);

    // Monitor Screen Canvas Texture
    const screenCanvas = document.createElement('canvas');
    screenCanvas.width = 512;
    screenCanvas.height = 320;
    const ctx = screenCanvas.getContext('2d');
    if (ctx) {
      // Futuristic dark cyber gradient
      const grad = ctx.createLinearGradient(0, 0, 512, 320);
      grad.addColorStop(0, '#0f172a');
      grad.addColorStop(0.5, '#1e1b4b');
      grad.addColorStop(1, '#020617');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 320);

      // Cyber grid lines
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.15)';
      ctx.lineWidth = 2;
      for (let x = 0; x < 512; x += 32) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, 320);
        ctx.stroke();
      }
      for (let y = 0; y < 320; y += 32) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(512, y);
        ctx.stroke();
      }

      // Screen border
      ctx.strokeStyle = '#06b6d4';
      ctx.lineWidth = 8;
      ctx.strokeRect(8, 8, 496, 304);

      // Header Banner
      ctx.fillStyle = '#06b6d4';
      ctx.fillRect(16, 16, 480, 54);
      ctx.fillStyle = '#020617';
      ctx.font = '900 28px "Arial Black", Impact, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🤝 ESTACIÓN DE TRADE', 256, 43);

      // Subtitle
      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 22px sans-serif';
      ctx.fillText('INTERCAMBIO DE BRAINROTS', 256, 105);

      // Center Trade Graphic: Two exchange arrows
      ctx.fillStyle = '#f59e0b';
      ctx.font = 'bold 58px sans-serif';
      ctx.fillText('⇄', 256, 175);

      // Interaction prompt
      ctx.fillStyle = '#a855f7';
      ctx.font = 'bold 24px sans-serif';
      ctx.fillText('PULSA [E] PARA ABRIR', 256, 240);

      ctx.fillStyle = '#64748b';
      ctx.font = '16px sans-serif';
      ctx.fillText('Intercambia con otros jugadores', 256, 280);
    }

    this.tradeScreenTexture = new THREE.CanvasTexture(screenCanvas);
    this.tradeScreenTexture.minFilter = THREE.LinearFilter;
    const screenMat = new THREE.MeshBasicMaterial({ map: this.tradeScreenTexture });
    const screenGeo = new THREE.PlaneGeometry(1.86, 1.22);
    const screenMesh = new THREE.Mesh(screenGeo, screenMat);
    screenMesh.position.set(0, 0, 0.085);
    monitorMesh.add(screenMesh);

    // 4. Floating Holographic Rings above screen
    const holoRing1 = new THREE.Mesh(
      new THREE.TorusGeometry(0.55, 0.03, 8, 32),
      new THREE.MeshBasicMaterial({ color: 0x06b6d4, transparent: true, opacity: 0.85 })
    );
    holoRing1.position.set(0, 2.65, 0);
    this.tradeMachineGroup.add(holoRing1);

    const holoRing2 = new THREE.Mesh(
      new THREE.TorusGeometry(0.42, 0.03, 8, 32),
      new THREE.MeshBasicMaterial({ color: 0xc084fc, transparent: true, opacity: 0.85 })
    );
    holoRing2.position.set(0, 2.65, 0);
    holoRing2.rotation.x = Math.PI / 3;
    this.tradeMachineGroup.add(holoRing2);

    this.tradeHoloRings = [holoRing1, holoRing2];

    // 5. Floating Sprite Badge
    const badgeCanvas = document.createElement('canvas');
    badgeCanvas.width = 512;
    badgeCanvas.height = 200;
    const bCtx = badgeCanvas.getContext('2d');
    if (bCtx) {
      // Rounded pill badge
      bCtx.fillStyle = 'rgba(15, 23, 42, 0.92)';
      bCtx.beginPath();
      bCtx.roundRect(16, 20, 480, 160, 32);
      bCtx.fill();

      bCtx.lineWidth = 6;
      bCtx.strokeStyle = '#06b6d4';
      bCtx.stroke();

      bCtx.textAlign = 'center';
      bCtx.textBaseline = 'middle';
      bCtx.fillStyle = '#38bdf8';
      bCtx.font = '900 44px "Arial Black", Impact, sans-serif';
      bCtx.fillText('🤝 MÁQUINA DE TRADE', 256, 75);

      bCtx.fillStyle = '#facc15';
      bCtx.font = 'bold 30px sans-serif';
      bCtx.fillText('Pulsa [E] o toca aquí', 256, 135);
    }

    const badgeTexture = new THREE.CanvasTexture(badgeCanvas);
    badgeTexture.minFilter = THREE.LinearFilter;
    const badgeMat = new THREE.SpriteMaterial({
      map: badgeTexture,
      transparent: true,
      depthTest: false,
    });
    this.tradeSpriteBadge = new THREE.Sprite(badgeMat);
    this.tradeSpriteBadge.position.set(0, 3.5, 0);
    this.tradeSpriteBadge.scale.set(4.0, 1.6, 1.0);
    this.tradeMachineGroup.add(this.tradeSpriteBadge);

    this.group.add(this.tradeMachineGroup);
  }

  public getTradeMachineWorldPosition(): THREE.Vector3 {
    const worldPos = this.tradeMachinePos.clone();
    this.group.localToWorld(worldPos);
    return worldPos;
  }

  public isPlayerNearTradeMachine(playerPos: THREE.Vector3): boolean {
    const worldPos = this.getTradeMachineWorldPosition();
    const dx = playerPos.x - worldPos.x;
    const dz = playerPos.z - worldPos.z;
    const dy = Math.abs(playerPos.y - worldPos.y);
    return (dx * dx + dz * dz < 20.0) && dy < 4.5;
  }
}
