import {
  AlertTriangle,
  BookOpen,
  Compass,
  Cpu,
  GraduationCap,
  Layers,
  Search,
  Wrench,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  GLOSSARY_TERMS,
  LEARNING_LESSONS,
  SCIENTIFIC_DOMAINS,
} from '@/src/data/learningData';
import { getPartEncyclopedia } from '@/src/data/partKnowledge';
import type {
  CustomModelPayload,
  Language,
  PartTabId,
} from '@/src/types/encyclopedia';
import type { CategoryId, ModelId, ModelSpec } from '@/src/types/exploded';

type SearchFilter = 'all' | 'devices' | 'parts' | 'faults' | 'lessons' | 'glossary';

interface SmartSearchModalProps {
  open: boolean;
  onClose: () => void;
  models: ModelSpec[];
  customModels: CustomModelPayload[];
  lang: Language;
  onSelectModel: (id: ModelId) => void;
  onSelectPartDeepLink: (modelId: ModelId, partId: string, tab: PartTabId) => void;
  onOpenCategory: (cat: CategoryId) => void;
  onOpenLesson: (lessonId: string) => void;
}

interface SearchHit {
  key: string;
  kind: 'device' | 'part' | 'fault' | 'repair' | 'domain' | 'lesson' | 'glossary';
  title: string;
  subtitle: string;
  meta: string;
  action: () => void;
}

const FILTER_LABELS: { id: SearchFilter; ar: string; en: string }[] = [
  { id: 'all', ar: 'الكل', en: 'All' },
  { id: 'devices', ar: 'الأجهزة', en: 'Devices' },
  { id: 'parts', ar: 'القطع', en: 'Parts' },
  { id: 'faults', ar: 'الأعطال والإصلاح', en: 'Faults & Repair' },
  { id: 'lessons', ar: 'الدروس', en: 'Lessons' },
  { id: 'glossary', ar: 'القاموس', en: 'Glossary' },
];

