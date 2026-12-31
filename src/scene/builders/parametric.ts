import * as THREE from 'three';
import type { ParametricConfig } from '@/src/types/exploded';
import {
  addMesh,
  BuildContext,
  BuiltAssembly,
  createPartNode,
  finalizeAssembly,
  makeExtrudedShape,
  makeGearGeometry,
  makeMaterial,
} from './helpers';

export function buildParametricAssembly(
  ctx: BuildContext,
  cfg: ParametricConfig
): BuiltAssembly {
  const parts = [];
  const { primaryColor, secondaryColor, accentColor, scaleX, scaleY, scaleZ, archetype } = cfg;

  const primary = makeMaterial(ctx, { color: primaryColor, metalness: 0.45, roughness: 0.36 });
  const secondary = makeMaterial(ctx, { color: secondaryColor, metalness: 0.55, roughness: 0.42 });
  const accent = makeMaterial(ctx, { color: accentColor, metalness: 0.35, roughness: 0.34 });
  const steel = makeMaterial(ctx, { color: 0xaab4c2, metalness: 0.85, roughness: 0.25 });
  const rubber = makeMaterial(ctx, { color: 0x1e2228, metalness: 0.05, roughness: 0.88 });
  const copper = makeMaterial(ctx, { color: 0xc27742, metalness: 0.82, roughness: 0.3 });
  const glass = makeMaterial(ctx, {
    color: 0x8bc0ea,
    metalness: 0.15,
    roughness: 0.08,
    transparent: true,
    opacity: 0.52,
    depthWrite: false,
  });

  if (archetype === 'vehicle_sedan') {
    const ch = createPartNode('chassis', [0, 0.38, 0], [0, -0.55, 0], [0.5, 0, 0]);
    addMesh(ctx, ch, new THREE.BoxGeometry(1.68 * scaleX, 0.16, 3.8 * scaleZ), secondary);
    parts.push(ch);

    const body = createPartNode('body_shell', [0, 0.82, 0], [0, 1.45, 0], [0, 0.4, 0]);
    const pts: [number, number][] = [
      [-1.9 * scaleZ, -0.32],
      [1.85 * scaleZ, -0.32],
      [1.92 * scaleZ, 0.05],
      [1.1 * scaleZ, 0.32],
      [0.45 * scaleZ, 0.72 * scaleY],
      [-0.9 * scaleZ, 0.72 * scaleY],
      [-1.65 * scaleZ, 0.32],
      [-1.9 * scaleZ, 0.08],
    ];
    const bGeo = makeExtrudedShape(pts, 1.62 * scaleX, 0.05);
    bGeo.rotateY(Math.PI / 2);
    addMesh(ctx, body, bGeo, primary);
    parts.push(body);

    const gl = createPartNode('glass_cabin', [0, 1.25 * scaleY, 0], [0, 2.25, 0], [0.6, 0.2, 0]);
    addMesh(ctx, gl, new THREE.BoxGeometry(1.42 * scaleX, 0.42 * scaleY, 1.5 * scaleZ), glass);
    parts.push(gl);

    const pw = createPartNode('powertrain', [0, 0.72, 1.05 * scaleZ], [0, 0.35, 1.3], [0.4, 0.25, 0]);
    addMesh(ctx, pw, new THREE.BoxGeometry(0.76, 0.48, 0.85), steel);
    addMesh(ctx, pw, new THREE.BoxGeometry(0.55, 0.16, 0.68), accent, [0, 0.3, 0]);
    parts.push(pw);

    const intP = createPartNode('interior', [0, 0.78, -0.1], [0, 0.72, 0], [-0.45, 0.3, 0]);
    [-0.36, 0.36].forEach((sx) => {
      addMesh(ctx, intP, new THREE.BoxGeometry(0.45, 0.52, 0.45), secondary, [sx, 0, -0.25]);
      addMesh(ctx, intP, new THREE.BoxGeometry(0.45, 0.52, 0.45), secondary, [sx, 0, 0.38]);
    });
    parts.push(intP);

    const susp = createPartNode('suspension', [0, 0.36, 0], [0, -0.95, 0], [0.6, 0, 0]);
    [-1.18 * scaleZ, 1.18 * scaleZ].forEach((az) => {
      const g = new THREE.CylinderGeometry(0.055, 0.055, 1.65 * scaleX, 10);
      g.rotateZ(Math.PI / 2);
      addMesh(ctx, susp, g, steel, [0, 0, az]);
    });
    parts.push(susp);

    const wh = createPartNode('wheels', [0, 0.36, 0], [0.95, 0, 0], [0.85, 0.1, 0]);
    [-1.18 * scaleZ, 1.18 * scaleZ].forEach((wz) => {
      [-0.92 * scaleX, 0.92 * scaleX].forEach((wx) => {
        const tg = new THREE.CylinderGeometry(0.36, 0.36, 0.26, 20);
        tg.rotateZ(Math.PI / 2);
        addMesh(ctx, wh, tg, rubber, [wx, 0, wz]);
        const rg = new THREE.CylinderGeometry(0.22, 0.22, 0.28, 12);
        rg.rotateZ(Math.PI / 2);
        addMesh(ctx, wh, rg, steel, [wx, 0, wz]);
      });
    });
    parts.push(wh);

    const lt = createPartNode('lights_trim', [0, 0.72, 1.88 * scaleZ], [0, 0.15, 1.55], [0.4, 0.2, 0]);
    addMesh(ctx, lt, new THREE.BoxGeometry(1.4 * scaleX, 0.2, 0.14), accent, [0, 0, 0]);
    addMesh(ctx, lt, new THREE.BoxGeometry(1.52 * scaleX, 0.12, 0.12), glass, [0, 0.14, 0.04]);
    parts.push(lt);
  } else if (archetype === 'motorcycle') {
    const fr = createPartNode('frame', [0, 0.85, 0], [0, 0.35, 0], [0, 0.35, 0]);
    addMesh(ctx, fr, new THREE.BoxGeometry(0.24, 0.65, 1.85 * scaleZ), secondary, [0, 0, 0]);
    parts.push(fr);

    const eng = createPartNode('engine', [0, 0.62, 0.1], [0, -0.55, 0], [0.45, 0, 0]);
    addMesh(ctx, eng, new THREE.BoxGeometry(0.46, 0.48, 0.65), steel);
    addMesh(ctx, eng, new THREE.CylinderGeometry(0.18, 0.18, 0.48, 12), accent, [0, 0.18, 0.1], [0, 0, Math.PI / 2]);
    parts.push(eng);

    const tank = createPartNode('tank', [0, 1.25, 0.25], [0, 1.35, 0.1], [0, 0.35, 0]);
    addMesh(ctx, tank, new THREE.BoxGeometry(0.48, 0.38, 0.92), primary);
    parts.push(tank);

    const seat = createPartNode('seat', [0, 1.15, -0.62], [0, 1.55, -0.55], [-0.4, 0.2, 0]);
    addMesh(ctx, seat, new THREE.BoxGeometry(0.38, 0.18, 0.88), rubber);
    parts.push(seat);

    const fork = createPartNode('fork_front', [0, 1.05, 0.95], [0, 0.85, 1.15], [0.35, 0.3, 0]);
    addMesh(ctx, fork, new THREE.BoxGeometry(0.92, 0.08, 0.1), steel, [0, 0.42, -0.1]);
    [-0.18, 0.18].forEach((fx) => {
      addMesh(ctx, fork, new THREE.CylinderGeometry(0.04, 0.04, 1.1, 10), steel, [fx, -0.1, 0.18], [-0.36, 0, 0]);
    });
    parts.push(fork);

    const wf = createPartNode('wheel_front', [0, 0.48, 1.25 * scaleZ], [0, -0.3, 1.25], [0.5, 0, 0]);
    const wg1 = new THREE.TorusGeometry(0.42, 0.11, 12, 24);
    wg1.rotateY(Math.PI / 2);
    addMesh(ctx, wf, wg1, rubber);
    parts.push(wf);

    const wr = createPartNode('wheel_rear', [0, 0.48, -1.15 * scaleZ], [0, -0.3, -1.25], [-0.5, 0, 0]);
    const wg2 = new THREE.TorusGeometry(0.42, 0.14, 12, 24);
    wg2.rotateY(Math.PI / 2);
    addMesh(ctx, wr, wg2, rubber);
    parts.push(wr);

    const ex = createPartNode('exhaust', [0.34, 0.52, -0.45], [0.95, -0.25, -0.35], [0.3, 0, 0]);
    const eg = new THREE.CylinderGeometry(0.07, 0.08, 1.45, 12);
    eg.rotateX(Math.PI / 2);
    addMesh(ctx, ex, eg, accent);
    parts.push(ex);
  } else if (archetype === 'heavy_machinery' || archetype === 'robotics_mechatronic') {
    const base = createPartNode(archetype === 'heavy_machinery' ? 'base_track' : 'pedestal', [0, 0.35, 0], [0, -0.65, 0], [0.6, 0, 0]);
    addMesh(ctx, base, new THREE.BoxGeometry(1.85 * scaleX, 0.45, 2.6 * scaleZ), secondary);
    parts.push(base);

    const ring = createPartNode(archetype === 'heavy_machinery' ? 'turntable' : 'waist_motor', [0, 0.72, 0], [0, 0, 0], [0.55, 0.1, 0]);
    addMesh(ctx, ring, new THREE.CylinderGeometry(0.76, 0.82, 0.28, 20), steel);
    parts.push(ring);

    const cab = createPartNode(archetype === 'heavy_machinery' ? 'cab' : 'lower_arm', [0.35, 1.38, 0.15], [0.95, 0.85, 0.25], [0.4, 0.3, 0]);
    addMesh(ctx, cab, new THREE.BoxGeometry(0.88 * scaleX, 1.05 * scaleY, 1.15), primary);
    addMesh(ctx, cab, new THREE.BoxGeometry(0.76 * scaleX, 0.55, 0.08), glass, [0, 0.12, 0.58]);
    parts.push(cab);

    const eng = createPartNode(archetype === 'heavy_machinery' ? 'engine_hood' : 'joint_gear', [-0.25, 1.25, -0.65], [-0.45, 0.95, -0.95], [-0.45, 0.2, 0]);
    addMesh(ctx, eng, new THREE.BoxGeometry(1.1, 0.72, 1.25), primary);
    parts.push(eng);

    const cw = createPartNode(archetype === 'heavy_machinery' ? 'counterweight' : 'controller', [0, 1.12, -1.45], [0, 0.2, -1.65], [0, 0.2, 0]);
    addMesh(ctx, cw, new THREE.BoxGeometry(1.55 * scaleX, 0.65, 0.58), secondary);
    parts.push(cw);

    const boom = createPartNode(archetype === 'heavy_machinery' ? 'boom_arm' : 'upper_arm', [0, 1.78, 1.15], [0, 1.65, 1.05], [0, 0.45, 0]);
    addMesh(ctx, boom, new THREE.BoxGeometry(0.34, 0.36, 2.35 * scaleZ), primary, [0, 0, 0], [-0.52, 0, 0]);
    parts.push(boom);

    const hyd = createPartNode(archetype === 'heavy_machinery' ? 'hydraulics' : 'harness', [0, 1.38, 1.05], [0, 0.75, 1.45], [0.4, 0, 0]);
    addMesh(ctx, hyd, new THREE.CylinderGeometry(0.08, 0.08, 1.6, 10), steel, [0, 0, 0], [0.85, 0, 0]);
    parts.push(hyd);

    const att = createPartNode(archetype === 'heavy_machinery' ? 'attachment' : 'effector', [0, 1.05, 2.25 * scaleZ], [0, 0.4, 2.15], [0.45, 0, 0]);
    addMesh(ctx, att, new THREE.BoxGeometry(0.92 * scaleX, 0.65, 0.72), accent);
    parts.push(att);
  } else if (archetype === 'aircraft_prop') {
    const fuse = createPartNode('fuselage', [0, 1.0, 0], [0, 0.2, 0], [0, 0.4, 0]);
    const fg = new THREE.CylinderGeometry(0.42, 0.34, 3.4 * scaleZ, 18);
    fg.rotateX(Math.PI / 2);
    addMesh(ctx, fuse, fg, primary);
    parts.push(fuse);

    const can = createPartNode('canopy', [0, 1.38, 0.85], [0, 1.45, 0.45], [0.3, 0.3, 0]);
    addMesh(ctx, can, new THREE.BoxGeometry(0.68, 0.36, 1.1), glass);
    parts.push(can);

    const wings = createPartNode('wings', [0, 1.42, 0.1], [0, 2.05, 0], [0.8, 0.2, 0]);
    addMesh(ctx, wings, new THREE.BoxGeometry(4.4 * scaleX, 0.1, 0.68), accent);
    addMesh(ctx, wings, new THREE.BoxGeometry(0.56, 0.1, 3.6 * scaleZ), accent);
    parts.push(wings);

    const eng = createPartNode('engine', [0, 1.0, 1.85 * scaleZ], [0, 0.2, 1.65], [0.4, 0.2, 0]);
    const eg = new THREE.CylinderGeometry(0.32, 0.32, 0.52, 14);
    eg.rotateX(Math.PI / 2);
    addMesh(ctx, eng, eg, secondary);
    addMesh(ctx, eng, new THREE.BoxGeometry(1.75, 0.14, 0.06), steel, [0, 0, 0.32]);
    parts.push(eng);

    const tail = createPartNode('tail_boom', [0, 1.25, -1.95 * scaleZ], [0, 0.85, -1.45], [0, 0.3, 0]);
    addMesh(ctx, tail, new THREE.BoxGeometry(0.12, 1.1, 0.72), primary);
    addMesh(ctx, tail, new THREE.BoxGeometry(1.5, 0.1, 0.48), primary, [0, -0.2, 0]);
    parts.push(tail);

    const gear = createPartNode('landing_gear', [0, 0.35, 0], [0, -0.95, 0], [0.55, 0, 0]);
    [-0.65, 0.65].forEach((gx) => {
      addMesh(ctx, gear, new THREE.CylinderGeometry(0.05, 0.05, 2.1, 8), steel, [gx, 0, 0], [Math.PI / 2, 0, 0]);
    });
    parts.push(gear);

    const av = createPartNode('avionics', [0, 0.95, 0.4], [-1.15, 0.2, 0.3], [-0.4, 0.2, 0]);
    addMesh(ctx, av, new THREE.BoxGeometry(0.42, 0.32, 0.52), copper);
    parts.push(av);

    const fb = createPartNode('fuel_bay', [0, 0.95, -0.35], [1.15, 0.2, -0.3], [0.4, 0.2, 0]);
    addMesh(ctx, fb, new THREE.BoxGeometry(0.48, 0.36, 0.78), secondary);
    parts.push(fb);
  } else if (archetype === 'spacecraft') {
    const core = createPartNode('core_stage', [0, 1.1, 0], [0, 0.1, 0], [0.6, 0.2, 0]);
    addMesh(ctx, core, new THREE.CylinderGeometry(0.62 * scaleX, 0.68 * scaleX, 2.2 * scaleY, 20), primary);
    parts.push(core);

    const prop = createPartNode('propulsion', [0, -0.25, 0], [0, -1.35, 0], [0.5, 0, 0]);
    addMesh(ctx, prop, new THREE.ConeGeometry(0.48, 0.85, 16, 1, false), secondary, [0, 0, 0], [Math.PI, 0, 0]);
    parts.push(prop);

    [-1, 1].forEach((s) => {
      const sp = createPartNode(s === -1 ? 'solar_left' : 'solar_right', [s * 1.65, 1.1, 0], [s * 1.65, 0.2, 0], [s * 0.4, 0.3, 0]);
      addMesh(ctx, sp, new THREE.BoxGeometry(1.95 * scaleX, 0.06, 0.92), accent);
      parts.push(sp);
    });

    const fair = createPartNode('fairing', [0, 2.55 * scaleY, 0], [0, 1.85, 0], [0.4, 0.2, 0]);
    addMesh(ctx, fair, new THREE.ConeGeometry(0.62 * scaleX, 0.95, 18), primary);
    parts.push(fair);

    const ant = createPartNode('antenna', [0.75, 1.65, 0.65], [1.25, 1.25, 1.05], [0.35, 0.2, 0]);
    addMesh(ctx, ant, new THREE.CylinderGeometry(0.42, 0.08, 0.2, 18), copper, [0, 0, 0], [0.6, 0, -0.5]);
    parts.push(ant);

    const pay = createPartNode('payload', [0, 1.75, 0], [-1.35, 0.65, 0], [-0.4, 0.2, 0]);
    addMesh(ctx, pay, new THREE.BoxGeometry(0.55, 0.55, 0.55), steel);
    parts.push(pay);

    const av = createPartNode('avionics', [0, 0.72, 0.65], [0, 0, 1.45], [0, 0.25, 0]);
    addMesh(ctx, av, new THREE.BoxGeometry(0.68, 0.38, 0.25), secondary);
    parts.push(av);
  } else if (archetype === 'ship_vessel') {
    const hull = createPartNode('hull', [0, 0.45, 0], [0, -0.55, 0], [0.7, 0, 0]);
    const hPts: [number, number][] = [
      [-2.35 * scaleZ, -0.35],
      [2.05 * scaleZ, -0.35],
      [2.65 * scaleZ, 0.38],
      [-2.35 * scaleZ, 0.38],
    ];
    const hg = makeExtrudedShape(hPts, 1.42 * scaleX, 0.06);
    hg.rotateY(Math.PI / 2);
    addMesh(ctx, hull, hg, primary);
    parts.push(hull);

    const deck = createPartNode('deck', [0, 0.9, 0], [0, 0.45, 0], [0, 0.25, 0]);
    addMesh(ctx, deck, new THREE.BoxGeometry(1.36 * scaleX, 0.12, 4.35 * scaleZ), secondary);
    parts.push(deck);

    const br = createPartNode('bridge', [0, 1.45, -0.75], [0, 1.55, -0.2], [0.55, 0.3, 0]);
    addMesh(ctx, br, new THREE.BoxGeometry(1.05 * scaleX, 0.88 * scaleY, 1.05), steel);
    addMesh(ctx, br, new THREE.BoxGeometry(1.08 * scaleX, 0.24, 0.42), glass, [0, 0.2, 0.34]);
    parts.push(br);

    const mast = createPartNode('mast', [0, 2.25 * scaleY, -0.75], [0, 2.55, -0.2], [0.4, 0.3, 0]);
    addMesh(ctx, mast, new THREE.CylinderGeometry(0.05, 0.09, 0.95, 10), steel);
    addMesh(ctx, mast, new THREE.BoxGeometry(0.9, 0.1, 0.14), accent, [0, 0.28, 0]);
    parts.push(mast);

    const fn = createPartNode('funnel', [0, 1.45, -1.65], [0, 1.85, -1.35], [-0.4, 0.2, 0]);
    addMesh(ctx, fn, new THREE.CylinderGeometry(0.24, 0.3, 0.72, 14), accent);
    parts.push(fn);

    const pr = createPartNode('propulsion', [0, 0.25, -2.55 * scaleZ], [0, -0.45, -1.55], [0.4, 0, 0]);
    addMesh(ctx, pr, new THREE.CylinderGeometry(0.26, 0.26, 0.32, 14), copper, [0, 0, 0], [Math.PI / 2, 0, 0]);
    addMesh(ctx, pr, new THREE.BoxGeometry(0.08, 0.62, 0.38), secondary, [0, 0, -0.26]);
    parts.push(pr);

    const cb = createPartNode('cargo_bay', [0, 1.15, 0.88], [0, 1.45, 0.75], [-0.55, 0.25, 0]);
    addMesh(ctx, cb, new THREE.BoxGeometry(1.12 * scaleX, 0.45, 1.75 * scaleZ), accent);
    parts.push(cb);

    const bal = createPartNode('ballast', [0, 0.32, 0.3], [0, -1.35, 0], [-0.5, 0, 0]);
    addMesh(ctx, bal, new THREE.BoxGeometry(0.95 * scaleX, 0.24, 2.8 * scaleZ), steel);
    parts.push(bal);
  } else if (archetype === 'rail_car') {
    const uf = createPartNode('underframe', [0, 0.52, 0], [0, -0.45, 0], [0.65, 0, 0]);
    addMesh(ctx, uf, new THREE.BoxGeometry(1.4 * scaleX, 0.18, 4.6 * scaleZ), secondary);
    parts.push(uf);

    const bog = createPartNode('bogies', [0, 0.22, 0], [0, -1.2, 0], [0.65, 0, 0]);
    [-1.4 * scaleZ, 1.4 * scaleZ].forEach((bz) => {
      addMesh(ctx, bog, new THREE.BoxGeometry(1.32, 0.2, 1.1), secondary, [0, 0, bz]);
      [-0.4, 0.4].forEach((az) => {
        const wg = new THREE.CylinderGeometry(0.22, 0.22, 1.42, 16);
        wg.rotateZ(Math.PI / 2);
        addMesh(ctx, bog, wg, steel, [0, -0.02, bz + az]);
      });
    });
    parts.push(bog);

    const sh = createPartNode('body_shell', [0, 1.28, 0], [0, 1.55, 0], [0, 0.45, 0]);
    addMesh(ctx, sh, new THREE.BoxGeometry(1.44 * scaleX, 1.22 * scaleY, 4.55 * scaleZ), primary);
    parts.push(sh);

    const intP = createPartNode('interior', [0, 1.05, 0], [1.65, 0.35, 0], [0.4, 0.2, 0]);
    addMesh(ctx, intP, new THREE.BoxGeometry(1.02 * scaleX, 0.55, 3.8 * scaleZ), steel);
    parts.push(intP);

    const rf = createPartNode('roof_pack', [0, 2.02 * scaleY, 0], [0, 2.55, 0], [0.5, 0.3, 0]);
    addMesh(ctx, rf, new THREE.BoxGeometry(1.05, 0.28, 2.2), accent);
    parts.push(rf);

    const dc = createPartNode('drive_core', [0, 0.95, 0], [-1.65, 0.2, 0], [-0.45, 0.2, 0]);
    addMesh(ctx, dc, new THREE.BoxGeometry(0.88, 0.56, 1.15), copper);
    parts.push(dc);

    const cp = createPartNode('couplers', [0, 0.45, 2.45 * scaleZ], [0, -0.1, 1.45], [0, 0.2, 0]);
    addMesh(ctx, cp, new THREE.BoxGeometry(0.45, 0.28, 0.5), secondary);
    parts.push(cp);

    const dg = createPartNode('doors_glass', [0, 1.32, 0], [0, 1.55, 0], [0.75, 0.2, 0]);
    [-0.74 * scaleX, 0.74 * scaleX].forEach((gx) => {
      addMesh(ctx, dg, new THREE.BoxGeometry(0.06, 0.48, 3.7 * scaleZ), glass, [gx, 0.08, 0]);
    });
    parts.push(dg);
  } else if (archetype === 'armor_defense') {
    const hull = createPartNode('hull', [0, 0.8, 0], [0, 0.05, 0], [0, 0.35, 0]);
    addMesh(ctx, hull, new THREE.BoxGeometry(1.8 * scaleX, 0.68, 3.7 * scaleZ), primary);
    parts.push(hull);

    const tur = createPartNode('turret', [0, 1.42, 0.1], [0, 1.65, 0], [0.45, 0.3, 0]);
    addMesh(ctx, tur, new THREE.BoxGeometry(1.25 * scaleX, 0.52, 1.42), secondary);
    parts.push(tur);

    const ch = createPartNode('chassis_drive', [0, 0.35, 0], [0, -0.95, 0], [0.6, 0, 0]);
    [-1.25, -0.42, 0.42, 1.25].forEach((wz) => {
      [-1.0 * scaleX, 1.0 * scaleX].forEach((wx) => {
        const g = new THREE.CylinderGeometry(0.34, 0.34, 0.3, 16);
        g.rotateZ(Math.PI / 2);
        addMesh(ctx, ch, g, rubber, [wx, 0, wz * scaleZ]);
      });
    });
    parts.push(ch);

    const ap = createPartNode('armor_plates', [0, 0.82, 0], [1.45, 0.25, 0], [0.5, 0.2, 0]);
    [-0.95 * scaleX, 0.95 * scaleX].forEach((px) => {
      addMesh(ctx, ap, new THREE.BoxGeometry(0.14, 0.48, 3.2 * scaleZ), accent, [px, 0, 0]);
    });
    parts.push(ap);

    const pp = createPartNode('powerpack', [0, 0.85, -1.25 * scaleZ], [0, 0.85, -1.55], [-0.45, 0.2, 0]);
    addMesh(ctx, pp, new THREE.BoxGeometry(1.12, 0.54, 1.05), copper);
    parts.push(pp);

    const op = createPartNode('optics', [0, 1.88, 0.25], [0, 2.35, 0.25], [0.35, 0.2, 0]);
    addMesh(ctx, op, new THREE.CylinderGeometry(0.16, 0.18, 0.45, 14), steel);
    parts.push(op);

    const ha = createPartNode('hatches', [0, 1.18, -0.95], [-1.35, 0.65, -0.5], [-0.35, 0.2, 0]);
    addMesh(ctx, ha, new THREE.BoxGeometry(0.95, 0.12, 0.72), secondary);
    parts.push(ha);

    const cr = createPartNode('comm_rack', [0, 1.5, -0.82], [0, 1.85, -1.25], [-0.4, 0.2, 0]);
    addMesh(ctx, cr, new THREE.CylinderGeometry(0.03, 0.03, 1.2, 8), steel, [0.42, 0.5, 0]);
    addMesh(ctx, cr, new THREE.BoxGeometry(0.82, 0.26, 0.42), secondary);
    parts.push(cr);
  } else if (archetype === 'electronic_screen' || archetype === 'computer_hardware') {
    const zSep = 0.65;
    const isComp = archetype === 'computer_hardware';
    const w = (isComp ? 2.6 : 2.8) * scaleX;
    const h = (isComp ? 1.55 : 1.78) * scaleY;

    const pIds = isComp
      ? ['shroud', 'fans', 'heatsink', 'pcb', 'silicon_die', 'io_bracket', 'vrm', 'backplate']
      : ['bezel', 'display_glass', 'optical_layer', 'mid_frame', 'mainboard', 'battery', 'speakers', 'rear_shell'];

    pIds.forEach((pid, idx) => {
      const zBase = (3.5 - idx) * 0.06;
      const zExp = (3.5 - idx) * zSep;
      const p = createPartNode(pid, [0, 1.05, zBase], [0, 0, zExp], [idx % 2 === 0 ? 0.9 : -0.9, 0.25, 0]);
      if (idx === 0) {
        addMesh(ctx, p, new THREE.BoxGeometry(w, h, 0.08), secondary);
      } else if (idx === 1) {
        if (isComp) {
          [-0.7, 0.7].forEach((fx) => {
            const fg = new THREE.CylinderGeometry(0.5, 0.5, 0.14, 18);
            fg.rotateX(Math.PI / 2);
            addMesh(ctx, p, fg, accent, [fx, 0, 0]);
          });
        } else {
          addMesh(ctx, p, new THREE.BoxGeometry(w * 0.94, h * 0.92, 0.05), glass);
        }
      } else if (idx === 2) {
        addMesh(ctx, p, new THREE.BoxGeometry(w * 0.92, h * 0.88, 0.12), steel);
      } else if (idx === 3) {
        addMesh(ctx, p, new THREE.BoxGeometry(w * 0.94, h * 0.9, 0.06), primary);
      } else if (idx === 4) {
        addMesh(ctx, p, new THREE.BoxGeometry(w * 0.52, h * 0.48, 0.08), copper);
      } else if (idx === 5) {
        addMesh(ctx, p, new THREE.BoxGeometry(w * 0.46, h * 0.34, 0.1), accent);
      } else if (idx === 6) {
        addMesh(ctx, p, new THREE.BoxGeometry(w * 0.72, 0.22, 0.14), secondary, [0, -h * 0.32, 0]);
      } else {
        addMesh(ctx, p, new THREE.BoxGeometry(w, h, 0.1), secondary);
      }
      parts.push(p);
    });
  } else if (archetype === 'home_appliance' || archetype === 'medical_lab') {
    const isMed = archetype === 'medical_lab';
    const w = 1.9 * scaleX;
    const h = 2.0 * scaleY;
    const d = 1.55 * scaleZ;
    const names = isMed
      ? ['gantry', 'core_coil', 'patient_bed', 'sensors', 'console', 'cooling', 'power_unit', 'base']
      : ['cabinet', 'door', 'drum_core', 'motor_comp', 'control_panel', 'pcb_module', 'heater_fan', 'base_feet'];

    const cab = createPartNode(names[0], [0, h / 2 + 0.15, 0], [0, 0.85, -0.55], [0.7, 0.35, 0]);
    addMesh(ctx, cab, new THREE.BoxGeometry(w, h, d), primary);
    parts.push(cab);

    const dr = createPartNode(names[1], [0, h / 2 + 0.15, d / 2 + 0.08], [0, 0.1, 1.55], [-0.55, 0.2, 0]);
    addMesh(ctx, dr, new THREE.BoxGeometry(w * 0.94, h * 0.82, 0.14), secondary);
    addMesh(ctx, dr, new THREE.CylinderGeometry(0.45, 0.45, 0.18, 18), glass, [0, 0, 0.02], [Math.PI / 2, 0, 0]);
    parts.push(dr);

    const core = createPartNode(names[2], [0, h / 2 + 0.15, 0], [0, 0.1, 0.65], [0.5, 0.2, 0]);
    const cg = new THREE.CylinderGeometry(w * 0.36, w * 0.36, d * 0.68, 20);
    cg.rotateX(Math.PI / 2);
    addMesh(ctx, core, cg, steel);
    parts.push(core);

    const mot = createPartNode(names[3], [0, 0.45, -0.2], [1.45, -0.25, -0.2], [0.35, 0.2, 0]);
    addMesh(ctx, mot, new THREE.CylinderGeometry(0.32, 0.32, 0.65, 16), copper, [0, 0, 0], [0, 0, Math.PI / 2]);
    parts.push(mot);

    const ctrl = createPartNode(names[4], [0, h + 0.05, d / 2], [0, 1.45, 1.15], [0.45, 0.25, 0]);
    addMesh(ctx, ctrl, new THREE.BoxGeometry(w * 0.86, 0.34, 0.18), accent);
    parts.push(ctrl);

    const pcb = createPartNode(names[5], [-0.35, h - 0.3, -d / 2], [-1.35, 0.55, -0.65], [-0.4, 0.2, 0]);
    addMesh(ctx, pcb, new THREE.BoxGeometry(0.65, 0.52, 0.08), copper);
    parts.push(pcb);

    const hf = createPartNode(names[6], [0.35, h * 0.5, -d / 2], [1.35, 0.35, -0.95], [0.4, 0.2, 0]);
    addMesh(ctx, hf, new THREE.BoxGeometry(0.75, 0.65, 0.24), steel);
    parts.push(hf);

    const bs = createPartNode(names[7], [0, 0.12, 0], [0, -0.85, 0], [-0.55, 0, 0]);
    addMesh(ctx, bs, new THREE.BoxGeometry(w * 1.04, 0.18, d * 1.04), secondary);
    parts.push(bs);
  } else if (archetype === 'power_engine' || archetype === 'energy_grid') {
    const isGrid = archetype === 'energy_grid';
    const names = isGrid
      ? ['enclosure', 'active_cells', 'inverter', 'busbars', 'cooling', 'insulators', 'monitor', 'pedestal']
      : ['casing', 'rotor_shaft', 'cylinders', 'head', 'flywheel', 'cooling_fins', 'manifold', 'mount_base'];

    const cs = createPartNode(names[0], [0, 0.95, 0], [0, 0.15, 0], [0.6, 0.2, 0]);
    addMesh(ctx, cs, new THREE.BoxGeometry(1.75 * scaleX, 1.05 * scaleY, 2.2 * scaleZ), primary);
    parts.push(cs);

    const rot = createPartNode(names[1], [0, 0.95, 0], [0, 0.15, 1.55], [0, 0.3, 0]);
    const rg = new THREE.CylinderGeometry(0.28, 0.28, 2.35 * scaleZ, 16);
    rg.rotateX(Math.PI / 2);
    addMesh(ctx, rot, rg, steel);
    parts.push(rot);

    const cyl = createPartNode(names[2], [0, 1.25, 0], [0, 1.45, 0], [0.45, 0.3, 0]);
    for (let i = -1; i <= 1; i++) {
      addMesh(ctx, cyl, new THREE.CylinderGeometry(0.24, 0.24, 0.65, 14), copper, [i * 0.52, 0, 0]);
    }
    parts.push(cyl);

    const hd = createPartNode(names[3], [0, 1.65 * scaleY, 0], [0, 2.25, 0], [-0.45, 0.25, 0]);
    addMesh(ctx, hd, new THREE.BoxGeometry(1.85 * scaleX, 0.32, 2.0 * scaleZ), secondary);
    parts.push(hd);

    const fw = createPartNode(names[4], [0, 0.95, -1.35 * scaleZ], [0, 0.15, -1.65], [0.5, 0.2, 0]);
    const fg = new THREE.CylinderGeometry(0.76, 0.76, 0.22, 22);
    fg.rotateX(Math.PI / 2);
    addMesh(ctx, fw, fg, accent);
    parts.push(fw);

    const cf = createPartNode(names[5], [1.05 * scaleX, 0.95, 0], [1.45, 0.25, 0], [0.35, 0.2, 0]);
    for (let i = 0; i < 4; i++) {
      addMesh(ctx, cf, new THREE.BoxGeometry(0.08, 0.85, 1.75 * scaleZ), steel, [i * 0.1, 0, 0]);
    }
    parts.push(cf);

    const mn = createPartNode(names[6], [-1.05 * scaleX, 1.05, 0], [-1.45, 0.35, 0], [-0.35, 0.2, 0]);
    addMesh(ctx, mn, new THREE.BoxGeometry(0.42, 0.48, 1.85 * scaleZ), accent);
    parts.push(mn);

    const mb = createPartNode(names[7], [0, 0.22, 0], [0, -0.95, 0], [-0.55, 0, 0]);
    addMesh(ctx, mb, new THREE.BoxGeometry(2.1 * scaleX, 0.28, 2.55 * scaleZ), secondary);
    parts.push(mb);
  } else if (archetype === 'optical_instrument') {
    const h = createPartNode('housing', [0, 0.85, 0], [0, 0.45, 0], [0, 0.4, 0]);
    const hg = new THREE.CylinderGeometry(0.55 * scaleX, 0.46 * scaleX, 2.35 * scaleZ, 22);
    hg.rotateX(Math.PI / 2);
    addMesh(ctx, h, hg, primary);
    parts.push(h);

    const fl = createPartNode('front_lens', [0, 0.85, 1.45 * scaleZ], [0, 0.45, 2.05], [0.5, 0.2, 0]);
    const fg = new THREE.CylinderGeometry(0.5, 0.5, 0.14, 22);
    fg.rotateX(Math.PI / 2);
    addMesh(ctx, fl, fg, glass);
    parts.push(fl);

    const io = createPartNode('inner_optics', [0, 0.85, 0.72 * scaleZ], [0, 0.45, 1.25], [-0.45, 0.2, 0]);
    const ig = new THREE.CylinderGeometry(0.4, 0.4, 0.1, 20);
    ig.rotateX(Math.PI / 2);
    addMesh(ctx, io, ig, glass);
    parts.push(io);

    const pr = createPartNode('prism', [0, 0.85, -0.2], [0, 1.55, -0.2], [0.4, 0.2, 0]);
    addMesh(ctx, pr, new THREE.BoxGeometry(0.52, 0.52, 0.52), glass, [0, 0, 0], [Math.PI / 4, 0, 0]);
    parts.push(pr);

    const ap = createPartNode('aperture', [0, 0.85, 0.35], [0, 0.45, 0.72], [0.45, 0.1, 0]);
    addMesh(ctx, ap, new THREE.TorusGeometry(0.44, 0.08, 10, 22), accent);
    parts.push(ap);

    const fm = createPartNode('focus_mech', [0.68, 0.85, -0.35], [1.25, 0.45, -0.35], [0.3, 0.1, 0]);
    const mg = new THREE.CylinderGeometry(0.18, 0.18, 0.35, 16);
    mg.rotateZ(Math.PI / 2);
    addMesh(ctx, fm, mg, copper);
    parts.push(fm);

    const ep = createPartNode('eyepiece', [0, 0.85, -1.45 * scaleZ], [0, 0.45, -1.85], [-0.45, 0.2, 0]);
    const eg = new THREE.CylinderGeometry(0.28, 0.34, 0.52, 18);
    eg.rotateX(Math.PI / 2);
    addMesh(ctx, ep, eg, secondary);
    parts.push(ep);

    const mt = createPartNode('mount', [0, 0.18, 0], [0, -0.85, 0], [0.5, 0, 0]);
    addMesh(ctx, mt, new THREE.BoxGeometry(1.15, 0.22, 1.35), steel);
    parts.push(mt);
  } else if (archetype === 'musical_instrument') {
    const bd = createPartNode('body', [0, 0.75, -0.25], [0, 0, 0], [0.7, 0.1, 0]);
    addMesh(ctx, bd, new THREE.BoxGeometry(1.55 * scaleX, 0.42, 1.95 * scaleZ), primary);
    parts.push(bd);

    const sb = createPartNode('soundboard', [0, 1.02, -0.25], [0, 0.95, 0], [-0.6, 0.2, 0]);
    addMesh(ctx, sb, new THREE.BoxGeometry(1.48 * scaleX, 0.08, 1.88 * scaleZ), accent);
    parts.push(sb);

    const nk = createPartNode('neck_keys', [0, 0.92, 1.55 * scaleZ], [0, 0.55, 1.15], [0.3, 0.2, 0]);
    addMesh(ctx, nk, new THREE.BoxGeometry(0.42 * scaleX, 0.14, 2.25 * scaleZ), secondary);
    parts.push(nk);

    const st = createPartNode('strings_valves', [0, 1.15, 0.45], [0, 1.75, 0.2], [0.45, 0.2, 0]);
    for (let i = -2; i <= 2; i++) {
      addMesh(ctx, st, new THREE.CylinderGeometry(0.014, 0.014, 3.3 * scaleZ, 6), steel, [i * 0.075, 0, 0], [Math.PI / 2, 0, 0]);
    }
    parts.push(st);

    const br = createPartNode('bridge', [0, 1.12, -0.78], [0, 1.45, -0.85], [0.4, 0.15, 0]);
    addMesh(ctx, br, new THREE.BoxGeometry(0.68, 0.14, 0.24), secondary);
    parts.push(br);

    const tn = createPartNode('tuners', [0, 0.95, 2.8 * scaleZ], [0, 0.75, 1.85], [0.3, 0.2, 0]);
    addMesh(ctx, tn, new THREE.BoxGeometry(0.55, 0.18, 0.52), copper);
    parts.push(tn);

    const pk = createPartNode('pickups', [0, 1.08, -0.15], [0, 1.35, -0.1], [-0.45, 0.1, 0]);
    addMesh(ctx, pk, new THREE.BoxGeometry(0.68, 0.12, 0.22), steel);
    parts.push(pk);

    const hw = createPartNode('hardware', [0, 0.42, -0.25], [0, -0.95, 0], [-0.55, 0, 0]);
    addMesh(ctx, hw, new THREE.BoxGeometry(1.38 * scaleX, 0.12, 1.65 * scaleZ), copper);
    parts.push(hw);
  } else if (archetype === 'architecture_structure') {
    const fd = createPartNode('foundation', [0, 0.18, 0], [0, -0.9, 0], [0.8, 0, 0]);
    addMesh(ctx, fd, new THREE.BoxGeometry(2.8 * scaleX, 0.32, 2.8 * scaleZ), secondary);
    parts.push(fd);

    const core = createPartNode('core', [0, 1.45 * scaleY, 0], [0, 0.1, 0], [0.6, 0.2, 0]);
    addMesh(ctx, core, new THREE.BoxGeometry(0.85 * scaleX, 2.4 * scaleY, 0.85 * scaleZ), steel);
    parts.push(core);

    const dk = createPartNode('decks', [0, 1.25 * scaleY, 0], [0, 0.85, 0], [-0.7, 0.2, 0]);
    for (let i = 0; i < 4; i++) {
      addMesh(ctx, dk, new THREE.BoxGeometry(2.2 * scaleX, 0.12, 2.0 * scaleZ), primary, [0, (i - 1.5) * 0.56 * scaleY, 0]);
    }
    parts.push(dk);

    const tr = createPartNode('truss', [0, 1.4 * scaleY, 0], [1.65, 0.4, 0], [0.4, 0.2, 0]);
    [-1, 1].forEach((sx) => {
      addMesh(ctx, tr, new THREE.BoxGeometry(0.16, 2.2 * scaleY, 0.16), accent, [sx * 1.05 * scaleX, 0, 0.9 * scaleZ]);
      addMesh(ctx, tr, new THREE.BoxGeometry(0.16, 2.2 * scaleY, 0.16), accent, [sx * 1.05 * scaleX, 0, -0.9 * scaleZ]);
    });
    parts.push(tr);

    const fac = createPartNode('facade', [0, 1.45 * scaleY, 0], [-1.65, 0.4, 0], [-0.5, 0.2, 0]);
    addMesh(ctx, fac, new THREE.BoxGeometry(2.35 * scaleX, 2.2 * scaleY, 2.15 * scaleZ), glass);
    parts.push(fac);

    const cab = createPartNode('cables', [0, 2.0 * scaleY, 0], [0, 1.45, 1.35], [0.4, 0.2, 0]);
    addMesh(ctx, cab, new THREE.BoxGeometry(2.6 * scaleX, 0.08, 0.08), steel, [0, 0.15, 0]);
    parts.push(cab);

    const cr = createPartNode('crown', [0, 2.9 * scaleY, 0], [0, 2.55, 0], [0.35, 0.2, 0]);
    addMesh(ctx, cr, new THREE.ConeGeometry(0.92 * scaleX, 0.95, 12), accent);
    parts.push(cr);

    const sv = createPartNode('services', [0, 0.85, -1.0], [0, 0.2, -1.55], [0, 0.2, 0]);
    addMesh(ctx, sv, new THREE.BoxGeometry(1.1, 0.72, 0.55), copper);
    parts.push(sv);
  } else {
    // everyday_tool & horology_mech (detailed layered gear/motor mechanical assembly)
    const isHor = archetype === 'horology_mech';
    const names = isHor
      ? ['glass', 'bezel', 'dial', 'case_body', 'gear_set', 'spring_core', 'escapement', 'backplate']
      : ['shell_left', 'shell_right', 'motor', 'gearbox', 'chuck_head', 'trigger', 'battery', 'bearing'];

    if (isHor) {
      const gl = createPartNode(names[0], [0, 0.35, 0], [0, 2.1, 0], [0.6, 0.1, 0]);
      addMesh(ctx, gl, new THREE.CylinderGeometry(1.25 * scaleX, 1.25 * scaleX, 0.08, 28), glass);
      parts.push(gl);

      const bz = createPartNode(names[1], [0, 0.25, 0], [0, 1.5, 0], [-0.7, 0.1, 0]);
      const bg = new THREE.TorusGeometry(1.28 * scaleX, 0.1, 12, 32);
      bg.rotateX(Math.PI / 2);
      addMesh(ctx, bz, bg, accent);
      parts.push(bz);

      const dl = createPartNode(names[2], [0, 0.15, 0], [0, 0.9, 0], [0.65, 0.1, 0]);
      addMesh(ctx, dl, new THREE.CylinderGeometry(1.15 * scaleX, 1.15 * scaleX, 0.06, 28), primary);
      parts.push(dl);

      const cs = createPartNode(names[3], [0, 0, 0], [0, 0, 0], [-0.8, 0, 0]);
      const cg = new THREE.TorusGeometry(1.3 * scaleX, 0.2, 14, 32);
      cg.rotateX(Math.PI / 2);
      addMesh(ctx, cs, cg, steel);
      parts.push(cs);

      const gr = createPartNode(names[4], [0.25, -0.1, 0], [0.45, -0.55, 0], [0.55, 0, 0]);
      const gg = makeGearGeometry(0.55, 0.44, 0.12, 14, 0.1);
      gg.rotateX(Math.PI / 2);
      addMesh(ctx, gr, gg, copper);
      parts.push(gr);

      const sp = createPartNode(names[5], [-0.35, -0.15, -0.25], [-0.55, -0.85, -0.25], [-0.45, 0, 0]);
      addMesh(ctx, sp, new THREE.CylinderGeometry(0.42, 0.42, 0.16, 18), secondary);
      parts.push(sp);

      const es = createPartNode(names[6], [0, -0.25, 0.35], [0, -1.25, 0.35], [0.5, 0, 0]);
      const eg = new THREE.TorusGeometry(0.35, 0.05, 10, 24);
      eg.rotateX(Math.PI / 2);
      addMesh(ctx, es, eg, accent);
      parts.push(es);

      const bp = createPartNode(names[7], [0, -0.35, 0], [0, -1.85, 0], [-0.65, 0, 0]);
      addMesh(ctx, bp, new THREE.CylinderGeometry(1.22 * scaleX, 1.22 * scaleX, 0.08, 28), secondary);
      parts.push(bp);
    } else {
      const sL = createPartNode(names[0], [-0.35, 1.0, 0], [-1.35, 0.15, 0], [-0.5, 0.2, 0]);
      addMesh(ctx, sL, new THREE.BoxGeometry(0.32, 0.88 * scaleY, 2.0 * scaleZ), primary);
      parts.push(sL);

      const sR = createPartNode(names[1], [0.35, 1.0, 0], [1.35, 0.15, 0], [0.5, 0.2, 0]);
      addMesh(ctx, sR, new THREE.BoxGeometry(0.32, 0.88 * scaleY, 2.0 * scaleZ), primary);
      parts.push(sR);

      const mt = createPartNode(names[2], [0, 1.0, -0.25], [0, 0.45, -0.35], [0.4, 0.3, 0]);
      const mg = new THREE.CylinderGeometry(0.32, 0.32, 0.95, 18);
      mg.rotateX(Math.PI / 2);
      addMesh(ctx, mt, mg, copper);
      parts.push(mt);

      const gb = createPartNode(names[3], [0, 1.0, 0.65], [0, 0.45, 0.85], [-0.4, 0.25, 0]);
      const gg = makeGearGeometry(0.36, 0.28, 0.08, 12, 0.22);
      addMesh(ctx, gb, gg, steel);
      parts.push(gb);

      const ck = createPartNode(names[4], [0, 1.0, 1.35 * scaleZ], [0, 0.45, 1.85], [0.4, 0.2, 0]);
      const cg = new THREE.ConeGeometry(0.28, 0.58, 16);
      cg.rotateX(Math.PI / 2);
      addMesh(ctx, ck, cg, secondary);
      parts.push(ck);

      const tr = createPartNode(names[5], [0, 0.45, -0.35], [0, -0.45, -0.35], [-0.4, 0, 0]);
      addMesh(ctx, tr, new THREE.BoxGeometry(0.38, 0.72, 0.52), accent);
      parts.push(tr);

      const bt = createPartNode(names[6], [0, 0.08, -0.4], [0, -1.25, -0.4], [0.45, 0, 0]);
      addMesh(ctx, bt, new THREE.BoxGeometry(0.85, 0.45, 1.05), secondary);
      parts.push(bt);

      const br = createPartNode(names[7], [0, 1.0, 0.98], [0, 1.25, 1.25], [0.3, 0.2, 0]);
      addMesh(ctx, br, new THREE.TorusGeometry(0.24, 0.06, 10, 20), steel);
      parts.push(br);
    }
  }

  return finalizeAssembly(ctx, parts);
}
