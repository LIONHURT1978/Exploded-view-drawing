import * as THREE from 'three';
import { createCameraLcdTexture, createWatchDialTexture } from '../textures';
import {
  addMesh,
  BuildContext,
  BuiltAssembly,
  createPartNode,
  finalizeAssembly,
  makeGearGeometry,
  makeMaterial,
} from './helpers';

export function buildJetEngineAssembly(ctx: BuildContext): BuiltAssembly {
  const parts = [];

  const nacelleMat = makeMaterial(ctx, { color: 0xd9e1ec, metalness: 0.42, roughness: 0.34, side: THREE.DoubleSide });
  const titaniumMat = makeMaterial(ctx, { color: 0x8e9aab, metalness: 0.88, roughness: 0.24 });
  const darkAlloy = makeMaterial(ctx, { color: 0x333c4a, metalness: 0.78, roughness: 0.38 });
  const copperMat = makeMaterial(ctx, { color: 0xc26e3c, metalness: 0.78, roughness: 0.32 });
  const hotMat = makeMaterial(ctx, { color: 0xd95b2b, emissive: 0x8a2c0c, emissiveIntensity: 0.35, roughness: 0.42 });

  // 01 & 02. Split Nacelle halves
  const topN = createPartNode('nacelle_top', [0, 0, 0], [0, 1.55, 0], [0.8, 0.5, 0]);
  const topGeo = new THREE.CylinderGeometry(1.12, 1.0, 2.8, 28, 1, true, -Math.PI / 2, Math.PI);
  topGeo.rotateZ(Math.PI / 2);
  addMesh(ctx, topN, topGeo, nacelleMat, [0, 0, 0]);
  parts.push(topN);

  const botN = createPartNode('nacelle_bottom', [0, 0, 0], [0, -1.55, 0], [-0.8, -0.4, 0]);
  const botGeo = new THREE.CylinderGeometry(1.12, 1.0, 2.8, 28, 1, true, Math.PI / 2, Math.PI);
  botGeo.rotateZ(Math.PI / 2);
  addMesh(ctx, botN, botGeo, nacelleMat, [0, 0, 0]);
  parts.push(botN);

  // 03. Intake Lip Ring
  const lip = createPartNode('intake_lip', [0, 0, 1.48], [0, 0, 2.25], [0.7, 0.5, 0]);
  const lipGeo = new THREE.TorusGeometry(1.06, 0.08, 14, 36);
  addMesh(ctx, lip, lipGeo, titaniumMat, [0, 0, 0]);
  parts.push(lip);

  // 04. Wide-Chord Fan Rotor
  const fan = createPartNode('fan_rotor', [0, 0, 1.15], [0, 0, 1.42], [0.85, 0.1, 0]);
  const hubGeo = new THREE.CylinderGeometry(0.32, 0.36, 0.32, 20);
  hubGeo.rotateX(Math.PI / 2);
  addMesh(ctx, fan, hubGeo, darkAlloy, [0, 0, 0]);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    addMesh(ctx, fan, new THREE.BoxGeometry(0.14, 0.72, 0.04), titaniumMat, [Math.cos(a) * 0.62, Math.sin(a) * 0.62, 0], [0, 0.42, a - Math.PI / 2], { skipOutline: true });
  }
  parts.push(fan);

  // 05. Spinner Cone
  const spinner = createPartNode('spinner', [0, 0, 1.56], [0, 0, 2.85], [0, 0.25, 0]);
  const spGeo = new THREE.ConeGeometry(0.32, 0.62, 20);
  spGeo.rotateX(Math.PI / 2);
  addMesh(ctx, spinner, spGeo, darkAlloy, [0, 0, 0]);
  parts.push(spinner);

  // 06. LP Compressor
  const lp = createPartNode('lp_compressor', [0, 0, 0.58], [0, 0, 0.72], [-0.5, 0.35, 0]);
  const lpGeo = new THREE.CylinderGeometry(0.62, 0.52, 0.56, 20);
  lpGeo.rotateX(Math.PI / 2);
  addMesh(ctx, lp, lpGeo, titaniumMat, [0, 0, 0]);
  parts.push(lp);

  // 07. HP Compressor
  const hp = createPartNode('hp_compressor', [0, 0, 0.06], [0, 0, 0.15], [0.55, 0.35, 0]);
  const hpGeo = new THREE.CylinderGeometry(0.48, 0.44, 0.58, 20);
  hpGeo.rotateX(Math.PI / 2);
  addMesh(ctx, hp, hpGeo, darkAlloy, [0, 0, 0]);
  parts.push(hp);

  // 08. Annular Combustor
  const comb = createPartNode('combustor', [0, 0, -0.52], [0, 0, -0.52], [0, 0.6, 0]);
  const combGeo = new THREE.CylinderGeometry(0.56, 0.56, 0.52, 20);
  combGeo.rotateX(Math.PI / 2);
  addMesh(ctx, comb, combGeo, hotMat, [0, 0, 0]);
  parts.push(comb);

  // 09. Turbine Stages
  const turb = createPartNode('turbine', [0, 0, -1.08], [0, 0, -1.32], [-0.55, 0.3, 0]);
  const tbGeo = new THREE.CylinderGeometry(0.58, 0.68, 0.58, 20);
  tbGeo.rotateX(Math.PI / 2);
  addMesh(ctx, turb, tbGeo, copperMat, [0, 0, 0]);
  parts.push(turb);

  // 10. Central Drive Shaft
  const shaft = createPartNode('shaft', [0, 0, -0.05], [0, 0.88, -0.05], [0, 0.2, 0]);
  const shGeo = new THREE.CylinderGeometry(0.11, 0.11, 2.55, 14);
  shGeo.rotateX(Math.PI / 2);
  addMesh(ctx, shaft, shGeo, titaniumMat, [0, 0, 0]);
  parts.push(shaft);

  // 11. Accessory Gearbox
  const gbox = createPartNode('gearbox', [0, -0.82, 0.18], [0, -1.05, 0.18], [0.55, -0.1, 0]);
  addMesh(ctx, gbox, new THREE.BoxGeometry(0.76, 0.34, 0.58), darkAlloy, [0, 0, 0]);
  parts.push(gbox);

  // 12. Exhaust Nozzle
  const nozzle = createPartNode('exhaust_nozzle', [0, 0, -1.72], [0, 0, -2.38], [0.5, 0.25, 0]);
  const nzGeo = new THREE.ConeGeometry(0.52, 0.92, 20);
  nzGeo.rotateX(-Math.PI / 2);
  addMesh(ctx, nozzle, nzGeo, copperMat, [0, 0, 0]);
  parts.push(nozzle);

  return finalizeAssembly(ctx, parts);
}

