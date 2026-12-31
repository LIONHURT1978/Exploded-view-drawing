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

export function buildCarAssembly(ctx: BuildContext): BuiltAssembly {
  const parts = [];

  const bodyPaint = makeMaterial(ctx, {
    color: 0xd0d7e2,
    metalness: 0.72,
    roughness: 0.24,
    clearcoat: 0.9,
    clearcoatRoughness: 0.14,
  });
  const darkTrim = makeMaterial(ctx, { color: 0x262d38, metalness: 0.35, roughness: 0.62 });
  const alloyMat = makeMaterial(ctx, { color: 0xbac3cf, metalness: 0.88, roughness: 0.22 });
  const tireMat = makeMaterial(ctx, { color: 0x1d2128, metalness: 0.05, roughness: 0.88 });
  const caliperMat = makeMaterial(ctx, { color: 0xc94a29, metalness: 0.3, roughness: 0.38 });
  const engineBlockMat = makeMaterial(ctx, { color: 0x6f7a8a, metalness: 0.78, roughness: 0.35 });
  const valveMat = makeMaterial(ctx, { color: 0xb63a26, metalness: 0.5, roughness: 0.35 });
  const exhaustMat = makeMaterial(ctx, { color: 0xa89f94, metalness: 0.85, roughness: 0.28 });
  const leatherMat = makeMaterial(ctx, { color: 0x3b414c, metalness: 0.05, roughness: 0.78 });
  const springMat = makeMaterial(ctx, { color: 0x1a52b8, metalness: 0.4, roughness: 0.38 });
  const glassMat = makeMaterial(ctx, {
    color: 0x9ec5e6,
    metalness: 0.15,
    roughness: 0.08,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
  });
  const lightMat = makeMaterial(ctx, {
    color: 0xf7fbff,
    emissive: 0xbfe2ff,
    emissiveIntensity: 0.65,
    roughness: 0.15,
  });

  // 01. Chassis
  const chassis = createPartNode('chassis', [0, 0.42, 0], [0, -0.55, 0], [0, -0.1, 1.0]);
  addMesh(ctx, chassis, new THREE.BoxGeometry(1.72, 0.14, 4.1), darkTrim, [0, 0, 0]);
  addMesh(ctx, chassis, new THREE.BoxGeometry(1.88, 0.08, 2.3), darkTrim, [0, 0.05, 0.05]);
  addMesh(ctx, chassis, new THREE.BoxGeometry(0.16, 0.18, 3.8), alloyMat, [-0.66, 0.06, 0]);
  addMesh(ctx, chassis, new THREE.BoxGeometry(0.16, 0.18, 3.8), alloyMat, [0.66, 0.06, 0]);
  parts.push(chassis);

  // 02. Body Shell (sculpted side profile extruded)
  const body = createPartNode('body_shell', [0, 0.88, 0], [0, 1.45, 0], [0, 0.55, 0]);
  const sideProfile: [number, number][] = [
    [-2.18, -0.34],
    [2.12, -0.34],
    [2.18, -0.02],
    [1.82, 0.24],
    [0.95, 0.34],
    [0.25, 0.68],
    [-0.9, 0.68],
    [-1.78, 0.32],
    [-2.2, 0.18],
  ];
  const shellGeo = makeExtrudedShape(sideProfile, 1.72, 0.06);
  shellGeo.rotateY(Math.PI / 2);
  addMesh(ctx, body, shellGeo, bodyPaint, [0, 0, 0], [0, 0, 0], { outlineAngle: 28 });
  // Side aero intake scoops
  addMesh(ctx, body, new THREE.BoxGeometry(0.12, 0.28, 0.72), darkTrim, [-0.94, -0.02, -0.58]);
  addMesh(ctx, body, new THREE.BoxGeometry(0.12, 0.28, 0.72), darkTrim, [0.94, -0.02, -0.58]);
  parts.push(body);

  // 03. Glass Canopy & Mirrors
  const canopy = createPartNode('glass_canopy', [0, 1.24, 0.1], [0, 2.35, 0.1], [0.8, 0.25, 0.2]);
  const glassProfile: [number, number][] = [
    [-1.08, -0.18],
    [0.96, -0.18],
    [0.34, 0.24],
    [-0.78, 0.24],
  ];
  const gGeo = makeExtrudedShape(glassProfile, 1.46, 0.03);
  gGeo.rotateY(Math.PI / 2);
  addMesh(ctx, canopy, gGeo, glassMat, [0, 0, 0]);
  // Mirrors
  addMesh(ctx, canopy, new THREE.BoxGeometry(0.22, 0.11, 0.16), bodyPaint, [-0.98, -0.16, 0.56]);
  addMesh(ctx, canopy, new THREE.BoxGeometry(0.22, 0.11, 0.16), bodyPaint, [0.98, -0.16, 0.56]);
  parts.push(canopy);

  // 04. V8 Engine Block (mid-rear mounted)
  const engine = createPartNode('engine_v8', [0, 0.72, -1.05], [0, 0.48, -1.45], [0.45, 0.35, 0]);
  addMesh(ctx, engine, new THREE.BoxGeometry(0.68, 0.42, 0.88), engineBlockMat, [0, 0, 0]);
  // Twin V-banks + red valve covers
  addMesh(ctx, engine, new THREE.BoxGeometry(0.28, 0.22, 0.82), valveMat, [-0.32, 0.2, 0], [0, 0, 0.52]);
  addMesh(ctx, engine, new THREE.BoxGeometry(0.28, 0.22, 0.82), valveMat, [0.32, 0.2, 0], [0, 0, -0.52]);
  // Intake plenum
  addMesh(ctx, engine, new THREE.BoxGeometry(0.36, 0.16, 0.74), alloyMat, [0, 0.32, 0]);
  // 8 intake runners
  for (let i = 0; i < 4; i++) {
    const z = -0.27 + i * 0.18;
    addMesh(ctx, engine, new THREE.CylinderGeometry(0.032, 0.032, 0.28, 8), alloyMat, [-0.22, 0.31, z], [0, 0, 1.0]);
    addMesh(ctx, engine, new THREE.CylinderGeometry(0.032, 0.032, 0.28, 8), alloyMat, [0.22, 0.31, z], [0, 0, -1.0]);
  }
  parts.push(engine);

  // 05. Transmission & Driveshaft
  const trans = createPartNode('transmission', [0, 0.56, -0.28], [0, -0.22, 0.1], [0.4, 0.1, 0]);
  addMesh(ctx, trans, new THREE.CylinderGeometry(0.18, 0.24, 0.62, 12), engineBlockMat, [0, 0, -0.15], [Math.PI / 2, 0, 0]);
  addMesh(ctx, trans, new THREE.CylinderGeometry(0.06, 0.06, 1.28, 10), alloyMat, [0, -0.02, 0.68], [Math.PI / 2, 0, 0]);
  parts.push(trans);

  // 06. Interior Seats & Cockpit
  const interior = createPartNode('interior', [0, 0.78, 0.28], [0, 0.68, 0.38], [-0.4, 0.45, 0.2]);
  [-0.38, 0.38].forEach((sx) => {
    addMesh(ctx, interior, new THREE.BoxGeometry(0.46, 0.12, 0.52), leatherMat, [sx, -0.12, -0.05]);
    addMesh(ctx, interior, new THREE.BoxGeometry(0.44, 0.56, 0.12), leatherMat, [sx, 0.16, -0.28], [-0.18, 0, 0]);
    addMesh(ctx, interior, new THREE.BoxGeometry(0.24, 0.18, 0.1), leatherMat, [sx, 0.48, -0.34]);
  });
  // Dashboard & steering wheel
  addMesh(ctx, interior, new THREE.BoxGeometry(1.36, 0.24, 0.34), darkTrim, [0, 0.16, 0.52]);
  addMesh(ctx, interior, new THREE.TorusGeometry(0.14, 0.026, 8, 20), leatherMat, [0.38, 0.18, 0.32], [0.3, 0, 0]);
  parts.push(interior);

  // Helper to build axle + suspension springs
  const buildAxle = (id: string, zPos: number, expZ: number) => {
    const axle = createPartNode(id, [0, 0.42, zPos], [0, -0.5, expZ], [0, 0.25, 0]);
    addMesh(ctx, axle, new THREE.CylinderGeometry(0.05, 0.05, 1.56, 10), alloyMat, [0, 0, 0], [0, 0, Math.PI / 2]);
    addMesh(ctx, axle, new THREE.BoxGeometry(0.28, 0.2, 0.24), engineBlockMat, [0, 0, 0]);
    [-0.68, 0.68].forEach((sx) => {
      addMesh(ctx, axle, new THREE.CylinderGeometry(0.065, 0.065, 0.36, 10), springMat, [sx, 0.22, 0]);
      addMesh(ctx, axle, new THREE.CylinderGeometry(0.028, 0.028, 0.42, 8), alloyMat, [sx, 0.22, 0]);
    });
    return axle;
  };
  parts.push(buildAxle('front_axle', 1.32, 0.85));
  parts.push(buildAxle('rear_axle', -1.32, -0.85));

  // Helper to build detailed wheel pair
  const buildWheelPair = (id: string, zPos: number, expX: number, radius: number, width: number) => {
    const wp = createPartNode(id, [0, radius, zPos], [0, 0, expX], [0.95, 0.3, 0]);
    [-0.94, 0.94].forEach((wx) => {
      const sign = wx < 0 ? -1 : 1;
      const wheelGrp = new THREE.Group();
      wheelGrp.position.set(wx + sign * Math.abs(expX) * 0.22, 0, 0);
      wp.group.add(wheelGrp);

      // Tire
      const tireGeo = new THREE.CylinderGeometry(radius, radius, width, 24);
      tireGeo.rotateZ(Math.PI / 2);
      const tire = new THREE.Mesh(tireGeo, tireMat);
      tire.position.copy(wheelGrp.position);
      tire.userData.partId = id;
      tire.layers.enable(1);
      tire.castShadow = !ctx.isSoftwareGl;
      wp.group.add(tire);
      wp.meshes.push(tire);
      ctx.registerDisposable(tireGeo);

      // Alloy rim
      const rimGeo = new THREE.CylinderGeometry(radius * 0.68, radius * 0.68, width + 0.02, 16);
      rimGeo.rotateZ(Math.PI / 2);
      addMesh(ctx, wp, rimGeo, alloyMat, [wheelGrp.position.x, 0, 0], [0, 0, 0], { outlineAngle: 32 });

      // Brake disc
      const discGeo = new THREE.CylinderGeometry(radius * 0.5, radius * 0.5, 0.05, 16);
      discGeo.rotateZ(Math.PI / 2);
      addMesh(ctx, wp, discGeo, engineBlockMat, [wheelGrp.position.x - sign * 0.06, 0, 0], [0, 0, 0], { skipOutline: true });

      // Red brake caliper
      addMesh(ctx, wp, new THREE.BoxGeometry(0.11, 0.2, 0.14), caliperMat, [wheelGrp.position.x - sign * 0.06, radius * 0.3, 0.1]);
    });
    return wp;
  };
  parts.push(buildWheelPair('wheels_front', 1.32, 0.9, 0.36, 0.28));
  parts.push(buildWheelPair('wheels_rear', -1.32, -0.9, 0.39, 0.34));

  // 11. LED Headlights
  const headlights = createPartNode('headlights', [0, 0.72, 2.02], [0, 0.3, 1.35], [0.65, 0.15, 0.1]);
  [-0.62, 0.62].forEach((hx) => {
    addMesh(ctx, headlights, new THREE.BoxGeometry(0.38, 0.12, 0.22), darkTrim, [hx, 0, 0]);
    addMesh(ctx, headlights, new THREE.BoxGeometry(0.32, 0.06, 0.06), lightMat, [hx, 0.01, 0.1]);
  });
  parts.push(headlights);

  // 12. Dual Exhaust
  const exhaust = createPartNode('exhaust', [0, 0.38, -1.78], [0, -0.35, -1.55], [-0.5, 0, -0.1]);
  [-0.45, 0.45].forEach((ex) => {
    addMesh(ctx, exhaust, new THREE.CylinderGeometry(0.055, 0.055, 0.85, 12), exhaustMat, [ex, 0.04, 0.18], [Math.PI / 2, 0, 0]);
    addMesh(ctx, exhaust, new THREE.CylinderGeometry(0.11, 0.11, 0.32, 12), exhaustMat, [ex, 0.04, 0.18], [Math.PI / 2, 0, 0]);
    addMesh(ctx, exhaust, new THREE.CylinderGeometry(0.068, 0.068, 0.16, 12), alloyMat, [ex, 0.04, -0.32], [Math.PI / 2, 0, 0]);
  });
  parts.push(exhaust);

  // 13. Rear Wing Spoiler
  const wing = createPartNode('rear_wing', [0, 1.28, -2.02], [0, 1.95, -0.75], [0, 0.2, 0]);
  addMesh(ctx, wing, new THREE.BoxGeometry(1.76, 0.06, 0.32), darkTrim, [0, 0.12, 0], [0.12, 0, 0]);
  addMesh(ctx, wing, new THREE.BoxGeometry(0.05, 0.22, 0.38), caliperMat, [-0.88, 0.12, 0]);
  addMesh(ctx, wing, new THREE.BoxGeometry(0.05, 0.22, 0.38), caliperMat, [0.88, 0.12, 0]);
  addMesh(ctx, wing, new THREE.BoxGeometry(0.06, 0.24, 0.12), alloyMat, [-0.52, -0.02, 0]);
  addMesh(ctx, wing, new THREE.BoxGeometry(0.06, 0.24, 0.12), alloyMat, [0.52, -0.02, 0]);
  parts.push(wing);

  // 14. Front Splitter & Grille
  const splitter = createPartNode('front_splitter', [0, 0.36, 2.08], [0, -0.3, 1.45], [-0.5, 0, 0.1]);
  addMesh(ctx, splitter, new THREE.BoxGeometry(1.88, 0.06, 0.42), darkTrim, [0, -0.08, 0.06]);
  addMesh(ctx, splitter, new THREE.BoxGeometry(1.18, 0.22, 0.12), darkTrim, [0, 0.1, 0.04]);
  parts.push(splitter);

  return finalizeAssembly(ctx, parts);
}
