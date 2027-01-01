import * as THREE from 'three';
import {
  addHexBolts,
  addMesh,
  BuildContext,
  BuiltAssembly,
  createPartNode,
  finalizeAssembly,
  makeExtrudedShape,
  makeGearGeometry,
  makeHelicalSpring,
  makeLatheTire,
  makeMaterial,
  makeTubePath,
} from './helpers';

/**
 * High-precision procedural CAD-style GT Sports Car exploded assembly.
 * 16 distinct engineering sub-assemblies covering every real automotive system,
 * featuring curved tubes, helical coil springs, lathe-profiled tires, multi-spoke rims,
 * drilled ventilated rotors, meshing gears, instanced hex bolts, and live animated
 * crankshaft/pistons/fans/gears/wheels/suspension.
 */
export function buildCarAssembly(ctx: BuildContext): BuiltAssembly {
  const parts = [];

  // PBR Engineering Materials
  const bodyPaint = makeMaterial(ctx, {
    color: 0xcbd4e1,
    metalness: 0.78,
    roughness: 0.2,
    clearcoat: 1.0,
    clearcoatRoughness: 0.1,
  });
  const carbonMat = makeMaterial(ctx, { color: 0x222730, metalness: 0.28, roughness: 0.44 });
  const darkTrim = makeMaterial(ctx, { color: 0x1d232c, metalness: 0.22, roughness: 0.65 });
  const aluminumMat = makeMaterial(ctx, { color: 0xc5cdd8, metalness: 0.9, roughness: 0.22 });
  const castAlumMat = makeMaterial(ctx, { color: 0x8e99a8, metalness: 0.82, roughness: 0.38 });
  const steelMat = makeMaterial(ctx, { color: 0x6f7b8c, metalness: 0.88, roughness: 0.3 });
  const forgedSteelMat = makeMaterial(ctx, { color: 0x525d6d, metalness: 0.92, roughness: 0.26 });
  const titaniumMat = makeMaterial(ctx, { color: 0xa69f92, metalness: 0.88, roughness: 0.24 });
  const bronzeMat = makeMaterial(ctx, { color: 0xb08b46, metalness: 0.86, roughness: 0.32 });
  const copperMat = makeMaterial(ctx, { color: 0xb8643a, metalness: 0.85, roughness: 0.32 });
  const valveRedMat = makeMaterial(ctx, { color: 0xb93524, metalness: 0.42, roughness: 0.34 });
  const caliperMat = makeMaterial(ctx, { color: 0xc93a26, metalness: 0.34, roughness: 0.3, clearcoat: 0.6 });
  const tireMat = makeMaterial(ctx, { color: 0x1a1e24, metalness: 0.04, roughness: 0.92 });
  const siliconeBlue = makeMaterial(ctx, { color: 0x1a52b8, metalness: 0.1, roughness: 0.5 });
  const springRed = makeMaterial(ctx, { color: 0xc94a29, metalness: 0.35, roughness: 0.35 });
  const leatherMat = makeMaterial(ctx, { color: 0x2f3540, metalness: 0.05, roughness: 0.78 });
  const harnessRed = makeMaterial(ctx, { color: 0x991b1b, metalness: 0.05, roughness: 0.75 });
  const batteryBlack = makeMaterial(ctx, { color: 0x1b1f26, metalness: 0.12, roughness: 0.62 });
  const wireRed = makeMaterial(ctx, { color: 0xdc2626, metalness: 0.15, roughness: 0.55 });
  const wireBlue = makeMaterial(ctx, { color: 0x2563eb, metalness: 0.15, roughness: 0.55 });
  const wireYellow = makeMaterial(ctx, { color: 0xd97706, metalness: 0.15, roughness: 0.55 });
  const boltMat = makeMaterial(ctx, { color: 0xdbe2ec, metalness: 0.92, roughness: 0.18 });
  const glassMat = makeMaterial(ctx, {
    color: 0x8bb8e0,
    metalness: 0.18,
    roughness: 0.05,
    transparent: true,
    opacity: 0.44,
    depthWrite: false,
  });
  const ledWhite = makeMaterial(ctx, {
    color: 0xf8fbff,
    emissive: 0xd6ecff,
    emissiveIntensity: 0.95,
    roughness: 0.15,
  });
  const ledRed = makeMaterial(ctx, {
    color: 0xff3b30,
    emissive: 0xef4444,
    emissiveIntensity: 0.85,
    roughness: 0.2,
  });
  const screenMat = makeMaterial(ctx, {
    color: 0x0f172a,
    emissive: 0x2563eb,
    emissiveIntensity: 0.55,
    roughness: 0.12,
  });
  const engineBlockCutaway = makeMaterial(ctx, {
    color: 0x8d99a8,
    metalness: 0.8,
    roughness: 0.36,
    transparent: true,
    opacity: 0.72,
    depthWrite: true,
  });
  const gearboxGlassMat = makeMaterial(ctx, {
    color: 0x9aa6b5,
    metalness: 0.72,
    roughness: 0.32,
    transparent: true,
    opacity: 0.56,
    depthWrite: false,
  });

  // ------------------------------------------------------------------
  // 01. HYDROFORMED ALUMINUM MONOCOQUE CHASSIS & SUBFRAMES
  // ------------------------------------------------------------------
  const chassis = createPartNode('chassis', [0, 0.36, 0], [0, -0.78, 0], [0.95, -0.1, 0.9]);
  // Main floor pan
  addMesh(ctx, chassis, new THREE.BoxGeometry(1.56, 0.06, 2.38), carbonMat, [0, -0.02, 0.15]);
  // Side extruded aluminum rocker sills
  [-0.78, 0.78].forEach((sx) => {
    addMesh(ctx, chassis, new THREE.BoxGeometry(0.14, 0.18, 2.46), aluminumMat, [sx, 0.07, 0.12]);
    // Outer pinch weld flange
    addMesh(ctx, chassis, new THREE.BoxGeometry(0.06, 0.04, 2.52), castAlumMat, [sx * 1.1, -0.02, 0.12]);
  });
  // Central structural transmission tunnel
  addMesh(ctx, chassis, new THREE.BoxGeometry(0.28, 0.22, 1.85), castAlumMat, [0, 0.1, 0.28]);
  // Cross-members
  [-0.95, -0.25, 0.45, 1.15].forEach((cz) => {
    addMesh(ctx, chassis, new THREE.BoxGeometry(1.5, 0.09, 0.09), aluminumMat, [0, 0.02, cz]);
  });
  // Front tubular subframe + crash beam
  [-0.44, 0.44].forEach((rx) => {
    addMesh(ctx, chassis, new THREE.BoxGeometry(0.1, 0.12, 1.05), aluminumMat, [rx, 0.12, 1.55]);
    addMesh(ctx, chassis, new THREE.CylinderGeometry(0.036, 0.036, 0.42, 12), castAlumMat, [rx, 0.18, 2.02], [Math.PI / 2, 0, 0]);
  });
  addMesh(ctx, chassis, new THREE.BoxGeometry(1.36, 0.12, 0.09), aluminumMat, [0, 0.18, 2.14]);
  // Front shock towers
  [-0.56, 0.56].forEach((tx) => {
    addMesh(ctx, chassis, new THREE.CylinderGeometry(0.11, 0.16, 0.34, 16), castAlumMat, [tx, 0.26, 1.32]);
  });
  // Rear engine bay cradle & bulkhead firewall
  addMesh(ctx, chassis, new THREE.BoxGeometry(1.54, 0.46, 0.06), castAlumMat, [0, 0.26, -0.62]);
  [-0.52, 0.52].forEach((rx) => {
    addMesh(ctx, chassis, makeTubePath([[rx, 0.1, -0.62], [rx, 0.14, -1.35], [rx * 0.9, 0.22, -2.02]], 0.036, 16, 8), aluminumMat);
    addMesh(ctx, chassis, makeTubePath([[rx, 0.46, -0.62], [rx, 0.42, -1.42], [rx * 0.92, 0.26, -2.02]], 0.028, 16, 8), aluminumMat);
  });
  addMesh(ctx, chassis, new THREE.BoxGeometry(1.28, 0.1, 0.08), aluminumMat, [0, 0.24, -2.06]);
  // Perimeter hex flange bolts along sills & crossmembers
  const chassisBolts: [number, number, number][] = [];
  for (let i = 0; i < 10; i++) {
    const bz = -0.95 + i * 0.24;
    chassisBolts.push([-0.78, 0.165, bz], [0.78, 0.165, bz]);
  }
  addHexBolts(ctx, chassis, chassisBolts, boltMat, 0.016, 0.02);
  parts.push(chassis);

  // ------------------------------------------------------------------
  // 02. SCULPTED AERODYNAMIC BODY SHELL & LIGHTING
  // ------------------------------------------------------------------
  const body = createPartNode('body_shell', [0, 0.88, 0], [0, 1.65, 0], [0, 0.65, 0.2]);
  const mainProfile: [number, number][] = [
    [-2.18, -0.34],
    [-1.78, -0.38],
    [1.82, -0.38],
    [2.16, -0.26],
    [2.22, -0.02],
    [1.92, 0.22],
    [1.22, 0.3],
    [0.86, 0.34],
    [0.2, 0.64],
    [-0.96, 0.62],
    [-1.76, 0.34],
    [-2.18, 0.22],
    [-2.22, -0.08],
  ];
  const centerGeo = makeExtrudedShape(mainProfile, 1.38, 0.07);
  centerGeo.rotateY(Math.PI / 2);
  addMesh(ctx, body, centerGeo, bodyPaint, [0, 0, 0], [0, 0, 0], { outlineAngle: 32 });
  // Sculpted left/right widebody fender haunches
  [-0.82, 0.82].forEach((fx) => {
    const fenderGeo = makeExtrudedShape(
      [
        [-2.06, -0.32],
        [-1.62, -0.1],
        [-1.0, -0.1],
        [-0.7, -0.32],
        [0.7, -0.32],
        [1.0, -0.1],
        [1.62, -0.1],
        [2.02, -0.28],
        [1.82, 0.16],
        [1.28, 0.28],
        [0.72, 0.18],
        [-0.72, 0.2],
        [-1.28, 0.32],
        [-1.88, 0.22],
      ],
      0.24,
      0.06
    );
    fenderGeo.rotateY(Math.PI / 2);
    addMesh(ctx, body, fenderGeo, bodyPaint, [fx, -0.02, 0], [0, 0, 0], { outlineAngle: 30 });
    // Carbon side skirt aero blade
    addMesh(ctx, body, new THREE.BoxGeometry(0.18, 0.04, 1.72), carbonMat, [fx * 1.12, -0.38, 0.0]);
    // Recessed side cooling intake duct
    addMesh(ctx, body, new THREE.BoxGeometry(0.1, 0.24, 0.56), darkTrim, [fx * 1.14, 0.02, -0.62]);
    // Wing mirror stalk + aero cap
    addMesh(ctx, body, new THREE.BoxGeometry(0.14, 0.035, 0.06), carbonMat, [fx * 1.14, 0.28, 0.64]);
    addMesh(ctx, body, makeExtrudedShape([[-0.08, -0.04], [0.09, -0.04], [0.07, 0.06], [-0.06, 0.05]], 0.14, 0.02), bodyPaint, [fx * 1.24, 0.31, 0.62]);
  });
  // Hood sculpted vent grille
  addMesh(ctx, body, new THREE.BoxGeometry(0.76, 0.03, 0.36), darkTrim, [0, 0.25, 1.48], [0.14, 0, 0]);
  // Front splitter + diffuser fins
  addMesh(ctx, body, new THREE.BoxGeometry(1.94, 0.04, 0.36), carbonMat, [0, -0.44, 2.12]);
  for (let i = -2; i <= 2; i++) {
    addMesh(ctx, body, new THREE.BoxGeometry(0.025, 0.16, 0.26), carbonMat, [i * 0.24, -0.36, -2.14]);
  }
  // Integrated projector headlights with LED DRL blades
  [-0.68, 0.68].forEach((hx) => {
    addMesh(ctx, body, new THREE.BoxGeometry(0.4, 0.1, 0.22), darkTrim, [hx, -0.04, 2.08], [0.22, hx > 0 ? 0.16 : -0.16, 0]);
    addMesh(ctx, body, new THREE.CylinderGeometry(0.04, 0.04, 0.06, 16), ledWhite, [hx, -0.03, 2.17], [Math.PI / 2, 0, 0], { skipOutline: true });
    addMesh(ctx, body, new THREE.BoxGeometry(0.32, 0.022, 0.04), ledWhite, [hx, -0.07, 2.18], [0, hx > 0 ? 0.16 : -0.16, 0], { skipOutline: true });
  });
  // Rear LED lightbar
  addMesh(ctx, body, new THREE.BoxGeometry(1.66, 0.055, 0.05), ledRed, [0, 0.1, -2.21], [0, 0, 0], { skipOutline: true });
  // Fuel filler cap on rear fender
  addMesh(ctx, body, new THREE.CylinderGeometry(0.06, 0.06, 0.02, 18), aluminumMat, [0.92, 0.24, -0.96], [0, 0, Math.PI / 2]);
  parts.push(body);

  // ------------------------------------------------------------------
  // 03. PANORAMIC GLASS CANOPY & REAR CARBON WING
  // ------------------------------------------------------------------
  const canopy = createPartNode('glass_canopy', [0, 1.24, 0.05], [0, 2.55, 0.08], [0.85, 0.2, 0.2]);
  const gProfile: [number, number][] = [
    [-1.12, -0.2],
    [0.98, -0.2],
    [0.32, 0.26],
    [-0.86, 0.25],
  ];
  const gGeo = makeExtrudedShape(gProfile, 1.38, 0.04);
  gGeo.rotateY(Math.PI / 2);
  addMesh(ctx, canopy, gGeo, glassMat, [0, 0, 0], [0, 0, 0], { outlineAngle: 35 });
  // A/C-pillars + roof frame rails
  [-0.7, 0.7].forEach((px) => {
    addMesh(ctx, canopy, makeTubePath([[px, -0.18, 0.94], [px * 0.92, 0.24, 0.3], [px * 0.92, 0.23, -0.82], [px, -0.18, -1.1]], 0.026, 20, 8), carbonMat);
  });
  // Dual windshield wipers
  [-0.22, 0.24].forEach((wx) => {
    addMesh(ctx, canopy, new THREE.BoxGeometry(0.46, 0.015, 0.02), darkTrim, [wx, -0.17, 0.95], [0, 0.14, 0.06], { skipOutline: true });
  });
  parts.push(canopy);

  // Rear Wing Spoiler (airfoil blade + CNC swan-neck stanchions)
  const wing = createPartNode('rear_wing', [0, 1.24, -2.04], [0, 2.15, -0.95], [0, 0.25, 0]);
  const airfoil = makeExtrudedShape([[-0.18, 0.01], [0.16, 0.04], [0.22, 0.01], [-0.14, -0.02]], 1.84, 0.012);
  airfoil.rotateY(Math.PI / 2);
  addMesh(ctx, wing, airfoil, carbonMat, [0, 0.14, 0]);
  [-0.93, 0.93].forEach((ex) => {
    addMesh(ctx, wing, makeExtrudedShape([[-0.22, -0.09], [0.24, -0.06], [0.22, 0.12], [-0.2, 0.1]], 0.024, 0.008), caliperMat, [ex, 0.14, 0]);
  });
  [-0.44, 0.44].forEach((sx) => {
    addMesh(ctx, wing, makeTubePath([[sx, -0.16, 0.12], [sx, 0.04, 0.04], [sx, 0.14, 0.0]], 0.022, 12, 8), aluminumMat);
  });
  parts.push(wing);

  // ------------------------------------------------------------------
  // 04. V8 ENGINE BLOCK, HEADS, MANIFOLD & 4-INTO-1 HEADERS
  // ------------------------------------------------------------------
  const engineBlock = createPartNode('engine_v8', [0, 0.68, -1.06], [0, 0.68, -1.52], [0.55, 0.45, 0]);
  // Translucent cutaway lower block so animated pistons & crank are clearly visible!
  addMesh(ctx, engineBlock, new THREE.BoxGeometry(0.56, 0.34, 0.78), engineBlockCutaway, [0, -0.05, 0]);
  // Ribbed cast aluminum oil sump pan
  addMesh(ctx, engineBlock, new THREE.BoxGeometry(0.5, 0.11, 0.74), castAlumMat, [0, -0.27, 0]);
  // Twin V-bank cylinder heads + red valve covers
  [-1, 1].forEach((side) => {
    addMesh(ctx, engineBlock, new THREE.BoxGeometry(0.24, 0.14, 0.76), castAlumMat, [side * 0.28, 0.18, 0], [0, 0, -side * 0.72]);
    addMesh(ctx, engineBlock, new THREE.BoxGeometry(0.22, 0.08, 0.74), valveRedMat, [side * 0.36, 0.26, 0], [0, 0, -side * 0.72]);
    // 4-into-1 curved tubular stainless exhaust headers per side!
    for (let i = 0; i < 4; i++) {
      const hz = -0.27 + i * 0.18;
      addMesh(
        ctx,
        engineBlock,
        makeTubePath([
          [side * 0.38, 0.14, hz],
          [side * 0.56, 0.08, hz - 0.04],
          [side * 0.5, -0.18, -0.34],
          [side * 0.38, -0.24, -0.44],
        ], 0.022, 16, 8),
        titaniumMat
      );
    }
    // 4 curved intake velocity runners into billet plenum
    for (let i = 0; i < 4; i++) {
      const iz = -0.27 + i * 0.18;
      addMesh(
        ctx,
        engineBlock,
        makeTubePath([
          [side * 0.2, 0.24, iz],
          [side * 0.14, 0.4, iz],
          [0, 0.42, iz],
        ], 0.024, 12, 8),
        aluminumMat
      );
    }
  });
  // Central intake plenum + throttle body
  addMesh(ctx, engineBlock, new THREE.CylinderGeometry(0.11, 0.11, 0.74, 20), aluminumMat, [0, 0.44, 0], [Math.PI / 2, 0, 0]);
  addMesh(ctx, engineBlock, new THREE.CylinderGeometry(0.068, 0.068, 0.14, 16), steelMat, [0, 0.44, 0.42], [Math.PI / 2, 0, 0]);
  // Timing chain front cover + serpentine belt pulleys + alternator
  addMesh(ctx, engineBlock, new THREE.BoxGeometry(0.52, 0.38, 0.06), castAlumMat, [0, 0.02, 0.42]);
  const crankPulley = addMesh(ctx, engineBlock, new THREE.CylinderGeometry(0.09, 0.09, 0.05, 18), forgedSteelMat, [0, -0.09, 0.48], [Math.PI / 2, 0, 0]);
  const wpPulley = addMesh(ctx, engineBlock, new THREE.CylinderGeometry(0.062, 0.062, 0.045, 16), aluminumMat, [0, 0.1, 0.48], [Math.PI / 2, 0, 0]);
  const altPulley = addMesh(ctx, engineBlock, new THREE.CylinderGeometry(0.042, 0.042, 0.045, 14), bronzeMat, [0.22, 0.02, 0.48], [Math.PI / 2, 0, 0]);
  addMesh(ctx, engineBlock, new THREE.CylinderGeometry(0.08, 0.08, 0.14, 14), castAlumMat, [0.22, 0.02, 0.36], [Math.PI / 2, 0, 0]);
  // Serpentine belt loop
  addMesh(ctx, engineBlock, makeTubePath([[0, -0.18, 0.48], [-0.08, -0.06, 0.48], [-0.05, 0.15, 0.48], [0.24, 0.07, 0.48], [0.24, -0.04, 0.48], [0, -0.18, 0.48]], 0.012, 24, 6), tireMat);
  // Valve cover hex bolt rows
  const engBolts: [number, number, number][] = [];
  for (let i = 0; i < 4; i++) {
    const z = -0.27 + i * 0.18;
    engBolts.push([-0.42, 0.33, z], [0.42, 0.33, z], [-0.28, 0.25, z], [0.28, 0.25, z]);
  }
  addHexBolts(ctx, engineBlock, engBolts, boltMat, 0.012, 0.016);
  parts.push(engineBlock);

  // ------------------------------------------------------------------
  // 05. ANIMATED V8 INTERNALS (CRANKSHAFT, 8 PISTONS, RODS, FLYWHEEL)
  // ------------------------------------------------------------------
  const internals = createPartNode('engine_internals', [0, 0.62, -1.06], [0, 1.35, -1.92], [-0.45, 0.45, -0.2]);
  const crankGroup = new THREE.Group();
  crankGroup.position.set(0, -0.1, 0);
  internals.group.add(crankGroup);
  // Main forged crankshaft rod
  const mainJournal = addMesh(ctx, internals, new THREE.CylinderGeometry(0.036, 0.036, 0.86, 16), forgedSteelMat, [0, 0, 0], [Math.PI / 2, 0, 0]);
  crankGroup.add(mainJournal);
  // Flywheel ring gear on rear
  const flywheel = addMesh(ctx, internals, makeGearGeometry(0.22, 0.19, 0.05, 28, 0.038), steelMat, [0, 0, -0.44]);
  crankGroup.add(flywheel);

  const pistonAssemblies: {
    piston: THREE.Group;
    rod: THREE.Group;
    bankSide: number;
    phase: number;
    zPos: number;
  }[] = [];

  for (let i = 0; i < 4; i++) {
    const zPos = -0.27 + i * 0.18;
    const phase = i * (Math.PI / 2);
    // Counterweight cheek
    const cheek = addMesh(ctx, internals, new THREE.BoxGeometry(0.09, 0.14, 0.032), forgedSteelMat, [0, 0.02, zPos]);
    crankGroup.add(cheek);

    [-1, 1].forEach((bankSide) => {
      const pGrp = new THREE.Group();
      const head = addMesh(ctx, internals, new THREE.CylinderGeometry(0.056, 0.056, 0.068, 16), aluminumMat, [0, 0, 0]);
      // Compression ring grooves
      const ring = addMesh(ctx, internals, new THREE.TorusGeometry(0.057, 0.004, 6, 18), bronzeMat, [0, 0.02, 0], [Math.PI / 2, 0, 0], { skipOutline: true });
      pGrp.add(head, ring);
      pGrp.rotation.z = -bankSide * (Math.PI / 4);
      internals.group.add(pGrp);

      const rodGrp = new THREE.Group();
      const rodMesh = addMesh(ctx, internals, new THREE.BoxGeometry(0.018, 0.18, 0.022), titaniumMat, [0, 0.09, 0]);
      rodGrp.add(rodMesh);
      rodGrp.position.set(0, -0.1, zPos);
      internals.group.add(rodGrp);

      pistonAssemblies.push({ piston: pGrp, rod: rodGrp, bankSide, phase: phase + (bankSide > 0 ? Math.PI / 4 : -Math.PI / 4), zPos });
    });
  }
  parts.push(internals);

  // ------------------------------------------------------------------
  // 06. TRANSMISSION, MESHING GEARS, DIFFERENTIAL & DRIVESHAFT
  // ------------------------------------------------------------------
  const trans = createPartNode('transmission', [0, 0.54, -0.32], [0, -0.35, 0.25], [0.45, 0.25, 0]);
  // Ribbed bellhousing + transparent cutaway gearbox case so gears are visible!
  addMesh(ctx, trans, new THREE.CylinderGeometry(0.24, 0.18, 0.36, 20), castAlumMat, [0, 0, -0.22], [Math.PI / 2, 0, 0]);
  addMesh(ctx, trans, new THREE.CylinderGeometry(0.16, 0.15, 0.56, 20), gearboxGlassMat, [0, 0, 0.22], [Math.PI / 2, 0, 0]);
  // Perimeter bellhousing bolts
  const bellBolts: [number, number, number][] = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    bellBolts.push([Math.cos(a) * 0.22, Math.sin(a) * 0.22, -0.38]);
  }
  addHexBolts(ctx, trans, bellBolts, boltMat, 0.014, 0.02, [Math.PI / 2, 0, 0]);
  // Visible animated meshing helical gear pairs
  const gearPair1A = addMesh(ctx, trans, makeGearGeometry(0.095, 0.078, 0.024, 14, 0.055), forgedSteelMat, [0, 0.05, 0.06]);
  const gearPair1B = addMesh(ctx, trans, makeGearGeometry(0.115, 0.098, 0.024, 18, 0.055), bronzeMat, [0, -0.1, 0.06]);
  const gearPair2A = addMesh(ctx, trans, makeGearGeometry(0.075, 0.06, 0.022, 12, 0.055), steelMat, [0, 0.05, 0.22]);
  const gearPair2B = addMesh(ctx, trans, makeGearGeometry(0.135, 0.118, 0.024, 22, 0.055), forgedSteelMat, [0, -0.1, 0.22]);
  // Output driveshaft + U-joint yoke
  const driveshaft = addMesh(ctx, trans, new THREE.CylinderGeometry(0.045, 0.045, 1.38, 16), carbonMat, [0, -0.02, 1.18], [Math.PI / 2, 0, 0]);
  addMesh(ctx, trans, new THREE.BoxGeometry(0.12, 0.08, 0.08), steelMat, [0, -0.02, 0.5]);
  // Rear differential finned housing
  addMesh(ctx, trans, new THREE.BoxGeometry(0.32, 0.24, 0.28), castAlumMat, [0, -0.06, -1.0]);
  for (let i = -2; i <= 2; i++) {
    addMesh(ctx, trans, new THREE.BoxGeometry(0.02, 0.22, 0.26), aluminumMat, [i * 0.055, -0.06, -1.0]);
  }
  parts.push(trans);

  // ------------------------------------------------------------------
  // 07. COOLING SYSTEM (RADIATOR, DUAL FANS, HOSES, EXPANSION TANK)
  // ------------------------------------------------------------------
  const cooling = createPartNode('cooling_system', [0, 0.58, 1.72], [0, 0.25, 1.88], [0.65, 0.35, 0]);
  // Aluminum finned core + side header tanks
  addMesh(ctx, cooling, new THREE.BoxGeometry(0.98, 0.42, 0.08), aluminumMat, [0, 0, 0]);
  [-0.52, 0.52].forEach((tx) => {
    addMesh(ctx, cooling, new THREE.BoxGeometry(0.09, 0.46, 0.11), castAlumMat, [tx, 0, 0]);
  });
  // Dual shrouded electric cooling fans (animated!)
  const fanRotors: THREE.Group[] = [];
  [-0.24, 0.24].forEach((fx) => {
    addMesh(ctx, cooling, new THREE.TorusGeometry(0.19, 0.018, 8, 24), darkTrim, [fx, 0, -0.06]);
    const fanGrp = new THREE.Group();
    fanGrp.position.set(fx, 0, -0.06);
    const hub = addMesh(ctx, cooling, new THREE.CylinderGeometry(0.045, 0.045, 0.04, 14), steelMat, [0, 0, 0], [Math.PI / 2, 0, 0]);
    fanGrp.add(hub);
    for (let b = 0; b < 7; b++) {
      const a = (b / 7) * Math.PI * 2;
      const blade = addMesh(ctx, cooling, new THREE.BoxGeometry(0.14, 0.032, 0.01), darkTrim, [Math.cos(a) * 0.095, Math.sin(a) * 0.095, 0], [0.35, 0, a], { skipOutline: true });
      fanGrp.add(blade);
    }
    cooling.group.add(fanGrp);
    fanRotors.push(fanGrp);
  });
  // Curved silicone coolant hoses running back along right rail
  addMesh(ctx, cooling, makeTubePath([[0.52, 0.16, -0.04], [0.6, 0.14, -0.58], [0.56, 0.16, -1.65], [0.36, 0.2, -2.35]], 0.026, 26, 8), siliconeBlue);
  addMesh(ctx, cooling, makeTubePath([[-0.52, -0.16, -0.04], [-0.58, -0.18, -0.68], [-0.54, -0.16, -1.72], [-0.3, -0.12, -2.35]], 0.026, 26, 8), siliconeBlue);
  // Coolant expansion tank
  addMesh(ctx, cooling, new THREE.CylinderGeometry(0.09, 0.09, 0.18, 18), aluminumMat, [0.42, 0.2, -0.4]);
  addMesh(ctx, cooling, new THREE.CylinderGeometry(0.042, 0.042, 0.035, 16), darkTrim, [0.42, 0.305, -0.4]);
  parts.push(cooling);

  // ------------------------------------------------------------------
  // 08. FUEL SYSTEM (SADDLE TANK, BRAIDED LINES, BILLET RAILS, INJECTORS)
  // ------------------------------------------------------------------
  const fuel = createPartNode('fuel_system', [0, 0.56, -0.72], [-0.95, 0.52, -0.55], [-0.65, 0.25, 0]);
  // Saddle tank
  addMesh(ctx, fuel, new THREE.BoxGeometry(1.18, 0.26, 0.34), carbonMat, [0, -0.06, 0.14]);
  addMesh(ctx, fuel, new THREE.CylinderGeometry(0.08, 0.08, 0.06, 16), aluminumMat, [0, 0.09, 0.14]);
  // Dual billet fuel rails + 8 fuel injectors on V8
  [-0.22, 0.22].forEach((rx) => {
    addMesh(ctx, fuel, new THREE.BoxGeometry(0.045, 0.04, 0.72), aluminumMat, [rx, 0.32, -0.34]);
    for (let i = 0; i < 4; i++) {
      const iz = -0.6 + i * 0.18;
      addMesh(ctx, fuel, new THREE.CylinderGeometry(0.016, 0.016, 0.07, 10), caliperMat, [rx, 0.27, iz], [0, 0, rx > 0 ? -0.35 : 0.35], { skipOutline: true });
    }
  });
  // Braided stainless fuel supply/return lines
  addMesh(ctx, fuel, makeTubePath([[0.22, 0.06, 0.14], [0.42, 0.22, -0.1], [0.24, 0.32, -0.2]], 0.014, 18, 8), titaniumMat);
  addMesh(ctx, fuel, makeTubePath([[-0.22, 0.06, 0.14], [-0.42, 0.22, -0.1], [-0.24, 0.32, -0.2]], 0.014, 18, 8), titaniumMat);
  // Fuel pressure regulator
  addMesh(ctx, fuel, new THREE.CylinderGeometry(0.042, 0.042, 0.08, 16), caliperMat, [0, 0.34, -0.74]);
  parts.push(fuel);

  // ------------------------------------------------------------------
  // 09. ELECTRICAL SYSTEM (AGM BATTERY, ECU, FUSE BOX, WIRING HARNESS)
  // ------------------------------------------------------------------
  const electrical = createPartNode('electrical_system', [0, 0.64, 0.92], [1.15, 0.45, 0.85], [0.65, 0.25, 0]);
  // AGM 12V battery
  addMesh(ctx, electrical, new THREE.BoxGeometry(0.28, 0.22, 0.22), batteryBlack, [-0.36, -0.04, 0.18]);
  addMesh(ctx, electrical, new THREE.CylinderGeometry(0.02, 0.02, 0.04, 12), caliperMat, [-0.44, 0.09, 0.18], [0, 0, 0], { skipOutline: true });
  addMesh(ctx, electrical, new THREE.CylinderGeometry(0.02, 0.02, 0.04, 12), steelMat, [-0.28, 0.09, 0.18], [0, 0, 0], { skipOutline: true });
  // Finned aluminum ECU module
  addMesh(ctx, electrical, new THREE.BoxGeometry(0.26, 0.06, 0.2), castAlumMat, [0.34, 0.04, 0.14]);
  for (let i = -3; i <= 3; i++) {
    addMesh(ctx, electrical, new THREE.BoxGeometry(0.014, 0.024, 0.18), aluminumMat, [0.34 + i * 0.032, 0.08, 0.14], [0, 0, 0], { skipOutline: true });
  }
  // Fuse & relay distribution box
  addMesh(ctx, electrical, new THREE.BoxGeometry(0.2, 0.1, 0.18), darkTrim, [0.38, 0.02, -0.14]);
  // Color-coded curved wiring harness looms routed from battery/ECU to engine bay
  addMesh(ctx, electrical, makeTubePath([[-0.44, 0.08, 0.18], [-0.44, 0.0, -0.55], [-0.25, 0.0, -1.65]], 0.016, 20, 6), wireRed);
  addMesh(ctx, electrical, makeTubePath([[0.34, 0.04, 0.04], [0.46, 0.02, -0.58], [0.3, 0.06, -1.68]], 0.014, 20, 6), wireBlue);
  addMesh(ctx, electrical, makeTubePath([[0.34, 0.04, 0.22], [0.0, -0.02, 0.65], [-0.26, -0.02, 0.85]], 0.013, 18, 6), wireYellow);
  parts.push(electrical);

  // ------------------------------------------------------------------
  // 10. FRONT DOUBLE-WISHBONE SUSPENSION & STEERING RACK
  // ------------------------------------------------------------------
  const suspFront = createPartNode('front_axle', [0, 0.4, 1.32], [0, -0.52, 1.05], [0, 0.3, 0]);
  // Steering rack + ribbed rubber boots + tie rods
  addMesh(ctx, suspFront, new THREE.CylinderGeometry(0.04, 0.04, 1.02, 14), castAlumMat, [0, -0.04, -0.14], [0, 0, Math.PI / 2]);
  const frontCoilovers: THREE.Group[] = [];
  [-1, 1].forEach((side) => {
    // Upper A-arm wishbone (2 cast tubes)
    addMesh(ctx, suspFront, makeTubePath([[side * 0.34, 0.18, -0.16], [side * 0.72, 0.16, 0.0]], 0.02, 8, 6), aluminumMat);
    addMesh(ctx, suspFront, makeTubePath([[side * 0.34, 0.18, 0.16], [side * 0.72, 0.16, 0.0]], 0.02, 8, 6), aluminumMat);
    // Lower A-arm wishbone
    addMesh(ctx, suspFront, makeTubePath([[side * 0.32, -0.1, -0.2], [side * 0.74, -0.12, 0.0]], 0.026, 8, 6), castAlumMat);
    addMesh(ctx, suspFront, makeTubePath([[side * 0.32, -0.1, 0.2], [side * 0.74, -0.12, 0.0]], 0.026, 8, 6), castAlumMat);
    // Tie rod to knuckle
    addMesh(ctx, suspFront, makeTubePath([[side * 0.5, -0.04, -0.14], [side * 0.74, -0.04, -0.08]], 0.014, 6, 6), steelMat);
    // Steering knuckle upright
    addMesh(ctx, suspFront, new THREE.BoxGeometry(0.08, 0.32, 0.12), castAlumMat, [side * 0.74, 0.02, 0.0]);
    // Helical coilover shock absorber!
    const coGrp = new THREE.Group();
    coGrp.position.set(side * 0.56, 0.12, 0.0);
    coGrp.rotation.z = side * 0.22;
    const damper = addMesh(ctx, suspFront, new THREE.CylinderGeometry(0.028, 0.024, 0.44, 14), steelMat, [0, 0, 0]);
    const spring = addMesh(ctx, suspFront, makeHelicalSpring(0.056, 0.28, 6, 0.012, 72), springRed, [0, 0.02, 0], [0, 0, 0], { skipOutline: true });
    coGrp.add(damper, spring);
    suspFront.group.add(coGrp);
    frontCoilovers.push(coGrp);
  });
  // Anti-roll sway bar
  addMesh(ctx, suspFront, makeTubePath([[-0.66, -0.02, 0.22], [-0.46, -0.08, 0.28], [0.46, -0.08, 0.28], [0.66, -0.02, 0.22]], 0.016, 20, 8), siliconeBlue);
  parts.push(suspFront);

  // ------------------------------------------------------------------
  // 11. REAR MULTI-LINK SUSPENSION & HALF-SHAFTS
  // ------------------------------------------------------------------
  const suspRear = createPartNode('rear_axle', [0, 0.42, -1.32], [0, -0.52, -1.05], [0, 0.3, 0]);
  const rearCoilovers: THREE.Group[] = [];
  [-1, 1].forEach((side) => {
    // Upper & lower multi-link control arms
    addMesh(ctx, suspRear, makeTubePath([[side * 0.3, 0.16, -0.14], [side * 0.74, 0.14, 0.0]], 0.02, 8, 6), aluminumMat);
    addMesh(ctx, suspRear, makeTubePath([[side * 0.3, 0.16, 0.18], [side * 0.74, 0.14, 0.0]], 0.02, 8, 6), aluminumMat);
    addMesh(ctx, suspRear, makeTubePath([[side * 0.28, -0.1, -0.18], [side * 0.76, -0.12, 0.0]], 0.026, 8, 6), castAlumMat);
    addMesh(ctx, suspRear, makeTubePath([[side * 0.28, -0.1, 0.22], [side * 0.76, -0.12, 0.0]], 0.026, 8, 6), castAlumMat);
    // Axle half-shaft + ribbed CV boots
    addMesh(ctx, suspRear, new THREE.CylinderGeometry(0.026, 0.026, 0.62, 12), forgedSteelMat, [side * 0.46, 0.02, 0.0], [0, 0, Math.PI / 2]);
    addMesh(ctx, suspRear, new THREE.SphereGeometry(0.048, 12, 10), tireMat, [side * 0.22, 0.02, 0.0], [0, 0, 0], { skipOutline: true });
    addMesh(ctx, suspRear, new THREE.SphereGeometry(0.048, 12, 10), tireMat, [side * 0.7, 0.02, 0.0], [0, 0, 0], { skipOutline: true });
    // Rear hub carrier
    addMesh(ctx, suspRear, new THREE.BoxGeometry(0.09, 0.34, 0.14), castAlumMat, [side * 0.76, 0.02, 0.0]);
    // Helical coilover
    const coGrp = new THREE.Group();
    coGrp.position.set(side * 0.58, 0.14, 0.04);
    coGrp.rotation.z = side * 0.2;
    const damper = addMesh(ctx, suspRear, new THREE.CylinderGeometry(0.03, 0.026, 0.48, 14), steelMat, [0, 0, 0]);
    const spring = addMesh(ctx, suspRear, makeHelicalSpring(0.06, 0.32, 6, 0.013, 72), springRed, [0, 0.02, 0], [0, 0, 0], { skipOutline: true });
    coGrp.add(damper, spring);
    suspRear.group.add(coGrp);
    rearCoilovers.push(coGrp);
  });
  addMesh(ctx, suspRear, makeTubePath([[-0.68, -0.02, -0.2], [-0.46, -0.08, -0.28], [0.46, -0.08, -0.28], [0.68, -0.02, -0.2]], 0.017, 20, 8), siliconeBlue);
  parts.push(suspRear);

  // ------------------------------------------------------------------
  // 12. HYDRAULIC DISC BRAKES, CALIPERS, MASTER CYLINDER & LINES
  // ------------------------------------------------------------------
  const brakes = createPartNode('brakes_system', [0, 0.4, 0], [0, 0.0, 0], [-0.95, 0.15, 0.65]);
  const brakeRotors: THREE.Group[] = [];
  const makeBrakeCorner = (wx: number, wy: number, wz: number, r: number) => {
    const sign = wx < 0 ? -1 : 1;
    const rotGrp = new THREE.Group();
    rotGrp.position.set(wx, wy, wz);
    const rotorGeo = new THREE.CylinderGeometry(r, r, 0.038, 32);
    rotorGeo.rotateZ(Math.PI / 2);
    const rotor = addMesh(ctx, brakes, rotorGeo, steelMat, [0, 0, 0]);
    const hatGeo = new THREE.CylinderGeometry(r * 0.56, r * 0.56, 0.056, 20);
    hatGeo.rotateZ(Math.PI / 2);
    const hat = addMesh(ctx, brakes, hatGeo, carbonMat, [0, 0, 0]);
    // Drilled cooling holes (8 dots)
    const holeDots: [number, number, number][] = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      holeDots.push([sign * 0.02, Math.cos(a) * r * 0.78, Math.sin(a) * r * 0.78]);
    }
    addHexBolts(ctx, brakes, holeDots, darkTrim, 0.012, 0.012, [0, 0, Math.PI / 2]);
    rotGrp.add(rotor, hat);
    brakes.group.add(rotGrp);
    brakeRotors.push(rotGrp);

    // Multi-piston red brake caliper
    addMesh(ctx, brakes, new THREE.BoxGeometry(0.11, r * 0.92, r * 0.48), caliperMat, [wx, wy + r * 0.25, wz - r * 0.56], [0.35, 0, 0]);
  };
  makeBrakeCorner(-0.84, -0.02, 1.32, 0.21);
  makeBrakeCorner(0.84, -0.02, 1.32, 0.21);
  makeBrakeCorner(-0.86, 0.0, -1.32, 0.2);
  makeBrakeCorner(0.86, 0.0, -1.32, 0.2);
  // Firewall vacuum brake booster & master cylinder
  addMesh(ctx, brakes, new THREE.CylinderGeometry(0.13, 0.13, 0.08, 20), darkTrim, [0.42, 0.34, 0.72], [Math.PI / 2, 0, 0]);
  addMesh(ctx, brakes, new THREE.CylinderGeometry(0.036, 0.036, 0.18, 14), aluminumMat, [0.42, 0.34, 0.84], [Math.PI / 2, 0, 0]);
  // Braided copper/steel brake lines routed to all corners
  addMesh(ctx, brakes, makeTubePath([[0.42, 0.34, 0.9], [0.76, 0.12, 1.1], [0.8, 0.04, 1.24]], 0.008, 14, 6), copperMat);
  addMesh(ctx, brakes, makeTubePath([[0.42, 0.34, 0.9], [-0.4, 0.22, 0.92], [-0.78, 0.04, 1.24]], 0.008, 16, 6), copperMat);
  addMesh(ctx, brakes, makeTubePath([[0.42, 0.34, 0.82], [0.58, 0.02, 0.0], [0.82, 0.04, -1.24]], 0.008, 18, 6), copperMat);
  addMesh(ctx, brakes, makeTubePath([[0.42, 0.34, 0.82], [-0.58, 0.02, 0.0], [-0.82, 0.04, -1.24]], 0.008, 18, 6), copperMat);
  parts.push(brakes);

  // ------------------------------------------------------------------
  // 13 & 14. FORGED MULTI-SPOKE WHEELS & LATHE-PROFILED TIRES
  // ------------------------------------------------------------------
  const spinningWheels: THREE.Group[] = [];
  const buildWheelPair = (id: string, zPos: number, expZ: number, radius: number, width: number) => {
    const wp = createPartNode(id, [0, radius, zPos], [0, 0, expZ], [1.05, 0.28, 0]);
    [-0.96, 0.96].forEach((wx) => {
      const sign = wx < 0 ? -1 : 1;
      const wg = new THREE.Group();
      wg.position.set(wx + sign * 0.02, 0, 0);

      // True lathe-profiled tire with rounded shoulders & sidewall grooves
      const tireGeo = makeLatheTire(radius, radius * 0.67, width);
      const tireMesh = addMesh(ctx, wp, tireGeo, tireMat, [0, 0, 0], [0, 0, 0], { skipOutline: true });
      wg.add(tireMesh);

      // Stepped alloy rim barrel
      const barrelGeo = new THREE.CylinderGeometry(radius * 0.67, radius * 0.65, width * 0.88, 28, 1, true);
      barrelGeo.rotateZ(Math.PI / 2);
      const barrel = addMesh(ctx, wp, barrelGeo, aluminumMat, [0, 0, 0], [0, 0, 0], { outlineAngle: 36 });
      wg.add(barrel);

      // Center hub + center lock/cap
      const hub = addMesh(ctx, wp, new THREE.CylinderGeometry(radius * 0.2, radius * 0.22, 0.1, 20), aluminumMat, [sign * width * 0.28, 0, 0], [0, 0, Math.PI / 2]);
      const cap = addMesh(ctx, wp, new THREE.CylinderGeometry(radius * 0.09, radius * 0.09, 0.04, 16), caliperMat, [sign * width * 0.34, 0, 0], [0, 0, Math.PI / 2]);
      wg.add(hub, cap);

      // 10 crisp split Y-spokes
      for (let s = 0; s < 5; s++) {
        const baseA = (s / 5) * Math.PI * 2;
        [-0.14, 0.14].forEach((off) => {
          const a = baseA + off;
          const spoke = addMesh(
            ctx,
            wp,
            new THREE.BoxGeometry(0.032, radius * 0.48, 0.026),
            aluminumMat,
            [sign * width * 0.28, Math.cos(a) * radius * 0.42, Math.sin(a) * radius * 0.42],
            [a, 0, 0]
          );
          wg.add(spoke);
        });
      }

      // 5 hex lug bolts per wheel
      const lugs: [number, number, number][] = [];
      for (let l = 0; l < 5; l++) {
        const a = (l / 5) * Math.PI * 2;
        lugs.push([sign * (width * 0.33), Math.cos(a) * radius * 0.13, Math.sin(a) * radius * 0.13]);
      }
      addHexBolts(ctx, wp, lugs, boltMat, 0.015, 0.025, [0, 0, Math.PI / 2]);

      wp.group.add(wg);
      spinningWheels.push(wg);
    });
    return wp;
  };
  parts.push(buildWheelPair('wheels_front', 1.32, 0.95, 0.36, 0.26));
  parts.push(buildWheelPair('wheels_rear', -1.32, -0.95, 0.39, 0.32));

  // ------------------------------------------------------------------
  // 15. DUAL TITANIUM EXHAUST SYSTEM (CATS, X-PIPE, MUFFLERS, QUAD TIPS)
  // ------------------------------------------------------------------
  const exhaust = createPartNode('exhaust', [0, 0.38, -1.78], [0, -0.42, -1.65], [-0.55, 0, -0.1]);
  [-0.4, 0.4].forEach((ex) => {
    addMesh(ctx, exhaust, makeTubePath([[ex, 0.08, 0.42], [ex * 0.85, 0.02, 0.1], [ex * 1.1, 0.02, -0.28]], 0.036, 16, 8), titaniumMat);
    // Catalytic converter canister with heat shield
    addMesh(ctx, exhaust, new THREE.CylinderGeometry(0.068, 0.068, 0.28, 16), castAlumMat, [ex, 0.04, 0.26], [Math.PI / 2, 0, 0]);
    // Oval rear muffler
    addMesh(ctx, exhaust, new THREE.CylinderGeometry(0.11, 0.11, 0.36, 18), titaniumMat, [ex * 1.12, 0.04, -0.18], [Math.PI / 2, 0, 0]);
    // Quad rolled titanium exhaust tips
    [-0.065, 0.065].forEach((off) => {
      addMesh(ctx, exhaust, new THREE.CylinderGeometry(0.046, 0.046, 0.14, 16), aluminumMat, [ex * 1.12 + off, 0.04, -0.42], [Math.PI / 2, 0, 0]);
      addMesh(ctx, exhaust, new THREE.CylinderGeometry(0.036, 0.036, 0.15, 14), darkTrim, [ex * 1.12 + off, 0.04, -0.43], [Math.PI / 2, 0, 0], { skipOutline: true });
    });
  });
  // X-pipe crossover
  addMesh(ctx, exhaust, makeTubePath([[-0.32, 0.02, 0.06], [0, 0.02, 0.02], [0.32, 0.02, 0.06]], 0.03, 12, 8), titaniumMat);
  parts.push(exhaust);

  // ------------------------------------------------------------------
  // 16. INTERIOR COCKPIT (BUCKET SEATS, CLUSTER, WHEEL, SHIFTER, ROLL BAR)
  // ------------------------------------------------------------------
  const interior = createPartNode('interior', [0, 0.78, 0.24], [0, 0.85, 0.42], [-0.45, 0.5, 0.2]);
  [-0.36, 0.36].forEach((sx) => {
    // Curved bucket seat shell
    const seatProfile: [number, number][] = [
      [-0.24, -0.16],
      [0.24, -0.14],
      [0.26, -0.06],
      [-0.14, -0.08],
      [-0.26, 0.54],
      [-0.34, 0.52],
    ];
    const seatGeo = makeExtrudedShape(seatProfile, 0.42, 0.03);
    seatGeo.rotateY(Math.PI / 2);
    addMesh(ctx, interior, seatGeo, carbonMat, [sx, 0.02, -0.12]);
    // Side bolsters
    [-0.2, 0.2].forEach((bx) => {
      addMesh(ctx, interior, new THREE.BoxGeometry(0.07, 0.14, 0.46), leatherMat, [sx + bx, -0.04, -0.04]);
    });
    // Racing harness straps
    [-0.09, 0.09].forEach((hx) => {
      addMesh(ctx, interior, makeTubePath([[sx + hx, 0.32, -0.34], [sx + hx, 0.08, -0.22], [sx + hx, -0.06, -0.08]], 0.015, 10, 6), harnessRed);
    });
  });
  // Dashboard cowl + hooded digital instrument cluster
  addMesh(ctx, interior, new THREE.BoxGeometry(1.36, 0.22, 0.34), leatherMat, [0, 0.18, 0.52]);
  addMesh(ctx, interior, new THREE.BoxGeometry(0.36, 0.14, 0.04), screenMat, [0.36, 0.26, 0.36], [-0.14, 0, 0], { skipOutline: true });
  // Flat-bottom 3-spoke steering wheel + paddle shifters
  addMesh(ctx, interior, new THREE.TorusGeometry(0.145, 0.022, 10, 24), leatherMat, [0.36, 0.19, 0.28], [0.32, 0, 0]);
  addMesh(ctx, interior, new THREE.BoxGeometry(0.24, 0.04, 0.025), aluminumMat, [0.36, 0.19, 0.28], [0.32, 0, 0]);
  // Center console + billet shifter
  addMesh(ctx, interior, new THREE.BoxGeometry(0.2, 0.2, 0.92), carbonMat, [0, 0.02, 0.18]);
  addMesh(ctx, interior, new THREE.CylinderGeometry(0.012, 0.012, 0.18, 10), aluminumMat, [0, 0.2, 0.24]);
  addMesh(ctx, interior, new THREE.SphereGeometry(0.028, 12, 12), caliperMat, [0, 0.3, 0.24]);
  // Aluminum 3-pedal box
  [0.26, 0.36, 0.46].forEach((px) => {
    addMesh(ctx, interior, new THREE.BoxGeometry(0.055, 0.1, 0.016), aluminumMat, [px, -0.06, 0.62], [-0.35, 0, 0]);
  });
  // Rear tubular roll hoop
  addMesh(ctx, interior, makeTubePath([[-0.56, -0.14, -0.44], [-0.54, 0.56, -0.44], [0.54, 0.56, -0.44], [0.56, -0.14, -0.44]], 0.028, 22, 8), forgedSteelMat);
  parts.push(interior);

  // Live in-place mechanical simulation callback
  let crankAngle = 0;
  const rCrank = 0.058;
  const rodLen = 0.18;

  const animate = (dt: number, elapsed: number, simActive: boolean) => {
    if (!simActive) return;
    crankAngle += dt * 7.5;

    // Spin crankshaft, flywheel, and front pulleys
    crankGroup.rotation.z = -crankAngle;
    crankPulley.rotation.y = crankAngle;
    wpPulley.rotation.y = crankAngle * 1.35;
    altPulley.rotation.y = crankAngle * 1.85;

    // Exact slider-crank motion for all 8 V8 pistons + connecting rods
    for (const pa of pistonAssemblies) {
      const th = crankAngle + pa.phase;
      const stroke = Math.cos(th) * rCrank + Math.sqrt(Math.max(0.001, rodLen * rodLen - Math.pow(Math.sin(th) * rCrank, 2))) - rodLen;
      const angleRad = pa.bankSide * (Math.PI / 4);
      const dist = 0.22 + stroke * 0.85;
      pa.piston.position.set(
        Math.sin(angleRad) * dist,
        -0.1 + Math.cos(angleRad) * dist,
        pa.zPos
      );
      pa.rod.position.set(
        Math.sin(th) * rCrank * 0.72,
        -0.1 + Math.cos(th) * rCrank * 0.72,
        pa.zPos
      );
      pa.rod.rotation.z = -angleRad + Math.sin(th) * 0.14;
    }

    // Mesh transmission gears at exact opposite tooth ratios
    gearPair1A.rotation.z = crankAngle * 0.65;
    gearPair1B.rotation.z = -crankAngle * 0.65 * (14 / 18);
    gearPair2A.rotation.z = crankAngle * 0.65;
    gearPair2B.rotation.z = -crankAngle * 0.65 * (12 / 22);
    driveshaft.rotation.y = crankAngle * 0.5;

    // Spin dual radiator cooling fans
    fanRotors.forEach((f, idx) => {
      f.rotation.z += dt * (idx === 0 ? 12.0 : -12.0);
    });

    // Spin all 4 wheels and drilled brake rotors
    spinningWheels.forEach((w) => {
      w.rotation.x += dt * 3.8;
    });
    brakeRotors.forEach((r) => {
      r.rotation.x += dt * 3.8;
    });

    // Gentle coilover suspension breathing motion
    const bump = Math.sin(elapsed * 4.2) * 0.035;
    frontCoilovers.forEach((co, idx) => {
      co.scale.y = 1 + (idx === 0 ? bump : -bump);
    });
    rearCoilovers.forEach((co, idx) => {
      co.scale.y = 1 + (idx === 0 ? -bump * 0.8 : bump * 0.8);
    });
  };

  return finalizeAssembly(ctx, parts, animate);
}
