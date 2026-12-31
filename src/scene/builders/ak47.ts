import * as THREE from 'three';
import { createWoodGrainTexture } from '../textures';
import {
  addMesh,
  BuildContext,
  BuiltAssembly,
  createPartNode,
  finalizeAssembly,
  makeExtrudedShape,
  makeMaterial,
} from './helpers';

/**
 * Purely educational/encyclopedic historical schematic model (museum visual-dictionary style).
 * Depicts major external and standard historical sub-assemblies without machining specs.
 */
export function buildAk47Assembly(ctx: BuildContext): BuiltAssembly {
  const parts = [];

  const woodTex = ctx.registerDisposable(createWoodGrainTexture(ctx.maxAniso));
  const woodMat = makeMaterial(ctx, { map: woodTex, color: 0xb97c52, roughness: 0.58, metalness: 0.04 });
  const receiverSteel = makeMaterial(ctx, { color: 0x3b4452, metalness: 0.78, roughness: 0.38 });
  const bluedSteel = makeMaterial(ctx, { color: 0x262d38, metalness: 0.84, roughness: 0.32 });
  const machinedSteel = makeMaterial(ctx, { color: 0xaab4c2, metalness: 0.9, roughness: 0.24 });
  const bakeliteMat = makeMaterial(ctx, { color: 0x7a4228, roughness: 0.62, metalness: 0.05 });

  // Oriented along +Z (forward barrel) to -Z (buttstock), lying upright on Y
  // 01. Stamped Steel Receiver
  const receiver = createPartNode('receiver', [0, 0.55, 0], [0, 0, 0], [0, -0.35, 0]);
  addMesh(ctx, receiver, new THREE.BoxGeometry(0.24, 0.34, 1.85), receiverSteel, [0, 0, 0]);
  // Rear sight base block
  addMesh(ctx, receiver, new THREE.BoxGeometry(0.2, 0.16, 0.38), bluedSteel, [0, 0.22, 0.78]);
  // Selector lever plate
  addMesh(ctx, receiver, new THREE.BoxGeometry(0.03, 0.08, 0.65), bluedSteel, [0.135, 0.02, -0.15], [0.12, 0, 0]);
  parts.push(receiver);

  // 02. Ribbed Dust Cover
  const dustCover = createPartNode('dust_cover', [0, 0.8, -0.22], [0, 1.65, -0.15], [0.35, 0.2, 0]);
  addMesh(ctx, dustCover, new THREE.BoxGeometry(0.23, 0.16, 1.38), bluedSteel, [0, 0, 0]);
  // Stamped ribs
  for (let i = 0; i < 4; i++) {
    addMesh(ctx, dustCover, new THREE.BoxGeometry(0.24, 0.04, 0.08), receiverSteel, [0, 0.075, -0.45 + i * 0.26]);
  }
  parts.push(dustCover);

  // 03. Recoil Spring & Guide Rod
  const spring = createPartNode('recoil_spring', [0, 0.71, -0.18], [0, 1.08, -0.82], [-0.3, 0.2, 0]);
  const guideGeo = new THREE.CylinderGeometry(0.028, 0.028, 1.25, 10);
  guideGeo.rotateX(Math.PI / 2);
  addMesh(ctx, spring, guideGeo, machinedSteel, [0, 0, 0]);
  for (let i = 0; i < 12; i++) {
    const ring = new THREE.TorusGeometry(0.045, 0.012, 6, 12);
    addMesh(ctx, spring, ring, bluedSteel, [0, 0, -0.5 + i * 0.09], [0, 0, 0], { skipOutline: true });
  }
  parts.push(spring);

  // 04. Bolt Carrier & Long-Stroke Gas Piston
  const carrier = createPartNode('bolt_carrier', [0, 0.68, 0.25], [0, 0.75, 0.35], [0.35, 0.2, 0]);
  addMesh(ctx, carrier, new THREE.BoxGeometry(0.18, 0.16, 0.72), machinedSteel, [0, 0, -0.25]);
  // Charging handle knob
  addMesh(ctx, carrier, new THREE.BoxGeometry(0.16, 0.06, 0.08), machinedSteel, [0.16, 0.02, -0.45]);
  // Piston rod extending forward
  const rodGeo = new THREE.CylinderGeometry(0.036, 0.036, 1.05, 10);
  rodGeo.rotateX(Math.PI / 2);
  addMesh(ctx, carrier, rodGeo, machinedSteel, [0, 0.09, 0.56]);
  // Piston head
  const pHead = new THREE.CylinderGeometry(0.06, 0.06, 0.16, 12);
  pHead.rotateX(Math.PI / 2);
  addMesh(ctx, carrier, pHead, machinedSteel, [0, 0.09, 1.08]);
  parts.push(carrier);

  // 05. Rotating Bolt Head
  const bolt = createPartNode('bolt_head', [0, 0.64, 0.02], [0.68, 0.45, 0.1], [0.25, 0.15, 0]);
  const bGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.32, 12);
  bGeo.rotateX(Math.PI / 2);
  addMesh(ctx, bolt, bGeo, machinedSteel, [0, 0, 0]);
  parts.push(bolt);

  // 06. Gas Tube & Upper Wooden Handguard
  const gasTube = createPartNode('gas_tube', [0, 0.82, 1.48], [0, 0.92, 0.82], [0, 0.28, 0]);
  const gtGeo = new THREE.CylinderGeometry(0.068, 0.068, 1.05, 14);
  gtGeo.rotateX(Math.PI / 2);
  addMesh(ctx, gasTube, gtGeo, bluedSteel, [0, 0, 0]);
  const uGuard = new THREE.CylinderGeometry(0.115, 0.115, 0.66, 12, 1, false, -Math.PI / 2, Math.PI);
  uGuard.rotateX(Math.PI / 2);
  uGuard.rotateZ(Math.PI / 2);
  addMesh(ctx, gasTube, uGuard, woodMat, [0, 0.02, -0.04]);
  parts.push(gasTube);

  // 07. Lower Wooden Handguard
  const lHand = createPartNode('lower_handguard', [0, 0.56, 1.42], [0, -0.68, 0.72], [-0.35, -0.1, 0]);
  addMesh(ctx, lHand, new THREE.BoxGeometry(0.24, 0.22, 0.92), woodMat, [0, 0, 0]);
  parts.push(lHand);

  // 08. Barrel & Front Sight Block
  const barrel = createPartNode('barrel', [0, 0.62, 1.98], [0, 0, 1.15], [0, 0.22, 0]);
  const barGeo = new THREE.CylinderGeometry(0.056, 0.072, 2.25, 16);
  barGeo.rotateX(Math.PI / 2);
  addMesh(ctx, barrel, barGeo, bluedSteel, [0, 0, 0]);
  // Gas block
  addMesh(ctx, barrel, new THREE.BoxGeometry(0.11, 0.28, 0.22), bluedSteel, [0, 0.12, 0.12]);
  // Front sight post tower
  addMesh(ctx, barrel, new THREE.BoxGeometry(0.09, 0.34, 0.18), bluedSteel, [0, 0.18, 0.95]);
  // Cleaning rod underneath
  const rod = new THREE.CylinderGeometry(0.018, 0.018, 1.9, 8);
  rod.rotateX(Math.PI / 2);
  addMesh(ctx, barrel, rod, machinedSteel, [0, -0.1, -0.05]);
  parts.push(barrel);

  // 09. Slant Muzzle Compensator
  const muzzle = createPartNode('muzzle_brake', [0, 0.62, 3.22], [0, 0, 1.98], [0.25, 0.2, 0]);
  const mGeo = new THREE.CylinderGeometry(0.068, 0.068, 0.28, 14);
  mGeo.rotateX(Math.PI / 2);
  addMesh(ctx, muzzle, mGeo, bluedSteel, [0, 0, 0]);
  parts.push(muzzle);

  // 10. Trigger Guard & Trigger
  const trig = createPartNode('trigger_group', [0, 0.28, -0.45], [0, -0.68, -0.35], [-0.35, -0.1, 0]);
  addMesh(ctx, trig, new THREE.BoxGeometry(0.1, 0.04, 0.42), bluedSteel, [0, -0.06, 0]);
  addMesh(ctx, trig, new THREE.BoxGeometry(0.1, 0.2, 0.04), bluedSteel, [0, 0.04, 0.18]);
  addMesh(ctx, trig, new THREE.BoxGeometry(0.04, 0.18, 0.05), machinedSteel, [0, 0.04, -0.02], [-0.28, 0, 0]);
  parts.push(trig);

  // 11. Pistol Grip
  const grip = createPartNode('pistol_grip', [0, 0.04, -0.78], [0, -1.05, -0.72], [-0.35, 0, 0]);
  const gPts: [number, number][] = [
    [-0.14, -0.34],
    [0.08, -0.34],
    [0.18, 0.34],
    [-0.08, 0.34],
  ];
  const gGeo = makeExtrudedShape(gPts, 0.18, 0.025);
  gGeo.rotateY(Math.PI / 2);
  addMesh(ctx, grip, gGeo, bakeliteMat, [0, 0, 0]);
  parts.push(grip);

  // 12. Fixed Wooden Buttstock
  const stock = createPartNode('buttstock', [0, 0.4, -1.78], [0, -0.12, -1.25], [0, 0.35, 0]);
  const sPts: [number, number][] = [
    [-0.86, -0.36],
    [0.86, 0.08],
    [0.86, 0.3],
    [-0.86, 0.14],
  ];
  const sGeo = makeExtrudedShape(sPts, 0.2, 0.025);
  sGeo.rotateY(Math.PI / 2);
  addMesh(ctx, stock, sGeo, woodMat, [0, 0, 0]);
  // Buttplate
  addMesh(ctx, stock, new THREE.BoxGeometry(0.22, 0.56, 0.06), bluedSteel, [0, -0.11, -0.88]);
  parts.push(stock);

  // 13. Curved Steel Magazine
  const mag = createPartNode('magazine', [0, -0.12, 0.44], [0, -1.35, 0.48], [0.4, -0.1, 0]);
  const mPts: [number, number][] = [
    [-0.18, 0.48],
    [0.18, 0.48],
    [0.24, 0.0],
    [0.44, -0.56],
    [0.08, -0.66],
    [-0.12, -0.06],
  ];
  const magGeo = makeExtrudedShape(mPts, 0.18, 0.015);
  magGeo.rotateY(Math.PI / 2);
  addMesh(ctx, mag, magGeo, receiverSteel, [0, 0, 0]);
  parts.push(mag);

  return finalizeAssembly(ctx, parts);
}
