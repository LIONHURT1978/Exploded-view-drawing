import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Eye,
  Link2,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Undo2,
  Upload,
  X,
  XCircle,
} from 'lucide-react';
import { useMemo, useRef, useState, type ChangeEvent } from 'react';
import { BlueprintSvgIcon } from '@/src/components/BlueprintSvgIcon';
import { CATEGORIES } from '@/src/data/catalog';
import {
  buildExactImageSearchQuery,
  runImageAudit,
  validateImageRelevance,
} from '@/src/data/imageRegistry';
import type { Language } from '@/src/types/encyclopedia';
import type { CategoryId, ModelId, ModelSpec } from '@/src/types/exploded';
import type {
  ArticleImageOverride,
  ArticleImageRecord,
  ImageOverrideMap,
  ImageSource,
  ImageStatus,
} from '@/src/types/imageAudit';

interface ImageQualityControlPanelProps {
  lang: Language;
  models: ModelSpec[];
  imageOverrides: ImageOverrideMap;
  onUpdateImageOverride: (override: ArticleImageOverride) => void;
  onClearImageOverride: (articleId: string) => void;
  onOpenModel: (id: ModelId) => void;
}

type AuditFilter =
  | 'needs_review'
  | 'all'
  | 'verified'
  | 'unverified'
  | 'duplicate_reuse'
  | 'suspected_mismatch'
  | 'missing'
  | 'rejected';

const PAGE_SIZE = 24;
const MAX_SAFE_UPLOAD_BYTES = 1.5 * 1024 * 1024;

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function sourceLabel(source: ImageSource, isAr: boolean): string {
  switch (source) {
    case 'verified_studio_asset':
      return isAr ? 'أصل استوديو داخلي' : 'Studio Asset';
    case 'generated_illustration':
      return isAr ? 'رسم تعليمي مولّد' : 'Generated Illustration';
    case 'admin_upload':
      return isAr ? 'رفع إداري' : 'Admin Upload';
    case 'external_url':
      return isAr ? 'رابط خارجي' : 'External URL';
    default:
      return isAr ? 'لا يوجد' : 'None';
  }
}

function statusMeta(status: ImageStatus, isAr: boolean): { text: string; className: string } {
  switch (status) {
    case 'verified':
      return {
        text: isAr ? 'موثّقة' : 'Verified',
        className: 'text-[#15803D] dark:text-[#4ADE80]',
      };
    case 'unverified':
      return {
        text: isAr ? 'غير موثّقة' : 'Unverified',
        className: 'text-[#B45309] dark:text-[#F59E0B]',
      };
    case 'suspected_mismatch':
      return {
        text: isAr ? 'اشتباه عدم تطابق' : 'Suspected Mismatch',
        className: 'text-[#C94A29]',
      };
    case 'rejected':
      return {
        text: isAr ? 'مرفوضة' : 'Rejected',
        className: 'text-[#B91C1C] dark:text-[#F87171]',
      };
    default:
      return {
        text: isAr ? 'مفقودة' : 'Missing',
        className: 'text-[#566170] dark:text-[#9BB0CA]',
      };
  }
}

