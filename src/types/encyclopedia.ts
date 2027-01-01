import type { CategoryId, ModelId, ModelSpec } from './exploded';

export type Language = 'ar' | 'en';

export type AppSection =
  | 'studio'
  | 'catalog'
  | 'learn'
  | 'simulations'
  | 'content'
  | 'about';

export type PartTabId =
  | 'overview'
  | 'details'
  | 'how_it_works'
  | 'faults'
  | 'diagnostics'
  | 'maintenance'
  | 'specs'
  | 'quiz';

export type SimulationId =
  | 'piston_4stroke'
  | 'gear_train'
  | 'disc_brake'
  | 'electric_motor'
  | 'centrifugal_pump'
  | 'air_compressor';

export interface FaultEntry {
  symptomAr: string;
  symptomEn: string;
  faultAr: string;
  faultEn: string;
  causeAr: string;
  causeEn: string;
  severity: 'low' | 'medium' | 'high';
}

export interface DiagnosticStep {
  checkAr: string;
  checkEn: string;
  methodAr: string;
  methodEn: string;
  expectedAr: string;
  expectedEn: string;
}

export interface TechSpecItem {
  labelAr: string;
  labelEn: string;
  value: string;
}

export interface QuizQuestion {
  id: string;
  questionAr: string;
  questionEn: string;
  optionsAr: string[];
  optionsEn: string[];
  correctIndex: number;
  explanationAr: string;
  explanationEn: string;
}

export interface ScientificRef {
  title: string;
  source: string;
  year: string;
  url?: string;
}

export interface PartEncyclopediaEntry {
  partId: string;
  partNumber: string;
  nameAr: string;
  nameEn: string;
  groupAr: string;
  groupEn: string;
  definitionAr: string;
  definitionEn: string;
  primaryFunctionAr: string;
  primaryFunctionEn: string;
  secondaryFunctionsAr: string[];
  secondaryFunctionsEn: string[];
  locationAr: string;
  locationEn: string;
  howItWorksStepsAr: string[];
  howItWorksStepsEn: string[];
  physicalPrincipleAr: string;
  physicalPrincipleEn: string;
  principleTag: 'mechanical' | 'electrical' | 'thermodynamic' | 'optical' | 'hydraulic' | 'structural' | 'electronic';
  materialsAr: string[];
  materialsEn: string[];
  connectedPartsAr: string[];
  connectedPartsEn: string[];
  installStepsAr: string[];
  installStepsEn: string[];
  removeStepsAr: string[];
  removeStepsEn: string[];
  wearSignsAr: string[];
  wearSignsEn: string[];
  faults: FaultEntry[];
  diagnostics: DiagnosticStep[];
  repairStepsAr: string[];
  repairStepsEn: string[];
  toolsAr: string[];
  toolsEn: string[];
  safetyTipsAr: string[];
  safetyTipsEn: string[];
  specs: TechSpecItem[];
  quiz: QuizQuestion[];
  references: ScientificRef[];
  simulationId?: SimulationId;
}

export interface ScientificDomain {
  id: string;
  categoryId: CategoryId;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  descriptionEn: string;
  subsystemsAr: string[];
  subsystemsEn: string[];
  featuredModelId: ModelId;
  featuredSimId?: SimulationId;
}

export interface LessonEntry {
  id: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  domainAr: string;
  domainEn: string;
  titleAr: string;
  titleEn: string;
  summaryAr: string;
  summaryEn: string;
  durationMin: number;
  objectivesAr: string[];
  objectivesEn: string[];
  stepsAr: string[];
  stepsEn: string[];
  keyFormula?: string;
  linkedModelId: ModelId;
  linkedPartId?: string;
  linkedSimId?: SimulationId;
  quiz: QuizQuestion[];
}

export interface GlossaryTerm {
  id: string;
  termAr: string;
  termEn: string;
  symbol?: string;
  unit?: string;
  domainAr: string;
  domainEn: string;
  definitionAr: string;
  definitionEn: string;
  exampleAr: string;
  exampleEn: string;
  relatedModelId: ModelId;
}

export interface CustomPartInput {
  id: string;
  number: string;
  nameAr: string;
  nameEn: string;
  materialAr: string;
  groupAr: string;
  descriptionAr: string;
  faultAr: string;
  causeAr: string;
  repairAr: string;
  reference: string;
  photoUrl?: string;
}

export interface CustomModelPayload {
  id: string;
  code: string;
  nameAr: string;
  nameEn: string;
  category: Exclude<CategoryId, 'all' | 'favorites'>;
  categoryAr: string;
  era: string;
  scaleLabel: string;
  summaryAr: string;
  parts: CustomPartInput[];
  createdAt: string;
  externalAssetId?: string;
  externalAssetFormat?: 'glb' | 'gltf' | 'obj' | 'fbx';
}

export function customPayloadToModelSpec(c: CustomModelPayload): ModelSpec {
  return {
    id: c.id,
    code: c.code,
    nameAr: c.nameAr,
    nameEn: c.nameEn,
    category: c.category,
    categoryAr: c.categoryAr,
    era: c.era,
    scaleLabel: c.scaleLabel,
    summaryAr: c.summaryAr,
    externalAssetId: c.externalAssetId,
    externalAssetFormat: c.externalAssetFormat,
    defaultCameraPos: [5.4, 3.0, 5.8],
    defaultTarget: [0, 0.75, 0],
    explodeSpread: 1.0,
    parametric: c.externalAssetId
      ? undefined
      : {
          archetype:
            c.category === 'aviation'
              ? 'aircraft_prop'
              : c.category === 'marine_rail'
                ? 'ship_vessel'
                : c.category === 'electronics'
                  ? 'electronic_screen'
                  : c.category === 'appliances'
                    ? 'home_appliance'
                    : c.category === 'energy'
                      ? 'power_engine'
                      : c.category === 'machinery'
                        ? 'robotics_mechatronic'
                        : c.category === 'architecture'
                          ? 'architecture_structure'
                          : c.category === 'defense'
                            ? 'armor_defense'
                            : c.category === 'precision'
                              ? 'horology_mech'
                              : 'vehicle_sedan',
          seed: c.id.length * 17 + c.parts.length * 9,
          primaryColor: 0x3b6696,
          secondaryColor: 0x2a3340,
          accentColor: 0xc94a29,
          scaleX: 1,
          scaleY: 1,
          scaleZ: 1,
        },
    parts: c.parts.map((p, idx) => ({
      id: p.id,
      number: p.number,
      nameAr: p.nameAr,
      nameEn: p.nameEn,
      materialAr: p.materialAr,
      groupAr: p.groupAr,
      descriptionAr: p.descriptionAr,
      explodeOrder: (idx % 4) + 1,
      photoUrl: p.photoUrl,
    })),
  };
}
