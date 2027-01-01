import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { loadExternalAssemblyById } from '@/src/scene/assetLoader';
import { buildModelAssembly } from '@/src/scene/builders';
import { BuiltAssembly, createBuildContext } from '@/src/scene/builders/helpers';
import { createContactShadowTexture } from '@/src/scene/textures';
import { resolveArticleImage } from '@/src/data/imageRegistry';
import type { Language } from '@/src/types/encyclopedia';
import type {
  CameraPreset,
  ModelSpec,
  ProjectedCallout,
  RenderStyle,
  StudioViewMode,
} from '@/src/types/exploded';
import type { ImageOverrideMap } from '@/src/types/imageAudit';

export interface ExplodedViewportHandle {
  captureSnapshot: () => void;
  setCameraPreset: (preset: CameraPreset) => void;
  resetCamera: () => void;
}

interface ExplodedViewportProps {
  model: ModelSpec;
  explode: number; // 0..1
  isPlaying: boolean;
  onAutoExplodeChange?: (value: number) => void;
  renderStyle: RenderStyle;
  showGuides: boolean;
  showCallouts: boolean;
  isDark: boolean;
  viewMode: StudioViewMode;
  selectedPartId: string | null;
  isolatedPartId: string | null;
  hiddenGroups?: string[];
  simActive?: boolean;
  lang?: Language;
  imageOverrides?: ImageOverrideMap;
  onSwitchTo3D?: () => void;
  onSelectPart: (partId: string | null) => void;
}

// Module-scope reusable math objects (zero GC in render loop)
const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();
const _camGoal = new THREE.Vector3();
const _targetGoal = new THREE.Vector3();
const _activeColor = new THREE.Color(0xc94a29);
const _hoverColor = new THREE.Color(0x1a52b8);
const _bpFace = new THREE.Color(0x163157);
const _bpEdge = new THREE.Color(0x9bd2ff);
const _techEdge = new THREE.Color(0x18202c);
const _darkTechEdge = new THREE.Color(0xc5d8f0);

const detectSoftwareGl = (): boolean => {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
};

