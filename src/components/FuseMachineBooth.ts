import * as THREE from 'three';
import { BrainrotType, BRAINROT_TYPES } from './BrainrotEntity';
import { soundManager } from './AudioEffects';

export type FuseMachineState = 'idle' | 'fusing' | 'ready' | 'smoking' | 'emerging';

interface SmokePuff {
  mesh: THREE.Mesh;
  velocity: THREE.Vector3;
  age: number;
  maxAge: number;
  initialScale: number;
}

export class FuseMachineBooth {
  public group: THREE.Group;
  public position: THREE.Vector3;

  public state: FuseMachineState = 'idle';
  public remainingSeconds: number = 0; // 15 minutes = 900s
  public pendingResultType: BrainrotType = 'job_job_job_sahur';
  public forcedOutcomeType: BrainrotType | null = null;

  public onFuseReady?: () => void;
  public onSmokeStarted?: (resultType: BrainrotType, rarity: string) => void;
  public onFuseRevealed?: (resultType: BrainrotType) => void;

  private signCanvas!: HTMLCanvasElement;
  private signTexture!: THREE.CanvasTexture;
  private signSprite!: THREE.Sprite;
  private statusCanvas!: HTMLCanvasElement;
  private statusTexture!: THREE.CanvasTexture;
  private statusSprite!: THREE.Sprite;

  private chamberGroup!: THREE.Group;
  private portalGlowMesh!: THREE.Mesh;
  private readyBeamMesh!: THREE.Mesh;
  private smokeGroup!: THREE.Group;
  private smokePuffs: SmokePuff[] = [];
  private smokeTimer: number = 0;
  private smokeSpawnAccum: number = 0;
  private currentSmokeColorHex: number = 0x111827;

  private emergeTimer: number = 0;
  private animTime: number = 0;
  private lastSignText: string = '';

  constructor(pos: THREE.Vector3 = new THREE.Vector3(25, 0, 5)) {
    this.position = pos.clone();
    this.group = new THREE.Group();
    this.group.position.copy(this.position);
    // Face toward the central red path (-X direction)
    this.group.rotation.y = -Math.PI / 2;

    this.buildMachineStructure();
    this.buildOverheadSigns();
    this.updateSignCanvas(true);
  }