export function SmartSearchModal({
  open,
  onClose,
  models,
  customModels,
  lang,
  onSelectModel,
  onSelectPartDeepLink,
  onOpenCategory,
  onOpenLesson,
}: SmartSearchModalProps) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<SearchFilter>('all');
  const inputRef = useRef<HTMLInputElement | null>(null);
  const isAr = lang === 'ar';

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  // Fast encyclopedia fault/repair index for hero models + custom models + first 150 catalog models
  const faultIndex = useMemo(() => {
    if (!open) return [];
    const customMap = new Map<string, CustomModelPayload>();
    for (const c of customModels) customMap.set(c.id, c);

    const indexedModels = [
      ...models.filter((m) => m.isHero || customMap.has(m.id)),
      ...models.filter((m) => !m.isHero && !customMap.has(m.id)).slice(0, 60),
    ];

    const records: {
      modelId: string;
      modelNameAr: string;
      modelNameEn: string;
      partId: string;
      partNumber: string;
      partNameAr: string;
      partNameEn: string;
      searchFault: string;
      searchRepair: string;
      sampleFaultAr: string;
      sampleFaultEn: string;
      sampleCauseAr: string;
      sampleCauseEn: string;
      sampleRepairAr: string;
      sampleRepairEn: string;
    }[] = [];

    for (const m of indexedModels) {
      const custom = customMap.get(m.id);
      for (const p of m.parts) {
        const cm = custom?.parts.find((cp) => cp.id === p.id);
        const entry = getPartEncyclopedia(m, p, cm);
        const faultText = entry.faults
          .map((f) => `${f.faultAr} ${f.faultEn} ${f.symptomAr} ${f.symptomEn} ${f.causeAr} ${f.causeEn}`)
          .join(' ')
          .toLowerCase();
        const repairText = [
          ...entry.repairStepsAr,
          ...entry.repairStepsEn,
          ...entry.toolsAr,
          ...entry.toolsEn,
        ]
          .join(' ')
          .toLowerCase();
        const f0 = entry.faults[0];
        records.push({
          modelId: m.id,
          modelNameAr: m.nameAr,
          modelNameEn: m.nameEn,
          partId: p.id,
          partNumber: p.number,
          partNameAr: p.nameAr,
          partNameEn: p.nameEn,
          searchFault: faultText,
          searchRepair: repairText,
          sampleFaultAr: f0?.faultAr ?? '',
          sampleFaultEn: f0?.faultEn ?? '',
          sampleCauseAr: f0?.causeAr ?? '',
          sampleCauseEn: f0?.causeEn ?? '',
          sampleRepairAr: entry.repairStepsAr[0] ?? '',
          sampleRepairEn: entry.repairStepsEn[0] ?? '',
        });
      }
    }
    return records;
  }, [open, models, customModels]);

  const hits = useMemo<SearchHit[]>(() => {
    if (!open) return [];
    const q = query.trim().toLowerCase();
    const out: SearchHit[] = [];

    if (!q) {
      // Quick suggested starting items
      for (const m of models.slice(0, 5)) {
        out.push({
          key: `dev-${m.id}`,
          kind: 'device',
          title: isAr ? m.nameAr : m.nameEn,
          subtitle: isAr ? m.summaryAr : m.categoryAr,
          meta: `${m.code} · ${m.parts.length} ${isAr ? 'قطعة' : 'parts'}`,
          action: () => {
            onClose();
            onSelectModel(m.id);
          },
        });
      }
      for (const d of SCIENTIFIC_DOMAINS.slice(0, 4)) {
        out.push({
          key: `dom-${d.id}`,
          kind: 'domain',
          title: isAr ? d.nameAr : d.nameEn,
          subtitle: isAr ? d.descriptionAr : d.descriptionEn,
          meta: isAr ? 'مجال علمي' : 'Scientific Domain',
          action: () => {
            onClose();
            onOpenCategory(d.categoryId);
          },
        });
      }
      return out;
    }

    // 1. Scientific Domains
    if (filter === 'all' || filter === 'devices') {
      for (const d of SCIENTIFIC_DOMAINS) {
        if (
          d.nameAr.toLowerCase().includes(q) ||
          d.nameEn.toLowerCase().includes(q) ||
          d.descriptionAr.toLowerCase().includes(q) ||
          d.descriptionEn.toLowerCase().includes(q)
        ) {
          out.push({
            key: `dom-${d.id}`,
            kind: 'domain',
            title: isAr ? d.nameAr : d.nameEn,
            subtitle: isAr ? d.descriptionAr : d.descriptionEn,
            meta: isAr ? 'مجال علمي' : 'Domain',
            action: () => {
              onClose();
              onOpenCategory(d.categoryId);
            },
          });
        }
      }
    }

    // 2. Devices (all 1,009 + custom)
    if (filter === 'all' || filter === 'devices') {
      let count = 0;
      for (const m of models) {
        if (count >= 18) break;
        if (
          m.nameAr.toLowerCase().includes(q) ||
          m.nameEn.toLowerCase().includes(q) ||
          m.code.toLowerCase().includes(q) ||
          m.categoryAr.toLowerCase().includes(q) ||
          m.summaryAr.toLowerCase().includes(q)
        ) {
          count++;
          out.push({
            key: `dev-${m.id}`,
            kind: 'device',
            title: isAr ? m.nameAr : m.nameEn,
            subtitle: isAr ? m.categoryAr : `${m.nameAr} · ${m.categoryAr}`,
            meta: `${m.code} · ${m.parts.length} ${isAr ? 'قطعة' : 'parts'}`,
            action: () => {
              onClose();
              onSelectModel(m.id);
            },
          });
        }
      }
    }

    // 3. Parts & Part Numbers across ALL models
    if (filter === 'all' || filter === 'parts') {
      let count = 0;
      outer: for (const m of models) {
        for (const p of m.parts) {
          if (count >= 22) break outer;
          if (
            p.nameAr.toLowerCase().includes(q) ||
            p.nameEn.toLowerCase().includes(q) ||
            p.number.toLowerCase() === q ||
            p.materialAr.toLowerCase().includes(q) ||
            p.groupAr.toLowerCase().includes(q)
          ) {
            count++;
            out.push({
              key: `part-${m.id}-${p.id}`,
              kind: 'part',
              title: `${p.number} — ${isAr ? p.nameAr : p.nameEn}`,
              subtitle: isAr ? m.nameAr : m.nameEn,
              meta: isAr ? p.groupAr : p.nameAr,
              action: () => {
                onClose();
                onSelectPartDeepLink(m.id, p.id, 'overview');
              },
            });
          }
        }
      }
    }

    // 4. Faults, Causes & Repair Methods
    if (filter === 'all' || filter === 'faults') {
      let count = 0;
      for (const r of faultIndex) {
        if (count >= 20) break;
        const matchFault = r.searchFault.includes(q);
        const matchRepair = r.searchRepair.includes(q);
        if (matchFault || matchRepair) {
          count++;
          const isRepairHit = !matchFault && matchRepair;
          out.push({
            key: `flt-${r.modelId}-${r.partId}`,
            kind: isRepairHit ? 'repair' : 'fault',
            title: isRepairHit
              ? isAr
                ? `إصلاح: ${r.partNameAr}`
                : `Repair: ${r.partNameEn}`
              : isAr
                ? `عطل: ${r.sampleFaultAr || r.partNameAr}`
                : `Fault: ${r.sampleFaultEn || r.partNameEn}`,
            subtitle: isRepairHit
              ? isAr
                ? r.sampleRepairAr
                : r.sampleRepairEn
              : isAr
                ? `السبب: ${r.sampleCauseAr}`
                : `Cause: ${r.sampleCauseEn}`,
            meta: `${isAr ? r.modelNameAr : r.modelNameEn} · ${r.partNumber}`,
            action: () => {
              onClose();
              onSelectPartDeepLink(r.modelId, r.partId, isRepairHit ? 'maintenance' : 'faults');
            },
          });
        }
      }
    }

    // 5. Lessons
    if (filter === 'all' || filter === 'lessons') {
      for (const l of LEARNING_LESSONS) {
        if (
          l.titleAr.toLowerCase().includes(q) ||
          l.titleEn.toLowerCase().includes(q) ||
          l.summaryAr.toLowerCase().includes(q) ||
          l.summaryEn.toLowerCase().includes(q) ||
          l.domainAr.toLowerCase().includes(q) ||
          l.domainEn.toLowerCase().includes(q)
        ) {
          out.push({
            key: `les-${l.id}`,
            kind: 'lesson',
            title: isAr ? l.titleAr : l.titleEn,
            subtitle: isAr ? l.summaryAr : l.summaryEn,
            meta: `${isAr ? l.domainAr : l.domainEn} · ${l.durationMin} ${isAr ? 'د' : 'min'}`,
            action: () => {
              onClose();
              onOpenLesson(l.id);
            },
          });
        }
      }
    }

    // 6. Glossary
    if (filter === 'all' || filter === 'glossary') {
      for (const g of GLOSSARY_TERMS) {
        if (
          g.termAr.toLowerCase().includes(q) ||
          g.termEn.toLowerCase().includes(q) ||
          g.definitionAr.toLowerCase().includes(q) ||
          g.definitionEn.toLowerCase().includes(q)
        ) {
          out.push({
            key: `gl-${g.id}`,
            kind: 'glossary',
            title: isAr ? `${g.termAr} (${g.termEn})` : `${g.termEn} (${g.termAr})`,
            subtitle: isAr ? g.definitionAr : g.definitionEn,
            meta: g.symbol ? `${g.symbol}${g.unit ? ` · ${g.unit}` : ''}` : isAr ? g.domainAr : g.domainEn,
            action: () => {
              onClose();
              onSelectModel(g.relatedModelId);
            },
          });
        }
      }
    }

    return out;
  }, [open, query, filter, models, faultIndex, isAr, onClose, onSelectModel, onSelectPartDeepLink, onOpenCategory, onOpenLesson]);

  if (!open) return null;

  const renderIcon = (kind: SearchHit['kind']) => {
    switch (kind) {
      case 'device':
        return <Layers className="h-4 w-4 text-[#1A52B8] dark:text-[#6CB0FF]" />;
      case 'part':
        return <Cpu className="h-4 w-4 text-[#0E7490] dark:text-[#22D3EE]" />;
      case 'fault':
        return <AlertTriangle className="h-4 w-4 text-[#C94A29]" />;
      case 'repair':
        return <Wrench className="h-4 w-4 text-[#15803D] dark:text-[#4ADE80]" />;
      case 'domain':
        return <Compass className="h-4 w-4 text-[#1A52B8] dark:text-[#6CB0FF]" />;
      case 'lesson':
        return <GraduationCap className="h-4 w-4 text-[#B45309] dark:text-[#FBBF24]" />;
      case 'glossary':
        return <BookOpen className="h-4 w-4 text-[#4338CA] dark:text-[#A5B4FC]" />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-start justify-center bg-[#0B1626]/60 px-3 pt-[8vh] pb-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={isAr ? 'البحث الذكي في الموسوعة' : 'Smart Encyclopedia Search'}
        className="flex max-h-[82vh] w-full max-w-[740px] flex-col overflow-hidden rounded-2xl border border-[#D8DFE8] bg-white shadow-2xl dark:border-[#284266] dark:bg-[#102036]"
      >
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 border-b border-[#D8DFE8] px-4 py-3 dark:border-[#284266]">
          <Search className="h-5 w-5 shrink-0 text-[#1A52B8] dark:text-[#6CB0FF]" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              isAr
                ? 'ابحث عن جهاز، قطعة، رقم، نوع عطل، سبب، طريقة إصلاح، أو مجال علمي...'
                : 'Search device, part, number, fault, cause, repair method, or domain...'
            }
            className="flex-1 bg-transparent text-sm text-[#141920] placeholder-[#566170] focus:outline-none dark:text-[#E6EEF8] dark:placeholder-[#7F98B6]"
          />
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-md text-[#566170] hover:bg-[#F2F4F7] dark:text-[#9BB0CA] dark:hover:bg-[#0D192B]"
            aria-label={isAr ? 'إغلاق البحث' : 'Close search'}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Filter Tabs */}
        <div className="thin-scroll flex items-center gap-1 overflow-x-auto border-b border-[#E6ECF2] bg-[#F6F8FB] px-3 py-1.5 dark:border-[#223957] dark:bg-[#0B1626]">
          {FILTER_LABELS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                filter === f.id
                  ? 'bg-white text-[#1A52B8] shadow-xs dark:bg-[#14253D] dark:text-[#6CB0FF]'
                  : 'text-[#566170] hover:text-[#141920] dark:text-[#9BB0CA] dark:hover:text-[#E6EEF8]'
              }`}
            >
              {isAr ? f.ar : f.en}
            </button>
          ))}
        </div>

        {/* Results */}
        <div className="thin-scroll flex-1 overflow-y-auto p-2">
          {hits.length === 0 ? (
            <div className="py-12 text-center text-sm text-[#566170] dark:text-[#9BB0CA]">
              {isAr
                ? 'لا توجد نتائج مطابقة. جرّب كلمة مثل: محرك، فرامل، حرارة، T-Con، توربين.'
                : 'No matching entries. Try: engine, brake, overheating, T-Con, or turbine.'}
            </div>
          ) : (
            <div className="divide-y divide-[#E6ECF2] dark:divide-[#223957]">
              {hits.map((h) => (
                <button
                  key={h.key}
                  type="button"
                  onClick={h.action}
                  className="flex w-full items-start gap-3 rounded-lg px-3 py-3 text-start transition-colors hover:bg-[#F2F4F7] dark:hover:bg-[#14253D]"
                >
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F6F8FB] dark:bg-[#0D192B]">
                    {renderIcon(h.kind)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="truncate text-sm font-semibold text-[#141920] dark:text-[#E6EEF8]">
                        {h.title}
                      </span>
                      <span className="font-mono text-[11px] text-[#566170] tabular-nums dark:text-[#9BB0CA]">
                        {h.meta}
                      </span>
                    </div>
                    <p className="mt-0.5 line-clamp-1 text-xs text-[#566170] dark:text-[#9BB0CA]">
                      {h.subtitle}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
