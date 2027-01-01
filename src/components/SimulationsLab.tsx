import { ArrowLeft, ArrowRight, Pause, Play, RotateCcw } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { makeGearGeometry } from '@/src/scene/builders/helpers';
import type { Language, SimulationId } from '@/src/types/encyclopedia';
import type { ModelId } from '@/src/types/exploded';

interface SimulationsLabProps {
  lang: Language;
  isDark: boolean;
  initialSimId?: SimulationId;
  onSelectSim?: (id: SimulationId) => void;
  onOpenModel: (id: ModelId) => void;
}

interface SimMeta {
  id: SimulationId;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
  paramAr: string;
  paramEn: string;
  paramUnit: string;
  linkedModelId: ModelId;
  formula: string;
}

const SIM_LIST: SimMeta[] = [
  {
    id: 'piston_4stroke',
    titleAr: 'محرك الاحتراق رباعي الأشواط',
    titleEn: '4-Stroke Piston Engine',
    descAr: 'حركة ميكانيكية حقيقية لآلية المرفق وذراع التوصيل والصمامين مع شرارة الإشعال عبر دورة 720°.',
    descEn: 'Real slider-crank kinematics with timed intake/exhaust valves and spark ignition across 720°.',
    paramAr: 'نسبة الحمل',
    paramEn: 'Throttle Load',
    paramUnit: '%',
    linkedModelId: 'car',
    formula: 'y = r·cos(θ) + √(L² − r²·sin²(θ))',
  },
  {
    id: 'gear_train',
    titleAr: 'مجموعة التروس المتعشقة',
    titleEn: 'Meshing Gear Train',
    descAr: 'تعشيق فعلي بين ترس قائد (12 سناً) وترس مقاد (24 سناً) بنقل عكسي ومضاعفة العزم 2:1.',
    descEn: 'True 12T driver meshing a 24T driven gear counter-rotating at exact 2:1 torque multiplication.',
    paramAr: 'عزم الدخل',
    paramEn: 'Input Torque',
    paramUnit: 'N·m',
    linkedModelId: 'watch',
    formula: 'τ₂ / τ₁ = N₂ / N₁ = 2.0',
  },
  {
    id: 'disc_brake',
    titleAr: 'المكابح القرصية الهيدروليكية',
    titleEn: 'Hydraulic Disc Brake',
    descAr: 'تحكم فعلي بضغط الفحمات على القرص الدوّار مع تمثيل الارتفاع الحراري الناتج عن الاحتكاك.',
    descEn: 'Interactive caliper clamping pads against a spinning ventilated rotor with thermal glow.',
    paramAr: 'قوة الكبح الهيدروليكي',
    paramEn: 'Clamp Force',
    paramUnit: '%',
    linkedModelId: 'car',
    formula: 'F₂ = F₁ · (A₂ / A₁)',
  },
  {
    id: 'electric_motor',
    titleAr: 'المحرك الكهربائي الحثي',
    titleEn: 'AC Induction Motor',
    descAr: 'مجال مغناطيسي دوّار حول الثابت يحرّض دوران القفص السنجابي بانزلاق واقعي.',
    descEn: 'Rotating stator magnetic flux inducing realistic slip rotation on a squirrel-cage rotor.',
    paramAr: 'تردد التغذية',
    paramEn: 'Supply Freq',
    paramUnit: 'Hz',
    linkedModelId: 'train',
    formula: 'N_s = 120·f / P',
  },
  {
    id: 'centrifugal_pump',
    titleAr: 'المضخة الطاردة المركزية',
    titleEn: 'Centrifugal Pump',
    descAr: 'دافعة منحنية الشفرات داخل حلزون شفاف تدفع جزيئات المائع شعاعياً نحو أنبوب الطرد.',
    descEn: 'Curved impeller blades accelerating fluid particles radially inside a transparent volute.',
    paramAr: 'كثافة التدفق',
    paramEn: 'Flow Load',
    paramUnit: '%',
    linkedModelId: 'jet_engine',
    formula: 'H = (v₂² − v₁²) / 2g',
  },
  {
    id: 'air_compressor',
    titleAr: 'ضاغط الهواء الترددي',
    titleEn: 'Reciprocating Air Compressor',
    descAr: 'مكبس يضغط الهواء داخل أسطوانة مزعنفة مع عمل صمامي السحب والطرد وتغيّر ضغط الحجرة.',
    descEn: 'Finned compressor cylinder with slider-crank piston, animated check valves, and live pressure.',
    paramAr: 'مقاومة الخزان',
    paramEn: 'Tank Load',
    paramUnit: '%',
    linkedModelId: 'ext-0441',
    formula: 'P₁·V₁^n = P₂·V₂^n',
  },
];

function detectSoftwareGl(gl: WebGLRenderingContext | WebGL2RenderingContext): boolean {
  try {
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    if (!dbg) return false;
    const renderer = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '');
    return /SwiftShader|llvmpipe|Software|Mesa/i.test(renderer);
  } catch {
    return false;
  }
}

