import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Cog,
  Globe,
  Image as ImageIcon,
  Layers,
  List,
  Menu,
  Moon,
  Search,
  Shuffle,
  Sun,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AboutPage } from '@/src/components/AboutPage';
import { CatalogView } from '@/src/components/CatalogView';
import { ContentManager } from '@/src/components/ContentManager';
import { ControlDock } from '@/src/components/ControlDock';
import {
  ExplodedViewport,
  type ExplodedViewportHandle,
} from '@/src/components/ExplodedViewport';
import { LearningCenter } from '@/src/components/LearningCenter';
import { PartEncyclopediaModal } from '@/src/components/PartEncyclopediaModal';
import { PartsDrawer } from '@/src/components/PartsDrawer';
import { SimulationsLab } from '@/src/components/SimulationsLab';
import { SmartSearchModal } from '@/src/components/SmartSearchModal';
import { MODEL_CATALOG } from '@/src/data/catalog';
import {
  loadImageOverrides,
  resolveArticleImage,
  saveImageOverrides,
} from '@/src/data/imageRegistry';
import {
  customPayloadToModelSpec,
  type AppSection,
  type CustomModelPayload,
  type Language,
  type PartTabId,
  type SimulationId,
} from '@/src/types/encyclopedia';
import type {
  CameraPreset,
  CategoryId,
  ModelId,
  ModelSpec,
  RenderStyle,
  StudioViewMode,
} from '@/src/types/exploded';
import type { ArticleImageOverride, ImageOverrideMap } from '@/src/types/imageAudit';

const shouldDefaultToPhoto = (m: ModelSpec | undefined, overrides: ImageOverrideMap): boolean => {
  if (!m) return false;
  if (!resolveArticleImage(m, overrides).imageUrl) return false;
  return (
    !m.isHero &&
    !m.externalAssetId &&
    m.parametric?.archetype !== 'heavy_truck' &&
    m.parametric?.archetype !== 'motorcycle'
  );
};

const FAVORITES_KEY = 'miqyas_favorites_v1';
const FAV_PARTS_KEY = 'miqyas_fav_parts_v1';
const FAV_LESSONS_KEY = 'miqyas_fav_lessons_v1';
const DONE_LESSONS_KEY = 'miqyas_done_lessons_v1';
const QUIZ_SCORES_KEY = 'miqyas_quiz_scores_v1';
const CUSTOM_MODELS_KEY = 'miqyas_custom_models_v1';
const THEME_KEY = 'miqyas_theme_v1';
const LANG_KEY = 'miqyas_lang_v1';

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw) as T;
  } catch {
    // ignore storage errors
  }
  return fallback;
}

