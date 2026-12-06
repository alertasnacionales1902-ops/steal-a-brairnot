import * as THREE from 'three';

interface SmokePuff {
  mesh: THREE.Mesh;
  baseX: number;
  baseY: number;
  rotSpeed: THREE.Vector3;
  driftSpeed: number;
  baseScale: number;
  phase: number;
}

export class CaveScene {
  public group: THREE.Group;
  public spawnPosition: THREE.Vector3;
  private signCanvas: HTMLCanvasElement;
  private signTexture: THREE.CanvasTexture;
  private signCtx: CanvasRenderingContext2D | null;
  private lastDrawnTimeStr: string = '';
  private smokePuffs: SmokePuff[] = [];
  private mistDiscs: THREE.Mesh[] = [];
  private caveStartZ: number = -165;

  // Dramatic Red Smoke System for Admin Spawns
  private redSmokeGroup: THREE.Group = new THREE.Group();
  private redSmokePuffs: SmokePuff[] = [];
  private redSmokeLight!: THREE.PointLight;
  private redSmokeTimer: number = 0;

  // Celestial Rainbow Smoke System for Vacas Saturno Ritual ("primero humo arcoiris")
  private rainbowSmokeGroup: THREE.Group = new THREE.Group();
  private rainbowSmokePuffs: SmokePuff[] = [];
  private rainbowSmokeLight!: THREE.PointLight;
  private rainbowSmokeTimer: number = 0;

  constructor(startZ: number = -165) {
    this.caveStartZ = startZ;
    this.group = new THREE.Group();
    // Deep inside the black smoke so brainrots spawn completely hidden
    this.spawnPosition = new THREE.Vector3(0, 0.4, startZ - 17);

    this.signCanvas = document.createElement('canvas');
    this.signCanvas.width = 1024;
    this.signCanvas.height = 512;
    this.signCtx = this.signCanvas.getContext('2d');
    this.signTexture = new THREE.CanvasTexture(this.signCanvas);
    this.signTexture.minFilter = THREE.LinearFilter;

    this.buildCave(startZ);
    this.updateBoard(15 * 60, false, 300, 540);
  }

  public updateBoard(
    cheeseTimeRemaining: number,
    isCheeseActive: boolean = false,
    legendaryTimeRemaining: number = 300,
    mythicTimeRemaining: number = 540
  ) {
    const ctx = this.signCtx;
    if (!ctx) return;

    const timeKey = `${Math.floor(cheeseTimeRemaining)}_${isCheeseActive}_${Math.floor(legendaryTimeRemaining)}_${Math.floor(mythicTimeRemaining)}`;
    if (this.lastDrawnTimeStr === timeKey) return;
    this.lastDrawnTimeStr = timeKey;

    const formatTimer = (sec: number): string => {
      const s = Math.max(0, Math.floor(sec));
      const m = Math.floor(s / 60);
      const remS = s % 60;
      return `${m.toString().padStart(2, '0')}:${remS.toString().padStart(2, '0')}`;
    };

    ctx.clearRect(0, 0, 1024, 512);

    // Deep tech dark obsidian slate background
    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.roundRect(16, 16, 992, 480, 28);
    ctx.fill();

    // Vibrant neon yellow border
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 10;
    ctx.shadowColor = '#eab308';
    ctx.shadowBlur = 18;
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Inner subtle card backdrop
    const grad = ctx.createLinearGradient(0, 24, 0, 500);
    grad.addColorStop(0, 'rgba(30, 41, 59, 0.55)');
    grad.addColorStop(1, 'rgba(15, 23, 42, 0.9)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(26, 26, 972, 460, 22);
    ctx.fill();

    // 1. CHESSE EVENT (en letras amarillas)
    ctx.fillStyle = '#fde047';
    ctx.font = '900 68px "Arial Black", Impact, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = '#ca8a04';
    ctx.shadowBlur = 24;
    ctx.fillText('CHESSE EVENT', 512, 75);
    ctx.shadowBlur = 0;

    // 2. empieza en: (tiempo)
    ctx.font = 'bold 36px "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (isCheeseActive) {
      ctx.fillStyle = '#facc15';
      ctx.fillText(`¡EVENTO ACTIVO! Termina en: ${formatTimer(cheeseTimeRemaining)}`, 512, 142);
    } else {
      ctx.fillStyle = '#ffffff';
      ctx.fillText(`empieza en ${formatTimer(cheeseTimeRemaining)}`, 512, 142);
    }

    // Glowing Divider
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.4)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(80, 192);
    ctx.lineTo(944, 192);
    ctx.stroke();

