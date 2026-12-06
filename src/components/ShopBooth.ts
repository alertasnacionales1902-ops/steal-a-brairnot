import * as THREE from 'three';

export class ShopBooth {
  public group: THREE.Group;
  public interactionPoint: THREE.Vector3;
  private animTime: number = 0;
  private shopkeeperGroup: THREE.Group;
  private wavingArm?: THREE.Group;
  private sparksGroup?: THREE.Group;
  private groundRing: THREE.Mesh;

  constructor(position: THREE.Vector3 = new THREE.Vector3(25, 0, -25)) {
    this.group = new THREE.Group();
    this.group.position.copy(position);
    this.interactionPoint = new THREE.Vector3(position.x - 7.5, 0.4, position.z);

    // 1. Base floor deck (Enlarged: 18 wide x 15 deep, significantly bigger than player)
    const deckGeo = new THREE.BoxGeometry(18, 0.4, 15);
    const deckMat = new THREE.MeshLambertMaterial({ color: 0x334155 });
    const deck = new THREE.Mesh(deckGeo, deckMat);
    deck.position.set(0, 0.2, 0);
    deck.receiveShadow = true;
    this.group.add(deck);

    // 2. Large Wooden Counter Desk
    const counterGeo = new THREE.BoxGeometry(2.0, 2.6, 11.0);
    const counterMat = new THREE.MeshLambertMaterial({ color: 0x78350f });
    const counter = new THREE.Mesh(counterGeo, counterMat);
    counter.position.set(-3.8, 1.5, 0);
    counter.castShadow = true;
    counter.receiveShadow = true;
    this.group.add(counter);

    // Counter Top Trim
    const topGeo = new THREE.BoxGeometry(2.8, 0.3, 11.8);
    const topMat = new THREE.MeshLambertMaterial({ color: 0x92400e });
    const counterTop = new THREE.Mesh(topGeo, topMat);
    counterTop.position.set(-3.8, 2.9, 0);
    this.group.add(counterTop);

    // Cash Register on Counter
    const regGeo = new THREE.BoxGeometry(1.4, 0.9, 1.5);
    const regMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });
    const reg = new THREE.Mesh(regGeo, regMat);
    reg.position.set(-3.8, 3.5, 2.6);
    this.group.add(reg);

    // 3. Grand Shop Roof Pillars (Height 11.5 - much taller than player)
    const pillarGeo = new THREE.CylinderGeometry(0.4, 0.4, 11.5, 12);
    const pillarMat = new THREE.MeshLambertMaterial({ color: 0x475569 });
    const pillarPositions = [
      [-7.5, -6.2],
      [-7.5, 6.2],
      [7.5, -6.2],
      [7.5, 6.2],
    ];
    pillarPositions.forEach(([px, pz]) => {
      const pil = new THREE.Mesh(pillarGeo, pillarMat);
      pil.position.set(px, 5.75, pz);
      pil.castShadow = true;
      this.group.add(pil);
    });

    // 4. Striped Awning Roof Canopy (Height 11.8 - imposing architecture)
    const roofGeo = new THREE.BoxGeometry(19.5, 1.0, 16.5);
    const roofMat = new THREE.MeshLambertMaterial({ color: 0x9333ea }); // Royal purple
    const roof = new THREE.Mesh(roofGeo, roofMat);
    roof.position.set(0, 11.8, 0);
    roof.castShadow = true;
    this.group.add(roof);

    // Striped Overhang valance
    const stripeGeo = new THREE.BoxGeometry(19.8, 1.0, 0.4);
    const stripeMat = new THREE.MeshLambertMaterial({ color: 0x4ade80 }); // Neon lime stripes
    const stripeF = new THREE.Mesh(stripeGeo, stripeMat);
    stripeF.position.set(0, 11.2, 8.2);
    this.group.add(stripeF);
    const stripeB = new THREE.Mesh(stripeGeo, stripeMat);
    stripeB.position.set(0, 11.2, -8.2);
    this.group.add(stripeB);

    // 5. Overhead Glowing Signboard: "🏪 SHOP / TIENDA"
    const signCanvas = document.createElement('canvas');
    signCanvas.width = 1024;
    signCanvas.height = 256;
    const sCtx = signCanvas.getContext('2d');
    if (sCtx) {
      sCtx.fillStyle = '#0f172a';
      sCtx.roundRect(10, 10, 1004, 236, 32);
      sCtx.fill();
      sCtx.strokeStyle = '#a855f7';
      sCtx.lineWidth = 14;
      sCtx.stroke();

      sCtx.textAlign = 'center';
      sCtx.textBaseline = 'middle';
      sCtx.fillStyle = '#facc15';
      sCtx.font = '900 84px "Arial Black", sans-serif';
      sCtx.fillText('🏪 TIENDA SHOP ⚡', 512, 90);

      sCtx.fillStyle = '#4ade80';
      sCtx.font = 'bold 44px "Arial Black", sans-serif';
      sCtx.fillText('MEJORAS SPEED & JUMP', 512, 180);
    }
    const signTex = new THREE.CanvasTexture(signCanvas);
    const signMat = new THREE.MeshBasicMaterial({ map: signTex, transparent: true });
    const signMesh = new THREE.Mesh(new THREE.PlaneGeometry(10.5, 3.2), signMat);
    signMesh.position.set(-4.5, 13.8, 0);
    signMesh.rotation.y = -Math.PI / 2;
    this.group.add(signMesh);

    // 6. Fishini Mechinini Shopkeeper NPC (Behind counter)
    this.shopkeeperGroup = new THREE.Group();
    this.shopkeeperGroup.position.set(1.5, 0.4, 0);
    this.shopkeeperGroup.rotation.y = -Math.PI / 2; // Facing the front counter
    this.buildShopkeeperModel();
    this.group.add(this.shopkeeperGroup);

    // 7. Ground circular interaction mat in front of the counter
    const ringGeo = new THREE.RingGeometry(2.5, 3.2, 32);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.8,
      side: THREE.DoubleSide,
    });
    this.groundRing = new THREE.Mesh(ringGeo, ringMat);
    this.groundRing.position.set(-7.5, 0.22, 0);
    this.group.add(this.groundRing);

    // Label on floor: "E - ABRIR TIENDA"
    const floorCanvas = document.createElement('canvas');
    floorCanvas.width = 512;
    floorCanvas.height = 256;
    const fCtx = floorCanvas.getContext('2d');
    if (fCtx) {
      fCtx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      fCtx.roundRect(10, 10, 492, 236, 32);
      fCtx.fill();
      fCtx.strokeStyle = '#38bdf8';
      fCtx.lineWidth = 10;
      fCtx.stroke();
      fCtx.textAlign = 'center';
      fCtx.textBaseline = 'middle';
      fCtx.fillStyle = '#ffffff';
      fCtx.font = '900 64px "Arial Black", sans-serif';
      fCtx.fillText('🏪 TIENDA', 256, 85);
      fCtx.fillStyle = '#facc15';
      fCtx.font = 'bold 44px sans-serif';
      fCtx.fillText('PULSA [E] O [Y]', 256, 175);
    }
    const floorTex = new THREE.CanvasTexture(floorCanvas);
    const floorMat = new THREE.MeshBasicMaterial({ map: floorTex, transparent: true });
    const floorSign = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 2.6), floorMat);
    floorSign.rotation.x = -Math.PI / 2;
    floorSign.position.set(-7.5, 0.23, 0);
    this.group.add(floorSign);
  }

  private buildShopkeeperModel() {
    const limeMat = new THREE.MeshLambertMaterial({ color: 0x4ade80 });
    const purpleMat = new THREE.MeshLambertMaterial({ color: 0xa855f7 });
    const yellowMat = new THREE.MeshLambertMaterial({ color: 0xfacc15 });
    const pilotSuitMat = new THREE.MeshLambertMaterial({ color: 0x2563eb });
    const skinMat = new THREE.MeshLambertMaterial({ color: 0xfde047 });
    const blackMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });
    const whiteMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
    const cyanMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

    // Scale up so Fishini Mechinini is 1.25x+ taller than the player (approx 9.7 units tall)
    const m = new THREE.Group();
    m.scale.set(2.85, 2.85, 2.85);

    // Torso chassis
    const chest = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.0, 1.25), limeMat);
    chest.position.set(0, 1.6, 0);
    chest.castShadow = true;
    m.add(chest);

    // Screen
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.4), cyanMat);
    screen.position.set(0, 1.6, 0.64);
    m.add(screen);

    // Collar
    const collar = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.22, 1.2), purpleMat);
    collar.position.set(0, 2.15, 0);
    m.add(collar);

    // Transparent Glass Dome
    const domeMat = new THREE.MeshLambertMaterial({
      color: 0xcffafe,
      transparent: true,
      opacity: 0.5,
      side: THREE.DoubleSide,
    });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.85, 18, 16), domeMat);
    dome.position.set(0, 2.2, 0);
    m.add(dome);

    // Pilot inside
    const pilotTorso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.44, 0.28), pilotSuitMat);
    pilotTorso.position.set(0, 2.05, 0);
    m.add(pilotTorso);

    const pilotHead = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 0.32), skinMat);
    pilotHead.position.set(0, 2.45, 0);
    m.add(pilotHead);

    const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.04), whiteMat);
    eyeL.position.set(-0.09, 2.47, 0.17);
    m.add(eyeL);
    const pupL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.05), blackMat);
    pupL.position.set(-0.09, 2.47, 0.18);
    m.add(pupL);

    const eyeR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.04), whiteMat);
    eyeR.position.set(0.09, 2.47, 0.17);
    m.add(eyeR);
    const pupR = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.05), blackMat);
    pupR.position.set(0.09, 2.47, 0.18);
    m.add(pupR);

    // Left Arm (Rests on counter)
    const armL = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.9, 0.4), limeMat);
    armL.position.set(-1.2, 1.4, 0.2);
    armL.rotation.x = -0.3;
    m.add(armL);
    const handL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.35, 0.35), yellowMat);
    handL.position.set(-1.2, 0.85, 0.35);
    m.add(handL);

    // Right Arm (Waving friendly greeting)
    this.wavingArm = new THREE.Group();
    this.wavingArm.position.set(1.2, 1.85, 0);
    const pauldronR = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.4, 0.5), limeMat);
    this.wavingArm.add(pauldronR);
    const armR = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.7, 0.35), limeMat);
    armR.position.set(0.1, 0.4, 0);
    this.wavingArm.add(armR);
    const handR = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.35, 0.35), yellowMat);
    handR.position.set(0.15, 0.8, 0);
    this.wavingArm.add(handR);
    m.add(this.wavingArm);

    // Legs
    const legL = new THREE.Mesh(new THREE.BoxGeometry(0.48, 1.1, 0.48), limeMat);
    legL.position.set(-0.55, 0.6, 0);
    m.add(legL);
    const bootL = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.35, 0.75), yellowMat);
    bootL.position.set(-0.55, 0.18, 0.1);
    m.add(bootL);

    const legR = new THREE.Mesh(new THREE.BoxGeometry(0.48, 1.1, 0.48), limeMat);
    legR.position.set(0.55, 0.6, 0);
    m.add(legR);
    const bootR = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.35, 0.75), yellowMat);
    bootR.position.set(0.55, 0.18, 0.1);
    m.add(bootR);

    // Golden sparks around Fishini Mechinini
    this.sparksGroup = new THREE.Group();
    const spGeo = new THREE.BoxGeometry(0.12, 0.3, 0.08);
    const spMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
    for (let i = 0; i < 6; i++) {
      const sp = new THREE.Mesh(spGeo, spMat);
      const angle = (i / 6) * Math.PI * 2;
      sp.position.set(Math.cos(angle) * 1.5, 1.8 + (i % 2) * 0.6, Math.sin(angle) * 1.5);
      this.sparksGroup.add(sp);
    }
    m.add(this.sparksGroup);

    // Nametag Sprite: "FISHINI MECHININI" - "⚡ TIENDERO ETERNAL ⚡"
    const tagCanvas = document.createElement('canvas');
    tagCanvas.width = 512;
    tagCanvas.height = 200;
    const tCtx = tagCanvas.getContext('2d');
    if (tCtx) {
      tCtx.clearRect(0, 0, 512, 200);
      tCtx.font = '900 48px "Arial Black", sans-serif';
      tCtx.textAlign = 'center';
      tCtx.textBaseline = 'middle';

      // Outline
      tCtx.strokeStyle = '#000000';
      tCtx.lineWidth = 12;
      tCtx.strokeText('FISHINI MECHININI', 256, 60);
      tCtx.fillStyle = '#ffffff';
      tCtx.fillText('FISHINI MECHININI', 256, 60);

      tCtx.strokeStyle = '#000000';
      tCtx.lineWidth = 10;
      tCtx.strokeText('⚡ TIENDERO ETERNAL ⚡', 256, 135);
      tCtx.fillStyle = '#ef4444';
      tCtx.fillText('⚡ TIENDERO ETERNAL ⚡', 256, 135);
    }
    const tagTex = new THREE.CanvasTexture(tagCanvas);
    const tagMat = new THREE.SpriteMaterial({ map: tagTex, transparent: true, depthTest: false });
    const tagSprite = new THREE.Sprite(tagMat);
    tagSprite.scale.set(4.5, 1.8, 1);
    tagSprite.position.set(0, 3.8, 0);
    m.add(tagSprite);

    this.shopkeeperGroup.add(m);
  }

  public update(delta: number) {
    this.animTime += delta;

    // Ground ring pulsing
    const pulse = 0.7 + Math.sin(this.animTime * 3) * 0.25;
    (this.groundRing.material as THREE.MeshBasicMaterial).opacity = pulse;

    // Waving hand greeting
    if (this.wavingArm) {
      this.wavingArm.rotation.z = 0.2 + Math.sin(this.animTime * 4.5) * 0.35;
      this.wavingArm.rotation.y = Math.cos(this.animTime * 4.5) * 0.15;
    }

    // Sparks rotation
    if (this.sparksGroup) {
      this.sparksGroup.rotation.y += delta * 2.5;
    }
  }

  public isPlayerNear(playerPos: THREE.Vector3): boolean {
    const worldInteract = this.group.localToWorld(new THREE.Vector3(-4.5, 0, 0));
    return playerPos.distanceTo(worldInteract) < 6.5;
  }
}
