import { ArrowLeft, ArrowRight, Bookmark, Search, Shuffle } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { BlueprintSvgIcon } from '@/src/components/BlueprintSvgIcon';
import { CATEGORIES } from '@/src/data/catalog';
import { resolveArticleImage } from '@/src/data/imageRegistry';
import type { Language } from '@/src/types/encyclopedia';
import type { CategoryId, ModelId, ModelSpec } from '@/src/types/exploded';
import type { ImageOverrideMap } from '@/src/types/imageAudit';

interface CatalogViewProps {
  models: ModelSpec[];
  lang: Language;
  initialCategory?: CategoryId;
  activeModelId: ModelId;
  favorites: ModelId[];
  imageOverrides?: ImageOverrideMap;
  onToggleFavorite: (id: ModelId) => void;
  onSelectModel: (id: ModelId) => void;
  onPickRandom: () => void;
}

const PAGE_SIZE = 36;

export function CatalogView({
  models,
  lang,
  initialCategory = 'all',
  activeModelId,
  favorites,
  imageOverrides,
  onToggleFavorite,
  onSelectModel,
  onPickRandom,
}: CatalogViewProps) {
  const [category, setCategory] = useState<CategoryId>(initialCategory);
  const [query, setQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const isAr = lang === 'ar';
  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;

  useEffect(() => {
    setCategory(initialCategory);
  }, [initialCategory]);

  // Reset pagination when filter or search changes
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [category, query]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return models.filter((item) => {
      if (category === 'favorites' && !favorites.includes(item.id)) return false;
      if (category !== 'all' && category !== 'favorites' && item.category !== category) {
        return false;
      }
      if (!q) return true;
      return (
        item.nameAr.toLowerCase().includes(q) ||
        item.nameEn.toLowerCase().includes(q) ||
        item.categoryAr.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.summaryAr.toLowerCase().includes(q)
      );
    });
  }, [models, category, favorites, query]);

  const visibleItems = useMemo(
    () => filtered.slice(0, visibleCount),
    [filtered, visibleCount]
  );

  const hasMore = visibleCount < filtered.length;

  return (
    <main className="mx-auto w-full max-w-[1280px] px-5 pt-24 pb-16 sm:px-8">
      {/* Editorial Header */}
      <div className="flex flex-col gap-6 border-b border-[#D8DFE8] pb-8 dark:border-[#284266] md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#1A52B8] tabular-nums dark:text-[#6CB0FF]">
            {isAr
              ? `موسوعة هندسية تفاعلية · ${models.length.toLocaleString('en-US')} مجسم ثلاثي الأبعاد`
              : `Interactive Engineering Atlas · ${models.length.toLocaleString('en-US')} 3D Assemblies`}
          </p>
          <h1
            className="mt-2 text-3xl font-bold tracking-tight text-[#141920] dark:text-[#E6EEF8] sm:text-4xl"
            style={{ textWrap: 'balance' }}
          >
            {isAr ? 'أطلس الرسومات التفكيكية لمختلف الآلات والأجهزة' : 'Exploded-View Atlas Across All Engineering Domains'}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#566170] dark:text-[#9BB0CA]">
            {isAr
              ? 'تصفح أكثر من ألف مجسم هندسي مصنّف بين المركبات، الطيران والفضاء، السفن والقطارات، الإلكترونيات، الأجهزة المنزلية، المحركات، الروبوتات، البصريات، الطب، الموسيقى، العمارة، والهندسة الدفاعية.'
              : 'Explore over 1,000 indexed assemblies spanning automotive, aviation, rail & marine, electronics, appliances, engines, robotics, optics, medical, architecture, and defense.'}
          </p>
        </div>

        {/* Instant Search + Random Discover */}
        <div className="flex w-full items-center gap-2 md:w-auto">
          <div className="relative flex-1 md:w-72">
            <Search className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-[#566170] dark:text-[#9BB0CA]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={isAr ? `ابحث ضمن ${models.length.toLocaleString('en-US')} مجسم...` : `Search ${models.length.toLocaleString('en-US')} models...`}
              className="w-full rounded-lg border border-[#D8DFE8] bg-white py-2.5 ps-9 pe-3 text-sm text-[#141920] placeholder-[#566170] focus:border-[#1A52B8] focus:outline-none dark:border-[#284266] dark:bg-[#14253D] dark:text-[#E6EEF8] dark:placeholder-[#7F98B6]"
            />
          </div>
          <button
            type="button"
            onClick={onPickRandom}
            title="استكشاف مجسم عشوائي"
            className="flex h-[42px] shrink-0 items-center gap-1.5 rounded-lg border border-[#D8DFE8] bg-white px-3.5 text-xs font-semibold text-[#141920] transition-colors hover:border-[#1A52B8] hover:text-[#1A52B8] dark:border-[#284266] dark:bg-[#14253D] dark:text-[#E6EEF8] dark:hover:border-[#4C8BF5] whitespace-nowrap"
          >
            <Shuffle className="h-4 w-4" />
            <span className="hidden sm:inline">عشوائي</span>
          </button>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="thin-scroll mt-6 flex items-center gap-1 overflow-x-auto pb-2">
        {CATEGORIES.map((cat) => {
          const active = category === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`rounded-md px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-[#141920] text-white dark:bg-[#4C8BF5] dark:text-[#0D192B]'
                  : 'text-[#566170] hover:bg-[#E7ECF2] hover:text-[#141920] dark:text-[#9BB0CA] dark:hover:bg-[#14253D] dark:hover:text-[#E6EEF8]'
              }`}
            >
              {cat.labelAr}
              {cat.id === 'favorites' && favorites.length > 0 && (
                <span className="mr-1 font-mono tabular-nums opacity-80">
                  ({favorites.length})
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Active Result Count */}
      <div className="mt-4 flex items-center justify-between text-xs text-[#566170] dark:text-[#9BB0CA]">
        <span className="tabular-nums">
          عرض <strong className="font-semibold text-[#141920] dark:text-[#E6EEF8]">{visibleItems.length}</strong> من أصل{' '}
          <strong className="font-semibold text-[#141920] dark:text-[#E6EEF8]">{filtered.length.toLocaleString('en-US')}</strong> مجسم
        </span>
        {(query || category !== 'all') && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('all');
            }}
            className="text-xs font-medium text-[#1A52B8] hover:underline dark:text-[#6CB0FF]"
          >
            إعادة ضبط التصفية
          </button>
        )}
      </div>

      {/* Gallery Grid */}
      {filtered.length === 0 ? (
        <div className="mt-10 rounded-xl border border-dashed border-[#D8DFE8] py-16 text-center dark:border-[#284266]">
          <p className="text-sm text-[#566170] dark:text-[#9BB0CA]">
            لا توجد رسومات مطابقة لبحثك حالياً.
          </p>
        </div>
      ) : (
        <>
          <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visibleItems.map((item) => {
              const isFav = favorites.includes(item.id);
              const isCurrent = item.id === activeModelId;
              const record = resolveArticleImage(item, imageOverrides);
              const hasFailed = Boolean(failedImages[`${item.id}:${record.imageUrl ?? ''}`]);
              const showImage = Boolean(record.imageUrl) && !hasFailed;
              return (
                <article
                  key={item.id}
                  className={`group flex flex-col overflow-hidden rounded-xl border bg-white transition-colors dark:bg-[#14253D] ${
                    isCurrent
                      ? 'border-[#1A52B8] dark:border-[#4C8BF5]'
                      : 'border-[#D8DFE8] hover:border-[#8BA0BD] dark:border-[#284266] dark:hover:border-[#4C8BF5]/60'
                  }`}
                >
                  {/* Visual Artwork Frame (4:3) */}
                  <button
                    type="button"
                    onClick={() => onSelectModel(item.id)}
                    className={`relative aspect-[4/3] w-full overflow-hidden ${
                      showImage
                        ? 'bg-[#F2F4F7] dark:bg-[#E8EDF3]'
                        : 'bg-[#EEF3F8] p-4 dark:bg-[#0E1C30]'
                    }`}
                  >
                    {showImage && record.imageUrl ? (
                      <img
                        src={record.imageUrl}
                        alt={record.imageAlt || (isAr ? `عرض تفكيكي: ${item.nameAr}` : `Exploded view: ${item.nameEn}`)}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        onError={() =>
                          setFailedImages((prev) => ({
                            ...prev,
                            [`${item.id}:${record.imageUrl ?? ''}`]: true,
                          }))
                        }
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-center transition-transform duration-300 group-hover:scale-[1.02]">
                        <BlueprintSvgIcon
                          id={item.id}
                          archetype={item.parametric?.archetype}
                          primaryColor={item.parametric?.primaryColor}
                          accentColor={item.parametric?.accentColor}
                          className="h-full w-full max-h-[145px]"
                        />
                        <p className="line-clamp-1 max-w-[90%] text-xs font-semibold text-[#141920] dark:text-[#E6EEF8]">
                          {isAr ? item.nameAr : item.nameEn}
                        </p>
                        <p className="text-[11px] text-[#566170] dark:text-[#9BB0CA]">
                          {isAr
                            ? 'الرسم التفكيكي غير متوفر بعد'
                            : 'Technical illustration not yet available'}
                        </p>
                      </div>
                    )}
                  </button>

                  {/* Card Copy (zero-pill metadata) */}
                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#566170] dark:text-[#9BB0CA]">
                      <div className="flex items-center gap-1.5 truncate">
                        <span className="font-mono tabular-nums">{item.code}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.categoryAr}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{item.parts.length} قطعة</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onToggleFavorite(item.id)}
                        title={isFav ? 'إزالة من المفضلة' : 'حفظ في المفضلة'}
                        className={`shrink-0 p-1 transition-colors ${
                          isFav
                            ? 'text-[#C94A29]'
                            : 'text-[#8C98A8] hover:text-[#141920] dark:hover:text-[#E6EEF8]'
                        }`}
                      >
                        <Bookmark className="h-4 w-4" fill={isFav ? 'currentColor' : 'none'} />
                      </button>
                    </div>

                    <h2 className="mt-1.5 line-clamp-1 text-base font-semibold text-[#141920] dark:text-[#E6EEF8]">
                      {item.nameAr}
                    </h2>
                    <p className="line-clamp-1 text-xs text-[#566170] dark:text-[#9BB0CA]" dir="ltr">
                      {item.nameEn}
                    </p>

                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#465160] dark:text-[#B8CAE0]">
                      {item.summaryAr}
                    </p>

                    <div className="mt-2.5 flex items-center gap-2 text-[11px] text-[#566170] dark:text-[#9BB0CA]">
                      <span
                        className={
                          showImage && record.imageStatus === 'suspected_mismatch'
                            ? 'font-medium text-[#C94A29]'
                            : showImage && !record.imageVerified
                              ? 'font-medium text-[#B45309] dark:text-[#F59E0B]'
                              : ''
                        }
                      >
                        {showImage
                          ? record.imageVerified
                            ? isAr
                              ? 'موثّقة — رسم تفكيكي مطابق'
                              : 'Verified — matching diagram'
                            : record.imageStatus === 'suspected_mismatch'
                              ? isAr
                                ? 'اشتباه عدم تطابق — قيد المراجعة'
                                : 'Suspected mismatch — review needed'
                              : isAr
                                ? 'غير موثّقة — بانتظار المراجعة'
                                : 'Unverified — pending review'
                          : isAr
                            ? 'الرسم التفكيكي غير متوفر بعد · يتوفر تفكيك ثلاثي الأبعاد'
                            : 'Illustration not yet available · 3D view available'}
                      </span>
                    </div>

                    <div className="mt-auto flex items-center justify-between border-t border-[#E6ECF2] pt-3.5 dark:border-[#223957]">
                      <span
                        className="font-mono text-[11px] text-[#566170] tabular-nums dark:text-[#9BB0CA]"
                        dir="ltr"
                      >
                        {item.scaleLabel} · {item.era}
                      </span>
                      <button
                        type="button"
                        onClick={() => onSelectModel(item.id)}
                        className="flex items-center gap-1.5 text-xs font-semibold text-[#1A52B8] transition-colors hover:text-[#0F3985] dark:text-[#6CB0FF] dark:hover:text-[#9BD2FF] whitespace-nowrap"
                      >
                        <span>{isCurrent ? (isAr ? 'استعراض الآن' : 'Open Now') : isAr ? 'فتح الرسم التفكيكي' : 'Open Exploded View'}</span>
                        <ArrowIcon className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Progressive Pagination Controls */}
          {hasMore && (
            <div className="mt-10 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setVisibleCount((c) => Math.min(c + PAGE_SIZE, filtered.length))}
                className="rounded-lg bg-[#141920] px-6 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#1A52B8] dark:bg-[#4C8BF5] dark:text-[#0D192B] dark:hover:bg-[#6CA2F8] whitespace-nowrap"
              >
                عرض المزيد ({Math.min(PAGE_SIZE, filtered.length - visibleCount)} مجسم إضافي)
              </button>
              {filtered.length - visibleCount > PAGE_SIZE && (
                <button
                  type="button"
                  onClick={() => setVisibleCount(Math.min(filtered.length, 240))}
                  className="rounded-lg border border-[#D8DFE8] bg-white px-5 py-2.5 text-xs font-semibold text-[#141920] transition-colors hover:border-[#1A52B8] dark:border-[#284266] dark:bg-[#14253D] dark:text-[#E6EEF8] whitespace-nowrap"
                >
                  عرض حتى {Math.min(filtered.length, 240)}
                </button>
              )}
            </div>
          )}
        </>
      )}
    </main>
  );
}
