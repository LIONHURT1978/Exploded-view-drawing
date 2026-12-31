import { Eye, EyeOff, X } from 'lucide-react';
import type { ModelSpec } from '@/src/types/exploded';

interface PartsDrawerProps {
  open: boolean;
  onClose: () => void;
  model: ModelSpec;
  selectedPartId: string | null;
  isolatedPartId: string | null;
  onSelectPart: (partId: string | null) => void;
  onToggleIsolate: (partId: string) => void;
}

export function PartsDrawer({
  open,
  onClose,
  model,
  selectedPartId,
  isolatedPartId,
  onSelectPart,
  onToggleIsolate,
}: PartsDrawerProps) {
  if (!open) return null;

  const selected = model.parts.find((p) => p.id === selectedPartId) ?? null;

  return (
    <aside
      aria-label="قائمة المكونات والتفاصيل"
      className="fixed top-16 right-0 bottom-0 z-40 flex w-[min(340px,92vw)] flex-col border-l border-[#D8DFE8] bg-white/98 shadow-lg dark:border-[#284266] dark:bg-[#14253D]/98"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#D8DFE8] px-4 py-3.5 dark:border-[#284266]">
        <div>
          <h2 className="text-sm font-semibold text-[#141920] dark:text-[#E6EEF8]">
            دليل المكونات
          </h2>
          <p className="mt-0.5 text-xs text-[#566170] tabular-nums dark:text-[#9BB0CA]">
            {model.code} · {model.parts.length} مكوّن
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          title="إغلاق القائمة"
          className="flex h-8 w-8 items-center justify-center rounded-md text-[#566170] hover:bg-[#F2F4F7] hover:text-[#141920] dark:text-[#9BB0CA] dark:hover:bg-[#0D192B] dark:hover:text-[#E6EEF8]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Selected part inspector block */}
      {selected && (
        <div className="border-b border-[#D8DFE8] bg-[#F6F8FB] p-4 dark:border-[#284266] dark:bg-[#0D192B]">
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
                {selected.nameAr}
              </h3>
              <p className="text-xs text-[#566170] dark:text-[#9BB0CA]" dir="ltr">
                {selected.nameEn}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSelectPart(null)}
              className="rounded p-1 text-[#566170] hover:text-[#141920] dark:text-[#9BB0CA]"
              title="إلغاء التحديد"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <p className="mt-2.5 text-xs leading-relaxed text-[#36404D] dark:text-[#C9D8EB]">
            {selected.descriptionAr}
          </p>

          <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#D8DFE8] pt-3 text-xs dark:border-[#284266]">
            <span className="text-[#566170] dark:text-[#9BB0CA]">
              المادة: <strong className="font-medium text-[#141920] dark:text-[#E6EEF8]">{selected.materialAr}</strong>
            </span>
            <button
              type="button"
              onClick={() => onToggleIsolate(selected.id)}
              className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                isolatedPartId === selected.id
                  ? 'border-[#C94A29] bg-[#C94A29] text-white'
                  : 'border-[#D8DFE8] bg-white text-[#141920] hover:border-[#1A52B8] dark:border-[#284266] dark:bg-[#14253D] dark:text-[#E6EEF8]'
              }`}
            >
              {isolatedPartId === selected.id ? (
                <>
                  <EyeOff className="h-3.5 w-3.5" />
                  <span>إظهار الكل</span>
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5" />
                  <span>عزل القطعة</span>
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
          return (
            <button
              key={part.id}
              type="button"
              onClick={() => onSelectPart(isSelected ? null : part.id)}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-right transition-colors ${
                isSelected
                  ? 'bg-[#C94A29]/10 text-[#141920] dark:bg-[#C94A29]/20 dark:text-[#E6EEF8]'
                  : 'text-[#141920] hover:bg-[#F2F4F7] dark:text-[#E6EEF8] dark:hover:bg-[#0D192B]'
              }`}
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
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-medium">{part.nameAr}</span>
                  {isIsolated && (
                    <span className="text-[10px] font-medium text-[#C94A29] whitespace-nowrap">
                      معزولة
                    </span>
                  )}
                </div>
                <p className="truncate text-[11px] text-[#566170] dark:text-[#9BB0CA]">
                  {part.groupAr} · {part.materialAr}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
