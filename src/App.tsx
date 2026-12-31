import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  Layers,
  List,
  Moon,
  Shuffle,
  Sun,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { CatalogView } from '@/src/components/CatalogView';
import { ControlDock } from '@/src/components/ControlDock';
import {
  ExplodedViewport,
  type ExplodedViewportHandle,
} from '@/src/components/ExplodedViewport';
import { PartsDrawer } from '@/src/components/PartsDrawer';
import { getAdjacentModelId, getModelById, MODEL_CATALOG } from '@/src/data/catalog';
import type {
  CameraPreset,
  ModelId,
  RenderStyle,
  StudioViewMode,
} from '@/src/types/exploded';

const FAVORITES_KEY = 'miqyas_favorites_v1';
const THEME_KEY = 'miqyas_theme_v1';

export default function App() {
  const [route, setRoute] = useState<'studio' | 'catalog'>('studio');
  const [modelId, setModelId] = useState<ModelId>('car');
  const [explode, setExplode] = useState(0.58);
  const [isPlaying, setIsPlaying] = useState(false);
  const [renderStyle, setRenderStyle] = useState<RenderStyle>('technical');
  const [showGuides, setShowGuides] = useState(true);
  const [showCallouts, setShowCallouts] = useState(true);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [partsOpen, setPartsOpen] = useState(false);
  const [viewMode, setViewMode] = useState<StudioViewMode>('interactive3d');
  const [selectedPartId, setSelectedPartId] = useState<string | null>(null);
  const [isolatedPartId, setIsolatedPartId] = useState<string | null>(null);

  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem(THEME_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  const [favorites, setFavorites] = useState<ModelId[]>(() => {
    try {
      const raw = localStorage.getItem(FAVORITES_KEY);
      if (raw) return JSON.parse(raw) as ModelId[];
    } catch {
      // ignore storage errors
    }
    return ['car', 'airplane'];
  });

  const viewportRef = useRef<ExplodedViewportHandle | null>(null);
  const model = getModelById(modelId);
  const isFav = favorites.includes(modelId);

  // Sync dark mode class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [isDark]);

  // Persist favorites
  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
    } catch {
      // ignore
    }
  }, [favorites]);

  const handleToggleFavorite = useCallback((id: ModelId) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const handleSelectModel = useCallback((id: ModelId) => {
    setModelId(id);
    setSelectedPartId(null);
    setIsolatedPartId(null);
    setIsPlaying(false);
    setViewMode('interactive3d');
    setExplode(0.62);
    setRoute('studio');
  }, []);

  const handlePickRandom = useCallback(() => {
    const idx = Math.floor(Math.random() * MODEL_CATALOG.length);
    handleSelectModel(MODEL_CATALOG[idx].id);
  }, [handleSelectModel]);

  const handleStepModel = useCallback(
    (delta: number) => {
      handleSelectModel(getAdjacentModelId(modelId, delta));
    },
    [handleSelectModel, modelId]
  );

  const handleSelectPart = useCallback((pid: string | null) => {
    setSelectedPartId(pid);
    if (pid) {
      setPartsOpen(true);
    } else {
      setIsolatedPartId(null);
    }
  }, []);

  const handleToggleIsolate = useCallback((pid: string) => {
    setIsolatedPartId((prev) => (prev === pid ? null : pid));
  }, []);

  const handleExplodeChange = useCallback((v: number) => {
    setIsPlaying(false);
    setExplode(v);
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    if (route !== 'studio') return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (e.code === 'Space') {
        e.preventDefault();
        setIsPlaying((p) => !p);
      } else if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((c) => !c);
      } else if (e.key === 'r' || e.key === 'R') {
        viewportRef.current?.resetCamera();
      } else if (e.key === '1') {
        viewportRef.current?.setCameraPreset('iso');
      } else if (e.key === '2') {
        viewportRef.current?.setCameraPreset('front');
      } else if (e.key === '3') {
        viewportRef.current?.setCameraPreset('side');
      } else if (e.key === '4') {
        viewportRef.current?.setCameraPreset('top');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [route]);

  const handleQuickCategoryNav = (id: ModelId) => {
    handleSelectModel(id);
  };

  return (
    <div className="min-h-screen w-full bg-[#F2F4F7] text-[#141920] dark:bg-[#0D192B] dark:text-[#E6EEF8]">
      {/* Strict 3-zone top bar contract */}
      <header className="fixed top-0 right-0 left-0 z-50 flex h-16 items-center justify-between gap-8 border-b border-[#D8DFE8] bg-white px-5 dark:border-[#284266] dark:bg-[#0D192B] sm:px-8">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => setRoute('studio')}
          className="text-xl font-bold tracking-tight text-[#141920] dark:text-[#E6EEF8] whitespace-nowrap shrink-0"
        >
          مِقياس
        </button>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav className="hidden items-center gap-6 text-sm font-medium text-[#566170] dark:text-[#9BB0CA] md:flex">
          <button
            type="button"
            onClick={() => handleQuickCategoryNav('car')}
            className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
              route === 'studio' && modelId === 'car'
                ? 'border-[#1A52B8] text-[#141920] dark:border-[#4C8BF5] dark:text-[#E6EEF8]'
                : 'border-transparent hover:text-[#141920] dark:hover:text-[#E6EEF8]'
            }`}
          >
            السيارات
          </button>
          <button
            type="button"
            onClick={() => handleQuickCategoryNav('airplane')}
            className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
              route === 'studio' && modelId === 'airplane'
                ? 'border-[#1A52B8] text-[#141920] dark:border-[#4C8BF5] dark:text-[#E6EEF8]'
                : 'border-transparent hover:text-[#141920] dark:hover:text-[#E6EEF8]'
            }`}
          >
            الطيران
          </button>
          <button
            type="button"
            onClick={() => handleQuickCategoryNav('train')}
            className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
              route === 'studio' && modelId === 'train'
                ? 'border-[#1A52B8] text-[#141920] dark:border-[#4C8BF5] dark:text-[#E6EEF8]'
                : 'border-transparent hover:text-[#141920] dark:hover:text-[#E6EEF8]'
            }`}
          >
            القطار
          </button>
          <button
            type="button"
            onClick={() => handleQuickCategoryNav('television')}
            className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
              route === 'studio' && modelId === 'television'
                ? 'border-[#1A52B8] text-[#141920] dark:border-[#4C8BF5] dark:text-[#E6EEF8]'
                : 'border-transparent hover:text-[#141920] dark:hover:text-[#E6EEF8]'
            }`}
          >
            الشاشات
          </button>
          <button
            type="button"
            onClick={() => handleQuickCategoryNav('tank')}
            className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
              route === 'studio' && modelId === 'tank'
                ? 'border-[#1A52B8] text-[#141920] dark:border-[#4C8BF5] dark:text-[#E6EEF8]'
                : 'border-transparent hover:text-[#141920] dark:hover:text-[#E6EEF8]'
            }`}
          >
            الدبابة
          </button>
          <button
            type="button"
            onClick={() => handleQuickCategoryNav('ak47')}
            className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
              route === 'studio' && modelId === 'ak47'
                ? 'border-[#1A52B8] text-[#141920] dark:border-[#4C8BF5] dark:text-[#E6EEF8]'
                : 'border-transparent hover:text-[#141920] dark:hover:text-[#E6EEF8]'
            }`}
          >
            كلاشينكوف
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <button
          type="button"
          onClick={() => setRoute(route === 'studio' ? 'catalog' : 'studio')}
          className="rounded-lg bg-[#141920] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1A52B8] dark:bg-[#4C8BF5] dark:text-[#0D192B] dark:hover:bg-[#6CA2F8] whitespace-nowrap shrink-0 tabular-nums"
        >
          {route === 'studio'
            ? `تصفح الأطلس (${MODEL_CATALOG.length.toLocaleString('en-US')})`
            : 'العودة للاستوديو'}
        </button>
      </header>

      {/* Main Content */}
      {route === 'catalog' ? (
        <CatalogView
          activeModelId={modelId}
          favorites={favorites}
          onToggleFavorite={handleToggleFavorite}
          onSelectModel={handleSelectModel}
          onPickRandom={handlePickRandom}
        />
      ) : (
        <div className="relative h-screen w-full overflow-hidden pt-16">
          {/* Interactive 3D Viewport */}
          <ExplodedViewport
            ref={viewportRef}
            model={model}
            explode={explode}
            isPlaying={isPlaying}
            onAutoExplodeChange={(v) => setExplode(v)}
            renderStyle={renderStyle}
            showGuides={showGuides}
            showCallouts={showCallouts}
            isDark={isDark}
            viewMode={viewMode}
            selectedPartId={selectedPartId}
            isolatedPartId={isolatedPartId}
            onSelectPart={handleSelectPart}
          />

          {/* Compact Top-Right Studio Title Block (unobstructed center!) */}
          <div className="pointer-events-auto fixed top-20 right-5 z-20 flex max-w-[340px] flex-col rounded-xl border border-[#D8DFE8] bg-white/95 px-4 py-3 shadow-xs dark:border-[#284266] dark:bg-[#14253D]/95">
            <div className="flex items-center gap-2 text-[11px] text-[#566170] dark:text-[#9BB0CA]">
              <span className="font-mono font-semibold text-[#1A52B8] tabular-nums dark:text-[#6CB0FF]">
                {model.code}
              </span>
              <span aria-hidden="true">·</span>
              <span>{model.categoryAr}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{model.parts.length} قطعة</span>
            </div>
            <h1 className="mt-0.5 text-lg font-bold leading-snug text-[#141920] dark:text-[#E6EEF8]">
              {model.nameAr}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPartsOpen((o) => !o)}
                className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  partsOpen
                    ? 'border-[#1A52B8] bg-[#1A52B8] text-white dark:border-[#4C8BF5] dark:bg-[#4C8BF5] dark:text-[#0D192B]'
                    : 'border-[#D8DFE8] bg-[#F2F4F7] text-[#141920] hover:border-[#1A52B8] dark:border-[#284266] dark:bg-[#0D192B] dark:text-[#E6EEF8]'
                }`}
              >
                <List className="h-3.5 w-3.5" />
                <span>المكونات</span>
              </button>

              {model.posterUrl && (
                <button
                  type="button"
                  onClick={() =>
                    setViewMode((v) => (v === 'interactive3d' ? 'poster2d' : 'interactive3d'))
                  }
                  className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    viewMode === 'poster2d'
                      ? 'border-[#1A52B8] bg-[#1A52B8] text-white dark:border-[#4C8BF5] dark:bg-[#4C8BF5] dark:text-[#0D192B]'
                      : 'border-[#D8DFE8] bg-[#F2F4F7] text-[#141920] hover:border-[#1A52B8] dark:border-[#284266] dark:bg-[#0D192B] dark:text-[#E6EEF8]'
                  }`}
                >
                  {viewMode === 'poster2d' ? (
                    <>
                      <Layers className="h-3.5 w-3.5" />
                      <span>تفاعلي 3D</span>
                    </>
                  ) : (
                    <>
                      <ImageIcon className="h-3.5 w-3.5" />
                      <span>رسم فني</span>
                    </>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={() => handleToggleFavorite(model.id)}
                title={isFav ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}
                className={`flex h-7 w-7 items-center justify-center rounded-md border transition-colors ${
                  isFav
                    ? 'border-[#C94A29]/40 bg-[#C94A29]/10 text-[#C94A29]'
                    : 'border-[#D8DFE8] bg-[#F2F4F7] text-[#566170] hover:text-[#141920] dark:border-[#284266] dark:bg-[#0D192B] dark:text-[#9BB0CA]'
                }`}
              >
                <Bookmark className="h-3.5 w-3.5" fill={isFav ? 'currentColor' : 'none'} />
              </button>

              <button
                type="button"
                onClick={() => setIsDark((d) => !d)}
                title={isDark ? 'وضع الورق الهندسي الفاتح' : 'وضع المخطط الزرقاني الداكن'}
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#D8DFE8] bg-[#F2F4F7] text-[#566170] transition-colors hover:text-[#141920] dark:border-[#284266] dark:bg-[#0D192B] dark:text-[#9BB0CA] dark:hover:text-[#E6EEF8]"
              >
                {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>

          {/* Compact Model Switcher Chips on Top-Left (Prev/Next/Random across 1,009 models) */}
          <div className="pointer-events-auto fixed top-20 left-5 z-20 hidden items-center gap-1 rounded-lg border border-[#D8DFE8] bg-white/95 p-1 shadow-xs dark:border-[#284266] dark:bg-[#14253D]/95 lg:flex">
            <button
              type="button"
              onClick={() => handleStepModel(-1)}
              title="المجسم السابق"
              className="flex h-7 w-7 items-center justify-center rounded-md text-[#566170] transition-colors hover:bg-[#F2F4F7] hover:text-[#141920] dark:text-[#9BB0CA] dark:hover:bg-[#0D192B] dark:hover:text-[#E6EEF8]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handlePickRandom}
              title="مجسم عشوائي من 1,009"
              className="flex h-7 items-center gap-1 rounded-md px-2 text-xs font-medium text-[#1A52B8] transition-colors hover:bg-[#F2F4F7] dark:text-[#6CB0FF] dark:hover:bg-[#0D192B] whitespace-nowrap"
            >
              <Shuffle className="h-3.5 w-3.5" />
              <span>عشوائي</span>
            </button>
            <button
              type="button"
              onClick={() => handleStepModel(1)}
              title="المجسم التالي"
              className="flex h-7 w-7 items-center justify-center rounded-md text-[#566170] transition-colors hover:bg-[#F2F4F7] hover:text-[#141920] dark:text-[#9BB0CA] dark:hover:bg-[#0D192B] dark:hover:text-[#E6EEF8]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div className="mx-0.5 h-4 w-px bg-[#D8DFE8] dark:bg-[#284266]" />
            {MODEL_CATALOG.slice(6, 9).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => handleSelectModel(m.id)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  modelId === m.id
                    ? 'bg-[#1A52B8] text-white dark:bg-[#4C8BF5] dark:text-[#0D192B]'
                    : 'text-[#566170] hover:bg-[#F2F4F7] hover:text-[#141920] dark:text-[#9BB0CA] dark:hover:bg-[#0D192B] dark:hover:text-[#E6EEF8]'
                }`}
              >
                {m.nameAr.split(' ')[0] === 'محرك'
                  ? 'محرك نفاث'
                  : m.nameAr.split(' ')[0] === 'ساعة'
                    ? 'ساعة ميكانيكية'
                    : 'كاميرا DSLR'}
              </button>
            ))}
          </div>

          {/* Unified Collapsible Bottom Control Dock */}
          <ControlDock
            explode={explode}
            onExplodeChange={handleExplodeChange}
            isPlaying={isPlaying}
            onTogglePlay={() => setIsPlaying((p) => !p)}
            renderStyle={renderStyle}
            onRenderStyleChange={setRenderStyle}
            showGuides={showGuides}
            onToggleGuides={() => setShowGuides((g) => !g)}
            showCallouts={showCallouts}
            onToggleCallouts={() => setShowCallouts((c) => !c)}
            onCameraPreset={(p: CameraPreset) => viewportRef.current?.setCameraPreset(p)}
            onResetCamera={() => viewportRef.current?.resetCamera()}
            onSnapshot={() => viewportRef.current?.captureSnapshot()}
            collapsed={dockCollapsed}
            onToggleCollapse={() => setDockCollapsed((c) => !c)}
            isPosterMode={viewMode === 'poster2d' && Boolean(model.posterUrl)}
            isDark={isDark}
          />

          {/* Slide-over Parts Manifest & Inspector Drawer */}
          <PartsDrawer
            open={partsOpen}
            onClose={() => setPartsOpen(false)}
            model={model}
            selectedPartId={selectedPartId}
            isolatedPartId={isolatedPartId}
            onSelectPart={handleSelectPart}
            onToggleIsolate={handleToggleIsolate}
          />
        </div>
      )}
    </div>
  );
}
