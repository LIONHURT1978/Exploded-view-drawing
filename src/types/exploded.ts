export type HeroModelId =
  | 'car'
  | 'airplane'
  | 'train'
  | 'television'
  | 'tank'
  | 'ak47'
  | 'jet_engine'
  | 'watch'
  | 'camera';

export type ModelId = string;

export type ArchetypeId =
  | 'vehicle_sedan'
  | 'heavy_truck'
  | 'motorcycle'
  | 'heavy_machinery'
  | 'aircraft_prop'
  | 'spacecraft'
  | 'ship_vessel'
  | 'rail_car'
  | 'armor_defense'
  | 'electronic_screen'
  | 'computer_hardware'
  | 'home_appliance'
  | 'power_engine'
  | 'optical_instrument'
  | 'musical_instrument'
  | 'medical_lab'
  | 'architecture_structure'
  | 'robotics_mechatronic'
  | 'energy_grid'
  | 'everyday_tool'
  | 'horology_mech';

export type CategoryId =
  | 'all'
  | 'land'
  | 'aviation'
  | 'marine_rail'
  | 'electronics'
  | 'appliances'
  | 'energy'
  | 'machinery'
  | 'optics_music'
  | 'architecture'
  | 'defense'
  | 'precision'
  | 'favorites';

export type RenderStyle = 'technical' | 'studio' | 'blueprint' | 'xray';

export type CameraPreset = 'iso' | 'front' | 'side' | 'top';

export type StudioViewMode = 'interactive3d' | 'poster2d';

export interface ParametricConfig {
  archetype: ArchetypeId;
  seed: number;
  primaryColor: number;
  secondaryColor: number;
  accentColor: number;
  scaleX: number;
  scaleY: number;
  scaleZ: number;
}

export interface PartSpec {
  id: string;
  number: string;
  nameAr: string;
  nameEn: string;
  materialAr: string;
  groupAr: string;
  descriptionAr: string;
  explodeOrder: number;
  photoUrl?: string;
}

export interface GalleryPhoto {
  url: string;
  captionAr: string;
  captionEn: string;
}

export interface ModelSpec {
  id: ModelId;
  code: string;
  nameAr: string;
  nameEn: string;
  category: Exclude<CategoryId, 'all' | 'favorites'>;
  categoryAr: string;
  era: string;
  scaleLabel: string;
  summaryAr: string;
  posterUrl?: string;
  isHero?: boolean;
  supportsSim?: boolean;
  externalAssetId?: string;
  externalAssetFormat?: 'glb' | 'gltf' | 'obj' | 'fbx';
  galleryPhotos?: GalleryPhoto[];
  parametric?: ParametricConfig;
  defaultCameraPos: [number, number, number];
  defaultTarget: [number, number, number];
  explodeSpread: number;
  parts: PartSpec[];
}

export interface ProjectedCallout {
  partId: string;
  number: string;
  nameAr: string;
  x: number;
  y: number;
  visible: boolean;
}
