import { Bookmark, BookOpen, Eye, EyeOff, X } from 'lucide-react';
import { useMemo } from 'react';
import type { Language } from '@/src/types/encyclopedia';
import type { ModelSpec } from '@/src/types/exploded';

interface PartsDrawerProps {
  open: boolean;
  onClose: () => void;
  model: ModelSpec;
  lang: Language;
  selectedPartId: string | null;
  isolatedPartId: string | null;
  hiddenGroups: string[];
  favoriteParts: string[];
  onSelectPart: (partId: string | null) => void;
  onToggleIsolate: (partId: string) => void;
  onToggleGroupVisibility: (groupAr: string) => void;
  onShowAllGroups: () => void;
  onToggleFavoritePart: (key: string) => void;
  onOpenEncyclopedia: (partId: string) => void;
}

export function PartsDrawer({
  open,
  onClose,
  model,
  lang,
  selectedPartId,
  isolatedPartId,
  hiddenGroups,
  favoriteParts,
  onSelectPart,
  onToggleIsolate,
  onToggleGroupVisibility,
  onShowAllGroups,
  onToggleFavoritePart,
  onOpenEncyclopedia,
}: PartsDrawerProps) {
  const isAr = lang === 'ar';

  const groups = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of model.parts) {
      map.set(p.groupAr, (map.get(p.groupAr) ?? 0) + 1);
    }
    return Array.from(map.entries());
  }, [model.parts]);

  if (!open) return null;

  const selected = model.parts.find((p) => p.id === selectedPartId) ?? null;
  const selectedKey = selected ? `${model.id}:${selected.id}` : '';
  const isSelectedFav = selected ? favoriteParts.includes(selectedKey) : false;

  return (
    <aside
      aria-label={isAr ? 'قائمة المكونات والتفاصيل' : 'Parts Manifest & Visibility'}
      className="fixed top-16 end-0 bottom-0 z-40 flex w-[min(360px,94vw)] flex-col border-s border-[#D8DFE8] bg-white/98 shadow-lg dark:border-[#284266] dark:bg-[#14253D]/98"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#D8DFE8] px-4 py-3.5 dark:border-[#284266]">
        <div>
          <h2 className="text-sm font-semibold text-[#141920] dark:text-[#E6EEF8]">
            {isAr ? 'دليل المكونات والمجموعات' : 'Parts & Subsystems'}
          </h2>
          <p className="mt-0.5 text-xs text-[#566170] tabular-nums dark:text-[#9BB0CA]">
            {model.code} · {model.parts.length} {isAr ? 'مكوّن' : 'parts'} · {groups.length} {isAr ? 'مجموعات' : 'groups'}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          title={isAr ? 'إغلاق القائمة' : 'Close drawer'}
          className="flex h-8 w-8 items-center justify-center rounded-md text-[#566170] hover:bg-[#F2F4F7] hover:text-[#141920] dark:text-[#9BB0CA] dark:hover:bg-[#0D192B] dark:hover:text-[#E6EEF8]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Group Visibility Filter Strip */}
      <div className="border-b border-[#D8DFE8] bg-[#F6F8FB] px-3 py-2.5 dark:border-[#284266] dark:bg-[#0B1626]">
        <div className="flex items-center justify-between text-[11px] font-semibold text-[#566170] dark:text-[#9BB0CA]">
          <span>{isAr ? 'إظهار / إخفاء المجموعات' : 'Subsystem Visibility'}</span>
          {hiddenGroups.length > 0 && (
            <button
              type="button"
              onClick={onShowAllGroups}
              className="text-[#1A52B8] hover:underline dark:text-[#6CB0FF]"
            >
              {isAr ? 'إظهار الكل' : 'Show All'}
            </button>
          )}
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {groups.map(([grp, count]) => {
            const isHidden = hiddenGroups.includes(grp);
            return (
              <button
                key={grp}
                type="button"
                onClick={() => onToggleGroupVisibility(grp)}
                className={`flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                  isHidden
                    ? 'border-[#D8DFE8] bg-transparent text-[#8C98A8] line-through dark:border-[#284266]'
                    : 'border-[#1A52B8]/35 bg-white text-[#141920] dark:border-[#4C8BF5]/40 dark:bg-[#14253D] dark:text-[#E6EEF8]'
                }`}
              >
                {isHidden ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3 text-[#1A52B8] dark:text-[#6CB0FF]" />}
                <span>{grp}</span>
                <span className="font-mono text-[10px] opacity-65 tabular-nums">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected part inspector block */}
      {selected && (
        <div className="border-b border-[#D8DFE8] bg-[#F6F8FB] p-4 dark:border-[#284266] dark:bg-[#0D192B]">
          {selected.photoUrl && (
            <button
              type="button"
              onClick={() => onOpenEncyclopedia(selected.id)}
              className="mb-3 block aspect-[4/3] w-full overflow-hidden rounded-lg border border-[#D8DFE8] bg-[#F2F4F7] dark:border-[#284266] dark:bg-[#E8EDF3]"
            >
              <img
                src={selected.photoUrl}
                alt={isAr ? selected.nameAr : selected.nameEn}
                referrerPolicy="no-referrer"
                className="h-full w-full object-contain"
              />
            </button>
          )}

          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-2 text-xs text-[#566170] dark:text-[#9BB0CA]">
                <span className="font-mono font-semibold text-[#C94A29] tabular-nums">
                  {selected.number}
                </span>
                <span aria-hidden="true">·</span>
                <span>{selected.groupAr}</span>
              </div>
              <h3 className="mt-1 text-base font-semibold text-[#141920] dark:text-[#E6EEF8]">
                {isAr ? selected.nameAr : selected.nameEn}
              </h3>
              <p className="text-xs text-[#566170] dark:text-[#9BB0CA]" dir={isAr ? 'ltr' : 'rtl'}>
                {isAr ? selected.nameEn : selected.nameAr}
              </p>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onToggleFavoritePart(selectedKey)}
                title={isAr ? 'حفظ القطعة' : 'Save part'}
                className={`rounded p-1 ${isSelectedFav ? 'text-[#C94A29]' : 'text-[#566170] hover:text-[#141920] dark:text-[#9BB0CA]'}`}
              >
                <Bookmark className="h-3.5 w-3.5" fill={isSelectedFav ? 'currentColor' : 'none'} />
              </button>
              <button
                type="button"
                onClick={() => onSelectPart(null)}
                className="rounded p-1 text-[#566170] hover:text-[#141920] dark:text-[#9BB0CA]"
                title={isAr ? 'إلغاء التحديد' : 'Clear selection'}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <p className="mt-2 text-xs leading-relaxed text-[#36404D] dark:text-[#C9D8EB]">
            {selected.descriptionAr}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#D8DFE8] pt-3 dark:border-[#284266]">
            <button
              type="button"
              onClick={() => onOpenEncyclopedia(selected.id)}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-md bg-[#1A52B8] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#143F8F] dark:bg-[#4C8BF5] dark:text-[#0D192B] whitespace-nowrap"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>{isAr ? 'فتح الموسوعة التفصيلية' : 'Full Encyclopedia'}</span>
            </button>
            <button
              type="button"
              onClick={() => onToggleIsolate(selected.id)}
              className={`flex items-center gap-1.5 rounded-md border px-2.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                isolatedPartId === selected.id
                  ? 'border-[#C94A29] bg-[#C94A29] text-white'
                  : 'border-[#D8DFE8] bg-white text-[#141920] hover:border-[#1A52B8] dark:border-[#284266] dark:bg-[#14253D] dark:text-[#E6EEF8]'
              }`}
            >
              {isolatedPartId === selected.id ? (
                <>
                  <EyeOff className="h-3.5 w-3.5" />
                  <span>{isAr ? 'إظهار الكل' : 'Show All'}</span>
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5" />
                  <span>{isAr ? 'عزل' : 'Isolate'}</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Parts manifest list */}
      <div className="thin-scroll flex-1 overflow-y-auto px-2 py-2">
        {model.parts.map((part) => {
          const isSelected = part.id === selectedPartId;
          const isIsolated = part.id === isolatedPartId;
          const isGroupHidden = hiddenGroups.includes(part.groupAr);
          return (
            <div
              key={part.id}
              className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 transition-colors ${
                isSelected
                  ? 'bg-[#C94A29]/10 text-[#141920] dark:bg-[#C94A29]/20 dark:text-[#E6EEF8]'
                  : isGroupHidden
                    ? 'opacity-45 hover:bg-[#F2F4F7] dark:hover:bg-[#0D192B]'
                    : 'text-[#141920] hover:bg-[#F2F4F7] dark:text-[#E6EEF8] dark:hover:bg-[#0D192B]'
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectPart(isSelected ? null : part.id)}
                className="flex min-w-0 flex-1 items-center gap-2.5 text-start"
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-[11px] font-semibold tabular-nums ${
                    isSelected
                      ? 'bg-[#C94A29] text-white'
                      : 'bg-[#F2F4F7] text-[#1A52B8] dark:bg-[#0D192B] dark:text-[#6CB0FF]'
                  }`}
                >
                  {part.number}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="truncate text-xs font-semibold">
                      {isAr ? part.nameAr : part.nameEn}
                    </span>
                    {isIsolated && (
                      <span className="text-[10px] font-medium text-[#C94A29] whitespace-nowrap">
                        {isAr ? 'معزولة' : 'Isolated'}
                      </span>
                    )}
                  </div>
                  <p className="truncate text-[11px] text-[#566170] dark:text-[#9BB0CA]">
                    {part.groupAr} · {part.materialAr}
                  </p>
                </div>
              </button>
              <button
                type="button"
                onClick={() => {
                  onSelectPart(part.id);
                  onOpenEncyclopedia(part.id);
                }}
                title={isAr ? 'فتح بطاقة المعلومات الكاملة' : 'Open full details'}
                className="shrink-0 rounded-md p-1.5 text-[#566170] hover:bg-[#1A52B8]/10 hover:text-[#1A52B8] dark:text-[#9BB0CA] dark:hover:text-[#6CB0FF]"
              >
                <BookOpen className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </aside>
  );
}
