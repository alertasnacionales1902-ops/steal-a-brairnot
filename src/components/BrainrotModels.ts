import * as THREE from 'three';

export interface BrainrotModelNodes {
  mainGroup: THREE.Group;
  // Specific animatable parts:
  head?: THREE.Group;
  jaw?: THREE.Group;
  propeller?: THREE.Group;
  legL?: THREE.Group;
  legR?: THREE.Group;
  wheelGroup?: THREE.Group;
  truckWheels?: THREE.Mesh[];
  auraSphere?: THREE.Mesh;
  wingL?: THREE.Group;
  wingR?: THREE.Group;
  armL?: THREE.Group;
  armR?: THREE.Group;
  saturnRing?: THREE.Mesh;
  trunk?: THREE.Group;
  earL?: THREE.Group;
  earR?: THREE.Group;
  tailFin?: THREE.Group;
  legFL?: THREE.Group;
  legFR?: THREE.Group;
  legBL?: THREE.Group;
  legBR?: THREE.Group;
  truckGroup?: THREE.Group;
  robotGroup?: THREE.Group;
  auraParticles?: THREE.Points | THREE.Group;
  spiderLegs?: THREE.Group[];
  backContainer?: THREE.Group;
  chassisGroup?: THREE.Group;
  yellowEyes?: (THREE.Mesh | THREE.Group)[];
  jetFlame?: THREE.Mesh | THREE.Group;
  robotLimbsGroup?: THREE.Group;
  horseGroup?: THREE.Group;
  cowboyGroup?: THREE.Group;
  revolverGroup?: THREE.Group;
  horseLegFL?: THREE.Group;
  horseLegFR?: THREE.Group;
  horseLegBL?: THREE.Group;
  horseLegBR?: THREE.Group;
  horseHead?: THREE.Group;
  horseTail?: THREE.Group;
  capeGroup?: THREE.Group;
  wreckingBallFront?: THREE.Group;
  wreckingBallBack?: THREE.Group;
  dragonHeadL?: THREE.Group;
  dragonHeadR?: THREE.Group;
  dragonHeadC?: THREE.Group;
  fireEmitters?: THREE.Group[];
  leafCrown?: THREE.Group;
  eyesGroup?: THREE.Group;
  saturnRing2?: THREE.Mesh | THREE.Group;
  cow1?: THREE.Group;
  cow2?: THREE.Group;
  isBouncingChancla?: boolean;
  blablaMouth?: THREE.Group;
  blablaEyes?: THREE.Group;
  blablaEyeL?: THREE.Group;
  blablaEyeR?: THREE.Group;
  blablaBubble?: THREE.Group | THREE.Sprite;
  blablaWheels?: THREE.Mesh[];
  isBlablaCar?: boolean;
  correaTail?: THREE.Group;
  correaEyes?: THREE.Group;
  donutMesh?: THREE.Mesh | THREE.Group;
  castigoChancla?: THREE.Group;
  castigoCorrea?: THREE.Group;
  doorPanel?: THREE.Group;
  doorFaceHappy?: THREE.Group;
  doorFaceAngry?: THREE.Group;
  doorKnocker?: THREE.Group;
  dinGoriFlashL?: THREE.Group;
  dinGoriFlashR?: THREE.Group;
  dinGoriRocketL?: THREE.Group;
  dinGoriRocketR?: THREE.Group;
  octoTentacles?: THREE.Group[];
  clockHourHand?: THREE.Group;
  clockMinuteHand?: THREE.Group;
  clockSecondHand?: THREE.Group;
  clockGears?: THREE.Mesh[];
  bellHammer?: THREE.Group;
  scHeads?: THREE.Group[];
  scLegs?: THREE.Group[];
  scWheels?: THREE.Group[];
  scCartGroup?: THREE.Group;
  scFlashes?: THREE.Group[];
  scBombs?: THREE.Group[];
  gzBeacons?: THREE.Mesh[];
  gzTorso?: THREE.Group;
  jzJetGroup?: THREE.Group;
}

export type LuckyBlockTheme = 'default' | 'mythic' | 'secret' | 'eternal' | 'admin';

// ----------------------------------------------------
// Helper to draw cute cartoon face on Lucky Block
// ----------------------------------------------------
function createLuckyBlockFaceTexture(theme: LuckyBlockTheme = 'default'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  let bg = '#ef4444';
  let innerBg = '#ffffff';
  let border = '#000000';
  let eyeBg = '#000000';
  let eyeFg = '#ffffff';
  let mouthColor = '#ef4444';

  if (theme === 'mythic') {
    bg = '#ea580c';
    innerBg = '#ffedd5';
    border = '#9a3412';
    eyeBg = '#7c2d12';
    eyeFg = '#fef08a';
    mouthColor = '#c2410c';
  } else if (theme === 'secret') {
    bg = '#7c3aed';
    innerBg = '#f3e8ff';
    border = '#4c1d95';
    eyeBg = '#2e1065';
    eyeFg = '#e9d5ff';
    mouthColor = '#6d28d9';
  } else if (theme === 'eternal') {
    bg = '#0891b2';
    innerBg = '#ecfeff';
    border = '#164e63';
    eyeBg = '#083344';
    eyeFg = '#67e8f9';
    mouthColor = '#0e7490';
  } else if (theme === 'admin') {
    bg = '#18181b';
    innerBg = '#27272a';
    border = '#dc2626';
    eyeBg = '#7f1d1d';
    eyeFg = '#fbbf24';
    mouthColor = '#ef4444';
  }

  // Background
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 256);

  // White inner face frame
  ctx.fillStyle = innerBg;
  ctx.fillRect(24, 40, 208, 176);

  // Border for face frame
  ctx.strokeStyle = border;
  ctx.lineWidth = 10;
  ctx.strokeRect(24, 40, 208, 176);

  // Left Eye: [?]
  ctx.fillStyle = eyeBg;
  ctx.fillRect(48, 64, 52, 60);
  ctx.fillStyle = eyeFg;
  ctx.font = '900 48px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(theme === 'admin' ? '👑' : '?', 74, 110);

  // Right Eye: [?]
  ctx.fillStyle = eyeBg;
  ctx.fillRect(156, 64, 52, 60);
  ctx.fillStyle = eyeFg;
  ctx.fillText(theme === 'admin' ? '👑' : '?', 182, 110);

  // Cute 'w' mouth
  ctx.strokeStyle = mouthColor;
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  // Left curve of 'w'
  ctx.arc(104, 150, 22, 0.1 * Math.PI, 0.9 * Math.PI, false);
  // Right curve of 'w'
  ctx.arc(148, 150, 22, 0.1 * Math.PI, 0.9 * Math.PI, false);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.minFilter = THREE.LinearFilter;
  return tex;
}

function createLuckyBlockTopTexture(theme: LuckyBlockTheme = 'default'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  let bg = '#ef4444';
  let fg = '#ffffff';
  let symbol = '?';
  let subText = '';

  if (theme === 'mythic') {
    bg = '#ea580c';
    fg = '#fef08a';
    symbol = '?';
    subText = 'MYTHIC';
  } else if (theme === 'secret') {
    bg = '#7c3aed';
    fg = '#e9d5ff';
    symbol = '?';
    subText = 'SECRET';
  } else if (theme === 'eternal') {
    bg = '#0891b2';
    fg = '#67e8f9';
    symbol = '?';
    subText = '0.000000001%';
  } else if (theme === 'admin') {
    bg = '#18181b';
    fg = '#f59e0b';
    symbol = '👑';
    subText = 'ADMIN';
  }

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 256);

  // Bold question mark or crown
  ctx.fillStyle = fg;
  ctx.font = theme === 'admin' ? '900 120px "Arial Black", sans-serif' : '900 160px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(symbol, 128, subText ? 110 : 130);

  if (subText) {
    ctx.font = '900 24px "Arial Black", sans-serif';
    ctx.fillStyle = theme === 'admin' ? '#ef4444' : '#ffffff';
    ctx.fillText(subText, 128, 205);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.minFilter = THREE.LinearFilter;
  return tex;
}

// ====================================================
// 1. LUCKY BLOCK (Image 1)
// Red block with white wings, cute ?w? face, question mark on top
// Supports variants: default, mythic, secret, eternal, admin
// ====================================================
export function buildLuckyBlockModel(theme: LuckyBlockTheme = 'default'): BrainrotModelNodes {
  const group = new THREE.Group();

  let cubeColor = 0xef4444;
  let wingColor = 0xffffff;
  let auraColor = 0xfde047;

  if (theme === 'mythic') {
    cubeColor = 0xea580c;
    wingColor = 0xfbbf24;
    auraColor = 0xf97316;
  } else if (theme === 'secret') {
    cubeColor = 0x7c3aed;
    wingColor = 0xc084fc;
    auraColor = 0xa855f7;
  } else if (theme === 'eternal') {
    cubeColor = 0x0891b2;
    wingColor = 0x67e8f9;
    auraColor = 0x22d3ee;
  } else if (theme === 'admin') {
    cubeColor = 0x18181b;
    wingColor = 0xb91c1c;
    auraColor = 0xef4444;
  }

  const baseMat = new THREE.MeshLambertMaterial({ color: cubeColor });
  const faceMat = new THREE.MeshLambertMaterial({ map: createLuckyBlockFaceTexture(theme) });
  const topMat = new THREE.MeshLambertMaterial({ map: createLuckyBlockTopTexture(theme) });
  const wingMat = new THREE.MeshLambertMaterial({ color: wingColor });

  const cubeMats = [
    topMat, // Right
    topMat, // Left
    topMat, // Top
    baseMat, // Bottom
    faceMat, // Front
    topMat, // Back
  ];

  // Center Block
  const cubeGeo = new THREE.BoxGeometry(2.2, 2.2, 2.2);
  const cube = new THREE.Mesh(cubeGeo, cubeMats);
  cube.position.y = 1.4;
  cube.castShadow = true;
  group.add(cube);

  // If Admin variant, add a floating 3D golden crown on top!
  if (theme === 'admin') {
    const crownGroup = new THREE.Group();
    crownGroup.position.set(0, 2.8, 0);
    const goldMat = new THREE.MeshLambertMaterial({ color: 0xf59e0b });
    const crownBase = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.6, 0.35, 8), goldMat);
    crownGroup.add(crownBase);
    for (let p = 0; p < 5; p++) {
      const angle = (p / 5) * Math.PI * 2;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.45, 4), goldMat);
      spike.position.set(Math.cos(angle) * 0.62, 0.35, Math.sin(angle) * 0.62);
      crownGroup.add(spike);
    }
    const rubyMat = new THREE.MeshLambertMaterial({ color: 0xef4444 });
    const ruby = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.18), rubyMat);
    ruby.position.set(0, 0.1, 0.65);
    crownGroup.add(ruby);
    group.add(crownGroup);
  }

  // Left Angel Wing
  const wingL = new THREE.Group();
  wingL.position.set(-1.15, 1.4, 0);
  for (let f = 0; f < 3; f++) {
    const feather = new THREE.Mesh(new THREE.BoxGeometry(0.35 + f * 0.25, 0.45, 1.0 - f * 0.2), wingMat);
    feather.position.set(-0.35 - f * 0.35, -f * 0.15, -0.2 - f * 0.1);
    feather.rotation.z = -0.3 + f * 0.1;
    wingL.add(feather);
  }
  group.add(wingL);

  // Right Angel Wing
  const wingR = new THREE.Group();
  wingR.position.set(1.15, 1.4, 0);
  for (let f = 0; f < 3; f++) {
    const feather = new THREE.Mesh(new THREE.BoxGeometry(0.35 + f * 0.25, 0.45, 1.0 - f * 0.2), wingMat);
    feather.position.set(0.35 + f * 0.35, -f * 0.15, -0.2 - f * 0.1);
    feather.rotation.z = 0.3 - f * 0.1;
    wingR.add(feather);
  }
  group.add(wingR);

  // Sparkles aura
  const pGeo = new THREE.BufferGeometry();
  const pCount = 22;
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    const angle = (i / pCount) * Math.PI * 2;
    pPos[i * 3] = Math.cos(angle) * 1.6;
    pPos[i * 3 + 1] = 0.6 + Math.random() * 1.8;
    pPos[i * 3 + 2] = Math.sin(angle) * 1.6;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({ color: auraColor, size: 0.25, transparent: true, opacity: 0.85 });
  const auraParticles = new THREE.Points(pGeo, pMat);
  group.add(auraParticles);

  return { mainGroup: group, wingL, wingR, auraParticles };
}

// ====================================================
// 2. TRALALERO TRALALA (Image 2)
// Light blue shark-whale with white belly, gills, fins & walking legs!
// ====================================================
export function buildTralaleroTralalaModel(): BrainrotModelNodes {
  const group = new THREE.Group();

  const cyanMat = new THREE.MeshLambertMaterial({ color: 0x38bdf8 });
  const darkCyanMat = new THREE.MeshLambertMaterial({ color: 0x0284c7 });
  const whiteMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  const blackMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });
  const shoeMat = new THREE.MeshLambertMaterial({ color: 0x0ea5e9 });

  // Main Shark Body (Tilted forward slightly like swimming)
  const bodyGroup = new THREE.Group();
  bodyGroup.position.y = 1.3;
  group.add(bodyGroup);

  // Upper Head & Back (Cyan)
  const backGeo = new THREE.BoxGeometry(1.6, 0.9, 3.2);
  const backMesh = new THREE.Mesh(backGeo, cyanMat);
  backMesh.position.set(0, 0.35, 0);
  bodyGroup.add(backMesh);

  // White Lower Jaw / Underbelly (Thick white bar as in image 2)
  const bellyGeo = new THREE.BoxGeometry(1.7, 0.5, 3.0);
  const bellyMesh = new THREE.Mesh(bellyGeo, whiteMat);
  bellyMesh.position.set(0, -0.25, 0.1);
  bodyGroup.add(bellyMesh);

  // Front Snout Tip
  const snoutGeo = new THREE.BoxGeometry(1.5, 0.7, 0.6);
  const snoutMesh = new THREE.Mesh(snoutGeo, cyanMat);
  snoutMesh.position.set(0, 0.25, 1.8);
  bodyGroup.add(snoutMesh);

  // Black Square Eyes on Sides
  const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.24, 0.24), blackMat);
  eyeL.position.set(-0.84, 0.35, 1.2);
  bodyGroup.add(eyeL);

  const eyeR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.24, 0.24), blackMat);
  eyeR.position.set(0.84, 0.35, 1.2);
  bodyGroup.add(eyeR);

  // Black Vertical Gills (3 slits on left and right)
  for (let g = 0; g < 3; g++) {
    const gillL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.6, 0.1), blackMat);
    gillL.position.set(-0.84, 0.25, 0.2 - g * 0.25);
    bodyGroup.add(gillL);

    const gillR = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.6, 0.1), blackMat);
    gillR.position.set(0.84, 0.25, 0.2 - g * 0.25);
    bodyGroup.add(gillR);
  }

  // Top Dorsal Fin
  const dorsalGeo = new THREE.BoxGeometry(0.24, 0.9, 0.8);
  const dorsal = new THREE.Mesh(dorsalGeo, cyanMat);
  dorsal.position.set(0, 1.15, -0.2);
  dorsal.rotation.x = -0.3;
  bodyGroup.add(dorsal);

  // Tail Fin (Animatable wag)
  const tailFin = new THREE.Group();
  tailFin.position.set(0, 0.4, -1.6);
  const finUpper = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.9, 0.6), cyanMat);
  finUpper.position.set(0, 0.45, -0.3);
  finUpper.rotation.x = -0.4;
  tailFin.add(finUpper);
  const finLower = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.6, 0.5), cyanMat);
  finLower.position.set(0, -0.25, -0.25);
  finLower.rotation.x = 0.4;
  tailFin.add(finLower);
  bodyGroup.add(tailFin);

  // 4 Walking Blocky Legs with Blue Shoes
  const legFL = new THREE.Group();
  legFL.position.set(-0.6, 0.7, 0.7);
  legFL.add(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.7, 0.36), cyanMat));
  const shoeFL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.55), shoeMat);
  shoeFL.position.set(0, -0.35, 0.08);
  legFL.add(shoeFL);
  group.add(legFL);

  const legFR = new THREE.Group();
  legFR.position.set(0.6, 0.7, 0.7);
  legFR.add(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.7, 0.36), cyanMat));
  const shoeFR = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.55), shoeMat);
  shoeFR.position.set(0, -0.35, 0.08);
  legFR.add(shoeFR);
  group.add(legFR);

  const legBL = new THREE.Group();
  legBL.position.set(-0.6, 0.7, -0.7);
  legBL.add(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.7, 0.36), cyanMat));
  const shoeBL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.55), shoeMat);
  shoeBL.position.set(0, -0.35, 0.08);
  legBL.add(shoeBL);
  group.add(legBL);

  const legBR = new THREE.Group();
  legBR.position.set(0.6, 0.7, -0.7);
  legBR.add(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.7, 0.36), cyanMat));
  const shoeBR = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.55), shoeMat);
  shoeBR.position.set(0, -0.35, 0.08);
  legBR.add(shoeBR);
  group.add(legBR);

  // Swirling Water Splash Aura Particles
  const waterGeo = new THREE.BufferGeometry();
  const wCount = 28;
  const wPos = new Float32Array(wCount * 3);
  for (let i = 0; i < wCount; i++) {
    const angle = (i / wCount) * Math.PI * 2;
    wPos[i * 3] = Math.cos(angle) * (1.6 + (i % 2) * 0.4);
    wPos[i * 3 + 1] = 0.3 + Math.random() * 1.6;
    wPos[i * 3 + 2] = Math.sin(angle) * (1.8 + (i % 2) * 0.4);
  }
  waterGeo.setAttribute('position', new THREE.BufferAttribute(wPos, 3));
  const waterMat = new THREE.PointsMaterial({ color: 0x38bdf8, size: 0.28, transparent: true, opacity: 0.8 });
  const auraParticles = new THREE.Points(waterGeo, waterMat);
  group.add(auraParticles);

  return { mainGroup: group, tailFin, legFL, legFR, legBL, legBR, auraParticles };
}

// ====================================================
// 3. COCOFANTO ELEFANTO (Image 3)
// Brown coconut body, gray elephant head, big flapping ears, curved tusks & trunk!
// ====================================================
export function buildCocofantoElefantoModel(): BrainrotModelNodes {
  const group = new THREE.Group();

  const cocoMat = new THREE.MeshLambertMaterial({ color: 0x542d13 }); // Coconut textured brown
  const darkCocoMat = new THREE.MeshLambertMaterial({ color: 0x3b1d09 });
  const elephantMat = new THREE.MeshLambertMaterial({ color: 0xa8a29e }); // Gray elephant skin
  const earMat = new THREE.MeshLambertMaterial({ color: 0xd6d3d1 }); // Light elephant ear
  const tuskMat = new THREE.MeshLambertMaterial({ color: 0xffffff }); // White tusks
  const blackMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });

  // Main Large Coconut Body
  const bodyGroup = new THREE.Group();
  bodyGroup.position.y = 1.35;
  group.add(bodyGroup);

  // Coconut spherical segments
  const bodyGeo = new THREE.SphereGeometry(1.3, 14, 14);
  bodyGeo.scale(1.0, 1.05, 1.25);
  const bodyMesh = new THREE.Mesh(bodyGeo, cocoMat);
  bodyGroup.add(bodyMesh);

  // Brown texture ribs
  for (let r = 0; r < 4; r++) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.0, 2.2), darkCocoMat);
    rib.rotation.y = (r * Math.PI) / 4;
    bodyGroup.add(rib);
  }

  // Elephant Head Group
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.45, 1.25);
  bodyGroup.add(headGroup);

  // Head block
  const headMesh = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.1, 1.0), elephantMat);
  headGroup.add(headMesh);

  // Eyes
  const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.2, 0.12), blackMat);
  eyeL.position.set(-0.62, 0.15, 0.35);
  headGroup.add(eyeL);

  const eyeR = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.2, 0.12), blackMat);
  eyeR.position.set(0.62, 0.15, 0.35);
  headGroup.add(eyeR);

  // Large Flapping Ears
  const earL = new THREE.Group();
  earL.position.set(-0.6, 0.2, -0.1);
  const earLMesh = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.1, 0.8), earMat);
  earLMesh.position.set(-0.45, 0, 0);
  earL.add(earLMesh);
  headGroup.add(earL);

  const earR = new THREE.Group();
  earR.position.set(0.6, 0.2, -0.1);
  const earRMesh = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.1, 0.8), earMat);
  earRMesh.position.set(0.45, 0, 0);
  earR.add(earRMesh);
  headGroup.add(earR);

  // Curved White Tusks
  const tuskL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.9), tuskMat);
  tuskL.position.set(-0.45, -0.35, 0.65);
  tuskL.rotation.x = -0.35;
  tuskL.rotation.y = -0.15;
  headGroup.add(tuskL);

  const tuskR = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.9), tuskMat);
  tuskR.position.set(0.45, -0.35, 0.65);
  tuskR.rotation.x = -0.35;
  tuskR.rotation.y = 0.15;
  headGroup.add(tuskR);

  // Jointed Elephant Trunk (Animatable swinging)
  const trunk = new THREE.Group();
  trunk.position.set(0, -0.15, 0.55);
  const t1 = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.45, 0.4), elephantMat);
  t1.position.set(0, -0.2, 0);
  trunk.add(t1);
  const t2 = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.45, 0.35), elephantMat);
  t2.position.set(0, -0.55, 0.1);
  t2.rotation.x = 0.2;
  trunk.add(t2);
  const t3 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.4, 0.3), elephantMat);
  t3.position.set(0, -0.85, 0.3);
  t3.rotation.x = 0.5;
  trunk.add(t3);
  headGroup.add(trunk);

  // 4 Sturdy Elephant Legs
  const legFL = new THREE.Group();
  legFL.position.set(-0.65, 0.65, 0.65);
  legFL.add(new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.8, 10), elephantMat));
  group.add(legFL);

  const legFR = new THREE.Group();
  legFR.position.set(0.65, 0.65, 0.65);
  legFR.add(new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.8, 10), elephantMat));
  group.add(legFR);

  const legBL = new THREE.Group();
  legBL.position.set(-0.65, 0.65, -0.65);
  legBL.add(new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.8, 10), elephantMat));
  group.add(legBL);

  const legBR = new THREE.Group();
  legBR.position.set(0.65, 0.65, -0.65);
  legBR.add(new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.8, 10), elephantMat));
  group.add(legBR);

  // Billowing Steam / Smoke Aura (Image 3)
  const smokeGeo = new THREE.BufferGeometry();
  const sCount = 26;
  const sPos = new Float32Array(sCount * 3);
  for (let i = 0; i < sCount; i++) {
    const angle = (i / sCount) * Math.PI * 2;
    sPos[i * 3] = Math.cos(angle) * (1.4 + (i % 3) * 0.3);
    sPos[i * 3 + 1] = 0.5 + Math.random() * 2.0;
    sPos[i * 3 + 2] = Math.sin(angle) * (1.4 + (i % 3) * 0.3);
  }
  smokeGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  const smokeMat = new THREE.PointsMaterial({ color: 0xf1f5f9, size: 0.32, transparent: true, opacity: 0.75 });
  const auraParticles = new THREE.Points(smokeGeo, smokeMat);
  group.add(auraParticles);

  return { mainGroup: group, trunk, earL, earR, legFL, legFR, legBL, legBR, auraParticles };
}

// ====================================================
// 4. LA VACCA SATURNO SATURNITA (Image 4)
// Saturn planet body, giant rotating celestial ring, cow head & horns!
// ====================================================
export function buildLaVacaSaturnoModel(): BrainrotModelNodes {
  const group = new THREE.Group();

  const creamMat = new THREE.MeshLambertMaterial({ color: 0xfef08a }); // Cream planet stripe
  const blueStripeMat = new THREE.MeshLambertMaterial({ color: 0x7dd3fc }); // Light blue planet stripe
  const whiteMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  const pinkMuzzleMat = new THREE.MeshLambertMaterial({ color: 0xf472b6 }); // Cow pink muzzle
  const blackPatchMat = new THREE.MeshLambertMaterial({ color: 0x0f172a }); // Cow spots
  const hornMat = new THREE.MeshLambertMaterial({ color: 0xf8fafc });

  // Planetary Body (Layers forming Saturn's banded sphere)
  const planetGroup = new THREE.Group();
  planetGroup.position.y = 1.45;
  group.add(planetGroup);

  const sphereGeo = new THREE.SphereGeometry(1.25, 20, 20);
  const sphereMesh = new THREE.Mesh(sphereGeo, creamMat);
  planetGroup.add(sphereMesh);

  // Banded rings stripes painted on the sphere
  const band1 = new THREE.Mesh(new THREE.CylinderGeometry(1.27, 1.27, 0.35, 24), blueStripeMat);
  band1.position.y = 0.2;
  planetGroup.add(band1);

  const band2 = new THREE.Mesh(new THREE.CylinderGeometry(1.27, 1.27, 0.25, 24), blueStripeMat);
  band2.position.y = -0.3;
  planetGroup.add(band2);

  // Compact Saturn Rings (smaller and fixed without continuous rotation)
  const ringGeo = new THREE.RingGeometry(1.38, 1.95, 36);
  ringGeo.rotateX(Math.PI / 2);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.9,
  });
  const saturnRing = new THREE.Mesh(ringGeo, ringMat);
  saturnRing.position.y = 0.05;
  saturnRing.rotation.z = 0.22; // Fixed celestial orbital tilt
  planetGroup.add(saturnRing);

  // Outer compact ring border
  const outerBorder = new THREE.Mesh(new THREE.RingGeometry(1.93, 2.05, 36), new THREE.MeshBasicMaterial({ color: 0x7dd3fc, side: THREE.DoubleSide }));
  outerBorder.rotation.x = Math.PI / 2;
  saturnRing.add(outerBorder);

  // Cow Head emerging from the front of the planet
  const cowHeadGroup = new THREE.Group();
  cowHeadGroup.position.set(0, 0.55, 1.05);
  planetGroup.add(cowHeadGroup);

  // White base head
  const cowHead = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.95, 0.9), whiteMat);
  cowHeadGroup.add(cowHead);

  // Black cow spot patches
  const spotL = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.45, 0.92), blackPatchMat);
  spotL.position.set(-0.35, 0.22, 0);
  cowHeadGroup.add(spotL);

  const spotR = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.35, 0.92), blackPatchMat);
  spotR.position.set(0.38, -0.15, 0);
  cowHeadGroup.add(spotR);

  // Pink Cow Muzzle
  const muzzle = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.42, 0.45), pinkMuzzleMat);
  muzzle.position.set(0, -0.3, 0.55);
  cowHeadGroup.add(muzzle);

  // Nostrils
  const nosL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.08), blackPatchMat);
  nosL.position.set(-0.24, -0.28, 0.8);
  cowHeadGroup.add(nosL);
  const nosR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.08), blackPatchMat);
  nosR.position.set(0.24, -0.28, 0.8);
  cowHeadGroup.add(nosR);

  // Horns
  const hornL = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.6, 6), hornMat);
  hornL.position.set(-0.48, 0.65, 0);
  hornL.rotation.z = 0.45;
  cowHeadGroup.add(hornL);

  const hornR = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.6, 6), hornMat);
  hornR.position.set(0.48, 0.65, 0);
  hornR.rotation.z = -0.45;
  cowHeadGroup.add(hornR);

  // Cow Ears
  const earL = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.15, 0.2), whiteMat);
  earL.position.set(-0.65, 0.35, 0);
  cowHeadGroup.add(earL);
  const earR = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.15, 0.2), whiteMat);
  earR.position.set(0.65, 0.35, 0);
  cowHeadGroup.add(earR);

  // 2 Chunky Standing Legs with Big Feet (Image 4)
  const legFL = new THREE.Group();
  legFL.position.set(-0.6, 0.5, 0.2);
  legFL.add(new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.7, 0.45), creamMat));
  const footL = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.25, 0.8), whiteMat);
  footL.position.set(0, -0.4, 0.15);
  legFL.add(footL);
  group.add(legFL);

  const legFR = new THREE.Group();
  legFR.position.set(0.6, 0.5, 0.2);
  legFR.add(new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.7, 0.45), creamMat));
  const footR = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.25, 0.8), whiteMat);
  footR.position.set(0, -0.4, 0.15);
  legFR.add(footR);
  group.add(legFR);

  // Cosmic Sparkle Particles Halo (Image 4)
  const cosmicGeo = new THREE.BufferGeometry();
  const cCount = 36;
  const cPos = new Float32Array(cCount * 3);
  for (let i = 0; i < cCount; i++) {
    const angle = (i / cCount) * Math.PI * 2;
    cPos[i * 3] = Math.cos(angle) * (2.2 + (i % 2) * 0.8);
    cPos[i * 3 + 1] = 0.8 + Math.sin(angle * 3) * 0.4;
    cPos[i * 3 + 2] = Math.sin(angle) * (2.2 + (i % 2) * 0.8);
  }
  cosmicGeo.setAttribute('position', new THREE.BufferAttribute(cPos, 3));
  const cosmicMat = new THREE.PointsMaterial({ color: 0xfef08a, size: 0.3, transparent: true, opacity: 0.9 });
  const auraParticles = new THREE.Points(cosmicGeo, cosmicMat);
  group.add(auraParticles);

  return { mainGroup: group, saturnRing, legFL, legFR, auraParticles };
}

// ====================================================
// 5. LIRILÌ LARILÀ (Image 1 - Común)
// Green voxel elephant with brown head, white tusks, and brown strap sandals
// ====================================================
export function buildLiriliLarilaModel(): BrainrotModelNodes {
  const group = new THREE.Group();

  const greenMat = new THREE.MeshLambertMaterial({ color: 0x65a30d }); // Bright lime green studded body
  const brownMat = new THREE.MeshLambertMaterial({ color: 0x78350f }); // Brown elephant head & ears
  const trunkMat = new THREE.MeshLambertMaterial({ color: 0x854d0e });
  const tuskMat = new THREE.MeshLambertMaterial({ color: 0xffffff }); // Pure white tusks
  const sandalMat = new THREE.MeshLambertMaterial({ color: 0xb45309 }); // Brown leather sandals
  const eyeMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });

  // 1. Green Elephant Body (Voxel arch shape with Roblox-style studs)
  const bodyGroup = new THREE.Group();
  bodyGroup.position.set(0, 1.4, 0);
  group.add(bodyGroup);

  const mainBody = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.4, 2.6), greenMat);
  mainBody.castShadow = true;
  bodyGroup.add(mainBody);

  // Add 3D studs on top of body (Roblox style)
  const studGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.1, 10);
  for (let x = -0.6; x <= 0.6; x += 0.4) {
    for (let z = -0.9; z <= 0.9; z += 0.45) {
      const stud = new THREE.Mesh(studGeo, greenMat);
      stud.position.set(x, 0.75, z);
      bodyGroup.add(stud);
    }
  }

  // 2. Brown Elephant Head & Trunk
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.3, 1.5);
  bodyGroup.add(headGroup);

  const headMesh = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.3, 1.3), brownMat);
  headMesh.position.set(0, 0.2, 0);
  headGroup.add(headMesh);

  // Big floppy elephant ears
  const earL = new THREE.Group();
  earL.position.set(-0.95, 0.3, 0);
  const earMeshL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.2, 1.0), brownMat);
  earL.add(earMeshL);
  headGroup.add(earL);

  const earR = new THREE.Group();
  earR.position.set(0.95, 0.3, 0);
  const earMeshR = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.2, 1.0), brownMat);
  earR.add(earMeshR);
  headGroup.add(earR);

  // Black square eyes
  const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.22, 0.12), eyeMat);
  eyeL.position.set(-0.45, 0.35, 0.66);
  headGroup.add(eyeL);

  const eyeR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.22, 0.12), eyeMat);
  eyeR.position.set(0.45, 0.35, 0.66);
  headGroup.add(eyeR);

  // Trunk with snout
  const trunk = new THREE.Group();
  trunk.position.set(0, -0.2, 0.65);
  const trunkUpper = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.7, 0.45), trunkMat);
  trunkUpper.position.set(0, -0.3, 0.1);
  trunkUpper.rotation.x = -0.2;
  trunk.add(trunkUpper);

  const trunkTip = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.35, 0.45), brownMat);
  trunkTip.position.set(0, -0.65, 0.3);
  trunkTip.rotation.x = 0.3;
  trunk.add(trunkTip);
  headGroup.add(trunk);

  // 2 Curved White Tusks (Pointing up and outwards)
  const tuskGeo = new THREE.BoxGeometry(0.2, 0.8, 0.2);
  const tuskL = new THREE.Mesh(tuskGeo, tuskMat);
  tuskL.position.set(-0.6, -0.15, 0.75);
  tuskL.rotation.set(-0.6, -0.2, -0.3);
  headGroup.add(tuskL);

  const tuskR = new THREE.Mesh(tuskGeo, tuskMat);
  tuskR.position.set(0.6, -0.15, 0.75);
  tuskR.rotation.set(-0.6, 0.2, 0.3);
  headGroup.add(tuskR);

  // 3. 4 Legs with Brown Strap Sandals (Exact as in image 1)
  const legFL = new THREE.Group();
  legFL.position.set(-0.65, 0.5, 0.75);
  const legMeshFL = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.8, 0.5), greenMat);
  legFL.add(legMeshFL);
  // Sandal sole + straps
  const sandalFL = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.2, 0.8), sandalMat);
  sandalFL.position.set(0, -0.4, 0.1);
  legFL.add(sandalFL);
  const strapFL = new THREE.Mesh(new THREE.BoxGeometry(0.67, 0.12, 0.2), brownMat);
  strapFL.position.set(0, -0.26, 0.1);
  legFL.add(strapFL);
  group.add(legFL);

  const legFR = new THREE.Group();
  legFR.position.set(0.65, 0.5, 0.75);
  const legMeshFR = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.8, 0.5), greenMat);
  legFR.add(legMeshFR);
  const sandalFR = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.2, 0.8), sandalMat);
  sandalFR.position.set(0, -0.4, 0.1);
  legFR.add(sandalFR);
  const strapFR = new THREE.Mesh(new THREE.BoxGeometry(0.67, 0.12, 0.2), brownMat);
  strapFR.position.set(0, -0.26, 0.1);
  legFR.add(strapFR);
  group.add(legFR);

  const legBL = new THREE.Group();
  legBL.position.set(-0.65, 0.5, -0.75);
  const legMeshBL = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.8, 0.5), greenMat);
  legBL.add(legMeshBL);
  const sandalBL = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.2, 0.8), sandalMat);
  sandalBL.position.set(0, -0.4, 0.1);
  legBL.add(sandalBL);
  group.add(legBL);

  const legBR = new THREE.Group();
  legBR.position.set(0.65, 0.5, -0.75);
  const legMeshBR = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.8, 0.5), greenMat);
  legBR.add(legMeshBR);
  const sandalBR = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.2, 0.8), sandalMat);
  sandalBR.position.set(0, -0.4, 0.1);
  legBR.add(sandalBR);
  group.add(legBR);

  return { mainGroup: group, trunk, earL, earR, legFL, legFR, legBL, legBR };
}

// ====================================================
// 6. CAPPUCCINO ASSASSINO (Image 2 - Épico)
// White ninja cup with black headband & leaf symbol, ninja face mask & dual katanas
// ====================================================
export function buildCapuchinoAssassinoModel(): BrainrotModelNodes {
  const group = new THREE.Group();

  const whiteMat = new THREE.MeshLambertMaterial({ color: 0xf8fafc });
  const darkNinjaMat = new THREE.MeshLambertMaterial({ color: 0x0f172a }); // Black ninja suit
  const silverMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.2 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.8, roughness: 0.3 });
  const coffeeMat = new THREE.MeshLambertMaterial({ color: 0x78350f });

  // Main Ninja Cup Torso
  const cupGroup = new THREE.Group();
  cupGroup.position.set(0, 1.5, 0);
  group.add(cupGroup);

  const cupMesh = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.7, 1.8), whiteMat);
  cupMesh.castShadow = true;
  cupGroup.add(cupMesh);

  // Steaming dark espresso cappuccino top
  const coffee = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.2, 1.6), coffeeMat);
  coffee.position.set(0, 0.85, 0);
  cupGroup.add(coffee);

  // Black Ninja Headband (Top band)
  const headband = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.45, 1.9), darkNinjaMat);
  headband.position.set(0, 0.55, 0);
  cupGroup.add(headband);

  // Headband Ninja Metal Forehead Plate
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.28, 0.08), silverMat);
  plate.position.set(0, 0.55, 0.96);
  cupGroup.add(plate);

  // Black Lower Ninja Mask covering mouth
  const mask = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.65, 1.88), darkNinjaMat);
  mask.position.set(0, -0.4, 0);
  cupGroup.add(mask);

  // Fierce Slanted Ninja Eyes (Angry eyebrows)
  const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.08), darkNinjaMat);
  eyeL.position.set(-0.42, 0.12, 0.92);
  eyeL.rotation.z = -0.3;
  cupGroup.add(eyeL);

  const eyeR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.08), darkNinjaMat);
  eyeR.position.set(0.42, 0.12, 0.92);
  eyeR.rotation.z = 0.3;
  cupGroup.add(eyeR);

  // Headband Fabric Tails at the back
  const tailL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.8, 0.06), darkNinjaMat);
  tailL.position.set(-0.25, 0.2, -1.0);
  tailL.rotation.set(0.3, 0, 0.4);
  cupGroup.add(tailL);

  const tailR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.7, 0.06), darkNinjaMat);
  tailR.position.set(0.25, 0.25, -1.0);
  tailR.rotation.set(0.2, 0, -0.3);
  cupGroup.add(tailR);

  // Ninja Arms holding Twin Katanas
  const wingL = new THREE.Group(); // Left arm node
  wingL.position.set(-1.05, 0.1, 0.2);
  const armL = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.7, 0.3), darkNinjaMat);
  armL.rotation.x = -0.5;
  wingL.add(armL);
  // Katana Left
  const katanaL = new THREE.Group();
  katanaL.position.set(0, -0.3, 0.3);
  katanaL.rotation.set(-0.4, 0.2, -0.3);
  const hiltL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.4, 0.12), darkNinjaMat);
  katanaL.add(hiltL);
  const guardL = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.06, 0.3), goldMat);
  guardL.position.y = 0.2;
  katanaL.add(guardL);
  const bladeL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.4, 0.16), silverMat);
  bladeL.position.set(0, 0.9, 0);
  katanaL.add(bladeL);
  wingL.add(katanaL);
  cupGroup.add(wingL);

  const wingR = new THREE.Group(); // Right arm node
  wingR.position.set(1.05, 0.1, 0.2);
  const armR = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.7, 0.3), darkNinjaMat);
  armR.rotation.x = -0.5;
  wingR.add(armR);
  // Katana Right
  const katanaR = new THREE.Group();
  katanaR.position.set(0, -0.3, 0.3);
  katanaR.rotation.set(-0.4, -0.2, 0.3);
  const hiltR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.4, 0.12), darkNinjaMat);
  katanaR.add(hiltR);
  const guardR = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.06, 0.3), goldMat);
  guardR.position.y = 0.2;
  katanaR.add(guardR);
  const bladeR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.4, 0.16), silverMat);
  bladeR.position.set(0, 0.9, 0);
  katanaR.add(bladeR);
  wingR.add(katanaR);
  cupGroup.add(wingR);

  // Black Ninja Legs
  const legFL = new THREE.Group();
  legFL.position.set(-0.45, 0.45, 0);
  legFL.add(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.7, 0.36), darkNinjaMat));
  const bootL = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.2, 0.5), darkNinjaMat);
  bootL.position.set(0, -0.35, 0.08);
  legFL.add(bootL);
  group.add(legFL);

  const legFR = new THREE.Group();
  legFR.position.set(0.45, 0.45, 0);
  legFR.add(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.7, 0.36), darkNinjaMat));
  const bootR = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.2, 0.5), darkNinjaMat);
  bootR.position.set(0, -0.35, 0.08);
  legFR.add(bootR);
  group.add(legFR);

  return { mainGroup: group, wingL, wingR, legFL, legFR };
}

// ====================================================
// 7. PIPI KIW (Image 3 - Raro)
// Raccoon head & paws wearing a giant sliced kiwi fruit mane with seeds
// ====================================================
export function buildPipiKiwModel(): BrainrotModelNodes {
  const group = new THREE.Group();

  const tanMat = new THREE.MeshLambertMaterial({ color: 0xd6d3d1 });
  const darkFurMat = new THREE.MeshLambertMaterial({ color: 0x57534e });
  const blackMaskMat = new THREE.MeshLambertMaterial({ color: 0x1c1917 });
  const kiwiSkinMat = new THREE.MeshLambertMaterial({ color: 0xd97706 }); // Fuzzy brown kiwi outer skin
  const kiwiFruitMat = new THREE.MeshLambertMaterial({ color: 0xa3e635 }); // Vibrant lime kiwi flesh
  const kiwiCoreMat = new THREE.MeshLambertMaterial({ color: 0xfef08a }); // Light creamy kiwi core
  const seedMat = new THREE.MeshLambertMaterial({ color: 0x0f172a }); // Black seeds
  const pawMat = new THREE.MeshLambertMaterial({ color: 0xfecdd3 });

  // 1. Giant Sliced Kiwi Mane / Wheel (Image 3)
  const kiwiMane = new THREE.Group();
  kiwiMane.position.set(0, 1.4, 0);
  group.add(kiwiMane);

  // Outer Fuzzy Brown Peel
  const outerPeel = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 0.9, 24), kiwiSkinMat);
  outerPeel.rotation.x = Math.PI / 2;
  kiwiMane.add(outerPeel);

  // Front & Back Green Fruit Slices
  const greenSlice = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.92, 24), kiwiFruitMat);
  greenSlice.rotation.x = Math.PI / 2;
  kiwiMane.add(greenSlice);

  // Pale Creamy Center Core
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.95, 18), kiwiCoreMat);
  core.rotation.x = Math.PI / 2;
  kiwiMane.add(core);

  // Black Seeds radiating around core (both front & back)
  const seedGeo = new THREE.BoxGeometry(0.08, 0.16, 0.08);
  for (let s = 0; s < 14; s++) {
    const angle = (s / 14) * Math.PI * 2;
    const rad = 0.95;
    const seedF = new THREE.Mesh(seedGeo, seedMat);
    seedF.position.set(Math.cos(angle) * rad, Math.sin(angle) * rad, 0.48);
    seedF.rotation.z = angle + Math.PI / 2;
    kiwiMane.add(seedF);
  }

  // 2. Raccoon Head (Emerging forward from center)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.4, 0.7);
  group.add(headGroup);

  const headMesh = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.9, 0.8), tanMat);
  headGroup.add(headMesh);

  // Black Bandit Eye Mask
  const mask = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.35, 0.82), blackMaskMat);
  mask.position.set(0, 0.08, 0);
  headGroup.add(mask);

  // Cute black nose & snout
  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.25, 0.25), darkFurMat);
  snout.position.set(0, -0.15, 0.45);
  headGroup.add(snout);
  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.1), blackMaskMat);
  nose.position.set(0, -0.1, 0.56);
  headGroup.add(nose);

  // Raccoon pointy ears with white/black fur
  const earL = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.35, 5), darkFurMat);
  earL.position.set(-0.42, 0.55, -0.1);
  earL.rotation.z = 0.2;
  headGroup.add(earL);

  const earR = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.35, 5), darkFurMat);
  earR.position.set(0.42, 0.55, -0.1);
  earR.rotation.z = -0.2;
  headGroup.add(earR);

  // 3. Raccoon Legs with Bare Paw Feet (Image 3)
  const legFL = new THREE.Group();
  legFL.position.set(-0.55, 0.45, 0.3);
  legFL.add(new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.7, 0.35), darkFurMat));
  const footL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.18, 0.65), pawMat);
  footL.position.set(0, -0.38, 0.12);
  legFL.add(footL);
  group.add(legFL);

  const legFR = new THREE.Group();
  legFR.position.set(0.55, 0.45, 0.3);
  legFR.add(new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.7, 0.35), darkFurMat));
  const footR = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.18, 0.65), pawMat);
  footR.position.set(0, -0.38, 0.12);
  legFR.add(footR);
  group.add(legFR);

  // Fluffy Striped Tail Behind
  const tailFin = new THREE.Group();
  tailFin.position.set(0, 0.8, -0.8);
  const tailBase = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.35, 0.9), darkFurMat);
  tailBase.rotation.x = -0.6;
  tailFin.add(tailBase);
  const tailBand = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.38, 0.3), blackMaskMat);
  tailBand.position.set(0, 0.1, -0.2);
  tailBase.add(tailBand);
  group.add(tailFin);

  return { mainGroup: group, tailFin, legFL, legFR };
}

// ====================================================
// 8. BALLERINA CAPPUCCINA (Image 4 - Legendario)
// Pink teacup ballerina with cup handle, eyelashes, tutu dress & pointe shoes
// ====================================================
export function buildBallerinaCapuchinaModel(): BrainrotModelNodes {
  const group = new THREE.Group();

  const cupMat = new THREE.MeshLambertMaterial({ color: 0xfdf2f8 }); // Soft porcelain white/pink
  const coffeeMat = new THREE.MeshLambertMaterial({ color: 0xb45309 });
  const tutuMat = new THREE.MeshLambertMaterial({ color: 0xf472b6 }); // Ballet pink
  const tutuFrillMat = new THREE.MeshLambertMaterial({ color: 0xfbcfe8 });
  const skinMat = new THREE.MeshLambertMaterial({ color: 0xfed7aa }); // Delicate peach skin
  const eyelashMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });
  const lipMat = new THREE.MeshLambertMaterial({ color: 0xf43f5e }); // Rosy lipstick

  // 1. Teacup Head (Image 4)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 2.2, 0);
  group.add(headGroup);

  const cupMesh = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.2, 1.4), cupMat);
  headGroup.add(cupMesh);

  // Steaming Foamy Top
  const foam = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.15, 1.2), coffeeMat);
  foam.position.set(0, 0.6, 0);
  headGroup.add(foam);

  // Teacup Handle on the Left
  const handleGeo = new THREE.TorusGeometry(0.4, 0.1, 10, 20, Math.PI);
  const handleMesh = new THREE.Mesh(handleGeo, cupMat);
  handleMesh.position.set(-0.85, 0, 0);
  handleMesh.rotation.z = Math.PI / 2;
  headGroup.add(handleMesh);

  // Beautiful Cartoon Ballerina Face
  // Left Eyelashes & Eye
  const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.08), eyelashMat);
  eyeL.position.set(-0.35, 0.12, 0.72);
  headGroup.add(eyeL);
  const lashL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.08), eyelashMat);
  lashL.position.set(-0.35, 0.26, 0.73);
  headGroup.add(lashL);

  // Right Eyelashes & Eye
  const eyeR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.08), eyelashMat);
  eyeR.position.set(0.35, 0.12, 0.72);
  headGroup.add(eyeR);
  const lashR = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.08), eyelashMat);
  lashR.position.set(0.35, 0.26, 0.73);
  headGroup.add(lashR);

  // Delicate curved eyebrows
  const browL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.05, 0.08), eyelashMat);
  browL.position.set(-0.35, 0.38, 0.73);
  browL.rotation.z = 0.15;
  headGroup.add(browL);

  const browR = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.05, 0.08), eyelashMat);
  browR.position.set(0.35, 0.38, 0.73);
  browR.rotation.z = -0.15;
  headGroup.add(browR);

  // Pink Smiling Lips
  const smile = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.12, 0.08), lipMat);
  smile.position.set(0, -0.28, 0.72);
  headGroup.add(smile);

  // 2. Ballerina Bodice & Tutu Dress (Image 4)
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.8, 0.6), tutuMat);
  torso.position.set(0, 1.3, 0);
  group.add(torso);

  // Flared Tutu Skirt
  const tutuSkirt = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.5, 0.45, 18), tutuFrillMat);
  tutuSkirt.position.set(0, 0.85, 0);
  group.add(tutuSkirt);

  // Gracefully Extended Ballerina Arms (T-Pose / Port de Bras)
  const wingL = new THREE.Group();
  wingL.position.set(-0.55, 1.4, 0);
  const armL = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.18, 0.18), skinMat);
  armL.position.set(-0.4, 0, 0);
  wingL.add(armL);
  group.add(wingL);

  const wingR = new THREE.Group();
  wingR.position.set(0.55, 1.4, 0);
  const armR = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.18, 0.18), skinMat);
  armR.position.set(0.4, 0, 0);
  wingR.add(armR);
  group.add(wingR);

  // 3. Ballet Legs with Pink Pointe Shoes
  const legFL = new THREE.Group();
  legFL.position.set(-0.25, 0.4, 0);
  legFL.add(new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.8, 0.24), skinMat));
  const shoeL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.42), tutuMat);
  shoeL.position.set(0, -0.42, 0.06);
  legFL.add(shoeL);
  group.add(legFL);

  const legFR = new THREE.Group(); // Poised ballet leg slightly bent
  legFR.position.set(0.25, 0.4, 0);
  legFR.add(new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.8, 0.24), skinMat));
  const shoeR = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.42), tutuMat);
  shoeR.position.set(0, -0.42, 0.06);
  legFR.add(shoeR);
  group.add(legFR);

  // Golden Sparkling Ballerina Aura
  const auraGeo = new THREE.BufferGeometry();
  const aCount = 28;
  const aPos = new Float32Array(aCount * 3);
  for (let i = 0; i < aCount; i++) {
    const angle = (i / aCount) * Math.PI * 2;
    aPos[i * 3] = Math.cos(angle) * 1.5;
    aPos[i * 3 + 1] = 0.5 + Math.random() * 2.2;
    aPos[i * 3 + 2] = Math.sin(angle) * 1.5;
  }
  auraGeo.setAttribute('position', new THREE.BufferAttribute(aPos, 3));
  const auraMat = new THREE.PointsMaterial({ color: 0xf472b6, size: 0.25, transparent: true, opacity: 0.85 });
  const auraParticles = new THREE.Points(auraGeo, auraMat);
  group.add(auraParticles);

  return { mainGroup: group, wingL, wingR, legFL, legFR, auraParticles };
}

// ====================================================
// 9. MASTODONTICO TELEPIEDONE (Image 5 - Brainrot God)
// Retro glowing purple CRT TV box with rabbit-ear antennas, static noise, and giant purple monster foot!
// ====================================================
function createTvStaticTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // Purple glow backdrop
  ctx.fillStyle = '#581c87';
  ctx.fillRect(0, 0, 256, 256);

  // Static noise
  for (let x = 0; x < 256; x += 4) {
    for (let y = 0; y < 256; y += 4) {
      const shade = Math.random() > 0.5 ? '#e9d5ff' : '#a855f7';
      ctx.fillStyle = shade;
      ctx.fillRect(x, y, 4, 4);
    }
  }

  // Neon text overlay
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 36px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.shadowColor = '#d946ef';
  ctx.shadowBlur = 12;
  ctx.fillText('BRAINROT', 128, 100);
  ctx.fillText('GOD', 128, 150);

  const tex = new THREE.CanvasTexture(canvas);
  tex.minFilter = THREE.LinearFilter;
  return tex;
}

export function buildMastodonticoTelepiedoneModel(): BrainrotModelNodes {
  const group = new THREE.Group();

  const purpleChassisMat = new THREE.MeshStandardMaterial({
    color: 0x9333ea,
    emissive: 0x581c87,
    emissiveIntensity: 0.6,
    roughness: 0.3,
  });
  const screenMat = new THREE.MeshBasicMaterial({ map: createTvStaticTexture() });
  const knobMat = new THREE.MeshLambertMaterial({ color: 0x3b0764 });
  const antennaMat = new THREE.MeshStandardMaterial({ color: 0xe9d5ff, metalness: 0.8, roughness: 0.2 });
  const darkFootMat = new THREE.MeshLambertMaterial({ color: 0x7e22ce }); // Purple foot
  const toeMat = new THREE.MeshLambertMaterial({ color: 0xa855f7 });

  // 1. Giant Retro TV Head (Positioned high up)
  const tvGroup = new THREE.Group();
  tvGroup.position.set(0, 2.4, 0);
  group.add(tvGroup);

  const tvBody = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.8, 1.6), purpleChassisMat);
  tvGroup.add(tvBody);

  // Glowing Screen on the Front
  const tvScreen = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.3, 0.1), screenMat);
  tvScreen.position.set(-0.25, 0, 0.82);
  tvGroup.add(tvScreen);

  // Channel Knobs and speaker vents on the right side of the TV
  const knob1 = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.12, 12), knobMat);
  knob1.rotation.x = Math.PI / 2;
  knob1.position.set(0.8, 0.35, 0.82);
  tvGroup.add(knob1);

  const knob2 = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.12, 12), knobMat);
  knob2.rotation.x = Math.PI / 2;
  knob2.position.set(0.8, -0.1, 0.82);
  tvGroup.add(knob2);

  // Rabbit-Ear Antennas on Top of TV
  const antL = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.4, 8), antennaMat);
  antL.position.set(-0.4, 1.4, 0);
  antL.rotation.z = 0.45;
  tvGroup.add(antL);

  const antR = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.4, 8), antennaMat);
  antR.position.set(0.4, 1.4, 0);
  antR.rotation.z = -0.45;
  tvGroup.add(antR);

  // 2. Giant Purple Monster Leg & Foot ("Telepiedone" - Image 5)
  const legFL = new THREE.Group();
  legFL.position.set(0, 1.0, 0);
  // Chunky purple leg pillar
  const legStem = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.4, 0.8), darkFootMat);
  legFL.add(legStem);

  // Massive foot base
  const foot = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.45, 1.9), darkFootMat);
  foot.position.set(0, -0.75, 0.4);
  legFL.add(foot);

  // 4 Giant blocky toes in front
  for (let t = 0; t < 4; t++) {
    const toe = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.35, 0.45), toeMat);
    toe.position.set(-0.48 + t * 0.32, -0.75, 1.4);
    legFL.add(toe);
  }
  group.add(legFL);

  // Cosmic Galaxy Hologram Aura & Floating Crosses
  const cosmicGeo = new THREE.BufferGeometry();
  const cCount = 42;
  const cPos = new Float32Array(cCount * 3);
  for (let i = 0; i < cCount; i++) {
    const angle = (i / cCount) * Math.PI * 2;
    cPos[i * 3] = Math.cos(angle) * (2.0 + Math.random() * 0.8);
    cPos[i * 3 + 1] = 0.5 + Math.random() * 3.0;
    cPos[i * 3 + 2] = Math.sin(angle) * (2.0 + Math.random() * 0.8);
  }
  cosmicGeo.setAttribute('position', new THREE.BufferAttribute(cPos, 3));
  const cosmicMat = new THREE.PointsMaterial({ color: 0xd946ef, size: 0.38, transparent: true, opacity: 0.9 });
  const auraParticles = new THREE.Points(cosmicGeo, cosmicMat);
  group.add(auraParticles);

  return { mainGroup: group, legFL, auraParticles };
}

// ====================================================
// 10. AGARRINI LA PALINI (Image 6 - Brainrot God)
// Giant construction shovel standing upright with wooden T-handle & grumpy stone face!
// ====================================================
export function buildAgarriniLaPaliniModel(): BrainrotModelNodes {
  const group = new THREE.Group();

  const woodMat = new THREE.MeshLambertMaterial({ color: 0xb45309 }); // Warm timber handle
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.7, roughness: 0.4 });
  const darkFaceMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });
  const eyeWhiteMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  const dustMat = new THREE.MeshLambertMaterial({ color: 0xcbd5e1 });

  // 1. Shovel Structure
  // Wooden T-Grip at the very top (Image 6)
  const gripTop = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.35, 0.35), woodMat);
  gripTop.position.set(0, 3.2, 0);
  group.add(gripTop);

  // Long Wooden Shaft
  const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.35, 1.8, 0.35), woodMat);
  shaft.position.set(0, 2.2, 0);
  group.add(shaft);

  // 2. Wide Metal Shovel Head with Sculpted Grumpy Face (Image 6)
  const shovelHead = new THREE.Group();
  shovelHead.position.set(0, 1.0, 0);
  group.add(shovelHead);

  const metalBlade = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.5, 0.4), metalMat);
  shovelHead.add(metalBlade);

  // Grumpy Brow & Squinting Eyes
  const brow = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.18, 0.15), darkFaceMat);
  brow.position.set(0, 0.32, 0.22);
  shovelHead.add(brow);

  // Left Eye (Square grumpy stare)
  const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.1), eyeWhiteMat);
  eyeL.position.set(-0.4, 0.14, 0.22);
  shovelHead.add(eyeL);
  const pupilL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.12), darkFaceMat);
  pupilL.position.set(-0.4, 0.14, 0.24);
  shovelHead.add(pupilL);

  // Right Eye
  const eyeR = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.1), eyeWhiteMat);
  eyeR.position.set(0.4, 0.14, 0.22);
  shovelHead.add(eyeR);
  const pupilR = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.12), darkFaceMat);
  pupilR.position.set(0.4, 0.14, 0.24);
  shovelHead.add(pupilR);

  // Frowning Grumpy Mouth
  const frown = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.14, 0.1), darkFaceMat);
  frown.position.set(0, -0.35, 0.22);
  frown.rotation.z = Math.PI; // Curving down frown
  shovelHead.add(frown);

  // 3. Ground Dust / Construction Stone Base (Image 6)
  const baseBlock = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.25, 2.0), metalMat);
  baseBlock.position.set(0, 0.12, 0);
  group.add(baseBlock);

  // Dusty Smoke Cloud Particles
  for (let d = 0; d < 6; d++) {
    const angle = (d / 6) * Math.PI * 2;
    const dustPuff = new THREE.Mesh(new THREE.DodecahedronGeometry(0.3, 0), dustMat);
    dustPuff.position.set(Math.cos(angle) * 1.1, 0.25, Math.sin(angle) * 1.1);
    group.add(dustPuff);
  }

  // Aura of dusty sparkles
  const auraGeo = new THREE.BufferGeometry();
  const aCount = 20;
  const aPos = new Float32Array(aCount * 3);
  for (let i = 0; i < aCount; i++) {
    const angle = (i / aCount) * Math.PI * 2;
    aPos[i * 3] = Math.cos(angle) * 1.6;
    aPos[i * 3 + 1] = 0.2 + Math.random() * 2.8;
    aPos[i * 3 + 2] = Math.sin(angle) * 1.6;
  }
  auraGeo.setAttribute('position', new THREE.BufferAttribute(aPos, 3));
  const auraMat = new THREE.PointsMaterial({ color: 0xfbbf24, size: 0.3, transparent: true, opacity: 0.8 });
  const auraParticles = new THREE.Points(auraGeo, auraMat);
  group.add(auraParticles);

  return { mainGroup: group, auraParticles };
}

// ====================================================
// 11. LE ABRANCINNI QE IL COME PATATAS FRITINIS (Modded)
// Roblox boy figure happily clutching a giant red bag of crispy potato chips!
// ====================================================
export function buildLeAbrancinniPatatasModel(): BrainrotModelNodes {
  const group = new THREE.Group();

  const yellowSkinMat = new THREE.MeshLambertMaterial({ color: 0xfacc15 }); // Classic Roblox yellow
  const blueShirtMat = new THREE.MeshLambertMaterial({ color: 0x0284c7 });
  const darkShortsMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });
  const hairMat = new THREE.MeshLambertMaterial({ color: 0x78350f }); // Brown hair
  const chipsBagMat = new THREE.MeshLambertMaterial({ color: 0xef4444 }); // Bright red bag
  const chipYellowMat = new THREE.MeshLambertMaterial({ color: 0xfde047 }); // Golden fries
  const eyeMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });

  // 1. Character Head
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 2.2, 0);
  group.add(headGroup);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.9), yellowSkinMat);
  headGroup.add(head);

  // Spiky Hair on top
  const hair = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.35, 0.98), hairMat);
  hair.position.set(0, 0.42, 0);
  headGroup.add(hair);

  // Happy Big Smile & Eyes
  const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.08), eyeMat);
  eyeL.position.set(-0.24, 0.08, 0.46);
  headGroup.add(eyeL);

  const eyeR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.08), eyeMat);
  eyeR.position.set(0.24, 0.08, 0.46);
  headGroup.add(eyeR);

  const smile = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.15, 0.08), eyeMat);
  smile.position.set(0, -0.2, 0.46);
  headGroup.add(smile);

  // 2. Torso (Blue Shirt)
  const torso = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.2, 0.6), blueShirtMat);
  torso.position.set(0, 1.25, 0);
  group.add(torso);

  // 3. Giant Red Chips Bag in Hand ("Patatas Fritinis")
  const bagGroup = new THREE.Group();
  bagGroup.position.set(0.75, 1.2, 0.5);
  bagGroup.rotation.set(-0.2, -0.3, 0.2);

  // Red bag body
  const bag = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.0, 0.45), chipsBagMat);
  bagGroup.add(bag);

  // Yellow logo band on bag
  const bagLogo = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.3, 0.47), chipYellowMat);
  bagLogo.position.set(0, 0, 0);
  bagGroup.add(bagLogo);

  // Crispy French Fries sticking out of the top of the bag!
  for (let f = 0; f < 5; f++) {
    const fry = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.45, 0.1), chipYellowMat);
    fry.position.set(-0.2 + f * 0.1, 0.55, -0.05 + (f % 2) * 0.1);
    fry.rotation.set((f % 3) * 0.15 - 0.1, 0, (f - 2) * 0.15);
    bagGroup.add(fry);
  }
  group.add(bagGroup);

  // Left Arm (Arm holding or reaching for a fry)
  const wingL = new THREE.Group();
  wingL.position.set(-0.7, 1.5, 0);
  const armL = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.9, 0.35), blueShirtMat);
  armL.position.set(0, -0.3, 0.2);
  armL.rotation.x = -0.5;
  wingL.add(armL);
  const handL = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.3), yellowSkinMat);
  handL.position.set(0, -0.8, 0.45);
  wingL.add(handL);
  // Fry held in left hand!
  const heldFry = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.35, 0.08), chipYellowMat);
  heldFry.position.set(0, -0.7, 0.6);
  heldFry.rotation.x = 0.5;
  wingL.add(heldFry);
  group.add(wingL);

  // 4. Legs (Dark Shorts + Yellow feet)
  const legFL = new THREE.Group();
  legFL.position.set(-0.3, 0.45, 0);
  legFL.add(new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.7, 0.38), darkShortsMat));
  const shoeL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.5), chipsBagMat);
  shoeL.position.set(0, -0.35, 0.06);
  legFL.add(shoeL);
  group.add(legFL);

  const legFR = new THREE.Group();
  legFR.position.set(0.3, 0.45, 0);
  legFR.add(new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.7, 0.38), darkShortsMat));
  const shoeR = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.5), chipsBagMat);
  shoeR.position.set(0, -0.35, 0.06);
  legFR.add(shoeR);
  group.add(legFR);

  return { mainGroup: group, wingL, legFL, legFR };
}

// ----------------------------------------------------
// 15. BONECA AMBALABU (Raro - Matches image 1)
// Green frog head with giant piano teeth on a tire wheel with legs!
// ----------------------------------------------------
export function buildBonecaAmbalabuModel(): BrainrotModelNodes {
  const group = new THREE.Group();

  const frogGreenMat = new THREE.MeshLambertMaterial({ color: 0x2e6027 });
  const eyeYellowMat = new THREE.MeshLambertMaterial({ color: 0xfef08a });
  const pupilMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
  const whiteTeethMat = new THREE.MeshLambertMaterial({ color: 0xf8fafc });
  const darkSlatMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });
  const tireMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });
  const tireStudMat = new THREE.MeshLambertMaterial({ color: 0x334155 });
  const paleSkinMat = new THREE.MeshLambertMaterial({ color: 0xf5ebe0 });
  const toeNailMat = new THREE.MeshLambertMaterial({ color: 0x93c5fd });

  // 1. Wheel / Tire Group (Rotates vertically)
  const wheelGroup = new THREE.Group();
  wheelGroup.position.set(0, 1.45, 0);
  group.add(wheelGroup);

  // Main tire cylinder (oriented vertically like a rolling wheel)
  const tireCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.65, 20), tireMat);
  tireCyl.rotation.z = Math.PI / 2;
  tireCyl.castShadow = true;
  tireCyl.receiveShadow = true;
  wheelGroup.add(tireCyl);

  // Inner hub indent on both sides
  const hubMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });
  const hubL = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.67, 16), hubMat);
  hubL.rotation.z = Math.PI / 2;
  wheelGroup.add(hubL);

  // Studded tread blocks around the tire perimeter (Matching image 1)
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    const tread = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.12, 0.22), tireStudMat);
    tread.position.set(0, Math.sin(angle) * 0.94, Math.cos(angle) * 0.94);
    tread.rotation.x = -angle;
    wheelGroup.add(tread);
  }

  // 2. Frog Head with giant piano teeth (On top of the wheel)
  const head = new THREE.Group();
  head.position.set(0, 2.45, 0);
  group.add(head);

  // Green frog cap / skull
  const frogCap = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.38, 0.75), frogGreenMat);
  frogCap.position.set(0, 0.42, 0);
  frogCap.castShadow = true;
  head.add(frogCap);

  // Frog eye stalks on top corners
  [-0.45, 0.45].forEach((ox) => {
    const stalk = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.28), frogGreenMat);
    stalk.position.set(ox, 0.68, 0.1);
    head.add(stalk);

    const eyeFace = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.18), eyeYellowMat);
    eyeFace.position.set(ox, 0.68, 0.25);
    head.add(eyeFace);

    const pup = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 0.08), pupilMat);
    pup.position.set(ox, 0.68, 0.26);
    head.add(pup);
  });

  // Giant Protruding Piano / Keyboard Teeth Mouth (Matching image 1)
  const teethBox = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.55, 0.55), whiteTeethMat);
  teethBox.position.set(0, 0.02, 0.12);
  teethBox.castShadow = true;
  head.add(teethBox);

  // 5 Vertical black slats between teeth keys
  for (let s = 0; s < 5; s++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.52, 0.06), darkSlatMat);
    slat.position.set(-0.4 + s * 0.2, 0.02, 0.41);
    head.add(slat);
  }

  // 3. Pale Pixelated Legs & Feet (Sticking out below tire)
  const legFL = new THREE.Group();
  legFL.position.set(-0.3, 0.85, 0);
  const legStemL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.9, 0.28), paleSkinMat);
  legStemL.position.set(0, -0.25, 0);
  legStemL.castShadow = true;
  legFL.add(legStemL);
  // Foot with toes
  const footL = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.18, 0.55), paleSkinMat);
  footL.position.set(0, -0.72, 0.12);
  legFL.add(footL);
  // Toe highlights
  const toeTipL = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.08, 0.1), toeNailMat);
  toeTipL.position.set(0, -0.72, 0.38);
  legFL.add(toeTipL);
  group.add(legFL);

  const legFR = new THREE.Group();
  legFR.position.set(0.3, 0.85, 0);
  const legStemR = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.9, 0.28), paleSkinMat);
  legStemR.position.set(0, -0.25, 0);
  legStemR.castShadow = true;
  legFR.add(legStemR);
  const footR = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.18, 0.55), paleSkinMat);
  footR.position.set(0, -0.72, 0.12);
  legFR.add(footR);
  const toeTipR = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.08, 0.1), toeNailMat);
  toeTipR.position.set(0, -0.72, 0.38);
  legFR.add(toeTipR);
  group.add(legFR);

  return { mainGroup: group, head, wheelGroup, legFL, legFR };
}

// ----------------------------------------------------
// 16. LA ESOK SEKOLAH / COLEGIO ESOK (Secret - Matches image 2)
// Cheerful pink schoolhouse with open mouth & tongue, holding "9" sign,
// clock tower with bell, and glowing pink aura sphere!
// ----------------------------------------------------
export function buildLaEsokSekolahModel(): BrainrotModelNodes {
  const group = new THREE.Group();

  const pinkWallMat = new THREE.MeshLambertMaterial({ color: 0xf472b6 });
  const darkMouthMat = new THREE.MeshLambertMaterial({ color: 0x701a75 });
  const redTongueMat = new THREE.MeshLambertMaterial({ color: 0xf43f5e });
  const eyeWhiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const pupilPurpleMat = new THREE.MeshBasicMaterial({ color: 0x4a044e });
  const blushPinkMat = new THREE.MeshBasicMaterial({ color: 0xec4899 });
  const woodBrownMat = new THREE.MeshLambertMaterial({ color: 0xb45309 });
  const greenRoofMat = new THREE.MeshLambertMaterial({ color: 0x16a34a });
  const goldBellMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.7, roughness: 0.3 });
  const signBoardMat = new THREE.MeshLambertMaterial({ color: 0xd97706 });
  const textMat = new THREE.MeshBasicMaterial({ color: 0x000000 });

  // 1. Schoolhouse Body (Blocky pink building)
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.8, 1.3), pinkWallMat);
  body.position.set(0, 1.6, 0);
  body.castShadow = true;
  group.add(body);

  // Embossed roof eaves
  const eaves = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.2, 1.5), greenRoofMat);
  eaves.position.set(0, 2.55, 0);
  group.add(eaves);

  // 2. Clock Tower on top with bell
  const head = new THREE.Group();
  head.position.set(0, 2.65, 0);
  group.add(head);

  // Wooden tower supports
  const towerGeo = new THREE.BoxGeometry(0.7, 0.9, 0.7);
  const towerBase = new THREE.Mesh(towerGeo, woodBrownMat);
  towerBase.position.set(0, 0.45, 0);
  head.add(towerBase);

  // Golden bell hanging inside
  const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.22, 0.35, 12), goldBellMat);
  bell.position.set(0, 0.45, 0);
  head.add(bell);

  // Green turret roof
  const turret = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.8, 4), greenRoofMat);
  turret.position.set(0, 1.25, 0);
  turret.rotation.y = Math.PI / 4;
  head.add(turret);

  // Tiny spire / cross on roof
  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.4), goldBellMat);
  spire.position.set(0, 1.75, 0);
  head.add(spire);

  // 3. Cheerful Face Features (Matching image 2)
  // Wide open happy mouth cavity
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.65, 0.15), darkMouthMat);
  mouth.position.set(0, 1.35, 0.62);
  group.add(mouth);

  // White teeth bar on top
  const teethTop = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.12, 0.16), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  teethTop.position.set(0, 1.62, 0.63);
  group.add(teethTop);

  // Big pink floppy tongue sticking out of mouth!
  const tongue = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.45, 0.35), redTongueMat);
  tongue.position.set(0, 1.15, 0.72);
  tongue.rotation.x = 0.3;
  group.add(tongue);

  // Big round cartoon eyes
  [-0.45, 0.45].forEach((ox) => {
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.38, 0.12), eyeWhiteMat);
    eye.position.set(ox, 1.95, 0.62);
    group.add(eye);

    const pupil = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.14), pupilPurpleMat);
    pupil.position.set(ox, 1.95, 0.63);
    group.add(pupil);
  });

  // Pink blush cheeks
  [-0.75, 0.75].forEach((ox) => {
    const blush = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.14), blushPinkMat);
    blush.position.set(ox, 1.65, 0.66);
    group.add(blush);
  });

  // 4. Left Hand Holding Sign with "9" (Image 2)
  const wingL = new THREE.Group();
  wingL.position.set(-1.1, 1.5, 0);
  // Arm strut
  const armL = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.8, 0.3), woodBrownMat);
  armL.position.set(-0.25, 0.3, 0.2);
  armL.rotation.z = -0.5;
  wingL.add(armL);

  // Signboard stick
  const signPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.4), woodBrownMat);
  signPole.position.set(-0.55, 0.8, 0.35);
  wingL.add(signPole);

  // Wooden Signboard with "9"
  const board = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.1), signBoardMat);
  board.position.set(-0.55, 1.4, 0.38);
  wingL.add(board);

  // Bold number 9 on the sign!
  const canvas9 = document.createElement('canvas');
  canvas9.width = 128;
  canvas9.height = 128;
  const ctx9 = canvas9.getContext('2d');
  if (ctx9) {
    ctx9.fillStyle = '#d97706';
    ctx9.fillRect(0, 0, 128, 128);
    ctx9.fillStyle = '#0f172a';
    ctx9.font = '900 96px "Arial Black", sans-serif';
    ctx9.textAlign = 'center';
    ctx9.textBaseline = 'middle';
    ctx9.fillText('9', 64, 64);
  }
  const tex9 = new THREE.CanvasTexture(canvas9);
  const signNum = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.75), new THREE.MeshBasicMaterial({ map: tex9 }));
  signNum.position.set(-0.55, 1.4, 0.44);
  wingL.add(signNum);

  group.add(wingL);

  // 5. Right Arm (Waving friendly greeting)
  const wingR = new THREE.Group();
  wingR.position.set(1.1, 1.5, 0);
  const armR = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.7, 0.3), woodBrownMat);
  armR.position.set(0.2, 0.2, 0.2);
  armR.rotation.z = 0.4;
  wingR.add(armR);
  group.add(wingR);

  // 6. Glowing Pink Aura Sphere (Matching glowing sphere in image 2)
  const auraMat = new THREE.MeshBasicMaterial({
    color: 0xf472b6,
    transparent: true,
    opacity: 0.35,
    wireframe: false,
    side: THREE.DoubleSide,
  });
  const auraSphere = new THREE.Mesh(new THREE.SphereGeometry(1.9, 18, 14), auraMat);
  auraSphere.position.set(0, 1.7, 0);
  group.add(auraSphere);

  // Orbiting Energy Particles
  const auraParticles = new THREE.Group();
  const sparkMat = new THREE.MeshBasicMaterial({ color: 0xfdf2f8 });
  for (let i = 0; i < 8; i++) {
    const spark = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.12), sparkMat);
    const ang = (i / 8) * Math.PI * 2;
    spark.position.set(Math.cos(ang) * 2.2, 1.2 + (i % 3) * 0.5, Math.sin(ang) * 2.2);
    auraParticles.add(spark);
  }
  group.add(auraParticles);

  // Bottom Legs (Short blocky legs supporting the school)
  const legFL = new THREE.Group();
  legFL.position.set(-0.45, 0.35, 0);
  legFL.add(new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.7, 0.35), woodBrownMat));
  group.add(legFL);

  const legFR = new THREE.Group();
  legFR.position.set(0.45, 0.35, 0);
  legFR.add(new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.7, 0.35), woodBrownMat));
  group.add(legFR);

  return { mainGroup: group, head, wingL, wingR, auraSphere, auraParticles, legFL, legFR };
}

// ----------------------------------------------------
// 14. Tim Chesse (Common $3/s)
// Rat in black suit, white shirt, blue tie, sunglasses, pink ears & whiskers
// ----------------------------------------------------
export function buildTimChesseModel(): BrainrotModelNodes {
  const group = new THREE.Group();

  const suitBlackMat = new THREE.MeshLambertMaterial({ color: 0x111827 });
  const shirtWhiteMat = new THREE.MeshLambertMaterial({ color: 0xf8fafc });
  const tieBlueMat = new THREE.MeshLambertMaterial({ color: 0x2563eb });
  const ratGreyMat = new THREE.MeshLambertMaterial({ color: 0x6b7280 });
  const ratDarkGreyMat = new THREE.MeshLambertMaterial({ color: 0x4b5563 });
  const pinkNoseMat = new THREE.MeshLambertMaterial({ color: 0xf472b6 });
  const glassesBlackMat = new THREE.MeshLambertMaterial({ color: 0x050505 });
  const shoeBrownMat = new THREE.MeshLambertMaterial({ color: 0x451a03 });

  // Torso / Suit
  const torso = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.4, 0.75), suitBlackMat);
  torso.position.y = 1.35;
  torso.castShadow = true;
  group.add(torso);

  // White shirt collar
  const shirt = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.8, 0.08), shirtWhiteMat);
  shirt.position.set(0, 1.6, 0.38);
  group.add(shirt);

  // Blue necktie
  const tie = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.65, 0.06), tieBlueMat);
  tie.position.set(0, 1.5, 0.42);
  group.add(tie);

  // Head Group
  const head = new THREE.Group();
  head.position.set(0, 2.35, 0);

  // Rat Head Box
  const headBox = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.9, 0.95), ratGreyMat);
  headBox.castShadow = true;
  head.add(headBox);

  // Pointed Snout
  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.45, 0.65), ratDarkGreyMat);
  snout.position.set(0, -0.15, 0.6);
  head.add(snout);

  // Cute Pink Nose Tip
  const noseTip = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.16, 0.16), pinkNoseMat);
  noseTip.position.set(0, -0.05, 0.95);
  head.add(noseTip);

  // Whiskers (Left & Right)
  const whiskerMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  [-0.35, 0.35].forEach((wx) => {
    [-0.1, -0.2].forEach((wy) => {
      const wMesh = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.03, 0.03), whiskerMat);
      wMesh.position.set(wx > 0 ? wx + 0.12 : wx - 0.12, wy, 0.7);
      head.add(wMesh);
    });
  });

  // Cool Sunglasses across eyes
  const glasses = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.28, 0.14), glassesBlackMat);
  glasses.position.set(0, 0.15, 0.52);
  head.add(glasses);

  // White reflection pixel on shades
  const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const glintL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.02), glintMat);
  glintL.position.set(-0.25, 0.2, 0.6);
  head.add(glintL);
  const glintR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.02), glintMat);
  glintR.position.set(0.25, 0.2, 0.6);
  head.add(glintR);

  // Large Pink Mouse Ears
  const earMat = new THREE.MeshLambertMaterial({ color: 0xf9a8d4 });
  const earL = new THREE.Group();
  earL.position.set(-0.65, 0.65, 0);
  const earOuterL = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.1, 16), ratGreyMat);
  earOuterL.rotation.x = Math.PI / 2;
  earL.add(earOuterL);
  const earInnerL = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.12, 16), earMat);
  earInnerL.rotation.x = Math.PI / 2;
  earInnerL.position.z = 0.02;
  earL.add(earInnerL);
  head.add(earL);

  const earR = new THREE.Group();
  earR.position.set(0.65, 0.65, 0);
  const earOuterR = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.1, 16), ratGreyMat);
  earOuterR.rotation.x = Math.PI / 2;
  earR.add(earOuterR);
  const earInnerR = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.12, 16), earMat);
  earInnerR.rotation.x = Math.PI / 2;
  earInnerR.position.z = 0.02;
  earR.add(earInnerR);
  head.add(earR);

  group.add(head);

  // Arms (Left & Right)
  const wingL = new THREE.Group();
  wingL.position.set(-0.75, 1.8, 0);
  const armLMesh = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.0, 0.32), suitBlackMat);
  armLMesh.position.y = -0.45;
  wingL.add(armLMesh);
  const handL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.25, 0.28), ratGreyMat);
  handL.position.y = -0.98;
  wingL.add(handL);
  group.add(wingL);

  const wingR = new THREE.Group();
  wingR.position.set(0.75, 1.8, 0);
  const armRMesh = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.0, 0.32), suitBlackMat);
  armRMesh.position.y = -0.45;
  wingR.add(armRMesh);
  const handR = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.25, 0.28), ratGreyMat);
  handR.position.y = -0.98;
  wingR.add(handR);
  group.add(wingR);

  // Legs & Shoes
  const legFL = new THREE.Group();
  legFL.position.set(-0.32, 0.6, 0);
  const legMeshL = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.7, 0.36), suitBlackMat);
  legFL.add(legMeshL);
  const shoeL = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.22, 0.55), shoeBrownMat);
  shoeL.position.set(0, -0.4, 0.08);
  legFL.add(shoeL);
  group.add(legFL);

  const legFR = new THREE.Group();
  legFR.position.set(0.32, 0.6, 0);
  const legMeshR = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.7, 0.36), suitBlackMat);
  legFR.add(legMeshR);
  const shoeR = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.22, 0.55), shoeBrownMat);
  shoeR.position.set(0, -0.4, 0.08);
  legFR.add(shoeR);
  group.add(legFR);

  // Curved Rat Tail
  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.04, 1.1, 8), pinkNoseMat);
  tail.position.set(0, 0.9, -0.6);
  tail.rotation.x = -0.65;
  group.add(tail);

  return { mainGroup: group, head, earL, earR, wingL, wingR, legFL, legFR };
}

// ----------------------------------------------------
// 15. Noobinini Pizzanini (Common $1/s)
// Classic Roblox Noob with large delicious pizza hat
// ----------------------------------------------------
export function buildNoobininiPizzaniniModel(): BrainrotModelNodes {
  const group = new THREE.Group();

  const yellowMat = new THREE.MeshLambertMaterial({ color: 0xfacc15 });
  const blueMat = new THREE.MeshLambertMaterial({ color: 0x2563eb });
  const greenMat = new THREE.MeshLambertMaterial({ color: 0x84cc16 });
  const crustMat = new THREE.MeshLambertMaterial({ color: 0xd97706 });
  const cheeseMat = new THREE.MeshLambertMaterial({ color: 0xfde047 });
  const pepperoniMat = new THREE.MeshLambertMaterial({ color: 0xb91c1c });
  const blackEyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });

  // Blue Torso
  const torso = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.35, 0.8), blueMat);
  torso.position.y = 1.35;
  torso.castShadow = true;
  group.add(torso);

  // Roblox Torso Studs on top
  for (let sx of [-0.35, 0.35]) {
    for (let sz of [-0.2, 0.2]) {
      const stud = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.1, 12), blueMat);
      stud.position.set(sx, 2.05, sz);
      group.add(stud);
    }
  }

  // Head Group
  const head = new THREE.Group();
  head.position.set(0, 2.45, 0);

  // Yellow Head Box
  const headBox = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.0, 1.0), yellowMat);
  headBox.castShadow = true;
  head.add(headBox);

  // Classic Roblox smiley face (: )
  // Left eye
  const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.18, 0.05), blackEyeMat);
  eyeL.position.set(-0.25, 0.1, 0.52);
  head.add(eyeL);
  // Right eye
  const eyeR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.18, 0.05), blackEyeMat);
  eyeR.position.set(0.25, 0.1, 0.52);
  head.add(eyeR);
  // Smile curve
  const smileCenter = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.05), blackEyeMat);
  smileCenter.position.set(0, -0.18, 0.52);
  head.add(smileCenter);
  const smileLeft = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.05), blackEyeMat);
  smileLeft.position.set(-0.18, -0.14, 0.52);
  head.add(smileLeft);
  const smileRight = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.05), blackEyeMat);
  smileRight.position.set(0.18, -0.14, 0.52);
  head.add(smileRight);

  // PIZZA HAT on head!
  const pizzaGroup = new THREE.Group();
  pizzaGroup.position.set(0, 0.56, 0);

  // Pizza Crust Base (thick circular disk)
  const crust = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.22, 24), crustMat);
  crust.castShadow = true;
  pizzaGroup.add(crust);

  // Pizza Cheese Layer
  const cheese = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.02, 0.08, 24), cheeseMat);
  cheese.position.y = 0.12;
  pizzaGroup.add(cheese);

  // Pepperoni Slices scattered on top
  const pepCoords = [
    [0.4, 0.17, 0.3],
    [-0.38, 0.17, 0.42],
    [0.48, 0.17, -0.32],
    [-0.45, 0.17, -0.35],
    [0.0, 0.17, 0.55],
    [0.0, 0.17, -0.52],
    [-0.15, 0.17, 0.1],
  ];
  pepCoords.forEach(([px, py, pz]) => {
    const pep = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.06, 12), pepperoniMat);
    pep.position.set(px, py, pz);
    pizzaGroup.add(pep);
  });

  head.add(pizzaGroup);
  group.add(head);

  // Yellow Arms
  const wingL = new THREE.Group();
  wingL.position.set(-0.95, 1.8, 0);
  const armL = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.25, 0.5), yellowMat);
  armL.position.y = -0.45;
  wingL.add(armL);
  group.add(wingL);

  const wingR = new THREE.Group();
  wingR.position.set(0.95, 1.8, 0);
  const armR = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.25, 0.5), yellowMat);
  armR.position.y = -0.45;
  wingR.add(armR);
  group.add(wingR);

  // Green Legs
  const legFL = new THREE.Group();
  legFL.position.set(-0.4, 0.55, 0);
  legFL.add(new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.1, 0.55), greenMat));
  group.add(legFL);

  const legFR = new THREE.Group();
  legFR.position.set(0.4, 0.55, 0);
  legFR.add(new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.1, 0.55), greenMat));
  group.add(legFR);

  return { mainGroup: group, head, wingL, wingR, legFL, legFR };
}

// ----------------------------------------------------
// 16. Fluriflura (Common $7/s)
// Black penguin/bird, yellow pixel glasses with cyan lenses, huge curved orange beak
// ----------------------------------------------------
export function buildFlurifluraModel(): BrainrotModelNodes {
  const group = new THREE.Group();

  const blackFeatherMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });
  const whiteBellyMat = new THREE.MeshLambertMaterial({ color: 0xfef9c3 });
  const orangeBeakMat = new THREE.MeshLambertMaterial({ color: 0xf97316 });
  const glassesGoldMat = new THREE.MeshLambertMaterial({ color: 0xfacc15 });
  const lensCyanMat = new THREE.MeshBasicMaterial({ color: 0x06b6d4 });

  // Rounded Penguin Body
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.8, 1.2), blackFeatherMat);
  body.position.y = 1.35;
  body.castShadow = true;
  group.add(body);

  // Cream/White Belly Front
  const belly = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.35, 0.1), whiteBellyMat);
  belly.position.set(0, 1.25, 0.61);
  group.add(belly);

  // Head Group
  const head = new THREE.Group();
  head.position.set(0, 2.5, 0);

  const headBox = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.1, 1.1), blackFeatherMat);
  headBox.castShadow = true;
  head.add(headBox);

  // Big Orange Curved Voxel Beak
  const beakBase = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.5, 0.8), orangeBeakMat);
  beakBase.position.set(0, -0.15, 0.8);
  head.add(beakBase);

  const beakTip = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.42, 0.7), orangeBeakMat);
  beakTip.position.set(0, -0.38, 1.2);
  beakTip.rotation.x = 0.25;
  head.add(beakTip);

  // Yellow Round Pixel Glasses
  [-0.38, 0.38].forEach((gx) => {
    // Round golden frame
    const frame = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.1, 16), glassesGoldMat);
    frame.rotation.x = Math.PI / 2;
    frame.position.set(gx, 0.2, 0.62);
    head.add(frame);

    // Cyan lens
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.12, 16), lensCyanMat);
    lens.rotation.x = Math.PI / 2;
    lens.position.set(gx, 0.2, 0.63);
    head.add(lens);
  });

  // Bridge between glasses
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.1, 0.08), glassesGoldMat);
  bridge.position.set(0, 0.2, 0.65);
  head.add(bridge);

  group.add(head);

  // Flipper Wings
  const wingL = new THREE.Group();
  wingL.position.set(-0.8, 1.7, 0);
  const flipperL = new THREE.Mesh(new THREE.BoxGeometry(0.25, 1.1, 0.6), blackFeatherMat);
  flipperL.position.y = -0.45;
  wingL.add(flipperL);
  group.add(wingL);

  const wingR = new THREE.Group();
  wingR.position.set(0.8, 1.7, 0);
  const flipperR = new THREE.Mesh(new THREE.BoxGeometry(0.25, 1.1, 0.6), blackFeatherMat);
  flipperR.position.y = -0.45;
  wingR.add(flipperR);
  group.add(wingR);

  // Orange Feet
  const legFL = new THREE.Group();
  legFL.position.set(-0.4, 0.2, 0.15);
  const footL = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.22, 0.7), orangeBeakMat);
  legFL.add(footL);
  group.add(legFL);

  const legFR = new THREE.Group();
  legFR.position.set(0.4, 0.2, 0.15);
  const footR = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.22, 0.7), orangeBeakMat);
  legFR.add(footR);
  group.add(legFR);

  return { mainGroup: group, head, wingL, wingR, legFL, legFR };
}

// ----------------------------------------------------
// 17. Talpa Di Fero (Common $9/s)
// Brown mole with brass steampunk goggles, studs, pink nose, claws
// ----------------------------------------------------
export function buildTalpaDiFeroModel(): BrainrotModelNodes {
  const group = new THREE.Group();

  const moleBrownMat = new THREE.MeshLambertMaterial({ color: 0x78350f });
  const snoutTanMat = new THREE.MeshLambertMaterial({ color: 0xd97706 });
  const pinkSkinMat = new THREE.MeshLambertMaterial({ color: 0xf472b6 });
  const brassMat = new THREE.MeshLambertMaterial({ color: 0xb45309 });
  const darkLensMat = new THREE.MeshLambertMaterial({ color: 0x18181b });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.8, roughness: 0.3 });
  const whiteClawMat = new THREE.MeshLambertMaterial({ color: 0xf8fafc });

  // Mole Body
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.5, 1.2), moleBrownMat);
  body.position.y = 1.25;
  body.castShadow = true;
  group.add(body);

  // Tan Studded Belly
  const belly = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.1, 0.1), snoutTanMat);
  belly.position.set(0, 1.2, 0.61);
  group.add(belly);

  // Metal rivets on belly
  for (let rx of [-0.3, 0.3]) {
    for (let ry of [0.95, 1.35]) {
      const rivet = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 8), steelMat);
      rivet.rotation.x = Math.PI / 2;
      rivet.position.set(rx, ry, 0.67);
      group.add(rivet);
    }
  }

  // Head Group
  const head = new THREE.Group();
  head.position.set(0, 2.3, 0);

  const headBox = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.0, 1.1), moleBrownMat);
  headBox.castShadow = true;
  head.add(headBox);

  // Tan Mole Snout
  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.45, 0.6), snoutTanMat);
  snout.position.set(0, -0.15, 0.65);
  head.add(snout);

  // Pink Nose
  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.18, 0.15), pinkSkinMat);
  nose.position.set(0, -0.05, 0.96);
  head.add(nose);

  // Steampunk Aviator Goggles
  [-0.38, 0.38].forEach((gx) => {
    // Brass Frame
    const gFrame = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.14, 16), brassMat);
    gFrame.rotation.x = Math.PI / 2;
    gFrame.position.set(gx, 0.18, 0.62);
    head.add(gFrame);

    // Dark Lens with reflection glint
    const gLens = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.16, 16), darkLensMat);
    gLens.rotation.x = Math.PI / 2;
    gLens.position.set(gx, 0.18, 0.63);
    head.add(gLens);

    const glint = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.02), whiteClawMat);
    glint.position.set(gx + 0.06, 0.24, 0.72);
    head.add(glint);
  });

  // Goggle leather strap around head
  const strap = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.14, 1.16), brassMat);
  strap.position.set(0, 0.18, 0);
  head.add(strap);

  // Rounded Pink Ears
  const earL = new THREE.Group();
  earL.position.set(-0.68, 0.4, 0);
  const earMeshL = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.08, 12), pinkSkinMat);
  earMeshL.rotation.z = Math.PI / 2;
  earL.add(earMeshL);
  head.add(earL);

  const earR = new THREE.Group();
  earR.position.set(0.68, 0.4, 0);
  const earMeshR = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.08, 12), pinkSkinMat);
  earMeshR.rotation.z = Math.PI / 2;
  earR.add(earMeshR);
  head.add(earR);

  group.add(head);

  // Powerful Mole Claws / Front Paws
  const wingL = new THREE.Group();
  wingL.position.set(-0.85, 1.4, 0.2);
  const pawL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.75, 0.5), moleBrownMat);
  pawL.position.y = -0.25;
  wingL.add(pawL);
  // 3 sharp white digging claws
  for (let ci = 0; ci < 3; ci++) {
    const claw = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.28, 0.14), whiteClawMat);
    claw.position.set(-0.14 + ci * 0.14, -0.65, 0.2);
    wingL.add(claw);
  }
  group.add(wingL);

  const wingR = new THREE.Group();
  wingR.position.set(0.85, 1.4, 0.2);
  const pawR = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.75, 0.5), moleBrownMat);
  pawR.position.y = -0.25;
  wingR.add(pawR);
  for (let ci = 0; ci < 3; ci++) {
    const claw = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.28, 0.14), whiteClawMat);
    claw.position.set(-0.14 + ci * 0.14, -0.65, 0.2);
    wingR.add(claw);
  }
  group.add(wingR);

  // Short hind feet
  const legFL = new THREE.Group();
  legFL.position.set(-0.4, 0.3, 0);
  legFL.add(new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.5, 0.6), moleBrownMat));
  group.add(legFL);

  const legFR = new THREE.Group();
  legFR.position.set(0.4, 0.3, 0);
  legFR.add(new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.5, 0.6), moleBrownMat));
  group.add(legFR);

  return { mainGroup: group, head, earL, earR, wingL, wingR, legFL, legFR };
}

// ----------------------------------------------------
// 18. Svinina Bombardino (Common $10/s)
// Pink pig encased inside heavy iron artillery bomb barrel casing
// ----------------------------------------------------
export function buildSvininaBombardinoModel(): BrainrotModelNodes {
  const group = new THREE.Group();

  const pigPinkMat = new THREE.MeshLambertMaterial({ color: 0xf9a8d4 });
  const snoutDarkPinkMat = new THREE.MeshLambertMaterial({ color: 0xec4899 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.75, roughness: 0.35 });
  const bandMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });
  const whiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const blackEyeMat = new THREE.MeshBasicMaterial({ color: 0x09090b });
  const fuseMat = new THREE.MeshLambertMaterial({ color: 0xd97706 });

  // Heavy Iron Bomb Barrel (horizontal cylinder body)
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 1.8, 20), ironMat);
  barrel.rotation.x = Math.PI / 2;
  barrel.position.y = 1.25;
  barrel.castShadow = true;
  group.add(barrel);

  // Steel Reinforcement Bands with Rivets
  [-0.55, 0.55].forEach((bz) => {
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.18, 20), bandMat);
    band.rotation.x = Math.PI / 2;
    band.position.set(0, 1.25, bz);
    group.add(band);
  });

  // Bomb Back Cap & Fuse
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.25, 16), bandMat);
  cap.rotation.x = Math.PI / 2;
  cap.position.set(0, 1.25, -1.0);
  group.add(cap);

  const fuse = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.45, 8), fuseMat);
  fuse.position.set(0, 1.55, -1.05);
  fuse.rotation.x = -0.4;
  group.add(fuse);

  // Spark at fuse tip
  const sparkMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
  const spark = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), sparkMat);
  spark.position.set(0, 1.78, -1.15);
  group.add(spark);

  // Pig Head Group (Peeking out from the front of the barrel)
  const head = new THREE.Group();
  head.position.set(0, 1.3, 0.85);

  const headBox = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.95, 0.85), pigPinkMat);
  headBox.castShadow = true;
  head.add(headBox);

  // Big Pig Snout
  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.42, 0.35), snoutDarkPinkMat);
  snout.position.set(0, -0.15, 0.55);
  head.add(snout);

  // Nostrils
  [-0.14, 0.14].forEach((nx) => {
    const nostril = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.15, 0.05), bandMat);
    nostril.position.set(nx, -0.15, 0.74);
    head.add(nostril);
  });

  // Big expressive dark eyes with white reflection pupils
  [-0.32, 0.32].forEach((ex) => {
    const eyeBase = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.22, 0.05), blackEyeMat);
    eyeBase.position.set(ex, 0.16, 0.44);
    head.add(eyeBase);

    const pupil = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.04), whiteMat);
    pupil.position.set(ex + 0.04, 0.2, 0.47);
    head.add(pupil);
  });

  // Pointy Pig Ears
  const earL = new THREE.Group();
  earL.position.set(-0.45, 0.55, 0.1);
  const earMeshL = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.38, 8), pigPinkMat);
  earMeshL.rotation.z = 0.35;
  earL.add(earMeshL);
  head.add(earL);

  const earR = new THREE.Group();
  earR.position.set(0.45, 0.55, 0.1);
  const earMeshR = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.38, 8), pigPinkMat);
  earMeshR.rotation.z = -0.35;
  earR.add(earMeshR);
  head.add(earR);

  group.add(head);

  // 4 Little Pink Trotters (Legs)
  const legFL = new THREE.Group();
  legFL.position.set(-0.5, 0.3, 0.6);
  legFL.add(new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.55, 0.35), pigPinkMat));
  group.add(legFL);

  const legFR = new THREE.Group();
  legFR.position.set(0.5, 0.3, 0.6);
  legFR.add(new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.55, 0.35), pigPinkMat));
  group.add(legFR);

  const legBL = new THREE.Group();
  legBL.position.set(-0.5, 0.3, -0.6);
  legBL.add(new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.55, 0.35), pigPinkMat));
  group.add(legBL);

  const legBR = new THREE.Group();
  legBR.position.set(0.5, 0.3, -0.6);
  legBR.add(new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.55, 0.35), pigPinkMat));
  group.add(legBR);

  return { mainGroup: group, head, earL, earR, legFL, legFR, legBL, legBR };
}

// ----------------------------------------------------
// 19. Fishini Mechinini (Cyber Mech with Pilot & Waving Arms)
// ----------------------------------------------------
export function buildFishiniMechininiModel(): BrainrotModelNodes {
  const group = new THREE.Group();

  const limeMat = new THREE.MeshLambertMaterial({ color: 0x4ade80 });
  const darkLimeMat = new THREE.MeshLambertMaterial({ color: 0x22c55e });
  const yellowMat = new THREE.MeshLambertMaterial({ color: 0xfacc15 });
  const cyanGlowMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const pilotSkinMat = new THREE.MeshLambertMaterial({ color: 0xfde047 });
  const pilotSuitMat = new THREE.MeshLambertMaterial({ color: 0x2563eb });
  const blackEyeMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });
  const whiteMat = new THREE.MeshLambertMaterial({ color: 0xffffff });

  // Main Mech Chassis (Torso)
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.1, 1.2), limeMat);
  chassis.position.y = 1.35;
  chassis.castShadow = true;
  group.add(chassis);

  // Front Control Screen with glowing cyan display
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.65, 0.42), cyanGlowMat);
  screen.position.set(0, 1.35, 0.61);
  group.add(screen);

  // Chest Armor Grill Lines
  [-0.14, 0.14].forEach((gy) => {
    const grill = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.05, 0.04), darkLimeMat);
    grill.position.set(0, 1.1 + gy, 0.61);
    group.add(grill);
  });

  // Cockpit Collar Frame
  const collar = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.22, 1.1), darkLimeMat);
  collar.position.set(0, 1.95, 0);
  group.add(collar);

  // Transparent Cockpit Glass Dome
  const domeMat = new THREE.MeshLambertMaterial({
    color: 0xcffafe,
    transparent: true,
    opacity: 0.5,
    side: THREE.DoubleSide,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.72, 16, 14), domeMat);
  dome.position.set(0, 2.05, 0);
  group.add(dome);

  // Pilot Inside Cockpit (Roblox-style pilot character)
  const head = new THREE.Group();
  head.position.set(0, 1.95, 0);

  const pilotTorso = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.38, 0.26), pilotSuitMat);
  head.add(pilotTorso);

  const pilotHead = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.3), pilotSkinMat);
  pilotHead.position.set(0, 0.35, 0);
  head.add(pilotHead);

  // Pilot Eyes
  [-0.08, 0.08].forEach((px) => {
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.04), blackEyeMat);
    eye.position.set(px, 0.36, 0.16);
    head.add(eye);
    const glint = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.025, 0.05), whiteMat);
    glint.position.set(px + 0.02, 0.38, 0.17);
    head.add(glint);
  });

  group.add(head);

  // Antenna on top with blinking sphere
  const antPole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.45, 8), darkLimeMat);
  antPole.position.set(0, 2.78, 0);
  group.add(antPole);
  const antBulb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 10), yellowMat);
  antBulb.position.set(0, 3.02, 0);
  group.add(antBulb);

  // Left Arm (Dynamic Cybernetic Manipulator)
  const wingL = new THREE.Group();
  wingL.position.set(-1.0, 1.5, 0);
  const armL = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.85, 0.38), limeMat);
  armL.position.y = -0.4;
  wingL.add(armL);
  const handL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.32, 0.35), yellowMat);
  handL.position.set(0, -0.9, 0);
  wingL.add(handL);
  group.add(wingL);

  // Right Arm (Waving Cybernetic Arm)
  const wingR = new THREE.Group();
  wingR.position.set(1.0, 1.5, 0);
  const armR = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.85, 0.38), limeMat);
  armR.position.y = -0.4;
  wingR.add(armR);
  const handR = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.32, 0.35), yellowMat);
  handR.position.set(0, -0.9, 0);
  wingR.add(handR);
  group.add(wingR);

  // Cybernetic Mech Legs
  const legFL = new THREE.Group();
  legFL.position.set(-0.5, 0.5, 0);
  const legLMesh = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.8, 0.44), darkLimeMat);
  legFL.add(legLMesh);
  const footL = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.22, 0.65), yellowMat);
  footL.position.set(0, -0.4, 0.1);
  legFL.add(footL);
  group.add(legFL);

  const legFR = new THREE.Group();
  legFR.position.set(0.5, 0.5, 0);
  const legRMesh = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.8, 0.44), darkLimeMat);
  legFR.add(legRMesh);
  const footR = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.22, 0.65), yellowMat);
  footR.position.set(0, -0.4, 0.1);
  legFR.add(footR);
  group.add(legFR);

  return { mainGroup: group, head, wingL, wingR, armL: wingL, armR: wingR, legFL, legFR };
}

// ----------------------------------------------------
// 20. Coconut (The Classic Coconut with animated palm fronds & arms)
// ----------------------------------------------------
export function buildCoconutModel(): BrainrotModelNodes {
  const group = new THREE.Group();

  const cocoMat = new THREE.MeshLambertMaterial({ color: 0x5c3317 });
  const palmMat = new THREE.MeshLambertMaterial({ color: 0x16a34a });
  const whiteMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  const blackMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });

  // Spherical coconut body
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.9, 18, 16), cocoMat);
  body.position.y = 1.05;
  body.scale.set(1.0, 1.15, 1.0);
  body.castShadow = true;
  group.add(body);

  // Big expressive cartoon eyes
  [-0.26, 0.26].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 12), whiteMat);
    eye.position.set(ex, 1.15, 0.82);
    eye.scale.set(1.0, 1.25, 0.45);
    group.add(eye);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), blackMat);
    pupil.position.set(ex, 1.15, 0.93);
    pupil.scale.set(1.0, 1.25, 0.45);
    group.add(pupil);
  });

  // Animated Palm Leaves on top
  const trunk = new THREE.Group();
  trunk.position.set(0, 2.1, 0);

  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2;
    const leafGeo = new THREE.BoxGeometry(0.3, 0.08, 1.1);
    const leaf = new THREE.Mesh(leafGeo, palmMat);
    leaf.position.set(Math.sin(angle) * 0.5, 0.05, Math.cos(angle) * 0.5);
    leaf.rotation.y = angle;
    leaf.rotation.x = 0.35;
    trunk.add(leaf);
  }
  group.add(trunk);

  // Cute Little Wooden Arms
  const wingL = new THREE.Group();
  wingL.position.set(-0.95, 1.1, 0);
  const armL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.65, 0.24), cocoMat);
  armL.position.y = -0.3;
  wingL.add(armL);
  group.add(wingL);

  const wingR = new THREE.Group();
  wingR.position.set(0.95, 1.1, 0);
  const armR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.65, 0.24), cocoMat);
  armR.position.y = -0.3;
  wingR.add(armR);
  group.add(wingR);

  // Little Feet
  const legFL = new THREE.Group();
  legFL.position.set(-0.35, 0.2, 0);
  legFL.add(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.35, 0.45), cocoMat));
  group.add(legFL);

  const legFR = new THREE.Group();
  legFR.position.set(0.35, 0.2, 0);
  legFR.add(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.35, 0.45), cocoMat));
  group.add(legFR);

  return { mainGroup: group, trunk, wingL, wingR, armL: wingL, armR: wingR, legFL, legFR };
}

// ----------------------------------------------------
// 21. Tirilikalika Tirilikalika (Rooster on AC compressor unit on robotic bird legs) - $42.5M/s Mythic
// ----------------------------------------------------
export function buildTirilikalikaModel(): BrainrotModelNodes {
  const group = new THREE.Group();

  // Materials
  const acWhiteMat = new THREE.MeshLambertMaterial({ color: 0xe2e8f0 }); // Off-white compressor unit
  const acMetalMat = new THREE.MeshLambertMaterial({ color: 0x94a3b8 });
  const darkVentMat = new THREE.MeshBasicMaterial({ color: 0x1e293b });
  const spokeMat = new THREE.MeshLambertMaterial({ color: 0xcbd5e1 });
  const cordMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });
  const roosterYellowMat = new THREE.MeshLambertMaterial({ color: 0xfacc15 });
  const roosterCombRedMat = new THREE.MeshLambertMaterial({ color: 0xdc2626 });
  const beakOrangeMat = new THREE.MeshLambertMaterial({ color: 0xf97316 });
  const eyeWhiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const eyeBlackMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
  const robotLegMat = new THREE.MeshLambertMaterial({ color: 0x475569 });
  const robotFootMat = new THREE.MeshLambertMaterial({ color: 0x334155 });

  // 1. AC Compressor Outdoor Unit Body
  const acBody = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.25, 0.95), acWhiteMat);
  acBody.position.y = 1.35;
  acBody.castShadow = true;
  group.add(acBody);

  // Top cover plate with slight overhang
  const acTop = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.08, 1.01), acMetalMat);
  acTop.position.set(0, 1.35 + 1.25 / 2 + 0.04, 0);
  group.add(acTop);

  // Circular fan vent recessed in front
  const fanBacking = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 18), darkVentMat);
  fanBacking.rotation.x = Math.PI / 2;
  fanBacking.position.set(0, 1.35, 0.48);
  group.add(fanBacking);

  // Center hub
  const fanHub = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.08, 14), acMetalMat);
  fanHub.rotation.x = Math.PI / 2;
  fanHub.position.set(0, 1.35, 0.5);
  group.add(fanHub);

  // Fan grill blades / spokes (8 radial spokes)
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4;
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.04, 0.03), spokeMat);
    spoke.position.set(0, 1.35, 0.495);
    spoke.rotation.z = angle;
    group.add(spoke);
  }

  // Side vent louvers on right side
  for (let s = 0; s < 4; s++) {
    const louver = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.05, 0.42), darkVentMat);
    louver.position.set(0.81, 1.15 + s * 0.14, 0.05);
    group.add(louver);
  }

  // Trailing power cord with plug on right-back
  const cordBase = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.16), cordMat);
  cordBase.position.set(0.82, 1.0, -0.2);
  group.add(cordBase);

  const cordSegment1 = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.35, 0.07), cordMat);
  cordSegment1.position.set(0.92, 0.85, -0.2);
  cordSegment1.rotation.z = -0.3;
  group.add(cordSegment1);

  const cordSegment2 = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.32), cordMat);
  cordSegment2.position.set(0.98, 0.68, -0.35);
  group.add(cordSegment2);

  const plug = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.22), robotFootMat);
  plug.position.set(0.98, 0.68, -0.52);
  group.add(plug);

  // 2. Rooster Head & Feathers mounted on top
  const head = new THREE.Group();
  head.position.set(0, 2.0, 0.05);

  // Rooster body / plumage base
  const roosterBase = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.45, 0.68), roosterYellowMat);
  roosterBase.position.y = 0.2;
  head.add(roosterBase);

  // Head block
  const roosterHead = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.62, 0.58), roosterYellowMat);
  roosterHead.position.set(0, 0.65, 0.08);
  head.add(roosterHead);

  // Rooster Comb (red jagged crest on top)
  const combSegments = [
    { y: 1.02, z: 0.18, h: 0.22, d: 0.16 },
    { y: 1.12, z: 0.04, h: 0.36, d: 0.18 },
    { y: 1.18, z: -0.12, h: 0.44, d: 0.18 },
    { y: 1.08, z: -0.28, h: 0.30, d: 0.16 },
  ];
  combSegments.forEach((seg) => {
    const comb = new THREE.Mesh(new THREE.BoxGeometry(0.16, seg.h, seg.d), roosterCombRedMat);
    comb.position.set(0, seg.y, seg.z);
    head.add(comb);
  });

  // Beak (sharp orange voxel beak)
  const beak = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.32), beakOrangeMat);
  beak.position.set(0, 0.58, 0.45);
  head.add(beak);

  // Wattles (red hanging under beak)
  const wattleL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.22, 0.14), roosterCombRedMat);
  wattleL.position.set(-0.09, 0.38, 0.38);
  head.add(wattleL);

  const wattleR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.22, 0.14), roosterCombRedMat);
  wattleR.position.set(0.09, 0.38, 0.38);
  head.add(wattleR);

  // Eyes (white square plates with black pupils)
  [-0.32, 0.32].forEach((xSide) => {
    const eyePlate = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.18, 0.18), eyeWhiteMat);
    eyePlate.position.set(xSide, 0.72, 0.16);
    head.add(eyePlate);

    const pupil = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.1, 0.1), eyeBlackMat);
    pupil.position.set(xSide > 0 ? xSide + 0.005 : xSide - 0.005, 0.72, 0.18);
    head.add(pupil);
  });

  // Tail feathers spreading backward
  for (let t = 0; t < 3; t++) {
    const tailFeather = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.55 - t * 0.08, 0.42), roosterYellowMat);
    tailFeather.position.set((t - 1) * 0.18, 0.5, -0.45);
    tailFeather.rotation.x = -0.45;
    head.add(tailFeather);
  }

  group.add(head);

  // 3. Robotic Bird Legs
  const buildRobotLeg = (xPos: number) => {
    const leg = new THREE.Group();
    leg.position.set(xPos, 0.75, 0);

    // Hip mount
    const hip = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.18, 0.3), robotFootMat);
    hip.position.y = -0.05;
    leg.add(hip);

    // Upper mechanical thigh
    const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.38, 0.18), robotLegMat);
    thigh.position.set(0, -0.25, 0.02);
    leg.add(thigh);

    // Knee actuator
    const knee = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.22), robotFootMat);
    knee.position.set(0, -0.45, 0.04);
    leg.add(knee);

    // Lower robotic shin
    const shin = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.35, 0.14), robotLegMat);
    shin.position.set(0, -0.62, 0);
    leg.add(shin);

    // Talon foot with 3 toes forward and 1 spur back
    const foot = new THREE.Group();
    foot.position.set(0, -0.72, 0);

    // Center toe
    const toeC = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.32), robotFootMat);
    toeC.position.set(0, 0, 0.16);
    foot.add(toeC);

    // Left toe
    const toeL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 0.26), robotFootMat);
    toeL.position.set(-0.12, 0, 0.12);
    toeL.rotation.y = 0.35;
    foot.add(toeL);

    // Right toe
    const toeR = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 0.26), robotFootMat);
    toeR.position.set(0.12, 0, 0.12);
    toeR.rotation.y = -0.35;
    foot.add(toeR);

    // Back spur
    const spur = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.08, 0.14), robotFootMat);
    spur.position.set(0, 0, -0.1);
    foot.add(spur);

    leg.add(foot);
    return leg;
  };

  const legFL = buildRobotLeg(-0.42);
  const legFR = buildRobotLeg(0.42);
  group.add(legFL);
  group.add(legFR);

  return { mainGroup: group, head, legFL, legFR };
}

// ----------------------------------------------------
// 22. Rhino Tosterino (Rhino body toaster with 2 toasts) - $2.15K/s Mythic
// ----------------------------------------------------
export function buildRhinoTosterinoModel(): BrainrotModelNodes {
  const group = new THREE.Group();

  const toasterSteelMat = new THREE.MeshLambertMaterial({ color: 0x94a3b8 }); // Metallic grey toaster body
  const slotDarkMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
  const toastCrustMat = new THREE.MeshLambertMaterial({ color: 0x78350f }); // Brown bread crust
  const toastCenterMat = new THREE.MeshLambertMaterial({ color: 0xfde047 }); // Golden toasted center
  const rhinoHideMat = new THREE.MeshLambertMaterial({ color: 0xd6d3d1 }); // Studded beige/stone rhino hide
  const hornMat = new THREE.MeshLambertMaterial({ color: 0xf5f5f4 }); // White massive horn
  const blackMat = new THREE.MeshBasicMaterial({ color: 0x09090b });
  const cyanEyeMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const whiteEyeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

  // 1. Toaster Body
  const toasterBody = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.05, 1.6), toasterSteelMat);
  toasterBody.position.y = 1.05;
  toasterBody.castShadow = true;
  group.add(toasterBody);

  // Top rim & recessed slots
  [-0.26, 0.26].forEach((xSlot) => {
    const slot = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, 1.25), slotDarkMat);
    slot.position.set(xSlot, 1.05 + 1.05 / 2 + 0.02, 0);
    group.add(slot);
  });

  // Two thick slices of golden toasted bread popping out!
  let toast1: THREE.Group | undefined;
  let toast2: THREE.Group | undefined;
  [-0.26, 0.26].forEach((xSlot, idx) => {
    const toastGroup = new THREE.Group();
    const hOffset = idx === 0 ? 0.38 : 0.48; // One slice slightly taller
    toastGroup.position.set(xSlot, 1.55 + hOffset / 2, -0.05);

    // Crust
    const crust = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.75, 0.95), toastCrustMat);
    toastGroup.add(crust);

    // Golden toasted inner slice
    const center = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.62, 0.8), toastCenterMat);
    toastGroup.add(center);

    if (idx === 0) toast1 = toastGroup;
    else toast2 = toastGroup;

    group.add(toastGroup);
  });

  // Toaster side lever / slider & knobs on left side
  const leverSlot = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.5, 0.06), slotDarkMat);
  leverSlot.position.set(0.66, 1.1, 0.35);
  group.add(leverSlot);

  const leverHandle = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.12), blackMat);
  leverHandle.position.set(0.72, 1.18, 0.35);
  group.add(leverHandle);

  const dialKnob1 = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.08, 12), blackMat);
  dialKnob1.rotation.z = Math.PI / 2;
  dialKnob1.position.set(0.66, 0.9, -0.15);
  group.add(dialKnob1);

  const dialKnob2 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.08, 12), blackMat);
  dialKnob2.rotation.z = Math.PI / 2;
  dialKnob2.position.set(0.66, 0.75, -0.32);
  group.add(dialKnob2);

  // 2. Rhino Head & Snout (front of toaster)
  const head = new THREE.Group();
  head.position.set(0, 1.1, 0.8);

  const headMesh = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.9, 0.9), rhinoHideMat);
  headMesh.position.set(0, 0.1, 0.42);
  head.add(headMesh);

  // Massive Curved Front Horn
  const hornBase = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.38, 0.38), hornMat);
  hornBase.position.set(0, 0.5, 0.75);
  hornBase.rotation.x = -0.25;
  head.add(hornBase);

  const hornMid = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.45, 0.32), hornMat);
  hornMid.position.set(0, 0.85, 0.82);
  hornMid.rotation.x = -0.45;
  head.add(hornMid);

  const hornTip = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.42, 0.22), hornMat);
  hornTip.position.set(0, 1.22, 0.96);
  hornTip.rotation.x = -0.65;
  head.add(hornTip);

  // Secondary Smaller Horn behind main horn
  const smallHorn = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.3, 0.24), hornMat);
  smallHorn.position.set(0, 0.62, 0.42);
  smallHorn.rotation.x = -0.2;
  head.add(smallHorn);

  // Rhino Ears (pointed, angled outwards)
  [-0.45, 0.45].forEach((xEar) => {
    const ear = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.35, 0.16), rhinoHideMat);
    ear.position.set(xEar, 0.65, 0.18);
    ear.rotation.z = xEar > 0 ? -0.4 : 0.4;
    ear.rotation.x = -0.2;
    head.add(ear);
  });

  // Big Cartoon Eye with cyan iris
  [-0.48, 0.48].forEach((xEye) => {
    const eyeWhite = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.26, 0.26), whiteEyeMat);
    eyeWhite.position.set(xEye, 0.18, 0.48);
    head.add(eyeWhite);

    const eyeIris = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.18, 0.18), cyanEyeMat);
    eyeIris.position.set(xEye > 0 ? xEye + 0.005 : xEye - 0.005, 0.18, 0.48);
    head.add(eyeIris);

    const eyePupil = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.1, 0.1), blackMat);
    eyePupil.position.set(xEye > 0 ? xEye + 0.01 : xEye - 0.01, 0.18, 0.5);
    head.add(eyePupil);
  });

  // Square Rhino Jaw & Teeth
  const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.32, 0.65), rhinoHideMat);
  jaw.position.set(0, -0.32, 0.55);
  head.add(jaw);

  group.add(head);

  // 3. Sturdy Rhino Legs
  const buildRhinoLeg = (x: number, z: number) => {
    const leg = new THREE.Group();
    leg.position.set(x, 0.52, z);
    const legMesh = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.6, 0.38), rhinoHideMat);
    legMesh.position.y = -0.15;
    leg.add(legMesh);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.44), hornMat);
    foot.position.set(0, -0.42, 0.03);
    leg.add(foot);
    return leg;
  };

  const legFL = buildRhinoLeg(-0.48, 0.55);
  const legFR = buildRhinoLeg(0.48, 0.55);
  const legBL = buildRhinoLeg(-0.48, -0.55);
  const legBR = buildRhinoLeg(0.48, -0.55);
  group.add(legFL);
  group.add(legFR);
  group.add(legBL);
  group.add(legBR);

  return { mainGroup: group, head, legFL, legFR, legBL, legBR, wingL: toast1, wingR: toast2 };
}

// ----------------------------------------------------
// 23. Frigo Camelo (Camel with Refrigerator body wearing brown lace-up shoes) - $2K/s Mythic
// ----------------------------------------------------
export function buildFrigoCameloModel(): BrainrotModelNodes {
  const group = new THREE.Group();

  const fridgeWhiteMat = new THREE.MeshLambertMaterial({ color: 0xf8fafc }); // Bright clean appliance white
  const handleGreyMat = new THREE.MeshLambertMaterial({ color: 0x64748b });
  const seamDarkMat = new THREE.MeshBasicMaterial({ color: 0x334155 });
  const camelFurMat = new THREE.MeshLambertMaterial({ color: 0xb45309 }); // Warm camel brown
  const nosePadMat = new THREE.MeshLambertMaterial({ color: 0x451a03 });
  const shoeLeatherMat = new THREE.MeshLambertMaterial({ color: 0x78350f }); // Brown leather shoes
  const shoeSoleMat = new THREE.MeshLambertMaterial({ color: 0x3e1a06 });
  const laceWhiteMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });
  const eyeBlackMat = new THREE.MeshBasicMaterial({ color: 0x09090b });
  const eyeGlintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

  // 1. Refrigerator Torso
  const fridge = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.95, 1.15), fridgeWhiteMat);
  fridge.position.y = 1.55;
  fridge.castShadow = true;
  group.add(fridge);

  // Door division seam (between upper freezer and lower fridge)
  const seam = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.05, 1.16), seamDarkMat);
  seam.position.set(0, 1.85, 0);
  group.add(seam);

  // Vertical Door Handles on right side of front
  const upperHandle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 0.12), handleGreyMat);
  upperHandle.position.set(0.42, 2.15, 0.62);
  group.add(upperHandle);

  const lowerHandle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.58, 0.12), handleGreyMat);
  lowerHandle.position.set(0.42, 1.45, 0.62);
  group.add(lowerHandle);

  // 2. Camel Neck & Head
  const head = new THREE.Group();
  head.position.set(0, 1.45, 0.58);

  // Lower neck segment protruding from fridge front
  const neckBase = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 0.48), camelFurMat);
  neckBase.position.set(0, 0.1, 0.2);
  head.add(neckBase);

  // Angled long camel neck extending up and forward
  const neckMid = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.85, 0.42), camelFurMat);
  neckMid.position.set(0, 0.58, 0.38);
  neckMid.rotation.x = -0.42;
  head.add(neckMid);

  // Upper neck segment
  const neckTop = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.55, 0.44), camelFurMat);
  neckTop.position.set(0, 1.05, 0.58);
  head.add(neckTop);

  // Camel Head
  const camelHead = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.48, 0.72), camelFurMat);
  camelHead.position.set(0, 1.35, 0.78);
  head.add(camelHead);

  // Snout & dark nose pad
  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.32, 0.36), camelFurMat);
  snout.position.set(0, 1.25, 1.2);
  head.add(snout);

  const nosePad = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.18, 0.14), nosePadMat);
  nosePad.position.set(0, 1.32, 1.4);
  head.add(nosePad);

  // Rounded Camel Ears
  [-0.24, 0.24].forEach((xEar) => {
    const ear = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.24, 0.16), camelFurMat);
    ear.position.set(xEar, 1.62, 0.65);
    ear.rotation.z = xEar > 0 ? -0.3 : 0.3;
    head.add(ear);
  });

  // Expressive camel eyes
  [-0.27, 0.27].forEach((xEye) => {
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.16, 0.16), eyeBlackMat);
    eye.position.set(xEye, 1.42, 0.85);
    head.add(eye);

    const glint = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, 0.06), eyeGlintMat);
    glint.position.set(xEye > 0 ? xEye + 0.005 : xEye - 0.005, 1.45, 0.88);
    head.add(glint);
  });

  group.add(head);

  // 3. Camel Legs wearing stylish brown lace-up shoes
  const buildCamelShoeLeg = (xPos: number) => {
    const leg = new THREE.Group();
    leg.position.set(xPos, 0.6, 0);

    // Slender camel leg
    const camelShin = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.48, 0.26), camelFurMat);
    camelShin.position.y = -0.15;
    leg.add(camelShin);

    // Brown leather shoe
    const shoeGroup = new THREE.Group();
    shoeGroup.position.set(0, -0.42, 0.06);

    const shoeUpper = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.34, 0.62), shoeLeatherMat);
    shoeUpper.position.y = 0.08;
    shoeGroup.add(shoeUpper);

    // Dark thick sole
    const shoeSole = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.66), shoeSoleMat);
    shoeSole.position.y = -0.12;
    shoeGroup.add(shoeSole);

    // White / grey laces across top of shoe (3 horizontal lace stripes)
    for (let l = 0; l < 3; l++) {
      const lace = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 0.06), laceWhiteMat);
      lace.position.set(0, 0.25, 0.04 + l * 0.12);
      shoeGroup.add(lace);
    }

    leg.add(shoeGroup);
    return leg;
  };

  const legFL = buildCamelShoeLeg(-0.35);
  const legFR = buildCamelShoeLeg(0.35);
  group.add(legFL);
  group.add(legFR);

  return { mainGroup: group, head, legFL, legFR };
}

// ----------------------------------------------------
// 24. Antonioo (Green studded gentleman in green suit, glasses & beanie) - $125M/s Mythic
// ----------------------------------------------------
export function buildAntoniooModel(): BrainrotModelNodes {
  const group = new THREE.Group();

  const skinGreenMat = new THREE.MeshLambertMaterial({ color: 0x84cc16 }); // Vibrant stud lime/green
  const suitGreenMat = new THREE.MeshLambertMaterial({ color: 0x166534 }); // Dark forest green suit
  const tieGreenMat = new THREE.MeshLambertMaterial({ color: 0x15803d });
  const beanieGreenMat = new THREE.MeshLambertMaterial({ color: 0x14532d }); // Dark beanie
  const shirtWhiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const beltBrownMat = new THREE.MeshLambertMaterial({ color: 0x78350f });
  const buckleSilverMat = new THREE.MeshLambertMaterial({ color: 0xe2e8f0 });
  const shoeBrownMat = new THREE.MeshLambertMaterial({ color: 0x582508 });
  const glassesBlackMat = new THREE.MeshBasicMaterial({ color: 0x09090b });
  const eyeWhiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const eyePupilMat = new THREE.MeshBasicMaterial({ color: 0x000000 });

  // 1. Legs in Green Suit Trousers & Brown Dress Shoes
  const buildAntonioLeg = (xPos: number) => {
    const leg = new THREE.Group();
    leg.position.set(xPos, 0.65, 0);

    // Suit pants
    const pants = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.65, 0.36), suitGreenMat);
    pants.position.y = -0.15;
    leg.add(pants);

    // Brown dress shoe
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.22, 0.58), shoeBrownMat);
    shoe.position.set(0, -0.52, 0.08);
    leg.add(shoe);

    return leg;
  };

  const legFL = buildAntonioLeg(-0.25);
  const legFR = buildAntonioLeg(0.25);
  group.add(legFL);
  group.add(legFR);

  // 2. Torso with Suit, Shirt, Tie & Belt
  const torsoGroup = new THREE.Group();
  torsoGroup.position.y = 1.35;

  // Main jacket torso
  const jacket = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.85, 0.5), suitGreenMat);
  jacket.position.y = 0.12;
  torsoGroup.add(jacket);

  // White collared shirt opening at neck
  const shirtCollar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 0.04), shirtWhiteMat);
  shirtCollar.position.set(0, 0.32, 0.26);
  torsoGroup.add(shirtCollar);

  // Green necktie
  const tie = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.45, 0.06), tieGreenMat);
  tie.position.set(0, 0.25, 0.28);
  torsoGroup.add(tie);

  // Brown leather belt with silver buckle
  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.14, 0.52), beltBrownMat);
  belt.position.set(0, -0.25, 0);
  torsoGroup.add(belt);

  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.16, 0.04), buckleSilverMat);
  buckle.position.set(0, -0.25, 0.27);
  torsoGroup.add(buckle);

  group.add(torsoGroup);

  // 3. Arms on Hips (Assertive Businessman Pose)
  const armL = new THREE.Group();
  armL.position.set(-0.48, 1.45, 0);
  // Upper arm angled outwards
  const armLUpper = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.45, 0.26), suitGreenMat);
  armLUpper.position.set(-0.14, -0.15, 0);
  armLUpper.rotation.z = -0.45;
  armL.add(armLUpper);
  // Hand on hip
  const handL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.22), skinGreenMat);
  handL.position.set(-0.06, -0.42, 0.12);
  armL.add(handL);
  group.add(armL);

  const armR = new THREE.Group();
  armR.position.set(0.48, 1.45, 0);
  const armRUpper = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.45, 0.26), suitGreenMat);
  armRUpper.position.set(0.14, -0.15, 0);
  armRUpper.rotation.z = 0.45;
  armR.add(armRUpper);
  const handR = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.22), skinGreenMat);
  handR.position.set(0.06, -0.42, 0.12);
  armR.add(handR);
  group.add(armR);

  // 4. Head, Beanie & Thick Black Glasses
  const head = new THREE.Group();
  head.position.set(0, 2.05, 0);

  // Green humanoid head
  const headMesh = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.68, 0.68), skinGreenMat);
  head.add(headMesh);

  // Green ribbed beanie hat with folded cuff
  const beanieBase = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.2, 0.74), beanieGreenMat);
  beanieBase.position.y = 0.35;
  head.add(beanieBase);

  const beanieDome = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.26, 0.68), beanieGreenMat);
  beanieDome.position.y = 0.52;
  head.add(beanieDome);

  const beanieTip = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.18, 0.52), beanieGreenMat);
  beanieTip.position.y = 0.68;
  head.add(beanieTip);

  // Thick black rectangular glasses frame
  [-0.18, 0.18].forEach((xEye) => {
    // Glass rim box
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.24, 0.05), glassesBlackMat);
    frame.position.set(xEye, 0.05, 0.36);
    head.add(frame);

    // Big white eye inside frame
    const eyeWhite = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.06), eyeWhiteMat);
    eyeWhite.position.set(xEye, 0.05, 0.37);
    head.add(eyeWhite);

    // Black pupil
    const pupil = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.07), eyePupilMat);
    pupil.position.set(xEye, 0.05, 0.38);
    head.add(pupil);
  });

  // Glasses bridge between lenses
  const glassesBridge = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.05, 0.05), glassesBlackMat);
  glassesBridge.position.set(0, 0.08, 0.36);
  head.add(glassesBridge);

  // Glasses side temple arms
  [-0.35, 0.35].forEach((xSide) => {
    const temple = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.36), glassesBlackMat);
    temple.position.set(xSide, 0.08, 0.16);
    head.add(temple);
  });

  group.add(head);

  return { mainGroup: group, head, armL, armR, legFL, legFR };
}

// ----------------------------------------------------
// GARBAGZILLA (ETERNAL / TRANSFORMER)
// Giant Green Garbage Truck Robot (Taller than player)
// Articulated for seamless truck <-> robot transformation!
// ----------------------------------------------------
export function buildGarbagzillaModel(forceRobot: boolean = false): BrainrotModelNodes {
  const mainGroup = new THREE.Group();
  mainGroup.name = 'Garbagzilla_Root';

  const scale = 1.22;
  mainGroup.scale.set(scale, scale, scale);

  // Remodeled PBR Transformer Materials
  const greenMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.36, metalness: 0.34 });
  const darkGreenMat = new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.44, metalness: 0.4 });
  const lightGreenMat = new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.3, metalness: 0.25 });
  const grillBlackMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5, metalness: 0.65 });
  const windshieldMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.1, metalness: 0.88 });
  const yellowLightMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.15,
    roughness: 0.22,
  });
  const cyanOpticMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 1.5,
    roughness: 0.18,
  });
  const hazardYellowMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.38, metalness: 0.22 });
  const hazardBlackMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.55, metalness: 0.25 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.88, metalness: 0.08 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.28, metalness: 0.82 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.42, metalness: 0.72 });
  const gunmetalMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.46, metalness: 0.68 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.18, metalness: 0.9 });

  const gzBeacons: THREE.Mesh[] = [];

  // ==========================================
  // 1. REMODELED ROBOT MODE (Transformer Juggernaut)
  // ==========================================
  const robotGroup = new THREE.Group();
  robotGroup.name = 'Garbagzilla_Robot';

  // Pelvis / Waist Core with armor skirts & hydraulic core
  const pelvisGroup = new THREE.Group();
  pelvisGroup.position.set(0, 1.92, 0);
  const pelvisCore = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.52, 0.82), gunmetalMat);
  pelvisGroup.add(pelvisCore);
  const codpiece = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.62, 0.94), darkGreenMat);
  codpiece.position.set(0, -0.02, 0.06);
  pelvisGroup.add(codpiece);
  const waistPlate = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.18, 0.98), hazardYellowMat);
  waistPlate.position.set(0, 0.16, 0.06);
  pelvisGroup.add(waistPlate);
  [-0.68, 0.68].forEach((xSkirt) => {
    const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.46, 0.76), greenMat);
    skirt.position.set(xSkirt, -0.05, 0);
    skirt.rotation.z = xSkirt > 0 ? -0.16 : 0.16;
    pelvisGroup.add(skirt);
  });
  robotGroup.add(pelvisGroup);

  // Waist Spine Connector
  const waistSpine = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.44, 0.42, 10), metalMat);
  waistSpine.position.set(0, 2.28, 0);
  robotGroup.add(waistSpine);

  // Torso / Chest (Sculpted Split Garbage Truck Cab)
  const torsoGroup = new THREE.Group();
  torsoGroup.name = 'Garbagzilla_Torso';
  torsoGroup.position.set(0, 2.86, 0);

  const chestCore = new THREE.Mesh(new THREE.BoxGeometry(1.56, 1.18, 1.18), darkGreenMat);
  torsoGroup.add(chestCore);

  // Angled split cab chest armor panels
  [-0.48, 0.48].forEach((xPanel) => {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.05, 0.34), greenMat);
    panel.position.set(xPanel, 0.04, 0.56);
    panel.rotation.y = xPanel > 0 ? -0.14 : 0.14;
    torsoGroup.add(panel);

    const glass = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.4, 0.1), windshieldMat);
    glass.position.set(xPanel, 0.34, 0.71);
    glass.rotation.y = xPanel > 0 ? -0.14 : 0.14;
    glass.rotation.x = -0.12;
    torsoGroup.add(glass);

    const wiper = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.03, 0.04), gunmetalMat);
    wiper.position.set(xPanel, 0.18, 0.76);
    wiper.rotation.z = xPanel > 0 ? 0.25 : -0.25;
    torsoGroup.add(wiper);
  });

  // Glowing cyan spark reactor core in chest center
  const reactorFrame = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.16, 12), gunmetalMat);
  reactorFrame.rotation.x = Math.PI / 2;
  reactorFrame.position.set(0, 0.34, 0.65);
  torsoGroup.add(reactorFrame);
  const reactorGlow = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.18, 12), cyanOpticMat);
  reactorGlow.rotation.x = Math.PI / 2;
  reactorGlow.position.set(0, 0.34, 0.66);
  torsoGroup.add(reactorGlow);

  // Recessed Radiator Grill with Chrome Louvers
  const grillHousing = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.54, 0.14), grillBlackMat);
  grillHousing.position.set(0, -0.18, 0.66);
  torsoGroup.add(grillHousing);
  for (let s = -0.18; s <= 0.18; s += 0.09) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.035, 0.06), chromeMat);
    slat.position.set(0, -0.18 + s, 0.73);
    torsoGroup.add(slat);
  }

  // Heavy Front Bullbar & Dual LED Headlights
  const chestBumper = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.24, 0.24), gunmetalMat);
  chestBumper.position.set(0, -0.52, 0.66);
  torsoGroup.add(chestBumper);
  [-0.64, 0.64].forEach((xLight) => {
    const hlHousing = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.12), gunmetalMat);
    hlHousing.position.set(xLight, -0.18, 0.72);
    torsoGroup.add(hlHousing);
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.14, 0.06), yellowLightMat);
    hl.position.set(xLight, -0.18, 0.77);
    torsoGroup.add(hl);
  });

  // Roof Visor Armor + Clearance Lights + Flashing Amber Beacons
  const roofArmor = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.22, 1.24), darkGreenMat);
  roofArmor.position.set(0, 0.68, 0.04);
  torsoGroup.add(roofArmor);
  [-0.32, 0, 0.32].forEach((xClr) => {
    const clr = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.07, 0.08), yellowLightMat);
    clr.position.set(xClr, 0.76, 0.64);
    torsoGroup.add(clr);
  });
  [-0.66, 0.66].forEach((xBcn) => {
    const bcn = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.16, 10), yellowLightMat.clone());
    bcn.position.set(xBcn, 0.86, 0.18);
    torsoGroup.add(bcn);
    gzBeacons.push(bcn);
  });

  // -------------------------------------------------------------------
  // ARTICULATED REAR COMPACTOR BACKPACK ("la cubeta de basura" + Transformer Hinge)
  // -------------------------------------------------------------------
  const backContainer = new THREE.Group();
  backContainer.name = 'Garbagzilla_BackContainer';
  backContainer.position.set(0, 0.26, -1.52);

  const containerBody = new THREE.Mesh(new THREE.BoxGeometry(1.94, 1.52, 3.1), darkGreenMat);
  backContainer.add(containerBody);

  const containerRoof = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.3, 2.95), greenMat);
  containerRoof.position.set(0, 0.88, -0.02);
  backContainer.add(containerRoof);

  // Side lime accent stripes & structural armor ribs
  [-0.99, 0.99].forEach((xSide) => {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.16, 2.85), lightGreenMat);
    stripe.position.set(xSide, 0.12, 0);
    backContainer.add(stripe);
  });
  for (let zRib = -1.15; zRib <= 1.15; zRib += 0.76) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(2.06, 1.48, 0.16), greenMat);
    rib.position.set(0, 0, zRib);
    backContainer.add(rib);
  }

  // Beacons on top of compactor
  [-0.62, 0.62].forEach((xBeacon) => {
    const bFront = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.18, 10), yellowLightMat.clone());
    bFront.position.set(xBeacon, 1.1, 1.08);
    backContainer.add(bFront);
    gzBeacons.push(bFront);

    const bRear = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.18, 10), yellowLightMat.clone());
    bRear.position.set(xBeacon, 1.1, -1.22);
    backContainer.add(bRear);
    gzBeacons.push(bRear);
  });

  // Rear Hopper Tailgate + Hazard Stripes
  const hopperTailgate = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.94, 0.44), greenMat);
  hopperTailgate.position.set(0, -0.24, -1.58);
  backContainer.add(hopperTailgate);
  const hazardPlate = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.3, 0.06), hazardYellowMat);
  hazardPlate.position.set(0, -0.45, -1.82);
  backContainer.add(hazardPlate);
  for (let s = -0.75; s <= 0.75; s += 0.3) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.3, 0.07), hazardBlackMat);
    stripe.position.set(s, -0.45, -1.82);
    stripe.rotation.z = -0.4;
    backContainer.add(stripe);
  }

  // Hydraulic Compactor Rams & Twin Chrome Smokestacks with Heat Shields
  [-0.88, 0.88].forEach((xHyd) => {
    const housing = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.15, 12), gunmetalMat);
    housing.position.set(xHyd, 0.08, 1.32);
    backContainer.add(housing);
    const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.1, 12), chromeMat);
    piston.position.set(xHyd, 0.45, 1.32);
    backContainer.add(piston);
  });
  [-1.08, 1.08].forEach((xPipe) => {
    const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 2.65, 14), chromeMat);
    stack.position.set(xPipe, 0.95, 1.18);
    backContainer.add(stack);
    const guard = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.05, 12, 1, false, 0, Math.PI), gunmetalMat);
    guard.position.set(xPipe, 0.65, 1.18);
    backContainer.add(guard);
    const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.085, 0.34, 14), chromeMat);
    tip.position.set(xPipe, 2.38, 1.18);
    tip.rotation.z = xPipe > 0 ? 0.35 : -0.35;
    backContainer.add(tip);
  });

  // Side-mounted rear truck tires on backpack
  [-1.08, 1.08].forEach((xTire) => {
    [-0.55, 0.65].forEach((zTire) => {
      const backTire = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.22, 16), tireMat);
      backTire.rotation.z = Math.PI / 2;
      backTire.position.set(xTire, -0.12, zTire);
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.24, 16), rimMat);
      backTire.add(rim);
      backContainer.add(backTire);
    });
  });

  torsoGroup.add(backContainer);
  robotGroup.add(torsoGroup);

  // Sculpted Transformer Head (Helmet + Crest + Cheek Guards + Glowing Visor)
  const head = new THREE.Group();
  head.name = 'Garbagzilla_Head';
  head.position.set(0, 3.84, 0.08);
  const helmet = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.66, 0.84), greenMat);
  head.add(helmet);
  const crestFin = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.92), darkGreenMat);
  crestFin.position.set(0, 0.36, -0.02);
  head.add(crestFin);
  const brow = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.14, 0.24), hazardYellowMat);
  brow.position.set(0, 0.22, 0.36);
  head.add(brow);
  const faceplate = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.44, 0.14), gunmetalMat);
  faceplate.position.set(0, -0.08, 0.4);
  head.add(faceplate);
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.16, 0.08), cyanOpticMat);
  visor.position.set(0, 0.08, 0.46);
  head.add(visor);
  const chinGuard = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.18), metalMat);
  chinGuard.position.set(0, -0.24, 0.42);
  head.add(chinGuard);
  [-0.5, 0.5].forEach((xFin) => {
    const earMount = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.36, 0.44), darkGreenMat);
    earMount.position.set(xFin, 0.06, 0.02);
    head.add(earMount);
    const antenna = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.55, 0.24), lightGreenMat);
    antenna.position.set(xFin * 1.08, 0.38, -0.04);
    antenna.rotation.x = -0.2;
    head.add(antenna);
  });
  robotGroup.add(head);

  // Articulated Heavy Transformer Arms
  const armL = new THREE.Group();
  armL.name = 'Garbagzilla_ArmL';
  armL.position.set(-1.38, 3.16, 0);
  const armR = new THREE.Group();
  armR.name = 'Garbagzilla_ArmR';
  armR.position.set(1.38, 3.16, 0);

  [armL, armR].forEach((arm, idx) => {
    const sign = idx === 1 ? 1 : -1;
    // Layered fender shoulder pauldron
    const pauldronBase = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.72, 0.78), greenMat);
    pauldronBase.position.set(sign * 0.22, 0.04, 0);
    arm.add(pauldronBase);
    const pauldronCap = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.22, 0.84), darkGreenMat);
    pauldronCap.position.set(sign * 0.22, 0.38, 0);
    pauldronCap.rotation.z = -sign * 0.16;
    arm.add(pauldronCap);
    const marker = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.28), yellowLightMat);
    marker.position.set(sign * 0.61, 0.12, 0.12);
    arm.add(marker);

    // Hydraulic Bicep + Elbow Cylinder
    const bicep = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.56, 0.48), gunmetalMat);
    bicep.position.set(sign * 0.22, -0.54, 0);
    arm.add(bicep);
    const elbow = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.54, 12), metalMat);
    elbow.rotation.z = Math.PI / 2;
    elbow.position.set(sign * 0.22, -0.84, 0);
    arm.add(elbow);

    // Armored Forearm Crusher + Piston
    const forearm = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.78, 0.62), greenMat);
    forearm.position.set(sign * 0.22, -1.24, 0.04);
    arm.add(forearm);
    const cuffHazard = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.14, 0.66), hazardYellowMat);
    cuffHazard.position.set(sign * 0.22, -1.48, 0.04);
    arm.add(cuffHazard);
    const armPiston = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.55, 10), chromeMat);
    armPiston.position.set(sign * 0.54, -1.14, -0.1);
    arm.add(armPiston);

    // Crusher Claw Hand
    const hand = new THREE.Group();
    hand.position.set(sign * 0.22, -1.68, 0.06);
    const palm = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.22, 0.38), gunmetalMat);
    hand.add(palm);
    [-0.14, 0, 0.14].forEach((xF) => {
      const claw = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.28, 0.12), darkGreenMat);
      claw.position.set(xF, -0.19, 0.1);
      claw.rotation.x = 0.18;
      hand.add(claw);
    });
    const thumb = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.22, 0.12), metalMat);
    thumb.position.set(-sign * 0.2, -0.16, -0.1);
    hand.add(thumb);
    arm.add(hand);
  });

  robotGroup.add(armL);
  robotGroup.add(armR);

  // Articulated Heavy Transformer Legs
  const legFL = new THREE.Group();
  legFL.name = 'Garbagzilla_LegL';
  legFL.position.set(-0.54, 1.72, 0);
  const legFR = new THREE.Group();
  legFR.name = 'Garbagzilla_LegR';
  legFR.position.set(0.54, 1.72, 0);

  [legFL, legFR].forEach((leg, idx) => {
    const sign = idx === 1 ? 1 : -1;
    const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.72, 0.56), greenMat);
    thigh.position.y = -0.36;
    leg.add(thigh);
    const thighFrame = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.68, 0.62), gunmetalMat);
    thighFrame.position.y = -0.36;
    leg.add(thighFrame);

    const knee = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.6, 16), darkGreenMat);
    knee.rotation.z = Math.PI / 2;
    knee.position.set(0, -0.76, 0.04);
    leg.add(knee);
    const kneeShield = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.34, 0.24), hazardYellowMat);
    kneeShield.position.set(0, -0.76, 0.28);
    leg.add(kneeShield);

    const shin = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.88, 0.66), greenMat);
    shin.position.set(0, -1.24, 0);
    leg.add(shin);
    const shinPlate = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.7, 0.16), darkGreenMat);
    shinPlate.position.set(0, -1.24, 0.38);
    leg.add(shinPlate);

    // Calf wheel mounted cleanly on outer side
    const legWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.24, 16), tireMat);
    legWheel.rotation.z = Math.PI / 2;
    legWheel.position.set(sign * 0.42, -1.24, 0);
    const legRim = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.26, 16), rimMat);
    legWheel.add(legRim);
    leg.add(legWheel);

    // Bulldozer heavy foot with dual toe plates
    const footMain = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.28, 1.06), darkGreenMat);
    footMain.position.set(0, -1.72, 0.18);
    leg.add(footMain);
    [-0.2, 0.2].forEach((xToe) => {
      const toe = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.2, 0.34), metalMat);
      toe.position.set(xToe, -1.76, 0.72);
      leg.add(toe);
    });
  });

  robotGroup.add(legFL);
  robotGroup.add(legFR);
  mainGroup.add(robotGroup);

  // ==========================================
  // 2. REMODELED GARBAGE TRUCK MODE
  // ==========================================
  const truckGroup = new THREE.Group();
  truckGroup.name = 'Garbagzilla_Truck';

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.06, 0.38, 4.65), gunmetalMat);
  chassis.position.set(0, 0.56, 0);
  truckGroup.add(chassis);

  // Side diesel fuel tanks on chassis
  [-1.08, 1.08].forEach((xTank) => {
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.95, 12), chromeMat);
    tank.rotation.x = Math.PI / 2;
    tank.position.set(xTank, 0.55, 0.35);
    truckGroup.add(tank);
  });

  // Sculpted Front Cab
  const cabGroup = new THREE.Group();
  cabGroup.position.set(0, 1.28, 1.35);
  const cabBody = new THREE.Mesh(new THREE.BoxGeometry(1.88, 1.22, 1.56), greenMat);
  cabGroup.add(cabBody);
  const cabVisor = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.18, 1.62), darkGreenMat);
  cabVisor.position.set(0, 0.56, 0.02);
  cabGroup.add(cabVisor);

  const truckWindshield = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.54, 0.12), windshieldMat);
  truckWindshield.position.set(0, 0.24, 0.8);
  truckWindshield.rotation.x = -0.14;
  cabGroup.add(truckWindshield);

  // Side cab mirrors
  [-1.02, 1.02].forEach((xMir) => {
    const mir = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.34, 0.16), gunmetalMat);
    mir.position.set(xMir, 0.22, 0.58);
    cabGroup.add(mir);
  });

  // Heavy Bullbar & Chrome Louver Grille
  const bumper = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.34, 0.32), gunmetalMat);
  bumper.position.set(0, -0.46, 0.88);
  cabGroup.add(bumper);
  const truckGrill = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.48, 0.12), grillBlackMat);
  truckGrill.position.set(0, -0.18, 0.8);
  cabGroup.add(truckGrill);
  for (let s = -0.16; s <= 0.16; s += 0.08) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.03, 0.06), chromeMat);
    slat.position.set(0, -0.18 + s, 0.86);
    cabGroup.add(slat);
  }

  [-0.68, 0.68].forEach((xHl) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.2, 0.08), yellowLightMat);
    hl.position.set(xHl, -0.18, 0.81);
    cabGroup.add(hl);
  });
  [-0.36, 0, 0.36].forEach((xRl) => {
    const rl = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.08), yellowLightMat);
    rl.position.set(xRl, 0.66, 0.72);
    cabGroup.add(rl);
  });
  [-0.62, 0.62].forEach((xBcn) => {
    const bcn = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.16, 10), yellowLightMat.clone());
    bcn.position.set(xBcn, 0.72, 0.2);
    cabGroup.add(bcn);
    gzBeacons.push(bcn);
  });
  truckGroup.add(cabGroup);

  // Rear Compactor Bed (Truck Mode)
  const compactorGroup = new THREE.Group();
  compactorGroup.position.set(0, 1.62, -0.86);
  const truckContainerBody = new THREE.Mesh(new THREE.BoxGeometry(2.12, 1.74, 3.2), greenMat);
  compactorGroup.add(truckContainerBody);
  const truckContainerRoof = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.38, 3.0), darkGreenMat);
  truckContainerRoof.position.set(0, 0.98, -0.06);
  compactorGroup.add(truckContainerRoof);
  for (let zRib = -1.15; zRib <= 1.15; zRib += 0.76) {
    const tRib = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.66, 0.14), darkGreenMat);
    tRib.position.set(0, 0, zRib);
    compactorGroup.add(tRib);
  }
  [-1.1, 1.1].forEach((xStripe) => {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.18, 2.95), lightGreenMat);
    stripe.position.set(xStripe, 0.12, 0);
    compactorGroup.add(stripe);
  });

  const hopper = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.45, 0.46), darkGreenMat);
  hopper.position.set(0, -0.1, -1.7);
  compactorGroup.add(hopper);
  const truckHazard = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.28, 0.06), hazardYellowMat);
  truckHazard.position.set(0, -0.65, -1.94);
  compactorGroup.add(truckHazard);
  for (let s = -0.75; s <= 0.75; s += 0.3) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.28, 0.07), hazardBlackMat);
    stripe.position.set(s, -0.65, -1.94);
    stripe.rotation.z = -0.4;
    compactorGroup.add(stripe);
  }

  [-1.08, 1.08].forEach((xPipe) => {
    const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 2.05, 12), chromeMat);
    stack.position.set(xPipe, 0.62, 0.95);
    compactorGroup.add(stack);
  });
  truckGroup.add(compactorGroup);

  // 6 Heavy Truck Wheels (rotating cleanly on individual axle centers)
  const wheelGroup = new THREE.Group();
  wheelGroup.name = 'Garbagzilla_WheelGroup';
  const wheelGeo = new THREE.CylinderGeometry(0.4, 0.4, 0.28, 16);
  wheelGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.3, 16);
  rimGeo.rotateZ(Math.PI / 2);

  const wheelPositions: [number, number, number][] = [
    [-1.08, 0.4, 1.4],
    [1.08, 0.4, 1.4],
    [-1.08, 0.4, -0.5],
    [1.08, 0.4, -0.5],
    [-1.08, 0.4, -1.7],
    [1.08, 0.4, -1.7],
  ];

  const truckWheels: THREE.Mesh[] = [];
  wheelPositions.forEach(([wx, wy, wz]) => {
    const tire = new THREE.Mesh(wheelGeo, tireMat);
    tire.position.set(wx, wy, wz);
    const rim = new THREE.Mesh(rimGeo, rimMat);
    tire.add(rim);
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const lug = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.32, 6), metalMat);
      lug.position.set(Math.cos(angle) * 0.13, 0, Math.sin(angle) * 0.13);
      tire.add(lug);
    }
    wheelGroup.add(tire);
    truckWheels.push(tire);
  });
  truckGroup.add(wheelGroup);
  mainGroup.add(truckGroup);

  // Eternal Green/Amber Industrial Aura Particles
  const pCount = 28;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    const angle = (i / pCount) * Math.PI * 2;
    const r = 1.95 + Math.random() * 0.85;
    pPos[i * 3] = Math.cos(angle) * r;
    pPos[i * 3 + 1] = 0.4 + Math.random() * 3.4;
    pPos[i * 3 + 2] = Math.sin(angle) * r;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({ color: 0x4ade80, size: 0.24, transparent: true, opacity: 0.78 });
  const auraParticles = new THREE.Points(pGeo, pMat);
  mainGroup.add(auraParticles);

  if (forceRobot) {
    truckGroup.visible = false;
    robotGroup.visible = true;
  } else {
    truckGroup.visible = true;
    robotGroup.visible = false;
  }

  return {
    mainGroup,
    truckGroup,
    robotGroup,
    gzTorso: torsoGroup,
    backContainer,
    gzBeacons,
    head,
    armL,
    armR,
    legFL,
    legFR,
    wheelGroup,
    truckWheels,
    auraParticles,
  };
}

// ====================================================
// GIGALITRAKTOS SPIDOROBOS (ETERNAL)
// Colossal Mecha-Tractor with a Giant Chiseled Sigma / Gigachad Face,
// Radiant Blinding Yellow Eye Lights, Trembling Engine Chassis, and 8 Spider Legs!
// As seen in user reference: "donde esta la cara de sigma del gigalitraktros?
// te paso la imagen de nuevo para que veas la cara gigante del gigalitraktros."
// ====================================================
export function buildGigalitraktrosSpidodobosModel(): BrainrotModelNodes {
  const mainGroup = new THREE.Group();
  mainGroup.name = 'Gigalitraktos_Spidorobos';

  const scale = 1.18;
  mainGroup.scale.set(scale, scale, scale);

  // Materials
  // 1. Chiseled Sigma Stone / Warm Bronze Tan (matching Gigachad / Moai sculpture)
  const sigmaSkinMat = new THREE.MeshLambertMaterial({ color: 0x9e9885, flatShading: true }); // Main face tone
  const sigmaShadowMat = new THREE.MeshLambertMaterial({ color: 0x7a7465, flatShading: true }); // Jaw & socket shadow
  const sigmaHighlightMat = new THREE.MeshLambertMaterial({ color: 0xb5ad98, flatShading: true }); // Forehead & nose highlight
  const sigmaLipMat = new THREE.MeshLambertMaterial({ color: 0x8a8475, flatShading: true }); // Defined stoic mouth

  // 2. Radiant Glowing Yellow Eye Lights (user request: "y a los ojos añade como luces amarillas")
  const yellowEyeCoreMat = new THREE.MeshBasicMaterial({ color: 0xffea00 }); // Blinding pure yellow eye core
  const yellowEyeGlowMat = new THREE.MeshBasicMaterial({
    color: 0xfef08a,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  }); // Outer light flare
  const yellowBeamMat = new THREE.MeshBasicMaterial({
    color: 0xfacc15,
    transparent: true,
    opacity: 0.45,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  }); // Forward projecting headlight beam cone

  // 3. Tractor Chassis & Armor (Dark steel with golden/yellow pinstripe trim from image)
  const tractorDarkMat = new THREE.MeshLambertMaterial({ color: 0x111827 }); // Deep charcoal / dark navy cab
  const tractorSteelMat = new THREE.MeshLambertMaterial({ color: 0x1e293b }); // Heavy structural frame
  const goldTrimMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 }); // Bright golden/yellow tractor pinstripes
  const grillBlackMat = new THREE.MeshLambertMaterial({ color: 0x030712 }); // Radiator grill
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.25, metalness: 0.85 }); // Twin exhausts
  const clawMat = new THREE.MeshLambertMaterial({ color: 0x09090b }); // Hardened obsidian spider claws

  // Array to collect glowing eye elements for pulsing animation
  const yellowEyes: (THREE.Mesh | THREE.Group)[] = [];

  // ----------------------------------------------------
  // 1. Central Tractor Chassis Group (trembles with engine rumble!)
  // User request: "haz que se mueva el cuerpo (tractor) temblando pero lo demas quieto"
  // ----------------------------------------------------
  const chassisGroup = new THREE.Group();
  chassisGroup.name = 'SpiderTractor_Chassis';
  chassisGroup.position.set(0, 1.35, 0);

  // Main tractor engine block & hood
  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.15, 2.2), tractorDarkMat);
  hood.position.set(0, 0, 0.2);
  chassisGroup.add(hood);

  // Golden accent pinstripes along hood top edges (matching the yellow lines in reference photo)
  [-0.86, 0.86].forEach((xPinstripe) => {
    const sideStripe = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 2.18), goldTrimMat);
    sideStripe.position.set(xPinstripe, 0.58, 0.2);
    chassisGroup.add(sideStripe);
  });
  const frontStripe = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.04, 0.04), goldTrimMat);
  frontStripe.position.set(0, 0.58, 1.3);
  chassisGroup.add(frontStripe);

  // Under-chassis heavy drivetrain
  const drivetrain = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.6, 2.8), tractorSteelMat);
  drivetrain.position.set(0, -0.5, 0);
  chassisGroup.add(drivetrain);

  // Front tractor radiator grill (facing +Z)
  const radiatorGrill = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.85, 0.15), grillBlackMat);
  radiatorGrill.position.set(0, -0.05, 1.32);
  chassisGroup.add(radiatorGrill);

  // Horizontal gold radiator slat lines
  for (let s = -0.25; s <= 0.25; s += 0.12) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.03, 0.05), goldTrimMat);
    slat.position.set(0, -0.05 + s, 1.38);
    chassisGroup.add(slat);
  }

  // Front dual headlights below the grill
  [-0.52, 0.52].forEach((xHeadlight) => {
    const lightHousing = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.2, 0.1), tractorSteelMat);
    lightHousing.position.set(xHeadlight, -0.28, 1.35);
    chassisGroup.add(lightHousing);

    const lightLens = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.05), yellowEyeCoreMat);
    lightLens.position.set(xHeadlight, -0.28, 1.41);
    chassisGroup.add(lightLens);
  });

  // Heavy steel push-bar bumper
  const bumper = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.28, 0.35), tractorSteelMat);
  bumper.position.set(0, -0.55, 1.45);
  chassisGroup.add(bumper);

  // Neck Collar / Pedestal Mount for the Giant Sigma Face
  const neckPedestal = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.3, 1.35), tractorDarkMat);
  neckPedestal.position.set(0, 0.72, -0.15);
  chassisGroup.add(neckPedestal);

  const neckTrim = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.06, 1.42), goldTrimMat);
  neckTrim.position.set(0, 0.85, -0.15);
  chassisGroup.add(neckTrim);

  // Twin vertical chrome exhaust pipes rising tall behind the giant head
  [-0.95, 0.95].forEach((xPipe) => {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.4, 12), chromeMat);
    pipe.position.set(xPipe, 1.5, -0.85);
    chassisGroup.add(pipe);

    // Angled exhaust tip
    const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.45, 12), chromeMat);
    tip.position.set(xPipe, 3.25, -0.85);
    tip.rotation.z = xPipe > 0 ? 0.35 : -0.35;
    chassisGroup.add(tip);
  });

  // ----------------------------------------------------
  // 2. THE COLOSSAL SIGMA / GIGACHAD / MOAI HEAD!
  // Massive sculpted head dominating the tractor, directly matching user reference!
  // ----------------------------------------------------
  const head = new THREE.Group();
  head.name = 'Gigalitraktos_Sigma_Head';
  // Positioned directly above the tractor collar in mainGroup space (stays still while tractor trembles!)
  head.position.set(0, 2.35, -0.15);

  // Main Cranium / Head Block
  const cranium = new THREE.Mesh(new THREE.BoxGeometry(1.7, 2.2, 1.35), sigmaSkinMat);
  cranium.position.set(0, 1.1, 0);
  head.add(cranium);

  // Flat sculpted top cap of the head
  const headTop = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.18, 1.25), sigmaHighlightMat);
  headTop.position.set(0, 2.22, 0);
  head.add(headTop);

  // Broad Sigma Forehead with flat sloping forward plane
  const forehead = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.65, 0.35), sigmaHighlightMat);
  forehead.position.set(0, 1.75, 0.62);
  head.add(forehead);

  // Heavy Prominent Brow Ridge (casts deep shadows over eyes)
  const browRidge = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.32, 0.42), sigmaShadowMat);
  browRidge.position.set(0, 1.48, 0.68);
  head.add(browRidge);

  // ----------------------------------------------------
  // 3. RADIANT BLINDING YELLOW EYE LIGHTS!
  // User request: "y a los ojos añade como luces amarillas"
  // Intense yellow glow shining outward from each eye socket!
  // ----------------------------------------------------
  const eyeSockets: [number, number][] = [
    [-0.42, 1.32], // Left Eye
    [0.42, 1.32],  // Right Eye
  ];

  eyeSockets.forEach(([xEye, yEye]) => {
    // Dark recessed eye socket
    const socket = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.26, 0.16), sigmaShadowMat);
    socket.position.set(xEye, yEye, 0.72);
    head.add(socket);

    // Glowing bright yellow eye lamp inside socket
    const eyeCore = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.14), yellowEyeCoreMat);
    eyeCore.position.set(xEye, yEye, 0.78);
    head.add(eyeCore);
    yellowEyes.push(eyeCore);

    // Outward radiant eye light flare (diamond shaped billboard glow)
    const flareGeo = new THREE.PlaneGeometry(0.72, 0.36);
    const flare = new THREE.Mesh(flareGeo, yellowEyeGlowMat);
    flare.position.set(xEye, yEye, 0.88);
    head.add(flare);
    yellowEyes.push(flare);

    // Projecting forward cone beam of blinding yellow tractor light!
    const beamGeo = new THREE.CylinderGeometry(0.12, 0.55, 1.8, 12, 1, true);
    beamGeo.rotateX(Math.PI / 2);
    const beam = new THREE.Mesh(beamGeo, yellowBeamMat);
    beam.position.set(xEye, yEye, 1.75);
    head.add(beam);
    yellowEyes.push(beam);
  });

  // ----------------------------------------------------
  // 4. Chiseled Sigma Facial Features (Nose, Cheekbones, Lips, Jaw, Chin)
  // ----------------------------------------------------
  // Sharp, Prominent Nose Bridge
  const noseBridge = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.95, 0.38), sigmaHighlightMat);
  noseBridge.position.set(0, 1.05, 0.8);
  noseBridge.rotation.x = -0.06;
  head.add(noseBridge);

  // Triangular Nose Tip & Nostrils
  const noseTip = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.45, 4), sigmaSkinMat);
  noseTip.position.set(0, 0.65, 0.95);
  noseTip.rotation.x = Math.PI / 6;
  head.add(noseTip);

  // High Angular Sigma Cheekbones (creating the hollow-cheeked Gigachad look)
  [-0.62, 0.62].forEach((xCheek) => {
    const cheekbone = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.65, 0.36), sigmaHighlightMat);
    cheekbone.position.set(xCheek, 1.08, 0.66);
    cheekbone.rotation.y = xCheek > 0 ? -0.25 : 0.25;
    head.add(cheekbone);
  });

  // Stoic Sigma Lips / Mouth
  const upperLip = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.12, 0.22), sigmaLipMat);
  upperLip.position.set(0, 0.42, 0.76);
  head.add(upperLip);

  const lowerLip = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.14, 0.24), sigmaLipMat);
  lowerLip.position.set(0, 0.26, 0.77);
  head.add(lowerLip);

  // Mouth Shadow Line (creating defined stoic expression)
  const mouthLine = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.03, 0.05), sigmaShadowMat);
  mouthLine.position.set(0, 0.34, 0.88);
  head.add(mouthLine);

  // Massive Chiseled Sigma Mandible / Jawline
  [-0.64, 0.64].forEach((xJaw) => {
    const jawBone = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.72, 0.95), sigmaShadowMat);
    jawBone.position.set(xJaw, 0.42, 0.15);
    jawBone.rotation.y = xJaw > 0 ? -0.22 : 0.22;
    head.add(jawBone);
  });

  // Colossal Square Sigma Chin with Center Cleft Facet
  const chin = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.45, 0.48), sigmaSkinMat);
  chin.position.set(0, 0.08, 0.72);
  head.add(chin);

  // Center vertical chin cleft groove
  const chinCleft = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.38, 0.06), sigmaShadowMat);
  chinCleft.position.set(0, 0.08, 0.96);
  head.add(chinCleft);

  // Left & Right Sculpted Ears
  [-0.88, 0.88].forEach((xEar) => {
    const ear = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.65, 0.38), sigmaSkinMat);
    ear.position.set(xEar, 1.15, 0.05);
    ear.rotation.y = xEar > 0 ? 0.12 : -0.12;
    head.add(ear);
  });

  mainGroup.add(chassisGroup);
  mainGroup.add(head);

  // ----------------------------------------------------
  // 5. 8 Articulated Mechanical Spider Legs!
  // Attached directly to mainGroup so the tractor chassis can tremble
  // while the spider legs remain firmly planted on the ground!
  // User request: "haz que se mueva el cuerpo (tractor) temblando pero lo demas quieto"
  // ----------------------------------------------------
  const spiderLegs: THREE.Group[] = [];
  const zLegOffsets = [1.1, 0.35, -0.4, -1.15];

  // Build Left Legs (0..3)
  for (let i = 0; i < 4; i++) {
    const zOffset = zLegOffsets[i];
    const legBaseGroup = new THREE.Group();
    legBaseGroup.name = `SpiderLeg_L_${i + 1}`;
    legBaseGroup.position.set(-0.85, 1.35, zOffset);

    // Heavy hip socket
    const hipSocket = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), tractorSteelMat);
    legBaseGroup.add(hipSocket);

    // Upper femur leg segment (arches upward and outward)
    const upperLeg = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.22, 0.22), tractorDarkMat);
    upperLeg.position.set(-0.78, 0.45, 0);
    upperLeg.rotation.z = 0.55;
    legBaseGroup.add(upperLeg);

    // Gold accent stripe along upper leg
    const goldUpper = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.04, 0.23), goldTrimMat);
    goldUpper.position.set(-0.78, 0.57, 0);
    goldUpper.rotation.z = 0.55;
    legBaseGroup.add(goldUpper);

    // Knee joint knuckle
    const knee = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), tractorSteelMat);
    knee.position.set(-1.45, 0.86, 0);
    legBaseGroup.add(knee);

    // Lower tibia leg segment (stretching down to ground)
    const lowerLeg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.35, 0.18), tractorDarkMat);
    lowerLeg.position.set(-2.02, -0.15, 0);
    lowerLeg.rotation.z = -0.45;
    legBaseGroup.add(lowerLeg);

    // Gold accent stripe along lower leg
    const goldLower = new THREE.Mesh(new THREE.BoxGeometry(0.04, 2.3, 0.19), goldTrimMat);
    goldLower.position.set(-2.12, -0.15, 0);
    goldLower.rotation.z = -0.45;
    legBaseGroup.add(goldLower);

    // Sharp obsidian claw foot touching ground (Y ≈ -1.35 touches floor)
    const foot = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.65, 6), clawMat);
    foot.position.set(-2.55, -1.25, 0);
    foot.rotation.z = Math.PI / 8;
    legBaseGroup.add(foot);

    mainGroup.add(legBaseGroup);
    spiderLegs.push(legBaseGroup);
  }

  // Build Right Legs (4..7)
  for (let i = 0; i < 4; i++) {
    const zOffset = zLegOffsets[i];
    const legBaseGroup = new THREE.Group();
    legBaseGroup.name = `SpiderLeg_R_${i + 1}`;
    legBaseGroup.position.set(0.85, 1.35, zOffset);

    // Heavy hip socket
    const hipSocket = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), tractorSteelMat);
    legBaseGroup.add(hipSocket);

    // Upper femur leg segment
    const upperLeg = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.22, 0.22), tractorDarkMat);
    upperLeg.position.set(0.78, 0.45, 0);
    upperLeg.rotation.z = -0.55;
    legBaseGroup.add(upperLeg);

    // Gold accent stripe along upper leg
    const goldUpper = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.04, 0.23), goldTrimMat);
    goldUpper.position.set(0.78, 0.57, 0);
    goldUpper.rotation.z = -0.55;
    legBaseGroup.add(goldUpper);

    // Knee joint knuckle
    const knee = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), tractorSteelMat);
    knee.position.set(1.45, 0.86, 0);
    legBaseGroup.add(knee);

    // Lower tibia leg segment
    const lowerLeg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.35, 0.18), tractorDarkMat);
    lowerLeg.position.set(2.02, -0.15, 0);
    lowerLeg.rotation.z = 0.45;
    legBaseGroup.add(lowerLeg);

    // Gold accent stripe along lower leg
    const goldLower = new THREE.Mesh(new THREE.BoxGeometry(0.04, 2.3, 0.19), goldTrimMat);
    goldLower.position.set(2.12, -0.15, 0);
    goldLower.rotation.z = 0.45;
    legBaseGroup.add(goldLower);

    // Sharp obsidian claw foot touching ground
    const foot = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.65, 6), clawMat);
    foot.position.set(2.55, -1.25, 0);
    foot.rotation.z = -Math.PI / 8;
    legBaseGroup.add(foot);

    mainGroup.add(legBaseGroup);
    spiderLegs.push(legBaseGroup);
  }

  // ----------------------------------------------------
  // 6. Cyber / Eternal Sparks Aura
  // ----------------------------------------------------
  const pGeo = new THREE.BufferGeometry();
  const pCount = 32;
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    const angle = (i / pCount) * Math.PI * 2;
    pPos[i * 3] = Math.cos(angle) * 3.0;
    pPos[i * 3 + 1] = 0.5 + Math.random() * 2.8;
    pPos[i * 3 + 2] = Math.sin(angle) * 3.0;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({ color: 0xfacc15, size: 0.28, transparent: true, opacity: 0.85 });
  const auraParticles = new THREE.Points(pGeo, pMat);
  mainGroup.add(auraParticles);

  return {
    mainGroup,
    head,
    chassisGroup,
    spiderLegs,
    yellowEyes,
    auraParticles,
  };
}

// ----------------------------------------------------
// 39. WRECKZILLA (Eternal - $177M/s)
// Matches reference image:
// - Heavy yellow construction crane/bulldozer block monster
// - Angry angular eyes, giant open mouth with sharp white teeth that chomps
// - Black & yellow hazard chevron stripes on bumper
// - Dual heavy wrecking balls (one in front, one in back) suspended on chains
// - Height slightly shorter than player; chomps mouth and swings balls on pedestal
// ----------------------------------------------------
// 39. WRECKZILLA (Eternal - $177M/s, $22B)
// Construction Crane / Bulldozer Monster
// - Much taller (almost as tall as Cannelloni Dragoni at ~5.15m height)
// - Extra wide chassis like DiggoBlock (3.45m width with massive dual caterpillar tracks)
// - Fierce, furious angry eyes with aggressive brow plates (enfadado, no triste ni asustado)
// - Giant excavator mouth with articulated chomp jaw & sharp serrated teeth
// - Dual massive iron wrecking balls (front and back) on heavy steel chains
// ----------------------------------------------------
export function buildWreckzillaModel(onPedestal: boolean = false): BrainrotModelNodes {
  const mainGroup = new THREE.Group();
  mainGroup.name = 'Wreckzilla_Main';

  // Materials
  const yellowPaintMat = new THREE.MeshLambertMaterial({ color: 0xfacc15 }); // Industrial Caterpillar yellow
  const darkYellowMat = new THREE.MeshLambertMaterial({ color: 0xca8a04 });
  const darkMetalMat = new THREE.MeshLambertMaterial({ color: 0x1f2937 });
  const trackMat = new THREE.MeshLambertMaterial({ color: 0x111827 });
  const hazardBlackMat = new THREE.MeshLambertMaterial({ color: 0x09090b });
  const mouthCavityMat = new THREE.MeshBasicMaterial({ color: 0x050505 });
  const whiteTeethMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  const eyeSocketMat = new THREE.MeshBasicMaterial({ color: 0x09090b });
  const eyeFierceAmberMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
  const eyePupilRedMat = new THREE.MeshBasicMaterial({ color: 0xdc2626 });
  const browArmorMat = new THREE.MeshLambertMaterial({ color: 0x18181b }); // Heavy dark brow plate
  const ironBallMat = new THREE.MeshStandardMaterial({ color: 0x27272a, metalness: 0.85, roughness: 0.3 });
  const chainMat = new THREE.MeshStandardMaterial({ color: 0x52525b, metalness: 0.75, roughness: 0.35 });

  // 1. CHASSIS & CATERPILLAR TRACKS (Wide like DiggoBlock: ~3.45m span!)
  const chassisGroup = new THREE.Group();
  mainGroup.add(chassisGroup);

  // Heavy central steel chassis platform
  const baseFrame = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.55, 3.2), darkMetalMat);
  baseFrame.position.set(0, 0.45, 0);
  baseFrame.castShadow = true;
  chassisGroup.add(baseFrame);

  // Massive Caterpillar Tracks (Left & Right, spread wide like DiggoBlock)
  [-1.45, 1.45].forEach((xTrack) => {
    // Outer track band
    const track = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.78, 3.4), trackMat);
    track.position.set(xTrack, 0.42, 0);
    chassisGroup.add(track);

    // Track frame side guard
    const sidePlate = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.65, 3.1), yellowPaintMat);
    sidePlate.position.set(xTrack > 0 ? xTrack + 0.28 : xTrack - 0.28, 0.42, 0);
    chassisGroup.add(sidePlate);

    // Track road wheels (5 heavy dual steel rollers per side)
    for (let r = 0; r < 5; r++) {
      const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.58, 12), darkMetalMat);
      roller.rotation.z = Math.PI / 2;
      roller.position.set(xTrack, 0.38, -1.2 + r * 0.6);
      chassisGroup.add(roller);
    }

    // Top return idler roller
    const topIdler = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.56, 10), darkMetalMat);
    topIdler.rotation.z = Math.PI / 2;
    topIdler.position.set(xTrack, 0.75, 0);
    chassisGroup.add(topIdler);
  });

  // Black & Yellow Hazard Stripes on Front & Rear Bumpers (Wide industrial warning chevrons)
  [-1.62, 1.62].forEach((zBumper) => {
    const isFront = zBumper > 0;
    const bBar = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.36, 0.16), yellowPaintMat);
    bBar.position.set(0, 0.42, zBumper);
    chassisGroup.add(bBar);

    // 9 Diagonal bold hazard stripes
    for (let s = 0; s < 9; s++) {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.4, 0.18), hazardBlackMat);
      stripe.position.set(-1.2 + s * 0.3, 0.42, zBumper);
      stripe.rotation.z = isFront ? 0.48 : -0.48;
      chassisGroup.add(stripe);
    }
  });

  // 2. MAIN MONSTER CABIN / HEAD (Extra Wide & Tall: 2.7m wide x 2.2m tall)
  const cabGroup = new THREE.Group();
  cabGroup.position.set(0, 1.85, 0);
  mainGroup.add(cabGroup);

  // Massive Yellow Cabin block
  const cab = new THREE.Mesh(new THREE.BoxGeometry(2.7, 2.2, 2.6), yellowPaintMat);
  cab.castShadow = true;
  cabGroup.add(cab);

  // Armored roof top plate with heavy industrial chamfers
  const topCover = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.28, 2.45), darkYellowMat);
  topCover.position.set(0, 1.18, 0);
  cabGroup.add(topCover);

  // Heavy steel corner reinforcements
  [-1.3, 1.3].forEach((cx) => {
    [-1.25, 1.25].forEach((cz) => {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.15, 0.18), darkMetalMat);
      pillar.position.set(cx, 0, cz);
      cabGroup.add(pillar);
    });
  });

  // -------------------------------------------------------------
  // FIERCE ANGRY EYES ("enfadado no tristes o asustados")
  // Brows slant steeply down towards the center (\ /), creating an intense furious scowl!
  // -------------------------------------------------------------
  [-0.68, 0.68].forEach((xEye) => {
    const isRight = xEye > 0;

    // 1. Heavy Black Steel Angled Brow Plate (Overhanging furious eyelid)
    const browPlate = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.22, 0.22), browArmorMat);
    browPlate.position.set(xEye, 0.72, 1.32);
    // Crucial angle: Left slants down to right (-Z), Right slants down to left (+Z) -> ANGRY V-SHAPE!
    browPlate.rotation.z = isRight ? 0.52 : -0.52;
    cabGroup.add(browPlate);

    // 2. Deep Angled Eye Socket
    const socket = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.34, 0.15), eyeSocketMat);
    socket.position.set(xEye, 0.52, 1.28);
    socket.rotation.z = isRight ? 0.44 : -0.44;
    cabGroup.add(socket);

    // 3. Glowing Fierce Amber Sclera
    const eyeSclera = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.26, 0.16), eyeFierceAmberMat);
    eyeSclera.position.set(xEye, 0.52, 1.31);
    eyeSclera.rotation.z = isRight ? 0.44 : -0.44;
    cabGroup.add(eyeSclera);

    // 4. Narrow Vertical Slit Crimson Pupil (Furious predator look)
    const pupil = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.24, 0.18), eyePupilRedMat);
    pupil.position.set(xEye, 0.52, 1.33);
    pupil.rotation.z = isRight ? 0.35 : -0.35;
    cabGroup.add(pupil);
  });

  // Angry Forehead Scowl Ridges (furrowed brow plates between the eyes)
  const scowlMid = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.52, 0.18), browArmorMat);
  scowlMid.position.set(0, 0.78, 1.3);
  cabGroup.add(scowlMid);

  [-0.14, 0.14].forEach((wx) => {
    const wrinkle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.35, 0.19), darkYellowMat);
    wrinkle.position.set(wx, 0.78, 1.31);
    cabGroup.add(wrinkle);
  });

  // -------------------------------------------------------------
  // GIANT MONSTER MOUTH WITH ARTICULATED CHOMPING JAW
  // -------------------------------------------------------------
  const mouthCavity = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.05, 0.35), mouthCavityMat);
  mouthCavity.position.set(0, -0.22, 1.22);
  cabGroup.add(mouthCavity);

  // Upper Jaw Teeth (Fixed to cab, 8 sharp teeth pointing downward)
  const upperTeethGroup = new THREE.Group();
  upperTeethGroup.position.set(0, 0.26, 1.34);
  for (let t = 0; t < 8; t++) {
    const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.42, 4), whiteTeethMat);
    tooth.rotation.x = Math.PI; // Pointing downward
    tooth.position.set(-0.95 + t * 0.27, 0, 0);
    upperTeethGroup.add(tooth);
  }
  cabGroup.add(upperTeethGroup);

  // Lower Jaw with Teeth (Articulated 'jaw' that chomps & gnaws!)
  const jaw = new THREE.Group();
  jaw.name = 'Wreckzilla_Jaw';
  jaw.position.set(0, -0.72, 1.15); // Pivot at bottom of mouth

  const jawChin = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.32, 0.42), yellowPaintMat);
  jawChin.position.set(0, 0, 0.12);
  jaw.add(jawChin);

  // Lower teeth (7 sharp teeth pointing upward)
  for (let t = 0; t < 7; t++) {
    const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.42, 4), whiteTeethMat);
    tooth.position.set(-0.82 + t * 0.27, 0.32, 0.12);
    jaw.add(tooth);
  }
  cabGroup.add(jaw);

  // Heavy Industrial Twin Diesel Exhaust Stacks on Roof
  [-0.85, 0.85].forEach((exX) => {
    const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.15, 8), darkMetalMat);
    exhaust.position.set(exX, 1.82, -0.85);
    cabGroup.add(exhaust);

    const exhaustCap = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.24, 8), hazardBlackMat);
    exhaustCap.position.set(exX, 2.42, -0.85);
    cabGroup.add(exhaustCap);
  });

  // -------------------------------------------------------------
  // 3. FRONT CRANE TOWER & WRECKING BALL (Towering to ~5.15m height!)
  // -------------------------------------------------------------
  // Heavy crane base gantry
  const gantryFront = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.65, 0.85), darkMetalMat);
  gantryFront.position.set(0, 1.45, 0.55);
  cabGroup.add(gantryFront);

  // Thick lattice crane boom angling outward forward
  const boomFront = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 2.1), darkYellowMat);
  boomFront.position.set(0, 2.15, 1.35);
  boomFront.rotation.x = -0.52;
  cabGroup.add(boomFront);

  // Heavy steel pulley at boom tip (reaches Y = 3.15 + 1.85 = 5.0m in world space!)
  const pulleyFront = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.26, 14), darkMetalMat);
  pulleyFront.position.set(0, 2.85, 2.2);
  pulleyFront.rotation.z = Math.PI / 2;
  cabGroup.add(pulleyFront);

  // Front Wrecking Ball Group (Pivot at pulley tip)
  const wreckingBallFront = new THREE.Group();
  wreckingBallFront.name = 'WreckingBall_Front';
  wreckingBallFront.position.set(0, 2.85, 2.2);

  // Heavy chain links cascading down
  for (let c = 0; c < 10; c++) {
    const link = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.04, 6, 8), chainMat);
    link.position.set(0, -0.18 - c * 0.2, 0);
    link.rotation.y = (c % 2) * (Math.PI / 2);
    wreckingBallFront.add(link);
  }

  // Giant Heavy Front Wrecking Ball (enlarged to 0.72m radius with spikes!)
  const ballFront = new THREE.Mesh(new THREE.SphereGeometry(0.72, 18, 18), ironBallMat);
  ballFront.position.set(0, -2.75, 0);
  ballFront.castShadow = true;
  wreckingBallFront.add(ballFront);

  // Forged steel reinforcement ring around equator
  const ballRingF = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.08, 6, 16), darkMetalMat);
  ballRingF.position.set(0, -2.75, 0);
  ballRingF.rotation.x = Math.PI / 2;
  wreckingBallFront.add(ballRingF);

  // Ball attachment cap
  const ballCapF = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 0.26, 8), darkMetalMat);
  ballCapF.position.set(0, -2.05, 0);
  wreckingBallFront.add(ballCapF);

  // 4 Demolition Spikes on the ball
  [-0.7, 0.7].forEach((sx) => {
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.35, 6), darkMetalMat);
    spike.position.set(sx, -2.75, 0);
    spike.rotation.z = sx > 0 ? -Math.PI / 2 : Math.PI / 2;
    wreckingBallFront.add(spike);
  });

  cabGroup.add(wreckingBallFront);

  // -------------------------------------------------------------
  // 4. REAR CRANE TOWER & WRECKING BALL
  // -------------------------------------------------------------
  const gantryRear = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.65, 0.85), darkMetalMat);
  gantryRear.position.set(0, 1.45, -0.55);
  cabGroup.add(gantryRear);

  const boomRear = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 2.1), darkYellowMat);
  boomRear.position.set(0, 2.15, -1.35);
  boomRear.rotation.x = 0.52;
  cabGroup.add(boomRear);

  const pulleyRear = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.26, 14), darkMetalMat);
  pulleyRear.position.set(0, 2.85, -2.2);
  pulleyRear.rotation.z = Math.PI / 2;
  cabGroup.add(pulleyRear);

  // Rear Wrecking Ball Group (Pivot at rear pulley tip)
  const wreckingBallBack = new THREE.Group();
  wreckingBallBack.name = 'WreckingBall_Back';
  wreckingBallBack.position.set(0, 2.85, -2.2);

  // Heavy chain links cascading down
  for (let c = 0; c < 10; c++) {
    const link = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.04, 6, 8), chainMat);
    link.position.set(0, -0.18 - c * 0.2, 0);
    link.rotation.y = (c % 2) * (Math.PI / 2);
    wreckingBallBack.add(link);
  }

  // Giant Heavy Rear Wrecking Ball
  const ballBack = new THREE.Mesh(new THREE.SphereGeometry(0.72, 18, 18), ironBallMat);
  ballBack.position.set(0, -2.75, 0);
  ballBack.castShadow = true;
  wreckingBallBack.add(ballBack);

  const ballRingR = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.08, 6, 16), darkMetalMat);
  ballRingR.position.set(0, -2.75, 0);
  ballRingR.rotation.x = Math.PI / 2;
  wreckingBallBack.add(ballRingR);

  const ballCapR = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 0.26, 8), darkMetalMat);
  ballCapR.position.set(0, -2.05, 0);
  wreckingBallBack.add(ballCapR);

  [-0.7, 0.7].forEach((sx) => {
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.35, 6), darkMetalMat);
    spike.position.set(sx, -2.75, 0);
    spike.rotation.z = sx > 0 ? -Math.PI / 2 : Math.PI / 2;
    wreckingBallBack.add(spike);
  });

  cabGroup.add(wreckingBallBack);

  // Eternal Red Aura Particles
  const pCount = 42;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    const angle = (i / pCount) * Math.PI * 2;
    const r = 2.4 + Math.random() * 0.9;
    pPos[i * 3] = Math.cos(angle) * r;
    pPos[i * 3 + 1] = 0.4 + Math.random() * 4.6;
    pPos[i * 3 + 2] = Math.sin(angle) * r;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0xef4444, // Eternal Red
    size: 0.32,
    transparent: true,
    opacity: 0.85,
  });
  const auraParticles = new THREE.Points(pGeo, pMat);
  mainGroup.add(auraParticles);

  return {
    mainGroup,
    head: cabGroup,
    jaw,
    wreckingBallFront,
    wreckingBallBack,
    chassisGroup,
    auraParticles,
  };
}

// ----------------------------------------------------
// 40. VULKARION (Eternal - $200M/s)
// - Towering Three-Headed Volcanic Dragon / Titan Hydra
// - Height matches DiggoBlock (~6.5m tall with crowning molten gold crystal horns)
// - Deeply detailed: basalt & obsidian armor plates, glowing magma fissures,
//   active dorsal volcanic chimney vents, 4 colossal clawed legs,
//   3 serpentine arched necks with snarling dragon skulls, razor fangs,
//   and high-impact flame breath emitters shooting roaring fire every 2s
// ----------------------------------------------------
export function buildVulkarionModel(onPedestal: boolean = false): BrainrotModelNodes {
  const mainGroup = new THREE.Group();
  mainGroup.name = 'Vulkarion_Main';

  // Materials
  const crimsonScaleMat = new THREE.MeshLambertMaterial({ color: 0xdc2626 }); // Intense dragon red
  const darkBasaltMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.85, metalness: 0.2 }); // Obsidian basalt rock
  const darkRedPlateMat = new THREE.MeshLambertMaterial({ color: 0x991b1b }); // Hardened red carapace
  const magmaGlowMat = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    emissive: 0xea580c,
    emissiveIntensity: 0.85,
    roughness: 0.4,
  }); // Glowing volcanic magma fissures
  const moltenGoldHornMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    metalness: 0.65,
    roughness: 0.25,
  }); // Molten crystal gold horns & spines
  const amberHornMat = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    metalness: 0.5,
    roughness: 0.35,
  });
  const reptileEyeMat = new THREE.MeshBasicMaterial({ color: 0xfef08a }); // Fiery glowing yellow eye
  const pupilMat = new THREE.MeshBasicMaterial({ color: 0x0f172a }); // Slit pupil
  const whiteToothMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  const throatMawMat = new THREE.MeshBasicMaterial({ color: 0x450a0a }); // Burning dark throat
  const clawGoldMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    metalness: 0.7,
    roughness: 0.3,
  });

  // Flame Plume Materials
  const flameOuterMat = new THREE.MeshBasicMaterial({
    color: 0xf97316,
    transparent: true,
    opacity: 0.88,
    side: THREE.DoubleSide,
  });
  const flameCoreMat = new THREE.MeshBasicMaterial({
    color: 0xfef08a,
    transparent: true,
    opacity: 0.95,
  });

  // =========================================================================
  // 1. FOUR COLOSSAL VOLCANIC TITAN LEGS (Towering hip joints at Y = 2.4m!)
  // =========================================================================
  const buildTitanLeg = (xPos: number, zPos: number, isFront: boolean) => {
    const legRoot = new THREE.Group();
    legRoot.position.set(xPos, 2.4, zPos);

    // Heavy basalt hip joint block
    const hip = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.55, 0.88), darkBasaltMat);
    hip.position.set(0, 0, 0);
    legRoot.add(hip);

    // Upper muscular dragon thigh
    const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.78, 1.15, 0.84), crimsonScaleMat);
    thigh.position.set(0, -0.55, 0);
    thigh.castShadow = true;
    legRoot.add(thigh);

    // Outer obsidian armored thigh plate with magma glowing seams
    const thighPlate = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.95, 0.75), darkBasaltMat);
    thighPlate.position.set(xPos > 0 ? 0.42 : -0.42, -0.55, 0);
    legRoot.add(thighPlate);

    const thighMagma = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.75, 0.12), magmaGlowMat);
    thighMagma.position.set(xPos > 0 ? 0.43 : -0.43, -0.55, 0);
    legRoot.add(thighMagma);

    // Articulated knee joint block with forward golden crystal spike
    const knee = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.42, 0.78), darkBasaltMat);
    knee.position.set(0, -1.2, 0.05);
    legRoot.add(knee);

    const kneeSpike = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.48, 4), moltenGoldHornMat);
    kneeSpike.position.set(0, -1.2, 0.52);
    kneeSpike.rotation.x = Math.PI / 3;
    legRoot.add(kneeSpike);

    // Lower shin column
    const shin = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.95, 0.76), darkRedPlateMat);
    shin.position.set(0, -1.72, 0.05);
    shin.castShadow = true;
    legRoot.add(shin);

    // Shin front armor plate
    const shinPlate = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.85, 0.14), darkBasaltMat);
    shinPlate.position.set(0, -1.72, 0.46);
    legRoot.add(shinPlate);

    // Ankle spur (backward talon)
    const spur = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.38, 4), moltenGoldHornMat);
    spur.position.set(0, -1.95, -0.42);
    spur.rotation.x = -Math.PI / 3;
    legRoot.add(spur);

    // Massive dragon foot / paw (reaches ground Y = 0)
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.38, 1.25), darkBasaltMat);
    foot.position.set(0, -2.21, 0.18);
    legRoot.add(foot);

    // 4 razor-sharp golden dragon talons protruding forward
    [-0.32, -0.11, 0.11, 0.32].forEach((xClaw) => {
      const claw = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.46, 4), clawGoldMat);
      claw.position.set(xClaw, -2.21, 0.88);
      claw.rotation.x = Math.PI / 2;
      legRoot.add(claw);
    });

    return legRoot;
  };

  const legFL = buildTitanLeg(-1.18, 1.15, true);
  const legFR = buildTitanLeg(1.18, 1.15, true);
  const legBL = buildTitanLeg(-1.22, -1.15, false);
  const legBR = buildTitanLeg(1.22, -1.15, false);

  mainGroup.add(legFL);
  mainGroup.add(legFR);
  mainGroup.add(legBL);
  mainGroup.add(legBR);

  // =========================================================================
  // 2. MASSIVE VOLCANIC TITAN TORSO & UNDERBELLY (Y = 2.75)
  // =========================================================================
  const bodyGroup = new THREE.Group();
  bodyGroup.name = 'Dragon_Body';
  mainGroup.add(bodyGroup);

  // Main colossal muscular volcanic chest & torso block
  const torso = new THREE.Mesh(new THREE.BoxGeometry(2.35, 2.05, 3.15), crimsonScaleMat);
  torso.position.set(0, 2.75, 0);
  torso.castShadow = true;
  bodyGroup.add(torso);

  // Segmented Molten Magma Underbelly Plates (5 glowing fiery ribbed plates)
  for (let b = 0; b < 5; b++) {
    const bZ = 1.2 - b * 0.6;
    const bellyPlate = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.35, 0.48), magmaGlowMat);
    bellyPlate.position.set(0, 1.95, bZ);
    bodyGroup.add(bellyPlate);

    const bellyTrim = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.1, 0.52), darkBasaltMat);
    bellyTrim.position.set(0, 1.82, bZ);
    bodyGroup.add(bellyTrim);
  }

  // Obsidian Shoulder Pauldrons on Left and Right with jagged magma cracks
  [-1.25, 1.25].forEach((sx) => {
    const isRight = sx > 0;
    const pauldron = new THREE.Mesh(new THREE.BoxGeometry(0.38, 1.45, 1.65), darkBasaltMat);
    pauldron.position.set(sx, 3.1, 0.65);
    pauldron.rotation.z = isRight ? -0.15 : 0.15;
    bodyGroup.add(pauldron);

    // Glowing magma fissure across pauldron
    const fissure = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 1.35), magmaGlowMat);
    fissure.position.set(sx, 3.1, 0.65);
    bodyGroup.add(fissure);

    // Shoulder crystal horns pointing outward
    const sHorn = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.68, 4), moltenGoldHornMat);
    sHorn.position.set(isRight ? sx + 0.25 : sx - 0.25, 3.65, 0.65);
    sHorn.rotation.z = isRight ? -Math.PI / 3.5 : Math.PI / 3.5;
    bodyGroup.add(sHorn);
  });

  // Flank magma fissure stripes on sides
  [-1.22, 1.22].forEach((fx) => {
    for (let f = 0; f < 3; f++) {
      const line = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 0.72), magmaGlowMat);
      line.position.set(fx, 2.5 + f * 0.35, -0.5 + f * 0.4);
      line.rotation.z = fx > 0 ? -0.2 : 0.2;
      bodyGroup.add(line);
    }
  });

  // 3 ACTIVE VOLCANIC CHIMNEY VENTS on upper dorsal back (puffs smoke / volcanic embers)
  [-0.52, 0, 0.52].forEach((vx, vIdx) => {
    const ventBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.36, 0.55, 8), darkBasaltMat);
    ventBase.position.set(vx, 3.95, -0.35 - (vIdx % 2) * 0.35);
    ventBase.rotation.x = -0.22;
    bodyGroup.add(ventBase);

    // Glowing molten lava crater inside the vent
    const ventMagma = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.08, 8), magmaGlowMat);
    ventMagma.position.set(vx, 4.22, -0.42 - (vIdx % 2) * 0.35);
    bodyGroup.add(ventMagma);
  });

  // 6 Dorsal Spines along the spine ridge
  for (let s = 0; s < 6; s++) {
    const spineHeight = 0.55 + Math.sin((s / 5) * Math.PI) * 0.45;
    const spine = new THREE.Mesh(new THREE.ConeGeometry(0.22, spineHeight, 4), moltenGoldHornMat);
    spine.position.set(0, 3.85 + spineHeight * 0.45, -1.2 + s * 0.48);
    spine.rotation.x = -0.38;
    bodyGroup.add(spine);
  }

  // =========================================================================
  // 3. COLOSSAL ARMORED VOLCANIC TAIL
  // =========================================================================
  const tailGroup = new THREE.Group();
  tailGroup.position.set(0, 2.45, -1.55);

  // Segment 1 (Root)
  const tail1 = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.05, 1.45), crimsonScaleMat);
  tail1.position.set(0, 0, -0.65);
  tail1.rotation.x = -0.18;
  tailGroup.add(tail1);

  // Segment 2 (Mid tail)
  const tail2 = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.78, 1.55), darkRedPlateMat);
  tail2.position.set(0, -0.28, -1.85);
  tail2.rotation.x = -0.28;
  tailGroup.add(tail2);

  // Segment 3 (Tail tip with volcanic morningstar mace)
  const tail3 = new THREE.Mesh(new THREE.ConeGeometry(0.48, 1.65, 5), darkBasaltMat);
  tail3.position.set(0, -0.42, -3.25);
  tail3.rotation.x = -Math.PI / 2 + 0.32;
  tailGroup.add(tail3);

  // Spiked Volcanic Morningstar Mace at the tail tip
  const maceBall = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55), darkBasaltMat);
  maceBall.position.set(0, -0.42, -3.85);
  tailGroup.add(maceBall);

  // 6 Golden Crystal Spikes on the mace
  [
    [0, 0.65, 0, 0, 0, 0],
    [0, -0.65, 0, Math.PI, 0, 0],
    [0.65, 0, 0, 0, 0, -Math.PI / 2],
    [-0.65, 0, 0, 0, 0, Math.PI / 2],
    [0, 0, -0.65, -Math.PI / 2, 0, 0],
    [0, 0, 0.65, Math.PI / 2, 0, 0],
  ].forEach(([px, py, pz, rx, ry, rz]) => {
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.45, 4), moltenGoldHornMat);
    spike.position.set(px, -0.42 + py, -3.85 + pz);
    spike.rotation.set(rx, ry, rz);
    tailGroup.add(spike);
  });

  bodyGroup.add(tailGroup);

  // =========================================================================
  // 4. THREE SERPENTINE DRAGON HEADS & NECKS (Hydra - Towering up to Y = 6.6m!)
  // =========================================================================
  const fireEmitters: THREE.Group[] = [];

  // Helper to build a snarling, deeply detailed dragon head
  const createDragonHead = (scaleFactor: number = 1.0, isAlpha: boolean = false) => {
    const headRoot = new THREE.Group();

    // 1. Armored Dragon Skull
    const skull = new THREE.Mesh(
      new THREE.BoxGeometry(0.95 * scaleFactor, 0.72 * scaleFactor, 1.35 * scaleFactor),
      crimsonScaleMat
    );
    skull.position.set(0, 0.35 * scaleFactor, 0.55 * scaleFactor);
    skull.castShadow = true;
    headRoot.add(skull);

    // Brow armor plate (heavy basalt ridge)
    const browRidge = new THREE.Mesh(
      new THREE.BoxGeometry(1.05 * scaleFactor, 0.22 * scaleFactor, 0.45 * scaleFactor),
      darkBasaltMat
    );
    browRidge.position.set(0, 0.68 * scaleFactor, 0.85 * scaleFactor);
    browRidge.rotation.x = 0.25;
    headRoot.add(browRidge);

    // 2. Snouted Upper Jaw / Nose with glowing magma fissures
    const snout = new THREE.Mesh(
      new THREE.BoxGeometry(0.82 * scaleFactor, 0.48 * scaleFactor, 1.15 * scaleFactor),
      darkRedPlateMat
    );
    snout.position.set(0, 0.26 * scaleFactor, 1.32 * scaleFactor);
    snout.castShadow = true;
    headRoot.add(snout);

    const snoutMagma = new THREE.Mesh(
      new THREE.BoxGeometry(0.18 * scaleFactor, 0.12 * scaleFactor, 0.85 * scaleFactor),
      magmaGlowMat
    );
    snoutMagma.position.set(0, 0.52 * scaleFactor, 1.32 * scaleFactor);
    headRoot.add(snoutMagma);

    // Nostrils
    [-0.22 * scaleFactor, 0.22 * scaleFactor].forEach((xNostril) => {
      const nostril = new THREE.Mesh(
        new THREE.BoxGeometry(0.1 * scaleFactor, 0.12 * scaleFactor, 0.15 * scaleFactor),
        darkBasaltMat
      );
      nostril.position.set(xNostril, 0.38 * scaleFactor, 1.85 * scaleFactor);
      headRoot.add(nostril);
    });

    // 3. Crown of Sweeping Molten Gold Crystal Horns (Towering height!)
    // Main Center Horn
    const mainHornLen = isAlpha ? 1.45 * scaleFactor : 1.15 * scaleFactor;
    const centerHorn = new THREE.Mesh(
      new THREE.ConeGeometry(0.2 * scaleFactor, mainHornLen, 5),
      moltenGoldHornMat
    );
    centerHorn.position.set(0, (0.85 + mainHornLen * 0.42) * scaleFactor, 0.32 * scaleFactor);
    centerHorn.rotation.x = -0.48;
    headRoot.add(centerHorn);

    // Sweeping Pair of Curved Side Horns
    [-0.38 * scaleFactor, 0.38 * scaleFactor].forEach((xHorn) => {
      const isRight = xHorn > 0;
      const horn = new THREE.Mesh(
        new THREE.ConeGeometry(0.16 * scaleFactor, 1.15 * scaleFactor, 5),
        amberHornMat
      );
      horn.position.set(xHorn, 0.82 * scaleFactor, 0.15 * scaleFactor);
      horn.rotation.x = -0.55;
      horn.rotation.z = isRight ? -0.32 : 0.32;
      headRoot.add(horn);

      // Secondary smaller temporal horns
      const subHorn = new THREE.Mesh(
        new THREE.ConeGeometry(0.1 * scaleFactor, 0.65 * scaleFactor, 4),
        moltenGoldHornMat
      );
      subHorn.position.set(isRight ? xHorn + 0.18 : xHorn - 0.18, 0.48 * scaleFactor, 0.05 * scaleFactor);
      subHorn.rotation.x = -0.65;
      subHorn.rotation.z = isRight ? -0.52 : 0.52;
      headRoot.add(subHorn);
    });

    // 4. Fierce Glowing Reptilian Eyes with vertical slit pupils
    [-0.45 * scaleFactor, 0.45 * scaleFactor].forEach((xEye) => {
      const isRight = xEye > 0;
      const eyeGlobe = new THREE.Mesh(
        new THREE.BoxGeometry(0.12 * scaleFactor, 0.22 * scaleFactor, 0.32 * scaleFactor),
        reptileEyeMat
      );
      eyeGlobe.position.set(xEye, 0.45 * scaleFactor, 0.72 * scaleFactor);
      eyeGlobe.rotation.y = isRight ? 0.25 : -0.25;
      headRoot.add(eyeGlobe);

      const pupil = new THREE.Mesh(
        new THREE.BoxGeometry(0.04 * scaleFactor, 0.18 * scaleFactor, 0.1 * scaleFactor),
        pupilMat
      );
      pupil.position.set(isRight ? xEye + 0.05 : xEye - 0.05, 0.45 * scaleFactor, 0.72 * scaleFactor);
      headRoot.add(pupil);
    });

    // 5. Deep Burning Gullet & Maw
    const maw = new THREE.Mesh(
      new THREE.BoxGeometry(0.72 * scaleFactor, 0.42 * scaleFactor, 0.65 * scaleFactor),
      throatMawMat
    );
    maw.position.set(0, 0.08 * scaleFactor, 1.25 * scaleFactor);
    headRoot.add(maw);

    // Glowing magma furnace glow inside the mouth
    const mouthFurnace = new THREE.Mesh(
      new THREE.SphereGeometry(0.28 * scaleFactor, 8, 8),
      magmaGlowMat
    );
    mouthFurnace.position.set(0, 0.08 * scaleFactor, 1.15 * scaleFactor);
    headRoot.add(mouthFurnace);

    // 6. Dual Rows of Razor Sharp White Dragon Fangs (Upper & Lower)
    for (let f = 0; f < 6; f++) {
      const xF = (-0.28 + f * 0.11) * scaleFactor;
      // Upper fangs
      const fangUpper = new THREE.Mesh(
        new THREE.ConeGeometry(0.065 * scaleFactor, 0.24 * scaleFactor, 4),
        whiteToothMat
      );
      fangUpper.position.set(xF, 0.08 * scaleFactor, (1.1 + (f % 2) * 0.35) * scaleFactor);
      fangUpper.rotation.x = Math.PI;
      headRoot.add(fangUpper);

      // Lower fangs
      const fangLower = new THREE.Mesh(
        new THREE.ConeGeometry(0.065 * scaleFactor, 0.24 * scaleFactor, 4),
        whiteToothMat
      );
      fangLower.position.set(xF, -0.12 * scaleFactor, (1.1 + (f % 2) * 0.35) * scaleFactor);
      headRoot.add(fangLower);
    }

    // 7. Lower Snarling Articulated Jaw with Chin Spikes
    const jaw = new THREE.Mesh(
      new THREE.BoxGeometry(0.76 * scaleFactor, 0.28 * scaleFactor, 1.05 * scaleFactor),
      crimsonScaleMat
    );
    jaw.position.set(0, -0.22 * scaleFactor, 1.28 * scaleFactor);
    headRoot.add(jaw);

    // Golden Chin Spike
    const chinSpike = new THREE.Mesh(
      new THREE.ConeGeometry(0.12 * scaleFactor, 0.48 * scaleFactor, 4),
      moltenGoldHornMat
    );
    chinSpike.position.set(0, -0.42 * scaleFactor, 1.55 * scaleFactor);
    chinSpike.rotation.x = -Math.PI / 4;
    headRoot.add(chinSpike);

    // 8. HIGH-IMPACT FLAME BREATH EMITTER
    const fireEmitter = new THREE.Group();
    fireEmitter.position.set(0, 0.05 * scaleFactor, 1.85 * scaleFactor);

    // Outer roaring flame plume expanding outward forward
    const flameCone = new THREE.Mesh(
      new THREE.ConeGeometry(0.95 * scaleFactor, 3.2 * scaleFactor, 12),
      flameOuterMat
    );
    flameCone.rotation.x = -Math.PI / 2;
    flameCone.position.set(0, 0, 1.6 * scaleFactor);
    fireEmitter.add(flameCone);

    // Inner superheated golden-white flame core
    const flameCore = new THREE.Mesh(
      new THREE.ConeGeometry(0.52 * scaleFactor, 2.3 * scaleFactor, 10),
      flameCoreMat
    );
    flameCore.rotation.x = -Math.PI / 2;
    flameCore.position.set(0, 0, 1.15 * scaleFactor);
    fireEmitter.add(flameCore);

    // Magma plasma fireballs exploding forward along the stream
    for (let fb = 0; fb < 4; fb++) {
      const burst = new THREE.Mesh(
        new THREE.SphereGeometry((0.32 + fb * 0.14) * scaleFactor, 8, 8),
        flameOuterMat
      );
      burst.position.set(0, 0, (0.7 + fb * 0.85) * scaleFactor);
      fireEmitter.add(burst);
    }

    fireEmitter.scale.set(0.001, 0.001, 0.001); // Collapsed until firing
    headRoot.add(fireEmitter);
    fireEmitters.push(fireEmitter);

    return headRoot;
  };

  // -------------------------------------------------------------------------
  // 4A. CENTER DRAGON HEAD & ARCHED NECK (Alpha - Reaching Y = 6.6m!)
  // Exactly matches DiggoBlock's towering height!
  // -------------------------------------------------------------------------
  const dragonHeadC = new THREE.Group();
  dragonHeadC.name = 'Vulkarion_HeadC';
  dragonHeadC.position.set(0, 3.75, 1.05);

  // Lower neck segment (sloping up-forward)
  const neckCLower = new THREE.Mesh(new THREE.BoxGeometry(0.78, 1.45, 0.82), crimsonScaleMat);
  neckCLower.position.set(0, 0.65, 0.28);
  neckCLower.rotation.x = -0.32;
  dragonHeadC.add(neckCLower);

  // Ventral glowing throat plates on lower neck
  const neckCMagma = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.25, 0.12), magmaGlowMat);
  neckCMagma.position.set(0, 0.65, 0.72);
  neckCMagma.rotation.x = -0.32;
  dragonHeadC.add(neckCMagma);

  // Upper neck segment (curving up-forward)
  const neckCUpper = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.35, 0.74), darkRedPlateMat);
  neckCUpper.position.set(0, 1.65, 0.62);
  neckCUpper.rotation.x = -0.15;
  dragonHeadC.add(neckCUpper);

  // Dorsal neck spines
  for (let ns = 0; ns < 3; ns++) {
    const nSpine = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.52, 4), moltenGoldHornMat);
    nSpine.position.set(0, 1.1 + ns * 0.5, 0.15 + ns * 0.2);
    nSpine.rotation.x = -0.65;
    dragonHeadC.add(nSpine);
  }

  // Head mounted at neck peak: Head itself is at Y = 2.2 above neck base = 5.95m,
  // and horns extend up +0.7m, reaching total height of 6.65m!
  const headMeshC = createDragonHead(1.22, true);
  headMeshC.position.set(0, 2.2, 0.75);
  dragonHeadC.add(headMeshC);
  mainGroup.add(dragonHeadC);

  // -------------------------------------------------------------------------
  // 4B. LEFT DRAGON HEAD & ARCHED NECK (Flaring outward to the left)
  // Reaches Y = 5.9m!
  // -------------------------------------------------------------------------
  const dragonHeadL = new THREE.Group();
  dragonHeadL.name = 'Vulkarion_HeadL';
  dragonHeadL.position.set(-0.95, 3.65, 0.85);

  const neckL = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.65, 0.68), crimsonScaleMat);
  neckL.position.set(-0.35, 0.75, 0.25);
  neckL.rotation.z = 0.38;
  neckL.rotation.x = -0.25;
  dragonHeadL.add(neckL);

  const headMeshL = createDragonHead(1.05, false);
  headMeshL.position.set(-0.72, 1.45, 0.55);
  headMeshL.rotation.y = 0.32;
  headMeshL.rotation.z = -0.12;
  dragonHeadL.add(headMeshL);
  mainGroup.add(dragonHeadL);

  // -------------------------------------------------------------------------
  // 4C. RIGHT DRAGON HEAD & ARCHED NECK (Flaring outward to the right)
  // Reaches Y = 5.9m!
  // -------------------------------------------------------------------------
  const dragonHeadR = new THREE.Group();
  dragonHeadR.name = 'Vulkarion_HeadR';
  dragonHeadR.position.set(0.95, 3.65, 0.85);

  const neckR = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.65, 0.68), crimsonScaleMat);
  neckR.position.set(0.35, 0.75, 0.25);
  neckR.rotation.z = -0.38;
  neckR.rotation.x = -0.25;
  dragonHeadR.add(neckR);

  const headMeshR = createDragonHead(1.05, false);
  headMeshR.position.set(0.72, 1.45, 0.55);
  headMeshR.rotation.y = -0.32;
  headMeshR.rotation.z = 0.12;
  dragonHeadR.add(headMeshR);
  mainGroup.add(dragonHeadR);

  // =========================================================================
  // 5. ETERNAL RED AURA & VOLCANIC EMBER PARTICLES
  // =========================================================================
  const pCount = 48;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    const angle = (i / pCount) * Math.PI * 2;
    const r = 2.4 + Math.random() * 1.2;
    pPos[i * 3] = Math.cos(angle) * r;
    pPos[i * 3 + 1] = 0.8 + Math.random() * 5.2; // Sparks rise all the way to head height!
    pPos[i * 3 + 2] = Math.sin(angle) * r;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0xef4444, // Eternal Fire Red
    size: 0.32,
    transparent: true,
    opacity: 0.88,
  });
  const auraParticles = new THREE.Points(pGeo, pMat);
  mainGroup.add(auraParticles);

  return {
    mainGroup,
    head: dragonHeadC,
    dragonHeadC,
    dragonHeadL,
    dragonHeadR,
    fireEmitters,
    legFL,
    legFR,
    legBL,
    legBR,
    tailFin: tailGroup,
    auraParticles,
  };
}

// =========================================================================
// 27. CANNELLONI DRAGONI (Tier GOAT - $50M/s - 10B €)
// Direct match with user provided image.png:
// Majestic golden-yellow dragon with roaring jaw, sharp white teeth,
// sweeping fiery orange wings, dragon claws, horns and flame aura!
// =========================================================================
export function buildCanneloniDragoniModel(): BrainrotModelNodes {
  const mainGroup = new THREE.Group();

  // Materials:
  const dragonYellowMat = new THREE.MeshLambertMaterial({ color: 0xfacc15 }); // Primary yellow scales
  const dragonChestMat = new THREE.MeshLambertMaterial({ color: 0xfef08a });  // Pale yellow belly plates
  const dragonOrangeMat = new THREE.MeshLambertMaterial({ color: 0xf97316 }); // Wing membrane vibrant fire orange
  const dragonFireMat = new THREE.MeshLambertMaterial({ color: 0xea580c });   // Wing accents / dorsal spikes
  const clawMat = new THREE.MeshLambertMaterial({ color: 0x291605 });         // Dark obsidian claws & horns
  const teethMat = new THREE.MeshLambertMaterial({ color: 0xffffff });        // Jagged white teeth
  const tongueMat = new THREE.MeshLambertMaterial({ color: 0xe11d48 });       // Fiery red tongue
  const eyeWhiteMat = new THREE.MeshLambertMaterial({ color: 0xffffff });     // White sclera
  const pupilMat = new THREE.MeshLambertMaterial({ color: 0x09090b });        // Black pupil
  const browMat = new THREE.MeshLambertMaterial({ color: 0x1c1917 });         // Brow ridge

  // -----------------------------------------------------------------------
  // 1. Torso & Belly
  // -----------------------------------------------------------------------
  const torsoGroup = new THREE.Group();
  torsoGroup.position.set(0, 1.8, 0);

  // Main body block (stout blocky dragon)
  const bodyGeo = new THREE.BoxGeometry(1.65, 2.2, 1.4);
  const bodyMesh = new THREE.Mesh(bodyGeo, dragonYellowMat);
  bodyMesh.castShadow = true;
  torsoGroup.add(bodyMesh);

  // Chest / Underbelly plates (layered cream yellow)
  const bellyGeo = new THREE.BoxGeometry(1.35, 1.85, 0.22);
  const bellyMesh = new THREE.Mesh(bellyGeo, dragonChestMat);
  bellyMesh.position.set(0, -0.05, 0.7);
  torsoGroup.add(bellyMesh);

  // Dorsal spikes along spine
  for (let s = 0; s < 4; s++) {
    const spikeGeo = new THREE.ConeGeometry(0.18, 0.45, 4);
    spikeGeo.rotateX(-Math.PI / 4);
    const spike = new THREE.Mesh(spikeGeo, dragonFireMat);
    spike.position.set(0, 0.8 - s * 0.5, -0.75);
    torsoGroup.add(spike);
  }

  // -----------------------------------------------------------------------
  // 2. Dragon Neck & Roaring Head
  // -----------------------------------------------------------------------
  const head = new THREE.Group();
  head.position.set(0, 1.25, 0.45); // Sits on top of torso, tilted forward

  // Neck segment
  const neckGeo = new THREE.BoxGeometry(1.15, 0.85, 0.95);
  const neckMesh = new THREE.Mesh(neckGeo, dragonYellowMat);
  neckMesh.position.set(0, -0.2, 0);
  head.add(neckMesh);

  // Upper Head / Cranium
  const craniumGeo = new THREE.BoxGeometry(1.4, 0.95, 1.35);
  const craniumMesh = new THREE.Mesh(craniumGeo, dragonYellowMat);
  craniumMesh.position.set(0, 0.55, 0.15);
  head.add(craniumMesh);

  // Snout (Upper Jaw) extending forward
  const snoutGeo = new THREE.BoxGeometry(1.3, 0.55, 1.1);
  const snoutMesh = new THREE.Mesh(snoutGeo, dragonYellowMat);
  snoutMesh.position.set(0, 0.45, 1.15);
  head.add(snoutMesh);

  // Nostrils on snout tip
  const nostrilL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 0.08), clawMat);
  nostrilL.position.set(-0.35, 0.58, 1.71);
  head.add(nostrilL);
  const nostrilR = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 0.08), clawMat);
  nostrilR.position.set(0.35, 0.58, 1.71);
  head.add(nostrilR);

  // Upper teeth hanging down
  for (let t = 0; t < 5; t++) {
    const tGeo = new THREE.ConeGeometry(0.08, 0.22, 4);
    tGeo.rotateX(Math.PI);
    const toothL = new THREE.Mesh(tGeo, teethMat);
    toothL.position.set(-0.55 + t * 0.27, 0.18, 0.8 + (t % 2) * 0.35);
    head.add(toothL);
  }

  // Lower Jaw (Open gaping roaring mouth!)
  const lowerJaw = new THREE.Group();
  lowerJaw.position.set(0, 0.15, 0.3);
  lowerJaw.rotation.x = 0.38; // Wide open roar

  const jawGeo = new THREE.BoxGeometry(1.2, 0.38, 1.25);
  const jawMesh = new THREE.Mesh(jawGeo, dragonYellowMat);
  jawMesh.position.set(0, -0.1, 0.65);
  lowerJaw.add(jawMesh);

  // Pink/red tongue inside lower jaw
  const tongueGeo = new THREE.BoxGeometry(0.7, 0.16, 0.85);
  const tongueMesh = new THREE.Mesh(tongueGeo, tongueMat);
  tongueMesh.position.set(0, 0.08, 0.65);
  lowerJaw.add(tongueMesh);

  // Lower teeth pointing up
  for (let t = 0; t < 5; t++) {
    const tGeo = new THREE.ConeGeometry(0.08, 0.22, 4);
    const tooth = new THREE.Mesh(tGeo, teethMat);
    tooth.position.set(-0.5 + t * 0.25, 0.14, 0.75 + (t % 2) * 0.25);
    lowerJaw.add(tooth);
  }
  head.add(lowerJaw);

  // Square Eyes on sides of head (matches image.png)
  const eyeL = new THREE.Group();
  eyeL.position.set(-0.71, 0.65, 0.35);
  const scleraL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.32, 0.32), eyeWhiteMat);
  const pupL = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.18, 0.18), pupilMat);
  pupL.position.set(-0.01, 0, 0.04);
  eyeL.add(scleraL, pupL);
  head.add(eyeL);

  const eyeR = new THREE.Group();
  eyeR.position.set(0.71, 0.65, 0.35);
  const scleraR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.32, 0.32), eyeWhiteMat);
  const pupR = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.18, 0.18), pupilMat);
  pupR.position.set(0.01, 0, 0.04);
  eyeR.add(scleraR, pupR);
  head.add(eyeR);

  // Brows
  const browL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.36), browMat);
  browL.position.set(-0.71, 0.86, 0.35);
  head.add(browL);
  const browR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.36), browMat);
  browR.position.set(0.71, 0.86, 0.35);
  head.add(browR);

  // Dark Horns sweeping backwards on top of cranium
  const hornGeo = new THREE.ConeGeometry(0.16, 0.85, 5);
  hornGeo.rotateX(-Math.PI / 3);

  const hornL = new THREE.Mesh(hornGeo, clawMat);
  hornL.position.set(-0.45, 1.1, -0.45);
  hornL.rotation.y = -0.2;
  head.add(hornL);

  const hornR = new THREE.Mesh(hornGeo, clawMat);
  hornR.position.set(0.45, 1.1, -0.45);
  hornR.rotation.y = 0.2;
  head.add(hornR);

  torsoGroup.add(head);

  // -----------------------------------------------------------------------
  // 3. Giant Dragon Wings (wingL and wingR)
  // -----------------------------------------------------------------------
  const wingL = new THREE.Group();
  wingL.position.set(-0.85, 0.6, -0.3); // Anchor at left shoulder

  // Main wing bone arm
  const wingArmL = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.28, 0.26), dragonYellowMat);
  wingArmL.position.set(-1.05, 0.45, 0);
  wingArmL.rotation.z = 0.4;
  wingL.add(wingArmL);

  // Elbow thumb claw
  const wingThumbL = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.45, 4), clawMat);
  wingThumbL.position.set(-2.05, 0.95, 0.15);
  wingThumbL.rotation.z = Math.PI / 4;
  wingL.add(wingThumbL);

  // 3 Wing finger struts with fiery orange membrane
  for (let f = 0; f < 3; f++) {
    const angle = 0.2 - f * 0.38;
    // Wing finger bone
    const strutMesh = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.16, 0.16), dragonYellowMat);
    strutMesh.position.set(-2.0 - f * 0.4, -0.2 - f * 0.45, 0);
    strutMesh.rotation.z = angle;
    wingL.add(strutMesh);

    // Claw tip on finger
    const tipClaw = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.35, 4), clawMat);
    tipClaw.position.set(-3.2 - f * 0.4, -0.6 - f * 0.65, 0);
    tipClaw.rotation.z = Math.PI / 3;
    wingL.add(tipClaw);

    // Fiery orange/fire membrane sails
    const sailGeo = new THREE.BoxGeometry(2.2, 0.85, 0.06);
    const sailMesh = new THREE.Mesh(sailGeo, f % 2 === 0 ? dragonOrangeMat : dragonFireMat);
    sailMesh.position.set(-1.9 - f * 0.35, -0.1 - f * 0.35, 0);
    sailMesh.rotation.z = angle + 0.1;
    wingL.add(sailMesh);
  }
  torsoGroup.add(wingL);

  // Right Wing
  const wingR = new THREE.Group();
  wingR.position.set(0.85, 0.6, -0.3); // Anchor at right shoulder

  const wingArmR = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.28, 0.26), dragonYellowMat);
  wingArmR.position.set(1.05, 0.45, 0);
  wingArmR.rotation.z = -0.4;
  wingR.add(wingArmR);

  const wingThumbR = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.45, 4), clawMat);
  wingThumbR.position.set(2.05, 0.95, 0.15);
  wingThumbR.rotation.z = -Math.PI / 4;
  wingR.add(wingThumbR);

  for (let f = 0; f < 3; f++) {
    const angle = -0.2 + f * 0.38;
    const strutMesh = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.16, 0.16), dragonYellowMat);
    strutMesh.position.set(2.0 + f * 0.4, -0.2 - f * 0.45, 0);
    strutMesh.rotation.z = angle;
    wingR.add(strutMesh);

    const tipClaw = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.35, 4), clawMat);
    tipClaw.position.set(3.2 + f * 0.4, -0.6 - f * 0.65, 0);
    tipClaw.rotation.z = -Math.PI / 3;
    wingR.add(tipClaw);

    const sailGeo = new THREE.BoxGeometry(2.2, 0.85, 0.06);
    const sailMesh = new THREE.Mesh(sailGeo, f % 2 === 0 ? dragonOrangeMat : dragonFireMat);
    sailMesh.position.set(1.9 + f * 0.35, -0.1 - f * 0.35, 0);
    sailMesh.rotation.z = angle - 0.1;
    wingR.add(sailMesh);
  }
  torsoGroup.add(wingR);

  // -----------------------------------------------------------------------
  // 4. Arms & Foreclaws
  // -----------------------------------------------------------------------
  const armL = new THREE.Group();
  armL.position.set(-0.85, 0.2, 0.5);
  armL.rotation.x = 0.6;
  const armMeshL = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.85, 0.38), dragonYellowMat);
  armMeshL.position.set(0, -0.4, 0);
  armL.add(armMeshL);
  // 3 claws on hand
  for (let c = 0; c < 3; c++) {
    const claw = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.28, 4), clawMat);
    claw.position.set(-0.12 + c * 0.12, -0.85, 0.14);
    claw.rotation.x = Math.PI / 3;
    armL.add(claw);
  }
  torsoGroup.add(armL);

  const armR = new THREE.Group();
  armR.position.set(0.85, 0.2, 0.5);
  armR.rotation.x = 0.6;
  const armMeshR = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.85, 0.38), dragonYellowMat);
  armMeshR.position.set(0, -0.4, 0);
  armR.add(armMeshR);
  for (let c = 0; c < 3; c++) {
    const claw = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.28, 4), clawMat);
    claw.position.set(-0.12 + c * 0.12, -0.85, 0.14);
    claw.rotation.x = Math.PI / 3;
    armR.add(claw);
  }
  torsoGroup.add(armR);

  // -----------------------------------------------------------------------
  // 5. Stout Legs & Foot Claws
  // -----------------------------------------------------------------------
  const legL = new THREE.Group();
  legL.position.set(-0.75, -1.1, 0.15);
  const thighL = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.95, 0.75), dragonYellowMat);
  thighL.position.set(0, -0.3, 0);
  legL.add(thighL);
  const footL = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.45, 1.15), dragonYellowMat);
  footL.position.set(0, -0.85, 0.2);
  legL.add(footL);
  // 3 big toe claws
  for (let c = 0; c < 3; c++) {
    const toeClaw = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.4, 4), clawMat);
    toeClaw.position.set(-0.25 + c * 0.25, -0.95, 0.85);
    toeClaw.rotation.x = Math.PI / 2.8;
    legL.add(toeClaw);
  }
  torsoGroup.add(legL);

  const legR = new THREE.Group();
  legR.position.set(0.75, -1.1, 0.15);
  const thighR = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.95, 0.75), dragonYellowMat);
  thighR.position.set(0, -0.3, 0);
  legR.add(thighR);
  const footR = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.45, 1.15), dragonYellowMat);
  footR.position.set(0, -0.85, 0.2);
  legR.add(footR);
  for (let c = 0; c < 3; c++) {
    const toeClaw = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.4, 4), clawMat);
    toeClaw.position.set(-0.25 + c * 0.25, -0.95, 0.85);
    toeClaw.rotation.x = Math.PI / 2.8;
    legR.add(toeClaw);
  }
  torsoGroup.add(legR);

  // -----------------------------------------------------------------------
  // 6. Curving Tail
  // -----------------------------------------------------------------------
  const tailGroup = new THREE.Group();
  tailGroup.position.set(0, -0.8, -0.7);

  let currentTailSegment = tailGroup;
  for (let i = 0; i < 5; i++) {
    const segW = 0.7 - i * 0.1;
    const segMesh = new THREE.Mesh(new THREE.BoxGeometry(segW, segW, 0.75), dragonYellowMat);
    segMesh.position.set(0, 0, -0.4);
    currentTailSegment.add(segMesh);

    // Spines on tail
    const spine = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.35, 4), dragonFireMat);
    spine.position.set(0, segW / 2 + 0.15, -0.4);
    spine.rotation.x = -Math.PI / 4;
    currentTailSegment.add(spine);

    const nextSeg = new THREE.Group();
    nextSeg.position.set(0, (i % 2 === 0 ? 0.08 : -0.05), -0.7);
    currentTailSegment.add(nextSeg);
    currentTailSegment = nextSeg;
  }
  // Tail blade tip
  const bladeGeo = new THREE.ConeGeometry(0.35, 0.75, 4);
  bladeGeo.rotateX(-Math.PI / 2);
  const bladeMesh = new THREE.Mesh(bladeGeo, dragonFireMat);
  bladeMesh.position.set(0, 0, -0.4);
  currentTailSegment.add(bladeMesh);

  torsoGroup.add(tailGroup);
  mainGroup.add(torsoGroup);

  // -----------------------------------------------------------------------
  // 7. Fiery Embers & Flame Aura Particles
  // -----------------------------------------------------------------------
  const pCount = 36;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    const angle = (i / pCount) * Math.PI * 2;
    const r = 1.4 + Math.random() * 2.2;
    pPos[i * 3] = Math.cos(angle) * r;
    pPos[i * 3 + 1] = 0.2 + Math.random() * 3.2;
    pPos[i * 3 + 2] = Math.sin(angle) * r;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0xf97316,
    size: 0.38,
    transparent: true,
    opacity: 0.85,
  });
  const auraParticles = new THREE.Points(pGeo, pMat);
  mainGroup.add(auraParticles);

  return {
    mainGroup,
    head,
    wingL,
    wingR,
    armL,
    armR,
    tailFin: tailGroup,
    auraParticles,
  };
}

// =========================================================================
// 28. SUNCULUS FERRIS (Tier ETERNAL - $95M/s - $55.1B)
// Direct match with user provided image.png:
// Radiant golden Sun-God Colossus with stoic sun mask, royal blue & red
// diamond belt/tabard, outstretched hands with dangling golden diamond chains,
// and a giant rotating Ferris Wheel Sun-Halo on its back with colorful cabins!
// =========================================================================
export function buildSunculusFerrisModel(): BrainrotModelNodes {
  const mainGroup = new THREE.Group();

  // Materials matching image.png:
  const goldPrimaryMat = new THREE.MeshLambertMaterial({ color: 0xfde047 }); // Bright solar yellow-gold
  const goldWarmMat = new THREE.MeshLambertMaterial({ color: 0xfacc15 });    // Rich golden armor shading
  const goldDeepMat = new THREE.MeshLambertMaterial({ color: 0xeab308 });    // Sculpted face & trim gold
  const royalBlueMat = new THREE.MeshLambertMaterial({ color: 0x1d4ed8 });   // Blue cuffs, belt, tabard & leg bands
  const crimsonGemMat = new THREE.MeshLambertMaterial({ color: 0xef4444 });  // Red diamond gems & gondola roofs
  const eyeGlowMat = new THREE.MeshBasicMaterial({ color: 0xfef9c3 });       // Glowing solar eyes

  // -----------------------------------------------------------------------
  // 1. Wide Armored Golden Legs & Blue Diamond-Studded Ankle Bands
  // -----------------------------------------------------------------------
  const legL = new THREE.Group();
  legL.position.set(-0.72, 1.35, 0);

  const thighGeo = new THREE.BoxGeometry(0.78, 0.95, 0.78);
  const thighL = new THREE.Mesh(thighGeo, goldPrimaryMat);
  thighL.position.set(0, -0.1, 0);
  thighL.rotation.z = 0.08;
  legL.add(thighL);

  const shinGeo = new THREE.BoxGeometry(0.82, 0.85, 0.84);
  const shinL = new THREE.Mesh(shinGeo, goldWarmMat);
  shinL.position.set(-0.06, -0.82, 0.02);
  legL.add(shinL);

  // Royal Blue Ankle Band with Golden Diamond Studs
  const ankleBandGeo = new THREE.BoxGeometry(0.86, 0.24, 0.88);
  const ankleBandL = new THREE.Mesh(ankleBandGeo, royalBlueMat);
  ankleBandL.position.set(-0.06, -0.95, 0.02);
  legL.add(ankleBandL);

  const studGeo = new THREE.OctahedronGeometry(0.1, 0);
  const studL = new THREE.Mesh(studGeo, goldPrimaryMat);
  studL.position.set(-0.06, -0.95, 0.46);
  legL.add(studL);

  const bootGeo = new THREE.BoxGeometry(0.88, 0.36, 1.08);
  const bootL = new THREE.Mesh(bootGeo, goldDeepMat);
  bootL.position.set(-0.06, -1.22, 0.12);
  legL.add(bootL);
  mainGroup.add(legL);

  const legR = new THREE.Group();
  legR.position.set(0.72, 1.35, 0);

  const thighR = new THREE.Mesh(thighGeo, goldPrimaryMat);
  thighR.position.set(0, -0.1, 0);
  thighR.rotation.z = -0.08;
  legR.add(thighR);

  const shinR = new THREE.Mesh(shinGeo, goldWarmMat);
  shinR.position.set(0.06, -0.82, 0.02);
  legR.add(shinR);

  const ankleBandR = new THREE.Mesh(ankleBandGeo, royalBlueMat);
  ankleBandR.position.set(0.06, -0.95, 0.02);
  legR.add(ankleBandR);

  const studR = new THREE.Mesh(studGeo, goldPrimaryMat);
  studR.position.set(0.06, -0.95, 0.46);
  legR.add(studR);

  const bootR = new THREE.Mesh(bootGeo, goldDeepMat);
  bootR.position.set(0.06, -1.22, 0.12);
  legR.add(bootR);
  mainGroup.add(legR);

  // -----------------------------------------------------------------------
  // 2. Golden Colossus Torso, Belt, Loincloth Tabard & Gorget Collar
  // -----------------------------------------------------------------------
  const torsoGroup = new THREE.Group();
  torsoGroup.position.set(0, 2.25, 0);

  // Broad Upper Chest
  const chestGeo = new THREE.BoxGeometry(1.85, 1.15, 1.05);
  const chestMesh = new THREE.Mesh(chestGeo, goldPrimaryMat);
  chestMesh.position.set(0, 0.35, 0);
  chestMesh.castShadow = true;
  torsoGroup.add(chestMesh);

  // Sculpted Pectoral Plates
  const pecGeo = new THREE.BoxGeometry(0.78, 0.58, 0.18);
  const pecL = new THREE.Mesh(pecGeo, goldWarmMat);
  pecL.position.set(-0.44, 0.42, 0.52);
  torsoGroup.add(pecL);
  const pecR = new THREE.Mesh(pecGeo, goldWarmMat);
  pecR.position.set(0.44, 0.42, 0.52);
  torsoGroup.add(pecR);

  // Waist / Midriff
  const waistGeo = new THREE.BoxGeometry(1.48, 0.65, 0.92);
  const waistMesh = new THREE.Mesh(waistGeo, goldWarmMat);
  waistMesh.position.set(0, -0.35, 0);
  torsoGroup.add(waistMesh);

  // Layered Golden Collar / Gorget around Neck
  const collarGeo = new THREE.CylinderGeometry(0.85, 1.05, 0.36, 8);
  const collarMesh = new THREE.Mesh(collarGeo, goldWarmMat);
  collarMesh.position.set(0, 0.95, 0.04);
  torsoGroup.add(collarMesh);

  // Royal Blue Belt with Golden Sun Buckle & Red Diamonds
  const beltGeo = new THREE.BoxGeometry(1.58, 0.32, 0.98);
  const beltMesh = new THREE.Mesh(beltGeo, royalBlueMat);
  beltMesh.position.set(0, -0.58, 0);
  torsoGroup.add(beltMesh);

  // Golden Sun Medallion Belt Buckle
  const buckleGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.12, 10);
  buckleGeo.rotateX(Math.PI / 2);
  const buckleMesh = new THREE.Mesh(buckleGeo, goldPrimaryMat);
  buckleMesh.position.set(0, -0.58, 0.5);
  torsoGroup.add(buckleMesh);

  // Red Diamond Gems flanking the buckle
  const beltGemGeo = new THREE.OctahedronGeometry(0.11, 0);
  const beltGemL = new THREE.Mesh(beltGemGeo, crimsonGemMat);
  beltGemL.position.set(-0.44, -0.58, 0.5);
  torsoGroup.add(beltGemL);
  const beltGemR = new THREE.Mesh(beltGemGeo, crimsonGemMat);
  beltGemR.position.set(0.44, -0.58, 0.5);
  torsoGroup.add(beltGemR);

  // Angled Golden Hip Tassets (Skirt Armor Plates)
  const tassetGeo = new THREE.BoxGeometry(0.58, 0.68, 0.88);
  const tassetL = new THREE.Mesh(tassetGeo, goldPrimaryMat);
  tassetL.position.set(-0.68, -0.92, 0);
  tassetL.rotation.z = 0.22;
  torsoGroup.add(tassetL);
  const tassetR = new THREE.Mesh(tassetGeo, goldPrimaryMat);
  tassetR.position.set(0.68, -0.92, 0);
  tassetR.rotation.z = -0.22;
  torsoGroup.add(tassetR);

  // Hanging Front Tabard / Loincloth (Gold border, Blue center, Red & Gold diamonds)
  const tabardGoldGeo = new THREE.BoxGeometry(0.52, 1.05, 0.1);
  const tabardGold = new THREE.Mesh(tabardGoldGeo, goldPrimaryMat);
  tabardGold.position.set(0, -1.18, 0.48);
  torsoGroup.add(tabardGold);

  const tabardBlueGeo = new THREE.BoxGeometry(0.36, 0.92, 0.12);
  const tabardBlue = new THREE.Mesh(tabardBlueGeo, royalBlueMat);
  tabardBlue.position.set(0, -1.16, 0.49);
  torsoGroup.add(tabardBlue);

  // Red & Gold diamonds on the tabard + dangling diamond pendant at bottom
  const tabGem1 = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), crimsonGemMat);
  tabGem1.position.set(0, -0.92, 0.56);
  torsoGroup.add(tabGem1);
  const tabGem2 = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), crimsonGemMat);
  tabGem2.position.set(0, -1.16, 0.56);
  torsoGroup.add(tabGem2);
  const tabGem3 = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), goldPrimaryMat);
  tabGem3.position.set(0, -1.42, 0.56);
  torsoGroup.add(tabGem3);
  const tabPendant = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), goldDeepMat);
  tabPendant.position.set(0, -1.82, 0.48);
  torsoGroup.add(tabPendant);

  // -----------------------------------------------------------------------
  // 3. Sculpted Sun-Mask Head
  // -----------------------------------------------------------------------
  const head = new THREE.Group();
  head.position.set(0, 1.55, 0.05);

  // Outer Rounded Sun Cowl / Hood
  const cowlGeo = new THREE.CylinderGeometry(0.68, 0.72, 1.05, 10);
  cowlGeo.rotateX(Math.PI / 2);
  const cowlMesh = new THREE.Mesh(cowlGeo, goldPrimaryMat);
  head.add(cowlMesh);

  // Sculpted Face Block
  const faceGeo = new THREE.BoxGeometry(0.88, 0.92, 0.65);
  const faceMesh = new THREE.Mesh(faceGeo, goldWarmMat);
  faceMesh.position.set(0, 0, 0.28);
  head.add(faceMesh);

  // Stoic Brow Ridge
  const browGeo = new THREE.BoxGeometry(0.82, 0.14, 0.18);
  const browMesh = new THREE.Mesh(browGeo, goldDeepMat);
  browMesh.position.set(0, 0.22, 0.58);
  head.add(browMesh);

  // Glowing Solar Eyes
  const eyeGeo = new THREE.BoxGeometry(0.2, 0.12, 0.08);
  const eyeL = new THREE.Mesh(eyeGeo, eyeGlowMat);
  eyeL.position.set(-0.22, 0.1, 0.6);
  head.add(eyeL);
  const eyeR = new THREE.Mesh(eyeGeo, eyeGlowMat);
  eyeR.position.set(0.22, 0.1, 0.6);
  head.add(eyeR);

  // Sculpted Nose & Stoic Mouth
  const noseMesh = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.28, 0.18), goldDeepMat);
  noseMesh.position.set(0, -0.02, 0.62);
  head.add(noseMesh);

  const mouthMesh = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.08, 0.12), goldDeepMat);
  mouthMesh.position.set(0, -0.25, 0.6);
  head.add(mouthMesh);

  torsoGroup.add(head);

  // -----------------------------------------------------------------------
  // 4. Outstretched Golden Arms, Blue Cuffs & Dangling Diamond Chains
  // -----------------------------------------------------------------------
  const buildSunArm = (isLeft: boolean): THREE.Group => {
    const dir = isLeft ? -1 : 1;
    const armGroup = new THREE.Group();
    armGroup.position.set(dir * 1.15, 0.68, 0);

    // Shoulder Pauldron
    const pauldron = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.62, 0.68), goldWarmMat);
    armGroup.add(pauldron);

    // Upper Arm angled outward & forward
    const upperArm = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.78, 0.56), goldPrimaryMat);
    upperArm.position.set(dir * 0.38, -0.35, 0.25);
    upperArm.rotation.z = dir * 0.45;
    upperArm.rotation.x = -0.35;
    armGroup.add(upperArm);

    // Forearm extending forward with Open Palm & Blue Wrist Cuff
    const forearmGroup = new THREE.Group();
    forearmGroup.position.set(dir * 0.78, -0.58, 0.68);

    const forearmMesh = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.56, 0.82), goldPrimaryMat);
    forearmGroup.add(forearmMesh);

    // Royal Blue Wrist Cuff Band
    const cuffMesh = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.6, 0.24), royalBlueMat);
    cuffMesh.position.set(0, 0, 0.25);
    forearmGroup.add(cuffMesh);

    // Open Sculpted Golden Hand & Fingers (Upward welcoming sun gesture)
    const palmMesh = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.44, 0.45), goldWarmMat);
    palmMesh.position.set(0, 0.08, 0.58);
    forearmGroup.add(palmMesh);

    for (let f = 0; f < 4; f++) {
      const finger = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.32, 0.14), goldPrimaryMat);
      finger.position.set((f - 1.5) * 0.12, 0.28, 0.78);
      finger.rotation.x = 0.35;
      forearmGroup.add(finger);
    }

    // Dangling Golden Diamond Chain hanging beneath wrist (6 linked diamonds!)
    const chainGroup = new THREE.Group();
    chainGroup.position.set(0, -0.3, 0.42);
    for (let c = 0; c < 6; c++) {
      const linkGeo = new THREE.OctahedronGeometry(0.12, 0);
      const linkMesh = new THREE.Mesh(linkGeo, c % 2 === 0 ? goldPrimaryMat : goldDeepMat);
      linkMesh.position.set(0, -c * 0.22, 0);
      chainGroup.add(linkMesh);
    }
    forearmGroup.add(chainGroup);

    armGroup.add(forearmGroup);
    return armGroup;
  };

  const armL = buildSunArm(true);
  const armR = buildSunArm(false);
  torsoGroup.add(armL);
  torsoGroup.add(armR);

  // -----------------------------------------------------------------------
  // 5. Giant Rotating Ferris Wheel Sun-Halo on Back with Colorful Cabins!
  // -----------------------------------------------------------------------
  const ferrisWheelGroup = new THREE.Group();
  ferrisWheelGroup.position.set(0, 1.35, -0.65);

  const wheelRadius = 2.35;

  // Outer Golden Ferris Rim
  const rimGeo = new THREE.TorusGeometry(wheelRadius, 0.11, 8, 24);
  const rimMesh = new THREE.Mesh(rimGeo, goldPrimaryMat);
  ferrisWheelGroup.add(rimMesh);

  // Inner Golden Hub Ring
  const innerRimGeo = new THREE.TorusGeometry(wheelRadius * 0.48, 0.08, 8, 20);
  const innerRimMesh = new THREE.Mesh(innerRimGeo, goldWarmMat);
  ferrisWheelGroup.add(innerRimMesh);

  // 12 Radial Sun-Ray Spokes + Outer Triangular Sun Spikes
  const numSpokes = 12;
  for (let i = 0; i < numSpokes; i++) {
    const angle = (i / numSpokes) * Math.PI * 2;
    const spokeGroup = new THREE.Group();
    spokeGroup.rotation.z = angle;

    const spokeGeo = new THREE.CylinderGeometry(0.05, 0.12, wheelRadius, 6);
    const spokeMesh = new THREE.Mesh(spokeGeo, goldPrimaryMat);
    spokeMesh.position.set(0, wheelRadius / 2, 0);
    spokeGroup.add(spokeMesh);

    // Sun Spike outside rim
    const spikeGeo = new THREE.ConeGeometry(0.16, 0.38, 4);
    const spikeMesh = new THREE.Mesh(spikeGeo, goldDeepMat);
    spikeMesh.position.set(0, wheelRadius + 0.2, 0);
    spokeGroup.add(spikeMesh);

    ferrisWheelGroup.add(spokeGroup);
  }

  // 10 Hanging Colorful Ferris Wheel Gondola Cabins around the rim
  // (Red roof, Blue body, Yellow base - matching image.png!)
  const gondolaGroups: THREE.Group[] = [];
  const numGondolas = 10;
  for (let g = 0; g < numGondolas; g++) {
    const angle = (g / numGondolas) * Math.PI * 2;
    const gx = Math.cos(angle) * (wheelRadius + 0.12);
    const gy = Math.sin(angle) * (wheelRadius + 0.12);

    const gondolaPivot = new THREE.Group();
    gondolaPivot.position.set(gx, gy, 0.08);

    // Hanger bar
    const hanger = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.22, 6), goldDeepMat);
    hanger.position.set(0, -0.1, 0);
    gondolaPivot.add(hanger);

    // Red Gondola Roof Cap
    const roofCap = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 0.14, 8), crimsonGemMat);
    roofCap.position.set(0, -0.22, 0);
    gondolaPivot.add(roofCap);

    // Royal Blue Gondola Middle Body
    const cabinBlue = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.2, 8), royalBlueMat);
    cabinBlue.position.set(0, -0.38, 0);
    gondolaPivot.add(cabinBlue);

    // Golden Yellow Gondola Base
    const cabinGold = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.15, 0.16, 8), goldPrimaryMat);
    cabinGold.position.set(0, -0.54, 0);
    gondolaPivot.add(cabinGold);

    ferrisWheelGroup.add(gondolaPivot);
    gondolaGroups.push(gondolaPivot);
  }

  torsoGroup.add(ferrisWheelGroup);
  mainGroup.add(torsoGroup);

  // -----------------------------------------------------------------------
  // 6. Solar Aura Particles
  // -----------------------------------------------------------------------
  const pCount = 32;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    const angle = (i / pCount) * Math.PI * 2;
    const r = 1.6 + Math.random() * 2.0;
    pPos[i * 3] = Math.cos(angle) * r;
    pPos[i * 3 + 1] = 0.4 + Math.random() * 3.8;
    pPos[i * 3 + 2] = Math.sin(angle) * r;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0xfde047,
    size: 0.34,
    transparent: true,
    opacity: 0.85,
  });
  const auraParticles = new THREE.Points(pGeo, pMat);
  mainGroup.add(auraParticles);

  return {
    mainGroup,
    head,
    armL,
    armR,
    legL,
    legR,
    propeller: ferrisWheelGroup,
    spiderLegs: gondolaGroups,
    auraParticles,
  };
}

// =========================================================================
// 29. DIGGOBLOCK (Tier ETERNAL - $87M/s - $140B)
// User request: "El diggoblock sea mas alto y tenga una animacion mas detallada"
// Towering Colossal Excavator / Backhoe Walker Mech (~5.0m tall like Garbagzilla!):
//  - Tall articulated yellow & dark-iron mechanical legs with hydraulic knee pistons & wide treads
//  - Elevated swivel turntable pelvis & heavy rear engine counterweight with exhaust stack
//  - High operator cabin with slanted dark-tinted windshield, interior seat/controls,
//    3 bright roof work-lights & rotating amber hazard beacon on top
//  - Multi-jointed articulated excavator arm on the left: Upper Boom + Forearm Stick +
//    Hydraulic Pistons + Articulated Toothed Digging Bucket Scoop!
// =========================================================================
export function buildDiggoBlockModel(): BrainrotModelNodes {
  const mainGroup = new THREE.Group();

  const catYellowMat = new THREE.MeshLambertMaterial({ color: 0xfacc15 });      // Construction yellow
  const catLightYellowMat = new THREE.MeshLambertMaterial({ color: 0xfde047 }); // Highlight yellow
  const catAmberMat = new THREE.MeshLambertMaterial({ color: 0xeab308 });       // Deeper yellow recessed panel
  const darkIronMat = new THREE.MeshLambertMaterial({ color: 0x27272a });       // Dark charcoal metal frame & bucket
  const midSteelMat = new THREE.MeshLambertMaterial({ color: 0x52525b });       // Steel joints & hydraulics
  const chromeRodMat = new THREE.MeshLambertMaterial({ color: 0xe2e8f0 });      // Shiny hydraulic piston rods
  const boltGreyMat = new THREE.MeshLambertMaterial({ color: 0x9ca3af });       // Pivot bolts
  const cabGlassMat = new THREE.MeshLambertMaterial({ color: 0x18181b });       // Tinted dark cab windshield
  const lightGlowMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });        // Bright work lights
  const beaconGlowMat = new THREE.MeshBasicMaterial({ color: 0xf97316 });       // Hazard amber beacon

  // -----------------------------------------------------------------------
  // 1. Two Tall Colossal Excavator Mech Legs (Hip pivot at Y = 2.25)
  // -----------------------------------------------------------------------
  const buildMechLeg = (isLeft: boolean): THREE.Group => {
    const legGroup = new THREE.Group();
    legGroup.position.set(isLeft ? -1.05 : 1.05, 2.25, 0);

    // Heavy steel hip axle joint
    const hipBlock = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.56, 0.92), midSteelMat);
    hipBlock.position.set(0, 0.08, 0);
    legGroup.add(hipBlock);

    // Tall yellow armored upper thigh
    const upperLeg = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.85, 0.96), catYellowMat);
    upperLeg.position.set(0, -0.48, 0);
    upperLeg.castShadow = true;
    legGroup.add(upperLeg);

    // Outer thigh hydraulic cylinder detail
    const thighPiston = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.78, 8), chromeRodMat);
    thighPiston.position.set(isLeft ? -0.48 : 0.48, -0.48, 0.18);
    legGroup.add(thighPiston);

    // Dark iron articulated knee joint block with side bolts
    const kneeBlock = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.46, 1.04), darkIronMat);
    kneeBlock.position.set(0, -1.02, 0.05);
    legGroup.add(kneeBlock);

    const kneeBoltGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.96, 10);
    kneeBoltGeo.rotateZ(Math.PI / 2);
    const kneeBolt = new THREE.Mesh(kneeBoltGeo, boltGreyMat);
    kneeBolt.position.set(0, -1.02, 0.08);
    legGroup.add(kneeBolt);

    // Tall wide yellow lower shin guard
    const lowerShin = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.85, 1.12), catLightYellowMat);
    lowerShin.position.set(0, -1.52, 0.06);
    lowerShin.castShadow = true;
    legGroup.add(lowerShin);

    // Front shin dark iron armor grill
    const shinGrill = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.54, 0.12), darkIronMat);
    shinGrill.position.set(0, -1.52, 0.6);
    legGroup.add(shinGrill);

    // Flared yellow heavy foot fender
    const footUpper = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.34, 1.42), catYellowMat);
    footUpper.position.set(0, -1.92, 0.16);
    legGroup.add(footUpper);

    // Heavy dark iron flat sole / bulldozer tread base (reaches Y = 0.0)
    const sole = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.28, 1.54), darkIronMat);
    sole.position.set(0, -2.12, 0.16);
    legGroup.add(sole);

    return legGroup;
  };

  const legL = buildMechLeg(true);
  const legR = buildMechLeg(false);
  mainGroup.add(legL);
  mainGroup.add(legR);

  // -----------------------------------------------------------------------
  // 2. Central Dark Steel Pelvic Axle & Swivel Turntable (Y = 2.62)
  // -----------------------------------------------------------------------
  const torsoGroup = new THREE.Group();
  torsoGroup.position.set(0, 2.62, 0);

  const pelvisBar = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.56, 1.12), darkIronMat);
  pelvisBar.position.set(0, -0.1, 0);
  torsoGroup.add(pelvisBar);

  const swivelRing = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.98, 0.36, 16), midSteelMat);
  swivelRing.position.set(0, 0.22, 0);
  torsoGroup.add(swivelRing);

  // -----------------------------------------------------------------------
  // 3. Elevated Operator Cab Torso (Center-Right) + Heavy Engine Counterweight
  // -----------------------------------------------------------------------
  const cabGroup = new THREE.Group();
  cabGroup.position.set(0.22, 1.42, 0);

  // Dark steel deck platform under cab
  const cabBase = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.28, 1.78), darkIronMat);
  cabBase.position.set(0, -0.96, 0);
  cabGroup.add(cabBase);

  // Tall Main Yellow Operator Cabin Box
  const cabBody = new THREE.Mesh(new THREE.BoxGeometry(1.68, 1.92, 1.64), catYellowMat);
  cabBody.position.set(-0.05, 0.12, 0);
  cabBody.castShadow = true;
  cabGroup.add(cabBody);

  // Slanted Front Windshield Frame & Dark Glass
  const windshieldUpper = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.94, 0.14), cabGlassMat);
  windshieldUpper.position.set(-0.05, 0.42, 0.81);
  windshieldUpper.rotation.x = -0.08;
  cabGroup.add(windshieldUpper);

  const windshieldLower = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.62, 0.14), cabGlassMat);
  windshieldLower.position.set(-0.05, -0.38, 0.82);
  cabGroup.add(windshieldLower);

  // Side cab window
  const sideWin = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.86, 1.08), cabGlassMat);
  sideWin.position.set(0.76, 0.36, 0.08);
  cabGroup.add(sideWin);

  // Top Roof Visor with 3 Bright Work Lights in Dark Bezel
  const roofVisor = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.36, 0.48), darkIronMat);
  roofVisor.position.set(-0.05, 1.14, 0.64);
  cabGroup.add(roofVisor);

  const roofLights: THREE.Mesh[] = [];
  for (let i = -1; i <= 1; i++) {
    const lightMesh = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.18, 0.12), lightGlowMat);
    lightMesh.position.set(-0.05 + i * 0.46, 1.14, 0.86);
    cabGroup.add(lightMesh);
    roofLights.push(lightMesh);
  }

  // Rotating Amber Hazard Beacon on Cab Roof (reaches ~5.1m height!)
  const beaconGroup = new THREE.Group();
  beaconGroup.position.set(-0.05, 1.22, -0.2);
  const beaconPedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.16, 12), darkIronMat);
  beaconGroup.add(beaconPedestal);
  const beaconDome = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.32, 12), beaconGlowMat);
  beaconDome.position.y = 0.22;
  beaconGroup.add(beaconDome);
  const beaconReflector = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.18, 0.08), lightGlowMat);
  beaconReflector.position.y = 0.22;
  beaconGroup.add(beaconReflector);
  cabGroup.add(beaconGroup);

  // Right Side Engine Counterweight Compartment + Vertical Exhaust Stack
  const sideEngine = new THREE.Group();
  sideEngine.position.set(1.18, -0.12, -0.05);

  const engineBox = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.18, 1.52), catYellowMat);
  engineBox.castShadow = true;
  sideEngine.add(engineBox);

  const engineBottom = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.32, 1.58), midSteelMat);
  engineBottom.position.set(0, -0.64, 0);
  sideEngine.add(engineBottom);

  const engineTopCap = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.26, 1.04), darkIronMat);
  engineTopCap.position.set(-0.05, 0.68, 0);
  sideEngine.add(engineTopCap);

  // Tall black diesel exhaust pipe on engine
  const exhaustPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.85, 10), darkIronMat);
  exhaustPipe.position.set(0.1, 1.15, -0.35);
  sideEngine.add(exhaustPipe);

  // Side black air intake grille
  const sideGrille = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.58, 0.78), darkIronMat);
  sideGrille.position.set(0.46, 0.08, 0);
  sideEngine.add(sideGrille);

  cabGroup.add(sideEngine);
  torsoGroup.add(cabGroup);

  // -----------------------------------------------------------------------
  // 4. Giant Multi-Jointed Articulated Excavator Boom, Stick & Bucket Scoop (Left Side)
  // -----------------------------------------------------------------------
  const boomArmGroup = new THREE.Group();
  boomArmGroup.position.set(-1.02, 0.92, 0.12);

  // Base shoulder mount
  const boomMount = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.42, 0.98), darkIronMat);
  boomMount.position.set(0, -0.28, 0);
  boomArmGroup.add(boomMount);

  // Tall Vertical/Angled Yellow Excavator Upper Boom (reaches high above head!)
  const upperBoom = new THREE.Mesh(new THREE.BoxGeometry(0.72, 2.75, 0.88), catYellowMat);
  upperBoom.position.set(-0.22, 1.05, 0.05);
  upperBoom.castShadow = true;
  boomArmGroup.add(upperBoom);

  // Recessed darker yellow side detail on boom
  const boomRecess = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.15, 0.48), catAmberMat);
  boomRecess.position.set(-0.22, 0.55, -0.05);
  boomArmGroup.add(boomRecess);

  // Front Dark Hydraulic Piston Cylinder & Shiny Chrome Rod along front of boom
  const pistonCylinder = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.45, 0.28), darkIronMat);
  pistonCylinder.position.set(-0.22, 0.35, 0.56);
  boomArmGroup.add(pistonCylinder);

  const pistonChromeRod = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.95, 10), chromeRodMat);
  pistonChromeRod.position.set(-0.22, 1.35, 0.56);
  boomArmGroup.add(pistonChromeRod);

  const pistonTopClamp = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.36), midSteelMat);
  pistonTopClamp.position.set(-0.22, 1.78, 0.56);
  boomArmGroup.add(pistonTopClamp);

  // Grey Pivot Pin Bolts on side of boom
  const pinGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.84, 10);
  pinGeo.rotateZ(Math.PI / 2);
  const pin1 = new THREE.Mesh(pinGeo, boltGreyMat);
  pin1.position.set(-0.22, 2.15, 0.12);
  boomArmGroup.add(pin1);

  const pin2 = new THREE.Mesh(pinGeo, boltGreyMat);
  pin2.position.set(-0.22, 1.35, 0.12);
  boomArmGroup.add(pin2);

  // Articulated Lower Dipper Stick & Heavy Digging Bucket Scoop (pivots independently!)
  const bucketGroup = new THREE.Group();
  bucketGroup.position.set(-0.2, -0.68, 0.48);

  // Forearm dipper linkage bar
  const dipperLink = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.65, 0.58), midSteelMat);
  dipperLink.position.set(0, 0.38, -0.12);
  bucketGroup.add(dipperLink);

  // Heavy Dark Iron Excavator Digging Bucket Scoop
  const bucketBody = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.92, 1.12), darkIronMat);
  bucketBody.rotation.x = 0.22;
  bucketBody.castShadow = true;
  bucketGroup.add(bucketBody);

  const bucketSideFlangeL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.0, 1.22), midSteelMat);
  bucketSideFlangeL.position.set(-0.64, 0.08, 0.06);
  bucketGroup.add(bucketSideFlangeL);

  const bucketSideFlangeR = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.0, 1.22), midSteelMat);
  bucketSideFlangeR.position.set(0.64, 0.08, 0.06);
  bucketGroup.add(bucketSideFlangeR);

  // 5 Sharp Steel Excavator Bucket Teeth
  for (let t = -2; t <= 2; t += 1) {
    const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.34), chromeRodMat);
    tooth.position.set(t * 0.26, -0.38, 0.66);
    tooth.rotation.x = -0.25;
    bucketGroup.add(tooth);
  }

  boomArmGroup.add(bucketGroup);
  torsoGroup.add(boomArmGroup);
  mainGroup.add(torsoGroup);

  // -----------------------------------------------------------------------
  // 5. Eternal Industrial Sparks & Aura Particles
  // -----------------------------------------------------------------------
  const pCount = 34;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    const angle = (i / pCount) * Math.PI * 2;
    const r = 1.6 + Math.random() * 2.0;
    pPos[i * 3] = Math.cos(angle) * r;
    pPos[i * 3 + 1] = 0.4 + Math.random() * 4.4;
    pPos[i * 3 + 2] = Math.sin(angle) * r;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0xfacc15,
    size: 0.35,
    transparent: true,
    opacity: 0.88,
  });
  const auraParticles = new THREE.Points(pGeo, pMat);
  mainGroup.add(auraParticles);

  return {
    mainGroup,
    head: cabGroup,
    chassisGroup: torsoGroup,
    armL: boomArmGroup,
    jaw: bucketGroup,
    armR: sideEngine,
    propeller: beaconGroup,
    legL,
    legR,
    yellowEyes: roofLights,
    auraParticles,
  };
}

// =========================================================================
// 30. TRACTORO DINOSAURO (Tier SECRET - $46M/s)
// Direct match with user provided Image 1:
// Glossy white T-Rex Dinosaur fused onto a golden Tractor chassis!
// Features:
//  - Massive Rear Golden Tractor Tires & Smaller Front Golden Tires with
//    white inner rims and glowing cyan hubcaps
//  - Golden Tractor Cabin at the rear with white roof & white rear wheel fenders
//  - White T-Rex upper torso & roaring head at the front with golden inner mouth,
//    sharp golden teeth, golden eyes, cute tiny white T-Rex arms with golden claws,
//    glowing cyan chest core gem, and a white cloud base / halo!
// =========================================================================
export function buildTractoroDinosauroModel(): BrainrotModelNodes {
  const mainGroup = new THREE.Group();

  const pureWhiteMat = new THREE.MeshLambertMaterial({ color: 0xf8fafc });     // Glossy white dino & fenders
  const softWhiteMat = new THREE.MeshLambertMaterial({ color: 0xe2e8f0 });     // Shaded white
  const tractorGoldMat = new THREE.MeshLambertMaterial({ color: 0xeab308 });   // Rich golden tires & cab
  const brightGoldMat = new THREE.MeshLambertMaterial({ color: 0xfacc15 });    // Golden teeth, eyes, claws
  const amberCabMat = new THREE.MeshLambertMaterial({ color: 0xca8a04 });      // Darker gold cab interior/windows
  const cyanHubMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });         // Glowing cyan hubcaps & core gem
  const haloGlowMat = new THREE.MeshBasicMaterial({ color: 0xfef9c3 });        // Divine halo & lightning sparks

  // -----------------------------------------------------------------------
  // 1. White Cloud Cushion Base under Wheels (as seen in Image 1)
  // -----------------------------------------------------------------------
  const cloudGroup = new THREE.Group();
  cloudGroup.position.set(0, 0.18, 0);
  const cloudOffsets = [
    [0, 0, 0, 1.6],
    [-0.9, -0.02, 0.8, 1.1],
    [0.9, -0.02, 0.8, 1.1],
    [-1.0, 0, -0.8, 1.2],
    [1.0, 0, -0.8, 1.2],
    [0, -0.04, 1.3, 1.0],
  ];
  cloudOffsets.forEach(([cx, cy, cz, rad]) => {
    const puff = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad * 1.08, 0.26, 12), pureWhiteMat);
    puff.position.set(cx, cy, cz);
    cloudGroup.add(puff);
  });
  mainGroup.add(cloudGroup);

  // -----------------------------------------------------------------------
  // 2. Four Golden Tractor Wheels (2 Huge Rear, 2 Smaller Front)
  // -----------------------------------------------------------------------
  const buildTractorWheel = (radius: number, width: number, isLeft: boolean): THREE.Group => {
    const wheelGroup = new THREE.Group();
    const sideSign = isLeft ? -1 : 1;

    // Golden Tire Cylinder
    const tireGeo = new THREE.CylinderGeometry(radius, radius, width, 16);
    tireGeo.rotateZ(Math.PI / 2);
    const tireMesh = new THREE.Mesh(tireGeo, tractorGoldMat);
    tireMesh.castShadow = true;
    wheelGroup.add(tireMesh);

    // Chunky Golden Tire Treads around circumference
    const numTreads = 12;
    for (let i = 0; i < numTreads; i++) {
      const a = (i / numTreads) * Math.PI * 2;
      const tread = new THREE.Mesh(
        new THREE.BoxGeometry(width + 0.06, radius * 0.18, radius * 0.24),
        brightGoldMat
      );
      tread.position.set(0, Math.sin(a) * (radius - 0.04), Math.cos(a) * (radius - 0.04));
      tread.rotation.x = -a;
      wheelGroup.add(tread);
    }

    // White Inner Rim Disc
    const rimGeo = new THREE.CylinderGeometry(radius * 0.58, radius * 0.58, width + 0.08, 14);
    rimGeo.rotateZ(Math.PI / 2);
    const rimMesh = new THREE.Mesh(rimGeo, softWhiteMat);
    wheelGroup.add(rimMesh);

    // Glowing Cyan Center Hubcap
    const hubGeo = new THREE.CylinderGeometry(radius * 0.3, radius * 0.3, width + 0.14, 12);
    hubGeo.rotateZ(Math.PI / 2);
    const hubMesh = new THREE.Mesh(hubGeo, cyanHubMat);
    hubMesh.position.x = sideSign * 0.02;
    wheelGroup.add(hubMesh);

    return wheelGroup;
  };

  // Front wheels (Smaller: radius 0.72)
  const wheelFL = buildTractorWheel(0.72, 0.58, true);
  wheelFL.position.set(-1.12, 0.78, 1.05);
  mainGroup.add(wheelFL);

  const wheelFR = buildTractorWheel(0.72, 0.58, false);
  wheelFR.position.set(1.12, 0.78, 1.05);
  mainGroup.add(wheelFR);

  // Rear wheels (Massive: radius 1.15)
  const wheelBL = buildTractorWheel(1.15, 0.76, true);
  wheelBL.position.set(-1.26, 1.2, -0.88);
  mainGroup.add(wheelBL);

  const wheelBR = buildTractorWheel(1.15, 0.76, false);
  wheelBR.position.set(1.26, 1.2, -0.88);
  mainGroup.add(wheelBR);

  // -----------------------------------------------------------------------
  // 3. Tractor Chassis, White Fenders & Rear Golden Cabin
  // -----------------------------------------------------------------------
  const chassisGroup = new THREE.Group();
  chassisGroup.position.set(0, 1.25, 0);

  // White Front Chassis Platform
  const frontDeck = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.32, 2.35), pureWhiteMat);
  frontDeck.position.set(0, -0.05, 0.25);
  chassisGroup.add(frontDeck);

  // Glowing Cyan Diamond Core Gem on Front Bumper
  const coreGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), cyanHubMat);
  coreGem.position.set(0, 0.05, 1.48);
  chassisGroup.add(coreGem);

  // White Rear Wheel Fenders over the giant back wheels
  const fenderGeo = new THREE.BoxGeometry(0.84, 0.2, 1.45);
  const fenderL = new THREE.Mesh(fenderGeo, pureWhiteMat);
  fenderL.position.set(-1.24, 1.15, -0.85);
  chassisGroup.add(fenderL);

  const fenderR = new THREE.Mesh(fenderGeo, pureWhiteMat);
  fenderR.position.set(1.24, 1.15, -0.85);
  chassisGroup.add(fenderR);

  // Golden Tractor Cabin at the back
  const cabBody = new THREE.Mesh(new THREE.BoxGeometry(1.68, 1.55, 1.42), tractorGoldMat);
  cabBody.position.set(0, 0.92, -0.82);
  cabBody.castShadow = true;
  chassisGroup.add(cabBody);

  // Darker Golden Window Panes on Cabin
  const sideWinGeo = new THREE.BoxGeometry(1.74, 0.76, 0.92);
  const sideWin = new THREE.Mesh(sideWinGeo, amberCabMat);
  sideWin.position.set(0, 1.08, -0.82);
  chassisGroup.add(sideWin);

  // White Tractor Cabin Roof Cap
  const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.22, 1.58), pureWhiteMat);
  cabRoof.position.set(0, 1.76, -0.82);
  chassisGroup.add(cabRoof);

  // -----------------------------------------------------------------------
  // 4. White & Gold T-Rex Dinosaur Head, Neck & Tiny Claws at the Front!
  // -----------------------------------------------------------------------
  const dinoGroup = new THREE.Group();
  dinoGroup.position.set(0, 0.45, 0.58);

  // White Dino Chest / Neck with Golden Belly Stripe
  const dinoNeck = new THREE.Mesh(new THREE.BoxGeometry(1.32, 1.38, 1.15), pureWhiteMat);
  dinoNeck.position.set(0, 0.52, 0);
  dinoNeck.castShadow = true;
  dinoGroup.add(dinoNeck);

  const bellyGold = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.24, 0.14), brightGoldMat);
  bellyGold.position.set(0, 0.48, 0.56);
  dinoGroup.add(bellyGold);

  // Cute Tiny White T-Rex Arms with Golden Claws
  const buildDinoArm = (isLeft: boolean): THREE.Group => {
    const dir = isLeft ? -1 : 1;
    const arm = new THREE.Group();
    arm.position.set(dir * 0.72, 0.52, 0.35);

    const upper = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.52), pureWhiteMat);
    upper.position.set(0, 0, 0.22);
    arm.add(upper);

    const claw1 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.18, 0.14), brightGoldMat);
    claw1.position.set(-0.06, -0.14, 0.44);
    arm.add(claw1);

    const claw2 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.18, 0.14), brightGoldMat);
    claw2.position.set(0.06, -0.14, 0.44);
    arm.add(claw2);

    return arm;
  };

  const armL = buildDinoArm(true);
  const armR = buildDinoArm(false);
  dinoGroup.add(armL);
  dinoGroup.add(armR);

  // Sculpted White T-Rex Head with Open Roaring Jaws & Golden Teeth
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.52, 0.15);

  // Lower Jaw (Horizontal)
  const lowerJaw = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.38, 1.56), pureWhiteMat);
  lowerJaw.position.set(0, -0.22, 0.38);
  headGroup.add(lowerJaw);

  const lowerMouthGold = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.12, 1.32), tractorGoldMat);
  lowerMouthGold.position.set(0, -0.02, 0.42);
  headGroup.add(lowerMouthGold);

  // Upper Snout / Cranium (Tilted Upward in a Mighty Roar!)
  const upperSkullGroup = new THREE.Group();
  upperSkullGroup.position.set(0, 0.08, -0.15);
  upperSkullGroup.rotation.x = -0.38; // Open roaring angle matching Image 1!

  const cranium = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.86, 1.05), pureWhiteMat);
  cranium.position.set(0, 0.38, 0.22);
  upperSkullGroup.add(cranium);

  const snout = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.64, 1.15), pureWhiteMat);
  snout.position.set(0, 0.28, 0.98);
  upperSkullGroup.add(snout);

  const upperMouthGold = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.12, 1.25), tractorGoldMat);
  upperMouthGold.position.set(0, -0.02, 0.85);
  upperSkullGroup.add(upperMouthGold);

  // Golden Dino Eyes on both sides of Cranium
  const eyeGeo = new THREE.BoxGeometry(0.12, 0.26, 0.36);
  const eyeL = new THREE.Mesh(eyeGeo, brightGoldMat);
  eyeL.position.set(-0.66, 0.44, 0.38);
  upperSkullGroup.add(eyeL);

  const eyeR = new THREE.Mesh(eyeGeo, brightGoldMat);
  eyeR.position.set(0.66, 0.44, 0.38);
  upperSkullGroup.add(eyeR);

  // Sharp Golden Teeth along Upper & Lower Jaws
  const toothGeo = new THREE.ConeGeometry(0.08, 0.22, 4);
  const upperToothGeo = toothGeo.clone();
  upperToothGeo.rotateX(Math.PI);

  for (let z = 0.45; z <= 1.35; z += 0.28) {
    const uToothL = new THREE.Mesh(upperToothGeo, brightGoldMat);
    uToothL.position.set(-0.46, -0.12, z);
    upperSkullGroup.add(uToothL);

    const uToothR = new THREE.Mesh(upperToothGeo, brightGoldMat);
    uToothR.position.set(0.46, -0.12, z);
    upperSkullGroup.add(uToothR);

    const lToothL = new THREE.Mesh(toothGeo, brightGoldMat);
    lToothL.position.set(-0.44, 0.08, z - 0.15);
    headGroup.add(lToothL);

    const lToothR = new THREE.Mesh(toothGeo, brightGoldMat);
    lToothR.position.set(0.44, 0.08, z - 0.15);
    headGroup.add(lToothR);
  }

  headGroup.add(upperSkullGroup);

  // Glowing Halo Ring above Dino Head (as seen in Image 1)
  const haloRing = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.05, 8, 24), haloGlowMat);
  haloRing.rotation.x = Math.PI / 2 - 0.2;
  haloRing.position.set(0, 1.12, -0.1);
  headGroup.add(haloRing);

  dinoGroup.add(headGroup);
  chassisGroup.add(dinoGroup);
  mainGroup.add(chassisGroup);

  // -----------------------------------------------------------------------
  // 5. Golden & Cyan Lightning Aura Particles
  // -----------------------------------------------------------------------
  const pCount = 30;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    const angle = (i / pCount) * Math.PI * 2;
    const r = 1.5 + Math.random() * 1.9;
    pPos[i * 3] = Math.cos(angle) * r;
    pPos[i * 3 + 1] = 0.3 + Math.random() * 3.4;
    pPos[i * 3 + 2] = Math.sin(angle) * r;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0xfef08a,
    size: 0.34,
    transparent: true,
    opacity: 0.88,
  });
  const auraParticles = new THREE.Points(pGeo, pMat);
  mainGroup.add(auraParticles);

  return {
    mainGroup,
    head: headGroup,
    jaw: upperSkullGroup,
    armL,
    armR,
    legFL: wheelFL,
    legFR: wheelFR,
    legBL: wheelBL,
    legBR: wheelBR,
    auraParticles,
  };
}

// =========================================================================
// 31. LA SUPERIOR COMBINACION (Tier ETERNAL - $1.1B/s - $30B)
// Direct 1:1 recreation from user's uploaded reference image:
// Colossal Eternal Fusion Titan (same towering height as Garbagzilla ~4.8m!):
//  - Green Garbagzilla Mecha Legs & Pelvis + Green Rear Garbage Container Backpack
//  - Giant Red-Orange Circular Face Torso with Bronze Rim, Angry Brows, Square Eyes & Wide 2-Row White Teeth Grin!
//  - Two Bronze Spoked Wagon/Cannon Wheels mounted on the lower front waist corners
//  - Mini Angry Red Smokestack / Tower Head on top with its own square eyes, angry brows & chimney pipe!
//  - Pair of Sweeping Golden-Yellow Banana/Dragon Horns/Wings with brown tips rising from the shoulders
//  - Right Arm: Massive White & Gray Blocky Mecha Cannon / Hammer Fist
//  - Left Arm: White Armored Shoulder + Glowing Neon Magenta/Pink Energy Forearm & Fist with Silver Cuff!
// =========================================================================
export function buildLaSuperiorCombinacionModel(): BrainrotModelNodes {
  const mainGroup = new THREE.Group();

  // Palette directly sampled from user's reference image:
  const garbagGreenMat = new THREE.MeshLambertMaterial({ color: 0x16a34a });      // Vibrant Garbagzilla green legs & container
  const garbagDarkGreenMat = new THREE.MeshLambertMaterial({ color: 0x15803d });  // Deeper green knee/foot/container accents
  const faceRedMat = new THREE.MeshLambertMaterial({ color: 0xd9381e });          // Warm brick red-orange face disc & top turret
  const bronzeRimMat = new THREE.MeshLambertMaterial({ color: 0xa17c5b });        // Tan/bronze metallic rim, wheels & top cap
  const darkBronzeMat = new THREE.MeshLambertMaterial({ color: 0x5c4028 });       // Angry dark brown eyebrows & wheel inner hubs
  const pureWhiteMat = new THREE.MeshLambertMaterial({ color: 0xf8fafc });        // Eyes sclera, wide grinning teeth & white armor
  const silverArmorMat = new THREE.MeshLambertMaterial({ color: 0xcbd5e1 });      // Light gray mecha arm/cuff plates
  const pupilBlackMat = new THREE.MeshBasicMaterial({ color: 0x09090b });         // Square black pupils & mouth interior
  const bananaYellowMat = new THREE.MeshLambertMaterial({ color: 0xfacc15 });     // Bright golden-yellow curved horns/wings
  const bananaOrangeMat = new THREE.MeshLambertMaterial({ color: 0xf97316 });     // Fiery orange streaks on horns/wings
  const hornTipBrownMat = new THREE.MeshLambertMaterial({ color: 0x78350f });     // Pointed brown tips on the golden horns
  const neonPinkMat = new THREE.MeshBasicMaterial({ color: 0xff1493 });           // Glowing magenta/hot-pink left energy arm
  const lightPinkMat = new THREE.MeshBasicMaterial({ color: 0xff8da1 });          // Pink lightning/facets on left arm

  // -----------------------------------------------------------------------
  // 1. COLOSSAL GREEN GARBAGZILLA MECHA LEGS & PELVIS (Y = 0 to 1.85)
  // -----------------------------------------------------------------------
  const pelvisGroup = new THREE.Group();
  pelvisGroup.position.set(0, 1.82, 0);

  const pelvisBlock = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.52, 0.92), garbagGreenMat);
  pelvisGroup.add(pelvisBlock);

  const pelvisCenterPod = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.62, 1.02), garbagDarkGreenMat);
  pelvisCenterPod.position.set(0, -0.08, 0);
  pelvisGroup.add(pelvisCenterPod);
  mainGroup.add(pelvisGroup);

  const buildColossalGreenLeg = (isLeft: boolean): THREE.Group => {
    const dir = isLeft ? -1 : 1;
    const leg = new THREE.Group();
    leg.position.set(dir * 0.65, 1.75, 0);

    // Upper thigh block
    const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.78, 0.68), garbagGreenMat);
    thigh.position.set(0, -0.35, 0);
    thigh.castShadow = true;
    leg.add(thigh);

    // Bulky octagonal/rounded knee joint pad
    const kneePad = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.46, 0.78), garbagDarkGreenMat);
    kneePad.position.set(0, -0.82, 0.08);
    leg.add(kneePad);

    // Massive lower shin armor
    const shin = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.85, 0.74), garbagGreenMat);
    shin.position.set(0, -1.28, 0);
    shin.castShadow = true;
    leg.add(shin);

    // Heavy wide mecha foot planted at Y = 0 (1.75 - 1.75 = 0)
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.34, 1.16), garbagDarkGreenMat);
    foot.position.set(0, -1.58, 0.18);
    foot.castShadow = true;
    leg.add(foot);

    return leg;
  };

  const legL = buildColossalGreenLeg(true);
  const legR = buildColossalGreenLeg(false);
  mainGroup.add(legL);
  mainGroup.add(legR);

  // -----------------------------------------------------------------------
  // 2. GIANT RED-ORANGE FACE BELLY TORSO + GREEN BACK CONTAINER (Y = 2.85)
  // -----------------------------------------------------------------------
  const torsoGroup = new THREE.Group();
  torsoGroup.position.set(0, 2.85, 0);

  // Rear Green Garbage Truck Compactor Container Backpack (visible behind torso & shoulders)
  const backpackGroup = new THREE.Group();
  backpackGroup.position.set(0, 0.35, -0.68);

  const containerMain = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.95, 1.15), garbagGreenMat);
  containerMain.castShadow = true;
  backpackGroup.add(containerMain);

  const containerTopHood = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.38, 1.25), garbagDarkGreenMat);
  containerTopHood.position.set(0, 1.05, 0.05);
  backpackGroup.add(containerTopHood);

  // Side ribs on green backpack
  [-1.2, 1.2].forEach((xSide) => {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.75, 0.95), garbagDarkGreenMat);
    rib.position.set(xSide, 0, 0);
    backpackGroup.add(rib);
  });
  torsoGroup.add(backpackGroup);

  // Main Circular/Octagonal Bronze-Framed Face Torso Drum
  const torsoDrum = new THREE.Mesh(new THREE.CylinderGeometry(1.22, 1.15, 0.92, 12), bronzeRimMat);
  torsoDrum.rotation.x = Math.PI / 2;
  torsoDrum.castShadow = true;
  torsoGroup.add(torsoDrum);

  // Red-Orange Front Face Plate inside the bronze rim
  const redFaceDisc = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 1.02, 0.96, 12), faceRedMat);
  redFaceDisc.rotation.x = Math.PI / 2;
  redFaceDisc.position.set(0, 0.02, 0.02);
  torsoGroup.add(redFaceDisc);

  // Raised Bronze Bezel Ring around the front face
  const faceBezel = new THREE.Mesh(new THREE.TorusGeometry(1.08, 0.11, 8, 12), bronzeRimMat);
  faceBezel.position.set(0, 0.02, 0.46);
  torsoGroup.add(faceBezel);

  // Big Square White Eyes on the Belly Face
  [-0.38, 0.38].forEach((xEye) => {
    const sclera = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.52, 0.1), pureWhiteMat);
    sclera.position.set(xEye, 0.26, 0.48);
    torsoGroup.add(sclera);

    const pupil = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.12), pupilBlackMat);
    pupil.position.set(xEye + (xEye < 0 ? 0.04 : -0.04), 0.24, 0.5);
    torsoGroup.add(pupil);
  });

  // Thick Angry V-Shaped Dark Brown Eyebrows on Belly Face
  [-1, 1].forEach((dir) => {
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.18, 0.18), darkBronzeMat);
    brow.position.set(dir * 0.42, 0.58, 0.54);
    brow.rotation.z = dir * 0.32;
    torsoGroup.add(brow);
  });

  // Wide Grinning Mouth with Two Rows of Chunky White Teeth!
  const mouthCavity = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.48, 0.1), pupilBlackMat);
  mouthCavity.position.set(0, -0.36, 0.47);
  torsoGroup.add(mouthCavity);

  // Upper & Lower Curved Rows of White Blocky Teeth (7 teeth per row)
  for (let i = -3; i <= 3; i++) {
    const xT = i * 0.18;
    const curveY = (i * i) * 0.014;

    const upperTooth = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.18, 0.12), pureWhiteMat);
    upperTooth.position.set(xT, -0.24 + curveY, 0.51);
    torsoGroup.add(upperTooth);

    const lowerTooth = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.18, 0.12), pureWhiteMat);
    lowerTooth.position.set(xT, -0.46 + curveY, 0.51);
    torsoGroup.add(lowerTooth);
  }

  // Two Bronze Spoked Wagon/Cannon Wheels on Lower Left & Right Waist Corners!
  const wheelRotors: THREE.Group[] = [];
  [-0.92, 0.92].forEach((xWheel) => {
    const wheelHolder = new THREE.Group();
    wheelHolder.position.set(xWheel, -0.68, 0.42);
    wheelHolder.rotation.y = xWheel < 0 ? -0.28 : 0.28;

    // Outer bronze wheel rim
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.075, 8, 16), bronzeRimMat);
    wheelHolder.add(rim);

    // Dark recessed wheel backing
    const backing = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.1, 16), darkBronzeMat);
    backing.rotation.x = Math.PI / 2;
    backing.position.z = -0.02;
    wheelHolder.add(backing);

    // 4 Crossed Spokes (8 spokes total)
    for (let s = 0; s < 4; s++) {
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.055, 0.06), bronzeRimMat);
      spoke.rotation.z = (s * Math.PI) / 4;
      spoke.position.z = 0.02;
      wheelHolder.add(spoke);
    }

    // Center hub cap
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.14, 10), bronzeRimMat);
    hub.rotation.x = Math.PI / 2;
    hub.position.z = 0.03;
    wheelHolder.add(hub);

    torsoGroup.add(wheelHolder);
    wheelRotors.push(wheelHolder);
  });

  // -----------------------------------------------------------------------
  // 3. TOP ANGRY SMOKESTACK / LOCOMOTIVE TURRET HEAD (Y = +1.45 above torso -> ~4.7m total)
  // -----------------------------------------------------------------------
  const head = new THREE.Group();
  head.position.set(0, 1.38, 0.08);

  // Bronze collar base
  const turretBase = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.58, 0.22, 12), bronzeRimMat);
  turretBase.position.set(0, -0.22, 0);
  head.add(turretBase);

  // Red cylindrical turret head
  const turretCylinder = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.48, 0.68, 12), faceRedMat);
  turretCylinder.position.set(0, 0.18, 0);
  head.add(turretCylinder);

  // Bronze top rim cap
  const turretTopRim = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.48, 0.14, 12), bronzeRimMat);
  turretTopRim.position.set(0, 0.55, 0);
  head.add(turretTopRim);

  // Tall Bronze Smokestack Chimney on very top (reaches ~4.85m like Garbagzilla!)
  const chimneyPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.48, 10), bronzeRimMat);
  chimneyPipe.position.set(0, 0.82, 0);
  head.add(chimneyPipe);

  const chimneyLip = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.1, 10), darkBronzeMat);
  chimneyLip.position.set(0, 1.06, 0);
  head.add(chimneyLip);

  // Small Square White Eyes & Angry Eyebrows on the Top Turret Head!
  [-0.18, 0.18].forEach((xEye) => {
    const topEye = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.08), pureWhiteMat);
    topEye.position.set(xEye, 0.18, 0.44);
    head.add(topEye);

    const topPupil = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.13, 0.1), pupilBlackMat);
    topPupil.position.set(xEye, 0.17, 0.46);
    head.add(topPupil);

    const topBrow = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 0.12), darkBronzeMat);
    topBrow.position.set(xEye, 0.34, 0.47);
    topBrow.rotation.z = xEye < 0 ? -0.25 : 0.25;
    head.add(topBrow);
  });

  torsoGroup.add(head);

  // -----------------------------------------------------------------------
  // 4. SWEEPING GOLDEN-YELLOW BANANA / DRAGON HORNS & WINGS ON SHOULDERS
  // -----------------------------------------------------------------------
  const buildGoldenBananaWing = (isLeft: boolean): THREE.Group => {
    const dir = isLeft ? -1 : 1;
    const wing = new THREE.Group();
    wing.position.set(dir * 0.95, 0.55, -0.15);

    // Main sweeping curved golden horn/wing arc (3 articulated segments curving out & up)
    const seg1 = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.34, 0.28), bananaYellowMat);
    seg1.position.set(dir * 0.28, 0.18, 0);
    seg1.rotation.z = dir * -0.45;
    wing.add(seg1);

    const seg2 = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.85, 0.26), bananaYellowMat);
    seg2.position.set(dir * 0.62, 0.68, 0);
    seg2.rotation.z = dir * -0.18;
    wing.add(seg2);

    // Fiery orange inner ridge
    const orangeStreak = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.78, 0.28), bananaOrangeMat);
    orangeStreak.position.set(dir * 0.52, 0.68, 0.02);
    orangeStreak.rotation.z = dir * -0.18;
    wing.add(orangeStreak);

    const seg3 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.72, 0.22), bananaYellowMat);
    seg3.position.set(dir * 0.68, 1.32, 0);
    seg3.rotation.z = dir * 0.12;
    wing.add(seg3);

    // Brown pointed banana/horn tip at the apex!
    const mainTip = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.42, 5), hornTipBrownMat);
    mainTip.position.set(dir * 0.64, 1.82, 0);
    mainTip.rotation.z = dir * 0.15;
    wing.add(mainTip);

    // Secondary inner golden wing-finger prong
    const innerProng = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.58, 0.2), bananaYellowMat);
    innerProng.position.set(dir * 0.35, 0.98, 0.05);
    innerProng.rotation.z = dir * 0.42;
    wing.add(innerProng);

    const innerTip = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.3, 4), bananaOrangeMat);
    innerTip.position.set(dir * 0.22, 1.28, 0.05);
    innerTip.rotation.z = dir * 0.42;
    wing.add(innerTip);

    return wing;
  };

  const wingL = buildGoldenBananaWing(true);
  const wingR = buildGoldenBananaWing(false);
  torsoGroup.add(wingL);
  torsoGroup.add(wingR);

  // -----------------------------------------------------------------------
  // 5. ASYMMETRIC TITAN ARMS:
  //    - Character's RIGHT Arm (Viewer Left, X = -1.35): Huge White/Silver Blocky Cannon Hammer!
  //    - Character's LEFT Arm (Viewer Right, X = +1.35): White Shoulder + Glowing Pink Energy Fist!
  // -----------------------------------------------------------------------
  // Right Arm (X = -1.35): Massive White/Gray Blocky Mecha Cannon / Hammer
  const armR = new THREE.Group();
  armR.position.set(-1.32, 0.32, 0.1);

  const shoulderWhiteR = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.68, 0.68), pureWhiteMat);
  shoulderWhiteR.position.set(-0.15, 0, 0);
  armR.add(shoulderWhiteR);

  // Colossal blocky white/silver forearm cannon extending forward & down
  const cannonBarrel = new THREE.Mesh(new THREE.BoxGeometry(0.88, 1.55, 0.92), pureWhiteMat);
  cannonBarrel.position.set(-0.28, -0.78, 0.35);
  cannonBarrel.rotation.x = -0.38;
  cannonBarrel.castShadow = true;
  armR.add(cannonBarrel);

  const cannonSideTrim = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.85, 0.52), silverArmorMat);
  cannonSideTrim.position.set(-0.28, -0.68, 0.32);
  cannonSideTrim.rotation.x = -0.38;
  armR.add(cannonSideTrim);

  const cannonMuzzle = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.32, 0.72), bronzeRimMat);
  cannonMuzzle.position.set(-0.28, -1.48, 0.62);
  cannonMuzzle.rotation.x = -0.38;
  armR.add(cannonMuzzle);

  torsoGroup.add(armR);

  // Left Arm (X = +1.35): White Armored Shoulder + Glowing Neon Pink/Magenta Forearm & Fist
  const armL = new THREE.Group();
  armL.position.set(1.32, 0.32, 0.1);

  const shoulderWhiteL = new THREE.Mesh(new THREE.SphereGeometry(0.46, 10, 10), pureWhiteMat);
  shoulderWhiteL.position.set(0.18, 0.05, 0);
  armL.add(shoulderWhiteL);

  const shoulderPlateL = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.38, 0.65), silverArmorMat);
  shoulderPlateL.position.set(0.18, -0.18, 0);
  armL.add(shoulderPlateL);

  // Glowing Neon Pink/Magenta Energy Bicep & Forearm
  const pinkBicep = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.68, 0.54), neonPinkMat);
  pinkBicep.position.set(0.26, -0.62, 0.08);
  armL.add(pinkBicep);

  // White/Silver Wrist Cuff Band
  const wristCuff = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.28, 0.66), silverArmorMat);
  wristCuff.position.set(0.28, -0.98, 0.12);
  armL.add(wristCuff);

  // Glowing Neon Pink Clenched Fist
  const pinkFist = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.52, 0.62), neonPinkMat);
  pinkFist.position.set(0.28, -1.34, 0.16);
  armL.add(pinkFist);

  const pinkKnuckles = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.2, 0.22), lightPinkMat);
  pinkKnuckles.position.set(0.28, -1.38, 0.42);
  armL.add(pinkKnuckles);

  torsoGroup.add(armL);
  mainGroup.add(torsoGroup);

  // -----------------------------------------------------------------------
  // 6. Eternal Cosmic & Golden Sparkles Aura
  // -----------------------------------------------------------------------
  const pCount = 36;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    const angle = (i / pCount) * Math.PI * 2;
    const r = 1.7 + Math.random() * 2.1;
    pPos[i * 3] = Math.cos(angle) * r;
    pPos[i * 3 + 1] = 0.4 + Math.random() * 4.2;
    pPos[i * 3 + 2] = Math.sin(angle) * r;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0xfacc15,
    size: 0.36,
    transparent: true,
    opacity: 0.88,
  });
  const auraParticles = new THREE.Points(pGeo, pMat);
  mainGroup.add(auraParticles);

  return {
    mainGroup,
    head,
    chassisGroup: torsoGroup,
    wingL,
    wingR,
    armL,
    armR,
    legL,
    legR,
    spiderLegs: wheelRotors,
    auraParticles,
  };
}

// =========================================================================
// 32. JOB JOB JOB SAHUR (Tier BRAINROT GOD - $880K/s)
// Direct 1:1 recreation from user's uploaded reference Image 1:
// A crisp white rectangular Job Application Form / Resume sheet character!
// Features:
//  - Tall white paper document body with dark header box, bold "JOB APPLICATION"
//    & checkbox lines drawn via high-res canvas texture on front
//  - Serious expressive cartoon face in the center of the sheet (thick dark eyebrows,
//    dark eyes with white highlights, sculpted nose & serious mouth)
//  - Simple black stick-figure arms & hands emerging from the sides of the paper
//  - Simple black stick-figure legs & flat black feet at the bottom!
// =========================================================================
function createJobApplicationTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 768;
  const ctx = canvas.getContext('2d')!;

  // Crisp white paper background
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 512, 768);

  // Subtle paper border
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 502, 758);

  // Top Header Title Box ("JOB APPLICATION")
  ctx.fillStyle = '#0f172a';
  ctx.font = '900 30px "Arial Black", Impact, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('JOB APPLICATION', 38, 72);

  // Top-right ID photo box outline
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 6;
  ctx.strokeRect(365, 36, 105, 88);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(378, 50, 80, 60);

  // Form horizontal lines under header
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(38, 92, 300, 10);
  ctx.fillRect(38, 114, 240, 8);
  ctx.fillRect(38, 145, 432, 12);

  // Left & Right form lines flanking the face area
  for (let y = 185; y <= 520; y += 36) {
    // Left column lines
    ctx.fillStyle = '#334155';
    ctx.fillRect(38, y, 95, 8);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(38, y + 14, 70, 6);

    // Right column lines
    ctx.fillStyle = '#334155';
    ctx.fillRect(378, y, 92, 8);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(395, y + 14, 75, 6);
  }

  // Bottom section form lines & checkboxes (below mouth)
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(38, 560, 180, 14);
  ctx.fillRect(280, 560, 190, 14);

  for (let y = 595; y <= 715; y += 28) {
    // Checkbox square
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 4;
    ctx.strokeRect(40, y - 10, 16, 16);
    ctx.fillStyle = '#334155';
    ctx.fillRect(68, y - 6, 175, 8);

    ctx.strokeRect(282, y - 10, 16, 16);
    ctx.fillRect(310, y - 6, 160, 8);
  }

  // --- EXPRESSIVE SERIOUS FACE IN THE CENTER OF THE FORM ---
  // Thick furrowed eyebrows
  ctx.fillStyle = '#0f172a';
  ctx.save();
  ctx.translate(185, 248);
  ctx.rotate(0.12);
  ctx.fillRect(-52, -10, 104, 20);
  ctx.restore();

  ctx.save();
  ctx.translate(327, 248);
  ctx.rotate(-0.12);
  ctx.fillRect(-52, -10, 104, 20);
  ctx.restore();

  // Subtle grey eye sockets/bags
  ctx.fillStyle = '#cbd5e1';
  ctx.beginPath();
  ctx.ellipse(185, 298, 44, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(327, 298, 44, 34, 0, 0, Math.PI * 2);
  ctx.fill();

  // White sclera
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(185, 295, 38, 28, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 6;
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(327, 295, 38, 28, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Big black pupils
  ctx.fillStyle = '#090d16';
  ctx.beginPath();
  ctx.arc(188, 295, 21, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(324, 295, 21, 0, Math.PI * 2);
  ctx.fill();

  // White eye shine highlights
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(180, 287, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(316, 287, 7, 0, Math.PI * 2);
  ctx.fill();

  // Center nose shading lines & nostrils
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(238, 285);
  ctx.lineTo(228, 395);
  ctx.lineTo(245, 412);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(274, 285);
  ctx.lineTo(284, 395);
  ctx.lineTo(267, 412);
  ctx.stroke();

  // Nostrils
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.ellipse(242, 405, 9, 6, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(270, 405, 9, 6, -0.3, 0, Math.PI * 2);
  ctx.fill();

  // Serious slightly-open dark mouth with upper teeth & tongue
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.roundRect(192, 462, 128, 44, 18);
  ctx.fill();

  // Upper teeth bar
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(204, 466, 104, 12);

  // Dark red inner mouth / tongue hint
  ctx.fillStyle = '#991b1b';
  ctx.fillRect(216, 488, 80, 12);

  // Chin crease
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(256, 535, 32, 0.2 * Math.PI, 0.8 * Math.PI);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function buildJobJobJobSahurModel(): BrainrotModelNodes {
  const mainGroup = new THREE.Group();

  const paperWhiteMat = new THREE.MeshLambertMaterial({ color: 0xf8fafc });
  const stickBlackMat = new THREE.MeshLambertMaterial({ color: 0x111827 });
  const jobFrontTex = createJobApplicationTexture();
  const jobFrontMat = new THREE.MeshLambertMaterial({ map: jobFrontTex });

  // 1. Black Stick-Figure Legs & Flat Feet (Hip at Y = 0.95)
  const buildStickLeg = (isLeft: boolean): THREE.Group => {
    const legGroup = new THREE.Group();
    legGroup.position.set(isLeft ? -0.46 : 0.46, 0.95, 0);

    const legRod = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.92, 10), stickBlackMat);
    legRod.position.set(0, -0.46, 0);
    legRod.castShadow = true;
    legGroup.add(legRod);

    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.1, 0.42), stickBlackMat);
    foot.position.set(isLeft ? -0.04 : 0.04, -0.9, 0.12);
    legGroup.add(foot);

    return legGroup;
  };

  const legL = buildStickLeg(true);
  const legR = buildStickLeg(false);
  mainGroup.add(legL);
  mainGroup.add(legR);

  // 2. White Job Application Paper Sheet Body (Head/Body group)
  const sheetGroup = new THREE.Group();
  sheetGroup.position.set(0, 2.25, 0);

  const sheetMaterials = [
    paperWhiteMat, // right
    paperWhiteMat, // left
    paperWhiteMat, // top
    paperWhiteMat, // bottom
    jobFrontMat,   // front (+Z with Job Application & Face!)
    paperWhiteMat, // back
  ];
  const paperMesh = new THREE.Mesh(new THREE.BoxGeometry(1.95, 2.68, 0.16), sheetMaterials);
  paperMesh.castShadow = true;
  paperMesh.receiveShadow = true;
  sheetGroup.add(paperMesh);

  // Subtle 3D Nose Bridge & Eyebrow Relief on the front of the sheet for extra 3D depth
  const nose3D = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.42, 0.12), paperWhiteMat);
  nose3D.position.set(0, -0.02, 0.1);
  sheetGroup.add(nose3D);

  const browMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });
  const browL = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.08, 0.06), browMat);
  browL.position.set(-0.28, 0.48, 0.1);
  browL.rotation.z = -0.12;
  sheetGroup.add(browL);

  const browR = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.08, 0.06), browMat);
  browR.position.set(0.28, 0.48, 0.1);
  browR.rotation.z = 0.12;
  sheetGroup.add(browR);

  // 3. Black Stick-Figure Arms with 3-Fingered Stick Hands
  const buildStickArm = (isLeft: boolean): THREE.Group => {
    const dir = isLeft ? -1 : 1;
    const armGroup = new THREE.Group();
    armGroup.position.set(dir * 0.98, 0.05, 0);

    // Upper/lower angled stick arm
    const armRod = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.95, 10), stickBlackMat);
    armRod.position.set(dir * 0.26, -0.38, 0);
    armRod.rotation.z = dir * 0.52;
    armGroup.add(armRod);

    // Stick hand palm & fingers
    const handCenter = new THREE.Group();
    handCenter.position.set(dir * 0.5, -0.78, 0);
    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), stickBlackMat);
    handCenter.add(palm);

    [-0.25, 0, 0.25].forEach((fAngle) => {
      const finger = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.18, 6), stickBlackMat);
      finger.position.set(dir * 0.05, -0.1, fAngle * 0.2);
      finger.rotation.z = dir * 0.3;
      finger.rotation.x = fAngle;
      handCenter.add(finger);
    });

    armGroup.add(handCenter);
    return armGroup;
  };

  const armL = buildStickArm(true);
  const armR = buildStickArm(false);
  sheetGroup.add(armL);
  sheetGroup.add(armR);

  mainGroup.add(sheetGroup);

  // 4. Brainrot God Golden Paper Aura Particles
  const pCount = 24;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    const angle = (i / pCount) * Math.PI * 2;
    const r = 1.3 + Math.random() * 1.4;
    pPos[i * 3] = Math.cos(angle) * r;
    pPos[i * 3 + 1] = 0.3 + Math.random() * 3.4;
    pPos[i * 3 + 2] = Math.sin(angle) * r;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0xfacc15,
    size: 0.28,
    transparent: true,
    opacity: 0.85,
  });
  const auraParticles = new THREE.Points(pGeo, pMat);
  mainGroup.add(auraParticles);

  return {
    mainGroup,
    head: sheetGroup,
    armL,
    armR,
    legL,
    legR,
    auraParticles,
  };
}

// =========================================================================
// 33. ORCALERO ORCALA (Tier SECRET - $1.2M/s)
// Direct 1:1 recreation from user's uploaded reference Image 2:
// Glossy Black & White Killer Whale (Orca) walking on 4 legs wearing Blue & White
// Nike Sneakers!
// Features:
//  - Sleek glossy black killer whale body with white underbelly/chin & iconic
//    white oval eye patches on the sides of the head
//  - Slightly open orca mouth with pink inner tongue & rows of sharp white teeth
//  - Tall black dorsal fin on top of the back + side pectoral flippers +
//    rear horizontal tail flukes
//  - 4 sturdy black whale legs wearing detailed Royal Blue & White Sport Sneakers
//    (white thick soles, white Nike-style side swoosh/laces, blue uppers)!
// =========================================================================
export function buildOrcaleroOrcalaModel(): BrainrotModelNodes {
  const mainGroup = new THREE.Group();

  const orcaBlackMat = new THREE.MeshLambertMaterial({ color: 0x111827 });     // Glossy killer whale black
  const orcaWhiteMat = new THREE.MeshLambertMaterial({ color: 0xf8fafc });     // Crisp white patches & belly
  const mouthPinkMat = new THREE.MeshLambertMaterial({ color: 0xf472b6 });     // Pink inner mouth
  const eyeDarkMat = new THREE.MeshLambertMaterial({ color: 0x020617 });       // Orca eyes
  const sneakerBlueMat = new THREE.MeshLambertMaterial({ color: 0x1d4ed8 });   // Royal blue sneakers
  const sneakerLightBlueMat = new THREE.MeshLambertMaterial({ color: 0x3b82f6 }); // Collar accent

  // Helper to build a Whale Leg with Blue & White Sneaker (matching Image 2!)
  const buildOrcaSneakerLeg = (x: number, z: number, isFront: boolean): THREE.Group => {
    const legGroup = new THREE.Group();
    legGroup.position.set(x, 0.95, z);

    // Black whale leg column
    const legShaft = new THREE.Mesh(
      new THREE.CylinderGeometry(isFront ? 0.26 : 0.22, 0.22, 0.68, 12),
      orcaBlackMat
    );
    legShaft.position.set(0, -0.22, 0);
    legShaft.castShadow = true;
    legGroup.add(legShaft);

    // Sneaker Group at the foot
    const shoeGroup = new THREE.Group();
    shoeGroup.position.set(0, -0.68, 0.12);

    // Thick white rubber outsole
    const outsole = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.16, 0.88), orcaWhiteMat);
    outsole.position.set(0, -0.14, 0.06);
    outsole.castShadow = true;
    shoeGroup.add(outsole);

    // Royal blue sneaker main body
    const upperBlue = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.3, 0.76), sneakerBlueMat);
    upperBlue.position.set(0, 0.06, 0.02);
    shoeGroup.add(upperBlue);

    // White toe cap front accent
    const toeCap = new THREE.Mesh(new THREE.BoxGeometry(0.53, 0.16, 0.26), orcaWhiteMat);
    toeCap.position.set(0, 0.0, 0.36);
    shoeGroup.add(toeCap);

    // Light blue ankle collar cuff
    const ankleCollar = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.12, 0.44), sneakerLightBlueMat);
    ankleCollar.position.set(0, 0.22, -0.12);
    shoeGroup.add(ankleCollar);

    // White laces & side swoosh stripes on both sides of the shoe
    const laces = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.32), orcaWhiteMat);
    laces.position.set(0, 0.21, 0.12);
    laces.rotation.x = 0.25;
    shoeGroup.add(laces);

    [-0.27, 0.27].forEach((sx) => {
      const swoosh = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.1, 0.42), orcaWhiteMat);
      swoosh.position.set(sx, 0.06, 0.04);
      swoosh.rotation.x = -0.18;
      shoeGroup.add(swoosh);
    });

    legGroup.add(shoeGroup);
    return legGroup;
  };

  // 4 Sneaker Legs (2 Front, 2 Back as shown in Image 2)
  const legFL = buildOrcaSneakerLeg(-0.56, 0.52, true);
  const legFR = buildOrcaSneakerLeg(0.56, 0.52, true);
  const legBL = buildOrcaSneakerLeg(-0.46, -0.58, false);
  const legBR = buildOrcaSneakerLeg(0.46, -0.58, false);
  mainGroup.add(legFL);
  mainGroup.add(legFR);
  mainGroup.add(legBL);
  mainGroup.add(legBR);

  // 2. Main Orca Torso & Head Group
  const bodyGroup = new THREE.Group();
  bodyGroup.position.set(0, 1.52, 0.1);

  // Streamlined Black Orca Main Body
  const torsoGeo = new THREE.SphereGeometry(0.95, 18, 16);
  torsoGeo.scale(0.95, 0.88, 1.65);
  const torsoMesh = new THREE.Mesh(torsoGeo, orcaBlackMat);
  torsoMesh.castShadow = true;
  bodyGroup.add(torsoMesh);

  // Crisp White Orca Underbelly & Lower Jaw Patch
  const bellyGeo = new THREE.SphereGeometry(0.88, 16, 14);
  bellyGeo.scale(0.86, 0.62, 1.56);
  const bellyMesh = new THREE.Mesh(bellyGeo, orcaWhiteMat);
  bellyMesh.position.set(0, -0.26, 0.06);
  bodyGroup.add(bellyMesh);

  // White flank patches towards rear sides
  [-0.72, 0.72].forEach((fx) => {
    const flankPatch = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 10), orcaWhiteMat);
    flankPatch.scale.set(0.35, 0.55, 1.25);
    flankPatch.position.set(fx, -0.12, -0.55);
    flankPatch.rotation.x = 0.25;
    bodyGroup.add(flankPatch);
  });

  // Iconic White Oval Eye Patches on Left & Right of Orca Head!
  [-0.74, 0.74].forEach((ex) => {
    const eyePatch = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 12), orcaWhiteMat);
    eyePatch.scale.set(0.28, 0.52, 0.95);
    eyePatch.position.set(ex, 0.22, 0.68);
    eyePatch.rotation.z = ex < 0 ? 0.18 : -0.18;
    eyePatch.rotation.x = 0.15;
    bodyGroup.add(eyePatch);

    // Small dark eye just in front of the white eye patch
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), eyeDarkMat);
    eye.position.set(ex * 0.96, 0.12, 1.06);
    bodyGroup.add(eye);
  });

  // Open Smiling Orca Mouth at the Front Snout with Pink Tongue & White Teeth
  const mouthCavity = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.28, 0.68), mouthPinkMat);
  mouthCavity.position.set(0, -0.12, 1.12);
  bodyGroup.add(mouthCavity);

  // Upper Snout Overhang
  const upperSnout = new THREE.Mesh(new THREE.SphereGeometry(0.68, 14, 12), orcaBlackMat);
  upperSnout.scale.set(0.96, 0.62, 1.05);
  upperSnout.position.set(0, 0.12, 1.05);
  bodyGroup.add(upperSnout);

  // Rows of Conical White Orca Teeth
  const toothGeo = new THREE.ConeGeometry(0.045, 0.12, 5);
  for (let i = -3; i <= 3; i++) {
    const tx = i * 0.11;
    const tz = 1.42 - Math.abs(i) * 0.05;
    const lTooth = new THREE.Mesh(toothGeo, orcaWhiteMat);
    lTooth.position.set(tx, -0.2, tz);
    bodyGroup.add(lTooth);

    const uTooth = new THREE.Mesh(toothGeo, orcaWhiteMat);
    uTooth.rotation.x = Math.PI;
    uTooth.position.set(tx, -0.02, tz);
    bodyGroup.add(uTooth);
  }

  // Tall Iconic Black Dorsal Fin on Top of Back
  const dorsalFin = new THREE.Group();
  dorsalFin.position.set(0, 0.75, -0.15);
  const finBlade = new THREE.Mesh(new THREE.ConeGeometry(0.38, 1.15, 4), orcaBlackMat);
  finBlade.scale.set(0.28, 1.0, 1.15);
  finBlade.position.set(0, 0.42, 0);
  finBlade.rotation.x = -0.22;
  dorsalFin.add(finBlade);
  bodyGroup.add(dorsalFin);

  // Left & Right Pectoral Flippers (Wings/Arms)
  const buildFlipper = (isLeft: boolean): THREE.Group => {
    const dir = isLeft ? -1 : 1;
    const flipper = new THREE.Group();
    flipper.position.set(dir * 0.85, -0.08, 0.25);

    const blade = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 10), orcaBlackMat);
    blade.scale.set(1.35, 0.22, 0.68);
    blade.position.set(dir * 0.42, -0.12, -0.05);
    blade.rotation.z = dir * -0.35;
    blade.rotation.y = dir * -0.22;
    flipper.add(blade);
    return flipper;
  };

  const wingL = buildFlipper(true);
  const wingR = buildFlipper(false);
  bodyGroup.add(wingL);
  bodyGroup.add(wingR);

  // Rear Tapering Tail Peduncle & Horizontal Orca Tail Flukes
  const tailGroup = new THREE.Group();
  tailGroup.position.set(0, 0.05, -1.35);

  const tailStem = new THREE.Mesh(new THREE.ConeGeometry(0.52, 1.25, 12), orcaBlackMat);
  tailStem.rotation.x = -Math.PI / 2 + 0.18;
  tailStem.position.set(0, 0.08, -0.45);
  tailGroup.add(tailStem);

  // Horizontal Tail Flukes (Left & Right lobes)
  const flukeL = new THREE.Mesh(new THREE.SphereGeometry(0.46, 10, 10), orcaBlackMat);
  flukeL.scale.set(1.45, 0.16, 0.65);
  flukeL.position.set(-0.48, 0.22, -1.05);
  flukeL.rotation.y = 0.35;
  tailGroup.add(flukeL);

  const flukeR = new THREE.Mesh(new THREE.SphereGeometry(0.46, 10, 10), orcaBlackMat);
  flukeR.scale.set(1.45, 0.16, 0.65);
  flukeR.position.set(0.48, 0.22, -1.05);
  flukeR.rotation.y = -0.35;
  tailGroup.add(flukeR);

  bodyGroup.add(tailGroup);
  mainGroup.add(bodyGroup);

  // 3. Ocean Splash & Secret Tier Aura Particles
  const pCount = 28;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    const angle = (i / pCount) * Math.PI * 2;
    const r = 1.4 + Math.random() * 1.6;
    pPos[i * 3] = Math.cos(angle) * r;
    pPos[i * 3 + 1] = 0.2 + Math.random() * 2.8;
    pPos[i * 3 + 2] = Math.sin(angle) * r;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0x38bdf8,
    size: 0.3,
    transparent: true,
    opacity: 0.85,
  });
  const auraParticles = new THREE.Points(pGeo, pMat);
  mainGroup.add(auraParticles);

  return {
    mainGroup,
    head: bodyGroup,
    wingL,
    wingR,
    tailFin: tailGroup,
    legFL,
    legFR,
    legBL,
    legBR,
    auraParticles,
  };
}

// =========================================================================
// 34. TIRAMISUBMARINI (Tier ETERNAL - $90M/s)
// Direct 1:1 recreation from user's uploaded reference Image 1:
// Angry Multi-Toothed Tiramisu Submarine / Locomotive with 6 Spoked Wagon Wheels!
// Features:
//  - Cylindrical/octagonal reddish-brown tiramisu hull with tan/bronze front bezel rim
//    & dark brown rivets around the face
//  - Fierce ANGRY Face on the front hull:
//      * Thick angled dark-brown V-shaped angry eyebrows
//      * Large square white sclera eyes with dark-brown square pupils
//      * Huge wide menacing grin packed with 2 rows of 14 distinct white teeth!
//  - Top Conning Tower / Smokestack with its OWN matching angry face (dark V-brows +
//    square white/brown eyes) + dark top chimney pipe + black deck safety railings!
//  - 3 circular side porthole windows on each side with glowing neon-green glass &
//    bronze frames
//  - 6 Spoked Wooden/Bronze Wagon Wheels (3 on left, 3 on right) + dripping chocolate/cream drops!
// =========================================================================
export function buildTiramisubmariniModel(): BrainrotModelNodes {
  const mainGroup = new THREE.Group();

  const hullRedBrownMat = new THREE.MeshLambertMaterial({ color: 0xb94629 });    // Warm reddish-terracotta tiramisu hull
  const hullMidToneMat = new THREE.MeshLambertMaterial({ color: 0xc85a38 });     // Side hull tone
  const bezelTanMat = new THREE.MeshLambertMaterial({ color: 0xa67b5b });        // Tan/light-brown front rim & wheels
  const wheelRimMat = new THREE.MeshLambertMaterial({ color: 0x9c7250 });        // Spoked wheel rim
  const darkCocoaMat = new THREE.MeshLambertMaterial({ color: 0x3b190d });       // Angry eyebrows, pupils, rivets, chimney
  const railingBlackMat = new THREE.MeshLambertMaterial({ color: 0x1c1917 });    // Black safety railings & mouth cavity
  const toothWhiteMat = new THREE.MeshLambertMaterial({ color: 0xf8fafc });      // Crisp white teeth & eye sclera
  const creamDripMat = new THREE.MeshLambertMaterial({ color: 0xfef3c7 });       // Dripping mascarpone cream drops
  const neonGreenGlassMat = new THREE.MeshBasicMaterial({ color: 0x4ade80 });    // Glowing green porthole glass

  const hullGroup = new THREE.Group();
  hullGroup.position.set(0, 1.65, 0);

  // 1. Main Cylindrical / Octagonal Tiramisu Submarine Hull
  const hullRadius = 1.08;
  const hullLength = 2.95;

  const mainCylinder = new THREE.Mesh(
    new THREE.CylinderGeometry(hullRadius, hullRadius, hullLength, 12),
    hullMidToneMat
  );
  mainCylinder.rotation.x = Math.PI / 2;
  mainCylinder.castShadow = true;
  mainCylinder.receiveShadow = true;
  hullGroup.add(mainCylinder);

  // Upper & lower horizontal trim bands along the sides of the hull
  [-1.02, 1.02].forEach((sideX) => {
    const trimBand = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.14, hullLength - 0.1),
      bezelTanMat
    );
    trimBand.position.set(sideX, -0.36, 0);
    hullGroup.add(trimBand);
  });

  // Rear Hull Cap & Golden/Bronze Submarine Propeller
  const rearBezel = new THREE.Mesh(
    new THREE.CylinderGeometry(hullRadius + 0.05, hullRadius + 0.05, 0.22, 12),
    bezelTanMat
  );
  rearBezel.rotation.x = Math.PI / 2;
  rearBezel.position.set(0, 0, -hullLength / 2);
  hullGroup.add(rearBezel);

  const propellerGroup = new THREE.Group();
  propellerGroup.position.set(0, 0, -hullLength / 2 - 0.22);
  const propHub = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.32, 10), darkCocoaMat);
  propHub.rotation.x = Math.PI / 2;
  propellerGroup.add(propHub);
  for (let b = 0; b < 4; b++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.22, 0.07), bezelTanMat);
    const angle = (b * Math.PI) / 2;
    blade.position.set(Math.cos(angle) * 0.32, Math.sin(angle) * 0.32, -0.06);
    blade.rotation.z = angle + 0.35;
    propellerGroup.add(blade);
  }
  hullGroup.add(propellerGroup);

  // 2. THREE GLOWING GREEN PORTHOLE WINDOWS ON EACH SIDE (matching Image 1!)
  [-0.85, 0.0, 0.85].forEach((pz) => {
    [-hullRadius + 0.04, hullRadius - 0.04].forEach((px) => {
      const pGroup = new THREE.Group();
      pGroup.position.set(px, 0.12, pz);
      pGroup.rotation.y = px < 0 ? -Math.PI / 2 : Math.PI / 2;

      // Thick tan/bronze circular porthole frame
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.075, 8, 14), bezelTanMat);
      pGroup.add(rim);

      // Glowing neon-green porthole glass
      const glass = new THREE.Mesh(new THREE.CircleGeometry(0.24, 14), neonGreenGlassMat);
      glass.position.z = 0.02;
      pGroup.add(glass);

      // Porthole bolts
      for (let r = 0; r < 4; r++) {
        const a = (r * Math.PI) / 2 + Math.PI / 4;
        const bolt = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.08), darkCocoaMat);
        bolt.position.set(Math.cos(a) * 0.28, Math.sin(a) * 0.28, 0.04);
        pGroup.add(bolt);
      }

      hullGroup.add(pGroup);
    });
  });

  // 3. FRONT OCTAGONAL BEZEL FRAME & FIERCE ANGRY MULTI-TOOTHED FACE (Image 1!)
  const faceGroup = new THREE.Group();
  faceGroup.position.set(0, 0, hullLength / 2);

  // Thick Tan/Bronze Outer Bezel Ring framing the face
  const frontBezel = new THREE.Mesh(
    new THREE.CylinderGeometry(hullRadius + 0.08, hullRadius + 0.08, 0.26, 10),
    bezelTanMat
  );
  frontBezel.rotation.x = Math.PI / 2;
  frontBezel.position.z = 0.02;
  faceGroup.add(frontBezel);

  // Reddish-brown flat face plate inside the bezel
  const facePlate = new THREE.Mesh(
    new THREE.CylinderGeometry(hullRadius - 0.08, hullRadius - 0.08, 0.28, 10),
    hullRedBrownMat
  );
  facePlate.rotation.x = Math.PI / 2;
  facePlate.position.z = 0.06;
  faceGroup.add(facePlate);

  // Dark cocoa rivets along the tan bezel border
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const rivet = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), darkCocoaMat);
    rivet.position.set(Math.cos(angle) * (hullRadius + 0.02), Math.sin(angle) * (hullRadius + 0.02), 0.14);
    faceGroup.add(rivet);
  }

  // LARGE SQUARE WHITE EYES WITH DARK SQUARE PUPILS (Image 1!)
  [-0.36, 0.36].forEach((ex) => {
    // Crisp square white sclera
    const eyeWhite = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.44, 0.12), toothWhiteMat);
    eyeWhite.position.set(ex, 0.24, 0.18);
    faceGroup.add(eyeWhite);

    // Square dark-cocoa pupil in the center
    const pupil = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.25, 0.14), darkCocoaMat);
    pupil.position.set(ex * 0.92, 0.23, 0.2);
    faceGroup.add(pupil);
  });

  // THICK ANGLED V-SHAPED ANGRY DARK-BROWN EYEBROWS!
  const browL = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.22, 0.22), darkCocoaMat);
  browL.position.set(-0.4, 0.56, 0.24);
  browL.rotation.z = -0.36; // Slanted fiercely inward toward center!
  faceGroup.add(browL);

  const browR = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.22, 0.22), darkCocoaMat);
  browR.position.set(0.4, 0.56, 0.24);
  browR.rotation.z = 0.36; // Slanted fiercely inward toward center!
  faceGroup.add(browR);

  // HUGE MENACING WIDE GRIN PACKED WITH MANY WHITE TEETH (2 rows of 7 = 14 teeth!)
  const mouthGroup = new THREE.Group();
  mouthGroup.position.set(0, -0.34, 0.16);

  // Dark mouth backing cavity (curved wide grin shape)
  const mouthBacking = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.52, 0.1), railingBlackMat);
  mouthBacking.position.set(0, 0.02, 0.02);
  mouthGroup.add(mouthBacking);

  // Tan lower chin V-frame border under the teeth
  const chinRimL = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.16, 0.14), bezelTanMat);
  chinRimL.position.set(-0.36, -0.26, 0.04);
  chinRimL.rotation.z = -0.22;
  mouthGroup.add(chinRimL);

  const chinRimR = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.16, 0.14), bezelTanMat);
  chinRimR.position.set(0.36, -0.26, 0.04);
  chinRimR.rotation.z = 0.22;
  mouthGroup.add(chinRimR);

  // Upper Row of 7 Distinct Blocky White Teeth + Lower Row of 7 Distinct Blocky White Teeth!
  const numTeethPerRow = 7;
  for (let i = 0; i < numTeethPerRow; i++) {
    const norm = (i - (numTeethPerRow - 1) / 2) / ((numTeethPerRow - 1) / 2); // -1 to +1
    const tx = norm * 0.56;
    const curveY = (norm * norm) * 0.12; // Upward smile curve at corners
    const toothW = 0.165;
    const toothH = 0.19;

    // Upper tooth
    const uTooth = new THREE.Mesh(new THREE.BoxGeometry(toothW, toothH, 0.12), toothWhiteMat);
    uTooth.position.set(tx, 0.11 + curveY * 0.6, 0.06);
    uTooth.rotation.z = norm * 0.15;
    mouthGroup.add(uTooth);

    // Lower tooth
    const lTooth = new THREE.Mesh(new THREE.BoxGeometry(toothW * 0.94, toothH * 0.92, 0.12), toothWhiteMat);
    lTooth.position.set(tx, -0.1 + curveY, 0.06);
    lTooth.rotation.z = norm * 0.18;
    mouthGroup.add(lTooth);
  }

  // Dark horizontal gap line between upper and lower teeth rows
  const teethDivider = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.035, 0.14), railingBlackMat);
  teethDivider.position.set(0, 0.01, 0.065);
  mouthGroup.add(teethDivider);

  faceGroup.add(mouthGroup);
  hullGroup.add(faceGroup);

  // 4. TOP CONNING TOWER WITH ITS OWN ANGRY FACE + SMOKESTACK + SAFETY RAILINGS (Image 1!)
  const towerGroup = new THREE.Group();
  towerGroup.position.set(0, hullRadius - 0.05, 0.1);

  // Black deck safety railings flanking the top of the hull
  [-0.58, 0.58].forEach((rx) => {
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 2.2), railingBlackMat);
    topRail.position.set(rx, 0.28, -0.1);
    towerGroup.add(topRail);

    for (let rz = -1.1; rz <= 0.9; rz += 0.4) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.32, 0.045), railingBlackMat);
      post.position.set(rx, 0.12, rz);
      towerGroup.add(post);
    }
  });

  // Conning Tower Cylinder Base
  const conningBase = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.52, 0.32, 10), bezelTanMat);
  conningBase.position.set(0, 0.16, 0.05);
  towerGroup.add(conningBase);

  // Conning Tower Upper Head (rotates / scans subtly!)
  const turretHead = new THREE.Group();
  turretHead.position.set(0, 0.32, 0.05);

  const turretBody = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.58, 10), hullRedBrownMat);
  turretBody.position.set(0, 0.28, 0);
  turretHead.add(turretBody);

  const turretTopRim = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.12, 10), darkCocoaMat);
  turretTopRim.position.set(0, 0.58, 0);
  turretHead.add(turretTopRim);

  // Top Smokestack / Periscope Pipe rising from turret roof
  const chimneyPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.55, 8), darkCocoaMat);
  chimneyPipe.position.set(0, 0.85, 0);
  turretHead.add(chimneyPipe);

  const chimneyCap = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.14, 0.36), darkCocoaMat);
  chimneyCap.position.set(0, 1.12, 0.06);
  turretHead.add(chimneyCap);

  // Second Angry Face on the Conning Tower (Square white eyes + dark pupils + thick angry V-brows!)
  [-0.18, 0.18].forEach((tx) => {
    const tEye = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.1), toothWhiteMat);
    tEye.position.set(tx, 0.28, 0.42);
    turretHead.add(tEye);

    const tPupil = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.13, 0.12), darkCocoaMat);
    tPupil.position.set(tx * 0.9, 0.27, 0.44);
    turretHead.add(tPupil);

    const tBrow = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.1, 0.14), darkCocoaMat);
    tBrow.position.set(tx, 0.43, 0.45);
    tBrow.rotation.z = tx < 0 ? -0.32 : 0.32;
    turretHead.add(tBrow);
  });

  towerGroup.add(turretHead);
  hullGroup.add(towerGroup);

  // 5. SIX SPOKED WOODEN/BRONZE WAGON WHEELS ALONG THE BOTTOM SIDES (3 Left, 3 Right as in Image 1!)
  const wheelRotors: THREE.Group[] = [];
  const buildSpokedWagonWheel = (x: number, z: number): THREE.Group => {
    const wGroup = new THREE.Group();
    wGroup.position.set(x, -0.78, z);

    // Outer thick octagonal/cylindrical wheel drum
    const tireOuter = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.34, 10), wheelRimMat);
    tireOuter.rotation.z = Math.PI / 2;
    tireOuter.castShadow = true;
    wGroup.add(tireOuter);

    // Darker inner recess
    const innerRecess = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.36, 10), darkCocoaMat);
    innerRecess.rotation.z = Math.PI / 2;
    wGroup.add(innerRecess);

    // 6 Radial Wooden Spokes on outer face
    for (let s = 0; s < 3; s++) {
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.66, 0.07), bezelTanMat);
      spoke.rotation.x = (s * Math.PI) / 3;
      wGroup.add(spoke);
    }

    // Center axle hubcap
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.4, 8), bezelTanMat);
    hub.rotation.z = Math.PI / 2;
    wGroup.add(hub);

    return wGroup;
  };

  [-0.95, 0.0, 0.95].forEach((wz) => {
    const wL = buildSpokedWagonWheel(-0.92, wz);
    const wR = buildSpokedWagonWheel(0.92, wz);
    hullGroup.add(wL);
    hullGroup.add(wR);
    wheelRotors.push(wL, wR);
  });

  // 6. Dripping Chocolate & Mascarpone Cream Droplets hanging underneath (as seen in Image 1!)
  const dripCoords = [
    [-0.65, -1.25, 0.9, true],
    [0.45, -1.2, 1.05, false],
    [-0.85, -1.3, -0.2, false],
    [0.82, -1.28, 0.35, true],
    [0.75, -1.32, -0.75, false],
    [-0.4, -1.25, -0.95, true],
  ] as const;

  dripCoords.forEach(([dx, dy, dz, isCream]) => {
    const drip = new THREE.Mesh(
      new THREE.ConeGeometry(0.065, 0.38, 6),
      isCream ? creamDripMat : darkCocoaMat
    );
    drip.rotation.x = Math.PI;
    drip.position.set(dx, dy, dz);
    hullGroup.add(drip);
  });

  mainGroup.add(hullGroup);

  // 7. Eternal Fiery & Golden Sparkles Aura
  const pCount = 32;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    const angle = (i / pCount) * Math.PI * 2;
    const r = 1.6 + Math.random() * 1.9;
    pPos[i * 3] = Math.cos(angle) * r;
    pPos[i * 3 + 1] = 0.3 + Math.random() * 3.4;
    pPos[i * 3 + 2] = Math.sin(angle) * r;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0xfde047,
    size: 0.34,
    transparent: true,
    opacity: 0.88,
  });
  const auraParticles = new THREE.Points(pGeo, pMat);
  mainGroup.add(auraParticles);

  return {
    mainGroup,
    head: turretHead,
    jaw: mouthGroup,
    chassisGroup: hullGroup,
    propeller: propellerGroup,
    spiderLegs: wheelRotors,
    auraParticles,
  };
}

// =========================================================================
// 35. BEARINI GUARDINI PLAMIRINNI (Tier ETERNAL - $85M/s)
// Direct 1:1 recreation from user's uploaded reference Image 2 ("Bearini Plammini Guardini"):
// Glowing Hot-Pink / Magenta Lightning-Patterned Armored Bear Paladin with Giant Stone Warhammer!
// Features:
//  - Vibrant Hot-Pink / Magenta Bear with glowing white/light-pink lightning/plasma
//    zig-zag energy veins across its face, chest, and legs
//  - Bear head with round pink ears, cream/tan polygonal snout, large black triangular
//    nose, and sharp angled black eyes
//  - Heavy Silver-Grey Knight Armor:
//      * Layered shoulder pauldrons with circular chest clasp medallions & collar gorget
//      * Silver-grey armored forearm gauntlets on both arms
//      * Heavy silver-grey waist belt with a large octagonal center buckle
//      * Purple-violet front knight tabard / loincloth banner hanging from the belt with silver trim
//      * Heavy blocky silver-grey knight greaves / boots on a dark-grey base plate
//  - Holding a Colossal Blocky Grey Stone Warhammer / Mallet with an orange cylindrical
//    handle & silver pommel in its right hand!
// =========================================================================
function createPinkPlasmaBearTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // Vibrant hot-pink / magenta base fur
  ctx.fillStyle = '#ff007f';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle magenta geometric facets
  ctx.fillStyle = '#e60073';
  ctx.fillRect(0, 40, 256, 35);
  ctx.fillRect(0, 140, 256, 40);

  // Glowing white-pink zig-zag plasma / lightning lines (matching Image 2!)
  ctx.strokeStyle = '#ffd6eb';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const drawZigZag = (yBase: number) => {
    ctx.beginPath();
    ctx.moveTo(0, yBase);
    ctx.lineTo(45, yBase - 18);
    ctx.lineTo(88, yBase + 14);
    ctx.lineTo(128, yBase - 16);
    ctx.lineTo(168, yBase + 14);
    ctx.lineTo(212, yBase - 18);
    ctx.lineTo(256, yBase);
    ctx.stroke();
  };

  drawZigZag(55);
  drawZigZag(115);
  drawZigZag(175);
  drawZigZag(225);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function buildBeariniGuardiniModel(): BrainrotModelNodes {
  const mainGroup = new THREE.Group();

  const pinkPlasmaTex = createPinkPlasmaBearTexture();
  const bearPinkPlasmaMat = new THREE.MeshLambertMaterial({ map: pinkPlasmaTex }); // Hot-pink with white plasma zig-zags
  const bearHotPinkMat = new THREE.MeshLambertMaterial({ color: 0xff0d86 });       // Solid vibrant hot-pink for paws & ears
  const snoutCreamMat = new THREE.MeshLambertMaterial({ color: 0xf3d2b3 });        // Cream/tan polygonal muzzle
  const eyeNoseBlackMat = new THREE.MeshLambertMaterial({ color: 0x18181b });      // Black nose & angled eyes
  const silverArmorMat = new THREE.MeshLambertMaterial({ color: 0x9ca3af });       // Light silver-grey armor plates & hammer head
  const darkSilverMat = new THREE.MeshLambertMaterial({ color: 0x6b7280 });        // Darker grey armor recesses & pauldrons
  const baseSlateMat = new THREE.MeshLambertMaterial({ color: 0x3f3f46 });         // Dark slate boot sole plate
  const tabardPurpleMat = new THREE.MeshLambertMaterial({ color: 0x9333ea });      // Royal purple-violet front tabard banner
  const handleOrangeMat = new THREE.MeshLambertMaterial({ color: 0xff6b00 });      // Bright orange warhammer handle

  // 1. Muscular Hot-Pink Legs with Silver-Grey Knight Greaves / Sabatons (Image 2!)
  const buildBearLeg = (isLeft: boolean): THREE.Group => {
    const legGroup = new THREE.Group();
    legGroup.position.set(isLeft ? -0.58 : 0.58, 1.38, 0);

    // Thick hot-pink plasma-patterned thigh
    const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.72, 0.76), bearPinkPlasmaMat);
    thigh.position.set(0, -0.26, 0);
    thigh.castShadow = true;
    legGroup.add(thigh);

    // Silver-grey upper ankle cuff rim
    const cuff = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.22, 0.84), silverArmorMat);
    cuff.position.set(0, -0.72, 0.02);
    legGroup.add(cuff);

    // Heavy blocky silver-grey armored boot / sabaton
    const bootUpper = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.32, 0.94), silverArmorMat);
    bootUpper.position.set(0, -0.98, 0.08);
    bootUpper.castShadow = true;
    legGroup.add(bootUpper);

    // Dark-grey armored boot sole plate
    const bootSole = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.16, 1.02), baseSlateMat);
    bootSole.position.set(0, -1.22, 0.1);
    legGroup.add(bootSole);

    return legGroup;
  };

  const legL = buildBearLeg(true);
  const legR = buildBearLeg(false);
  mainGroup.add(legL);
  mainGroup.add(legR);

  // 2. Broad Hot-Pink Plasma Torso with Silver Armor Gorget, Octagonal Belt & Purple Tabard
  const torsoGroup = new THREE.Group();
  torsoGroup.position.set(0, 2.15, 0);

  // Hot-pink chest with glowing white zig-zag plasma veins
  const bearChest = new THREE.Mesh(new THREE.BoxGeometry(1.92, 1.56, 1.32), bearPinkPlasmaMat);
  bearChest.castShadow = true;
  torsoGroup.add(bearChest);

  // Heavy Silver-Grey Chest Gorget / Collar Armor Plate at upper chest
  const gorgetCenter = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.42, 1.4), silverArmorMat);
  gorgetCenter.position.set(0, 0.58, 0.02);
  torsoGroup.add(gorgetCenter);

  // Left & Right Shoulder Straps with Circular Medallion Clasps on the chest (matching Image 2!)
  [-0.56, 0.56].forEach((sx) => {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.62, 1.44), silverArmorMat);
    strap.position.set(sx, 0.64, 0.02);
    strap.rotation.z = sx < 0 ? 0.15 : -0.15;
    torsoGroup.add(strap);

    // Circular medallion clasp on front of chest strap
    const claspOuter = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.14, 12), silverArmorMat);
    claspOuter.rotation.x = Math.PI / 2;
    claspOuter.position.set(sx * 0.95, 0.46, 0.72);
    torsoGroup.add(claspOuter);

    const claspInner = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.16, 12), darkSilverMat);
    claspInner.rotation.x = Math.PI / 2;
    claspInner.position.set(sx * 0.95, 0.46, 0.73);
    torsoGroup.add(claspInner);
  });

  // Heavy Silver-Grey Waist Belt + Large Octagonal Center Buckle
  const beltBand = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.34, 1.42), darkSilverMat);
  beltBand.position.set(0, -0.52, 0);
  torsoGroup.add(beltBand);

  const beltTrimTop = new THREE.Mesh(new THREE.BoxGeometry(2.06, 0.08, 1.46), silverArmorMat);
  beltTrimTop.position.set(0, -0.35, 0);
  torsoGroup.add(beltTrimTop);

  const beltTrimBot = new THREE.Mesh(new THREE.BoxGeometry(2.06, 0.08, 1.46), silverArmorMat);
  beltTrimBot.position.set(0, -0.69, 0);
  torsoGroup.add(beltTrimBot);

  // Octagonal Center Belt Buckle
  const buckleOuter = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.18, 8), silverArmorMat);
  buckleOuter.rotation.x = Math.PI / 2;
  buckleOuter.rotation.z = Math.PI / 8;
  buckleOuter.position.set(0, -0.52, 0.72);
  torsoGroup.add(buckleOuter);

  const buckleInner = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.2, 8), darkSilverMat);
  buckleInner.rotation.x = Math.PI / 2;
  buckleInner.rotation.z = Math.PI / 8;
  buckleInner.position.set(0, -0.52, 0.73);
  torsoGroup.add(buckleInner);

  // Royal Purple-Violet Knight Tabard / Loincloth Banner hanging between the legs (Image 2!)
  const tabardGroup = new THREE.Group();
  tabardGroup.position.set(0, -0.7, 0.68);

  // Silver border backing of tabard
  const tabardSilverFrame = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.05, 0.08), silverArmorMat);
  tabardSilverFrame.position.set(0, -0.48, 0);
  tabardGroup.add(tabardSilverFrame);

  // Purple inner cloth banner
  const tabardPurple = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.96, 0.1), tabardPurpleMat);
  tabardPurple.position.set(0, -0.46, 0.01);
  tabardGroup.add(tabardPurple);

  // Pointed V-tip at bottom of tabard
  const tabardTipSilver = new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.34, 4), silverArmorMat);
  tabardTipSilver.rotation.x = Math.PI;
  tabardTipSilver.rotation.y = Math.PI / 4;
  tabardTipSilver.scale.set(1.0, 1.0, 0.2);
  tabardTipSilver.position.set(0, -1.16, 0);
  tabardGroup.add(tabardTipSilver);

  torsoGroup.add(tabardGroup);

  // 3. Hot-Pink Bear Head with Cream Polygonal Snout & Fierce Black Eyes (Image 2!)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.32, 0.04);

  // Sculpted hot-pink bear head
  const skull = new THREE.Mesh(new THREE.BoxGeometry(1.42, 1.16, 1.24), bearPinkPlasmaMat);
  skull.castShadow = true;
  headGroup.add(skull);

  // Cheek fluff flares on left and right of face
  [-0.68, 0.68].forEach((cx) => {
    const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.56, 0.88), bearHotPinkMat);
    cheek.position.set(cx, -0.14, 0.06);
    cheek.rotation.z = cx < 0 ? 0.22 : -0.22;
    headGroup.add(cheek);
  });

  // Round Hot-Pink Bear Ears on Top Left & Right
  [-0.54, 0.54].forEach((ex) => {
    const earOuter = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.2, 12), bearHotPinkMat);
    earOuter.rotation.x = Math.PI / 2;
    earOuter.position.set(ex, 0.62, -0.04);
    headGroup.add(earOuter);

    const earInner = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.22, 10), new THREE.MeshLambertMaterial({ color: 0xbe185d }));
    earInner.rotation.x = Math.PI / 2;
    earInner.position.set(ex, 0.62, -0.02);
    headGroup.add(earInner);
  });

  // Cream/Tan Polygonal Bear Snout & Large Black Triangular Nose (matching Image 2!)
  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.46, 0.42), snoutCreamMat);
  snout.position.set(0, -0.04, 0.64);
  headGroup.add(snout);

  // Large Black Triangular / Trapezoidal Bear Nose
  const noseTip = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.22, 4), eyeNoseBlackMat);
  noseTip.rotation.x = Math.PI;
  noseTip.rotation.y = Math.PI / 4;
  noseTip.scale.set(1.25, 0.85, 0.8);
  noseTip.position.set(0, 0.08, 0.84);
  headGroup.add(noseTip);

  // Fierce Angled Black Eyes flanking the upper snout
  [-0.38, 0.38].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.14, 0.12), eyeNoseBlackMat);
    eye.position.set(ex, 0.14, 0.62);
    eye.rotation.z = ex < 0 ? -0.25 : 0.25;
    headGroup.add(eye);
  });

  torsoGroup.add(headGroup);

  // 4. Layered Silver Shoulder Pauldrons, Armored Gauntlets & Giant Stone Warhammer!
  const buildBearArm = (isLeft: boolean): THREE.Group => {
    const dir = isLeft ? -1 : 1;
    const armGroup = new THREE.Group();
    armGroup.position.set(dir * 1.12, 0.42, 0);

    // Multi-layered Silver-Grey Knight Shoulder Pauldrons (matching Image 2!)
    const pauldronTop = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.34, 1.05), darkSilverMat);
    pauldronTop.position.set(dir * 0.14, 0.22, 0);
    pauldronTop.rotation.z = dir * -0.28;
    armGroup.add(pauldronTop);

    const pauldronRim1 = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.16, 1.12), silverArmorMat);
    pauldronRim1.position.set(dir * 0.2, 0.06, 0);
    pauldronRim1.rotation.z = dir * -0.22;
    armGroup.add(pauldronRim1);

    const pauldronLower = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.22, 1.02), silverArmorMat);
    pauldronLower.position.set(dir * 0.24, -0.12, 0);
    pauldronLower.rotation.z = dir * -0.15;
    armGroup.add(pauldronLower);

    // Hot-pink upper bicep
    const bicep = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.56, 0.64), bearHotPinkMat);
    bicep.position.set(dir * 0.22, -0.45, 0.04);
    bicep.castShadow = true;
    armGroup.add(bicep);

    // Heavy Silver-Grey Armored Forearm Gauntlet / Vambrace
    const gauntlet = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.62, 0.78), silverArmorMat);
    gauntlet.position.set(dir * 0.32, -0.88, 0.12);
    gauntlet.rotation.z = dir * -0.15;
    gauntlet.castShadow = true;
    armGroup.add(gauntlet);

    // Hot-Pink Clenched Bear Paw / Fist
    const paw = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.48, 0.62), bearHotPinkMat);
    paw.position.set(dir * 0.38, -1.24, 0.18);
    armGroup.add(paw);

    // Character's RIGHT Arm (Viewer Left, isLeft = true in X < 0 coordinate) holds the MASSIVE STONE WARHAMMER!
    if (isLeft) {
      const hammerGroup = new THREE.Group();
      hammerGroup.position.set(-0.38, -1.15, 0.38);

      // Long Bright-Orange Cylindrical Warhammer Shaft / Handle
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 2.55, 12), handleOrangeMat);
      shaft.position.set(0, 0.42, 0);
      shaft.castShadow = true;
      hammerGroup.add(shaft);

      // Bottom Silver Pommel Cap & Ring (below the fist)
      const pommelRing = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.18, 0.18, 12), silverArmorMat);
      pommelRing.position.set(0, -0.78, 0);
      hammerGroup.add(pommelRing);

      const pommelBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.24, 12), darkSilverMat);
      pommelBase.position.set(0, -0.96, 0);
      hammerGroup.add(pommelBase);

      // COLOSSAL BLOCKY SILVER-GREY STONE WARHAMMER HEAD AT TOP (matching Image 2!)
      const hammerHeadGroup = new THREE.Group();
      hammerHeadGroup.position.set(0, 1.85, 0);

      // Main massive vertical rectangular stone block
      const headCore = new THREE.Mesh(new THREE.BoxGeometry(0.86, 1.52, 0.96), silverArmorMat);
      headCore.castShadow = true;
      hammerHeadGroup.add(headCore);

      // Beveled top & bottom stone caps on the hammer head
      const headTopCap = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.22, 0.86), darkSilverMat);
      headTopCap.position.set(0, 0.82, 0);
      hammerHeadGroup.add(headTopCap);

      const headBotCap = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.18, 0.86), darkSilverMat);
      headBotCap.position.set(0, -0.8, 0);
      hammerHeadGroup.add(headBotCap);

      // Front & Back bevel faces
      const frontStrikeFace = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.28, 1.04), silverArmorMat);
      hammerHeadGroup.add(frontStrikeFace);

      hammerGroup.add(hammerHeadGroup);
      armGroup.add(hammerGroup);
    }

    return armGroup;
  };

  const armL = buildBearArm(true);
  const armR = buildBearArm(false);
  torsoGroup.add(armL);
  torsoGroup.add(armR);

  mainGroup.add(torsoGroup);

  // 5. Eternal Neon-Pink & Plasma Aura Particles
  const pCount = 32;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    const angle = (i / pCount) * Math.PI * 2;
    const r = 1.6 + Math.random() * 1.9;
    pPos[i * 3] = Math.cos(angle) * r;
    pPos[i * 3 + 1] = 0.4 + Math.random() * 4.2;
    pPos[i * 3 + 2] = Math.sin(angle) * r;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0xff1493,
    size: 0.34,
    transparent: true,
    opacity: 0.88,
  });
  const auraParticles = new THREE.Points(pGeo, pMat);
  mainGroup.add(auraParticles);

  return {
    mainGroup,
    head: headGroup,
    armL,
    armR,
    legL,
    legR,
    auraParticles,
  };
}

// =========================================================================
// 36. HOT HOTSPOT / POT HOTSPOT (Tier SECRET - $2.5M/s - $600M)
// Direct 1:1 recreation from user's uploaded reference Image 1:
// White Skeleton character panicking over having NO Wi-Fi / Hotspot!
// Features:
//  - Sculpted White Skull Head with huge dark eye sockets, tiny white pupils,
//    dark nasal cavity, and open jaw in shock with upper & lower teeth
//  - White Skeletal Ribcage, Spine, Sternum, and Pelvis
//  - Left Skeletal Arm raised up clutching the side of its skull in despair
//  - Right Skeletal Arm extended holding a glowing Cyan/Blue Smartphone
//    displaying a crossed-out Wi-Fi symbol on the screen
//  - Floating 3D Glowing Cyan/Blue Wi-Fi Signal Icon above the skull with a
//    bold Red Diagonal Slash ("NO HOTSPOT")!
// =========================================================================
function createPhoneNoWifiScreenTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // Glowing cyan-blue smartphone screen background
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#0284c7');
  grad.addColorStop(1, '#38bdf8');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 256);

  // Screen bezel border
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, 120, 248);

  // Top speaker bar
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(44, 14, 40, 6);

  // White Wi-Fi arcs in center of phone screen
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  for (let r = 16; r <= 42; r += 13) {
    ctx.beginPath();
    ctx.arc(64, 145, r, -Math.PI * 0.78, -Math.PI * 0.22);
    ctx.stroke();
  }
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(64, 152, 6, 0, Math.PI * 2);
  ctx.fill();

  // Red slash across Wi-Fi on phone screen
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(32, 102);
  ctx.lineTo(96, 166);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function buildHotHotspotModel(): BrainrotModelNodes {
  const mainGroup = new THREE.Group();

  const boneWhiteMat = new THREE.MeshLambertMaterial({ color: 0xf8fafc });
  const boneShadeMat = new THREE.MeshLambertMaterial({ color: 0xe2e8f0 });
  const socketBlackMat = new THREE.MeshBasicMaterial({ color: 0x090d16 });
  const pupilWhiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const phoneBodyMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });
  const wifiCyanMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const slashRedMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  const phoneScreenMat = new THREE.MeshBasicMaterial({ map: createPhoneNoWifiScreenTexture() });

  // 1. Skeletal Legs (Femur, Knee Joint, Tibia & Skeletal Foot)
  const buildSkeletonLeg = (isLeft: boolean): THREE.Group => {
    const dir = isLeft ? -1 : 1;
    const legGroup = new THREE.Group();
    legGroup.position.set(dir * 0.42, 1.32, 0);

    // Upper femur bone
    const femur = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.62, 10), boneWhiteMat);
    femur.position.set(0, -0.28, 0);
    femur.castShadow = true;
    legGroup.add(femur);

    // Knee joint ball
    const knee = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), boneShadeMat);
    knee.position.set(0, -0.62, 0.02);
    legGroup.add(knee);

    // Lower tibia bone
    const tibia = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.085, 0.6, 10), boneWhiteMat);
    tibia.position.set(0, -0.94, 0);
    tibia.castShadow = true;
    legGroup.add(tibia);

    // Skeletal foot plate & toes
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.56), boneWhiteMat);
    foot.position.set(0, -1.25, 0.14);
    foot.castShadow = true;
    legGroup.add(foot);

    return legGroup;
  };

  const legL = buildSkeletonLeg(true);
  const legR = buildSkeletonLeg(false);
  mainGroup.add(legL);
  mainGroup.add(legR);

  // 2. Skeletal Pelvis, Spine & Ribcage Torso
  const torsoGroup = new THREE.Group();
  torsoGroup.position.set(0, 1.35, 0);

  // Pelvis bone block
  const pelvis = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.28, 0.54), boneWhiteMat);
  pelvis.position.set(0, 0.04, 0);
  torsoGroup.add(pelvis);

  // Central spinal column
  const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 1.35, 10), boneShadeMat);
  spine.position.set(0, 0.68, -0.08);
  torsoGroup.add(spine);

  // Front sternum bone bar
  const sternum = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.88, 0.14), boneWhiteMat);
  sternum.position.set(0, 0.82, 0.28);
  torsoGroup.add(sternum);

  // 4 Pairs of Curved White Ribs forming the skeletal ribcage (matching Image 1!)
  for (let i = 0; i < 4; i++) {
    const ry = 0.44 + i * 0.23;
    const rw = 0.96 - (i === 0 ? 0.12 : 0);
    const ribBar = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.12, 0.56), boneWhiteMat);
    ribBar.position.set(0, ry, 0.02);
    ribBar.castShadow = true;
    torsoGroup.add(ribBar);

    // Dark gap shadow inside ribcage
    const ribInner = new THREE.Mesh(new THREE.BoxGeometry(rw - 0.24, 0.09, 0.36), socketBlackMat);
    ribInner.position.set(0, ry - 0.1, 0.02);
    torsoGroup.add(ribInner);
  }

  // Clavicle / Shoulder crossbar
  const clavicle = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.14, 0.24), boneWhiteMat);
  clavicle.position.set(0, 1.32, 0.02);
  torsoGroup.add(clavicle);

  // 3. Expressive White Skull Head in Shock/Despair (Image 1!)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.95, 0.04);

  // Upper cranium
  const cranium = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.96, 1.06), boneWhiteMat);
  cranium.position.set(0, 0.18, 0);
  cranium.castShadow = true;
  headGroup.add(cranium);

  // Rounded skull top cap
  const skullDome = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.22, 0.94), boneWhiteMat);
  skullDome.position.set(0, 0.72, 0);
  headGroup.add(skullDome);

  // Cheekbones & upper jaw
  const upperJaw = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.28, 0.86), boneWhiteMat);
  upperJaw.position.set(0, -0.36, 0.08);
  headGroup.add(upperJaw);

  // Huge Dark Eye Sockets with tiny glowing white pupils (matching Image 1!)
  [-0.28, 0.28].forEach((ex) => {
    const socket = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.38, 0.12), socketBlackMat);
    socket.position.set(ex, 0.16, 0.5);
    headGroup.add(socket);

    const pupil = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.14), pupilWhiteMat);
    pupil.position.set(ex, 0.16, 0.52);
    headGroup.add(pupil);
  });

  // Black triangular nasal cavity
  const noseHole = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.22, 4), socketBlackMat);
  noseHole.rotation.y = Math.PI / 4;
  noseHole.position.set(0, -0.1, 0.52);
  headGroup.add(noseHole);

  // Open Lower Jaw & Teeth (panicking over no hotspot!)
  const jawGroup = new THREE.Group();
  jawGroup.position.set(0, -0.52, 0.06);

  const mouthInterior = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.28, 0.42), socketBlackMat);
  mouthInterior.position.set(0, 0.04, 0.26);
  jawGroup.add(mouthInterior);

  const lowerMandible = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.2, 0.78), boneWhiteMat);
  lowerMandible.position.set(0, -0.14, 0.04);
  jawGroup.add(lowerMandible);

  // Upper & lower teeth blocks
  for (let t = -2; t <= 2; t++) {
    const uTooth = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.1, 0.1), boneWhiteMat);
    uTooth.position.set(t * 0.13, 0.14, 0.46);
    jawGroup.add(uTooth);

    const lTooth = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.1, 0.1), boneWhiteMat);
    lTooth.position.set(t * 0.13, -0.02, 0.46);
    jawGroup.add(lTooth);
  }

  headGroup.add(jawGroup);

  // 4. MOBILE SMARTPHONE MOUNTED ON TOP OF THE SKULL HEAD + Floating 3D No-WiFi Symbol!
  // User request: "(y que en la cabeza,tenga un movil)"
  const wifiGroup = new THREE.Group();
  wifiGroup.position.set(0, 1.32, 0.08);

  // Mobile Smartphone sitting directly on top of the skull head!
  const headPhoneGroup = new THREE.Group();
  headPhoneGroup.position.set(0, -0.1, 0.02);

  // Smartphone chassis on the head
  const headPhoneCase = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 1.12, 0.14),
    phoneBodyMat
  );
  headPhoneCase.castShadow = true;
  headPhoneGroup.add(headPhoneCase);

  // Metallic cyan-blue phone frame rim on the head
  const headPhoneRim = new THREE.Mesh(
    new THREE.BoxGeometry(0.72, 1.16, 0.1),
    wifiCyanMat
  );
  headPhoneGroup.add(headPhoneRim);

  // Front glowing smartphone screen on the head (showing No-WiFi!)
  const headPhoneScreenFront = new THREE.Mesh(
    new THREE.PlaneGeometry(0.58, 0.98),
    phoneScreenMat
  );
  headPhoneScreenFront.position.set(0, 0, 0.075);
  headPhoneGroup.add(headPhoneScreenFront);

  // Back glowing screen / camera module on the head phone
  const headPhoneScreenBack = new THREE.Mesh(
    new THREE.PlaneGeometry(0.58, 0.98),
    phoneScreenMat
  );
  headPhoneScreenBack.rotation.y = Math.PI;
  headPhoneScreenBack.position.set(0, 0, -0.075);
  headPhoneGroup.add(headPhoneScreenBack);

  wifiGroup.add(headPhoneGroup);

  // Floating 3D Glowing Cyan/Blue Wi-Fi Arcs & Red Slash right above the Head Phone!
  const wifiArcsSubGroup = new THREE.Group();
  wifiArcsSubGroup.position.set(0, 0.85, 0.04);

  // Bottom Wi-Fi dot
  const wifiDot = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 12), wifiCyanMat);
  wifiDot.position.set(0, -0.22, 0);
  wifiArcsSubGroup.add(wifiDot);

  // 3 Concentric Glowing Blue Wi-Fi Arcs
  [0.32, 0.56, 0.8].forEach((rad) => {
    const arc = new THREE.Mesh(
      new THREE.TorusGeometry(rad, 0.068, 10, 24, Math.PI * 0.68),
      wifiCyanMat
    );
    arc.rotation.z = Math.PI * 0.16;
    arc.position.set(0, -0.22, 0);
    wifiArcsSubGroup.add(arc);
  });

  // Bold Red "NO" Diagonal Slash across the Wi-Fi Symbol
  const redSlash = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.14, 0.16), slashRedMat);
  redSlash.rotation.z = -Math.PI / 4;
  redSlash.position.set(0, 0.2, 0.08);
  wifiArcsSubGroup.add(redSlash);

  wifiGroup.add(wifiArcsSubGroup);

  headGroup.add(wifiGroup);
  torsoGroup.add(headGroup);

  // 5. RIGHT ARM (Viewer Left, X = -0.72): Extended forward holding Glowing Cyan Smartphone!
  const armR = new THREE.Group();
  armR.position.set(-0.72, 1.28, 0);

  const humerusR = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.65, 8), boneWhiteMat);
  humerusR.position.set(-0.18, -0.22, 0.18);
  humerusR.rotation.z = -0.45;
  humerusR.rotation.x = -0.45;
  armR.add(humerusR);

  const forearmR = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.075, 0.62, 8), boneWhiteMat);
  forearmR.position.set(-0.28, -0.32, 0.62);
  forearmR.rotation.x = Math.PI / 2 - 0.25;
  armR.add(forearmR);

  // Skeletal hand holding Smartphone
  const handR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.26), boneWhiteMat);
  handR.position.set(-0.28, -0.22, 0.95);
  armR.add(handR);

  // Glowing Cyan Smartphone in Right Hand (facing forward & slightly up as in Image 1)
  const phoneGroup = new THREE.Group();
  phoneGroup.position.set(-0.32, 0.08, 1.08);
  phoneGroup.rotation.x = -0.22;
  phoneGroup.rotation.y = 0.25;
  phoneGroup.rotation.z = 0.12;

  const phoneCase = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.98, 0.1), phoneBodyMat);
  phoneGroup.add(phoneCase);

  const phoneScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.88), phoneScreenMat);
  phoneScreen.position.set(0, 0, 0.055);
  phoneGroup.add(phoneScreen);

  // Glowing cyan screen back-plane so it glows from both angles
  const phoneGlowBack = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.88), wifiCyanMat);
  phoneGlowBack.rotation.y = Math.PI;
  phoneGlowBack.position.set(0, 0, -0.055);
  phoneGroup.add(phoneGlowBack);

  armR.add(phoneGroup);
  torsoGroup.add(armR);

  // 6. LEFT ARM (Viewer Right, X = +0.72): Raised up clutching the side of his skull in shock!
  const armL = new THREE.Group();
  armL.position.set(0.72, 1.28, 0);

  const humerusL = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.65, 8), boneWhiteMat);
  humerusL.position.set(0.26, 0.16, 0.1);
  humerusL.rotation.z = -0.85;
  armL.add(humerusL);

  const forearmL = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.075, 0.65, 8), boneWhiteMat);
  forearmL.position.set(0.22, 0.64, 0.16);
  forearmL.rotation.z = 0.55;
  armL.add(forearmL);

  const handL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 0.24), boneWhiteMat);
  handL.position.set(0.05, 0.92, 0.18);
  armL.add(handL);

  torsoGroup.add(armL);
  mainGroup.add(torsoGroup);

  // 7. Secret Cyan & Red Signal Glitch Aura Particles
  const pCount = 28;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    const angle = (i / pCount) * Math.PI * 2;
    const r = 1.3 + Math.random() * 1.5;
    pPos[i * 3] = Math.cos(angle) * r;
    pPos[i * 3 + 1] = 0.3 + Math.random() * 3.6;
    pPos[i * 3 + 2] = Math.sin(angle) * r;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0x38bdf8,
    size: 0.3,
    transparent: true,
    opacity: 0.85,
  });
  const auraParticles = new THREE.Points(pGeo, pMat);
  mainGroup.add(auraParticles);

  return {
    mainGroup,
    head: headGroup,
    jaw: jawGroup,
    propeller: wifiGroup,
    armL,
    armR,
    legL,
    legR,
    auraParticles,
  };
}

// =========================================================================
// 37. LOS GIGALITRAKTROS (Tier ETERNAL - $200M/s - $15B)
// Direct 1:1 recreation from user's uploaded reference image ("LOS GIALITRAKTROS"):
// Trio of 3 adorable chibi baby Gigalitraktros arranged side-by-side:
//   - Left Baby: Vibrant Blue tractor cab/hood + 8 blue spider legs with cyan joints
//   - Center Baby: Vibrant Yellow/Gold tractor cab/hood + 8 golden spider legs with orange joints
//   - Right Baby: Vibrant Magenta/Pink tractor cab/hood + 8 pink spider legs with rose joints
// Each has a cute oversized light-stone Sigma/Moai baby head with pacifier, rosy cheeks,
// big glossy dark eyes with white sparkles, and dual vertical exhaust stacks!
// =========================================================================
export function buildLosGigalitraktrosModel(): BrainrotModelNodes {
  const mainGroup = new THREE.Group();
  mainGroup.name = 'Los_Gigalitraktros';

  // Shared materials for the 3 baby Sigma heads
  const babyStoneMat = new THREE.MeshLambertMaterial({ color: 0xd6d3cd, flatShading: true });
  const babyStoneHighlightMat = new THREE.MeshLambertMaterial({ color: 0xe7e5e0, flatShading: true });
  const babyStoneShadowMat = new THREE.MeshLambertMaterial({ color: 0xb8b3a8, flatShading: true });
  const eyeBlackMat = new THREE.MeshBasicMaterial({ color: 0x09090b });
  const eyeSparkleMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const blushPinkMat = new THREE.MeshBasicMaterial({
    color: 0xfb7185,
    transparent: true,
    opacity: 0.65,
  });
  const grillDarkMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });
  const headlightMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const chromePipeMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.25,
    metalness: 0.85,
  });

  const allSpiderLegs: THREE.Group[] = [];
  const subHeads: THREE.Group[] = [];
  const subChassis: THREE.Group[] = [];

  interface BabyGigaConfig {
    offsetX: number;
    offsetZ: number;
    rotY: number;
    scale: number;
    bodyColor: number;
    trimColor: number;
    jointColor: number;
    pacifierColor: number;
  }

  const trioConfigs: BabyGigaConfig[] = [
    // Left Baby (Blue Tractor + Cyan Trim, angled slightly outward-left like image)
    {
      offsetX: -1.38,
      offsetZ: -0.12,
      rotY: -0.18,
      scale: 0.56,
      bodyColor: 0x0284c7,
      trimColor: 0x38bdf8,
      jointColor: 0x0ea5e9,
      pacifierColor: 0x38bdf8,
    },
    // Center Baby (Golden-Yellow Tractor + Amber Trim, front & center!)
    {
      offsetX: 0,
      offsetZ: 0.28,
      rotY: 0,
      scale: 0.62,
      bodyColor: 0xeab308,
      trimColor: 0xfef08a,
      jointColor: 0xf59e0b,
      pacifierColor: 0xfde047,
    },
    // Right Baby (Hot Pink/Magenta Tractor + Light Pink Trim, angled slightly outward-right)
    {
      offsetX: 1.38,
      offsetZ: -0.12,
      rotY: 0.18,
      scale: 0.56,
      bodyColor: 0xdb2777,
      trimColor: 0xf472b6,
      jointColor: 0xec4899,
      pacifierColor: 0xf472b6,
    },
  ];

  trioConfigs.forEach((cfg, idx) => {
    const unitGroup = new THREE.Group();
    unitGroup.name = `BabyGigalitraktros_${idx}`;
    unitGroup.position.set(cfg.offsetX, 0, cfg.offsetZ);
    unitGroup.rotation.y = cfg.rotY;
    unitGroup.scale.set(cfg.scale, cfg.scale, cfg.scale);

    const bodyMat = new THREE.MeshLambertMaterial({ color: cfg.bodyColor });
    const trimMat = new THREE.MeshBasicMaterial({ color: cfg.trimColor });
    const jointMat = new THREE.MeshLambertMaterial({ color: cfg.jointColor });
    const pacifierMat = new THREE.MeshLambertMaterial({ color: cfg.pacifierColor });

    // 1. Mini Tractor Chassis
    const chassis = new THREE.Group();
    chassis.position.set(0, 1.15, 0);

    const hood = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.98, 1.85), bodyMat);
    hood.position.set(0, 0, 0.2);
    hood.castShadow = true;
    chassis.add(hood);

    // Bright trim stripes along hood
    [-0.73, 0.73].forEach((xS) => {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 1.82), trimMat);
      stripe.position.set(xS, 0.5, 0.2);
      chassis.add(stripe);
    });

    // Front dark radiator grill with horizontal slats
    const grill = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.72, 0.12), grillDarkMat);
    grill.position.set(0, -0.04, 1.12);
    chassis.add(grill);

    for (let s = -0.2; s <= 0.2; s += 0.13) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.035, 0.04), trimMat);
      slat.position.set(0, -0.04 + s, 1.18);
      chassis.add(slat);
    }

    // Cute round tractor headlights
    [-0.42, 0.42].forEach((xL) => {
      const hl = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 10), headlightMat);
      hl.position.set(xL, -0.18, 1.16);
      chassis.add(hl);
    });

    // Twin vertical exhaust stacks behind baby head
    [-0.78, 0.78].forEach((xP) => {
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 2.5, 10), chromePipeMat);
      pipe.position.set(xP, 1.15, -0.68);
      chassis.add(pipe);
    });

    unitGroup.add(chassis);
    subChassis.push(chassis);

    // 2. Cute Chibi Baby Sigma / Moai Head on top of Tractor
    const babyHead = new THREE.Group();
    babyHead.position.set(0, 1.85, -0.05);

    // Rounded-blocky baby cranium
    const cranium = new THREE.Mesh(new THREE.BoxGeometry(1.58, 1.75, 1.32), babyStoneMat);
    cranium.position.set(0, 0.88, 0);
    cranium.castShadow = true;
    babyHead.add(cranium);

    const forehead = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.48, 0.28), babyStoneHighlightMat);
    forehead.position.set(0, 1.45, 0.58);
    babyHead.add(forehead);

    // Expressive Brow Ridge
    const brow = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.24, 0.34), babyStoneShadowMat);
    brow.position.set(0, 1.18, 0.64);
    babyHead.add(brow);

    // Big Cute Glossy Dark Eyes with Double White Anime/Chibi Sparkles!
    [-0.38, 0.38].forEach((xE) => {
      const eyeBall = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 14), eyeBlackMat);
      eyeBall.scale.set(1.0, 1.12, 0.55);
      eyeBall.position.set(xE, 0.92, 0.65);
      babyHead.add(eyeBall);

      // Big top-left white highlight sparkle
      const sp1 = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), eyeSparkleMat);
      sp1.position.set(xE - 0.06, 0.99, 0.76);
      babyHead.add(sp1);

      // Small bottom-right white highlight sparkle
      const sp2 = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), eyeSparkleMat);
      sp2.position.set(xE + 0.07, 0.85, 0.76);
      babyHead.add(sp2);
    });

    // Cute Chibi Nose
    const nose = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.52, 0.32), babyStoneHighlightMat);
    nose.position.set(0, 0.78, 0.74);
    babyHead.add(nose);

    // Rosy Pink Blush Cheeks
    [-0.56, 0.56].forEach((xBlush) => {
      const blush = new THREE.Mesh(new THREE.CircleGeometry(0.17, 12), blushPinkMat);
      blush.position.set(xBlush, 0.68, 0.68);
      babyHead.add(blush);
    });

    // Cute Baby Pacifier (Chupete) in mouth!
    const pacShield = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.08, 14), pacifierMat);
    pacShield.rotation.x = Math.PI / 2;
    pacShield.position.set(0, 0.38, 0.71);
    babyHead.add(pacShield);

    const pacKnob = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), trimMat);
    pacKnob.position.set(0, 0.38, 0.78);
    babyHead.add(pacKnob);

    const pacRing = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.032, 8, 14), eyeSparkleMat);
    pacRing.position.set(0, 0.30, 0.82);
    pacRing.rotation.x = 0.35;
    babyHead.add(pacRing);

    // Sculpted Ears
    [-0.82, 0.82].forEach((xEar) => {
      const ear = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.52, 0.32), babyStoneMat);
      ear.position.set(xEar, 0.88, 0.02);
      babyHead.add(ear);
    });

    unitGroup.add(babyHead);
    subHeads.push(babyHead);

    // 3. 8 Color-Matched Mechanical Spider Legs per Baby!
    const zOffsets = [0.85, 0.28, -0.28, -0.85];
    for (let side = -1; side <= 1; side += 2) {
      for (let l = 0; l < 4; l++) {
        const legGroup = new THREE.Group();
        legGroup.position.set(side * 0.72, 1.05, zOffsets[l]);

        const hip = new THREE.Mesh(new THREE.SphereGeometry(0.19, 8, 8), jointMat);
        legGroup.add(hip);

        const upper = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.18, 0.18), bodyMat);
        upper.position.set(side * 0.52, 0.32, 0);
        upper.rotation.z = side * -0.5;
        legGroup.add(upper);

        const knee = new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 8), trimMat);
        knee.position.set(side * 0.98, 0.58, 0);
        legGroup.add(knee);

        const lower = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.68, 0.16), bodyMat);
        lower.position.set(side * 1.36, -0.12, 0);
        lower.rotation.z = side * 0.38;
        legGroup.add(lower);

        const foot = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.45, 6), jointMat);
        foot.position.set(side * 1.68, -0.88, 0);
        foot.rotation.z = side * -Math.PI / 10;
        legGroup.add(foot);

        unitGroup.add(legGroup);
        allSpiderLegs.push(legGroup);
      }
    }

    mainGroup.add(unitGroup);
  });

  // 4. Eternal Rainbow/Golden Sparks Aura around the Trio
  const pCount = 36;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    const angle = (i / pCount) * Math.PI * 2;
    const r = 2.0 + Math.random() * 1.2;
    pPos[i * 3] = Math.cos(angle) * r;
    pPos[i * 3 + 1] = 0.3 + Math.random() * 2.4;
    pPos[i * 3 + 2] = Math.sin(angle) * r;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0xfef08a,
    size: 0.28,
    transparent: true,
    opacity: 0.9,
  });
  const auraParticles = new THREE.Points(pGeo, pMat);
  mainGroup.add(auraParticles);

  return {
    mainGroup,
    head: subHeads[1], // Center baby head
    chassisGroup: subChassis[1],
    spiderLegs: allSpiderLegs,
    yellowEyes: subHeads, // Store all 3 heads for synchronized bobbing
    auraParticles,
  };
}

// =========================================================================
// 38. LOS TRACTORITOS (Tier ETERNAL - $160M/s - $18B)
// User request: "y si pones x2 tractoros, aparezcan los tractroritos
// (es como el tractoro dinosauro pero son 3 pequeñitos, enanos)
// y una cosa mas, los dos son eternals."
// Trio of 3 miniature dwarf Tractoro Dinosauros (3 enanos) side-by-side!
// =========================================================================
export function buildLosTractoritosModel(): BrainrotModelNodes {
  const mainGroup = new THREE.Group();
  mainGroup.name = 'Los_Tractoritos';

  const miniPlacements = [
    { x: -1.35, z: -0.15, rotY: -0.16, scale: 0.42 },
    { x: 0, z: 0.28, rotY: 0, scale: 0.46 },
    { x: 1.35, z: -0.15, rotY: 0.16, scale: 0.42 },
  ];

  const miniHeads: THREE.Group[] = [];
  const miniWheels: THREE.Group[] = [];

  miniPlacements.forEach((cfg, idx) => {
    const miniNodes = buildTractoroDinosauroModel();
    const miniWrapper = new THREE.Group();
    miniWrapper.name = `MiniTractorito_${idx}`;
    miniWrapper.position.set(cfg.x, 0, cfg.z);
    miniWrapper.rotation.y = cfg.rotY;
    miniWrapper.scale.set(cfg.scale, cfg.scale, cfg.scale);
    miniWrapper.add(miniNodes.mainGroup);
    mainGroup.add(miniWrapper);

    if (miniNodes.head) miniHeads.push(miniNodes.head);
    if (miniNodes.legFL) miniWheels.push(miniNodes.legFL);
    if (miniNodes.legFR) miniWheels.push(miniNodes.legFR);
    if (miniNodes.legBL) miniWheels.push(miniNodes.legBL);
    if (miniNodes.legBR) miniWheels.push(miniNodes.legBR);
  });

  // Eternal Crimson & Gold Aura around the 3 mini Tractoritos
  const pCount = 34;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    const angle = (i / pCount) * Math.PI * 2;
    const r = 1.9 + Math.random() * 1.1;
    pPos[i * 3] = Math.cos(angle) * r;
    pPos[i * 3 + 1] = 0.25 + Math.random() * 2.1;
    pPos[i * 3 + 2] = Math.sin(angle) * r;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0xfacc15,
    size: 0.26,
    transparent: true,
    opacity: 0.9,
  });
  const auraParticles = new THREE.Points(pGeo, pMat);
  return {
    mainGroup,
    head: miniHeads[1],
    spiderLegs: miniWheels,
    yellowEyes: miniHeads,
    auraParticles,
  };
}

// ----------------------------------------------------
// JETZILLA ETERNAL MODEL ($165M/s)
// Supersonic Jet Mecha Transformer from User Attachment
// ----------------------------------------------------
export function buildJetzillaModel(forceRobot: boolean = false): BrainrotModelNodes {
  const mainGroup = new THREE.Group();
  mainGroup.name = 'Jetzilla_Root';

  const scale = 1.25;
  mainGroup.scale.set(scale, scale, scale);

  // Remodeled PBR Aerospace Mecha Materials
  const whiteArmorMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.28, metalness: 0.36 });
  const greenArmorMat = new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.4, metalness: 0.35 });
  const darkGreenMat = new THREE.MeshStandardMaterial({ color: 0x365314, roughness: 0.46, metalness: 0.38 });
  const orangeBeakMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.3, metalness: 0.28 });
  const orangeAccentMat = new THREE.MeshStandardMaterial({ color: 0xfb923c, roughness: 0.3, metalness: 0.28 });
  const visorMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.08, metalness: 0.92 });
  const eyesMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xfacc15,
    emissiveIntensity: 1.45,
    roughness: 0.18,
  });
  const pupilMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
  const blackMechMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.44, metalness: 0.72 });
  const metalJointMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.36, metalness: 0.78 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.18, metalness: 0.9 });
  const thrusterFlameMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.92 });
  const flameCoreMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

  // =========================================================
  // 1. SLEEK STEALTH FIGHTER JET MODE (True Jet Alt-Mode)
  // =========================================================
  const jzJetGroup = new THREE.Group();
  jzJetGroup.name = 'Jetzilla_FighterJet';

  const jetBody = new THREE.Group();
  jetBody.position.set(0, 1.95, 0);
  jzJetGroup.add(jetBody);

  // Main fuselage core
  const jetCore = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.62, 3.25), whiteArmorMat);
  jetBody.add(jetCore);
  const dorsalSpine = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.26, 2.75), greenArmorMat);
  dorsalSpine.position.set(0, 0.38, -0.18);
  jetBody.add(dorsalSpine);

  // Tapered nose & supersonic orange nosecone
  const noseBody = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.46, 0.88), whiteArmorMat);
  noseBody.position.set(0, -0.02, 1.92);
  jetBody.add(noseBody);
  const jetNoseconeGeo = new THREE.ConeGeometry(0.42, 1.35, 8);
  jetNoseconeGeo.rotateX(Math.PI / 2);
  const jetNosecone = new THREE.Mesh(jetNoseconeGeo, orangeBeakMat);
  jetNosecone.position.set(0, -0.04, 2.95);
  jetNosecone.scale.set(1.05, 0.68, 1.0);
  jetBody.add(jetNosecone);

  // Glossy tinted fighter bubble canopy
  const canopyBase = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.34, 1.38), visorMat);
  canopyBase.position.set(0, 0.44, 0.92);
  canopyBase.rotation.x = 0.08;
  jetBody.add(canopyBase);
  const canopyFrame = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.1, 0.16), orangeAccentMat);
  canopyFrame.position.set(0, 0.52, 0.62);
  jetBody.add(canopyFrame);

  // Side turbine air intakes & intake cowlings
  [-0.78, 0.78].forEach((xInt) => {
    const cowling = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.48, 2.15), greenArmorMat);
    cowling.position.set(xInt, -0.02, 0.12);
    jetBody.add(cowling);
    const intakeMouth = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.34, 0.12), blackMechMat);
    intakeMouth.position.set(xInt, -0.02, 1.22);
    jetBody.add(intakeMouth);
    const intakeBore = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.08), new THREE.MeshBasicMaterial({ color: 0x020617 }));
    intakeBore.position.set(xInt, -0.02, 1.26);
    jetBody.add(intakeBore);
  });

  // Swept Mach Delta Wings + Wingtip Orange Stabilizers + Underwing Missiles
  [-1, 1].forEach((dir) => {
    const jWing = new THREE.Group();
    jWing.position.set(dir * 0.92, 0.02, -0.18);

    const wingMain = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.12, 1.32), whiteArmorMat);
    wingMain.position.set(dir * 1.1, 0, -0.22);
    wingMain.rotation.y = dir * 0.28;
    jWing.add(wingMain);

    const wingFlap = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.09, 0.42), greenArmorMat);
    wingFlap.position.set(dir * 1.05, 0, -0.78);
    wingFlap.rotation.y = dir * 0.22;
    jWing.add(wingFlap);

    const tipFin = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.28, 1.08), orangeAccentMat);
    tipFin.position.set(dir * 2.22, 0.08, -0.45);
    jWing.add(tipFin);

    // Tactical wing missile
    const missileBody = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.18, 10), whiteArmorMat);
    missileBody.rotation.x = Math.PI / 2;
    missileBody.position.set(dir * 1.25, -0.14, 0.05);
    jWing.add(missileBody);
    const missileTip = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.28, 10), orangeBeakMat);
    missileTip.rotation.x = Math.PI / 2;
    missileTip.position.set(dir * 1.25, -0.14, 0.76);
    jWing.add(missileTip);

    jetBody.add(jWing);
  });

  // Canted Twin V-Tail Vertical Stabilizers
  [-0.56, 0.56].forEach((xTail) => {
    const vTail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.08, 0.78), whiteArmorMat);
    vTail.position.set(xTail, 0.65, -1.25);
    vTail.rotation.z = xTail > 0 ? -0.34 : 0.34;
    vTail.rotation.x = -0.25;
    jetBody.add(vTail);

    const vTailStripe = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.28, 0.68), orangeAccentMat);
    vTailStripe.position.set(xTail * 1.15, 0.96, -1.35);
    vTailStripe.rotation.z = xTail > 0 ? -0.34 : 0.34;
    vTailStripe.rotation.x = -0.25;
    jetBody.add(vTailStripe);
  });

  // Twin Jet Afterburners
  [-0.36, 0.36].forEach((xNoz) => {
    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 0.52, 16), blackMechMat);
    nozzle.rotation.x = Math.PI / 2;
    nozzle.position.set(xNoz, 0, -1.75);
    jetBody.add(nozzle);

    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.35, 16), thrusterFlameMat);
    flame.rotation.x = -Math.PI / 2;
    flame.position.set(xNoz, 0, -2.55);
    jetBody.add(flame);

    const core = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.82, 12), flameCoreMat);
    core.rotation.x = -Math.PI / 2;
    core.position.set(xNoz, 0, -2.3);
    jetBody.add(core);
  });

  mainGroup.add(jzJetGroup);

  // =========================================================
  // 2. REMODELED AERIAL TRANSFORMER ROBOT MODE
  // =========================================================
  const robotGroup = new THREE.Group();
  robotGroup.name = 'Jetzilla_Robot';
  mainGroup.add(robotGroup);

  // Upper Torso & Cockpit Chest
  const torsoGroup = new THREE.Group();
  torsoGroup.name = 'Jetzilla_Torso';
  torsoGroup.position.set(0, 2.96, 0);
  robotGroup.add(torsoGroup);

  const chestMain = new THREE.Mesh(new THREE.BoxGeometry(1.58, 1.32, 1.24), whiteArmorMat);
  chestMain.castShadow = true;
  torsoGroup.add(chestMain);

  // Sloped Cockpit Canopy Chest Core + Orange Collar Trim
  const chestCanopy = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.92, 0.32), visorMat);
  chestCanopy.position.set(0, 0.04, 0.64);
  chestCanopy.rotation.x = 0.14;
  torsoGroup.add(chestCanopy);
  const chestCrest = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.16, 0.36), orangeAccentMat);
  chestCrest.position.set(0, 0.44, 0.62);
  torsoGroup.add(chestCrest);

  // Twin Air Intakes flanking Chest
  [-0.58, 0.58].forEach((xIntake) => {
    const intake = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.38, 0.22), blackMechMat);
    intake.position.set(xIntake, 0.24, 0.64);
    torsoGroup.add(intake);
    const bore = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.08), new THREE.MeshBasicMaterial({ color: 0x000000 }));
    bore.position.set(xIntake, 0.24, 0.74);
    torsoGroup.add(bore);
  });

  // Olive side shoulder armor & folded chest landing gear wheels
  [-0.92, 0.92].forEach((xSide) => {
    const sidePlate = new THREE.Mesh(new THREE.BoxGeometry(0.34, 1.18, 1.22), greenArmorMat);
    sidePlate.position.set(xSide, 0.02, 0);
    torsoGroup.add(sidePlate);
  });
  [-0.64, 0.64].forEach((xWheel) => {
    const wheelHub = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.22, 16), blackMechMat);
    wheelHub.rotation.z = Math.PI / 2;
    wheelHub.position.set(xWheel, -0.46, 0.54);
    torsoGroup.add(wheelHub);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.24, 12), chromeMat);
    rim.rotation.z = Math.PI / 2;
    rim.position.set(xWheel, -0.46, 0.54);
    torsoGroup.add(rim);
  });

  // Waist Turbine Core
  const waistCore = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 0.34, 10), metalJointMat);
  waistCore.position.set(0, -0.78, 0);
  torsoGroup.add(waistCore);

  // Articulated Left & Right Swept Delta Wings on Backpack
  const wingL = new THREE.Group();
  wingL.name = 'Jetzilla_WingL';
  wingL.position.set(-0.78, 0.22, -0.58);
  const wingR = new THREE.Group();
  wingR.name = 'Jetzilla_WingR';
  wingR.position.set(0.78, 0.22, -0.58);

  [wingL, wingR].forEach((wingSide, idx) => {
    const dir = idx === 1 ? 1 : -1;
    const wingMesh = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.12, 0.92), whiteArmorMat);
    wingMesh.position.set(dir * 1.05, 0.12, -0.18);
    wingMesh.rotation.y = dir * 0.22;
    wingMesh.rotation.z = dir * 0.12;
    wingSide.add(wingMesh);

    const flapMesh = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.09, 0.36), greenArmorMat);
    flapMesh.position.set(dir * 1.0, 0.06, -0.52);
    flapMesh.rotation.y = dir * 0.18;
    flapMesh.rotation.z = dir * 0.12;
    wingSide.add(flapMesh);

    const tipMesh = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.26, 0.98), orangeAccentMat);
    tipMesh.position.set(dir * 2.15, 0.28, -0.26);
    wingSide.add(tipMesh);

    const wingMissile = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.95, 10), whiteArmorMat);
    wingMissile.rotation.x = Math.PI / 2;
    wingMissile.position.set(dir * 1.15, -0.04, -0.05);
    wingSide.add(wingMissile);
    const missileWarhead = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.22, 10), orangeBeakMat);
    missileWarhead.rotation.x = Math.PI / 2;
    missileWarhead.position.set(dir * 1.15, -0.04, 0.52);
    wingSide.add(missileWarhead);
  });
  torsoGroup.add(wingL);
  torsoGroup.add(wingR);

  // Dual Rear Backpack Thrusters
  const jetFlame = new THREE.Group();
  jetFlame.name = 'Jetzilla_Thrusters';
  jetFlame.position.set(0, -0.08, -0.82);

  [-0.42, 0.42].forEach((xNozzle) => {
    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.46, 16), blackMechMat);
    nozzle.rotation.x = Math.PI / 2;
    nozzle.position.set(xNozzle, 0, 0);
    jetFlame.add(nozzle);

    const flameGeo = new THREE.ConeGeometry(0.22, 0.98, 16);
    flameGeo.rotateX(-Math.PI / 2);
    const flame = new THREE.Mesh(flameGeo, thrusterFlameMat);
    flame.position.set(xNozzle, 0, -0.68);
    jetFlame.add(flame);

    const flameCore = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.6, 12), flameCoreMat);
    flameCore.rotateX(-Math.PI / 2);
    flameCore.position.set(xNozzle, 0, -0.46);
    jetFlame.add(flameCore);
  });
  torsoGroup.add(jetFlame);

  // Sculpted Falcon Jet-Mecha Head
  const head = new THREE.Group();
  head.name = 'Jetzilla_Head';
  head.position.set(0, 3.76, 0.06);
  robotGroup.add(head);

  const helmet = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.74, 0.94), whiteArmorMat);
  helmet.position.y = 0.25;
  head.add(helmet);

  const crest = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.3, 0.88), darkGreenMat);
  crest.position.set(0, 0.66, -0.04);
  head.add(crest);

  const orangeForehead = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.24), orangeAccentMat);
  orangeForehead.position.set(0, 0.68, 0.18);
  head.add(orangeForehead);

  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.44, 0.44), visorMat);
  visor.position.set(0, 0.25, 0.35);
  head.add(visor);

  [-0.27, 0.27].forEach((xEye) => {
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.06), eyesMat);
    eye.position.set(xEye, 0.25, 0.59);
    eye.rotation.z = xEye > 0 ? -0.16 : 0.16;
    head.add(eye);

    const pupil = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 0.07), pupilMat);
    pupil.position.set(xEye + (xEye > 0 ? 0.03 : -0.03), 0.25, 0.6);
    head.add(pupil);
  });

  const noseconeGeo = new THREE.ConeGeometry(0.46, 1.05, 4);
  noseconeGeo.rotateX(Math.PI / 2);
  noseconeGeo.rotateZ(Math.PI / 4);
  const nosecone = new THREE.Mesh(noseconeGeo, orangeBeakMat);
  nosecone.position.set(0, 0.05, 0.86);
  nosecone.scale.set(1.12, 0.72, 1.0);
  head.add(nosecone);

  [-0.45, 0.45].forEach((xFin) => {
    const finGroup = new THREE.Group();
    finGroup.position.set(xFin, 0.55, -0.2);
    finGroup.rotation.x = -0.38;
    finGroup.rotation.z = xFin > 0 ? -0.22 : 0.22;

    const finOuter = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.38, 0.46), whiteArmorMat);
    finOuter.position.y = 0.56;
    finGroup.add(finOuter);

    const finInner = new THREE.Mesh(new THREE.BoxGeometry(0.13, 1.16, 0.32), greenArmorMat);
    finInner.position.set(xFin > 0 ? -0.01 : 0.01, 0.56, 0);
    finGroup.add(finInner);
    head.add(finGroup);
  });

  // Pelvis / Crotch Armor + Side Hip Skirts
  const robotLimbsGroup = new THREE.Group();
  robotLimbsGroup.name = 'Jetzilla_Limbs';
  robotGroup.add(robotLimbsGroup);

  const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.56, 0.76), whiteArmorMat);
  pelvis.position.set(0, 2.08, 0);
  robotLimbsGroup.add(pelvis);

  const crotchPlate = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.62, 0.22), greenArmorMat);
  crotchPlate.position.set(0, 1.94, 0.38);
  robotLimbsGroup.add(crotchPlate);

  // Articulated Mecha Arms with Wing-Blades
  const armL = new THREE.Group();
  armL.name = 'Jetzilla_ArmL';
  armL.position.set(-1.26, 3.12, 0);
  const armR = new THREE.Group();
  armR.name = 'Jetzilla_ArmR';
  armR.position.set(1.26, 3.12, 0);

  [armL, armR].forEach((arm, idx) => {
    const sign = idx === 1 ? 1 : -1;

    const shoulder = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.58, 0.62), whiteArmorMat);
    shoulder.position.set(sign * 0.16, 0.04, 0);
    arm.add(shoulder);
    const shoulderTrim = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 0.66), orangeAccentMat);
    shoulderTrim.position.set(sign * 0.16, 0.3, 0);
    shoulderTrim.rotation.z = -sign * 0.16;
    arm.add(shoulderTrim);

    const bicep = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.72, 0.48), greenArmorMat);
    bicep.position.set(sign * 0.16, -0.54, 0);
    arm.add(bicep);

    const elbow = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.46, 12), blackMechMat);
    elbow.rotation.z = Math.PI / 2;
    elbow.position.set(sign * 0.16, -0.94, 0);
    arm.add(elbow);

    const forearm = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.94, 0.58), whiteArmorMat);
    forearm.position.set(sign * 0.16, -1.48, 0);
    arm.add(forearm);

    const wingBlade = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.88, 0.34), orangeAccentMat);
    wingBlade.position.set(sign * 0.46, -1.46, -0.04);
    arm.add(wingBlade);

    const palm = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.42), blackMechMat);
    palm.position.set(sign * 0.16, -2.02, 0);
    arm.add(palm);

    [-0.14, 0, 0.14].forEach((fOffset) => {
      const finger = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.4, 0.12), blackMechMat);
      finger.position.set(sign * 0.16 + fOffset, -2.26, 0.12);
      finger.rotation.x = 0.24;
      arm.add(finger);
    });

    const thumb = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.34, 0.12), metalJointMat);
    thumb.position.set(sign * (0.16 - sign * 0.18), -2.2, -0.1);
    thumb.rotation.z = -sign * 0.3;
    arm.add(thumb);
  });

  robotLimbsGroup.add(armL);
  robotLimbsGroup.add(armR);

  // Articulated Turbine Mecha Legs
  const legL = new THREE.Group();
  legL.name = 'Jetzilla_LegL';
  legL.position.set(-0.6, 1.94, 0);
  const legR = new THREE.Group();
  legR.name = 'Jetzilla_LegR';
  legR.position.set(0.6, 1.94, 0);

  [legL, legR].forEach((leg, idx) => {
    const sign = idx === 1 ? 1 : -1;
    const hip = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.36, 12), blackMechMat);
    hip.rotation.z = Math.PI / 2;
    leg.add(hip);

    const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.84, 0.56), greenArmorMat);
    thigh.position.set(0, -0.44, 0);
    leg.add(thigh);

    const knee = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.3, 0.65), blackMechMat);
    knee.position.set(0, -0.94, 0.05);
    leg.add(knee);

    const kneeTab = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.16, 0.22), orangeAccentMat);
    kneeTab.position.set(0, -0.94, 0.35);
    leg.add(kneeTab);

    const shin = new THREE.Mesh(new THREE.BoxGeometry(0.64, 1.04, 0.64), whiteArmorMat);
    shin.position.set(0, -1.52, 0);
    leg.add(shin);

    const shinStripe = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.94, 0.08), greenArmorMat);
    shinStripe.position.set(0, -1.52, 0.34);
    leg.add(shinStripe);

    const legFin = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.72, 0.38), darkGreenMat);
    legFin.position.set(sign * 0.36, -1.48, -0.06);
    leg.add(legFin);

    const ankleTrim = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.16, 0.68), orangeAccentMat);
    ankleTrim.position.set(0, -2.02, 0);
    leg.add(ankleTrim);

    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.28, 1.05), greenArmorMat);
    foot.position.set(0, -2.22, 0.18);
    leg.add(foot);

    const footWhiteToe = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.22, 0.45), whiteArmorMat);
    footWhiteToe.position.set(0, -2.22, 0.52);
    leg.add(footWhiteToe);

    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.08, 1.05), orangeAccentMat);
    sole.position.set(0, -2.38, 0.18);
    leg.add(sole);
  });

  robotLimbsGroup.add(legL);
  robotLimbsGroup.add(legR);

  // Toggle flight jet vs mecha robot mode
  if (forceRobot) {
    jzJetGroup.visible = false;
    robotGroup.visible = true;
  } else {
    jzJetGroup.visible = true;
    robotGroup.visible = false;
  }

  // Aura particles (Eternal Red/Orange plasma aura)
  const pCount = 38;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    const angle = (i / pCount) * Math.PI * 2;
    const r = 2.2 + Math.random() * 0.9;
    pPos[i * 3] = Math.cos(angle) * r;
    pPos[i * 3 + 1] = 0.5 + Math.random() * 3.5;
    pPos[i * 3 + 2] = Math.sin(angle) * r;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0xef4444,
    size: 0.28,
    transparent: true,
    opacity: 0.85,
  });
  const auraParticles = new THREE.Points(pGeo, pMat);
  mainGroup.add(auraParticles);

  return {
    mainGroup,
    jzJetGroup,
    robotGroup,
    gzTorso: torsoGroup,
    head,
    armL,
    armR,
    legL,
    legR,
    wingL,
    wingR,
    jetFlame,
    robotLimbsGroup,
    auraParticles,
  };
}

// ----------------------------------------------------
// 38. EL TORO PISTOLORO (Absolute - $250M/s, $1.1T)
// Matches reference image:
// - Red cowboy hat with curved golden bull horns and gold star badge
// - Dark cowboy duster/vest, red shirt, ammo bandolier, and red flowing cape
// - Brandishing a Western six-shooter revolver pistol in hand
// - Riding a noble chestnut horse with white mane, tail, socks, and ceremonial red & gold barding
// - Running gallop on conveyor belt; idle with breathing & steady aim on pedestal
// ----------------------------------------------------
export function buildElToroPistoloroModel(onPedestal: boolean = false): BrainrotModelNodes {
  const mainGroup = new THREE.Group();
  mainGroup.name = 'ElToroPistoloro_Main';

  // Materials
  const horseCoatMat = new THREE.MeshLambertMaterial({ color: 0x854d0e }); // Chestnut brown
  const horseDarkCoatMat = new THREE.MeshLambertMaterial({ color: 0x713f12 });
  const horseWhiteMat = new THREE.MeshLambertMaterial({ color: 0xf8fafc }); // Crisp white for blaze, mane, tail & socks
  const hoofMat = new THREE.MeshLambertMaterial({ color: 0x1e293b }); // Slate black hooves
  const horseMuzzleMat = new THREE.MeshLambertMaterial({ color: 0xa16207 });
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
  const eyeGlintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const bridleRedMat = new THREE.MeshLambertMaterial({ color: 0xdc2626 });
  const goldTrimMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.8, roughness: 0.2 });
  const leatherSaddleMat = new THREE.MeshLambertMaterial({ color: 0x292524 });
  const reinsMat = new THREE.MeshLambertMaterial({ color: 0x451a03 });

  const cowboyShirtMat = new THREE.MeshLambertMaterial({ color: 0xef4444 }); // Bright red
  const cowboyVestMat = new THREE.MeshLambertMaterial({ color: 0x18181b }); // Dark vest
  const cowboyPantsMat = new THREE.MeshLambertMaterial({ color: 0x27272a });
  const cowboyChapsMat = new THREE.MeshLambertMaterial({ color: 0x52525b });
  const cowboyBootsMat = new THREE.MeshLambertMaterial({ color: 0x3f3f46 });
  const spurMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.7, roughness: 0.3 });
  const cowboyHatMat = new THREE.MeshLambertMaterial({ color: 0xdc2626 }); // Crimson red hat
  const bullHornMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.7, roughness: 0.25 });
  const bandanaMat = new THREE.MeshLambertMaterial({ color: 0xb91c1c });
  const capeMat = new THREE.MeshLambertMaterial({ color: 0xdc2626, side: THREE.DoubleSide });
  const glowingEyesMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });

  const revolverSteelMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.2 });
  const revolverDarkMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6, roughness: 0.4 });
  const revolverGripMat = new THREE.MeshLambertMaterial({ color: 0x78350f });

  // 1. HORSE GROUP
  const horseGroup = new THREE.Group();
  horseGroup.name = 'Horse_Root';
  mainGroup.add(horseGroup);

  // Horse Torso / Barrel
  const horseBody = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.25, 2.3), horseCoatMat);
  horseBody.position.set(0, 1.45, 0);
  horseBody.castShadow = true;
  horseGroup.add(horseBody);

  // Muscular chest
  const horseChest = new THREE.Mesh(new THREE.BoxGeometry(1.22, 1.15, 0.9), horseCoatMat);
  horseChest.position.set(0, 1.55, 0.95);
  horseChest.rotation.x = -0.15;
  horseGroup.add(horseChest);

  // Rump / Hindquarters
  const horseRump = new THREE.Mesh(new THREE.BoxGeometry(1.22, 1.18, 0.9), horseCoatMat);
  horseRump.position.set(0, 1.5, -0.95);
  horseRump.rotation.x = 0.12;
  horseGroup.add(horseRump);

  // Red & Gold Ceremonial Saddle Blanket (Trappings)
  const saddleBlanket = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.9, 1.6), bridleRedMat);
  saddleBlanket.position.set(0, 1.48, 0.05);
  horseGroup.add(saddleBlanket);

  const blanketGoldBorder = new THREE.Mesh(new THREE.BoxGeometry(1.39, 0.14, 1.63), goldTrimMat);
  blanketGoldBorder.position.set(0, 1.05, 0.05);
  horseGroup.add(blanketGoldBorder);

  // Leather Saddle with Cantle and Pommel
  const saddle = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.35, 1.1), leatherSaddleMat);
  saddle.position.set(0, 2.15, 0);
  horseGroup.add(saddle);

  const saddlePommel = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.25, 0.25), goldTrimMat);
  saddlePommel.position.set(0, 2.38, 0.48);
  horseGroup.add(saddlePommel);

  const saddleCantle = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.28, 0.25), leatherSaddleMat);
  saddleCantle.position.set(0, 2.38, -0.45);
  horseGroup.add(saddleCantle);

  // Stirrups (Left & Right)
  [-0.68, 0.68].forEach((xSide) => {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.85, 0.12), leatherSaddleMat);
    strap.position.set(xSide, 1.7, 0.1);
    horseGroup.add(strap);

    const stirrup = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.18, 0.25), goldTrimMat);
    stirrup.position.set(xSide, 1.25, 0.1);
    horseGroup.add(stirrup);
  });

  // HORSE LEGS (4 Articulated Legs)
  const horseLegFL = new THREE.Group();
  horseLegFL.name = 'Horse_LegFL';
  horseLegFL.position.set(-0.45, 1.35, 0.85);

  const horseLegFR = new THREE.Group();
  horseLegFR.name = 'Horse_LegFR';
  horseLegFR.position.set(0.45, 1.35, 0.85);

  [horseLegFL, horseLegFR].forEach((leg) => {
    // Upper leg / Shoulder
    const upper = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.75, 0.45), horseCoatMat);
    upper.position.set(0, -0.32, 0);
    leg.add(upper);

    // Knee
    const knee = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.2, 0.38), horseDarkCoatMat);
    knee.position.set(0, -0.72, 0.03);
    leg.add(knee);

    // Lower leg with white sock
    const lower = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.55, 0.32), horseWhiteMat);
    lower.position.set(0, -1.05, 0);
    leg.add(lower);

    // Hoof
    const hoof = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.25, 0.42), hoofMat);
    hoof.position.set(0, -1.35, 0.05);
    leg.add(hoof);
  });

  const horseLegBL = new THREE.Group();
  horseLegBL.name = 'Horse_LegBL';
  horseLegBL.position.set(-0.45, 1.45, -0.85);

  const horseLegBR = new THREE.Group();
  horseLegBR.name = 'Horse_LegBR';
  horseLegBR.position.set(0.45, 1.45, -0.85);

  [horseLegBL, horseLegBR].forEach((leg) => {
    // Powerful muscular thigh / gaskin
    const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.85, 0.65), horseCoatMat);
    thigh.position.set(0, -0.35, -0.05);
    leg.add(thigh);

    // Hock joint
    const hock = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.25, 0.45), horseDarkCoatMat);
    hock.position.set(0, -0.8, -0.1);
    leg.add(hock);

    // Lower hind leg with white sock
    const lower = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.55, 0.32), horseWhiteMat);
    lower.position.set(0, -1.15, 0);
    leg.add(lower);

    // Hoof
    const hoof = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.25, 0.42), hoofMat);
    hoof.position.set(0, -1.45, 0.05);
    leg.add(hoof);
  });

  horseGroup.add(horseLegFL);
  horseGroup.add(horseLegFR);
  horseGroup.add(horseLegBL);
  horseGroup.add(horseLegBR);

  // HORSE HEAD & NECK
  const horseHead = new THREE.Group();
  horseHead.name = 'Horse_Head';
  horseHead.position.set(0, 1.75, 1.05);

  // Arched Neck
  const neck = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.25, 0.85), horseCoatMat);
  neck.position.set(0, 0.55, 0.25);
  neck.rotation.x = -0.55;
  horseHead.add(neck);

  // Flowing White Mane along neck crest
  const mane = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.35, 0.35), horseWhiteMat);
  mane.position.set(0, 0.72, 0.1);
  mane.rotation.x = -0.55;
  horseHead.add(mane);

  // Horse Head / Skull
  const skull = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.68, 0.95), horseCoatMat);
  skull.position.set(0, 1.2, 0.75);
  skull.rotation.x = 0.22;
  horseHead.add(skull);

  // White Blaze down the center of the forehead
  const blaze = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.55, 0.08), horseWhiteMat);
  blaze.position.set(0, 1.26, 1.2);
  blaze.rotation.x = 0.22;
  horseHead.add(blaze);

  // Muzzle & Mouth
  const muzzle = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.48, 0.65), horseMuzzleMat);
  muzzle.position.set(0, 0.95, 1.35);
  muzzle.rotation.x = 0.22;
  horseHead.add(muzzle);

  // Nostrils
  [-0.14, 0.14].forEach((xNos) => {
    const nos = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.08), eyeMat);
    nos.position.set(xNos, 0.92, 1.68);
    horseHead.add(nos);
  });

  // Eyes (Left & Right)
  [-0.34, 0.34].forEach((xEye) => {
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.16), eyeMat);
    eye.position.set(xEye, 1.32, 0.85);
    horseHead.add(eye);

    const glint = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.06, 0.06), eyeGlintMat);
    glint.position.set(xEye + (xEye > 0 ? 0.01 : -0.01), 1.35, 0.88);
    horseHead.add(glint);
  });

  // Alert Pointed Ears
  [-0.22, 0.22].forEach((xEar) => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.35, 4), horseCoatMat);
    ear.position.set(xEar, 1.68, 0.55);
    ear.rotation.x = -0.2;
    ear.rotation.z = xEar > 0 ? -0.15 : 0.15;
    horseHead.add(ear);
  });

  // Red & Gold Ceremonial Bridle & Halter
  const bridleNoseBand = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.1, 0.1), bridleRedMat);
  bridleNoseBand.position.set(0, 1.05, 1.35);
  horseHead.add(bridleNoseBand);

  const bridleCheekL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.48, 0.08), bridleRedMat);
  bridleCheekL.position.set(-0.32, 1.18, 0.95);
  horseHead.add(bridleCheekL);

  const bridleCheekR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.48, 0.08), bridleRedMat);
  bridleCheekR.position.set(0.32, 1.18, 0.95);
  horseHead.add(bridleCheekR);

  const bridleMedallion = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.06, 8), goldTrimMat);
  bridleMedallion.position.set(0, 1.45, 0.85);
  bridleMedallion.rotation.x = Math.PI / 2;
  horseHead.add(bridleMedallion);

  // Bit & Reins leading to cowboy's left hand
  const bit = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.65, 8), goldTrimMat);
  bit.position.set(0, 0.92, 1.3);
  bit.rotation.z = Math.PI / 2;
  horseHead.add(bit);

  horseGroup.add(horseHead);

  // Flowing White Tail
  const horseTail = new THREE.Group();
  horseTail.name = 'Horse_Tail';
  horseTail.position.set(0, 1.7, -1.35);

  const tailGeo = new THREE.BoxGeometry(0.28, 1.35, 0.35);
  const tailMesh = new THREE.Mesh(tailGeo, horseWhiteMat);
  tailMesh.position.set(0, -0.65, -0.15);
  tailMesh.rotation.x = 0.25;
  horseTail.add(tailMesh);

  const tailTip = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.85, 0.28), horseWhiteMat);
  tailTip.position.set(0, -1.35, -0.3);
  tailTip.rotation.x = 0.35;
  horseTail.add(tailTip);

  horseGroup.add(horseTail);

  // 2. COWBOY GROUP (Mounted atop horse)
  const cowboyGroup = new THREE.Group();
  cowboyGroup.name = 'Cowboy_Root';
  cowboyGroup.position.set(0, 2.15, -0.05);
  mainGroup.add(cowboyGroup);

  // Pelvis / Saddle contact
  const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.45, 0.65), cowboyPantsMat);
  pelvis.position.set(0, 0.3, 0);
  cowboyGroup.add(pelvis);

  // Legs hugging horse flanks
  [-0.48, 0.48].forEach((xLeg) => {
    const isRight = xLeg > 0;
    const sign = isRight ? 1 : -1;

    // Thigh
    const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.75, 0.52), cowboyPantsMat);
    thigh.position.set(xLeg, 0.05, 0.15);
    thigh.rotation.x = 0.45;
    thigh.rotation.z = sign * 0.18;
    cowboyGroup.add(thigh);

    // Leather Chaps plate
    const chaps = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.65, 0.12), cowboyChapsMat);
    chaps.position.set(xLeg + sign * 0.05, 0.05, 0.35);
    chaps.rotation.x = 0.45;
    chaps.rotation.z = sign * 0.18;
    cowboyGroup.add(chaps);

    // Shin / Lower leg going down to stirrup
    const shin = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.72, 0.36), cowboyBootsMat);
    shin.position.set(xLeg + sign * 0.12, -0.55, 0.15);
    shin.rotation.x = -0.15;
    cowboyGroup.add(shin);

    // Pointed Cowboy Boot
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.28, 0.62), cowboyBootsMat);
    boot.position.set(xLeg + sign * 0.14, -0.9, 0.28);
    cowboyGroup.add(boot);

    // Silver Spur on heel
    const spur = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.04, 6), spurMat);
    spur.position.set(xLeg + sign * 0.14, -0.9, -0.06);
    spur.rotation.x = Math.PI / 2;
    cowboyGroup.add(spur);
  });

  // Torso / Shirt & Vest
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.1, 0.65), cowboyShirtMat);
  torso.position.set(0, 1.05, 0);
  torso.castShadow = true;
  cowboyGroup.add(torso);

  // Dark Cowboy Vest / Duster over shirt
  const vestL = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.05, 0.68), cowboyVestMat);
  vestL.position.set(-0.35, 1.05, 0.02);
  cowboyGroup.add(vestL);

  const vestR = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.05, 0.68), cowboyVestMat);
  vestR.position.set(0.35, 1.05, 0.02);
  cowboyGroup.add(vestR);

  // Ammunition Bandolier across chest
  const bandolier = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.25, 0.72), leatherSaddleMat);
  bandolier.position.set(0, 1.08, 0.02);
  bandolier.rotation.z = 0.55;
  cowboyGroup.add(bandolier);

  // Gold Cartridge Shells on bandolier
  for (let b = 0; b < 5; b++) {
    const bullet = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.12, 6), goldTrimMat);
    bullet.position.set(-0.25 + b * 0.12, 0.8 + b * 0.14, 0.38);
    bullet.rotation.z = 0.55;
    cowboyGroup.add(bullet);
  }

  // Gunbelt with Golden Bull Buckle
  const gunbelt = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.18, 0.72), leatherSaddleMat);
  gunbelt.position.set(0, 0.55, 0);
  cowboyGroup.add(gunbelt);

  const bullBuckle = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.12), goldTrimMat);
  bullBuckle.position.set(0, 0.55, 0.38);
  cowboyGroup.add(bullBuckle);

  // Side Holster
  const holster = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.62, 0.32), leatherSaddleMat);
  holster.position.set(0.55, 0.35, 0.1);
  holster.rotation.z = -0.15;
  cowboyGroup.add(holster);

  // COWBOY HEAD & HAT
  const head = new THREE.Group();
  head.name = 'Cowboy_Head';
  head.position.set(0, 1.75, 0);
  cowboyGroup.add(head);

  // Red Neckerchief / Bandana
  const neckBandana = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.45, 4), bandanaMat);
  neckBandana.position.set(0, -0.08, 0.28);
  neckBandana.rotation.x = Math.PI;
  head.add(neckBandana);

  // Masked / Dark Cowboy Face
  const face = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.65, 0.65), cowboyVestMat);
  face.position.set(0, 0.22, 0);
  head.add(face);

  // Glowing Yellow Anime / Bandit Eyes
  [-0.16, 0.16].forEach((xEye) => {
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.08), glowingEyesMat);
    eye.position.set(xEye, 0.22, 0.34);
    eye.rotation.z = xEye > 0 ? -0.15 : 0.15;
    head.add(eye);
  });

  // CRIMSON RED COWBOY HAT (With Curved Brim & Bull Horns)
  const hatGroup = new THREE.Group();
  hatGroup.position.set(0, 0.52, 0);
  head.add(hatGroup);

  // Wide upturned brim
  const hatBrim = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.08, 1.65), cowboyHatMat);
  hatGroup.add(hatBrim);

  // Upturned side brim curves
  const brimL = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.22, 1.6), cowboyHatMat);
  brimL.position.set(-0.75, 0.1, 0);
  brimL.rotation.z = 0.5;
  hatGroup.add(brimL);

  const brimR = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.22, 1.6), cowboyHatMat);
  brimR.position.set(0.75, 0.1, 0);
  brimR.rotation.z = -0.5;
  hatGroup.add(brimR);

  // Hat Crown with pinched top
  const hatCrown = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.65, 0.95), cowboyHatMat);
  hatCrown.position.set(0, 0.35, 0);
  hatGroup.add(hatCrown);

  // Golden Hatband
  const hatBand = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.12, 0.98), goldTrimMat);
  hatBand.position.set(0, 0.1, 0);
  hatGroup.add(hatBand);

  // Golden Star / Sheriff Badge in front
  const starBadge = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.06), goldTrimMat);
  starBadge.position.set(0, 0.15, 0.5);
  hatGroup.add(starBadge);

  // TWO MAJESTIC GOLDEN BULL HORNS ("El Toro"!)
  [-0.48, 0.48].forEach((xHorn) => {
    const isRight = xHorn > 0;
    const sign = isRight ? 1 : -1;

    // Horn Base (Curving outward)
    const hornBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 0.55, 8), bullHornMat);
    hornBase.position.set(xHorn, 0.32, 0.1);
    hornBase.rotation.z = -sign * 0.95;
    hornBase.rotation.x = 0.25;
    hatGroup.add(hornBase);

    // Horn Curved Tip (Pointing upward and forward)
    const hornTip = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.65, 8), bullHornMat);
    hornTip.position.set(xHorn + sign * 0.42, 0.68, 0.22);
    hornTip.rotation.z = -sign * 0.25;
    hornTip.rotation.x = 0.45;
    hatGroup.add(hornTip);
  });

  // BILLOWING RED CAPE
  const capeGroup = new THREE.Group();
  capeGroup.name = 'Cowboy_Cape';
  capeGroup.position.set(0, 1.45, -0.35);

  const capeTop = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.85, 0.08), capeMat);
  capeTop.position.set(0, -0.38, 0);
  capeTop.rotation.x = 0.25;
  capeGroup.add(capeTop);

  const capeMid = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.95, 0.08), capeMat);
  capeMid.position.set(0, -1.05, -0.18);
  capeMid.rotation.x = 0.42;
  capeGroup.add(capeMid);

  const capeBottom = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.95, 0.08), capeMat);
  capeBottom.position.set(0, -1.68, -0.45);
  capeBottom.rotation.x = 0.6;
  capeGroup.add(capeBottom);

  cowboyGroup.add(capeGroup);

  // LEFT ARM (Holding Reins)
  const armL = new THREE.Group();
  armL.name = 'Cowboy_ArmL';
  armL.position.set(-0.58, 1.45, 0.08);

  const upperArmL = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.65, 0.3), cowboyVestMat);
  upperArmL.position.set(-0.08, -0.28, 0);
  armL.add(upperArmL);

  const forearmL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.65, 0.28), cowboyShirtMat);
  forearmL.position.set(-0.05, -0.65, 0.25);
  forearmL.rotation.x = -0.75;
  armL.add(forearmL);

  const gloveL = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.28, 0.3), leatherSaddleMat);
  gloveL.position.set(-0.05, -0.92, 0.45);
  armL.add(gloveL);

  cowboyGroup.add(armL);

  // RIGHT ARM & REVOLVER ("El Toro Pistoloro")
  const armR = new THREE.Group();
  armR.name = 'Cowboy_ArmR';
  armR.position.set(0.58, 1.45, 0.08);

  const upperArmR = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.65, 0.3), cowboyVestMat);
  upperArmR.position.set(0.08, -0.28, 0);
  armR.add(upperArmR);

  const forearmR = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.65, 0.28), cowboyShirtMat);
  forearmR.position.set(0.05, -0.65, 0.25);
  forearmR.rotation.x = -0.85;
  armR.add(forearmR);

  const gloveR = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.28, 0.3), leatherSaddleMat);
  gloveR.position.set(0.05, -0.92, 0.48);
  armR.add(gloveR);

  // Western Revolver / Six-Shooter
  const revolverGroup = new THREE.Group();
  revolverGroup.name = 'Western_Revolver';
  revolverGroup.position.set(0.05, -0.95, 0.65);
  revolverGroup.rotation.x = -0.15;

  // Walnut wood grip
  const grip = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.38, 0.16), revolverGripMat);
  grip.position.set(0, -0.12, -0.08);
  grip.rotation.x = -0.35;
  revolverGroup.add(grip);

  // Dark steel frame
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.26, 0.35), revolverDarkMat);
  frame.position.set(0, 0.05, 0.08);
  revolverGroup.add(frame);

  // Revolving Cylinder
  const cylinder = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.32, 10), revolverSteelMat);
  cylinder.position.set(0, 0.05, 0.12);
  cylinder.rotation.x = Math.PI / 2;
  revolverGroup.add(cylinder);

  // Fluted cylinder grooves
  for (let c = 0; c < 6; c++) {
    const groove = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.28, 0.04), revolverDarkMat);
    const ang = (c / 6) * Math.PI * 2;
    groove.position.set(Math.sin(ang) * 0.12, Math.cos(ang) * 0.12 + 0.05, 0.12);
    revolverGroup.add(groove);
  }

  // Long Silver Barrel
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.85, 12), revolverSteelMat);
  barrel.position.set(0, 0.08, 0.65);
  barrel.rotation.x = Math.PI / 2;
  revolverGroup.add(barrel);

  // Front Sight Blade
  const sight = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.08, 0.08), revolverDarkMat);
  sight.position.set(0, 0.18, 1.02);
  revolverGroup.add(sight);

  // Cocked Hammer
  const hammer = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 0.12), revolverSteelMat);
  hammer.position.set(0, 0.16, -0.12);
  hammer.rotation.x = -0.45;
  revolverGroup.add(hammer);

  armR.add(revolverGroup);
  cowboyGroup.add(armR);

  // Aim revolver forward heroically
  armR.rotation.x = -1.1;
  armR.rotation.y = -0.15;

  // Steady left arm holding reins
  armL.rotation.x = -0.75;
  armL.rotation.y = 0.12;

  // Absolute Tier Green Aura Particles
  const pCount = 36;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    const angle = (i / pCount) * Math.PI * 2;
    const r = 2.0 + Math.random() * 0.8;
    pPos[i * 3] = Math.cos(angle) * r;
    pPos[i * 3 + 1] = 0.4 + Math.random() * 3.6;
    pPos[i * 3 + 2] = Math.sin(angle) * r;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0x22c55e, // Vibrant Absolute Green
    size: 0.26,
    transparent: true,
    opacity: 0.85,
  });
  const auraParticles = new THREE.Points(pGeo, pMat);
  mainGroup.add(auraParticles);

  return {
    mainGroup,
    head,
    armL,
    armR,
    horseGroup,
    cowboyGroup,
    revolverGroup,
    horseLegFL,
    horseLegFR,
    horseLegBL,
    horseLegBR,
    horseHead,
    horseTail,
    capeGroup,
    auraParticles,
  };
}

// =========================================================================
// 41. STRAWBERRY ELEPHANT (Secret - $250M/s - $50B)
// Direct match with user reference image /public/assets/aistudio/image_59f21b9e.png:
// - Voxel Red Strawberry textured Elephant with yellow seed pips
// - Crown of lush green strawberry leaves and stem on top of head
// - Large fanned strawberry ears
// - Cute square pixel eyes with white glints
// - Pair of bright white curved ivory tusks
// - Long articulated trunk with nostrils at the snout
// - 4 Chunky elephant legs with white toenails
// - Little tail with leafy strawberry tip
// - Floating strawberry sparkle particles & strawberry badges
// =========================================================================

function createStrawberryTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // Vibrant rich strawberry crimson red
  ctx.fillStyle = '#e11d48';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle tonal texture variations
  for (let i = 0; i < 500; i++) {
    const rx = Math.random() * 256;
    const ry = Math.random() * 256;
    ctx.fillStyle = Math.random() > 0.5 ? '#be123c' : '#f43f5e';
    ctx.fillRect(rx, ry, 3, 3);
  }

  // Classic golden-yellow strawberry seeds with dark seed socket indentation
  for (let y = 10; y < 256; y += 22) {
    const rowOffset = ((y / 22) % 2) * 11;
    for (let x = 10; x < 256; x += 22) {
      const jx = x + rowOffset + (Math.random() - 0.5) * 3;
      const jy = y + (Math.random() - 0.5) * 3;

      // Dark socket ring
      ctx.fillStyle = '#881337';
      ctx.fillRect(jx - 1, jy - 2, 5, 7);

      // Bright yellow-gold seed core
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(jx, jy - 1, 3, 5);

      // Highlight fleck
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(jx + 1, jy, 1, 2);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.5, 2.5);
  tex.minFilter = THREE.LinearFilter;
  return tex;
}

export function buildStrawberryElephantModel(onPedestal: boolean = false): BrainrotModelNodes {
  const mainGroup = new THREE.Group();
  mainGroup.name = 'StrawberryElephant_Main';

  const berryTexture = createStrawberryTexture();

  // Materials
  const strawberryMat = new THREE.MeshLambertMaterial({
    map: berryTexture,
    color: 0xffffff,
  });
  const innerEarMat = new THREE.MeshLambertMaterial({ color: 0xf43f5e }); // Softer strawberry pink
  const greenLeafMat = new THREE.MeshLambertMaterial({ color: 0x65a30d }); // Fresh strawberry calyx green
  const darkStemMat = new THREE.MeshLambertMaterial({ color: 0x3f6212 });
  const ivoryTuskMat = new THREE.MeshLambertMaterial({ color: 0xf8fafc });
  const eyeBlackMat = new THREE.MeshBasicMaterial({ color: 0x09090b });
  const eyeWhiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const nostrilMat = new THREE.MeshBasicMaterial({ color: 0x4c0519 });
  const toenailMat = new THREE.MeshLambertMaterial({ color: 0xffffff });

  // 1. ELEPHANT TORSO
  const bodyGroup = new THREE.Group();
  bodyGroup.name = 'Elephant_Body';
  mainGroup.add(bodyGroup);

  // Big rounded voxel body
  const bodyMesh = new THREE.Mesh(new THREE.BoxGeometry(2.35, 2.15, 2.65), strawberryMat);
  bodyMesh.position.set(0, 2.35, 0);
  bodyMesh.castShadow = true;
  bodyGroup.add(bodyMesh);

  // Upper back rounded strawberry hump
  const backHump = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.45, 2.35), strawberryMat);
  backHump.position.set(0, 3.48, -0.05);
  bodyGroup.add(backHump);

  // 2. FOUR STOUT ELEPHANT LEGS WITH WHITE TOENAILS
  const buildElephantLeg = (xPos: number, zPos: number) => {
    const legRoot = new THREE.Group();
    legRoot.position.set(xPos, 1.35, zPos);

    // Leg pillar
    const legPillar = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.45, 0.76), strawberryMat);
    legPillar.position.set(0, -0.15, 0);
    legPillar.castShadow = true;
    legRoot.add(legPillar);

    // Flared elephant foot base
    const footBase = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.45, 0.92), strawberryMat);
    footBase.position.set(0, -0.92, 0.05);
    legRoot.add(footBase);

    // 3 White voxel toenails on front of foot
    [-0.24, 0, 0.24].forEach((tx) => {
      const nail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.12), toenailMat);
      nail.position.set(tx, -1.02, 0.52);
      legRoot.add(nail);
    });

    return legRoot;
  };

  const legFL = buildElephantLeg(-0.95, 0.95);
  const legFR = buildElephantLeg(0.95, 0.95);
  const legBL = buildElephantLeg(-0.95, -0.95);
  const legBR = buildElephantLeg(0.95, -0.95);

  bodyGroup.add(legFL);
  bodyGroup.add(legFR);
  bodyGroup.add(legBL);
  bodyGroup.add(legBR);

  // 3. ELEPHANT TAIL
  const tailGroup = new THREE.Group();
  tailGroup.position.set(0, 2.45, -1.35);

  const tailStem = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.85, 0.16), strawberryMat);
  tailStem.position.set(0, -0.38, -0.08);
  tailStem.rotation.x = 0.22;
  tailGroup.add(tailStem);

  // Green strawberry leaf tuft at tip of tail
  const tailTuft = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.35, 4), greenLeafMat);
  tailTuft.position.set(0, -0.85, -0.18);
  tailTuft.rotation.x = Math.PI;
  tailGroup.add(tailTuft);

  bodyGroup.add(tailGroup);

  // 4. ELEPHANT HEAD & STRAWBERRY LEAF CALYX CROWN
  const head = new THREE.Group();
  head.name = 'StrawberryElephant_Head';
  head.position.set(0, 3.25, 1.05);
  mainGroup.add(head);

  // Main cubic elephant skull
  const headBox = new THREE.Mesh(new THREE.BoxGeometry(1.95, 1.85, 1.65), strawberryMat);
  headBox.position.set(0, 0.45, 0.15);
  headBox.castShadow = true;
  head.add(headBox);

  // Upper forehead dome / strawberry cone crown
  const foreheadDome = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.55, 1.45), strawberryMat);
  foreheadDome.position.set(0, 1.45, 0.15);
  head.add(foreheadDome);

  const berryCap = new THREE.Mesh(new THREE.ConeGeometry(0.75, 0.65, 6), strawberryMat);
  berryCap.position.set(0, 1.85, 0.15);
  head.add(berryCap);

  // GREEN STRAWBERRY LEAF CALYX CROWN (Top of head)
  const leafCrown = new THREE.Group();
  leafCrown.position.set(0, 1.75, 0.15);

  // Central green strawberry stem
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.55, 8), darkStemMat);
  stem.position.set(0, 0.38, 0);
  stem.rotation.z = 0.18;
  leafCrown.add(stem);

  // 6 Broad strawberry leaf lobes fanning outwards in a star pattern
  for (let l = 0; l < 6; l++) {
    const angle = (l / 6) * Math.PI * 2;
    const leaf = new THREE.Group();
    leaf.rotation.y = angle;

    const leafMesh = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.08, 1.05), greenLeafMat);
    leafMesh.position.set(0, 0, 0.55);
    leafMesh.rotation.x = 0.22;
    leaf.add(leafMesh);

    // Serrated leaf edge tip
    const leafTip = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.45, 3), greenLeafMat);
    leafTip.position.set(0, -0.05, 1.15);
    leafTip.rotation.x = -Math.PI / 2.3;
    leaf.add(leafTip);

    leafCrown.add(leaf);
  }
  head.add(leafCrown);

  // CUTE PIXEL EYES (Matching image: square black eyes with specular white pixel reflection)
  [-0.52, 0.52].forEach((xEye) => {
    // Black square pupil
    const eyePupil = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.08), eyeBlackMat);
    eyePupil.position.set(xEye, 0.58, 1.0);
    head.add(eyePupil);

    // White specular gleam in top-outer corner
    const gleam = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.09), eyeWhiteMat);
    gleam.position.set(xEye > 0 ? xEye + 0.05 : xEye - 0.05, 0.63, 1.0);
    head.add(gleam);
  });

  // CURVED WHITE IVORY TUSKS (Sides of trunk, curving outward and forward)
  [-0.62, 0.62].forEach((xTusk) => {
    const isRight = xTusk > 0;
    const tuskGroup = new THREE.Group();
    tuskGroup.position.set(xTusk, -0.05, 0.85);

    // Base segment
    const tuskBase = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.55), ivoryTuskMat);
    tuskBase.position.set(0, 0, 0.22);
    tuskBase.rotation.x = 0.45;
    tuskBase.rotation.y = isRight ? 0.22 : -0.22;
    tuskGroup.add(tuskBase);

    // Upward-curving tip
    const tuskTip = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.65, 4), ivoryTuskMat);
    tuskTip.position.set(isRight ? 0.1 : -0.1, 0.28, 0.52);
    tuskTip.rotation.x = -0.45;
    tuskTip.rotation.z = isRight ? -0.28 : 0.28;
    tuskGroup.add(tuskTip);

    head.add(tuskGroup);
  });

  // LARGE ELEPHANT EARS (Flapping strawberry ears with pink inner lining)
  const earL = new THREE.Group();
  earL.name = 'StrawberryElephant_EarL';
  earL.position.set(-1.0, 0.55, 0.15);

  const earMeshL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.65, 1.25), strawberryMat);
  earMeshL.position.set(-0.55, 0, 0);
  earMeshL.rotation.y = 0.22;
  earL.add(earMeshL);

  const innerEarL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.35, 0.95), innerEarMat);
  innerEarL.position.set(-0.58, 0, 0.05);
  innerEarL.rotation.y = 0.22;
  earL.add(innerEarL);
  head.add(earL);

  const earR = new THREE.Group();
  earR.name = 'StrawberryElephant_EarR';
  earR.position.set(1.0, 0.55, 0.15);

  const earMeshR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.65, 1.25), strawberryMat);
  earMeshR.position.set(0.55, 0, 0);
  earMeshR.rotation.y = -0.22;
  earR.add(earMeshR);

  const innerEarR = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.35, 0.95), innerEarMat);
  innerEarR.position.set(0.58, 0, 0.05);
  innerEarR.rotation.y = -0.22;
  earR.add(innerEarR);
  head.add(earR);

  // LONG ARTICULATED ELEPHANT TRUNK (Cascading down with nostrils at snout)
  const trunk = new THREE.Group();
  trunk.name = 'StrawberryElephant_Trunk';
  trunk.position.set(0, 0.35, 0.98);

  // Segment 1 (Root)
  const tr1 = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.65, 0.65), strawberryMat);
  tr1.position.set(0, -0.25, 0);
  trunk.add(tr1);

  // Segment 2 (Mid)
  const tr2 = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.75, 0.58), strawberryMat);
  tr2.position.set(0, -0.85, 0.06);
  tr2.rotation.x = -0.15;
  trunk.add(tr2);

  // Segment 3 (Lower)
  const tr3 = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.75, 0.52), strawberryMat);
  tr3.position.set(0, -1.45, 0.22);
  tr3.rotation.x = -0.32;
  trunk.add(tr3);

  // Segment 4 (Snout tip curving forward with 2 nostrils)
  const trSnout = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.42, 0.48), strawberryMat);
  trSnout.position.set(0, -1.95, 0.52);
  trunk.add(trSnout);

  // Dual Black Nostril Slots
  [-0.14, 0.14].forEach((xNos) => {
    const nostril = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 0.08), nostrilMat);
    nostril.position.set(xNos, -1.95, 0.77);
    trunk.add(nostril);
  });

  head.add(trunk);

  // 5. STRAWBERRY SPARKLE AURA PARTICLES (Floating strawberry seeds, sparkles, and leaves)
  const pCount = 38;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    const angle = (i / pCount) * Math.PI * 2;
    const r = 2.1 + Math.random() * 0.9;
    pPos[i * 3] = Math.cos(angle) * r;
    pPos[i * 3 + 1] = 0.5 + Math.random() * 3.8;
    pPos[i * 3 + 2] = Math.sin(angle) * r;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0xf43f5e, // Strawberry Pink-Red
    size: 0.32,
    transparent: true,
    opacity: 0.88,
  });
  const auraParticles = new THREE.Points(pGeo, pMat);
  mainGroup.add(auraParticles);

  // Floating strawberry gem icons around the elephant
  for (let b = 0; b < 3; b++) {
    const angle = (b / 3) * Math.PI * 2;
    const miniBerry = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24), innerEarMat);
    miniBerry.position.set(Math.cos(angle) * 2.2, 2.5 + b * 0.6, Math.sin(angle) * 2.2);
    mainGroup.add(miniBerry);
  }

  return {
    mainGroup,
    head,
    trunk,
    earL,
    earR,
    legFL,
    legFR,
    legBL,
    legBR,
    tailFin: tailGroup,
    leafCrown,
    auraParticles,
  };
}

// =========================================================================
// 42. LA GRANDE COMBINACION (Secret - $2.5M/s)
// 100% Faithful 1:1 Recreation of user's uploaded image /public/assets/aistudio/image_74a2a3e0.png:
//  - Right Side (Viewer Right): Orange-amber waffle/cracker man with square eyes, eyebrows, nose,
//    5 orange crab/centipede ribs, green shorts, skinny waffle leg, brown sandal & paddle waffle arm.
//  - Above Waffle Head: Dark-green top bar with white piano keyboard / accordion teeth mouth.
//  - Floating at Top: Silver-gray alarm clock with top handle and hands at 3 o'clock!
//  - Center: Black vertical ribbed column & upside-down brown mole/elephant draped on top.
//  - Left Side (Viewer Left): Horizontal Blue Shark emerging with white belly, gills, open pink mouth,
//    plus green ribbed block with 4 orange crab legs sticking out behind it.
//  - Left Leg (Viewer Left): Blue voxel leg with blue and white sneaker shoe.
// =========================================================================
export function buildLaGrandeCombinacionModel(_isBase: boolean = false): BrainrotModelNodes {
  const mainGroup = new THREE.Group();

  // Materials directly sampled from user's image:
  const waffleMat = new THREE.MeshLambertMaterial({ color: 0xd97706 });        // Warm waffle/cracker orange-amber
  const waffleDarkMat = new THREE.MeshLambertMaterial({ color: 0xb45309 });    // Waffle grid bevel/shadow
  const waffleSkinMat = new THREE.MeshLambertMaterial({ color: 0xf59e0b });    // Lighter waffle relief stud
  const brownSandalMat = new THREE.MeshLambertMaterial({ color: 0x78350f });   // Brown blocky sandal on right foot
  const greenShortsMat = new THREE.MeshLambertMaterial({ color: 0x22c55e });   // Green shorts on waffle man
  const crabOrangeMat = new THREE.MeshLambertMaterial({ color: 0xea580c });    // Orange-red crab/centipede rib legs
  const blackColumnMat = new THREE.MeshLambertMaterial({ color: 0x18181b });   // Vertical black center ribbed block
  const sharkBlueMat = new THREE.MeshLambertMaterial({ color: 0x3b82f6 });     // Blue shark skin & blue left leg
  const sharkLightBlueMat = new THREE.MeshLambertMaterial({ color: 0x60a5fa });
  const pureWhiteMat = new THREE.MeshLambertMaterial({ color: 0xf8fafc });     // Shark belly, teeth, clock face, eye sclera
  const darkBlackMat = new THREE.MeshBasicMaterial({ color: 0x09090b });       // Pupils, gills, clock hands, shoe laces
  const pinkMouthMat = new THREE.MeshLambertMaterial({ color: 0xf43f5e });     // Open shark mouth interior
  const darkGreenPianoMat = new THREE.MeshLambertMaterial({ color: 0x14532d });// Dark green top bar on piano keys
  const moleBrownMat = new THREE.MeshLambertMaterial({ color: 0x854d0e });     // Upside-down brown mole on top
  const clockGrayMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.6, roughness: 0.4 }); // Alarm clock
  const sneakerBlueMat = new THREE.MeshLambertMaterial({ color: 0x0284c7 });   // Left sneaker body

  // -----------------------------------------------------------------------
  // 1. LEFT LEG (Viewer Left: Blue Voxel Leg + Blue Sneaker)
  // -----------------------------------------------------------------------
  const legFL = new THREE.Group();
  legFL.position.set(-0.35, 1.35, 0);

  // Blue voxel leg
  const blueLegMesh = new THREE.Mesh(new THREE.BoxGeometry(0.38, 1.25, 0.38), sharkBlueMat);
  blueLegMesh.position.set(0, -0.45, 0);
  blueLegMesh.castShadow = true;
  legFL.add(blueLegMesh);

  // Blue leg square relief studs
  for (let s = 0; s < 4; s++) {
    const stud = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.05), sharkLightBlueMat);
    stud.position.set(-0.08 + (s % 2) * 0.16, -0.2 - s * 0.22, 0.2);
    legFL.add(stud);
  }

  // Blue Sneaker with thick white sole & black laces
  const sneakerGroup = new THREE.Group();
  sneakerGroup.position.set(0, -1.15, 0.08);

  const whiteSole = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.18, 0.78), pureWhiteMat);
  whiteSole.position.set(0, -0.09, 0.05);
  sneakerGroup.add(whiteSole);

  const blueShoeBody = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.35, 0.68), sneakerBlueMat);
  blueShoeBody.position.set(0, 0.15, 0.02);
  sneakerGroup.add(blueShoeBody);

  const blackLaces = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 0.28), darkBlackMat);
  blackLaces.position.set(0, 0.33, 0.08);
  sneakerGroup.add(blackLaces);
  legFL.add(sneakerGroup);

  mainGroup.add(legFL);

  // -----------------------------------------------------------------------
  // 2. RIGHT LEG (Viewer Right: Skinny Waffle Leg + Brown Sandal + Green Shorts)
  // -----------------------------------------------------------------------
  const legFR = new THREE.Group();
  legFR.position.set(0.42, 1.35, 0);

  // Green shorts cuff
  const shortsCuff = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.24, 0.42), greenShortsMat);
  shortsCuff.position.set(0, -0.05, 0);
  legFR.add(shortsCuff);

  // Skinny waffle leg
  const waffleLegMesh = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.15, 0.28), waffleMat);
  waffleLegMesh.position.set(0, -0.55, 0);
  waffleLegMesh.castShadow = true;
  legFR.add(waffleLegMesh);

  // Waffle relief studs on leg
  for (let s = 0; s < 4; s++) {
    const stud = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.04), waffleSkinMat);
    stud.position.set(0, -0.22 - s * 0.22, 0.15);
    legFR.add(stud);
  }

  // Brown blocky sandal / shoe
  const sandal = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.22, 0.62), brownSandalMat);
  sandal.position.set(0, -1.18, 0.06);
  legFR.add(sandal);

  const strap = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.1, 0.16), darkBlackMat);
  strap.position.set(0, -1.06, 0.02);
  legFR.add(strap);

  mainGroup.add(legFR);

  // -----------------------------------------------------------------------
  // 3. TORSO & WAIST (Vertical Black Column & Waffle Man Torso & Shorts)
  // -----------------------------------------------------------------------
  const torsoGroup = new THREE.Group();
  torsoGroup.position.set(0, 1.85, 0);

  // Vertical Black Studded Column (Center & Left)
  const blackColumn = new THREE.Mesh(new THREE.BoxGeometry(0.72, 1.85, 0.65), blackColumnMat);
  blackColumn.position.set(-0.08, 0.52, 0);
  blackColumn.castShadow = true;
  torsoGroup.add(blackColumn);

  // Square relief studs on black column
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 2; c++) {
      const stud = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.04), blackColumnMat);
      stud.position.set(-0.25 + c * 0.24, 0.05 + r * 0.26, 0.34);
      torsoGroup.add(stud);
    }
  }

  // Waffle Man Lower Torso with Green Shorts
  const greenShorts = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.45, 0.62), greenShortsMat);
  greenShorts.position.set(0.42, -0.15, 0);
  torsoGroup.add(greenShorts);

  // Waffle Man Main Rectangular Body Column (Viewer Right)
  const waffleBody = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.75, 0.62), waffleMat);
  waffleBody.position.set(0.42, 0.85, 0);
  waffleBody.castShadow = true;
  torsoGroup.add(waffleBody);

  // Indented waffle grid studs on front of waffle body
  for (let r = 0; r < 6; r++) {
    for (let c = 0; c < 3; c++) {
      const stud = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.03), waffleSkinMat);
      stud.position.set(0.24 + c * 0.18, 0.18 + r * 0.26, 0.32);
      torsoGroup.add(stud);
    }
  }

  // 5 Curved Orange-Red Crab / Centipede Rib Legs on left flank of waffle man (Facing Viewer Left)
  for (let rib = 0; rib < 5; rib++) {
    const legSeg1 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.08), crabOrangeMat);
    legSeg1.position.set(0.08, 0.15 + rib * 0.24, 0.28);
    legSeg1.rotation.z = -0.35;
    torsoGroup.add(legSeg1);

    const legSeg2 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.07, 0.07), crabOrangeMat);
    legSeg2.position.set(-0.02, 0.09 + rib * 0.24, 0.3);
    legSeg2.rotation.z = 0.55;
    torsoGroup.add(legSeg2);
  }

  // -----------------------------------------------------------------------
  // 4. RIGHT ARM (Waffle Arm bending at 90° with open paddle hand)
  // -----------------------------------------------------------------------
  const armR = new THREE.Group();
  armR.position.set(0.78, 1.25, 0);

  // Upper waffle arm
  const upperArm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.65, 0.18), waffleMat);
  upperArm.position.set(0.08, -0.25, 0);
  upperArm.rotation.z = -0.35;
  armR.add(upperArm);

  // Forearm bending forward/down
  const foreArm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.55, 0.16), waffleMat);
  foreArm.position.set(0.22, -0.65, 0.15);
  foreArm.rotation.x = -0.65;
  armR.add(foreArm);

  // Open flat waffle paddle hand
  const waffleHand = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.12, 0.28), waffleMat);
  waffleHand.position.set(0.25, -0.85, 0.35);
  waffleHand.rotation.y = -0.25;
  armR.add(waffleHand);

  torsoGroup.add(armR);

  // -----------------------------------------------------------------------
  // 5. LEFT ARM / HORIZONTAL BLUE SHARK HEAD & BODY (Viewer Left)
  // -----------------------------------------------------------------------
  const armL = new THREE.Group();
  armL.position.set(-0.45, 0.72, 0);

  // Green ribbed block behind shark
  const greenCactusBlock = new THREE.Mesh(new THREE.BoxGeometry(0.48, 1.15, 0.55), new THREE.MeshLambertMaterial({ color: 0x16a34a }));
  greenCactusBlock.position.set(-0.25, 0.65, -0.1);
  armL.add(greenCactusBlock);

  // 4 Curved orange crab legs sticking out behind green block
  for (let cl = 0; cl < 4; cl++) {
    const claw = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.09, 0.09), crabOrangeMat);
    claw.position.set(-0.55, 0.35 + cl * 0.24, -0.2);
    claw.rotation.z = 0.55;
    armL.add(claw);

    const clawTip = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.08, 0.08), crabOrangeMat);
    clawTip.position.set(-0.75, 0.48 + cl * 0.24, -0.2);
    clawTip.rotation.z = -0.4;
    armL.add(clawTip);
  }

  // Full Horizontal Blue Shark Body emerging forward-left
  const sharkGroup = new THREE.Group();
  sharkGroup.position.set(-0.45, 0, 0.1);

  // Blue upper shark snout & body
  const sharkUpper = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.48, 0.68), sharkBlueMat);
  sharkUpper.position.set(-0.75, 0.12, 0);
  sharkUpper.castShadow = true;
  sharkGroup.add(sharkUpper);

  // Shark tapered nose tip
  const sharkNose = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.32, 0.58), sharkBlueMat);
  sharkNose.position.set(-1.65, 0.08, 0);
  sharkGroup.add(sharkNose);

  // White lower jaw and white underbelly
  const sharkBelly = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.24, 0.64), pureWhiteMat);
  sharkBelly.position.set(-0.75, -0.16, 0);
  sharkGroup.add(sharkBelly);

  const sharkLowerJaw = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.18, 0.52), pureWhiteMat);
  sharkLowerJaw.position.set(-1.62, -0.12, 0);
  sharkGroup.add(sharkLowerJaw);

  // Open mouth pink interior / tongue
  const pinkMouth = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.08, 0.55), pinkMouthMat);
  pinkMouth.position.set(-1.35, -0.03, 0);
  sharkGroup.add(pinkMouth);

  // Shark square black eye on front side
  const sharkEye = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 0.1), darkBlackMat);
  sharkEye.position.set(-1.45, 0.18, 0.34);
  sharkGroup.add(sharkEye);

  // 3 Vertical black gill slits on the side
  for (let g = 0; g < 3; g++) {
    const gill = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.28, 0.03), darkBlackMat);
    gill.position.set(-0.85 + g * 0.14, 0.12, 0.35);
    sharkGroup.add(gill);
  }

  // Dorsal fin on top of shark
  const dorsalFin = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.55, 4), sharkBlueMat);
  dorsalFin.position.set(-0.55, 0.55, 0);
  dorsalFin.rotation.z = 0.3;
  sharkGroup.add(dorsalFin);

  // Side pectoral fin
  const pectFin = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.08, 0.35), sharkBlueMat);
  pectFin.position.set(-0.65, -0.05, 0.45);
  pectFin.rotation.y = -0.35;
  sharkGroup.add(pectFin);

  armL.add(sharkGroup);
  torsoGroup.add(armL);

  // -----------------------------------------------------------------------
  // 6. HEAD GROUP (Waffle Face + Piano Mouth + Upside-Down Mole + Floating Clock)
  // -----------------------------------------------------------------------
  const head = new THREE.Group();
  head.position.set(0, 1.85, 0);

  // Waffle Man Cartoon Face (Upper portion of waffle body)
  const waffleHeadGroup = new THREE.Group();
  waffleHeadGroup.position.set(0.42, 0, 0);

  // Square white eyes with black square pupils
  [-0.14, 0.14].forEach((xEye) => {
    const sclera = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.05), pureWhiteMat);
    sclera.position.set(xEye, 0.18, 0.33);
    waffleHeadGroup.add(sclera);

    const pupil = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.06), darkBlackMat);
    pupil.position.set(xEye, 0.18, 0.34);
    waffleHeadGroup.add(pupil);

    // Brown eyebrows
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 0.04), waffleDarkMat);
    brow.position.set(xEye, 0.3, 0.33);
    waffleHeadGroup.add(brow);
  });

  // Waffle protruding nose
  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.18, 0.09), waffleDarkMat);
  nose.position.set(0, 0.06, 0.35);
  waffleHeadGroup.add(nose);

  // Calm mouth seam
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 0.04), waffleDarkMat);
  mouth.position.set(0, -0.08, 0.33);
  waffleHeadGroup.add(mouth);

  head.add(waffleHeadGroup);

  // Piano / Accordion Mouth Block directly above waffle head
  const pianoGroup = new THREE.Group();
  pianoGroup.position.set(0.42, 0.65, 0);

  const darkGreenBar = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.16, 0.62), darkGreenPianoMat);
  darkGreenBar.position.set(0, 0.22, 0);
  pianoGroup.add(darkGreenBar);

  const whiteKeys = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.42, 0.58), pureWhiteMat);
  whiteKeys.position.set(0, -0.05, 0);
  pianoGroup.add(whiteKeys);

  // Black slats between piano teeth keys
  for (let k = 0; k < 5; k++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.4, 0.04), darkBlackMat);
    slat.position.set(-0.24 + k * 0.12, -0.05, 0.3);
    pianoGroup.add(slat);
  }
  head.add(pianoGroup);

  // Upside-Down Brown Mole draped atop the center/left
  const moleGroup = new THREE.Group();
  moleGroup.position.set(-0.15, 0.45, 0.08);

  const moleBody = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.75, 0.55), moleBrownMat);
  moleGroup.add(moleBody);

  // Hanging snout pointing down
  const moleSnout = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.55, 0.25), moleBrownMat);
  moleSnout.position.set(-0.02, -0.45, 0.18);
  moleGroup.add(moleSnout);

  // Nostril dots on hanging snout
  [-0.05, 0.05].forEach((xNos) => {
    const nostril = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.04), darkBlackMat);
    nostril.position.set(xNos, -0.68, 0.31);
    moleGroup.add(nostril);
  });

  // White hanging claws/tusks
  [-0.24, 0.24].forEach((xClaw) => {
    const claw = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.32, 0.1), pureWhiteMat);
    claw.position.set(xClaw, -0.35, 0.2);
    moleGroup.add(claw);
  });

  head.add(moleGroup);

  // -----------------------------------------------------------------------
  // FLOATING ALARM CLOCK (AT THE VERY TOP)
  // -----------------------------------------------------------------------
  const clockGroup = new THREE.Group();
  clockGroup.position.set(0.12, 1.45, 0);

  // Clock frame body
  const clockFrame = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.68, 0.22), clockGrayMat);
  clockGroup.add(clockFrame);

  // Top handle loop
  const topHandle = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.04, 6, 12, Math.PI), clockGrayMat);
  topHandle.position.set(0, 0.38, 0);
  clockGroup.add(topHandle);

  // Bottom stand peg feet
  [-0.24, 0.24].forEach((xFoot) => {
    const footPeg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 0.08), clockGrayMat);
    footPeg.position.set(xFoot, -0.38, 0);
    footPeg.rotation.z = (xFoot > 0 ? -1 : 1) * 0.25;
    clockGroup.add(footPeg);
  });

  // White dial face
  const clockFace = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.52), pureWhiteMat);
  clockFace.position.set(0, 0, 0.115);
  clockGroup.add(clockFace);

  // Black hour hand pointing to 3:00
  const hourHand = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.02), darkBlackMat);
  hourHand.position.set(0.07, 0, 0.125);
  clockGroup.add(hourHand);

  // Black minute hand pointing to 12:00
  const minHand = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.18, 0.02), darkBlackMat);
  minHand.position.set(0, 0.09, 0.125);
  clockGroup.add(minHand);

  // Center pin
  const centerPin = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.03), darkBlackMat);
  centerPin.position.set(0, 0, 0.13);
  clockGroup.add(centerPin);

  // 4 Black square tick marks on 12, 3, 6, 9
  const tick12 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.05, 0.01), darkBlackMat);
  tick12.position.set(0, 0.21, 0.12);
  clockGroup.add(tick12);
  const tick6 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.05, 0.01), darkBlackMat);
  tick6.position.set(0, -0.21, 0.12);
  clockGroup.add(tick6);
  const tick3 = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 0.01), darkBlackMat);
  tick3.position.set(0.21, 0, 0.12);
  clockGroup.add(tick3);
  const tick9 = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 0.01), darkBlackMat);
  tick9.position.set(-0.21, 0, 0.12);
  clockGroup.add(tick9);

  head.add(clockGroup);
  torsoGroup.add(head);

  mainGroup.add(torsoGroup);

  // -----------------------------------------------------------------------
  // 7. SECRET ENERGY AURA PARTICLES
  // -----------------------------------------------------------------------
  const pCount = 32;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    const angle = (i / pCount) * Math.PI * 2;
    const r = 1.8 + Math.random() * 0.7;
    pPos[i * 3] = Math.cos(angle) * r;
    pPos[i * 3 + 1] = 0.5 + Math.random() * 3.6;
    pPos[i * 3 + 2] = Math.sin(angle) * r;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0x9333ea, // Secret Purple
    size: 0.28,
    transparent: true,
    opacity: 0.85,
  });
  const auraParticles = new THREE.Points(pGeo, pMat);
  mainGroup.add(auraParticles);

  return {
    mainGroup,
    head,
    armL, // Shark head and body
    armR, // Waffle arm
    legFL, // Blue sneaker leg
    legFR, // Waffle sandal leg
    auraParticles,
  };
}

// ====================================================
// 41. IL CHANCLE DI MAMA (Brainrot God - 1M/s)
// A mom's flip-flop (chancla) with big cartoon eyes 👀 (like agarrini la palinni)
// Animated hopping with bouncy gravity physics!
// ====================================================
export function buildIlChancleDiMamaModel(): BrainrotModelNodes {
  const mainGroup = new THREE.Group();

  // Color materials
  const bottomSoleMat = new THREE.MeshLambertMaterial({ color: 0x9d174d }); // Deep magenta rubber tread
  const midsoleMat = new THREE.MeshLambertMaterial({ color: 0xffffff });   // Clean white foam layer
  const footbedMat = new THREE.MeshLambertMaterial({ color: 0xf43f5e });   // Bright hot pink footbed
  const strapMat = new THREE.MeshLambertMaterial({ color: 0x06b6d4 });     // Vibrant cyan/teal V-strap
  const strapGoldMat = new THREE.MeshLambertMaterial({ color: 0xfacc15 }); // Gold strap accent plug
  const eyeWhiteMat = new THREE.MeshLambertMaterial({ color: 0xffffff });  // Cartoon eye white
  const pupilMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });       // Deep black pupil
  const shineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });       // Glossy eye shine reflection
  const browMat = new THREE.MeshLambertMaterial({ color: 0x78350f });       // Mom cartoon eyebrows

  const chanclaGroup = new THREE.Group();
  chanclaGroup.position.set(0, 0.45, 0);

  // 1. Layered Sole (Heel at -Z, Toes at +Z)
  // Length ~ 3.4, Width ~ 1.8 at ball, 1.4 at heel
  const heelSole = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.22, 16), bottomSoleMat);
  heelSole.position.set(0, 0, -0.75);
  chanclaGroup.add(heelSole);

  const ballSole = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 0.22, 16), bottomSoleMat);
  ballSole.position.set(0, 0, 0.65);
  chanclaGroup.add(ballSole);

  const midSole = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.22, 1.4), bottomSoleMat);
  midSole.position.set(0, 0, -0.05);
  chanclaGroup.add(midSole);

  // Midsole White Layer
  const heelWhite = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.74, 0.16, 16), midsoleMat);
  heelWhite.position.set(0, 0.19, -0.75);
  chanclaGroup.add(heelWhite);

  const ballWhite = new THREE.Mesh(new THREE.CylinderGeometry(0.94, 0.94, 0.16, 16), midsoleMat);
  ballWhite.position.set(0, 0.19, 0.65);
  chanclaGroup.add(ballWhite);

  const midWhite = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.16, 1.4), midsoleMat);
  midWhite.position.set(0, 0.19, -0.05);
  chanclaGroup.add(midWhite);

  // Top Footbed Pink Layer with ergonomic curve
  const heelTop = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.18, 16), footbedMat);
  heelTop.position.set(0, 0.36, -0.75);
  chanclaGroup.add(heelTop);

  const ballTop = new THREE.Mesh(new THREE.CylinderGeometry(0.96, 0.96, 0.18, 16), footbedMat);
  ballTop.position.set(0, 0.36, 0.65);
  chanclaGroup.add(ballTop);

  const midTop = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.18, 1.4), footbedMat);
  midTop.position.set(0, 0.36, -0.05);
  chanclaGroup.add(midTop);

  // Arch and heel cushion curve
  const heelCushion = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.72, 0.1, 16), footbedMat);
  heelCushion.position.set(0, 0.46, -0.8);
  chanclaGroup.add(heelCushion);

  // 2. V-Straps (Arched thongs from sides to toe post)
  // Left strap
  const strapL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 1.6), strapMat);
  strapL.position.set(-0.45, 0.75, 0.45);
  strapL.rotation.set(-0.25, 0.35, 0.32);
  chanclaGroup.add(strapL);

  // Right strap
  const strapR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 1.6), strapMat);
  strapR.position.set(0.45, 0.75, 0.45);
  strapR.rotation.set(-0.25, -0.35, -0.32);
  chanclaGroup.add(strapR);

  // Center toe post plug
  const toePlug = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.65, 12), strapGoldMat);
  toePlug.position.set(0, 0.65, 1.15);
  chanclaGroup.add(toePlug);

  // 3. Big Cartoon Eyes 👀 (Eyes group with pupils and eyebrows)
  const eyesGroup = new THREE.Group();
  eyesGroup.position.set(0, 1.15, 0.85);

  // Left Eyeball
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 16), eyeWhiteMat);
  eyeL.position.set(-0.38, 0, 0);
  eyeL.scale.set(1.0, 1.15, 0.95);
  eyesGroup.add(eyeL);

  // Left Pupil
  const pupilL = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 14), pupilMat);
  pupilL.position.set(-0.36, 0.05, 0.32);
  pupilL.scale.set(1.0, 1.1, 0.35);
  eyesGroup.add(pupilL);

  // Left Shine highlight
  const shineL1 = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), shineMat);
  shineL1.position.set(-0.32, 0.14, 0.41);
  eyesGroup.add(shineL1);

  const shineL2 = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 6), shineMat);
  shineL2.position.set(-0.41, -0.02, 0.41);
  eyesGroup.add(shineL2);

  // Left Eyebrow
  const browL = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.08, 0.12), browMat);
  browL.position.set(-0.38, 0.52, 0.1);
  browL.rotation.z = -0.15;
  eyesGroup.add(browL);

  // Right Eyeball
  const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 16), eyeWhiteMat);
  eyeR.position.set(0.38, 0, 0);
  eyeR.scale.set(1.0, 1.15, 0.95);
  eyesGroup.add(eyeR);

  // Right Pupil
  const pupilR = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 14), pupilMat);
  pupilR.position.set(0.36, 0.05, 0.32);
  pupilR.scale.set(1.0, 1.1, 0.35);
  eyesGroup.add(pupilR);

  // Right Shine highlight
  const shineR1 = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), shineMat);
  shineR1.position.set(0.40, 0.14, 0.41);
  eyesGroup.add(shineR1);

  const shineR2 = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 6), shineMat);
  shineR2.position.set(0.31, -0.02, 0.41);
  eyesGroup.add(shineR2);

  // Right Eyebrow
  const browR = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.08, 0.12), browMat);
  browR.position.set(0.38, 0.52, 0.1);
  browR.rotation.z = 0.15;
  eyesGroup.add(browR);

  chanclaGroup.add(eyesGroup);
  mainGroup.add(chanclaGroup);

  // 4. Golden God Floating Sparkles Aura
  const pCount = 28;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    const angle = (i / pCount) * Math.PI * 2;
    const r = 1.2 + Math.random() * 0.6;
    pPos[i * 3] = Math.cos(angle) * r;
    pPos[i * 3 + 1] = 0.2 + Math.random() * 2.2;
    pPos[i * 3 + 2] = Math.sin(angle) * r;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const auraParticles = new THREE.Points(
    pGeo,
    new THREE.PointsMaterial({
      color: 0xfacc15, // Golden God Glow
      size: 0.26,
      transparent: true,
      opacity: 0.85,
    })
  );
  mainGroup.add(auraParticles);

  return {
    mainGroup,
    eyesGroup,
    isBouncingChancla: true,
    auraParticles,
  };
}

// ====================================================
// 42. LAS VACAS SATURNO SATURNITAS (Brainrot God - 900k/s)
// Duo blocky cows with Saturn planetary rings, based on user attachment image!
// Left: Light celestial blue & white striped cow with Saturn ring.
// Right: Cream & light orange striped cow with Saturn ring.
// ====================================================
export function buildLasVacasSaturnoSaturnitasModel(): BrainrotModelNodes {
  const mainGroup = new THREE.Group();

  // Materials for Left Cow (Celestial Blue & Cream)
  const blueStripeMat = new THREE.MeshLambertMaterial({ color: 0x7dd3fc });   // Pastel sky blue
  const creamWhiteMat = new THREE.MeshLambertMaterial({ color: 0xfef9c3 });   // Creamy white
  const peachMuzzleMat = new THREE.MeshLambertMaterial({ color: 0xfca5a5 });  // Cute peach snout
  const darkBrownMat = new THREE.MeshLambertMaterial({ color: 0x78350f });    // Horns & hooves
  const eyeBlackMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });       // Cute anime dark eye
  const eyeWhiteDotMat = new THREE.MeshBasicMaterial({ color: 0xffffff });    // Shine reflection
  const ringCreamBorderMat = new THREE.MeshLambertMaterial({ color: 0xfef08a }); // Saturn ring gold/cream border
  const ringBlueDiscMat = new THREE.MeshLambertMaterial({ color: 0x38bdf8 }); // Inner blue planetary disc

  // Materials for Right Cow (Cream & Orange)
  const cow2CreamMat = new THREE.MeshLambertMaterial({ color: 0xfef3c7 });     // Warm creamy sand
  const cow2OrangeMat = new THREE.MeshLambertMaterial({ color: 0xfb923c });    // Soft orange stripe
  const cow2DarkMuzzleMat = new THREE.MeshLambertMaterial({ color: 0x451a03 });// Chocolate dark muzzle
  const cow2HornsMat = new THREE.MeshLambertMaterial({ color: 0xfef08a });     // Large cream horns
  const ringOrangeDiscMat = new THREE.MeshLambertMaterial({ color: 0xf97316 });// Inner orange planetary disc

  // ----------------------------------------------------
  // COW 1: Left Cow (Light Blue & Cream Horizontal Stripes)
  // ----------------------------------------------------
  const cow1 = new THREE.Group();
  cow1.position.set(-1.45, 0.9, 0);

  // Voxel Blocky Body: Stacked alternating blue and cream layers
  const bodyGroup1 = new THREE.Group();
  const layerH = 0.28;
  const bodyW = 1.7;
  const bodyD = 1.9;

  // 6 horizontal stripe layers
  for (let i = 0; i < 6; i++) {
    const isBlue = i % 2 === 0;
    const mat = isBlue ? blueStripeMat : creamWhiteMat;
    const layer = new THREE.Mesh(new THREE.BoxGeometry(bodyW, layerH, bodyD), mat);
    layer.position.set(0, i * layerH, 0);
    bodyGroup1.add(layer);
  }
  cow1.add(bodyGroup1);

  // Cute Protruding Peach Snout
  const snout1 = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.48, 0.52), peachMuzzleMat);
  snout1.position.set(0, 0.65, 1.05);
  cow1.add(snout1);

  // Nostril dots on snout
  const nos1L = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.04), darkBrownMat);
  nos1L.position.set(-0.2, 0.65, 1.32);
  cow1.add(nos1L);
  const nos1R = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.04), darkBrownMat);
  nos1R.position.set(0.2, 0.65, 1.32);
  cow1.add(nos1R);

  // Cute Big Black Anime Eyes
  const eye1L = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.36, 0.06), eyeBlackMat);
  eye1L.position.set(-0.55, 1.05, 0.96);
  cow1.add(eye1L);
  const eye1LShine = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.08), eyeWhiteDotMat);
  eye1LShine.position.set(-0.5, 1.12, 0.98);
  cow1.add(eye1LShine);

  const eye1R = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.36, 0.06), eyeBlackMat);
  eye1R.position.set(0.55, 1.05, 0.96);
  cow1.add(eye1R);
  const eye1RShine = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.08), eyeWhiteDotMat);
  eye1RShine.position.set(0.5, 1.12, 0.98);
  cow1.add(eye1RShine);

  // Brown Horns (curved upward on top corners)
  const horn1L = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.6, 0.3), darkBrownMat);
  horn1L.position.set(-0.65, 1.75, 0.3);
  horn1L.rotation.z = 0.25;
  cow1.add(horn1L);

  const horn1R = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.6, 0.3), darkBrownMat);
  horn1R.position.set(0.65, 1.75, 0.3);
  horn1R.rotation.z = -0.25;
  cow1.add(horn1R);

  // Small Brown Ears
  const ear1L = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.2), darkBrownMat);
  ear1L.position.set(-0.95, 1.45, 0.1);
  ear1L.rotation.z = -0.3;
  cow1.add(ear1L);

  const ear1R = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.2), darkBrownMat);
  ear1R.position.set(0.95, 1.45, 0.1);
  ear1R.rotation.z = 0.3;
  cow1.add(ear1R);

  // Saturn Planetary Ring 1 (Encircled around midsection of Cow 1)
  const saturnRing = new THREE.Group();
  saturnRing.position.set(0, 0.75, 0);

  // Outer gold/cream bevel ring
  const ringOuter1 = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 0.08, 24), ringCreamBorderMat);
  saturnRing.add(ringOuter1);
  // Inner blue disc ring
  const ringInner1 = new THREE.Mesh(new THREE.CylinderGeometry(1.62, 1.62, 0.1, 24), ringBlueDiscMat);
  saturnRing.add(ringInner1);
  // Soft tilt
  saturnRing.rotation.set(0.18, 0, -0.15);
  cow1.add(saturnRing);

  // 4 Brown Blocky Legs for Cow 1
  const leg1FL = new THREE.Group();
  leg1FL.position.set(-0.55, -0.45, 0.6);
  leg1FL.add(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.7, 0.42), darkBrownMat));
  cow1.add(leg1FL);

  const leg1FR = new THREE.Group();
  leg1FR.position.set(0.55, -0.45, 0.6);
  leg1FR.add(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.7, 0.42), darkBrownMat));
  cow1.add(leg1FR);

  const leg1BL = new THREE.Group();
  leg1BL.position.set(-0.55, -0.45, -0.6);
  leg1BL.add(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.7, 0.42), darkBrownMat));
  cow1.add(leg1BL);

  const leg1BR = new THREE.Group();
  leg1BR.position.set(0.55, -0.45, -0.6);
  leg1BR.add(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.7, 0.42), darkBrownMat));
  cow1.add(leg1BR);

  mainGroup.add(cow1);

  // ----------------------------------------------------
  // COW 2: Right Cow (Cream & Orange Horizontal Stripes)
  // ----------------------------------------------------
  const cow2 = new THREE.Group();
  cow2.position.set(1.45, 0.9, 0);

  const bodyGroup2 = new THREE.Group();
  for (let i = 0; i < 6; i++) {
    const isOrange = i === 2 || i === 3;
    const mat = isOrange ? cow2OrangeMat : cow2CreamMat;
    const layer = new THREE.Mesh(new THREE.BoxGeometry(bodyW, layerH, bodyD), mat);
    layer.position.set(0, i * layerH, 0);
    bodyGroup2.add(layer);
  }
  cow2.add(bodyGroup2);

  // Chocolate Dark Snout
  const snout2 = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.48, 0.52), cow2DarkMuzzleMat);
  snout2.position.set(0, 0.65, 1.05);
  cow2.add(snout2);

  // Nostril dots on dark snout (subtle lighter indent)
  const nos2L = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.04), darkBrownMat);
  nos2L.position.set(-0.2, 0.65, 1.32);
  cow2.add(nos2L);
  const nos2R = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.04), darkBrownMat);
  nos2R.position.set(0.2, 0.65, 1.32);
  cow2.add(nos2R);

  // Big Black Eyes
  const eye2L = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.36, 0.06), eyeBlackMat);
  eye2L.position.set(-0.55, 1.05, 0.96);
  cow2.add(eye2L);
  const eye2LShine = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.08), eyeWhiteDotMat);
  eye2LShine.position.set(-0.5, 1.12, 0.98);
  cow2.add(eye2LShine);

  const eye2R = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.36, 0.06), eyeBlackMat);
  eye2R.position.set(0.55, 1.05, 0.96);
  cow2.add(eye2R);
  const eye2RShine = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.08), eyeWhiteDotMat);
  eye2RShine.position.set(0.5, 1.12, 0.98);
  cow2.add(eye2RShine);

  // Large Cream Horns (impressive bull/bison shape curving up)
  const horn2L = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.75, 0.32), cow2HornsMat);
  horn2L.position.set(-0.72, 1.85, 0.3);
  horn2L.rotation.z = 0.32;
  cow2.add(horn2L);

  const horn2R = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.75, 0.32), cow2HornsMat);
  horn2R.position.set(0.72, 1.85, 0.3);
  horn2R.rotation.z = -0.32;
  cow2.add(horn2R);

  // Small Cream Ears
  const ear2L = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.2), cow2CreamMat);
  ear2L.position.set(-0.95, 1.45, 0.1);
  ear2L.rotation.z = -0.3;
  cow2.add(ear2L);

  const ear2R = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.2), cow2CreamMat);
  ear2R.position.set(0.95, 1.45, 0.1);
  ear2R.rotation.z = 0.3;
  cow2.add(ear2R);

  // Saturn Planetary Ring 2 (Encircled around midsection of Cow 2)
  const saturnRing2 = new THREE.Group();
  saturnRing2.position.set(0, 0.75, 0);

  const ringOuter2 = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 0.08, 24), ringCreamBorderMat);
  saturnRing2.add(ringOuter2);
  const ringInner2 = new THREE.Mesh(new THREE.CylinderGeometry(1.62, 1.62, 0.1, 24), ringOrangeDiscMat);
  saturnRing2.add(ringInner2);
  saturnRing2.rotation.set(-0.18, 0, 0.15);
  cow2.add(saturnRing2);

  // 4 Brown Blocky Legs for Cow 2
  const leg2FL = new THREE.Group();
  leg2FL.position.set(-0.55, -0.45, 0.6);
  leg2FL.add(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.7, 0.42), darkBrownMat));
  cow2.add(leg2FL);

  const leg2FR = new THREE.Group();
  leg2FR.position.set(0.55, -0.45, 0.6);
  leg2FR.add(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.7, 0.42), darkBrownMat));
  cow2.add(leg2FR);

  const leg2BL = new THREE.Group();
  leg2BL.position.set(-0.55, -0.45, -0.6);
  leg2BL.add(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.7, 0.42), darkBrownMat));
  cow2.add(leg2BL);

  const leg2BR = new THREE.Group();
  leg2BR.position.set(0.55, -0.45, -0.6);
  leg2BR.add(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.7, 0.42), darkBrownMat));
  cow2.add(leg2BR);

  mainGroup.add(cow2);

  // Celestial Stardust Aura around the duo
  const aCount = 36;
  const aGeo = new THREE.BufferGeometry();
  const aPos = new Float32Array(aCount * 3);
  for (let i = 0; i < aCount; i++) {
    const angle = (i / aCount) * Math.PI * 2;
    const r = 2.4 + Math.random() * 0.8;
    aPos[i * 3] = Math.cos(angle) * r;
    aPos[i * 3 + 1] = 0.3 + Math.random() * 2.8;
    aPos[i * 3 + 2] = Math.sin(angle) * r;
  }
  aGeo.setAttribute('position', new THREE.BufferAttribute(aPos, 3));
  const auraParticles = new THREE.Points(
    aGeo,
    new THREE.PointsMaterial({
      color: 0x38bdf8,
      size: 0.28,
      transparent: true,
      opacity: 0.85,
    })
  );
  mainGroup.add(auraParticles);

  return {
    mainGroup,
    saturnRing: saturnRing as any,
    saturnRing2: saturnRing2 as any,
    legFL: leg1FL,
    legFR: leg1FR,
    legBL: leg2BL,
    legBR: leg2BR,
    cow1,
    cow2,
    auraParticles,
  };
}

// -------------------------------------------------------------------------
// BLABLA CAR (1.5M/s - Eternal)
// "es un coche que tiene un bocadillo de texto que dice 'bla bla' tiene ojos 👀
// como este emoji y una boca gigante, es como de ancho como el garba y de alto
// como las piernas del jugador/capuchino asasino"
// -------------------------------------------------------------------------
export function buildBlablaCarModel(isBaseDisplay: boolean = false): BrainrotModelNodes {
  const mainGroup = new THREE.Group();
  mainGroup.name = 'BlablaCar_Root';

  // Materials
  const carCyanMat = new THREE.MeshLambertMaterial({ color: 0x0284c7 }); // Vibrant French rideshare cyan
  const carWhiteMat = new THREE.MeshLambertMaterial({ color: 0xf8fafc }); // Clean white roof & stripes
  const darkChassisMat = new THREE.MeshLambertMaterial({ color: 0x1e293b }); // Undercarriage & bumpers
  const tireRubberMat = new THREE.MeshLambertMaterial({ color: 0x090d16 }); // Deep dark tires
  const rimSilverMat = new THREE.MeshLambertMaterial({ color: 0xcbd5e1 }); // Shiny alloy rims
  const glassMat = new THREE.MeshLambertMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.75 });
  const eyeWhiteMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  const eyePupilMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });
  const eyeShineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const mouthDarkMat = new THREE.MeshLambertMaterial({ color: 0x3f0a0a });
  const tongueRedMat = new THREE.MeshLambertMaterial({ color: 0xef4444 });
  const toothWhiteMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  const lightYellowMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
  const lightRedMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e });

  // 1. Lower Chassis (Wide like Garbagzilla: ~3.8 units wide, ~4.0 units long, ~0.35 thick)
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.35, 4.0), darkChassisMat);
  chassis.position.set(0, 0.42, 0);
  chassis.castShadow = true;
  chassis.receiveShadow = true;
  mainGroup.add(chassis);

  // 2. Main Car Body (Height like player's legs: ~1.75 units total height)
  // Lower body cabin
  const bodyLower = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.65, 3.9), carCyanMat);
  bodyLower.position.set(0, 0.85, 0);
  bodyLower.castShadow = true;
  mainGroup.add(bodyLower);

  // White center racing stripe
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.67, 3.92), carWhiteMat);
  stripe.position.set(0, 0.85, 0);
  mainGroup.add(stripe);

  // Upper Cabin / Roof
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.58, 2.4), carWhiteMat);
  cabin.position.set(0, 1.42, -0.2);
  cabin.castShadow = true;
  mainGroup.add(cabin);

  // Windshield & Windows
  const frontWindshield = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.52, 0.1), glassMat);
  frontWindshield.position.set(0, 1.38, 1.02);
  frontWindshield.rotation.x = -0.32;
  mainGroup.add(frontWindshield);

  const rearWindow = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.48, 0.1), glassMat);
  rearWindow.position.set(0, 1.38, -1.42);
  rearWindow.rotation.x = 0.28;
  mainGroup.add(rearWindow);

  // Headlights & Tail Lights
  const headL = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.3, 0.15), lightYellowMat);
  headL.position.set(-1.45, 0.88, 1.95);
  mainGroup.add(headL);

  const headR = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.3, 0.15), lightYellowMat);
  headR.position.set(1.45, 0.88, 1.95);
  mainGroup.add(headR);

  const tailL = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.25, 0.15), lightRedMat);
  tailL.position.set(-1.45, 0.88, -1.95);
  mainGroup.add(tailL);

  const tailR = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.25, 0.15), lightRedMat);
  tailR.position.set(1.45, 0.88, -1.95);
  mainGroup.add(tailR);

  // Side mirrors
  const mirrorL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.28), carCyanMat);
  mirrorL.position.set(-1.82, 1.25, 0.8);
  mainGroup.add(mirrorL);
  const mirrorR = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.28), carCyanMat);
  mirrorR.position.set(1.82, 1.25, 0.8);
  mainGroup.add(mirrorR);

  // Roof Antenna
  const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.45, 8), darkChassisMat);
  antenna.position.set(0, 1.88, -0.6);
  antenna.rotation.x = -0.3;
  mainGroup.add(antenna);

  // 3. 4 Rubber Wheels with Silver Rims
  const blablaWheels: THREE.Mesh[] = [];
  const wheelOffsets = [
    [-1.92, 0.45, 1.15],
    [1.92, 0.45, 1.15],
    [-1.92, 0.45, -1.15],
    [1.92, 0.45, -1.15],
  ];

  const tireGeo = new THREE.CylinderGeometry(0.48, 0.48, 0.42, 18);
  tireGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.44, 16);
  rimGeo.rotateZ(Math.PI / 2);

  for (let i = 0; i < wheelOffsets.length; i++) {
    const [wx, wy, wz] = wheelOffsets[i];
    const wheelGroup = new THREE.Group();
    wheelGroup.position.set(wx, wy, wz);

    const tire = new THREE.Mesh(tireGeo, tireRubberMat);
    tire.castShadow = true;
    wheelGroup.add(tire);

    const rim = new THREE.Mesh(rimGeo, rimSilverMat);
    wheelGroup.add(rim);

    // Hubcap center dot
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.46, 8), carCyanMat);
    cap.rotation.z = Math.PI / 2;
    wheelGroup.add(cap);

    mainGroup.add(wheelGroup);
    blablaWheels.push(tire);
  }

  // 4. BIG CARTOON EYES 👀 (Like the emoji!)
  // Placed on the front windshield/hood
  const blablaEyes = new THREE.Group();
  blablaEyes.position.set(0, 1.45, 1.05);

  // Eye Left
  const eyeLGroup = new THREE.Group();
  eyeLGroup.position.set(-0.72, 0, 0);

  const eyeballL = new THREE.Mesh(new THREE.SphereGeometry(0.45, 16, 16), eyeWhiteMat);
  eyeballL.scale.set(1.0, 1.15, 0.85);
  eyeLGroup.add(eyeballL);

  // Pupil Left (nested for scanning animation: looks left, right, up)
  const blablaEyeL = new THREE.Group();
  blablaEyeL.position.set(0, 0, 0.32);

  const pupilL = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 14), eyePupilMat);
  pupilL.scale.set(1.0, 1.05, 0.5);
  blablaEyeL.add(pupilL);

  const shine1L = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), eyeShineMat);
  shine1L.position.set(0.07, 0.08, 0.12);
  blablaEyeL.add(shine1L);

  const shine2L = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), eyeShineMat);
  shine2L.position.set(-0.06, -0.06, 0.12);
  blablaEyeL.add(shine2L);

  eyeLGroup.add(blablaEyeL);
  blablaEyes.add(eyeLGroup);

  // Eye Right
  const eyeRGroup = new THREE.Group();
  eyeRGroup.position.set(0.72, 0, 0);

  const eyeballR = new THREE.Mesh(new THREE.SphereGeometry(0.45, 16, 16), eyeWhiteMat);
  eyeballR.scale.set(1.0, 1.15, 0.85);
  eyeRGroup.add(eyeballR);

  // Pupil Right (nested for scanning animation: looks left, right, up)
  const blablaEyeR = new THREE.Group();
  blablaEyeR.position.set(0, 0, 0.32);

  const pupilR = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 14), eyePupilMat);
  pupilR.scale.set(1.0, 1.05, 0.5);
  blablaEyeR.add(pupilR);

  const shine1R = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), eyeShineMat);
  shine1R.position.set(0.07, 0.08, 0.12);
  blablaEyeR.add(shine1R);

  const shine2R = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), eyeShineMat);
  shine2R.position.set(-0.06, -0.06, 0.12);
  blablaEyeR.add(shine2R);

  eyeRGroup.add(blablaEyeR);
  blablaEyes.add(eyeRGroup);

  mainGroup.add(blablaEyes);

  // 5. GIANT MOUTH (Boca Gigante on Front Bumper)
  // Upper fixed teeth on top edge of mouth cavity
  const topTeethGroup = new THREE.Group();
  topTeethGroup.position.set(0, 0.95, 1.94);
  for (let t = -3; t <= 3; t++) {
    const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.12), toothWhiteMat);
    tooth.position.set(t * 0.28, -0.06, 0);
    topTeethGroup.add(tooth);
  }
  mainGroup.add(topTeethGroup);

  // Hinged Lower Jaw (drops open wide for "¡BLA BLA!")
  const blablaMouth = new THREE.Group();
  blablaMouth.position.set(0, 0.58, 1.75); // Pivot at bottom-back of mouth

  const jawMaw = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.32, 0.55), mouthDarkMat);
  jawMaw.position.set(0, 0, 0.22);
  blablaMouth.add(jawMaw);

  // Bumper outer casing of lower jaw
  const jawBumper = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.18, 0.58), carCyanMat);
  jawBumper.position.set(0, -0.15, 0.24);
  blablaMouth.add(jawBumper);

  // Animated Red Tongue inside mouth
  const tongue = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.14, 0.35), tongueRedMat);
  tongue.position.set(0, 0.06, 0.22);
  blablaMouth.add(tongue);

  // Lower teeth
  for (let t = -3; t <= 3; t++) {
    const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.12), toothWhiteMat);
    tooth.position.set(t * 0.28, 0.14, 0.38);
    blablaMouth.add(tooth);
  }

  mainGroup.add(blablaMouth);

  // 6. FLOATING SPEECH BUBBLE (Bocadillo de texto "¡BLA BLA!")
  // Canvas texture with comic dialogue balloon & bold typography
  const bubbleCanvas = document.createElement('canvas');
  bubbleCanvas.width = 512;
  bubbleCanvas.height = 256;
  const bCtx = bubbleCanvas.getContext('2d');
  if (bCtx) {
    bCtx.clearRect(0, 0, 512, 256);

    // Comic speech balloon with tail
    bCtx.fillStyle = '#ffffff';
    bCtx.strokeStyle = '#000000';
    bCtx.lineWidth = 14;
    bCtx.lineJoin = 'round';

    bCtx.beginPath();
    bCtx.roundRect(24, 20, 464, 160, 36);
    // Tail pointing down to mouth
    bCtx.moveTo(210, 180);
    bCtx.lineTo(256, 246);
    bCtx.lineTo(290, 180);
    bCtx.closePath();

    bCtx.fill();
    bCtx.stroke();

    // Secondary inner colored accent border
    bCtx.strokeStyle = '#38bdf8';
    bCtx.lineWidth = 5;
    bCtx.beginPath();
    bCtx.roundRect(36, 32, 440, 136, 26);
    bCtx.stroke();

    // Big bold comic text: "¡BLA BLA!"
    bCtx.textAlign = 'center';
    bCtx.textBaseline = 'middle';
    bCtx.shadowColor = 'rgba(0, 0, 0, 0.25)';
    bCtx.shadowBlur = 8;
    bCtx.shadowOffsetX = 3;
    bCtx.shadowOffsetY = 3;

    bCtx.fillStyle = '#ef4444'; // Comic vibrant red
    bCtx.font = '900 68px "Arial Black", Impact, sans-serif';
    bCtx.fillText('¡BLA BLA!', 256, 92);

    // Small sub-label "blabla car"
    bCtx.shadowBlur = 0;
    bCtx.shadowOffsetX = 0;
    bCtx.shadowOffsetY = 0;
    bCtx.fillStyle = '#0284c7';
    bCtx.font = 'bold 24px sans-serif';
    bCtx.fillText('🚗 blabla car', 256, 142);
  }

  const bubbleTex = new THREE.CanvasTexture(bubbleCanvas);
  bubbleTex.minFilter = THREE.LinearFilter;
  const bubbleMat = new THREE.SpriteMaterial({
    map: bubbleTex,
    transparent: true,
    depthTest: false,
  });

  const blablaBubble = new THREE.Sprite(bubbleMat);
  blablaBubble.position.set(0, 3.2, 0.4);
  // Default hidden until talking phase (scaled up in animation)
  blablaBubble.scale.set(0.001, 0.001, 0.001);
  mainGroup.add(blablaBubble);

  // 7. Eternal Electric Aura Particles
  const aCount = 32;
  const aGeo = new THREE.BufferGeometry();
  const aPos = new Float32Array(aCount * 3);
  for (let i = 0; i < aCount; i++) {
    const angle = (i / aCount) * Math.PI * 2;
    const r = 2.2 + Math.random() * 0.7;
    aPos[i * 3] = Math.cos(angle) * r;
    aPos[i * 3 + 1] = 0.3 + Math.random() * 2.2;
    aPos[i * 3 + 2] = Math.sin(angle) * r;
  }
  aGeo.setAttribute('position', new THREE.BufferAttribute(aPos, 3));
  const auraParticles = new THREE.Points(
    aGeo,
    new THREE.PointsMaterial({
      color: 0x38bdf8,
      size: 0.26,
      transparent: true,
      opacity: 0.85,
    })
  );
  mainGroup.add(auraParticles);

  return {
    mainGroup,
    blablaMouth,
    blablaEyes,
    blablaEyeL,
    blablaEyeR,
    blablaBubble,
    blablaWheels,
  };
}

// ========================================================
// 41. LA CORREA DI PAPA (Brainrot God - Leather Belt with Angry Eyes)
// "la correa di papa (una correa con ojos enfadado)"
// ========================================================
export function buildLaCorreaDiPapaModel(isBaseDisplay = false): BrainrotModelNodes {
  const mainGroup = new THREE.Group();

  const leatherMat = new THREE.MeshLambertMaterial({ color: 0x5c2e0b }); // Dark rich leather
  const edgeStitchMat = new THREE.MeshLambertMaterial({ color: 0x854d0e }); // Golden-brown saddle stitching
  const buckleMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15, // Golden buckle
    metalness: 0.85,
    roughness: 0.25,
  });
  const holeMat = new THREE.MeshBasicMaterial({ color: 0x271305 });
  const eyeWhiteMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  const pupilMat = new THREE.MeshLambertMaterial({ color: 0x000000 });
  const eyebrowMat = new THREE.MeshLambertMaterial({ color: 0x1f1105 });

  // Coiled leather belt loop body
  const beltBody = new THREE.Group();
  beltBody.position.y = 0.9;
  mainGroup.add(beltBody);

  // Curving belt loop arc
  const curvePoints: THREE.Vector3[] = [];
  const segments = 16;
  for (let i = 0; i <= segments; i++) {
    const angle = (i / segments) * Math.PI * 1.5;
    const r = 0.95 - (i / segments) * 0.15;
    curvePoints.push(new THREE.Vector3(Math.cos(angle) * r, Math.sin(angle * 1.2) * 0.45, Math.sin(angle) * r * 0.5));
  }

  // Create segmented leather strip
  for (let i = 0; i < curvePoints.length - 1; i++) {
    const p1 = curvePoints[i];
    const p2 = curvePoints[i + 1];
    const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
    const len = p1.distanceTo(p2);
    const segMesh = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, len * 1.05), leatherMat);
    segMesh.position.copy(mid);
    segMesh.lookAt(p2);
    beltBody.add(segMesh);

    // Stitching edges
    [-0.23, 0.23].forEach((sx) => {
      const stitch = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.13, len * 1.05), edgeStitchMat);
      stitch.position.set(sx, 0, 0);
      segMesh.add(stitch);
    });

    // Belt prong holes on the tail end
    if (i >= 9 && i % 2 === 0) {
      const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.14, 8), holeMat);
      segMesh.add(hole);
    }
  }

  // Whip tail (waving tip node)
  const correaTail = new THREE.Group();
  correaTail.position.copy(curvePoints[curvePoints.length - 1]);
  const tipMesh = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.55, 4), leatherMat);
  tipMesh.rotation.x = Math.PI / 2;
  correaTail.add(tipMesh);
  beltBody.add(correaTail);

  // Big Golden Belt Buckle
  const buckleGroup = new THREE.Group();
  buckleGroup.position.set(curvePoints[0].x, curvePoints[0].y, curvePoints[0].z);
  buckleGroup.lookAt(curvePoints[1]);

  // Buckle Frame (outer rectangle torus or box frame)
  const bFrameOuter = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.48, 0.12), buckleMat);
  buckleGroup.add(bFrameOuter);
  const bFrameCut = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.28, 0.16), holeMat);
  buckleGroup.add(bFrameCut);

  // Buckle Prong Pin
  const prong = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.38, 8), buckleMat);
  prong.rotation.z = Math.PI / 4;
  prong.position.set(0.04, 0, 0.06);
  buckleGroup.add(prong);

  // Leather belt keeper loop
  const keeper = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.18, 0.18), edgeStitchMat);
  keeper.position.set(0, 0, -0.22);
  buckleGroup.add(keeper);
  beltBody.add(buckleGroup);

  // Angry Eyes on the belt! 👀😡
  const correaEyes = new THREE.Group();
  correaEyes.position.set(0, 1.45, 0.4);
  mainGroup.add(correaEyes);

  // Left & Right eye
  [-0.32, 0.32].forEach((ex, idx) => {
    const eyeWhite = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 12), eyeWhiteMat);
    eyeWhite.scale.set(1.0, 1.15, 0.6);
    eyeWhite.position.set(ex, 0, 0);
    correaEyes.add(eyeWhite);

    // Dilated angry black pupil glaring forward
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 10), pupilMat);
    pupil.position.set(ex + (idx === 0 ? 0.04 : -0.04), -0.02, 0.14);
    correaEyes.add(pupil);

    // Specular highlight gleam
    const gleam = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 6), eyeWhiteMat);
    gleam.position.set(ex + 0.04, 0.05, 0.22);
    correaEyes.add(gleam);

    // Angry sharply angled furrowed eyebrow ( \ / )
    const browAngle = idx === 0 ? 0.38 : -0.38;
    const eyebrow = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.09, 0.12), eyebrowMat);
    eyebrow.position.set(ex, 0.24, 0.08);
    eyebrow.rotation.z = browAngle;
    correaEyes.add(eyebrow);
  });

  // God Tier Prismatic Rainbow Sparkles
  const sparkGeo = new THREE.BufferGeometry();
  const sCount = 28;
  const sPos = new Float32Array(sCount * 3);
  for (let i = 0; i < sCount; i++) {
    const a = (i / sCount) * Math.PI * 2;
    const r = 1.35 + Math.random() * 0.6;
    sPos[i * 3] = Math.cos(a) * r;
    sPos[i * 3 + 1] = 0.3 + Math.random() * 1.8;
    sPos[i * 3 + 2] = Math.sin(a) * r;
  }
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  const auraParticles = new THREE.Points(
    sparkGeo,
    new THREE.PointsMaterial({
      color: 0xfacc15,
      size: 0.26,
      transparent: true,
      opacity: 0.9,
    })
  );
  mainGroup.add(auraParticles);

  return {
    mainGroup,
    correaTail,
    correaEyes,
    auraParticles,
  };
}

// ========================================================
// 42. RODELO DONA (Brainrot God - Spinning Delicious Donut)
// "rodelo dona (un donut que gira)"
// ========================================================
export function buildRodeloDonaModel(isBaseDisplay = false): BrainrotModelNodes {
  const mainGroup = new THREE.Group();

  const doughMat = new THREE.MeshLambertMaterial({ color: 0xd97706 }); // Golden baked donut dough
  const icingMat = new THREE.MeshStandardMaterial({
    color: 0xf43f5e, // Glossy strawberry pink glaze
    roughness: 0.2,
    metalness: 0.1,
  });
  const eyeWhiteMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  const pupilMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });

  // Spinning donut mesh container
  const donutMesh = new THREE.Group();
  donutMesh.position.y = 1.35;
  mainGroup.add(donutMesh);

  // Golden dough ring
  const doughGeo = new THREE.TorusGeometry(1.05, 0.52, 18, 32);
  const dough = new THREE.Mesh(doughGeo, doughMat);
  dough.castShadow = true;
  donutMesh.add(dough);

  // Wavy glossy strawberry icing covering top half
  const icingGeo = new THREE.TorusGeometry(1.06, 0.44, 18, 32, Math.PI * 2);
  const icing = new THREE.Mesh(icingGeo, icingMat);
  icing.scale.set(1.02, 1.02, 0.85);
  icing.position.z = 0.14;
  donutMesh.add(icing);

  // Colorful Rainbow Sprinkles (jimmies)
  const sprinkleColors = [0x38bdf8, 0xfacc15, 0x4ade80, 0xffffff, 0xa855f7, 0xef4444];
  const sprinkleGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.22, 6);
  for (let i = 0; i < 48; i++) {
    const col = sprinkleColors[i % sprinkleColors.length];
    const sMat = new THREE.MeshBasicMaterial({ color: col });
    const sp = new THREE.Mesh(sprinkleGeo, sMat);
    const angle = (i / 48) * Math.PI * 2;
    const r = 0.85 + (i % 3) * 0.18;
    sp.position.set(Math.cos(angle) * r, Math.sin(angle) * r, 0.48 + Math.sin(i * 1.5) * 0.06);
    sp.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
    donutMesh.add(sp);
  }

  // Cute cartoon eyes on the front of the donut 👀
  [-0.35, 0.35].forEach((ex) => {
    const eyeWhite = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 10), eyeWhiteMat);
    eyeWhite.scale.set(1.0, 1.15, 0.5);
    eyeWhite.position.set(ex, 0.22, 0.54);
    donutMesh.add(eyeWhite);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), pupilMat);
    pupil.position.set(ex, 0.22, 0.62);
    donutMesh.add(pupil);

    const gleam = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 6), eyeWhiteMat);
    gleam.position.set(ex + 0.04, 0.27, 0.69);
    donutMesh.add(gleam);
  });

  // Happy smiling mouth
  const mouthGeo = new THREE.TorusGeometry(0.18, 0.04, 8, 14, Math.PI);
  const mouthMat = new THREE.MeshLambertMaterial({ color: 0x881337 });
  const mouth = new THREE.Mesh(mouthGeo, mouthMat);
  mouth.rotation.x = Math.PI;
  mouth.position.set(0, -0.15, 0.58);
  donutMesh.add(mouth);

  // Sparkle Aura Particles
  const aGeo = new THREE.BufferGeometry();
  const aCount = 30;
  const aPos = new Float32Array(aCount * 3);
  for (let i = 0; i < aCount; i++) {
    const a = (i / aCount) * Math.PI * 2;
    const r = 1.6 + Math.random() * 0.5;
    aPos[i * 3] = Math.cos(a) * r;
    aPos[i * 3 + 1] = 0.4 + Math.random() * 1.8;
    aPos[i * 3 + 2] = Math.sin(a) * r;
  }
  aGeo.setAttribute('position', new THREE.BufferAttribute(aPos, 3));
  const auraParticles = new THREE.Points(
    aGeo,
    new THREE.PointsMaterial({
      color: 0xf472b6,
      size: 0.26,
      transparent: true,
      opacity: 0.9,
    })
  );
  mainGroup.add(auraParticles);

  return {
    mainGroup,
    donutMesh,
    auraParticles,
  };
}

// ========================================================
// 43. EL CASTIGO COMBINACION (Secret - Chancla + Correa Combo)
// "el castigo combinacion (il chancle di mama y la correa di papa)"
// ========================================================
export function buildElCastigoCombinacionModel(isBaseDisplay = false): BrainrotModelNodes {
  const mainGroup = new THREE.Group();

  // Dual orbital weapons container
  const castigoChancla = new THREE.Group();
  castigoChancla.position.set(-1.15, 1.25, 0);
  mainGroup.add(castigoChancla);

  // Build Pink Chancla (Il Chancle di mama)
  const chanclaBase = buildIlChancleDiMamaModel();
  chanclaBase.mainGroup.scale.set(0.75, 0.75, 0.75);
  castigoChancla.add(chanclaBase.mainGroup);

  // Build Leather Belt (La Correa di papa)
  const castigoCorrea = new THREE.Group();
  castigoCorrea.position.set(1.15, 1.25, 0);
  mainGroup.add(castigoCorrea);

  const correaBase = buildLaCorreaDiPapaModel();
  correaBase.mainGroup.scale.set(0.75, 0.75, 0.75);
  castigoCorrea.add(correaBase.mainGroup);

  // Central Secret Cosmic Power Orb & Sparks
  const orbGeo = new THREE.SphereGeometry(0.38, 16, 16);
  const orbMat = new THREE.MeshBasicMaterial({ color: 0xc084fc });
  const centralOrb = new THREE.Mesh(orbGeo, orbMat);
  centralOrb.position.set(0, 1.35, 0);
  mainGroup.add(centralOrb);

  // Electric arc lightning bolts between chancla and correa
  const arcMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
  for (let i = 0; i < 4; i++) {
    const arc = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.05, 0.05), arcMat);
    arc.position.set(0, 1.35 + (i - 1.5) * 0.16, (i % 2 === 0 ? 0.12 : -0.12));
    arc.rotation.z = (Math.random() - 0.5) * 0.4;
    mainGroup.add(arc);
  }

  // Secret Cosmic Aura Particles
  const aGeo = new THREE.BufferGeometry();
  const aCount = 36;
  const aPos = new Float32Array(aCount * 3);
  for (let i = 0; i < aCount; i++) {
    const a = (i / aCount) * Math.PI * 2;
    const r = 1.9 + Math.random() * 0.6;
    aPos[i * 3] = Math.cos(a) * r;
    aPos[i * 3 + 1] = 0.4 + Math.random() * 2.2;
    aPos[i * 3 + 2] = Math.sin(a) * r;
  }
  aGeo.setAttribute('position', new THREE.BufferAttribute(aPos, 3));
  const auraParticles = new THREE.Points(
    aGeo,
    new THREE.PointsMaterial({
      color: 0xa855f7,
      size: 0.28,
      transparent: true,
      opacity: 0.95,
    })
  );
  mainGroup.add(auraParticles);

  return {
    mainGroup,
    castigoChancla,
    castigoCorrea,
    auraParticles,
  };
}

// ========================================================
// 44. TOC TOC SAHUR (Brainrot God - Two-Faced Flipping Door)
// "toc toc sahur - brainrot god es una puerta- que le cambia la cara
// la puerta se gira y tiene una cara enfadada y otra feliz"
// ========================================================
export function buildTocTocSahurModel(isBaseDisplay = false): BrainrotModelNodes {
  const mainGroup = new THREE.Group();

  const frameMat = new THREE.MeshLambertMaterial({ color: 0x451a03 }); // Dark oak wood frame
  const doorMat = new THREE.MeshLambertMaterial({ color: 0xb45309 }); // Warm amber wood door
  const panelMat = new THREE.MeshLambertMaterial({ color: 0x92400e }); // Recessed door panels
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    metalness: 0.9,
    roughness: 0.2,
  });
  const whiteMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  const blackMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });
  const redMat = new THREE.MeshLambertMaterial({ color: 0xef4444 });

  // 1. Door Outer Frame
  const frameGroup = new THREE.Group();
  mainGroup.add(frameGroup);

  // Left jamb, Right jamb, Top lintel, Bottom sill
  const jambL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.2, 0.32), frameMat);
  jambL.position.set(-1.12, 1.6, 0);
  frameGroup.add(jambL);

  const jambR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.2, 0.32), frameMat);
  jambR.position.set(1.12, 1.6, 0);
  frameGroup.add(jambR);

  const lintel = new THREE.Mesh(new THREE.BoxGeometry(2.56, 0.28, 0.36), frameMat);
  lintel.position.set(0, 3.25, 0);
  frameGroup.add(lintel);

  const sill = new THREE.Mesh(new THREE.BoxGeometry(2.56, 0.16, 0.44), frameMat);
  sill.position.set(0, 0.08, 0);
  frameGroup.add(sill);

  // 2. Revolving Door Slab (Rotates 180 degrees to switch faces!)
  const doorPanel = new THREE.Group();
  doorPanel.position.set(0, 1.6, 0);
  mainGroup.add(doorPanel);

  // Door Slab
  const doorSlab = new THREE.Mesh(new THREE.BoxGeometry(2.0, 3.0, 0.18), doorMat);
  doorPanel.add(doorSlab);

  // Recessed panels on front and back
  [-0.48, 0.48].forEach((px) => {
    [0.75, -0.65].forEach((py) => {
      // Front recessed panel
      const pFront = new THREE.Mesh(new THREE.BoxGeometry(0.72, 1.1, 0.04), panelMat);
      pFront.position.set(px, py, 0.1);
      doorPanel.add(pFront);

      // Back recessed panel
      const pBack = new THREE.Mesh(new THREE.BoxGeometry(0.72, 1.1, 0.04), panelMat);
      pBack.position.set(px, py, -0.1);
      doorPanel.add(pBack);
    });
  });

  // Brass Door Handle Knobs on both sides
  const knobGeo = new THREE.SphereGeometry(0.1, 10, 10);
  const knobF = new THREE.Mesh(knobGeo, brassMat);
  knobF.position.set(0.75, 0, 0.16);
  doorPanel.add(knobF);

  const knobB = new THREE.Mesh(knobGeo, brassMat);
  knobB.position.set(-0.75, 0, -0.16);
  doorPanel.add(knobB);

  // Brass Knocker ("toc toc!")
  const doorKnocker = new THREE.Group();
  doorKnocker.position.set(0, 0.45, 0.14);
  const knockerMount = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.06), brassMat);
  doorKnocker.add(knockerMount);
  const knockerRing = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.045, 8, 16), brassMat);
  knockerRing.position.set(0, -0.16, 0.04);
  doorKnocker.add(knockerRing);
  doorPanel.add(doorKnocker);

  // ----------------------------------------------------
  // SIDE 1 (+Z): HAPPY FACE (Cara Feliz)
  // ----------------------------------------------------
  const doorFaceHappy = new THREE.Group();
  doorFaceHappy.position.set(0, 0.15, 0.12);
  doorPanel.add(doorFaceHappy);

  // Big sparkling happy eyes
  [-0.45, 0.45].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 12), whiteMat);
    eye.scale.set(1.0, 1.25, 0.4);
    eye.position.set(ex, 0.55, 0);
    doorFaceHappy.add(eye);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 10), blackMat);
    pupil.position.set(ex, 0.52, 0.08);
    doorFaceHappy.add(pupil);

    const gleam = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 6), whiteMat);
    gleam.position.set(ex + 0.04, 0.58, 0.15);
    doorFaceHappy.add(gleam);
  });

  // Cheerful open smile with white teeth
  const happyMouth = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.06, 16, 1, false, 0, Math.PI), blackMat);
  happyMouth.rotation.z = Math.PI;
  happyMouth.rotation.x = Math.PI / 2;
  happyMouth.position.set(0, 0, 0.02);
  doorFaceHappy.add(happyMouth);

  const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.08), whiteMat);
  tooth.position.set(0, 0.06, 0.04);
  doorFaceHappy.add(tooth);

  // ----------------------------------------------------
  // SIDE 2 (-Z): ANGRY FACE (Cara Enfadada)
  // ----------------------------------------------------
  const doorFaceAngry = new THREE.Group();
  doorFaceAngry.position.set(0, 0.15, -0.12);
  doorFaceAngry.rotation.y = Math.PI; // Faces -Z
  doorPanel.add(doorFaceAngry);

  // Furious Red-Eyed Glares with angled eyebrows ( \ / )
  [-0.45, 0.45].forEach((ex, idx) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 12), whiteMat);
    eye.scale.set(1.0, 1.15, 0.4);
    eye.position.set(ex, 0.55, 0);
    doorFaceAngry.add(eye);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 10), redMat);
    pupil.position.set(ex, 0.52, 0.08);
    doorFaceAngry.add(pupil);

    const pupilDot = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 6), blackMat);
    pupilDot.position.set(ex, 0.52, 0.15);
    doorFaceAngry.add(pupilDot);

    // Sharp angry furrowed eyebrow
    const browAngle = idx === 0 ? 0.42 : -0.42;
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.12, 0.1), blackMat);
    brow.position.set(ex, 0.78, 0.06);
    brow.rotation.z = browAngle;
    doorFaceAngry.add(brow);
  });

  // Jagged angry teeth / frown
  const angryMouth = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.18, 0.06), blackMat);
  angryMouth.position.set(0, 0, 0.02);
  doorFaceAngry.add(angryMouth);

  // Sharp upper and lower teeth
  [-0.22, 0, 0.22].forEach((tx) => {
    const tTop = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.14, 4), whiteMat);
    tTop.rotation.z = Math.PI;
    tTop.position.set(tx, 0.06, 0.04);
    doorFaceAngry.add(tTop);

    const tBot = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.14, 4), whiteMat);
    tBot.position.set(tx, -0.06, 0.04);
    doorFaceAngry.add(tBot);
  });

  // Radiant Golden God Aura
  const aGeo = new THREE.BufferGeometry();
  const aCount = 30;
  const aPos = new Float32Array(aCount * 3);
  for (let i = 0; i < aCount; i++) {
    const a = (i / aCount) * Math.PI * 2;
    const r = 1.8 + Math.random() * 0.5;
    aPos[i * 3] = Math.cos(a) * r;
    aPos[i * 3 + 1] = 0.3 + Math.random() * 2.8;
    aPos[i * 3 + 2] = Math.sin(a) * r;
  }
  aGeo.setAttribute('position', new THREE.BufferAttribute(aPos, 3));
  const auraParticles = new THREE.Points(
    aGeo,
    new THREE.PointsMaterial({
      color: 0xf59e0b,
      size: 0.26,
      transparent: true,
      opacity: 0.9,
    })
  );
  mainGroup.add(auraParticles);

  return {
    mainGroup,
    doorPanel,
    doorFaceHappy,
    doorFaceAngry,
    doorKnocker,
    auraParticles,
  };
}

// ========================================================
// 45. DIN GORI GORGONI (Eternal - Military Green Gong Demon with Hand Bazookas)
// "Din gori gorgoni - 95m/s - 1B€ - cañones (bazookas) en las manos y color verde militar"
// ========================================================
export function buildDinGoriGorgoniModel(isBaseDisplay = false): BrainrotModelNodes {
  const mainGroup = new THREE.Group();
  // Scaled to match Garbagzilla height, slightly shorter ("la altura de el garbagzilla pero un poco menos")
  mainGroup.scale.set(1.52, 1.52, 1.52);

  // Military Green & Tactical Materials
  const oliveArmorMat = new THREE.MeshStandardMaterial({
    color: 0x4b5320, // Primary Army Olive Drab
    roughness: 0.55,
    metalness: 0.25,
  });
  const oliveHighlightMat = new THREE.MeshStandardMaterial({
    color: 0x6b7c3e, // Lighter Tactical Olive-Sage for sculpted face & rims
    roughness: 0.48,
    metalness: 0.3,
  });
  const oliveBrightMat = new THREE.MeshStandardMaterial({
    color: 0x849448, // Olive-Brass accents for brow ridges, fangs frame & temple crest
    roughness: 0.42,
    metalness: 0.35,
  });
  const deepMossMat = new THREE.MeshStandardMaterial({
    color: 0x2c3618, // Deep Military Green recessed gong face & armor plates
    roughness: 0.65,
    metalness: 0.2,
  });
  const gunmetalMat = new THREE.MeshStandardMaterial({
    color: 0x222820, // Dark Tactical Gunmetal for bazooka barrels, chains & joints
    roughness: 0.38,
    metalness: 0.72,
  });
  const darkSteelMat = new THREE.MeshStandardMaterial({
    color: 0x111610, // Bore interior & deep cavities
    roughness: 0.8,
    metalness: 0.3,
  });
  const tacRedMat = new THREE.MeshStandardMaterial({
    color: 0x991b1b, // Tactical Dark Crimson for hanging banners & wraps
    roughness: 0.7,
    metalness: 0.1,
  });
  const eyeGlowMat = new THREE.MeshBasicMaterial({
    color: 0xef4444, // Glowing red demon eyes & bazooka core
  });
  const amberGlowMat = new THREE.MeshBasicMaterial({
    color: 0xf59e0b, // Warhead / sight glint
  });
  const toothMat = new THREE.MeshStandardMaterial({
    color: 0xe7e5d0, // Off-white bone fangs
    roughness: 0.45,
    metalness: 0.05,
  });

  // -------------------------------------------------------
  // 1. STURDY ARMORED LEGS & FEET (flush at y = 0.0)
  // -------------------------------------------------------
  const buildArmoredLeg = (xOffset: number): THREE.Group => {
    const legGroup = new THREE.Group();
    legGroup.position.set(xOffset, 0.58, 0);

    // Upper thigh & knee connector
    const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 0.34), oliveArmorMat);
    thigh.position.set(0, -0.1, 0);
    thigh.castShadow = true;
    legGroup.add(thigh);

    // Tactical kneepad plate
    const kneePad = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.18, 0.12), oliveBrightMat);
    kneePad.position.set(0, -0.22, 0.17);
    legGroup.add(kneePad);

    // Armored shin guard
    const shin = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.26, 0.36), deepMossMat);
    shin.position.set(0, -0.36, 0);
    shin.castShadow = true;
    legGroup.add(shin);

    // Crimson ankle strap
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.08, 0.38), tacRedMat);
    strap.position.set(0, -0.32, 0);
    legGroup.add(strap);

    // Heavy military boot base (bottom at -0.58 relative to hip -> world y = 0.0)
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.18, 0.52), oliveHighlightMat);
    boot.position.set(0, -0.49, 0.06);
    boot.castShadow = true;
    legGroup.add(boot);

    // Dark rubber tread sole
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.06, 0.54), gunmetalMat);
    sole.position.set(0, -0.55, 0.06);
    legGroup.add(sole);

    return legGroup;
  };

  const legFL = buildArmoredLeg(-0.54);
  const legFR = buildArmoredLeg(0.54);
  mainGroup.add(legFL);
  mainGroup.add(legFR);

  // Center Loincloth / Hanging Tactical Banner between legs
  const centerBanner = new THREE.Group();
  centerBanner.position.set(0, 0.42, 0.12);
  const bannerMain = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 0.06), tacRedMat);
  centerBanner.add(bannerMain);
  const bannerTrim = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.1, 0.08), oliveBrightMat);
  bannerTrim.position.y = 0.16;
  centerBanner.add(bannerTrim);
  const bannerTip = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.16, 4), tacRedMat);
  bannerTip.rotation.z = Math.PI;
  bannerTip.rotation.y = Math.PI / 4;
  bannerTip.position.y = -0.26;
  centerBanner.add(bannerTip);
  mainGroup.add(centerBanner);

  // -------------------------------------------------------
  // 2. MASSIVE CIRCULAR GONG SHIELD TORSO
  // -------------------------------------------------------
  const gongGroup = new THREE.Group();
  gongGroup.position.set(0, 1.32, 0);
  mainGroup.add(gongGroup);

  // Outer thick olive gong drum
  const gongBodyGeo = new THREE.CylinderGeometry(0.95, 0.95, 0.34, 32);
  gongBodyGeo.rotateX(Math.PI / 2);
  const gongBody = new THREE.Mesh(gongBodyGeo, oliveArmorMat);
  gongBody.castShadow = true;
  gongBody.receiveShadow = true;
  gongGroup.add(gongBody);

  // Inner deep military green recessed gong plate (front & back)
  const gongInnerGeo = new THREE.CylinderGeometry(0.73, 0.73, 0.37, 32);
  gongInnerGeo.rotateX(Math.PI / 2);
  const gongInner = new THREE.Mesh(gongInnerGeo, deepMossMat);
  gongGroup.add(gongInner);

  // Front raised outer torus bevel rim
  const rimFront = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.065, 10, 32), oliveHighlightMat);
  rimFront.position.z = 0.15;
  gongGroup.add(rimFront);

  // Back plate armor detailing
  const rimBack = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.065, 10, 32), oliveArmorMat);
  rimBack.position.z = -0.15;
  gongGroup.add(rimBack);

  const backCore = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.14, 12), gunmetalMat);
  backCore.rotation.x = Math.PI / 2;
  backCore.position.z = -0.2;
  gongGroup.add(backCore);

  // 16 Perimeter Rivets around the gong rim
  const rivetGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.06, 8);
  rivetGeo.rotateX(Math.PI / 2);
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2;
    const rivet = new THREE.Mesh(rivetGeo, oliveBrightMat);
    rivet.position.set(Math.cos(angle) * 0.85, Math.sin(angle) * 0.85, 0.19);
    gongGroup.add(rivet);
  }

  // -------------------------------------------------------
  // 3. SCULPTED FIERCE DEMON / ONI FACE IN CENTER OF GONG
  // -------------------------------------------------------
  const faceGroup = new THREE.Group();
  faceGroup.position.set(0, 0, 0.18);
  gongGroup.add(faceGroup);

  // Sculpted cheekbones & temple backing relief
  const cheekPlate = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.72, 0.12), oliveHighlightMat);
  cheekPlate.position.set(0, 0.02, 0.02);
  faceGroup.add(cheekPlate);

  // Forehead horn-crests / temple ridges
  [-0.24, 0.24].forEach((bx, idx) => {
    const browMain = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.13, 0.16), oliveBrightMat);
    browMain.position.set(bx, 0.28, 0.08);
    browMain.rotation.z = idx === 0 ? -0.32 : 0.32;
    faceGroup.add(browMain);

    const browWing = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.14), oliveHighlightMat);
    browWing.position.set(bx * 1.65, 0.34, 0.06);
    browWing.rotation.z = idx === 0 ? 0.35 : -0.35;
    faceGroup.add(browWing);

    // Dark recessed eye socket
    const eyeSocket = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.08), darkSteelMat);
    eyeSocket.position.set(bx, 0.14, 0.08);
    eyeSocket.rotation.z = idx === 0 ? -0.18 : 0.18;
    faceGroup.add(eyeSocket);

    // Glowing fierce red eye
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), eyeGlowMat);
    eye.position.set(bx, 0.14, 0.12);
    faceGroup.add(eye);
  });

  // Sculpted Oni Nose & Nostrils
  const noseBridge = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 0.18), oliveBrightMat);
  noseBridge.position.set(0, 0.11, 0.11);
  faceGroup.add(noseBridge);

  const noseTip = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.18), oliveHighlightMat);
  noseTip.position.set(0, -0.01, 0.12);
  faceGroup.add(noseTip);

  [-0.08, 0.08].forEach((nx) => {
    const nostril = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.06), darkSteelMat);
    nostril.position.set(nx, -0.04, 0.19);
    faceGroup.add(nostril);
  });

  // Sculpted roaring cheek scrolls / whiskers
  [-0.46, 0.46].forEach((cx) => {
    const scroll = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.34, 0.14), oliveBrightMat);
    scroll.position.set(cx, -0.06, 0.06);
    faceGroup.add(scroll);
  });

  // Open Roaring Demon Mouth with Sharp Fangs
  const mouthFrame = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.34, 0.14), oliveBrightMat);
  mouthFrame.position.set(0, -0.28, 0.06);
  faceGroup.add(mouthFrame);

  const mouthCavity = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.24, 0.12), darkSteelMat);
  mouthCavity.position.set(0, -0.28, 0.09);
  faceGroup.add(mouthCavity);

  // Subtle crimson throat glow
  const tongue = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.1, 0.06), tacRedMat);
  tongue.position.set(0, -0.33, 0.12);
  faceGroup.add(tongue);

  // Sharp Corner Fangs (Top & Bottom) + Inner Teeth
  [-0.17, 0.17].forEach((fx) => {
    const topFang = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.13, 4), toothMat);
    topFang.rotation.z = Math.PI;
    topFang.position.set(fx, -0.21, 0.15);
    faceGroup.add(topFang);

    const botFang = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.13, 4), toothMat);
    botFang.position.set(fx, -0.35, 0.15);
    faceGroup.add(botFang);
  });

  [-0.06, 0.06].forEach((tx) => {
    const topTooth = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 0.04), toothMat);
    topTooth.position.set(tx, -0.19, 0.15);
    faceGroup.add(topTooth);

    const botTooth = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 0.04), toothMat);
    botTooth.position.set(tx, -0.37, 0.15);
    faceGroup.add(botTooth);
  });

  // Chin goatee ridges
  [-0.16, 0, 0.16].forEach((gx) => {
    const goatee = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.16, 4), oliveHighlightMat);
    goatee.rotation.z = Math.PI;
    goatee.position.set(gx, -0.49, 0.08);
    faceGroup.add(goatee);
  });

  // -------------------------------------------------------
  // 4. TOP TEMPLE YOKE / ARCH, SKULL CREST & BANNERS
  // -------------------------------------------------------
  const yokeGroup = new THREE.Group();
  yokeGroup.position.set(0, 2.38, 0);
  mainGroup.add(yokeGroup);

  // Small Angry Skull Crest sitting directly between gong rim and center arch
  const skullGroup = new THREE.Group();
  skullGroup.position.set(0, -0.15, 0.04);
  yokeGroup.add(skullGroup);

  const skullHead = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), oliveHighlightMat);
  skullHead.scale.set(1.05, 1.0, 0.9);
  skullGroup.add(skullHead);

  const skullJaw = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, 0.16), oliveBrightMat);
  skullJaw.position.set(0, -0.14, 0.04);
  skullGroup.add(skullJaw);

  [-0.065, 0.065].forEach((sx) => {
    const sEye = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 0.06), darkSteelMat);
    sEye.position.set(sx, 0.02, 0.15);
    skullGroup.add(sEye);

    const sEyeDot = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), eyeGlowMat);
    sEyeDot.position.set(sx, 0.02, 0.18);
    skullGroup.add(sEyeDot);
  });

  // Left & Right Curved Temple Beams converging to Center Crest
  const beamL = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.22, 0.28), oliveArmorMat);
  beamL.position.set(-0.56, 0.1, 0);
  beamL.rotation.z = 0.16;
  beamL.castShadow = true;
  yokeGroup.add(beamL);

  const beamR = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.22, 0.28), oliveArmorMat);
  beamR.position.set(0.56, 0.1, 0);
  beamR.rotation.z = -0.16;
  beamR.castShadow = true;
  yokeGroup.add(beamR);

  // Center Temple Spire Crest at Apex
  const apexBase = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 0.34), oliveHighlightMat);
  apexBase.position.set(0, 0.24, 0);
  yokeGroup.add(apexBase);

  const apexTip = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.24, 4), oliveBrightMat);
  apexTip.rotation.y = Math.PI / 4;
  apexTip.position.set(0, 0.48, 0);
  yokeGroup.add(apexTip);

  // Outer Stepped Oriental Temple Ends (Left & Right)
  [-1.18, 1.18].forEach((ex, idx) => {
    const dir = idx === 0 ? -1 : 1;
    const endBlock = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.3, 0.32), oliveHighlightMat);
    endBlock.position.set(ex, 0.0, 0);
    endBlock.castShadow = true;
    yokeGroup.add(endBlock);

    const endStep = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.2, 0.26), oliveBrightMat);
    endStep.position.set(ex + dir * 0.14, 0.08, 0);
    yokeGroup.add(endStep);
  });

  // Two Hanging Tactical Crimson Banners from Crossbar
  [-0.56, 0.56].forEach((bx) => {
    const bGroup = new THREE.Group();
    bGroup.position.set(bx, -0.02, 0.13);
    const cloth = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.36, 0.05), tacRedMat);
    cloth.position.y = -0.12;
    bGroup.add(cloth);
    const collar = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.07), oliveBrightMat);
    collar.position.y = 0.06;
    bGroup.add(collar);
    yokeGroup.add(bGroup);
  });

  // Diagonal Linked Chains connecting Temple Crossbar to Shoulders
  const buildChain = (side: -1 | 1) => {
    const chainGroup = new THREE.Group();
    const startX = side * 0.72;
    const startY = 2.42;
    const endX = side * 1.18;
    const endY = 1.65;
    const links = 6;
    for (let i = 0; i < links; i++) {
      const f = i / (links - 1);
      const link = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.018, 6, 10), gunmetalMat);
      link.position.set(
        THREE.MathUtils.lerp(startX, endX, f),
        THREE.MathUtils.lerp(startY, endY, f),
        0.04
      );
      link.rotation.y = i % 2 === 0 ? 0.2 : Math.PI / 2 - 0.2;
      link.rotation.z = side * 0.5;
      chainGroup.add(link);
    }
    mainGroup.add(chainGroup);
  };
  buildChain(-1);
  buildChain(1);

  // -------------------------------------------------------
  // 5. ARTICULATED ARMORED ARMS + HEAVY DUAL BAZOOKAS
  // -------------------------------------------------------
  const buildBazookaArm = (side: -1 | 1): THREE.Group => {
    const armRoot = new THREE.Group();
    // Shoulder joint tucked neatly beneath the temple yoke outer end
    armRoot.position.set(side * 1.18, 2.22, 0);

    // Armored Pauldron
    const shoulder = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.3), oliveArmorMat);
    shoulder.position.set(0, -0.08, 0);
    shoulder.castShadow = true;
    armRoot.add(shoulder);

    // Upper Arm Strut angled down & slightly out
    const upperArm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.62, 0.22), oliveHighlightMat);
    upperArm.position.set(side * 0.08, -0.45, 0.02);
    upperArm.rotation.z = side * -0.14;
    upperArm.castShadow = true;
    armRoot.add(upperArm);

    // Tactical Crimson Elbow Cuff
    const elbowCuff = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.14, 0.27), tacRedMat);
    elbowCuff.position.set(side * 0.14, -0.78, 0.04);
    armRoot.add(elbowCuff);

    // Forearm & Gauntlet cradling the Bazooka
    const forearm = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.34, 0.26), oliveArmorMat);
    forearm.position.set(side * 0.16, -0.98, 0.08);
    forearm.rotation.x = -0.35;
    forearm.castShadow = true;
    armRoot.add(forearm);

    const gauntlet = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.2, 0.28), oliveBrightMat);
    gauntlet.position.set(side * 0.16, -1.12, 0.2);
    armRoot.add(gauntlet);

    // --- MILITARY HAND BAZOOKA CANNON (Aimed forward +Z) ---
    const bazookaGroup = new THREE.Group();
    bazookaGroup.position.set(side * 0.18, -1.12, 0.26);
    // Subtle menacing downward-forward battle aim
    bazookaGroup.rotation.x = 0.08;
    bazookaGroup.rotation.y = side * -0.06;
    armRoot.add(bazookaGroup);

    // Main Cylindrical Rocket Launcher Barrel
    const barrelGeo = new THREE.CylinderGeometry(0.18, 0.18, 1.24, 16);
    barrelGeo.rotateX(Math.PI / 2);
    const barrel = new THREE.Mesh(barrelGeo, oliveArmorMat);
    barrel.position.z = 0.12;
    barrel.castShadow = true;
    bazookaGroup.add(barrel);

    // Reinforced Middle Tactical Gunmetal Bands
    [-0.12, 0.36].forEach((bz) => {
      const bandGeo = new THREE.CylinderGeometry(0.205, 0.205, 0.12, 16);
      bandGeo.rotateX(Math.PI / 2);
      const band = new THREE.Mesh(bandGeo, gunmetalMat);
      band.position.z = bz;
      bazookaGroup.add(band);
    });

    // Flared Heavy Muzzle Brake (Front +Z)
    const muzzleFlangeGeo = new THREE.CylinderGeometry(0.24, 0.20, 0.18, 16);
    muzzleFlangeGeo.rotateX(Math.PI / 2);
    const muzzleFlange = new THREE.Mesh(muzzleFlangeGeo, gunmetalMat);
    muzzleFlange.position.z = 0.72;
    muzzleFlange.castShadow = true;
    bazookaGroup.add(muzzleFlange);

    // Deep Dark Cannon Bore
    const boreGeo = new THREE.CylinderGeometry(0.15, 0.15, 0.08, 14);
    boreGeo.rotateX(Math.PI / 2);
    const bore = new THREE.Mesh(boreGeo, darkSteelMat);
    bore.position.z = 0.78;
    bazookaGroup.add(bore);

    // Glowing Rocket Warhead Nose Tip recessed inside muzzle
    const rocketTip = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.2, 10), tacRedMat);
    rocketTip.rotation.x = Math.PI / 2;
    rocketTip.position.z = 0.75;
    bazookaGroup.add(rocketTip);

    const rocketCore = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), amberGlowMat);
    rocketCore.position.z = 0.85;
    bazookaGroup.add(rocketCore);

    // Rear Exhaust Cone / Venturi (-Z end)
    const exhaustGeo = new THREE.CylinderGeometry(0.16, 0.23, 0.24, 16);
    exhaustGeo.rotateX(Math.PI / 2);
    const exhaust = new THREE.Mesh(exhaustGeo, gunmetalMat);
    exhaust.position.z = -0.54;
    bazookaGroup.add(exhaust);

    // Crimson Hazard Stripe on Rear Barrel
    const stripeGeo = new THREE.CylinderGeometry(0.188, 0.188, 0.08, 16);
    stripeGeo.rotateX(Math.PI / 2);
    const stripe = new THREE.Mesh(stripeGeo, tacRedMat);
    stripe.position.z = -0.34;
    bazookaGroup.add(stripe);

    // Side Ammo Drum / Targeting Pod on outer face
    const ammoPod = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 0.34), oliveHighlightMat);
    ammoPod.position.set(side * 0.2, 0.02, 0.12);
    bazookaGroup.add(ammoPod);

    // Top Optical Scope Sight
    const scopeMount = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.18), gunmetalMat);
    scopeMount.position.set(0, 0.2, 0.15);
    bazookaGroup.add(scopeMount);

    const scopeTubeGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.28, 10);
    scopeTubeGeo.rotateX(Math.PI / 2);
    const scopeTube = new THREE.Mesh(scopeTubeGeo, gunmetalMat);
    scopeTube.position.set(0, 0.26, 0.16);
    bazookaGroup.add(scopeTube);

    const scopeLens = new THREE.Mesh(new THREE.CircleGeometry(0.04, 10), eyeGlowMat);
    scopeLens.position.set(0, 0.26, 0.305);
    bazookaGroup.add(scopeLens);

    // Muzzle Flash Burst Group (Initially hidden, bursts outward when firing on base)
    const flashGroup = new THREE.Group();
    flashGroup.position.set(0, 0, 0.88);
    flashGroup.visible = false;
    bazookaGroup.add(flashGroup);

    const flashCore = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xfef08a })
    );
    flashGroup.add(flashCore);

    const flashConeGeo = new THREE.ConeGeometry(0.32, 0.72, 8);
    flashConeGeo.rotateX(Math.PI / 2);
    const flashCone = new THREE.Mesh(
      flashConeGeo,
      new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.88 })
    );
    flashCone.position.z = 0.28;
    flashGroup.add(flashCone);

    const flashRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.34, 0.05, 8, 16),
      new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.85 })
    );
    flashRing.position.z = 0.14;
    flashGroup.add(flashRing);

    // Launchable Rocket Projectile (travels forward +Z on fire)
    const rocketGroup = new THREE.Group();
    rocketGroup.position.set(0, 0, 0.82);
    rocketGroup.visible = false;
    bazookaGroup.add(rocketGroup);

    const rBodyGeo = new THREE.CylinderGeometry(0.085, 0.085, 0.36, 10);
    rBodyGeo.rotateX(Math.PI / 2);
    const rBody = new THREE.Mesh(rBodyGeo, oliveHighlightMat);
    rocketGroup.add(rBody);

    const rNoseGeo = new THREE.ConeGeometry(0.095, 0.2, 10);
    rNoseGeo.rotateX(Math.PI / 2);
    const rNose = new THREE.Mesh(rNoseGeo, tacRedMat);
    rNose.position.z = 0.26;
    rocketGroup.add(rNose);

    const rFlame = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xf59e0b })
    );
    rFlame.position.z = -0.22;
    rocketGroup.add(rFlame);

    return armRoot;
  };

  const armL = buildBazookaArm(-1);
  const armR = buildBazookaArm(1);
  mainGroup.add(armL);
  mainGroup.add(armR);

  // Extract muzzle flashes & rocket nodes cleanly from armL and armR
  const bazookaL = armL.children[armL.children.length - 1] as THREE.Group;
  const dinGoriFlashL = bazookaL.children[bazookaL.children.length - 2] as THREE.Group;
  const dinGoriRocketL = bazookaL.children[bazookaL.children.length - 1] as THREE.Group;

  const bazookaR = armR.children[armR.children.length - 1] as THREE.Group;
  const dinGoriFlashR = bazookaR.children[bazookaR.children.length - 2] as THREE.Group;
  const dinGoriRocketR = bazookaR.children[bazookaR.children.length - 1] as THREE.Group;

  // -------------------------------------------------------
  // 6. ETERNAL CRIMSON & OLIVE AURA PARTICLES
  // -------------------------------------------------------
  const aGeo = new THREE.BufferGeometry();
  const aCount = isBaseDisplay ? 40 : 28;
  const aPos = new Float32Array(aCount * 3);
  for (let i = 0; i < aCount; i++) {
    const a = (i / aCount) * Math.PI * 2;
    const r = 1.65 + Math.random() * 0.55;
    aPos[i * 3] = Math.cos(a) * r;
    aPos[i * 3 + 1] = 0.3 + Math.random() * 2.6;
    aPos[i * 3 + 2] = Math.sin(a) * r;
  }
  aGeo.setAttribute('position', new THREE.BufferAttribute(aPos, 3));
  const auraParticles = new THREE.Points(
    aGeo,
    new THREE.PointsMaterial({
      color: 0xef4444,
      size: 0.24,
      transparent: true,
      opacity: 0.9,
    })
  );
  mainGroup.add(auraParticles);

  return {
    mainGroup,
    armL,
    armR,
    legFL,
    legFR,
    auraParticles,
    dinGoriFlashL,
    dinGoriFlashR,
    dinGoriRocketL,
    dinGoriRocketR,
  };
}

// ========================================================
// 46. TIMER OCTOPUSI (Absolute - $255M/s)
// "Es un reloj, pero tiene tentaculos. osea un pulpo fusionado con un reloj...
//  la altura es de el toro pistoloro pero de anchura mas o menos como la superior combinacion"
// ========================================================
function createTimerOctopusiDialTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const cx = 256;
  const cy = 256;

  // Deep mystical abyssal-chrono radial face
  const grad = ctx.createRadialGradient(cx, cy, 24, cx, cy, 246);
  grad.addColorStop(0, '#ecfdf5');
  grad.addColorStop(0.55, '#d1fae5');
  grad.addColorStop(0.82, '#6ee7b7');
  grad.addColorStop(1, '#065f46');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, 250, 0, Math.PI * 2);
  ctx.fill();

  // Inner brass mechanical ring
  ctx.strokeStyle = '#92400e';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(cx, cy, 224, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#064e3b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, 152, 0, Math.PI * 2);
  ctx.stroke();

  // 60 Minute Ticks & 12 Bold Numeral Marks
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
    const isHour = i % 5 === 0;
    const rOuter = 214;
    const rInner = isHour ? 186 : 202;
    ctx.strokeStyle = isHour ? '#064e3b' : '#047857';
    ctx.lineWidth = isHour ? 8 : 3;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * rInner, cy + Math.sin(a) * rInner);
    ctx.lineTo(cx + Math.cos(a) * rOuter, cy + Math.sin(a) * rOuter);
    ctx.stroke();
  }

  // Roman / Bold Hours
  const numerals = ['12', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11'];
  ctx.fillStyle = '#022c22';
  ctx.font = '900 32px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  numerals.forEach((num, idx) => {
    const a = (idx / 12) * Math.PI * 2 - Math.PI / 2;
    const tx = cx + Math.cos(a) * 165;
    const ty = cy + Math.sin(a) * 165;
    ctx.fillText(num, tx, ty);
  });

  // Inner subtle gear filigree watermark
  ctx.strokeStyle = 'rgba(4, 120, 87, 0.35)';
  ctx.lineWidth = 5;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 32, cy + Math.sin(a) * 32);
    ctx.lineTo(cx + Math.cos(a) * 135, cy + Math.sin(a) * 135);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildTimerOctopusiModel(isBaseDisplay = false): BrainrotModelNodes {
  const mainGroup = new THREE.Group();
  mainGroup.name = 'TimerOctopusi_Root';

  // Target Dimensions:
  // Height ~5.05 units (matching El Toro Pistoloro)
  // Width  ~4.60 units (matching La Superior Combinacion)

  // Materials
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd97706, // Rich Polished Chrono Brass
    roughness: 0.28,
    metalness: 0.82,
  });
  const darkBronzeMat = new THREE.MeshStandardMaterial({
    color: 0x78350f, // Aged Bronze Casing
    roughness: 0.45,
    metalness: 0.68,
  });
  const goldTrimMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15, // Bright Gold Hands & Gears
    roughness: 0.22,
    metalness: 0.88,
  });
  const octoTealMat = new THREE.MeshStandardMaterial({
    color: 0x0f766e, // Deep Abyssal Sea-Teal Octopus Skin
    roughness: 0.42,
    metalness: 0.12,
  });
  const octoDarkMat = new THREE.MeshStandardMaterial({
    color: 0x134e4a, // Darker Mantle Shading
    roughness: 0.5,
    metalness: 0.15,
  });
  const octoBellyMat = new THREE.MeshStandardMaterial({
    color: 0x5eead4, // Pale Seafoam Tentacle Underside
    roughness: 0.48,
    metalness: 0.08,
  });
  const suckerGlowMat = new THREE.MeshStandardMaterial({
    color: 0x22c55e, // Absolute Vibrant Emerald Suckers
    emissive: 0x16a34a,
    emissiveIntensity: 0.5,
    roughness: 0.3,
  });
  const eyeGlowMat = new THREE.MeshBasicMaterial({
    color: 0xfacc15, // Piercing Golden Octopus Chrono Eyes
  });
  const pupilMat = new THREE.MeshBasicMaterial({
    color: 0x052e16, // Horizontal Octopus Slit Pupil
  });
  const dialTexture = createTimerOctopusiDialTexture();
  const dialMat = new THREE.MeshStandardMaterial({
    map: dialTexture,
    roughness: 0.35,
    metalness: 0.1,
  });

  // -------------------------------------------------------
  // 1. 8 ARTICULATED WIDE-SWEEPING OCTOPUS TENTACLES (y = 0 to 2.3, width ±2.3 = 4.6)
  // -------------------------------------------------------
  const octoTentacles: THREE.Group[] = [];

  // Central lower octopus skirt/pelvis hub where all 8 tentacles anchor cleanly
  const tentacleHub = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.15, 0.9, 16), octoTealMat);
  tentacleHub.position.set(0, 1.55, 0);
  tentacleHub.castShadow = true;
  mainGroup.add(tentacleHub);

  // Brass mechanical pressure belt fusing octopus lower body to upper clock chassis
  const waistGearBelt = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.14, 10, 24), darkBronzeMat);
  waistGearBelt.rotation.x = Math.PI / 2;
  waistGearBelt.position.set(0, 1.98, 0);
  mainGroup.add(waistGearBelt);

  // Build 8 richly segmented, tapering octopus tentacles arrayed 360° around base
  // Outer sweeping width hits ±2.30 (matching La Superior Combinacion!) and ground tips touch y = 0.0!
  const tentacleSpecs = [
    { angle: -Math.PI * 0.18, reach: 1.55, drop: 1.58, curl: 0.18, sideScale: 1.0 },   // Front-Right
    { angle: Math.PI * 0.18, reach: 1.55, drop: 1.58, curl: -0.18, sideScale: 1.0 },   // Front-Left
    { angle: -Math.PI * 0.46, reach: 2.28, drop: 1.55, curl: 0.28, sideScale: 1.12 },  // Far Right Sweep (Wide!)
    { angle: Math.PI * 0.46, reach: 2.28, drop: 1.55, curl: -0.28, sideScale: 1.12 },  // Far Left Sweep (Wide!)
    { angle: -Math.PI * 0.72, reach: 2.02, drop: 1.52, curl: 0.22, sideScale: 1.02 },  // Back-Right Sweep
    { angle: Math.PI * 0.72, reach: 2.02, drop: 1.52, curl: -0.22, sideScale: 1.02 },  // Back-Left Sweep
    { angle: -Math.PI * 0.9, reach: 1.52, drop: 1.55, curl: 0.12, sideScale: 0.95 },   // Rear-Right
    { angle: Math.PI * 0.9, reach: 1.52, drop: 1.55, curl: -0.12, sideScale: 0.95 },   // Rear-Left
  ];

  tentacleSpecs.forEach((spec, idx) => {
    const tPivot = new THREE.Group();
    tPivot.position.set(
      Math.sin(spec.angle) * 0.65,
      1.48,
      Math.cos(spec.angle) * 0.65
    );
    tPivot.rotation.y = spec.angle;
    mainGroup.add(tPivot);
    octoTentacles.push(tPivot);

    // 5 tapered curved segments reaching gracefully outward & down to floor y = 0.0
    const segCount = 5;
    for (let s = 0; s < segCount; s++) {
      const f0 = s / segCount;
      const f1 = (s + 1) / segCount;
      const fm = (f0 + f1) * 0.5;

      const rTop = (0.32 - fm * 0.2) * spec.sideScale;
      const rBot = (0.28 - fm * 0.2) * spec.sideScale;
      const radialDist = (spec.reach - 0.65) * fm;
      // Smooth S-curve downward to y = -1.42 (so bottom rests flush at ~0.06..0.0)
      const segY = -Math.pow(fm, 1.15) * (spec.drop - 0.14);

      const segGroup = new THREE.Group();
      segGroup.position.set(Math.sin(fm * Math.PI) * spec.curl, segY, radialDist);

      const segBody = new THREE.Mesh(
        new THREE.SphereGeometry(rTop, 12, 10),
        s % 2 === 0 ? octoTealMat : octoDarkMat
      );
      segBody.scale.set(1.0, 0.88, 1.45);
      segBody.castShadow = true;
      segGroup.add(segBody);

      // Glowing seafoam / emerald suction cups on underside & inner curve
      const sucker = new THREE.Mesh(
        new THREE.CylinderGeometry(rBot * 0.55, rBot * 0.45, 0.09, 10),
        s % 2 === 0 ? suckerGlowMat : octoBellyMat
      );
      sucker.position.set(0, -rTop * 0.62, 0);
      segGroup.add(sucker);

      // Brass Chrono Cuffs on segment 1 & 3 fusing clockwork into the octopus!
      if (s === 1 || s === 3) {
        const cuff = new THREE.Mesh(
          new THREE.TorusGeometry(rTop * 0.96, 0.045, 6, 12),
          s === 1 ? brassMat : goldTrimMat
        );
        segGroup.add(cuff);
      }

      tPivot.add(segGroup);
    }

    // Curled Tentacle Tip resting on ground + glowing tip bulb
    const tipZ = spec.reach - 0.55;
    const tipGroup = new THREE.Group();
    tipGroup.position.set(0, -1.36, tipZ);
    const tipCone = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.42, 10), octoTealMat);
    tipCone.rotation.x = Math.PI * 0.38;
    tipGroup.add(tipCone);
    const tipOrb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), suckerGlowMat);
    tipOrb.position.set(0, 0.06, 0.16);
    tipGroup.add(tipOrb);
    tPivot.add(tipGroup);

    // Extra side decorative curling upper mini-tentacle arms on sides (left/right wide shoulder tentacles)
    if (idx === 2 || idx === 3) {
      const sideSign = idx === 2 ? -1 : 1;
      const upperArm = new THREE.Group();
      upperArm.position.set(0, 1.35, 0.45);
      const u1 = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), octoTealMat);
      u1.scale.set(1.0, 0.9, 1.6);
      upperArm.add(u1);
      const u2 = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.65, 10), octoDarkMat);
      u2.position.set(sideSign * 0.12, 0.35, 0.42);
      u2.rotation.x = 0.55;
      upperArm.add(u2);
      tPivot.add(upperArm);
    }
  });

  // -------------------------------------------------------
  // 2. GIANT CHRONO CLOCK + OCTOPUS MANTLE BODY (y = 1.95 to 4.35)
  // -------------------------------------------------------
  const clockGroup = new THREE.Group();
  clockGroup.position.set(0, 3.05, 0);
  mainGroup.add(clockGroup);

  // Heavy Cylindrical Brass Pocket-Watch / Chronometer Drum
  const caseGeo = new THREE.CylinderGeometry(1.36, 1.36, 1.08, 32);
  caseGeo.rotateX(Math.PI / 2);
  const clockCase = new THREE.Mesh(caseGeo, brassMat);
  clockCase.castShadow = true;
  clockCase.receiveShadow = true;
  clockGroup.add(clockCase);

  // Outer Dark Bronze Gear Rim Ring
  const frontBezel = new THREE.Mesh(new THREE.TorusGeometry(1.34, 0.13, 12, 32), goldTrimMat);
  frontBezel.position.z = 0.52;
  clockGroup.add(frontBezel);

  const backBezel = new THREE.Mesh(new THREE.TorusGeometry(1.34, 0.13, 12, 32), darkBronzeMat);
  backBezel.position.z = -0.52;
  clockGroup.add(backBezel);

  // 12 Perimeter Case Bolts around the Clock Bezel
  for (let b = 0; b < 12; b++) {
    const ba = (b / 12) * Math.PI * 2;
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.1, 8), darkBronzeMat);
    bolt.rotation.x = Math.PI / 2;
    bolt.position.set(Math.cos(ba) * 1.34, Math.sin(ba) * 1.34, 0.62);
    clockGroup.add(bolt);
  }

  // Crisp High-Resolution Clock Dial Face (Front & Back)
  const frontDial = new THREE.Mesh(new THREE.CircleGeometry(1.22, 32), dialMat);
  frontDial.position.z = 0.55;
  clockGroup.add(frontDial);

  const backPlate = new THREE.Mesh(new THREE.CircleGeometry(1.18, 24), darkBronzeMat);
  backPlate.rotation.y = Math.PI;
  backPlate.position.z = -0.55;
  clockGroup.add(backPlate);

  // Spinning Gold Clock Hands Pivots
  const clockHourHand = new THREE.Group();
  clockHourHand.position.set(0, 0, 0.59);
  const hourMesh = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.66, 0.04), darkBronzeMat);
  hourMesh.position.y = 0.28;
  clockHourHand.add(hourMesh);
  clockGroup.add(clockHourHand);

  const clockMinuteHand = new THREE.Group();
  clockMinuteHand.position.set(0, 0, 0.62);
  const minMesh = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.94, 0.04), goldTrimMat);
  minMesh.position.y = 0.42;
  clockMinuteHand.add(minMesh);
  clockGroup.add(clockMinuteHand);

  const clockSecondHand = new THREE.Group();
  clockSecondHand.position.set(0, 0, 0.65);
  const secMesh = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.04, 0.03), suckerGlowMat);
  secMesh.position.y = 0.44;
  clockSecondHand.add(secMesh);
  clockGroup.add(clockSecondHand);

  // Center Brass Cap Pin
  const centerPin = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.14, 12), goldTrimMat);
  centerPin.rotation.x = Math.PI / 2;
  centerPin.position.z = 0.64;
  clockGroup.add(centerPin);

  // Organic Octopus Mantle / Head Cap & Fierce Glowing Octopus Eyes fused onto Top-Sides of Clock!
  const octoMantleDome = new THREE.Mesh(new THREE.SphereGeometry(1.12, 16, 14), octoTealMat);
  octoMantleDome.scale.set(1.15, 0.85, 0.92);
  octoMantleDome.position.set(0, 0.88, -0.18);
  octoMantleDome.castShadow = true;
  clockGroup.add(octoMantleDome);

  // Side Octopus Fin-Lobes / Cheek Ridges wrapping around the Clock Bezel (±1.5 width flare)
  [-1.38, 1.38].forEach((sx, idx) => {
    const dir = idx === 0 ? -1 : 1;
    const octoFin = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 10), octoTealMat);
    octoFin.scale.set(0.95, 1.35, 0.85);
    octoFin.position.set(sx, 0.25, -0.05);
    octoFin.rotation.z = dir * -0.35;
    clockGroup.add(octoFin);

    // Expressive Fierce Glowing Octopus Eyes mounted on the outer upper clock brows!
    const eyeSocket = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), octoDarkMat);
    eyeSocket.position.set(dir * 0.72, 0.72, 0.56);
    clockGroup.add(eyeSocket);

    const eyeBall = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), eyeGlowMat);
    eyeBall.position.set(dir * 0.72, 0.72, 0.65);
    clockGroup.add(eyeBall);

    // Signature Octopus Horizontal Slit Pupil
    const slit = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 0.08), pupilMat);
    slit.position.set(dir * 0.72, 0.72, 0.82);
    slit.rotation.z = dir * -0.2;
    clockGroup.add(slit);

    // Furrowed Sea-Teal Brow Ridge
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.12, 0.22), octoTealMat);
    brow.position.set(dir * 0.72, 0.94, 0.68);
    brow.rotation.z = dir * -0.28;
    clockGroup.add(brow);
  });

  // Spinning Exposed Brass Cogwheels on Sides & Back of Clock Casing
  const clockGears: THREE.Mesh[] = [];
  const createCog = (radius: number, pos: THREE.Vector3, rotY: number) => {
    const cog = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 0.14, 12), goldTrimMat);
    cog.rotation.x = Math.PI / 2;
    cog.rotation.z = rotY;
    cog.position.copy(pos);
    // Cog teeth tabs
    for (let t = 0; t < 8; t++) {
      const ta = (t / 8) * Math.PI * 2;
      const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.18), darkBronzeMat);
      tooth.position.set(Math.cos(ta) * radius, 0, Math.sin(ta) * radius);
      cog.add(tooth);
    }
    clockGroup.add(cog);
    clockGears.push(cog);
  };
  createCog(0.42, new THREE.Vector3(-1.46, -0.35, 0.1), 0.3);
  createCog(0.42, new THREE.Vector3(1.46, -0.35, 0.1), -0.3);
  createCog(0.56, new THREE.Vector3(0, 0, -0.62), 0);

  // -------------------------------------------------------
  // 3. TWIN ALARM BELLS, CLAPPER HAMMER & TOP CHRONO CROWN (y = 4.25 to 5.05)
  // Matches El Toro Pistoloro exact top height (~5.05m)!
  // -------------------------------------------------------
  // Twin Brass Alarm Bells angled left & right
  [-0.96, 0.96].forEach((bx, idx) => {
    const dir = idx === 0 ? -1 : 1;
    const bellGroup = new THREE.Group();
    bellGroup.position.set(bx, 1.38, 0.05);
    bellGroup.rotation.z = dir * -0.45;
    clockGroup.add(bellGroup);

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.32, 10), darkBronzeMat);
    stem.position.y = -0.1;
    bellGroup.add(stem);

    const bellDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.44, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
      goldTrimMat
    );
    bellDome.position.y = 0.02;
    bellDome.castShadow = true;
    bellGroup.add(bellDome);

    const bellCap = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), darkBronzeMat);
    bellCap.position.y = 0.46;
    bellGroup.add(bellCap);
  });

  // Central Vibrating Alarm Bell Hammer
  const bellHammer = new THREE.Group();
  bellHammer.position.set(0, 1.44, 0.12);
  const hammerRod = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.34, 8), darkBronzeMat);
  hammerRod.position.y = 0.14;
  bellHammer.add(hammerRod);
  const hammerHead = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), suckerGlowMat);
  hammerHead.position.y = 0.32;
  bellHammer.add(hammerHead);
  clockGroup.add(bellHammer);

  // Top Pocket-Watch Winding Stem & Crown Bow (apex y = 3.05 + 2.00 = 5.05!)
  const winderNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.34, 12), brassMat);
  winderNeck.position.set(0, 1.54, 0);
  clockGroup.add(winderNeck);

  const winderKnurl = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.16, 16), goldTrimMat);
  winderKnurl.position.set(0, 1.72, 0);
  clockGroup.add(winderKnurl);

  const crownBow = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.065, 10, 20), goldTrimMat);
  crownBow.position.set(0, 1.94, 0);
  clockGroup.add(crownBow);

  // -------------------------------------------------------
  // 4. ABSOLUTE VIBRANT GREEN TIME-VORTEX AURA PARTICLES
  // -------------------------------------------------------
  const aGeo = new THREE.BufferGeometry();
  const aCount = isBaseDisplay ? 48 : 32;
  const aPos = new Float32Array(aCount * 3);
  for (let i = 0; i < aCount; i++) {
    const a = (i / aCount) * Math.PI * 2;
    const r = 1.9 + Math.random() * 0.85;
    aPos[i * 3] = Math.cos(a) * r;
    aPos[i * 3 + 1] = 0.4 + Math.random() * 4.4;
    aPos[i * 3 + 2] = Math.sin(a) * r;
  }
  aGeo.setAttribute('position', new THREE.BufferAttribute(aPos, 3));
  const auraParticles = new THREE.Points(
    aGeo,
    new THREE.PointsMaterial({
      color: 0x22c55e,
      size: 0.32,
      transparent: true,
      opacity: 0.92,
    })
  );
  mainGroup.add(auraParticles);

  return {
    mainGroup,
    head: octoMantleDome as unknown as THREE.Group,
    octoTentacles,
    clockHourHand,
    clockMinuteHand,
    clockSecondHand,
    clockGears,
    bellHammer,
    auraParticles,
  };
}

// ========================================================
// 47. SUPER CANNONE (High-Tier Eternal - $215M/s)
// 3-Headed Crimson/Gunmetal Armored Siege Cart ("Carretilla") with 3 Mouth Bomb-Cannons,
// 3 Long Sloped Dorsal Siege Cannons, Side Louver Armor Skirts, & Twin Rear Spiked Wheels!
// Compact wide siege stance: shorter height (~3.85u), wider chassis (~2.9u)
// ========================================================
export function buildSuperCannoneModel(isBaseDisplay = false): BrainrotModelNodes {
  const mainGroup = new THREE.Group();
  mainGroup.name = 'SuperCannone_Root';

  const armorRedMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626, // Crimson Armored Plate Red
    roughness: 0.4,
    metalness: 0.25,
  });
  const brightRedMat = new THREE.MeshStandardMaterial({
    color: 0xef4444, // Highlight Red Armor & Wheel Hubcaps
    roughness: 0.36,
    metalness: 0.22,
  });
  const darkGunmetalMat = new THREE.MeshStandardMaterial({
    color: 0x334155, // Dark Gunmetal / Slate Steel Cart & Cannons
    roughness: 0.34,
    metalness: 0.72,
  });
  const deepSteelMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b, // Deep Charcoal Steel Barrel Collars & Armor Frames
    roughness: 0.44,
    metalness: 0.65,
  });
  const boreBlackMat = new THREE.MeshBasicMaterial({
    color: 0x090b0e, // Deep Cannon Bore Void
  });
  const silverSpikeMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1, // Sharp Metallic Silver Horns, Spikes & Rear Axle
    roughness: 0.22,
    metalness: 0.85,
  });
  const clawOrangeMat = new THREE.MeshStandardMaterial({
    color: 0xea580c, // Copper-Orange Snout Studs & Paw Claws
    roughness: 0.35,
    metalness: 0.3,
  });
  const eyeYellowMat = new THREE.MeshBasicMaterial({
    color: 0xfacc15, // Fierce Glowing Yellow Angry Eyes
  });
  const fangWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc, // Crisp White Roaring Fangs
    roughness: 0.35,
    metalness: 0.05,
  });
  const bombIronMat = new THREE.MeshStandardMaterial({
    color: 0x111827, // Dark Cast-Iron Bomb Shell
    roughness: 0.4,
    metalness: 0.8,
  });

  // -------------------------------------------------------
  // 1. WIDE & COMPACT SLOPED ARMORED SIEGE CART BODY ("LA CARRETILLA")
  // -------------------------------------------------------
  const cartGroup = new THREE.Group();
  mainGroup.add(cartGroup);

  // Extruded beveled trapezoidal wedge hull (lower profile, wider 2.38u beam)
  const hullShape = new THREE.Shape();
  hullShape.moveTo(-0.18, 1.25); // Front bottom
  hullShape.lineTo(1.52, 0.82);  // Rear bottom above axle
  hullShape.lineTo(1.68, 1.88);  // Rear upper tail deck
  hullShape.lineTo(0.24, 3.02);  // Lower front cannon-deck crest
  hullShape.lineTo(-0.18, 2.86); // Front shoulder brow
  hullShape.closePath();

  const hullGeo = new THREE.ExtrudeGeometry(hullShape, {
    depth: 2.38,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.05,
    bevelSegments: 2,
  });
  hullGeo.translate(0, 0, -1.19);
  hullGeo.rotateY(Math.PI / 2);
  const hullMesh = new THREE.Mesh(hullGeo, darkGunmetalMat);
  hullMesh.castShadow = true;
  hullMesh.receiveShadow = true;
  cartGroup.add(hullMesh);

  // Lower Rear Wheel-Bay Chassis Block & Crimson Rear Plate
  const rearLowerBay = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.92, 0.92), deepSteelMat);
  rearLowerBay.position.set(0, 1.18, -1.24);
  rearLowerBay.castShadow = true;
  cartGroup.add(rearLowerBay);

  const rearCrimsonShield = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.76, 0.22), armorRedMat);
  rearCrimsonShield.position.set(0, 1.32, -1.7);
  cartGroup.add(rearCrimsonShield);

  // Sloped Crimson Trim Rails & Copper/Red Stud Rivets along the Cart Roof Slope
  [-1.12, 1.12].forEach((rx) => {
    const roofRail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 1.92), deepSteelMat);
    roofRail.position.set(rx, 2.48, -0.92);
    roofRail.rotation.x = 0.68;
    cartGroup.add(roofRail);

    for (let s = 0; s < 5; s++) {
      const t = s / 4;
      const stud = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.11), brightRedMat);
      stud.position.set(rx, 2.94 - t * 1.04, -0.26 - t * 1.28);
      cartGroup.add(stud);
    }
  });

  // Left & Right Wide Angled Dark-Steel Side Armor Skirts with 4 Recessed Crimson Vent Louvers
  [-1.34, 1.34].forEach((sx, sideIdx) => {
    const skirtGroup = new THREE.Group();
    skirtGroup.position.set(sx, 1.88, -0.58);
    skirtGroup.rotation.z = sideIdx === 0 ? 0.1 : -0.1;
    skirtGroup.rotation.x = 0.2;
    cartGroup.add(skirtGroup);

    const skirtPlate = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.18, 1.48), deepSteelMat);
    skirtPlate.castShadow = true;
    skirtPlate.receiveShadow = true;
    skirtGroup.add(skirtPlate);

    const skirtInner = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.98, 1.28), darkGunmetalMat);
    skirtGroup.add(skirtInner);

    for (let v = 0; v < 4; v++) {
      const vz = 0.42 - v * 0.28;
      const vent = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.2, 0.18), armorRedMat);
      vent.position.set(0, 0.24, vz);
      skirtGroup.add(vent);
    }

    [-0.12, -0.34].forEach((ry) => {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.07, 1.24), deepSteelMat);
      rib.position.set(0, ry, 0);
      skirtGroup.add(rib);
    });
  });

  // -------------------------------------------------------
  // 2. THREE MASSIVE SLOPED DORSAL SIEGE CANNONS (Lower, wider stance ~3.85u peak height)
  // -------------------------------------------------------
  [-0.92, 0, 0.92].forEach((cx, cIdx) => {
    const dorsalCannon = new THREE.Group();
    const deckY = cIdx === 1 ? 2.86 : 2.92;
    dorsalCannon.position.set(cx, deckY, -0.62);
    dorsalCannon.rotation.x = 1.04; // Flatter aggressive forward pitch (~30 deg elevation)
    cartGroup.add(dorsalCannon);

    const mountBracket = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.28, 0.38), deepSteelMat);
    mountBracket.position.set(0, -0.15, -0.16);
    dorsalCannon.add(mountBracket);

    const breechDome = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), darkGunmetalMat);
    breechDome.scale.set(1, 0.88, 1);
    breechDome.position.set(0, -1.04, 0);
    breechDome.castShadow = true;
    dorsalCannon.add(breechDome);

    const breechFlange = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.14, 14), deepSteelMat);
    breechFlange.position.set(0, -0.88, 0);
    dorsalCannon.add(breechFlange);

    const mainBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.31, 1.94, 14), darkGunmetalMat);
    mainBarrel.position.set(0, 0.06, 0);
    mainBarrel.castShadow = true;
    dorsalCannon.add(mainBarrel);

    [-0.54, -0.18, 0.2, 0.58].forEach((by, bIdx) => {
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.12, 14), deepSteelMat);
      collar.position.set(0, by, 0);
      dorsalCannon.add(collar);

      if (bIdx === 1 || bIdx === 2) {
        const redStripe = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.06, 12), armorRedMat);
        redStripe.position.set(0, by + 0.11, 0);
        dorsalCannon.add(redStripe);
      }
    });

    if (cIdx !== 1) {
      const sideSign = cIdx === 0 ? -1 : 1;
      const trunnion = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.16, 10), deepSteelMat);
      trunnion.rotation.z = Math.PI / 2;
      trunnion.position.set(sideSign * 0.3, -0.25, 0);
      dorsalCannon.add(trunnion);

      for (let g = 0; g < 6; g++) {
        const ang = (g / 6) * Math.PI * 2;
        const gSpike = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.16, 4), silverSpikeMat);
        gSpike.position.set(sideSign * 0.34, -0.25 + Math.cos(ang) * 0.2, Math.sin(ang) * 0.2);
        gSpike.rotation.x = ang;
        dorsalCannon.add(gSpike);
      }
    }

    const muzzleCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.25, 0.24, 14), deepSteelMat);
    muzzleCrown.position.set(0, 1.06, 0);
    muzzleCrown.castShadow = true;
    dorsalCannon.add(muzzleCrown);

    const muzzleLip = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.05, 8, 14), darkGunmetalMat);
    muzzleLip.rotation.x = Math.PI / 2;
    muzzleLip.position.set(0, 1.18, 0);
    dorsalCannon.add(muzzleLip);

    const dorsalBore = new THREE.Mesh(new THREE.CircleGeometry(0.18, 12), boreBlackMat);
    dorsalBore.rotation.x = -Math.PI / 2;
    dorsalBore.position.set(0, 1.19, 0);
    dorsalCannon.add(dorsalBore);
  });

  // -------------------------------------------------------
  // 3. GIANT CIRCULAR REAR SPIKED ARMORED WHEELS (scWheels, radius = 0.68 -> y = 0.0 flush!)
  // -------------------------------------------------------
  const scWheels: THREE.Group[] = [];

  const rearAxle = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 2.58, 12), silverSpikeMat);
  rearAxle.rotation.z = Math.PI / 2;
  rearAxle.position.set(0, 0.68, -1.24);
  rearAxle.castShadow = true;
  cartGroup.add(rearAxle);

  const axleDiff = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.48, 0.48), armorRedMat);
  axleDiff.position.set(0, 0.68, -1.24);
  cartGroup.add(axleDiff);

  [-1.18, 1.18].forEach((wx, wIdx) => {
    const outerSign = wIdx === 0 ? -1 : 1;

    const fenderGroup = new THREE.Group();
    fenderGroup.position.set(wx, 0.68, -1.24);
    cartGroup.add(fenderGroup);

    const fenderHood = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.56, 14, 1, false, -Math.PI * 0.42, Math.PI * 0.95), armorRedMat);
    fenderHood.rotation.z = Math.PI / 2;
    fenderHood.castShadow = true;
    fenderGroup.add(fenderHood);

    const fenderTrim = new THREE.Mesh(new THREE.CylinderGeometry(0.83, 0.83, 0.12, 14, 1, false, -Math.PI * 0.42, Math.PI * 0.95), deepSteelMat);
    fenderTrim.rotation.z = Math.PI / 2;
    fenderTrim.position.x = outerSign * 0.24;
    fenderGroup.add(fenderTrim);

    [-0.55, -0.05, 0.45, 0.92].forEach((ang) => {
      const fSpike = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.22, 4), silverSpikeMat);
      fSpike.position.set(outerSign * 0.1, Math.cos(ang) * 0.87, -Math.sin(ang) * 0.87);
      fSpike.rotation.x = -ang;
      fenderGroup.add(fSpike);
    });

    const wheelGroup = new THREE.Group();
    wheelGroup.position.set(wx, 0.68, -1.24);
    cartGroup.add(wheelGroup);
    scWheels.push(wheelGroup);

    const wheelRim = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.46, 18), darkGunmetalMat);
    wheelRim.rotation.z = Math.PI / 2;
    wheelRim.castShadow = true;
    wheelGroup.add(wheelRim);

    const hubCap = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.5, 16), brightRedMat);
    hubCap.rotation.z = Math.PI / 2;
    wheelGroup.add(hubCap);

    const axleCap = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.58, 8), deepSteelMat);
    axleCap.rotation.z = Math.PI / 2;
    wheelGroup.add(axleCap);

    const spikeCount = 10;
    for (let k = 0; k < spikeCount; k++) {
      const theta = (k / spikeCount) * Math.PI * 2;
      const treadSpike = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.2, 4), armorRedMat);
      treadSpike.position.set(0, Math.cos(theta) * 0.72, Math.sin(theta) * 0.72);
      treadSpike.rotation.x = theta;
      wheelGroup.add(treadSpike);

      const lugBolt = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.08, 0.08), silverSpikeMat);
      lugBolt.position.set(0, Math.cos(theta) * 0.35, Math.sin(theta) * 0.35);
      wheelGroup.add(lugBolt);
    }
  });

  // -------------------------------------------------------
  // 4. THREE WIDER FUSED FRONT UNITS (Shorter Heavy Legs + Wide Roaring Heads)
  // -------------------------------------------------------
  const scHeads: THREE.Group[] = [];
  const scLegs: THREE.Group[] = [];
  const scFlashes: THREE.Group[] = [];
  const scBombs: THREE.Group[] = [];

  const unitOffsetsX = [-0.95, 0, 0.95];
  const headHeightsY = [2.62, 2.54, 2.62];
  const unitOffsetsZ = [0.22, 0.34, 0.22];

  unitOffsetsX.forEach((ux, idx) => {
    const uz = unitOffsetsZ[idx];
    const headBaseY = headHeightsY[idx];

    // --- A. SHORT STOUT ARMORED FRONT LEG (y = 0.0 to 1.48) ---
    const legRoot = new THREE.Group();
    legRoot.position.set(ux, 1.48, uz);
    mainGroup.add(legRoot);
    scLegs.push(legRoot);

    const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.44, 0.76), brightRedMat);
    thigh.position.set(0, -0.22, 0);
    thigh.castShadow = true;
    legRoot.add(thigh);

    const kneeArmor = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.3, 0.84), darkGunmetalMat);
    kneeArmor.position.set(0, -0.52, 0.04);
    kneeArmor.castShadow = true;
    legRoot.add(kneeArmor);

    [-0.39, 0.39].forEach((sx) => {
      const sp1 = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.2, 4), silverSpikeMat);
      sp1.position.set(sx, -0.52, 0.14);
      sp1.rotation.z = sx < 0 ? Math.PI / 2 : -Math.PI / 2;
      legRoot.add(sp1);
      const sp2 = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.2, 4), silverSpikeMat);
      sp2.position.set(sx, -0.52, -0.14);
      sp2.rotation.z = sx < 0 ? Math.PI / 2 : -Math.PI / 2;
      legRoot.add(sp2);
    });

    const shin = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.46, 0.78), armorRedMat);
    shin.position.set(0, -0.88, 0.06);
    shin.castShadow = true;
    legRoot.add(shin);

    const ankleCuff = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.15, 0.84), deepSteelMat);
    ankleCuff.position.set(0, -1.12, 0.1);
    legRoot.add(ankleCuff);

    const pawMain = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.32, 0.96), silverSpikeMat);
    pawMain.position.set(0, -1.32, 0.2);
    pawMain.castShadow = true;
    legRoot.add(pawMain);

    [-0.24, 0, 0.24].forEach((tx) => {
      const toe = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.22, 0.26), darkGunmetalMat);
      toe.position.set(tx, -1.37, 0.68);
      legRoot.add(toe);

      const claw = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.26, 4), clawOrangeMat);
      claw.rotation.x = Math.PI * 0.42;
      claw.position.set(tx, -1.39, 0.86);
      legRoot.add(claw);
    });

    // --- B. COMPACT SPIKED STEEL CHEST / NECK COLUMN ---
    const chestCollar = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.72, 0.86), darkGunmetalMat);
    chestCollar.position.set(ux, 1.86, uz + 0.04);
    chestCollar.castShadow = true;
    mainGroup.add(chestCollar);

    const chestPlate = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.56, 0.24), armorRedMat);
    chestPlate.position.set(ux, 1.86, uz + 0.44);
    mainGroup.add(chestPlate);

    [-0.24, 0, 0.24].forEach((rx) => {
      const chestSpike = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.18, 4), silverSpikeMat);
      chestSpike.rotation.x = Math.PI / 2;
      chestSpike.position.set(ux + rx, 2.02, uz + 0.56);
      mainGroup.add(chestSpike);
    });

    const neckBlock = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.32, 0.76), deepSteelMat);
    neckBlock.position.set(ux, 2.28, uz + 0.06);
    mainGroup.add(neckBlock);

    // --- C. WIDER ARTICULATED MONSTER HEAD WITH MOUTH BOMB-CANNON ---
    const headRoot = new THREE.Group();
    headRoot.position.set(ux, headBaseY, uz + 0.18);
    mainGroup.add(headRoot);
    scHeads.push(headRoot);

    const cranium = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.72, 0.76), deepSteelMat);
    cranium.position.set(0, 0.18, -0.06);
    cranium.castShadow = true;
    headRoot.add(cranium);

    const upperSnout = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.3, 0.86), brightRedMat);
    upperSnout.position.set(0, 0.3, 0.48);
    upperSnout.castShadow = true;
    headRoot.add(upperSnout);

    const snoutCrest = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.14, 0.72), darkGunmetalMat);
    snoutCrest.position.set(0, 0.48, 0.38);
    headRoot.add(snoutCrest);

    [-0.26, 0, 0.26].forEach((rvx) => {
      const rivet = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.08), clawOrangeMat);
      rivet.position.set(rvx, 0.3, 0.92);
      headRoot.add(rivet);
    });
    [-0.39, 0.39].forEach((svx) => {
      [0.25, 0.55].forEach((svz) => {
        const sideRivet = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.07), clawOrangeMat);
        sideRivet.position.set(svx, 0.28, svz);
        headRoot.add(sideRivet);
      });
    });

    [-0.4, 0.4].forEach((ex, eIdx) => {
      const eye = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.13, 0.22), eyeYellowMat);
      eye.position.set(ex, 0.36, 0.22);
      eye.rotation.x = eIdx === 0 ? -0.18 : 0.18;
      headRoot.add(eye);
    });

    [-0.3, 0.3].forEach((hx, hIdx) => {
      const horn1 = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.48, 4), silverSpikeMat);
      horn1.position.set(hx, 0.74, -0.02);
      horn1.rotation.x = -0.38;
      horn1.rotation.z = hIdx === 0 ? 0.22 : -0.22;
      headRoot.add(horn1);

      const horn2 = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.36, 4), silverSpikeMat);
      horn2.position.set(hx * 1.15, 0.66, -0.26);
      horn2.rotation.x = -0.68;
      horn2.rotation.z = hIdx === 0 ? 0.35 : -0.35;
      headRoot.add(horn2);
    });

    const lowerJaw = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.22, 0.84), armorRedMat);
    lowerJaw.position.set(0, -0.24, 0.44);
    lowerJaw.castShadow = true;
    headRoot.add(lowerJaw);

    const jawTrim = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.09, 0.88), deepSteelMat);
    jawTrim.position.set(0, -0.33, 0.44);
    headRoot.add(jawTrim);

    const mouthCavity = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.34, 0.56), boreBlackMat);
    mouthCavity.position.set(0, 0.02, 0.35);
    headRoot.add(mouthCavity);

    [-0.27, -0.13, 0.13, 0.27].forEach((tx) => {
      const topFang = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.16, 4), fangWhiteMat);
      topFang.rotation.z = Math.PI;
      topFang.position.set(tx, 0.13, 0.78);
      headRoot.add(topFang);

      const botFang = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.13, 4), fangWhiteMat);
      botFang.position.set(tx, -0.11, 0.78);
      headRoot.add(botFang);
    });

    // --- STEPPED BOMB-CANNON PROTRUDING OUT OF EACH MOUTH ---
    const mouthCannon = new THREE.Group();
    mouthCannon.position.set(0, 0.02, 0.48);
    headRoot.add(mouthCannon);

    const cStage1Geo = new THREE.CylinderGeometry(0.26, 0.26, 0.36, 14);
    cStage1Geo.rotateX(Math.PI / 2);
    const cStage1 = new THREE.Mesh(cStage1Geo, deepSteelMat);
    cStage1.position.z = 0.12;
    mouthCannon.add(cStage1);

    const cStage2Geo = new THREE.CylinderGeometry(0.22, 0.24, 0.42, 14);
    cStage2Geo.rotateX(Math.PI / 2);
    const cStage2 = new THREE.Mesh(cStage2Geo, darkGunmetalMat);
    cStage2.position.z = 0.42;
    cStage2.castShadow = true;
    mouthCannon.add(cStage2);

    const cMuzzleGeo = new THREE.CylinderGeometry(0.25, 0.21, 0.2, 14);
    cMuzzleGeo.rotateX(Math.PI / 2);
    const cMuzzle = new THREE.Mesh(cMuzzleGeo, deepSteelMat);
    cMuzzle.position.z = 0.68;
    mouthCannon.add(cMuzzle);

    const cBore = new THREE.Mesh(new THREE.CircleGeometry(0.16, 14), boreBlackMat);
    cBore.position.z = 0.785;
    mouthCannon.add(cBore);

    const cEmber = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xf97316 })
    );
    cEmber.position.z = 0.7;
    mouthCannon.add(cEmber);

    const flashGroup = new THREE.Group();
    flashGroup.position.set(0, 0, 0.86);
    flashGroup.visible = false;
    mouthCannon.add(flashGroup);

    const flashCore = new THREE.Mesh(
      new THREE.SphereGeometry(0.26, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xfef08a })
    );
    flashGroup.add(flashCore);

    const flashJetGeo = new THREE.ConeGeometry(0.32, 0.78, 8);
    flashJetGeo.rotateX(Math.PI / 2);
    const flashJet = new THREE.Mesh(
      flashJetGeo,
      new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.9 })
    );
    flashJet.position.z = 0.28;
    flashGroup.add(flashJet);

    const flashRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.34, 0.05, 8, 16),
      new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.85 })
    );
    flashRing.position.z = 0.14;
    flashGroup.add(flashRing);
    scFlashes.push(flashGroup);

    const bombGroup = new THREE.Group();
    bombGroup.position.set(0, 0, 0.82);
    bombGroup.visible = false;
    mouthCannon.add(bombGroup);

    const bombSphere = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), bombIronMat);
    bombGroup.add(bombSphere);

    const bombBand = new THREE.Mesh(
      new THREE.TorusGeometry(0.175, 0.03, 6, 12),
      new THREE.MeshBasicMaterial({ color: 0xef4444 })
    );
    bombGroup.add(bombBand);

    const fuseSpark = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xfacc15 })
    );
    fuseSpark.position.set(0, 0.2, -0.04);
    bombGroup.add(fuseSpark);
    scBombs.push(bombGroup);
  });

  // -------------------------------------------------------
  // 5. ETERNAL CRIMSON-FIRE AURA PARTICLES
  // -------------------------------------------------------
  const aGeo = new THREE.BufferGeometry();
  const aCount = isBaseDisplay ? 46 : 30;
  const aPos = new Float32Array(aCount * 3);
  for (let i = 0; i < aCount; i++) {
    const a = (i / aCount) * Math.PI * 2;
    const r = 1.9 + Math.random() * 0.7;
    aPos[i * 3] = Math.cos(a) * r;
    aPos[i * 3 + 1] = 0.35 + Math.random() * 3.4;
    aPos[i * 3 + 2] = Math.sin(a) * r - 0.35;
  }
  aGeo.setAttribute('position', new THREE.BufferAttribute(aPos, 3));
  const auraParticles = new THREE.Points(
    aGeo,
    new THREE.PointsMaterial({
      color: 0xef4444,
      size: 0.3,
      transparent: true,
      opacity: 0.92,
    })
  );
  mainGroup.add(auraParticles);

  return {
    mainGroup,
    scHeads,
    scLegs,
    scWheels,
    scCartGroup: cartGroup,
    scFlashes,
    scBombs,
    auraParticles,
  };
}