function applyVisualStyle(
  assembly: BuiltAssembly,
  style: RenderStyle,
  isDark: boolean,
  selectedId: string | null,
  hoveredId: string | null,
  isolatedId: string | null
) {
  const useBlueprint = style === 'blueprint';
  const useXray = style === 'xray';
  const useStudio = style === 'studio';

  assembly.parts.forEach((part) => {
    const isSelected = part.id === selectedId;
    const isHovered = part.id === hoveredId && !isSelected;
    const isDimmedByIsolate = isolatedId !== null && part.id !== isolatedId;

    part.meshes.forEach((mesh) => {
      const mat = mesh.material as THREE.MeshPhysicalMaterial;
      if (!mat || !mat.isMeshStandardMaterial) return;

      const origColor = mat.userData.origColor as THREE.Color;
      const origOpacity = (mat.userData.origOpacity as number) ?? 1;
      const origTransparent = Boolean(mat.userData.origTransparent);
      const origRoughness = (mat.userData.origRoughness as number) ?? 0.48;
      const origMetalness = (mat.userData.origMetalness as number) ?? 0.15;

      if (useBlueprint) {
        mat.color.copy(_bpFace);
        mat.roughness = 0.82;
        mat.metalness = 0.05;
        mat.transparent = isDimmedByIsolate || origTransparent;
        mat.opacity = isDimmedByIsolate ? 0.08 : origTransparent ? Math.min(origOpacity, 0.45) : 0.96;
        mat.depthWrite = !isDimmedByIsolate && !origTransparent;
      } else if (useXray) {
        mat.color.copy(origColor);
        mat.roughness = 0.55;
        mat.metalness = 0.12;
        mat.transparent = true;
        mat.opacity = isSelected ? 0.92 : isDimmedByIsolate ? 0.05 : 0.2;
        mat.depthWrite = isSelected;
      } else if (useStudio) {
        mat.color.copy(origColor);
        mat.roughness = Math.max(0.06, origRoughness * 0.85);
        mat.metalness = origMetalness;
        mat.transparent = origTransparent || isDimmedByIsolate;
        mat.opacity = isDimmedByIsolate ? 0.08 : origOpacity;
        mat.depthWrite = !origTransparent && !isDimmedByIsolate;
      } else {
        // Technical Drafting Drawing mode
        mat.color.copy(origColor);
        mat.roughness = Math.max(0.38, origRoughness * 1.15);
        mat.metalness = Math.min(0.45, origMetalness * 0.65);
        mat.transparent = origTransparent || isDimmedByIsolate;
        mat.opacity = isDimmedByIsolate ? 0.08 : origOpacity;
        mat.depthWrite = !origTransparent && !isDimmedByIsolate;
      }

      if (isSelected) {
        mat.emissive.copy(_activeColor);
        mat.emissiveIntensity = useBlueprint ? 0.42 : 0.26;
      } else if (isHovered) {
        mat.emissive.copy(_hoverColor);
        mat.emissiveIntensity = 0.2;
      } else {
        mat.emissive.copy(mat.userData.origEmissive as THREE.Color);
        mat.emissiveIntensity = (mat.userData.origEmissiveIntensity as number) ?? 0;
      }
      mat.needsUpdate = false;
    });

    part.outlines.forEach((line) => {
      const lm = line.material as THREE.LineBasicMaterial;
      if (isSelected) {
        lm.color.copy(_activeColor);
        lm.opacity = 1;
      } else if (isHovered) {
        lm.color.copy(_hoverColor);
        lm.opacity = 0.95;
      } else if (useBlueprint) {
        lm.color.copy(_bpEdge);
        lm.opacity = isDimmedByIsolate ? 0.08 : 0.9;
      } else if (useXray) {
        lm.color.copy(isDark ? _bpEdge : _hoverColor);
        lm.opacity = isDimmedByIsolate ? 0.06 : 0.65;
      } else if (useStudio) {
        lm.color.copy(isDark ? _darkTechEdge : _techEdge);
        lm.opacity = isDimmedByIsolate ? 0.02 : 0.1;
      } else {
        lm.color.copy(isDark ? _darkTechEdge : _techEdge);
        lm.opacity = isDimmedByIsolate ? 0.05 : isDark ? 0.52 : 0.58;
      }
    });
  });

  // Style guide lines
  assembly.guidesGroup.traverse((child) => {
    if ((child as THREE.Line).isLine) {
      const lm = (child as THREE.Line).material as THREE.LineDashedMaterial;
      lm.color.set(useBlueprint || isDark ? 0x6cb0ff : 0x1a52b8);
      lm.opacity = useStudio ? 0.45 : 0.72;
    }
  });
}

