import {
  ArrowLeft,
  ArrowRight,
  Box,
  Download,
  Image as ImageIcon,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import { useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { ImageQualityControlPanel } from '@/src/components/ImageQualityControlPanel';
import { runImageAudit } from '@/src/data/imageRegistry';
import {
  deleteAssetBlob,
  parseExternalCadFile,
  saveAssetBlob,
} from '@/src/scene/assetLoader';
import { createBuildContext } from '@/src/scene/builders/helpers';
import type {
  CustomModelPayload,
  CustomPartInput,
  Language,
} from '@/src/types/encyclopedia';
import type { CategoryId, ModelId, ModelSpec } from '@/src/types/exploded';
import type { ArticleImageOverride, ImageOverrideMap } from '@/src/types/imageAudit';

interface ContentManagerProps {
  lang: Language;
  allModels: ModelSpec[];
  customModels: CustomModelPayload[];
  imageOverrides: ImageOverrideMap;
  onUpdateImageOverride: (override: ArticleImageOverride) => void;
  onClearImageOverride: (articleId: string) => void;
  onAddModel: (payload: CustomModelPayload) => void;
  onDeleteModel: (id: string) => void;
  onImportModels: (items: CustomModelPayload[]) => void;
  onOpenModel: (id: ModelId) => void;
}

const DOMAIN_OPTIONS: { id: Exclude<CategoryId, 'all' | 'favorites'>; ar: string; en: string }[] = [
  { id: 'land', ar: 'السيارات والمركبات', en: 'Automotive' },
  { id: 'aviation', ar: 'الطيران والفضاء', en: 'Aviation' },
  { id: 'marine_rail', ar: 'السفن والقطارات', en: 'Marine & Rail' },
  { id: 'electronics', ar: 'الإلكترونيات', en: 'Electronics' },
  { id: 'appliances', ar: 'الأجهزة المنزلية', en: 'Home Appliances' },
  { id: 'energy', ar: 'الطاقة والمحركات', en: 'Energy & Engines' },
  { id: 'machinery', ar: 'الروبوتات والميكاترونيك', en: 'Robotics & Machinery' },
  { id: 'optics_music', ar: 'الطب والبصريات', en: 'Medical & Optics' },
  { id: 'precision', ar: 'الأجهزة الدقيقة', en: 'Precision Instruments' },
  { id: 'architecture', ar: 'العمارة والإنشاءات', en: 'Architecture' },
  { id: 'defense', ar: 'الأدوات الهندسية والدفاعية', en: 'Engineering & Defense' },
];

const emptyPart = (idx: number): CustomPartInput => ({
  id: `custom_part_${Date.now()}_${idx}`,
  number: String(idx + 1).padStart(2, '0'),
  nameAr: '',
  nameEn: '',
  materialAr: '',
  groupAr: 'البنية الرئيسية',
  descriptionAr: '',
  faultAr: '',
  causeAr: '',
  repairAr: '',
  reference: '',
});

export function ContentManager({
  lang,
  allModels,
  customModels,
  imageOverrides,
  onUpdateImageOverride,
  onClearImageOverride,
  onAddModel,
  onDeleteModel,
  onImportModels,
  onOpenModel,
}: ContentManagerProps) {
  const isAr = lang === 'ar';
  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;
  const jsonInputRef = useRef<HTMLInputElement | null>(null);
  const cadInputRef = useRef<HTMLInputElement | null>(null);

  const [activeTab, setActiveTab] = useState<'models' | 'image_qc'>('image_qc');
  const issueCount = useMemo(
    () => runImageAudit(allModels, imageOverrides).issues.length,
    [allModels, imageOverrides]
  );

  const [nameAr, setNameAr] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [category, setCategory] = useState<Exclude<CategoryId, 'all' | 'favorites'>>('land');
  const [era, setEra] = useState('2026');
  const [scaleLabel, setScaleLabel] = useState('1:12');
  const [summaryAr, setSummaryAr] = useState('');
  const [parts, setParts] = useState<CustomPartInput[]>([emptyPart(0), emptyPart(1)]);
  const [pendingAsset, setPendingAsset] = useState<{
    assetId: string;
    format: 'glb' | 'gltf' | 'obj' | 'fbx';
    fileName: string;
    extractedCount: number;
  } | null>(null);
  const [parsingCad, setParsingCad] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const handleUpdatePart = (idx: number, field: keyof CustomPartInput, val: string) => {
    setParts((prev) => prev.map((p, i) => (i === idx ? { ...p, [field]: val } : p)));
  };

  const handlePartPhoto = (idx: number, e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      handleUpdatePart(idx, 'photoUrl', String(reader.result));
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleUploadCad = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (ext !== 'glb' && ext !== 'gltf' && ext !== 'obj' && ext !== 'fbx') {
      setFeedback({
        type: 'err',
        text: isAr
          ? 'صيغة غير مدعومة. يرجى اختيار ملف GLB أو GLTF أو OBJ أو FBX.'
          : 'Unsupported format. Please select a .glb, .gltf, .obj, or .fbx file.',
      });
      e.target.value = '';
      return;
    }

    setParsingCad(true);
    setFeedback(null);
    try {
      const buf = await file.arrayBuffer();
      const tmpCtx = createBuildContext(true, 1);
      const parsed = await parseExternalCadFile(buf, ext, tmpCtx);
      // Clean temporary WebGL geometries after extracting part list
      parsed.assembly.dispose();

      const assetId = `cad_${Date.now()}`;
      await saveAssetBlob(assetId, file);

      const baseTitle = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ');
      if (!nameAr.trim()) setNameAr(baseTitle);
      if (!nameEn.trim()) setNameEn(baseTitle);
      if (!summaryAr.trim()) {
        setSummaryAr(
          `نموذج هندسي ثلاثي الأبعاد مستورد بصيغة ${ext.toUpperCase()} يحتوي على ${parsed.extractedParts.length} مكوّناً قابلاً للتفكيك والعزل والتحديد.`
        );
      }

      setParts(
        parsed.extractedParts.slice(0, 60).map((ep) => ({
          id: ep.id,
          number: ep.number,
          nameAr: ep.nameAr,
          nameEn: ep.nameEn,
          materialAr: ep.materialAr,
          groupAr: ep.groupAr,
          descriptionAr: ep.descriptionAr,
          faultAr: '',
          causeAr: '',
          repairAr: '',
          reference: file.name,
        }))
      );

      setPendingAsset({
        assetId,
        format: ext,
        fileName: file.name,
        extractedCount: parsed.extractedParts.length,
      });

      setFeedback({
        type: 'ok',
        text: isAr
          ? `تم استيراد «${file.name}» بنجاح واستخراج ${parsed.extractedParts.length} جزءاً حقيقياً. اضغط «حفظ النموذج» لنشره فوراً في الاستوديو.`
          : `Parsed "${file.name}" — extracted ${parsed.extractedParts.length} real mesh parts. Click Save to publish into the 3D Studio.`,
      });
    } catch {
      setFeedback({
        type: 'err',
        text: isAr
          ? 'تعذّر قراءة ملف النموذج ثلاثي الأبعاد. تأكد من سلامة الملف.'
          : 'Could not parse the 3D model file. Please verify it is a valid GLB/GLTF/OBJ/FBX.',
      });
    } finally {
      setParsingCad(false);
      e.target.value = '';
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!nameAr.trim() || parts.filter((p) => p.nameAr.trim()).length === 0) {
      setFeedback({
        type: 'err',
        text: isAr
          ? 'يرجى إدخال اسم الجهاز وقطعة واحدة على الأقل.'
          : 'Please enter a device name and at least one part.',
      });
      return;
    }

    const catObj = DOMAIN_OPTIONS.find((d) => d.id === category) ?? DOMAIN_OPTIONS[0];
    const cleanParts = parts
      .filter((p) => p.nameAr.trim())
      .map((p, idx) => ({
        ...p,
        id: p.id || `cp_${Date.now()}_${idx}`,
        number: String(idx + 1).padStart(2, '0'),
        nameEn: p.nameEn.trim() || p.nameAr.trim(),
        materialAr: p.materialAr.trim() || 'خامة هندسية',
        groupAr: p.groupAr.trim() || 'المكونات الأساسية',
        descriptionAr: p.descriptionAr.trim() || 'مكوّن هندسي قابل للتفكيك والفحص داخل المنصة.',
      }));

    const payload: CustomModelPayload = {
      id: `custom-${Date.now()}`,
      code: pendingAsset ? `CAD-${String(customModels.length + 1).padStart(3, '0')}` : `USR-${String(customModels.length + 1).padStart(3, '0')}`,
      nameAr: nameAr.trim(),
      nameEn: nameEn.trim() || nameAr.trim(),
      category,
      categoryAr: catObj.ar,
      era: era.trim() || '2026',
      scaleLabel: scaleLabel.trim() || '1:12',
      summaryAr: summaryAr.trim() || `مجسم مخصص مضاف إلى قسم ${catObj.ar}.`,
      parts: cleanParts,
      createdAt: new Date().toISOString().slice(0, 10),
      externalAssetId: pendingAsset?.assetId,
      externalAssetFormat: pendingAsset?.format,
    };

    onAddModel(payload);
    setNameAr('');
    setNameEn('');
    setSummaryAr('');
    setPendingAsset(null);
    setParts([emptyPart(0), emptyPart(1)]);
    setFeedback({
      type: 'ok',
      text: isAr
        ? `تم نشر «${payload.nameAr}» وتفعيله فوراً في الأطلس والاستوديو والبحث الذكي.`
        : `Published "${payload.nameEn}" — live now in Atlas, 3D Studio, and Smart Search.`,
    });
  };

  const handleDelete = async (cm: CustomModelPayload) => {
    if (cm.externalAssetId) {
      await deleteAssetBlob(cm.externalAssetId).catch(() => {});
    }
    onDeleteModel(cm.id);
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(customModels, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `miqyas-assets-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!Array.isArray(parsed)) throw new Error('Invalid format');
        const valid = parsed.filter(
          (x): x is CustomModelPayload =>
            Boolean(x && typeof x.id === 'string' && typeof x.nameAr === 'string' && Array.isArray(x.parts))
        );
        if (valid.length === 0) throw new Error('No valid entries');
        onImportModels(valid);
        setFeedback({
          type: 'ok',
          text: isAr ? `تم استيراد ${valid.length} سجلاً بنجاح.` : `Imported ${valid.length} entries.`,
        });
      } catch {
        setFeedback({
          type: 'err',
          text: isAr ? 'تعذّر قراءة ملف JSON.' : 'Invalid JSON file format.',
        });
      }
      e.target.value = '';
    };
    reader.readAsText(file);
  };

  return (
    <main className="mx-auto w-full max-w-[1280px] px-5 pt-24 pb-16 sm:px-8">
      <div className="flex flex-col gap-5 border-b border-[#D8DFE8] pb-7 dark:border-[#284266] md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-medium text-[#1A52B8] dark:text-[#6CB0FF]">
            {isAr
              ? 'إدارة الأصول والنماذج · دعم ملفات CAD / GLB / GLTF / OBJ / FBX مع حفظ محلي IndexedDB'
              : '3D Asset & Encyclopedia Manager · Live GLB / GLTF / OBJ / FBX Import via IndexedDB'}
          </p>
          <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-[#141920] dark:text-[#E6EEF8]">
            {isAr ? 'استيراد نماذج ثلاثية الأبعاد وإدارة المكونات' : 'Import Real 3D Models & Manage Assets'}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#566170] dark:text-[#9BB0CA]">
            {isAr
              ? 'ارفع ملف GLB أو GLTF أو OBJ أو FBX حقيقي ليتم تفكيكه تلقائياً واستخراج أجزائه داخل IndexedDB دون إبطاء تشغيل المنصة، ثم اربط كل جزء بصورته ومعلوماته الفنية.'
              : 'Upload any real .glb, .gltf, .obj, or .fbx CAD assembly. Meshes are lazy-loaded from IndexedDB, auto-scaled, radially exploded, and ready for part photos and fault specs.'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <input ref={jsonInputRef} type="file" accept="application/json" onChange={handleImportJson} className="hidden" />
          <button
            type="button"
            onClick={() => jsonInputRef.current?.click()}
            className="flex items-center gap-1.5 rounded-lg border border-[#D8DFE8] bg-white px-3.5 py-2 text-xs font-semibold text-[#141920] hover:border-[#1A52B8] dark:border-[#284266] dark:bg-[#14253D] dark:text-[#E6EEF8] whitespace-nowrap"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>{isAr ? 'استيراد JSON' : 'Import JSON'}</span>
          </button>
          <button
            type="button"
            disabled={customModels.length === 0}
            onClick={handleExport}
            className="flex items-center gap-1.5 rounded-lg bg-[#141920] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1A52B8] disabled:opacity-40 dark:bg-[#4C8BF5] dark:text-[#0D192B] whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{isAr ? 'تصدير JSON' : 'Export JSON'}</span>
          </button>
        </div>
      </div>

      {/* Top Management Tabs */}
      <div className="mt-6 flex flex-wrap items-center gap-2 border-b border-[#D8DFE8] pb-3 dark:border-[#284266]">
        <button
          type="button"
          onClick={() => setActiveTab('image_qc')}
          className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
            activeTab === 'image_qc'
              ? 'bg-[#141920] text-white dark:bg-[#4C8BF5] dark:text-[#0D192B]'
              : 'border border-[#D8DFE8] bg-white text-[#566170] hover:text-[#141920] dark:border-[#284266] dark:bg-[#14253D] dark:text-[#9BB0CA] dark:hover:text-[#E6EEF8]'
          }`}
        >
          <ImageIcon className="h-3.5 w-3.5" />
          <span>{isAr ? 'مراقبة جودة الصور' : 'IMAGE QUALITY CONTROL'}</span>
          <span className="font-mono tabular-nums opacity-80">({issueCount})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('models')}
          className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
            activeTab === 'models'
              ? 'bg-[#141920] text-white dark:bg-[#4C8BF5] dark:text-[#0D192B]'
              : 'border border-[#D8DFE8] bg-white text-[#566170] hover:text-[#141920] dark:border-[#284266] dark:bg-[#14253D] dark:text-[#9BB0CA] dark:hover:text-[#E6EEF8]'
          }`}
        >
          <Box className="h-3.5 w-3.5" />
          <span>{isAr ? 'إدارة النماذج والاستيراد' : 'Models & CAD Import'}</span>
        </button>
      </div>

      {activeTab === 'image_qc' ? (
        <div className="mt-6">
          <ImageQualityControlPanel
            lang={lang}
            models={allModels}
            imageOverrides={imageOverrides}
            onUpdateImageOverride={onUpdateImageOverride}
            onClearImageOverride={onClearImageOverride}
            onOpenModel={onOpenModel}
          />
        </div>
      ) : (
      <>
      {/* Real CAD/3D Model Drop Zone */}
      <div className="mt-6 rounded-2xl border-2 border-dashed border-[#1A52B8]/40 bg-[#1A52B8]/5 p-5 dark:border-[#4C8BF5]/50 dark:bg-[#4C8BF5]/10">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#1A52B8] text-white dark:bg-[#4C8BF5] dark:text-[#0D192B]">
              <Box className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#141920] dark:text-[#E6EEF8]">
                {isAr ? 'رفع ملف نموذج ثلاثي الأبعاد حقيقي (GLB / GLTF / OBJ / FBX)' : 'Upload Real 3D / CAD Model (.glb / .gltf / .obj / .fbx)'}
              </h2>
              <p className="mt-0.5 text-xs text-[#566170] dark:text-[#9BB0CA]">
                {pendingAsset
                  ? isAr
                    ? `جاهز للنشر: ${pendingAsset.fileName} (${pendingAsset.extractedCount} مكوّن مستخرج)`
                    : `Ready to save: ${pendingAsset.fileName} (${pendingAsset.extractedCount} meshes)`
                  : isAr
                    ? 'يُخزّن الملف محلياً ويُحمّل عند الطلب فقط للحفاظ على سرعة الأداء.'
                    : 'Stored in IndexedDB and lazy-loaded only when opened in the 3D Studio.'}
              </p>
            </div>
          </div>

          <div>
            <input
              ref={cadInputRef}
              type="file"
              accept=".glb,.gltf,.obj,.fbx"
              onChange={handleUploadCad}
              className="hidden"
            />
            <button
              type="button"
              disabled={parsingCad}
              onClick={() => cadInputRef.current?.click()}
              className="flex items-center gap-2 rounded-lg bg-[#1A52B8] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#143F8F] disabled:opacity-50 dark:bg-[#4C8BF5] dark:text-[#0D192B] whitespace-nowrap"
            >
              <Upload className="h-4 w-4" />
              <span>
                {parsingCad
                  ? isAr ? 'جاري التحليل...' : 'Parsing...'
                  : isAr ? 'اختر ملف GLB / OBJ / FBX' : 'Select 3D Model File'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {feedback && (
        <div
          className={`mt-5 rounded-xl border px-4 py-3 text-sm font-medium ${
            feedback.type === 'ok'
              ? 'border-[#15803D]/40 bg-[#15803D]/10 text-[#15803D] dark:text-[#4ADE80]'
              : 'border-[#C94A29]/40 bg-[#C94A29]/10 text-[#C94A29]'
          }`}
        >
          {feedback.text}
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-[#D8DFE8] bg-white p-6 dark:border-[#284266] dark:bg-[#14253D] lg:col-span-7"
        >
          <h2 className="text-lg font-bold text-[#141920] dark:text-[#E6EEF8]">
            {isAr ? 'بيانات الجهاز والمكونات' : 'Device & Component Details'}
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-[#566170] dark:text-[#9BB0CA]">
                {isAr ? 'اسم الجهاز (عربي) *' : 'Device Name (AR) *'}
              </label>
              <input
                type="text"
                required
                value={nameAr}
                onChange={(e) => setNameAr(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#D8DFE8] bg-[#F6F8FB] px-3 py-2 text-sm text-[#141920] focus:border-[#1A52B8] focus:outline-none dark:border-[#284266] dark:bg-[#0D192B] dark:text-[#E6EEF8]"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#566170] dark:text-[#9BB0CA]">
                {isAr ? 'اسم الجهاز (إنجليزي)' : 'Device Name (EN)'}
              </label>
              <input
                type="text"
                dir="ltr"
                value={nameEn}
                onChange={(e) => setNameEn(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#D8DFE8] bg-[#F6F8FB] px-3 py-2 text-sm text-[#141920] focus:border-[#1A52B8] focus:outline-none dark:border-[#284266] dark:bg-[#0D192B] dark:text-[#E6EEF8]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="text-xs font-semibold text-[#566170] dark:text-[#9BB0CA]">
                {isAr ? 'المجال العلمي' : 'Domain'}
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Exclude<CategoryId, 'all' | 'favorites'>)}
                className="mt-1 w-full rounded-lg border border-[#D8DFE8] bg-[#F6F8FB] px-3 py-2 text-sm text-[#141920] focus:border-[#1A52B8] focus:outline-none dark:border-[#284266] dark:bg-[#0D192B] dark:text-[#E6EEF8]"
              >
                {DOMAIN_OPTIONS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {isAr ? d.ar : d.en}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-[#566170] dark:text-[#9BB0CA]">
                {isAr ? 'السنة / الطراز' : 'Era / Year'}
              </label>
              <input
                type="text"
                value={era}
                onChange={(e) => setEra(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#D8DFE8] bg-[#F6F8FB] px-3 py-2 text-sm text-[#141920] focus:border-[#1A52B8] focus:outline-none dark:border-[#284266] dark:bg-[#0D192B] dark:text-[#E6EEF8]"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#566170] dark:text-[#9BB0CA]">
                {isAr ? 'المقياس' : 'Scale'}
              </label>
              <input
                type="text"
                dir="ltr"
                value={scaleLabel}
                onChange={(e) => setScaleLabel(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#D8DFE8] bg-[#F6F8FB] px-3 py-2 text-sm text-[#141920] focus:border-[#1A52B8] focus:outline-none dark:border-[#284266] dark:bg-[#0D192B] dark:text-[#E6EEF8]"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-[#566170] dark:text-[#9BB0CA]">
              {isAr ? 'وصف هندسي موجز' : 'Technical Summary'}
            </label>
            <textarea
              rows={2}
              value={summaryAr}
              onChange={(e) => setSummaryAr(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#D8DFE8] bg-[#F6F8FB] px-3 py-2 text-sm text-[#141920] focus:border-[#1A52B8] focus:outline-none dark:border-[#284266] dark:bg-[#0D192B] dark:text-[#E6EEF8]"
            />
          </div>

          {/* Dynamic Parts List with Photo Upload */}
          <div className="border-t border-[#E6ECF2] pt-4 dark:border-[#223957]">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#141920] dark:text-[#E6EEF8]">
                {isAr ? `القطع والصور والأعطال (${parts.length})` : `Parts, Photos & Faults (${parts.length})`}
              </h3>
              <button
                type="button"
                onClick={() => setParts((prev) => [...prev, emptyPart(prev.length)])}
                className="flex items-center gap-1 rounded-md border border-[#1A52B8] px-2.5 py-1 text-xs font-semibold text-[#1A52B8] hover:bg-[#1A52B8]/10 dark:border-[#4C8BF5] dark:text-[#6CB0FF]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{isAr ? 'إضافة قطعة' : 'Add Part'}</span>
              </button>
            </div>

            <div className="thin-scroll mt-3 max-h-[380px] space-y-3 overflow-y-auto pe-1">
              {parts.map((p, idx) => (
                <div
                  key={`${p.id}-${idx}`}
                  className="space-y-2 rounded-xl border border-[#D8DFE8] bg-[#F6F8FB] p-3.5 dark:border-[#284266] dark:bg-[#0D192B]"
                >
                  <div className="flex items-center justify-between text-xs font-semibold text-[#1A52B8] dark:text-[#6CB0FF]">
                    <span className="font-mono">#{String(idx + 1).padStart(2, '0')}</span>
                    <div className="flex items-center gap-3">
                      <label className="cursor-pointer text-[11px] font-medium text-[#1A52B8] hover:underline dark:text-[#6CB0FF]">
                        {p.photoUrl ? (isAr ? 'تم إرفاق صورة' : 'Photo attached') : isAr ? 'إرفاق صورة' : 'Add Photo'}
                        <input type="file" accept="image/*" onChange={(e) => handlePartPhoto(idx, e)} className="hidden" />
                      </label>
                      {parts.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setParts((prev) => prev.filter((_, i) => i !== idx))}
                          className="text-[#C94A29] hover:underline"
                        >
                          {isAr ? 'حذف' : 'Remove'}
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <input
                      type="text"
                      placeholder={isAr ? 'اسم القطعة (عربي) *' : 'Part Name (AR) *'}
                      value={p.nameAr}
                      onChange={(e) => handleUpdatePart(idx, 'nameAr', e.target.value)}
                      className="rounded-md border border-[#D8DFE8] bg-white px-2.5 py-1.5 text-xs dark:border-[#284266] dark:bg-[#14253D] dark:text-[#E6EEF8]"
                    />
                    <input
                      type="text"
                      dir="ltr"
                      placeholder="Part Name (EN)"
                      value={p.nameEn}
                      onChange={(e) => handleUpdatePart(idx, 'nameEn', e.target.value)}
                      className="rounded-md border border-[#D8DFE8] bg-white px-2.5 py-1.5 text-xs dark:border-[#284266] dark:bg-[#14253D] dark:text-[#E6EEF8]"
                    />
                    <input
                      type="text"
                      placeholder={isAr ? 'المجموعة' : 'Group'}
                      value={p.groupAr}
                      onChange={(e) => handleUpdatePart(idx, 'groupAr', e.target.value)}
                      className="rounded-md border border-[#D8DFE8] bg-white px-2.5 py-1.5 text-xs dark:border-[#284266] dark:bg-[#14253D] dark:text-[#E6EEF8]"
                    />
                    <input
                      type="text"
                      placeholder={isAr ? 'المادة' : 'Material'}
                      value={p.materialAr}
                      onChange={(e) => handleUpdatePart(idx, 'materialAr', e.target.value)}
                      className="rounded-md border border-[#D8DFE8] bg-white px-2.5 py-1.5 text-xs dark:border-[#284266] dark:bg-[#14253D] dark:text-[#E6EEF8]"
                    />
                    <input
                      type="text"
                      placeholder={isAr ? 'عطل شائع' : 'Common Fault'}
                      value={p.faultAr}
                      onChange={(e) => handleUpdatePart(idx, 'faultAr', e.target.value)}
                      className="rounded-md border border-[#D8DFE8] bg-white px-2.5 py-1.5 text-xs dark:border-[#284266] dark:bg-[#14253D] dark:text-[#E6EEF8]"
                    />
                    <input
                      type="text"
                      placeholder={isAr ? 'طريقة الإصلاح / المرجع' : 'Repair / Reference'}
                      value={p.repairAr}
                      onChange={(e) => handleUpdatePart(idx, 'repairAr', e.target.value)}
                      className="rounded-md border border-[#D8DFE8] bg-white px-2.5 py-1.5 text-xs dark:border-[#284266] dark:bg-[#14253D] dark:text-[#E6EEF8]"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="rounded-lg bg-[#1A52B8] px-6 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#143F8F] dark:bg-[#4C8BF5] dark:text-[#0D192B]"
          >
            {isAr ? 'حفظ النموذج ونشره في المنصة' : 'Save & Publish Asset'}
          </button>
        </form>

        {/* Saved Custom / Uploaded CAD Models */}
        <section className="space-y-4 lg:col-span-5">
          <h2 className="text-lg font-bold text-[#141920] tabular-nums dark:text-[#E6EEF8]">
            {isAr
              ? `الأصول المضافة (${customModels.length})`
              : `Managed Assets (${customModels.length})`}
          </h2>
          {customModels.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#D8DFE8] bg-white/60 p-8 text-center text-sm text-[#566170] dark:border-[#284266] dark:bg-[#14253D]/40 dark:text-[#9BB0CA]">
              {isAr
                ? 'ارفع ملف GLB / GLTF / OBJ / FBX حقيقي أو أضف جهازاً يدوياً ليظهر فوراً هنا وفي الاستوديو 3D.'
                : 'Upload a real GLB/GLTF/OBJ/FBX file or add a device manually to manage it here.'}
            </div>
          ) : (
            <div className="space-y-3">
              {customModels.map((cm) => (
                <article
                  key={cm.id}
                  className="rounded-xl border border-[#D8DFE8] bg-white p-4 dark:border-[#284266] dark:bg-[#14253D]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-mono text-[11px] text-[#1A52B8] tabular-nums dark:text-[#6CB0FF]">
                        {cm.code}
                        {cm.externalAssetFormat ? ` · ${cm.externalAssetFormat.toUpperCase()} 3D` : ''} · {cm.parts.length} {isAr ? 'قطع' : 'parts'} · {cm.createdAt}
                      </p>
                      <h3 className="mt-0.5 text-base font-bold text-[#141920] dark:text-[#E6EEF8]">
                        {isAr ? cm.nameAr : cm.nameEn}
                      </h3>
                      <p className="mt-1 text-xs text-[#566170] dark:text-[#9BB0CA]">{cm.summaryAr}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDelete(cm)}
                      title={isAr ? 'حذف' : 'Delete'}
                      className="rounded p-1.5 text-[#566170] hover:bg-[#C94A29]/10 hover:text-[#C94A29]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="mt-3 flex items-center justify-end border-t border-[#E6ECF2] pt-3 dark:border-[#223957]">
                    <button
                      type="button"
                      onClick={() => onOpenModel(cm.id)}
                      className="flex items-center gap-1 text-xs font-semibold text-[#1A52B8] hover:underline dark:text-[#6CB0FF]"
                    >
                      <span>{isAr ? 'فتح في الاستوديو 3D' : 'Open in 3D Studio'}</span>
                      <ArrowIcon className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
      </>
      )}
    </main>
  );
}
