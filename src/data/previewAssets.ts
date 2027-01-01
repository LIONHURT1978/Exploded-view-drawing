import type { ArchetypeId, CategoryId, ModelSpec } from '@/src/types/exploded';

const ASSETS = {
  car: '/src/assets/images/exploded_car_1798754314334.jpg',
  evVan: '/src/assets/images/exploded_ev_van_1798800821128.jpg',
  carEngine: '/src/assets/images/car_engine_exploded_parts_1798801029332.jpg',
  carEngineCutaway: '/src/assets/images/car_v8_engine_cutaway_1798800121782.jpg',
  carGearbox: '/src/assets/images/car_transmission_exploded_parts_1798801027261.jpg',
  carSuspension: '/src/assets/images/car_brake_exploded_parts_1798801028427.jpg',
  carCooling: '/src/assets/images/car_cooling_exploded_parts_1798801028526.jpg',
  carChassis: '/src/assets/images/car_chassis_electrical_1798800123290.jpg',
  carInterior: '/src/assets/images/car_interior_cockpit_1798800143175.jpg',
  carExhaust: '/src/assets/images/car_exhaust_wheel_assembly_1798800144353.jpg',
  motorcycle: '/src/assets/images/exploded_motorcycle_1798800820306.jpg',
  airplane: '/src/assets/images/exploded_airplane_1798754313872.jpg',
  jetEngine: '/src/assets/images/exploded_jet_engine_1798800817662.jpg',
  train: '/src/assets/images/exploded_train_1798754313255.jpg',
  trainParts: '/src/assets/images/exploded_train_parts_1798801030504.jpg',
  tv: '/src/assets/images/exploded_tv_1798754314107.jpg',
  tank: '/src/assets/images/exploded_tank_1798754315255.jpg',
  ak47: '/src/assets/images/exploded_ak47_1798754314070.jpg',
  watch: '/src/assets/images/exploded_watch_1798800817995.jpg',
  camera: '/src/assets/images/exploded_camera_1798800818645.jpg',
  robotArm: '/src/assets/images/exploded_robot_arm_1798800820056.jpg',
} as const;

const ARCHETYPE_POOLS: Record<ArchetypeId, string[]> = {
  vehicle_sedan: [
    ASSETS.car,
    ASSETS.evVan,
    ASSETS.carChassis,
    ASSETS.carSuspension,
    ASSETS.carEngine,
    ASSETS.carGearbox,
    ASSETS.carExhaust,
    ASSETS.carInterior,
  ],
  heavy_truck: [ASSETS.evVan, ASSETS.carChassis, ASSETS.carSuspension, ASSETS.carEngine],
  motorcycle: [ASSETS.motorcycle],
  heavy_machinery: [ASSETS.robotArm, ASSETS.carGearbox, ASSETS.evVan, ASSETS.carEngine],
  aircraft_prop: [ASSETS.airplane, ASSETS.jetEngine],
  spacecraft: [ASSETS.jetEngine, ASSETS.airplane],
  ship_vessel: [ASSETS.trainParts, ASSETS.jetEngine],
  rail_car: [ASSETS.train, ASSETS.trainParts],
  armor_defense: [ASSETS.tank, ASSETS.ak47],
  electronic_screen: [ASSETS.tv],
  computer_hardware: [ASSETS.tv, ASSETS.camera],
  home_appliance: [ASSETS.carCooling, ASSETS.robotArm, ASSETS.evVan],
  power_engine: [ASSETS.carEngine, ASSETS.carEngineCutaway, ASSETS.jetEngine, ASSETS.carGearbox],
  optical_instrument: [ASSETS.camera],
  musical_instrument: [ASSETS.watch, ASSETS.camera],
  medical_lab: [ASSETS.camera, ASSETS.robotArm],
  architecture_structure: [ASSETS.carChassis, ASSETS.robotArm],
  robotics_mechatronic: [ASSETS.robotArm],
  energy_grid: [ASSETS.jetEngine, ASSETS.carChassis, ASSETS.carCooling],
  everyday_tool: [ASSETS.robotArm, ASSETS.watch],
  horology_mech: [ASSETS.watch],
};

