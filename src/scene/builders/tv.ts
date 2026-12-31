import * as THREE from 'three';
import { createLedArrayTexture, createPcbTexture, createTvScreenTexture } from '../textures';
import {
  addMesh,
  BuildContext,
  BuiltAssembly,
  createPartNode,
  finalizeAssembly,
  makeMaterial,
} from './helpers';

export function buildTvAssembly(ctx: BuildContext): BuiltAssembly {
  const parts = [];

  const screenTex = ctx.registerDisposable(createTvScreenTexture(ctx.maxAniso));
  const ledTex = ctx.registerDisposable(createLedArrayTexture(ctx.maxAniso));
  const greenPcbTex = ctx.registerDisposable(createPcbTexture('#1F5C3F', '#5AD48A', ctx.maxAniso));
  const yellowPcbTex = ctx.registerDisposable(createPcbTexture('#9E7C2B', '#F0D06B', ctx.maxAniso));

  const bezelMat = makeMaterial(ctx, { color: 0x1b2029, metalness: 0.72, roughness: 0.34 });
  const alumMat = makeMaterial(ctx, { color: 0xc2cbd6, metalness: 0.85, roughness: 0.28 });
  const plasticMat = makeMaterial(ctx, { color: 0x2c3440, metalness: 0.12, roughness: 0.72 });
  const whiteMat = makeMaterial(ctx, { color: 0xedf1f6, metalness: 0.05, roughness: 0.55 });
  const diffuserMat = makeMaterial(ctx, {
    color: 0xdce7f4,
    metalness: 0.0,
    roughness: 0.28,
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
  });
  const screenMat = makeMaterial(ctx, {
    map: screenTex,
    roughness: 0.14,
    metalness: 0.08,
    emissive: 0x1b3a66,
    emissiveIntensity: 0.28,
  });
  const ledMat = makeMaterial(ctx, {
    map: ledTex,
    roughness: 0.35,
    emissive: 0xffe4a1,
    emissiveIntensity: 0.25,
  });
  const greenPcbMat = makeMaterial(ctx, { map: greenPcbTex, roughness: 0.42, metalness: 0.2 });
  const yellowPcbMat = makeMaterial(ctx, { map: yellowPcbTex, roughness: 0.45, metalness: 0.18 });
  const chipMat = makeMaterial(ctx, { color: 0x1e2228, roughness: 0.5, metalness: 0.35 });
  const copperMat = makeMaterial(ctx, { color: 0xd9a424, roughness: 0.32, metalness: 0.55 });

  // 01. Front Aluminum Bezel (4 perimeter bars)
  const bezel = createPartNode('front_bezel', [0, 1.15, 0.12], [0, 0, 2.35], [1.2, 0.6, 0]);
  addMesh(ctx, bezel, new THREE.BoxGeometry(3.56, 0.1, 0.08), bezelMat, [0, 0.98, 0]);
  addMesh(ctx, bezel, new THREE.BoxGeometry(3.56, 0.1, 0.08), bezelMat, [0, -0.98, 0]);
  addMesh(ctx, bezel, new THREE.BoxGeometry(0.1, 2.06, 0.08), bezelMat, [-1.73, 0, 0]);
  addMesh(ctx, bezel, new THREE.BoxGeometry(0.1, 2.06, 0.08), bezelMat, [1.73, 0, 0]);
  parts.push(bezel);

  // 02. LCD/OLED Panel
  const panel = createPartNode('lcd_panel', [0, 1.15, 0.08], [0, 0, 1.65], [-1.2, 0.55, 0]);
  addMesh(ctx, panel, new THREE.BoxGeometry(3.4, 1.9, 0.04), screenMat, [0, 0, 0]);
  parts.push(panel);

  // 03. Optical Diffuser Film
  const diffuser = createPartNode('optical_film', [0, 1.15, 0.04], [0, 0, 1.05], [1.1, -0.25, 0]);
  addMesh(ctx, diffuser, new THREE.BoxGeometry(3.36, 1.86, 0.025), diffuserMat, [0, 0, 0]);
  parts.push(diffuser);

  // 04. White Reflector Sheet
  const reflector = createPartNode('reflector', [0, 1.15, 0.01], [0, 0, 0.52], [-1.1, -0.45, 0]);
  addMesh(ctx, reflector, new THREE.BoxGeometry(3.34, 1.84, 0.025), whiteMat, [0, 0, 0]);
  parts.push(reflector);

  // 05. LED Backlight Array
  const leds = createPartNode('led_array', [0, 1.15, -0.02], [0, 0, 0.05], [0, 0.9, 0]);
  addMesh(ctx, leds, new THREE.BoxGeometry(3.3, 1.8, 0.03), ledMat, [0, 0, 0]);
  parts.push(leds);

  // 06. Aluminum Mid-Chassis Frame
  const mid = createPartNode('mid_frame', [0, 1.15, -0.06], [0, 0, -0.52], [1.3, 0.35, 0]);
  addMesh(ctx, mid, new THREE.BoxGeometry(3.42, 1.92, 0.05), alumMat, [0, 0, 0]);
  parts.push(mid);

  // 07. Main Logic PCB Board
  const mainPcb = createPartNode('mainboard', [-0.62, 1.05, -0.11], [-0.45, 0.1, -1.25], [-0.5, 0.4, 0]);
  addMesh(ctx, mainPcb, new THREE.BoxGeometry(1.06, 0.72, 0.04), greenPcbMat, [0, 0, 0]);
  addMesh(ctx, mainPcb, new THREE.BoxGeometry(0.28, 0.28, 0.08), alumMat, [-0.1, 0.06, -0.05]);
  addMesh(ctx, mainPcb, new THREE.BoxGeometry(0.16, 0.16, 0.05), chipMat, [0.24, 0.1, -0.04]);
  for (let i = 0; i < 4; i++) {
    addMesh(ctx, mainPcb, new THREE.BoxGeometry(0.12, 0.08, 0.09), alumMat, [-0.38 + i * 0.18, -0.32, -0.04]);
  }
  parts.push(mainPcb);

  // 08. Power Supply Board (PSU)
  const psu = createPartNode('power_board', [0.68, 1.05, -0.11], [0.45, 0.1, -1.25], [0.5, 0.35, 0]);
  addMesh(ctx, psu, new THREE.BoxGeometry(1.02, 0.68, 0.04), yellowPcbMat, [0, 0, 0]);
  addMesh(ctx, psu, new THREE.BoxGeometry(0.26, 0.24, 0.14), copperMat, [0, 0.02, -0.08]);
  [-0.28, -0.14, 0.26].forEach((cx) => {
    addMesh(ctx, psu, new THREE.CylinderGeometry(0.06, 0.06, 0.18, 12), chipMat, [cx, 0.16, -0.09], [Math.PI / 2, 0, 0]);
  });
  parts.push(psu);

  // 09. T-Con Board
  const tcon = createPartNode('tcon_board', [0, 0.42, -0.1], [0, -0.38, -1.1], [0, -0.2, 0]);
  addMesh(ctx, tcon, new THREE.BoxGeometry(0.95, 0.24, 0.035), greenPcbMat, [0, 0, 0]);
  addMesh(ctx, tcon, new THREE.BoxGeometry(0.16, 0.12, 0.04), chipMat, [0, 0, -0.03]);
  parts.push(tcon);

  // 10. Stereo Speakers
  const speakers = createPartNode('speakers', [0, 0.24, -0.14], [0, -0.78, -0.82], [0.9, -0.15, 0]);
  [-0.95, 0.95].forEach((sx) => {
    addMesh(ctx, speakers, new THREE.BoxGeometry(0.68, 0.18, 0.14), chipMat, [sx, 0, 0]);
    const coneGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.05, 12);
    coneGeo.rotateX(Math.PI / 2);
    addMesh(ctx, speakers, coneGeo, alumMat, [sx, 0, -0.08]);
  });
  parts.push(speakers);

  // 11. Rear Enclosure
  const rear = createPartNode('rear_cover', [0, 1.15, -0.18], [0, 0, -2.05], [-1.3, 0.25, 0]);
  addMesh(ctx, rear, new THREE.BoxGeometry(3.48, 1.98, 0.12), plasticMat, [0, 0, 0]);
  addMesh(ctx, rear, new THREE.BoxGeometry(2.4, 1.12, 0.12), plasticMat, [0, -0.18, -0.1]);
  parts.push(rear);

  // 12. VESA Bracket
  const vesa = createPartNode('vesa_bracket', [0, 1.05, -0.29], [0, 0, -2.68], [0.4, 0.2, 0]);
  addMesh(ctx, vesa, new THREE.BoxGeometry(0.68, 0.68, 0.05), alumMat, [0, 0, 0]);
  parts.push(vesa);

  // 13. Pedestal Stand
  const stand = createPartNode('stand', [0, 0.1, -0.08], [0, -0.95, 0.35], [-0.85, -0.1, 0]);
  addMesh(ctx, stand, new THREE.BoxGeometry(1.52, 0.06, 0.68), alumMat, [0, -0.08, 0]);
  addMesh(ctx, stand, new THREE.BoxGeometry(0.28, 0.24, 0.16), alumMat, [0, 0.06, -0.08]);
  parts.push(stand);

  return finalizeAssembly(ctx, parts);
}
