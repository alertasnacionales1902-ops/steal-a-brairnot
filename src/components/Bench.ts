import * as THREE from 'three';

export interface BenchConfig {
  id: string;
  position: THREE.Vector3;
  rotationY: number;
}

export class Bench {
  public id: string;
  public position: THREE.Vector3;
  public rotationY: number;
  public group: THREE.Group;
  // Maximum 2 players per bench: slot 0 (left) and slot 1 (right)
  public occupied: [string | null, string | null] = [null, null];

  // Local seat offsets (left and right) for player sitting firmly on the bench (ground level Y = 0)
  public readonly SLOT_OFFSETS = [
    new THREE.Vector3(-1.8, 0.0, 0.1), // Slot 0: Left seat
    new THREE.Vector3(1.8, 0.0, 0.1),  // Slot 1: Right seat
  ];

  // Bench bounding dimensions for collision
  public readonly BENCH_WIDTH = 7.9;
  public readonly BENCH_DEPTH = 2.8;
  public readonly BENCH_HEIGHT = 3.68;

  private promptSprite?: THREE.Sprite;
  private promptCanvas?: HTMLCanvasElement;
  private promptTexture?: THREE.CanvasTexture;

  constructor(config: BenchConfig) {
    this.id = config.id;
    this.position = config.position.clone();
    this.rotationY = config.rotationY;

    this.group = new THREE.Group();
    this.group.position.copy(this.position);
    this.group.rotation.y = this.rotationY;

    this.buildMesh();
    this.buildPromptSprite();
  }