const CATEGORY_FALLBACK: Record<Exclude<CategoryId, 'all' | 'favorites'>, string[]> = {
  land: [ASSETS.car, ASSETS.evVan, ASSETS.motorcycle, ASSETS.carEngine],
  aviation: [ASSETS.airplane, ASSETS.jetEngine],
  marine_rail: [ASSETS.train, ASSETS.jetEngine],
  electronics: [ASSETS.tv, ASSETS.camera],
  appliances: [ASSETS.carCooling, ASSETS.evVan, ASSETS.robotArm],
  energy: [ASSETS.jetEngine, ASSETS.carEngine, ASSETS.carCooling],
  machinery: [ASSETS.robotArm, ASSETS.carGearbox],
  optics_music: [ASSETS.camera, ASSETS.watch],
  architecture: [ASSETS.carChassis, ASSETS.robotArm],
  defense: [ASSETS.tank, ASSETS.ak47],
  precision: [ASSETS.watch, ASSETS.camera],
};

function stableHash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/**
 * Returns the model's exact poster render when present, otherwise selects a
 * matching photorealistic studio exploded-view render by archetype, keywords,
 * and deterministic model seed so catalog cards never show crude flat SVGs.
 */
export function getRealisticPreviewUrl(item: ModelSpec): {
  url: string;
  isExactPoster: boolean;
} {
  if (item.posterUrl) {
    return { url: item.posterUrl, isExactPoster: true };
  }

  const label = `${item.nameAr} ${item.nameEn}`.toLowerCase();

  // Keyword-driven precision matching for extended catalog vehicles & defense items
  if (/(دراج|موتو|سكوتر|motorcycle|bike|scooter|chopper|cruiser)/.test(label)) {
    return { url: ASSETS.motorcycle, isExactPoster: false };
  }
  if (/(شاحنة|فان|حافلة|باص|مبردة|توصيل|اسعاف|إسعاف|van|truck|bus|lorry|cargo)/.test(label)) {
    return { url: ASSETS.evVan, isExactPoster: false };
  }
  if (/(بندقية|مسدس|رشاش|مدفع|كلاش|rifle|pistol|gun|firearm|carbine|ak-)/.test(label)) {
    return { url: ASSETS.ak47, isExactPoster: false };
  }
  if (/(دبابة|مدرعة|مصفحة|tank|armored|apc|howitzer)/.test(label)) {
    return { url: ASSETS.tank, isExactPoster: false };
  }
  if (/(ساعة|كرونو|ميتر|watch|clock|tourbillon|chronograph|horolog)/.test(label)) {
    return { url: ASSETS.watch, isExactPoster: false };
  }
  if (/(كاميرا|عدسة|منظار|ميكروسكوب|تلسكوب|camera|lens|scope|microscope|telescope|dslr)/.test(label)) {
    return { url: ASSETS.camera, isExactPoster: false };
  }
  if (/(توربين|نفاث|صاروخ|turbofan|jet|turbine|rocket|propulsion)/.test(label)) {
    return { url: ASSETS.jetEngine, isExactPoster: false };
  }
  if (/(طائرة|مروحية|درون|هليكوبتر|aircraft|airplane|jetliner|helicopter|drone|glider)/.test(label)) {
    return { url: ASSETS.airplane, isExactPoster: false };
  }
  if (/(قطار|قاطرة|مترو|ترام|train|locomotive|metro|tram|rail)/.test(label)) {
    return { url: ASSETS.train, isExactPoster: false };
  }
  if (/(روبوت|ذراع|أتمتة|مخرطة|cnc|robot|arm|servo|manipulator|lathe)/.test(label)) {
    return { url: ASSETS.robotArm, isExactPoster: false };
  }
  if (/(شاشة|تلفزيون|حاسوب|هاتف|لوحة|display|screen|tv|monitor|oled|laptop|phone|pcb)/.test(label)) {
    return { url: ASSETS.tv, isExactPoster: false };
  }
  if (/(محرك|مكبس|engine|piston|v8|v12|diesel|motor|combustion)/.test(label)) {
    return { url: ASSETS.carEngine, isExactPoster: false };
  }
  if (/(ناقل|تروس|قير|جير|gearbox|transmission|clutch|differential)/.test(label)) {
    return { url: ASSETS.carGearbox, isExactPoster: false };
  }
  if (/(فرامل|مكابح|تعليق|نابض|brake|suspension|coilover|shock)/.test(label)) {
    return { url: ASSETS.carSuspension, isExactPoster: false };
  }
  if (/(تبريد|مبرد|ثلاجة|مكيف|cooling|radiator|hvac|refrigerat|ac unit|compressor)/.test(label)) {
    return { url: ASSETS.carCooling, isExactPoster: false };
  }

  const seed = item.parametric?.seed ?? stableHash(item.id);
  const arch = item.parametric?.archetype;
  const pool =
    (arch && ARCHETYPE_POOLS[arch]) ||
    CATEGORY_FALLBACK[item.category] ||
    [ASSETS.robotArm];

  return {
    url: pool[seed % pool.length],
    isExactPoster: false,
  };
}
