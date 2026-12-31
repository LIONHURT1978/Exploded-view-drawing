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

export function buildTrainAssembly(ctx: BuildContext): BuiltAssembly {
  const parts = [];

  const shellBlue = makeMaterial(ctx, { color: 0x3b6696, metalness: 0.45, roughness: 0.34, clearcoat: 0.7 });
  const shellLight = makeMaterial(ctx, { color: 0xcbd5e1, metalness: 0.55, roughness: 0.32 });
  const chassisDark = makeMaterial(ctx, { color: 0x262e3a, metalness: 0.58, roughness: 0.52 });
  const steelMat = makeMaterial(ctx, { color: 0x8a95a5, metalness: 0.84, roughness: 0.28 });
  const copperMat = makeMaterial(ctx, { color: 0xb86d3b, metalness: 0.82, roughness: 0.32 });
  const accentMat = makeMaterial(ctx, { color: 0xc94a29, metalness: 0.35, roughness: 0.4 });
  const glassMat = makeMaterial(ctx, {
    color: 0x7cb3e2,
    metalness: 0.2,
    roughness: 0.1,
    transparent: true,
    opacity: 0.65,
  });
  const lightMat = makeMaterial(ctx, {
    color: 0xfff8e6,
    emissive: 0xffdf99,
    emissiveIntensity: 0.7,
    roughness: 0.18,
  });

  // 01. Underframe Chassis
  const underframe = createPartNode('underframe', [0, 0.58, 0], [0, -0.35, 0], [0.7, -0.1, 0]);
  addMesh(ctx, underframe, new THREE.BoxGeometry(1.42, 0.18, 4.9), chassisDark, [0, 0, 0]);
  addMesh(ctx, underframe, new THREE.BoxGeometry(1.56, 0.08, 4.5), steelMat, [0, 0.1, 0]);
  parts.push(underframe);

  // 02. Outer Aerodynamic Shell
  const shell = createPartNode('body_shell', [0, 1.38, -0.1], [0, 1.65, 0], [0, 0.55, 0]);
  const sidePts: [number, number][] = [
    [-2.4, -0.68],
    [2.32, -0.68],
    [2.48, -0.32],
    [1.82, 0.46],
    [1.22, 0.68],
    [-2.4, 0.68],
  ];
  const sGeo = makeExtrudedShape(sidePts, 1.48, 0.05);
  sGeo.rotateY(Math.PI / 2);
  addMesh(ctx, shell, sGeo, shellBlue, [0, 0, 0], [0, 0, 0], { outlineAngle: 26 });
  // Silver waist band
  addMesh(ctx, shell, new THREE.BoxGeometry(1.59, 0.24, 4.25), shellLight, [0, -0.1, -0.2]);
  parts.push(shell);

  // 03. Driver Cab Interior
  const cab = createPartNode('driver_cab', [0, 1.24, 1.68], [0, 0.3, 1.55], [0.65, 0.3, 0]);
  addMesh(ctx, cab, new THREE.BoxGeometry(1.16, 0.72, 0.85), shellLight, [0, 0, 0]);
  addMesh(ctx, cab, new THREE.BoxGeometry(1.06, 0.36, 0.42), glassMat, [0, 0.24, 0.34], [-0.42, 0, 0]);
  addMesh(ctx, cab, new THREE.BoxGeometry(0.32, 0.44, 0.3), chassisDark, [0, -0.08, -0.1]);
  parts.push(cab);

  // Bogie helper
  const buildBogie = (id: string, zPos: number, expZ: number) => {
    const bogie = createPartNode(id, [0, 0.28, zPos], [0, -0.78, expZ], [0.65, 0, 0]);
    addMesh(ctx, bogie, new THREE.BoxGeometry(1.36, 0.2, 1.38), chassisDark, [0, 0.08, 0]);
    [-0.44, 0.44].forEach((az) => {
      const axleGeo = new THREE.CylinderGeometry(0.06, 0.06, 1.26, 10);
      axleGeo.rotateZ(Math.PI / 2);
      addMesh(ctx, bogie, axleGeo, steelMat, [0, -0.02, az]);
      [-0.64, 0.64].forEach((wx) => {
        const wheelGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.1, 20);
        wheelGeo.rotateZ(Math.PI / 2);
        addMesh(ctx, bogie, wheelGeo, steelMat, [wx, -0.02, az]);
      });
    });
    // Traction motor cylinder
    addMesh(ctx, bogie, new THREE.CylinderGeometry(0.18, 0.18, 0.72, 14), accentMat, [0, 0.1, 0], [0, 0, Math.PI / 2]);
    return bogie;
  };
  parts.push(buildBogie('bogie_front', 1.48, 0.35));
  parts.push(buildBogie('bogie_rear', -1.48, -0.35));

  // 06. High-Voltage Transformer
  const trans = createPartNode('transformer', [0, 1.12, -0.18], [0, 0.48, -0.35], [-0.55, 0.3, 0]);
  addMesh(ctx, trans, new THREE.BoxGeometry(0.94, 0.76, 1.05), chassisDark, [0, 0, 0]);
  [-0.26, 0.26].forEach((cx) => {
    addMesh(ctx, trans, new THREE.CylinderGeometry(0.2, 0.2, 0.62, 14), copperMat, [cx, 0.05, 0]);
    addMesh(ctx, trans, new THREE.CylinderGeometry(0.06, 0.08, 0.34, 10), shellLight, [cx, 0.52, 0]);
  });
  parts.push(trans);

  // 07. Cooling Fan Bank
  const cool = createPartNode('cooling_bank', [0, 1.18, -1.62], [0, 0.45, -1.75], [0.45, 0.3, 0]);
  addMesh(ctx, cool, new THREE.BoxGeometry(1.12, 0.84, 0.82), steelMat, [0, 0, 0]);
  [-0.28, 0.28].forEach((fx) => {
    const fGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.1, 14);
    fGeo.rotateX(Math.PI / 2);
    addMesh(ctx, cool, fGeo, chassisDark, [fx, 0, -0.44]);
  });
  parts.push(cool);

  // 08. Roof Pantograph
  const panto = createPartNode('pantograph', [0, 2.28, -1.1], [0, 2.45, -0.6], [0.4, 0.45, 0]);
  addMesh(ctx, panto, new THREE.BoxGeometry(0.76, 0.08, 0.62), chassisDark, [0, -0.18, 0]);
  addMesh(ctx, panto, new THREE.BoxGeometry(0.06, 0.58, 0.06), steelMat, [0, 0.08, -0.14], [0.55, 0, 0]);
  addMesh(ctx, panto, new THREE.BoxGeometry(0.06, 0.58, 0.06), steelMat, [0, 0.32, 0.12], [-0.55, 0, 0]);
  addMesh(ctx, panto, new THREE.BoxGeometry(1.06, 0.06, 0.14), copperMat, [0, 0.54, -0.02]);
  parts.push(panto);

  // 09. Front Coupler
  const coupler = createPartNode('coupler', [0, 0.42, 2.55], [0, -0.25, 1.55], [0, 0.2, 0]);
  addMesh(ctx, coupler, new THREE.BoxGeometry(0.42, 0.26, 0.48), chassisDark, [0, 0, 0]);
  addMesh(ctx, coupler, new THREE.CylinderGeometry(0.09, 0.09, 0.32, 12), steelMat, [0, 0, 0.28], [Math.PI / 2, 0, 0]);
  parts.push(coupler);

  // 10. Auxiliary Tanks & Battery
  const tanks = createPartNode('battery_pack', [0, 0.36, 0], [0, -0.95, 0], [-0.6, -0.1, 0]);
  addMesh(ctx, tanks, new THREE.CylinderGeometry(0.2, 0.2, 1.15, 14), shellLight, [-0.42, 0, 0], [Math.PI / 2, 0, 0]);
  addMesh(ctx, tanks, new THREE.BoxGeometry(0.62, 0.32, 1.0), chassisDark, [0.28, 0, 0]);
  parts.push(tanks);

  // 11. Headlight Bar
  const lights = createPartNode('headlight_bar', [0, 0.88, 2.38], [0, 0.2, 1.95], [-0.45, 0.2, 0]);
  [-0.45, 0.45].forEach((lx) => {
    addMesh(ctx, lights, new THREE.BoxGeometry(0.26, 0.12, 0.08), lightMat, [lx, 0, 0]);
  });
  parts.push(lights);

  // 12. Side Louvers
  const louvers = createPartNode('side_louvers', [0, 1.52, -0.82], [0, 1.55, 0], [0.85, 0.2, 0]);
  [-0.82, 0.82].forEach((sx) => {
    addMesh(ctx, louvers, new THREE.BoxGeometry(0.08, 0.42, 2.1), chassisDark, [sx, 0, 0]);
  });
  parts.push(louvers);

  // 13. Roof Insulator Shroud
  const shroud = createPartNode('roof_shroud', [0, 2.12, 0.15], [0, 2.25, 0.35], [-0.4, 0.2, 0]);
  addMesh(ctx, shroud, new THREE.BoxGeometry(0.92, 0.14, 1.55), shellLight, [0, 0, 0]);
  parts.push(shroud);

  return finalizeAssembly(ctx, parts);
}
