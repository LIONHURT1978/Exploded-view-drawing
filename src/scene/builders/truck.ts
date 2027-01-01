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
  makeLatheTire,
  makeMaterial,
  makeTubePath,
} from './helpers';

/**
 * High-precision procedural 6×4 Heavy Electric/Commercial Cargo Truck assembly.
 * 12 engineered sub-assemblies featuring C-channel ladder frame rails, beveled cab-over
 * body with grille & boarding steps, panoramic glass with bent-tube mirrors, sleeper
 * interior, corrugated cargo box with rear locking bars, swept aero roof fairing,
 * animated electric drive unit & meshing reduction gears, chassis battery packs with
 * HV orange cables, radiator & spinning cooling fans, tandem rear air-ride suspension,
 * air brake discs/tanks, and 10 lathe-profiled wheels (6×4 dual rear pairs).
 */
export function buildTruckAssembly(
  ctx: BuildContext,
  cfg: ParametricConfig
): BuiltAssembly {
  const parts = [];
  const { primaryColor, secondaryColor, accentColor, scaleX, scaleY, scaleZ } = cfg;

  const sx = THREE.MathUtils.clamp(scaleX, 0.9, 1.1);
  const sy = THREE.MathUtils.clamp(scaleY, 0.9, 1.1);
  const sz = THREE.MathUtils.clamp(scaleZ, 0.9, 1.1);

  // PBR Engineering Materials
  const cabPaint = makeMaterial(ctx, {
    color: primaryColor,
    metalness: 0.62,
    roughness: 0.24,
    clearcoat: 0.9,
    clearcoatRoughness: 0.14,
  });
  const frameDark = makeMaterial(ctx, {
    color: secondaryColor,
    metalness: 0.6,
    roughness: 0.48,
  });
  const accentMat = makeMaterial(ctx, {
    color: accentColor,
    metalness: 0.42,
    roughness: 0.3,
    clearcoat: 0.5,
  });
  const cargoAlum = makeMaterial(ctx, {
    color: 0xe2e7ee,
    metalness: 0.35,
    roughness: 0.34,
    clearcoat: 0.35,
  });
  const steelMat = makeMaterial(ctx, {
    color: 0x7b8796,
    metalness: 0.88,
    roughness: 0.26,
  });
  const darkSteel = makeMaterial(ctx, {
    color: 0x38414e,
    metalness: 0.78,
    roughness: 0.38,
  });
  const alumBright = makeMaterial(ctx, {
    color: 0xcad3df,
    metalness: 0.92,
    roughness: 0.18,
  });
  const rubberMat = makeMaterial(ctx, {
    color: 0x1a1e24,
    metalness: 0.04,
    roughness: 0.92,
  });
  const trimBlack = makeMaterial(ctx, {
    color: 0x202630,
    metalness: 0.2,
    roughness: 0.68,
  });
  const seatFabric = makeMaterial(ctx, {
    color: 0x313a46,
    metalness: 0.04,
    roughness: 0.82,
  });
  const sleeperMat = makeMaterial(ctx, {
    color: 0x4b5563,
    metalness: 0.02,
    roughness: 0.88,
  });
  const hvOrange = makeMaterial(ctx, {
    color: 0xe8641c,
    metalness: 0.12,
    roughness: 0.42,
  });
  const coolantBlue = makeMaterial(ctx, {
    color: 0x1a52b8,
    metalness: 0.1,
    roughness: 0.48,
  });
  const caliperRed = makeMaterial(ctx, {
    color: 0xc93a26,
    metalness: 0.35,
    roughness: 0.32,
  });
  const boltMat = makeMaterial(ctx, {
    color: 0xdbe2ec,
    metalness: 0.92,
    roughness: 0.18,
  });
  const glassMat = makeMaterial(ctx, {
    color: 0x86b9e6,
    metalness: 0.16,
    roughness: 0.06,
    transparent: true,
    opacity: 0.46,
    depthWrite: false,
  });
  const ledWhite = makeMaterial(ctx, {
    color: 0xf8fbff,
    emissive: 0xdaf0ff,
    emissiveIntensity: 0.95,
    roughness: 0.15,
  });
  const ledAmber = makeMaterial(ctx, {
    color: 0xfbbf24,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.8,
    roughness: 0.22,
  });
  const ledRed = makeMaterial(ctx, {
    color: 0xef4444,
    emissive: 0xdc2626,
    emissiveIntensity: 0.82,
    roughness: 0.22,
  });
  const dashScreen = makeMaterial(ctx, {
    color: 0x0f172a,
    emissive: 0x2563eb,
    emissiveIntensity: 0.55,
    roughness: 0.14,
  });

  // Shared key dimensions (grounded flush so tire bottom sits at y = 0)
  const wheelR = 0.52 * sy;
  const frontZ = 2.05 * sz;
  const rearZ1 = -1.32 * sz;
  const rearZ2 = -2.48 * sz;
  const railHalfX = 0.44 * sx;
  const frameY = 0.86 * sy;
  const halfTrackF = 0.96 * sx;

  // ------------------------------------------------------------------
  // 01. STEEL LADDER FRAME CHASSIS & CROSSMEMBERS
  // ------------------------------------------------------------------
  const chassis = createPartNode('ladder_chassis', [0, frameY, 0], [0, -0.95, 0], [-1.05, -0.2, 0]);
  // Two C-channel side rails (web + top flange + bottom flange)
  [-railHalfX, railHalfX].forEach((rx) => {
    const sign = rx < 0 ? 1 : -1;
    addMesh(ctx, chassis, new THREE.BoxGeometry(0.055, 0.24, 5.95 * sz), frameDark, [rx, 0, -0.18 * sz]);
    addMesh(ctx, chassis, new THREE.BoxGeometry(0.11, 0.032, 5.95 * sz), darkSteel, [rx + sign * 0.03, 0.115, -0.18 * sz]);
    addMesh(ctx, chassis, new THREE.BoxGeometry(0.11, 0.032, 5.95 * sz), darkSteel, [rx + sign * 0.03, -0.115, -0.18 * sz]);
  });
  // 7 transverse crossmembers
  [-2.95, -2.15, -1.25, -0.35, 0.55, 1.45, 2.45].forEach((cz) => {
    addMesh(ctx, chassis, new THREE.BoxGeometry(railHalfX * 2.02, 0.16, 0.1), darkSteel, [0, 0.01, cz * sz]);
  });
  // Front tow hook bracket & rear underrun safety bar
  addMesh(ctx, chassis, new THREE.BoxGeometry(0.32, 0.14, 0.16), steelMat, [0, -0.08, 2.86 * sz]);
  addMesh(ctx, chassis, new THREE.BoxGeometry(1.96 * sx, 0.12, 0.09), steelMat, [0, -0.22, -3.22 * sz]);
  [-0.7, 0.7].forEach((ux) => {
    addMesh(ctx, chassis, new THREE.BoxGeometry(0.07, 0.28, 0.08), darkSteel, [ux * sx, -0.09, -3.15 * sz]);
  });
  // Instanced structural hex bolts along rails
  const railBolts: [number, number, number][] = [];
  for (let i = -2.6; i <= 2.4; i += 0.38) {
    railBolts.push([-railHalfX - 0.032, 0.06, i * sz]);
    railBolts.push([-railHalfX - 0.032, -0.06, i * sz]);
    railBolts.push([railHalfX + 0.032, 0.06, i * sz]);
    railBolts.push([railHalfX + 0.032, -0.06, i * sz]);
  }
  addHexBolts(ctx, chassis, railBolts, boltMat, 0.016, 0.02, [0, 0, Math.PI / 2]);
  parts.push(chassis);

  // ------------------------------------------------------------------
  // 02. CAB-OVER SHELL, GRILLE, BUMPER, FENDERS & BOARDING STEPS
  // ------------------------------------------------------------------
  const cabShell = createPartNode('cab_shell', [0, 1.88 * sy, 1.98 * sz], [0, 0.95, 1.85], [1.25, 0.35, 0.9]);
  // Main lower cab skirt & front face (beveled side extrusion)
  const cabSidePts: [number, number][] = [
    [-0.86 * sz, -0.92 * sy],
    [0.98 * sz, -0.92 * sy],
    [1.04 * sz, -0.35 * sy],
    [0.92 * sz, 0.22 * sy],
    [0.72 * sz, 0.92 * sy],
    [-0.82 * sz, 0.92 * sy],
    [-0.88 * sz, 0.2 * sy],
  ];
  const cabGeo = makeExtrudedShape(cabSidePts, 2.08 * sx, 0.055);
  cabGeo.rotateY(Math.PI / 2);
  addMesh(ctx, cabShell, cabGeo, cabPaint, [0, 0.04, 0]);
  // Side aero door ribs & accent stripe
  [-1.08 * sx, 1.08 * sx].forEach((side) => {
    addMesh(ctx, cabShell, new THREE.BoxGeometry(0.035, 0.14, 1.7 * sz), accentMat, [side, -0.18 * sy, 0.04]);
    // Door handle recess
    addMesh(ctx, cabShell, new THREE.BoxGeometry(0.045, 0.07, 0.22), trimBlack, [side, -0.34 * sy, -0.22 * sz]);
    // Boarding steps (2 stacked anti-slip aluminum steps behind front bumper)
    addMesh(ctx, cabShell, new THREE.BoxGeometry(0.24, 0.04, 0.42), alumBright, [side * 0.94, -0.82 * sy, 0.56 * sz]);
    addMesh(ctx, cabShell, new THREE.BoxGeometry(0.24, 0.04, 0.42), alumBright, [side * 0.94, -1.04 * sy, 0.56 * sz]);
    // Side vertical wheel arch fender flare
    const archGeo = new THREE.CylinderGeometry(0.62 * sy, 0.62 * sy, 0.24, 24, 1, false, 0, Math.PI);
    archGeo.rotateZ(Math.PI / 2);
    archGeo.rotateX(Math.PI / 2);
    addMesh(ctx, cabShell, archGeo, trimBlack, [side * 0.94, -0.94 * sy, 0.07 * sz]);
    // Side aero chassis skirt between axles
    addMesh(ctx, cabShell, new THREE.BoxGeometry(0.06, 0.48 * sy, 2.02 * sz), cabPaint, [side * 0.94, -0.86 * sy, -1.82 * sz]);
  });
  // Recessed dark front grille cavity + 5 chrome horizontal louvers
  addMesh(ctx, cabShell, new THREE.BoxGeometry(1.42 * sx, 0.72 * sy, 0.06), trimBlack, [0, -0.3 * sy, 0.99 * sz]);
  for (let i = 0; i < 5; i += 1) {
    addMesh(
      ctx,
      cabShell,
      new THREE.BoxGeometry(1.3 * sx, 0.045, 0.07),
      alumBright,
      [0, (-0.54 + i * 0.13) * sy, 1.02 * sz]
    );
  }
  // Center front brand emblem badge plate
  addMesh(ctx, cabShell, new THREE.BoxGeometry(0.46 * sx, 0.1, 0.08), accentMat, [0, -0.02 * sy, 1.03 * sz]);
  // Heavy sculpted steel front bumper with headlights & fog lamps
  addMesh(ctx, cabShell, new THREE.BoxGeometry(2.24 * sx, 0.36 * sy, 0.32), trimBlack, [0, -0.84 * sy, 0.98 * sz]);
  [-0.78 * sx, 0.78 * sx].forEach((lx) => {
    addMesh(ctx, cabShell, new THREE.BoxGeometry(0.4 * sx, 0.14 * sy, 0.08), ledWhite, [lx, -0.78 * sy, 1.13 * sz]);
    addMesh(ctx, cabShell, new THREE.CylinderGeometry(0.045, 0.045, 0.06, 12), ledAmber, [lx * 1.1, -0.92 * sy, 1.13 * sz], [Math.PI / 2, 0, 0]);
  });
  parts.push(cabShell);

  // ------------------------------------------------------------------
  // 03. PANORAMIC WINDSHIELD, SUN VISOR, WIPERS & TUBULAR MIRRORS
  // ------------------------------------------------------------------
  const cabGlass = createPartNode('cab_glass', [0, 2.24 * sy, 2.15 * sz], [0, 1.4, 2.75], [0.85, 0.95, 0.8]);
  // Wide front windshield (raked slightly back)
  addMesh(ctx, cabGlass, new THREE.BoxGeometry(1.94 * sx, 0.74 * sy, 0.05), glassMat, [0, 0.02, 0.69 * sz], [-0.24, 0, 0]);
  // Side door windows
  [-1.07 * sx, 1.07 * sx].forEach((wx) => {
    addMesh(ctx, cabGlass, new THREE.BoxGeometry(0.04, 0.6 * sy, 1.02 * sz), glassMat, [wx, 0.02, -0.05 * sz]);
    // Dual wide-angle side mirrors on tubular steel arms
    const sign = wx < 0 ? -1 : 1;
    const arm = makeTubePath(
      [
        [wx, 0.24 * sy, 0.34 * sz],
        [wx + sign * 0.26, 0.26 * sy, 0.38 * sz],
        [wx + sign * 0.28, -0.18 * sy, 0.38 * sz],
        [wx, -0.2 * sy, 0.34 * sz],
      ],
      0.018,
      20,
      8
    );
    addMesh(ctx, cabGlass, arm, darkSteel, [0, 0, 0], [0, 0, 0], { skipOutline: true });
    addMesh(ctx, cabGlass, new THREE.BoxGeometry(0.1, 0.42 * sy, 0.14), trimBlack, [wx + sign * 0.28, 0.06 * sy, 0.36 * sz]);
    addMesh(ctx, cabGlass, new THREE.BoxGeometry(0.08, 0.16 * sy, 0.12), trimBlack, [wx + sign * 0.28, -0.24 * sy, 0.36 * sz]);
    // Small reflective mirror inner face
    addMesh(ctx, cabGlass, new THREE.BoxGeometry(0.085, 0.36 * sy, 0.015), alumBright, [wx + sign * 0.28, 0.06 * sy, 0.285 * sz], [0, 0, 0], { skipOutline: true });
  });
  // External dark sun visor with 5 amber clearance LEDs
  addMesh(ctx, cabGlass, new THREE.BoxGeometry(2.08 * sx, 0.16 * sy, 0.26), trimBlack, [0, 0.48 * sy, 0.68 * sz], [0.22, 0, 0]);
  [-0.78, -0.39, 0, 0.39, 0.78].forEach((bx) => {
    addMesh(ctx, cabGlass, new THREE.BoxGeometry(0.09, 0.04, 0.04), ledAmber, [bx * sx, 0.46 * sy, 0.81 * sz], [0, 0, 0], { skipOutline: true });
  });
  // Twin windshield wipers
  [-0.45 * sx, 0.38 * sx].forEach((wpx) => {
    addMesh(ctx, cabGlass, new THREE.BoxGeometry(0.025, 0.44 * sy, 0.02), trimBlack, [wpx, -0.14 * sy, 0.78 * sz], [-0.24, 0, -0.25], { skipOutline: true });
  });
  parts.push(cabGlass);

  // ------------------------------------------------------------------
  // 04. CAB INTERIOR: AIR-RIDE SEATS, STEERING, DIGITAL DASH & SLEEPER
  // ------------------------------------------------------------------
  const cabInterior = createPartNode('cab_interior', [0, 1.72 * sy, 1.92 * sz], [0, 1.15, 0.65], [-0.95, 0.8, 0.45]);
  // Floor deck
  addMesh(ctx, cabInterior, new THREE.BoxGeometry(1.86 * sx, 0.08, 1.56 * sz), trimBlack, [0, -0.45 * sy, 0]);
  // Dual air-ride seats with bolsters & headrests
  [-0.52 * sx, 0.52 * sx].forEach((seatX) => {
    addMesh(ctx, cabInterior, new THREE.CylinderGeometry(0.14, 0.16, 0.28 * sy, 10), darkSteel, [seatX, -0.28 * sy, 0.05]);
    addMesh(ctx, cabInterior, new THREE.BoxGeometry(0.46, 0.1, 0.48), seatFabric, [seatX, -0.12 * sy, 0.05]);
    addMesh(ctx, cabInterior, new THREE.BoxGeometry(0.46, 0.66 * sy, 0.12), seatFabric, [seatX, 0.22 * sy, -0.16], [-0.12, 0, 0]);
    addMesh(ctx, cabInterior, new THREE.BoxGeometry(0.24, 0.16, 0.1), seatFabric, [seatX, 0.62 * sy, -0.22]);
  });
  // Wrap-around dashboard & glowing digital gauge screen
  addMesh(ctx, cabInterior, new THREE.BoxGeometry(1.82 * sx, 0.34 * sy, 0.42), trimBlack, [0, 0.06 * sy, 0.54 * sz]);
  addMesh(ctx, cabInterior, new THREE.BoxGeometry(0.56, 0.16, 0.04), dashScreen, [-0.48 * sx, 0.15 * sy, 0.33 * sz], [0, 0, 0], { skipOutline: true });
  // Steering column + large truck steering wheel
  addMesh(ctx, cabInterior, new THREE.CylinderGeometry(0.038, 0.045, 0.52, 10), darkSteel, [-0.52 * sx, 0.14 * sy, 0.35 * sz], [0.95, 0, 0]);
  const swRing = new THREE.TorusGeometry(0.22, 0.025, 10, 24);
  addMesh(ctx, cabInterior, swRing, rubberMat, [-0.52 * sx, 0.28 * sy, 0.16 * sz], [0.95, 0, 0]);
  // Rear sleeper bunk bed + pillow
  addMesh(ctx, cabInterior, new THREE.BoxGeometry(1.78 * sx, 0.16, 0.58 * sz), sleeperMat, [0, -0.02 * sy, -0.5 * sz]);
  addMesh(ctx, cabInterior, new THREE.BoxGeometry(0.32, 0.1, 0.42), cargoAlum, [-0.66 * sx, 0.1 * sy, -0.5 * sz]);
  parts.push(cabInterior);

  // ------------------------------------------------------------------
  // 05. CORRUGATED CARGO BOX VAN, FRAME & REAR LOCKING DOORS
  // ------------------------------------------------------------------
  const cargoBox = createPartNode('cargo_box', [0, 2.38 * sy, -1.05 * sz], [0, 1.45, -1.35], [-1.35, 0.85, -0.6]);
  const boxW = 2.28 * sx;
  const boxH = 2.48 * sy;
  const boxL = 4.25 * sz;
  // Main structural box body
  addMesh(ctx, cargoBox, new THREE.BoxGeometry(boxW, boxH, boxL), cargoAlum, [0, 0, 0]);
  // Extruded aluminum perimeter corner rails
  [-boxW * 0.5, boxW * 0.5].forEach((cx) => {
    [-boxH * 0.5, boxH * 0.5].forEach((cy) => {
      addMesh(ctx, cargoBox, new THREE.BoxGeometry(0.08, 0.08, boxL + 0.04), alumBright, [cx, cy, 0]);
    });
    // Vertical corrugated stiffener ribs along both side walls
    for (let rz = -boxL * 0.44; rz <= boxL * 0.44; rz += 0.42 * sz) {
      addMesh(ctx, cargoBox, new THREE.BoxGeometry(0.035, boxH - 0.14, 0.065), steelMat, [cx + Math.sign(cx) * 0.015, 0, rz]);
    }
    // Lower accent reflective stripe + amber side marker LEDs
    addMesh(ctx, cargoBox, new THREE.BoxGeometry(0.04, 0.12, boxL - 0.08), accentMat, [cx + Math.sign(cx) * 0.018, -boxH * 0.36, 0]);
    [-1.6, 0, 1.6].forEach((mz) => {
      addMesh(ctx, cargoBox, new THREE.BoxGeometry(0.04, 0.055, 0.1), ledAmber, [cx + Math.sign(cx) * 0.022, -boxH * 0.44, mz * sz], [0, 0, 0], { skipOutline: true });
    });
  });
  // Twin hinged rear cargo doors + center seam + 4 chrome locking rods + hinges
  addMesh(ctx, cargoBox, new THREE.BoxGeometry(0.03, boxH - 0.12, 0.04), darkSteel, [0, 0, -boxL * 0.5 - 0.01]);
  [-0.78, -0.34, 0.34, 0.78].forEach((lx) => {
    addMesh(ctx, cargoBox, new THREE.CylinderGeometry(0.022, 0.022, boxH - 0.24, 10), alumBright, [lx * sx, 0, -boxL * 0.5 - 0.05]);
    // Door latch handles
    addMesh(ctx, cargoBox, new THREE.BoxGeometry(0.14, 0.05, 0.05), trimBlack, [lx * sx + 0.05, -0.52 * sy, -boxL * 0.5 - 0.075]);
  });
  // Rear upper red marker lamps & lower rubber dock bumpers
  [-0.96, 0.96].forEach((rx) => {
    addMesh(ctx, cargoBox, new THREE.BoxGeometry(0.12, 0.06, 0.04), ledRed, [rx * sx, boxH * 0.44, -boxL * 0.5 - 0.02], [0, 0, 0], { skipOutline: true });
    addMesh(ctx, cargoBox, new THREE.BoxGeometry(0.28, 0.12, 0.09), rubberMat, [rx * sx * 0.9, -boxH * 0.48, -boxL * 0.5 - 0.04]);
    addMesh(ctx, cargoBox, new THREE.BoxGeometry(0.32, 0.11, 0.05), ledRed, [rx * sx * 0.85, -boxH * 0.42, -boxL * 0.5 - 0.025], [0, 0, 0], { skipOutline: true });
  });
  // Under-box cross-bearers resting on ladder frame
  for (let bz = -1.75; bz <= 1.75; bz += 0.7) {
    addMesh(ctx, cargoBox, new THREE.BoxGeometry(boxW * 0.96, 0.12, 0.09), darkSteel, [0, -boxH * 0.5 - 0.06, bz * sz]);
  }
  parts.push(cargoBox);

  // ------------------------------------------------------------------
  // 06. SWEPT AERO ROOF FAIRING, CAB EXTENDERS & AIR HORNS
  // ------------------------------------------------------------------
  const roofFairing = createPartNode('roof_fairing', [0, 3.24 * sy, 1.9 * sz], [0, 2.35, 1.25], [0.95, 1.45, 0.35]);
  const fairingPts: [number, number][] = [
    [-0.86 * sz, -0.34 * sy],
    [0.84 * sz, -0.34 * sy],
    [0.2 * sz, 0.24 * sy],
    [-0.86 * sz, 0.38 * sy],
  ];
  const fGeo = makeExtrudedShape(fairingPts, 2.02 * sx, 0.04);
  fGeo.rotateY(Math.PI / 2);
  addMesh(ctx, roofFairing, fGeo, cabPaint, [0, 0, 0]);
  // Accent side fin stripes
  [-1.02 * sx, 1.02 * sx].forEach((fx) => {
    addMesh(ctx, roofFairing, new THREE.BoxGeometry(0.04, 0.62 * sy, 0.24), accentMat, [fx, -0.04 * sy, -0.78 * sz]);
  });
  // Twin chrome air horns on roof
  [-0.58 * sx, 0.58 * sx].forEach((hx) => {
    const hGeo = new THREE.CylinderGeometry(0.055, 0.025, 0.56, 12);
    hGeo.rotateX(Math.PI / 2);
    addMesh(ctx, roofFairing, hGeo, alumBright, [hx, -0.14 * sy, 0.52 * sz]);
  });
  // Amber roof beacon light bar
  addMesh(ctx, roofFairing, new THREE.BoxGeometry(0.56 * sx, 0.08, 0.14), ledAmber, [0, 0.14 * sy, 0.38 * sz]);
  parts.push(roofFairing);

  // ------------------------------------------------------------------
  // 07. POWERTRAIN: ELECTRIC DRIVE UNIT, REDUCTION GEARS & DRIVESHAFT
  // ------------------------------------------------------------------
  const powertrain = createPartNode('powertrain', [0, 0.94 * sy, 1.1 * sz], [0, -0.25, 1.45], [1.1, -0.35, 0.95]);
  // Main motor / inverter housing beneath cab
  addMesh(ctx, powertrain, new THREE.CylinderGeometry(0.32 * sy, 0.32 * sy, 0.88 * sz, 20), steelMat, [0, 0.04, 0.22 * sz], [Math.PI / 2, 0, 0]);
  addMesh(ctx, powertrain, new THREE.BoxGeometry(0.68 * sx, 0.22 * sy, 0.72 * sz), alumBright, [0, 0.36 * sy, 0.24 * sz]);
  // Cooling fins on motor housing
  for (let fi = -0.32; fi <= 0.32; fi += 0.11) {
    addMesh(ctx, powertrain, new THREE.BoxGeometry(0.72 * sx, 0.03, 0.68 * sz), darkSteel, [0, 0.22 * sy + fi * 0.2, 0.22 * sz]);
  }
  // Multi-speed reduction gearbox bellhousing with exposed animated gears
  const gearA = makeGearGeometry(0.24, 0.2, 0.05, 16, 0.07);
  const gearMeshA = addMesh(ctx, powertrain, gearA, steelMat, [-0.14, 0.02, -0.46 * sz]);
  const gearB = makeGearGeometry(0.18, 0.145, 0.045, 12, 0.07);
  const gearMeshB = addMesh(ctx, powertrain, gearB, alumBright, [0.22, -0.06, -0.46 * sz]);
  // Long steel driveshaft with U-joints linking to tandem rear axles
  const shaftLen = 2.65 * sz;
  const shaftGeo = new THREE.CylinderGeometry(0.062, 0.062, shaftLen, 14);
  shaftGeo.rotateX(Math.PI / 2);
  const driveshaftMesh = addMesh(ctx, powertrain, shaftGeo, alumBright, [0, -0.04, -1.85 * sz]);
  // U-joint flanges
  [-0.56, -1.82, -3.14].forEach((uz) => {
    const jGeo = new THREE.CylinderGeometry(0.105, 0.105, 0.09, 10);
    jGeo.rotateX(Math.PI / 2);
    addMesh(ctx, powertrain, jGeo, darkSteel, [0, -0.04, uz * sz]);
  });
  parts.push(powertrain);

  // ------------------------------------------------------------------
  // 08. CHASSIS BATTERY PACKS & HIGH-VOLTAGE ORANGE BUSBAR CABLES
  // ------------------------------------------------------------------
  const batteryPack = createPartNode('battery_pack', [0, 0.88 * sy, 0.1 * sz], [1.45, -0.32, 0], [1.55, -0.1, 0.15]);
  const packBolts: [number, number, number][] = [];
  [-0.78 * sx, 0.78 * sx].forEach((bx) => {
    const sign = Math.sign(bx);
    // Heavy protective aluminum battery enclosure
    addMesh(ctx, batteryPack, new THREE.BoxGeometry(0.46 * sx, 0.44 * sy, 1.88 * sz), darkSteel, [bx, -0.08 * sy, 0]);
    // Recessed ribbed battery cell modules
    addMesh(ctx, batteryPack, new THREE.BoxGeometry(0.48 * sx, 0.06, 1.72 * sz), steelMat, [bx, 0.13 * sy, 0]);
    // High-voltage warning accent band
    addMesh(ctx, batteryPack, new THREE.BoxGeometry(0.03, 0.08, 1.66 * sz), hvOrange, [bx + sign * 0.24 * sx, -0.04 * sy, 0]);
    // Armored HV orange cable routing forward to drive inverter
    const hvCable = makeTubePath(
      [
        [bx, 0.14 * sy, 0.84 * sz],
        [bx * 0.82, 0.18 * sy, 1.05 * sz],
        [sign * 0.28, 0.28 * sy, 1.24 * sz],
      ],
      0.028,
      20,
      8
    );
    addMesh(ctx, batteryPack, hvCable, hvOrange, [0, 0, 0], [0, 0, 0], { skipOutline: true });
    for (let pz = -0.82; pz <= 0.82; pz += 0.32) {
      packBolts.push([bx + sign * 0.238 * sx, 0.1, pz * sz]);
      packBolts.push([bx + sign * 0.238 * sx, -0.24, pz * sz]);
    }
  });
  addHexBolts(ctx, batteryPack, packBolts, boltMat, 0.014, 0.016, [0, 0, Math.PI / 2]);
  parts.push(batteryPack);

  // ------------------------------------------------------------------
  // 09. FRONT RADIATOR, DUAL ELECTRIC FANS & COOLANT PIPING
  // ------------------------------------------------------------------
  const cooling = createPartNode('cooling_system', [0, 1.28 * sy, 2.74 * sz], [0, 0.05, 2.45], [0.85, 0.1, 1.6]);
  // Aluminum finned radiator core + upper/lower header tanks
  addMesh(ctx, cooling, new THREE.BoxGeometry(1.18 * sx, 0.72 * sy, 0.12), alumBright, [0, 0, 0]);
  addMesh(ctx, cooling, new THREE.BoxGeometry(1.22 * sx, 0.09, 0.16), darkSteel, [0, 0.38 * sy, 0]);
  addMesh(ctx, cooling, new THREE.BoxGeometry(1.22 * sx, 0.09, 0.16), darkSteel, [0, -0.38 * sy, 0]);
  // Dual shrouded spinning cooling fans
  const fanRotors: THREE.Group[] = [];
  [-0.3 * sx, 0.3 * sx].forEach((fx) => {
    const shroud = new THREE.TorusGeometry(0.24, 0.025, 10, 24);
    addMesh(ctx, cooling, shroud, trimBlack, [fx, 0, -0.09]);
    const fanGrp = new THREE.Group();
    fanGrp.position.set(fx, 0, -0.08);
    cooling.group.add(fanGrp);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.05, 12), steelMat);
    hub.rotation.x = Math.PI / 2;
    ctx.registerDisposable(hub.geometry);
    fanGrp.add(hub);
    for (let bi = 0; bi < 6; bi += 1) {
      const ang = (bi * Math.PI * 2) / 6;
      const bGeo = new THREE.BoxGeometry(0.045, 0.19, 0.015);
      ctx.registerDisposable(bGeo);
      const blade = new THREE.Mesh(bGeo, frameDark);
      blade.position.set(Math.cos(ang) * 0.11, Math.sin(ang) * 0.11, 0);
      blade.rotation.z = ang + 0.35;
      blade.rotation.y = 0.25;
      fanGrp.add(blade);
    }
    fanRotors.push(fanGrp);
  });
  // Curved blue silicone coolant hoses linking back toward powertrain
  [-0.48 * sx, 0.48 * sx].forEach((hx, hi) => {
    const hose = makeTubePath(
      [
        [hx, hi === 0 ? 0.3 : -0.25, -0.08],
        [hx * 0.85, hi === 0 ? 0.24 : -0.28, -0.68],
        [hx * 0.65, -0.05, -1.2],
      ],
      0.032,
      18,
      8
    );
    addMesh(ctx, cooling, hose, coolantBlue, [0, 0, 0], [0, 0, 0], { skipOutline: true });
  });
  parts.push(cooling);

  // ------------------------------------------------------------------
  // 10. FRONT BEAM AXLE & TANDEM REAR AIR-RIDE SUSPENSION (6×4)
  // ------------------------------------------------------------------
  const suspension = createPartNode('suspension', [0, wheelR, 0], [0, -1.42, 0], [-1.25, -0.75, -0.6]);
  // Front forged steer I-beam axle + leaf spring packs
  const fAxle = new THREE.CylinderGeometry(0.068, 0.068, 1.9 * sx, 12);
  fAxle.rotateZ(Math.PI / 2);
  addMesh(ctx, suspension, fAxle, darkSteel, [0, 0, frontZ]);
  [-railHalfX, railHalfX].forEach((sxPos) => {
    addMesh(ctx, suspension, new THREE.BoxGeometry(0.08, 0.09, 1.02 * sz), steelMat, [sxPos, 0.18, frontZ]);
    addMesh(ctx, suspension, new THREE.CylinderGeometry(0.032, 0.032, 0.36, 10), caliperRed, [sxPos + Math.sign(sxPos) * 0.08, 0.2, frontZ + 0.18]);
  });
  // Tandem rear drive axles with cast differential pumpkins & 8 air bellows
  [rearZ1, rearZ2].forEach((az) => {
    const rAxle = new THREE.CylinderGeometry(0.075, 0.075, 2.02 * sx, 14);
    rAxle.rotateZ(Math.PI / 2);
    addMesh(ctx, suspension, rAxle, darkSteel, [0, 0, az]);
    addMesh(ctx, suspension, new THREE.SphereGeometry(0.22, 16, 14), steelMat, [0, 0.02, az]);
    [-railHalfX, railHalfX].forEach((rx) => {
      // Air-ride pneumatic bellows (front & rear of axle)
      addMesh(ctx, suspension, new THREE.CylinderGeometry(0.115, 0.115, 0.24, 14), rubberMat, [rx, 0.22, az + 0.22]);
      addMesh(ctx, suspension, new THREE.CylinderGeometry(0.115, 0.115, 0.24, 14), rubberMat, [rx, 0.22, az - 0.22]);
      addMesh(ctx, suspension, new THREE.CylinderGeometry(0.034, 0.034, 0.34, 10), caliperRed, [rx + Math.sign(rx) * 0.11, 0.18, az]);
    });
  });
  // Inter-axle tandem torque shaft
  const interGeo = new THREE.CylinderGeometry(0.052, 0.052, 1.15 * sz, 12);
  interGeo.rotateX(Math.PI / 2);
  addMesh(ctx, suspension, interGeo, alumBright, [0, 0.06, (rearZ1 + rearZ2) * 0.5]);
  parts.push(suspension);

  // ------------------------------------------------------------------
  // 11. AIR BRAKE DISCS, CALIPERS & COMPRESSED AIR TANKS
  // ------------------------------------------------------------------
  const brakes = createPartNode('brakes_system', [0, wheelR, 0], [-1.52, -0.52, 0], [-1.55, -0.15, 0.25]);
  // Dual side-mounted cylindrical compressed air brake tanks
  [-0.74 * sx, 0.74 * sx].forEach((tx) => {
    const tankGeo = new THREE.CylinderGeometry(0.145, 0.145, 0.88 * sz, 16);
    tankGeo.rotateX(Math.PI / 2);
    addMesh(ctx, brakes, tankGeo, alumBright, [tx, 0.18, -0.45 * sz]);
    // Tank mount bands
    [-0.28, 0.28].forEach((mz) => {
      const bGeo = new THREE.TorusGeometry(0.15, 0.015, 8, 20);
      addMesh(ctx, brakes, bGeo, darkSteel, [tx, 0.18, (-0.45 + mz) * sz]);
    });
    // Braided air line routing toward tandem axles
    const airLine = makeTubePath(
      [
        [tx, 0.18, -0.88 * sz],
        [tx * 0.72, 0.14, -1.35 * sz],
        [tx * 0.78, 0.06, rearZ2],
      ],
      0.018,
      16,
      8
    );
    addMesh(ctx, brakes, airLine, steelMat, [0, 0, 0], [0, 0, 0], { skipOutline: true });
  });
  // Brake rotors & red pneumatic calipers on all 6 hubs
  [frontZ, rearZ1, rearZ2].forEach((bz) => {
    [-halfTrackF * 0.88, halfTrackF * 0.88].forEach((bx) => {
      const rGeo = new THREE.CylinderGeometry(0.28 * sy, 0.28 * sy, 0.045, 22);
      rGeo.rotateZ(Math.PI / 2);
      addMesh(ctx, brakes, rGeo, steelMat, [bx, 0, bz]);
      addMesh(ctx, brakes, new THREE.BoxGeometry(0.12, 0.19, 0.14), caliperRed, [bx, 0.16, bz + 0.14]);
    });
  });
  parts.push(brakes);

  // ------------------------------------------------------------------
  // 12. 6×4 HEAVY-DUTY WHEELS & DUAL REAR TANDEM TIRES (10 TIRES!)
  // ------------------------------------------------------------------
  const wheels = createPartNode('wheels_tires', [0, wheelR, 0], [1.65, -0.1, 0], [1.65, -0.25, -1.2]);
  const wheelGroups: THREE.Group[] = [];
  const fTireGeo = makeLatheTire(wheelR, wheelR * 0.56, 0.34);
  const rTireGeo = makeLatheTire(wheelR, wheelR * 0.56, 0.27);
  const hubLugPositions: [number, number, number][] = [];

  const addWheelUnit = (x: number, z: number, tireGeo: THREE.LatheGeometry, isOuter: boolean) => {
    const wg = new THREE.Group();
    wg.position.set(x, 0, z);
    wheels.group.add(wg);
    wheelGroups.push(wg);

    ctx.registerDisposable(tireGeo);
    const tMesh = new THREE.Mesh(tireGeo, rubberMat);
    tMesh.castShadow = !ctx.isSoftwareGl;
    tMesh.receiveShadow = !ctx.isSoftwareGl;
    tMesh.userData.partId = 'wheels_tires';
    tMesh.layers.enable(1);
    wg.add(tMesh);

    const rimGeo = new THREE.CylinderGeometry(wheelR * 0.57, wheelR * 0.57, 0.22, 20);
    rimGeo.rotateZ(Math.PI / 2);
    ctx.registerDisposable(rimGeo);
    const rimMesh = new THREE.Mesh(rimGeo, alumBright);
    rimMesh.userData.partId = 'wheels_tires';
    rimMesh.layers.enable(1);
    wg.add(rimMesh);

    if (isOuter) {
      const capSign = Math.sign(x);
      const capGeo = new THREE.CylinderGeometry(wheelR * 0.22, wheelR * 0.25, 0.14, 16);
      capGeo.rotateZ(Math.PI / 2);
      ctx.registerDisposable(capGeo);
      const cap = new THREE.Mesh(capGeo, darkSteel);
      cap.position.set(capSign * 0.09, 0, 0);
      cap.userData.partId = 'wheels_tires';
      cap.layers.enable(1);
      wg.add(cap);

      for (let li = 0; li < 8; li += 1) {
        const a = (li * Math.PI * 2) / 8;
        hubLugPositions.push([
          x + capSign * 0.115,
          Math.sin(a) * wheelR * 0.37,
          z + Math.cos(a) * wheelR * 0.37,
        ]);
      }
    }
  };

  // Front steer pair (2 wide single tires)
  addWheelUnit(-halfTrackF, frontZ, fTireGeo, true);
  addWheelUnit(halfTrackF, frontZ, fTireGeo, true);

  // Rear tandem axles (4 dual-mounted pairs = 8 tires)
  [rearZ1, rearZ2].forEach((rz) => {
    addWheelUnit(-halfTrackF - 0.14, rz, rTireGeo, true);
    addWheelUnit(-halfTrackF + 0.15, rz, rTireGeo, false);
    addWheelUnit(halfTrackF - 0.15, rz, rTireGeo, false);
    addWheelUnit(halfTrackF + 0.14, rz, rTireGeo, true);
  });

  addHexBolts(ctx, wheels, hubLugPositions, boltMat, 0.022, 0.032, [0, 0, Math.PI / 2]);
  parts.push(wheels);

  const animate = (dt: number, _elapsed: number, simActive: boolean) => {
    if (!simActive) return;
    fanRotors.forEach((f) => {
      f.rotation.z += dt * 11.5;
    });
    gearMeshA.rotation.z += dt * 3.8;
    gearMeshB.rotation.z -= dt * (3.8 * (16 / 12));
    driveshaftMesh.rotation.y += dt * 7.5;
    wheelGroups.forEach((wg) => {
      wg.rotation.x += dt * 2.2;
    });
  };

  return finalizeAssembly(ctx, parts, animate);
}