export function ImageQualityControlPanel({
  lang,
  models,
  imageOverrides,
  onUpdateImageOverride,
  onClearImageOverride,
  onOpenModel,
}: ImageQualityControlPanelProps) {
  const isAr = lang === 'ar';

  const [filter, setFilter] = useState<AuditFilter>('needs_review');
  const [category, setCategory] = useState<CategoryId>('all');
  const [search, setSearch] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [failedThumb, setFailedThumb] = useState<Record<string, boolean>>({});
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'warn' | 'err'; text: string } | null>(
    null
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Per-row inline URL editor state
  const [editingUrlId, setEditingUrlId] = useState<string | null>(null);
  const [urlDraft, setUrlDraft] = useState('');
  const [altDraft, setAltDraft] = useState('');

  // Preview modal state
  const [previewItem, setPreviewItem] = useState<{
    model: ModelSpec;
    record: ArticleImageRecord;
  } | null>(null);

  // Upload input tracking
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const uploadTargetRef = useRef<{ model: ModelSpec; record: ArticleImageRecord } | null>(null);

  const audit = useMemo(() => runImageAudit(models, imageOverrides), [models, imageOverrides]);

  const recordById = useMemo(() => {
    const map = new Map<string, ArticleImageRecord>();
    audit.records.forEach((r) => map.set(r.articleId, r));
    return map;
  }, [audit.records]);

  const duplicateCountByUrl = useMemo(() => {
    const map = new Map<string, number>();
    Object.entries(audit.duplicateUrlGroups).forEach(([url, ids]) => {
      map.set(url, ids.length);
    });
    return map;
  }, [audit.duplicateUrlGroups]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return models.filter((m) => {
      if (category !== 'all' && category !== 'favorites' && m.category !== category) {
        return false;
      }
      const rec = recordById.get(m.id);
      if (!rec) return false;
      const dupCount = rec.imageUrl ? duplicateCountByUrl.get(rec.imageUrl) ?? 0 : 0;

      if (filter === 'needs_review') {
        const needs =
          rec.imageStatus === 'suspected_mismatch' ||
          rec.imageStatus === 'unverified' ||
          rec.imageStatus === 'rejected' ||
          rec.imageStatus === 'missing' ||
          dupCount > 1;
        if (!needs) return false;
      } else if (filter === 'verified') {
        if (!rec.imageVerified) return false;
      } else if (filter === 'unverified') {
        if (rec.imageStatus !== 'unverified') return false;
      } else if (filter === 'duplicate_reuse') {
        if (dupCount <= 1) return false;
      } else if (filter === 'suspected_mismatch') {
        if (rec.imageStatus !== 'suspected_mismatch') return false;
      } else if (filter === 'missing') {
        if (rec.imageStatus !== 'missing' && rec.imageUrl !== null) return false;
        if (rec.imageStatus === 'rejected') return false;
      } else if (filter === 'rejected') {
        if (rec.imageStatus !== 'rejected') return false;
      }

      if (!q) return true;
      return (
        m.id.toLowerCase().includes(q) ||
        m.code.toLowerCase().includes(q) ||
        m.nameAr.toLowerCase().includes(q) ||
        m.nameEn.toLowerCase().includes(q) ||
        m.categoryAr.toLowerCase().includes(q)
      );
    });
  }, [models, category, filter, search, recordById, duplicateCountByUrl]);

  const visibleItems = useMemo(
    () => filteredItems.slice(0, visibleCount),
    [filteredItems, visibleCount]
  );

  const handleExportReport = () => {
    const payload = {
      generatedAt: audit.generatedAt,
      summary: {
        totalArticles: audit.totalArticles,
        verifiedCount: audit.verifiedCount,
        unverifiedCount: audit.unverifiedCount,
        missingCount: audit.missingCount,
        rejectedCount: audit.rejectedCount,
        suspectedMismatchCount: audit.suspectedMismatchCount,
        duplicateUrlCount: audit.duplicateUrlCount,
      },
      duplicateUrlGroups: audit.duplicateUrlGroups,
      issues: audit.issues,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `miqyas-image-audit-report-${todayIso()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setFeedback({
      type: 'ok',
      text: isAr
        ? 'تم تصدير تقرير فحص جودة الصور بصيغة JSON.'
        : 'Exported image quality audit report as JSON.',
    });
  };

  const handleCopyQuery = async (m: ModelSpec) => {
    const query = buildExactImageSearchQuery(m);
    try {
      await navigator.clipboard.writeText(query);
      setCopiedId(m.id);
      window.setTimeout(() => setCopiedId((prev) => (prev === m.id ? null : prev)), 1800);
    } catch {
      setFeedback({
        type: 'warn',
        text: isAr ? `عبارة البحث الدقيقة: ${query}` : `Exact search query: ${query}`,
      });
    }
  };

  const handleTriggerUpload = (model: ModelSpec, record: ArticleImageRecord) => {
    uploadTargetRef.current = { model, record };
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const target = uploadTargetRef.current;
    e.target.value = '';
    if (!file || !target) return;

    if (!file.type.startsWith('image/')) {
      setFeedback({
        type: 'err',
        text: isAr ? 'يرجى اختيار ملف صورة صالح فقط.' : 'Please select a valid image file.',
      });
      return;
    }

    const oversized = file.size > MAX_SAFE_UPLOAD_BYTES;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result);
      const { model, record } = target;
      const override: ArticleImageOverride = {
        articleId: model.id,
        imageUrl: dataUrl,
        imageType: 'exploded_diagram',
        imageSource: 'admin_upload',
        imageStatus: 'unverified',
        imageVerified: false,
        imageAlt: `${model.nameAr} — صورة مرفوعة للمراجعة`,
        lastVerifiedAt: null,
        note: isAr
          ? 'صورة مرفوعة يدوياً — بانتظار المعاينة والاعتماد الصريح'
          : 'Manually uploaded image — pending review & explicit verification',
        previousUrl: record.imageUrl ?? record.previousUrl ?? null,
        previousSource: record.imageSource !== 'none' ? record.imageSource : record.previousSource,
        updatedAt: todayIso(),
      };
      onUpdateImageOverride(override);
      setFailedThumb((prev) => {
        const next = { ...prev };
        delete next[model.id];
        return next;
      });
      setPreviewItem({ model, record: { ...record, ...override, matchKind: 'admin' } });
      setFeedback({
        type: oversized ? 'warn' : 'ok',
        text: oversized
          ? isAr
            ? `تم رفع صورة «${model.nameAr}» (${(file.size / 1024 / 1024).toFixed(2)} MB) بحجم كبير وقد يتجاوز سعة التخزين المحلي. اضغط «اعتماد وتوثيق» بعد المعاينة.`
            : `Uploaded "${model.nameEn}" (${(file.size / 1024 / 1024).toFixed(2)} MB) — large file may hit browser storage limits. Preview and verify explicitly.`
          : isAr
            ? `تم رفع صورة جديدة لـ «${model.nameAr}». راجعها في المعاينة ثم اضغط «اعتماد وتوثيق».`
            : `Uploaded replacement image for "${model.nameEn}". Review in preview, then click Verify.`,
      });
    };
    reader.readAsDataURL(file);
  };

  const handleOpenUrlEditor = (model: ModelSpec, record: ArticleImageRecord) => {
    setEditingUrlId(model.id);
    setUrlDraft(record.imageUrl ?? '');
    setAltDraft(record.imageAlt || `${model.nameAr} — رسم تفكيكي هندسي`);
  };

  const handleSaveExternalUrl = (model: ModelSpec, record: ArticleImageRecord) => {
    const trimmed = urlDraft.trim();
    const relevance = validateImageRelevance(model, trimmed);
    if (!trimmed) {
      setFeedback({
        type: 'err',
        text: isAr ? 'يرجى إدخال رابط صورة صالح.' : 'Please enter a valid image URL.',
      });
      return;
    }

    const override: ArticleImageOverride = {
      articleId: model.id,
      imageUrl: trimmed,
      imageType: 'exploded_diagram',
      imageSource: 'external_url',
      imageStatus: relevance.valid ? 'unverified' : 'suspected_mismatch',
      imageVerified: false,
      imageAlt: altDraft.trim() || `${model.nameAr} — رسم تفكيكي هندسي`,
      lastVerifiedAt: null,
      note: relevance.valid
        ? isAr
          ? 'تم تعيين الرابط — بانتظار المعاينة والاعتماد'
          : 'URL assigned — pending preview & verification'
        : isAr
          ? relevance.warningAr
          : relevance.warningEn,
      previousUrl: record.imageUrl ?? record.previousUrl ?? null,
      previousSource: record.imageSource !== 'none' ? record.imageSource : record.previousSource,
      updatedAt: todayIso(),
    };

    onUpdateImageOverride(override);
    setFailedThumb((prev) => {
      const next = { ...prev };
      delete next[model.id];
      return next;
    });
    setEditingUrlId(null);
    setFeedback({
      type: relevance.valid ? 'ok' : 'warn',
      text: relevance.valid
        ? isAr
          ? `تم ربط الصورة الجديدة بـ «${model.nameAr}». لم تُوثَّق تلقائياً — يرجى المعاينة والاعتماد.`
          : `Linked new URL to "${model.nameEn}". Not auto-verified — please review and approve.`
        : isAr
          ? relevance.warningAr || 'اشتباه عدم تطابق في الصورة.'
          : relevance.warningEn || 'Potential mismatch detected.',
    });
  };

  const handleApproveVerify = (model: ModelSpec, record: ArticleImageRecord) => {
    if (!record.imageUrl) {
      setFeedback({
        type: 'err',
        text: isAr ? 'لا توجد صورة لتوثيقها.' : 'No image available to verify.',
      });
      return;
    }
    const relevance = validateImageRelevance(model, record.imageUrl);
    if (!relevance.valid) {
      setFeedback({
        type: 'err',
        text: isAr
          ? relevance.warningAr || 'تعذّر الاعتماد بسبب عدم تطابق الموضوع.'
          : relevance.warningEn || 'Cannot verify due to subject mismatch.',
      });
      return;
    }
    const override: ArticleImageOverride = {
      articleId: model.id,
      imageUrl: record.imageUrl,
      imageType: record.imageType === 'schematic_placeholder' ? 'exploded_diagram' : record.imageType,
      imageSource: record.imageSource === 'none' ? 'external_url' : record.imageSource,
      imageStatus: 'verified',
      imageVerified: true,
      imageAlt: record.imageAlt || `${model.nameAr} — رسم تفكيكي هندسي`,
      lastVerifiedAt: todayIso(),
      note: isAr ? 'موثّقة يدوياً من لوحة مراقبة الجودة' : 'Explicitly verified in Image Quality Control',
      previousUrl: record.previousUrl ?? null,
      previousSource: record.previousSource,
      updatedAt: todayIso(),
    };
    onUpdateImageOverride(override);
    setFeedback({
      type: 'ok',
      text: isAr
        ? `تم اعتماد وتوثيق صورة «${model.nameAr}» (${model.code}).`
        : `Approved and verified image for "${model.nameEn}" (${model.code}).`,
    });
  };

  const handleReject = (model: ModelSpec, record: ArticleImageRecord) => {
    const existingOverride = imageOverrides[model.id];
    const prevUrl = record.imageUrl ?? existingOverride?.previousUrl ?? record.previousUrl ?? null;
    const prevSrc =
      record.imageSource !== 'none'
        ? record.imageSource
        : existingOverride?.previousSource ?? record.previousSource;
    onUpdateImageOverride({
      articleId: model.id,
      imageUrl: null,
      imageType: 'schematic_placeholder',
      imageSource: 'none',
      imageStatus: 'rejected',
      imageVerified: false,
      imageAlt: record.imageAlt || `${model.nameAr} — رسم تفكيكي هندسي`,
      lastVerifiedAt: null,
      note: isAr ? 'رُفضت الصورة لعدم مطابقتها للموضوع' : 'Image rejected due to mismatch',
      previousUrl: prevUrl,
      previousSource: prevSrc,
      updatedAt: todayIso(),
    });
    setFeedback({
      type: 'warn',
      text: isAr
        ? `تم رفض صورة «${model.nameAr}» وإخفاؤها عن العرض العام.`
        : `Rejected image for "${model.nameEn}" and replaced with neutral placeholder.`,
    });
  };

  const handleDeleteImage = (model: ModelSpec, record: ArticleImageRecord) => {
    const existingOverride = imageOverrides[model.id];
    const prevUrl = record.imageUrl ?? existingOverride?.previousUrl ?? record.previousUrl ?? null;
    const prevSrc =
      record.imageSource !== 'none'
        ? record.imageSource
        : existingOverride?.previousSource ?? record.previousSource;
    onUpdateImageOverride({
      articleId: model.id,
      imageUrl: null,
      imageType: 'schematic_placeholder',
      imageSource: 'none',
      imageStatus: 'missing',
      imageVerified: false,
      imageAlt: record.imageAlt || `${model.nameAr} — رسم تفكيكي هندسي`,
      lastVerifiedAt: null,
      note: isAr ? 'حُذفت الصورة بانتظار رفع بديل مطابق' : 'Image removed pending accurate replacement',
      previousUrl: prevUrl,
      previousSource: prevSrc,
      updatedAt: todayIso(),
    });
    setFeedback({
      type: 'ok',
      text: isAr
        ? `تم حذف صورة «${model.nameAr}». يمكنك استعادتها أو رفع صورة جديدة.`
        : `Deleted image for "${model.nameEn}". You can restore it or upload a replacement.`,
    });
  };

  const handleRestorePrevious = (model: ModelSpec, record: ArticleImageRecord) => {
    const prevUrl = imageOverrides[model.id]?.previousUrl ?? record.previousUrl;
    const prevSource = imageOverrides[model.id]?.previousSource ?? record.previousSource ?? 'verified_studio_asset';
    if (!prevUrl) return;
    const relevance = validateImageRelevance(model, prevUrl);
    onUpdateImageOverride({
      articleId: model.id,
      imageUrl: prevUrl,
      imageType: 'exploded_diagram',
      imageSource: prevSource,
      imageStatus: relevance.valid ? 'unverified' : 'suspected_mismatch',
      imageVerified: false,
      imageAlt: record.imageAlt || `${model.nameAr} — رسم تفكيكي هندسي`,
      lastVerifiedAt: null,
      note: isAr ? 'استُعيدت الصورة السابقة للمراجعة' : 'Restored previous image for review',
      previousUrl: record.imageUrl,
      previousSource: record.imageSource !== 'none' ? record.imageSource : undefined,
      updatedAt: todayIso(),
    });
    setFailedThumb((prev) => {
      const next = { ...prev };
      delete next[model.id];
      return next;
    });
    setFeedback({
      type: 'ok',
      text: isAr
        ? `تمت استعادة الصورة السابقة لـ «${model.nameAr}» كغير موثّقة للمراجعة.`
        : `Restored previous image for "${model.nameEn}" as unverified for review.`,
    });
  };

  const statusFilters: { id: AuditFilter; ar: string; en: string; count: number }[] = [
    { id: 'needs_review', ar: 'تحتاج مراجعة', en: 'Needs Review', count: audit.issues.length },
    { id: 'all', ar: 'الكل', en: 'All', count: audit.totalArticles },
    { id: 'verified', ar: 'موثّقة', en: 'Verified', count: audit.verifiedCount },
    { id: 'unverified', ar: 'غير موثّقة', en: 'Unverified', count: audit.unverifiedCount },
    { id: 'suspected_mismatch', ar: 'اشتباه عدم تطابق', en: 'Suspected Mismatch', count: audit.suspectedMismatchCount },
    { id: 'duplicate_reuse', ar: 'روابط مكررة', en: 'Duplicate URLs', count: Object.values(audit.duplicateUrlGroups).reduce((a, ids) => a + ids.length, 0) },
    { id: 'missing', ar: 'مفقودة', en: 'Missing', count: audit.missingCount },
    { id: 'rejected', ar: 'مرفوضة', en: 'Rejected', count: audit.rejectedCount },
  ];

  const filterSelectCategories = CATEGORIES.filter((c) => c.id !== 'favorites');

  return (
    <section className="space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Section Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#1A52B8] dark:text-[#6CB0FF]">
            IMAGE QUALITY CONTROL
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#141920] dark:text-[#E6EEF8]">
            {isAr ? 'مراقبة جودة الصور وتدقيق المطابقة' : 'Image Quality Control & Matching Audit'}
          </h2>
          <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-[#566170] dark:text-[#9BB0CA]">
            {isAr
              ? 'فحص تلقائي لجميع المقالات والمجسمات حسب معرّف كل مقال (articleId). لا تُوثَّق أي صورة تلقائياً لمجرد تحميلها، ولا تُعرض صور غير مطابقة كبدائل مؤقتة.'
              : 'Automatic audit across all articles keyed strictly by stable articleId. Images are never auto-verified merely because they load, and unrelated photos are never substituted.'}
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportReport}
          className="flex items-center gap-2 rounded-lg bg-[#141920] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#1A52B8] dark:bg-[#4C8BF5] dark:text-[#0D192B] whitespace-nowrap shrink-0"
        >
          <Download className="h-3.5 w-3.5" />
          <span>{isAr ? 'تصدير تقرير التدقيق JSON' : 'Export Audit Report'}</span>
        </button>
      </div>

      {/* 6 Summary Metric Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { labelAr: 'إجمالي المقالات', labelEn: 'Total Articles', value: audit.totalArticles, tone: 'text-[#141920] dark:text-[#E6EEF8]' },
          { labelAr: 'صور موثّقة', labelEn: 'Verified', value: audit.verifiedCount, tone: 'text-[#15803D] dark:text-[#4ADE80]' },
          { labelAr: 'صور غير موثّقة', labelEn: 'Unverified', value: audit.unverifiedCount, tone: 'text-[#B45309] dark:text-[#F59E0B]' },
          { labelAr: 'صور مفقودة', labelEn: 'Missing', value: audit.missingCount, tone: 'text-[#566170] dark:text-[#9BB0CA]' },
          { labelAr: 'اشتباه عدم تطابق', labelEn: 'Suspected Mismatches', value: audit.suspectedMismatchCount, tone: 'text-[#C94A29]' },
          { labelAr: 'روابط صور مكررة', labelEn: 'Duplicate Image URLs', value: audit.duplicateUrlCount, tone: 'text-[#1A52B8] dark:text-[#6CB0FF]' },
        ].map((stat) => (
          <div
            key={stat.labelEn}
            className="rounded-xl border border-[#D8DFE8] bg-white p-4 dark:border-[#284266] dark:bg-[#14253D]"
          >
            <p className="text-[11px] font-medium text-[#566170] dark:text-[#9BB0CA]">
              {isAr ? stat.labelAr : stat.labelEn}
            </p>
            <p className={`mt-1.5 font-mono text-2xl font-bold tabular-nums ${stat.tone}`}>
              {stat.value.toLocaleString('en-US')}
            </p>
          </div>
        ))}
      </div>

      {/* Inline Feedback Banner */}
      {feedback && (
        <div
          className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-medium ${
            feedback.type === 'ok'
              ? 'border-[#15803D]/40 bg-[#15803D]/10 text-[#15803D] dark:text-[#4ADE80]'
              : feedback.type === 'warn'
                ? 'border-[#B45309]/40 bg-[#B45309]/10 text-[#B45309] dark:text-[#F59E0B]'
                : 'border-[#C94A29]/40 bg-[#C94A29]/10 text-[#C94A29]'
          }`}
        >
          <span>{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="shrink-0 opacity-70 hover:opacity-100"
            aria-label={isAr ? 'إغلاق التنبيه' : 'Dismiss'}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Search + Category + Status Filter Controls */}
      <div className="space-y-3 rounded-xl border border-[#D8DFE8] bg-white p-4 dark:border-[#284266] dark:bg-[#14253D]">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-[#566170] dark:text-[#9BB0CA]" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder={
                isAr
                  ? 'ابحث بالاسم أو الرمز (مثل AP-001 أو ثلاجة أو MC-025)...'
                  : 'Search by title, code, or articleId (e.g. AP-001, refrigerator)...'
              }
              className="w-full rounded-lg border border-[#D8DFE8] bg-[#F6F8FB] py-2 ps-9 pe-3 text-sm text-[#141920] placeholder-[#566170] focus:border-[#1A52B8] focus:outline-none dark:border-[#284266] dark:bg-[#0D192B] dark:text-[#E6EEF8] dark:placeholder-[#7F98B6]"
            />
          </div>

          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value as CategoryId);
              setVisibleCount(PAGE_SIZE);
            }}
            className="rounded-lg border border-[#D8DFE8] bg-[#F6F8FB] px-3 py-2 text-sm text-[#141920] focus:border-[#1A52B8] focus:outline-none dark:border-[#284266] dark:bg-[#0D192B] dark:text-[#E6EEF8]"
          >
            {filterSelectCategories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {isAr
                  ? cat.labelAr
                  : cat.id === 'all'
                    ? 'All Categories'
                    : cat.id.replace(/_/g, ' ').replace(/\b\w/g, (ch) => ch.toUpperCase())}
              </option>
            ))}
          </select>
        </div>

        <div className="thin-scroll flex items-center gap-1 overflow-x-auto pb-1">
          {statusFilters.map((sf) => {
            const active = filter === sf.id;
            return (
              <button
                key={sf.id}
                type="button"
                onClick={() => {
                  setFilter(sf.id);
                  setVisibleCount(PAGE_SIZE);
                }}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#141920] text-white dark:bg-[#4C8BF5] dark:text-[#0D192B]'
                    : 'text-[#566170] hover:bg-[#F2F4F7] hover:text-[#141920] dark:text-[#9BB0CA] dark:hover:bg-[#0D192B] dark:hover:text-[#E6EEF8]'
                }`}
              >
                {isAr ? sf.ar : sf.en}{' '}
                <span className="font-mono tabular-nums opacity-75">({sf.count})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs text-[#566170] dark:text-[#9BB0CA]">
        <span className="tabular-nums">
          {isAr ? (
            <>
              عرض <strong className="text-[#141920] dark:text-[#E6EEF8]">{visibleItems.length}</strong> من أصل{' '}
              <strong className="text-[#141920] dark:text-[#E6EEF8]">{filteredItems.length}</strong> سجل
            </>
          ) : (
            <>
              Showing <strong className="text-[#141920] dark:text-[#E6EEF8]">{visibleItems.length}</strong> of{' '}
              <strong className="text-[#141920] dark:text-[#E6EEF8]">{filteredItems.length}</strong> records
            </>
          )}
        </span>
      </div>

      {/* Records List */}
      {filteredItems.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#D8DFE8] py-14 text-center text-sm text-[#566170] dark:border-[#284266] dark:text-[#9BB0CA]">
          {isAr ? 'لا توجد سجلات مطابقة لعوامل التصفية الحالية.' : 'No records match the current filters.'}
        </div>
      ) : (
        <div className="space-y-3">
          {visibleItems.map((m) => {
            const rec = recordById.get(m.id)!;
            const sMeta = statusMeta(rec.imageStatus, isAr);
            const dupCount = rec.imageUrl ? duplicateCountByUrl.get(rec.imageUrl) ?? 0 : 0;
            const hasOverride = Boolean(imageOverrides[m.id]);
            const canRestore = Boolean(imageOverrides[m.id]?.previousUrl ?? rec.previousUrl);
            const showThumb = Boolean(rec.imageUrl) && !failedThumb[m.id];
            const isEditingUrl = editingUrlId === m.id;
            const draftRelevance = isEditingUrl ? validateImageRelevance(m, urlDraft) : { valid: true };
            const searchQuery = buildExactImageSearchQuery(m);

            return (
              <article
                key={m.id}
                className="rounded-xl border border-[#D8DFE8] bg-white p-4 dark:border-[#284266] dark:bg-[#14253D]"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
                  {/* Thumbnail or Honest Neutral Placeholder */}
                  <button
                    type="button"
                    onClick={() => setPreviewItem({ model: m, record: rec })}
                    className={`relative flex aspect-[4/3] w-full shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#D8DFE8] dark:border-[#284266] lg:w-44 ${
                      showThumb ? 'bg-[#F2F4F7] dark:bg-[#E8EDF3]' : 'bg-[#EEF3F8] p-3 dark:bg-[#0E1C30]'
                    }`}
                    title={isAr ? 'معاينة الصورة' : 'Preview image'}
                  >
                    {showThumb && rec.imageUrl ? (
                      <img
                        src={rec.imageUrl}
                        alt={rec.imageAlt}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        onError={() => setFailedThumb((prev) => ({ ...prev, [m.id]: true }))}
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center gap-1 text-center">
                        <BlueprintSvgIcon
                          id={m.id}
                          archetype={m.parametric?.archetype}
                          primaryColor={m.parametric?.primaryColor}
                          accentColor={m.parametric?.accentColor}
                          className="h-16 w-full"
                        />
                        <span className="text-[10px] font-medium text-[#566170] dark:text-[#9BB0CA]">
                          {isAr ? 'لا توجد صورة' : 'No image'}
                        </span>
                      </div>
                    )}
                  </button>

                  {/* Article Identity & Metadata */}
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#566170] dark:text-[#9BB0CA]">
                      <span className="font-mono font-semibold text-[#1A52B8] tabular-nums dark:text-[#6CB0FF]">
                        {m.code}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono text-[11px]" dir="ltr">
                        {m.id}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{m.categoryAr}</span>
                      <span aria-hidden="true">·</span>
                      <span className={`font-semibold ${sMeta.className}`}>{sMeta.text}</span>
                      <span aria-hidden="true">·</span>
                      <span>{sourceLabel(rec.imageSource, isAr)}</span>
                      {rec.lastVerifiedAt && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums" dir="ltr">
                            {rec.lastVerifiedAt}
                          </span>
                        </>
                      )}
                    </div>

                    <div>
                      <h3 className="text-base font-bold text-[#141920] dark:text-[#E6EEF8]">
                        {m.nameAr}
                      </h3>
                      <p className="text-xs text-[#566170] dark:text-[#9BB0CA]" dir="ltr">
                        {m.nameEn}
                      </p>
                    </div>

                    {/* Honest Warnings */}
                    {rec.imageUrl && !rec.imageVerified && (
                      <div className="flex items-start gap-2 rounded-lg border border-[#B45309]/30 bg-[#B45309]/5 px-3 py-2 text-xs text-[#92400E] dark:border-[#F59E0B]/30 dark:bg-[#F59E0B]/10 dark:text-[#FCD34D]">
                        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        <span>
                          {rec.imageStatus === 'suspected_mismatch'
                            ? rec.note ||
                              (isAr
                                ? 'تحذير: اشتباه عدم تطابق بين الصورة وموضوع المقال.'
                                : 'Warning: suspected mismatch between image and article subject.')
                            : isAr
                              ? 'تحذير: هذه الصورة غير موثّقة بعد — لا تعتمدها قبل التحقق البصري من تطابقها.'
                              : 'Warning: this image has not been verified yet — inspect visually before approving.'}
                        </span>
                      </div>
                    )}

                    {dupCount > 1 && (
                      <div className="flex items-center gap-2 text-xs text-[#1A52B8] dark:text-[#6CB0FF]">
                        <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                        <span className="tabular-nums">
                          {isAr
                            ? `تنبيه تكرار: نفس رابط الصورة مستخدم في ${dupCount} مقالات/إصدارات.`
                            : `Duplicate alert: this image URL is reused across ${dupCount} articles/variants.`}
                        </span>
                      </div>
                    )}

                    {!rec.imageUrl && rec.note && (
                      <p className="text-xs text-[#566170] dark:text-[#9BB0CA]">{rec.note}</p>
                    )}

                    {/* Action Bar */}
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() => setPreviewItem({ model: m, record: rec })}
                        className="flex items-center gap-1 rounded-md border border-[#D8DFE8] bg-[#F6F8FB] px-2.5 py-1.5 text-xs font-medium text-[#141920] hover:border-[#1A52B8] dark:border-[#284266] dark:bg-[#0D192B] dark:text-[#E6EEF8]"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>{isAr ? 'معاينة' : 'Preview'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleTriggerUpload(m, rec)}
                        className="flex items-center gap-1 rounded-md border border-[#D8DFE8] bg-[#F6F8FB] px-2.5 py-1.5 text-xs font-medium text-[#141920] hover:border-[#1A52B8] dark:border-[#284266] dark:bg-[#0D192B] dark:text-[#E6EEF8]"
                      >
                        <Upload className="h-3.5 w-3.5" />
                        <span>{isAr ? 'رفع صورة' : 'Upload'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => (isEditingUrl ? setEditingUrlId(null) : handleOpenUrlEditor(m, rec))}
                        className="flex items-center gap-1 rounded-md border border-[#D8DFE8] bg-[#F6F8FB] px-2.5 py-1.5 text-xs font-medium text-[#141920] hover:border-[#1A52B8] dark:border-[#284266] dark:bg-[#0D192B] dark:text-[#E6EEF8]"
                      >
                        <Link2 className="h-3.5 w-3.5" />
                        <span>{isAr ? 'تعيين رابط' : 'Set URL'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleCopyQuery(m)}
                        title={searchQuery}
                        className="flex items-center gap-1 rounded-md border border-[#D8DFE8] bg-[#F6F8FB] px-2.5 py-1.5 text-xs font-medium text-[#141920] hover:border-[#1A52B8] dark:border-[#284266] dark:bg-[#0D192B] dark:text-[#E6EEF8]"
                      >
                        {copiedId === m.id ? (
                          <Check className="h-3.5 w-3.5 text-[#15803D]" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        <span>{copiedId === m.id ? (isAr ? 'نُسخ البحث' : 'Copied') : isAr ? 'نسخ عبارة البحث' : 'Copy Query'}</span>
                      </button>

                      {rec.imageUrl && !rec.imageVerified && (
                        <button
                          type="button"
                          onClick={() => handleApproveVerify(m, rec)}
                          className="flex items-center gap-1 rounded-md border border-[#15803D]/50 bg-[#15803D]/10 px-2.5 py-1.5 text-xs font-semibold text-[#15803D] hover:bg-[#15803D]/20 dark:text-[#4ADE80]"
                        >
                          <ShieldCheck className="h-3.5 w-3.5" />
                          <span>{isAr ? 'اعتماد وتوثيق' : 'Verify'}</span>
                        </button>
                      )}

                      {rec.imageUrl && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleReject(m, rec)}
                            className="flex items-center gap-1 rounded-md border border-[#C94A29]/40 bg-[#C94A29]/5 px-2.5 py-1.5 text-xs font-medium text-[#C94A29] hover:bg-[#C94A29]/15"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            <span>{isAr ? 'رفض' : 'Reject'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteImage(m, rec)}
                            className="flex items-center gap-1 rounded-md border border-[#D8DFE8] bg-[#F6F8FB] px-2.5 py-1.5 text-xs font-medium text-[#566170] hover:border-[#C94A29] hover:text-[#C94A29] dark:border-[#284266] dark:bg-[#0D192B] dark:text-[#9BB0CA]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>{isAr ? 'حذف' : 'Delete'}</span>
                          </button>
                        </>
                      )}

                      {canRestore && (
                        <button
                          type="button"
                          onClick={() => handleRestorePrevious(m, rec)}
                          className="flex items-center gap-1 rounded-md border border-[#1A52B8]/40 bg-[#1A52B8]/5 px-2.5 py-1.5 text-xs font-medium text-[#1A52B8] hover:bg-[#1A52B8]/15 dark:text-[#6CB0FF]"
                        >
                          <Undo2 className="h-3.5 w-3.5" />
                          <span>{isAr ? 'استعادة السابقة' : 'Restore Previous'}</span>
                        </button>
                      )}

                      {hasOverride && (
                        <button
                          type="button"
                          onClick={() => {
                            onClearImageOverride(m.id);
                            setFeedback({
                              type: 'ok',
                              text: isAr
                                ? `تمت إعادة «${m.nameAr}» إلى الحالة الافتراضية.`
                                : `Reset "${m.nameEn}" to default image state.`,
                            });
                          }}
                          className="flex items-center gap-1 rounded-md border border-[#D8DFE8] bg-[#F6F8FB] px-2.5 py-1.5 text-xs font-medium text-[#566170] hover:text-[#141920] dark:border-[#284266] dark:bg-[#0D192B] dark:text-[#9BB0CA]"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          <span>{isAr ? 'إعادة للأصل' : 'Reset Default'}</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => onOpenModel(m.id)}
                        className="flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium text-[#1A52B8] hover:underline dark:text-[#6CB0FF]"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>{isAr ? 'فتح' : 'Open'}</span>
                      </button>
                    </div>

                    {/* Inline External URL Editor */}
                    {isEditingUrl && (
                      <div className="mt-3 space-y-2.5 rounded-lg border border-[#1A52B8]/35 bg-[#F6F8FB] p-3.5 dark:border-[#4C8BF5]/40 dark:bg-[#0D192B]">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-[#141920] dark:text-[#E6EEF8]">
                            {isAr ? 'استعلام البحث الفني الدقيق:' : 'Exact Technical Search Query:'}
                          </span>
                          <code
                            dir="ltr"
                            className="rounded border border-[#D8DFE8] bg-white px-2 py-0.5 font-mono text-[11px] text-[#1A52B8] dark:border-[#284266] dark:bg-[#14253D] dark:text-[#6CB0FF]"
                          >
                            {searchQuery}
                          </code>
                        </div>

                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          <input
                            type="url"
                            dir="ltr"
                            value={urlDraft}
                            onChange={(e) => setUrlDraft(e.target.value)}
                            placeholder="https://example.com/exact-exploded-diagram.jpg"
                            className="rounded-md border border-[#D8DFE8] bg-white px-3 py-2 text-xs text-[#141920] focus:border-[#1A52B8] focus:outline-none dark:border-[#284266] dark:bg-[#14253D] dark:text-[#E6EEF8]"
                          />
                          <input
                            type="text"
                            value={altDraft}
                            onChange={(e) => setAltDraft(e.target.value)}
                            placeholder={isAr ? 'وصف بديل للصورة (alt)' : 'Image alt description'}
                            className="rounded-md border border-[#D8DFE8] bg-white px-3 py-2 text-xs text-[#141920] focus:border-[#1A52B8] focus:outline-none dark:border-[#284266] dark:bg-[#14253D] dark:text-[#E6EEF8]"
                          />
                        </div>

                        {urlDraft.trim() && !draftRelevance.valid && (
                          <p className="flex items-start gap-1.5 text-xs font-medium text-[#C94A29]">
                            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                            <span>{isAr ? draftRelevance.warningAr : draftRelevance.warningEn}</span>
                          </p>
                        )}

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleSaveExternalUrl(m, rec)}
                            className="rounded-md bg-[#1A52B8] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#143F8F] dark:bg-[#4C8BF5] dark:text-[#0D192B]"
                          >
                            {isAr ? 'حفظ الرابط (للمراجعة)' : 'Save URL (Unverified)'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingUrlId(null)}
                            className="rounded-md border border-[#D8DFE8] bg-white px-3 py-1.5 text-xs font-medium text-[#566170] hover:text-[#141920] dark:border-[#284266] dark:bg-[#14253D] dark:text-[#9BB0CA]"
                          >
                            {isAr ? 'إلغاء' : 'Cancel'}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Load More Pagination */}
      {visibleCount < filteredItems.length && (
        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={() => setVisibleCount((c) => Math.min(c + PAGE_SIZE, filteredItems.length))}
            className="rounded-lg bg-[#141920] px-6 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#1A52B8] dark:bg-[#4C8BF5] dark:text-[#0D192B]"
          >
            {isAr
              ? `عرض المزيد (${Math.min(PAGE_SIZE, filteredItems.length - visibleCount)} سجل إضافي)`
              : `Load More (${Math.min(PAGE_SIZE, filteredItems.length - visibleCount)} more)`}
          </button>
        </div>
      )}

      {/* Preview & Relevance Modal */}
      {previewItem && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-[#0B1626]/70 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPreviewItem(null);
          }}
        >
          <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#D8DFE8] bg-white shadow-2xl dark:border-[#284266] dark:bg-[#102036]">
            <div className="flex items-start justify-between gap-4 border-b border-[#D8DFE8] px-5 py-4 dark:border-[#284266]">
              <div>
                <p className="font-mono text-xs text-[#1A52B8] dark:text-[#6CB0FF]">
                  {previewItem.model.code} · {previewItem.model.id}
                </p>
                <h3 className="mt-0.5 text-lg font-bold text-[#141920] dark:text-[#E6EEF8]">
                  {isAr ? previewItem.model.nameAr : previewItem.model.nameEn}
                </h3>
                <p className="text-xs text-[#566170] dark:text-[#9BB0CA]" dir={isAr ? 'ltr' : 'rtl'}>
                  {isAr ? previewItem.model.nameEn : previewItem.model.nameAr}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#D8DFE8] text-[#566170] hover:text-[#141920] dark:border-[#284266] dark:text-[#9BB0CA]"
                aria-label={isAr ? 'إغلاق' : 'Close'}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="thin-scroll flex-1 space-y-4 overflow-y-auto p-5">
              <div className="flex min-h-[260px] items-center justify-center overflow-hidden rounded-xl border border-[#D8DFE8] bg-[#F2F4F7] p-4 dark:border-[#284266] dark:bg-[#0D192B]">
                {previewItem.record.imageUrl ? (
                  <img
                    src={previewItem.record.imageUrl}
                    alt={previewItem.record.imageAlt}
                    referrerPolicy="no-referrer"
                    className="max-h-[420px] w-auto rounded-lg object-contain"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-2 text-center">
                    <BlueprintSvgIcon
                      id={previewItem.model.id}
                      archetype={previewItem.model.parametric?.archetype}
                      primaryColor={previewItem.model.parametric?.primaryColor}
                      accentColor={previewItem.model.parametric?.accentColor}
                      className="h-40 w-64"
                    />
                    <p className="text-sm font-semibold text-[#141920] dark:text-[#E6EEF8]">
                      {isAr ? previewItem.model.nameAr : previewItem.model.nameEn}
                    </p>
                    <p className="text-xs text-[#566170] dark:text-[#9BB0CA]">
                      {isAr
                        ? 'الرسم التفكيكي غير متوفر بعد.'
                        : 'Technical illustration not yet available.'}
                    </p>
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-[#D8DFE8] bg-[#F6F8FB] p-4 text-xs dark:border-[#284266] dark:bg-[#0D192B]">
                <p className="leading-relaxed text-[#36404D] dark:text-[#C9D8EB]">
                  {previewItem.model.summaryAr}
                </p>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#E6ECF2] pt-3 dark:border-[#223957]">
                  <span className="font-mono text-[11px] text-[#566170] dark:text-[#9BB0CA]" dir="ltr">
                    {buildExactImageSearchQuery(previewItem.model)}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyQuery(previewItem.model)}
                    className="inline-flex items-center gap-1 font-semibold text-[#1A52B8] hover:underline dark:text-[#6CB0FF]"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span>{isAr ? 'نسخ عبارة البحث الدقيقة' : 'Copy Exact Query'}</span>
                  </button>
                </div>
              </div>

              {(() => {
                const rec = recordById.get(previewItem.model.id) ?? previewItem.record;
                const check = validateImageRelevance(previewItem.model, rec.imageUrl);
                return (
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs font-medium">
                      {check.valid ? (
                        <>
                          <CheckCircle2 className="h-4 w-4 text-[#15803D] dark:text-[#4ADE80]" />
                          <span className="text-[#15803D] dark:text-[#4ADE80]">
                            {isAr
                              ? 'لا يوجد تعارض آلي مع الأصول المعروفة — تأكد بصرياً قبل التوثيق.'
                              : 'No automated conflict detected — confirm visually before verifying.'}
                          </span>
                        </>
                      ) : (
                        <>
                          <AlertTriangle className="h-4 w-4 text-[#C94A29]" />
                          <span className="text-[#C94A29]">
                            {isAr ? check.warningAr : check.warningEn}
                          </span>
                        </>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {rec.imageUrl && check.valid && !rec.imageVerified && (
                        <button
                          type="button"
                          onClick={() => {
                            handleApproveVerify(previewItem.model, rec);
                            setPreviewItem(null);
                          }}
                          className="rounded-lg bg-[#15803D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#166534]"
                        >
                          {isAr ? 'اعتماد وتوثيق الآن' : 'Approve & Verify'}
                        </button>
                      )}
                      {rec.imageUrl && (
                        <button
                          type="button"
                          onClick={() => {
                            handleReject(previewItem.model, rec);
                            setPreviewItem(null);
                          }}
                          className="rounded-lg border border-[#C94A29] px-4 py-2 text-xs font-semibold text-[#C94A29] hover:bg-[#C94A29]/10"
                        >
                          {isAr ? 'رفض الصورة' : 'Reject Image'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
