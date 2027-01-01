import * as THREE from 'three';

export interface ExplodedPartNode {
  id: string;
  group: THREE.Group;
  basePos: THREE.Vector3;
  explodeOffset: THREE.Vector3;
  explodeRot?: THREE.Euler;
  calloutOffset?: THREE.Vector3;
  guideLine?: THREE.Line;
  meshes: THREE.Mesh[];
  outlines: THREE.LineSegments[];
}

export interface BuiltAssembly {
  root: THREE.Group;
  parts: ExplodedPartNode[];
  guidesGroup: THREE.Group;
  disposables: { dispose: () => void }[];
  animate?: (dt: number, elapsed: number, simActive: boolean) => void;
  dispose: () => void;
}

export interface BuildContext {
  isSoftwareGl: boolean;
  maxAniso: number;
  registerDisposable: <T extends { dispose: () => void }>(item: T) => T;
}

export function createPartNode(
  id: string,
  basePos: [number, number, number],
  explodeOffset: [number, number, number],
  calloutOffset?: [number, number, number],
  explodeRot?: [number, number, number]
): ExplodedPartNode {
  const group = new THREE.Group();
  group.name = `part_${id}`;
  group.position.set(basePos[0], basePos[1], basePos[2]);
  return {
    id,
    group,
    basePos: new THREE.Vector3(...basePos),
    explodeOffset: new THREE.Vector3(...explodeOffset),
    explodeRot: explodeRot ? new THREE.Euler(...explodeRot) : undefined,
    calloutOffset: calloutOffset ? new THREE.Vector3(...calloutOffset) : undefined,
    meshes: [],
    outlines: [],
  };
}

export function makeMaterial(
  ctx: BuildContext,
  opts: THREE.MeshPhysicalMaterialParameters & { baseRoughness?: number }
): THREE.MeshPhysicalMaterial {
  const mat = new THREE.MeshPhysicalMaterial({
    roughness: 0.48,
    metalness: 0.15,
    ...opts,
  });
  mat.userData.origColor = mat.color.clone();
  mat.userData.origOpacity = mat.opacity;
  mat.userData.origTransparent = mat.transparent;
  mat.userData.origRoughness = mat.roughness;
  mat.userData.origMetalness = mat.metalness;
  mat.userData.origEmissive = mat.emissive.clone();
  mat.userData.origEmissiveIntensity = mat.emissiveIntensity;
  ctx.registerDisposable(mat);
  return mat;
}

export function addMesh(
  ctx: BuildContext,
  part: ExplodedPartNode,
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  pos: [number, number, number] = [0, 0, 0],
  rot: [number, number, number] = [0, 0, 0],
  opts?: { outlineAngle?: number; skipOutline?: boolean; castShadow?: boolean }
): THREE.Mesh {
  ctx.registerDisposable(geometry);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(pos[0], pos[1], pos[2]);
  mesh.rotation.set(rot[0], rot[1], rot[2]);
  mesh.castShadow = opts?.castShadow ?? !ctx.isSoftwareGl;
  mesh.receiveShadow = !ctx.isSoftwareGl;
  mesh.userData.partId = part.id;
  mesh.layers.enable(1); // clickable raycast layer
  part.group.add(mesh);
  part.meshes.push(mesh);

  if (!opts?.skipOutline) {
    const edges = new THREE.EdgesGeometry(geometry, opts?.outlineAngle ?? 24);
    ctx.registerDisposable(edges);
    const lineMat = new THREE.LineBasicMaterial({
      color: 0x18202c,
      transparent: true,
      opacity: 0.58,
    });
    ctx.registerDisposable(lineMat);
    const lines = new THREE.LineSegments(edges, lineMat);
    lines.position.copy(mesh.position);
    lines.rotation.copy(mesh.rotation);
    lines.userData.isOutline = true;
    lines.userData.partId = part.id;
    part.group.add(lines);
    part.outlines.push(lines);
  }

  return mesh;
}

export function makeExtrudedShape(
  points: [number, number][],
  depth: number,
  bevel = 0.03
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) {
    shape.lineTo(points[i][0], points[i][1]);
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 12,
  });
  geo.center();
  return geo;
}

export function makeGearGeometry(
  outerR: number,
  innerR: number,
  holeR: number,
  teeth: number,
  thickness: number
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.22;
    const a2 = a0 + step * 0.45;
    const a3 = a0 + step * 0.67;
    if (i === 0) shape.moveTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
    else shape.lineTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
    shape.lineTo(Math.cos(a1) * outerR, Math.sin(a1) * outerR);
    shape.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    shape.lineTo(Math.cos(a3) * innerR, Math.sin(a3) * innerR);
  }
  shape.closePath();

  if (holeR > 0.01) {
    const hole = new THREE.Path();
    hole.absarc(0, 0, holeR, 0, Math.PI * 2, true);
    shape.holes.push(hole);
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.01,
    bevelSegments: 1,
  });
  geo.center();
  return geo;
}