export const ExplodedViewport = forwardRef<ExplodedViewportHandle, ExplodedViewportProps>(
  function ExplodedViewport(
    {
      model,
      explode,
      isPlaying,
      onAutoExplodeChange,
      renderStyle,
      showGuides,
      showCallouts,
      isDark,
      viewMode,
      selectedPartId,
      isolatedPartId,
      hiddenGroups = [],
      simActive = false,
      lang = 'ar',
      imageOverrides,
      onSwitchTo3D,
      onSelectPart,
    },
    ref
  ) {
    const mountRef = useRef<HTMLDivElement | null>(null);
    const [webglFailed, setWebglFailed] = useState(false);
    const [loadingAsset, setLoadingAsset] = useState(false);
    const [posterFailedKey, setPosterFailedKey] = useState<string | null>(null);
    const [callouts, setCallouts] = useState<ProjectedCallout[]>([]);
    const [hoveredPartName, setHoveredPartName] = useState<string | null>(null);

    // Keep latest props in refs so WebGL effect mounts once and never tears down
    const stateRef = useRef({
      model,
      explode,
      isPlaying,
      renderStyle,
      showGuides,
      showCallouts,
      isDark,
      viewMode,
      selectedPartId,
      isolatedPartId,
      hiddenGroups,
      simActive,
      onSelectPart,
      onAutoExplodeChange,
    });
    stateRef.current = {
      model,
      explode,
      isPlaying,
      renderStyle,
      showGuides,
      showCallouts,
      isDark,
      viewMode,
      selectedPartId,
      isolatedPartId,
      hiddenGroups,
      simActive,
      onSelectPart,
      onAutoExplodeChange,
    };

    const sceneApiRef = useRef<{
      renderer: THREE.WebGLRenderer;
      scene: THREE.Scene;
      camera: THREE.PerspectiveCamera;
      controls: OrbitControls;
      grid: THREE.GridHelper;
      shadowPlane: THREE.Mesh;
      assembly: BuiltAssembly | null;
      modelIdLoaded: string | null;
      currentExplode: number;
      playDir: number;
      hoveredId: string | null;
      cameraTransitioning: boolean;
      requestRender: () => void;
      loadModel: (m: ModelSpec) => void;
      updateTheme: () => void;
      updateStyle: () => void;
    } | null>(null);

    useImperativeHandle(ref, () => ({
      captureSnapshot: () => {
        const api = sceneApiRef.current;
        if (!api) return;
        api.renderer.render(api.scene, api.camera);
        const dataUrl = api.renderer.domElement.toDataURL('image/png');
        const link = document.createElement('a');
        link.href = dataUrl;
        link.download = `miqyas-${stateRef.current.model.id}.png`;
        link.click();
      },
      setCameraPreset: (preset: CameraPreset) => {
        const api = sceneApiRef.current;
        if (!api) return;
        const m = stateRef.current.model;
        const dist = Math.hypot(
          m.defaultCameraPos[0] - m.defaultTarget[0],
          m.defaultCameraPos[1] - m.defaultTarget[1],
          m.defaultCameraPos[2] - m.defaultTarget[2]
        );
        _targetGoal.set(...m.defaultTarget);
        if (preset === 'iso') {
          _camGoal.set(...m.defaultCameraPos);
        } else if (preset === 'front') {
          _camGoal.set(_targetGoal.x, _targetGoal.y + 0.8, _targetGoal.z + dist * 0.95);
        } else if (preset === 'side') {
          _camGoal.set(_targetGoal.x + dist * 0.95, _targetGoal.y + 0.65, _targetGoal.z);
        } else {
          _camGoal.set(_targetGoal.x + 0.01, _targetGoal.y + dist * 1.05, _targetGoal.z + 0.5);
        }
        api.cameraTransitioning = true;
        api.requestRender();
      },
      resetCamera: () => {
        const api = sceneApiRef.current;
        if (!api) return;
        const m = stateRef.current.model;
        _camGoal.set(...m.defaultCameraPos);
        _targetGoal.set(...m.defaultTarget);
        api.cameraTransitioning = true;
        api.requestRender();
      },
    }));

    // Mount Three.js scene once
    useEffect(() => {
      const container = mountRef.current;
      if (!container) return;

      const isSoftwareGl = detectSoftwareGl();
      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({
          antialias: !isSoftwareGl,
          powerPreference: 'high-performance',
          preserveDrawingBuffer: false,
        });
      } catch {
        setWebglFailed(true);
        return;
      }

      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
      renderer.shadowMap.enabled = !isSoftwareGl;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.setSize(container.clientWidth || 800, container.clientHeight || 600);
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      container.appendChild(renderer.domElement);

      const maxAniso = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0xf2f4f7);
      scene.fog = new THREE.Fog(0xf2f4f7, 18, 46);

      // Studio environment reflections (PMREM + RoomEnvironment)
      const pmrem = new THREE.PMREMGenerator(renderer);
      const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = envTex;
      pmrem.dispose();

      const camera = new THREE.PerspectiveCamera(
        40,
        (container.clientWidth || 800) / (container.clientHeight || 600),
        0.1,
        100
      );
      camera.position.set(...stateRef.current.model.defaultCameraPos);

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.target.set(...stateRef.current.model.defaultTarget);
      controls.enableDamping = !isSoftwareGl;
      controls.dampingFactor = 0.07;
      controls.minDistance = 2.6;
      controls.maxDistance = 18;
      controls.maxPolarAngle = Math.PI * 0.56;
      controls.update();

      // Balanced 3-point studio lighting
      const hemi = new THREE.HemisphereLight(0xdceaff, 0xc9ccd1, 0.92);
      scene.add(hemi);

      const keyLight = new THREE.DirectionalLight(0xfff4e6, 1.55);
      keyLight.position.set(7.5, 11, 6.5);
      keyLight.castShadow = !isSoftwareGl;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 30;
      const d = 6;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.025;
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(0xbad6ff, 0.72);
      rimLight.position.set(-7, 5.5, -7);
      scene.add(rimLight);

      // Subtle architectural drafting grid floor
      let grid = new THREE.GridHelper(28, 28, 0xb8c4d4, 0xd8dfe8);
      grid.position.y = -0.02;
      scene.add(grid);

      // Contact shadow plane
      const shadowTex = createContactShadowTexture();
      const shadowGeo = new THREE.PlaneGeometry(8.5, 8.5);
      shadowGeo.rotateX(-Math.PI / 2);
      const shadowMat = new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.55,
      });
      const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
      shadowPlane.position.y = -0.01;
      scene.add(shadowPlane);

      let frameId = 0;
      let renderBusy = false;
      let renderDirty = false;
      let lastTime = performance.now();
      let lastCalloutSync = 0;

      const updateExplodePositions = (assembly: BuiltAssembly, amount: number, spread: number) => {
        assembly.parts.forEach((part) => {
          const t = amount * spread;
          part.group.position.set(
            part.basePos.x + part.explodeOffset.x * t,
            part.basePos.y + part.explodeOffset.y * t,
            part.basePos.z + part.explodeOffset.z * t
          );
          if (part.explodeRot) {
            part.group.rotation.set(
              part.explodeRot.x * t,
              part.explodeRot.y * t,
              part.explodeRot.z * t
            );
          }
          if (part.guideLine) {
            const attr = part.guideLine.geometry.getAttribute('position') as THREE.BufferAttribute;
            attr.setXYZ(0, part.basePos.x, part.basePos.y, part.basePos.z);
            attr.setXYZ(1, part.group.position.x, part.group.position.y, part.group.position.z);
            attr.needsUpdate = true;
            part.guideLine.computeLineDistances();
          }
        });
      };

      const projectCallouts = (force = false) => {
        const api = sceneApiRef.current;
        if (!api || !api.assembly) return;
        const st = stateRef.current;
        if (!st.showCallouts || st.viewMode !== 'interactive3d') {
          if (force) setCallouts([]);
          return;
        }
        const now = performance.now();
        if (!force && now - lastCalloutSync < 48) return;
        lastCalloutSync = now;

        const w = container.clientWidth;
        const h = container.clientHeight;
        const next: ProjectedCallout[] = [];
        api.assembly.parts.forEach((part) => {
          const spec = st.model.parts.find((p) => p.id === part.id);
          if (!spec) return;
          if (!part.group.visible) return;
          if (st.isolatedPartId && st.isolatedPartId !== part.id) return;

          _vecA.copy(part.group.position);
          if (part.calloutOffset) {
            _vecA.addScaledVector(part.calloutOffset, 0.55 + api.currentExplode * 0.45);
          }
          _vecA.project(camera);
          const visible = _vecA.z > -1 && _vecA.z < 1 && _vecA.x > -1.04 && _vecA.x < 1.04 && _vecA.y > -1.04 && _vecA.y < 1.04;
          next.push({
            partId: part.id,
            number: spec.number,
            nameAr: spec.nameAr,
            x: (_vecA.x * 0.5 + 0.5) * w,
            y: (-_vecA.y * 0.5 + 0.5) * h,
            visible,
          });
        });
        setCallouts(next);
      };

      const afterDraw = (cb: () => void) => {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        if (!gl || !gl.fenceSync) {
          frameId = window.setTimeout(cb, 80);
          return;
        }
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (status === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      };

      const requestRender = () => {
        if (renderBusy) {
          renderDirty = true;
          return;
        }
        renderBusy = true;
        frameId = requestAnimationFrame(() => {
          const api = sceneApiRef.current;
          if (!api) {
            renderBusy = false;
            return;
          }
          const now = performance.now();
          const dt = Math.min((now - lastTime) / 1000, 0.05);
          lastTime = now;
          renderDirty = false;

          let needsMore = false;
          const st = stateRef.current;

          // Smooth auto-explode cycle
          if (st.isPlaying) {
            api.currentExplode += api.playDir * dt * 0.34;
            if (api.currentExplode >= 1) {
              api.currentExplode = 1;
              api.playDir = -1;
            } else if (api.currentExplode <= 0) {
              api.currentExplode = 0;
              api.playDir = 1;
            }
            st.onAutoExplodeChange?.(api.currentExplode);
            needsMore = true;
          } else {
            const diff = Math.abs(api.currentExplode - st.explode);
            if (diff > 0.002) {
              api.currentExplode = THREE.MathUtils.damp(api.currentExplode, st.explode, 9, dt);
              needsMore = true;
            } else {
              api.currentExplode = st.explode;
            }
          }

          if (api.assembly) {
            // Apply group visibility per subsystem
            const hidden = st.hiddenGroups;
            api.assembly.parts.forEach((part) => {
              const spec = st.model.parts.find((p) => p.id === part.id);
              const isHidden = Boolean(spec && hidden.includes(spec.groupAr));
              part.group.visible = !isHidden;
              if (part.guideLine) part.guideLine.visible = !isHidden && st.showGuides && api.currentExplode > 0.02;
            });
            updateExplodePositions(api.assembly, api.currentExplode, st.model.explodeSpread);
            api.assembly.guidesGroup.visible = st.showGuides && api.currentExplode > 0.02;
            if (st.simActive && api.assembly.animate) {
              api.assembly.animate(dt, now / 1000, true);
              needsMore = true;
            }
          }

          // Smooth camera preset transition
          if (api.cameraTransitioning) {
            camera.position.x = THREE.MathUtils.damp(camera.position.x, _camGoal.x, 7.5, dt);
            camera.position.y = THREE.MathUtils.damp(camera.position.y, _camGoal.y, 7.5, dt);
            camera.position.z = THREE.MathUtils.damp(camera.position.z, _camGoal.z, 7.5, dt);
            controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetGoal.x, 7.5, dt);
            controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetGoal.y, 7.5, dt);
            controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetGoal.z, 7.5, dt);
            if (
              camera.position.distanceTo(_camGoal) < 0.02 &&
              controls.target.distanceTo(_targetGoal) < 0.02
            ) {
              camera.position.copy(_camGoal);
              controls.target.copy(_targetGoal);
              api.cameraTransitioning = false;
            } else {
              needsMore = true;
            }
          }

          controls.update();
          renderer.render(scene, camera);
          projectCallouts(false);

          const done = () => {
            renderBusy = false;
            if (renderDirty || needsMore) requestRender();
          };
          if (isSoftwareGl) afterDraw(done);
          else done();
        });
      };

      const updateTheme = () => {
        const api = sceneApiRef.current;
        if (!api) return;
        const { isDark: dark, renderStyle: style } = stateRef.current;
        const isBp = style === 'blueprint';
        const bgHex = isBp ? 0x0f2544 : dark ? 0x0d192b : 0xf2f4f7;
        scene.background = new THREE.Color(bgHex);
        scene.fog = new THREE.Fog(bgHex, 18, 46);

        scene.remove(api.grid);
        api.grid.geometry.dispose();
        (api.grid.material as THREE.Material).dispose();
        const gMajor = isBp ? 0x2c568f : dark ? 0x243b5a : 0xb8c4d4;
        const gMinor = isBp ? 0x1b3c6b : dark ? 0x172942 : 0xd8dfe8;
        api.grid = new THREE.GridHelper(28, 28, gMajor, gMinor);
        api.grid.position.y = -0.02;
        scene.add(api.grid);

        (api.shadowPlane.material as THREE.MeshBasicMaterial).opacity = isBp || dark ? 0.3 : 0.52;
      };

      const updateStyle = () => {
        const api = sceneApiRef.current;
        if (!api || !api.assembly) return;
        const st = stateRef.current;
        applyVisualStyle(
          api.assembly,
          st.renderStyle,
          st.isDark,
          st.selectedPartId,
          api.hoveredId,
          st.isolatedPartId
        );
      };

      const loadModel = (m: ModelSpec) => {
        const api = sceneApiRef.current;
        if (!api) return;
        if (api.assembly) {
          scene.remove(api.assembly.root);
          api.assembly.dispose();
          api.assembly = null;
        }
        api.modelIdLoaded = m.id;
        api.hoveredId = null;
        api.cameraTransitioning = false;
        api.currentExplode = stateRef.current.explode;

        const attachBuilt = (built: BuiltAssembly) => {
          if (api.modelIdLoaded !== m.id) {
            built.dispose();
            return;
          }
          scene.add(built.root);
          api.assembly = built;
          camera.position.set(...m.defaultCameraPos);
          controls.target.set(...m.defaultTarget);
          controls.update();
          updateExplodePositions(built, api.currentExplode, m.explodeSpread);
          updateTheme();
          updateStyle();
          if (!isSoftwareGl) {
            renderer.compile(scene, camera);
          }
          projectCallouts(true);
          requestRender();
        };

        const ctx = createBuildContext(isSoftwareGl, maxAniso);
        if (m.externalAssetId && m.externalAssetFormat) {
          setLoadingAsset(true);
          loadExternalAssemblyById(m.externalAssetId, m.externalAssetFormat, ctx)
            .then((ext) => {
              setLoadingAsset(false);
              if (ext) {
                attachBuilt(ext);
              } else {
                attachBuilt(buildModelAssembly(m, ctx));
              }
            })
            .catch(() => {
              setLoadingAsset(false);
              attachBuilt(buildModelAssembly(m, ctx));
            });
          return;
        }

        setLoadingAsset(false);
        attachBuilt(buildModelAssembly(m, ctx));
      };

      sceneApiRef.current = {
        renderer,
        scene,
        camera,
        controls,
        grid,
        shadowPlane,
        assembly: null,
        modelIdLoaded: null,
        currentExplode: stateRef.current.explode,
        playDir: 1,
        hoveredId: null,
        cameraTransitioning: false,
        requestRender,
        loadModel,
        updateTheme,
        updateStyle,
      };

      // Stop scripted transition as soon as user interacts
      controls.addEventListener('start', () => {
        if (sceneApiRef.current) sceneApiRef.current.cameraTransitioning = false;
      });
      controls.addEventListener('change', requestRender);

      // Raycasting on clickable layer 1
      const raycaster = new THREE.Raycaster();
      raycaster.layers.set(1);
      const pointer = new THREE.Vector2();
      let downX = 0;
      let downY = 0;
      let lastMoveRaycast = 0;

      const pickPart = (ev: PointerEvent): string | null => {
        const api = sceneApiRef.current;
        if (!api || !api.assembly) return null;
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(api.assembly.root.children, true);
        for (const hit of hits) {
          if (!hit.object.visible) continue;
          const pid = hit.object.userData?.partId as string | undefined;
          if (!pid) continue;
          const spec = stateRef.current.model.parts.find((p) => p.id === pid);
          if (spec && stateRef.current.hiddenGroups.includes(spec.groupAr)) continue;
          if (stateRef.current.isolatedPartId && stateRef.current.isolatedPartId !== pid) continue;
          return pid;
        }
        return null;
      };

      const onPointerDown = (ev: PointerEvent) => {
        downX = ev.clientX;
        downY = ev.clientY;
      };

      const onPointerUp = (ev: PointerEvent) => {
        if (Math.hypot(ev.clientX - downX, ev.clientY - downY) > 6) return;
        const pid = pickPart(ev);
        stateRef.current.onSelectPart(pid);
      };

      const onPointerMove = (ev: PointerEvent) => {
        const now = performance.now();
        if (now - lastMoveRaycast < 60) return;
        lastMoveRaycast = now;
        const api = sceneApiRef.current;
        if (!api) return;
        const pid = pickPart(ev);
        if (pid !== api.hoveredId) {
          api.hoveredId = pid;
          renderer.domElement.style.cursor = pid ? 'pointer' : 'grab';
          if (pid) {
            const spec = stateRef.current.model.parts.find((p) => p.id === pid);
            setHoveredPartName(spec ? `${spec.number} · ${spec.nameAr}` : null);
          } else {
            setHoveredPartName(null);
          }
          api.updateStyle();
          api.requestRender();
        }
      };

      const onContextLost = (e: Event) => {
        e.preventDefault();
        setWebglFailed(true);
      };
      const onContextRestored = () => {
        setWebglFailed(false);
        requestRender();
      };

      renderer.domElement.addEventListener('pointerdown', onPointerDown);
      renderer.domElement.addEventListener('pointerup', onPointerUp);
      renderer.domElement.addEventListener('pointermove', onPointerMove);
      renderer.domElement.addEventListener('webglcontextlost', onContextLost);
      renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

      // ResizeObserver for crisp container tracking
      const ro = new ResizeObserver(() => {
        const w = container.clientWidth || 800;
        const h = container.clientHeight || 600;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        projectCallouts(true);
        requestRender();
      });
      ro.observe(container);

      // Load initial model
      loadModel(stateRef.current.model);

      return () => {
        ro.disconnect();
        cancelAnimationFrame(frameId);
        clearTimeout(frameId);
        renderer.domElement.removeEventListener('pointerdown', onPointerDown);
        renderer.domElement.removeEventListener('pointerup', onPointerUp);
        renderer.domElement.removeEventListener('pointermove', onPointerMove);
        renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
        renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
        controls.dispose();
        if (sceneApiRef.current?.assembly) {
          sceneApiRef.current.assembly.dispose();
        }
        shadowTex.dispose();
        shadowGeo.dispose();
        shadowMat.dispose();
        envTex.dispose();
        renderer.dispose();
        if (container.contains(renderer.domElement)) {
          container.removeChild(renderer.domElement);
        }
        sceneApiRef.current = null;
      };
    }, []);

    // Switch 3D model when prop changes
    useEffect(() => {
      const api = sceneApiRef.current;
      if (!api || api.modelIdLoaded === model.id) return;
      api.loadModel(model);
    }, [model]);

    // Sync explode/play/guides/simulation/groups
    useEffect(() => {
      const api = sceneApiRef.current;
      if (!api) return;
      api.requestRender();
    }, [explode, isPlaying, showGuides, showCallouts, viewMode, simActive, hiddenGroups]);

    // Sync visual style & theme & selection
    useEffect(() => {
      const api = sceneApiRef.current;
      if (!api) return;
      api.updateTheme();
      api.updateStyle();
      api.requestRender();
    }, [renderStyle, isDark, selectedPartId, isolatedPartId]);

    // Strictly resolve article image record by stable article ID
    const imageRecord = resolveArticleImage(model, imageOverrides);
    const isAr = (lang ?? 'ar') === 'ar';
    const currentPosterKey = `${model.id}:${imageRecord.imageUrl ?? ''}`;
    const hasValidPoster = Boolean(imageRecord.imageUrl) && posterFailedKey !== currentPosterKey;
    const isPosterVisible = viewMode === 'poster2d' && hasValidPoster;
    const captionText = imageRecord.imageVerified
      ? isAr
        ? 'رسم تفكيكي موثّق ومطابق للنموذج'
        : 'Verified exploded diagram matching this article'
      : imageRecord.imageStatus === 'suspected_mismatch'
        ? isAr
          ? 'تحذير: اشتباه عدم تطابق — قيد المراجعة الإدارية'
          : 'Warning: suspected mismatch — under review'
        : isAr
          ? 'صورة غير موثّقة بانتظار المراجعة — يتوفر التفكيك التفاعلي 3D أيضاً'
          : 'Unverified image pending review — interactive 3D explosion also available';

    return (
      <div className="relative h-full w-full overflow-hidden select-none">
        {/* Isolated WebGL canvas container (always mounted to preserve GL context) */}
        <div
          ref={mountRef}
          className={`h-full w-full ${isPosterVisible ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
          aria-label={`${isAr ? 'منصة عرض ثلاثي الأبعاد:' : '3D Viewport:'} ${isAr ? model.nameAr : model.nameEn}`}
        />

        {/* WebGL Fallback */}
        {webglFailed && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#F2F4F7] dark:bg-[#0D192B] p-6 text-center">
            {hasValidPoster && imageRecord.imageUrl ? (
              <>
                <img
                  src={imageRecord.imageUrl}
                  alt={imageRecord.imageAlt || (isAr ? model.nameAr : model.nameEn)}
                  referrerPolicy="no-referrer"
                  onError={() => setPosterFailedKey(currentPosterKey)}
                  className="max-h-[70vh] w-auto rounded-xl border border-[#D8DFE8] dark:border-[#284266] object-contain"
                />
                <p className="text-xs text-[#566170] dark:text-[#9BB0CA]">{captionText}</p>
              </>
            ) : (
              <div className="max-w-md space-y-2 rounded-xl border border-dashed border-[#D8DFE8] bg-white p-6 dark:border-[#284266] dark:bg-[#14253D]">
                <p className="text-sm font-semibold text-[#141920] dark:text-[#E6EEF8]">
                  {isAr ? model.nameAr : model.nameEn}
                </p>
                <p className="text-xs text-[#566170] dark:text-[#9BB0CA]">
                  {isAr
                    ? 'الرسم التفكيكي غير متوفر بعد، وتعذّر تشغيل العرض ثلاثي الأبعاد في هذا المتصفح.'
                    : 'Technical illustration not yet available, and 3D view could not initialize in this browser.'}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Loading Indicator for Lazy-Loaded External GLB/GLTF/OBJ/FBX CAD Models */}
        {loadingAsset && (
          <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center bg-[#F2F4F7]/80 dark:bg-[#0D192B]/80">
            <div className="flex items-center gap-3 rounded-xl border border-[#D8DFE8] bg-white px-5 py-3 shadow-sm dark:border-[#284266] dark:bg-[#14253D]">
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-[#1A52B8] border-t-transparent" />
              <span className="text-xs font-semibold text-[#141920] dark:text-[#E6EEF8]">
                {isAr ? 'جاري تحميل النموذج ثلاثي الأبعاد...' : 'Loading 3D model...'}
              </span>
            </div>
          </div>
        )}

        {/* Verified / Reviewed Exploded-View Photo Mode (only when an article image is assigned) */}
        {isPosterVisible && imageRecord.imageUrl && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#F2F4F7] dark:bg-[#0D192B] px-6 pt-28 pb-24 sm:px-10 sm:pt-24">
            <div className="relative flex min-h-0 max-h-full w-full max-w-5xl flex-1 items-center justify-center">
              <img
                src={imageRecord.imageUrl}
                alt={imageRecord.imageAlt || `${isAr ? 'صورة تفكيكية:' : 'Exploded view:'} ${isAr ? model.nameAr : model.nameEn}`}
                referrerPolicy="no-referrer"
                onError={() => setPosterFailedKey(currentPosterKey)}
                className="max-h-full max-w-full rounded-xl object-contain shadow-sm border border-[#D8DFE8] bg-white dark:border-[#284266] dark:bg-[#111E33]"
              />
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 text-center">
              <p
                className={`text-xs font-medium ${
                  imageRecord.imageStatus === 'suspected_mismatch'
                    ? 'text-[#C94A29]'
                    : !imageRecord.imageVerified
                      ? 'text-[#B45309] dark:text-[#F59E0B]'
                      : 'text-[#566170] dark:text-[#9BB0CA]'
                }`}
              >
                {captionText}
              </p>
              {onSwitchTo3D && (
                <button
                  type="button"
                  onClick={onSwitchTo3D}
                  className="rounded-md border border-[#1A52B8] bg-[#1A52B8] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#154399] dark:border-[#4C8BF5] dark:bg-[#4C8BF5] dark:text-[#0D192B] dark:hover:bg-[#6BA0F8] whitespace-nowrap"
                >
                  {isAr ? 'تشغيل التفكيك التفاعلي 3D' : 'Launch Interactive 3D'}
                </button>
              )}
            </div>
          </div>
        )}

        {/* Projected Numbered Callout Pins (semantic DOM, zero canvas text) */}
        {!isPosterVisible && !webglFailed && showCallouts && (
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {callouts.map((c) => {
              if (!c.visible) return null;
              const isSelected = c.partId === selectedPartId;
              return (
                <button
                  key={c.partId}
                  type="button"
                  onClick={() => onSelectPart(isSelected ? null : c.partId)}
                  style={{
                    transform: `translate(${Math.round(c.x)}px, ${Math.round(c.y)}px) translate(-50%, -50%)`,
                  }}
                  title={c.nameAr}
                  className={`pointer-events-auto absolute top-0 left-0 flex h-6 min-w-6 items-center justify-center rounded-full px-1.5 font-mono text-[10px] font-semibold tabular-nums transition-colors ${
                    isSelected
                      ? 'z-20 bg-[#C94A29] text-white ring-2 ring-white shadow-sm'
                      : 'z-10 bg-white/95 text-[#141920] border border-[#1A52B8]/50 hover:bg-[#1A52B8] hover:text-white dark:bg-[#14253D]/95 dark:text-[#E6EEF8] dark:border-[#5CA0F5]/60 dark:hover:bg-[#3A7CE0]'
                  }`}
                >
                  {c.number}
                </button>
              );
            })}
          </div>
        )}

        {/* Subtle hovered part label anchored near top-center (no backdrop-blur over WebGL) */}
        {!isPosterVisible && hoveredPartName && (
          <div className="pointer-events-none absolute top-20 left-1/2 -translate-x-1/2 rounded-md border border-[#D8DFE8] bg-white/95 px-3 py-1 text-xs font-medium text-[#141920] shadow-xs dark:border-[#284266] dark:bg-[#14253D]/95 dark:text-[#E6EEF8]">
            {hoveredPartName}
          </div>
        )}
      </div>
    );
  }
);

// Suppress unused warning helper reference if needed
void _vecB;
