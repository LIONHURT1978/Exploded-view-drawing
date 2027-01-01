import {
  Activity,
  AlertTriangle,
  BookOpen,
  Bookmark,
  CheckCircle2,
  ClipboardList,
  Cog,
  Cpu,
  Eye,
  EyeOff,
  FileText,
  Gauge,
  GraduationCap,
  Layers,
  Maximize2,
  Play,
  ShieldAlert,
  Wrench,
  X,
  XCircle,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { getPartEncyclopedia } from '@/src/data/partKnowledge';
import { resolveArticleImage } from '@/src/data/imageRegistry';
import type {
  CustomPartInput,
  Language,
  PartEncyclopediaEntry,
  PartTabId,
  SimulationId,
} from '@/src/types/encyclopedia';
import type { ModelSpec, PartSpec } from '@/src/types/exploded';
import type { ImageOverrideMap } from '@/src/types/imageAudit';

interface PartEncyclopediaModalProps {
  open: boolean;
  onClose: () => void;
  model: ModelSpec;
  part: PartSpec | null;
  customMeta?: CustomPartInput;
  lang: Language;
  imageOverrides?: ImageOverrideMap;
  initialTab?: PartTabId;
  isFavoritePart: boolean;
  onToggleFavoritePart: (key: string) => void;
  isIsolated: boolean;
  onToggleIsolate: (partId: string) => void;
  onOpenSimulation: (simId: SimulationId) => void;
  onSaveQuizScore: (key: string, correct: number, total: number) => void;
}

const SIM_LABELS: Record<SimulationId, { ar: string; en: string }> = {
  piston_4stroke: { ar: 'محاكاة محرك رباعي الأشواط', en: '4-Stroke Engine Simulation' },
  gear_train: { ar: 'محاكاة مجموعة التروس', en: 'Gear Train Simulation' },
  disc_brake: { ar: 'محاكاة المكابح القرصية', en: 'Disc Brake Simulation' },
  electric_motor: { ar: 'محاكاة المحرك الكهربائي', en: 'Electric Motor Simulation' },
  centrifugal_pump: { ar: 'محاكاة المضخة الطاردة', en: 'Centrifugal Pump Simulation' },
  air_compressor: { ar: 'محاكاة ضاغط الهواء', en: 'Air Compressor Simulation' },
};

const PRINCIPLE_LABELS: Record<PartEncyclopediaEntry['principleTag'], { ar: string; en: string; color: string }> = {
  thermodynamic: { ar: 'ديناميكا حرارية', en: 'Thermodynamics', color: '#C94A29' },
  mechanical: { ar: 'ميكانيكا كلاسيكية', en: 'Classical Mechanics', color: '#1A52B8' },
  hydraulic: { ar: 'موائع وهيدروليك', en: 'Fluid & Hydraulics', color: '#0E7490' },
  electrical: { ar: 'كهرومغناطيسية', en: 'Electromagnetism', color: '#B45309' },
  electronic: { ar: 'إلكترونيات رقمية', en: 'Digital Electronics', color: '#1D4ED8' },
  optical: { ar: 'بصريات وضوء', en: 'Optics & Photonics', color: '#4338CA' },
  structural: { ar: 'ميكانيكا الإنشاءات', en: 'Structural Mechanics', color: '#334155' },
};

function PrincipleSchematic({
  tag,
  partNumber,
  name,
}: {
  tag: PartEncyclopediaEntry['principleTag'];
  partNumber: string;
  name: string;
}) {
  const accent = PRINCIPLE_LABELS[tag].color;
  return (
    <div className="relative flex aspect-[16/9] w-full items-center justify-center overflow-hidden rounded-lg border border-[#D8DFE8] bg-[#F6F8FB] dark:border-[#284266] dark:bg-[#0B1626]">
      <svg
        viewBox="0 0 360 190"
        className="h-full w-full"
        role="img"
        aria-label={name}
      >
        <defs>
          <pattern id={`grid-${tag}`} width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="currentColor" strokeOpacity="0.08" strokeWidth="0.7" />
          </pattern>
        </defs>
        <rect width="360" height="190" fill={`url(#grid-${tag})`} className="text-[#1A52B8] dark:text-[#6CB0FF]" />

        {/* Crosshair datum lines */}
        <line x1="18" y1="95" x2="342" y2="95" stroke={accent} strokeOpacity="0.28" strokeDasharray="5 4" strokeWidth="1" />
        <line x1="180" y1="14" x2="180" y2="176" stroke={accent} strokeOpacity="0.28" strokeDasharray="5 4" strokeWidth="1" />

        {tag === 'thermodynamic' && (
          <g fill="none" stroke={accent} strokeWidth="2">
            <rect x="132" y="34" width="96" height="96" rx="4" className="text-[#141920] dark:text-[#DCE7F5]" stroke="currentColor" />
            <rect x="140" y="64" width="80" height="26" fill={accent} fillOpacity="0.16" />
            <line x1="180" y1="90" x2="180" y2="148" strokeWidth="3" />
            <circle cx="180" cy="148" r="18" className="text-[#141920] dark:text-[#DCE7F5]" stroke="currentColor" />
            <circle cx="180" cy="148" r="6" fill={accent} />
            <path d="M148 48 Q164 38 180 48 T212 48" stroke="#C94A29" strokeWidth="1.8" />
            <path d="M150 56 Q165 46 180 56 T210 56" stroke="#C94A29" strokeWidth="1.4" strokeOpacity="0.65" />
            <line x1="112" y1="44" x2="132" y2="44" stroke="currentColor" strokeOpacity="0.5" className="text-[#141920] dark:text-[#DCE7F5]" />
            <line x1="228" y1="44" x2="248" y2="44" stroke="currentColor" strokeOpacity="0.5" className="text-[#141920] dark:text-[#DCE7F5]" />
          </g>
        )}

        {tag === 'mechanical' && (
          <g fill="none" strokeWidth="2">
            <circle cx="145" cy="95" r="42" stroke={accent} fill={accent} fillOpacity="0.1" strokeDasharray="8 4" />
            <circle cx="145" cy="95" r="30" className="text-[#141920] dark:text-[#DCE7F5]" stroke="currentColor" />
            <circle cx="145" cy="95" r="9" stroke={accent} />
            <circle cx="218" cy="95" r="28" stroke="#C94A29" fill="#C94A29" fillOpacity="0.1" strokeDasharray="6 3" />
            <circle cx="218" cy="95" r="18" className="text-[#141920] dark:text-[#DCE7F5]" stroke="currentColor" />
            <circle cx="218" cy="95" r="6" stroke="#C94A29" />
            <path d="M120 46 A54 54 0 0 1 172 48" stroke={accent} strokeWidth="1.6" />
            <path d="M235 58 A36 36 0 0 0 202 58" stroke="#C94A29" strokeWidth="1.6" />
          </g>
        )}

        {tag === 'hydraulic' && (
          <g fill="none" strokeWidth="2">
            <path d="M62 72 H152 V118 H62" stroke="currentColor" className="text-[#141920] dark:text-[#DCE7F5]" />
            <path d="M208 60 H298 V130 H208" stroke="currentColor" className="text-[#141920] dark:text-[#DCE7F5]" />
            <rect x="66" y="76" width="84" height="38" fill={accent} fillOpacity="0.16" stroke="none" />
            <rect x="210" y="64" width="84" height="62" fill={accent} fillOpacity="0.16" stroke="none" />
            <line x1="152" y1="88" x2="208" y2="88" stroke={accent} />
            <line x1="152" y1="102" x2="208" y2="102" stroke={accent} />
            <rect x="148" y="62" width="12" height="66" fill={accent} fillOpacity="0.28" stroke={accent} />
            <rect x="200" y="54" width="12" height="82" fill="#C94A29" fillOpacity="0.24" stroke="#C94A29" />
            <path d="M84 95 H124 M116 89 L124 95 L116 101" stroke={accent} />
            <path d="M226 95 H276 M268 89 L276 95 L268 101" stroke="#C94A29" />
          </g>
        )}

        {tag === 'electrical' && (
          <g fill="none" strokeWidth="2">
            <rect x="94" y="48" width="172" height="94" rx="8" stroke="currentColor" className="text-[#141920] dark:text-[#DCE7F5]" />
            <path d="M120 95 C120 68 134 68 134 95 C134 122 148 122 148 95 C148 68 162 68 162 95" stroke={accent} />
            <line x1="176" y1="58" x2="176" y2="132" stroke="currentColor" strokeOpacity="0.55" strokeWidth="3" className="text-[#141920] dark:text-[#DCE7F5]" />
            <line x1="184" y1="58" x2="184" y2="132" stroke="currentColor" strokeOpacity="0.55" strokeWidth="3" className="text-[#141920] dark:text-[#DCE7F5]" />
            <path d="M198 95 C198 76 208 76 208 95 C208 114 218 114 218 95 C218 76 228 76 228 95 C228 114 238 114 238 95" stroke="#1A52B8" />
            <path d="M52 95 H94 M266 95 H308" stroke={accent} />
          </g>
        )}

        {tag === 'electronic' && (
          <g fill="none" strokeWidth="1.8">
            <rect x="118" y="45" width="124" height="100" rx="6" fill={accent} fillOpacity="0.1" stroke={accent} />
            <rect x="150" y="72" width="60" height="46" rx="3" stroke="currentColor" className="text-[#141920] dark:text-[#DCE7F5]" />
            {[60, 78, 96, 114, 132].map((y) => (
              <g key={y}>
                <line x1="88" y1={y} x2="118" y2={y} stroke={accent} />
                <line x1="242" y1={y} x2="272" y2={y} stroke={accent} />
                <circle cx="88" cy={y} r="2.5" fill={accent} />
                <circle cx="272" cy={y} r="2.5" fill={accent} />
              </g>
            ))}
            <path d="M158 95 H170 L176 82 L184 108 L190 95 H202" stroke="#C94A29" strokeWidth="2" />
          </g>
        )}

        {tag === 'optical' && (
          <g fill="none" strokeWidth="2">
            <ellipse cx="145" cy="95" rx="12" ry="48" fill={accent} fillOpacity="0.14" stroke={accent} />
            <path d="M68 62 L145 58 L272 95" stroke="#C94A29" strokeOpacity="0.85" strokeWidth="1.6" />
            <path d="M68 95 H272" stroke={accent} strokeWidth="1.6" />
            <path d="M68 128 L145 132 L272 95" stroke="#C94A29" strokeOpacity="0.85" strokeWidth="1.6" />
            <rect x="272" y="65" width="12" height="60" stroke="currentColor" className="text-[#141920] dark:text-[#DCE7F5]" fill={accent} fillOpacity="0.22" />
            <circle cx="272" cy="95" r="4" fill="#C94A29" />
          </g>
        )}

        {tag === 'structural' && (
          <g fill="none" strokeWidth="2">
            <polygon points="82,136 180,46 278,136" stroke="currentColor" className="text-[#141920] dark:text-[#DCE7F5]" />
            <line x1="131" y1="91" x2="229" y2="91" stroke={accent} />
            <line x1="180" y1="46" x2="180" y2="136" stroke={accent} strokeDasharray="4 3" />
            <line x1="131" y1="91" x2="180" y2="136" stroke="#C94A29" />
            <line x1="229" y1="91" x2="180" y2="136" stroke="#C94A29" />
            <circle cx="180" cy="46" r="4" fill={accent} />
            <circle cx="82" cy="136" r="4" fill={accent} />
            <circle cx="278" cy="136" r="4" fill={accent} />
            <line x1="60" y1="142" x2="300" y2="142" stroke="currentColor" strokeOpacity="0.45" className="text-[#141920] dark:text-[#DCE7F5]" />
          </g>
        )}

        {/* Dimension callout label */}
        <text
          x="20"
          y="24"
          fontSize="11"
          fontFamily="IBM Plex Mono, monospace"
          fontWeight="600"
          fill={accent}
        >
          FIG {partNumber}
        </text>
      </svg>
    </div>
  );
}

const TAB_DEFS: {
  id: PartTabId;
  ar: string;
  en: string;
  Icon: typeof BookOpen;
}[] = [
  { id: 'overview', ar: 'نظرة عامة', en: 'Overview', Icon: BookOpen },
  { id: 'details', ar: 'شرح تفصيلي', en: 'Detailed Guide', Icon: FileText },
  { id: 'how_it_works', ar: 'كيف تعمل؟', en: 'How It Works', Icon: Cog },
  { id: 'faults', ar: 'الأعطال والأسباب', en: 'Faults & Causes', Icon: AlertTriangle },
  { id: 'diagnostics', ar: 'التشخيص', en: 'Diagnostics', Icon: Activity },
  { id: 'maintenance', ar: 'الصيانة والإصلاح', en: 'Maintenance', Icon: Wrench },
  { id: 'specs', ar: 'المواصفات الفنية', en: 'Specs', Icon: Gauge },
  { id: 'quiz', ar: 'الاختبار التعليمي', en: 'Quiz', Icon: GraduationCap },
];

export function PartEncyclopediaModal({
  open,
  onClose,
  model,
  part,
  customMeta,
  lang,
  imageOverrides,
  initialTab = 'overview',
  isFavoritePart,
  onToggleFavoritePart,
  isIsolated,
  onToggleIsolate,
  onOpenSimulation,
  onSaveQuizScore,
}: PartEncyclopediaModalProps) {
  const [activeTab, setActiveTab] = useState<PartTabId>(initialTab);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [mediaMode, setMediaMode] = useState<'photo' | 'schematic'>('photo');
  const [selectedGalleryUrl, setSelectedGalleryUrl] = useState<string | null>(null);
  const [zoomedPhoto, setZoomedPhoto] = useState<{ url: string; caption: string } | null>(null);

  const isAr = lang === 'ar';

  useEffect(() => {
    if (open) {
      setActiveTab(initialTab);
      setAnswers({});
      setQuizSubmitted(false);
      setMediaMode(
        part?.photoUrl || resolveArticleImage(model, imageOverrides).imageUrl ? 'photo' : 'schematic'
      );
      setSelectedGalleryUrl(null);
      setZoomedPhoto(null);
    }
  }, [open, part?.id, part?.photoUrl, model, imageOverrides, initialTab]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (zoomedPhoto) {
          setZoomedPhoto(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose, zoomedPhoto]);

  const entry = useMemo(() => {
    if (!part) return null;
    return getPartEncyclopedia(model, part, customMeta);
  }, [model, part, customMeta]);

  if (!open || !part || !entry) return null;

  const partKey = `${model.id}:${part.id}`;
  const principle = PRINCIPLE_LABELS[entry.principleTag];
  const simInfo = entry.simulationId ? SIM_LABELS[entry.simulationId] : null;
  const resolvedArticleImg = resolveArticleImage(model, imageOverrides);
  const activePhotoUrl = selectedGalleryUrl ?? part.photoUrl ?? resolvedArticleImg.imageUrl ?? null;
  const activePhotoCaption =
    model.galleryPhotos?.find((g) => g.url === activePhotoUrl)?.[isAr ? 'captionAr' : 'captionEn'] ??
    (isAr ? entry.nameAr : entry.nameEn);

  const correctCount = entry.quiz.reduce(
    (acc, q) => acc + (answers[q.id] === q.correctIndex ? 1 : 0),
    0
  );

  const handleSubmitQuiz = () => {
    setQuizSubmitted(true);
    onSaveQuizScore(`part:${partKey}`, correctCount, entry.quiz.length);
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#0B1626]/60 p-2 sm:p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={isAr ? entry.nameAr : entry.nameEn}
        className="flex max-h-[92vh] w-full max-w-[960px] flex-col overflow-hidden rounded-2xl border border-[#D8DFE8] bg-white shadow-2xl dark:border-[#284266] dark:bg-[#102036]"
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#D8DFE8] px-5 py-4 dark:border-[#284266]">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#566170] dark:text-[#9BB0CA]">
              <span className="font-mono font-semibold text-[#C94A29] tabular-nums">
                {entry.partNumber}
              </span>
              <span aria-hidden="true">·</span>
              <span>{isAr ? model.nameAr : model.nameEn}</span>
              <span aria-hidden="true">·</span>
              <span>{isAr ? entry.groupAr : entry.groupEn}</span>
              <span aria-hidden="true">·</span>
              <span style={{ color: principle.color }} className="font-medium">
                {isAr ? principle.ar : principle.en}
              </span>
            </div>
            <h2 className="mt-1 truncate text-xl font-bold text-[#141920] dark:text-[#E6EEF8]">
              {isAr ? entry.nameAr : entry.nameEn}
            </h2>
            <p className="text-xs text-[#566170] dark:text-[#9BB0CA]" dir={isAr ? 'ltr' : 'rtl'}>
              {isAr ? entry.nameEn : entry.nameAr}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => onToggleIsolate(part.id)}
              title={isAr ? (isIsolated ? 'إظهار الكل' : 'عزل القطعة') : isIsolated ? 'Show all' : 'Isolate part'}
              className={`flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
                isIsolated
                  ? 'border-[#C94A29] bg-[#C94A29] text-white'
                  : 'border-[#D8DFE8] bg-[#F6F8FB] text-[#141920] hover:border-[#1A52B8] dark:border-[#284266] dark:bg-[#0D192B] dark:text-[#E6EEF8]'
              }`}
            >
              {isIsolated ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">
                {isAr ? (isIsolated ? 'إظهار الكل' : 'عزل') : isIsolated ? 'Show All' : 'Isolate'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => onToggleFavoritePart(partKey)}
              title={isAr ? (isFavoritePart ? 'إزالة من المفضلة' : 'حفظ القطعة') : isFavoritePart ? 'Remove bookmark' : 'Save part'}
              className={`flex h-9 w-9 items-center justify-center rounded-lg border transition-colors ${
                isFavoritePart
                  ? 'border-[#C94A29]/40 bg-[#C94A29]/10 text-[#C94A29]'
                  : 'border-[#D8DFE8] bg-[#F6F8FB] text-[#566170] hover:text-[#141920] dark:border-[#284266] dark:bg-[#0D192B] dark:text-[#9BB0CA]'
              }`}
            >
              <Bookmark className="h-4 w-4" fill={isFavoritePart ? 'currentColor' : 'none'} />
            </button>
            <button
              type="button"
              onClick={onClose}
              title={isAr ? 'إغلاق (Esc)' : 'Close (Esc)'}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#D8DFE8] bg-[#F6F8FB] text-[#566170] transition-colors hover:text-[#141920] dark:border-[#284266] dark:bg-[#0D192B] dark:text-[#9BB0CA] dark:hover:text-[#E6EEF8]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* 8-Tab Bar */}
        <div className="thin-scroll flex items-center gap-1 overflow-x-auto border-b border-[#D8DFE8] bg-[#F6F8FB] px-3 py-1.5 dark:border-[#284266] dark:bg-[#0B1626]">
          {TAB_DEFS.map(({ id, ar, en, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`flex items-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white text-[#1A52B8] shadow-xs dark:bg-[#14253D] dark:text-[#6CB0FF]'
                    : 'text-[#566170] hover:text-[#141920] dark:text-[#9BB0CA] dark:hover:text-[#E6EEF8]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{isAr ? ar : en}</span>
              </button>
            );
          })}
        </div>

        {/* Scrollable Content */}
        <div className="thin-scroll flex-1 overflow-y-auto p-5 sm:p-6">
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
              <div className="space-y-4 lg:col-span-2">
                {activePhotoUrl && (
                  <div className="flex items-center gap-1 rounded-lg bg-[#F2F4F7] p-1 dark:bg-[#0D192B]">
                    <button
                      type="button"
                      onClick={() => setMediaMode('photo')}
                      className={`flex-1 rounded-md py-1.5 text-xs font-medium transition-colors ${
                        mediaMode === 'photo'
                          ? 'bg-white text-[#141920] shadow-xs dark:bg-[#14253D] dark:text-[#E6EEF8]'
                          : 'text-[#566170] dark:text-[#9BB0CA]'
                      }`}
                    >
                      {isAr ? 'صورة واقعية للأجزاء' : 'Realistic Parts Photo'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setMediaMode('schematic')}
                      className={`flex-1 rounded-md py-1.5 text-xs font-medium transition-colors ${
                        mediaMode === 'schematic'
                          ? 'bg-white text-[#141920] shadow-xs dark:bg-[#14253D] dark:text-[#E6EEF8]'
                          : 'text-[#566170] dark:text-[#9BB0CA]'
                      }`}
                    >
                      {isAr ? 'مخطط مبدأ العمل' : 'Principle Schematic'}
                    </button>
                  </div>
                )}

                {mediaMode === 'photo' && activePhotoUrl ? (
                  <div className="group relative aspect-[4/3] w-full overflow-hidden rounded-lg border border-[#D8DFE8] bg-[#F2F4F7] dark:border-[#284266] dark:bg-[#E8EDF3]">
                    <button
                      type="button"
                      onClick={() =>
                        setZoomedPhoto({ url: activePhotoUrl, caption: activePhotoCaption })
                      }
                      title={isAr ? 'تكبير الصورة' : 'Zoom image'}
                      className="h-full w-full cursor-zoom-in"
                    >
                      <img
                        src={activePhotoUrl}
                        alt={activePhotoCaption}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setZoomedPhoto({ url: activePhotoUrl, caption: activePhotoCaption })
                      }
                      aria-label={isAr ? 'تكبير الصورة' : 'Expand image'}
                      className="absolute bottom-2 end-2 flex h-8 w-8 items-center justify-center rounded-md border border-[#D8DFE8] bg-white/95 text-[#141920] shadow-xs transition-colors hover:border-[#1A52B8] hover:text-[#1A52B8]"
                    >
                      <Maximize2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <PrincipleSchematic
                    tag={entry.principleTag}
                    partNumber={entry.partNumber}
                    name={isAr ? entry.nameAr : entry.nameEn}
                  />
                )}

                <div className="rounded-lg border border-[#D8DFE8] bg-[#F6F8FB] p-3.5 text-xs dark:border-[#284266] dark:bg-[#0D192B]">
                  <p className="font-semibold text-[#141920] dark:text-[#E6EEF8]">
                    {isAr ? 'موقع القطعة داخل الجهاز' : 'Location Inside Assembly'}
                  </p>
                  <p className="mt-1 leading-relaxed text-[#465160] dark:text-[#B8CAE0]">
                    {isAr ? entry.locationAr : entry.locationEn}
                  </p>
                </div>

                {model.galleryPhotos && model.galleryPhotos.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-semibold text-[#566170] dark:text-[#9BB0CA]">
                      {isAr ? 'صور الأجزاء والمقاطع المرجعية (انقر للتبديل)' : 'Reference Exploded Plates (Click to view)'}
                    </p>
                    <div className="thin-scroll flex gap-2 overflow-x-auto pb-1">
                      {model.galleryPhotos.map((gp, gi) => {
                        const isSelected = activePhotoUrl === gp.url && mediaMode === 'photo';
                        return (
                          <button
                            key={gi}
                            type="button"
                            onClick={() => {
                              setMediaMode('photo');
                              setSelectedGalleryUrl(gp.url);
                            }}
                            title={isAr ? gp.captionAr : gp.captionEn}
                            className={`h-14 w-20 shrink-0 overflow-hidden rounded-md border bg-[#E8EDF3] transition-colors ${
                              isSelected
                                ? 'border-[#1A52B8] ring-1 ring-[#1A52B8] dark:border-[#4C8BF5] dark:ring-[#4C8BF5]'
                                : 'border-[#D8DFE8] hover:border-[#8BA0BD] dark:border-[#284266]'
                            }`}
                          >
                            <img
                              src={gp.url}
                              alt={isAr ? gp.captionAr : gp.captionEn}
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover"
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {entry.simulationId && simInfo && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenSimulation(entry.simulationId!);
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#1A52B8] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#143F8F] dark:bg-[#4C8BF5] dark:text-[#0D192B]"
                  >
                    <Play className="h-4 w-4" />
                    <span>{isAr ? `تشغيل ${simInfo.ar}` : `Launch ${simInfo.en}`}</span>
                  </button>
                )}
              </div>

              <div className="space-y-5 lg:col-span-3">
                <section>
                  <h3 className="text-sm font-semibold text-[#141920] dark:text-[#E6EEF8]">
                    {isAr ? 'التعريف العلمي' : 'Scientific Definition'}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#36404D] dark:text-[#C9D8EB]">
                    {isAr ? entry.definitionAr : entry.definitionEn}
                  </p>
                </section>

                <section className="border-t border-[#E6ECF2] pt-4 dark:border-[#223957]">
                  <h3 className="text-sm font-semibold text-[#141920] dark:text-[#E6EEF8]">
                    {isAr ? 'الوظيفة الأساسية' : 'Primary Function'}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#36404D] dark:text-[#C9D8EB]">
                    {isAr ? entry.primaryFunctionAr : entry.primaryFunctionEn}
                  </p>
                </section>

                <section className="border-t border-[#E6ECF2] pt-4 dark:border-[#223957]">
                  <h3 className="text-sm font-semibold text-[#141920] dark:text-[#E6EEF8]">
                    {isAr ? 'الوظائف الثانوية' : 'Secondary Functions'}
                  </h3>
                  <ul className="mt-2 space-y-1.5 text-sm text-[#36404D] dark:text-[#C9D8EB]">
                    {(isAr ? entry.secondaryFunctionsAr : entry.secondaryFunctionsEn).map((fn, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1A52B8] dark:bg-[#6CB0FF]" />
                        <span>{fn}</span>
                      </li>
                    ))}
                  </ul>
                </section>

                <section className="border-t border-[#E6ECF2] pt-4 dark:border-[#223957]">
                  <h3 className="text-sm font-semibold text-[#141920] dark:text-[#E6EEF8]">
                    {isAr ? 'الأجزاء المرتبطة بها' : 'Connected Sub-Assemblies'}
                  </h3>
                  <p className="mt-1.5 text-sm text-[#465160] dark:text-[#B8CAE0]">
                    {(isAr ? entry.connectedPartsAr : entry.connectedPartsEn).join(' · ')}
                  </p>
                </section>
              </div>
            </div>
          )}

          {activeTab === 'details' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <section className="rounded-xl border border-[#D8DFE8] bg-[#F6F8FB] p-4 dark:border-[#284266] dark:bg-[#0D192B]">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#141920] dark:text-[#E6EEF8]">
                    <Layers className="h-4 w-4 text-[#1A52B8] dark:text-[#6CB0FF]" />
                    <span>{isAr ? 'المواد التي تُصنع منها' : 'Manufacturing Materials'}</span>
                  </div>
                  <ul className="mt-3 space-y-1.5 text-sm text-[#36404D] dark:text-[#C9D8EB]">
                    {(isAr ? entry.materialsAr : entry.materialsEn).map((m, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="font-mono text-xs text-[#1A52B8] dark:text-[#6CB0FF]">{i + 1}.</span>
                        <span>{m}</span>
                      </li>
                    ))}
                  </ul>
                </section>

                <section className="rounded-xl border border-[#D8DFE8] bg-[#F6F8FB] p-4 dark:border-[#284266] dark:bg-[#0D192B]">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#141920] dark:text-[#E6EEF8]">
                    <Cpu className="h-4 w-4 text-[#1A52B8] dark:text-[#6CB0FF]" />
                    <span>{isAr ? 'الأجزاء المترابطة' : 'Interfacing Parts'}</span>
                  </div>
                  <ul className="mt-3 space-y-1.5 text-sm text-[#36404D] dark:text-[#C9D8EB]">
                    {(isAr ? entry.connectedPartsAr : entry.connectedPartsEn).map((c, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="font-mono text-xs text-[#1A52B8] dark:text-[#6CB0FF]">{i + 1}.</span>
                        <span>{c}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              </div>

              <section className="rounded-xl border border-[#C94A29]/30 bg-[#C94A29]/5 p-4 dark:bg-[#C94A29]/10">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#C94A29]">
                  <AlertTriangle className="h-4 w-4" />
                  <span>{isAr ? 'علامات التآكل والتلف المبكر' : 'Early Wear & Damage Indicators'}</span>
                </div>
                <ul className="mt-2.5 space-y-1.5 text-sm text-[#36404D] dark:text-[#E6EEF8]">
                  {(isAr ? entry.wearSignsAr : entry.wearSignsEn).map((w, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C94A29]" />
                      <span>{w}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="border-t border-[#E6ECF2] pt-4 dark:border-[#223957]">
                <h3 className="text-sm font-semibold text-[#141920] dark:text-[#E6EEF8]">
                  {isAr ? 'المراجع الهندسية والعلمية' : 'Scientific & Technical References'}
                </h3>
                <div className="mt-2.5 divide-y divide-[#E6ECF2] dark:divide-[#223957]">
                  {entry.references.map((ref, i) => (
                    <div key={i} className="flex flex-wrap items-center justify-between gap-2 py-2 text-xs">
                      {ref.url ? (
                        <a
                          href={ref.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 font-semibold text-[#1A52B8] hover:underline dark:text-[#6CB0FF]"
                        >
                          <FileText className="h-3.5 w-3.5 shrink-0" />
                          <span>{ref.title}</span>
                        </a>
                      ) : (
                        <span className="font-medium text-[#141920] dark:text-[#E6EEF8]">{ref.title}</span>
                      )}
                      <span className="text-[#566170] dark:text-[#9BB0CA]">
                        {ref.source} · {ref.year}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          {activeTab === 'how_it_works' && (
            <div className="space-y-6">
              <div className="rounded-xl border border-[#D8DFE8] bg-[#F6F8FB] p-4 dark:border-[#284266] dark:bg-[#0D192B]">
                <div className="text-xs font-semibold uppercase tracking-wide" style={{ color: principle.color }}>
                  {isAr ? principle.ar : principle.en}
                </div>
                <h3 className="mt-1 text-base font-semibold text-[#141920] dark:text-[#E6EEF8]">
                  {isAr ? 'المبدأ الفيزيائي / الهندسي الحاكم' : 'Governing Physical Principle'}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#36404D] dark:text-[#C9D8EB]">
                  {isAr ? entry.physicalPrincipleAr : entry.physicalPrincipleEn}
                </p>
              </div>

              <section>
                <h3 className="text-sm font-semibold text-[#141920] dark:text-[#E6EEF8]">
                  {isAr ? 'تسلسل العمل خطوة بخطوة' : 'Sequential Operating Cycle'}
                </h3>
                <ol className="mt-3 space-y-3">
                  {(isAr ? entry.howItWorksStepsAr : entry.howItWorksStepsEn).map((step, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 rounded-lg border border-[#E6ECF2] bg-white p-3.5 dark:border-[#223957] dark:bg-[#14253D]"
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#1A52B8] font-mono text-xs font-semibold text-white tabular-nums dark:bg-[#4C8BF5] dark:text-[#0D192B]">
                        {idx + 1}
                      </span>
                      <p className="text-sm leading-relaxed text-[#36404D] dark:text-[#C9D8EB]">{step}</p>
                    </li>
                  ))}
                </ol>
              </section>

              {entry.simulationId && simInfo && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#1A52B8]/30 bg-[#1A52B8]/5 p-4 dark:bg-[#4C8BF5]/10">
                  <div>
                    <p className="text-sm font-semibold text-[#141920] dark:text-[#E6EEF8]">
                      {isAr ? 'شاهد آلية العمل بحركة تفاعلية ثلاثية الأبعاد' : 'Inspect the Mechanism in Real-Time 3D'}
                    </p>
                    <p className="text-xs text-[#566170] dark:text-[#9BB0CA]">
                      {isAr ? simInfo.ar : simInfo.en}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenSimulation(entry.simulationId!);
                    }}
                    className="flex items-center gap-1.5 rounded-lg bg-[#1A52B8] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#143F8F] dark:bg-[#4C8BF5] dark:text-[#0D192B] whitespace-nowrap"
                  >
                    <Play className="h-3.5 w-3.5" />
                    <span>{isAr ? 'افتح المحاكاة' : 'Open Simulation'}</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {activeTab === 'faults' && (
            <div className="space-y-3">
              <p className="text-xs text-[#566170] dark:text-[#9BB0CA]">
                {isAr
                  ? 'الأعطال الشائعة المصاحبة لهذه القطعة مع الأعراض المباشرة والأسباب الجذرية:'
                  : 'Common failure modes mapped to observed symptoms and root causes:'}
              </p>
              {entry.faults.map((f, idx) => {
                const sevLabel =
                  f.severity === 'high'
                    ? isAr ? 'حرج' : 'High'
                    : f.severity === 'medium'
                      ? isAr ? 'متوسط' : 'Medium'
                      : isAr ? 'منخفض' : 'Low';
                const sevColor =
                  f.severity === 'high'
                    ? 'text-[#C94A29]'
                    : f.severity === 'medium'
                      ? 'text-[#B45309] dark:text-[#F59E0B]'
                      : 'text-[#15803D] dark:text-[#4ADE80]';
                return (
                  <div
                    key={idx}
                    className="rounded-xl border border-[#D8DFE8] bg-white p-4 dark:border-[#284266] dark:bg-[#14253D]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-sm font-semibold text-[#141920] dark:text-[#E6EEF8]">
                        {isAr ? f.faultAr : f.faultEn}
                      </h4>
                      <span className={`text-xs font-semibold ${sevColor}`}>
                        {isAr ? 'الخطورة:' : 'Severity:'} {sevLabel}
                      </span>
                    </div>
                    <div className="mt-2.5 grid grid-cols-1 gap-3 border-t border-[#E6ECF2] pt-2.5 text-xs dark:border-[#223957] sm:grid-cols-2">
                      <div>
                        <span className="font-semibold text-[#566170] dark:text-[#9BB0CA]">
                          {isAr ? 'العلامة / العرض:' : 'Symptom:'}
                        </span>
                        <p className="mt-0.5 text-sm text-[#36404D] dark:text-[#C9D8EB]">
                          {isAr ? f.symptomAr : f.symptomEn}
                        </p>
                      </div>
                      <div>
                        <span className="font-semibold text-[#566170] dark:text-[#9BB0CA]">
                          {isAr ? 'السبب المحتمل:' : 'Root Cause:'}
                        </span>
                        <p className="mt-0.5 text-sm text-[#36404D] dark:text-[#C9D8EB]">
                          {isAr ? f.causeAr : f.causeEn}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === 'diagnostics' && (
            <div className="space-y-4">
              <p className="text-xs text-[#566170] dark:text-[#9BB0CA]">
                {isAr
                  ? 'خطوات الفحص والقياس للتحقق من سلامة القطعة قبل الاستبدال:'
                  : 'Verification procedures and expected readings prior to part replacement:'}
              </p>
              <div className="space-y-3">
                {entry.diagnostics.map((d, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-[#D8DFE8] bg-white p-4 dark:border-[#284266] dark:bg-[#14253D]"
                  >
                    <div className="flex items-center gap-2">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#1A52B8]/10 font-mono text-xs font-semibold text-[#1A52B8] dark:text-[#6CB0FF]">
                        {idx + 1}
                      </span>
                      <h4 className="text-sm font-semibold text-[#141920] dark:text-[#E6EEF8]">
                        {isAr ? d.checkAr : d.checkEn}
                      </h4>
                    </div>
                    <div className="mt-3 grid grid-cols-1 gap-3 border-t border-[#E6ECF2] pt-3 text-sm dark:border-[#223957] sm:grid-cols-2">
                      <div>
                        <span className="text-xs font-semibold text-[#566170] dark:text-[#9BB0CA]">
                          {isAr ? 'طريقة الفحص:' : 'Procedure:'}
                        </span>
                        <p className="mt-0.5 text-[#36404D] dark:text-[#C9D8EB]">
                          {isAr ? d.methodAr : d.methodEn}
                        </p>
                      </div>
                      <div>
                        <span className="text-xs font-semibold text-[#15803D] dark:text-[#4ADE80]">
                          {isAr ? 'القراءة / النتيجة السليمة:' : 'Expected Pass Result:'}
                        </span>
                        <p className="mt-0.5 text-[#36404D] dark:text-[#C9D8EB]">
                          {isAr ? d.expectedAr : d.expectedEn}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'maintenance' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <section className="rounded-xl border border-[#D8DFE8] bg-white p-4 dark:border-[#284266] dark:bg-[#14253D]">
                  <h3 className="text-sm font-semibold text-[#141920] dark:text-[#E6EEF8]">
                    {isAr ? 'خطوات الفك' : 'Removal Steps'}
                  </h3>
                  <ol className="mt-2.5 space-y-2 text-sm text-[#36404D] dark:text-[#C9D8EB]">
                    {(isAr ? entry.removeStepsAr : entry.removeStepsEn).map((s, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="font-mono text-xs font-semibold text-[#C94A29] tabular-nums">{i + 1}.</span>
                        <span>{s}</span>
                      </li>
                    ))}
                  </ol>
                </section>

                <section className="rounded-xl border border-[#D8DFE8] bg-white p-4 dark:border-[#284266] dark:bg-[#14253D]">
                  <h3 className="text-sm font-semibold text-[#141920] dark:text-[#E6EEF8]">
                    {isAr ? 'خطوات التركيب' : 'Installation Steps'}
                  </h3>
                  <ol className="mt-2.5 space-y-2 text-sm text-[#36404D] dark:text-[#C9D8EB]">
                    {(isAr ? entry.installStepsAr : entry.installStepsEn).map((s, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="font-mono text-xs font-semibold text-[#1A52B8] tabular-nums dark:text-[#6CB0FF]">{i + 1}.</span>
                        <span>{s}</span>
                      </li>
                    ))}
                  </ol>
                </section>
              </div>

              <section className="rounded-xl border border-[#D8DFE8] bg-[#F6F8FB] p-4 dark:border-[#284266] dark:bg-[#0D192B]">
                <h3 className="text-sm font-semibold text-[#141920] dark:text-[#E6EEF8]">
                  {isAr ? 'طرق الإصلاح والصيانة المعتمدة' : 'Repair & Servicing Methods'}
                </h3>
                <ul className="mt-2.5 space-y-1.5 text-sm text-[#36404D] dark:text-[#C9D8EB]">
                  {(isAr ? entry.repairStepsAr : entry.repairStepsEn).map((r, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1A52B8] dark:text-[#6CB0FF]" />
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <section className="rounded-xl border border-[#D8DFE8] bg-white p-4 dark:border-[#284266] dark:bg-[#14253D]">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#141920] dark:text-[#E6EEF8]">
                    <ClipboardList className="h-4 w-4 text-[#1A52B8] dark:text-[#6CB0FF]" />
                    <span>{isAr ? 'الأدوات اللازمة' : 'Required Tools'}</span>
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#36404D] dark:text-[#C9D8EB]">
                    {(isAr ? entry.toolsAr : entry.toolsEn).join(' · ')}
                  </p>
                </section>

                <section className="rounded-xl border border-[#C94A29]/30 bg-[#C94A29]/5 p-4 dark:bg-[#C94A29]/10">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#C94A29]">
                    <ShieldAlert className="h-4 w-4" />
                    <span>{isAr ? 'الوقاية والسلامة المهنية' : 'Safety Precautions'}</span>
                  </div>
                  <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#36404D] dark:text-[#E6EEF8]">
                    {(isAr ? entry.safetyTipsAr : entry.safetyTipsEn).map((t, i) => (
                      <li key={i}>• {t}</li>
                    ))}
                  </ul>
                </section>
              </div>
            </div>
          )}

          {activeTab === 'specs' && (
            <div className="space-y-4">
              <div className="overflow-hidden rounded-xl border border-[#D8DFE8] dark:border-[#284266]">
                <table className="w-full text-sm">
                  <tbody className="divide-y divide-[#E6ECF2] dark:divide-[#223957]">
                    {entry.specs.map((sp, i) => (
                      <tr key={i} className={i % 2 === 0 ? 'bg-white dark:bg-[#14253D]' : 'bg-[#F6F8FB] dark:bg-[#0D192B]'}>
                        <th className="w-2/5 px-4 py-3 text-start font-medium text-[#566170] dark:text-[#9BB0CA]">
                          {isAr ? sp.labelAr : sp.labelEn}
                        </th>
                        <td className="px-4 py-3 font-mono text-xs font-medium text-[#141920] tabular-nums dark:text-[#E6EEF8]">
                          {sp.value}
                        </td>
                      </tr>
                    ))}
                    <tr className="bg-white dark:bg-[#14253D]">
                      <th className="px-4 py-3 text-start font-medium text-[#566170] dark:text-[#9BB0CA]">
                        {isAr ? 'رقم القطعة ضمن المخطط' : 'Callout Index'}
                      </th>
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-[#C94A29] tabular-nums">
                        {entry.partNumber} ({model.code})
                      </td>
                    </tr>
                    <tr className="bg-[#F6F8FB] dark:bg-[#0D192B]">
                      <th className="px-4 py-3 text-start font-medium text-[#566170] dark:text-[#9BB0CA]">
                        {isAr ? 'المقياس / العصر' : 'Scale / Era'}
                      </th>
                      <td className="px-4 py-3 font-mono text-xs text-[#141920] tabular-nums dark:text-[#E6EEF8]">
                        {model.scaleLabel} · {model.era}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'quiz' && (
            <div className="space-y-5">
              {entry.quiz.map((q, qIdx) => {
                const chosen = answers[q.id];
                const isRight = chosen === q.correctIndex;
                return (
                  <div
                    key={q.id}
                    className="rounded-xl border border-[#D8DFE8] bg-white p-4 dark:border-[#284266] dark:bg-[#14253D]"
                  >
                    <p className="text-sm font-semibold text-[#141920] dark:text-[#E6EEF8]">
                      <span className="font-mono text-[#1A52B8] dark:text-[#6CB0FF]">{qIdx + 1}. </span>
                      {isAr ? q.questionAr : q.questionEn}
                    </p>
                    <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {(isAr ? q.optionsAr : q.optionsEn).map((opt, optIdx) => {
                        const selected = chosen === optIdx;
                        const revealCorrect = quizSubmitted && optIdx === q.correctIndex;
                        const revealWrong = quizSubmitted && selected && optIdx !== q.correctIndex;
                        return (
                          <button
                            key={optIdx}
                            type="button"
                            disabled={quizSubmitted}
                            onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                            className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2.5 text-start text-xs font-medium transition-colors ${
                              revealCorrect
                                ? 'border-[#15803D] bg-[#15803D]/10 text-[#15803D] dark:text-[#4ADE80]'
                                : revealWrong
                                  ? 'border-[#C94A29] bg-[#C94A29]/10 text-[#C94A29]'
                                  : selected
                                    ? 'border-[#1A52B8] bg-[#1A52B8]/10 text-[#1A52B8] dark:border-[#4C8BF5] dark:text-[#6CB0FF]'
                                    : 'border-[#D8DFE8] bg-[#F6F8FB] text-[#141920] hover:border-[#1A52B8] dark:border-[#284266] dark:bg-[#0D192B] dark:text-[#E6EEF8]'
                            }`}
                          >
                            <span>{opt}</span>
                            {revealCorrect && <CheckCircle2 className="h-4 w-4 shrink-0" />}
                            {revealWrong && <XCircle className="h-4 w-4 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                    {quizSubmitted && (
                      <p
                        className={`mt-3 text-xs leading-relaxed ${
                          isRight
                            ? 'text-[#15803D] dark:text-[#4ADE80]'
                            : 'text-[#C94A29]'
                        }`}
                      >
                        {isAr ? q.explanationAr : q.explanationEn}
                      </p>
                    )}
                  </div>
                );
              })}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                {quizSubmitted ? (
                  <>
                    <p className="text-sm font-semibold text-[#141920] tabular-nums dark:text-[#E6EEF8]">
                      {isAr
                        ? `النتيجة: ${correctCount} من ${entry.quiz.length}`
                        : `Score: ${correctCount} / ${entry.quiz.length}`}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setAnswers({});
                        setQuizSubmitted(false);
                      }}
                      className="rounded-lg border border-[#D8DFE8] px-4 py-2 text-xs font-semibold text-[#141920] hover:border-[#1A52B8] dark:border-[#284266] dark:text-[#E6EEF8]"
                    >
                      {isAr ? 'إعادة الاختبار' : 'Retry Quiz'}
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    disabled={Object.keys(answers).length < entry.quiz.length}
                    onClick={handleSubmitQuiz}
                    className="rounded-lg bg-[#1A52B8] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#143F8F] disabled:cursor-not-allowed disabled:opacity-45 dark:bg-[#4C8BF5] dark:text-[#0D192B]"
                  >
                    {isAr ? 'تصحيح الإجابات وحفظ النتيجة' : 'Check Answers & Save Score'}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Fullscreen Image Zoom Lightbox */}
      {zoomedPhoto && (
        <div
          className="fixed inset-0 z-[80] flex flex-col items-center justify-center bg-[#0B1626]/92 p-4 sm:p-8"
          onClick={(e) => {
            if (e.target === e.currentTarget) setZoomedPhoto(null);
          }}
        >
          <div className="mb-3 flex w-full max-w-5xl items-center justify-between gap-4 text-white">
            <p className="truncate text-sm font-medium">{zoomedPhoto.caption}</p>
            <button
              type="button"
              onClick={() => setZoomedPhoto(null)}
              aria-label={isAr ? 'إغلاق التكبير' : 'Close zoom'}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="flex max-h-[82vh] w-full max-w-5xl items-center justify-center overflow-hidden rounded-xl border border-white/15 bg-[#F2F4F7]">
            <img
              src={zoomedPhoto.url}
              alt={zoomedPhoto.caption}
              referrerPolicy="no-referrer"
              className="max-h-[82vh] w-full object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
