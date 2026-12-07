import * as THREE from 'three';
import { AnimatedFace } from '../utils/AnimatedFace';
import { soundManager } from './AudioEffects';
import { BrainrotType } from './BrainrotEntity';

export type HeadAccessoryType =
  | 'none'
  | 'top_hat'
  | 'headphones'
  | 'cap'
  | 'horns'
  | 'crown'
  | 'halo'
  | 'beanie'
  | 'viking_helmet'
  | 'cat_ears'
  | 'ninja_headband'
  | 'astronaut_helmet';

export type FaceAccessoryType =
  | 'none'
  | 'sunglasses'
  | 'nerd_glasses'
  | 'ninja_mask'
  | 'eyepatch'
  | 'vr_headset'
  | 'pixel_shades'
  | 'golden_monocle'
  | 'bandit_bandana';

export type BackAccessoryType =
  | 'none'
  | 'swords'
  | 'angel_wings'
  | 'cape'
  | 'jetpack'
  | 'demon_wings'
  | 'money_bag'
  | 'golden_shield';

export interface AvatarCustomization {
  skinTone: string;
  torsoColor: string;
  legsColor: string;
  headAccessory: HeadAccessoryType;
  faceAccessory: FaceAccessoryType;
  backAccessory: BackAccessoryType;
}

export const DEFAULT_AVATAR_CUSTOMIZATION: AvatarCustomization = {
  skinTone: '#facc15',
  torsoColor: '#2563eb',
  legsColor: '#16a34a',
  headAccessory: 'none',
  faceAccessory: 'none',
  backAccessory: 'none',
};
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
} from './BrainrotModels';

export class RobloxCharacter {
  public group: THREE.Group;
  public position: THREE.Vector3 = new THREE.Vector3(0, 0, 0);
  public velocity: THREE.Vector3 = new THREE.Vector3(0, 0, 0);
  public rotationY: number = 0;
  public isGrounded: boolean = true;
  public isMoving: boolean = false;
  public isSprinting: boolean = false;
  public isAfk: boolean = false;
  public activeEmote: string | null = null;
  public emoteTime: number = 0;

  // Carried stolen brainrot (carried above player's head)
  public carriedBrainrotType: BrainrotType | null = null;
  public carriedBrainrotName: string = '';
  public carriedBrainrotGroup: THREE.Group | null = null;

  // Bench sitting & Chat speech bubble mechanic
  public isSitting: boolean = false;
  public sittingBenchId: string | null = null;
  public sittingSlot: number = 0;
  public isTalkingWithFriend: boolean = false;
  public sittingAnimTime: number = 0;
  private speechBubbleSprite?: THREE.Sprite;
  private speechBubbleCanvas?: HTMLCanvasElement;
  private speechBubbleTexture?: THREE.CanvasTexture;
  private currentBubbleText: string = '';
  public chatBubbleTimer: number = 0; // Duration remaining for player chat message popup

  // Sliding mechanic
  public isSliding: boolean = false;
  public slideTimer: number = 0;
  private slideDirection: THREE.Vector2 = new THREE.Vector2(0, 1);
  private slideSpeed: number = 0;

  public animatedFace!: AnimatedFace;
  private nametagSprite!: THREE.Sprite;
  public playerName: string = 'Jugador';

  private headMesh!: THREE.Mesh;
  private torsoMesh!: THREE.Mesh;
  private leftArmGroup!: THREE.Group;
  private rightArmGroup!: THREE.Group;
  private leftLegGroup!: THREE.Group;
  private rightLegGroup!: THREE.Group;

  private leftArmMesh!: THREE.Mesh;
  private rightArmMesh!: THREE.Mesh;
  private leftLegMesh!: THREE.Mesh;
  private rightLegMesh!: THREE.Mesh;

  private normalHeadMat!: THREE.MeshLambertMaterial;
  private normalTorsoMat!: THREE.MeshLambertMaterial;
  private normalArmMat!: THREE.MeshLambertMaterial;
  private normalLegMat!: THREE.MeshLambertMaterial;
  private adminTorsoMat!: THREE.MeshLambertMaterial;
  private adminArmMat!: THREE.MeshLambertMaterial;
  private adminLegMat!: THREE.MeshLambertMaterial;
  private adminAccessories: THREE.Object3D[] = [];
  public isAdminSkin: boolean = false;
  public currentSkin: string = 'classic_noob';

  // Modular Skin Customization System (Accessories & Colors)
  public customAvatarConfig: AvatarCustomization | null = null;
  private customHeadAccessoryGroup: THREE.Group = new THREE.Group();
  private customFaceAccessoryGroup: THREE.Group = new THREE.Group();
  private customBackAccessoryGroup: THREE.Group = new THREE.Group();

  // Baseball Bat & Knockdown Combat System
  public hasBat: boolean = false;
  public isSwingingBat: boolean = false;
  public batSwingTimer: number = 0;
  public isKnockedDown: boolean = false;
  public knockDownTimer: number = 0;
  public knockbackVel: THREE.Vector3 = new THREE.Vector3();
  public batGroup: THREE.Group = new THREE.Group();
  public dizzyGroup: THREE.Group = new THREE.Group();

  private animTime: number = 0;
  private afkTimer: number = 0;
  private footstepTimer: number = 0;

  // Proportions for taller character
  private readonly LEG_HEIGHT = 3.2;
  private readonly TORSO_HEIGHT = 2.8;
  private readonly ARM_HEIGHT = 2.7;
  private readonly HEAD_SIZE = 1.35;

  private readonly BASE_TORSO_Y = 4.6;
  private readonly BASE_HEAD_Y = 6.675;
  private readonly BASE_ARM_Y = 5.8;
  private readonly BASE_LEG_Y = 3.2;

  // Constants
  private readonly GRAVITY = -32;
  public jumpForce: number = 13.5;
  public baseSpeed: number = 14;
  public speedMultiplier: number = 1.0;
  public jumpMultiplier: number = 1.0;
  public isAdminTag: boolean = false;
  public secretAdminUsername: string = '';

  constructor() {
    this.group = new THREE.Group();
    this.createModel();
    this.updateNametagTexture();
    this.initSpeechBubble();
    // Default starting position on the map
    this.position.set(0, 0, 15);
    this.group.position.copy(this.position);
  }

  private initSpeechBubble() {
    this.speechBubbleCanvas = document.createElement('canvas');
    this.speechBubbleCanvas.width = 512;
    this.speechBubbleCanvas.height = 160;
    this.speechBubbleTexture = new THREE.CanvasTexture(this.speechBubbleCanvas);
    this.speechBubbleTexture.minFilter = THREE.LinearFilter;
    const mat = new THREE.SpriteMaterial({
      map: this.speechBubbleTexture,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });
    this.speechBubbleSprite = new THREE.Sprite(mat);
    this.speechBubbleSprite.renderOrder = 9999;
    this.speechBubbleSprite.scale.set(4.4, 1.4, 1);
    this.speechBubbleSprite.position.set(0, this.BASE_HEAD_Y + 3.2, 0);
    this.speechBubbleSprite.visible = false;
    this.group.add(this.speechBubbleSprite);
  }

  public sayChatMessage(message: string, durationSeconds: number = 6.0) {
    this.chatBubbleTimer = durationSeconds;
    this.updateSpeechBubbleTexture(message);
    if (this.speechBubbleSprite) {
      this.speechBubbleSprite.visible = true;
    }
  }

  public updateSpeechBubbleTexture(text: string) {
    if (!this.speechBubbleCanvas) return;
    this.currentBubbleText = text;
    const ctx = this.speechBubbleCanvas.getContext('2d');
    if (!ctx) return;

    const w = 512;
    const h = 160;
    if (this.speechBubbleCanvas.width !== w || this.speechBubbleCanvas.height !== h) {
      this.speechBubbleCanvas.width = w;
      this.speechBubbleCanvas.height = h;
    }
    if (this.speechBubbleSprite) {
      this.speechBubbleSprite.scale.set(4.4, 1.4, 1);
      this.speechBubbleSprite.position.set(0, this.BASE_HEAD_Y + 3.2, 0);
    }

    ctx.clearRect(0, 0, w, h);

    // Rounded speech bubble background with shadow
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 4;

    ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
    ctx.beginPath();
    ctx.roundRect(16, 12, w - 32, h - 44, 24);
    ctx.fill();

    ctx.strokeStyle = '#38bdf8'; // Sky blue border
    ctx.lineWidth = 4;
    ctx.stroke();

    // Triangle pointer at bottom pointing towards head
    ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
    ctx.beginPath();
    ctx.moveTo(w / 2 - 16, h - 32);
    ctx.lineTo(w / 2, h - 10);
    ctx.lineTo(w / 2 + 16, h - 32);
    ctx.fill();

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(w / 2 - 16, h - 32);
    ctx.lineTo(w / 2, h - 10);
    ctx.lineTo(w / 2 + 16, h - 32);
    ctx.stroke();
    ctx.restore();

    // Text with subtle shadow
    ctx.fillStyle = '#f8fafc';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.95)';
    ctx.shadowBlur = 6;

    // Smart wrapping for up to 2 lines
    const words = text.split(' ');
    const lines: string[] = [];
    let currentLine = '';

    for (const word of words) {
      const testLine = currentLine ? `${currentLine} ${word}` : word;
      if (testLine.length <= 22) {
        currentLine = testLine;
      } else {
        if (currentLine) lines.push(currentLine);
        currentLine = word;
      }
    }
    if (currentLine) lines.push(currentLine);

    if (lines.length <= 1) {
      ctx.font = 'bold 28px "Arial Black", Roboto, sans-serif';
      ctx.fillText(lines[0] || text, w / 2, (h - 40) / 2);
    } else {
      ctx.font = 'bold 22px "Arial Black", Roboto, sans-serif';
      const line1 = lines[0];
      const line2 = lines.slice(1).join(' ');
      const displayLine2 = line2.length > 25 ? line2.slice(0, 22) + '...' : line2;
      ctx.fillText(line1, w / 2, (h - 40) / 2 - 14);
      ctx.fillText(displayLine2, w / 2, (h - 40) / 2 + 14);
    }