export function buildWatchAssembly(ctx: BuildContext): BuiltAssembly {
  const parts = [];
  const dialTex = ctx.registerDisposable(createWatchDialTexture(ctx.maxAniso));

  const steelMat = makeMaterial(ctx, { color: 0xcbd4e0, metalness: 0.92, roughness: 0.2 });
  const darkSteel = makeMaterial(ctx, { color: 0x3b4452, metalness: 0.82, roughness: 0.3 });
  const goldMat = makeMaterial(ctx, { color: 0xd4a64a, metalness: 0.92, roughness: 0.22 });
  const bluedMat = makeMaterial(ctx, { color: 0x1a52b8, metalness: 0.8, roughness: 0.25 });
  const rubyMat = makeMaterial(ctx, { color: 0xc93152, metalness: 0.1, roughness: 0.18 });
  const dialMat = makeMaterial(ctx, { map: dialTex, roughness: 0.35, metalness: 0.2 });
  const crystalMat = makeMaterial(ctx, {
    color: 0xd9eeff,
    roughness: 0.06,
    metalness: 0.1,
    transparent: true,
    opacity: 0.38,
    depthWrite: false,
  });

  // 01. Sapphire Crystal
  const crystal = createPartNode('crystal', [0, 0.22, 0], [0, 2.35, 0], [0.8, 0.1, 0]);
  addMesh(ctx, crystal, new THREE.CylinderGeometry(1.36, 1.38, 0.08, 36), crystalMat, [0, 0, 0]);
  parts.push(crystal);

  // 02. Tachymeter Bezel Ring
  const bezel = createPartNode('bezel', [0, 0.14, 0], [0, 1.75, 0], [-0.95, 0.1, 0]);
  const bezGeo = new THREE.TorusGeometry(1.4, 0.11, 14, 42);
  bezGeo.rotateX(Math.PI / 2);
  addMesh(ctx, bezel, bezGeo, darkSteel, [0, 0, 0]);
  parts.push(bezel);

  // 03. Hands
  const hands = createPartNode('hands', [0, 0.08, 0], [0, 1.25, 0], [0.8, 0.1, 0]);
  addMesh(ctx, hands, new THREE.BoxGeometry(0.08, 0.025, 0.68), bluedMat, [0.18, 0, -0.22], [0, -0.6, 0]);
  addMesh(ctx, hands, new THREE.BoxGeometry(0.06, 0.025, 0.98), bluedMat, [-0.26, 0.02, -0.28], [0, 0.72, 0]);
  addMesh(ctx, hands, new THREE.CylinderGeometry(0.07, 0.07, 0.06, 12), goldMat, [0, 0.02, 0]);
  parts.push(hands);

  // 04. Dial
  const dial = createPartNode('dial', [0, 0.04, 0], [0, 0.78, 0], [-0.9, 0.1, 0]);
  addMesh(ctx, dial, new THREE.CylinderGeometry(1.28, 1.28, 0.05, 40), dialMat, [0, 0, 0], [0, 0, 0], { skipOutline: true });
  parts.push(dial);

  // 05. Chapter Ring
  const ring = createPartNode('chapter_ring', [0, 0.08, 0], [0, 1.05, 0], [0.9, 0, 0]);
  const chGeo = new THREE.TorusGeometry(1.3, 0.04, 10, 38);
  chGeo.rotateX(Math.PI / 2);
  addMesh(ctx, ring, chGeo, steelMat, [0, 0, 0]);
  parts.push(ring);

  // 06. Steel Case Middle + Lugs
  const caseMid = createPartNode('case_middle', [0, -0.04, 0], [0, 0, 0], [-1.05, 0, 0]);
  const cGeo = new THREE.TorusGeometry(1.42, 0.2, 16, 40);
  cGeo.rotateX(Math.PI / 2);
  addMesh(ctx, caseMid, cGeo, steelMat, [0, 0, 0]);
  [-1, 1].forEach((sz) => {
    [-0.78, 0.78].forEach((sx) => {
      addMesh(ctx, caseMid, new THREE.BoxGeometry(0.28, 0.26, 0.68), steelMat, [sx, -0.04, sz * 1.55]);
    });
  });
  parts.push(caseMid);

  // 07. Winding Crown & Pushers
  const crown = createPartNode('crown', [1.68, -0.04, 0], [0.85, 0, 0], [0.25, 0.2, 0]);
  const crGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.22, 18);
  crGeo.rotateZ(Math.PI / 2);
  addMesh(ctx, crown, crGeo, steelMat, [0, 0, 0]);
  [-0.55, 0.55].forEach((pz) => {
    const pGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.18, 12);
    pGeo.rotateZ(Math.PI / 2);
    addMesh(ctx, crown, pGeo, steelMat, [-0.08, 0, pz]);
  });
  parts.push(crown);

  // 08. Mainspring Barrel
  const barrel = createPartNode('mainspring', [-0.46, -0.14, -0.35], [-0.45, -0.58, -0.25], [-0.5, 0, 0]);
  addMesh(ctx, barrel, new THREE.CylinderGeometry(0.44, 0.44, 0.16, 24), goldMat, [0, 0, 0]);
  parts.push(barrel);

  // 09. Gear Train Wheels
  const gears = createPartNode('gear_train', [0.22, -0.16, 0.12], [0.32, -0.68, 0.12], [0.65, 0, 0]);
  const g1 = makeGearGeometry(0.42, 0.34, 0.1, 16, 0.08);
  g1.rotateX(Math.PI / 2);
  addMesh(ctx, gears, g1, goldMat, [0, 0, 0]);
  const g2 = makeGearGeometry(0.3, 0.24, 0.06, 12, 0.08);
  g2.rotateX(Math.PI / 2);
  addMesh(ctx, gears, g2, steelMat, [0.46, 0.02, 0.38]);
  addMesh(ctx, gears, new THREE.CylinderGeometry(0.055, 0.055, 0.12, 12), rubyMat, [0, 0.02, 0]);
  parts.push(gears);

  // 10. Balance Wheel & Escapement
  const balance = createPartNode('balance_wheel', [-0.15, -0.22, 0.56], [-0.25, -1.08, 0.48], [-0.45, -0.1, 0]);
  const bw = new THREE.TorusGeometry(0.36, 0.04, 10, 28);
  bw.rotateX(Math.PI / 2);
  addMesh(ctx, balance, bw, goldMat, [0, 0, 0]);
  addMesh(ctx, balance, new THREE.BoxGeometry(0.7, 0.03, 0.05), goldMat, [0, 0, 0]);
  addMesh(ctx, balance, new THREE.CylinderGeometry(0.05, 0.05, 0.1, 12), rubyMat, [0, 0.02, 0]);
  parts.push(balance);

  // 11. Automatic Rotor
  const rotor = createPartNode('rotor', [0, -0.28, 0], [0, -1.55, 0], [0.8, 0, 0]);
  const rGeo = new THREE.CylinderGeometry(1.12, 1.12, 0.09, 28, 1, false, 0, Math.PI);
  addMesh(ctx, rotor, rGeo, goldMat, [0, 0, 0]);
  parts.push(rotor);

  // 12. Exhibition Caseback
  const back = createPartNode('caseback', [0, -0.34, 0], [0, -2.1, 0], [-0.85, 0, 0]);
  const cbGeo = new THREE.TorusGeometry(1.36, 0.12, 14, 36);
  cbGeo.rotateX(Math.PI / 2);
  addMesh(ctx, back, cbGeo, steelMat, [0, 0, 0]);
  addMesh(ctx, back, new THREE.CylinderGeometry(1.24, 1.24, 0.04, 32), crystalMat, [0, 0, 0]);
  parts.push(back);

  return finalizeAssembly(ctx, parts);
}

