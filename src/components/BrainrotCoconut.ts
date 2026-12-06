import * as THREE from 'three';

export interface BrainrotData {
  id: string;
  name: string;
  rarity: string;
  price: number;
  incomePerSec: number;
}

export const COCONUT_DATA: BrainrotData = {
  id: 'coconut',
  name: 'Coconut',
  rarity: 'Común',
  price: 50,
  incomePerSec: 1,
};

export class BrainrotCoconut {
  public group: THREE.Group;
  public data: BrainrotData;
  public position: THREE.Vector3;
  public isCollected: boolean = false;

  private bodyMesh!: THREE.Mesh;
  private leavesGroup!: THREE.Group;
  private nametagSprite!: THREE.Sprite;
  private animTime: number = Math.random() * 10;
  private walkSpeed: number = 5.2; // Speed walking down the red road

  constructor(spawnPosition: THREE.Vector3 = new THREE.Vector3(0, 1.3, -160)) {
    this.data = { ...COCONUT_DATA };
    this.position = spawnPosition.clone();
    this.group = new THREE.Group();
    this.group.position.copy(this.position);

    this.createModel();
    this.createNametag();
  }

  private createModel() {
    // 1. Coconut Body (slightly oval sphere with coconut brown color)
    const bodyGeo = new THREE.SphereGeometry(1.35, 20, 20);
    // Scale slightly to give organic coconut shape
    bodyGeo.scale(1, 1.15, 1);

    const coconutMat = new THREE.MeshLambertMaterial({
      color: 0x603813, // Rich coconut shell brown
    });

    this.bodyMesh = new THREE.Mesh(bodyGeo, coconutMat);
    this.bodyMesh.position.y = 1.35;
    this.bodyMesh.castShadow = true;
    this.bodyMesh.receiveShadow = true;
    this.group.add(this.bodyMesh);

    // 2. Three dark coconut indentation "eyes" on forehead
    const eyeIndentMat = new THREE.MeshLambertMaterial({ color: 0x2b1505 });
    const indentGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.12, 12);
    indentGeo.rotateX(Math.PI / 2);

    const ind1 = new THREE.Mesh(indentGeo, eyeIndentMat);
    ind1.position.set(-0.35, 2.1, 1.15);
    this.group.add(ind1);

    const ind2 = new THREE.Mesh(indentGeo, eyeIndentMat);
    ind2.position.set(0.35, 2.1, 1.15);
    this.group.add(ind2);

    const ind3 = new THREE.Mesh(indentGeo, eyeIndentMat);
    ind3.position.set(0, 2.4, 1.05);
    this.group.add(ind3);

    // 3. Funny Roblox Eyes (Big expressive cartoon eyes)
    const eyeWhiteGeo = new THREE.SphereGeometry(0.3, 14, 14);
    eyeWhiteGeo.scale(1, 1.25, 0.4);
    const eyeWhiteMat = new THREE.MeshLambertMaterial({ color: 0xffffff });