export default function App() {
  const [route, setRoute] = useState<AppSection>('studio');
  const [catalogCategory, setCatalogCategory] = useState<CategoryId>('all');
  const [modelId, setModelId] = useState<ModelId>('car');
  const [explode, setExplode] = useState(0.58);
  const [isPlaying, setIsPlaying] = useState(false);
  const [simActive, setSimActive] = useState(false);
  const [renderStyle, setRenderStyle] = useState<RenderStyle>('studio');
  const [showGuides, setShowGuides] = useState(true);
  const [showCallouts, setShowCallouts] = useState(true);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [partsOpen, setPartsOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [viewMode, setViewMode] = useState<StudioViewMode>('interactive3d');
  const [selectedPartId, setSelectedPartId] = useState<string | null>(null);
  const [isolatedPartId, setIsolatedPartId] = useState<string | null>(null);
  const [hiddenGroups, setHiddenGroups] = useState<string[]>([]);

  // Encyclopedia / Search / Learn / Sim state
  const [encyclopediaOpen, setEncyclopediaOpen] = useState(false);
  const [encyclopediaTab, setEncyclopediaTab] = useState<PartTabId>('overview');
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [activeSimId, setActiveSimId] = useState<SimulationId>('piston_4stroke');

  const [lang, setLang] = useState<Language>(() => {
    try {
      return localStorage.getItem(LANG_KEY) === 'en' ? 'en' : 'ar';
    } catch {
      return 'ar';
    }
  });

  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem(THEME_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  const [favorites, setFavorites] = useState<ModelId[]>(() =>
    readJson<ModelId[]>(FAVORITES_KEY, ['car', 'airplane'])
  );
  const [favoriteParts, setFavoriteParts] = useState<string[]>(() =>
    readJson<string[]>(FAV_PARTS_KEY, [])
  );
  const [favoriteLessons, setFavoriteLessons] = useState<string[]>(() =>
    readJson<string[]>(FAV_LESSONS_KEY, [])
  );
  const [completedLessons, setCompletedLessons] = useState<string[]>(() =>
    readJson<string[]>(DONE_LESSONS_KEY, [])
  );
  const [quizScores, setQuizScores] = useState<
    Record<string, { correct: number; total: number }>
  >(() => readJson(QUIZ_SCORES_KEY, {}));
  const [customModels, setCustomModels] = useState<CustomModelPayload[]>(() =>
    readJson<CustomModelPayload[]>(CUSTOM_MODELS_KEY, [])
  );
  const [imageOverrides, setImageOverrides] = useState<ImageOverrideMap>(() =>
    loadImageOverrides()
  );

  const isAr = lang === 'ar';
  const viewportRef = useRef<ExplodedViewportHandle | null>(null);

  const allModels = useMemo(
    () => [...MODEL_CATALOG, ...customModels.map(customPayloadToModelSpec)],
    [customModels]
  );

  const model = useMemo(
    () => allModels.find((m) => m.id === modelId) ?? allModels[0],
    [allModels, modelId]
  );

  const activeCustomPayload = useMemo(
    () => customModels.find((c) => c.id === model.id),
    [customModels, model.id]
  );

  const selectedPart = useMemo(
    () => model.parts.find((p) => p.id === selectedPartId) ?? null,
    [model.parts, selectedPartId]
  );

  const selectedCustomPartMeta = useMemo(
    () => activeCustomPayload?.parts.find((p) => p.id === selectedPartId),
    [activeCustomPayload, selectedPartId]
  );

  const isFav = favorites.includes(model.id);

  // Sync HTML dir/lang and dark class
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {
      // ignore
    }
  }, [lang]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [isDark]);

  // Persist user data locally
  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
      localStorage.setItem(FAV_PARTS_KEY, JSON.stringify(favoriteParts));
      localStorage.setItem(FAV_LESSONS_KEY, JSON.stringify(favoriteLessons));
      localStorage.setItem(DONE_LESSONS_KEY, JSON.stringify(completedLessons));
      localStorage.setItem(QUIZ_SCORES_KEY, JSON.stringify(quizScores));
      localStorage.setItem(CUSTOM_MODELS_KEY, JSON.stringify(customModels));
    } catch {
      // ignore quota errors
    }
  }, [favorites, favoriteParts, favoriteLessons, completedLessons, quizScores, customModels]);

  // Persist admin image quality registry overrides locally
  useEffect(() => {
    saveImageOverrides(imageOverrides);
  }, [imageOverrides]);

  const handleUpdateImageOverride = useCallback((override: ArticleImageOverride) => {
    setImageOverrides((prev) => ({ ...prev, [override.articleId]: override }));
  }, []);

  const handleClearImageOverride = useCallback((articleId: string) => {
    setImageOverrides((prev) => {
      const next = { ...prev };
      delete next[articleId];
      return next;
    });
  }, []);

  const handleToggleFavorite = useCallback((id: ModelId) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const handleToggleFavoritePart = useCallback((key: string) => {
    setFavoriteParts((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  }, []);

  const handleToggleFavoriteLesson = useCallback((id: string) => {
    setFavoriteLessons((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const handleToggleCompleteLesson = useCallback((id: string) => {
    setCompletedLessons((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const handleSaveQuizScore = useCallback((key: string, correct: number, total: number) => {
    setQuizScores((prev) => ({ ...prev, [key]: { correct, total } }));
  }, []);

  const handleSelectModel = useCallback(
    (id: ModelId) => {
      const target = allModels.find((m) => m.id === id);
      setModelId(id);
      setSelectedPartId(null);
      setIsolatedPartId(null);
      setHiddenGroups([]);
      setIsPlaying(false);
      setSimActive(false);
      setEncyclopediaOpen(false);
      setViewMode(shouldDefaultToPhoto(target, imageOverrides) ? 'poster2d' : 'interactive3d');
      setExplode(0.62);
      setRoute('studio');
      setMobileMenuOpen(false);
    },
    [allModels, imageOverrides]
  );

  const handleSelectPartDeepLink = useCallback(
    (targetModelId: ModelId, partId: string, tab: PartTabId = 'overview') => {
      setModelId(targetModelId);
      setHiddenGroups([]);
      setIsolatedPartId(null);
      setIsPlaying(false);
      setViewMode('interactive3d');
      setExplode(0.65);
      setSelectedPartId(partId);
      setPartsOpen(true);
      setEncyclopediaTab(tab);
      setEncyclopediaOpen(true);
      setRoute('studio');
      setMobileMenuOpen(false);
    },
    []
  );

  const handlePickRandom = useCallback(() => {
    const idx = Math.floor(Math.random() * allModels.length);
    handleSelectModel(allModels[idx].id);
  }, [allModels, handleSelectModel]);

  const handleStepModel = useCallback(
    (delta: number) => {
      const idx = allModels.findIndex((m) => m.id === model.id);
      const nextIdx = (idx + delta + allModels.length) % allModels.length;
      handleSelectModel(allModels[nextIdx].id);
    },
    [allModels, model.id, handleSelectModel]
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

  const handleToggleGroupVisibility = useCallback((grp: string) => {
    setHiddenGroups((prev) =>
      prev.includes(grp) ? prev.filter((g) => g !== grp) : [...prev, grp]
    );
  }, []);

  const handleExplodeChange = useCallback((v: number) => {
    setIsPlaying(false);
    setExplode(v);
  }, []);

  const handleOpenCategory = useCallback((cat: CategoryId) => {
    setCatalogCategory(cat);
    setRoute('catalog');
    setMobileMenuOpen(false);
  }, []);

  const handleOpenSimulation = useCallback((simId: SimulationId) => {
    setActiveSimId(simId);
    setRoute('simulations');
    setMobileMenuOpen(false);
  }, []);

  const handleOpenLesson = useCallback((lessonId: string) => {
    setActiveLessonId(lessonId);
    setRoute('learn');
    setMobileMenuOpen(false);
  }, []);

  // Global keyboard shortcuts (Ctrl+K / Cmd+K search + Studio shortcuts)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((o) => !o);
        return;
      }
      if (route !== 'studio' || encyclopediaOpen || searchOpen) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) return;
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
  }, [route, encyclopediaOpen, searchOpen]);

  const navItems: { id: AppSection; ar: string; en: string }[] = [
    { id: 'studio', ar: 'الاستوديو', en: 'Studio' },
    { id: 'catalog', ar: `الأطلس (${allModels.length.toLocaleString('en-US')})`, en: `Atlas (${allModels.length})` },
    { id: 'learn', ar: 'التعلم', en: 'Learn' },
    { id: 'simulations', ar: 'المحاكاة', en: 'Simulations' },
    { id: 'content', ar: 'إدارة الأصول', en: 'Assets' },
    { id: 'about', ar: 'عن الموقع', en: 'About' },
  ];

  return (
    <div className="min-h-screen w-full bg-[#F2F4F7] text-[#141920] dark:bg-[#0D192B] dark:text-[#E6EEF8]">
      {/* Unified Single-Row Top Bar */}
      <header className="fixed top-0 right-0 left-0 z-50 flex h-16 items-center justify-between gap-4 border-b border-[#D8DFE8] bg-white px-4 dark:border-[#284266] dark:bg-[#0D192B] sm:px-6">
        {/* Brand */}
        <button
          type="button"
          onClick={() => setRoute('studio')}
          className="text-xl font-bold tracking-tight text-[#141920] dark:text-[#E6EEF8] whitespace-nowrap shrink-0"
        >
          {isAr ? 'مِقياس' : 'MIQYAS'}
        </button>

        {/* Primary Desktop Navigation */}
        <nav className="hidden items-center gap-5 text-sm font-medium text-[#566170] dark:text-[#9BB0CA] md:flex">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setRoute(item.id)}
              className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                route === item.id
                  ? 'border-[#1A52B8] text-[#141920] dark:border-[#4C8BF5] dark:text-[#E6EEF8]'
                  : 'border-transparent hover:text-[#141920] dark:hover:text-[#E6EEF8]'
              }`}
            >
              {isAr ? item.ar : item.en}
            </button>
          ))}
        </nav>

        {/* Right Controls: Smart Search + AR/EN + Theme + Mobile Menu */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            title={isAr ? 'بحث ذكي (Ctrl+K)' : 'Smart Search (Ctrl+K)'}
            className="flex h-9 items-center gap-2 rounded-lg border border-[#D8DFE8] bg-[#F6F8FB] px-3 text-xs font-medium text-[#566170] transition-colors hover:border-[#1A52B8] hover:text-[#141920] dark:border-[#284266] dark:bg-[#14253D] dark:text-[#9BB0CA] dark:hover:text-[#E6EEF8] whitespace-nowrap"
          >
            <Search className="h-3.5 w-3.5 text-[#1A52B8] dark:text-[#6CB0FF]" />
            <span className="hidden sm:inline">{isAr ? 'بحث في الموسوعة...' : 'Search...'}</span>
            <kbd className="hidden rounded border border-[#D8DFE8] bg-white px-1 font-mono text-[10px] text-[#566170] lg:inline dark:border-[#284266] dark:bg-[#0D192B]">
              ⌘K
            </kbd>
          </button>

          <button
            type="button"
            onClick={() => setLang((l) => (l === 'ar' ? 'en' : 'ar'))}
            title={isAr ? 'Switch to English (LTR)' : 'التبديل إلى العربية (RTL)'}
            className="flex h-9 items-center gap-1 rounded-lg border border-[#D8DFE8] bg-[#F6F8FB] px-2.5 text-xs font-semibold text-[#141920] transition-colors hover:border-[#1A52B8] dark:border-[#284266] dark:bg-[#14253D] dark:text-[#E6EEF8] whitespace-nowrap"
          >
            <Globe className="h-3.5 w-3.5" />
            <span>{isAr ? 'EN' : 'AR'}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsDark((d) => !d)}
            title={isAr ? 'تبديل السمة' : 'Toggle theme'}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#D8DFE8] bg-[#F6F8FB] text-[#566170] transition-colors hover:text-[#141920] dark:border-[#284266] dark:bg-[#14253D] dark:text-[#9BB0CA] dark:hover:text-[#E6EEF8]"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((o) => !o)}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#D8DFE8] bg-[#F6F8FB] text-[#141920] md:hidden dark:border-[#284266] dark:bg-[#14253D] dark:text-[#E6EEF8]"
            aria-label={isAr ? 'القائمة' : 'Menu'}
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed top-16 right-0 left-0 z-40 border-b border-[#D8DFE8] bg-white px-4 py-3 shadow-md md:hidden dark:border-[#284266] dark:bg-[#0D192B]">
          <div className="flex flex-col gap-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setRoute(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`rounded-lg px-3 py-2.5 text-start text-sm font-medium ${
                  route === item.id
                    ? 'bg-[#1A52B8]/10 text-[#1A52B8] dark:text-[#6CB0FF]'
                    : 'text-[#141920] dark:text-[#E6EEF8]'
                }`}
              >
                {isAr ? item.ar : item.en}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Main Content Router */}
      {route === 'catalog' && (
        <CatalogView
          models={allModels}
          lang={lang}
          initialCategory={catalogCategory}
          activeModelId={model.id}
          favorites={favorites}
          imageOverrides={imageOverrides}
          onToggleFavorite={handleToggleFavorite}
          onSelectModel={handleSelectModel}
          onPickRandom={handlePickRandom}
        />
      )}

      {route === 'learn' && (
        <LearningCenter
          lang={lang}
          initialLessonId={activeLessonId}
          completedLessons={completedLessons}
          favoriteLessons={favoriteLessons}
          favoriteParts={favoriteParts}
          quizScores={quizScores}
          onToggleCompleteLesson={handleToggleCompleteLesson}
          onToggleFavoriteLesson={handleToggleFavoriteLesson}
          onSaveQuizScore={handleSaveQuizScore}
          onOpenModel={handleSelectModel}
          onOpenPartDeepLink={handleSelectPartDeepLink}
          onOpenCategory={handleOpenCategory}
          onOpenSimulation={handleOpenSimulation}
        />
      )}

      {route === 'simulations' && (
        <SimulationsLab
          lang={lang}
          isDark={isDark}
          initialSimId={activeSimId}
          onSelectSim={setActiveSimId}
          onOpenModel={handleSelectModel}
        />
      )}

      {route === 'content' && (
        <ContentManager
          lang={lang}
          allModels={allModels}
          customModels={customModels}
          imageOverrides={imageOverrides}
          onUpdateImageOverride={handleUpdateImageOverride}
          onClearImageOverride={handleClearImageOverride}
          onAddModel={(payload) => setCustomModels((prev) => [payload, ...prev])}
          onDeleteModel={(id) => setCustomModels((prev) => prev.filter((c) => c.id !== id))}
          onImportModels={(items) =>
            setCustomModels((prev) => {
              const seen = new Set(prev.map((x) => x.id));
              return [...items.filter((x) => !seen.has(x.id)), ...prev];
            })
          }
          onOpenModel={handleSelectModel}
        />
      )}

      {route === 'about' && (
        <AboutPage
          lang={lang}
          totalModels={allModels.length}
          customModelsCount={customModels.length}
          onOpenStudio={() => setRoute('studio')}
          onOpenCatalog={() => setRoute('catalog')}
          onOpenLearn={() => setRoute('learn')}
          onOpenSimulations={() => setRoute('simulations')}
          onOpenContent={() => setRoute('content')}
        />
      )}

      {route === 'studio' && (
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
            hiddenGroups={hiddenGroups}
            simActive={simActive}
            lang={lang}
            imageOverrides={imageOverrides}
            onSwitchTo3D={() => setViewMode('interactive3d')}
            onSelectPart={handleSelectPart}
          />

          {/* Compact Corner Studio Title Block */}
          <div className="pointer-events-auto fixed top-20 start-5 z-20 flex max-w-[350px] flex-col rounded-xl border border-[#D8DFE8] bg-white/95 px-4 py-3 shadow-xs dark:border-[#284266] dark:bg-[#14253D]/95">
            <div className="flex items-center gap-2 text-[11px] text-[#566170] dark:text-[#9BB0CA]">
              <span className="font-mono font-semibold text-[#1A52B8] tabular-nums dark:text-[#6CB0FF]">
                {model.code}
              </span>
              <span aria-hidden="true">·</span>
              <span>{model.categoryAr}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {model.parts.length} {isAr ? 'مكوّن' : 'parts'}
              </span>
              {model.externalAssetFormat && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono uppercase text-[#C94A29]">
                    {model.externalAssetFormat}
                  </span>
                </>
              )}
            </div>
            <h1 className="mt-0.5 text-base font-bold leading-snug text-[#141920] dark:text-[#E6EEF8] sm:text-lg">
              {isAr ? model.nameAr : model.nameEn}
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
                <span>{isAr ? 'المكونات والمجموعات' : 'Parts & Groups'}</span>
              </button>

              {model.supportsSim && (
                <button
                  type="button"
                  onClick={() => setSimActive((s) => !s)}
                  className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    simActive
                      ? 'border-[#C94A29] bg-[#C94A29] text-white'
                      : 'border-[#D8DFE8] bg-[#F2F4F7] text-[#141920] hover:border-[#C94A29] dark:border-[#284266] dark:bg-[#0D192B] dark:text-[#E6EEF8]'
                  }`}
                >
                  <Cog className={`h-3.5 w-3.5 ${simActive ? 'animate-spin' : ''}`} />
                  <span>{isAr ? (simActive ? 'إيقاف الآلية' : 'تشغيل الآلية') : simActive ? 'Stop Sim' : 'Live Sim'}</span>
                </button>
              )}

              {Boolean(resolveArticleImage(model, imageOverrides).imageUrl) && (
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
                      <span>{isAr ? 'تفاعلي 3D' : '3D View'}</span>
                    </>
                  ) : (
                    <>
                      <ImageIcon className="h-3.5 w-3.5" />
                      <span>{isAr ? 'صورة حقيقية' : 'Real Photo'}</span>
                    </>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={() => handleToggleFavorite(model.id)}
                title={isFav ? (isAr ? 'إزالة من المفضلة' : 'Remove bookmark') : isAr ? 'حفظ في المفضلة' : 'Bookmark model'}
                className={`flex h-7 w-7 items-center justify-center rounded-md border transition-colors ${
                  isFav
                    ? 'border-[#C94A29]/40 bg-[#C94A29]/10 text-[#C94A29]'
                    : 'border-[#D8DFE8] bg-[#F2F4F7] text-[#566170] hover:text-[#141920] dark:border-[#284266] dark:bg-[#0D192B] dark:text-[#9BB0CA]'
                }`}
              >
                <Bookmark className="h-3.5 w-3.5" fill={isFav ? 'currentColor' : 'none'} />
              </button>
            </div>
          </div>

          {/* Opposite-Corner Quick Switcher */}
          <div className="pointer-events-auto fixed top-20 end-5 z-20 hidden items-center gap-1 rounded-lg border border-[#D8DFE8] bg-white/95 p-1 shadow-xs dark:border-[#284266] dark:bg-[#14253D]/95 lg:flex">
            <button
              type="button"
              onClick={() => handleStepModel(-1)}
              title={isAr ? 'المجسم السابق' : 'Previous model'}
              className="flex h-7 w-7 items-center justify-center rounded-md text-[#566170] transition-colors hover:bg-[#F2F4F7] hover:text-[#141920] dark:text-[#9BB0CA] dark:hover:bg-[#0D192B] dark:hover:text-[#E6EEF8]"
            >
              {isAr ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={handlePickRandom}
              title={isAr ? 'مجسم عشوائي' : 'Random model'}
              className="flex h-7 items-center gap-1 rounded-md px-2 text-xs font-medium text-[#1A52B8] transition-colors hover:bg-[#F2F4F7] dark:text-[#6CB0FF] dark:hover:bg-[#0D192B] whitespace-nowrap"
            >
              <Shuffle className="h-3.5 w-3.5" />
              <span>{isAr ? 'عشوائي' : 'Random'}</span>
            </button>
            <button
              type="button"
              onClick={() => handleStepModel(1)}
              title={isAr ? 'المجسم التالي' : 'Next model'}
              className="flex h-7 w-7 items-center justify-center rounded-md text-[#566170] transition-colors hover:bg-[#F2F4F7] hover:text-[#141920] dark:text-[#9BB0CA] dark:hover:bg-[#0D192B] dark:hover:text-[#E6EEF8]"
            >
              {isAr ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            </button>
            <div className="mx-0.5 h-4 w-px bg-[#D8DFE8] dark:bg-[#284266]" />
            {(['car', 'airplane', 'train', 'jet_engine', 'watch', 'camera'] as const).map((hid) => {
              const hm = MODEL_CATALOG.find((x) => x.id === hid);
              if (!hm) return null;
              const shortLabel =
                hid === 'car'
                  ? isAr ? 'سيارة GT' : 'GT Car'
                  : hid === 'airplane'
                    ? isAr ? 'طائرة' : 'Jet'
                    : hid === 'train'
                      ? isAr ? 'قطار' : 'Train'
                      : hid === 'jet_engine'
                        ? isAr ? 'توربين' : 'Turbofan'
                        : hid === 'watch'
                          ? isAr ? 'ساعة' : 'Watch'
                          : isAr ? 'كاميرا' : 'Camera';
              return (
                <button
                  key={hid}
                  type="button"
                  onClick={() => handleSelectModel(hid)}
                  className={`rounded-md px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    model.id === hid
                      ? 'bg-[#1A52B8] text-white dark:bg-[#4C8BF5] dark:text-[#0D192B]'
                      : 'text-[#566170] hover:bg-[#F2F4F7] hover:text-[#141920] dark:text-[#9BB0CA] dark:hover:bg-[#0D192B] dark:hover:text-[#E6EEF8]'
                  }`}
                >
                  {shortLabel}
                </button>
              );
            })}
          </div>

          {/* Unified Collapsible Bottom Control Dock */}
          <ControlDock
            explode={explode}
            onExplodeChange={handleExplodeChange}
            isPlaying={isPlaying}
            onTogglePlay={() => setIsPlaying((p) => !p)}
            supportsSim={Boolean(model.supportsSim)}
            simActive={simActive}
            onToggleSim={() => setSimActive((s) => !s)}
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
            isPosterMode={
              viewMode === 'poster2d' && Boolean(resolveArticleImage(model, imageOverrides).imageUrl)
            }
            isDark={isDark}
            lang={lang}
          />

          {/* Slide-over Parts Manifest, Group Visibility & Inspector Drawer */}
          <PartsDrawer
            open={partsOpen}
            onClose={() => setPartsOpen(false)}
            model={model}
            lang={lang}
            selectedPartId={selectedPartId}
            isolatedPartId={isolatedPartId}
            hiddenGroups={hiddenGroups}
            favoriteParts={favoriteParts}
            onSelectPart={handleSelectPart}
            onToggleIsolate={handleToggleIsolate}
            onToggleGroupVisibility={handleToggleGroupVisibility}
            onShowAllGroups={() => setHiddenGroups([])}
            onToggleFavoritePart={handleToggleFavoritePart}
            onOpenEncyclopedia={(pid) => {
              setSelectedPartId(pid);
              setEncyclopediaTab('overview');
              setEncyclopediaOpen(true);
            }}
          />
        </div>
      )}

      {/* 8-Tab Detailed Part Encyclopedia Modal */}
      <PartEncyclopediaModal
        open={encyclopediaOpen}
        onClose={() => setEncyclopediaOpen(false)}
        model={model}
        part={selectedPart}
        customMeta={selectedCustomPartMeta}
        lang={lang}
        imageOverrides={imageOverrides}
        initialTab={encyclopediaTab}
        isFavoritePart={selectedPart ? favoriteParts.includes(`${model.id}:${selectedPart.id}`) : false}
        onToggleFavoritePart={handleToggleFavoritePart}
        isIsolated={selectedPart ? isolatedPartId === selectedPart.id : false}
        onToggleIsolate={handleToggleIsolate}
        onOpenSimulation={handleOpenSimulation}
        onSaveQuizScore={handleSaveQuizScore}
      />

      {/* Smart Cross-Platform Search Modal (Ctrl+K / Cmd+K) */}
      <SmartSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        models={allModels}
        customModels={customModels}
        lang={lang}
        onSelectModel={handleSelectModel}
        onSelectPartDeepLink={handleSelectPartDeepLink}
        onOpenCategory={handleOpenCategory}
        onOpenLesson={handleOpenLesson}
      />
    </div>
  );
}
