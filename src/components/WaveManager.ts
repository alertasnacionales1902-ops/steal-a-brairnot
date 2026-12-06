import * as THREE from 'three';
import { soundManager } from './AudioEffects';
import { BrainrotEntity, WaveMutationType } from './BrainrotEntity';

export interface WaveInstance {
  group: THREE.Group;
  type: WaveMutationType;
  speed: number;
  z: number;
  hitBrainrotIds: Set<string>;
  foamParticles: THREE.Points;
  crestMesh: THREE.Mesh;
}

export class WaveManager {
  public group: THREE.Group;
  private waves: WaveInstance[] = [];
  private scene: THREE.Scene;

  // Auto Wave Event Cycle (Disabled by default so waves ONLY run when triggered by player/admin!)
  public autoCycleEnabled: boolean = false;
  public cycleInterval: number = 300.0;
  public eventDuration: number = 60.0;
  public timeUntilNextEvent: number = 300.0;
  public currentEventRemaining: number = 0; // > 0 only when wave event is actively running
  private spawnIntervalTimer: number = 0;
  private readonly WAVE_SPAWN_CADENCE: number = 16.0; // A wave every 16s during the event

  // Road geometry boundaries for original arena (380m length)
  public readonly WAVE_WIDTH = 18.0;
  public readonly WAVE_HEIGHT = 34.0;
  public readonly WAVE_START_Z = -165.0;
  public readonly WAVE_END_Z = 165.0;
  public readonly WAVE_SPEED = 26.0;

