import * as THREE from 'three';

export class CodeTerminal {
  public group: THREE.Group;
  public position: THREE.Vector3;
  private screenMesh!: THREE.Mesh;
  private screenCanvas!: HTMLCanvasElement;
  private screenTexture!: THREE.CanvasTexture;
  private overheadSprite!: THREE.Sprite;
  private holographicIconGroup!: THREE.Group;
  private animTime: number = 0;

  constructor(pos: THREE.Vector3 = new THREE.Vector3(-18, 0, -14)) {
    this.position = pos.clone();
    this.group = new THREE.Group();
    this.group.position.copy(this.position);

    this.createPlatformAndTerminal();
    this.createOverheadSign();
  }

  private createPlatformAndTerminal() {
    // 1. Raised Octagonal / Circular Platform Base
    const platformGeo = new THREE.CylinderGeometry(3.6, 4.0, 0.45, 16);
    const platformMat = new THREE.MeshLambertMaterial({ color: 0x0f172a }); // Dark navy slate
    const platformMesh = new THREE.Mesh(platformGeo, platformMat);
    platformMesh.position.y = 0.225;
    platformMesh.receiveShadow = true;
    this.group.add(platformMesh);

    // Glowing Neon Ring around platform edge
    const ringGeo = new THREE.TorusGeometry(3.65, 0.12, 12, 32);
    ringGeo.rotateX(Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b }); // Golden glow
    const neonRing = new THREE.Mesh(ringGeo, ringMat);
    neonRing.position.y = 0.46;
    this.group.add(neonRing);

