import * as THREE from 'three';
import {
  addMesh,
  BuildContext,
  BuiltAssembly,
  createPartNode,
  finalizeAssembly,
  makeExtrudedShape,
  makeMaterial,
} from './helpers';

export function buildAirplaneAssembly(ctx: BuildContext): BuiltAssembly {
  const parts = [];

  const airframeWhite = makeMaterial(ctx, { color: 0xe6ebf2, metalness: 0.22, roughness: 0.36, clearcoat: 0.6 });
  const cobaltMat = makeMaterial(ctx, { color: 0x1a52b8, metalness: 0.3, roughness: 0.38 });
  const metalMat = makeMaterial(ctx, { color: 0x9aa4b2, metalness: 0.82, roughness: 0.28 });
  const darkMetal = makeMaterial(ctx, { color: 0x39424f, metalness: 0.72, roughness: 0.42 });
  const copperMat = makeMaterial(ctx, { color: 0xc27d48, metalness: 0.78, roughness: 0.32 });
  const seatMat = makeMaterial(ctx, { color: 0x2c4b75, metalness: 0.05, roughness: 0.78 });
  const tireMat = makeMaterial(ctx, { color: 0x1e2228, metalness: 0.05, roughness: 0.88 });
  const glassMat = makeMaterial(ctx, {
    color: 0x6ea8dc,
    metalness: 0.2,
    roughness: 0.08,
    transparent: true,
    opacity: 0.72,
  });

  // 01. Fuselage
  const fuselage = createPartNode('fuselage', [0, 1.05, 0], [0, 0.35, 0], [0, 0.6, 0]);
  const bodyGeo = new THREE.CylinderGeometry(0.46, 0.46, 4.4, 24);
  bodyGeo.rotateX(Math.PI / 2);
  addMesh(ctx, fuselage, bodyGeo, airframeWhite, [0, 0, -0.1]);
  // Tail cone taper
  const tailGeo = new THREE.CylinderGeometry(0.46, 0.14, 1.5, 24);
  tailGeo.rotateX(Math.PI / 2);
  addMesh(ctx, fuselage, tailGeo, airframeWhite, [0, 0.04, -3.05]);
  // Blue cheatline
  const stripeGeo = new THREE.BoxGeometry(0.95, 0.09, 4.2);
  addMesh(ctx, fuselage, stripeGeo, cobaltMat, [0, -0.04, -0.1], [0, 0, 0], { skipOutline: true });
  parts.push(fuselage);

  // 02. Nose Cone
  const nose = createPartNode('nose_cone', [0, 1.05, 2.52], [0, 0.35, 2.15], [0, 0.25, 0]);
  const nosePts = [
    new THREE.Vector2(0.01, 0.56),
    new THREE.Vector2(0.22, 0.42),
    new THREE.Vector2(0.39, 0.16),
    new THREE.Vector2(0.46, -0.25),
    new THREE.Vector2(0.44, -0.25),
  ];
  const noseGeo = new THREE.LatheGeometry(nosePts, 24);
  noseGeo.rotateX(Math.PI / 2);
  addMesh(ctx, nose, noseGeo, airframeWhite, [0, 0, 0]);
  parts.push(nose);

  // 03. Radar Dish
  const radar = createPartNode('radar_dish', [0, 1.05, 2.18], [0, 0.35, 1.15], [0.4, 0.25, 0]);
  const dishGeo = new THREE.CylinderGeometry(0.3, 0.08, 0.14, 20);
  dishGeo.rotateX(Math.PI / 2);
  addMesh(ctx, radar, dishGeo, copperMat, [0, 0, 0]);
  addMesh(ctx, radar, new THREE.CylinderGeometry(0.04, 0.04, 0.2, 8), darkMetal, [0, 0, 0.12], [Math.PI / 2, 0, 0]);
  parts.push(radar);

  // 04. Cockpit Glass
  const cockpit = createPartNode('cockpit_glass', [0, 1.28, 1.98], [0, 1.65, 1.05], [0, 0.25, 0]);
  addMesh(ctx, cockpit, new THREE.BoxGeometry(0.56, 0.2, 0.42), glassMat, [0, 0, 0], [0.35, 0, 0]);
  parts.push(cockpit);

  // 05. Cabin Seats Deck
  const cabin = createPartNode('cabin_seats', [0, 1.02, -0.05], [0, 2.1, -0.05], [0, 0.3, 0]);
  addMesh(ctx, cabin, new THREE.BoxGeometry(0.76, 0.06, 3.3), metalMat, [0, -0.14, 0]);
  for (let row = 0; row < 8; row++) {
    const z = 1.25 - row * 0.38;
    [-0.22, 0.22].forEach((sx) => {
      addMesh(ctx, cabin, new THREE.BoxGeometry(0.18, 0.2, 0.14), seatMat, [sx, 0, z]);
    });
  }
  parts.push(cabin);

  // Wing helper
  const buildWing = (id: string, side: -1 | 1) => {
    const wing = createPartNode(id, [side * 1.9, 0.88, -0.18], [side * 1.65, 0.2, 0], [side * 0.7, 0.2, 0]);
    const pts: [number, number][] = [
      [0, -0.95],
      [2.85 * side, -1.78],
      [2.85 * side, -1.25],
      [0, 0.45],
    ];
    if (side === -1) pts.reverse();
    const wGeo = makeExtrudedShape(pts, 0.11, 0.02);
    wGeo.rotateX(Math.PI / 2);
    wGeo.translate(0, 0, 0);
    // Align correctly relative to fuselage
    addMesh(ctx, wing, wGeo, airframeWhite, [0, 0, 0]);
    // Winglet aligned to centered swept wingtip (z ≈ -0.85)
    addMesh(ctx, wing, new THREE.BoxGeometry(0.06, 0.56, 0.48), cobaltMat, [side * 1.43, 0.26, -0.85], [-0.22, 0, -side * 0.22]);
    return wing;
  };
  parts.push(buildWing('wing_left', -1));
  parts.push(buildWing('wing_right', 1));

  // Engine helper
  const buildEngine = (id: string, side: -1 | 1) => {
    const eng = createPartNode(id, [side * 1.45, 0.56, 0.48], [side * 1.85, -0.85, 0.75], [0, -0.25, 0.35]);
    const nacGeo = new THREE.CylinderGeometry(0.32, 0.28, 1.15, 22, 1, true);
    nacGeo.rotateX(Math.PI / 2);
    addMesh(ctx, eng, nacGeo, airframeWhite, [0, 0, 0]);
    // Front fan core
    const fanGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.14, 18);
    fanGeo.rotateX(Math.PI / 2);
    addMesh(ctx, eng, fanGeo, darkMetal, [0, 0, 0.44]);
    const coneGeo = new THREE.ConeGeometry(0.12, 0.3, 14);
    coneGeo.rotateX(Math.PI / 2);
    addMesh(ctx, eng, coneGeo, metalMat, [0, 0, 0.55]);
    // Exhaust plug
    const exGeo = new THREE.ConeGeometry(0.18, 0.45, 16);
    exGeo.rotateX(-Math.PI / 2);
    addMesh(ctx, eng, exGeo, copperMat, [0, 0, -0.68]);
    // Pylon
    addMesh(ctx, eng, new THREE.BoxGeometry(0.08, 0.28, 0.68), metalMat, [0, 0.32, -0.1]);
    return eng;
  };
  parts.push(buildEngine('engine_left', -1));
  parts.push(buildEngine('engine_right', 1));

  // 10. Vertical Tail Stabilizer
  const tailV = createPartNode('tail_vertical', [0, 1.9, -3.15], [0, 1.25, -0.95], [0, 0.5, 0]);
  const finPts: [number, number][] = [
    [-0.78, -0.58],
    [0.62, -0.58],
    [-0.25, 0.92],
    [-0.86, 0.92],
  ];
  const finGeo = makeExtrudedShape(finPts, 0.08, 0.02);
  finGeo.rotateY(-Math.PI / 2);
  addMesh(ctx, tailV, finGeo, cobaltMat, [0, 0, 0]);
  parts.push(tailV);

  // 11. Horizontal Stabilizers
  const tailH = createPartNode('tail_horizontal', [0, 1.12, -3.28], [0, 0.35, -1.65], [0.7, 0.2, 0]);
  [-1, 1].forEach((side) => {
    addMesh(ctx, tailH, new THREE.BoxGeometry(1.45, 0.07, 0.62), airframeWhite, [side * 0.78, 0, -0.14], [0, -side * 0.32, 0]);
  });
  parts.push(tailH);

  // 12. Nose Gear
  const noseGear = createPartNode('nose_gear', [0, 0.42, 1.72], [0, -0.88, 0.65], [0.3, -0.1, 0]);
  addMesh(ctx, noseGear, new THREE.CylinderGeometry(0.04, 0.04, 0.52, 8), metalMat, [0, 0.16, 0]);
  [-0.08, 0.08].forEach((wx) => {
    const wg = new THREE.CylinderGeometry(0.11, 0.11, 0.06, 14);
    wg.rotateZ(Math.PI / 2);
    addMesh(ctx, noseGear, wg, tireMat, [wx, -0.1, 0]);
  });
  parts.push(noseGear);

  // 13. Main Gear
  const mainGear = createPartNode('main_gear', [0, 0.42, -0.25], [0, -1.05, -0.25], [0.85, -0.1, 0]);
  [-0.78, 0.78].forEach((gx) => {
    addMesh(ctx, mainGear, new THREE.CylinderGeometry(0.055, 0.055, 0.55, 8), metalMat, [gx, 0.16, 0]);
    [-0.1, 0.1].forEach((wx) => {
      const wg = new THREE.CylinderGeometry(0.14, 0.14, 0.08, 14);
      wg.rotateZ(Math.PI / 2);
      addMesh(ctx, mainGear, wg, tireMat, [gx + wx, -0.1, 0]);
    });
  });
  parts.push(mainGear);

  // 14. Flaps
  const flaps = createPartNode('flaps', [0, 0.82, -0.82], [0, -0.35, -1.25], [-0.8, 0, 0]);
  [-1, 1].forEach((side) => {
    addMesh(ctx, flaps, new THREE.BoxGeometry(1.72, 0.05, 0.24), cobaltMat, [side * 1.48, 0, side * 0.05 - 0.12], [0.18, -side * 0.28, 0]);
  });
  parts.push(flaps);

  return finalizeAssembly(ctx, parts);
}
