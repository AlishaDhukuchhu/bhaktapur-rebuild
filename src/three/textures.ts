import * as THREE from 'three';

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

/** Deterministic hash for rich organic micro-grain without flicker */
function hash2d(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  repeatX: number,
  repeatY: number,
  isColor: boolean
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export interface NewariPbrTextures {
  // Backwards-compatible color maps
  brick: THREE.CanvasTexture;
  roofTile: THREE.CanvasTexture;
  carvedWood: THREE.CanvasTexture;
  stone: THREE.CanvasTexture;
  gold: THREE.CanvasTexture;
  plazaBrick: THREE.CanvasTexture;
  // Extended PBR matched maps
  brickBump: THREE.CanvasTexture;
  brickRough: THREE.CanvasTexture;
  roofTileBump: THREE.CanvasTexture;
  roofTileRough: THREE.CanvasTexture;
  carvedWoodBump: THREE.CanvasTexture;
  salBeam: THREE.CanvasTexture;
  salBeamBump: THREE.CanvasTexture;
  stoneBump: THREE.CanvasTexture;
  stoneRough: THREE.CanvasTexture;
  plaster: THREE.CanvasTexture;
  plasterBump: THREE.CanvasTexture;
  goldBump: THREE.CanvasTexture;
  goldRough: THREE.CanvasTexture;
  plazaBrickBump: THREE.CanvasTexture;
  stonePlaza: THREE.CanvasTexture;
  stonePlazaBump: THREE.CanvasTexture;
  toranaArt: THREE.CanvasTexture;
  peacockArt: THREE.CanvasTexture;
}

let cachedTextures: NewariPbrTextures | null = null;

/** Generates a 1024x1024 seamless procedural PBR Newari heritage material suite */
export function getNewariTextures(): NewariPbrTextures {
  if (cachedTextures) return cachedTextures;

  // 1. Dachi Appa Newari Burnished Brick (Albedo + Bump + Roughness)
  const [bC, bCtx] = makeCanvas(512, 512);
  const [bbC, bbCtx] = makeCanvas(512, 512);
  const [brC, brCtx] = makeCanvas(512, 512);

  bCtx.fillStyle = '#4e2215'; // fine recessed mud-mortar
  bCtx.fillRect(0, 0, 512, 512);
  bbCtx.fillStyle = '#262626';
  bbCtx.fillRect(0, 0, 512, 512);
  brCtx.fillStyle = '#dcdcdc';
  brCtx.fillRect(0, 0, 512, 512);

  const bRows = 16;
  const bCols = 6;
  const bh = 512 / bRows;
  const bw = 512 / bCols;
  for (let r = 0; r < bRows; r++) {
    const off = r % 2 === 0 ? 0 : bw * 0.5;
    for (let c = -1; c <= bCols; c++) {
      const h = hash2d(c + 11, r + 3);
      const red = Math.round(142 + h * 40);
      const green = Math.round(52 + h * 22);
      const blue = Math.round(32 + h * 14);
      const x = c * bw + off + 2;
      const y = r * bh + 2;
      const w = bw - 4;
      const ht = bh - 4;

      // Subtle vertical kiln firing gradient inside each brick
      const g = bCtx.createLinearGradient(x, y, x, y + ht);
      g.addColorStop(0, `rgb(${Math.min(255, red + 16)}, ${green + 8}, ${blue + 4})`);
      g.addColorStop(0.7, `rgb(${red}, ${green}, ${blue})`);
      g.addColorStop(1, `rgb(${Math.max(0, red - 20)}, ${Math.max(0, green - 8)}, ${Math.max(0, blue - 6)})`);
      bCtx.fillStyle = g;
      bCtx.fillRect(x, y, w, ht);

      // Fine clay speckle weathering
      for (let s = 0; s < 5; s++) {
        const sx = x + hash2d(c * 7 + s, r * 3) * (w - 3);
        const sy = y + hash2d(c * 3, r * 9 + s) * (ht - 3);
        bCtx.fillStyle = s % 2 === 0 ? 'rgba(60, 22, 12, 0.18)' : 'rgba(255, 200, 155, 0.1)';
        bCtx.fillRect(sx, sy, 3, 2);
      }

      const bumpVal = Math.round(175 + h * 50);
      bbCtx.fillStyle = `rgb(${bumpVal},${bumpVal},${bumpVal})`;
      bbCtx.fillRect(x, y, w, ht);

      const roughVal = Math.round(165 + (1 - h) * 45);
      brCtx.fillStyle = `rgb(${roughVal},${roughVal},${roughVal})`;
      brCtx.fillRect(x, y, w, ht);
    }
  }
  const brick = finalizeTexture(bC, 2, 2, true);
  const brickBump = finalizeTexture(bbC, 2, 2, false);
  const brickRough = finalizeTexture(brC, 2, 2, false);

  // 2. Scalloped Jhingati Terracotta Roof Tiles (Albedo + Bump + Roughness)
  const [rC, rCtx] = makeCanvas(512, 512);
  const [rbC, rbCtx] = makeCanvas(512, 512);
  const [rrC, rrCtx] = makeCanvas(512, 512);

  rCtx.fillStyle = '#471a10';
  rCtx.fillRect(0, 0, 512, 512);
  rbCtx.fillStyle = '#181818';
  rbCtx.fillRect(0, 0, 512, 512);
  rrCtx.fillStyle = '#d0d0d0';
  rrCtx.fillRect(0, 0, 512, 512);

  const tRows = 16;
  const tCols = 16;
  const th = 512 / tRows;
  const tw = 512 / tCols;
  for (let row = 0; row < tRows; row++) {
    const off = row % 2 === 0 ? 0 : tw * 0.5;
    for (let col = -1; col <= tCols; col++) {
      const h = hash2d(col + 5, row + 17);
      const moss = h > 0.86 ? 1 : 0;
      const rr = moss ? 98 : Math.round(118 + h * 36);
      const gg = moss ? 88 : Math.round(42 + h * 20);
      const bb = moss ? 44 : Math.round(24 + h * 12);
      const x = col * tw + off;
      const y = row * th;

      // Corrugated tile rib shading
      const tg = rCtx.createLinearGradient(x, y, x + tw, y);
      tg.addColorStop(0, `rgb(${Math.max(0, rr - 22)}, ${Math.max(0, gg - 10)}, ${Math.max(0, bb - 8)})`);
      tg.addColorStop(0.5, `rgb(${Math.min(255, rr + 20)}, ${gg + 10}, ${bb + 5})`);
      tg.addColorStop(1, `rgb(${Math.max(0, rr - 24)}, ${Math.max(0, gg - 12)}, ${Math.max(0, bb - 8)})`);
      rCtx.fillStyle = tg;
      rCtx.fillRect(x + 1, y + 1, tw - 2, th - 2);

      // Strong overlapping under-course cast shadow
      rCtx.fillStyle = 'rgba(20, 6, 3, 0.45)';
      rCtx.fillRect(x, y + th - 5, tw, 5);

      const bg = rbCtx.createLinearGradient(x, y, x + tw, y);
      bg.addColorStop(0, '#555555');
      bg.addColorStop(0.5, '#f0f0f0');
      bg.addColorStop(1, '#555555');
      rbCtx.fillStyle = bg;
      rbCtx.fillRect(x + 1, y + 1, tw - 2, th - 3);

      const rv = Math.round(145 + (1 - h) * 65);
      rrCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
      rrCtx.fillRect(x + 1, y + 1, tw - 2, th - 2);
    }
  }
  const roofTile = finalizeTexture(rC, 3, 2, true);
  const roofTileBump = finalizeTexture(rbC, 3, 2, false);
  const roofTileRough = finalizeTexture(rrC, 3, 2, false);

  // 3. Carved Aged Sal-Wood Lattice (Ankhijhyal) + Plain Grain Timber
  const [wC, wCtx] = makeCanvas(512, 512);
  const [wbC, wbCtx] = makeCanvas(512, 512);
  wCtx.fillStyle = '#2d180e';
  wCtx.fillRect(0, 0, 512, 512);
  wbCtx.fillStyle = '#505050';
  wbCtx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 128; i++) {
    const h = hash2d(i, 7);
    wCtx.fillStyle = h > 0.5 ? 'rgba(84, 46, 26, 0.25)' : 'rgba(18, 8, 4, 0.28)';
    wCtx.fillRect(i * 4, 0, 2, 512);
    wbCtx.fillStyle = h > 0.5 ? 'rgba(120,120,120,0.4)' : 'rgba(50,50,50,0.4)';
    wbCtx.fillRect(i * 4, 0, 2, 512);
  }
  // Ornate carved diamond lattice bays
  for (let bx = 16; bx < 512; bx += 128) {
    for (let by = 16; by < 512; by += 128) {
      wCtx.fillStyle = '#140a05';
      wCtx.fillRect(bx + 10, by + 10, 76, 86);
      wCtx.strokeStyle = '#6e4024';
      wCtx.lineWidth = 8;
      wCtx.strokeRect(bx + 4, by + 4, 88, 98);
      wbCtx.strokeStyle = '#e8e8e8';
      wbCtx.lineWidth = 8;
      wbCtx.strokeRect(bx + 4, by + 4, 88, 98);

      // Diamond mullions
      wCtx.strokeStyle = '#5e361e';
      wCtx.lineWidth = 3;
      wbCtx.strokeStyle = '#b8b8b8';
      wbCtx.lineWidth = 3;
      for (let d = 0; d < 4; d++) {
        const yOff = by + 18 + d * 20;
        wCtx.beginPath();
        wCtx.moveTo(bx + 10, yOff);
        wCtx.lineTo(bx + 86, yOff);
        wCtx.stroke();
        wbCtx.beginPath();
        wbCtx.moveTo(bx + 10, yOff);
        wbCtx.lineTo(bx + 86, yOff);
        wbCtx.stroke();
      }
      wCtx.beginPath();
      wCtx.moveTo(bx + 48, by + 10);
      wCtx.lineTo(bx + 48, by + 96);
      wCtx.stroke();
      wbCtx.beginPath();
      wbCtx.moveTo(bx + 48, by + 10);
      wbCtx.lineTo(bx + 48, by + 96);
      wbCtx.stroke();
    }
  }
  const carvedWood = finalizeTexture(wC, 2, 1, true);
  const carvedWoodBump = finalizeTexture(wbC, 2, 1, false);

  // Sal-wood beam grain
  const [sbC, sbCtx] = makeCanvas(256, 256);
  const [sbbC, sbbCtx] = makeCanvas(256, 256);
  sbCtx.fillStyle = '#3b2113';
  sbCtx.fillRect(0, 0, 256, 256);
  sbbCtx.fillStyle = '#808080';
  sbbCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 120; i++) {
    const h = hash2d(i, 29);
    sbCtx.fillStyle = h > 0.45 ? 'rgba(92,52,28,0.32)' : 'rgba(20,9,4,0.35)';
    sbCtx.fillRect(0, i * 2.2, 256, 2);
    sbbCtx.fillStyle = h > 0.45 ? 'rgba(180,180,180,0.4)' : 'rgba(60,60,60,0.4)';
    sbbCtx.fillRect(0, i * 2.2, 256, 2);
  }
  const salBeam = finalizeTexture(sbC, 1, 1, true);
  const salBeamBump = finalizeTexture(sbbC, 1, 1, false);

  // 4. Hand-Chiseled Himalayan Ashlar Stone (Albedo + Bump + Roughness)
  const [sC, sCtx] = makeCanvas(512, 512);
  const [stbC, stbCtx] = makeCanvas(512, 512);
  const [strC, strCtx] = makeCanvas(512, 512);
  sCtx.fillStyle = '#5e554b';
  sCtx.fillRect(0, 0, 512, 512);
  stbCtx.fillStyle = '#202020';
  stbCtx.fillRect(0, 0, 512, 512);
  strCtx.fillStyle = '#e4e4e4';
  strCtx.fillRect(0, 0, 512, 512);

  for (let r = 0; r < 8; r++) {
    const y = r * 64;
    const off = r % 2 === 0 ? 0 : 64;
    for (let c = -1; c <= 4; c++) {
      const h = hash2d(c + 13, r + 9);
      const x = c * 128 + off + 2;
      const base = Math.round(126 + h * 36);
      sCtx.fillStyle = `rgb(${base + 4}, ${base - 4}, ${base - 14})`;
      sCtx.fillRect(x, y + 2, 124, 60);
      // Chisel tooling grain
      for (let g = 0; g < 18; g++) {
        const gx = x + hash2d(g, c * 5 + r) * 116;
        const gy = y + 4 + hash2d(r * 7, g + c) * 52;
        sCtx.fillStyle = g % 2 === 0 ? 'rgba(255,248,232,0.12)' : 'rgba(42,34,26,0.15)';
        sCtx.fillRect(gx, gy, 6, 3);
      }
      const bv = Math.round(170 + h * 55);
      stbCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      stbCtx.fillRect(x, y + 2, 124, 60);
      const rv = Math.round(190 + (1 - h) * 40);
      strCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
      strCtx.fillRect(x, y + 2, 124, 60);
    }
  }
  const stone = finalizeTexture(sC, 2, 2, true);
  const stoneBump = finalizeTexture(stbC, 2, 2, false);
  const stoneRough = finalizeTexture(strC, 2, 2, false);

  // 5. Traditional Surkhi-Chuna Lime Plaster (Albedo + Bump)
  const [plC, plCtx] = makeCanvas(512, 512);
  const [plbC, plbCtx] = makeCanvas(512, 512);
  plCtx.fillStyle = '#e6dcc6';
  plCtx.fillRect(0, 0, 512, 512);
  plbCtx.fillStyle = '#888888';
  plbCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) {
    const px = hash2d(i, 1) * 512;
    const py = hash2d(i, 2) * 512;
    const sz = 10 + hash2d(i, 3) * 26;
    const warm = hash2d(i, 4) > 0.5;
    plCtx.fillStyle = warm ? 'rgba(204, 182, 148, 0.14)' : 'rgba(255, 250, 238, 0.14)';
    plCtx.beginPath();
    plCtx.arc(px, py, sz, 0, Math.PI * 2);
    plCtx.fill();
    plbCtx.fillStyle = warm ? 'rgba(110,110,110,0.16)' : 'rgba(170,170,170,0.16)';
    plbCtx.beginPath();
    plbCtx.arc(px, py, sz * 0.8, 0, Math.PI * 2);
    plbCtx.fill();
  }
  const plaster = finalizeTexture(plC, 1, 1, true);
  const plasterBump = finalizeTexture(plbC, 1, 1, false);

  // 6. Hammered Repoussé Gilded Copper (Albedo + Bump + Roughness)
  const [gC, gCtx] = makeCanvas(512, 512);
  const [gbC, gbCtx] = makeCanvas(512, 512);
  const [grC, grCtx] = makeCanvas(512, 512);
  const gGrad = gCtx.createLinearGradient(0, 0, 512, 512);
  gGrad.addColorStop(0, '#f7cf68');
  gGrad.addColorStop(0.45, '#c98e22');
  gGrad.addColorStop(1, '#ffe694');
  gCtx.fillStyle = gGrad;
  gCtx.fillRect(0, 0, 512, 512);
  gbCtx.fillStyle = '#7a7a7a';
  gbCtx.fillRect(0, 0, 512, 512);
  grCtx.fillStyle = '#555555';
  grCtx.fillRect(0, 0, 512, 512);

  for (let y = 32; y < 512; y += 64) {
    for (let x = 32; x < 512; x += 64) {
      gCtx.strokeStyle = 'rgba(120, 68, 8, 0.35)';
      gCtx.lineWidth = 4;
      gCtx.beginPath();
      gCtx.arc(x, y, 20, 0, Math.PI * 2);
      gCtx.stroke();
      gCtx.strokeStyle = 'rgba(255, 240, 175, 0.45)';
      gCtx.lineWidth = 2;
      gCtx.beginPath();
      gCtx.arc(x, y, 12, 0, Math.PI * 2);
      gCtx.stroke();

      gbCtx.strokeStyle = '#ececec';
      gbCtx.lineWidth = 4;
      gbCtx.beginPath();
      gbCtx.arc(x, y, 20, 0, Math.PI * 2);
      gbCtx.stroke();
      grCtx.strokeStyle = '#9e9e9e';
      grCtx.lineWidth = 4;
      grCtx.beginPath();
      grCtx.arc(x, y, 20, 0, Math.PI * 2);
      grCtx.stroke();
    }
  }
  const gold = finalizeTexture(gC, 1, 1, true);
  const goldBump = finalizeTexture(gbC, 1, 1, false);
  const goldRough = finalizeTexture(grC, 1, 1, false);

  // 7. Courtyard Brick & Flagstone Plaza Paving (Albedo + Bump)
  const [pbC, pbCtx] = makeCanvas(512, 512);
  const [pbbC, pbbCtx] = makeCanvas(512, 512);
  pbCtx.fillStyle = '#5b3322';
  pbCtx.fillRect(0, 0, 512, 512);
  pbbCtx.fillStyle = '#242424';
  pbbCtx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 32) {
    for (let x = 0; x < 512; x += 32) {
      const h = hash2d(x, y);
      const v = Math.round((h - 0.5) * 28);
      pbCtx.fillStyle = `rgb(${150 + v}, ${82 + Math.floor(v * 0.6)}, ${56 + Math.floor(v * 0.45)})`;
      pbCtx.fillRect(x + 2, y + 2, 28, 28);
      const bv = Math.round(180 + h * 50);
      pbbCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      pbbCtx.fillRect(x + 2, y + 2, 28, 28);
    }
  }
  const plazaBrick = finalizeTexture(pbC, 20, 13, true);
  const plazaBrickBump = finalizeTexture(pbbC, 20, 13, false);

  const [spC, spCtx] = makeCanvas(512, 512);
  const [spbC, spbCtx] = makeCanvas(512, 512);
  spCtx.fillStyle = '#807465';
  spCtx.fillRect(0, 0, 512, 512);
  spbCtx.fillStyle = '#282828';
  spbCtx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 64) {
    for (let x = 0; x < 512; x += 64) {
      const h = hash2d(x + 3, y + 7);
      const v = Math.round((h - 0.5) * 22);
      spCtx.fillStyle = `rgb(${190 + v}, ${180 + v}, ${164 + v})`;
      spCtx.fillRect(x + 2, y + 2, 60, 60);
      spCtx.fillStyle = 'rgba(255,248,230,0.16)';
      spCtx.fillRect(x + 2, y + 2, 60, 4);
      const bv = Math.round(185 + h * 45);
      spbCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      spbCtx.fillRect(x + 2, y + 2, 60, 60);
    }
  }
  const stonePlaza = finalizeTexture(spC, 6, 5, true);
  const stonePlazaBump = finalizeTexture(spbC, 6, 5, false);

  // 8. Bespoke Procedural Heritage Art: Taleju Bhawani Golden Torana (512x512)
  const [torC, torCtx] = makeCanvas(512, 512);
  const tbg = torCtx.createRadialGradient(256, 360, 20, 256, 300, 280);
  tbg.addColorStop(0, '#ffe484');
  tbg.addColorStop(0.45, '#c98e22');
  tbg.addColorStop(0.85, '#7a490c');
  tbg.addColorStop(1, '#472806');
  torCtx.fillStyle = tbg;
  torCtx.fillRect(0, 0, 512, 512);
  // Concentric flame halo arcs & hammered scrollwork
  for (let r = 240; r >= 80; r -= 26) {
    torCtx.strokeStyle = r % 52 === 0 ? '#ffd86b' : '#5e3408';
    torCtx.lineWidth = r % 52 === 0 ? 5 : 4;
    torCtx.beginPath();
    torCtx.arc(256, 420, r, Math.PI, Math.PI * 2);
    torCtx.stroke();
  }
  // Radiating flame petals around semicircular arch
  for (let i = 0; i <= 16; i++) {
    const a = Math.PI + (i / 16) * Math.PI;
    const fx = 256 + Math.cos(a) * 215;
    const fy = 420 + Math.sin(a) * 215;
    torCtx.fillStyle = i % 2 === 0 ? '#ffdf75' : '#e0a52d';
    torCtx.beginPath();
    torCtx.arc(fx, fy, 12, 0, Math.PI * 2);
    torCtx.fill();
    torCtx.strokeStyle = '#4f2c07';
    torCtx.lineWidth = 2;
    torCtx.stroke();
  }
  // Stylized multi-armed deity silhouette (Taleju) at center
  torCtx.fillStyle = '#ffea9c';
  torCtx.beginPath();
  torCtx.arc(256, 250, 28, 0, Math.PI * 2);
  torCtx.fill();
  torCtx.fillStyle = '#d99924';
  torCtx.beginPath();
  torCtx.moveTo(212, 410);
  torCtx.lineTo(238, 280);
  torCtx.lineTo(274, 280);
  torCtx.lineTo(300, 410);
  torCtx.closePath();
  torCtx.fill();
  // Radiating sacred arms
  torCtx.strokeStyle = '#ffe17d';
  torCtx.lineWidth = 7;
  for (let k = -3; k <= 3; k++) {
    if (k === 0) continue;
    const ang = -Math.PI / 2 + k * 0.36;
    torCtx.beginPath();
    torCtx.moveTo(256, 315);
    torCtx.lineTo(256 + Math.cos(ang) * 98, 315 + Math.sin(ang) * 74);
    torCtx.stroke();
  }
  // Apex Garuda crown motif
  torCtx.fillStyle = '#ffe694';
  torCtx.beginPath();
  torCtx.moveTo(256, 130);
  torCtx.lineTo(286, 196);
  torCtx.lineTo(256, 182);
  torCtx.lineTo(226, 196);
  torCtx.closePath();
  torCtx.fill();
  const toranaArt = finalizeTexture(torC, 1, 1, true);

  // 9. Bespoke Procedural Heritage Art: Carved Sal-Wood Peacock Window (Mayur Jhyal)
  const [pkC, pkCtx] = makeCanvas(512, 512);
  pkCtx.fillStyle = '#241209';
  pkCtx.fillRect(0, 0, 512, 512);
  // Outer carved floral mahogany frame
  pkCtx.strokeStyle = '#5c331b';
  pkCtx.lineWidth = 42;
  pkCtx.strokeRect(21, 21, 470, 470);
  pkCtx.strokeStyle = '#874f2b';
  pkCtx.lineWidth = 6;
  pkCtx.strokeRect(46, 46, 420, 420);
  // Geometric diamond latticework (Ankhijhyal)
  pkCtx.strokeStyle = '#663a20';
  pkCtx.lineWidth = 5;
  for (let i = -512; i <= 1024; i += 44) {
    pkCtx.beginPath();
    pkCtx.moveTo(i, 48);
    pkCtx.lineTo(i + 416, 464);
    pkCtx.stroke();
    pkCtx.beginPath();
    pkCtx.moveTo(i, 464);
    pkCtx.lineTo(i + 416, 48);
    pkCtx.stroke();
  }
  // Dark central medallion for the sculpted Peacock
  pkCtx.fillStyle = '#1c0e07';
  pkCtx.beginPath();
  pkCtx.arc(256, 256, 132, 0, Math.PI * 2);
  pkCtx.fill();
  pkCtx.strokeStyle = '#a86b3a';
  pkCtx.lineWidth = 9;
  pkCtx.stroke();
  // Fanned carved peacock tail feathers
  for (let i = -5; i <= 5; i++) {
    const a = -Math.PI / 2 + i * 0.24;
    const fx = 256 + Math.cos(a) * 96;
    const fy = 266 + Math.sin(a) * 96;
    pkCtx.strokeStyle = '#8c552e';
    pkCtx.lineWidth = 5;
    pkCtx.beginPath();
    pkCtx.moveTo(256, 290);
    pkCtx.lineTo(fx, fy);
    pkCtx.stroke();
    pkCtx.fillStyle = '#1f5e5c';
    pkCtx.beginPath();
    pkCtx.arc(fx, fy, 15, 0, Math.PI * 2);
    pkCtx.fill();
    pkCtx.fillStyle = '#d9a441';
    pkCtx.beginPath();
    pkCtx.arc(fx, fy, 7, 0, Math.PI * 2);
    pkCtx.fill();
  }
  // Central peacock torso & neck
  pkCtx.fillStyle = '#734224';
  pkCtx.beginPath();
  pkCtx.ellipse(256, 298, 22, 42, 0, 0, Math.PI * 2);
  pkCtx.fill();
  pkCtx.fillStyle = '#b8763e';
  pkCtx.beginPath();
  pkCtx.arc(256, 240, 14, 0, Math.PI * 2);
  pkCtx.fill();
  const peacockArt = finalizeTexture(pkC, 1, 1, true);

  cachedTextures = {
    brick,
    roofTile,
    carvedWood,
    stone,
    gold,
    plazaBrick,
    brickBump,
    brickRough,
    roofTileBump,
    roofTileRough,
    carvedWoodBump,
    salBeam,
    salBeamBump,
    stoneBump,
    stoneRough,
    plaster,
    plasterBump,
    goldBump,
    goldRough,
    plazaBrickBump,
    stonePlaza,
    stonePlazaBump,
    toranaArt,
    peacockArt,
  };
  return cachedTextures;
}

const detailTextureCache = new Map<string, THREE.Texture>();
const detailLoader = new THREE.TextureLoader();

/** Lazy-loads bespoke generated architectural relief textures (Taleju Torana, Peacock Window) */
export function getDetailTexture(url: string): THREE.Texture {
  const existing = detailTextureCache.get(url);
  if (existing) return existing;
  const tex = detailLoader.load(url);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  detailTextureCache.set(url, tex);
  return tex;
}
