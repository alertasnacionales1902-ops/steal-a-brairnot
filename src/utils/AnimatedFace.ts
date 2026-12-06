import * as THREE from 'three';

export type FaceExpression =
  | 'idle'
  | 'sprint'
  | 'jump'
  | 'afk_look'
  | 'afk_think'
  | 'afk_stretch'
  | 'emote_take_l'
  | 'emote_default_dance'
  | 'emote_orange_justice'
  | 'emote_floss'
  | 'emote_laugh';

export class AnimatedFace {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  public texture: THREE.CanvasTexture;

  private blinkTimer: number = 0;
  private nextBlinkTime: number = 2.8;
  private isBlinking: boolean = false;
  private blinkProgress: number = 0; // 0 = open, 1 = fully shut

  // Pupil / gaze offsets (-1 to 1)
  private gazeX: number = 0;
  private gazeY: number = 0;
  private targetGazeX: number = 0;
  private targetGazeY: number = 0;

  private currentExpression: FaceExpression = 'idle';
  private skinTone: string = '#facc15';

  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.width = 256;
    this.canvas.height = 256;
    this.ctx = this.canvas.getContext('2d')!;

    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.generateMipmaps = true;
    this.texture.minFilter = THREE.LinearMipmapLinearFilter;
    this.texture.magFilter = THREE.LinearFilter;

