import * as THREE from 'three';

const spriteCache = new Map<string, Promise<THREE.CanvasTexture>>();

/**
 * Loads a hand-painted isometric sprite PNG and removes its exterior white background
 * via edge-connected flood fill (preserving interior whitewashed walls & highlights).
 */
export function loadIsometricSprite(url: string): Promise<THREE.CanvasTexture> {
  const existing = spriteCache.get(url);
  if (existing) return existing;

  const promise = new Promise<THREE.CanvasTexture>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const maxDim = 1024;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));

      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
      ctx.drawImage(img, 0, 0, w, h);

      const imageData = ctx.getImageData(0, 0, w, h);
      const data = imageData.data;
      const visited = new Uint8Array(w * h);
      const queue = new Int32Array(w * h);
      let head = 0;
      let tail = 0;

      const isBgColor = (idx: number) => {
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        // Near-white or very pale neutral studio background
        return r > 228 && g > 224 && b > 218 && max - min < 26;
      };

      const enqueue = (x: number, y: number) => {
        const p = y * w + x;
        if (visited[p]) return;
        const idx = p * 4;
        if (isBgColor(idx)) {
          visited[p] = 1;
          queue[tail++] = p;
        }
      };

      // Seed flood-fill from all four borders
      for (let x = 0; x < w; x++) {
        enqueue(x, 0);
        enqueue(x, h - 1);
      }
      for (let y = 0; y < h; y++) {
        enqueue(0, y);
        enqueue(w - 1, y);
      }

      while (head < tail) {
        const p = queue[head++];
        const idx = p * 4;
        data[idx + 3] = 0;

        const x = p % w;
        const y = (p - x) / w;
        if (x > 0) enqueue(x - 1, y);
        if (x < w - 1) enqueue(x + 1, y);
        if (y > 0) enqueue(x, y - 1);
        if (y < h - 1) enqueue(x, y + 1);
      }

      // Soft 1-pixel fringe feathering on pixels adjacent to transparent background
      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          const p = y * w + x;
          if (visited[p]) continue;
          const idx = p * 4;
          const touchesBg =
            visited[p - 1] || visited[p + 1] || visited[p - w] || visited[p + w];
          if (touchesBg) {
            const lum = (data[idx] + data[idx + 1] + data[idx + 2]) / 3;
            if (lum > 210) {
              data[idx + 3] = Math.max(0, Math.round((245 - lum) * 4));
            }
          }
        }
      }

      ctx.putImageData(imageData, 0, 0);

      // Compute tight opaque bounding box so the bottom edge of the building sits flush on pixel row h-1
      let minX = w;
      let minY = h;
      let maxX = -1;
      let maxY = -1;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const a = data[(y * w + x) * 4 + 3];
          if (a > 24) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }

      let finalCanvas = canvas;
      if (maxX >= minX && maxY >= minY) {
        const padSide = 4;
        const padTop = 4;
        const cropW = maxX - minX + 1;
        const cropH = maxY - minY + 1;
        const outW = cropW + padSide * 2;
        const outH = cropH + padTop; // 0px bottom margin so painted base rests directly on ground plane

        const cropped = document.createElement('canvas');
        cropped.width = outW;
        cropped.height = outH;
        const cCtx = cropped.getContext('2d')!;
        cCtx.drawImage(canvas, minX, minY, cropW, cropH, padSide, padTop, cropW, cropH);
        finalCanvas = cropped;
      }

      const tex = new THREE.CanvasTexture(finalCanvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.anisotropy = 8;
      tex.userData.aspect = finalCanvas.width / Math.max(1, finalCanvas.height);
      tex.needsUpdate = true;
      resolve(tex);
    };
    img.onerror = (err) => reject(err);
    img.src = url;
  });

  spriteCache.set(url, promise);
  return promise;
}

let cachedPlazaTextures: {
  stoneTiles: THREE.CanvasTexture;
  brickWalkway: THREE.CanvasTexture;
  flowerGrass: THREE.CanvasTexture;
  mandalaInlay: THREE.CanvasTexture;
} | null = null;

