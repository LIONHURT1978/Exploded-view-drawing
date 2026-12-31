import * as THREE from 'three';

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 120);
  grad.addColorStop(0, 'rgba(15, 25, 40, 0.36)');
  grad.addColorStop(0.55, 'rgba(15, 25, 40, 0.12)');
  grad.addColorStop(1, 'rgba(15, 25, 40, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createTvScreenTexture(maxAniso: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(1024, 576);
  const bg = ctx.createLinearGradient(0, 0, 1024, 576);
  bg.addColorStop(0, '#0C1B33');
  bg.addColorStop(0.45, '#193C6E');
  bg.addColorStop(1, '#0F2544');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 576);

  // Subtle calibration grid
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= 1024; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 576);
    ctx.stroke();
  }
  for (let y = 0; y <= 576; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1024, y);
    ctx.stroke();
  }

  // Stylized SMPTE-inspired modern color bars
  const colors = ['#E6EEF8', '#F2C14E', '#3AB7BF', '#4CAF50', '#E06D53', '#3D7CE0'];
  colors.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.globalAlpha = 0.88;
    ctx.fillRect(88 + i * 140, 120, 128, 220);
  });
  ctx.globalAlpha = 1;

  // Resolution frame bars
  ctx.strokeStyle = 'rgba(255,255,255,0.4)';
  ctx.lineWidth = 2;
  ctx.strokeRect(64, 64, 896, 448);

  // Center circle reticle
  ctx.beginPath();
  ctx.arc(512, 230, 88, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Bottom color ramp
  const ramp = ctx.createLinearGradient(88, 0, 936, 0);
  ramp.addColorStop(0, '#090D16');
  ramp.addColorStop(1, '#FFFFFF');
  ctx.fillStyle = ramp;
  ctx.fillRect(88, 390, 848, 36);

  ctx.fillStyle = 'rgba(230,238,248,0.85)';
  ctx.font = '600 22px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('4K OLED · 3840 × 2160 · HDR CALIBRATION', 512, 474);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

export function createLedArrayTexture(maxAniso: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 288);
  ctx.fillStyle = '#E8EDF3';
  ctx.fillRect(0, 0, 512, 288);

  ctx.strokeStyle = '#B8C4D4';
  ctx.lineWidth = 2;
  const cols = 12;
  const rows = 6;
  for (let r = 0; r < rows; r++) {
    const y = 26 + r * 46;
    ctx.beginPath();
    ctx.moveTo(20, y);
    ctx.lineTo(492, y);
    ctx.stroke();
    for (let c = 0; c < cols; c++) {
      const x = 28 + c * 41.5;
      const g = ctx.createRadialGradient(x, y, 2, x, y, 13);
      g.addColorStop(0, '#FFFFFF');
      g.addColorStop(0.35, '#FFF3C4');
      g.addColorStop(0.65, 'rgba(255,220,120,0.4)');
      g.addColorStop(1, 'rgba(255,220,120,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, 13, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FFE082';
      ctx.fillRect(x - 3.5, y - 3.5, 7, 7);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

export function createPcbTexture(baseHex: string, traceHex: string, maxAniso: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 320);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 320);

  ctx.strokeStyle = traceHex;
  ctx.lineWidth = 2;
  ctx.globalAlpha = 0.55;
  for (let i = 0; i < 42; i++) {
    const y = 12 + ((i * 7.2) % 296);
    const x1 = 16 + ((i * 37) % 180);
    const x2 = x1 + 60 + ((i * 53) % 220);
    ctx.beginPath();
    ctx.moveTo(x1, y);
    ctx.lineTo(Math.min(x2, 496), y);
    ctx.lineTo(Math.min(x2 + 20, 496), Math.min(y + 18, 308));
    ctx.stroke();
  }
  ctx.globalAlpha = 0.85;
  for (let i = 0; i < 65; i++) {
    const x = 18 + ((i * 73) % 476);
    const y = 18 + ((i * 41) % 284);
    ctx.fillStyle = '#D4AF37';
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = baseHex;
    ctx.beginPath();
    ctx.arc(x, y, 1.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

export function createWatchDialTexture(maxAniso: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  const cx = 256;
  const cy = 256;

  // Radial sunburst slate dial
  const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, 250);
  grad.addColorStop(0, '#F7F9FC');
  grad.addColorStop(0.72, '#E6EBF2');
  grad.addColorStop(1, '#CFD8E4');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle concentric guilloche rings
  ctx.strokeStyle = 'rgba(20, 30, 50, 0.06)';
  ctx.lineWidth = 1;
  for (let r = 24; r < 236; r += 8) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Outer minute track
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
    const isMajor = i % 5 === 0;
    const r1 = isMajor ? 188 : 206;
    const r2 = 224;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
    ctx.strokeStyle = isMajor ? '#141920' : '#4E5B6E';
    ctx.lineWidth = isMajor ? 6 : 2;
    ctx.stroke();
  }

  // Sub-dials
  const subCenters: [number, number, string][] = [
    [cx - 88, cy, '60'],
    [cx + 88, cy, '30'],
    [cx, cy + 88, '12'],
  ];
  subCenters.forEach(([sx, sy, label]) => {
    ctx.beginPath();
    ctx.arc(sx, sy, 48, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(20, 28, 42, 0.05)';
    ctx.fill();
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      ctx.beginPath();
      ctx.moveTo(sx + Math.cos(a) * 38, sy + Math.sin(a) * 38);
      ctx.lineTo(sx + Math.cos(a) * 44, sy + Math.sin(a) * 44);
      ctx.lineWidth = i % 3 === 0 ? 2 : 1;
      ctx.stroke();
    }
    ctx.fillStyle = '#334155';
    ctx.font = '600 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(label, sx, sy - 18);
  });

  // Brand mark
  ctx.fillStyle = '#141920';
  ctx.font = '700 22px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('MIQYAS', cx, cy - 82);
  ctx.font = '500 11px monospace';
  ctx.fillStyle = '#1A52B8';
  ctx.fillText('CHRONOGRAPH · 28,800', cx, cy - 60);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

export function createWoodGrainTexture(maxAniso: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 256);
  ctx.fillStyle = '#7C4D2D';
  ctx.fillRect(0, 0, 512, 256);
  for (let y = 0; y < 256; y += 3) {
    const wave = Math.sin(y * 0.14) * 14 + Math.cos(y * 0.37) * 5;
    ctx.strokeStyle = y % 6 === 0 ? 'rgba(58, 30, 14, 0.42)' : 'rgba(148, 96, 56, 0.28)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(170, y + wave, 340, y - wave, 512, y);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

export function createCameraLcdTexture(maxAniso: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 340);
  const grad = ctx.createLinearGradient(0, 0, 0, 340);
  grad.addColorStop(0, '#1D3557');
  grad.addColorStop(0.55, '#457B9D');
  grad.addColorStop(0.56, '#2A3B4C');
  grad.addColorStop(1, '#1B263B');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 340);

  // Rule of thirds
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(170, 0);
  ctx.lineTo(170, 340);
  ctx.moveTo(342, 0);
  ctx.lineTo(342, 340);
  ctx.moveTo(0, 113);
  ctx.lineTo(512, 113);
  ctx.moveTo(0, 226);
  ctx.lineTo(512, 226);
  ctx.stroke();

  // Focus box
  ctx.strokeStyle = '#52D18A';
  ctx.lineWidth = 2;
  ctx.strokeRect(216, 130, 80, 80);

  // Bottom bar
  ctx.fillStyle = 'rgba(0,0,0,0.65)';
  ctx.fillRect(0, 294, 512, 46);
  ctx.fillStyle = '#F1F5F9';
  ctx.font = '600 18px monospace';
  ctx.fillText('1/250    F2.8    ISO 400    RAW', 28, 323);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}