export function makeTubePath(
  points: [number, number, number][],
  radius: number,
  tubularSegments = 28,
  radialSegments = 10
): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3(
    points.map((p) => new THREE.Vector3(p[0], p[1], p[2]))
  );
  return new THREE.TubeGeometry(curve, tubularSegments, radius, radialSegments, false);
}

export function makeHelicalSpring(
  radius: number,
  height: number,
  turns: number,
  wireRadius: number,
  segments = 96
): THREE.TubeGeometry {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const angle = t * Math.PI * 2 * turns;
    pts.push(
      new THREE.Vector3(
        Math.cos(angle) * radius,
        (t - 0.5) * height,
        Math.sin(angle) * radius
      )
    );
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  return new THREE.TubeGeometry(curve, segments, wireRadius, 8, false);
}

export function makeLatheTire(
  outerR: number,
  innerR: number,
  width: number
): THREE.LatheGeometry {
  const hw = width * 0.5;
  const sh = outerR - 0.032;
  const bead = innerR + 0.015;
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(innerR, -hw * 0.86),
    new THREE.Vector2(bead, -hw * 0.94),
    new THREE.Vector2(sh, -hw),
    new THREE.Vector2(outerR, -hw * 0.84),
    new THREE.Vector2(outerR, -hw * 0.25),
    new THREE.Vector2(outerR - 0.012, -hw * 0.19),
    new THREE.Vector2(outerR, -hw * 0.13),
    new THREE.Vector2(outerR, hw * 0.13),
    new THREE.Vector2(outerR - 0.012, hw * 0.19),
    new THREE.Vector2(outerR, hw * 0.25),
    new THREE.Vector2(outerR, hw * 0.84),
    new THREE.Vector2(sh, hw),
    new THREE.Vector2(bead, hw * 0.94),
    new THREE.Vector2(innerR, hw * 0.86),
    new THREE.Vector2(innerR, -hw * 0.86),
  ];
  const geo = new THREE.LatheGeometry(pts, 40);
  geo.rotateZ(Math.PI / 2);
  return geo;
}

export function addHexBolts(
  ctx: BuildContext,
  part: ExplodedPartNode,
  positions: [number, number, number][],
  material: THREE.Material,
  radius = 0.014,
  height = 0.018,
  rot: [number, number, number] = [0, 0, 0]
): void {
  if (positions.length === 0) return;
  const geo = new THREE.CylinderGeometry(radius, radius, height, 6);
  ctx.registerDisposable(geo);
  const inst = new THREE.InstancedMesh(geo, material, positions.length);
  const mat4 = new THREE.Matrix4();
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rot[0], rot[1], rot[2]));
  const scale = new THREE.Vector3(1, 1, 1);
  positions.forEach((p, i) => {
    mat4.compose(new THREE.Vector3(p[0], p[1], p[2]), q, scale);
    inst.setMatrixAt(i, mat4);
  });
  inst.instanceMatrix.needsUpdate = true;
  inst.userData.partId = part.id;
  inst.layers.enable(1);
  part.group.add(inst);
}

export function finalizeAssembly(
  ctx: BuildContext,
  parts: ExplodedPartNode[],
  animate?: (dt: number, elapsed: number, simActive: boolean) => void
): BuiltAssembly {
  const root = new THREE.Group();
  const guidesGroup = new THREE.Group();
  guidesGroup.name = 'explosion_guides';
  root.add(guidesGroup);

  const guideMat = new THREE.LineDashedMaterial({
    color: 0x1a52b8,
    dashSize: 0.14,
    gapSize: 0.09,
    transparent: true,
    opacity: 0.72,
  });
  ctx.registerDisposable(guideMat);

  parts.forEach((part) => {
    root.add(part.group);
    if (part.explodeOffset.lengthSq() > 0.0001) {
      const geo = new THREE.BufferGeometry().setFromPoints([
        part.basePos.clone(),
        part.basePos.clone(),
      ]);
      ctx.registerDisposable(geo);
      const line = new THREE.Line(geo, guideMat);
      line.computeLineDistances();
      line.userData.isGuide = true;
      guidesGroup.add(line);
      part.guideLine = line;
    }
  });

  // Dispose tracker helper
  const disposables = (ctx as unknown as { _disposables: { dispose: () => void }[] })._disposables || [];

  return {
    root,
    parts,
    guidesGroup,
    disposables,
    animate,
    dispose: () => {
      const set = new Set(disposables);
      set.forEach((d) => {
        try {
          d.dispose();
        } catch {
          // ignore already disposed
        }
      });
    },
  };
}

export function createBuildContext(isSoftwareGl: boolean, maxAniso: number): BuildContext & { _disposables: { dispose: () => void }[] } {
  const _disposables: { dispose: () => void }[] = [];
  return {
    isSoftwareGl,
    maxAniso,
    _disposables,
    registerDisposable<T extends { dispose: () => void }>(item: T): T {
      _disposables.push(item);
      return item;
    },
  };
}
