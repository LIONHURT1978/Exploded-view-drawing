import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  Compass,
  ExternalLink,
  FileText,
  GraduationCap,
  Play,
  Search,
  Trophy,
  XCircle,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  GLOSSARY_TERMS,
  LEARNING_LESSONS,
  SCIENTIFIC_DOMAINS,
} from '@/src/data/learningData';
import type {
  Language,
  LessonEntry,
  PartTabId,
  SimulationId,
} from '@/src/types/encyclopedia';
import type { CategoryId, ModelId } from '@/src/types/exploded';

type LearnTab = 'domains' | 'lessons' | 'quizzes' | 'glossary';
type LevelFilter = 'all' | 'beginner' | 'intermediate' | 'advanced' | 'favorites';

interface LearningCenterProps {
  lang: Language;
  initialLessonId?: string | null;
  completedLessons: string[];
  favoriteLessons: string[];
  favoriteParts: string[];
  quizScores: Record<string, { correct: number; total: number }>;
  onToggleCompleteLesson: (id: string) => void;
  onToggleFavoriteLesson: (id: string) => void;
  onSaveQuizScore: (key: string, correct: number, total: number) => void;
  onOpenModel: (id: ModelId) => void;
  onOpenPartDeepLink: (modelId: ModelId, partId: string, tab?: PartTabId) => void;
  onOpenCategory: (cat: CategoryId) => void;
  onOpenSimulation: (simId: SimulationId) => void;
}

