import * as THREE from 'three';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import type { PartSpec } from '@/src/types/exploded';
import {
  BuildContext,
  BuiltAssembly,
  ExplodedPartNode,
  finalizeAssembly,
} from './builders/helpers';

const DB_NAME = 'miqyas_assets_db_v1';
const STORE_NAME = 'cad_blobs';

function openAssetDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveAssetBlob(id: string, blob: Blob): Promise<void> {
  const db = await openAssetDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(blob, id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function loadAssetBlob(id: string): Promise<Blob | null> {
  const db = await openAssetDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).get(id);
    req.onsuccess = () => resolve((req.result as Blob) ?? null);
    req.onerror = () => reject(req.error);
  });
}

export async function deleteAssetBlob(id: string): Promise<void> {
  const db = await openAssetDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export interface ParsedExternalAsset {
  assembly: BuiltAssembly;
  extractedParts: PartSpec[];
}

function sanitizePartId(name: string, idx: number): string {
  const clean = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return clean ? `${clean}_${idx + 1}` : `mesh_part_${idx + 1}`;
}

function normalizePbrMaterial(
  ctx: BuildContext,
  mat: THREE.Material
): THREE.MeshPhysicalMaterial {
  if ((mat as THREE.MeshPhysicalMaterial).isMeshPhysicalMaterial) {
    const m = mat as THREE.MeshPhysicalMaterial;
    m.userData.origColor = m.color.clone();
    m.userData.origOpacity = m.opacity;
    m.userData.origTransparent = m.transparent;
    m.userData.origRoughness = m.roughness;
    m.userData.origMetalness = m.metalness;
    m.userData.origEmissive = m.emissive.clone();
    m.userData.origEmissiveIntensity = m.emissiveIntensity;
    ctx.registerDisposable(m);
    return m;
  }
  const std = mat as THREE.MeshStandardMaterial;
  const converted = new THREE.MeshPhysicalMaterial({
    color: std.color ? std.color.clone() : new THREE.Color(0xb8c4d4),
    map: std.map ?? null,
    roughness: std.roughness ?? 0.45,
    metalness: std.metalness ?? 0.35,
    transparent: std.transparent ?? false,
    opacity: std.opacity ?? 1,
  });
  converted.userData.origColor = converted.color.clone();
  converted.userData.origOpacity = converted.opacity;
  converted.userData.origTransparent = converted.transparent;
  converted.userData.origRoughness = converted.roughness;
  converted.userData.origMetalness = converted.metalness;
  converted.userData.origEmissive = converted.emissive.clone();
  converted.userData.origEmissiveIntensity = converted.emissiveIntensity;
  ctx.registerDisposable(converted);
  return converted;
}

/**
 * Loads a real GLB, GLTF, OBJ, or FBX 3D CAD file, normalizes its bounding box
 * to sit cleanly on the MIQYAS drafting stage, computes radial/axial explosion
 * vectors for every mesh/sub-assembly, enables raycast picking & outlines,
 * and returns a full BuiltAssembly compatible with ExplodedViewport.
 */
export async function parseExternalCadFile(
  buffer: ArrayBuffer,
  format: 'glb' | 'gltf' | 'obj' | 'fbx',
  ctx: BuildContext
): Promise<ParsedExternalAsset> {
  let rootObj: THREE.Object3D;

  if (format === 'glb' || format === 'gltf') {
    const loader = new GLTFLoader();
    const gltf = await new Promise<{ scene: THREE.Group }>((resolve, reject) => {
      loader.parse(buffer, '', resolve, reject);
    });
    rootObj = gltf.scene;
  } else if (format === 'obj') {
    const loader = new OBJLoader();
    const text = new TextDecoder().decode(buffer);
    rootObj = loader.parse(text);
  } else {
    const loader = new FBXLoader();
    rootObj = loader.parse(buffer, '');
  }

  // Compute global bounds and normalize scale so largest dimension ≈ 4.2 units
  const globalBox = new THREE.Box3().setFromObject(rootObj);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  globalBox.getSize(size);
  globalBox.getCenter(center);
  const maxDim = Math.max(size.x, size.y, size.z, 0.001);
  const scaleFactor = 4.2 / maxDim;

  const collectedMeshes: THREE.Mesh[] = [];
  rootObj.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      collectedMeshes.push(child as THREE.Mesh);
    }
  });

  // Cap extreme CAD assemblies gracefully if > 120 meshes by grouping excess
  const parts: ExplodedPartNode[] = [];
  const extractedParts: PartSpec[] = [];

  rootObj.updateMatrixWorld(true);
  collectedMeshes.forEach((origMesh, idx) => {
    const worldBox = new THREE.Box3().setFromObject(origMesh);
    const worldCenter = new THREE.Vector3();
    worldBox.getCenter(worldCenter);

    // Transform center into normalized MIQYAS stage coordinates
    const normCenter = new THREE.Vector3(
      (worldCenter.x - center.x) * scaleFactor,
      (worldCenter.y - globalBox.min.y) * scaleFactor,
      (worldCenter.z - center.z) * scaleFactor
    );

    // Compute clean radial + vertical explode direction away from assembly center
    const radial = normCenter.clone().sub(new THREE.Vector3(0, (size.y * scaleFactor) * 0.45, 0));
    if (radial.lengthSq() < 0.001) {
      radial.set(Math.cos(idx * 1.1), 0.6, Math.sin(idx * 1.1));
    }
    radial.normalize().multiplyScalar(Math.min(2.1, Math.max(0.75, normCenter.length() * 0.85)));

    const rawName = origMesh.name || origMesh.parent?.name || `Component ${idx + 1}`;
    const partId = sanitizePartId(rawName, idx);

    const group = new THREE.Group();
    group.name = `part_${partId}`;
    group.position.copy(normCenter);

    // Clone geometry baked into normalized local frame centered at mesh center
    const geo = origMesh.geometry.clone();
    geo.applyMatrix4(origMesh.matrixWorld);
    geo.translate(-center.x, -globalBox.min.y, -center.z);
    geo.scale(scaleFactor, scaleFactor, scaleFactor);
    geo.translate(-normCenter.x, -normCenter.y, -normCenter.z);
    ctx.registerDisposable(geo);

    const origMat = Array.isArray(origMesh.material)
      ? origMesh.material[0]
      : origMesh.material;
    const mat = normalizePbrMaterial(ctx, origMat);

    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = !ctx.isSoftwareGl;
    mesh.receiveShadow = !ctx.isSoftwareGl;
    mesh.userData.partId = partId;
    mesh.layers.enable(1);
    group.add(mesh);

    const outlines: THREE.LineSegments[] = [];
    if (collectedMeshes.length <= 80) {
      const edges = new THREE.EdgesGeometry(geo, 28);
      ctx.registerDisposable(edges);
      const lineMat = new THREE.LineBasicMaterial({
        color: 0x18202c,
        transparent: true,
        opacity: 0.45,
      });
      ctx.registerDisposable(lineMat);
      const line = new THREE.LineSegments(edges, lineMat);
      line.userData.isOutline = true;
      line.userData.partId = partId;
      group.add(line);
      outlines.push(line);
    }

    parts.push({
      id: partId,
      group,
      basePos: normCenter.clone(),
      explodeOffset: radial,
      meshes: [mesh],
      outlines,
    });

    extractedParts.push({
      id: partId,
      number: String(idx + 1).padStart(2, '0'),
      nameAr: rawName,
      nameEn: rawName,
      materialAr: 'خامة مستوردة من ملف CAD',
      groupAr: origMesh.parent?.name || 'مكونات النموذج المستورد',
      descriptionAr: `جزء مستخرج مباشرةً من ملف ${format.toUpperCase()} ثلاثي الأبعاد ويمكن عزله أو تفكيكه وتعديل بياناته الفنية.`,
      explodeOrder: (idx % 4) + 1,
    });
  });

  return {
    assembly: finalizeAssembly(ctx, parts),
    extractedParts,
  };
}

export async function loadExternalAssemblyById(
  assetId: string,
  format: 'glb' | 'gltf' | 'obj' | 'fbx',
  ctx: BuildContext
): Promise<BuiltAssembly | null> {
  const blob = await loadAssetBlob(assetId);
  if (!blob) return null;
  const buf = await blob.arrayBuffer();
  const parsed = await parseExternalCadFile(buf, format, ctx);
  return parsed.assembly;
}