    this.render();
  }

  public update(
    delta: number,
    state: {
      isGrounded: boolean;
      isMoving: boolean;
      isSprinting: boolean;
      isAfk: boolean;
      afkCycle?: number;
      emote?: string | null;
    }
  ) {
    let expression: FaceExpression = 'idle';

    if (state.emote) {
      if (state.emote === 'take_the_l') {
        expression = 'emote_take_l';
        this.targetGazeX = 0.2;
        this.targetGazeY = -0.2;
      } else if (state.emote === 'default_dance') {
        expression = 'emote_default_dance';
        this.targetGazeX = 0;
        this.targetGazeY = 0;
      } else if (state.emote === 'orange_justice') {
        expression = 'emote_orange_justice';
        this.targetGazeX = Math.sin(Date.now() * 0.008) * 0.5;
        this.targetGazeY = -0.1;
      } else if (state.emote === 'floss') {
        expression = 'emote_floss';
        this.targetGazeX = Math.sin(Date.now() * 0.006) * 0.6;
        this.targetGazeY = 0;
      } else if (state.emote === 'laugh_it_up') {
        expression = 'emote_laugh';
        this.targetGazeX = 0;
        this.targetGazeY = 0.3;
      }
    } else if (!state.isGrounded) {
      expression = 'jump';
      this.targetGazeX = 0;
      this.targetGazeY = -0.6; // look up
    } else if (state.isSprinting && state.isMoving) {
      expression = 'sprint';
      this.targetGazeX = 0;
      this.targetGazeY = 0.1;
    } else if (state.isMoving) {
      expression = 'idle';
      this.targetGazeX = 0;
      this.targetGazeY = 0;
    } else if (state.isAfk) {
      const cycle = state.afkCycle ?? 0;
      if (cycle < 3.8) {
        expression = 'afk_look';
        this.targetGazeX = Math.sin(cycle * 1.8) * 0.75;
        this.targetGazeY = -0.4;
      } else if (cycle < 7.2) {
        expression = 'idle';
        this.targetGazeX = 0.35;
        this.targetGazeY = 0;
      } else if (cycle < 10.4) {
        expression = 'afk_think';
        this.targetGazeX = 0.55;
        this.targetGazeY = -0.5;
      } else {
        expression = 'afk_stretch';
        this.targetGazeX = 0;
        this.targetGazeY = 0;
      }
    } else {
      expression = 'idle';
      this.targetGazeX = 0;
      this.targetGazeY = 0;
    }

    this.currentExpression = expression;

    // Smooth gaze transition
    this.gazeX += (this.targetGazeX - this.gazeX) * Math.min(delta * 10, 1);
    this.gazeY += (this.targetGazeY - this.gazeY) * Math.min(delta * 10, 1);

    // Blinking logic
    this.blinkTimer += delta;
    if (!this.isBlinking && this.blinkTimer >= this.nextBlinkTime) {
      this.isBlinking = true;
      this.blinkProgress = 0;
      this.blinkTimer = 0;
      this.nextBlinkTime = 2.5 + Math.random() * 3.5;
    }

    if (this.isBlinking) {
      this.blinkProgress += delta * 12; // fast blink ~ 0.15s
      if (this.blinkProgress >= 1) {
        this.isBlinking = false;
        this.blinkProgress = 0;
      }
    }

    this.render();
    this.texture.needsUpdate = true;
  }

  public setSkinTone(color: string) {
    this.skinTone = color;
    this.render();
    this.texture.needsUpdate = true;
  }

  private render() {
    const ctx = this.ctx;
    const w = 256;
    const h = 256;

    // Head Skin Tone
    ctx.fillStyle = this.skinTone || '#facc15';
    ctx.fillRect(0, 0, w, h);

    const isBlinkClosed = this.isBlinking && this.blinkProgress > 0.3 && this.blinkProgress < 0.7;
    const blinkScale = this.isBlinking ? 1 - Math.sin(this.blinkProgress * Math.PI) * 0.9 : 1;

    ctx.save();

    // 1. EYES
    if (this.currentExpression === 'afk_stretch' || this.currentExpression === 'emote_laugh') {
      // Happy closed eye curves / laughing squint
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';

      // Left Eye
      ctx.beginPath();
      ctx.arc(77, 105, 18, Math.PI, 0, false);
      ctx.stroke();

      // Right Eye
      ctx.beginPath();
      ctx.arc(179, 105, 18, Math.PI, 0, false);
      ctx.stroke();

      if (this.currentExpression === 'emote_laugh') {
        // Laugh tears on cheeks
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(52, 114, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(204, 114, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (this.currentExpression === 'emote_take_l') {
      // Winking left eye, wide open right eye
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';

      // Left eye wink
      ctx.beginPath();
      ctx.arc(77, 106, 16, 0.1 * Math.PI, 0.9 * Math.PI, false);
      ctx.stroke();

      // Right eye wide
      ctx.fillStyle = '#18181b';
      ctx.beginPath();
      ctx.roundRect(167, 80, 24, 42, 11);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(177, 92, 4.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (isBlinkClosed) {
      // Closed blink line - -
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';

      ctx.beginPath();
      ctx.moveTo(65, 105);
      ctx.lineTo(89, 105);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(167, 105);
      ctx.lineTo(191, 105);
      ctx.stroke();
    } else {
      // Normal / Expressive Eyes
      const eyeW = 24;
      const eyeH = Math.max(8, 42 * blinkScale);
      const pupilShiftX = this.gazeX * 5;
      const pupilShiftY = this.gazeY * 6;

      ctx.fillStyle = '#18181b';

      // Left Eye pill
      ctx.save();
      ctx.translate(77 + pupilShiftX, 101 + pupilShiftY);
      ctx.scale(1, blinkScale);
      ctx.beginPath();
      ctx.roundRect(-eyeW / 2, -21, eyeW, 42, 11);
      ctx.fill();

      // Shiny cute eye highlight
      if (blinkScale > 0.7) {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(-2, -10, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Right Eye pill
      ctx.save();
      ctx.translate(179 + pupilShiftX, 101 + pupilShiftY);
      ctx.scale(1, blinkScale);
      ctx.fillStyle = '#18181b';
      ctx.beginPath();
      ctx.roundRect(-eyeW / 2, -21, eyeW, 42, 11);
      ctx.fill();

      // Shiny cute eye highlight
      if (blinkScale > 0.7) {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(-2, -10, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 2. EYEBROWS (for special expressions)
    if (this.currentExpression === 'sprint') {
      // Determined / excited eyebrows angled down toward center
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';

      ctx.beginPath();
      ctx.moveTo(56, 70);
      ctx.lineTo(96, 76);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(200, 70);
      ctx.lineTo(160, 76);
      ctx.stroke();
    } else if (this.currentExpression === 'jump') {
      // Raised surprised eyebrows ^ ^
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';

      ctx.beginPath();
      ctx.moveTo(60, 70);
      ctx.lineTo(94, 66);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(196, 70);
      ctx.lineTo(162, 66);
      ctx.stroke();
    } else if (this.currentExpression === 'afk_think') {
      // One brow raised high, one low (puzzled / curious)
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';

      // Left brow normal/low
      ctx.beginPath();
      ctx.moveTo(60, 75);
      ctx.lineTo(94, 76);
      ctx.stroke();

      // Right brow arched up high
      ctx.beginPath();
      ctx.moveTo(160, 64);
      ctx.quadraticCurveTo(178, 54, 198, 66);
      ctx.stroke();
    }

    // 3. MOUTH
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';

    if (this.currentExpression === 'jump') {
      // Surprised / excited open mouth :O
      ctx.fillStyle = '#18181b';
      ctx.beginPath();
      ctx.ellipse(128, 168, 20, 26, 0, 0, Math.PI * 2);
      ctx.fill();

      // Inner mouth tongue hint
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.ellipse(128, 180, 13, 10, 0, 0, Math.PI);
      ctx.fill();
    } else if (this.currentExpression === 'emote_take_l') {
      // Smug mouth with tongue sticking out :P
      ctx.beginPath();
      ctx.moveTo(96, 162);
      ctx.quadraticCurveTo(128, 172, 160, 156);
      ctx.stroke();

      // Cheeky pink tongue
      ctx.fillStyle = '#fb7185';
      ctx.beginPath();
      ctx.ellipse(138, 176, 12, 16, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 3;
      ctx.stroke();
    } else if (this.currentExpression === 'emote_laugh') {
      // Uncontrollable wide open laughing mouth
      ctx.fillStyle = '#18181b';
      ctx.beginPath();
      ctx.arc(128, 150, 52, 0.1 * Math.PI, 0.9 * Math.PI, false);
      ctx.closePath();
      ctx.fill();

      // Top teeth
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(100, 156, 56, 10, 3);
      ctx.fill();

      // Tongue
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.ellipse(128, 188, 22, 12, 0, 0, Math.PI);
      ctx.fill();
    } else if (this.currentExpression === 'sprint' || this.currentExpression === 'emote_default_dance' || this.currentExpression === 'emote_orange_justice') {
      // Big open grin :D
      ctx.fillStyle = '#18181b';
      ctx.beginPath();
      ctx.arc(128, 142, 48, 0.15 * Math.PI, 0.85 * Math.PI, false);
      ctx.closePath();
      ctx.fill();

      // White teeth bar
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(100, 150, 56, 12, 4);
      ctx.fill();
    } else if (this.currentExpression === 'emote_floss') {
      // Confident smirk
      ctx.beginPath();
      ctx.moveTo(104, 170);
      ctx.quadraticCurveTo(136, 176, 158, 154);
      ctx.stroke();
    } else if (this.currentExpression === 'afk_think') {
      // Smirk / slanted quizzical mouth
      ctx.beginPath();
      ctx.moveTo(108, 172);
      ctx.quadraticCurveTo(134, 178, 156, 162);
      ctx.stroke();
    } else if (this.currentExpression === 'afk_stretch') {
      // Gentle calm smile
      ctx.beginPath();
      ctx.arc(128, 136, 42, 0.25 * Math.PI, 0.75 * Math.PI, false);
      ctx.stroke();
    } else {
      // Classic Roblox wide friendly smile
      ctx.beginPath();
      ctx.arc(128, 120, 60, 0.25 * Math.PI, 0.75 * Math.PI, false);
      ctx.stroke();
    }

    ctx.restore();
  }

  public dispose() {
    this.texture.dispose();
  }
}
