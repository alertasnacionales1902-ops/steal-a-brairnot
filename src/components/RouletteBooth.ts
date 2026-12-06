import * as THREE from 'three';
import { ROULETTE_SLICES, RouletteSlice } from './DailyRouletteModal';
import { soundManager } from './AudioEffects';

export class RouletteBooth {
  public group: THREE.Group;
  public interactionPoint: THREE.Vector3;
  private animTime: number = 0;
  private wheelDiskGroup: THREE.Group;
  private groundRing: THREE.Mesh;
  private pointerMesh: THREE.Mesh;

  // 3D Spin animation state (~2.5s duration)
  private isSpinning3D: boolean = false;
  private spinElapsed: number = 0;
  private spinDuration: number = 2.5;
  private spinStartAngle: number = 0;
  private spinTargetAngle: number = 0;
  private lastTickIdx: number = -1;
  private onSpinCompleteCallback?: (prize: RouletteSlice) => void;
  private pendingPrize: RouletteSlice | null = null;

  constructor(position: THREE.Vector3 = new THREE.Vector3(-25, 0, -25)) {
    this.group = new THREE.Group();
    this.group.position.copy(position);
    // Since it is on the Left (-X) side of the red path, the interaction point is on its +X side facing Fishini Mechinini!
    this.interactionPoint = new THREE.Vector3(position.x + 7.5, 0.4, position.z);

    // 1. Base Floor Deck (matching ShopBooth scale on the opposite side of Fishini Mechinini)
    const deckGeo = new THREE.BoxGeometry(16, 0.4, 15);
    const deckMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });
    const deck = new THREE.Mesh(deckGeo, deckMat);
    deck.position.set(0, 0.2, 0);
    deck.receiveShadow = true;
    this.group.add(deck);

    // Neon Cyan & Gold Deck Trim
    const trimGeo = new THREE.BoxGeometry(16.4, 0.16, 15.4);
    const trimMat = new THREE.MeshBasicMaterial({ color: 0x06b6d4 });
    const trim = new THREE.Mesh(trimGeo, trimMat);
    trim.position.set(0, 0.36, 0);
    this.group.add(trim);

    // 2. Heavy Golden Wheel Stand Pedestal
    const standBaseGeo = new THREE.BoxGeometry(3.6, 1.4, 5.8);
    const goldStandMat = new THREE.MeshLambertMaterial({ color: 0xeab308 });
    const darkMetalMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });

    const standBase = new THREE.Mesh(standBaseGeo, darkMetalMat);
    standBase.position.set(-1.5, 0.9, 0);
    standBase.castShadow = true;
    this.group.add(standBase);

    // Twin Support Struts holding the Giant Wheel Axle
    const strutGeo = new THREE.BoxGeometry(1.1, 7.2, 1.1);
    const strutL = new THREE.Mesh(strutGeo, goldStandMat);
    strutL.position.set(-2.2, 4.2, -2.1);
    strutL.castShadow = true;
    this.group.add(strutL);

    const strutR = new THREE.Mesh(strutGeo, goldStandMat);
    strutR.position.set(-2.2, 4.2, 2.1);
    strutR.castShadow = true;
    this.group.add(strutR);

    // Crossbeam behind wheel
    const beamGeo = new THREE.BoxGeometry(1.2, 1.0, 5.4);
    const beam = new THREE.Mesh(beamGeo, goldStandMat);
    beam.position.set(-2.2, 6.2, 0);
    this.group.add(beam);

    // 3. Giant 3D Roulette Wheel Disk facing +X (towards Fishini Mechinini across the road!)
    this.wheelDiskGroup = new THREE.Group();
    this.wheelDiskGroup.position.set(-0.9, 6.2, 0);
    // Rotate so the wheel face points along +X
    this.wheelDiskGroup.rotation.y = Math.PI / 2;

    const wheelCanvas = document.createElement('canvas');
    wheelCanvas.width = 512;
    wheelCanvas.height = 512;
    this.drawWheelTexture(wheelCanvas);
    const wheelTex = new THREE.CanvasTexture(wheelCanvas);

    // Cylinder rotated so its circular cap faces +Z in local space (which is +X in world space)
    const wheelRadius = 4.6;
    const wheelCylinderGeo = new THREE.CylinderGeometry(wheelRadius, wheelRadius, 0.55, 48);
    wheelCylinderGeo.rotateX(Math.PI / 2);
    const rimSideMat = new THREE.MeshLambertMaterial({ color: 0x09090b });
    const faceMat = new THREE.MeshBasicMaterial({ map: wheelTex });
    const wheelMesh = new THREE.Mesh(wheelCylinderGeo, [rimSideMat, faceMat, rimSideMat]);
    wheelMesh.castShadow = true;
    this.wheelDiskGroup.add(wheelMesh);

    // Golden Pegs around the 3D Wheel Rim
    const numSlices = ROULETTE_SLICES.length;
    const pegGeo = new THREE.SphereGeometry(0.16, 8, 8);
    const pegMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    for (let i = 0; i < numSlices; i++) {
      const a = (i / numSlices) * Math.PI * 2;
      const peg = new THREE.Mesh(pegGeo, pegMat);
      peg.position.set(Math.cos(a) * (wheelRadius - 0.35), Math.sin(a) * (wheelRadius - 0.35), 0.32);
      this.wheelDiskGroup.add(peg);
    }

    this.group.add(this.wheelDiskGroup);

    // 4. Top Red Pointer Flapper at 12 o'clock above the 3D Wheel
    const pointerGeo = new THREE.ConeGeometry(0.45, 1.15, 4);
    pointerGeo.rotateX(Math.PI); // Point downwards
    const pointerMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    this.pointerMesh = new THREE.Mesh(pointerGeo, pointerMat);
    this.pointerMesh.position.set(-0.45, 6.2 + wheelRadius + 0.15, 0);
    this.group.add(this.pointerMesh);

    // 5. Overhead Glowing Billboard Sign: "🎡 RULETA DIARIA GRATIS"
    const signCanvas = document.createElement('canvas');
    signCanvas.width = 1024;
    signCanvas.height = 256;
    const sCtx = signCanvas.getContext('2d');
    if (sCtx) {
      sCtx.fillStyle = '#09090b';
      sCtx.roundRect(10, 10, 1004, 236, 32);
      sCtx.fill();
      sCtx.strokeStyle = '#06b6d4';
      sCtx.lineWidth = 14;
      sCtx.stroke();

      sCtx.textAlign = 'center';
      sCtx.textBaseline = 'middle';
      sCtx.fillStyle = '#fde047';
      sCtx.font = '900 76px "Arial Black", sans-serif';
      sCtx.fillText('🎡 RULETA DIARIA 🎁', 512, 92);

      sCtx.fillStyle = '#67e8f9';
      sCtx.font = 'bold 42px Arial, sans-serif';
      sCtx.fillText('MÁXIMO 1 GIRADA AL DÍA • ($5K / AQUA SLAP / SECRET)', 512, 185);
    }
    const signTex = new THREE.CanvasTexture(signCanvas);
    const signMat = new THREE.MeshBasicMaterial({ map: signTex, side: THREE.DoubleSide });
    const signBoard = new THREE.Mesh(new THREE.PlaneGeometry(14.5, 3.6), signMat);
    signBoard.position.set(0.5, 12.8, 0);
    signBoard.rotation.y = Math.PI / 2; // Faces the red path (+X)
    this.group.add(signBoard);

    // 6. Glowing Interactive Ground Ring in front of the Roulette Wheel (+X side)
    const ringGeo = new THREE.RingGeometry(2.2, 2.7, 32);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xfacc15,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
    });
    this.groundRing = new THREE.Mesh(ringGeo, ringMat);
    this.groundRing.position.set(7.5, 0.08, 0);
    this.group.add(this.groundRing);
  }

  private drawWheelTexture(canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const size = canvas.width;
    const cx = size / 2;
    const cy = size / 2;
    const outerRadius = size / 2 - 6;
    const wheelRadius = outerRadius - 18;
    const numSlices = ROULETTE_SLICES.length;
    const sliceAngle = (Math.PI * 2) / numSlices;

    ctx.clearRect(0, 0, size, size);

    // Rainbow Neon Border
    const rainbowGrad = ctx.createConicGradient(0, cx, cy);
    rainbowGrad.addColorStop(0, '#ff0055');
    rainbowGrad.addColorStop(0.16, '#ffdd00');
    rainbowGrad.addColorStop(0.33, '#00ff66');
    rainbowGrad.addColorStop(0.5, '#00d9ff');
    rainbowGrad.addColorStop(0.66, '#7700ff');
    rainbowGrad.addColorStop(0.83, '#ff00ee');
    rainbowGrad.addColorStop(1, '#ff0055');

    ctx.beginPath();
    ctx.arc(cx, cy, outerRadius, 0, Math.PI * 2);
    ctx.fillStyle = rainbowGrad;
    ctx.fill();

    // Slices
    ctx.save();
    ctx.translate(cx, cy);
    for (let i = 0; i < numSlices; i++) {
      const slice = ROULETTE_SLICES[i];
      const startAngle = i * sliceAngle;
      const endAngle = startAngle + sliceAngle;
      const midAngle = startAngle + sliceAngle / 2;

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, wheelRadius, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = slice.color1;
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();

      ctx.save();
      ctx.rotate(midAngle);
      ctx.font = '900 22px Arial, sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(slice.probLabel, wheelRadius * 0.36, 0);
      ctx.font = '34px sans-serif';
      ctx.fillText(slice.emoji, wheelRadius * 0.65, 0);
      ctx.restore();
    }
    ctx.restore();

    // Center white hub
    ctx.beginPath();
    ctx.arc(cx, cy, 32, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  }

  public isWheelSpinning(): boolean {
    return this.isSpinning3D;
  }

  public spinWheel(prize: RouletteSlice, durationSec: number = 2.5, onComplete?: (prize: RouletteSlice) => void) {
    if (this.isSpinning3D) return;
    this.isSpinning3D = true;
    this.spinElapsed = 0;
    this.spinDuration = durationSec;
    this.pendingPrize = prize;
    this.onSpinCompleteCallback = onComplete;

    const sliceIdx = Math.max(0, ROULETTE_SLICES.findIndex((s) => s.id === prize.id));
    const numSlices = ROULETTE_SLICES.length;
    const sliceRad = (Math.PI * 2) / numSlices;

    this.spinStartAngle = this.wheelDiskGroup.rotation.z;
    // Spin 6 full turns (~37.7 rad) + land on winning slice at top (12 o'clock)
    const extraSpins = Math.PI * 2 * 6;
    const targetMod = -(sliceIdx * sliceRad + sliceRad / 2) + Math.PI / 2;
    this.spinTargetAngle = this.spinStartAngle - extraSpins + targetMod;
    this.lastTickIdx = -1;
  }

  public update(delta: number) {
    this.animTime += delta;

    if (this.isSpinning3D) {
      this.spinElapsed += delta;
      const t = Math.min(1, this.spinElapsed / this.spinDuration);
      // Cubic-quartic ease-out over 2.5 seconds
      const easeOut = 1 - Math.pow(1 - t, 3.5);
      const currentAngle = this.spinStartAngle + (this.spinTargetAngle - this.spinStartAngle) * easeOut;
      this.wheelDiskGroup.rotation.z = currentAngle;

      // Peg tick sound & pointer flapper bounce as slices pass
      const sliceRad = (Math.PI * 2) / ROULETTE_SLICES.length;
      const tickIdx = Math.floor(Math.abs(currentAngle) / sliceRad);
      if (tickIdx !== this.lastTickIdx) {
        this.lastTickIdx = tickIdx;
        soundManager.playRouletteTick();
        this.pointerMesh.rotation.x = Math.PI + 0.55;
      } else {
        this.pointerMesh.rotation.x = THREE.MathUtils.lerp(this.pointerMesh.rotation.x, Math.PI, delta * 14);
      }

      if (t >= 1) {
        this.isSpinning3D = false;
        this.pointerMesh.rotation.x = Math.PI;
        if (this.pendingPrize && this.onSpinCompleteCallback) {
          const won = this.pendingPrize;
          this.pendingPrize = null;
          this.onSpinCompleteCallback(won);
        }
      }
    } else {
      // Gentle inviting idle rotation when not actively spinning
      this.wheelDiskGroup.rotation.z -= delta * 0.45;
      this.pointerMesh.rotation.x = Math.PI + Math.abs(Math.sin(this.animTime * 3.0)) * 0.12;
    }

    // Pulse ground interaction circle
    const s = 1.0 + Math.sin(this.animTime * 4.0) * 0.08;
    this.groundRing.scale.set(s, s, 1);
  }

  public isPlayerNear(playerPos: THREE.Vector3): boolean {
    const dx = playerPos.x - this.interactionPoint.x;
    const dz = playerPos.z - this.interactionPoint.z;
    return Math.hypot(dx, dz) < 7.5;
  }
}
