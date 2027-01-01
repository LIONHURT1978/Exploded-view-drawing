import {
  Camera,
  ChevronDown,
  ChevronUp,
  Cog,
  GitCommitHorizontal,
  Hash,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import type { Language } from '@/src/types/encyclopedia';
import type { CameraPreset, RenderStyle } from '@/src/types/exploded';

interface ControlDockProps {
  explode: number;
  onExplodeChange: (v: number) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  supportsSim?: boolean;
  simActive?: boolean;
  onToggleSim?: () => void;
  renderStyle: RenderStyle;
  onRenderStyleChange: (s: RenderStyle) => void;
  showGuides: boolean;
  onToggleGuides: () => void;
  showCallouts: boolean;
  onToggleCallouts: () => void;
  onCameraPreset: (p: CameraPreset) => void;
  onResetCamera: () => void;
  onSnapshot: () => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  isPosterMode: boolean;
  isDark: boolean;
  lang: Language;
}

const STYLE_OPTIONS: { id: RenderStyle; ar: string; en: string }[] = [
  { id: 'technical', ar: 'رسم هندسي', en: 'Technical' },
  { id: 'studio', ar: 'واقعي', en: 'Studio PBR' },
  { id: 'blueprint', ar: 'زرقاني', en: 'Blueprint' },
  { id: 'xray', ar: 'أشعة سينية', en: 'X-Ray' },
];

const CAMERA_OPTIONS: { id: CameraPreset; ar: string; en: string }[] = [
  { id: 'iso', ar: 'منظور', en: 'Iso' },
  { id: 'front', ar: 'أمامي', en: 'Front' },
  { id: 'side', ar: 'جانبي', en: 'Side' },
  { id: 'top', ar: 'علوي', en: 'Top' },
];

export function ControlDock({
  explode,
  onExplodeChange,
  isPlaying,
  onTogglePlay,
  supportsSim = false,
  simActive = false,
  onToggleSim,
  renderStyle,
  onRenderStyleChange,
  showGuides,
  onToggleGuides,
  showCallouts,
  onToggleCallouts,
  onCameraPreset,
  onResetCamera,
  onSnapshot,
  collapsed,
  onToggleCollapse,
  isPosterMode,
  isDark,
  lang,
}: ControlDockProps) {
  const isAr = lang === 'ar';
  const pct = Math.round(explode * 100);
  const gradDir = isAr ? 'to left' : 'to right';

  if (isPosterMode) return null;

  return (
    <div
      className={`pointer-events-none fixed bottom-4 left-1/2 z-30 flex w-[min(1040px,96vw)] -translate-x-1/2 flex-col items-center transition-transform duration-200 ${
        collapsed ? 'translate-y-[calc(100%-34px)]' : 'translate-y-0'
      }`}
    >
      {/* Collapse / Expand tab */}
      <button
        type="button"
        onClick={onToggleCollapse}
        aria-expanded={!collapsed}
        className="pointer-events-auto mb-1.5 flex items-center gap-1.5 rounded-t-lg border border-b-0 border-[#D8DFE8] bg-white px-3.5 py-1 text-xs font-medium text-[#566170] shadow-xs transition-colors hover:text-[#141920] dark:border-[#284266] dark:bg-[#14253D] dark:text-[#9BB0CA] dark:hover:text-[#E6EEF8] whitespace-nowrap shrink-0"
      >
        {collapsed ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        <span>
          {collapsed
            ? isAr ? 'إظهار أدوات التحكم' : 'Show Controls'
            : isAr ? 'إخفاء الأدوات' : 'Hide Controls'}
        </span>
      </button>

      {/* Main Dock Surface */}
      <div className="pointer-events-auto flex w-full flex-col gap-3 rounded-xl border border-[#D8DFE8] bg-white/97 p-3 shadow-md dark:border-[#284266] dark:bg-[#14253D]/97 md:flex-row md:items-center md:justify-between md:gap-3 md:px-4 md:py-2.5">
        {/* Explode slider + Play + Live Mechanism Sim */}
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <button
            type="button"
            onClick={onTogglePlay}
            title={isAr ? (isPlaying ? 'إيقاف التفكيك التلقائي' : 'تشغيل التفكيك التلقائي') : 'Toggle auto-explode'}
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors ${
              isPlaying
                ? 'border-[#1A52B8] bg-[#1A52B8] text-white dark:border-[#4C8BF5] dark:bg-[#4C8BF5]'
                : 'border-[#D8DFE8] bg-[#F2F4F7] text-[#141920] hover:border-[#1A52B8] dark:border-[#284266] dark:bg-[#0D192B] dark:text-[#E6EEF8]'
            }`}
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </button>

          {supportsSim && onToggleSim && (
            <button
              type="button"
              onClick={onToggleSim}
              title={isAr ? 'تشغيل/إيقاف حركة الأجزاء الداخلية (مكابس، تروس، مراوح، عجلات)' : 'Toggle live internal mechanism motion'}
              className={`flex h-9 shrink-0 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                simActive
                  ? 'border-[#C94A29] bg-[#C94A29] text-white'
                  : 'border-[#D8DFE8] bg-[#F2F4F7] text-[#141920] hover:border-[#C94A29] dark:border-[#284266] dark:bg-[#0D192B] dark:text-[#E6EEF8]'
              }`}
            >
              <Cog className={`h-3.5 w-3.5 ${simActive ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">
                {isAr ? (simActive ? 'إيقاف الحركة' : 'تشغيل الآلية') : simActive ? 'Stop Sim' : 'Run Sim'}
              </span>
            </button>
          )}

          <div className="flex flex-1 flex-col gap-1">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="explode-range" className="font-medium text-[#141920] dark:text-[#E6EEF8] whitespace-nowrap">
                {isAr ? 'نسبة التفكيك' : 'Explode'}
              </label>
              <span className="font-mono font-semibold text-[#1A52B8] tabular-nums dark:text-[#6CB0FF]" dir="ltr">
                {pct}%
              </span>
            </div>
            <input
              id="explode-range"
              type="range"
              min={0}
              max={100}
              value={pct}
              onChange={(e) => onExplodeChange(Number(e.target.value) / 100)}
              className="draft-slider w-full bg-[#D8DFE8] dark:bg-[#284266]"
              style={{
                background: isDark
                  ? `linear-gradient(${gradDir}, #4C8BF5 ${pct}%, #284266 ${pct}%)`
                  : `linear-gradient(${gradDir}, #1A52B8 ${pct}%, #D8DFE8 ${pct}%)`,
              }}
            />
          </div>
        </div>

        <div className="hidden h-8 w-px bg-[#D8DFE8] dark:bg-[#284266] md:block" />

        {/* Render Style segmented buttons */}
        <div className="flex items-center gap-1 overflow-x-auto rounded-lg bg-[#F2F4F7] p-1 dark:bg-[#0D192B]">
          {STYLE_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => onRenderStyleChange(opt.id)}
              className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                renderStyle === opt.id
                  ? 'bg-white text-[#141920] shadow-xs dark:bg-[#1E3656] dark:text-[#E6EEF8]'
                  : 'text-[#566170] hover:text-[#141920] dark:text-[#9BB0CA] dark:hover:text-[#E6EEF8]'
              }`}
            >
              {isAr ? opt.ar : opt.en}
            </button>
          ))}
        </div>

        <div className="hidden h-8 w-px bg-[#D8DFE8] dark:bg-[#284266] md:block" />

        {/* Camera & utilities */}
        <div className="flex items-center justify-between gap-2 md:justify-end">
          <div className="hidden items-center gap-1 lg:flex">
            {CAMERA_OPTIONS.map((cam) => (
              <button
                key={cam.id}
                type="button"
                onClick={() => onCameraPreset(cam.id)}
                className="rounded-md px-2 py-1.5 text-xs font-medium text-[#566170] transition-colors hover:bg-[#F2F4F7] hover:text-[#141920] dark:text-[#9BB0CA] dark:hover:bg-[#0D192B] dark:hover:text-[#E6EEF8] whitespace-nowrap shrink-0"
              >
                {isAr ? cam.ar : cam.en}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onToggleGuides}
              title={isAr ? 'إظهار أو إخفاء محاور التفكيك' : 'Toggle explosion guides'}
              className={`flex h-8 w-8 items-center justify-center rounded-md border transition-colors ${
                showGuides
                  ? 'border-[#1A52B8]/50 bg-[#1A52B8]/10 text-[#1A52B8] dark:border-[#5CA0F5]/60 dark:text-[#6CB0FF]'
                  : 'border-transparent text-[#566170] hover:bg-[#F2F4F7] dark:text-[#9BB0CA] dark:hover:bg-[#0D192B]'
              }`}
            >
              <GitCommitHorizontal className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onToggleCallouts}
              title={isAr ? 'إظهار أو إخفاء أرقام الأجزاء' : 'Toggle part callout numbers'}
              className={`flex h-8 w-8 items-center justify-center rounded-md border transition-colors ${
                showCallouts
                  ? 'border-[#1A52B8]/50 bg-[#1A52B8]/10 text-[#1A52B8] dark:border-[#5CA0F5]/60 dark:text-[#6CB0FF]'
                  : 'border-transparent text-[#566170] hover:bg-[#F2F4F7] dark:text-[#9BB0CA] dark:hover:bg-[#0D192B]'
              }`}
            >
              <Hash className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onResetCamera}
              title={isAr ? 'إعادة ضبط الكاميرا (R)' : 'Reset camera (R)'}
              className="flex h-8 w-8 items-center justify-center rounded-md text-[#566170] transition-colors hover:bg-[#F2F4F7] hover:text-[#141920] dark:text-[#9BB0CA] dark:hover:bg-[#0D192B] dark:hover:text-[#E6EEF8]"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onSnapshot}
              title={isAr ? 'حفظ صورة PNG للرسم' : 'Save PNG snapshot'}
              className="flex h-8 w-8 items-center justify-center rounded-md text-[#566170] transition-colors hover:bg-[#F2F4F7] hover:text-[#141920] dark:text-[#9BB0CA] dark:hover:bg-[#0D192B] dark:hover:text-[#E6EEF8]"
            >
              <Camera className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