    if (this.speechBubbleTexture) {
      this.speechBubbleTexture.needsUpdate = true;
    }
  }

  public sitDown(benchId: string, slot: number, seatPos: THREE.Vector3, seatRotY: number) {
    this.isSitting = true;
    this.sittingBenchId = benchId;
    this.sittingSlot = slot;
    this.sittingAnimTime = 0;
    this.velocity.set(0, 0, 0);
    this.isMoving = false;
    this.isSprinting = false;
    this.isSliding = false;
    this.activeEmote = null;

    // Position character at seat
    this.position.copy(seatPos);
    this.rotationY = seatRotY;
    this.group.position.copy(seatPos);
    this.group.rotation.y = seatRotY;
  }

  public standUp() {
    if (!this.isSitting) return;
    this.isSitting = false;
    this.sittingBenchId = null;
    this.isTalkingWithFriend = false;
    this.sittingAnimTime = 0;

    // Reset leg positions & body posture
    this.leftLegGroup.position.set(-0.52, this.LEG_HEIGHT, 0);
    this.rightLegGroup.position.set(0.52, this.LEG_HEIGHT, 0);
    this.leftLegGroup.rotation.set(0, 0, 0);
    this.rightLegGroup.rotation.set(0, 0, 0);
    this.torsoMesh.position.y = this.BASE_TORSO_Y;
    this.headMesh.position.y = this.BASE_HEAD_Y;
    this.leftArmGroup.position.y = this.BASE_ARM_Y;
    this.rightArmGroup.position.y = this.BASE_ARM_Y;
    this.torsoMesh.rotation.set(0, 0, 0);
    this.headMesh.rotation.set(0, 0, 0);
    this.leftArmGroup.rotation.set(0, 0, 0);
    this.rightArmGroup.rotation.set(0, 0, 0);

    if (this.speechBubbleSprite) {
      this.speechBubbleSprite.visible = false;
    }
    this.currentBubbleText = '';
  }

  public resetPostures() {
    this.leftLegGroup.position.set(-0.52, this.LEG_HEIGHT, 0);
    this.rightLegGroup.position.set(0.52, this.LEG_HEIGHT, 0);
    this.leftLegGroup.rotation.set(0, 0, 0);
    this.rightLegGroup.rotation.set(0, 0, 0);
    this.torsoMesh.position.set(0, this.BASE_TORSO_Y, 0);
    this.headMesh.position.set(0, this.BASE_HEAD_Y, 0);
    this.leftArmGroup.position.set(-1.55, this.BASE_ARM_Y, 0);
    this.rightArmGroup.position.set(1.55, this.BASE_ARM_Y, 0);
    this.torsoMesh.rotation.set(0, 0, 0);
    this.headMesh.rotation.set(0, 0, 0);
    this.leftArmGroup.rotation.set(0, 0, 0);
    this.rightArmGroup.rotation.set(0, 0, 0);
    if (this.dizzyGroup) this.dizzyGroup.visible = false;
  }

  public swingBat() {
    this.hasBat = true;
    this.isSwingingBat = true;
    this.batSwingTimer = 0;
  }

  public knockDown(dir: THREE.Vector3, duration: number = 3.0) {
    this.isKnockedDown = true;
    this.knockDownTimer = duration;
    this.knockbackVel.copy(dir).multiplyScalar(15.0);
    this.isSitting = false;
    this.isSliding = false;
    this.isSwingingBat = false;
    this.activeEmote = null;
  }

  public setIsTalkingWithFriend(talking: boolean) {
    this.isTalkingWithFriend = talking;
    if (!talking && this.speechBubbleSprite) {
      this.speechBubbleSprite.visible = false;
      this.currentBubbleText = '';
    }
  }

  public setPlayerName(name: string) {
    const trimmed = name.trim();
    if (trimmed === '08082014Aaron') {
      this.secretAdminUsername = '08082014Aaron';
      this.playerName = 'Xdeder3';
      this.setAdminSkin(true);
    } else if (trimmed === 'Xdeder3') {
      this.playerName = 'Xdeder3';
      this.setAdminSkin(true);
    } else {
      this.playerName = trimmed || 'Jugador';
    }
    this.updateNametagTexture();
  }

  public setIsAdminTag(active: boolean) {
    this.isAdminTag = active;
    this.updateNametagTexture();
    if (active) {
      this.setAdminSkin(true);
    }
  }

  public setAdminSkin(active: boolean) {
    this.isAdminSkin = active;
    if (active) {
      this.currentSkin = 'admin';
      this.torsoMesh.material = this.adminTorsoMat;
      this.leftArmMesh.material = this.adminArmMat;
      this.rightArmMesh.material = this.adminArmMat;
      this.leftLegMesh.material = this.adminLegMat;
      this.rightLegMesh.material = this.adminLegMat;
      this.adminAccessories.forEach((obj) => {
        obj.visible = true;
      });
    } else {
      this.currentSkin = 'classic_noob';
      this.torsoMesh.material = this.normalTorsoMat;
      this.leftArmMesh.material = this.normalArmMat;
      this.rightArmMesh.material = this.normalArmMat;
      this.leftLegMesh.material = this.normalLegMat;
      this.rightLegMesh.material = this.normalLegMat;
      this.adminAccessories.forEach((obj) => {
        obj.visible = false;
      });
    }
  }

  public setSkin(skinId: string) {
    this.currentSkin = skinId;
    if (skinId === 'admin') {
      this.setAdminSkin(true);
      return;
    }

    if (skinId.startsWith('custom:')) {
      try {
        const config = JSON.parse(skinId.slice(7));
        this.applyAvatarCustomization(config);
        return;
      } catch (e) {
        console.warn('Failed to parse custom skin:', e);
      }
    }

    // Hide admin accessories when selecting standard skins
    this.isAdminSkin = false;
    this.adminAccessories.forEach((obj) => {
      obj.visible = false;
    });

    this.torsoMesh.material = this.normalTorsoMat;
    this.leftArmMesh.material = this.normalArmMat;
    this.rightArmMesh.material = this.normalArmMat;
    this.leftLegMesh.material = this.normalLegMat;
    this.rightLegMesh.material = this.normalLegMat;

    switch (skinId) {
      case 'bacon_hair': {
        // Bacon Hair iconic outfit: Orange hoodie / peach skin / dark blue jeans
        this.normalTorsoMat.color.setHex(0xe65100);
        this.normalArmMat.color.setHex(0xf5d0a9);
        this.normalLegMat.color.setHex(0x1e293b);
        break;
      }
      case 'cool_blue': {
        // Cyan hoodie with black pants
        this.normalTorsoMat.color.setHex(0x0284c7);
        this.normalArmMat.color.setHex(0x38bdf8);
        this.normalLegMat.color.setHex(0x0f172a);
        break;
      }
      case 'gamer_pink': {
        // Neon pink & pastel purple
        this.normalTorsoMat.color.setHex(0xdb2777);
        this.normalArmMat.color.setHex(0xfbcfe8);
        this.normalLegMat.color.setHex(0x701a75);
        break;
      }
      case 'shadow_ninja': {
        // All dark ninja outfit
        this.normalTorsoMat.color.setHex(0x111827);
        this.normalArmMat.color.setHex(0x1f2937);
        this.normalLegMat.color.setHex(0x030712);
        break;
      }
      case 'hacker_green': {
        // Matrix neon green & carbon
        this.normalTorsoMat.color.setHex(0x166534);
        this.normalArmMat.color.setHex(0x22c55e);
        this.normalLegMat.color.setHex(0x052e16);
        break;
      }
      case 'classic_noob':
      default: {
        // Classic yellow & blue & green
        this.normalTorsoMat.color.setHex(0x2563eb);
        this.normalArmMat.color.setHex(0xfacc15);
        this.normalLegMat.color.setHex(0x16a34a);
        break;
      }
    }

    // Clear custom accessories when switching to a preset skin
    this.customHeadAccessoryGroup.clear();
    this.customFaceAccessoryGroup.clear();
    this.customBackAccessoryGroup.clear();
    this.customAvatarConfig = null;
  }

  /**
   * Applies custom avatar colors and 3D modular accessories
   */
  public applyAvatarCustomization(config: AvatarCustomization) {
    this.customAvatarConfig = config;
    this.currentSkin = `custom:${JSON.stringify(config)}`;
    this.isAdminSkin = false;
    this.adminAccessories.forEach((obj) => (obj.visible = false));

    // Restore standard materials
    this.torsoMesh.material = this.normalTorsoMat;
    this.leftArmMesh.material = this.normalArmMat;
    this.rightArmMesh.material = this.normalArmMat;
    this.leftLegMesh.material = this.normalLegMat;
    this.rightLegMesh.material = this.normalLegMat;

    // Apply custom colors
    try {
      if (this.normalHeadMat) this.normalHeadMat.color.set(config.skinTone);
      if (this.animatedFace) this.animatedFace.setSkinTone(config.skinTone);
      this.normalArmMat.color.set(config.skinTone);
      this.normalTorsoMat.color.set(config.torsoColor);
      this.normalLegMat.color.set(config.legsColor);
    } catch (e) {
      console.warn('Failed to parse color in avatar customization:', e);
    }

    // 1. Rebuild Head Accessory
    this.customHeadAccessoryGroup.clear();
    const headObj = this.buildHeadAccessory(config.headAccessory);
    if (headObj) this.customHeadAccessoryGroup.add(headObj);

    // 2. Rebuild Face Accessory
    this.customFaceAccessoryGroup.clear();
    const faceObj = this.buildFaceAccessory(config.faceAccessory);
    if (faceObj) this.customFaceAccessoryGroup.add(faceObj);

    // 3. Rebuild Back Accessory
    this.customBackAccessoryGroup.clear();
    const backObj = this.buildBackAccessory(config.backAccessory);
    if (backObj) this.customBackAccessoryGroup.add(backObj);
  }

  private buildHeadAccessory(type: HeadAccessoryType): THREE.Object3D | null {
    if (type === 'none') return null;
    const group = new THREE.Group();

    if (type === 'top_hat') {
      const blackMat = new THREE.MeshLambertMaterial({ color: 0x18181b });
      const ribbonMat = new THREE.MeshLambertMaterial({ color: 0xdc2626 });
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.08, 24), blackMat);
      brim.position.y = this.HEAD_SIZE / 2 + 0.04;
      group.add(brim);

      const ribbon = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.18, 24), ribbonMat);
      ribbon.position.y = this.HEAD_SIZE / 2 + 0.17;
      group.add(ribbon);

      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.72, 1.1, 24), blackMat);
      crown.position.y = this.HEAD_SIZE / 2 + 0.78;
      group.add(crown);

      const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.06, 24), blackMat);
      lid.position.y = this.HEAD_SIZE / 2 + 1.35;
      group.add(lid);
    } else if (type === 'headphones') {
      const frameMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });
      const cyanMat = new THREE.MeshLambertMaterial({ color: 0x06b6d4 });

      const band = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.08, 8, 24, Math.PI), frameMat);
      band.rotation.z = Math.PI;
      band.position.y = this.HEAD_SIZE / 2 - 0.12;
      group.add(band);

      [-0.72, 0.72].forEach((xSide) => {
        const earcup = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.18, 16), frameMat);
        earcup.rotation.z = Math.PI / 2;
        earcup.position.set(xSide, 0.02, 0);
        group.add(earcup);

        const neonRing = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.2, 16), cyanMat);
        neonRing.rotation.z = Math.PI / 2;
        neonRing.position.set(xSide > 0 ? xSide + 0.02 : xSide - 0.02, 0.02, 0);
        group.add(neonRing);
      });
    } else if (type === 'cap') {
      const capMat = new THREE.MeshLambertMaterial({ color: 0x1d4ed8 });
      const brimMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });

      const dome = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.42, 1.42), capMat);
      dome.position.y = this.HEAD_SIZE / 2 + 0.16;
      group.add(dome);

      // Backwards flat brim
      const brim = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.06, 0.65), brimMat);
      brim.position.set(0, this.HEAD_SIZE / 2 + 0.05, -0.92);
      group.add(brim);
    } else if (type === 'horns') {
      const hornMat = new THREE.MeshLambertMaterial({ color: 0xef4444 });
      [-0.42, 0.42].forEach((xSide) => {
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.68, 8), hornMat);
        horn.position.set(xSide, this.HEAD_SIZE / 2 + 0.3, 0.28);
        horn.rotation.set(0.35, 0, xSide > 0 ? -0.4 : 0.4);
        group.add(horn);
      });
    } else if (type === 'crown') {
      const goldMat = new THREE.MeshLambertMaterial({ color: 0xfacc15 });
      const rubyMat = new THREE.MeshLambertMaterial({ color: 0xef4444 });

      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 0.24, 24), goldMat);
      base.position.y = this.HEAD_SIZE / 2 + 0.12;
      group.add(base);

      for (let i = 0; i < 5; i++) {
        const angle = (i * Math.PI * 2) / 5;
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.38, 4), goldMat);
        spike.position.set(Math.cos(angle) * 0.68, this.HEAD_SIZE / 2 + 0.4, Math.sin(angle) * 0.68);
        group.add(spike);

        const gem = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), rubyMat);
        gem.position.set(Math.cos(angle) * 0.72, this.HEAD_SIZE / 2 + 0.28, Math.sin(angle) * 0.72);
        group.add(gem);
      }
    } else if (type === 'halo') {
      const haloMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
      const haloRing = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.065, 8, 24), haloMat);
      haloRing.rotation.x = Math.PI / 2;
      haloRing.position.y = this.HEAD_SIZE / 2 + 0.58;
      group.add(haloRing);
    } else if (type === 'beanie') {
      const beanieMat = new THREE.MeshLambertMaterial({ color: 0x15803d });
      const cuff = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.28, 1.44), beanieMat);
      cuff.position.y = this.HEAD_SIZE / 2 + 0.08;
      group.add(cuff);

      const top = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.35, 1.36), beanieMat);
      top.position.y = this.HEAD_SIZE / 2 + 0.38;
      group.add(top);
    } else if (type === 'viking_helmet') {
      const ironMat = new THREE.MeshLambertMaterial({ color: 0x64748b });
      const hornMat = new THREE.MeshLambertMaterial({ color: 0xfef3c7 });
      const goldMat = new THREE.MeshLambertMaterial({ color: 0xfacc15 });

      const dome = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.74, 0.42, 20), ironMat);
      dome.position.y = this.HEAD_SIZE / 2 + 0.16;
      group.add(dome);

      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.08, 8, 20), goldMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = this.HEAD_SIZE / 2 + 0.04;
      group.add(rim);

      [-0.72, 0.72].forEach((xSide) => {
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.82, 8), hornMat);
        horn.position.set(xSide, this.HEAD_SIZE / 2 + 0.45, 0);
        horn.rotation.z = xSide > 0 ? -0.7 : 0.7;
        horn.rotation.x = -0.2;
        group.add(horn);
      });
    } else if (type === 'cat_ears') {
      const outerMat = new THREE.MeshLambertMaterial({ color: 0x18181b });
      const innerMat = new THREE.MeshLambertMaterial({ color: 0xf472b6 });
      [-0.45, 0.45].forEach((xSide) => {
        const outer = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.48, 4), outerMat);
        outer.position.set(xSide, this.HEAD_SIZE / 2 + 0.24, 0.08);
        outer.rotation.set(0.15, 0, xSide > 0 ? -0.35 : 0.35);
        group.add(outer);

        const inner = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.32, 4), innerMat);
        inner.position.set(xSide, this.HEAD_SIZE / 2 + 0.22, 0.16);
        inner.rotation.set(0.15, 0, xSide > 0 ? -0.35 : 0.35);
        group.add(inner);
      });
    } else if (type === 'ninja_headband') {
      const bandMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });
      const plateMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.8, roughness: 0.2 });

      const band = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.2, 1.42), bandMat);
      band.position.y = this.HEAD_SIZE / 2 - 0.18;
      group.add(band);

      const plate = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.16, 0.06), plateMat);
      plate.position.set(0, this.HEAD_SIZE / 2 - 0.18, this.HEAD_SIZE / 2 + 0.05);
      group.add(plate);

      // Ribbon tails
      const tailMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });
      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.8, 0.04), tailMat);
      tail.position.set(-0.2, this.HEAD_SIZE / 2 - 0.5, -this.HEAD_SIZE / 2 - 0.1);
      tail.rotation.x = -0.3;
      group.add(tail);
    } else if (type === 'astronaut_helmet') {
      const whiteMat = new THREE.MeshLambertMaterial({ color: 0xf8fafc });
      const goldGlass = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.9, roughness: 0.1 });

      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.85, 16, 16), whiteMat);
      dome.position.y = 0.05;
      group.add(dome);

      const visor = new THREE.Mesh(new THREE.SphereGeometry(0.58, 16, 16), goldGlass);
      visor.scale.set(1.1, 0.7, 0.65);
      visor.position.set(0, 0.06, 0.42);
      group.add(visor);
    }

    return group;
  }

  private buildFaceAccessory(type: FaceAccessoryType): THREE.Object3D | null {
    if (type === 'none') return null;
    const group = new THREE.Group();

    if (type === 'sunglasses') {
      const blackMat = new THREE.MeshBasicMaterial({ color: 0x09090b });
      const glareMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

      // Frame bar
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.28, 0.06), blackMat);
      frame.position.set(0, 0.06, this.HEAD_SIZE / 2 + 0.04);
      group.add(frame);

      // White pixel glares
      [-0.32, 0.32].forEach((xGlint) => {
        const glint = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.07), glareMat);
        glint.position.set(xGlint, 0.09, this.HEAD_SIZE / 2 + 0.045);
        group.add(glint);
      });
    } else if (type === 'nerd_glasses') {
      const frameMat = new THREE.MeshBasicMaterial({ color: 0x09090b });
      [-0.32, 0.32].forEach((xLens) => {
        const lensRim = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.34, 0.06), frameMat);
        lensRim.position.set(xLens, 0.06, this.HEAD_SIZE / 2 + 0.04);
        group.add(lensRim);
      });
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, 0.06), frameMat);
      bridge.position.set(0, 0.08, this.HEAD_SIZE / 2 + 0.04);
      group.add(bridge);
    } else if (type === 'ninja_mask') {
      const maskMat = new THREE.MeshLambertMaterial({ color: 0x111827 });
      const mask = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.58, 0.28), maskMat);
      mask.position.set(0, -0.36, this.HEAD_SIZE / 2 + 0.06);
      group.add(mask);
    } else if (type === 'eyepatch') {
      const patchMat = new THREE.MeshBasicMaterial({ color: 0x09090b });
      // Left eye patch
      const patch = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 0.06), patchMat);
      patch.position.set(-0.32, 0.06, this.HEAD_SIZE / 2 + 0.04);
      group.add(patch);

      // Strap around head
      const strap = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.08, 1.42), patchMat);
      strap.position.set(0, 0.12, 0);
      group.add(strap);
    } else if (type === 'vr_headset') {
      const bodyMat = new THREE.MeshLambertMaterial({ color: 0xe2e8f0 });
      const visorMat = new THREE.MeshBasicMaterial({ color: 0x06b6d4 });

      const headset = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.44, 0.35), bodyMat);
      headset.position.set(0, 0.06, this.HEAD_SIZE / 2 + 0.18);
      group.add(headset);

      const screen = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.22, 0.05), visorMat);
      screen.position.set(0, 0.06, this.HEAD_SIZE / 2 + 0.36);
      group.add(screen);
    } else if (type === 'pixel_shades') {
      const blackMat = new THREE.MeshBasicMaterial({ color: 0x09090b });
      const whiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

      // Stepped 8-bit shades
      const bar = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.16, 0.06), blackMat);
      bar.position.set(0, 0.14, this.HEAD_SIZE / 2 + 0.04);
      group.add(bar);

      [-0.34, 0.34].forEach((xSide) => {
        const lens1 = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.26, 0.06), blackMat);
        lens1.position.set(xSide, 0.02, this.HEAD_SIZE / 2 + 0.04);
        group.add(lens1);

        const glint = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.07), whiteMat);
        glint.position.set(xSide - 0.08, 0.08, this.HEAD_SIZE / 2 + 0.045);
        group.add(glint);
      });
    } else if (type === 'golden_monocle') {
      const goldMat = new THREE.MeshLambertMaterial({ color: 0xfacc15 });
      const glassMat = new THREE.MeshBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.6 });

      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.035, 8, 16), goldMat);
      ring.position.set(0.32, 0.08, this.HEAD_SIZE / 2 + 0.04);
      group.add(ring);

      const glass = new THREE.Mesh(new THREE.CircleGeometry(0.2, 16), glassMat);
      glass.position.set(0.32, 0.08, this.HEAD_SIZE / 2 + 0.04);
      group.add(glass);

      // Hanging gold chain
      const chain = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.45, 0.02), goldMat);
      chain.position.set(0.32, -0.15, this.HEAD_SIZE / 2 + 0.04);
      group.add(chain);
    } else if (type === 'bandit_bandana') {
      const redMat = new THREE.MeshLambertMaterial({ color: 0xdc2626 });
      const bandana = new THREE.Mesh(new THREE.ConeGeometry(0.68, 0.55, 4), redMat);
      bandana.rotation.y = Math.PI / 4;
      bandana.position.set(0, -0.32, this.HEAD_SIZE / 2 + 0.1);
      group.add(bandana);
    }

    return group;
  }

  private buildBackAccessory(type: BackAccessoryType): THREE.Object3D | null {
    if (type === 'none') return null;
    const group = new THREE.Group();
    group.position.set(0, 0.25, -0.58);

    if (type === 'swords') {
      const scabbardMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });
      const guardMat = new THREE.MeshLambertMaterial({ color: 0xfacc15 });
      const handleMat = new THREE.MeshLambertMaterial({ color: 0xdc2626 });

      const createKatana = (rotZ: number) => {
        const k = new THREE.Group();
        k.rotation.z = rotZ;
        const scabbard = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 3.2, 8), scabbardMat);
        scabbard.position.y = -0.4;
        k.add(scabbard);
        const guard = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.06, 0.34), guardMat);
        guard.position.y = 1.2;
        k.add(guard);
        const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.95, 8), handleMat);
        handle.position.y = 1.7;
        k.add(handle);
        return k;
      };

      group.add(createKatana(0.65));
      group.add(createKatana(-0.65));
    } else if (type === 'angel_wings') {
      const featherMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
      [-1, 1].forEach((dir) => {
        const wing = new THREE.Group();
        wing.position.set(dir * 0.45, 0.3, -0.05);
        wing.rotation.y = dir * 0.25;
        wing.rotation.z = dir * 0.35;

        for (let i = 0; i < 4; i++) {
          const feather = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.4 - i * 0.2, 0.06), featherMat);
          feather.position.set(dir * (0.35 + i * 0.28), 0.2 - i * 0.22, -i * 0.06);
          feather.rotation.z = dir * (-0.35 - i * 0.15);
          wing.add(feather);
        }
        group.add(wing);
      });
    } else if (type === 'cape') {
      const capeMat = new THREE.MeshLambertMaterial({ color: 0xb91c1c, side: THREE.DoubleSide });
      const capeMesh = new THREE.Mesh(new THREE.BoxGeometry(1.65, 2.9, 0.08), capeMat);
      capeMesh.position.set(0, -0.85, -0.08);
      capeMesh.rotation.x = -0.08;
      group.add(capeMesh);
    } else if (type === 'jetpack') {
      const metalMat = new THREE.MeshLambertMaterial({ color: 0x475569 });
      const tankMat = new THREE.MeshLambertMaterial({ color: 0x94a3b8 });
      const flameMat = new THREE.MeshBasicMaterial({ color: 0xf97316 });

      [-0.45, 0.45].forEach((xTank) => {
        const cylinder = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.8, 16), tankMat);
        cylinder.position.set(xTank, 0, 0);
        group.add(cylinder);

        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 12), metalMat);
        cap.position.set(xTank, 0.9, 0);
        group.add(cap);

        const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 0.35, 12), metalMat);
        nozzle.position.set(xTank, -1.05, 0);
        group.add(nozzle);

        const flame = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.45, 8), flameMat);
        flame.position.set(xTank, -1.35, 0);
        flame.rotation.x = Math.PI;
        group.add(flame);
      });
    } else if (type === 'demon_wings') {
      const wingMat = new THREE.MeshLambertMaterial({ color: 0x18181b, side: THREE.DoubleSide });
      const redMat = new THREE.MeshLambertMaterial({ color: 0x991b1b, side: THREE.DoubleSide });

      [-1, 1].forEach((dir) => {
        const wing = new THREE.Group();
        wing.position.set(dir * 0.4, 0.25, 0);
        wing.rotation.y = dir * 0.3;

        // Bone strut
        const strut = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.6, 0.12), wingMat);
        strut.position.set(dir * 0.7, 0.4, 0);
        strut.rotation.z = dir * -0.55;
        wing.add(strut);

        // Bat wing membrane
        const membrane = new THREE.Mesh(new THREE.ConeGeometry(0.9, 1.4, 3), redMat);
        membrane.scale.set(1.4, 1, 0.05);
        membrane.position.set(dir * 0.9, 0.2, -0.05);
        membrane.rotation.z = dir * 0.4;
        wing.add(membrane);

        group.add(wing);
      });
    } else if (type === 'money_bag') {
      const burlapMat = new THREE.MeshLambertMaterial({ color: 0xd97706 });
      const goldMat = new THREE.MeshLambertMaterial({ color: 0xfacc15 });
      const ropeMat = new THREE.MeshLambertMaterial({ color: 0x78350f });

      const sack = new THREE.Mesh(new THREE.SphereGeometry(0.72, 12, 12), burlapMat);
      sack.scale.set(1.1, 1.25, 0.9);
      sack.position.set(0, -0.35, -0.22);
      group.add(sack);

      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 0.28, 12), ropeMat);
      neck.position.set(0, 0.35, -0.22);
      group.add(neck);

      // Gold coins spilling
      [-0.14, 0.14].forEach((xSide) => {
        const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.06, 10), goldMat);
        coin.rotation.x = 0.5;
        coin.position.set(xSide, 0.5, -0.2);
        group.add(coin);
      });
    } else if (type === 'golden_shield') {
      const goldMat = new THREE.MeshLambertMaterial({ color: 0xfacc15 });
      const blueMat = new THREE.MeshLambertMaterial({ color: 0x1d4ed8 });

      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.12, 24), goldMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.set(0, -0.2, -0.08);
      group.add(rim);

      const boss = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.16, 24), blueMat);
      boss.rotation.x = Math.PI / 2;
      boss.position.set(0, -0.2, -0.1);
      group.add(boss);

      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), goldMat);
      star.position.set(0, -0.2, -0.2);
      group.add(star);
    }

    return group;
  }

  private updateNametagTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 140;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, 512, 140);

    // Rounded background pill (Roblox style)
    ctx.fillStyle = this.isAdminTag ? 'rgba(24, 16, 4, 0.92)' : 'rgba(15, 23, 42, 0.82)';
    ctx.beginPath();
    ctx.roundRect(20, 20, 472, 100, 36);
    ctx.fill();

    // Border: Gold for Admin, subtle white for normal
    ctx.strokeStyle = this.isAdminTag ? '#facc15' : 'rgba(255, 255, 255, 0.28)';
    ctx.lineWidth = this.isAdminTag ? 6 : 4;
    ctx.stroke();

    // Status dot
    ctx.fillStyle = this.isAdminTag ? '#eab308' : '#22c55e';
    ctx.beginPath();
    ctx.arc(65, 70, 14, 0, Math.PI * 2);
    ctx.fill();

    // Player text
    const displayName = this.isAdminTag ? `👑 [ADMIN] ${this.playerName}` : this.playerName;
    ctx.fillStyle = this.isAdminTag ? '#fef08a' : '#ffffff';
    ctx.font = this.isAdminTag ? '900 38px "Arial Black", Roboto, sans-serif' : 'bold 44px "Arial Black", Roboto, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.95)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = 2;
    ctx.fillText(displayName, 275, 70);

    const texture = new THREE.CanvasTexture(canvas);
    texture.minFilter = THREE.LinearFilter;

    if (this.nametagSprite) {
      if (this.nametagSprite.material.map) {
        this.nametagSprite.material.map.dispose();
      }
      this.nametagSprite.material.map = texture;
      this.nametagSprite.material.needsUpdate = true;
      this.nametagSprite.visible = false; // User requested: hide player nametag
    } else {
      const spriteMat = new THREE.SpriteMaterial({
        map: texture,
        transparent: true,
        depthTest: false,
      });
      this.nametagSprite = new THREE.Sprite(spriteMat);
      this.nametagSprite.scale.set(4.8, 1.3, 1);
      this.nametagSprite.position.set(0, this.BASE_HEAD_Y + 1.8, 0);
      this.nametagSprite.visible = false; // User requested: hide player nametag
      this.group.add(this.nametagSprite);
    }
  }

  private createModel() {
    // Colors
    const skinYellow = 0xfacc15;
    const torsoBlue = 0x2563eb;
    const pantsGreen = 0x16a34a;
    const adminRed = 0xdc2626;

    this.normalTorsoMat = new THREE.MeshLambertMaterial({ color: torsoBlue });
    this.normalArmMat = new THREE.MeshLambertMaterial({ color: skinYellow });
    this.normalLegMat = new THREE.MeshLambertMaterial({ color: pantsGreen });

    this.adminTorsoMat = new THREE.MeshLambertMaterial({ color: adminRed });
    this.adminArmMat = new THREE.MeshLambertMaterial({ color: adminRed });
    this.adminLegMat = new THREE.MeshLambertMaterial({ color: adminRed });

    // Head with smiley face
    const headGeo = new THREE.BoxGeometry(this.HEAD_SIZE, this.HEAD_SIZE, this.HEAD_SIZE);
    this.animatedFace = new AnimatedFace();
    const headMatNormal = new THREE.MeshLambertMaterial({ color: skinYellow });
    this.normalHeadMat = headMatNormal;
    const headMatFace = new THREE.MeshLambertMaterial({ map: this.animatedFace.texture });

    // Materials array: [right, left, top, bottom, front, back]
    const headMaterials = [
      headMatNormal,
      headMatNormal,
      headMatNormal,
      headMatNormal,
      headMatFace, // Front face
      headMatNormal,
    ];
    this.headMesh = new THREE.Mesh(headGeo, headMaterials);
    this.headMesh.position.y = this.BASE_HEAD_Y;
    this.headMesh.castShadow = true;
    this.headMesh.receiveShadow = true;
    this.group.add(this.headMesh);

    // Attach custom modular accessory groups
    this.headMesh.add(this.customHeadAccessoryGroup);
    this.headMesh.add(this.customFaceAccessoryGroup);

    // Torso
    const torsoGeo = new THREE.BoxGeometry(2.1, this.TORSO_HEIGHT, 1.05);
    this.torsoMesh = new THREE.Mesh(torsoGeo, this.normalTorsoMat);
    this.torsoMesh.position.y = this.BASE_TORSO_Y;
    this.torsoMesh.castShadow = true;
    this.torsoMesh.receiveShadow = true;
    this.group.add(this.torsoMesh);

    this.torsoMesh.add(this.customBackAccessoryGroup);

    // Arms
    const armGeo = new THREE.BoxGeometry(0.9, this.ARM_HEIGHT, 0.9);
    armGeo.translate(0, -this.ARM_HEIGHT / 2, 0);

    // Left Arm
    this.leftArmGroup = new THREE.Group();
    this.leftArmGroup.position.set(-1.55, this.BASE_ARM_Y, 0);
    this.leftArmMesh = new THREE.Mesh(armGeo, this.normalArmMat);
    this.leftArmMesh.castShadow = true;
    this.leftArmGroup.add(this.leftArmMesh);
    this.group.add(this.leftArmGroup);

    // Right Arm
    this.rightArmGroup = new THREE.Group();
    this.rightArmGroup.position.set(1.55, this.BASE_ARM_Y, 0);
    this.rightArmMesh = new THREE.Mesh(armGeo, this.normalArmMat);
    this.rightArmMesh.castShadow = true;
    this.rightArmGroup.add(this.rightArmMesh);
    this.group.add(this.rightArmGroup);

    // Legs
    const legGeo = new THREE.BoxGeometry(0.95, this.LEG_HEIGHT, 0.95);
    legGeo.translate(0, -this.LEG_HEIGHT / 2, 0);

    // Left Leg
    this.leftLegGroup = new THREE.Group();
    this.leftLegGroup.position.set(-0.52, this.LEG_HEIGHT, 0);
    this.leftLegMesh = new THREE.Mesh(legGeo, this.normalLegMat);
    this.leftLegMesh.castShadow = true;
    this.leftLegGroup.add(this.leftLegMesh);
    this.group.add(this.leftLegGroup);

    // Right Leg
    this.rightLegGroup = new THREE.Group();
    this.rightLegGroup.position.set(0.52, this.LEG_HEIGHT, 0);
    this.rightLegMesh = new THREE.Mesh(legGeo, this.normalLegMat);
    this.rightLegMesh.castShadow = true;
    this.rightLegGroup.add(this.rightLegMesh);
    this.group.add(this.rightLegGroup);

    // ==========================================
    // UNIQUE ADMIN SKIN ACCESSORIES (Recreated from image.png)
    // ==========================================
    const ribbonWhiteMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
    const redHatMat = new THREE.MeshLambertMaterial({ color: adminRed });
    const whiteMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
    const cushionMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });
    const blackSpiderMat = new THREE.MeshLambertMaterial({ color: 0x050505 });
    const silverChainMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.85,
      roughness: 0.25,
    });
    const darkKatanaMat = new THREE.MeshLambertMaterial({ color: 0x7f1d1d });

    // 1. Red Top Hat (Sombrero de Copa Rojo)
    const hatGroup = new THREE.Group();
    const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(1.22, 1.22, 0.1, 28), redHatMat);
    hatBrim.position.y = this.HEAD_SIZE / 2 + 0.05;
    hatGroup.add(hatBrim);

    const hatRibbon = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.82, 0.22, 28), ribbonWhiteMat);
    hatRibbon.position.y = this.HEAD_SIZE / 2 + 0.21;
    hatGroup.add(hatRibbon);

    const hatCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.81, 0.77, 1.25, 28), redHatMat);
    hatCrown.position.y = this.HEAD_SIZE / 2 + 0.88;
    hatGroup.add(hatCrown);

    const hatLid = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.82, 0.06, 28), redHatMat);
    hatLid.position.y = this.HEAD_SIZE / 2 + 1.51;
    hatGroup.add(hatLid);

    this.headMesh.add(hatGroup);
    this.adminAccessories.push(hatGroup);

    // 2. White DJ Headphones (Auriculares Blancos)
    const hpGroup = new THREE.Group();
    const hpBand = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.075, 8, 24, Math.PI), whiteMat);
    hpBand.rotation.z = Math.PI;
    hpBand.position.y = this.HEAD_SIZE / 2 - 0.15;
    hpGroup.add(hpBand);

    // Left ear cup
    const hpLeftCan = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.22, 20), whiteMat);
    hpLeftCan.rotation.z = Math.PI / 2;
    hpLeftCan.position.set(-this.HEAD_SIZE / 2 - 0.10, 0, 0);
    hpGroup.add(hpLeftCan);

    const hpLeftPad = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.06, 16), cushionMat);
    hpLeftPad.rotation.z = Math.PI / 2;
    hpLeftPad.position.set(-this.HEAD_SIZE / 2 - 0.01, 0, 0);
    hpGroup.add(hpLeftPad);

    // Right ear cup
    const hpRightCan = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.22, 20), whiteMat);
    hpRightCan.rotation.z = Math.PI / 2;
    hpRightCan.position.set(this.HEAD_SIZE / 2 + 0.10, 0, 0);
    hpGroup.add(hpRightCan);

    const hpRightPad = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.06, 16), cushionMat);
    hpRightPad.rotation.z = Math.PI / 2;
    hpRightPad.position.set(this.HEAD_SIZE / 2 + 0.01, 0, 0);
    hpGroup.add(hpRightPad);

    this.headMesh.add(hpGroup);
    this.adminAccessories.push(hpGroup);

    // 3. Black Spider on Face (Araña Negra 3D en la cara izquierda/ojo)
    const faceSpiderGroup = new THREE.Group();
    faceSpiderGroup.position.set(0.30, 0.08, this.HEAD_SIZE / 2 + 0.04);

    const spAbdomen = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 10), blackSpiderMat);
    spAbdomen.scale.set(1, 1.2, 0.55);
    faceSpiderGroup.add(spAbdomen);

    const spHead = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), blackSpiderMat);
    spHead.position.set(0.01, -0.12, 0.02);
    faceSpiderGroup.add(spHead);

    // 8 spider legs
    [-0.6, -0.2, 0.2, 0.6].forEach((ang) => {
      const legR = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.24, 0.035), blackSpiderMat);
      legR.position.set(0.14, Math.sin(ang) * 0.14, 0);
      legR.rotation.z = ang + 0.6;
      faceSpiderGroup.add(legR);

      const legL = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.24, 0.035), blackSpiderMat);
      legL.position.set(-0.14, Math.sin(ang) * 0.14, 0);
      legL.rotation.z = -(ang + 0.6);
      faceSpiderGroup.add(legL);
    });

    this.headMesh.add(faceSpiderGroup);
    this.adminAccessories.push(faceSpiderGroup);

    // 4. Cuban Chain & Silver Spider Pendant (Collar y Araña Plateada en el pecho)
    const chestAccessoryGroup = new THREE.Group();
    const chainMesh = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.08, 8, 24), silverChainMat);
    chainMesh.rotation.x = Math.PI / 2.3;
    chainMesh.position.set(0, this.TORSO_HEIGHT / 2 - 0.15, 0.12);
    chestAccessoryGroup.add(chainMesh);

    const pendantSpider = new THREE.Group();
    pendantSpider.position.set(0, 0.30, 0.58);

    const pAbdomen = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), silverChainMat);
    pAbdomen.scale.set(1.1, 1.3, 0.65);
    pendantSpider.add(pAbdomen);

    const pHead = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), silverChainMat);
    pHead.position.set(0, 0.18, 0.04);
    pendantSpider.add(pHead);

    [-0.8, -0.3, 0.3, 0.8].forEach((ang) => {
      const legR = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.32, 0.05), silverChainMat);
      legR.position.set(0.22, Math.sin(ang) * 0.18, 0);
      legR.rotation.z = ang + 0.8;
      pendantSpider.add(legR);

      const legL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.32, 0.05), silverChainMat);
      legL.position.set(-0.22, Math.sin(ang) * 0.18, 0);
      legL.rotation.z = -(ang + 0.8);
      pendantSpider.add(legL);
    });

    chestAccessoryGroup.add(pendantSpider);
    this.torsoMesh.add(chestAccessoryGroup);
    this.adminAccessories.push(chestAccessoryGroup);

    // 5. Dual Crossed Red Katanas on Back (Dos katanas rojas cruzadas)
    const backSwordsGroup = new THREE.Group();
    backSwordsGroup.position.set(0, 0.25, -0.60);

    const createKatana = (angleZ: number) => {
      const kGroup = new THREE.Group();
      kGroup.rotation.z = angleZ;

      // Scabbard
      const scabbard = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.05, 3.2, 8), redHatMat);
      scabbard.position.y = -0.4;
      kGroup.add(scabbard);

      // Guard
      const tsuba = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.32), darkKatanaMat);
      tsuba.position.y = 1.2;
      kGroup.add(tsuba);

      // Handle
      const tsuka = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.0, 8), redHatMat);
      tsuka.position.y = 1.75;
      kGroup.add(tsuka);

      return kGroup;
    };

    backSwordsGroup.add(createKatana(0.72));
    backSwordsGroup.add(createKatana(-0.72));
    this.torsoMesh.add(backSwordsGroup);
    this.adminAccessories.push(backSwordsGroup);

    // 6. Yellow Roblox hands for Admin & 3D Feet/Shoes for ALL players!
    const handGeo = new THREE.BoxGeometry(0.92, 0.72, 0.92);
    const handMat = new THREE.MeshLambertMaterial({ color: skinYellow });

    const leftHand = new THREE.Mesh(handGeo, handMat);
    leftHand.position.set(0, -this.ARM_HEIGHT + 0.36, 0);
    this.leftArmGroup.add(leftHand);
    this.adminAccessories.push(leftHand);

    const rightHand = new THREE.Mesh(handGeo, handMat);
    rightHand.position.set(0, -this.ARM_HEIGHT + 0.36, 0);
    this.rightArmGroup.add(rightHand);
    this.adminAccessories.push(rightHand);

    // 3D Feet / Sneakers for Normal Players (Always visible when not in Admin skin!)
    const buildNormalFoot = (): THREE.Group => {
      const footGroup = new THREE.Group();
      footGroup.position.set(0, -this.LEG_HEIGHT + 0.22, 0.16);

      // Sneaker upper body
      const shoeBody = new THREE.Mesh(
        new THREE.BoxGeometry(1.02, 0.38, 1.32),
        new THREE.MeshLambertMaterial({ color: 0x1e293b })
      );
      shoeBody.position.set(0, 0.04, 0);
      shoeBody.castShadow = true;
      footGroup.add(shoeBody);

      // White sneaker toe cap & sole
      const shoeSole = new THREE.Mesh(
        new THREE.BoxGeometry(1.06, 0.16, 1.38),
        new THREE.MeshLambertMaterial({ color: 0xf8fafc })
      );
      shoeSole.position.set(0, -0.14, 0.02);
      footGroup.add(shoeSole);

      const toeCap = new THREE.Mesh(
        new THREE.BoxGeometry(0.98, 0.24, 0.42),
        new THREE.MeshLambertMaterial({ color: 0xf8fafc })
      );
      toeCap.position.set(0, 0.01, 0.46);
      footGroup.add(toeCap);

      return footGroup;
    };

    const normalLeftFoot = buildNormalFoot();
    const normalRightFoot = buildNormalFoot();
    this.leftLegGroup.add(normalLeftFoot);
    this.rightLegGroup.add(normalRightFoot);

    // Red Shoes for Admin Skin (Visible on Admin, or always keep feet visible!)
    const shoeGeo = new THREE.SphereGeometry(0.52, 12, 12);
    shoeGeo.scale(1, 0.65, 1.28);
    const shoeMat = new THREE.MeshLambertMaterial({ color: adminRed });

    const leftShoe = new THREE.Mesh(shoeGeo, shoeMat);
    leftShoe.position.set(0, -this.LEG_HEIGHT + 0.28, 0.26);
    this.leftLegGroup.add(leftShoe);
    this.adminAccessories.push(leftShoe);

    const rightShoe = new THREE.Mesh(shoeGeo, shoeMat);
    rightShoe.position.set(0, -this.LEG_HEIGHT + 0.28, 0.26);
    this.rightLegGroup.add(rightShoe);
    this.adminAccessories.push(rightShoe);

    // Initially hide all admin accessories
    this.adminAccessories.forEach((obj) => {
      obj.visible = false;
    });

    // 7. Baseball Bat attached to right hand
    this.batGroup = new THREE.Group();
    this.batGroup.position.set(0, -this.ARM_HEIGHT + 0.36, 0.25);
    this.batGroup.rotation.set(Math.PI / 4, 0, -0.2);

    const batWoodMat = new THREE.MeshLambertMaterial({ color: 0xb45309 }); // Rich hardwood
    const batGripMat = new THREE.MeshLambertMaterial({ color: 0xf8fafc }); // White taped grip
    const batKnobMat = new THREE.MeshLambertMaterial({ color: 0x451a03 }); // Dark end knob

    // Knob
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.12, 16), batKnobMat);
    knob.position.set(0, -0.6, 0);
    this.batGroup.add(knob);

    // Grip handle (white tape)
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.9, 16), batGripMat);
    handle.position.set(0, -0.15, 0);
    this.batGroup.add(handle);

    // Tapered Barrel (upper thick bat body)
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.12, 1.8, 16), batWoodMat);
    barrel.position.set(0, 1.15, 0);
    this.batGroup.add(barrel);

    // Rounded tip
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), batWoodMat);
    tip.position.set(0, 2.05, 0);
    this.batGroup.add(tip);

    this.batGroup.visible = false;
    this.rightArmGroup.add(this.batGroup);

    // 8. Dizzy Stars (Rotating above head when knocked down for 3s)
    this.dizzyGroup = new THREE.Group();
    this.dizzyGroup.position.set(0, this.BASE_HEAD_Y + 1.6, 0);
    const starMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    for (let i = 0; i < 3; i++) {
      const angle = (i * Math.PI * 2) / 3;
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), starMat);
      star.position.set(Math.cos(angle) * 0.9, 0, Math.sin(angle) * 0.9);
      this.dizzyGroup.add(star);
    }
    this.dizzyGroup.visible = false;
    this.group.add(this.dizzyGroup);
  }

  public jump() {
    if (this.isSitting) {
      this.standUp();
      return;
    }

    if (this.isGrounded) {
      this.velocity.y = this.jumpForce * this.jumpMultiplier;
      this.isGrounded = false;
      this.afkTimer = 0;
      this.isAfk = false;
      if (this.isSliding) {
        this.isSliding = false;
        // Keep some forward slide boost on jump
        this.velocity.x *= 1.1;
        this.velocity.z *= 1.1;
      }
      soundManager.playJump();
    }
  }

  public triggerSlide(cameraYaw: number = 0, moveDirection?: { x: number; z: number }): boolean {
    const hasInput = moveDirection
      ? Math.abs(moveDirection.x) > 0.1 || Math.abs(moveDirection.z) > 0.1
      : this.isMoving || this.isSprinting;
    if (this.isGrounded && !this.isSliding) {
      this.isSliding = true;
      this.slideTimer = 0.75;
      this.slideSpeed = 28.5; // High initial slide speed boost
      this.afkTimer = 0;
      this.isAfk = false;
      this.activeEmote = null;

      if (moveDirection && hasInput) {
        const camForwardX = Math.sin(cameraYaw);
        const camForwardZ = Math.cos(cameraYaw);
        const camRightX = -Math.cos(cameraYaw);
        const camRightZ = Math.sin(cameraYaw);

        const moveX = camForwardX * moveDirection.z + camRightX * moveDirection.x;
        const moveZ = camForwardZ * moveDirection.z + camRightZ * moveDirection.x;
        const len = Math.hypot(moveX, moveZ);
        if (len > 0.05) {
          this.slideDirection.set(moveX / len, moveZ / len);
        } else {
          this.slideDirection.set(Math.sin(this.rotationY), Math.cos(this.rotationY));
        }
      } else {
        this.slideDirection.set(Math.sin(this.rotationY), Math.cos(this.rotationY));
      }

      this.rotationY = Math.atan2(this.slideDirection.x, this.slideDirection.y);
      this.group.rotation.y = this.rotationY;

      soundManager.playSlide();
      return true;
    }
    return false;
  }

  public resetPosition() {
    this.position.set(0, 0, 15);
    this.velocity.set(0, 0, 0);
    this.isGrounded = true;
    this.group.position.copy(this.position);
    this.rotationY = 0;
    this.group.rotation.set(0, 0, 0);
    this.afkTimer = 0;
    this.isAfk = false;
    this.headMesh.rotation.set(0, 0, 0);
    this.torsoMesh.position.y = this.BASE_TORSO_Y;
    this.headMesh.position.y = this.BASE_HEAD_Y;
    this.leftArmGroup.position.set(-1.55, this.BASE_ARM_Y, 0);
    this.rightArmGroup.position.set(1.55, this.BASE_ARM_Y, 0);
  }

  public playEmote(emoteId: string) {
    this.activeEmote = emoteId;
    this.emoteTime = 0;
    this.afkTimer = 0;
    this.isAfk = false;
  }

  public stopEmote() {
    this.activeEmote = null;
    this.emoteTime = 0;
  }

  public update(
    delta: number,
    moveDirection: { x: number; z: number },
    cameraYaw: number,
    isSprinting: boolean,
    arenaBound: { width: number; length: number } | number,
    wallMargin: number,
    colliders?: { minX: number; maxX: number; minZ: number; maxZ: number }[],
    getFloorHeight?: (x: number, z: number, currentY?: number) => number
  ) {
    // If knocked down by a baseball bat, play knockdown physics and disable input
    if (this.isKnockedDown) {
      this.animateLimbsAndFace(delta, false, false, false);
      return;
    }

    this.isSprinting = isSprinting;

    // Bench sitting interaction: movement input stands up
    if (this.isSitting) {
      const hasInput = Math.abs(moveDirection.x) > 0.05 || Math.abs(moveDirection.z) > 0.05;
      if (hasInput) {
        this.standUp();
      } else {
        this.animateLimbsAndFace(delta, false, false, false);
        return;
      }
    }

    const currentSpeed = this.baseSpeed * this.speedMultiplier * (isSprinting ? 1.7 : 1.0);

    const hasInput = Math.abs(moveDirection.x) > 0.05 || Math.abs(moveDirection.z) > 0.05;
    this.isMoving = hasInput;

    // Moving cancels any active emote
    if (hasInput || !this.isGrounded) {
      this.activeEmote = null;
      this.emoteTime = 0;
    }

    if (this.isSliding) {
      this.slideTimer -= delta;
      this.slideSpeed = Math.max(0, this.slideSpeed - 24 * delta);
      this.velocity.x = this.slideDirection.x * this.slideSpeed;
      this.velocity.z = this.slideDirection.y * this.slideSpeed;

      this.rotationY = Math.atan2(this.slideDirection.x, this.slideDirection.y);
      this.group.rotation.y = this.rotationY;

      if (this.slideTimer <= 0 || !this.isGrounded || this.slideSpeed < 3.5) {
        this.isSliding = false;
      }
    } else if (hasInput) {
      // Forward and right vectors in world XZ relative to cameraYaw
      const camForwardX = Math.sin(cameraYaw);
      const camForwardZ = Math.cos(cameraYaw);
      // Corrected right vector so A is left and D is right
      const camRightX = -Math.cos(cameraYaw);
      const camRightZ = Math.sin(cameraYaw);

      // Combined desired movement vector in world space
      // moveDirection.z > 0 is W (forward), moveDirection.z < 0 is S (backward)
      // moveDirection.x > 0 is D (right), moveDirection.x < 0 is A (left)
      const moveX = camForwardX * moveDirection.z + camRightX * moveDirection.x;
      const moveZ = camForwardZ * moveDirection.z + camRightZ * moveDirection.x;

      const targetSpeedX = moveX * currentSpeed;
      const targetSpeedZ = moveZ * currentSpeed;

      this.velocity.x = THREE.MathUtils.lerp(this.velocity.x, targetSpeedX, 16 * delta);
      this.velocity.z = THREE.MathUtils.lerp(this.velocity.z, targetSpeedZ, 16 * delta);

      // Rotate avatar towards movement direction
      const targetRot = Math.atan2(this.velocity.x, this.velocity.z);
      // Smooth rotation
      let diff = targetRot - this.rotationY;
      while (diff < -Math.PI) diff += Math.PI * 2;
      while (diff > Math.PI) diff -= Math.PI * 2;
      this.rotationY += diff * 16 * delta;
      this.group.rotation.y = this.rotationY;
    } else {
      // Friction when stopped
      this.velocity.x = THREE.MathUtils.lerp(this.velocity.x, 0, 15 * delta);
      this.velocity.z = THREE.MathUtils.lerp(this.velocity.z, 0, 15 * delta);
    }

    // Apply gravity
    this.velocity.y += this.GRAVITY * delta;

    // Collision detection with solid base walls
    const radius = 1.1; // Avatar collision radius

    // 1. Move along X with collision
    const newX = this.position.x + this.velocity.x * delta;
    let collidesX = false;

    if (colliders && colliders.length > 0) {
      for (const col of colliders) {
        if (
          newX + radius > col.minX &&
          newX - radius < col.maxX &&
          this.position.z + radius > col.minZ &&
          this.position.z - radius < col.maxZ
        ) {
          collidesX = true;
          if (this.velocity.x > 0) {
            this.position.x = col.minX - radius;
          } else if (this.velocity.x < 0) {
            this.position.x = col.maxX + radius;
          }
          this.velocity.x = 0;
          break;
        }
      }
    }
    if (!collidesX) {
      this.position.x = newX;
    }

    // 2. Move along Z with collision
    const newZ = this.position.z + this.velocity.z * delta;
    let collidesZ = false;

    if (colliders && colliders.length > 0) {
      for (const col of colliders) {
        if (
          this.position.x + radius > col.minX &&
          this.position.x - radius < col.maxX &&
          newZ + radius > col.minZ &&
          newZ - radius < col.maxZ
        ) {
          collidesZ = true;
          if (this.velocity.z > 0) {
            this.position.z = col.minZ - radius;
          } else if (this.velocity.z < 0) {
            this.position.z = col.maxZ + radius;
          }
          this.velocity.z = 0;
          break;
        }
      }
    }
    if (!collidesZ) {
      this.position.z = newZ;
    }

    // 3. Move along Y with ground elevation check
    this.position.y += this.velocity.y * delta;
    const targetGroundY = getFloorHeight ? getFloorHeight(this.position.x, this.position.z, this.position.y) : 0;

    if (this.position.y <= targetGroundY) {
      if (!this.isGrounded && this.velocity.y < -3) {
        soundManager.playLand();
      }
      this.position.y = targetGroundY;
      this.velocity.y = 0;
      this.isGrounded = true;
    } else {
      this.isGrounded = false;
    }

    // Boundary check with perimeter walls
    const boundsWidth = typeof arenaBound === 'number' ? arenaBound : arenaBound.width;
    const boundsLength = typeof arenaBound === 'number' ? arenaBound : arenaBound.length;
    const maxBoundX = boundsWidth / 2 - wallMargin;
    const maxBoundZ = boundsLength / 2 - wallMargin;

    if (this.position.x > maxBoundX) {
      this.position.x = maxBoundX;
      this.velocity.x = 0;
    }
    if (this.position.x < -maxBoundX) {
      this.position.x = -maxBoundX;
      this.velocity.x = 0;
    }
    if (this.position.z > maxBoundZ) {
      this.position.z = maxBoundZ;
      this.velocity.z = 0;
    }
    if (this.position.z < -maxBoundZ) {
      this.position.z = -maxBoundZ;
      this.velocity.z = 0;
    }

    this.group.position.copy(this.position);

    // Animation: Swing arms and legs, Jump pose, Emote dances, or AFK animations
    const horizontalSpeed = Math.sqrt(this.velocity.x ** 2 + this.velocity.z ** 2);
    this.animateLimbsAndFace(delta, horizontalSpeed > 0.5, isSprinting, true);
  }

  public updateRemote(
    delta: number,
    targetPos: THREE.Vector3,
    targetYaw: number,
    isMoving: boolean,
    isSprinting: boolean = false,
    isGrounded: boolean = true,
    emote: string | null = null,
    isSliding: boolean = false,
    isSitting: boolean = false,
    sittingBenchId: string | null = null,
    sittingSlot: number = 0,
    isTalkingWithFriend: boolean = false,
    hasBat: boolean = false,
    carriedBrainrotType: string | null = null,
    carriedBrainrotName: string = ''
  ) {
    this.position.lerp(targetPos, Math.min(1, 14 * delta));
    this.group.position.copy(this.position);

    const diff = ((targetYaw - this.group.rotation.y + Math.PI) % (Math.PI * 2)) - Math.PI;
    this.group.rotation.y += diff * Math.min(1, 14 * delta);
    this.rotationY = this.group.rotation.y;

    this.isGrounded = isGrounded;
    this.isMoving = isMoving;
    this.isSprinting = isSprinting;
    this.isSliding = isSliding;
    this.activeEmote = emote || null;
    this.isSitting = isSitting;
    this.sittingBenchId = sittingBenchId;
    this.sittingSlot = sittingSlot;
    this.isTalkingWithFriend = isTalkingWithFriend;
    this.hasBat = hasBat;

    if (carriedBrainrotType !== this.carriedBrainrotType) {
      this.setCarriedBrainrot(carriedBrainrotType as BrainrotType, carriedBrainrotName);
    }

    if (this.batGroup) {
      this.batGroup.visible = hasBat && !this.carriedBrainrotGroup;
    }

    this.animateLimbsAndFace(delta, isMoving, isSprinting, false);
  }

  public animateLimbsAndFace(
    delta: number,
    isMoving: boolean,
    isSprinting: boolean,
    playAudio: boolean = true
  ) {
    // Baseball Bat Combat: Knockdown physics & ragdoll posture (falls to ground for 3s)
    if (this.isKnockedDown) {
      this.afkTimer = 0;
      this.isAfk = false;
      this.knockDownTimer -= delta;

      // Apply knockback displacement
      this.position.x += this.knockbackVel.x * delta;
      this.position.z += this.knockbackVel.z * delta;
      this.knockbackVel.multiplyScalar(Math.max(0, 1 - 4 * delta));
      this.group.position.copy(this.position);

      // Character lies flat on back on the ground
      this.torsoMesh.position.set(0, 0.65, -0.6);
      this.torsoMesh.rotation.set(-Math.PI / 2, 0, 0);

      this.headMesh.position.set(0, 0.65, -2.4);
      this.headMesh.rotation.set(-Math.PI / 2, 0.25 * Math.sin(this.knockDownTimer * 10), 0);

      this.leftArmGroup.position.set(-1.6, 0.6, -0.8);
      this.leftArmGroup.rotation.set(-Math.PI / 2, 0, 1.2);

      this.rightArmGroup.position.set(1.6, 0.6, -0.8);
      this.rightArmGroup.rotation.set(-Math.PI / 2, 0, -1.2);

      this.leftLegGroup.position.set(-0.52, 0.5, 0.8);
      this.leftLegGroup.rotation.set(-Math.PI / 2, 0, 0.2);

      this.rightLegGroup.position.set(0.52, 0.5, 0.8);
      this.rightLegGroup.rotation.set(-Math.PI / 2, 0, -0.2);

      if (this.dizzyGroup) {
        this.dizzyGroup.visible = true;
        this.dizzyGroup.position.set(0, 1.8, -2.4);
        this.dizzyGroup.rotation.y += delta * 5.0;
      }

      if (this.knockDownTimer <= 0) {
        this.isKnockedDown = false;
        if (this.dizzyGroup) this.dizzyGroup.visible = false;
        this.resetPostures();
      }
      return;
    }

    // Handle player chat speech bubble timer
    if (this.chatBubbleTimer > 0) {
      this.chatBubbleTimer -= delta;
      if (this.speechBubbleSprite) {
        this.speechBubbleSprite.visible = true;
      }
    }

    if (this.isSitting) {
      this.afkTimer = 0;
      this.isAfk = false;
      this.sittingAnimTime += delta;
      const t = this.sittingAnimTime;

      // Lower body sitting firmly onto the bench seat planks (surface at Y ~ 1.85m)
      const seatLower = 1.35;
      this.torsoMesh.position.y = THREE.MathUtils.lerp(this.torsoMesh.position.y, this.BASE_TORSO_Y - seatLower, 16 * delta);
      this.headMesh.position.y = THREE.MathUtils.lerp(this.headMesh.position.y, this.BASE_HEAD_Y - seatLower, 16 * delta);
      this.leftArmGroup.position.y = THREE.MathUtils.lerp(this.leftArmGroup.position.y, this.BASE_ARM_Y - seatLower, 16 * delta);
      this.rightArmGroup.position.y = THREE.MathUtils.lerp(this.rightArmGroup.position.y, this.BASE_ARM_Y - seatLower, 16 * delta);

      // Thighs positioned right at seat level, extending horizontally forward (90 deg bend onto bench)
      this.leftLegGroup.position.y = THREE.MathUtils.lerp(this.leftLegGroup.position.y, 2.15, 16 * delta);
      this.rightLegGroup.position.y = THREE.MathUtils.lerp(this.rightLegGroup.position.y, 2.15, 16 * delta);
      this.leftLegGroup.position.z = THREE.MathUtils.lerp(this.leftLegGroup.position.z, 0.45, 16 * delta);
      this.rightLegGroup.position.z = THREE.MathUtils.lerp(this.rightLegGroup.position.z, 0.45, 16 * delta);

      this.leftLegGroup.rotation.x = THREE.MathUtils.lerp(this.leftLegGroup.rotation.x, -Math.PI / 2, 16 * delta);
      this.rightLegGroup.rotation.x = THREE.MathUtils.lerp(this.rightLegGroup.rotation.x, -Math.PI / 2, 16 * delta);
      this.leftLegGroup.rotation.z = THREE.MathUtils.lerp(this.leftLegGroup.rotation.z, 0.05, 14 * delta);
      this.rightLegGroup.rotation.z = THREE.MathUtils.lerp(this.rightLegGroup.rotation.z, -0.05, 14 * delta);
      this.leftLegGroup.rotation.y = 0;
      this.rightLegGroup.rotation.y = 0;

      if (this.isTalkingWithFriend) {
        // ====================================================
        // DOS JUGADORES EN EL MISMO BANCO: HABLANDO Y RIÉNDOSE
        // ====================================================
        // Slot 0 está a la izquierda del banco, gira hacia la derecha (+0.42 rad)
        // Slot 1 está a la derecha del banco, gira hacia la izquierda (-0.42 rad)
        const faceCompanion = this.sittingSlot === 0 ? 0.42 : -0.42;

        // Alterna dinámicamente entre fases de charla animada y ataques de risa
        const chatCycle = (t * 0.75) % (Math.PI * 2);
        const isLaughingPhase = Math.sin(chatCycle) > 0.25;

        this.torsoMesh.rotation.y = THREE.MathUtils.lerp(this.torsoMesh.rotation.y, faceCompanion * 0.75, 12 * delta);
        this.torsoMesh.rotation.z = THREE.MathUtils.lerp(this.torsoMesh.rotation.z, this.sittingSlot === 0 ? 0.06 : -0.06, 12 * delta);

        if (isLaughingPhase) {
          // ATAQUE DE RISA CON CARCAJADAS Y SACUDIDAS
          const laughFreq = 16.0;
          const laughChuckle = Math.abs(Math.sin(t * laughFreq)) * 0.15;
          this.torsoMesh.position.y += laughChuckle;
          this.headMesh.position.y += laughChuckle;

          // Cabeza echada hacia atrás riéndose alegremente
          this.headMesh.rotation.x = THREE.MathUtils.lerp(this.headMesh.rotation.x, -0.35 + Math.sin(t * laughFreq) * 0.14, 16 * delta);
          this.headMesh.rotation.y = THREE.MathUtils.lerp(this.headMesh.rotation.y, faceCompanion + Math.sin(t * 8) * 0.18, 16 * delta);
          this.headMesh.rotation.z = THREE.MathUtils.lerp(this.headMesh.rotation.z, Math.sin(t * laughFreq) * 0.1, 16 * delta);

          // Brazos riéndose: uno da palmadas en el muslo/rodilla, el otro se sostiene el estómago
          const laughArm = this.sittingSlot === 0 ? this.rightArmGroup : this.leftArmGroup;
          const chestArm = this.sittingSlot === 0 ? this.leftArmGroup : this.rightArmGroup;

          laughArm.rotation.x = THREE.MathUtils.lerp(laughArm.rotation.x, -0.6 + Math.sin(t * laughFreq) * 0.45, 16 * delta);
          laughArm.rotation.z = THREE.MathUtils.lerp(laughArm.rotation.z, this.sittingSlot === 0 ? -0.28 : 0.28, 16 * delta);

          chestArm.rotation.x = THREE.MathUtils.lerp(chestArm.rotation.x, -1.2, 16 * delta);
          chestArm.rotation.z = THREE.MathUtils.lerp(chestArm.rotation.z, this.sittingSlot === 0 ? 0.4 : -0.4, 16 * delta);

          // Piernas balanceándose al reír
          this.leftLegGroup.rotation.x = THREE.MathUtils.lerp(this.leftLegGroup.rotation.x, -Math.PI / 2 + Math.sin(t * laughFreq) * 0.14, 16 * delta);
          this.rightLegGroup.rotation.x = THREE.MathUtils.lerp(this.rightLegGroup.rotation.x, -Math.PI / 2 - Math.sin(t * laughFreq) * 0.14, 16 * delta);
        } else {
          // CHARLA ANIMADA GESTICULANDO
          this.headMesh.rotation.y = THREE.MathUtils.lerp(this.headMesh.rotation.y, faceCompanion + Math.sin(t * 3.5) * 0.18, 12 * delta);
          this.headMesh.rotation.x = THREE.MathUtils.lerp(this.headMesh.rotation.x, -0.06 + Math.sin(t * 6.5) * 0.14, 14 * delta);
          this.headMesh.rotation.z = THREE.MathUtils.lerp(this.headMesh.rotation.z, Math.sin(t * 2.8) * 0.08, 12 * delta);

          // Brazo que gesticula hacia el compañero de banco
          const gestureArm = this.sittingSlot === 0 ? this.rightArmGroup : this.leftArmGroup;
          const restArm = this.sittingSlot === 0 ? this.leftArmGroup : this.rightArmGroup;

          gestureArm.rotation.x = THREE.MathUtils.lerp(gestureArm.rotation.x, -0.9 + Math.sin(t * 5.0) * 0.35, 14 * delta);
          gestureArm.rotation.z = THREE.MathUtils.lerp(gestureArm.rotation.z, (this.sittingSlot === 0 ? -0.32 : 0.32) + Math.cos(t * 4.0) * 0.18, 14 * delta);

          restArm.rotation.x = THREE.MathUtils.lerp(restArm.rotation.x, -0.62, 12 * delta);
          restArm.rotation.z = THREE.MathUtils.lerp(restArm.rotation.z, this.sittingSlot === 0 ? 0.16 : -0.16, 12 * delta);

          // Piernas relajadas en ángulo de banco
          this.leftLegGroup.rotation.x = THREE.MathUtils.lerp(this.leftLegGroup.rotation.x, -Math.PI / 2, 14 * delta);
          this.rightLegGroup.rotation.x = THREE.MathUtils.lerp(this.rightLegGroup.rotation.x, -Math.PI / 2, 14 * delta);
        }
      } else {
        // ====================================================
        // UN JUGADOR SOLO: DISFRUTANDO TRANQUILO EN EL BANCO
        // ====================================================
        if (this.chatBubbleTimer <= 0 && this.speechBubbleSprite) {
          this.speechBubbleSprite.visible = false;
        }

        // Respiración tranquila y apacible
        const breath = Math.sin(t * 2.2) * 0.035;
        this.torsoMesh.rotation.x = THREE.MathUtils.lerp(this.torsoMesh.rotation.x, -0.07 + breath, 12 * delta);
        this.torsoMesh.rotation.y = THREE.MathUtils.lerp(this.torsoMesh.rotation.y, 0, 12 * delta);
        this.torsoMesh.rotation.z = THREE.MathUtils.lerp(this.torsoMesh.rotation.z, 0, 12 * delta);

        // Mirar apaciblemente el paisaje, el cielo y las vistas del parque
        const lookAroundY = Math.sin(t * 0.65) * 0.34;
        const lookUpSky = -0.16 + Math.sin(t * 0.45) * 0.09;
        this.headMesh.rotation.y = THREE.MathUtils.lerp(this.headMesh.rotation.y, lookAroundY, 10 * delta);
        this.headMesh.rotation.x = THREE.MathUtils.lerp(this.headMesh.rotation.x, lookUpSky, 10 * delta);
        this.headMesh.rotation.z = THREE.MathUtils.lerp(this.headMesh.rotation.z, Math.sin(t * 0.8) * 0.06, 10 * delta);

        // Brazos descansando relajadamente en las piernas / apoyabrazos
        this.leftArmGroup.rotation.x = THREE.MathUtils.lerp(this.leftArmGroup.rotation.x, -0.65, 12 * delta);
        this.rightArmGroup.rotation.x = THREE.MathUtils.lerp(this.rightArmGroup.rotation.x, -0.65, 12 * delta);
        this.leftArmGroup.rotation.z = THREE.MathUtils.lerp(this.leftArmGroup.rotation.z, 0.16, 12 * delta);
        this.rightArmGroup.rotation.z = THREE.MathUtils.lerp(this.rightArmGroup.rotation.z, -0.16, 12 * delta);

        // Pies meciéndose suavemente al aire
        const footSwingL = Math.sin(t * 1.8) * 0.08;
        const footSwingR = Math.sin(t * 1.8 + Math.PI / 2) * 0.08;
        this.leftLegGroup.rotation.x = THREE.MathUtils.lerp(this.leftLegGroup.rotation.x, -Math.PI / 2 + footSwingL, 12 * delta);
        this.rightLegGroup.rotation.x = THREE.MathUtils.lerp(this.rightLegGroup.rotation.x, -Math.PI / 2 + footSwingR, 12 * delta);
      }
      return;
    }

    // Reset leg positions if stood up
    this.leftLegGroup.position.z = THREE.MathUtils.lerp(this.leftLegGroup.position.z, 0, 14 * delta);
    this.rightLegGroup.position.z = THREE.MathUtils.lerp(this.rightLegGroup.position.z, 0, 14 * delta);
    this.leftLegGroup.position.y = THREE.MathUtils.lerp(this.leftLegGroup.position.y, this.BASE_LEG_Y, 14 * delta);
    this.rightLegGroup.position.y = THREE.MathUtils.lerp(this.rightLegGroup.position.y, this.BASE_LEG_Y, 14 * delta);

    if (this.chatBubbleTimer <= 0 && this.speechBubbleSprite) {
      this.speechBubbleSprite.visible = false;
    }

    if (this.isSliding) {
      // Athletic knee-slide pose
      this.afkTimer = 0;
      this.isAfk = false;

      this.torsoMesh.position.y = THREE.MathUtils.lerp(this.torsoMesh.position.y, this.BASE_TORSO_Y - 1.4, 20 * delta);
      this.headMesh.position.y = THREE.MathUtils.lerp(this.headMesh.position.y, this.BASE_HEAD_Y - 1.4, 20 * delta);
      this.leftArmGroup.position.y = THREE.MathUtils.lerp(this.leftArmGroup.position.y, this.BASE_ARM_Y - 1.4, 20 * delta);
      this.rightArmGroup.position.y = THREE.MathUtils.lerp(this.rightArmGroup.position.y, this.BASE_ARM_Y - 1.4, 20 * delta);

      this.torsoMesh.rotation.x = THREE.MathUtils.lerp(this.torsoMesh.rotation.x, -0.42, 20 * delta);
      this.headMesh.rotation.x = THREE.MathUtils.lerp(this.headMesh.rotation.x, -0.2, 20 * delta);

      // Right leg extended forward, left leg bent back
      this.rightLegGroup.rotation.x = THREE.MathUtils.lerp(this.rightLegGroup.rotation.x, -1.35, 20 * delta);
      this.leftLegGroup.rotation.x = THREE.MathUtils.lerp(this.leftLegGroup.rotation.x, 0.95, 20 * delta);

      // Trailing arms balancing
      this.leftArmGroup.rotation.x = THREE.MathUtils.lerp(this.leftArmGroup.rotation.x, 0.85, 20 * delta);
      this.rightArmGroup.rotation.x = THREE.MathUtils.lerp(this.rightArmGroup.rotation.x, 0.85, 20 * delta);
      this.leftArmGroup.rotation.z = THREE.MathUtils.lerp(this.leftArmGroup.rotation.z, 0.35, 20 * delta);
      this.rightArmGroup.rotation.z = THREE.MathUtils.lerp(this.rightArmGroup.rotation.z, -0.35, 20 * delta);
    } else if (this.isGrounded && isMoving) {
      // Active running / walking
      this.afkTimer = 0;
      this.isAfk = false;

      const isAdmin = this.isAdminSkin || this.isAdminTag;

      if (isAdmin) {
        // ====================================================
        // ANIMACIÓN R6 COMPLETA Y REALISTA (CUENTA ADMIN)
        // Cinemática de zancada con elevación de rodilla, impulso de talón,
        // contrarrotación pélvica/hombros, bombeo en 3 ejes y transferencia de peso
        // ====================================================
        if (isSprinting) {
          // ====================================================
          // ADMIN R6 SPRINT REALISTA (Full-Body Athletic Drive)
          // ====================================================
          const animFreq = 18.5;
          this.animTime += delta * animFreq;
          const phase = this.animTime;
          const sinP = Math.sin(phase);
          const cosP = Math.cos(phase);

          // Asymmetric leg stride: forward leg lifts knee high, back leg extends fully
          const leftForward = Math.max(0, sinP);
          const rightForward = Math.max(0, -sinP);

          this.leftLegGroup.rotation.x = sinP * 1.38 + leftForward * 0.18;
          this.rightLegGroup.rotation.x = -sinP * 1.38 + rightForward * 0.18;
          this.leftLegGroup.rotation.z = 0.08 + cosP * 0.05;
          this.rightLegGroup.rotation.z = -0.08 + cosP * 0.05;
          this.leftLegGroup.rotation.y = -sinP * 0.1;
          this.rightLegGroup.rotation.y = sinP * 0.1;

          // Dynamic knee-lift vertical & forward hip translation
          this.leftLegGroup.position.y = THREE.MathUtils.lerp(
            this.leftLegGroup.position.y,
            this.BASE_LEG_Y + leftForward * 0.32,
            22 * delta
          );
          this.rightLegGroup.position.y = THREE.MathUtils.lerp(
            this.rightLegGroup.position.y,
            this.BASE_LEG_Y + rightForward * 0.32,
            22 * delta
          );

          // 3-Axis Arm Pump with inward cross-body drive on upswing
          const armSwing = sinP * 1.42;
          this.leftArmGroup.rotation.x = THREE.MathUtils.lerp(this.leftArmGroup.rotation.x, -armSwing - 0.15, 24 * delta);
          this.rightArmGroup.rotation.x = THREE.MathUtils.lerp(this.rightArmGroup.rotation.x, armSwing - 0.15, 24 * delta);
          this.leftArmGroup.rotation.y = THREE.MathUtils.lerp(this.leftArmGroup.rotation.y, Math.max(0, -sinP) * 0.38, 22 * delta);
          this.rightArmGroup.rotation.y = THREE.MathUtils.lerp(this.rightArmGroup.rotation.y, -Math.max(0, sinP) * 0.38, 22 * delta);
          this.leftArmGroup.rotation.z = THREE.MathUtils.lerp(this.leftArmGroup.rotation.z, 0.28 + Math.abs(cosP) * 0.14, 20 * delta);
          this.rightArmGroup.rotation.z = THREE.MathUtils.lerp(this.rightArmGroup.rotation.z, -0.28 - Math.abs(cosP) * 0.14, 20 * delta);

          // Forward torso lean, axial spine twist & lateral hip counter-tilt
          const dashBounce = Math.abs(sinP) * 0.36;
          this.torsoMesh.rotation.x = THREE.MathUtils.lerp(this.torsoMesh.rotation.x, -0.34 + Math.cos(phase * 2) * 0.08, 20 * delta);
          this.torsoMesh.rotation.y = THREE.MathUtils.lerp(this.torsoMesh.rotation.y, sinP * 0.28, 20 * delta);
          this.torsoMesh.rotation.z = THREE.MathUtils.lerp(this.torsoMesh.rotation.z, cosP * 0.09, 20 * delta);

          // Stabilized head looking ahead with natural athletic nod
          this.headMesh.rotation.x = THREE.MathUtils.lerp(this.headMesh.rotation.x, 0.26 + Math.sin(phase * 2) * 0.06, 20 * delta);
          this.headMesh.rotation.y = THREE.MathUtils.lerp(this.headMesh.rotation.y, -sinP * 0.16, 20 * delta);
          this.headMesh.rotation.z = THREE.MathUtils.lerp(this.headMesh.rotation.z, -cosP * 0.06, 20 * delta);

          // Airborne stride bounce & alternating shoulder height
          this.torsoMesh.position.y = THREE.MathUtils.lerp(this.torsoMesh.position.y, this.BASE_TORSO_Y - 0.16 + dashBounce, 22 * delta);
          this.headMesh.position.y = THREE.MathUtils.lerp(this.headMesh.position.y, this.BASE_HEAD_Y - 0.16 + dashBounce, 22 * delta);
          this.leftArmGroup.position.y = THREE.MathUtils.lerp(
            this.leftArmGroup.position.y,
            this.BASE_ARM_Y - 0.14 + dashBounce + rightForward * 0.14,
            22 * delta
          );
          this.rightArmGroup.position.y = THREE.MathUtils.lerp(
            this.rightArmGroup.position.y,
            this.BASE_ARM_Y - 0.14 + dashBounce + leftForward * 0.14,
            22 * delta
          );
          this.group.rotation.z = THREE.MathUtils.lerp(this.group.rotation.z, -sinP * 0.045, 18 * delta);
        } else {
          // ====================================================
          // ADMIN R6 CAMINAR REALISTA (Natural Biomechanical Stride)
          // ====================================================
          const animFreq = 10.2;
          this.animTime += delta * animFreq;
          const phase = this.animTime;
          const sinP = Math.sin(phase);
          const cosP = Math.cos(phase);

          const leftLift = Math.max(0, cosP) * 0.22;
          const rightLift = Math.max(0, -cosP) * 0.22;

          // Natural stride with heel strike & push-off asymmetry
          this.leftLegGroup.rotation.x = sinP * 0.88;
          this.rightLegGroup.rotation.x = -sinP * 0.88;
          this.leftLegGroup.rotation.z = 0.04 + sinP * 0.04;
          this.rightLegGroup.rotation.z = -0.04 + sinP * 0.04;
          this.leftLegGroup.rotation.y = -sinP * 0.07;
          this.rightLegGroup.rotation.y = sinP * 0.07;

          this.leftLegGroup.position.y = THREE.MathUtils.lerp(
            this.leftLegGroup.position.y,
            this.BASE_LEG_Y + leftLift,
            18 * delta
          );
          this.rightLegGroup.position.y = THREE.MathUtils.lerp(
            this.rightLegGroup.position.y,
            this.BASE_LEG_Y + rightLift,
            18 * delta
          );

          // Fluid pendulum arm swing with subtle wrist/shoulder inward curve
          const armSwing = sinP * 0.86;
          this.leftArmGroup.rotation.x = THREE.MathUtils.lerp(this.leftArmGroup.rotation.x, -armSwing, 18 * delta);
          this.rightArmGroup.rotation.x = THREE.MathUtils.lerp(this.rightArmGroup.rotation.x, armSwing, 18 * delta);
          this.leftArmGroup.rotation.y = THREE.MathUtils.lerp(this.leftArmGroup.rotation.y, -sinP * 0.18, 18 * delta);
          this.rightArmGroup.rotation.y = THREE.MathUtils.lerp(this.rightArmGroup.rotation.y, -sinP * 0.18, 18 * delta);
          this.leftArmGroup.rotation.z = THREE.MathUtils.lerp(this.leftArmGroup.rotation.z, 0.18 + Math.abs(cosP) * 0.08, 18 * delta);
          this.rightArmGroup.rotation.z = THREE.MathUtils.lerp(this.rightArmGroup.rotation.z, -0.18 - Math.abs(cosP) * 0.08, 18 * delta);

          // Spine counter-torsion & weight shift across hips
          const stepBounce = Math.abs(cosP) * 0.22;
          this.torsoMesh.rotation.x = THREE.MathUtils.lerp(this.torsoMesh.rotation.x, -0.07 + Math.sin(phase * 2) * 0.03, 16 * delta);
          this.torsoMesh.rotation.y = THREE.MathUtils.lerp(this.torsoMesh.rotation.y, sinP * 0.22, 16 * delta);
          this.torsoMesh.rotation.z = THREE.MathUtils.lerp(this.torsoMesh.rotation.z, cosP * 0.07, 16 * delta);

          // Natural head counter-stabilization and observant gaze
          this.headMesh.rotation.x = THREE.MathUtils.lerp(this.headMesh.rotation.x, -0.04 + Math.cos(phase * 2) * 0.05, 16 * delta);
          this.headMesh.rotation.y = THREE.MathUtils.lerp(this.headMesh.rotation.y, -sinP * 0.12, 16 * delta);
          this.headMesh.rotation.z = THREE.MathUtils.lerp(this.headMesh.rotation.z, -cosP * 0.05, 16 * delta);

          this.torsoMesh.position.y = THREE.MathUtils.lerp(this.torsoMesh.position.y, this.BASE_TORSO_Y + stepBounce, 16 * delta);
          this.headMesh.position.y = THREE.MathUtils.lerp(this.headMesh.position.y, this.BASE_HEAD_Y + stepBounce, 16 * delta);
          this.leftArmGroup.position.y = THREE.MathUtils.lerp(
            this.leftArmGroup.position.y,
            this.BASE_ARM_Y + stepBounce + rightLift * 0.4,
            16 * delta
          );
          this.rightArmGroup.position.y = THREE.MathUtils.lerp(
            this.rightArmGroup.position.y,
            this.BASE_ARM_Y + stepBounce + leftLift * 0.4,
            16 * delta
          );
          this.group.rotation.z = THREE.MathUtils.lerp(this.group.rotation.z, -sinP * 0.03, 14 * delta);
        }

        // Footstep sound trigger
        this.footstepTimer += delta * (isSprinting ? 1.7 : 0.9);
        if (this.footstepTimer > 0.32) {
          if (playAudio) {
            soundManager.playFootstep();
          }
          this.footstepTimer = 0;
        }
      } else {
        // Animación clásica de jugador regular
        const animFreq = isSprinting ? 15 : 10;
        this.animTime += delta * animFreq;

        const swing = Math.sin(this.animTime) * 0.75;
        this.leftLegGroup.rotation.x = swing;
        this.rightLegGroup.rotation.x = -swing;
        this.leftArmGroup.rotation.x = -swing * 0.8;
        this.rightArmGroup.rotation.x = swing * 0.8;

        // Arm tilt
        this.leftArmGroup.rotation.z = 0.1;
        this.rightArmGroup.rotation.z = -0.1;

        // Reset AFK and Emote rotations
        this.headMesh.rotation.x = THREE.MathUtils.lerp(this.headMesh.rotation.x, 0, 14 * delta);
        this.headMesh.rotation.y = THREE.MathUtils.lerp(this.headMesh.rotation.y, 0, 14 * delta);
        this.headMesh.rotation.z = THREE.MathUtils.lerp(this.headMesh.rotation.z, 0, 14 * delta);
        this.group.rotation.z = THREE.MathUtils.lerp(this.group.rotation.z, 0, 14 * delta);
        this.torsoMesh.rotation.set(0, 0, 0);
        this.leftLegGroup.rotation.z = THREE.MathUtils.lerp(this.leftLegGroup.rotation.z, 0, 14 * delta);
        this.rightLegGroup.rotation.z = THREE.MathUtils.lerp(this.rightLegGroup.rotation.z, 0, 14 * delta);
        this.leftLegGroup.rotation.y = 0;
        this.rightLegGroup.rotation.y = 0;

        this.torsoMesh.position.y = THREE.MathUtils.lerp(this.torsoMesh.position.y, this.BASE_TORSO_Y, 14 * delta);
        this.headMesh.position.y = THREE.MathUtils.lerp(this.headMesh.position.y, this.BASE_HEAD_Y, 14 * delta);
        this.leftArmGroup.position.y = THREE.MathUtils.lerp(this.leftArmGroup.position.y, this.BASE_ARM_Y, 14 * delta);
        this.rightArmGroup.position.y = THREE.MathUtils.lerp(this.rightArmGroup.position.y, this.BASE_ARM_Y, 14 * delta);

        // Footstep sound trigger on swing apex
        this.footstepTimer += delta * (isSprinting ? 1.5 : 1.0);
        if (this.footstepTimer > 0.32) {
          if (playAudio) {
            soundManager.playFootstep();
          }
          this.footstepTimer = 0;
        }
      }
    } else if (!this.isGrounded) {
      // In-air jump pose (Enhanced realistic R6 parkour air-control for Admin!)
      this.afkTimer = 0;
      this.isAfk = false;
      const isAdmin = this.isAdminSkin || this.isAdminTag;

      if (isAdmin) {
        // Velocity-reactive R6 aerial pose: rising knee-tuck vs falling landing prep
        const vy = THREE.MathUtils.clamp(this.velocity.y / 18, -1, 1);
        const airCycle = performance.now() * 0.008;

        // Left arm reaches heroically, right arm balances back
        this.leftArmGroup.rotation.x = THREE.MathUtils.lerp(this.leftArmGroup.rotation.x, -2.45 + vy * 0.35, 14 * delta);
        this.rightArmGroup.rotation.x = THREE.MathUtils.lerp(this.rightArmGroup.rotation.x, -0.85 - vy * 0.65, 14 * delta);
        this.leftArmGroup.rotation.z = THREE.MathUtils.lerp(this.leftArmGroup.rotation.z, 0.38 + Math.sin(airCycle) * 0.08, 14 * delta);
        this.rightArmGroup.rotation.z = THREE.MathUtils.lerp(this.rightArmGroup.rotation.z, -0.45 - Math.sin(airCycle) * 0.08, 14 * delta);

        // Asymmetric parkour legs in mid-air (front knee tucked high, trail leg extended)
        this.leftLegGroup.rotation.x = THREE.MathUtils.lerp(this.leftLegGroup.rotation.x, -0.75 * vy + 0.35, 14 * delta);
        this.rightLegGroup.rotation.x = THREE.MathUtils.lerp(this.rightLegGroup.rotation.x, 0.65 * vy - 0.45, 14 * delta);
        this.leftLegGroup.position.y = THREE.MathUtils.lerp(this.leftLegGroup.position.y, this.BASE_LEG_Y + 0.25, 14 * delta);
        this.rightLegGroup.position.y = THREE.MathUtils.lerp(this.rightLegGroup.position.y, this.BASE_LEG_Y + 0.08, 14 * delta);

        this.torsoMesh.rotation.x = THREE.MathUtils.lerp(this.torsoMesh.rotation.x, -vy * 0.22, 12 * delta);
        this.torsoMesh.rotation.y = THREE.MathUtils.lerp(this.torsoMesh.rotation.y, 0.24, 12 * delta);
        this.headMesh.rotation.x = THREE.MathUtils.lerp(this.headMesh.rotation.x, vy * 0.18, 12 * delta);
        this.headMesh.rotation.y = THREE.MathUtils.lerp(this.headMesh.rotation.y, -0.18, 12 * delta);
      } else {
        this.leftArmGroup.rotation.x = THREE.MathUtils.lerp(this.leftArmGroup.rotation.x, -2.2, 10 * delta);
        this.rightArmGroup.rotation.x = THREE.MathUtils.lerp(this.rightArmGroup.rotation.x, -2.2, 10 * delta);
        this.leftLegGroup.rotation.x = THREE.MathUtils.lerp(this.leftLegGroup.rotation.x, 0.4, 10 * delta);
        this.rightLegGroup.rotation.x = THREE.MathUtils.lerp(this.rightLegGroup.rotation.x, -0.4, 10 * delta);

        this.headMesh.rotation.x = THREE.MathUtils.lerp(this.headMesh.rotation.x, -0.2, 10 * delta);
        this.headMesh.rotation.y = THREE.MathUtils.lerp(this.headMesh.rotation.y, 0, 10 * delta);
        this.headMesh.rotation.z = THREE.MathUtils.lerp(this.headMesh.rotation.z, 0, 10 * delta);
        this.group.rotation.z = THREE.MathUtils.lerp(this.group.rotation.z, 0, 10 * delta);
        this.torsoMesh.rotation.set(0, 0, 0);
        this.leftLegGroup.rotation.z = THREE.MathUtils.lerp(this.leftLegGroup.rotation.z, 0, 10 * delta);
        this.rightLegGroup.rotation.z = THREE.MathUtils.lerp(this.rightLegGroup.rotation.z, 0, 10 * delta);
        this.leftLegGroup.rotation.y = 0;
        this.rightLegGroup.rotation.y = 0;
      }

      this.torsoMesh.position.y = THREE.MathUtils.lerp(this.torsoMesh.position.y, this.BASE_TORSO_Y, 10 * delta);
      this.headMesh.position.y = THREE.MathUtils.lerp(this.headMesh.position.y, this.BASE_HEAD_Y, 10 * delta);
      this.leftArmGroup.position.y = THREE.MathUtils.lerp(this.leftArmGroup.position.y, this.BASE_ARM_Y, 10 * delta);
      this.rightArmGroup.position.y = THREE.MathUtils.lerp(this.rightArmGroup.position.y, this.BASE_ARM_Y, 10 * delta);
    } else if (this.activeEmote) {
      // 5 DETAILED FORTNITE-STYLE PROCEDURAL DANCE EMOTES
      this.afkTimer = 0;
      this.isAfk = false;
      this.emoteTime += delta;
      const t = this.emoteTime;

      if (this.activeEmote === 'take_the_l') {
        // 1. Take The L: "L" hand on forehead, cheeky hopping and kicking
        const hopFreq = 8.5;
        const hop = Math.sin(t * hopFreq);
        const bounce = Math.abs(Math.sin(t * hopFreq)) * 0.35;

        // Right arm up on forehead (L pose)
        this.rightArmGroup.rotation.x = -1.95;
        this.rightArmGroup.rotation.z = -0.45;
        this.rightArmGroup.rotation.y = 0.2;

        // Left arm pump
        this.leftArmGroup.rotation.x = Math.sin(t * hopFreq) * 0.55;
        this.leftArmGroup.rotation.z = 0.35;
        this.leftArmGroup.rotation.y = 0;

        // Alternating high-knee kicks
        this.leftLegGroup.rotation.x = -hop * 0.9;
        this.rightLegGroup.rotation.x = hop * 0.9;
        this.leftLegGroup.rotation.z = Math.sin(t * 4.25) * 0.15;
        this.rightLegGroup.rotation.z = Math.sin(t * 4.25) * 0.15;
        this.leftLegGroup.rotation.y = 0;
        this.rightLegGroup.rotation.y = 0;

        // Bouncing body
        this.torsoMesh.position.y = this.BASE_TORSO_Y + bounce;
        this.headMesh.position.y = this.BASE_HEAD_Y + bounce;
        this.leftArmGroup.position.y = this.BASE_ARM_Y + bounce;
        this.rightArmGroup.position.y = this.BASE_ARM_Y + bounce;

        this.headMesh.rotation.x = -0.25;
        this.headMesh.rotation.y = 0;
        this.headMesh.rotation.z = Math.sin(t * hopFreq) * 0.12;
        this.group.rotation.z = Math.sin(t * 4.25) * 0.08;
        this.torsoMesh.rotation.set(0, 0, 0);
      } else if (this.activeEmote === 'default_dance') {
        // 2. Fortnite Default Dance: multi-stage hip dance and clap
        const loop = t % 3.6;
        const bounce = Math.abs(Math.sin(t * 7)) * 0.22;

        this.torsoMesh.position.y = this.BASE_TORSO_Y + bounce;
        this.headMesh.position.y = this.BASE_HEAD_Y + bounce;
        this.leftArmGroup.position.y = this.BASE_ARM_Y + bounce;
        this.rightArmGroup.position.y = this.BASE_ARM_Y + bounce;

        if (loop < 0.9) {
          // Low arms cross
          this.leftArmGroup.rotation.x = -0.55;
          this.leftArmGroup.rotation.z = 0.75;
          this.rightArmGroup.rotation.x = -0.55;
          this.rightArmGroup.rotation.z = -0.75;
          this.leftLegGroup.rotation.x = 0.3;
          this.rightLegGroup.rotation.x = -0.3;
          this.headMesh.rotation.x = 0.15;
        } else if (loop < 1.8) {
          // Throw arms in the air!
          this.leftArmGroup.rotation.x = -2.45;
          this.leftArmGroup.rotation.z = 0.55;
          this.rightArmGroup.rotation.x = -2.45;
          this.rightArmGroup.rotation.z = -0.55;
          this.leftLegGroup.rotation.x = -0.4;
          this.rightLegGroup.rotation.x = 0.4;
          this.headMesh.rotation.x = -0.3;
        } else if (loop < 2.7) {
          // Clap hands
          const clap = Math.sin(t * 14) * 0.25;
          this.leftArmGroup.rotation.x = -1.4 + clap;
          this.leftArmGroup.rotation.z = 0.45;
          this.rightArmGroup.rotation.x = -1.4 + clap;
          this.rightArmGroup.rotation.z = -0.45;
          this.leftLegGroup.rotation.x = Math.sin(t * 7) * 0.45;
          this.rightLegGroup.rotation.x = -Math.sin(t * 7) * 0.45;
          this.headMesh.rotation.x = 0;
        } else {
          // Hip sway & roll
          const sway = Math.sin(t * 9);
          this.leftArmGroup.rotation.x = -0.2;
          this.leftArmGroup.rotation.z = sway * 0.55;
          this.rightArmGroup.rotation.x = -0.2;
          this.rightArmGroup.rotation.z = sway * 0.55;
          this.group.rotation.z = sway * 0.14;
          this.leftLegGroup.rotation.z = -sway * 0.2;
          this.rightLegGroup.rotation.z = -sway * 0.2;
          this.headMesh.rotation.z = -sway * 0.18;
        }
      } else if (this.activeEmote === 'orange_justice') {
        // 3. Orange Justice: fast, frantic arm and hip shuffle
        const ot = t * 11;
        const bounce = Math.abs(Math.sin(ot)) * 0.28;

        this.torsoMesh.position.y = this.BASE_TORSO_Y + bounce;
        this.headMesh.position.y = this.BASE_HEAD_Y + bounce;
        this.leftArmGroup.position.y = this.BASE_ARM_Y + bounce;
        this.rightArmGroup.position.y = this.BASE_ARM_Y + bounce;

        // Frantic swinging arms across body
        this.leftArmGroup.rotation.z = Math.sin(ot) * 0.95;
        this.rightArmGroup.rotation.z = Math.sin(ot) * 0.95;
        this.leftArmGroup.rotation.x = Math.cos(ot) * 0.85;
        this.rightArmGroup.rotation.x = Math.cos(ot) * 0.85;

        // Rapid hip & leg twists
        this.leftLegGroup.rotation.y = Math.sin(ot) * 0.65;
        this.rightLegGroup.rotation.y = Math.sin(ot) * 0.65;
        this.leftLegGroup.rotation.x = Math.cos(ot) * 0.45;
        this.rightLegGroup.rotation.x = -Math.cos(ot) * 0.45;

        this.torsoMesh.rotation.y = Math.sin(ot) * 0.35;
        this.headMesh.rotation.y = -Math.sin(ot) * 0.22;
        this.headMesh.rotation.x = -0.15;
      } else if (this.activeEmote === 'floss') {
        // 4. Floss: Hip swings one way, arms swing opposite around body
        const ft = t * 7.5;
        const hip = Math.sin(ft);

        this.torsoMesh.rotation.z = -hip * 0.35;
        this.leftLegGroup.rotation.z = -hip * 0.25;
        this.rightLegGroup.rotation.z = -hip * 0.25;
        this.leftLegGroup.rotation.y = 0;
        this.rightLegGroup.rotation.y = 0;

        // Both arms swing opposite to hips
        this.leftArmGroup.rotation.z = hip * 0.75;
        this.rightArmGroup.rotation.z = hip * 0.75;
        this.leftArmGroup.rotation.x = Math.cos(ft) * 0.7;
        this.rightArmGroup.rotation.x = -Math.cos(ft) * 0.7;

        this.headMesh.rotation.z = hip * 0.2;
        this.headMesh.rotation.x = 0;
      } else if (this.activeEmote === 'laugh_it_up') {
        // 5. Laugh It Up: Slapping knee, clutching belly, convulsing
        const lt = t * 8.5;
        const laughConvulse = Math.sin(lt * 2) * 0.18;
        const bounce = Math.abs(Math.sin(lt * 2)) * 0.22;

        this.torsoMesh.position.y = this.BASE_TORSO_Y + bounce;
        this.headMesh.position.y = this.BASE_HEAD_Y + bounce;
        this.leftArmGroup.position.y = this.BASE_ARM_Y + bounce;
        this.rightArmGroup.position.y = this.BASE_ARM_Y + bounce;

        // Torso hunched laughing
        this.torsoMesh.rotation.x = 0.38 + laughConvulse;
        this.torsoMesh.rotation.z = Math.sin(lt) * 0.12;

        // Left arm clutching stomach
        this.leftArmGroup.rotation.x = -1.25;
        this.leftArmGroup.rotation.z = -0.45;

        // Right arm slapping knee rhythmically
        this.rightArmGroup.rotation.x = -0.7 + Math.sin(lt) * 0.75;
        this.rightArmGroup.rotation.z = 0.2;

        // Head thrown back then down
        this.headMesh.rotation.x = -0.35 + laughConvulse * 1.5;
        this.headMesh.rotation.z = Math.sin(lt) * 0.15;

        this.leftLegGroup.rotation.x = 0.2;
        this.rightLegGroup.rotation.x = -0.15;
      }
    } else {
      // Idle & AFK animations
      this.afkTimer += delta;
      this.animTime += delta;
      if (this.afkTimer > 1.8) {
        this.isAfk = true;
      }

      // Gentle breathing animation
      const breathFactor = Math.min(this.afkTimer / 1.5, 1.0);
      const breath = Math.sin(this.animTime * 2.8) * 0.045 * breathFactor;
      this.torsoMesh.position.y = THREE.MathUtils.lerp(this.torsoMesh.position.y, this.BASE_TORSO_Y + breath, 8 * delta);
      this.headMesh.position.y = THREE.MathUtils.lerp(this.headMesh.position.y, this.BASE_HEAD_Y + breath * 1.2, 8 * delta);
      this.leftArmGroup.position.y = THREE.MathUtils.lerp(this.leftArmGroup.position.y, this.BASE_ARM_Y + breath * 0.8, 8 * delta);
      this.rightArmGroup.position.y = THREE.MathUtils.lerp(this.rightArmGroup.position.y, this.BASE_ARM_Y + breath * 0.8, 8 * delta);
      this.torsoMesh.rotation.x = THREE.MathUtils.lerp(this.torsoMesh.rotation.x, 0, 10 * delta);
      this.torsoMesh.rotation.y = THREE.MathUtils.lerp(this.torsoMesh.rotation.y, 0, 10 * delta);
      this.torsoMesh.rotation.z = THREE.MathUtils.lerp(this.torsoMesh.rotation.z, 0, 10 * delta);

      let targetHeadPitch = 0;
      let targetHeadYaw = 0;
      let targetHeadRoll = 0;

      let targetLeftArmX = 0;
      let targetRightArmX = 0;
      let targetLeftArmZ = 0.06;
      let targetRightArmZ = -0.06;

      let targetLeftLegX = 0;
      let targetRightLegX = 0;
      let targetLeftLegZ = 0;
      let targetRightLegZ = 0;
      let targetBodyRoll = 0;

      if (this.afkTimer > 1.8) {
        const cycle = (this.afkTimer - 1.8) % 13.0;

        if (cycle < 3.8) {
          // 1. Looking around & gazing up at the tall walls
          targetHeadYaw = Math.sin(cycle * 1.6) * 0.55;
          targetHeadPitch = -0.32 - Math.max(0, Math.sin(cycle * 1.6)) * 0.15;
          targetHeadRoll = Math.sin(cycle * 1.6) * 0.06;

          targetLeftArmZ = 0.08 + Math.sin(cycle * 2.0) * 0.02;
          targetRightArmZ = -0.08 - Math.sin(cycle * 2.0) * 0.02;
        } else if (cycle < 7.2) {
          // 2. Weight shift & hand on hip pose
          targetBodyRoll = -0.025;
          targetLeftLegZ = -0.05;
          targetRightLegZ = 0.03;

          targetRightArmX = -0.65;
          targetRightArmZ = -0.42;
          targetLeftArmX = 0.05;
          targetLeftArmZ = 0.1;

          targetHeadYaw = 0.22;
          targetHeadPitch = 0.04;
          targetHeadRoll = 0.14;
        } else if (cycle < 10.4) {
          // 3. Scratch head / thinking animation
          const scratch = Math.sin(cycle * 9.0) * 0.08;
          targetRightArmX = -2.35 + scratch;
          targetRightArmZ = -0.45;
          targetLeftArmX = 0.08;
          targetLeftArmZ = 0.12;

          targetHeadRoll = -0.16;
          targetHeadYaw = 0.22;
          targetHeadPitch = 0.08;
        } else {
          // 4. Stretch arms & look up
          targetLeftArmX = 0.35;
          targetRightArmX = 0.35;
          targetLeftArmZ = 0.25;
          targetRightArmZ = -0.25;

          targetHeadPitch = -0.32;
          targetHeadYaw = 0;
          targetHeadRoll = 0;
        }
      }

      // Smoothly blend rotations
      this.headMesh.rotation.x = THREE.MathUtils.lerp(this.headMesh.rotation.x, targetHeadPitch, 8 * delta);
      this.headMesh.rotation.y = THREE.MathUtils.lerp(this.headMesh.rotation.y, targetHeadYaw, 8 * delta);
      this.headMesh.rotation.z = THREE.MathUtils.lerp(this.headMesh.rotation.z, targetHeadRoll, 8 * delta);

      this.leftArmGroup.rotation.x = THREE.MathUtils.lerp(this.leftArmGroup.rotation.x, targetLeftArmX, 8 * delta);
      this.rightArmGroup.rotation.x = THREE.MathUtils.lerp(this.rightArmGroup.rotation.x, targetRightArmX, 8 * delta);
      this.leftArmGroup.rotation.z = THREE.MathUtils.lerp(this.leftArmGroup.rotation.z, targetLeftArmZ, 8 * delta);
      this.rightArmGroup.rotation.z = THREE.MathUtils.lerp(this.rightArmGroup.rotation.z, targetRightArmZ, 8 * delta);

      this.leftLegGroup.rotation.x = THREE.MathUtils.lerp(this.leftLegGroup.rotation.x, targetLeftLegX, 8 * delta);
      this.rightLegGroup.rotation.x = THREE.MathUtils.lerp(this.rightLegGroup.rotation.x, targetRightLegX, 8 * delta);
      this.leftLegGroup.rotation.z = THREE.MathUtils.lerp(this.leftLegGroup.rotation.z, targetLeftLegZ, 8 * delta);
      this.rightLegGroup.rotation.z = THREE.MathUtils.lerp(this.rightLegGroup.rotation.z, targetRightLegZ, 8 * delta);

      this.group.rotation.z = THREE.MathUtils.lerp(this.group.rotation.z, targetBodyRoll, 8 * delta);
    }

    // If carrying a brainrot, raise arms high overhead to carry it!
    if (this.carriedBrainrotGroup) {
      this.leftArmGroup.rotation.x = THREE.MathUtils.lerp(this.leftArmGroup.rotation.x, -2.6, 20 * delta);
      this.leftArmGroup.rotation.z = THREE.MathUtils.lerp(this.leftArmGroup.rotation.z, 0.45, 20 * delta);
      this.rightArmGroup.rotation.x = THREE.MathUtils.lerp(this.rightArmGroup.rotation.x, -2.6, 20 * delta);
      this.rightArmGroup.rotation.z = THREE.MathUtils.lerp(this.rightArmGroup.rotation.z, -0.45, 20 * delta);

      // Gentle floating bob & slow spin above player's head
      this.carriedBrainrotGroup.position.y = 8.1 + Math.sin(this.animTime * 1.5) * 0.18;
      this.carriedBrainrotGroup.rotation.y += delta * 1.8;
    }

    // Baseball Bat Combat Handling & Swing Animation Override
    if (this.batGroup) {
      this.batGroup.visible = this.hasBat && !this.carriedBrainrotGroup;
    }

    if (this.hasBat && !this.carriedBrainrotGroup) {
      if (this.isSwingingBat) {
        this.batSwingTimer += delta;
        const t = this.batSwingTimer;
        if (t < 0.12) {
          // Wind up to right shoulder
          const p = t / 0.12;
          this.rightArmGroup.rotation.set(-0.6 * p, 1.4 * p, -0.8 * p);
        } else if (t < 0.32) {
          // Rapid forward power swing
          const p = (t - 0.12) / 0.2;
          this.rightArmGroup.rotation.set(
            THREE.MathUtils.lerp(-0.6, -1.5, p),
            THREE.MathUtils.lerp(1.4, -2.4, p),
            THREE.MathUtils.lerp(-0.8, -0.2, p)
          );
        } else if (t < 0.45) {
          // Recovery
          const p = (t - 0.32) / 0.13;
          this.rightArmGroup.rotation.set(
            THREE.MathUtils.lerp(-1.5, -1.0, p),
            THREE.MathUtils.lerp(-2.4, 0.2, p),
            THREE.MathUtils.lerp(-0.2, -0.4, p)
          );
        } else {
          this.isSwingingBat = false;
          this.batSwingTimer = 0;
        }
      } else if (!this.isSitting && !this.isSliding && !this.activeEmote) {
        // Ready stance holding bat in right hand
        this.rightArmGroup.rotation.x = -1.1;
        this.rightArmGroup.rotation.y = 0.25;
        this.rightArmGroup.rotation.z = -0.4;
      }
    }

    // Update animated face expressions, blinking and gaze
    if (this.animatedFace) {
      this.animatedFace.update(delta, {
        isGrounded: this.isGrounded,
        isMoving: this.isMoving,
        isSprinting: this.isSprinting,
        isAfk: this.isAfk,
        afkCycle: this.afkTimer > 1.8 ? (this.afkTimer - 1.8) % 13.0 : 0,
        emote: this.activeEmote,
      });
    }
  }

  public setCarriedBrainrot(type: BrainrotType | null, name: string = '') {
    if (this.carriedBrainrotGroup) {
      this.group.remove(this.carriedBrainrotGroup);
      this.carriedBrainrotGroup = null;
    }
    this.carriedBrainrotType = type;
    this.carriedBrainrotName = name;

    if (!type) return;

    const holder = new THREE.Group();
    holder.position.set(0, 8.1, 0);

    let nodes: { mainGroup: THREE.Group } | null = null;
    if (type === 'lucky_block') nodes = buildLuckyBlockModel('default');
    else if (type === 'lucky_block_mythic') nodes = buildLuckyBlockModel('mythic');
    else if (type === 'lucky_block_secret') nodes = buildLuckyBlockModel('secret');
    else if (type === 'lucky_block_eternal') nodes = buildLuckyBlockModel('eternal');
    else if (type === 'lucky_block_admin') nodes = buildLuckyBlockModel('admin');
    else if (type === 'gigalitraktros_spidodobos') nodes = buildGigalitraktrosSpidodobosModel();
    else if (type === 'tim_chesse') nodes = buildTimChesseModel();
    else if (type === 'noobinini_pizzanini') nodes = buildNoobininiPizzaniniModel();
    else if (type === 'fluriflura') nodes = buildFlurifluraModel();
    else if (type === 'talpa_di_fero') nodes = buildTalpaDiFeroModel();
    else if (type === 'svinina_bombardino') nodes = buildSvininaBombardinoModel();
    else if (type === 'liri_liri_larila') nodes = buildLiriliLarilaModel();
    else if (type === 'pipi_kiw') nodes = buildPipiKiwModel();
    else if (type === 'boneca_ambalabu') nodes = buildBonecaAmbalabuModel();
    else if (type === 'capuchino_asasino') nodes = buildCapuchinoAssassinoModel();
    else if (type === 'ballerina_capuchina') nodes = buildBallerinaCapuchinaModel();
    else if (type === 'mastodontico_telepidione') nodes = buildMastodonticoTelepiedoneModel();
    else if (type === 'agarrini_la_palini') nodes = buildAgarriniLaPaliniModel();
    else if (type === 'le_abrancinni_patatas') nodes = buildLeAbrancinniPatatasModel();
    else if (type === 'la_esok_sekolah') nodes = buildLaEsokSekolahModel();
    else if (type === 'tralalero_tralala') nodes = buildTralaleroTralalaModel();
    else if (type === 'cocofanto_elefanto') nodes = buildCocofantoElefantoModel();
    else if (type === 'la_vaca_saturno') nodes = buildLaVacaSaturnoModel();
    else if (type === 'fishini_mechinini') nodes = buildFishiniMechininiModel();
    else if (type === 'coconut') nodes = buildCoconutModel();
    else if (type === 'tirilikalika_tirilikalika') nodes = buildTirilikalikaModel();
    else if (type === 'rhino_tosterino') nodes = buildRhinoTosterinoModel();
    else if (type === 'frigo_camelo') nodes = buildFrigoCameloModel();
    else if (type === 'antonioo') nodes = buildAntoniooModel();
    else if (type === 'garbagzilla') nodes = buildGarbagzillaModel(true);
    else if (type === 'canneloni_dragoni') nodes = buildCanneloniDragoniModel();
    else if (type === 'sunculus_ferris') nodes = buildSunculusFerrisModel();
    else if (type === 'diggoblock') nodes = buildDiggoBlockModel();
    else if (type === 'tractoro_dinosauro') nodes = buildTractoroDinosauroModel();
    else if (type === 'la_superior_combinacion') nodes = buildLaSuperiorCombinacionModel();
    else if (type === 'job_job_job_sahur') nodes = buildJobJobJobSahurModel();
    else if (type === 'orcalero_orcala') nodes = buildOrcaleroOrcalaModel();
    else if (type === 'tiramisubmarini') nodes = buildTiramisubmariniModel();
    else if (type === 'bearini_guardini') nodes = buildBeariniGuardiniModel();
    else if (type === 'hot_hotspot') nodes = buildHotHotspotModel();
    else if (type === 'los_gigalitraktros') nodes = buildLosGigalitraktrosModel();
    else if (type === 'los_tractoritos') nodes = buildLosTractoritosModel();
    else if (type === 'il_chancle_di_mama') nodes = buildIlChancleDiMamaModel();
    else if (type === 'las_vacas_saturno_saturnitas') nodes = buildLasVacasSaturnoSaturnitasModel();
    else if (type === 'blabla_car') nodes = buildBlablaCarModel(true);
    else if (type === 'la_correa_di_papa') nodes = buildLaCorreaDiPapaModel(true);
    else if (type === 'rodelo_dona') nodes = buildRodeloDonaModel(true);
    else if (type === 'el_castigo_combinacion') nodes = buildElCastigoCombinacionModel(true);
    else if (type === 'toc_toc_sahur') nodes = buildTocTocSahurModel(true);
    else if (type === 'din_gori_gorgoni') nodes = buildDinGoriGorgoniModel(true);
    else if (type === 'timer_octopusi') nodes = buildTimerOctopusiModel(true);
    else if (type === 'super_cannone') nodes = buildSuperCannoneModel(true);

    if (nodes) {
      nodes.mainGroup.scale.set(0.65, 0.65, 0.65);
      holder.add(nodes.mainGroup);
    } else {
      const cubeMat = new THREE.MeshLambertMaterial({ color: 0xfacc15 });
      const cube = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.2, 1.2), cubeMat);
      holder.add(cube);
    }

    // Overhead tag: "LLEVANDO A TU BASE"
    const canvas = document.createElement('canvas');
    canvas.width = 384;
    canvas.height = 96;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = 'rgba(239, 68, 68, 0.95)';
      ctx.roundRect(8, 8, 368, 80, 20);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 32px "Arial Black", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`🎒 ${name.toUpperCase()}`, 192, 48);
    }
    const tex = new THREE.CanvasTexture(canvas);
    const tagMat = new THREE.SpriteMaterial({ map: tex, depthTest: false, depthWrite: false });
    const tagSprite = new THREE.Sprite(tagMat);
    tagSprite.scale.set(3.2, 0.8, 1);
    tagSprite.position.set(0, 2.5, 0);
    holder.add(tagSprite);

    this.carriedBrainrotGroup = holder;
    this.group.add(holder);
  }

  public dispose() {
    if (this.animatedFace) {
      this.animatedFace.dispose();
    }
  }
}