    // Section title for Spawns:
    ctx.fillStyle = '#94a3b8';
    ctx.font = '900 24px "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SPAWNS', 512, 225);

    // 3. Spawns:
    // Only:
    // Legendario - (tiempo)
    // Mitico - (tiempo)

    // Row 1: Legendario
    const row1Y = 300;
    ctx.fillStyle = 'rgba(30, 41, 59, 0.85)';
    ctx.beginPath();
    ctx.roundRect(50, row1Y - 42, 924, 84, 18);
    ctx.fill();
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.45)';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Legendario Badge
    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.roundRect(75, row1Y - 30, 260, 60, 14);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 32px "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('LEGENDARIO', 205, row1Y);

    // Legendario - (tiempo)
    ctx.font = '900 44px "Arial Black", sans-serif';
    ctx.fillStyle = '#facc15';
    ctx.textAlign = 'left';
    ctx.fillText(`Legendario - ${formatTimer(legendaryTimeRemaining)}`, 380, row1Y);

    // Row 2: Mitico
    const row2Y = 415;
    ctx.fillStyle = 'rgba(30, 41, 59, 0.85)';
    ctx.beginPath();
    ctx.roundRect(50, row2Y - 42, 924, 84, 18);
    ctx.fill();
    ctx.strokeStyle = 'rgba(220, 38, 38, 0.45)';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Mitico Badge
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.roundRect(75, row2Y - 30, 260, 60, 14);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 32px "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('MÍTICO', 205, row2Y);

    // Mitico - (tiempo)
    ctx.font = '900 44px "Arial Black", sans-serif';
    ctx.fillStyle = '#f87171';
    ctx.textAlign = 'left';
    ctx.fillText(`Mitico - ${formatTimer(mythicTimeRemaining)}`, 380, row2Y);

    this.signTexture.needsUpdate = true;
  }

  private buildCave(startZ: number) {
    this.caveStartZ = startZ;
    const darkStoneMat = new THREE.MeshLambertMaterial({ color: 0x111827 }); // Deep dark cavern rock
    const stoneTrimMat = new THREE.MeshLambertMaterial({ color: 0x1f2937 }); // Deep slate rock
    const mossStoneMat = new THREE.MeshLambertMaterial({ color: 0x0f172a }); // Dark obsidian rock
    const crystalMat = new THREE.MeshStandardMaterial({
      color: 0xa855f7,
      emissive: 0x7e22ce,
      emissiveIntensity: 0.6,
      roughness: 0.3,
      metalness: 0.7,
    });

    const caveW = 32;
    const caveH = 22;
    const caveDepth = 30;
    const caveCenterZ = startZ - caveDepth / 2;

    // 1. Massive Left & Right Mountain Rock Pillars
    const pillarGeo = new THREE.BoxGeometry(10, caveH, caveDepth);

    const leftPillar = new THREE.Mesh(pillarGeo, darkStoneMat);
    leftPillar.position.set(-caveW / 2 + 1, caveH / 2, caveCenterZ);
    leftPillar.castShadow = true;
    leftPillar.receiveShadow = true;
    this.group.add(leftPillar);

    const rightPillar = new THREE.Mesh(pillarGeo, darkStoneMat);
    rightPillar.position.set(caveW / 2 - 1, caveH / 2, caveCenterZ);
    rightPillar.castShadow = true;
    rightPillar.receiveShadow = true;
    this.group.add(rightPillar);

    // 2. Cavern Roof / Massive Mountain Cap
    const roofGeo = new THREE.BoxGeometry(caveW + 6, 8, caveDepth + 4);
    const roof = new THREE.Mesh(roofGeo, darkStoneMat);
    roof.position.set(0, caveH + 3, caveCenterZ);
    roof.castShadow = true;
    roof.receiveShadow = true;
    this.group.add(roof);

    // 3. Back Wall of the Cave
    const backWallGeo = new THREE.BoxGeometry(caveW, caveH + 6, 6);
    const backWall = new THREE.Mesh(backWallGeo, darkStoneMat);
    backWall.position.set(0, (caveH + 6) / 2, caveCenterZ - caveDepth / 2 - 1);
    this.group.add(backWall);

    // 4. Jagged Cavern Arch Entrance (Boulders framing the mouth)
    const archBoulderCount = 10;
    for (let i = 0; i < archBoulderCount; i++) {
      const angle = (i / (archBoulderCount - 1)) * Math.PI;
      const rx = -Math.cos(angle) * 11.2;
      const ry = Math.sin(angle) * 9.5 + 8.2;
      const bGeo = new THREE.DodecahedronGeometry(2.6 + Math.sin(i * 2) * 0.6, 0);
      const bMesh = new THREE.Mesh(bGeo, i % 2 === 0 ? stoneTrimMat : mossStoneMat);
      bMesh.position.set(rx, ry, startZ);
      bMesh.rotation.set(i * 0.4, i * 0.7, i * 0.3);
      bMesh.castShadow = true;
      this.group.add(bMesh);
    }

    // 5. Stalactites hanging from cavern ceiling
    for (let i = 0; i < 6; i++) {
      const sGeo = new THREE.ConeGeometry(0.8, 3.8 + (i % 3), 5);
      sGeo.rotateX(Math.PI);
      const stalactite = new THREE.Mesh(sGeo, stoneTrimMat);
      const sx = -8 + (i * 3.2);
      stalactite.position.set(sx, caveH - 1.5, startZ - 6 - (i % 2) * 6);
      stalactite.castShadow = true;
      this.group.add(stalactite);
    }

    // 6. Glowing Mystical Crystals inside the cave
    const crystalGeo = new THREE.OctahedronGeometry(1.2, 0);
    const c1 = new THREE.Mesh(crystalGeo, crystalMat);
    c1.position.set(-8, 3, startZ - 10);
    c1.rotation.set(0.3, 0.4, 0.2);
    this.group.add(c1);

    const c2 = new THREE.Mesh(crystalGeo, crystalMat);
    c2.position.set(8, 3.5, startZ - 14);
    c2.rotation.set(-0.2, 0.5, -0.3);
    this.group.add(c2);

    // ========================================================
    // 7. DENSE BLACK SMOKE SYSTEM (Humo negro impenetrable)
    // ========================================================
    // Multiple dense smoke curtains at the entrance mouth and deep inside
    // Completely occludes the cave interior so brainrots cannot be seen when spawning
    for (let i = 0; i < 6; i++) {
      const zOffset = 2.0 + i * 4.2;
      const curtainGeo = new THREE.PlaneGeometry(24, 18);
      const curtainMat = new THREE.MeshBasicMaterial({
        color: 0x050508,
        transparent: true,
        opacity: 0.94,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const curtain = new THREE.Mesh(curtainGeo, curtainMat);
      curtain.position.set(0, 9.0, startZ - zOffset);
      this.group.add(curtain);
    }

    // Volumetric 3D billowing black smoke puffs filling the entire cavity
    const smokeGeo = new THREE.DodecahedronGeometry(3.4, 1);
    this.smokePuffs = [];

    for (let i = 0; i < 38; i++) {
      const shade = 0x040407 + (i % 3) * 0x020202;
      const smokeMat = new THREE.MeshBasicMaterial({
        color: shade,
        transparent: true,
        opacity: 0.84 + (i % 4) * 0.03,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(smokeGeo, smokeMat);
      const x = (Math.random() - 0.5) * 19;
      const y = 2.0 + Math.random() * 13;
      const z = startZ - 2 - Math.random() * 25;
      const s = 1.1 + Math.random() * 1.5;
      mesh.scale.set(s, s * 0.88, s);
      mesh.position.set(x, y, z);
      this.group.add(mesh);

      this.smokePuffs.push({
        mesh,
        baseX: x,
        baseY: y,
        rotSpeed: new THREE.Vector3(
          (Math.random() - 0.5) * 0.7,
          (Math.random() - 0.5) * 0.85,
          (Math.random() - 0.5) * 0.6
        ),
        driftSpeed: 0.9 + Math.random() * 1.5,
        baseScale: s,
        phase: Math.random() * Math.PI * 2,
      });
    }

    // Creeping low black mist discs on the floor at the cave mouth
    this.mistDiscs = [];
    for (let i = 0; i < 7; i++) {
      const discGeo = new THREE.CircleGeometry(3.8 + i * 0.5, 24);
      discGeo.rotateX(-Math.PI / 2);
      const discMat = new THREE.MeshBasicMaterial({
        color: 0x030306,
        transparent: true,
        opacity: 0.78,
        depthWrite: false,
      });
      const disc = new THREE.Mesh(discGeo, discMat);
      disc.position.set((Math.random() - 0.5) * 10, 0.18 + i * 0.03, startZ - 1.2 + (i % 3) * 2.0);
      this.group.add(disc);
      this.mistDiscs.push(disc);
    }

    // 8. Eerie Dim Abyssal Light (keeps interior dark and ominous)
    const caveLight = new THREE.PointLight(0x2e1065, 1.2, 22);
    caveLight.position.set(0, 10, startZ - 12);
    this.group.add(caveLight);

    const entranceLight = new THREE.PointLight(0x0284c7, 1.6, 18);
    entranceLight.position.set(0, 4, startZ + 2);
    this.group.add(entranceLight);

    // 8.5 Dramatic RED SMOKE SYSTEM for Admin Spawn ("que aparezca humo rojo y suene este sonido cuando aparezca en la cinta")
    this.redSmokeGroup = new THREE.Group();
    this.redSmokeGroup.visible = false;
    this.group.add(this.redSmokeGroup);

    this.redSmokeLight = new THREE.PointLight(0xef4444, 0, 32);
    this.redSmokeLight.position.set(0, 5, startZ + 2);
    this.redSmokeGroup.add(this.redSmokeLight);

    const redPuffGeo = new THREE.DodecahedronGeometry(3.2, 1);
    this.redSmokePuffs = [];
    const redShades = [0xef4444, 0xdc2626, 0xb91c1c, 0xf87171];

    for (let i = 0; i < 26; i++) {
      const redMat = new THREE.MeshBasicMaterial({
        color: redShades[i % redShades.length],
        transparent: true,
        opacity: 0.88,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(redPuffGeo, redMat);
      const x = (Math.random() - 0.5) * 16;
      const y = 1.5 + Math.random() * 8.5;
      const z = startZ - 4 + Math.random() * 10;
      const s = 1.2 + Math.random() * 1.6;
      mesh.scale.set(s, s * 0.9, s);
      mesh.position.set(x, y, z);
      this.redSmokeGroup.add(mesh);

      this.redSmokePuffs.push({
        mesh,
        baseX: x,
        baseY: y,
        rotSpeed: new THREE.Vector3(
          (Math.random() - 0.5) * 1.5,
          (Math.random() - 0.5) * 1.8,
          (Math.random() - 0.5) * 1.4
        ),
        driftSpeed: 2.2 + Math.random() * 2.5,
        baseScale: s,
        phase: Math.random() * Math.PI * 2,
      });
    }

    // 8.6 Spectacular RAINBOW SMOKE SYSTEM for Vacas Saturno Saturnitas Ritual ("primero humo arcoiris")
    this.rainbowSmokeGroup = new THREE.Group();
    this.rainbowSmokeGroup.visible = false;
    this.group.add(this.rainbowSmokeGroup);

    this.rainbowSmokeLight = new THREE.PointLight(0x38bdf8, 0, 36);
    this.rainbowSmokeLight.position.set(0, 6, startZ + 2);
    this.rainbowSmokeGroup.add(this.rainbowSmokeLight);

    const rainbowPuffGeo = new THREE.DodecahedronGeometry(3.4, 1);
    this.rainbowSmokePuffs = [];
    const rainbowColors = [
      0xef4444, // Red
      0xf97316, // Orange
      0xfacc15, // Yellow
      0x22c55e, // Green
      0x06b6d4, // Cyan
      0x3b82f6, // Blue
      0x8b5cf6, // Violet
      0xec4899, // Pink
    ];

    for (let i = 0; i < 32; i++) {
      const puffMat = new THREE.MeshBasicMaterial({
        color: rainbowColors[i % rainbowColors.length],
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(rainbowPuffGeo, puffMat);
      const x = (Math.random() - 0.5) * 17;
      const y = 1.6 + Math.random() * 9.5;
      const z = startZ - 5 + Math.random() * 11;
      const s = 1.3 + Math.random() * 1.7;
      mesh.scale.set(s, s * 0.9, s);
      mesh.position.set(x, y, z);
      this.rainbowSmokeGroup.add(mesh);

      this.rainbowSmokePuffs.push({
        mesh,
        baseX: x,
        baseY: y,
        rotSpeed: new THREE.Vector3(
          (Math.random() - 0.5) * 1.8,
          (Math.random() - 0.5) * 2.0,
          (Math.random() - 0.5) * 1.6
        ),
        driftSpeed: 2.6 + Math.random() * 2.8,
        baseScale: s,
        phase: Math.random() * Math.PI * 2,
      });
    }

    // 9. Cavern Overhead Signboard with dynamic info - prominent and fully unobstructed
    const signGeo = new THREE.BoxGeometry(25, 12.0, 0.8);
    const signMat = new THREE.MeshBasicMaterial({ map: this.signTexture });
    const signBox = new THREE.Mesh(signGeo, signMat);
    signBox.position.set(0, 18.5, startZ + 3.0);
    this.group.add(signBox);

    // Sturdy steel mount pillars holding the sign above the entrance
    const mountMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });
    const mountGeo = new THREE.BoxGeometry(1.2, 10, 1.2);
    const mountL = new THREE.Mesh(mountGeo, mountMat);
    mountL.position.set(-11.5, 14, startZ + 2.5);
    this.group.add(mountL);

    const mountR = new THREE.Mesh(mountGeo, mountMat);
    mountR.position.set(11.5, 14, startZ + 2.5);
    this.group.add(mountR);
  }

  // Trigger ominous red smoke billowing at the cave entrance mouth
  public triggerRedSmoke(durationSec: number = 4.5) {
    this.redSmokeTimer = Math.max(this.redSmokeTimer, durationSec);
    this.redSmokeGroup.visible = true;
    if (this.redSmokeLight) {
      this.redSmokeLight.intensity = 5.0;
    }
  }

  // Trigger celestial rainbow smoke billowing at the cave entrance mouth
  public triggerRainbowSmoke(durationSec: number = 5.5) {
    this.rainbowSmokeTimer = Math.max(this.rainbowSmokeTimer, durationSec);
    this.rainbowSmokeGroup.visible = true;
    if (this.rainbowSmokeLight) {
      this.rainbowSmokeLight.intensity = 6.0;
    }
  }

  // Update dynamic black smoke and red smoke billowing, drifting, and breathing
  public update(delta: number) {
    const time = performance.now() * 0.001;

    // Billow and drift smoke puffs forward towards cave entrance
    for (const puff of this.smokePuffs) {
      puff.mesh.rotation.x += puff.rotSpeed.x * delta;
      puff.mesh.rotation.y += puff.rotSpeed.y * delta;
      puff.mesh.rotation.z += puff.rotSpeed.z * delta;

      // Forward drift towards entrance
      puff.mesh.position.z += puff.driftSpeed * delta;
      puff.mesh.position.y = puff.baseY + Math.sin(time * 1.4 + puff.phase) * 0.7;
      puff.mesh.position.x = puff.baseX + Math.cos(time * 1.1 + puff.phase) * 0.5;

      // Subtle breathing scale
      const sc = puff.baseScale * (1 + Math.sin(time * 1.8 + puff.phase) * 0.15);
      puff.mesh.scale.set(sc, sc * 0.88, sc);

      // When puff reaches the cave mouth, reset back deep into the cave
      if (puff.mesh.position.z > this.caveStartZ - 0.5) {
        puff.mesh.position.z = this.caveStartZ - 25 - Math.random() * 4;
        puff.baseX = (Math.random() - 0.5) * 19;
        puff.mesh.position.x = puff.baseX;
      }
    }

    // Billow dramatic red smoke when triggered by admin spawn
    if (this.redSmokeTimer > 0) {
      this.redSmokeTimer -= delta;
      this.redSmokeGroup.visible = true;
      if (this.redSmokeLight) {
        this.redSmokeLight.intensity = 3.5 + Math.sin(time * 14.0) * 1.8;
      }
      for (const puff of this.redSmokePuffs) {
        puff.mesh.rotation.x += puff.rotSpeed.x * delta;
        puff.mesh.rotation.y += puff.rotSpeed.y * delta;
        puff.mesh.rotation.z += puff.rotSpeed.z * delta;

        puff.mesh.position.z += puff.driftSpeed * delta;
        puff.mesh.position.y = puff.baseY + Math.sin(time * 3.0 + puff.phase) * 0.8;
        puff.mesh.position.x = puff.baseX + Math.cos(time * 2.2 + puff.phase) * 0.6;

        const sc = puff.baseScale * (1.1 + Math.sin(time * 4.0 + puff.phase) * 0.25);
        puff.mesh.scale.set(sc, sc * 0.9, sc);

        if (puff.mesh.position.z > this.caveStartZ + 7) {
          puff.mesh.position.z = this.caveStartZ - 5;
          puff.baseX = (Math.random() - 0.5) * 16;
          puff.mesh.position.x = puff.baseX;
        }
      }
      if (this.redSmokeTimer <= 0) {
        this.redSmokeGroup.visible = false;
        if (this.redSmokeLight) {
          this.redSmokeLight.intensity = 0;
        }
      }
    }

    // Billow celestial rainbow smoke when triggered by Vacas Saturno ritual
    if (this.rainbowSmokeTimer > 0) {
      this.rainbowSmokeTimer -= delta;
      this.rainbowSmokeGroup.visible = true;
      if (this.rainbowSmokeLight) {
        // Cycling rainbow hues for the cave light
        const hue = (time * 0.4) % 1.0;
        this.rainbowSmokeLight.color.setHSL(hue, 0.95, 0.6);
        this.rainbowSmokeLight.intensity = 4.5 + Math.sin(time * 12.0) * 2.0;
      }
      for (const puff of this.rainbowSmokePuffs) {
        puff.mesh.rotation.x += puff.rotSpeed.x * delta;
        puff.mesh.rotation.y += puff.rotSpeed.y * delta;
        puff.mesh.rotation.z += puff.rotSpeed.z * delta;

        puff.mesh.position.z += puff.driftSpeed * delta;
        puff.mesh.position.y = puff.baseY + Math.sin(time * 3.4 + puff.phase) * 0.9;
        puff.mesh.position.x = puff.baseX + Math.cos(time * 2.5 + puff.phase) * 0.7;

        const sc = puff.baseScale * (1.15 + Math.sin(time * 4.5 + puff.phase) * 0.3);
        puff.mesh.scale.set(sc, sc * 0.9, sc);

        if (puff.mesh.position.z > this.caveStartZ + 8) {
          puff.mesh.position.z = this.caveStartZ - 6;
          puff.baseX = (Math.random() - 0.5) * 17;
          puff.mesh.position.x = puff.baseX;
        }
      }
      if (this.rainbowSmokeTimer <= 0) {
        this.rainbowSmokeGroup.visible = false;
        if (this.rainbowSmokeLight) {
          this.rainbowSmokeLight.intensity = 0;
        }
      }
    }

    // Rotate and undulate floor mist discs
    for (let i = 0; i < this.mistDiscs.length; i++) {
      const d = this.mistDiscs[i];
      d.rotation.y += delta * 0.25 * (i % 2 === 0 ? 1 : -1);
      const sc = 1 + Math.sin(time * 1.6 + i) * 0.1;
      d.scale.set(sc, 1, sc);
    }
  }
}

export class ExitCaveScene {
  public group: THREE.Group;
  public entranceZ: number;
  private smokePuffs: SmokePuff[] = [];
  private mistDiscs: THREE.Mesh[] = [];

  constructor(entranceZ: number = 160) {
    this.entranceZ = entranceZ;
    this.group = new THREE.Group();
    this.buildExitCave(entranceZ);
  }

  private buildExitCave(startZ: number) {
    const darkStoneMat = new THREE.MeshLambertMaterial({ color: 0x111827 });
    const stoneTrimMat = new THREE.MeshLambertMaterial({ color: 0x1f2937 });
    const mossStoneMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });

    const caveW = 32;
    const caveH = 22;
    const caveDepth = 32;
    // Cave mouth at startZ (160), interior extends towards +Z (up to 192)
    const caveCenterZ = startZ + caveDepth / 2;

    // 1. Massive Left & Right Mountain Rock Pillars
    const pillarGeo = new THREE.BoxGeometry(10, caveH, caveDepth);

    const leftPillar = new THREE.Mesh(pillarGeo, darkStoneMat);
    leftPillar.position.set(-caveW / 2 + 1, caveH / 2, caveCenterZ);
    leftPillar.castShadow = true;
    leftPillar.receiveShadow = true;
    this.group.add(leftPillar);

    const rightPillar = new THREE.Mesh(pillarGeo, darkStoneMat);
    rightPillar.position.set(caveW / 2 - 1, caveH / 2, caveCenterZ);
    rightPillar.castShadow = true;
    rightPillar.receiveShadow = true;
    this.group.add(rightPillar);

    // 2. Cavern Roof / Mountain Cap
    const roofGeo = new THREE.BoxGeometry(caveW + 6, 8, caveDepth + 4);
    const roof = new THREE.Mesh(roofGeo, darkStoneMat);
    roof.position.set(0, caveH + 3, caveCenterZ);
    roof.castShadow = true;
    roof.receiveShadow = true;
    this.group.add(roof);

    // 3. Back Wall closing off the rear (at startZ + caveDepth)
    const backWallGeo = new THREE.BoxGeometry(caveW, caveH + 6, 6);
    const backWall = new THREE.Mesh(backWallGeo, darkStoneMat);
    backWall.position.set(0, (caveH + 6) / 2, startZ + caveDepth + 1);
    this.group.add(backWall);

    // 4. Jagged Cavern Arch Entrance (Boulders framing the mouth facing incoming brainrots at startZ)
    const archBoulderCount = 10;
    for (let i = 0; i < archBoulderCount; i++) {
      const angle = (i / (archBoulderCount - 1)) * Math.PI;
      const rx = -Math.cos(angle) * 11.2;
      const ry = Math.sin(angle) * 9.5 + 8.2;
      const bGeo = new THREE.DodecahedronGeometry(2.6 + Math.sin(i * 2) * 0.6, 0);
      const bMesh = new THREE.Mesh(bGeo, i % 2 === 0 ? stoneTrimMat : mossStoneMat);
      bMesh.position.set(rx, ry, startZ);
      bMesh.rotation.set(i * 0.4, i * 0.7, i * 0.3);
      bMesh.castShadow = true;
      this.group.add(bMesh);
    }

    // 5. Stalactites hanging from cavern ceiling
    for (let i = 0; i < 6; i++) {
      const sGeo = new THREE.ConeGeometry(0.8, 3.8 + (i % 3), 5);
      sGeo.rotateX(Math.PI);
      const stalactite = new THREE.Mesh(sGeo, stoneTrimMat);
      const sx = -8 + (i * 3.2);
      stalactite.position.set(sx, caveH - 1.5, startZ + 6 + (i % 2) * 6);
      stalactite.castShadow = true;
      this.group.add(stalactite);
    }

    // 6. DENSE BLACK SMOKE SYSTEM (Humo impenetrable where brainrots enter and disappear)
    // Dense smoke curtains staggered across the interior
    for (let i = 0; i < 6; i++) {
      const zOffset = 2.0 + i * 4.5;
      const curtainGeo = new THREE.PlaneGeometry(24, 18);
      const curtainMat = new THREE.MeshBasicMaterial({
        color: 0x050508,
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const curtain = new THREE.Mesh(curtainGeo, curtainMat);
      curtain.position.set(0, 9.0, startZ + zOffset);
      this.group.add(curtain);
    }

    // Volumetric 3D billowing black smoke puffs
    const smokeGeo = new THREE.DodecahedronGeometry(3.5, 1);
    this.smokePuffs = [];

    for (let i = 0; i < 38; i++) {
      const shade = 0x040407 + (i % 3) * 0x020202;
      const smokeMat = new THREE.MeshBasicMaterial({
        color: shade,
        transparent: true,
        opacity: 0.86 + (i % 4) * 0.03,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(smokeGeo, smokeMat);
      const x = (Math.random() - 0.5) * 19;
      const y = 2.0 + Math.random() * 13;
      const z = startZ + 2 + Math.random() * 26;
      const s = 1.1 + Math.random() * 1.5;
      mesh.scale.set(s, s * 0.88, s);
      mesh.position.set(x, y, z);
      this.group.add(mesh);

      this.smokePuffs.push({
        mesh,
        baseX: x,
        baseY: y,
        rotSpeed: new THREE.Vector3(
          (Math.random() - 0.5) * 0.7,
          (Math.random() - 0.5) * 0.85,
          (Math.random() - 0.5) * 0.6
        ),
        driftSpeed: 0.9 + Math.random() * 1.5,
        baseScale: s,
        phase: Math.random() * Math.PI * 2,
      });
    }

    // Floor mist discs
    this.mistDiscs = [];
    for (let i = 0; i < 7; i++) {
      const discGeo = new THREE.CircleGeometry(3.8 + i * 0.5, 24);
      discGeo.rotateX(-Math.PI / 2);
      const discMat = new THREE.MeshBasicMaterial({
        color: 0x030306,
        transparent: true,
        opacity: 0.8,
        depthWrite: false,
      });
      const disc = new THREE.Mesh(discGeo, discMat);
      disc.position.set((Math.random() - 0.5) * 10, 0.18 + i * 0.03, startZ + 1.2 + (i % 3) * 2.0);
      this.group.add(disc);
      this.mistDiscs.push(disc);
    }

    // Deep dark interior light
    const caveLight = new THREE.PointLight(0x0f172a, 1.2, 22);
    caveLight.position.set(0, 10, startZ + 12);
    this.group.add(caveLight);
  }

  public update(delta: number) {
    const time = performance.now() * 0.001;

    for (const puff of this.smokePuffs) {
      puff.mesh.rotation.x += puff.rotSpeed.x * delta;
      puff.mesh.rotation.y += puff.rotSpeed.y * delta;
      puff.mesh.rotation.z += puff.rotSpeed.z * delta;

      puff.mesh.position.y = puff.baseY + Math.sin(time * 1.4 + puff.phase) * 0.7;
      puff.mesh.position.x = puff.baseX + Math.cos(time * 1.1 + puff.phase) * 0.5;

      const sc = puff.baseScale * (1 + Math.sin(time * 1.8 + puff.phase) * 0.15);
      puff.mesh.scale.set(sc, sc * 0.88, sc);
    }

    for (let i = 0; i < this.mistDiscs.length; i++) {
      const d = this.mistDiscs[i];
      d.rotation.y += delta * 0.25 * (i % 2 === 0 ? 1 : -1);
      const sc = 1 + Math.sin(time * 1.6 + i) * 0.1;
      d.scale.set(sc, 1, sc);
    }
  }
}

