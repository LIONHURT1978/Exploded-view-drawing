import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Copy,
  ExternalLink,
  Layers,
  Mail,
  Phone,
  User,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  GLOSSARY_TERMS,
  LEARNING_LESSONS,
  SCIENTIFIC_DOMAINS,
} from '@/src/data/learningData';
import type { Language } from '@/src/types/encyclopedia';

const CREATOR_PHOTO =
  '/assets/aistudio/WhatsApp_Image_2026-10-04_at_10.20.28.jpeg_c75d504c_2K_41df7288.jpg';
const CREATOR_PHONE = '07812636447';
const CREATOR_EMAIL = 'iipswisam@gmail.com';
const LIVE_URL = 'https://wisam-exploded-view.onrender.com';
const GITHUB_URL = 'https://github.com/LIONHURT1978/Exploded-view-drawing';

interface AboutPageProps {
  lang: Language;
  totalModels: number;
  customModelsCount: number;
  onOpenStudio: () => void;
  onOpenCatalog: () => void;
  onOpenLearn: () => void;
  onOpenSimulations: () => void;
  onOpenContent: () => void;
}

export function AboutPage({
  lang,
  totalModels,
  customModelsCount,
  onOpenStudio,
  onOpenCatalog,
  onOpenLearn,
  onOpenSimulations,
  onOpenContent,
}: AboutPageProps) {
  const isAr = lang === 'ar';
  const [copiedField, setCopiedField] = useState<'phone' | 'email' | null>(null);
  const [imgError, setImgError] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopy = async (field: 'phone' | 'email', value: string) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = value;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      try {
        document.execCommand('copy');
      } catch {
        // ignore copy fallback errors
      }
      document.body.removeChild(textarea);
    }
    setCopiedField(field);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => setCopiedField(null), 2000);
  };

  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;

  const pillars = isAr
    ? [
        {
          num: '01',
          title: 'التشريح ثلاثي الأبعاد والتفكيك التفاعلي',
          body: 'تحكم سلس في درجة تفكيك المجسم، مع إمكانية الدوران والتكبير وعزل أي قطعة وإظهار أو إخفاء مجموعات الأنظمة الفرعية لفهم التداخل الميكانيكي بوضوح.',
        },
        {
          num: '02',
          title: 'موسوعة تعليمية مرتبطة بكل قطعة',
          body: 'عند اختيار أي مكوّن داخل المجسم أو في قائمة الأجزاء تُفتح بطاقة تفصيلية تشمل التعريف العلمي والوظيفة ومبدأ العمل والمواد والأعطال والتشخيص والصيانة والسلامة.',
        },
        {
          num: '03',
          title: 'استيراد نماذج هندسية خارجية',
          body: 'تدعم المنصة تحميل ملفات GLB وGLTF وOBJ وFBX محلياً داخل المتصفح مع استخراج القطع وتفكيكها تفاعلياً وحفظ الأصول الثقيلة في IndexedDB دون إبطاء بداية التشغيل.',
        },
        {
          num: '04',
          title: 'تعلم متدرج ومحاكاة حركية مباشرة',
          body: 'يضم قسم التعلم مسارات للمبتدئ والمتوسط والمتقدم مع اختبارات ومعجم ثنائي اللغة، إلى جانب مختبر محاكاة تفاعلي يشرح ست آليات ميكانيكية أساسية في الزمن الحقيقي.',
        },
      ]
    : [
        {
          num: '01',
          title: 'Interactive 3D Exploded Disassembly',
          body: 'Scrub smoothly between assembled and exploded states, orbit and zoom freely, isolate any part, and toggle subsystem groups to inspect real mechanical clearances.',
        },
        {
          num: '02',
          title: 'Part-Linked Engineering Encyclopedia',
          body: 'Selecting any component opens an 8-tab technical reference covering scientific definitions, functions, physics, materials, common faults, diagnostics, maintenance, and safety.',
        },
        {
          num: '03',
          title: 'External CAD Mesh Support',
          body: 'Import GLB, GLTF, OBJ, and FBX files locally inside the browser with automatic mesh scaling, part extraction, explode vectors, and lazy IndexedDB storage.',
        },
        {
          num: '04',
          title: 'Guided Learning & Live Kinematics',
          body: 'Progress through beginner to advanced engineering lessons with quizzes and a bilingual glossary, paired with six real-time Three.js mechanical simulations.',
        },
      ];

  const metrics = [
    {
      label: isAr ? 'الأجهزة في الأطلس' : 'Cataloged Models',
      value: totalModels.toLocaleString('en-US'),
      sub:
        customModelsCount > 0
          ? isAr
            ? `منها ${customModelsCount} مضافة محلياً`
            : `${customModelsCount} added locally`
          : isAr
            ? 'نماذج مدمجة جاهزة'
            : 'built-in assemblies',
    },
    {
      label: isAr ? 'المجالات العلمية' : 'Scientific Domains',
      value: SCIENTIFIC_DOMAINS.length.toString(),
      sub: isAr ? 'سيارات · طيران · قطارات · طاقة' : 'Auto · Aviation · Rail · Energy',
    },
    {
      label: isAr ? 'الدروس والمصطلحات' : 'Lessons & Glossary',
      value: `${LEARNING_LESSONS.length} / ${GLOSSARY_TERMS.length}`,
      sub: isAr ? 'مسار تعليمي ومعجم ثنائي اللغة' : 'Structured guides & terms',
    },
    {
      label: isAr ? 'المحاكاة التفاعلية' : 'Live Simulations',
      value: '6',
      sub: isAr ? 'صيغ CAD: GLB · GLTF · OBJ · FBX' : 'CAD: GLB · GLTF · OBJ · FBX',
    },
  ];

  return (
    <main className="min-h-screen w-full bg-[#F2F4F7] pt-16 text-[#141920] dark:bg-[#0D192B] dark:text-[#E6EEF8]">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        {/* Top Editorial Breadcrumb / Meta */}
        <div className="flex flex-wrap items-center gap-2 border-b border-[#D8DFE8] pb-4 text-xs text-[#566170] dark:border-[#284266] dark:text-[#9BB0CA]">
          <span>{isAr ? 'مِقياس' : 'MIQYAS'}</span>
          <span aria-hidden="true">·</span>
          <span>{isAr ? 'عن الموقع والمطور' : 'About the Platform & Creator'}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{isAr ? 'عربي / English' : 'Arabic / English'}</span>
        </div>

        {/* Hero Split: Platform Overview + Creator Portrait & Contact Card */}
        <section className="mt-10 grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Narrative Column */}
          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              <h1
                className="text-3xl font-bold leading-tight tracking-tight text-[#141920] dark:text-[#E6EEF8] sm:text-4xl lg:text-[2.75rem]"
                style={{ textWrap: 'balance' }}
              >
                {isAr
                  ? 'موسوعة هندسية تفاعلية لفهم الآلات والأجهزة من الداخل'
                  : 'An interactive engineering encyclopedia built to reveal how machines work'}
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-[1.8] text-[#3A4452] dark:text-[#C5D3E4]">
                {isAr
                  ? 'أُنشئت منصة مِقياس (MIQYAS) لتكون مرجعاً عربياً وعالمياً يجمع بين الرسم التفكيكي ثلاثي الأبعاد (Exploded-View Drawing) والمحتوى العلمي والعملي الموثوق. بدلاً من الاكتفاء بصور ثابتة أو نصوص مجردة، تتيح المنصة للطلاب والمهندسين والفنيين تفكيك السيارات والطائرات والقطارات والمحركات والأجهزة، وفحص كل جزء والتعرف على وظيفته وأعطاله وطرق تشخيصه وصيانته.'
                  : 'MIQYAS was created as a bilingual reference combining interactive 3D exploded-view assemblies with structured engineering knowledge. Rather than relying on static diagrams, it allows students, engineers, and technicians to disassemble vehicles, aircraft, trains, engines, and industrial devices, inspect individual components, and study their operation, faults, diagnostics, and maintenance.'}
              </p>

              <p className="mt-4 max-w-2xl text-sm leading-[1.8] text-[#566170] dark:text-[#9BB0CA]">
                {isAr
                  ? 'يتم تطوير المنصة باستمرار لتحويل النماذج المبسطة إلى مجسمات متعددة الأنظمة غنية بالتفاصيل والصور المرجعية، مع إمكانية إضافة نماذج CAD حقيقية بصيغ الويب القياسية ومشاركتها عبر المتصفح على الكمبيوتر والهاتف والتابلت.'
                  : 'The platform continuously evolves from simplified prototypes toward detailed multi-system assemblies with studio component imagery and direct support for real manufacturer CAD meshes in standard web formats, fully responsive across desktop, tablet, and mobile.'}
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onOpenStudio}
                className="inline-flex items-center gap-2 rounded-lg bg-[#1A52B8] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#144399] dark:bg-[#4C8BF5] dark:text-[#0D192B] dark:hover:bg-[#6BA1FA] whitespace-nowrap"
              >
                <Layers className="h-4 w-4" />
                <span>{isAr ? 'فتح الاستوديو ثلاثي الأبعاد' : 'Open 3D Studio'}</span>
                <ArrowIcon className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={onOpenCatalog}
                className="inline-flex items-center gap-2 rounded-lg border border-[#D8DFE8] bg-white px-5 py-2.5 text-sm font-semibold text-[#141920] transition-colors hover:border-[#1A52B8] hover:text-[#1A52B8] dark:border-[#284266] dark:bg-[#14253D] dark:text-[#E6EEF8] dark:hover:border-[#4C8BF5] dark:hover:text-[#6CB0FF] whitespace-nowrap"
              >
                <BookOpen className="h-4 w-4" />
                <span>{isAr ? 'تصفح الأطلس الكامل' : 'Browse Full Atlas'}</span>
              </button>
            </div>
          </div>

          {/* Creator Profile Card (Equal height via items-stretch) */}
          <aside className="flex flex-col overflow-hidden rounded-xl border border-[#D8DFE8] bg-white dark:border-[#284266] dark:bg-[#14253D] lg:col-span-5">
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#E5EAF1] dark:bg-[#0D192B] sm:aspect-[16/11] lg:aspect-[4/3]">
              {!imgError ? (
                <img
                  src={CREATOR_PHOTO}
                  alt={isAr ? 'صورة وسام مؤسس منصة مِقياس' : 'Portrait of Wisam, creator of MIQYAS'}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="h-full w-full object-cover object-[center_20%]"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-[#566170] dark:text-[#9BB0CA]">
                  <User className="h-12 w-12 opacity-60" />
                  <span className="text-sm font-medium">{isAr ? 'وسام' : 'Wisam'}</span>
                </div>
              )}
            </div>

            <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
              <div>
                <p className="text-xs text-[#566170] dark:text-[#9BB0CA]">
                  {isAr ? 'مؤسس ومطور المنصة' : 'Platform Founder & Developer'}
                </p>
                <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#141920] dark:text-[#E6EEF8]">
                  {isAr ? 'وسام' : 'Wisam'}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[#566170] dark:text-[#9BB0CA]">
                  {isAr
                    ? 'للاستفسارات، المقترحات، أو التعاون في إضافة مجسمات ومحتوى هندسي جديد، يمكن التواصل مباشرة عبر البيانات التالية.'
                    : 'For inquiries, feedback, or collaboration on adding new 3D assemblies and technical content, feel free to get in touch directly.'}
                </p>
              </div>

              <dl className="mt-5 divide-y divide-[#E4E9F0] border-t border-[#E4E9F0] text-sm dark:divide-[#284266] dark:border-[#284266]">
                {/* Phone */}
                <div className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <dt className="text-xs text-[#566170] dark:text-[#9BB0CA]">
                      {isAr ? 'رقم الهاتف' : 'Phone'}
                    </dt>
                    <dd className="mt-0.5">
                      <a
                        href={`tel:${CREATOR_PHONE}`}
                        dir="ltr"
                        className="inline-flex items-center gap-1.5 font-mono text-[15px] font-semibold text-[#141920] tabular-nums transition-colors hover:text-[#1A52B8] dark:text-[#E6EEF8] dark:hover:text-[#6CB0FF]"
                      >
                        <Phone className="h-3.5 w-3.5 shrink-0 text-[#1A52B8] dark:text-[#6CB0FF]" />
                        <span>{CREATOR_PHONE}</span>
                      </a>
                    </dd>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy('phone', CREATOR_PHONE)}
                    className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md border border-[#D8DFE8] bg-[#F6F8FB] px-2.5 text-xs font-medium text-[#141920] transition-colors hover:border-[#1A52B8] hover:text-[#1A52B8] dark:border-[#284266] dark:bg-[#0D192B] dark:text-[#E6EEF8] dark:hover:border-[#4C8BF5] whitespace-nowrap"
                  >
                    {copiedField === 'phone' ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#1A52B8] dark:text-[#6CB0FF]" />
                        <span>{isAr ? 'تم النسخ' : 'Copied'}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>{isAr ? 'نسخ' : 'Copy'}</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Email */}
                <div className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <dt className="text-xs text-[#566170] dark:text-[#9BB0CA]">
                      {isAr ? 'البريد الإلكتروني' : 'Email'}
                    </dt>
                    <dd className="mt-0.5 truncate">
                      <a
                        href={`mailto:${CREATOR_EMAIL}`}
                        dir="ltr"
                        className="inline-flex max-w-full items-center gap-1.5 font-mono text-sm font-semibold text-[#141920] transition-colors hover:text-[#1A52B8] dark:text-[#E6EEF8] dark:hover:text-[#6CB0FF]"
                      >
                        <Mail className="h-3.5 w-3.5 shrink-0 text-[#1A52B8] dark:text-[#6CB0FF]" />
                        <span className="truncate">{CREATOR_EMAIL}</span>
                      </a>
                    </dd>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy('email', CREATOR_EMAIL)}
                    className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md border border-[#D8DFE8] bg-[#F6F8FB] px-2.5 text-xs font-medium text-[#141920] transition-colors hover:border-[#1A52B8] hover:text-[#1A52B8] dark:border-[#284266] dark:bg-[#0D192B] dark:text-[#E6EEF8] dark:hover:border-[#4C8BF5] whitespace-nowrap"
                  >
                    {copiedField === 'email' ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#1A52B8] dark:text-[#6CB0FF]" />
                        <span>{isAr ? 'تم النسخ' : 'Copied'}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>{isAr ? 'نسخ' : 'Copy'}</span>
                      </>
                    )}
                  </button>
                </div>
              </dl>
            </div>
          </aside>
        </section>

        {/* Real Platform Metrics Row (Full Width) */}
        <section className="mt-12 grid grid-cols-2 gap-x-8 gap-y-6 border-y border-[#D8DFE8] py-8 dark:border-[#284266] lg:grid-cols-4">
          {metrics.map((m) => (
            <div key={m.label}>
              <p className="text-xs text-[#566170] dark:text-[#9BB0CA]">{m.label}</p>
              <p className="mt-1.5 font-mono text-2xl font-bold text-[#141920] tabular-nums dark:text-[#E6EEF8] sm:text-3xl">
                {m.value}
              </p>
              <p className="mt-1 text-xs text-[#566170] dark:text-[#9BB0CA]">{m.sub}</p>
            </div>
          ))}
        </section>

        {/* Platform Capabilities / Pillars */}
        <section className="mt-14">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#1A52B8] dark:text-[#6CB0FF]">
              {isAr ? 'منهجية المنصة' : 'How MIQYAS Works'}
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#141920] dark:text-[#E6EEF8]">
              {isAr
                ? 'أربعة محاور تجمع بين العرض الهندسي والتعليم العملي'
                : 'Four pillars combining 3D visualization with practical study'}
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-x-10 gap-y-8 border-t border-[#D8DFE8] pt-8 dark:border-[#284266] md:grid-cols-2">
            {pillars.map((pillar) => (
              <div key={pillar.num} className="flex flex-col">
                <span className="font-mono text-xs font-semibold text-[#C94A29] tabular-nums">
                  {pillar.num}
                </span>
                <h3 className="mt-1.5 text-lg font-bold text-[#141920] dark:text-[#E6EEF8]">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-sm leading-[1.8] text-[#566170] dark:text-[#9BB0CA]">
                  {pillar.body}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Quick Navigation Strip + Technical Transparency */}
        <section className="mt-14 grid grid-cols-1 gap-8 border-t border-[#D8DFE8] pt-10 dark:border-[#284266] lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="text-lg font-bold text-[#141920] dark:text-[#E6EEF8]">
              {isAr ? 'الشفافية الهندسية وتخزين البيانات' : 'Technical Transparency & Local Storage'}
            </h2>
            <p className="mt-2.5 max-w-2xl text-sm leading-[1.8] text-[#566170] dark:text-[#9BB0CA]">
              {isAr
                ? 'تُبنى المجسمات المدمجة في المنصة باستخدام هندسة ثلاثية الأبعاد إجرائية داخل Three.js (وليست ملفات مسح صناعي CAD من الشركات المصنعة)، بينما يتيح قسم إدارة الأصول رفع ملفات هندسية حقيقية بصيغ GLB وGLTF وOBJ وFBX وعرضها وتفكيكها بنفس الأدوات. جميع المفضلات وتقدم التعلم والأصول المرفوعة تُحفظ محلياً في متصفح المستخدم.'
                : 'Built-in 3D models are procedural real-time Three.js assemblies rather than manufacturer CAD scans. When real GLB, GLTF, OBJ, or FBX files are available, the Assets section lets you import and explode them locally using the same controls. Bookmarks, learning progress, and imported CAD binaries stay locally inside your browser.'}
            </p>
          </div>

          <div className="lg:col-span-5">
            <h2 className="text-lg font-bold text-[#141920] dark:text-[#E6EEF8]">
              {isAr ? 'روابط المشروع والأقسام' : 'Project & Section Links'}
            </h2>
            <ul className="mt-3 divide-y divide-[#D8DFE8] border-y border-[#D8DFE8] text-sm dark:divide-[#284266] dark:border-[#284266]">
              <li>
                <a
                  href={LIVE_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between py-2.5 text-[#141920] transition-colors hover:text-[#1A52B8] dark:text-[#E6EEF8] dark:hover:text-[#6CB0FF]"
                >
                  <span>{isAr ? 'الموقع المنشور (Render)' : 'Live Website (Render)'}</span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#566170] dark:text-[#9BB0CA]" />
                </a>
              </li>
              <li>
                <a
                  href={GITHUB_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between py-2.5 text-[#141920] transition-colors hover:text-[#1A52B8] dark:text-[#E6EEF8] dark:hover:text-[#6CB0FF]"
                >
                  <span>{isAr ? 'مستودع المشروع (GitHub)' : 'Source Repository (GitHub)'}</span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#566170] dark:text-[#9BB0CA]" />
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenLearn}
                  className="flex w-full items-center justify-between py-2.5 text-start text-[#141920] transition-colors hover:text-[#1A52B8] dark:text-[#E6EEF8] dark:hover:text-[#6CB0FF]"
                >
                  <span>{isAr ? 'مركز التعلم والاختبارات' : 'Learning Center & Quizzes'}</span>
                  <ArrowIcon className="h-3.5 w-3.5 shrink-0 text-[#566170] dark:text-[#9BB0CA]" />
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenSimulations}
                  className="flex w-full items-center justify-between py-2.5 text-start text-[#141920] transition-colors hover:text-[#1A52B8] dark:text-[#E6EEF8] dark:hover:text-[#6CB0FF]"
                >
                  <span>{isAr ? 'مختبر المحاكاة الميكانيكية' : 'Mechanical Simulations Lab'}</span>
                  <ArrowIcon className="h-3.5 w-3.5 shrink-0 text-[#566170] dark:text-[#9BB0CA]" />
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenContent}
                  className="flex w-full items-center justify-between py-2.5 text-start text-[#141920] transition-colors hover:text-[#1A52B8] dark:text-[#E6EEF8] dark:hover:text-[#6CB0FF]"
                >
                  <span>{isAr ? 'إدارة الأصول ورفع ملفات 3D' : 'Assets & 3D File Importer'}</span>
                  <ArrowIcon className="h-3.5 w-3.5 shrink-0 text-[#566170] dark:text-[#9BB0CA]" />
                </button>
              </li>
            </ul>
          </div>
        </section>

        {/* Clean Editorial Footer */}
        <footer className="mt-14 flex flex-col items-start justify-between gap-3 border-t border-[#D8DFE8] pt-6 text-xs text-[#566170] dark:border-[#284266] dark:text-[#9BB0CA] sm:flex-row sm:items-center">
          <p className="tabular-nums">
            {isAr
              ? '© 2027 مِقياس — تطوير وسام'
              : '© 2027 MIQYAS — Developed by Wisam'}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={`tel:${CREATOR_PHONE}`}
              dir="ltr"
              className="font-mono tabular-nums transition-colors hover:text-[#141920] dark:hover:text-[#E6EEF8]"
            >
              {CREATOR_PHONE}
            </a>
            <span aria-hidden="true">·</span>
            <a
              href={`mailto:${CREATOR_EMAIL}`}
              dir="ltr"
              className="font-mono transition-colors hover:text-[#141920] dark:hover:text-[#E6EEF8]"
            >
              {CREATOR_EMAIL}
            </a>
          </div>
        </footer>
      </div>
    </main>
  );
}