    // Platform step grid pad
    const padGeo = new THREE.CylinderGeometry(2.4, 2.4, 0.08, 16);
    const padMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });
    const pad = new THREE.Mesh(padGeo, padMat);
    pad.position.y = 0.47;
    pad.receiveShadow = true;
    this.group.add(pad);

    // 2. Corner Sci-fi Beacon Lights (4 lights around perimeter)
    const beaconGeo = new THREE.CylinderGeometry(0.18, 0.22, 1.4, 8);
    const beaconMat = new THREE.MeshLambertMaterial({ color: 0x334155 });
    const crystalGeo = new THREE.OctahedronGeometry(0.24);
    const crystalMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

    for (let i = 0; i < 4; i++) {
      const angle = (i * Math.PI) / 2 + Math.PI / 4;
      const bx = Math.cos(angle) * 3.1;
      const bz = Math.sin(angle) * 3.1;

      const post = new THREE.Mesh(beaconGeo, beaconMat);
      post.position.set(bx, 0.45 + 0.7, bz);
      this.group.add(post);

      const crystal = new THREE.Mesh(crystalGeo, crystalMat);
      crystal.position.set(bx, 0.45 + 1.55, bz);
      this.group.add(crystal);
    }

    // 3. Futuristic Terminal Console / Kiosk Stand
    const standGeo = new THREE.BoxGeometry(1.6, 2.2, 1.0);
    const standMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });
    const stand = new THREE.Mesh(standGeo, standMat);
    stand.position.set(0, 0.45 + 1.1, 0);
    stand.castShadow = true;
    this.group.add(stand);

    // Metallic trim lines
    const trimGeo = new THREE.BoxGeometry(1.7, 0.1, 1.1);
    const trimMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
    const trim1 = new THREE.Mesh(trimGeo, trimMat);
    trim1.position.set(0, 0.45 + 0.6, 0);
    this.group.add(trim1);

    const trim2 = new THREE.Mesh(trimGeo, trimMat);
    trim2.position.set(0, 0.45 + 1.8, 0);
    this.group.add(trim2);

    // Keyboard shelf
    const shelfGeo = new THREE.BoxGeometry(1.8, 0.16, 0.8);
    const shelf = new THREE.Mesh(shelfGeo, standMat);
    shelf.position.set(0, 0.45 + 2.05, 0.45);
    this.group.add(shelf);

    // Keyboard keys surface
    const kbGeo = new THREE.BoxGeometry(1.4, 0.05, 0.55);
    const kbMat = new THREE.MeshBasicMaterial({ color: 0x0284c7 });
    const kb = new THREE.Mesh(kbGeo, kbMat);
    kb.position.set(0, 0.45 + 2.15, 0.45);
    this.group.add(kb);

    // 4. Angled Display Screen Monitor
    const screenFrameGeo = new THREE.BoxGeometry(2.6, 1.8, 0.22);
    const frameMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });
    const screenFrame = new THREE.Mesh(screenFrameGeo, frameMat);
    screenFrame.position.set(0, 0.45 + 2.95, 0.1);
    screenFrame.rotation.x = -0.25; // Angled backward towards viewer
    this.group.add(screenFrame);

    // Dynamic Screen Surface with CanvasTexture
    this.screenCanvas = document.createElement('canvas');
    this.screenCanvas.width = 512;
    this.screenCanvas.height = 320;
    this.screenTexture = new THREE.CanvasTexture(this.screenCanvas);

    const screenSurfaceGeo = new THREE.PlaneGeometry(2.4, 1.6);
    const screenMat = new THREE.MeshBasicMaterial({
      map: this.screenTexture,
    });
    this.screenMesh = new THREE.Mesh(screenSurfaceGeo, screenMat);
    this.screenMesh.position.set(0, 0, 0.12);
    screenFrame.add(this.screenMesh);

    // 5. Floating Holographic Key / Padlock above the console
    this.holographicIconGroup = new THREE.Group();
    this.holographicIconGroup.position.set(0, 0.45 + 4.5, 0);

    // Key Ring
    const keyRingGeo = new THREE.TorusGeometry(0.35, 0.09, 8, 16);
    const holoMat = new THREE.MeshBasicMaterial({
      color: 0xfacc15,
      transparent: true,
      opacity: 0.9,
    });
    const keyRing = new THREE.Mesh(keyRingGeo, holoMat);
    keyRing.position.set(0, 0.45, 0);
    this.holographicIconGroup.add(keyRing);

    // Key stem & teeth
    const keyStemGeo = new THREE.BoxGeometry(0.12, 0.8, 0.1);
    const keyStem = new THREE.Mesh(keyStemGeo, holoMat);
    keyStem.position.set(0, 0, 0);
    this.holographicIconGroup.add(keyStem);

    const tooth1 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.1, 0.1), holoMat);
    tooth1.position.set(0.12, -0.2, 0);
    this.holographicIconGroup.add(tooth1);

    const tooth2 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, 0.1), holoMat);
    tooth2.position.set(0.09, -0.34, 0);
    this.holographicIconGroup.add(tooth2);

    this.group.add(this.holographicIconGroup);

    this.renderScreenTexture(0);
  }

  private renderScreenTexture(animTime: number) {
    const ctx = this.screenCanvas.getContext('2d');
    if (!ctx) return;

    // Dark cyberpunk terminal background
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, 512, 320);

    // Subtle grid lines
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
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

    // Border glow
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, 500, 308);

    // Header bar
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(10, 10, 492, 46);

    ctx.fillStyle = '#090d16';
    ctx.font = '900 24px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('TERMINAL DE CÓDIGOS', 256, 42);

    // Center lock symbol & prompt
    const pulse = Math.sin(animTime * 4) * 0.2 + 0.8;
    ctx.fillStyle = `rgba(245, 158, 11, ${pulse})`;
    ctx.font = '900 68px monospace';
    ctx.fillText('🔑', 256, 140);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 26px "Arial Black", sans-serif';
    ctx.fillText('CANJEAR CÓDIGO', 256, 195);

    // Sleek code input prompt box
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.fillRect(56, 225, 400, 52);
    ctx.strokeRect(56, 225, 400, 52);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 20px monospace';
    const cursor = Math.floor(animTime * 2) % 2 === 0 ? '_' : ' ';
    ctx.fillText(`[ PRESIONA E ] ${cursor}`, 256, 258);

    this.screenTexture.needsUpdate = true;
  }

  private createOverheadSign() {
    const canvas = document.createElement('canvas');
    canvas.width = 400;
    canvas.height = 140;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, 400, 140);

      // Card background
      ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      ctx.beginPath();
      ctx.roundRect(10, 10, 380, 120, 20);
      ctx.fill();

      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 4;
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 30px "Arial Black", sans-serif';
      ctx.fillText('🖥️ CÓDIGOS', 200, 56);

      ctx.fillStyle = '#fde047';
      ctx.font = '900 24px monospace';
      ctx.fillText('PRESIONA [E]', 200, 98);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.minFilter = THREE.LinearFilter;
    const spriteMat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
    this.overheadSprite = new THREE.Sprite(spriteMat);
    this.overheadSprite.scale.set(4.8, 1.7, 1);
    this.overheadSprite.position.set(0, 0.45 + 5.5, 0);
    this.group.add(this.overheadSprite);
  }

  public isPlayerNear(playerPos: THREE.Vector3): boolean {
    const dist = playerPos.distanceTo(this.position);
    return dist < 4.8;
  }

  public update(delta: number) {
    this.animTime += delta;

    // Slowly rotate holographic key icon
    if (this.holographicIconGroup) {
      this.holographicIconGroup.rotation.y += delta * 1.5;
      this.holographicIconGroup.position.y = 0.45 + 4.5 + Math.sin(this.animTime * 2.5) * 0.15;
    }

    // Refresh screen animation every few frames
    if (Math.floor(this.animTime * 8) !== Math.floor((this.animTime - delta) * 8)) {
      this.renderScreenTexture(this.animTime);
    }
  }

  public dispose() {
    this.screenTexture.dispose();
  }
}
