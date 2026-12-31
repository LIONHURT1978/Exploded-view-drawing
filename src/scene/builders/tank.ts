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

export function buildTankAssembly(ctx: BuildContext): BuiltAssembly {
  const parts = [];

  const oliveMat = makeMaterial(ctx, { color: 0x5c685d, metalness: 0.28, roughness: 0.68 });
  const darkOlive = makeMaterial(ctx, { color: 0x454f46, metalness: 0.32, roughness: 0.65 });
  const trackMat = makeMaterial(ctx, { color: 0x2a2f36, metalness: 0.48, roughness: 0.72 });
  const steelMat = makeMaterial(ctx, { color: 0x7b8594, metalness: 0.78, roughness: 0.34 });
  const engineMat = makeMaterial(ctx, { color: 0x924034, metalness: 0.45, roughness: 0.48 });
  const lensMat = makeMaterial(ctx, { color: 0x4ea3d9, metalness: 0.2, roughness: 0.12 });

  // 01. Sloped Armored Hull
  const hull = createPartNode('hull', [0, 0.85, 0], [0, 0.15, 0], [0, 0.2, 1.0]);
  const hullPts: [number, number][] = [
    [-2.18, -0.34],
    [2.12, -0.34],
    [2.32, 0.02],
    [1.62, 0.32],
    [-2.05, 0.32],
    [-2.24, 0.08],
  ];
  const hullGeo = makeExtrudedShape(hullPts, 1.78, 0.04);
  hullGeo.rotateY(Math.PI / 2);
  addMesh(ctx, hull, hullGeo, oliveMat, [0, 0, 0]);
  // Side skirts
  [-1.02, 1.02].forEach((sx) => {
    addMesh(ctx, hull, new THREE.BoxGeometry(0.14, 0.42, 3.8), darkOlive, [sx, -0.02, -0.05]);
  });
  parts.push(hull);

  // 02. Reactive Armor Blocks (ERA)
  const era = createPartNode('era_armor', [0, 0.96, 1.9], [0, 0.28, 1.35], [0.6, 0.2, 0]);
  for (let r = 0; r < 2; r++) {
    for (let c = -3; c <= 3; c++) {
      addMesh(ctx, era, new THREE.BoxGeometry(0.22, 0.14, 0.2), darkOlive, [c * 0.25, r * 0.12 - 0.05, -r * 0.22], [0.45, 0, 0]);
    }
  }
  parts.push(era);

  // Tracks helper
  const buildTrack = (id: string, side: -1 | 1) => {
    const t = createPartNode(id, [side * 1.12, 0.36, -0.05], [side * 1.65, -0.35, 0], [side * 0.25, 0, 0]);
    const pathPts: [number, number][] = [
      [-1.85, -0.28],
      [1.82, -0.28],
      [2.16, 0.12],
      [1.92, 0.32],
      [-1.92, 0.32],
      [-2.14, 0.12],
    ];
    const outer = new THREE.Shape();
    outer.moveTo(pathPts[0][0], pathPts[0][1]);
    pathPts.slice(1).forEach((p) => outer.lineTo(p[0], p[1]));
    outer.closePath();

    const hole = new THREE.Path();
    hole.moveTo(-1.74, -0.18);
    hole.lineTo(1.7, -0.18);
    hole.lineTo(1.98, 0.12);
    hole.lineTo(1.82, 0.22);
    hole.lineTo(-1.82, 0.22);
    hole.lineTo(-1.98, 0.12);
    hole.closePath();
    outer.holes.push(hole);

    const tGeo = new THREE.ExtrudeGeometry(outer, { depth: 0.42, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 1 });
    tGeo.center();
    tGeo.rotateY(Math.PI / 2);
    addMesh(ctx, t, tGeo, trackMat, [0, 0, 0]);
    return t;
  };
  parts.push(buildTrack('tracks_left', -1));
  parts.push(buildTrack('tracks_right', 1));

  // Wheels helper
  const buildWheels = (id: string, side: -1 | 1) => {
    const wg = createPartNode(id, [side * 1.08, 0.36, -0.05], [side * 0.92, -0.45, 0], [side * 0.25, 0.2, 0]);
    for (let i = 0; i < 6; i++) {
      const z = 1.5 - i * 0.6;
      const g = new THREE.CylinderGeometry(0.24, 0.24, 0.36, 18);
      g.rotateZ(Math.PI / 2);
      addMesh(ctx, wg, g, darkOlive, [0, -0.06, z]);
      const hub = new THREE.CylinderGeometry(0.11, 0.11, 0.4, 12);
      hub.rotateZ(Math.PI / 2);
      addMesh(ctx, wg, hub, steelMat, [0, -0.06, z]);
    }
    // Drive sprocket & idler
    [-1.92, 1.92].forEach((z) => {
      const sg = new THREE.CylinderGeometry(0.22, 0.22, 0.34, 14);
      sg.rotateZ(Math.PI / 2);
      addMesh(ctx, wg, sg, steelMat, [0, 0.14, z]);
    });
    return wg;
  };
  parts.push(buildWheels('wheels_left', -1));
  parts.push(buildWheels('wheels_right', 1));

  // 07. Diesel Powerpack Engine
  const eng = createPartNode('engine_pack', [0, 0.92, -1.35], [0, 0.95, -1.85], [0.55, 0.25, 0]);
  addMesh(ctx, eng, new THREE.BoxGeometry(1.12, 0.48, 1.18), engineMat, [0, 0, 0]);
  addMesh(ctx, eng, new THREE.BoxGeometry(0.92, 0.14, 0.98), steelMat, [0, 0.28, 0]);
  [-0.36, 0.36].forEach((ex) => {
    addMesh(ctx, eng, new THREE.CylinderGeometry(0.08, 0.08, 0.72, 10), steelMat, [ex, 0.18, -0.62], [0, 0, Math.PI / 2]);
  });
  parts.push(eng);

  // 08. Turret Housing
  const turret = createPartNode('turret', [0, 1.44, 0.15], [0, 1.35, 0], [0.65, 0.4, 0]);
  const tPts: [number, number][] = [
    [-0.95, -0.26],
    [1.08, -0.26],
    [0.86, 0.28],
    [-0.78, 0.28],
  ];
  const turGeo = makeExtrudedShape(tPts, 1.48, 0.06);
  turGeo.rotateY(Math.PI / 2);
  addMesh(ctx, turret, turGeo, oliveMat, [0, 0, 0]);
  // Cheeks
  [-0.78, 0.78].forEach((cx) => {
    addMesh(ctx, turret, new THREE.BoxGeometry(0.28, 0.44, 0.72), darkOlive, [cx, 0, 0.65], [0, cx < 0 ? 0.35 : -0.35, 0]);
  });
  // Mantlet
  addMesh(ctx, turret, new THREE.BoxGeometry(0.56, 0.38, 0.42), steelMat, [0, -0.02, 1.02]);
  parts.push(turret);

  // 09. Main 120mm Cannon Barrel
  const cannon = createPartNode('cannon', [0, 1.44, 2.38], [0, 1.35, 1.75], [0, 0.3, 0]);
  const b1 = new THREE.CylinderGeometry(0.075, 0.095, 2.55, 16);
  b1.rotateX(Math.PI / 2);
  addMesh(ctx, cannon, b1, steelMat, [0, 0, 0]);
  // Bore evacuator (fume extractor)
  const evac = new THREE.CylinderGeometry(0.13, 0.13, 0.48, 16);
  evac.rotateX(Math.PI / 2);
  addMesh(ctx, cannon, evac, darkOlive, [0, 0, -0.1]);
  parts.push(cannon);

  // 10. Coaxial Mount Module
  const coax = createPartNode('coaxial', [0.42, 1.46, 1.35], [0.95, 1.38, 0.88], [0.35, 0.2, 0]);
  const cg = new THREE.CylinderGeometry(0.035, 0.035, 0.65, 10);
  cg.rotateX(Math.PI / 2);
  addMesh(ctx, coax, cg, steelMat, [0, 0, 0.2]);
  addMesh(ctx, coax, new THREE.BoxGeometry(0.16, 0.16, 0.38), trackMat, [0, 0, -0.1]);
  parts.push(coax);

  // 11. Commander Thermal Optics
  const optics = createPartNode('optics', [-0.46, 1.88, 0.3], [-0.46, 2.35, 0.3], [-0.4, 0.3, 0]);
  addMesh(ctx, optics, new THREE.CylinderGeometry(0.14, 0.16, 0.24, 14), darkOlive, [0, 0, 0]);
  addMesh(ctx, optics, new THREE.BoxGeometry(0.24, 0.18, 0.22), oliveMat, [0, 0.16, 0]);
  addMesh(ctx, optics, new THREE.BoxGeometry(0.16, 0.1, 0.06), lensMat, [0, 0.16, 0.12]);
  parts.push(optics);

  // 12. Roof Hatches
  const hatches = createPartNode('hatches', [0.32, 1.78, 0.02], [0.48, 2.28, -0.1], [0.35, 0.25, 0]);
  const hGeo = new THREE.CylinderGeometry(0.26, 0.28, 0.08, 16);
  addMesh(ctx, hatches, hGeo, darkOlive, [0, 0, 0]);
  addMesh(ctx, hatches, new THREE.CylinderGeometry(0.22, 0.24, 0.08, 16), darkOlive, [-0.62, -0.02, -0.35]);
  parts.push(hatches);

  // 13. Bustle Rack
  const rack = createPartNode('bustle_rack', [0, 1.46, -1.12], [0, 1.42, -1.2], [-0.4, 0.25, 0]);
  addMesh(ctx, rack, new THREE.BoxGeometry(1.36, 0.28, 0.52), steelMat, [0, 0, 0]);
  parts.push(rack);

  // 14. Radiator Grilles
  const rads = createPartNode('radiators', [0, 1.22, -1.45], [0, 1.95, -1.85], [0.4, 0.3, 0]);
  addMesh(ctx, rads, new THREE.BoxGeometry(1.32, 0.09, 0.96), trackMat, [0, 0, 0]);
  parts.push(rads);

  return finalizeAssembly(ctx, parts);
}