  private buildMachineStructure() {
    // User request:
    // "que la fuse machine,sea azul y sea mucho mas grande y ancho.
    //  (mas o menos de alto como el jugador pero un poco mas)
    //  y de ancho mas o menos como la tienda."
    // Note: The ShopBooth is ~16.5-18m wide along the road! And the player is ~7.4m tall, so the Fuse Machine
    // is built ~16.8m wide (along local X) x 14.5m deep, and ~9.6m tall (un poco más alto que el jugador!).
    const blueMainMat = new THREE.MeshLambertMaterial({ color: 0x1d4ed8 });       // Deep vibrant Royal Blue cauldron body
    const blueBrightMat = new THREE.MeshLambertMaterial({ color: 0x2563eb });     // Bright Electric Blue upper chamber
    const cyanLightMat = new THREE.MeshLambertMaterial({ color: 0x38bdf8 });      // Sky-blue / Cyan bevels, trims & pipes
    const goldYellowMat = new THREE.MeshLambertMaterial({ color: 0xfacc15 });     // Bright gold dome accents & base border
    const darkBlueMat = new THREE.MeshLambertMaterial({ color: 0x1e3a8a });       // Navy blue structural supports
    const portalDarkMat = new THREE.MeshBasicMaterial({ color: 0x050811 });       // Pitch-black arched doorway opening
    const slateBaseMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });      // Dark floor pad
    const neonCyanMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee });         // Glowing cyan side canister accent
    const neonBlueGlowMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.85,
    });

    // 1. Wide Blue & Gold-Bordered Base Platform (16.8m wide like the Shop x 14.2m deep!)
    const baseOuter = new THREE.Mesh(new THREE.BoxGeometry(16.8, 0.48, 14.2), cyanLightMat);
    baseOuter.position.set(0, 0.24, 0);
    baseOuter.receiveShadow = true;
    this.group.add(baseOuter);

    const baseInner = new THREE.Mesh(new THREE.BoxGeometry(15.8, 0.54, 13.2), slateBaseMat);
    baseInner.position.set(0, 0.27, 0);
    baseInner.receiveShadow = true;
    this.group.add(baseInner);

    // Front blue-cyan entrance step mat
    const frontStep = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.58, 3.0), goldYellowMat);
    frontStep.position.set(0, 0.29, 5.6);
    this.group.add(frontStep);

    // 2. Massive Wide Blue Reactor / Fusion Chamber Group
    this.chamberGroup = new THREE.Group();
    this.chamberGroup.position.set(0, 0.5, -0.4);
    this.group.add(this.chamberGroup);

    // Wide Lower Blue Octagonal/Elliptical Boiler Body (Width ~11.6m, Depth ~9.2m)
    const bodyLower = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 6.0, 3.4, 16), blueMainMat);
    bodyLower.scale.set(1.08, 1.0, 0.82);
    bodyLower.position.set(0, 1.7, 0);
    bodyLower.castShadow = true;
    bodyLower.receiveShadow = true;
    this.chamberGroup.add(bodyLower);

    // Middle Glowing Cyan & Gold Ring Band around the wide blue chamber
    const midCyanBand = new THREE.Mesh(new THREE.CylinderGeometry(5.85, 5.85, 0.42, 16), cyanLightMat);
    midCyanBand.scale.set(1.08, 1.0, 0.82);
    midCyanBand.position.set(0, 3.35, 0);
    this.chamberGroup.add(midCyanBand);

    // Upper Bright Blue Chamber Tier
    const bodyUpper = new THREE.Mesh(new THREE.CylinderGeometry(5.1, 5.55, 2.5, 16), blueBrightMat);
    bodyUpper.scale.set(1.08, 1.0, 0.82);
    bodyUpper.position.set(0, 4.65, 0);
    bodyUpper.castShadow = true;
    this.chamberGroup.add(bodyUpper);

    // Upper Sky-Blue Collar Rim
    const collarRim = new THREE.Mesh(new THREE.CylinderGeometry(5.35, 5.35, 0.38, 16), cyanLightMat);
    collarRim.scale.set(1.08, 1.0, 0.82);
    collarRim.position.set(0, 5.9, 0);
    this.chamberGroup.add(collarRim);

    // 3. Stepped Blue & Gold Dome Roof (reaching ~8.2m, and 9.4m with top chimney — just a bit taller than the 7.4m player!)
    const domeStep1 = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 5.1, 0.8, 16), cyanLightMat);
    domeStep1.scale.set(1.08, 1.0, 0.82);
    domeStep1.position.set(0, 6.45, 0);
    domeStep1.castShadow = true;
    this.chamberGroup.add(domeStep1);

    const domeStep2 = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 4.3, 0.75, 16), blueMainMat);
    domeStep2.scale.set(1.08, 1.0, 0.82);
    domeStep2.position.set(0, 7.18, 0);
    this.chamberGroup.add(domeStep2);

    const domeStep3 = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 3.2, 0.65, 16), goldYellowMat);
    domeStep3.scale.set(1.08, 1.0, 0.82);
    domeStep3.position.set(0, 7.82, 0);
    this.chamberGroup.add(domeStep3);

    // 4. Top Blue & Gold Chimney Smokestack at the Apex (Total height ~9.4m = player height + a bit more!)
    const chimneyBase = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.35, 1.05, 12), darkBlueMat);
    chimneyBase.position.set(0, 8.55, 0);
    this.chamberGroup.add(chimneyBase);

    const chimneyTopRim = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.2, 0.34, 12), cyanLightMat);
    chimneyTopRim.position.set(0, 9.15, 0);
    this.chamberGroup.add(chimneyTopRim);

    const chimneyHole = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.38, 12), portalDarkMat);
    chimneyHole.position.set(0, 9.18, 0);
    this.chamberGroup.add(chimneyHole);

    // 5. Wide Front Arched Doorway / Fusion Portal Opening
    const portalFrameGroup = new THREE.Group();
    portalFrameGroup.position.set(0, 0, 4.65);

    // Left & Right Cyan/Blue Pillars flanking the wide portal
    [-2.45, 2.45].forEach((px) => {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.82, 4.2, 0.88), cyanLightMat);
      pillar.position.set(px, 2.1, 0);
      pillar.castShadow = true;
      portalFrameGroup.add(pillar);

      const pillarCap = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.38, 0.98), goldYellowMat);
      pillarCap.position.set(px, 4.28, 0);
      portalFrameGroup.add(pillarCap);
    });

    // Top Arched Header over the doorway
    const portalHeader = new THREE.Mesh(new THREE.BoxGeometry(5.9, 0.78, 0.96), cyanLightMat);
    portalHeader.position.set(0, 4.72, 0);
    portalFrameGroup.add(portalHeader);

    const portalArchTop = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.52, 0.9), goldYellowMat);
    portalArchTop.position.set(0, 5.28, 0);
    portalFrameGroup.add(portalArchTop);

    // Dark Pitch-Black Portal Interior Opening
    const portalVoid = new THREE.Mesh(new THREE.BoxGeometry(4.1, 4.3, 0.55), portalDarkMat);
    portalVoid.position.set(0, 2.15, -0.05);
    portalFrameGroup.add(portalVoid);

    // Glowing Blue Energy Veil inside Portal (pulses when fusing/ready!)
    this.portalGlowMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(3.95, 4.15),
      neonBlueGlowMat
    );
    this.portalGlowMesh.position.set(0, 2.15, 0.25);
    this.portalGlowMesh.visible = false;
    portalFrameGroup.add(this.portalGlowMesh);

    this.chamberGroup.add(portalFrameGroup);

    // 6. Left & Right Wide Blue-Wing Side Reactor Pods & Cooling Coils (giving it full shop-like width!)
    [-6.35, 6.35].forEach((sx) => {
      const sideSign = sx < 0 ? -1 : 1;

      // Side Blue Wing Tank Box
      const sideWingBox = new THREE.Mesh(new THREE.BoxGeometry(2.3, 3.6, 4.6), darkBlueMat);
      sideWingBox.position.set(sx, 1.8, 0.3);
      sideWingBox.castShadow = true;
      this.chamberGroup.add(sideWingBox);

      const sideWingTrim = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.36, 4.72), cyanLightMat);
      sideWingTrim.position.set(sx, 3.65, 0.3);
      this.chamberGroup.add(sideWingTrim);

      // Glowing Neon-Cyan Energy Cylinder on each wing
      const wingCore = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 2.2, 12), neonCyanMat);
      wingCore.position.set(sx, 4.8, 0.3);
      this.chamberGroup.add(wingCore);

      const wingCap = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.3, 12), goldYellowMat);
      wingCap.position.set(sx, 5.95, 0.3);
      this.chamberGroup.add(wingCap);

      // Heavy Cyan & Gold Side Pipes connecting wing pods into the main blue boiler
      const pipeVert = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 4.5, 12), cyanLightMat);
      pipeVert.position.set(sx - sideSign * 0.85, 3.1, 1.4);
      pipeVert.castShadow = true;
      this.chamberGroup.add(pipeVert);

      const pipeElbowTop = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.65, 0.65), goldYellowMat);
      pipeElbowTop.position.set(sx - sideSign * 1.35, 5.1, 1.4);
      this.chamberGroup.add(pipeElbowTop);
    });

    // 7. Ready Vertical Light Beam (visible when fusion is ready to claim)
    const beamGeo = new THREE.CylinderGeometry(1.8, 3.4, 18, 16);
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.38,
      side: THREE.DoubleSide,
    });
    this.readyBeamMesh = new THREE.Mesh(beamGeo, beamMat);
    this.readyBeamMesh.position.set(0, 9.5, -0.4);
    this.readyBeamMesh.visible = false;
    this.group.add(this.readyBeamMesh);

    // 8. Smoke Particles Group (for the 3-second Black Smoke [Secret] or Red Smoke [Eternal]!)
    this.smokeGroup = new THREE.Group();
    this.group.add(this.smokeGroup);
  }

  private buildOverheadSigns() {
    // 1. Main "FUSE MACHINE" Logo Billboard above the front portal
    this.signCanvas = document.createElement('canvas');
    this.signCanvas.width = 768;
    this.signCanvas.height = 256;
    this.signTexture = new THREE.CanvasTexture(this.signCanvas);
    this.signTexture.minFilter = THREE.LinearFilter;

    const signMat = new THREE.SpriteMaterial({
      map: this.signTexture,
      transparent: true,
      depthTest: false,
    });
    this.signSprite = new THREE.Sprite(signMat);
    this.signSprite.position.set(0, 8.8, 4.2);
    this.signSprite.scale.set(9.6, 3.2, 1);
    this.group.add(this.signSprite);

    // 2. Lower Status / Timer / [E] Prompt Billboard right above the portal arch
    this.statusCanvas = document.createElement('canvas');
    this.statusCanvas.width = 768;
    this.statusCanvas.height = 220;
    this.statusTexture = new THREE.CanvasTexture(this.statusCanvas);
    this.statusTexture.minFilter = THREE.LinearFilter;

    const statusMat = new THREE.SpriteMaterial({
      map: this.statusTexture,
      transparent: true,
      depthTest: false,
    });
    this.statusSprite = new THREE.Sprite(statusMat);
    this.statusSprite.position.set(0, 6.2, 4.6);
    this.statusSprite.scale.set(8.2, 2.35, 1);
    this.group.add(this.statusSprite);

    // Render static top logo in Electric Blue & Cyan-Gold
    const ctx = this.signCanvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, 768, 256);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Thick dark navy-black outline
      ctx.font = '900 86px "Arial Black", Impact, sans-serif';
      ctx.lineWidth = 18;
      ctx.strokeStyle = '#020617';
      ctx.lineJoin = 'round';
      ctx.strokeText('FUSE', 384, 82);
      ctx.strokeText('MACHINE', 384, 176);

      // Vibrant Ice-Blue to Royal-Cyan gradient fill
      const grad = ctx.createLinearGradient(0, 20, 0, 220);
      grad.addColorStop(0, '#e0f2fe');
      grad.addColorStop(0.5, '#38bdf8');
      grad.addColorStop(1, '#2563eb');
      ctx.fillStyle = grad;
      ctx.fillText('FUSE', 384, 82);
      ctx.fillText('MACHINE', 384, 176);

      this.signTexture.needsUpdate = true;
    }
  }

  public formatTimeMMSS(seconds: number): string {
    const s = Math.max(0, Math.ceil(seconds));
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }

  private updateSignCanvas(force = false) {
    let statusKey = `${this.state}`;
    if (this.state === 'fusing') {
      statusKey += `_${Math.ceil(this.remainingSeconds)}`;
    } else if (this.state === 'smoking') {
      statusKey += `_${Math.ceil(this.smokeTimer * 10)}`;
    }
    if (!force && statusKey === this.lastSignText) return;
    this.lastSignText = statusKey;

    const ctx = this.statusCanvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, 768, 220);

    // Rounded status card
    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    ctx.beginPath();
    ctx.roundRect(24, 16, 720, 188, 28);
    ctx.fill();

    let borderColor = '#38bdf8';
    if (this.state === 'fusing') borderColor = '#f59e0b';
    else if (this.state === 'ready') borderColor = '#22c55e';
    else if (this.state === 'smoking' || this.state === 'emerging') borderColor = '#ef4444';

    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 8;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (this.state === 'idle') {
      ctx.fillStyle = '#bae6fd';
      ctx.font = '900 34px "Arial Black", sans-serif';
      ctx.fillText('🧪 METE 4 BRAINROTS (MÍTICO A ETERNAL)', 384, 76);

      ctx.fillStyle = '#fde047';
      ctx.font = '900 32px monospace';
      ctx.fillText('CLICK O PULSA [E] PARA ABRIR', 384, 144);
    } else if (this.state === 'fusing') {
      ctx.fillStyle = '#fbbf24';
      ctx.font = '900 34px "Arial Black", sans-serif';
      ctx.fillText('🔥 MÁQUINA ENCENDIDA - ESPERA:', 384, 68);

      ctx.fillStyle = '#ffffff';
      ctx.font = '900 64px monospace';
      ctx.fillText(`⏳ ${this.formatTimeMMSS(this.remainingSeconds)}`, 384, 144);
    } else if (this.state === 'ready') {
      ctx.fillStyle = '#4ade80';
      ctx.font = '900 40px "Arial Black", sans-serif';
      ctx.fillText('✨ ¡MÁQUINA DE FUSIONES LISTA! ✨', 384, 72);

      ctx.fillStyle = '#fde047';
      ctx.font = '900 36px monospace';
      ctx.fillText('PULSA [E] PARA RECOGER BRAINROT', 384, 146);
    } else if (this.state === 'smoking') {
      const targetRarity = BRAINROT_TYPES[this.pendingResultType]?.rarity || 'Secret';
      const isEternal = targetRarity === 'Eternal' || targetRarity === 'GOAT';
      ctx.fillStyle = isEternal ? '#ef4444' : '#cbd5e1';
      ctx.font = '900 42px "Arial Black", sans-serif';
      ctx.fillText(
        isEternal ? '🔴 ¡HUMO ROJO (ETERNAL)! 🔴' : '⚫ ¡HUMO NEGRO (SECRET)! ⚫',
        384,
        110
      );
    } else if (this.state === 'emerging') {
      const bName = BRAINROT_TYPES[this.pendingResultType]?.name || 'Brainrot';
      ctx.fillStyle = '#fde047';
      ctx.font = '900 38px "Arial Black", sans-serif';
      ctx.fillText(`🎉 ¡HA SALIDO: ${bName.toUpperCase()}! 🎉`, 384, 110);
    }

    this.statusTexture.needsUpdate = true;
  }

  // Roll a weighted random outcome according to the Fuse Machine probabilities
  // (45% Job Sahur, 20% Hot Hotspot, 5% Tractoro Dinosauro, 0.50% La Superior Combinacion)
  public rollRandomFusionOutcome(): BrainrotType {
    const pool: { type: BrainrotType; weight: number }[] = [
      { type: 'job_job_job_sahur', weight: 45 },
      { type: 'hot_hotspot', weight: 20 },
      { type: 'tractoro_dinosauro', weight: 5 },
      { type: 'la_superior_combinacion', weight: 0.5 },
    ];
    const totalWeight = pool.reduce((sum, item) => sum + item.weight, 0);
    let r = Math.random() * totalWeight;
    for (const entry of pool) {
      r -= entry.weight;
      if (r <= 0) {
        return entry.type;
      }
    }
    return 'job_job_job_sahur';
  }

  // Start the 15-minute (900s) fusion countdown
  public startFusion(rolledOutcome: BrainrotType, durationSeconds: number = 900) {
    this.pendingResultType = this.forcedOutcomeType || rolledOutcome;
    this.remainingSeconds = durationSeconds;
    this.state = 'fusing';
    this.portalGlowMesh.visible = true;
    this.readyBeamMesh.visible = false;
    this.updateSignCanvas(true);
  }

  // Admin Panel: Remove wait time immediately ("quitar el tiempo")
  public skipWaitTime(): boolean {
    if (this.state === 'fusing') {
      if (this.forcedOutcomeType) {
        this.pendingResultType = this.forcedOutcomeType;
      }
      this.remainingSeconds = 0;
      this.state = 'ready';
      this.portalGlowMesh.visible = true;
      this.readyBeamMesh.visible = true;
      this.updateSignCanvas(true);
      this.onFuseReady?.();
      return true;
    } else if (this.state === 'idle') {
      // FIXED: Previously hardcoded to 'hot_hotspot'! Now rolls weighted probabilities unless forced by Admin!
      this.pendingResultType = this.forcedOutcomeType || this.rollRandomFusionOutcome();
      this.remainingSeconds = 0;
      this.state = 'ready';
      this.portalGlowMesh.visible = true;
      this.readyBeamMesh.visible = true;
      this.updateSignCanvas(true);
      this.onFuseReady?.();
      return true;
    }
    return false;
  }

  // Admin Panel: Set or override the Brainrot that will come out of the Fuse Machine
  public setAdminForcedOutcome(type: BrainrotType | null) {
    this.forcedOutcomeType = type;
    if (type) {
      this.pendingResultType = type;
    } else if (this.state === 'idle' || this.state === 'ready') {
      // Re-roll a fair weighted outcome if switched back to Automatic ("auto")
      this.pendingResultType = this.rollRandomFusionOutcome();
    }
  }

  // Trigger the 3-second Smoke sequence when the machine is ready and player presses E!
  public triggerClaimReveal(): boolean {
    if (this.state !== 'ready') return false;

    if (this.forcedOutcomeType) {
      this.pendingResultType = this.forcedOutcomeType;
    }

    const proto = BRAINROT_TYPES[this.pendingResultType] || BRAINROT_TYPES.job_job_job_sahur;
    const isEternal = proto.rarity === 'Eternal' || proto.rarity === 'GOAT';

    // User request:
    // "si te toca un secret que salga un humo negro
    //  pero si te toca un eternal humo rojo (suelen durar 3s)"
    this.currentSmokeColorHex = isEternal ? 0xdc2626 : 0x111827;

    this.state = 'smoking';
    this.smokeTimer = 3.0; // Exactly 3 seconds of intense smoke!
    this.smokeSpawnAccum = 0;
    this.readyBeamMesh.visible = false;
    this.updateSignCanvas(true);

    soundManager.playRareSpawnChime();
    this.onSmokeStarted?.(this.pendingResultType, proto.rarity);
    return true;
  }

  private spawnSmokePuff() {
    const puffMat = new THREE.MeshLambertMaterial({
      color: this.currentSmokeColorHex,
      transparent: true,
      opacity: 0.92,
    });
    const radius = 0.85 + Math.random() * 0.75;
    const puffGeo = new THREE.SphereGeometry(radius, 10, 10);

    // Spawn puff from the wide front portal doorway AND top chimney
    const fromPortal = Math.random() < 0.72;
    const puffMesh = new THREE.Mesh(puffGeo, puffMat);

    if (fromPortal) {
      puffMesh.position.set(
        (Math.random() - 0.5) * 3.4,
        1.4 + Math.random() * 2.8,
        4.2 + Math.random() * 0.9
      );
    } else {
      puffMesh.position.set(
        (Math.random() - 0.5) * 1.5,
        9.4 + Math.random() * 0.6,
        -0.4 + (Math.random() - 0.5) * 1.5
      );
    }

    this.smokeGroup.add(puffMesh);

    const vel = fromPortal
      ? new THREE.Vector3(
          (Math.random() - 0.5) * 3.0,
          2.0 + Math.random() * 2.6,
          3.2 + Math.random() * 2.8
        )
      : new THREE.Vector3(
          (Math.random() - 0.5) * 2.4,
          3.4 + Math.random() * 2.6,
          (Math.random() - 0.5) * 2.4
        );

    this.smokePuffs.push({
      mesh: puffMesh,
      velocity: vel,
      age: 0,
      maxAge: 1.2 + Math.random() * 0.7,
      initialScale: 0.65,
    });
  }

  public isPlayerNear(playerPos: THREE.Vector3, maxDist: number = 12.5): boolean {
    const dx = playerPos.x - this.position.x;
    const dz = playerPos.z - this.position.z;
    return Math.hypot(dx, dz) <= maxDist;
  }

  // World position right in front of the Fuse Machine portal where the fused Brainrot emerges
  public getPortalSpawnWorldPosition(): THREE.Vector3 {
    const localPortal = new THREE.Vector3(0, 0.4, 4.6);
    return this.group.localToWorld(localPortal);
  }

  public getHitTargets(): THREE.Object3D[] {
    return [this.group];
  }

  public update(delta: number) {
    this.animTime += delta;

    // 1. Fusing countdown state (15m = 900s)
    if (this.state === 'fusing') {
      this.remainingSeconds = Math.max(0, this.remainingSeconds - delta);

      // Boiler vibration / rumble while fusing
      const rumbleX = Math.sin(this.animTime * 28) * 0.04;
      const rumbleY = Math.abs(Math.cos(this.animTime * 22)) * 0.04;
      this.chamberGroup.position.set(rumbleX, 0.5 + rumbleY, -0.4);

      if (this.portalGlowMesh.material instanceof THREE.MeshBasicMaterial) {
        this.portalGlowMesh.material.color.setHex(0x38bdf8);
        this.portalGlowMesh.material.opacity = 0.55 + Math.sin(this.animTime * 8) * 0.25;
      }

      this.updateSignCanvas();

      if (this.remainingSeconds <= 0) {
        this.state = 'ready';
        this.chamberGroup.position.set(0, 0.5, -0.4);
        this.readyBeamMesh.visible = true;
        this.updateSignCanvas(true);
        soundManager.playCelebration();
        this.onFuseReady?.();
      }
    } else if (this.state === 'ready') {
      // Pulse the ready beam and portal glow
      this.readyBeamMesh.rotation.y += delta * 2.5;
      if (this.portalGlowMesh.material instanceof THREE.MeshBasicMaterial) {
        this.portalGlowMesh.material.color.setHex(0x4ade80);
        this.portalGlowMesh.material.opacity = 0.65 + Math.sin(this.animTime * 10) * 0.25;
      }
      this.updateSignCanvas();
    } else if (this.state === 'smoking') {
      // 3-Second intense smoke phase (Black smoke for Secret, Red smoke for Eternal!)
      this.smokeTimer -= delta;
      this.smokeSpawnAccum += delta;

      // Vigorous machine shudder during smoke build-up
      const shake = Math.sin(this.animTime * 42) * 0.08;
      this.chamberGroup.position.set(shake, 0.5, -0.4);

      while (this.smokeSpawnAccum >= 0.045) {
        this.smokeSpawnAccum -= 0.045;
        this.spawnSmokePuff();
        this.spawnSmokePuff();
      }

      if (this.smokeTimer <= 0) {
        this.state = 'emerging';
        this.emergeTimer = 1.2;
        this.chamberGroup.position.set(0, 0.5, -0.4);
        this.portalGlowMesh.visible = false;
        this.updateSignCanvas(true);

        // Spawn & reveal the Brainrot coming out of the machine and walking to player's base!
        soundManager.playCelebration();
        this.onFuseRevealed?.(this.pendingResultType);
      }
    } else if (this.state === 'emerging') {
      this.emergeTimer -= delta;
      if (this.emergeTimer <= 0) {
        this.state = 'idle';
        this.updateSignCanvas(true);
      }
    }

    // Update active smoke puffs
    for (let i = this.smokePuffs.length - 1; i >= 0; i--) {
      const p = this.smokePuffs[i];
      p.age += delta;
      if (p.age >= p.maxAge) {
        this.smokeGroup.remove(p.mesh);
        p.mesh.geometry.dispose();
        if (p.mesh.material instanceof THREE.Material) {
          p.mesh.material.dispose();
        }
        this.smokePuffs.splice(i, 1);
        continue;
      }

      p.mesh.position.addScaledVector(p.velocity, delta);
      const progress = p.age / p.maxAge;
      const scale = p.initialScale + progress * 2.2;
      p.mesh.scale.set(scale, scale, scale);
      if (p.mesh.material instanceof THREE.MeshLambertMaterial) {
        p.mesh.material.opacity = Math.max(0, (1 - progress) * 0.9);
      }
    }
  }
}