export function buildCameraAssembly(ctx: BuildContext): BuiltAssembly {
  const parts = [];
  const lcdTex = ctx.registerDisposable(createCameraLcdTexture(ctx.maxAniso));

  const bodyMat = makeMaterial(ctx, { color: 0x262c36, metalness: 0.38, roughness: 0.65 });
  const gripMat = makeMaterial(ctx, { color: 0x1a1e24, metalness: 0.05, roughness: 0.9 });
  const chromeMat = makeMaterial(ctx, { color: 0xc2cbd6, metalness: 0.92, roughness: 0.18 });
  const glassMat = makeMaterial(ctx, {
    color: 0x7cb8eb,
    metalness: 0.12,
    roughness: 0.05,
    transparent: true,
    opacity: 0.48,
    depthWrite: false,
  });
  const sensorMat = makeMaterial(ctx, { color: 0x2e856e, metalness: 0.72, roughness: 0.18, iridescence: 0.8 });
  const lcdMat = makeMaterial(ctx, { map: lcdTex, roughness: 0.18, metalness: 0.08 });
  const battMat = makeMaterial(ctx, { color: 0x3b6696, metalness: 0.2, roughness: 0.55 });

  // 01. Front Optical Glass Element
  const frontLens = createPartNode('front_lens', [0, 0.72, 1.78], [0, 0, 2.42], [0.55, 0.25, 0]);
  const flGeo = new THREE.SphereGeometry(0.54, 24, 16, 0, Math.PI * 2, 0, 0.95);
  flGeo.rotateX(Math.PI / 2);
  addMesh(ctx, frontLens, flGeo, glassMat, [0, 0, -0.34]);
  parts.push(frontLens);

  // 02. Inner Lens Elements
  const innerLens = createPartNode('lens_group', [0, 0.72, 1.32], [0, 0, 1.78], [-0.55, 0.25, 0]);
  [-0.14, 0.14].forEach((oz) => {
    const g = new THREE.CylinderGeometry(0.42, 0.42, 0.1, 24);
    g.rotateX(Math.PI / 2);
    addMesh(ctx, innerLens, g, glassMat, [0, 0, oz]);
  });
  parts.push(innerLens);

  // 03. Aperture Diaphragm
  const aperture = createPartNode('aperture', [0, 0.72, 0.98], [0, 0, 1.25], [0.55, -0.15, 0]);
  const apGeo = new THREE.TorusGeometry(0.42, 0.09, 10, 20);
  addMesh(ctx, aperture, apGeo, gripMat, [0, 0, 0]);
  parts.push(aperture);

  // 04. Lens Barrel & Focus Ring
  const barrel = createPartNode('lens_barrel', [0, 0.72, 1.18], [0, 0.55, 1.0], [0, 0.55, 0]);
  const bGeo = new THREE.CylinderGeometry(0.58, 0.56, 1.05, 28, 1, true);
  bGeo.rotateX(Math.PI / 2);
  addMesh(ctx, barrel, bGeo, bodyMat, [0, 0, 0]);
  const ring = new THREE.TorusGeometry(0.59, 0.035, 8, 28);
  addMesh(ctx, barrel, ring, gripMat, [0, 0, 0.22]);
  parts.push(barrel);

  // 05. Metal Bayonet Mount
  const bayonet = createPartNode('bayonet', [0, 0.72, 0.54], [0, 0, 0.62], [-0.6, -0.2, 0]);
  const bmGeo = new THREE.TorusGeometry(0.56, 0.07, 12, 28);
  addMesh(ctx, bayonet, bmGeo, chromeMat, [0, 0, 0]);
  parts.push(bayonet);

  // 06. Camera Body & Grip
  const body = createPartNode('body', [0, 0.72, -0.12], [0, 0, 0], [-1.15, 0.35, 0]);
  addMesh(ctx, body, new THREE.BoxGeometry(2.15, 1.38, 0.96), bodyMat, [0, 0, 0]);
  // Right hand grip
  addMesh(ctx, body, new THREE.BoxGeometry(0.54, 1.32, 0.52), gripMat, [0.92, -0.02, 0.42]);
  parts.push(body);

  // 07. Pentaprism Viewfinder
  const prism = createPartNode('pentaprism', [0, 1.56, -0.08], [0, 1.15, 0], [0, 0.45, 0]);
  addMesh(ctx, prism, new THREE.CylinderGeometry(0.32, 0.58, 0.56, 4), bodyMat, [0, 0, 0], [0, Math.PI / 4, 0]);
  parts.push(prism);

  // 08. Reflex Mirror Box
  const mirror = createPartNode('mirror', [0, 0.72, 0.22], [0, -0.35, 0.32], [0.45, -0.3, 0]);
  addMesh(ctx, mirror, new THREE.BoxGeometry(0.68, 0.52, 0.04), chromeMat, [0, 0, 0], [Math.PI / 4, 0, 0]);
  parts.push(mirror);

  // 09. Mechanical Shutter
  const shutter = createPartNode('shutter', [0, 0.72, -0.12], [0, 0, -0.68], [0.55, 0.35, 0]);
  addMesh(ctx, shutter, new THREE.BoxGeometry(0.84, 0.58, 0.05), gripMat, [0, 0, 0]);
  parts.push(shutter);

  // 10. CMOS Image Sensor
  const sensor = createPartNode('sensor', [0, 0.72, -0.26], [0, 0, -1.25], [-0.55, 0.35, 0]);
  addMesh(ctx, sensor, new THREE.BoxGeometry(0.96, 0.72, 0.06), bodyMat, [0, 0, 0]);
  addMesh(ctx, sensor, new THREE.BoxGeometry(0.66, 0.44, 0.04), sensorMat, [0, 0, 0.04]);
  parts.push(sensor);

  // 11. Rear LCD Screen
  const lcd = createPartNode('lcd_screen', [-0.15, 0.68, -0.62], [0, 0, -1.98], [0.8, 0.25, 0]);
  addMesh(ctx, lcd, new THREE.BoxGeometry(1.38, 0.94, 0.08), gripMat, [0, 0, 0]);
  addMesh(ctx, lcd, new THREE.BoxGeometry(1.24, 0.82, 0.04), lcdMat, [0, 0, -0.04], [0, Math.PI, 0], { skipOutline: true });
  parts.push(lcd);

  // 12. Top Mode Dial & Shutter Button
  const dials = createPartNode('top_dials', [0.68, 1.48, 0.04], [0.42, 1.15, 0.04], [0.45, 0.2, 0]);
  addMesh(ctx, dials, new THREE.CylinderGeometry(0.22, 0.22, 0.16, 18), bodyMat, [0, 0, 0]);
  addMesh(ctx, dials, new THREE.CylinderGeometry(0.11, 0.12, 0.14, 14), chromeMat, [0.22, -0.02, 0.36]);
  parts.push(dials);

  // 13. Lithium Battery Pack
  const batt = createPartNode('battery', [0.86, 0.56, 0.1], [1.45, -0.35, 0.1], [0.35, -0.1, 0]);
  addMesh(ctx, batt, new THREE.BoxGeometry(0.32, 0.68, 0.42), battMat, [0, 0, 0]);
  parts.push(batt);

  return finalizeAssembly(ctx, parts);
}
