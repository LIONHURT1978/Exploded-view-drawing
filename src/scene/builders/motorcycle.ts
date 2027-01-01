import * as THREE from 'three';
import type { ParametricConfig } from '@/src/types/exploded';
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
 * High-precision procedural Sport / Road Motorcycle exploded assembly.
 * 10 engineered sub-assemblies featuring a real triangulated tubular trellis frame,
 * finned engine/electric motor block with clutch cover & bolts, sculpted teardrop tank
 * & aerodynamic fairings, stepped saddle & tail cowl, inverted USD front forks with
 * triple clamps/clip-on handlebars/TFT dash, dual 10-spoke wheels with lathe-profiled
 * tires & drilled floating rotors & radial calipers, sculpted swingarm with helical
 * monoshock coilover, toothed sprocket & drive chain, swept 4-into-1 curved exhaust
 * headers with carbon/titanium muffler, twin projector LED headlamps & radiator, and
 * battery/ABS control unit.
 */
export function buildMotorcycleAssembly(
  ctx: BuildContext,
  cfg: ParametricConfig
): BuiltAssembly {
  const parts = [];
  const { primaryColor, secondaryColor, accentColor, scaleX, scaleY, scaleZ } = cfg;

  const sx = THREE.MathUtils.clamp(scaleX, 0.92, 1.1);
  const sy = THREE.MathUtils.clamp(scaleY, 0.92, 1.1);
  const sz = THREE.MathUtils.clamp(scaleZ, 0.92, 1.1);

  // PBR Engineering Materials
  const bodyPaint = makeMaterial(ctx, {
    color: primaryColor,
    metalness: 0.68,
    roughness: 0.2,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });
  const frameMat = makeMaterial(ctx, {
    color: secondaryColor,
    metalness: 0.62,
    roughness: 0.36,
  });
  const accentMat = makeMaterial(ctx, {
    color: accentColor,
    metalness: 0.45,
    roughness: 0.28,
    clearcoat: 0.6,
  });
  const goldUsd = makeMaterial(ctx, {
    color: 0xc9a043,
    metalness: 0.88,
    roughness: 0.22,
  });
  const alumBright = makeMaterial(ctx, {
    color: 0xd0d8e3,
    metalness: 0.92,
    roughness: 0.18,
  });
  const steelMat = makeMaterial(ctx, {
    color: 0x768291,
    metalness: 0.88,
    roughness: 0.26,
  });
  const darkMetal = makeMaterial(ctx, {
    color: 0x262d37,
    metalness: 0.72,
    roughness: 0.42,
  });
  const titaniumMat = makeMaterial(ctx, {
    color: 0x9b9284,
    metalness: 0.88,
    roughness: 0.24,
  });
  const carbonMat = makeMaterial(ctx, {
    color: 0x1f242c,
    metalness: 0.28,
    roughness: 0.44,
  });
  const rubberMat = makeMaterial(ctx, {
    color: 0x191d22,
    metalness: 0.04,
    roughness: 0.92,
  });
  const saddleMat = makeMaterial(ctx, {
    color: 0x252a32,
    metalness: 0.03,
    roughness: 0.84,
  });
  const copperMat = makeMaterial(ctx, {
    color: 0xc27742,
    metalness: 0.84,
    roughness: 0.28,
  });
  const caliperRed = makeMaterial(ctx, {
    color: 0xc93a26,
    metalness: 0.36,
    roughness: 0.3,
    clearcoat: 0.5,
  });
  const boltMat = makeMaterial(ctx, {
    color: 0xdbe2ec,
    metalness: 0.92,
    roughness: 0.18,
  });
  const screenGlass = makeMaterial(ctx, {
    color: 0x8cc0eb,
    metalness: 0.14,
    roughness: 0.06,
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
  });
  const tftMat = makeMaterial(ctx, {
    color: 0x0f172a,
    emissive: 0x2563eb,
    emissiveIntensity: 0.65,
    roughness: 0.12,
  });
  const ledWhite = makeMaterial(ctx, {
    color: 0xf8fbff,
    emissive: 0xdaf0ff,
    emissiveIntensity: 1.0,
    roughness: 0.15,
  });
  const ledRed = makeMaterial(ctx, {
    color: 0xef4444,
    emissive: 0xdc2626,
    emissiveIntensity: 0.88,
    roughness: 0.2,
  });

  // Shared grounded dimensions (tire bottom sits precisely at y = 0)
  const frontR = 0.5 * sy;
  const rearR = 0.5 * sy;
  const frontZ = 1.24 * sz;
  const rearZ = -1.2 * sz;

  // ------------------------------------------------------------------
  // 01. TRIANGULATED TUBULAR TRELLIS FRAME & SUBFRAME
  // ------------------------------------------------------------------
  const frame = createPartNode('frame', [0, 0.96 * sy, 0.05], [0, 0.35, 0], [0.75, 0.25, 0.1]);
  // Steering headstock neck cylinder
  addMesh(ctx, frame, new THREE.CylinderGeometry(0.068, 0.072, 0.36 * sy, 14), darkMetal, [0, 0.32 * sy, 0.82 * sz], [0.42, 0, 0]);
  // Left & right triangulated steel trellis rails
  [-0.18 * sx, 0.18 * sx].forEach((fx) => {
    const topRail = makeTubePath(
      [
        [fx * 0.42, 0.42 * sy, 0.78 * sz],
        [fx * 1.15, 0.32 * sy, 0.22 * sz],
        [fx, 0.02, -0.35 * sz],
      ],
      0.028,
      20,
      8
    );
    const botRail = makeTubePath(
      [
        [fx * 0.42, 0.18 * sy, 0.74 * sz],
        [fx * 1.08, 0.02, 0.15 * sz],
        [fx * 0.95, -0.26 * sy, -0.35 * sz],
      ],
      0.026,
      20,
      8
    );
    // Diagonal truss struts
    const diagA = makeTubePath([[fx * 0.72, 0.36 * sy, 0.52 * sz], [fx * 1.08, 0.06, 0.25 * sz]], 0.018, 8, 6);
    const diagB = makeTubePath([[fx * 1.12, 0.3 * sy, 0.2 * sz], [fx * 0.95, -0.18 * sy, -0.25 * sz]], 0.018, 8, 6);
    addMesh(ctx, frame, topRail, accentMat, [0, 0, 0], [0, 0, 0], { skipOutline: true });
    addMesh(ctx, frame, botRail, accentMat, [0, 0, 0], [0, 0, 0], { skipOutline: true });
    addMesh(ctx, frame, diagA, accentMat, [0, 0, 0], [0, 0, 0], { skipOutline: true });
    addMesh(ctx, frame, diagB, accentMat, [0, 0, 0], [0, 0, 0], { skipOutline: true });
    // Forged aluminum rear subframe rails
    const subA = makeTubePath(
      [
        [fx, 0.04, -0.32 * sz],
        [fx * 0.78, 0.24 * sy, -1.08 * sz],
      ],
      0.022,
      10,
      6
    );
    const subB = makeTubePath(
      [
        [fx * 0.95, -0.22 * sy, -0.34 * sz],
        [fx * 0.78, 0.18 * sy, -0.96 * sz],
      ],
      0.02,
      10,
      6
    );
    addMesh(ctx, frame, subA, alumBright, [0, 0, 0], [0, 0, 0], { skipOutline: true });
    addMesh(ctx, frame, subB, alumBright, [0, 0, 0], [0, 0, 0], { skipOutline: true });
    // Pivot cast aluminum plate + rider footpeg rearset
    addMesh(ctx, frame, new THREE.BoxGeometry(0.045, 0.38 * sy, 0.22), alumBright, [fx, -0.12 * sy, -0.36 * sz]);
    addMesh(ctx, frame, new THREE.CylinderGeometry(0.018, 0.018, 0.14, 8), steelMat, [fx + Math.sign(fx) * 0.09, -0.2 * sy, -0.44 * sz], [0, 0, Math.PI / 2]);
  });
  // Side kickstand
  addMesh(ctx, frame, new THREE.CylinderGeometry(0.016, 0.014, 0.42, 8), darkMetal, [-0.26 * sx, -0.46 * sy, -0.18 * sz], [0.22, 0, -0.45]);
  parts.push(frame);

  // ------------------------------------------------------------------
  // 02. FINNED ENGINE / ELECTRIC DRIVE CORE & CLUTCH HOUSING
  // ------------------------------------------------------------------
  const engine = createPartNode('engine', [0, 0.72 * sy, 0.12 * sz], [0, -0.68, 0], [0.85, -0.55, 0.15]);
  // Main aluminum crankcase block
  addMesh(ctx, engine, new THREE.BoxGeometry(0.46 * sx, 0.38 * sy, 0.62 * sz), steelMat, [0, -0.04, -0.04]);
  // Finned forward-canted cylinder bank (inline-4 / twin cooling fins)
  addMesh(ctx, engine, new THREE.BoxGeometry(0.48 * sx, 0.34 * sy, 0.34 * sz), darkMetal, [0, 0.2 * sy, 0.18 * sz], [0.34, 0, 0]);
  for (let i = 0; i < 6; i += 1) {
    addMesh(ctx, engine, new THREE.BoxGeometry(0.51 * sx, 0.018, 0.38 * sz), alumBright, [0, (0.08 + i * 0.045) * sy, (0.14 + i * 0.015) * sz], [0.34, 0, 0]);
  }
  // Valve head cover on top
  addMesh(ctx, engine, new THREE.BoxGeometry(0.49 * sx, 0.09, 0.36 * sz), frameMat, [0, 0.37 * sy, 0.25 * sz], [0.34, 0, 0]);
  // Right-side circular clutch cover with instanced bolts + stator cover
  const clutchGeo = new THREE.CylinderGeometry(0.18, 0.185, 0.08, 22);
  clutchGeo.rotateZ(Math.PI / 2);
  addMesh(ctx, engine, clutchGeo, darkMetal, [0.25 * sx, -0.06, -0.1]);
  const statorGeo = new THREE.CylinderGeometry(0.14, 0.145, 0.075, 20);
  statorGeo.rotateZ(Math.PI / 2);
  addMesh(ctx, engine, statorGeo, darkMetal, [-0.25 * sx, -0.06, -0.08]);
  // Animated clutch rotor & front drive sprocket
  const frontSprocket = makeGearGeometry(0.105, 0.082, 0.032, 13, 0.035);
  frontSprocket.rotateY(Math.PI / 2);
  const fSprocketMesh = addMesh(ctx, engine, frontSprocket, alumBright, [-0.27 * sx, -0.08, -0.28 * sz]);
  // Oil sump pan with ribs underneath
  addMesh(ctx, engine, new THREE.BoxGeometry(0.4 * sx, 0.08, 0.52 * sz), frameMat, [0, -0.26 * sy, -0.02]);
  // Instanced bolts around clutch cover
  const clutchBolts: [number, number, number][] = [];
  for (let i = 0; i < 10; i += 1) {
    const a = (i * Math.PI * 2) / 10;
    clutchBolts.push([0.292 * sx, -0.06 + Math.sin(a) * 0.145, -0.1 + Math.cos(a) * 0.145]);
  }
  addHexBolts(ctx, engine, clutchBolts, boltMat, 0.011, 0.016, [0, 0, Math.PI / 2]);
  parts.push(engine);

  // ------------------------------------------------------------------
  // 03. SCULPTED FUEL TANK & SIDE AERODYNAMIC FAIRINGS
  // ------------------------------------------------------------------
  const tank = createPartNode('tank', [0, 1.32 * sy, 0.34 * sz], [0, 1.15, 0.15], [0.85, 0.95, 0.3]);
  const tankPts: [number, number][] = [
    [-0.52 * sz, -0.12 * sy],
    [-0.08 * sz, -0.16 * sy],
    [0.44 * sz, -0.08 * sy],
    [0.48 * sz, 0.14 * sy],
    [0.18 * sz, 0.28 * sy],
    [-0.18 * sz, 0.22 * sy],
    [-0.48 * sz, 0.02],
  ];
  const tankGeo = makeExtrudedShape(tankPts, 0.44 * sx, 0.055);
  tankGeo.rotateY(Math.PI / 2);
  addMesh(ctx, tank, tankGeo, bodyPaint, [0, 0, 0]);
  // CNC aluminum fuel filler cap on top
  addMesh(ctx, tank, new THREE.CylinderGeometry(0.085, 0.095, 0.032, 16), alumBright, [0, 0.26 * sy, 0.12 * sz]);
  addMesh(ctx, tank, new THREE.CylinderGeometry(0.045, 0.045, 0.038, 12), darkMetal, [0, 0.265 * sy, 0.12 * sz]);
  // Side sculpted sport fairing panels + belly pan spoiler
  [-0.27 * sx, 0.27 * sx].forEach((side) => {
    const fPts: [number, number][] = [
      [-0.28 * sz, -0.62 * sy],
      [0.46 * sz, -0.58 * sy],
      [0.64 * sz, -0.12 * sy],
      [0.34 * sz, 0.06],
      [-0.18 * sz, -0.12 * sy],
    ];
    const fGeo = makeExtrudedShape(fPts, 0.045, 0.022);
    fGeo.rotateY(Math.PI / 2);
    addMesh(ctx, tank, fGeo, bodyPaint, [side, -0.12 * sy, 0.22 * sz]);
    // Carbon winglet vent strip
    addMesh(ctx, tank, new THREE.BoxGeometry(0.085, 0.035, 0.26), carbonMat, [side + Math.sign(side) * 0.03, -0.22 * sy, 0.52 * sz], [0.18, 0, 0]);
  });
  parts.push(tank);

  // ------------------------------------------------------------------
  // 04. CONTOURED SADDLE SEAT, PILLION & TAIL COWL
  // ------------------------------------------------------------------
  const seat = createPartNode('seat', [0, 1.18 * sy, -0.68 * sz], [0, 1.18, -0.78], [-0.75, 0.9, -0.65]);
  // Rider saddle cushion (sculpted profile)
  const sPts: [number, number][] = [
    [-0.28 * sz, -0.04],
    [0.42 * sz, -0.06],
    [0.44 * sz, 0.08],
    [0.12 * sz, 0.04],
    [-0.24 * sz, 0.14],
  ];
  const sGeo = makeExtrudedShape(sPts, 0.32 * sx, 0.028);
  sGeo.rotateY(Math.PI / 2);
  addMesh(ctx, seat, sGeo, saddleMat, [0, 0, 0.1 * sz]);
  // Swept painted sport tail cowl behind seat
  const tailPts: [number, number][] = [
    [-0.78 * sz, 0.18],
    [-0.22 * sz, -0.04],
    [-0.18 * sz, 0.18],
    [-0.68 * sz, 0.28],
  ];
  const tGeo = makeExtrudedShape(tailPts, 0.3 * sx, 0.032);
  tGeo.rotateY(Math.PI / 2);
  addMesh(ctx, seat, tGeo, bodyPaint, [0, 0.02, -0.04]);
  // LED taillight strip & rear license plate fender bracket
  addMesh(ctx, seat, new THREE.BoxGeometry(0.24 * sx, 0.055, 0.04), ledRed, [0, 0.21 * sy, -0.82 * sz], [0, 0, 0], { skipOutline: true });
  addMesh(ctx, seat, new THREE.BoxGeometry(0.05, 0.32, 0.04), darkMetal, [0, 0.04 * sy, -0.92 * sz], [0.48, 0, 0]);
  addMesh(ctx, seat, new THREE.BoxGeometry(0.22, 0.12, 0.02), frameMat, [0, -0.08 * sy, -1.04 * sz], [0.48, 0, 0]);
  parts.push(seat);

  // ------------------------------------------------------------------
  // 05. INVERTED USD FRONT FORKS, TRIPLE CLAMPS, CLIP-ONS & TFT DASH
  // ------------------------------------------------------------------
  const forkFront = createPartNode('fork_front', [0, 0.96 * sy, 0.98 * sz], [0, 0.48, 1.05], [0.95, 0.65, 0.85]);
  // Upper & lower CNC triple clamps
  [0.34 * sy, 0.08 * sy].forEach((ty, ti) => {
    addMesh(ctx, forkFront, new THREE.BoxGeometry(0.38 * sx, 0.048, 0.12), alumBright, [0, ty, ti === 0 ? -0.14 : -0.02]);
  });
  // Twin inverted USD fork legs (anodized gold outer + chrome inner stanchion)
  [-0.145 * sx, 0.145 * sx].forEach((fx) => {
    addMesh(ctx, forkFront, new THREE.CylinderGeometry(0.036, 0.033, 0.56 * sy, 14), goldUsd, [fx, 0.08 * sy, 0.04], [-0.42, 0, 0]);
    addMesh(ctx, forkFront, new THREE.CylinderGeometry(0.024, 0.024, 0.48 * sy, 14), alumBright, [fx, -0.26 * sy, 0.2 * sz], [-0.42, 0, 0]);
    // Fork lower radial axle foot
    addMesh(ctx, forkFront, new THREE.BoxGeometry(0.055, 0.11, 0.1), darkMetal, [fx, -0.45 * sy, 0.26 * sz]);
  });
  // Front mudguard / fender hugging front tire curve
  const fenderGeo = new THREE.CylinderGeometry(0.55 * sy, 0.55 * sy, 0.2, 22, 1, false, Math.PI * 0.25, Math.PI * 0.5);
  fenderGeo.rotateZ(Math.PI / 2);
  addMesh(ctx, forkFront, fenderGeo, bodyPaint, [0, -0.46 * sy, 0.26 * sz]);
  // Clip-on handlebars with rubber grips, levers, mirrors & brake reservoir
  [-1, 1].forEach((s) => {
    addMesh(ctx, forkFront, new THREE.CylinderGeometry(0.016, 0.016, 0.34, 10), darkMetal, [s * 0.28 * sx, 0.36 * sy, -0.15], [0, s * 0.22, Math.PI / 2 - s * 0.18]);
    addMesh(ctx, forkFront, new THREE.CylinderGeometry(0.022, 0.022, 0.14, 10), rubberMat, [s * 0.4 * sx, 0.33 * sy, -0.17], [0, s * 0.22, Math.PI / 2 - s * 0.18]);
    // Lever blade
    addMesh(ctx, forkFront, new THREE.BoxGeometry(0.14, 0.014, 0.02), alumBright, [s * 0.35 * sx, 0.34 * sy, -0.07], [0, s * 0.18, -s * 0.12]);
  });
  // Digital TFT instrument display cluster
  addMesh(ctx, forkFront, new THREE.BoxGeometry(0.24, 0.13, 0.035), darkMetal, [0, 0.46 * sy, 0.02], [-0.45, 0, 0]);
  addMesh(ctx, forkFront, new THREE.BoxGeometry(0.2, 0.1, 0.015), tftMat, [0, 0.46 * sy, 0.002], [-0.45, 0, 0], { skipOutline: true });
  parts.push(forkFront);

  // ------------------------------------------------------------------
  // 06. FRONT 10-SPOKE WHEEL, LATHE TIRE & DUAL FLOATING ROTORS
  // ------------------------------------------------------------------
  const wheelFront = createPartNode('wheel_front', [0, frontR, frontZ], [0, -0.32, 1.55], [0.75, -0.15, 1.35]);
  const fTire = makeLatheTire(frontR, frontR * 0.66, 0.19);
  addMesh(ctx, wheelFront, fTire, rubberMat, [0, 0, 0], [0, 0, 0], { skipOutline: true });
  const fRimGeo = new THREE.CylinderGeometry(frontR * 0.67, frontR * 0.67, 0.13, 28, 1, true);
  fRimGeo.rotateZ(Math.PI / 2);
  addMesh(ctx, wheelFront, fRimGeo, darkMetal, [0, 0, 0]);
  // Central axle hub
  const fHub = new THREE.CylinderGeometry(0.08, 0.08, 0.24, 16);
  fHub.rotateZ(Math.PI / 2);
  addMesh(ctx, wheelFront, fHub, alumBright, [0, 0, 0]);
  // 10 Y-spokes inside front rim
  for (let i = 0; i < 10; i += 1) {
    const a = (i * Math.PI * 2) / 10;
    addMesh(ctx, wheelFront, new THREE.BoxGeometry(0.04, frontR * 0.58, 0.028), accentMat, [0, Math.sin(a) * frontR * 0.34, Math.cos(a) * frontR * 0.34], [a + Math.PI / 2, 0, 0]);
  }
  // Dual drilled floating brake discs + red radial calipers
  [-0.105, 0.105].forEach((dx) => {
    const discGeo = new THREE.TorusGeometry(frontR * 0.44, 0.045, 6, 28);
    discGeo.rotateY(Math.PI / 2);
    addMesh(ctx, wheelFront, discGeo, steelMat, [dx, 0, 0]);
    addMesh(ctx, wheelFront, new THREE.BoxGeometry(0.06, 0.15, 0.09), caliperRed, [dx, 0.16, -0.22]);
  });
  parts.push(wheelFront);

  // ------------------------------------------------------------------
  // 07. REAR WHEEL, SWINGARM, HELICAL MONOSHOCK, SPROCKET & CHAIN
  // ------------------------------------------------------------------
  const wheelRear = createPartNode('wheel_rear', [0, rearR, rearZ], [0, -0.28, -1.55], [-0.85, -0.1, -1.35]);
  const rTire = makeLatheTire(rearR, rearR * 0.65, 0.25);
  addMesh(ctx, wheelRear, rTire, rubberMat, [0, 0, 0], [0, 0, 0], { skipOutline: true });
  const rRimGeo = new THREE.CylinderGeometry(rearR * 0.66, rearR * 0.66, 0.19, 28, 1, true);
  rRimGeo.rotateZ(Math.PI / 2);
  addMesh(ctx, wheelRear, rRimGeo, darkMetal, [0, 0, 0]);
  const rHub = new THREE.CylinderGeometry(0.09, 0.09, 0.28, 16);
  rHub.rotateZ(Math.PI / 2);
  addMesh(ctx, wheelRear, rHub, alumBright, [0, 0, 0]);
  for (let i = 0; i < 10; i += 1) {
    const a = (i * Math.PI * 2) / 10;
    addMesh(ctx, wheelRear, new THREE.BoxGeometry(0.048, rearR * 0.56, 0.03), accentMat, [0, Math.sin(a) * rearR * 0.34, Math.cos(a) * rearR * 0.34], [a + Math.PI / 2, 0, 0]);
  }
  // Rear brake disc & caliper (right side)
  const rDisc = new THREE.TorusGeometry(rearR * 0.36, 0.038, 6, 24);
  rDisc.rotateY(Math.PI / 2);
  addMesh(ctx, wheelRear, rDisc, steelMat, [0.145, 0, 0]);
  addMesh(ctx, wheelRear, new THREE.BoxGeometry(0.055, 0.1, 0.08), caliperRed, [0.145, 0.16, 0.08]);
  // Animated toothed rear drive sprocket (left side)
  const rSprocket = makeGearGeometry(0.185, 0.155, 0.06, 26, 0.025);
  rSprocket.rotateY(Math.PI / 2);
  const rSprocketMesh = addMesh(ctx, wheelRear, rSprocket, goldUsd, [-0.155, 0, 0]);
  // Drive chain top & bottom spans leading forward toward front sprocket
  addMesh(ctx, wheelRear, new THREE.BoxGeometry(0.022, 0.024, 0.92 * sz), darkMetal, [-0.16, 0.16, 0.45 * sz], [0.06, 0, 0]);
  addMesh(ctx, wheelRear, new THREE.BoxGeometry(0.022, 0.024, 0.92 * sz), darkMetal, [-0.16, -0.14, 0.45 * sz], [-0.08, 0, 0]);
  // Sculpted extruded dual-sided aluminum swingarm
  [-0.18 * sx, 0.18 * sx].forEach((swx) => {
    addMesh(ctx, wheelRear, new THREE.BoxGeometry(0.045, 0.11, 0.88 * sz), alumBright, [swx, 0.08, 0.4 * sz], [0.16, 0, 0]);
  });
  // Helical coilover monoshock absorber
  const shockSpring = makeHelicalSpring(0.055, 0.34, 7, 0.012, 64);
  addMesh(ctx, wheelRear, shockSpring, caliperRed, [0, 0.36 * sy, 0.62 * sz], [-0.55, 0, 0]);
  addMesh(ctx, wheelRear, new THREE.CylinderGeometry(0.025, 0.025, 0.42, 10), goldUsd, [0, 0.36 * sy, 0.62 * sz], [-0.55, 0, 0]);
  parts.push(wheelRear);

  // ------------------------------------------------------------------
  // 08. SWEPT 4-INTO-1 EXHAUST HEADERS & TITANIUM/CARBON MUFFLER
  // ------------------------------------------------------------------
  const exhaust = createPartNode('exhaust', [0.34 * sx, 0.62 * sy, -0.4 * sz], [1.18, -0.18, -0.35], [1.25, -0.25, -0.45]);
  // 4 curved header pipes merging under the oil pan into mid-pipe
  [-0.14, -0.04, 0.06, 0.16].forEach((ox) => {
    const hdr = makeTubePath(
      [
        [ox - 0.32 * sx, 0.2 * sy, 0.82 * sz],
        [ox - 0.32 * sx, -0.12 * sy, 0.92 * sz],
        [-0.22 * sx, -0.26 * sy, 0.32 * sz],
        [-0.08 * sx, -0.22 * sy, -0.04],
      ],
      0.024,
      20,
      8
    );
    addMesh(ctx, exhaust, hdr, titaniumMat, [0, 0, 0], [0, 0, 0], { skipOutline: true });
  });
  // Swept mid-pipe rising to side muffler canister
  const midPipe = makeTubePath(
    [
      [-0.08 * sx, -0.22 * sy, -0.04],
      [-0.02, -0.14 * sy, -0.24 * sz],
      [0.02, 0.08 * sy, -0.52 * sz],
    ],
    0.036,
    14,
    8
  );
  addMesh(ctx, exhaust, midPipe, titaniumMat, [0, 0, 0], [0, 0, 0], { skipOutline: true });
  // Carbon/titanium upswept silencer canister + cone end-cap + clamp band
  const canGeo = new THREE.CylinderGeometry(0.072, 0.066, 0.68, 18);
  canGeo.rotateX(Math.PI / 2 - 0.36);
  addMesh(ctx, exhaust, canGeo, carbonMat, [0.02, 0.2 * sy, -0.78 * sz]);
  const capGeo = new THREE.CylinderGeometry(0.042, 0.07, 0.12, 16);
  capGeo.rotateX(Math.PI / 2 - 0.36);
  addMesh(ctx, exhaust, capGeo, titaniumMat, [0.02, 0.32 * sy, -1.1 * sz]);
  parts.push(exhaust);

  // ------------------------------------------------------------------
  // 09. FRONT NOSE FAIRING, LED HEADLAMP, WINDSCREEN & RADIATOR
  // ------------------------------------------------------------------
  const lighting = createPartNode('lighting_elec', [0, 1.24 * sy, 0.94 * sz], [0, 0.85, 1.65], [0.75, 1.05, 1.45]);
  // Sculpted front nose cowl
  addMesh(ctx, lighting, new THREE.BoxGeometry(0.42 * sx, 0.34 * sy, 0.36), bodyPaint, [0, 0.04, 0.02], [0.28, 0, 0]);
  // Twin projector LED headlights with glowing rings
  [-0.12 * sx, 0.12 * sx].forEach((hx) => {
    const lamp = new THREE.CylinderGeometry(0.052, 0.048, 0.06, 16);
    lamp.rotateX(Math.PI / 2);
    addMesh(ctx, lighting, lamp, ledWhite, [hx, 0.04, 0.21], [0, 0, 0], { skipOutline: true });
  });
  // Double-bubble curved tinted aero windscreen
  addMesh(ctx, lighting, new THREE.BoxGeometry(0.36 * sx, 0.38 * sy, 0.032), screenGlass, [0, 0.28 * sy, -0.1], [-0.72, 0, 0]);
  // Finned curved front aluminum cooling radiator behind front wheel
  addMesh(ctx, lighting, new THREE.BoxGeometry(0.44 * sx, 0.3 * sy, 0.065), alumBright, [0, -0.48 * sy, -0.26 * sz], [0.34, 0, 0]);
  [-0.22 * sx, 0.22 * sx].forEach((rx) => {
    addMesh(ctx, lighting, new THREE.BoxGeometry(0.05, 0.32 * sy, 0.085), darkMetal, [rx, -0.48 * sy, -0.26 * sz], [0.34, 0, 0]);
  });
  parts.push(lighting);

  // ------------------------------------------------------------------
  // 10. LITHIUM BATTERY, ABS MODULE & BRAIDED CONTROLS HARNESS
  // ------------------------------------------------------------------
  const controls = createPartNode('drivetrain_controls', [0, 1.02 * sy, -0.35 * sz], [-1.05, 0.45, -0.15], [-1.15, 0.55, -0.1]);
  // Compact lithium-ion battery enclosure + copper terminals
  addMesh(ctx, controls, new THREE.BoxGeometry(0.24 * sx, 0.2 * sy, 0.26), darkMetal, [0, 0, 0]);
  addMesh(ctx, controls, new THREE.BoxGeometry(0.05, 0.04, 0.05), copperMat, [-0.07, 0.11 * sy, 0.06]);
  addMesh(ctx, controls, new THREE.BoxGeometry(0.05, 0.04, 0.05), copperMat, [0.07, 0.11 * sy, 0.06]);
  // ABS hydraulic modulator block + braided lines
  addMesh(ctx, controls, new THREE.BoxGeometry(0.14, 0.12, 0.14), alumBright, [0.1, -0.04, -0.18]);
  const harness = makeTubePath(
    [
      [0.07, 0.11 * sy, 0.06],
      [0.14, 0.06, 0.22],
      [0.1, -0.02, -0.16],
    ],
    0.014,
    12,
    6
  );
  addMesh(ctx, controls, harness, caliperRed, [0, 0, 0], [0, 0, 0], { skipOutline: true });
  parts.push(controls);

  const animate = (dt: number, _elapsed: number, simActive: boolean) => {
    if (!simActive) return;
    fSprocketMesh.rotation.x += dt * 9.0;
    rSprocketMesh.rotation.x += dt * 4.5;
  };

  return finalizeAssembly(ctx, parts, animate);
}
