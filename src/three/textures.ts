import * as THREE from 'three';

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

let cachedTextures: {
  brick: THREE.CanvasTexture;
  roofTile: THREE.CanvasTexture;
  carvedWood: THREE.CanvasTexture;
  stone: THREE.CanvasTexture;
  gold: THREE.CanvasTexture;
  plazaBrick: THREE.CanvasTexture;
} | null = null;

export function getNewariTextures() {
  if (cachedTextures) return cachedTextures;

  // 1. Dachi Appa Newari Red Brick Texture
  const [brickCanvas, bCtx] = makeCanvas(256, 256);
  bCtx.fillStyle = '#5c2618'; // mortar
  bCtx.fillRect(0, 0, 256, 256);
  const rows = 8;
  const cols = 4;
  const bh = 256 / rows;
  const bw = 256 / cols;
  for (let r = 0; r < rows; r++) {
    const offset = r % 2 === 0 ? 0 : bw / 2;
    for (let c = -1; c <= cols; c++) {
      const shade = ((r * 7 + c * 13) % 5) * 6;
      bCtx.fillStyle = `rgb(${156 + shade}, ${58 + Math.floor(shade / 2)}, ${35 + Math.floor(shade / 3)})`;
      bCtx.fillRect(c * bw + offset + 2, r * bh + 2, bw - 4, bh - 4);
      // Subtle top highlight
      bCtx.fillStyle = 'rgba(255, 190, 140, 0.08)';
      bCtx.fillRect(c * bw + offset + 2, r * bh + 2, bw - 4, 4);
    }
  }
  const brick = new THREE.CanvasTexture(brickCanvas);
  brick.wrapS = brick.wrapT = THREE.RepeatWrapping;
  brick.repeat.set(2, 2);
  brick.colorSpace = THREE.SRGBColorSpace;

  // 2. Jhingati Terracotta Roof Tile Texture
  const [roofCanvas, rCtx] = makeCanvas(256, 256);
  rCtx.fillStyle = '#692516';
  rCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 16) {
    for (let x = 0; x < 256; x += 16) {
      const v = ((x + y) % 32 === 0 ? 10 : 0);
      rCtx.fillStyle = `rgb(${128 + v}, ${45 + Math.floor(v / 2)}, ${26 + Math.floor(v / 3)})`;
      rCtx.fillRect(x + 1, y + 1, 14, 14);
      rCtx.fillStyle = 'rgba(0,0,0,0.22)';
      rCtx.fillRect(x, y + 13, 16, 3);
    }
  }
  const roofTile = new THREE.CanvasTexture(roofCanvas);
  roofTile.wrapS = roofTile.wrapT = THREE.RepeatWrapping;
  roofTile.repeat.set(3, 2);
  roofTile.colorSpace = THREE.SRGBColorSpace;

  // 3. Carved Dark Sal Wood Lattice Texture
  const [woodCanvas, wCtx] = makeCanvas(256, 256);
  wCtx.fillStyle = '#331c11';
  wCtx.fillRect(0, 0, 256, 256);
  // Vertical wood grain
  for (let i = 0; i < 64; i++) {
    wCtx.fillStyle = i % 2 === 0 ? 'rgba(90, 50, 30, 0.25)' : 'rgba(20, 10, 5, 0.22)';
    wCtx.fillRect(i * 4, 0, 2, 256);
  }
  // Carved lattice windows pattern
  wCtx.strokeStyle = '#6e4228';
  wCtx.lineWidth = 4;
  for (let x = 16; x < 256; x += 64) {
    for (let y = 16; y < 256; y += 64) {
      wCtx.strokeRect(x, y, 40, 44);
      wCtx.fillStyle = '#1d0f08';
      wCtx.fillRect(x + 4, y + 4, 32, 36);
      // Cross lattice
      wCtx.beginPath();
      wCtx.moveTo(x + 4, y + 22);
      wCtx.lineTo(x + 36, y + 22);
      wCtx.moveTo(x + 20, y + 4);
      wCtx.lineTo(x + 20, y + 40);
      wCtx.strokeStyle = '#7d4d30';
      wCtx.lineWidth = 2;
      wCtx.stroke();
    }
  }
  const carvedWood = new THREE.CanvasTexture(woodCanvas);
  carvedWood.wrapS = carvedWood.wrapT = THREE.RepeatWrapping;
  carvedWood.repeat.set(2, 1);
  carvedWood.colorSpace = THREE.SRGBColorSpace;

  // 4. Aged Himalayan Stone Texture
  const [stoneCanvas, sCtx] = makeCanvas(256, 256);
  sCtx.fillStyle = '#8b7d6f';
  sCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) {
    for (let x = 0; x < 256; x += 64) {
      const ox = (y / 32) % 2 === 0 ? 0 : 32;
      const tone = 122 + ((x * 3 + y * 5) % 24);
      sCtx.fillStyle = `rgb(${tone}, ${tone - 9}, ${tone - 18})`;
      sCtx.fillRect((x + ox) % 256 + 1, y + 1, 62, 30);
    }
  }
  const stone = new THREE.CanvasTexture(stoneCanvas);
  stone.wrapS = stone.wrapT = THREE.RepeatWrapping;
  stone.repeat.set(2, 2);
  stone.colorSpace = THREE.SRGBColorSpace;

  // 5. Repoussé Hammered Gold Texture
  const [goldCanvas, gCtx] = makeCanvas(256, 256);
  const grad = gCtx.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0, '#f0c45c');
  grad.addColorStop(0.5, '#c9932e');
  grad.addColorStop(1, '#ffe082');
  gCtx.fillStyle = grad;
  gCtx.fillRect(0, 0, 256, 256);
  gCtx.strokeStyle = 'rgba(120, 72, 10, 0.32)';
  gCtx.lineWidth = 3;
  for (let y = 24; y < 256; y += 48) {
    for (let x = 24; x < 256; x += 48) {
      gCtx.beginPath();
      gCtx.arc(x, y, 14, 0, Math.PI * 2);
      gCtx.stroke();
    }
  }
  const gold = new THREE.CanvasTexture(goldCanvas);
  gold.wrapS = gold.wrapT = THREE.RepeatWrapping;
  gold.colorSpace = THREE.SRGBColorSpace;

  // 6. Bhaktapur Durbar Square Paved Brick Courtyard Texture
  const [plazaCanvas, pCtx] = makeCanvas(512, 512);
  pCtx.fillStyle = '#6c3e2c';
  pCtx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 32) {
    for (let x = 0; x < 512; x += 32) {
      const shade = ((x * 5 + y * 9) % 20) - 10;
      pCtx.fillStyle = `rgb(${135 + shade}, ${76 + Math.floor(shade * 0.7)}, ${54 + Math.floor(shade * 0.5)})`;
      pCtx.fillRect(x + 2, y + 2, 28, 28);
    }
  }
  const plazaBrick = new THREE.CanvasTexture(plazaCanvas);
  plazaBrick.wrapS = plazaBrick.wrapT = THREE.RepeatWrapping;
  plazaBrick.repeat.set(18, 18);
  plazaBrick.colorSpace = THREE.SRGBColorSpace;

  cachedTextures = { brick, roofTile, carvedWood, stone, gold, plazaBrick };
  return cachedTextures;
}