export function SimulationsLab({
  lang,
  isDark,
  initialSimId = 'piston_4stroke',
  onSelectSim,
  onOpenModel,
}: SimulationsLabProps) {
  const [simId, setSimId] = useState<SimulationId>(initialSimId);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1.0);
  const [paramVal, setParamVal] = useState(55);
  const [readout, setReadout] = useState<{ label: string; value: string }[]>([]);

  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({ playing: true, speed: 1.0, paramVal: 55, isDark });
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const defaultCamRef = useRef<{ pos: [number, number, number]; target: [number, number, number] }>({
    pos: [4.6, 2.8, 5.2],
    target: [0, 0.2, 0],
  });

  const isAr = lang === 'ar';
  const activeSim = SIM_LIST.find((s) => s.id === simId) ?? SIM_LIST[0];
  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;

  useEffect(() => {
    setSimId(initialSimId);
  }, [initialSimId]);

  useEffect(() => {
    stateRef.current = { playing, speed, paramVal, isDark };
  }, [playing, speed, paramVal, isDark]);

  // Main Three.js Simulation Viewport
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 260);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    const isSoftGl = detectSoftwareGl(renderer.getContext());
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSoftGl ? 1 : 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = !isSoftGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(stateRef.current.isDark ? 0x0d192b : 0xf2f4f7);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 80);
    const camPos: [number, number, number] =
      simId === 'gear_train'
        ? [0.4, 1.3, 5.4]
        : simId === 'centrifugal_pump'
          ? [3.2, 2.2, 4.6]
          : simId === 'disc_brake'
            ? [3.8, 2.0, 4.2]
            : [4.2, 2.2, 4.8];
    camera.position.set(...camPos);
    cameraRef.current = camera;
    defaultCamRef.current = { pos: camPos, target: [0, 0.15, 0] };

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = 2.0;
    controls.maxDistance = 14.0;
    controls.target.set(0, 0.15, 0);
    controls.update();
    controlsRef.current = controls;

    // Studio drafting lighting
    const hemi = new THREE.HemisphereLight(0xffffff, 0x3b4d66, 0.95);
    scene.add(hemi);
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.1);
    keyLight.position.set(5, 8, 6);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x88b8ff, 0.75);
    rimLight.position.set(-5, 3, -4);
    scene.add(rimLight);

    const grid = new THREE.GridHelper(12, 24, 0x1a52b8, 0xb8c4d4);
    grid.position.y = -1.65;
    (grid.material as THREE.Material).opacity = 0.3;
    (grid.material as THREE.Material).transparent = true;
    scene.add(grid);

    const disposables: { dispose: () => void }[] = [];
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    const simGroup = new THREE.Group();
    scene.add(simGroup);

    const metalMat = (color: number, roughness = 0.32, metalness = 0.85) =>
      track(new THREE.MeshPhysicalMaterial({ color, roughness, metalness }));
    const glassMat = (color: number, opacity = 0.24) =>
      track(
        new THREE.MeshPhysicalMaterial({
          color,
          roughness: 0.15,
          metalness: 0.05,
          transparent: true,
          opacity,
          depthWrite: false,
        })
      );

    // Simulation update callback
    let updateSim = (_dt: number, _t: number) => {};
    let lastHudUpdate = 0;

    if (simId === 'piston_4stroke') {
      const r = 0.56; // crank radius
      const L = 1.48; // connecting rod length

      // Cutaway cylinder liner
      const cylGeo = track(new THREE.CylinderGeometry(0.76, 0.76, 2.15, 32, 1, true));
      const cylMesh = new THREE.Mesh(cylGeo, glassMat(0x8ea9c9, 0.28));
      cylMesh.position.y = 0.85;
      simGroup.add(cylMesh);

      // Cylinder head cap
      const headGeo = track(new THREE.CylinderGeometry(0.84, 0.84, 0.24, 32));
      const headMesh = new THREE.Mesh(headGeo, metalMat(0x2e3b4e, 0.45, 0.65));
      headMesh.position.y = 1.98;
      simGroup.add(headMesh);

      // Spark plug + flash bulb
      const plugGeo = track(new THREE.CylinderGeometry(0.08, 0.08, 0.42, 16));
      const plugMesh = new THREE.Mesh(plugGeo, metalMat(0xe5e7eb, 0.25, 0.3));
      plugMesh.position.y = 2.18;
      simGroup.add(plugMesh);

      const sparkMat = track(
        new THREE.MeshBasicMaterial({ color: 0xffaa22, transparent: true, opacity: 0 })
      );
      const sparkMesh = new THREE.Mesh(track(new THREE.SphereGeometry(0.28, 16, 16)), sparkMat);
      sparkMesh.position.y = 1.72;
      simGroup.add(sparkMesh);

      // Intake (blue) & Exhaust (orange) valves
      const valveGeo = track(new THREE.CylinderGeometry(0.04, 0.16, 0.68, 16));
      const intakeValve = new THREE.Mesh(valveGeo, metalMat(0x2563eb, 0.35, 0.7));
      intakeValve.position.set(-0.34, 2.02, 0);
      simGroup.add(intakeValve);
      const exhaustValve = new THREE.Mesh(valveGeo, metalMat(0xc94a29, 0.35, 0.7));
      exhaustValve.position.set(0.34, 2.02, 0);
      simGroup.add(exhaustValve);

      // Chamber gas tint
      const chamberMat = track(
        new THREE.MeshBasicMaterial({ color: 0x3b82f6, transparent: true, opacity: 0.18 })
      );
      const chamberMesh = new THREE.Mesh(track(new THREE.CylinderGeometry(0.7, 0.7, 1, 24)), chamberMat);
      simGroup.add(chamberMesh);

      // Piston
      const pistonGeo = track(new THREE.CylinderGeometry(0.68, 0.68, 0.56, 32));
      const piston = new THREE.Mesh(pistonGeo, metalMat(0xcbd5e1, 0.26, 0.9));
      simGroup.add(piston);

      // Crankshaft disk + pin
      const crankGroup = new THREE.Group();
      crankGroup.position.set(0, -0.78, 0);
      const web = new THREE.Mesh(track(new THREE.CylinderGeometry(0.72, 0.72, 0.22, 32)), metalMat(0x334155, 0.4, 0.8));
      web.rotation.x = Math.PI / 2;
      crankGroup.add(web);
      const shaft = new THREE.Mesh(track(new THREE.CylinderGeometry(0.16, 0.16, 1.3, 18)), metalMat(0x94a3b8, 0.28, 0.9));
      shaft.rotation.x = Math.PI / 2;
      crankGroup.add(shaft);
      const pin = new THREE.Mesh(track(new THREE.CylinderGeometry(0.11, 0.11, 0.48, 16)), metalMat(0xc94a29, 0.3, 0.85));
      pin.rotation.x = Math.PI / 2;
      pin.position.set(0, r, 0);
      crankGroup.add(pin);
      simGroup.add(crankGroup);

      // Connecting rod
      const rodGroup = new THREE.Group();
      const rodBar = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, L, 0.16)), metalMat(0x64748b, 0.32, 0.88));
      rodBar.position.y = L / 2;
      rodGroup.add(rodBar);
      simGroup.add(rodGroup);

      let theta = 0; // 0 to 4*PI (720°)
      updateSim = (dt, now) => {
        const s = stateRef.current;
        const omega = 2.6 * s.speed * (0.55 + s.paramVal / 120);
        if (s.playing) theta = (theta + omega * dt) % (Math.PI * 4);

        const crankX = r * Math.sin(theta);
        const crankY = r * Math.cos(theta);
        const pistonOffset = Math.sqrt(L * L - crankX * crankX);
        const pistonY = -0.78 + crankY + pistonOffset;

        crankGroup.rotation.z = -theta;
        piston.position.y = pistonY;

        rodGroup.position.set(crankX, -0.78 + crankY, 0.16);
        rodGroup.rotation.z = Math.atan2(crankX, pistonOffset);

        // Chamber volume between piston top and head bottom
        const topHead = 1.86;
        const pTop = pistonY + 0.28;
        const h = Math.max(0.08, topHead - pTop);
        chamberMesh.scale.y = h;
        chamberMesh.position.y = pTop + h / 2;

        // 4-stroke cycle phases (0..4π):
        // 0..π: Intake, π..2π: Compression, 2π..3π: Power, 3π..4π: Exhaust
        const deg720 = (theta * 180) / Math.PI;
        let strokeName = '';
        if (deg720 < 180) {
          strokeName = isAr ? 'سحب (Intake)' : 'Intake';
          intakeValve.position.y = 2.02 - 0.16 * Math.sin(theta);
          exhaustValve.position.y = 2.02;
          chamberMat.color.setHex(0x38bdf8);
          chamberMat.opacity = 0.22;
          sparkMat.opacity = 0;
        } else if (deg720 < 360) {
          strokeName = isAr ? 'انضغاط (Compression)' : 'Compression';
          intakeValve.position.y = 2.02;
          exhaustValve.position.y = 2.02;
          chamberMat.color.setHex(0xf59e0b);
          chamberMat.opacity = 0.18 + 0.35 * ((deg720 - 180) / 180);
          sparkMat.opacity = deg720 > 346 ? 0.95 : 0;
        } else if (deg720 < 540) {
          strokeName = isAr ? 'قدرة (Power)' : 'Power';
          intakeValve.position.y = 2.02;
          exhaustValve.position.y = 2.02;
          const p = (deg720 - 360) / 180;
          chamberMat.color.setHex(0xef4444);
          chamberMat.opacity = Math.max(0.14, 0.65 * (1 - p));
          sparkMat.opacity = deg720 < 382 ? 0.9 : 0;
        } else {
          strokeName = isAr ? 'عادم (Exhaust)' : 'Exhaust';
          intakeValve.position.y = 2.02;
          exhaustValve.position.y = 2.02 - 0.16 * Math.sin(theta - Math.PI * 3);
          chamberMat.color.setHex(0x64748b);
          chamberMat.opacity = 0.24;
          sparkMat.opacity = 0;
        }

        if (now - lastHudUpdate > 80) {
          lastHudUpdate = now;
          const rpm = Math.round((omega * 60) / (Math.PI * 2) * 18);
          setReadout([
            { label: isAr ? 'الشوط الحالي' : 'Stroke', value: strokeName },
            { label: isAr ? 'زاوية المرفق' : 'Crank Angle', value: `${Math.round(deg720)}°` },
            { label: isAr ? 'السرعة المكافئة' : 'Speed', value: `${rpm} RPM` },
          ]);
        }
      };
    } else if (simId === 'gear_train') {
      const r1 = 0.72;
      const r2 = 1.44;
      const dist = r1 + r2 + 0.08;

      const driverGeo = track(makeGearGeometry(r1 + 0.14, r1 - 0.04, 0.18, 12, 0.36));
      const driver = new THREE.Mesh(driverGeo, metalMat(0xc94a29, 0.32, 0.78));
      driver.position.set(-dist / 2, 0.2, 0);
      simGroup.add(driver);

      const drivenGeo = track(makeGearGeometry(r2 + 0.14, r2 - 0.04, 0.28, 24, 0.36));
      const driven = new THREE.Mesh(drivenGeo, metalMat(0x1a52b8, 0.3, 0.8));
      driven.position.set(dist / 2, 0.2, 0);
      // Offset phase by half tooth so teeth interleave cleanly
      driven.rotation.z = Math.PI / 24;
      simGroup.add(driven);

      const axleGeo = track(new THREE.CylinderGeometry(0.14, 0.14, 1.1, 18));
      const ax1 = new THREE.Mesh(axleGeo, metalMat(0x94a3b8, 0.22, 0.92));
      ax1.rotation.x = Math.PI / 2;
      ax1.position.copy(driver.position);
      simGroup.add(ax1);

      const ax2 = new THREE.Mesh(axleGeo, metalMat(0x94a3b8, 0.22, 0.92));
      ax2.rotation.x = Math.PI / 2;
      ax2.position.copy(driven.position);
      simGroup.add(ax2);

      const base = new THREE.Mesh(track(new THREE.BoxGeometry(4.8, 0.22, 1.2)), metalMat(0x334155, 0.55, 0.5));
      base.position.set(0, -1.45, 0);
      simGroup.add(base);

      let angle = 0;
      updateSim = (dt, now) => {
        const s = stateRef.current;
        const w1 = 2.0 * s.speed;
        if (s.playing) angle += w1 * dt;
        driver.rotation.z = angle;
        driven.rotation.z = -angle * 0.5 + Math.PI / 24;

        if (now - lastHudUpdate > 90) {
          lastHudUpdate = now;
          const inTorque = Math.round(s.paramVal * 1.4);
          setReadout([
            { label: isAr ? 'نسبة التروس' : 'Gear Ratio', value: '2 : 1 (24T / 12T)' },
            { label: isAr ? 'عزم الدخل' : 'Input Torque', value: `${inTorque} N·m` },
            { label: isAr ? 'عزم الخرج' : 'Output Torque', value: `${inTorque * 2} N·m` },
          ]);
        }
      };
    } else if (simId === 'disc_brake') {
      const discGroup = new THREE.Group();
      const discMat = track(
        new THREE.MeshPhysicalMaterial({
          color: 0xa0aab8,
          roughness: 0.28,
          metalness: 0.92,
          emissive: 0xff4500,
          emissiveIntensity: 0,
        })
      );
      const rotor = new THREE.Mesh(track(new THREE.CylinderGeometry(1.55, 1.55, 0.16, 48)), discMat);
      rotor.rotation.x = Math.PI / 2;
      discGroup.add(rotor);

      const hat = new THREE.Mesh(track(new THREE.CylinderGeometry(0.62, 0.62, 0.34, 32)), metalMat(0x273244, 0.4, 0.7));
      hat.rotation.x = Math.PI / 2;
      discGroup.add(hat);

      // Drilled ventilation dots for clear rotational feedback
      const holeMat = track(new THREE.MeshBasicMaterial({ color: 0x1e293b }));
      const holeGeo = track(new THREE.CylinderGeometry(0.055, 0.055, 0.18, 10));
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const h1 = new THREE.Mesh(holeGeo, holeMat);
        h1.rotation.x = Math.PI / 2;
        h1.position.set(Math.cos(a) * 1.18, Math.sin(a) * 1.18, 0);
        discGroup.add(h1);
      }
      simGroup.add(discGroup);

      // Caliper bridge
      const caliper = new THREE.Mesh(track(new THREE.BoxGeometry(0.76, 1.05, 0.72)), metalMat(0xc94a29, 0.35, 0.4));
      caliper.position.set(1.22, 0.2, 0);
      simGroup.add(caliper);

      // Two moving brake pads
      const padGeo = track(new THREE.BoxGeometry(0.58, 0.76, 0.1));
      const padFront = new THREE.Mesh(padGeo, metalMat(0x3f444c, 0.85, 0.1));
      const padBack = new THREE.Mesh(padGeo, metalMat(0x3f444c, 0.85, 0.1));
      padFront.position.set(1.18, 0.2, 0.26);
      padBack.position.set(1.18, 0.2, -0.26);
      simGroup.add(padFront, padBack);

      let discAngle = 0;
      let heat = 0;
      updateSim = (dt, now) => {
        const s = stateRef.current;
        const clamp = s.paramVal / 100;
        const targetSpeed = Math.max(0.25, 3.8 * s.speed * (1 - clamp * 0.72));
        if (s.playing) discAngle += targetSpeed * dt;
        discGroup.rotation.z = discAngle;

        const gap = 0.24 - clamp * 0.11;
        padFront.position.z = gap;
        padBack.position.z = -gap;

        const targetHeat = clamp * s.speed * 0.95;
        heat += (targetHeat - heat) * Math.min(1, dt * 2.5);
        discMat.emissiveIntensity = heat * 0.95;

        if (now - lastHudUpdate > 90) {
          lastHudUpdate = now;
          const tempC = Math.round(35 + heat * 460);
          setReadout([
            { label: isAr ? 'قوة الكبح' : 'Clamp Force', value: `${Math.round(clamp * 100)}%` },
            { label: isAr ? 'خلوص الفحمات' : 'Pad Gap', value: `${((1 - clamp) * 1.4).toFixed(2)} mm` },
            { label: isAr ? 'حرارة القرص' : 'Rotor Temp', value: `${tempC} °C` },
          ]);
        }
      };
    } else if (simId === 'electric_motor') {
      // Stator cutaway ring
      const stator = new THREE.Mesh(
        track(new THREE.CylinderGeometry(1.48, 1.48, 1.65, 36, 1, true)),
        glassMat(0x475569, 0.34)
      );
      stator.rotation.x = Math.PI / 2;
      simGroup.add(stator);

      // 6 Copper winding coils around stator
      const coilGeo = track(new THREE.BoxGeometry(0.4, 0.26, 1.45));
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const coil = new THREE.Mesh(coilGeo, metalMat(0xb45309, 0.3, 0.85));
        coil.position.set(Math.cos(a) * 1.24, Math.sin(a) * 1.24, 0);
        coil.rotation.z = a + Math.PI / 2;
        simGroup.add(coil);
      }

      // Squirrel cage rotor
      const rotorGroup = new THREE.Group();
      const core = new THREE.Mesh(track(new THREE.CylinderGeometry(0.76, 0.76, 1.4, 28)), metalMat(0x94a3b8, 0.28, 0.9));
      core.rotation.x = Math.PI / 2;
      rotorGroup.add(core);
      const shaft = new THREE.Mesh(track(new THREE.CylinderGeometry(0.18, 0.18, 2.7, 20)), metalMat(0x334155, 0.32, 0.92));
      shaft.rotation.x = Math.PI / 2;
      rotorGroup.add(shaft);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const bar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.05, 0.05, 1.48, 8)), metalMat(0xcbd5e1, 0.22, 0.95));
        bar.rotation.x = Math.PI / 2;
        bar.position.set(Math.cos(a) * 0.77, Math.sin(a) * 0.77, 0);
        rotorGroup.add(bar);
      }
      simGroup.add(rotorGroup);

      // Rotating magnetic flux arrow ring
      const fluxGroup = new THREE.Group();
      const fluxArrow = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 1.95, 0.08)), track(new THREE.MeshBasicMaterial({ color: 0x3b82f6, transparent: true, opacity: 0.72 })));
      fluxGroup.add(fluxArrow);
      const north = new THREE.Mesh(track(new THREE.SphereGeometry(0.15, 12, 12)), track(new THREE.MeshBasicMaterial({ color: 0xc94a29 })));
      north.position.y = 0.98;
      fluxGroup.add(north);
      const south = new THREE.Mesh(track(new THREE.SphereGeometry(0.15, 12, 12)), track(new THREE.MeshBasicMaterial({ color: 0x1a52b8 })));
      south.position.y = -0.98;
      fluxGroup.add(south);
      simGroup.add(fluxGroup);

      let syncAngle = 0;
      let rotorAngle = 0;
      updateSim = (dt, now) => {
        const s = stateRef.current;
        const freq = Math.round(15 + s.paramVal * 0.65); // 15..80 Hz
        const syncOmega = (freq / 50) * 3.8 * s.speed;
        const slip = 0.06;
        if (s.playing) {
          syncAngle += syncOmega * dt;
          rotorAngle += syncOmega * (1 - slip) * dt;
        }
        fluxGroup.rotation.z = syncAngle;
        rotorGroup.rotation.z = rotorAngle;

        if (now - lastHudUpdate > 90) {
          lastHudUpdate = now;
          const ns = Math.round((120 * freq) / 4);
          const nr = Math.round(ns * (1 - slip));
          setReadout([
            { label: isAr ? 'التردد' : 'Frequency', value: `${freq} Hz` },
            { label: isAr ? 'السرعة التزامنية' : 'Sync Speed', value: `${ns} RPM` },
            { label: isAr ? 'سرعة الدوار' : 'Rotor Speed', value: `${nr} RPM` },
          ]);
        }
      };
    } else if (simId === 'centrifugal_pump') {
      // Transparent volute casing
      const volute = new THREE.Mesh(
        track(new THREE.TorusGeometry(1.18, 0.42, 20, 48)),
        glassMat(0x0ea5e9, 0.25)
      );
      simGroup.add(volute);

      // Tangential discharge nozzle
      const pipe = new THREE.Mesh(track(new THREE.CylinderGeometry(0.28, 0.28, 1.85, 20)), glassMat(0x0284c7, 0.3));
      pipe.position.set(1.18, 1.25, 0);
      simGroup.add(pipe);

      // Impeller hub + 6 curved vanes
      const impGroup = new THREE.Group();
      const hub = new THREE.Mesh(track(new THREE.CylinderGeometry(0.32, 0.32, 0.48, 24)), metalMat(0x334155, 0.35, 0.85));
      hub.rotation.x = Math.PI / 2;
      impGroup.add(hub);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const vane = new THREE.Mesh(track(new THREE.BoxGeometry(0.76, 0.1, 0.38)), metalMat(0xc94a29, 0.3, 0.78));
        vane.position.set(Math.cos(a) * 0.56, Math.sin(a) * 0.56, 0);
        vane.rotation.z = a - 0.38;
        impGroup.add(vane);
      }
      simGroup.add(impGroup);

      // Fluid particle stream (36 spheres)
      const pCount = 36;
      const particles: { mesh: THREE.Mesh; u: number; lane: number }[] = [];
      const pGeo = track(new THREE.SphereGeometry(0.085, 10, 10));
      const pMat = track(new THREE.MeshBasicMaterial({ color: 0x0284c7 }));
      for (let i = 0; i < pCount; i++) {
        const m = new THREE.Mesh(pGeo, pMat);
        simGroup.add(m);
        particles.push({ mesh: m, u: i / pCount, lane: ((i % 3) - 1) * 0.1 });
      }

      let impAngle = 0;
      updateSim = (dt, now) => {
        const s = stateRef.current;
        const flowSpeed = 0.55 + s.paramVal / 100;
        if (s.playing) impAngle += 3.6 * s.speed * flowSpeed * dt;
        impGroup.rotation.z = impAngle;

        for (const p of particles) {
          if (s.playing) p.u = (p.u + dt * 0.42 * s.speed * flowSpeed) % 1;
          if (p.u < 0.72) {
            const k = p.u / 0.72;
            const ang = k * Math.PI * 2.15;
            const rad = 0.25 + k * 0.96;
            p.mesh.position.set(Math.cos(ang) * rad, Math.sin(ang) * rad, p.lane);
          } else {
            const k = (p.u - 0.72) / 0.28;
            p.mesh.position.set(1.18 + p.lane * 0.7, 0.25 + k * 2.0, 0);
          }
        }

        if (now - lastHudUpdate > 90) {
          lastHudUpdate = now;
          const headM = (4.2 + flowSpeed * 18.5).toFixed(1);
          const lpm = Math.round(60 + flowSpeed * 220);
          setReadout([
            { label: isAr ? 'التدفق' : 'Flow Rate', value: `${lpm} L/min` },
            { label: isAr ? 'ضغط الرفع' : 'Head Pressure', value: `${headM} m` },
            { label: isAr ? 'سرعة الدافعة' : 'Impeller', value: `${Math.round(900 * flowSpeed * s.speed)} RPM` },
          ]);
        }
      };
    } else if (simId === 'air_compressor') {
      const r = 0.5;
      const L = 1.42;

      // Finned cooling cylinder
      const cyl = new THREE.Mesh(track(new THREE.CylinderGeometry(0.72, 0.72, 1.9, 28, 1, true)), glassMat(0x64748b, 0.26));
      cyl.position.y = 0.78;
      simGroup.add(cyl);

      for (let i = 0; i < 4; i++) {
        const fin = new THREE.Mesh(track(new THREE.TorusGeometry(0.78, 0.035, 8, 28)), metalMat(0x475569, 0.42, 0.75));
        fin.rotation.x = Math.PI / 2;
        fin.position.y = 0.65 + i * 0.34;
        simGroup.add(fin);
      }

      const chamberMat = track(new THREE.MeshBasicMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.2 }));
      const chamber = new THREE.Mesh(track(new THREE.CylinderGeometry(0.66, 0.66, 1, 20)), chamberMat);
      simGroup.add(chamber);

      const piston = new THREE.Mesh(track(new THREE.CylinderGeometry(0.64, 0.64, 0.52, 28)), metalMat(0xcbd5e1, 0.26, 0.9));
      simGroup.add(piston);

      const inValve = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.08, 0.28)), metalMat(0x1a52b8, 0.3, 0.6));
      inValve.position.set(-0.34, 1.76, 0);
      simGroup.add(inValve);
      const outValve = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.08, 0.28)), metalMat(0xc94a29, 0.3, 0.6));
      outValve.position.set(0.34, 1.76, 0);
      simGroup.add(outValve);

      const crankGroup = new THREE.Group();
      crankGroup.position.set(0, -0.78, 0);
      const wheel = new THREE.Mesh(track(new THREE.CylinderGeometry(0.64, 0.64, 0.22, 28)), metalMat(0x334155, 0.4, 0.8));
      wheel.rotation.x = Math.PI / 2;
      crankGroup.add(wheel);
      simGroup.add(crankGroup);

      const rodGroup = new THREE.Group();
      const rod = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, L, 0.14)), metalMat(0x64748b, 0.3, 0.88));
      rod.position.y = L / 2;
      rodGroup.add(rod);
      simGroup.add(rodGroup);

      let theta = 0;
      updateSim = (dt, now) => {
        const s = stateRef.current;
        if (s.playing) theta = (theta + 2.4 * s.speed * dt) % (Math.PI * 2);
        const cx = r * Math.sin(theta);
        const cy = r * Math.cos(theta);
        const pOff = Math.sqrt(L * L - cx * cx);
        const py = -0.78 + cy + pOff;

        crankGroup.rotation.z = -theta;
        piston.position.y = py;
        rodGroup.position.set(cx, -0.78 + cy, 0.14);
        rodGroup.rotation.z = Math.atan2(cx, pOff);

        const h = Math.max(0.12, 1.72 - (py + 0.26));
        chamber.scale.y = h;
        chamber.position.y = py + 0.26 + h / 2;

        const ratio = Math.min(1, 0.15 / h + 0.25);
        const bar = 1 + ratio * (2 + s.paramVal * 0.08);
        chamberMat.color.setHex(Math.sin(theta) > 0 ? 0x0ea5e9 : 0xf59e0b);
        chamberMat.opacity = 0.14 + ratio * 0.45;
        inValve.position.y = Math.sin(theta) > 0.25 ? 1.66 : 1.76;
        outValve.position.y = Math.sin(theta) < -0.55 ? 1.88 : 1.76;

        if (now - lastHudUpdate > 90) {
          lastHudUpdate = now;
          setReadout([
            { label: isAr ? 'الطور' : 'Phase', value: Math.sin(theta) > 0 ? (isAr ? 'سحب' : 'Suction') : (isAr ? 'انضغاط وطرد' : 'Compress') },
            { label: isAr ? 'ضغط الحجرة' : 'Pressure', value: `${bar.toFixed(1)} bar` },
            { label: isAr ? 'الحجم النسبي' : 'Clearance', value: `${Math.round((h / 1.15) * 100)}%` },
          ]);
        }
      };
    }

    const ro = new ResizeObserver(() => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 300);
      const h = Math.max(container.clientHeight, 240);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    let raf = 0;
    let disposed = false;
    let prevTime = performance.now();
    let softDelay = false;

    const tick = (now: number) => {
      if (disposed) return;
      raf = requestAnimationFrame(tick);
      if (softDelay) return;

      const dt = Math.min((now - prevTime) / 1000, 0.05);
      prevTime = now;

      scene.background = new THREE.Color(stateRef.current.isDark ? 0x0d192b : 0xf2f4f7);
      controls.update();
      updateSim(dt, now);
      renderer.render(scene, camera);

      if (isSoftGl) {
        softDelay = true;
        setTimeout(() => {
          softDelay = false;
        }, 42);
      }
    };
    raf = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      controls.dispose();
      disposables.forEach((d) => {
        try {
          d.dispose();
        } catch {
          // ignore
        }
      });
      envTarget.dispose();
      renderer.dispose();
      container.innerHTML = '';
    };
  }, [simId, isAr]);

  const handleResetCam = () => {
    const c = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!c || !ctrl) return;
    c.position.set(...defaultCamRef.current.pos);
    ctrl.target.set(...defaultCamRef.current.target);
    ctrl.update();
  };

  return (
    <main className="mx-auto w-full max-w-[1280px] px-5 pt-24 pb-12 sm:px-8">
      <div className="flex flex-col gap-4 border-b border-[#D8DFE8] pb-6 dark:border-[#284266] md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-medium text-[#1A52B8] dark:text-[#6CB0FF]">
            {isAr
              ? 'مختبر المحاكاة الحركية ثلاثية الأبعاد · 6 آليات فيزيائية حية'
              : '3D Kinematic Simulations Lab · 6 Real-Time Mechanisms'}
          </p>
          <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-[#141920] dark:text-[#E6EEF8]">
            {isAr ? activeSim.titleAr : activeSim.titleEn}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-[#566170] dark:text-[#9BB0CA]">
            {isAr ? activeSim.descAr : activeSim.descEn}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onOpenModel(activeSim.linkedModelId)}
          className="flex shrink-0 items-center gap-1.5 rounded-lg border border-[#D8DFE8] bg-white px-4 py-2 text-xs font-semibold text-[#141920] transition-colors hover:border-[#1A52B8] dark:border-[#284266] dark:bg-[#14253D] dark:text-[#E6EEF8] whitespace-nowrap"
        >
          <span>{isAr ? 'افتح الرسم التفكيكي المرتبط' : 'Open Linked Exploded View'}</span>
          <ArrowIcon className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Simulation Selector Strip */}
      <div className="thin-scroll mt-5 flex items-center gap-1.5 overflow-x-auto pb-2">
        {SIM_LIST.map((sim) => {
          const active = sim.id === simId;
          return (
            <button
              key={sim.id}
              type="button"
              onClick={() => {
                setSimId(sim.id);
                onSelectSim?.(sim.id);
              }}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-[#1A52B8] text-white dark:bg-[#4C8BF5] dark:text-[#0D192B]'
                  : 'border border-[#D8DFE8] bg-white text-[#566170] hover:text-[#141920] dark:border-[#284266] dark:bg-[#14253D] dark:text-[#9BB0CA] dark:hover:text-[#E6EEF8]'
              }`}
            >
              {isAr ? sim.titleAr : sim.titleEn}
            </button>
          );
        })}
      </div>

      {/* Stage + Controls */}
      <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="relative overflow-hidden rounded-2xl border border-[#D8DFE8] bg-[#F2F4F7] dark:border-[#284266] dark:bg-[#0D192B] lg:col-span-9">
          <div ref={mountRef} className="h-[460px] w-full sm:h-[520px]" />

          {/* Clean corner formula readout */}
          <div className="pointer-events-none absolute top-4 start-4 rounded-lg border border-[#D8DFE8] bg-white/95 px-3 py-1.5 font-mono text-xs font-semibold text-[#1A52B8] dark:border-[#284266] dark:bg-[#14253D]/95 dark:text-[#6CB0FF]" dir="ltr">
            {activeSim.formula}
          </div>
        </div>

        <aside className="flex flex-col gap-4 rounded-2xl border border-[#D8DFE8] bg-white p-5 dark:border-[#284266] dark:bg-[#14253D] lg:col-span-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2.5 text-xs font-semibold transition-colors ${
                playing
                  ? 'bg-[#C94A29] text-white'
                  : 'bg-[#1A52B8] text-white dark:bg-[#4C8BF5] dark:text-[#0D192B]'
              }`}
            >
              {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              <span>{playing ? (isAr ? 'إيقاف مؤقت' : 'Pause') : isAr ? 'تشغيل' : 'Play'}</span>
            </button>
            <button
              type="button"
              onClick={handleResetCam}
              title={isAr ? 'إعادة ضبط الكاميرا' : 'Reset camera'}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#D8DFE8] text-[#566170] hover:border-[#1A52B8] hover:text-[#141920] dark:border-[#284266] dark:text-[#9BB0CA]"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-4 border-t border-[#E6ECF2] pt-4 dark:border-[#223957]">
            <div>
              <div className="flex items-center justify-between text-xs">
                <label className="font-medium text-[#141920] dark:text-[#E6EEF8]">
                  {isAr ? 'سرعة التشغيل' : 'Simulation Speed'}
                </label>
                <span className="font-mono font-semibold text-[#1A52B8] tabular-nums dark:text-[#6CB0FF]" dir="ltr">
                  {speed.toFixed(1)}×
                </span>
              </div>
              <input
                type="range"
                min={0.2}
                max={2.4}
                step={0.1}
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                className="draft-slider mt-2 w-full bg-[#D8DFE8] dark:bg-[#284266]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs">
                <label className="font-medium text-[#141920] dark:text-[#E6EEF8]">
                  {isAr ? activeSim.paramAr : activeSim.paramEn}
                </label>
                <span className="font-mono font-semibold text-[#C94A29] tabular-nums" dir="ltr">
                  {paramVal}
                  {activeSim.paramUnit === '%' ? '%' : ''}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={1}
                value={paramVal}
                onChange={(e) => setParamVal(Number(e.target.value))}
                className="draft-slider mt-2 w-full bg-[#D8DFE8] dark:bg-[#284266]"
              />
            </div>
          </div>

          {/* Live kinematic readings computed from the simulation loop */}
          <div className="mt-auto space-y-2.5 border-t border-[#E6ECF2] pt-4 dark:border-[#223957]">
            {readout.map((item, i) => (
              <div key={i} className="flex items-center justify-between text-xs">
                <span className="text-[#566170] dark:text-[#9BB0CA]">{item.label}</span>
                <span className="font-mono font-semibold text-[#141920] tabular-nums dark:text-[#E6EEF8]" dir="ltr">
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </main>
  );
}
