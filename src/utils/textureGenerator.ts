import * as THREE from 'three';

/**
 * Procedurally generates a Roblox-style grass texture with optional classic round studs.
 */
export function createStudGrassTexture(baseColorHex: string, showStuds: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Fill base grass color
  ctx.fillStyle = baseColorHex;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle checkerboard variation
  const tileSize = 64;
  for (let x = 0; x < 512; x += tileSize) {
    for (let y = 0; y < 512; y += tileSize) {
      if ((x / tileSize + y / tileSize) % 2 === 0) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.035)';
        ctx.fillRect(x, y, tileSize, tileSize);
      } else {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.035)';
        ctx.fillRect(x, y, tileSize, tileSize);
      }

      if (showStuds) {
        // Draw Roblox style stud
        const cx = x + tileSize / 2;
        const cy = y + tileSize / 2;
        const radius = 16;

        // Stud drop shadow
        ctx.beginPath();
        ctx.arc(cx, cy + 2, radius, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
        ctx.fill();

        // Stud top bevel
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
        ctx.fill();

        // Stud inner circle
        ctx.beginPath();
        ctx.arc(cx, cy, radius - 3, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.06)';
        ctx.fill();
      }
    }
  }

  // Border outline for tile
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.08)';
  ctx.lineWidth = 2;
  ctx.strokeRect(0, 0, 512, 512);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

/**
 * Creates the red central pathway / conveyor texture.
 * Vibrant red in the middle with striped hazard borders.
 */
export function createRedPathTexture(pathColorHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Main red runway
  ctx.fillStyle = pathColorHex;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle directional conveyor tread / slat lines
  const slatHeight = 32;
  for (let y = 0; y < 512; y += slatHeight) {
    if ((y / slatHeight) % 2 === 0) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.08)';
      ctx.fillRect(0, y, 512, slatHeight);
    }
  }

  // Yellow & black warning hazard border on left edge (40px wide)
  drawHazardStripe(ctx, 0, 0, 40, 512);

  // Yellow & black warning hazard border on right edge (40px wide)
  drawHazardStripe(ctx, 472, 0, 40, 512);

  // Center dashed bright yellow line
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 10;
  ctx.setLineDash([36, 24]);
  ctx.beginPath();
  ctx.moveTo(256, 0);
  ctx.lineTo(256, 512);
  ctx.stroke();
  ctx.setLineDash([]); // reset

  // Glowing white edge seams
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(40, 0);
  ctx.lineTo(40, 512);
  ctx.moveTo(472, 0);
  ctx.lineTo(472, 512);
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

function drawHazardStripe(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  // Background yellow
  ctx.fillStyle = '#eab308';
  ctx.fillRect(x, y, w, h);

  // Black diagonal stripes
  ctx.fillStyle = '#18181b';
  const stripeWidth = 24;
  for (let cy = -w; cy < h + w; cy += stripeWidth * 2) {
    ctx.beginPath();
    ctx.moveTo(x, cy);
    ctx.lineTo(x + w, cy + w);
    ctx.lineTo(x + w, cy + w + stripeWidth);
    ctx.lineTo(x, cy + stripeWidth);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Creates texture for boundary walls with block / panel joints.
 */
export function createWallTexture(wallColorHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = wallColorHex;
  ctx.fillRect(0, 0, 512, 512);

  // Block grid lines
  const blockW = 128;
  const blockH = 64;

  ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.lineWidth = 3;

  for (let row = 0; row < 512 / blockH; row++) {
    const y = row * blockH;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();

    const offsetX = (row % 2) * (blockW / 2);
    for (let col = -1; col < 512 / blockW + 1; col++) {
      const x = col * blockW + offsetX;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + blockH);
      ctx.stroke();
    }
  }

  // Top highlight
  ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
  ctx.fillRect(0, 0, 512, 16);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

/**
 * Classic Roblox smiley face for the avatar head.
 */
export function createFaceTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // Fill yellow head color
  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 0, 256, 256);

  // Draw classic Roblox smiley eyes (two vertical rounded pill shapes)
  ctx.fillStyle = '#18181b';
  // Left eye
  ctx.beginPath();
  ctx.roundRect(65, 80, 24, 42, 12);
  ctx.fill();

  // Right eye
  ctx.beginPath();
  ctx.roundRect(167, 80, 24, 42, 12);
  ctx.fill();

  // Wide friendly smile
  ctx.lineWidth = 14;
  ctx.strokeStyle = '#18181b';
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(128, 120, 60, 0.25 * Math.PI, 0.75 * Math.PI, false);
  ctx.stroke();

  return new THREE.CanvasTexture(canvas);
}

/**
 * Procedural Swiss & Cheddar Cheese Texture for the Chesse Event.
 * Rich golden cheddar base with swiss cheese crater holes and bevels.
 */
export function createCheeseFloorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // 1. Rich warm cheddar cheese base
  ctx.fillStyle = '#f59e0b'; // Amber cheddar
  ctx.fillRect(0, 0, 512, 512);

  // 2. Subtle lighter cheese curds variation
  const tileSize = 64;
  for (let x = 0; x < 512; x += tileSize) {
    for (let y = 0; y < 512; y += tileSize) {
      if ((x / tileSize + y / tileSize) % 2 === 0) {
        ctx.fillStyle = '#fbbf24'; // Lighter yellow cheddar
        ctx.fillRect(x, y, tileSize, tileSize);
      }
    }
  }

  // 3. Swiss cheese circular craters / holes scattered across the tile
  const holes = [
    { x: 70, y: 80, r: 28 },
    { x: 210, y: 140, r: 42 },
    { x: 380, y: 70, r: 22 },
    { x: 120, y: 280, r: 35 },
    { x: 310, y: 270, r: 48 },
    { x: 450, y: 220, r: 26 },
    { x: 60, y: 440, r: 32 },
    { x: 230, y: 420, r: 30 },
    { x: 410, y: 410, r: 44 },
    { x: 490, y: 490, r: 36 },
    { x: 20, y: 20, r: 24 },
  ];

  holes.forEach(({ x, y, r }) => {
    // Outer shadow / rim
    ctx.beginPath();
    ctx.arc(x, y + 2, r, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(120, 53, 15, 0.45)'; // Dark amber shadow
    ctx.fill();

    // Deep interior crater hole
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = '#b45309'; // Deep darker cheese hole
    ctx.fill();

    // Inner shadow at top of hole
    ctx.beginPath();
    ctx.arc(x - 2, y - 2, r * 0.75, 0, Math.PI * 2);
    ctx.fillStyle = '#92400e';
    ctx.fill();

    // Bottom highlight rim
    ctx.beginPath();
    ctx.arc(x, y + 2, r * 0.9, 0.2 * Math.PI, 0.8 * Math.PI);
    ctx.strokeStyle = '#fde68a'; // Creamy highlight
    ctx.lineWidth = 3;
    ctx.stroke();
  });

  // 4. Subtle cheese bubbles and studs
  for (let b = 0; b < 16; b++) {
    const bx = (b * 67 + 35) % 500;
    const by = (b * 93 + 45) % 500;
    ctx.beginPath();
    ctx.arc(bx, by, 7, 0, Math.PI * 2);
    ctx.fillStyle = '#fef08a';
    ctx.fill();
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  // 5. Grid boundary line
  ctx.strokeStyle = 'rgba(180, 83, 9, 0.15)';
  ctx.lineWidth = 2;
  ctx.strokeRect(0, 0, 512, 512);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}