/** Hand-painted isometric ground tile textures inspired by Bhaktapur Durbar & Taumadhi Square */
export function getIsometricPlazaTextures() {
  if (cachedPlazaTextures) return cachedPlazaTextures;

  // 1. Hand-painted pale grey-beige Bhaktapur flagstone courtyard tiles
  const stoneCanvas = document.createElement('canvas');
  stoneCanvas.width = 512;
  stoneCanvas.height = 512;
  const sCtx = stoneCanvas.getContext('2d')!;
  sCtx.fillStyle = '#9e9280'; // grout
  sCtx.fillRect(0, 0, 512, 512);
  const step = 64;
  for (let y = 0; y < 512; y += step) {
    for (let x = 0; x < 512; x += step) {
      const seed = (x * 7 + y * 13) % 19;
      const v = seed - 9;
      sCtx.fillStyle = `rgb(${198 + v}, ${190 + v}, ${174 + Math.floor(v * 0.8)})`;
      sCtx.fillRect(x + 2, y + 2, step - 4, step - 4);
      // Warm hand-painted bevel highlight & subtle shadow
      sCtx.fillStyle = 'rgba(255, 250, 238, 0.24)';
      sCtx.fillRect(x + 2, y + 2, step - 4, 4);
      sCtx.fillStyle = 'rgba(85, 68, 52, 0.14)';
      sCtx.fillRect(x + 2, y + step - 6, step - 4, 4);
    }
  }
  const stoneTiles = new THREE.CanvasTexture(stoneCanvas);
  stoneTiles.wrapS = stoneTiles.wrapT = THREE.RepeatWrapping;
  stoneTiles.repeat.set(10, 10);
  stoneTiles.colorSpace = THREE.SRGBColorSpace;
  stoneTiles.anisotropy = 8;

  // 2. Warm terracotta Newari brick promenade walkway
  const brickCanvas = document.createElement('canvas');
  brickCanvas.width = 512;
  brickCanvas.height = 512;
  const bCtx = brickCanvas.getContext('2d')!;
  bCtx.fillStyle = '#783f29';
  bCtx.fillRect(0, 0, 512, 512);
  const bh = 32;
  const bw = 64;
  for (let row = 0; row < 16; row++) {
    const offset = row % 2 === 0 ? 0 : bw / 2;
    for (let col = -1; col <= 8; col++) {
      const v = ((row * 11 + col * 7) % 17) - 8;
      bCtx.fillStyle = `rgb(${188 + v}, ${106 + Math.floor(v * 0.6)}, ${72 + Math.floor(v * 0.4)})`;
      bCtx.fillRect(col * bw + offset + 2, row * bh + 2, bw - 4, bh - 4);
      bCtx.fillStyle = 'rgba(255, 224, 185, 0.15)';
      bCtx.fillRect(col * bw + offset + 2, row * bh + 2, bw - 4, 3);
    }
  }
  const brickWalkway = new THREE.CanvasTexture(brickCanvas);
  brickWalkway.wrapS = brickWalkway.wrapT = THREE.RepeatWrapping;
  brickWalkway.repeat.set(9, 9);
  brickWalkway.colorSpace = THREE.SRGBColorSpace;
  brickWalkway.anisotropy = 8;

  // 3. Hand-painted sunlit Himalayan grass with tiny wildflowers
  const grassCanvas = document.createElement('canvas');
  grassCanvas.width = 512;
  grassCanvas.height = 512;
  const gCtx = grassCanvas.getContext('2d')!;
  gCtx.fillStyle = '#7ca34b';
  gCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 650; i++) {
    const gx = (i * 97) % 512;
    const gy = (i * 151) % 512;
    gCtx.fillStyle = i % 2 === 0 ? 'rgba(98, 138, 52, 0.55)' : 'rgba(146, 184, 82, 0.45)';
    gCtx.beginPath();
    gCtx.arc(gx, gy, 5 + (i % 8), 0, Math.PI * 2);
    gCtx.fill();
  }
  const flowerColors = ['#fff6cc', '#ffd166', '#f4978e', '#ffffff'];
  for (let i = 0; i < 120; i++) {
    const fx = (i * 173 + 29) % 500 + 6;
    const fy = (i * 211 + 41) % 500 + 6;
    gCtx.fillStyle = flowerColors[i % flowerColors.length];
    gCtx.beginPath();
    gCtx.arc(fx, fy, 2.5, 0, Math.PI * 2);
    gCtx.fill();
  }
  const flowerGrass = new THREE.CanvasTexture(grassCanvas);
  flowerGrass.wrapS = flowerGrass.wrapT = THREE.RepeatWrapping;
  flowerGrass.repeat.set(16, 14);
  flowerGrass.colorSpace = THREE.SRGBColorSpace;

  // 4. Painted courtyard lotus mandala stone inlay (like the reference plaza!)
  const mCanvas = document.createElement('canvas');
  mCanvas.width = 256;
  mCanvas.height = 256;
  const mCtx = mCanvas.getContext('2d')!;
  mCtx.clearRect(0, 0, 256, 256);
  mCtx.translate(128, 128);
  mCtx.strokeStyle = 'rgba(181, 109, 54, 0.65)';
  mCtx.lineWidth = 6;
  mCtx.beginPath();
  mCtx.arc(0, 0, 96, 0, Math.PI * 2);
  mCtx.stroke();
  mCtx.strokeStyle = 'rgba(219, 165, 68, 0.72)';
  mCtx.lineWidth = 4;
  for (let i = 0; i < 8; i++) {
    mCtx.rotate(Math.PI / 4);
    mCtx.beginPath();
    mCtx.moveTo(22, 0);
    mCtx.quadraticCurveTo(56, -24, 88, 0);
    mCtx.quadraticCurveTo(56, 24, 22, 0);
    mCtx.stroke();
  }
  mCtx.fillStyle = 'rgba(201, 114, 58, 0.55)';
  mCtx.beginPath();
  mCtx.arc(0, 0, 18, 0, Math.PI * 2);
  mCtx.fill();
  const mandalaInlay = new THREE.CanvasTexture(mCanvas);
  mandalaInlay.colorSpace = THREE.SRGBColorSpace;

  cachedPlazaTextures = { stoneTiles, brickWalkway, flowerGrass, mandalaInlay };
  return cachedPlazaTextures;
}