export function LearningCenter({
  lang,
  initialLessonId,
  completedLessons,
  favoriteLessons,
  favoriteParts,
  quizScores,
  onToggleCompleteLesson,
  onToggleFavoriteLesson,
  onSaveQuizScore,
  onOpenModel,
  onOpenPartDeepLink,
  onOpenCategory,
  onOpenSimulation,
}: LearningCenterProps) {
  const [tab, setTab] = useState<LearnTab>(initialLessonId ? 'lessons' : 'domains');
  const [level, setLevel] = useState<LevelFilter>('all');
  const [activeLessonId, setActiveLessonId] = useState<string>(
    initialLessonId || LEARNING_LESSONS[0].id
  );
  const [glossaryQuery, setGlossaryQuery] = useState('');
  const [lessonAnswers, setLessonAnswers] = useState<Record<string, number>>({});
  const [lessonQuizChecked, setLessonQuizChecked] = useState<Record<string, boolean>>({});
  const [mixedAnswers, setMixedAnswers] = useState<Record<string, number>>({});
  const [mixedSubmitted, setMixedSubmitted] = useState(false);
  const [showManualPreview, setShowManualPreview] = useState(false);

  const isAr = lang === 'ar';
  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;

  useEffect(() => {
    if (initialLessonId) {
      setTab('lessons');
      setActiveLessonId(initialLessonId);
    }
  }, [initialLessonId]);

  const filteredLessons = useMemo(() => {
    return LEARNING_LESSONS.filter((l) => {
      if (level === 'favorites') return favoriteLessons.includes(l.id);
      if (level !== 'all') return l.level === level;
      return true;
    });
  }, [level, favoriteLessons]);

  const activeLesson: LessonEntry =
    LEARNING_LESSONS.find((l) => l.id === activeLessonId) ?? LEARNING_LESSONS[0];

  const filteredGlossary = useMemo(() => {
    const q = glossaryQuery.trim().toLowerCase();
    if (!q) return GLOSSARY_TERMS;
    return GLOSSARY_TERMS.filter(
      (g) =>
        g.termAr.toLowerCase().includes(q) ||
        g.termEn.toLowerCase().includes(q) ||
        g.definitionAr.toLowerCase().includes(q) ||
        g.definitionEn.toLowerCase().includes(q) ||
        g.domainAr.toLowerCase().includes(q) ||
        g.domainEn.toLowerCase().includes(q)
    );
  }, [glossaryQuery]);

  // Real progress computation from persisted localStorage state
  const stats = useMemo(() => {
    const scoreEntries = Object.values(quizScores);
    const totalCorrect = scoreEntries.reduce((s, x) => s + x.correct, 0);
    const totalQuestions = scoreEntries.reduce((s, x) => s + x.total, 0);
    const accuracy = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;
    return {
      completed: completedLessons.length,
      totalLessons: LEARNING_LESSONS.length,
      quizzesTaken: scoreEntries.length,
      accuracy,
      favCount: favoriteLessons.length + favoriteParts.length,
    };
  }, [completedLessons, quizScores, favoriteLessons, favoriteParts]);

  const mixedQuestions = useMemo(
    () => LEARNING_LESSONS.flatMap((l) => l.quiz.map((q) => ({ ...q, lessonTitleAr: l.titleAr, lessonTitleEn: l.titleEn }))),
    []
  );

  const mixedCorrectCount = mixedQuestions.reduce(
    (sum, q) => sum + (mixedAnswers[q.id] === q.correctIndex ? 1 : 0),
    0
  );

  const levelBadge = (lvl: LessonEntry['level']) => {
    if (lvl === 'beginner') return isAr ? 'مبتدئ' : 'Beginner';
    if (lvl === 'intermediate') return isAr ? 'متوسط' : 'Intermediate';
    return isAr ? 'متقدم' : 'Advanced';
  };

  return (
    <main className="mx-auto w-full max-w-[1280px] px-5 pt-24 pb-16 sm:px-8">
      {/* Header */}
      <div className="flex flex-col gap-5 border-b border-[#D8DFE8] pb-7 dark:border-[#284266] md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#1A52B8] tabular-nums dark:text-[#6CB0FF]">
            {isAr
              ? `مركز التعلم والموسوعة الهندسية · 12 مجالاً علمياً · ${LEARNING_LESSONS.length} دروس تفاعلية`
              : `Engineering Learning Center · 12 Scientific Domains · ${LEARNING_LESSONS.length} Interactive Lessons`}
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#141920] dark:text-[#E6EEF8]">
            {isAr ? 'تعلّم كيف تعمل الآلات والأنظمة الهندسية' : 'Understand How Engineering Systems Work'}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#566170] dark:text-[#9BB0CA]">
            {isAr
              ? 'مسارات تعليمية متدرجة مرتبطة مباشرةً بالمجسمات ثلاثية الأبعاد، الاختبارات التفاعلية، القاموس الهندسي، ونماذج المحاكاة الحقيقية.'
              : 'Structured learning paths linked directly to 3D assemblies, quizzes, bilingual terminology, and interactive simulations.'}
          </p>
        </div>

        {/* Real Progress Strip */}
        <div className="flex flex-wrap items-center gap-5 text-xs tabular-nums">
          <div>
            <div className="text-[#566170] dark:text-[#9BB0CA]">
              {isAr ? 'الدروس المنجزة' : 'Completed'}
            </div>
            <div className="mt-0.5 font-mono text-lg font-bold text-[#141920] dark:text-[#E6EEF8]">
              {stats.completed}/{stats.totalLessons}
            </div>
          </div>
          <div className="h-8 w-px bg-[#D8DFE8] dark:bg-[#284266]" />
          <div>
            <div className="text-[#566170] dark:text-[#9BB0CA]">
              {isAr ? 'دقة الاختبارات' : 'Quiz Accuracy'}
            </div>
            <div className="mt-0.5 font-mono text-lg font-bold text-[#1A52B8] dark:text-[#6CB0FF]">
              {stats.quizzesTaken > 0 ? `${stats.accuracy}%` : '—'}
            </div>
          </div>
          <div className="h-8 w-px bg-[#D8DFE8] dark:bg-[#284266]" />
          <div>
            <div className="text-[#566170] dark:text-[#9BB0CA]">
              {isAr ? 'المحفوظات' : 'Bookmarks'}
            </div>
            <div className="mt-0.5 font-mono text-lg font-bold text-[#C94A29]">
              {stats.favCount}
            </div>
          </div>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="thin-scroll mt-5 flex items-center gap-1 overflow-x-auto pb-2">
        {(
          [
            { id: 'domains', ar: 'المجالات العلمية (12)', en: '12 Scientific Domains', Icon: Compass },
            { id: 'lessons', ar: 'الدروس المتدرجة', en: 'Lessons', Icon: GraduationCap },
            { id: 'quizzes', ar: 'الاختبار الشامل والتقدم', en: 'Quizzes & Progress', Icon: Trophy },
            { id: 'glossary', ar: 'القاموس الهندسي', en: 'Glossary', Icon: BookOpen },
          ] as const
        ).map(({ id, ar, en, Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              tab === id
                ? 'bg-[#141920] text-white dark:bg-[#4C8BF5] dark:text-[#0D192B]'
                : 'text-[#566170] hover:bg-[#E7ECF2] hover:text-[#141920] dark:text-[#9BB0CA] dark:hover:bg-[#14253D] dark:hover:text-[#E6EEF8]'
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            <span>{isAr ? ar : en}</span>
          </button>
        ))}
      </div>

      {/* 12 Scientific Domains */}
      {tab === 'domains' && (
        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SCIENTIFIC_DOMAINS.map((dom, idx) => (
            <article
              key={dom.id}
              className="flex flex-col rounded-xl border border-[#D8DFE8] bg-white p-5 transition-colors hover:border-[#1A52B8] dark:border-[#284266] dark:bg-[#14253D]"
            >
              <div className="flex items-center justify-between text-xs text-[#566170] dark:text-[#9BB0CA]">
                <span className="font-mono font-semibold text-[#1A52B8] tabular-nums dark:text-[#6CB0FF]">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span>{isAr ? dom.nameEn : dom.nameAr}</span>
              </div>
              <h2 className="mt-2 text-lg font-bold text-[#141920] dark:text-[#E6EEF8]">
                {isAr ? dom.nameAr : dom.nameEn}
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[#465160] dark:text-[#B8CAE0]">
                {isAr ? dom.descriptionAr : dom.descriptionEn}
              </p>
              <p className="mt-3 text-[11px] text-[#566170] dark:text-[#9BB0CA]">
                {(isAr ? dom.subsystemsAr : dom.subsystemsEn).join(' · ')}
              </p>

              <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-[#E6ECF2] pt-3.5 dark:border-[#223957]">
                <button
                  type="button"
                  onClick={() => onOpenModel(dom.featuredModelId)}
                  className="flex items-center gap-1 rounded-md bg-[#1A52B8] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#143F8F] dark:bg-[#4C8BF5] dark:text-[#0D192B] whitespace-nowrap"
                >
                  <span>{isAr ? 'فتح المجسم المرجعي' : 'Open 3D Model'}</span>
                  <ArrowIcon className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenCategory(dom.categoryId)}
                  className="rounded-md border border-[#D8DFE8] px-2.5 py-1.5 text-xs font-medium text-[#141920] hover:border-[#1A52B8] dark:border-[#284266] dark:text-[#E6EEF8] whitespace-nowrap"
                >
                  {isAr ? 'تصفح القسم' : 'Browse Section'}
                </button>
                {dom.featuredSimId && (
                  <button
                    type="button"
                    onClick={() => onOpenSimulation(dom.featuredSimId!)}
                    className="flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-semibold text-[#C94A29] hover:bg-[#C94A29]/10 whitespace-nowrap"
                  >
                    <Play className="h-3 w-3" />
                    <span>{isAr ? 'محاكاة' : 'Sim'}</span>
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Progressive Lessons */}
      {tab === 'lessons' && (
        <div className="mt-5 space-y-5">
          {/* Attached Practical PDF Manual Reference Card */}
          <section className="rounded-2xl border border-[#D8DFE8] bg-white p-5 dark:border-[#284266] dark:bg-[#14253D]">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-start gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#D8DFE8] bg-[#F6F8FB] text-[#1A52B8] dark:border-[#284266] dark:bg-[#0D192B] dark:text-[#6CB0FF]">
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[11px] font-medium text-[#566170] dark:text-[#9BB0CA]">
                    {isAr
                      ? 'المرجع العملي المرفق · 172 تمر · تخصص محركات ومركبات · 71 صفحة (PDF)'
                      : 'Attached Practical Manual · 172 TMR · Automotive Engines · 71 Pages (PDF)'}
                  </p>
                  <h2 className="mt-0.5 text-base font-bold text-[#141920] dark:text-[#E6EEF8]">
                    {isAr
                      ? 'محركات السيارات (عملي) — الوحدة الثانية: أجزاء محرك السيارة'
                      : 'Automotive Engines (Practical) — Unit 2: Engine Components'}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#465160] dark:text-[#B8CAE0]">
                    {isAr
                      ? 'تم دمج تصنيفات الأجزاء، تفاصيل الصمامات والشنابر والمحامل، وخطوات القياس العملي في الدروس (10–12) والقاموس الهندسي وموسوعة المحرك.'
                      : 'Integrated component classifications, valves/rings/bearings details, and workshop measurement procedures across Lessons 10–12, Glossary, and Car Engine entries.'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowManualPreview((v) => !v)}
                  className="rounded-lg border border-[#D8DFE8] bg-[#F6F8FB] px-3.5 py-2 text-xs font-semibold text-[#141920] transition-colors hover:border-[#1A52B8] dark:border-[#284266] dark:bg-[#0D192B] dark:text-[#E6EEF8] whitespace-nowrap"
                >
                  {showManualPreview
                    ? isAr ? 'إخفاء المعاينة' : 'Hide Preview'
                    : isAr ? 'معاينة الدليل هنا' : 'Preview PDF Here'}
                </button>
                <a
                  href="/assets/aistudio/___________________7579eff8.pdf"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#1A52B8] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#143F8F] dark:bg-[#4C8BF5] dark:text-[#0D192B] whitespace-nowrap"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>{isAr ? 'فتح / تحميل PDF' : 'Open / Download PDF'}</span>
                </a>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-[#E6ECF2] pt-3 text-xs dark:border-[#223957]">
              <span className="text-[#566170] dark:text-[#9BB0CA]">
                {isAr ? 'الانتقال السريع لدروس الدليل:' : 'Jump to manual lessons:'}
              </span>
              {(
                [
                  { id: 'lesson-10', ar: '10. التصنيف والصمامات', en: '10. Groups & Valves' },
                  { id: 'lesson-11', ar: '11. الخلوص والاستواء والأسطوانة', en: '11. Lash, Flatness & Bore' },
                  { id: 'lesson-12', ar: '12. المكبس والشنابر والمرفق والكامات', en: '12. Pistons, Rings & Shafts' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setLevel('all');
                    setActiveLessonId(item.id);
                  }}
                  className="font-semibold text-[#1A52B8] hover:underline dark:text-[#6CB0FF]"
                >
                  {isAr ? item.ar : item.en}
                </button>
              ))}
            </div>

            {showManualPreview && (
              <div className="mt-4 overflow-hidden rounded-xl border border-[#D8DFE8] bg-[#F2F4F7] dark:border-[#284266] dark:bg-[#0D192B]">
                <iframe
                  src="/assets/aistudio/___________________7579eff8.pdf"
                  title={isAr ? 'محركات السيارات (عملي) — أجزاء محرك السيارة' : 'Automotive Engines Practical Manual'}
                  className="h-[560px] w-full"
                />
              </div>
            )}
          </section>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Sidebar list */}
            <div className="space-y-3 lg:col-span-4">
            <div className="flex flex-wrap gap-1">
              {(
                [
                  { id: 'all', ar: 'الكل', en: 'All' },
                  { id: 'beginner', ar: 'مبتدئ', en: 'Beginner' },
                  { id: 'intermediate', ar: 'متوسط', en: 'Intermediate' },
                  { id: 'advanced', ar: 'متقدم', en: 'Advanced' },
                  { id: 'favorites', ar: 'المفضلة', en: 'Saved' },
                ] as const
              ).map((lvl) => (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => setLevel(lvl.id)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    level === lvl.id
                      ? 'bg-[#1A52B8] text-white dark:bg-[#4C8BF5] dark:text-[#0D192B]'
                      : 'bg-white text-[#566170] hover:text-[#141920] dark:bg-[#14253D] dark:text-[#9BB0CA]'
                  }`}
                >
                  {isAr ? lvl.ar : lvl.en}
                </button>
              ))}
            </div>

            <div className="space-y-2">
              {filteredLessons.length === 0 ? (
                <p className="rounded-lg border border-dashed border-[#D8DFE8] p-6 text-center text-xs text-[#566170] dark:border-[#284266] dark:text-[#9BB0CA]">
                  {isAr ? 'لا توجد دروس محفوظة بعد.' : 'No saved lessons yet.'}
                </p>
              ) : (
                filteredLessons.map((l) => {
                  const selected = activeLesson.id === l.id;
                  const done = completedLessons.includes(l.id);
                  const fav = favoriteLessons.includes(l.id);
                  return (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() => setActiveLessonId(l.id)}
                      className={`flex w-full items-start justify-between gap-2 rounded-xl border p-3.5 text-start transition-colors ${
                        selected
                          ? 'border-[#1A52B8] bg-white shadow-xs dark:border-[#4C8BF5] dark:bg-[#14253D]'
                          : 'border-[#D8DFE8] bg-white/80 hover:border-[#8BA0BD] dark:border-[#284266] dark:bg-[#102036]'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 text-[11px] text-[#566170] dark:text-[#9BB0CA]">
                          <span>{levelBadge(l.level)}</span>
                          <span aria-hidden="true">·</span>
                          <span>{isAr ? l.domainAr : l.domainEn}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{l.durationMin} {isAr ? 'د' : 'm'}</span>
                        </div>
                        <p className="mt-1 text-sm font-semibold text-[#141920] dark:text-[#E6EEF8]">
                          {isAr ? l.titleAr : l.titleEn}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1 pt-0.5">
                        {fav && <Bookmark className="h-3.5 w-3.5 text-[#C94A29]" fill="currentColor" />}
                        {done && <CheckCircle2 className="h-4 w-4 text-[#15803D] dark:text-[#4ADE80]" />}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Active Lesson Detail */}
          <article className="rounded-2xl border border-[#D8DFE8] bg-white p-6 dark:border-[#284266] dark:bg-[#14253D] lg:col-span-8">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E6ECF2] pb-4 dark:border-[#223957]">
              <div>
                <div className="flex items-center gap-2 text-xs text-[#566170] dark:text-[#9BB0CA]">
                  <span className="font-semibold text-[#1A52B8] dark:text-[#6CB0FF]">
                    {levelBadge(activeLesson.level)}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{isAr ? activeLesson.domainAr : activeLesson.domainEn}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {activeLesson.durationMin} {isAr ? 'دقائق' : 'min'}
                  </span>
                </div>
                <h2 className="mt-1 text-2xl font-bold text-[#141920] dark:text-[#E6EEF8]">
                  {isAr ? activeLesson.titleAr : activeLesson.titleEn}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[#465160] dark:text-[#B8CAE0]">
                  {isAr ? activeLesson.summaryAr : activeLesson.summaryEn}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onToggleFavoriteLesson(activeLesson.id)}
                  title={isAr ? 'حفظ الدرس' : 'Bookmark lesson'}
                  className={`flex h-9 w-9 items-center justify-center rounded-lg border transition-colors ${
                    favoriteLessons.includes(activeLesson.id)
                      ? 'border-[#C94A29]/40 bg-[#C94A29]/10 text-[#C94A29]'
                      : 'border-[#D8DFE8] text-[#566170] hover:text-[#141920] dark:border-[#284266] dark:text-[#9BB0CA]'
                  }`}
                >
                  <Bookmark
                    className="h-4 w-4"
                    fill={favoriteLessons.includes(activeLesson.id) ? 'currentColor' : 'none'}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => onToggleCompleteLesson(activeLesson.id)}
                  className={`flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                    completedLessons.includes(activeLesson.id)
                      ? 'border-[#15803D] bg-[#15803D]/10 text-[#15803D] dark:text-[#4ADE80]'
                      : 'border-[#D8DFE8] text-[#141920] hover:border-[#1A52B8] dark:border-[#284266] dark:text-[#E6EEF8]'
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>
                    {completedLessons.includes(activeLesson.id)
                      ? isAr ? 'مكتمل' : 'Completed'
                      : isAr ? 'تحديد كمكتمل' : 'Mark Complete'}
                  </span>
                </button>
              </div>
            </div>

            {activeLesson.keyFormula && (
              <div className="mt-4 flex items-center justify-between rounded-lg border border-[#D8DFE8] bg-[#F6F8FB] px-4 py-3 dark:border-[#284266] dark:bg-[#0D192B]">
                <span className="text-xs font-semibold text-[#566170] dark:text-[#9BB0CA]">
                  {isAr ? 'العلاقة الفيزيائية الأساسية:' : 'Governing Equation:'}
                </span>
                <span className="font-mono text-base font-semibold text-[#1A52B8] dark:text-[#6CB0FF]" dir="ltr">
                  {activeLesson.keyFormula}
                </span>
              </div>
            )}

            <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
              <section>
                <h3 className="text-sm font-semibold text-[#141920] dark:text-[#E6EEF8]">
                  {isAr ? 'أهداف الدرس' : 'Learning Objectives'}
                </h3>
                <ul className="mt-2 space-y-1.5 text-sm text-[#36404D] dark:text-[#C9D8EB]">
                  {(isAr ? activeLesson.objectivesAr : activeLesson.objectivesEn).map((o, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1A52B8] dark:bg-[#6CB0FF]" />
                      <span>{o}</span>
                    </li>
                  ))}
                </ul>
              </section>
              <section>
                <h3 className="text-sm font-semibold text-[#141920] dark:text-[#E6EEF8]">
                  {isAr ? 'الشرح التتابعي' : 'Key Takeaways'}
                </h3>
                <ol className="mt-2 space-y-1.5 text-sm text-[#36404D] dark:text-[#C9D8EB]">
                  {(isAr ? activeLesson.stepsAr : activeLesson.stepsEn).map((s, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="font-mono text-xs font-semibold text-[#1A52B8] tabular-nums dark:text-[#6CB0FF]">
                        {i + 1}.
                      </span>
                      <span>{s}</span>
                    </li>
                  ))}
                </ol>
              </section>
            </div>

            {/* Interactive Links to 3D & Sim */}
            <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#E6ECF2] pt-4 dark:border-[#223957]">
              <button
                type="button"
                onClick={() =>
                  activeLesson.linkedPartId
                    ? onOpenPartDeepLink(activeLesson.linkedModelId, activeLesson.linkedPartId, 'overview')
                    : onOpenModel(activeLesson.linkedModelId)
                }
                className="flex items-center gap-1.5 rounded-lg bg-[#1A52B8] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#143F8F] dark:bg-[#4C8BF5] dark:text-[#0D192B]"
              >
                <span>{isAr ? 'استعراض المجسم والقطعة 3D' : 'Inspect Linked 3D Part'}</span>
                <ArrowIcon className="h-3.5 w-3.5" />
              </button>
              {activeLesson.linkedSimId && (
                <button
                  type="button"
                  onClick={() => onOpenSimulation(activeLesson.linkedSimId!)}
                  className="flex items-center gap-1.5 rounded-lg border border-[#C94A29] px-4 py-2 text-xs font-semibold text-[#C94A29] transition-colors hover:bg-[#C94A29]/10"
                >
                  <Play className="h-3.5 w-3.5" />
                  <span>{isAr ? 'تشغيل المحاكاة التفاعلية' : 'Launch Interactive Simulation'}</span>
                </button>
              )}
            </div>

            {/* Embedded Lesson Quiz */}
            {activeLesson.quiz.length > 0 && (
              <div className="mt-6 rounded-xl border border-[#D8DFE8] bg-[#F6F8FB] p-4 dark:border-[#284266] dark:bg-[#0D192B]">
                <h3 className="text-sm font-semibold text-[#141920] dark:text-[#E6EEF8]">
                  {isAr ? 'سؤال الفهم السريع' : 'Quick Check'}
                </h3>
                {activeLesson.quiz.map((q) => {
                  const chosen = lessonAnswers[q.id];
                  const checked = Boolean(lessonQuizChecked[q.id]);
                  return (
                    <div key={q.id} className="mt-2.5">
                      <p className="text-sm text-[#141920] dark:text-[#E6EEF8]">
                        {isAr ? q.questionAr : q.questionEn}
                      </p>
                      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {(isAr ? q.optionsAr : q.optionsEn).map((opt, idx) => {
                          const isCorrect = checked && idx === q.correctIndex;
                          const isWrong = checked && chosen === idx && idx !== q.correctIndex;
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => {
                                setLessonAnswers((p) => ({ ...p, [q.id]: idx }));
                                setLessonQuizChecked((p) => ({ ...p, [q.id]: true }));
                                onSaveQuizScore(
                                  `lesson:${activeLesson.id}`,
                                  idx === q.correctIndex ? 1 : 0,
                                  1
                                );
                              }}
                              className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-start text-xs font-medium transition-colors ${
                                isCorrect
                                  ? 'border-[#15803D] bg-[#15803D]/10 text-[#15803D] dark:text-[#4ADE80]'
                                  : isWrong
                                    ? 'border-[#C94A29] bg-[#C94A29]/10 text-[#C94A29]'
                                    : 'border-[#D8DFE8] bg-white text-[#141920] hover:border-[#1A52B8] dark:border-[#284266] dark:bg-[#14253D] dark:text-[#E6EEF8]'
                              }`}
                            >
                              <span>{opt}</span>
                              {isCorrect && <CheckCircle2 className="h-4 w-4 shrink-0" />}
                              {isWrong && <XCircle className="h-4 w-4 shrink-0" />}
                            </button>
                          );
                        })}
                      </div>
                      {checked && (
                        <p className="mt-2.5 text-xs text-[#465160] dark:text-[#B8CAE0]">
                          {isAr ? q.explanationAr : q.explanationEn}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </article>
          </div>
        </div>
      )}

      {/* Comprehensive Quiz & Progress */}
      {tab === 'quizzes' && (
        <div className="mt-5 space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-[#D8DFE8] bg-white p-4 dark:border-[#284266] dark:bg-[#14253D]">
              <p className="text-xs text-[#566170] dark:text-[#9BB0CA]">
                {isAr ? 'نسبة إتمام المنهج' : 'Curriculum Progress'}
              </p>
              <p className="mt-1 font-mono text-2xl font-bold text-[#141920] tabular-nums dark:text-[#E6EEF8]">
                {Math.round((stats.completed / stats.totalLessons) * 100)}%
              </p>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E6ECF2] dark:bg-[#0D192B]">
                <div
                  className="h-full bg-[#1A52B8] transition-all dark:bg-[#4C8BF5]"
                  style={{ width: `${(stats.completed / stats.totalLessons) * 100}%` }}
                />
              </div>
            </div>
            <div className="rounded-xl border border-[#D8DFE8] bg-white p-4 dark:border-[#284266] dark:bg-[#14253D]">
              <p className="text-xs text-[#566170] dark:text-[#9BB0CA]">
                {isAr ? 'الاختبارات المحفوظة' : 'Saved Quiz Attempts'}
              </p>
              <p className="mt-1 font-mono text-2xl font-bold text-[#1A52B8] tabular-nums dark:text-[#6CB0FF]">
                {stats.quizzesTaken}
              </p>
            </div>
            <div className="rounded-xl border border-[#D8DFE8] bg-white p-4 dark:border-[#284266] dark:bg-[#14253D]">
              <p className="text-xs text-[#566170] dark:text-[#9BB0CA]">
                {isAr ? 'القطع والدروس المفضلة' : 'Saved Parts & Lessons'}
              </p>
              <p className="mt-1 font-mono text-2xl font-bold text-[#C94A29] tabular-nums">
                {favoriteParts.length} · {favoriteLessons.length}
              </p>
            </div>
          </div>

          <section className="rounded-2xl border border-[#D8DFE8] bg-white p-6 dark:border-[#284266] dark:bg-[#14253D]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6ECF2] pb-4 dark:border-[#223957]">
              <div>
                <h2 className="text-lg font-bold text-[#141920] dark:text-[#E6EEF8]">
                  {isAr ? 'الاختبار الهندسي الشامل' : 'Comprehensive Engineering Quiz'}
                </h2>
                <p className="text-xs text-[#566170] dark:text-[#9BB0CA]">
                  {isAr
                    ? `${mixedQuestions.length} أسئلة تغطي المحركات، التروس، المكابح، الكهرباء، الموائع، الإلكترونيات، البصريات، والساعات.`
                    : `${mixedQuestions.length} questions across engines, gears, brakes, motors, fluids, displays, optics, and horology.`}
                </p>
              </div>
              {mixedSubmitted && (
                <span className="font-mono text-base font-bold text-[#1A52B8] tabular-nums dark:text-[#6CB0FF]">
                  {mixedCorrectCount}/{mixedQuestions.length}
                </span>
              )}
            </div>

            <div className="mt-5 space-y-5">
              {mixedQuestions.map((q, idx) => {
                const chosen = mixedAnswers[q.id];
                return (
                  <div key={q.id} className="border-b border-[#E6ECF2] pb-4 last:border-b-0 dark:border-[#223957]">
                    <p className="text-xs text-[#566170] dark:text-[#9BB0CA]">
                      {isAr ? q.lessonTitleAr : q.lessonTitleEn}
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-[#141920] dark:text-[#E6EEF8]">
                      <span className="font-mono text-[#1A52B8] dark:text-[#6CB0FF]">{idx + 1}. </span>
                      {isAr ? q.questionAr : q.questionEn}
                    </p>
                    <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                      {(isAr ? q.optionsAr : q.optionsEn).map((opt, optIdx) => {
                        const sel = chosen === optIdx;
                        const revOk = mixedSubmitted && optIdx === q.correctIndex;
                        const revBad = mixedSubmitted && sel && optIdx !== q.correctIndex;
                        return (
                          <button
                            key={optIdx}
                            type="button"
                            disabled={mixedSubmitted}
                            onClick={() => setMixedAnswers((p) => ({ ...p, [q.id]: optIdx }))}
                            className={`rounded-lg border px-3 py-2 text-start text-xs font-medium transition-colors ${
                              revOk
                                ? 'border-[#15803D] bg-[#15803D]/10 text-[#15803D] dark:text-[#4ADE80]'
                                : revBad
                                  ? 'border-[#C94A29] bg-[#C94A29]/10 text-[#C94A29]'
                                  : sel
                                    ? 'border-[#1A52B8] bg-[#1A52B8]/10 text-[#1A52B8] dark:border-[#4C8BF5] dark:text-[#6CB0FF]'
                                    : 'border-[#D8DFE8] bg-[#F6F8FB] text-[#141920] hover:border-[#1A52B8] dark:border-[#284266] dark:bg-[#0D192B] dark:text-[#E6EEF8]'
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 flex items-center gap-3">
              {mixedSubmitted ? (
                <button
                  type="button"
                  onClick={() => {
                    setMixedAnswers({});
                    setMixedSubmitted(false);
                  }}
                  className="rounded-lg border border-[#D8DFE8] px-5 py-2.5 text-xs font-semibold text-[#141920] hover:border-[#1A52B8] dark:border-[#284266] dark:text-[#E6EEF8]"
                >
                  {isAr ? 'إعادة الاختبار الشامل' : 'Retake Quiz'}
                </button>
              ) : (
                <button
                  type="button"
                  disabled={Object.keys(mixedAnswers).length < mixedQuestions.length}
                  onClick={() => {
                    setMixedSubmitted(true);
                    onSaveQuizScore('mixed_exam', mixedCorrectCount, mixedQuestions.length);
                  }}
                  className="rounded-lg bg-[#1A52B8] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#143F8F] disabled:cursor-not-allowed disabled:opacity-45 dark:bg-[#4C8BF5] dark:text-[#0D192B]"
                >
                  {isAr ? 'تصحيح وحفظ النتيجة' : 'Grade & Save Score'}
                </button>
              )}
            </div>
          </section>
        </div>
      )}

      {/* Bilingual Glossary */}
      {tab === 'glossary' && (
        <div className="mt-5 space-y-5">
          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-[#566170] dark:text-[#9BB0CA]" />
            <input
              type="search"
              value={glossaryQuery}
              onChange={(e) => setGlossaryQuery(e.target.value)}
              placeholder={isAr ? 'ابحث في المصطلحات الهندسية...' : 'Filter engineering terms...'}
              className="w-full rounded-lg border border-[#D8DFE8] bg-white py-2.5 ps-9 pe-3 text-sm text-[#141920] placeholder-[#566170] focus:border-[#1A52B8] focus:outline-none dark:border-[#284266] dark:bg-[#14253D] dark:text-[#E6EEF8]"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredGlossary.map((g) => (
              <article
                key={g.id}
                className="flex flex-col rounded-xl border border-[#D8DFE8] bg-white p-4 dark:border-[#284266] dark:bg-[#14253D]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-[#141920] dark:text-[#E6EEF8]">
                      {isAr ? g.termAr : g.termEn}
                    </h3>
                    <p className="text-xs text-[#566170] dark:text-[#9BB0CA]" dir={isAr ? 'ltr' : 'rtl'}>
                      {isAr ? g.termEn : g.termAr}
                    </p>
                  </div>
                  {(g.symbol || g.unit) && (
                    <span className="font-mono text-xs font-semibold text-[#1A52B8] dark:text-[#6CB0FF]" dir="ltr">
                      {g.symbol}
                      {g.unit && g.unit !== '—' ? ` (${g.unit})` : ''}
                    </span>
                  )}
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-[#36404D] dark:text-[#C9D8EB]">
                  {isAr ? g.definitionAr : g.definitionEn}
                </p>
                <p className="mt-2 text-xs text-[#566170] dark:text-[#9BB0CA]">
                  <strong className="font-medium text-[#141920] dark:text-[#E6EEF8]">
                    {isAr ? 'مثال:' : 'Example:'}
                  </strong>{' '}
                  {isAr ? g.exampleAr : g.exampleEn}
                </p>
                <div className="mt-auto flex items-center justify-between border-t border-[#E6ECF2] pt-3 dark:border-[#223957]">
                  <span className="text-xs text-[#566170] dark:text-[#9BB0CA]">
                    {isAr ? g.domainAr : g.domainEn}
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenModel(g.relatedModelId)}
                    className="flex items-center gap-1 text-xs font-semibold text-[#1A52B8] hover:underline dark:text-[#6CB0FF]"
                  >
                    <span>{isAr ? 'عرض في المجسم' : 'View in 3D'}</span>
                    <ArrowIcon className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </main>
  );
}