  public onWaveEventStarted?: (durationSec: number) => void;
  public onWaveEventStopped?: () => void;
  public onWaveSpawned?: (waveType: WaveMutationType) => void;
  public onBrainrotMutated?: (brainrotName: string, mutationType: WaveMutationType, boostPercent: number) => void;

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.scene.add(this.group);
  }

  public isWaveEventActive(): boolean {
    return this.currentEventRemaining > 0;
  }

  public getEventTimeRemaining(): number {
    return Math.max(0, this.currentEventRemaining);
  }

  public getTimeUntilNextEvent(): number {
    return Math.max(0, this.timeUntilNextEvent);
  }

  // Trigger an event for a custom duration (in minutes or seconds)
  public startWaveEvent(durationSeconds: number = 60.0) {
    this.currentEventRemaining = durationSeconds;
    this.spawnIntervalTimer = 0; // Spawn first wave immediately
    this.spawnWave();
    soundManager.playCelebration();
    this.onWaveEventStarted?.(durationSeconds);
  }

  // Stop wave event immediately (User request: "pongo 1 minuto y aparecen infinitamente. arreglalo")
  public stopWaveEvent() {
    this.currentEventRemaining = 0;
    this.spawnIntervalTimer = 0;
    for (let i = this.waves.length - 1; i >= 0; i--) {
      this.disposeWave(this.waves[i]);
      this.waves.splice(i, 1);
    }
    this.onWaveEventStopped?.();
  }

  // Admin instant spawn of a single wave
  public spawnWave(type?: WaveMutationType): WaveInstance {
    const selectedType: WaveMutationType =
      type || (Math.random() < 0.5 ? 'normal' : Math.random() < 0.65 ? 'zombie' : 'galactica');

    const wave = this.createWaveMesh(selectedType);
    this.waves.push(wave);
    this.group.add(wave.group);

    soundManager.playRareSpawnChime();
    this.onWaveSpawned?.(selectedType);
    return wave;
  }

  private createWaveMesh(type: WaveMutationType): WaveInstance {
    const waveGroup = new THREE.Group();
    waveGroup.position.set(0, 0, this.WAVE_START_Z);

    const w = this.WAVE_WIDTH;
    const h = this.WAVE_HEIGHT;

    // Palette per wave type:
    // Normal: Ocean blue water + white foam
    // Zombie: Toxic radioactive green + lime bubbling foam
    // Galactica: Deep stellar cosmic violet + cyan celestial dust
    let baseColor = 0x0284c7;
    let crestColor = 0x38bdf8;
    let foamColor = 0xe0f2fe;
    let particleColor = 0x67e8f9;

    if (type === 'zombie') {
      baseColor = 0x15803d;
      crestColor = 0x22c55e;
      foamColor = 0x86efac;
      particleColor = 0x4ade80;
    } else if (type === 'galactica') {
      baseColor = 0x581c87;
      crestColor = 0x9333ea;
      foamColor = 0xc084fc;
      particleColor = 0x38bdf8;
    }

    // 1. Curved Tsunami Wave Body (Curling arc geometry)
    // We create a smooth parametric cylinder segment or extruded curve that curls forward at top
    const waveShape = new THREE.Shape();
    waveShape.moveTo(-w / 2, 0);
    waveShape.lineTo(w / 2, 0);
    waveShape.lineTo(w / 2, h * 0.7);
    waveShape.quadraticCurveTo(w / 2, h * 1.05, (w / 2) - 0.5, h);
    waveShape.lineTo((-w / 2) + 0.5, h);
    waveShape.quadraticCurveTo(-w / 2, h * 1.05, -w / 2, h * 0.7);
    waveShape.closePath();

    // Wave Depth (thick water surge: 6m thick base, tapering forward)
    const waveGeo = new THREE.BoxGeometry(w, h, 6.0);
    // Displace vertices to create curling forward wave face
    const posAttr = waveGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const y = posAttr.getY(i);
      const z = posAttr.getZ(i);
      // Curl forward at top (+Z is forward down the conveyor!)
      const normY = (y + h / 2) / h;
      if (normY > 0.4) {
        const curl = Math.pow(normY - 0.4, 2.2) * 5.5;
        posAttr.setZ(i, z + curl);
      }
    }
    waveGeo.computeVertexNormals();

    const waveMat = new THREE.MeshLambertMaterial({
      color: baseColor,
      transparent: true,
      opacity: 0.88,
      side: THREE.DoubleSide,
    });
    const waveMesh = new THREE.Mesh(waveGeo, waveMat);
    waveMesh.position.set(0, h / 2, 0);
    waveMesh.castShadow = true;
    waveGroup.add(waveMesh);

    // 2. Foaming White Wave Crest (Curling lip of the wave)
    const crestGeo = new THREE.BoxGeometry(w + 0.4, 2.8, 4.2);
    const crestMat = new THREE.MeshLambertMaterial({
      color: crestColor,
      transparent: true,
      opacity: 0.95,
    });
    const crestMesh = new THREE.Mesh(crestGeo, crestMat);
    crestMesh.position.set(0, h - 0.5, 2.2);
    waveGroup.add(crestMesh);

    // 3. Frothy Water Spray / Bubbles / Magic Sparkles Particles
    const pCount = 96;
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * (w + 2); // Spread across wave width
      pPos[i * 3 + 1] = Math.random() * (h + 2);     // Vertical spray
      pPos[i * 3 + 2] = (Math.random() - 0.2) * 6;  // Forward spray
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      color: particleColor,
      size: 0.75,
      transparent: true,
      opacity: 0.85,
    });
    const foamParticles = new THREE.Points(pGeo, pMat);
    waveGroup.add(foamParticles);

    // 4. Base Water Surge / Splashing skirts along bottom of red path
    const surgeGeo = new THREE.BoxGeometry(w + 1.2, 1.2, 8.5);
    const surgeMat = new THREE.MeshLambertMaterial({
      color: foamColor,
      transparent: true,
      opacity: 0.75,
    });
    const surgeMesh = new THREE.Mesh(surgeGeo, surgeMat);
    surgeMesh.position.set(0, 0.6, 1.5);
    waveGroup.add(surgeMesh);

    return {
      group: waveGroup,
      type,
      speed: this.WAVE_SPEED,
      z: this.WAVE_START_Z,
      hitBrainrotIds: new Set<string>(),
      foamParticles,
      crestMesh,
    };
  }

  public update(delta: number, activeBrainrots: BrainrotEntity[]) {
    // 1. Auto Event Countdown & Trigger
    if (this.currentEventRemaining > 0) {
      this.currentEventRemaining = Math.max(0, this.currentEventRemaining - delta);
      if (this.currentEventRemaining <= 0) {
        this.currentEventRemaining = 0;
        this.spawnIntervalTimer = 0;
        this.onWaveEventStopped?.();
      } else {
        this.spawnIntervalTimer += delta;
        if (this.spawnIntervalTimer >= this.WAVE_SPAWN_CADENCE) {
          this.spawnIntervalTimer = 0;
          this.spawnWave();
        }
      }
    } else if (this.autoCycleEnabled) {
      this.timeUntilNextEvent -= delta;
      if (this.timeUntilNextEvent <= 0) {
        this.timeUntilNextEvent = this.cycleInterval;
        this.startWaveEvent(this.eventDuration);
      }
    }

    // 2. Update active waves
    for (let i = this.waves.length - 1; i >= 0; i--) {
      const wave = this.waves[i];
      wave.z += wave.speed * delta;
      wave.group.position.z = wave.z;

      // Animate foam & crest ripples
      const t = performance.now() * 0.005;
      wave.crestMesh.position.y = this.WAVE_HEIGHT - 0.5 + Math.sin(t * 4) * 0.4;
      wave.foamParticles.rotation.y += delta * 1.5;

      // 3. Collision with Brainrots along the red strip
      // Wave bounding depth: spans wave.z - 4.5 to wave.z + 4.5
      const waveFront = wave.z + 4.5;
      const waveBack = wave.z - 4.5;

      for (const br of activeBrainrots) {
        if (br.isCollected) continue;
        const brZ = br.position.z;
        const brX = br.position.x;

        // Must be on/near red path (|x| <= 8.5) and within wave collision window
        if (Math.abs(brX) <= 8.5 && brZ >= waveBack && brZ <= waveFront) {
          const brKey = br.entityId;
          if (!wave.hitBrainrotIds.has(brKey)) {
            wave.hitBrainrotIds.add(brKey);

            // Only 1 in 4 (~25% chance) brainrots get mutated when hit by a wave!
            const roll = Math.random();
            if (roll < 0.25 && !br.mutation) {
              const boost = wave.type === 'normal' ? 5 : wave.type === 'zombie' ? 7.4 : 8.2;
              br.applyWaveMutation(wave.type);
              soundManager.playCelebration();
              this.onBrainrotMutated?.(br.data.name, wave.type, boost);
            }
          }
        }
      }

      // 4. Check if reached the end of the red strip
      if (wave.z >= this.WAVE_END_Z) {
        this.disposeWave(wave);
        this.waves.splice(i, 1);
      }
    }
  }

  private disposeWave(wave: WaveInstance) {
    if (wave.group.parent) {
      wave.group.parent.remove(wave.group);
    }
    wave.group.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry?.dispose();
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          obj.material?.dispose();
        }
      }
    });
  }

  public dispose() {
    for (const w of this.waves) {
      this.disposeWave(w);
    }
    this.waves = [];
    if (this.group.parent) {
      this.group.parent.remove(this.group);
    }
  }
}