  private buildMesh() {
    // Materials
    const woodMat = new THREE.MeshLambertMaterial({ color: 0xa16207 }); // Warm teak wood slats
    const ironMat = new THREE.MeshLambertMaterial({ color: 0x1e293b }); // Dark cast iron metal frame
    const brassMat = new THREE.MeshLambertMaterial({ color: 0xd97706 }); // Decorative brass bolts

    // Scale factor 2.2x so the bench seat reaches ~1.85 (half of the player's ~7.35 height)
    const benchScaleGroup = new THREE.Group();
    benchScaleGroup.scale.set(2.2, 2.2, 2.2);
    this.group.add(benchScaleGroup);

    // 1. Cast-Iron Legs & Side Supports (Left, Center, Right)
    const legXPositions = [-1.65, 0, 1.65];
    legXPositions.forEach((lx) => {
      // Front vertical foot
      const fFootGeo = new THREE.BoxGeometry(0.14, 0.82, 0.14);
      const fFoot = new THREE.Mesh(fFootGeo, ironMat);
      fFoot.position.set(lx, 0.41, 0.45);
      fFoot.castShadow = true;
      benchScaleGroup.add(fFoot);

      // Back vertical foot extending to backrest support
      const bFootGeo = new THREE.BoxGeometry(0.14, 1.5, 0.14);
      const bFoot = new THREE.Mesh(bFootGeo, ironMat);
      bFoot.position.set(lx, 0.75, -0.45);
      bFoot.rotation.x = -0.12; // tilted slightly back
      bFoot.castShadow = true;
      benchScaleGroup.add(bFoot);

      // Horizontal seat support beam
      const seatBeamGeo = new THREE.BoxGeometry(0.14, 0.12, 1.0);
      const seatBeam = new THREE.Mesh(seatBeamGeo, ironMat);
      seatBeam.position.set(lx, 0.78, 0.0);
      seatBeam.castShadow = true;
      benchScaleGroup.add(seatBeam);

      // Curved armrest for outer ends
      if (Math.abs(lx) > 1.0) {
        const armRestGeo = new THREE.BoxGeometry(0.16, 0.1, 0.95);
        const armRest = new THREE.Mesh(armRestGeo, ironMat);
        armRest.position.set(lx, 1.15, 0.05);
        armRest.castShadow = true;
        benchScaleGroup.add(armRest);

        // Armrest vertical post
        const postGeo = new THREE.BoxGeometry(0.12, 0.35, 0.12);
        const post = new THREE.Mesh(postGeo, ironMat);
        post.position.set(lx, 0.95, 0.42);
        benchScaleGroup.add(post);
      }
    });

    // Cross brace between legs along bottom
    const crossBarGeo = new THREE.CylinderGeometry(0.06, 0.06, 3.4, 8);
    crossBarGeo.rotateZ(Math.PI / 2);
    const crossBar = new THREE.Mesh(crossBarGeo, ironMat);
    crossBar.position.set(0, 0.35, 0.0);
    benchScaleGroup.add(crossBar);

    // 2. Wooden Seat Slats (Horizontal)
    const slatW = 3.45;
    const slatH = 0.08;
    const slatD = 0.18;
    const seatSlatCount = 4;
    for (let i = 0; i < seatSlatCount; i++) {
      const slatGeo = new THREE.BoxGeometry(slatW, slatH, slatD);
      const slat = new THREE.Mesh(slatGeo, woodMat);
      const zPos = 0.42 - i * 0.22;
      slat.position.set(0, 0.85, zPos);
      slat.castShadow = true;
      slat.receiveShadow = true;
      benchScaleGroup.add(slat);

      // Bolt heads
      [-1.65, 0, 1.65].forEach((bx) => {
        const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.09, 6), brassMat);
        bolt.position.set(bx, 0.87, zPos);
        benchScaleGroup.add(bolt);
      });
    }

    // 3. Wooden Backrest Slats
    const backSlatCount = 3;
    for (let i = 0; i < backSlatCount; i++) {
      const slatGeo = new THREE.BoxGeometry(slatW, 0.18, 0.08);
      const slat = new THREE.Mesh(slatGeo, woodMat);
      const yPos = 1.08 + i * 0.22;
      const zPos = -0.42 - i * 0.035;
      slat.position.set(0, yPos, zPos);
      slat.rotation.x = -0.12;
      slat.castShadow = true;
      benchScaleGroup.add(slat);
    }

    // 4. Subtle Seat Cushion Indicators (Left & Right Seat)
    const cushionGeo = new THREE.BoxGeometry(1.4, 0.04, 0.82);
    const cushionMat = new THREE.MeshLambertMaterial({ color: 0xb45309 }); // slightly deeper leather/wood tone
    const cushionL = new THREE.Mesh(cushionGeo, cushionMat);
    cushionL.position.set(-1.05, 0.88, 0.05);
    benchScaleGroup.add(cushionL);

    const cushionR = new THREE.Mesh(cushionGeo, cushionMat);
    cushionR.position.set(1.05, 0.88, 0.05);
    benchScaleGroup.add(cushionR);
  }

  private buildPromptSprite() {
    this.promptCanvas = document.createElement('canvas');
    this.promptCanvas.width = 512;
    this.promptCanvas.height = 140;
    this.updatePromptCanvas(false, false);

    this.promptTexture = new THREE.CanvasTexture(this.promptCanvas);
    this.promptTexture.minFilter = THREE.LinearFilter;
    const spriteMat = new THREE.SpriteMaterial({
      map: this.promptTexture,
      transparent: true,
      depthTest: false,
    });
    this.promptSprite = new THREE.Sprite(spriteMat);
    this.promptSprite.scale.set(4.2, 1.15, 1);
    this.promptSprite.position.set(0, 4.4, 0);
    this.promptSprite.visible = false;
    this.group.add(this.promptSprite);
  }

  public updatePromptCanvas(isNear: boolean, canSit: boolean) {
    if (!this.promptCanvas) return;
    const ctx = this.promptCanvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, 512, 140);
    if (!isNear) return;

    // Background pill
    ctx.fillStyle = canSit ? 'rgba(15, 23, 42, 0.88)' : 'rgba(239, 68, 68, 0.88)';
    ctx.beginPath();
    ctx.roundRect(20, 20, 472, 100, 36);
    ctx.fill();

    // Border
    ctx.strokeStyle = canSit ? '#38bdf8' : '#f87171';
    ctx.lineWidth = 6;
    ctx.stroke();

    // Key badge
    if (canSit) {
      ctx.fillStyle = '#0284c7';
      ctx.beginPath();
      ctx.roundRect(40, 35, 70, 70, 16);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 42px "Arial Black", Roboto, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('E', 75, 70);

      // Text
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 36px "Arial Black", Roboto, sans-serif';
      ctx.textAlign = 'left';
      const freeSlots = (this.occupied[0] === null ? 1 : 0) + (this.occupied[1] === null ? 1 : 0);
      ctx.fillText(`Sentarse (${freeSlots}/2 libres)`, 130, 70);
    } else {
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 36px "Arial Black", Roboto, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Banco Ocupado (2/2)', 256, 70);
    }

    if (this.promptTexture) {
      this.promptTexture.needsUpdate = true;
    }
  }

  public setPromptVisible(visible: boolean, canSit: boolean = true) {
    if (this.promptSprite) {
      this.promptSprite.visible = visible;
      if (visible) {
        this.updatePromptCanvas(true, canSit);
      }
    }
  }

  // Get world position for a slot
  public getSeatWorldPosition(slot: number): THREE.Vector3 {
    const local = this.SLOT_OFFSETS[slot] || this.SLOT_OFFSETS[0];
    return this.group.localToWorld(local.clone());
  }

  // Get rotation Y facing outward from the bench
  public getSeatRotationY(): number {
    return this.rotationY;
  }

  public isSlotAvailable(slot: number): boolean {
    return this.occupied[slot] === null;
  }

  public getOccupantCount(): number {
    return (this.occupied[0] !== null ? 1 : 0) + (this.occupied[1] !== null ? 1 : 0);
  }

  public isBothOccupied(): boolean {
    return this.occupied[0] !== null && this.occupied[1] !== null;
  }

  public isFull(): boolean {
    return this.isBothOccupied();
  }

  public getNearestAvailableSlot(playerPos: THREE.Vector3, maxDist: number = 3.5): { slot: number; dist: number } | null {
    let bestSlot: number | null = null;
    let minDist = maxDist;

    for (let slot = 0; slot < 2; slot++) {
      if (this.isSlotAvailable(slot)) {
        const seatPos = this.getSeatWorldPosition(slot);
        const d = Math.hypot(playerPos.x - seatPos.x, playerPos.z - seatPos.z);
        if (d < minDist) {
          minDist = d;
          bestSlot = slot;
        }
      }
    }

    if (bestSlot !== null) {
      return { slot: bestSlot, dist: minDist };
    }
    return null;
  }

  public occupy(slot: number, playerId: string): boolean {
    if (slot >= 0 && slot < 2 && this.occupied[slot] === null) {
      this.occupied[slot] = playerId;
      return true;
    }
    return false;
  }

  public vacate(slot: number): void {
    if (slot >= 0 && slot < 2) {
      this.occupied[slot] = null;
    }
  }

  public vacatePlayer(playerId: string): { slot: number } | null {
    for (let i = 0; i < 2; i++) {
      if (this.occupied[i] === playerId) {
        this.occupied[i] = null;
        return { slot: i };
      }
    }
    return null;
  }
}