    const pupilGeo = new THREE.SphereGeometry(0.16, 12, 12);
    pupilGeo.scale(1, 1.2, 0.4);
    const pupilMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });

    // Left Eye
    const leftEye = new THREE.Mesh(eyeWhiteGeo, eyeWhiteMat);
    leftEye.position.set(-0.45, 1.45, 1.25);
    this.group.add(leftEye);

    const leftPupil = new THREE.Mesh(pupilGeo, pupilMat);
    leftPupil.position.set(-0.42, 1.45, 1.37);
    this.group.add(leftPupil);

    // Right Eye
    const rightEye = new THREE.Mesh(eyeWhiteGeo, eyeWhiteMat);
    rightEye.position.set(0.45, 1.45, 1.25);
    this.group.add(rightEye);

    const rightPupil = new THREE.Mesh(pupilGeo, pupilMat);
    rightPupil.position.set(0.42, 1.45, 1.37);
    this.group.add(rightPupil);

    // 4. Funny Roblox Sigma / Silly Smirk Mouth
    const mouthGeo = new THREE.TorusGeometry(0.28, 0.08, 8, 16, Math.PI);
    const mouthMat = new THREE.MeshLambertMaterial({ color: 0x3f1d0b });
    const mouth = new THREE.Mesh(mouthGeo, mouthMat);
    mouth.position.set(0.06, 1.0, 1.3);
    mouth.rotation.x = 0.2;
    mouth.rotation.z = Math.PI + 0.15;
    this.group.add(mouth);

    // 5. Palm Sprout (Green leaves bursting from top of coconut)
    this.leavesGroup = new THREE.Group();
    this.leavesGroup.position.set(0, 2.7, 0);

    const leafMat = new THREE.MeshLambertMaterial({
      color: 0x22c55e,
      side: THREE.DoubleSide,
    });

    const leafGeo = new THREE.ConeGeometry(0.32, 1.5, 5);
    leafGeo.rotateX(Math.PI / 2);

    for (let i = 0; i < 4; i++) {
      const leaf = new THREE.Mesh(leafGeo, leafMat);
      const angle = (i * Math.PI) / 2;
      leaf.rotation.y = angle;
      leaf.rotation.x = 0.45;
      leaf.position.set(Math.sin(angle) * 0.35, 0.2, Math.cos(angle) * 0.35);
      this.leavesGroup.add(leaf);
    }
    this.group.add(this.leavesGroup);

    // 6. Stubby Little Roblox Feet (for walking)
    const legGeo = new THREE.BoxGeometry(0.5, 0.5, 0.7);
    const legMat = new THREE.MeshLambertMaterial({ color: 0x451a03 });

    const leftLeg = new THREE.Mesh(legGeo, legMat);
    leftLeg.position.set(-0.55, 0.25, 0);
    this.group.add(leftLeg);

    const rightLeg = new THREE.Mesh(legGeo, legMat);
    rightLeg.position.set(0.55, 0.25, 0);
    this.group.add(rightLeg);

    // 7. Base Glow / Ring
    const ringGeo = new THREE.RingGeometry(1.2, 1.45, 24);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x22c55e,
      transparent: true,
      opacity: 0.75,
      side: THREE.DoubleSide,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.y = 0.04;
    this.group.add(ring);
  }

  private createNametag() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 250;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, 512, 250);

    // Rounded Card Background
    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    ctx.beginPath();
    ctx.roundRect(20, 15, 472, 220, 32);
    ctx.fill();

    // Rarity Border
    ctx.strokeStyle = '#22c55e'; // Green for Common
    ctx.lineWidth = 6;
    ctx.stroke();

    // Rarity Badge Pill: "NIVEL: COMÚN"
    ctx.fillStyle = '#16a34a';
    ctx.beginPath();
    ctx.roundRect(146, 28, 220, 38, 19);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px "Arial Black", Roboto, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('NIVEL: COMÚN', 256, 47);

    // Brainrot Name: "Coconut"
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 52px "Arial Black", Roboto, sans-serif';
    ctx.shadowColor = 'rgba(0,0,0,0.9)';
    ctx.shadowBlur = 8;
    ctx.fillText('Coconut', 256, 115);

    // Stats Bar: "50€ | Genera: 1€/s"
    ctx.shadowBlur = 0;

    // Price tag (gold)
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 30px "Arial Black", Roboto, sans-serif';
    ctx.fillText('Coste: 50 €', 150, 185);

    // Separator
    ctx.fillStyle = '#64748b';
    ctx.fillText('•', 256, 185);

    // Income tag (green)
    ctx.fillStyle = '#4ade80';
    ctx.font = 'bold 30px "Arial Black", Roboto, sans-serif';
    ctx.fillText('Genera: 1 €/s', 360, 185);

    const texture = new THREE.CanvasTexture(canvas);
    texture.minFilter = THREE.LinearFilter;

    const spriteMat = new THREE.SpriteMaterial({
      map: texture,
      transparent: true,
      depthTest: false,
    });

    this.nametagSprite = new THREE.Sprite(spriteMat);
    this.nametagSprite.scale.set(4.6, 2.25, 1);
    this.nametagSprite.position.set(0, 4.4, 0);
    this.group.add(this.nametagSprite);
  }

  public update(delta: number): boolean {
    if (this.isCollected) return false;

    this.animTime += delta;

    // Walk forward along +Z (down the red path from cave towards the other end)
    this.position.z += this.walkSpeed * delta;
    this.group.position.z = this.position.z;

    // Waddle / Wobble animation
    const wobble = Math.sin(this.animTime * 7) * 0.14;
    this.bodyMesh.rotation.z = wobble;
    this.leavesGroup.rotation.z = wobble * 1.2;

    // Slight vertical hop step
    const hop = Math.abs(Math.sin(this.animTime * 7)) * 0.22;
    this.group.position.y = this.position.y + hop;

    // Face forward towards +Z
    this.group.rotation.y = 0;

    // Despawn when reaching far end of the red path
    if (this.position.z > 175) {
      return false; // ready to remove
    }

    return true; // still active
  }

  public dispose() {
    this.isCollected = true;
    if (this.group.parent) {
      this.group.parent.remove(this.group);
    }
  }
}
