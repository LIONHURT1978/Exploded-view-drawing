import type { ModelSpec, PartSpec } from '@/src/types/exploded';
import type {
  CustomPartInput,
  DiagnosticStep,
  FaultEntry,
  PartEncyclopediaEntry,
  SimulationId,
} from '@/src/types/encyclopedia';

// Domain-specific bespoke encyclopedia database for high-priority hero components
const BESPOKE_ENTRIES: Record<string, Partial<PartEncyclopediaEntry>> = {
  'car:engine_v8': {
    definitionAr:
      'محرك احتراق داخلي ثماني الأسطوانات مرتبة على شكل حرف V بزاوية 90 درجة، يحوّل الطاقة الكيميائية للوقود إلى طاقة حرارية ثم إلى عزم ميكانيكي دوراني.',
    definitionEn:
      'An eight-cylinder internal combustion engine arranged in a 90° V configuration that converts chemical fuel energy into thermal pressure and rotational torque.',
    primaryFunctionAr: 'توليد القدرة الميكانيكية والعزم الدوراني اللازمين لدفع السيارة وتشغيل الأنظمة المساعدة.',
    primaryFunctionEn: 'Generate mechanical power and rotational torque to propel the vehicle and drive accessory systems.',
    secondaryFunctionsAr: [
      'تشغيل مولد الكهرباء (الدينامو) لشحن البطارية.',
      'توليد الفراغ والضغط لأنظمة المكابح والتبريد والتكييف.',
      'تحقيق اتزان دوراني وتوزيع منخفض لمركز الثقل.',
    ],
    secondaryFunctionsEn: [
      'Drive the alternator to charge the 12V battery.',
      'Power hydraulic/cooling pumps and air conditioning compressor.',
      'Maintain smooth primary and secondary rotational balance.',
      'Organize all subsystems into 4 functional groups: Fixed, Moving, Operating Mechanisms, and Service Systems.',
    ],
    locationAr: 'المنتصف الخلفي فوق الشاصيه القاعدي مباشرةً ومرتبط أمامياً بناقل الحركة.',
    locationEn: 'Mid-rear bay mounted directly on the structural chassis frame ahead of the transaxle.',
    howItWorksStepsAr: [
      'تصنيف المجموعات الأربع: (1) الأجزاء الثابتة: رأس الأسطوانات، كتلة الأسطوانات، علبة المرفق. (2) الأجزاء المتحركة: المكبس، ذراع التوصيل، عمود المرفق. (3) آليات التشغيل: عمود الكامات، الصمامات، تروس/سلاسل/سيور التوقيت. (4) منظومة الخدمة: الوقود، التبريد، التزييت.',
      'شوط السحب (Suction): يهبط المكبس من ن.م.ع (TDC) إلى ن.م.س (BDC) وصمام السحب مفتوح لدخول خليط الهواء والوقود.',
      'شوط الانضغاط (Compression): يصعد المكبس مع إغلاق الصمامين لضغط الشحنة داخل حيز الخلوص (غرفة الاحتراق).',
      'شوط القدرة (Power): تنطلق الشرارة قرب نهاية الانضغاط فينفجر الخليط ويدفع المكبس للأسفل لتوليد العزم.',
      'شوط العادم (Exhaust): يفتح صمام العادم ويصعد المكبس لطرد الغازات المحترقة في دورتين كاملتين لعمود المرفق.',
    ],
    howItWorksStepsEn: [
      'Four structural groups: (1) Fixed: cylinder head, engine block, crankcase. (2) Moving: piston, connecting rod, crankshaft. (3) Operating mechanisms: camshaft, valves, timing drive. (4) Service systems: fuel, cooling, lubrication.',
      'Intake stroke: Piston moves from TDC to BDC with intake valve open to draw in the air-fuel charge.',
      'Compression stroke: Piston rises with both valves closed, compressing the charge into the clearance volume.',
      'Power stroke: Spark plug ignites the compressed charge, driving the piston down to spin the crankshaft.',
      'Exhaust stroke: Exhaust valve opens while the piston rises to expel spent gases (1 cycle = 2 crankshaft turns).',
    ],
    physicalPrincipleAr: 'الديناميكا الحرارية (دورة أوتو رباعية الأشواط) وميكانيكا الآليات المنزلقة-المرفقية (Slider-Crank)، مع إحكام الصمامات عبر وجه مخروطي بزاوية 45° وبطانات أسطوانة مبتلة أو جافة.',
    physicalPrincipleEn: 'Thermodynamics (four-stroke Otto cycle) and slider-crank kinematics, featuring 45° valve sealing faces and wet/dry cylinder liners.',
    principleTag: 'thermodynamic',
    materialsAr: [
      'سبيكة ألمنيوم أو حديد زهر للبلوك ورأس الأسطوانات',
      'فولاذ مطروق لعمود المرفق',
      'حديد زهر لقمصان الأسطوانات (القميص المبتل بحلقات مطاطية لمنع تسرب الماء، أو القميص الجاف)',
      'صمامات بفولاذ حراري (أو ساق مجوف مملوء بالصوديوم للتبريد)',
    ],
    materialsEn: [
      'Aluminum alloy or cast iron for block and cylinder head',
      'Forged steel crankshaft',
      'Cast-iron cylinder liners (wet liner with rubber O-ring coolant seals, or dry liner)',
      'Heat-resistant alloy valves (optionally hollow sodium-filled stem for cooling)',
    ],
    connectedPartsAr: ['ناقل الحركة وعمود الإدارة', 'منظومة العادم المزدوجة', 'حشية رأس الأسطوانات (Gasket)', 'الشاصيه القاعدي'],
    connectedPartsEn: ['Gearbox & Driveshaft', 'Dual Exhaust System', 'Cylinder Head Gasket', 'Floor Chassis Frame'],
    wearSignsAr: [
      'دخان أزرق أو أسود كثيف من العادم.',
      'طرقات معدنية مسموعة داخل البلوك.',
      'انخفاض ملحوظ في التسارع واستهلاك مرتفع للزيت.',
      'انبعاج أو تشقق في سطح رأس الأسطوانات أو تسرب سائل التبريد عبر الحشية.',
    ],
    wearSignsEn: [
      'Blue or heavy black exhaust smoke.',
      'Metallic knocking noises under load.',
      'Noticeable power loss and elevated oil consumption.',
      'Warped or cracked cylinder head deck or coolant leakage past the head gasket.',
    ],
    faults: [
      {
        symptomAr: 'ارتفاع سريع في درجة حرارة المحرك واختلاط الزيت بالماء',
        symptomEn: 'Rapid engine overheating and milky coolant/oil',
        faultAr: 'خلل في دائرة التبريد أو تلف حشية (جوان) رأس الأسطوانات',
        faultEn: 'Cooling circuit failure or blown head gasket',
        causeAr: 'انبعاج سطح الرأس، تسرب سائل التبريد، تعطل الثرموستات، أو تلف حلقات المطاط للقميص المبتل.',
        causeEn: 'Warped head deck, coolant leak, stuck thermostat, or degraded wet-liner O-ring seals.',
        severity: 'high',
      },
      {
        symptomAr: 'اهتزاز غير منتظم وتقطيع عند التسارع',
        symptomEn: 'Rough idle and misfiring under acceleration',
        faultAr: 'تلف شمعات الإشعال أو ملفات الإشعال',
        faultEn: 'Worn spark plugs or ignition coil pack failure',
        causeAr: 'تراكم الكربون، تآكل الفجوة الكهربائية، أو انقطاع عزل الملف.',
        causeEn: 'Carbon fouling, excessive electrode gap, or coil insulation breakdown.',
        severity: 'medium',
      },
      {
        symptomAr: 'إضاءة لمبة ضغط الزيت',
        symptomEn: 'Low oil pressure warning',
        faultAr: 'تآكل محامل المرفق أو ضعف مضخة الزيت',
        faultEn: 'Worn crankshaft bearings or weak oil pump',
        causeAr: 'تأخير تغيير الزيت، انخفاض مستواه، أو انسداد مصفاة السحب.',
        causeEn: 'Extended oil intervals, low oil level, or clogged pickup screen.',
        severity: 'high',
      },
    ],
    diagnostics: [
      {
        checkAr: 'اختبار ضغط الأسطوانات (Compression Test)',
        checkEn: 'Cylinder compression test',
        methodAr: 'فك شمعات الإشعال وتوصيل مقياس الضغط وتدوير المحرك.',
        methodEn: 'Remove spark plugs, thread compression gauge, crank engine.',
        expectedAr: 'تساوي الضغط بين الأسطوانات بفارق أقل من 10%.',
        expectedEn: 'Even readings across cylinders within 10% variance.',
      },
      {
        checkAr: 'فحص استواء رأس الأسطوانات وسطح الكتلة (Flatness Check)',
        checkEn: 'Cylinder head & block deck flatness check',
        methodAr: 'وضع مسطرة قياس طويلة على سطح الرأس والكتلة طولياً وعرضياً وقطرياً وقياس الخلوص بمقياس السمك (الفلر).',
        methodEn: 'Place a precision straightedge lengthwise, crosswise, and diagonally with feeler gauge blades.',
        expectedAr: 'التعرجات ضمن الحد المسموح في كتيب الصيانة (وإلا يلزم تجليخ السطح أو استبداله).',
        expectedEn: 'Warpage within OEM service limit; resurface or replace if exceeded.',
      },
      {
        checkAr: 'قياس قطر الأسطوانة الداخلي (Cylinder Bore)',
        checkEn: 'Cylinder bore diameter & taper measurement',
        methodAr: 'تصفير ساعة قياس الأقطار الداخلية على الميكرومتر ثم القياس في اتجاهين متعامدين عند 3 ارتفاعات (b, c, d) بين ن.م.ع ون.م.س.',
        methodEn: 'Zero dial bore gauge on micrometer, measure two perpendicular axes across heights b, c, d.',
        expectedAr: 'الفرق والتآكل ضمن حدود الكتالوج لتحديد صلاحية الخراطة أو تغيير القميص.',
        expectedEn: 'Taper and out-of-round within spec to determine honing/oversize or liner replacement.',
      },
      {
        checkAr: 'قراءة أعطال OBD-II والبيانات الحية',
        checkEn: 'OBD-II live telemetry & DTC scan',
        methodAr: 'توصيل جهاز الفحص لقراءة رموز التقطيع P0300 ونسبة الوقود.',
        methodEn: 'Connect scan tool to check P030x misfire codes and fuel trims.',
        expectedAr: 'صفر أعطال مسجلة وثبات نسبة الوقود حول ±5%.',
        expectedEn: 'Zero stored DTCs and short-term fuel trims within ±5%.',
      },
    ],
    repairStepsAr: [
      'استبدال شمعات الإشعال وملفات الإشعال التالفة وضبط الفجوة.',
      'تبديل الزيت والفلتر باستخدام اللزوجة الموصى بها من الصانع.',
      'تفريغ نظام التبريد وفحص الثرموستات واختبار التسرب بالضغط.',
      'في حالة تلف جوان الرأس، يتم فك الرأس وقياس الاستواء بالمسطرة والفلر وتجليخه أو استبداله وربط المسامير بتسلسل مفتاح العزم.',
    ],
    repairStepsEn: [
      'Replace faulty spark plugs and ignition coils with proper gap.',
      'Drain and refill engine oil and filter to OEM viscosity spec.',
      'Pressure-test cooling system and replace defective thermostat.',
      'If head gasket failed, remove head, verify deck flatness with straightedge/feeler gauge, replace gasket, and torque in sequence.',
    ],
    toolsAr: ['مسطرة قياس استواء', 'مقياس سمك (فلر)', 'ميكرومتر خارجي', 'ساعة قياس الأقطار الداخلية', 'مفتاح عزم دقيق', 'مقياس ضغط الأسطوانات'],
    toolsEn: ['Precision straightedge', 'Feeler gauge set', 'Outside micrometer', 'Dial bore gauge', 'Calibrated torque wrench', 'Compression gauge'],
    safetyTipsAr: [
      'انتظر حتى يبرد المحرك تماماً قبل فتح غطاء المبرد أو فك أي قطعة.',
      'افصل القطب السالب للبطارية قبل التعامل مع الأسلاك أو ملفات الإشعال.',
      'اعمل في مكان جيد التهوية لتجنب استنشاق غازات العادم السامة.',
    ],
    safetyTipsEn: [
      'Allow the engine to cool completely before opening radiator caps or hot components.',
      'Disconnect the negative battery terminal before servicing ignition wiring.',
      'Always work in a well-ventilated area to avoid exhaust gas exposure.',
    ],
    specs: [
      { labelAr: 'عدد الأسطوانات', labelEn: 'Cylinders', value: '8 (90° V)' },
      { labelAr: 'السعة التقريبية', labelEn: 'Displacement', value: '4.0 – 5.2 L' },
      { labelAr: 'القدرة النموذجية', labelEn: 'Typical Output', value: '450 – 650 HP' },
      { labelAr: 'زاوية وجه الصمام', labelEn: 'Valve Face Angle', value: '45°' },
      { labelAr: 'طرق إدارة الكامات', labelEn: 'Camshaft Drive Types', value: 'Gears / Chain / Belt' },
      { labelAr: 'نسبة الانضغاط', labelEn: 'Compression Ratio', value: '10.5:1 – 12.5:1' },
    ],
    quiz: [
      {
        id: 'q-v8-1',
        questionAr: 'في أي شوط داخل محرك الاحتراق الرباعي تنطلق الشرارة الكهربائية؟',
        questionEn: 'During which stroke of a four-stroke engine does the spark plug ignite?',
        optionsAr: ['شوط السحب', 'بداية شوط القدرة بعد الانضغاط', 'شوط العادم', 'نهاية شوط العادم'],
        optionsEn: ['Intake stroke', 'Start of Power stroke after Compression', 'Exhaust stroke', 'End of Exhaust stroke'],
        correctIndex: 1,
        explanationAr: 'تُطلق الشرارة قرب نهاية شوط الانضغاط لبدء شوط القدرة ودفع المكبس بقوة إلى الأسفل.',
        explanationEn: 'Ignition occurs near the top of the compression stroke to drive the power stroke downward.',
      },
      {
        id: 'q-v8-2',
        questionAr: 'ما الأداة المستخدمة لفحص استواء سطح رأس الأسطوانات وكتلة المحرك؟',
        questionEn: 'Which tools are used to inspect cylinder head and engine block deck flatness?',
        optionsAr: ['مسطرة قياس دقيقة ومقياس سمك (فلر)', 'مفتاح ربط عادي', 'مقياس حرارة بالأشعة فقط', 'مقياس ضغط الإطارات'],
        optionsEn: ['Precision straightedge and feeler gauge', 'Open-end spanner', 'Infrared thermometer only', 'Tire pressure gauge'],
        correctIndex: 0,
        explanationAr: 'يتم وضع مسطرة القياس طولياً وعرضياً وقطرياً وإدخال شفرات الفلر لقياس أي تعرج أو انبعاج.',
        explanationEn: 'A straightedge is placed longitudinally, transversely, and diagonally with feeler blades measuring gaps.',
      },
    ],
    references: [
      {
        title: 'محركات السيارات (عملي) — الوحدة الثانية: أجزاء محرك السيارة (172 تمر)',
        source: 'مرجع تدريبي عملي مرفق (71 صفحة)',
        year: 'PDF',
        url: '/assets/aistudio/___________________7579eff8.pdf',
      },
      { title: 'Internal Combustion Engine Fundamentals', source: 'John B. Heywood (McGraw-Hill)', year: '2018' },
      { title: 'Automotive Handbook', source: 'Bosch Engineering', year: '2022' },
    ],
    simulationId: 'piston_4stroke',
  },
  'car:engine_internals': {
    definitionAr:
      'المجموعة الميكانيكية الداخلية المتحركة وآليات التوقيت: المكابس وحلقاتها (الشنابر)، أذرع التوصيل وجلب المحمل (السبائك)، عمود المرفق (الكرنك) والحدافة، عمود الكامات، الصمامات وأدلتها ونوابضها والأصابع الغمازة وأذرع الدفع والروافع القلابة.',
    definitionEn:
      'Internal reciprocating assembly and valvetrain: pistons and rings (compression/oil), connecting rods and tri-metal bearing shells, crankshaft and flywheel, camshaft, valves, guides, nested springs, lifters, pushrods, and rocker arms.',
    primaryFunctionAr:
      'نقل الطاقة الحرارية من غرفة الاحتراق وتحويل الحركة الترددية للمكبس إلى عزم دوراني منتظم مع ضبط توقيت فتح وغلق الصمامات بدقة.',
    primaryFunctionEn:
      'Convert combustion gas pressure from reciprocating piston motion into smooth rotational torque while synchronizing intake and exhaust valve timing.',
    secondaryFunctionsAr: [
      'إحكام منع تسرب الغازات إلى علبة المرفق ومنع صعود الزيت لغرفة الاحتراق عبر الشنابر.',
      'توصيل الحرارة من رأس المكبس والصمامات إلى جدران الأسطوانة ودائرة التبريد والزيت.',
      'تخزين الطاقة الحركية في الحدافة لتمرير الأشواط غير الفعالة وحمل ترس بادئ الحركة (السلف).',
      'إدارة مضخة الوقود وموزع الإشعال ومضخة الزيت عبر عمود الكامات في المحركات التقليدية.',
    ],
    secondaryFunctionsEn: [
      'Seal combustion gases out of the crankcase and scrape excess lubricating oil off cylinder walls.',
      'Conduct extreme heat away from piston crowns and valve heads into cylinder walls and coolant.',
      'Store rotational inertia inside the flywheel across idle strokes and mount the starter ring gear.',
      'Drive auxiliary pumps and ignition distributor via camshaft gear lobes where equipped.',
    ],
    locationAr: 'داخل كتلة الأسطوانات وعلبة المرفق ورأس الأسطوانات.',
    locationEn: 'Housed inside the cylinder block, crankcase journals, and cylinder head valvetrain bay.',
    howItWorksStepsAr: [
      'يتحرك المكبس ترددياً ويُصمَّم قطر جذعه (الأسفل) أكبر قليلاً من قطر رأسه لتعويض التمدد الحراري الأعلى عند القمة، مع تحديد الجانب الفعال الأعظم (شوط القدرة) والأصغر (الانضغاط).',
      'تحكم حلقات الضغط (Compression Rings) إحكام الغازات بينما تكشط حلقات الزيت (Oil Scraper Rings) الزيت الزائد وتعيده لحوض الزيت.',
      'ينقل ذراع التوصيل القوة عبر بنز المكبس إلى عمود المرفق مع سبائك انزلاق متعددة الطبقات (ظهر فولاذي + برونز الرصاص Cu-Pb-Sn + معدن أبيض Pb-Sn).',
      'يحول عمود المرفق الحركة إلى دوران متزن (سكونياً وديناميكياً) وتثبت في نهايته الحدافة المسننة الحاملة للقابض وعلامات التوقيت.',
      'يدير عمود الكامات (بالتروس أو السلسلة مع شداد أو السير المسنن) الأصابع الغمازة وأذرع الدفع والروافع القلابة لفتح الصمامات بزاوية مقعد 45° وتغلقها نوابض مفردة أو مزدوجة متداخلة لمنع سقوط الصمام.',
    ],
    howItWorksStepsEn: [
      'Pistons taper with skirt diameter larger than crown diameter to compensate thermal expansion, handling major (power) and minor (compression) thrust sides.',
      'Compression rings seal high-pressure gases while oil scraper rings regulate cylinder wall oil film.',
      'Connecting rods link wrist pins to crankpins on tri-metal shells (steel backing, Cu-Pb-Sn lead bronze, Pb-Sn white metal).',
      'The statically and dynamically balanced crankshaft delivers rotation to the flywheel carrying clutch face, timing marks, and starter ring gear.',
      'The camshaft (driven via timing gears, chain + tensioner, or toothed belt) actuates lifters, pushrods, and rockers; single or dual nested springs snap valves back onto 45° seats.',
    ],
    physicalPrincipleAr:
      'تحويل الحركة الترددية إلى دورانية عبر آلية المرفق والذراع (Slider-Crank)، ومبدأ الموازنة الاستاتيكية والديناميكية، والانزلاق الهيدروديناميكي على طبقة زيت رقيقة فوق سبائك المحمل.',
    physicalPrincipleEn:
      'Slider-crank kinematics, static and dynamic shaft balancing, and hydrodynamic oil-film lubrication across precision bearing clearances.',
    principleTag: 'mechanical',
    materialsAr: [
      'سبائك ألمنيوم خفيفة ومقاومة للحرارة للمكبس',
      'حديد زهر أو فولاذ كرومي لحلقات المكبس (الشنابر)',
      'فولاذ مطروق لذراع التوصيل وعمود المرفق وعمود الكامات',
      'جلب المحمل: فولاذ خارجي + سبيكة برونز الرصاص (Cu-Pb-Sn) + سبيكة المعدن الأبيض (Pb-Sn)',
    ],
    materialsEn: [
      'Low-expansion aluminum alloy for pistons',
      'Cast iron / alloy steel piston rings',
      'Forged alloy steel for connecting rods, crankshaft, and camshaft',
      'Tri-metal bearing shells: steel backing + Cu-Pb-Sn lead bronze + Pb-Sn white metal',
    ],
    connectedPartsAr: ['كتلة الأسطوانات وقمصانها', 'رأس الأسطوانات وحشية الرأس', 'مضخة الزيت وحوض الزيت', 'الحدافة والقابض (الكلتش)'],
    connectedPartsEn: ['Engine block & liners', 'Cylinder head & gasket', 'Oil pump & oil pan', 'Flywheel & clutch assembly'],
    wearSignsAr: [
      'صوت طرق معدني حاد أو دق خفيف في أعلى المحرك نتيجة اتساع خلوص الصمامات أو تآكل السبائك.',
      'انخفاض ضغط الأسطوانات واستهلاك زائد للزيت مع دخان أزرق (تآكل الشنابر أو أدلة الصمامات).',
      'اهتزازات متسارعة عند دورات عالية بسبب انحناء أو عدم اتزان عمود المرفق.',
      'زيادة الخلوص الطرفي أو الجانبي أو الخلفي للشنابر مما يسبب تسرب الغازات أو ضخ الزيت للأعلى.',
    ],
    wearSignsEn: [
      'Metallic knock or top-end valve tick caused by excessive clearances or worn bearing shells.',
      'Low compression and blue smoke from worn piston rings or valve guides.',
      'High-RPM vibration indicating crankshaft bend or dynamic imbalance.',
      'Excessive ring end gap, side clearance, or back clearance causing blow-by or oil pumping.',
    ],
    faults: [
      {
        symptomAr: 'طرق خفيف متكرر في رأس المحرك خاصة عند البرودة',
        symptomEn: 'Repetitive top-end ticking, louder when cold',
        faultAr: 'خلل في ضبط خلوص الصمامات (Valve Clearance)',
        faultEn: 'Out-of-spec valve clearance',
        causeAr: 'تآكل طرف ساق الصمام أو حدبة الكامة أو انحلال صامولة زنق مسمار الضبط.',
        causeEn: 'Worn cam lobe/rocker tip or loosened locknut on the adjuster screw.',
        severity: 'medium',
      },
      {
        symptomAr: 'دخان أزرق وتراكم كربوني وزيادة استهلاك الزيت',
        symptomEn: 'Blue smoke, carbon fouling, and oil pumping',
        faultAr: 'اتساع خلوص الشنابر (طرفي/جانبي/خلفي) أو تآكل دليل الصمام',
        faultEn: 'Excessive piston ring gaps or worn valve guide clearance',
        causeAr: 'احتكاك عالٍ، ارتفاع حرارة غرفة الاحتراق، أو تلف حلقات كشط الزيت.',
        causeEn: 'Thermal wear, abrasive deposits, or collapsed oil scraper ring.',
        severity: 'high',
      },
      {
        symptomAr: 'طرق عميق في أسفل البلوك وهبوط ضغط الزيت',
        symptomEn: 'Deep bottom-end knocking and low oil pressure',
        faultAr: 'تآكل سبائك المحمل أو انحناء/خلوص طولي زائد في عمود المرفق',
        faultEn: 'Worn rod/main bearing shells or excessive crankshaft end play',
        causeAr: 'نقص التزييت أو اتساع خلوص ذراع التوصيل أو تآكل وردات امتصاص الدفع.',
        causeEn: 'Oil starvation, oversized bearing clearance, or worn thrust washers.',
        severity: 'high',
      },
    ],
    diagnostics: [
      {
        checkAr: 'ضبط خلوص الصمامات (Valve Clearance)',
        checkEn: 'Valve clearance adjustment (cold at TDC)',
        methodAr: 'تدوير عمود المرفق حتى يكون المكبس عند ن.م.ع في نهاية الانضغاط والكامة حرة، فك صامولة الزنق، إدخال الفلر بين الصمام والتكية ثم الربط.',
        methodEn: 'Set piston to TDC compression with cam lobe free, loosen locknut, insert feeler gauge, adjust, and retorque.',
        expectedAr: 'مطابقة خلوص السحب والعادم لقيم كتالوج الصيانة الخاص بالمحرك.',
        expectedEn: 'Intake and exhaust clearances match exact OEM factory catalog specs.',
      },
      {
        checkAr: 'قياس أبعاد المكبس وبنزه (Piston & Pin)',
        checkEn: 'Piston skirt & wrist pin measurement',
        methodAr: 'قياس قطر المكبس الخارجي بميكرومتر عند أسفل الجذع عمودياً على محور البنز، وقياس قطر فتحة البنز والبنز نفسه.',
        methodEn: 'Measure skirt diameter perpendicular to pin axis with outside micrometer; check pin bore and pin OD.',
        expectedAr: 'بقاء خلوص المكبس داخل الأسطوانة ضمن الحد المسموح واستبداله عند تجاوز التآكل.',
        expectedEn: 'Piston-to-wall clearance within OEM tolerance; replace piston or pin if worn.',
      },
      {
        checkAr: 'فحص الشنابر (طرفي / جانبي / خلفي / السمك)',
        checkEn: 'Piston ring clearances (end, side, back, thickness)',
        methodAr: 'إدخال الشنبر أفقياً في الأسطوانة لقياس الثغرة الطرفية بالفلر، وقياس الخلوص الجانبي داخل المجرى والسمك بالميكرومتر.',
        methodEn: 'Square ring in bore to measure end gap with feeler gauge; check groove side clearance and ring thickness.',
        expectedAr: 'ثغرة طرفية كافية للتمدد الحراري دون إغلاق كامل يمنع تجريح القميص، وأقل خلوص جانبي لمنع الطرق.',
        expectedEn: 'Sufficient end gap to prevent butting under heat without excessive blow-by or groove hammering.',
      },
      {
        checkAr: 'فحص عمود المرفق: الأقطار، الانحناء، والخلوص الطولي',
        checkEn: 'Crankshaft journals, runout & axial end play',
        methodAr: 'قياس الكراسي الثابتة والمتحركة بالميكرومتر، فحص الانحناء على كراسي V أو المخرطة بساعة القياس، وقياس الخلوص الطولي بقاعدة مغناطيسية.',
        methodEn: 'Measure main/rod journals, check bend/runout with dial indicator on V-blocks, verify axial end play with pry check.',
        expectedAr: 'تعديل الخلوص الطولي بوردات سميكة (Shims) والتأكد من الاتزان الاستاتيكي والديناميكي.',
        expectedEn: 'Adjust end play via thrust washers/shims; verify static and dynamic balance.',
      },
      {
        checkAr: 'فحص ذراع التوصيل، الصمامات، وعمود الكامات',
        checkEn: 'Con-rod big-end, valve guide & camshaft checks',
        methodAr: 'ربط مسامير غطاء الذراع بالعزم المقرر وقياس السبيكة في 3 اتجاهات، وفحص خلوص ساق الصمام بالدليل بالقاعدة المغناطيسية، وقياس حدبات وكراسي الكامات (A/B) وخلوصها الطولي.',
        methodEn: 'Torque rod cap and measure bore in 3 planes; measure valve stem wobble; check cam lobes/journals (A/B) & end play.',
        expectedAr: 'استبدال جلبة النهاية الصغرى أو السبائك أو دليل الصمام أو وردة دفع الكامة عند تجاوز حدود الكتيب.',
        expectedEn: 'Replace bushings, shells, guides, or camshaft thrust washer if readings exceed limits.',
      },
    ],
    repairStepsAr: [
      'تنظيف جميع الأجزاء جيداً بمواد التنظيف وتجفيفها بالهواء المضغوط قبل أي فحص ظاهري أو قياس.',
      'استبدال جلب المحمل (السبائك) أو وردات امتصاص الدفع إذا تجاوز الخلوص الطولي أو القطري مواصفات الكتيب.',
      'تجديد طقم الشنابر مع التأكد من الخلوص الطرفي والجانبي والخلفي وعدم تلاقي فتحات الشنابر.',
      'فحص علامات التوقيت على تروس/سلسلة/سير الكامات وإعادة ربط مسامير الأغطية والذراع بمفتاح العزم المعتمد.',
    ],
    repairStepsEn: [
      'Thoroughly clean and dry all components with compressed air prior to visual and dimensional inspection.',
      'Replace bearing shells or thrust washers wherever radial or axial play exceeds OEM specifications.',
      'Fit new piston rings after verifying end gap, side clearance, back clearance, and staggered gap orientation.',
      'Align timing marks on gears, chain, or toothed belt and torque all rod/main cap fasteners to spec.',
    ],
    toolsAr: [
      'ميكرومتر خارجي وداخلي',
      'ساعة قياس الأقطار الداخلية (Dial Bore Gauge)',
      'ساعة قياس بمغناطيس (Dial Indicator)',
      'مقياس السمك (فلر — Feeler Gauge)',
      'مفتاح عزم معتمد ومضبط',
      'كراسي ارتكاز V لفحص الانحناء والاتزان',
    ],
    toolsEn: [
      'Outside & inside micrometers',
      'Dial bore gauge',
      'Magnetic-base dial indicator',
      'Feeler gauge blades',
      'Calibrated torque wrench',
      'V-blocks for runout and balance checks',
    ],
    safetyTipsAr: [
      'تأكد من ارتداء نظارات السلامة عند استخدام الهواء المضغوط لتجفيف القنوات الزيتية.',
      'لا تدِر عمود المرفق أو الكامات بعنف أثناء الفحص وتجنب سقوط المكابس أو الأذرع على أسطح صلبة.',
      'اربط جميع مسامير النهاية الكبرى والكراسي الرئيسية بالتسلسل والعزم المحدد في كتيب الصيانة.',
    ],
    safetyTipsEn: [
      'Wear safety glasses whenever drying oil galleries with compressed air.',
      'Rotate shafts smoothly and protect precision journals, pistons, and rings from drops.',
      'Always torque bearing caps and connecting rod bolts strictly per factory sequence.',
    ],
    specs: [
      { labelAr: 'تركيب سبيكة المحمل', labelEn: 'Bearing Shell Layers', value: 'Steel + Cu-Pb-Sn + Pb-Sn' },
      { labelAr: 'أنواع حلقات المكبس', labelEn: 'Piston Ring Types', value: 'Compression & Oil Scraper' },
      { labelAr: 'خلوصات الشنابر المقاسة', labelEn: 'Measured Ring Clearances', value: 'End / Side / Back' },
      { labelAr: 'زاوية جلوس وجه الصمام', labelEn: 'Valve Seat Angle', value: '45°' },
      { labelAr: 'موازنة عمود المرفق', labelEn: 'Crankshaft Balance', value: 'Static & Dynamic' },
      { labelAr: 'طرق إدارة الكامات', labelEn: 'Camshaft Drives', value: 'Gears / Chain / Belt' },
    ],
    quiz: [
      {
        id: 'q-int-1',
        questionAr: 'لماذا يُصنّع قطر جذع المكبس (الأسفل) أكبر قليلاً من قطر رأسه (الأعلى)؟',
        questionEn: 'Why is the piston skirt diameter machined slightly larger than the crown diameter?',
        optionsAr: [
          'لتعويض التمدد الحراري الأكبر في رأس المكبس المواجه للاحتراق',
          'لتقليل سعة المحرك اللترية',
          'لزيادة تسرب الزيت إلى غرفة الاحتراق',
          'لتسهيل نزع الشنابر باليد',
        ],
        optionsEn: [
          'To compensate for higher thermal expansion at the hotter piston crown',
          'To reduce engine displacement',
          'To increase oil flow into combustion chamber',
          'To loosen piston ring tension',
        ],
        correctIndex: 0,
        explanationAr: 'يتعرض رأس المكبس لأعلى درجات الحرارة فيتمدد أكثر أثناء التشغيل، لذا يكون قطره أقل وهو بارد.',
        explanationEn: 'The piston crown experiences far higher combustion heat and expands more than the lower skirt.',
      },
      {
        id: 'q-int-2',
        questionAr: 'ماذا يحدث إذا انعدمت الثغرة الطرفية (End Gap) لحلقة المكبس أثناء سخونة المحرك؟',
        questionEn: 'What happens if the piston ring end gap closes completely when the engine heats up?',
        optionsAr: [
          'يتماس طرفا الحلقة ويبدأ تجريح جدار قميص الأسطوانة',
          'يزداد عمر البطارية',
          'ينخفض ضغط سائل التبريد',
          'يتحسن أداء الإشعال',
        ],
        optionsEn: [
          'The ring ends butt together and begin scoring the cylinder liner wall',
          'Battery lifespan increases',
          'Coolant pressure drops',
          'Spark ignition efficiency improves',
        ],
        correctIndex: 0,
        explanationAr: 'التمدد الحراري يضيّق ثغرة الشنبر، وإذا أُغلقت كلياً يتضغط الشنبر بشدة ويجرح جدار الأسطوانة.',
        explanationEn: 'Thermal expansion closes the gap; if zeroed out, radial pressure spikes and scores the bore.',
      },
    ],
    references: [
      {
        title: 'محركات السيارات (عملي) — الوحدة الثانية: أجزاء محرك السيارة (172 تمر)',
        source: 'مرجع تدريبي عملي مرفق (71 صفحة)',
        year: 'PDF',
        url: '/assets/aistudio/___________________7579eff8.pdf',
      },
      { title: 'Internal Combustion Engine Fundamentals', source: 'John B. Heywood (McGraw-Hill)', year: '2018' },
    ],
    simulationId: 'piston_4stroke',
  },
  'car:transmission': {
    definitionAr: 'علبة تروس متعددة النسب تنقل وتكيّف العزم وسرعة الدوران بين المحرك والمحور الدافع.',
    definitionEn: 'A multi-ratio gearbox that adapts rotational torque and speed between the engine crankshaft and the driven wheels.',
    primaryFunctionAr: 'توفير عزم عالٍ عند الانطلاق وسرعة دوران مريحة واقتصادية عند السرعات العالية.',
    primaryFunctionEn: 'Multiply torque at launch and optimize engine RPM at highway cruising speeds.',
    physicalPrincipleAr: 'نسب التروس الميكانيكية (τ_out = τ_in · N_out / N_in) ونقل العزم بالاحتكاك أو التعشيق.',
    physicalPrincipleEn: 'Mechanical gear ratios (τ_out = τ_in · N_out / N_in) and friction/dog-clutch torque coupling.',
    principleTag: 'mechanical',
    materialsAr: ['فولاذ كروم-نيكل مقسى سطحياً للتروس', 'غلاف ألمنيوم مصبوب'],
    materialsEn: ['Case-hardened Cr-Ni steel gears', 'Die-cast aluminum housing'],
    simulationId: 'gear_train',
  },
  'car:wheels_front': {
    definitionAr: 'مجموعة الإطار المطاطي والجنط المعدني وقرص المكابح المهوى مع الملقّط الهيدروليكي.',
    definitionEn: 'Front tire, lightweight alloy rim, ventilated brake rotor, and hydraulic clamping caliper assembly.',
    primaryFunctionAr: 'تحويل العزم والتوجيه إلى تماسك مع الطريق وتبديد طاقة الحركة بالحرارة عند الكبح.',
    primaryFunctionEn: 'Translate steering/torque into road grip and convert kinetic energy into heat during braking.',
    physicalPrincipleAr: 'الاحتكاك الجاف وقانون باسكال الهيدروليكي لنقل ضغط دواسة الفرامل إلى ملاقط الأقراص.',
    physicalPrincipleEn: 'Dry sliding friction combined with Pascal’s law of hydraulic pressure multiplication.',
    principleTag: 'hydraulic',
    simulationId: 'disc_brake',
  },
  'car:wheels_rear': {
    definitionAr: 'العجلات الخلفية الأعراض لنقل عزم الدفع وتحسين الاتزان الجانبي أثناء التسارع.',
    definitionEn: 'Wider rear wheels and ventilated disc brakes engineered to transfer drive torque and stabilize cornering.',
    physicalPrincipleAr: 'الاحتكاك وتبديد الطاقة الحركية حرارياً عبر الأقراص المهواة.',
    physicalPrincipleEn: 'Tractive friction and thermal kinetic dissipation through ventilated rotors.',
    principleTag: 'hydraulic',
    simulationId: 'disc_brake',
  },
  'jet_engine:fan_rotor': {
    definitionAr: 'مروحة سحب أمامية عريضة الشفرات تسحب كميات هائلة من الهواء لتوليد النسبة الكبرى من دفع المحرك التوربيني.',
    definitionEn: 'Wide-chord front titanium fan stage responsible for accelerating the majority of bypass airflow thrust.',
    primaryFunctionAr: 'توليد نحو 75–85% من إجمالي قوة الدفع وتمرير الهواء البارد حول قلب المحرك.',
    primaryFunctionEn: 'Generate 75–85% of total thrust via high-bypass cold air stream around the engine core.',
    physicalPrincipleAr: 'قانون نيوتن الثالث (رد الفعل) ومعادلة كمية الحركة للمائع: F = ṁ (v_exit − v_inlet).',
    physicalPrincipleEn: 'Newton’s third law and momentum thrust equation: F = ṁ (v_exit − v_inlet).',
    principleTag: 'thermodynamic',
    simulationId: 'centrifugal_pump',
  },
  'television:lcd_panel': {
    definitionAr: 'لوح العرض البلوري السائل/OLED الذي يضم ملايين البكسلات القابلة للتحكم كهربائياً لتشكيل الصورة الملونة.',
    definitionEn: 'Multi-million pixel electro-optical panel controlling light transmittance or organic emission per sub-pixel.',
    physicalPrincipleAr: 'تغيير استقطاب الضوء عبر البلورات السائلة أو الإشعاع الذاتي للثنائيات العضوية OLED.',
    physicalPrincipleEn: 'Electric-field light polarization modulation (LCD) or direct electroluminescence (OLED).',
    principleTag: 'optical',
  },
  'television:mainboard': {
    definitionAr: 'اللوحة الأم الإلكترونية التي تضم معالج الصورة والذاكرة ومداخل HDMI ودوائر فك التشفير.',
    definitionEn: 'Primary SoC logic PCB integrating image scaling, memory, HDMI interfaces, and smart OS processing.',
    physicalPrincipleAr: 'الدوائر الرقمية المنطقية ومعالجة الإشارات الفائقة السرعة عبر مسارات نحاسية معاوقة مضبوطة.',
    physicalPrincipleEn: 'High-speed digital CMOS logic and impedance-controlled differential copper signal traces.',
    principleTag: 'electronic',
  },
  'train:transformer': {
    definitionAr: 'محوّل كهربائي عالي القدرة مبرّد بالزيت يخفض جهد الخط العلوي (مثلاً 25kV) إلى جهد مناسب لمحركات الجر.',
    definitionEn: 'Heavy oil-cooled traction transformer stepping down overhead catenary voltage (e.g., 25 kV) for drive converters.',
    physicalPrincipleAr: 'قانون فاراداي للحث الكهرومغناطيسي: V₂ / V₁ = N₂ / N₁.',
    physicalPrincipleEn: 'Faraday’s law of electromagnetic induction: V₂ / V₁ = N₂ / N₁.',
    principleTag: 'electrical',
    simulationId: 'electric_motor',
  },
  'watch:gear_train': {
    definitionAr: 'مجموعة تروس نحاسية دقيقة تنقل الطاقة من برميل النابض الرئيسي نحو عجلة الإفلات بمعدلات سرعة متدرجة.',
    definitionEn: 'Precision brass wheel train stepping down mainspring torque and multiplying speed toward the escapement.',
    physicalPrincipleAr: 'نسب المسننات الدورانية ونقل العزم بأقل احتكاك ممكن عبر محامل الياقوت الصناعي.',
    physicalPrincipleEn: 'Constant-ratio involute gear meshing minimizing friction using synthetic ruby jewel bearings.',
    principleTag: 'mechanical',
    simulationId: 'gear_train',
  },
  'camera:sensor': {
    definitionAr: 'رقاقة CMOS الحساسة للضوء التي تحوّل الفوتونات الساقطة عبر العدسة إلى إشارات كهربائية رقمية.',
    definitionEn: 'Back-illuminated CMOS photodiode array converting incident optical photons into digital pixel charge.',
    physicalPrincipleAr: 'التأثير الكهروضوئي داخل أشباه الموصلات السيليكونية مع مصفوفة مرشحات الألوان (Bayer).',
    physicalPrincipleEn: 'Photoelectric electron-hole generation in silicon paired with a Bayer RGB color filter array.',
    principleTag: 'optical',
  },
};

function inferSimulation(part: PartSpec, model: ModelSpec): SimulationId | undefined {
  const key = `${part.id} ${part.nameEn} ${part.nameAr}`.toLowerCase();
  if (/engine_v8|piston|combust|powertrain|cylinder/.test(key)) return 'piston_4stroke';
  if (/gear|trans|rotor_shaft|bogie|drive_core/.test(key)) return 'gear_train';
  if (/wheel|brake|caliper|disc/.test(key) && model.category === 'land') return 'disc_brake';
  if (/motor|transformer|inverter|generator|alternator|pantograph/.test(key)) return 'electric_motor';
  if (/fan|turbine|impeller|pump|cooling/.test(key)) return 'centrifugal_pump';
  if (/compressor|hydraulic|valve/.test(key)) return 'air_compressor';
  return undefined;
}

function inferPrinciple(
  part: PartSpec,
  model: ModelSpec
): {
  tag: PartEncyclopediaEntry['principleTag'];
  ar: string;
  en: string;
} {
  const text = `${part.id} ${part.groupAr} ${part.nameEn} ${part.materialAr}`.toLowerCase();
  if (/pcb|board|chip|sensor|ic|tcon|cpu|vrm|controller|avionics|radar|display|screen|lcd|led/.test(text)) {
    return {
      tag: 'electronic',
      ar: 'الإلكترونيات الدقيقة ونقل الإشارات الرقمية والتناظرية عبر الموصلات وأشباه الموصلات.',
      en: 'Microelectronics and controlled analog/digital signal propagation across semiconductor junctions.',
    };
  }
  if (/battery|power|psu|motor|transformer|coil|cell|busbar|electrical|electric|light|headlight|pantograph|spark/.test(text)) {
    return {
      tag: 'electrical',
      ar: 'قوانين الكهرومغناطيسية وأوم والقدرة الكهربائية (P = V × I).',
      en: 'Electromagnetic induction, Ohm’s law, and electrical power transfer (P = V × I).',
    };
  }
  if (/lens|glass|prism|optic|crystal|mirror|dial|canopy|aperture|diffuser|reflector/.test(text)) {
    return {
      tag: 'optical',
      ar: 'البصريات الهندسية وقانون سنيل للانكسار والانعكاس وتوزيع الشدة الضوئية.',
      en: 'Geometric optics, Snell’s law of refraction, specular reflection, and luminance diffusion.',
    };
  }
  if (/engine|exhaust|combust|turbine|heater|boiler|cooling|radiator|thermal|fan|nozzle|fuel/.test(text)) {
    return {
      tag: 'thermodynamic',
      ar: 'الديناميكا الحرارية وانتقال الحرارة بالحمل والتوصيل والإشعاع وكفاءة التحويل الطاقي.',
      en: 'Thermodynamics, heat transfer (conduction/convection/radiation), and fluid enthalpy conversion.',
    };
  }
  if (/hydraulic|brake|pump|suspension|cylinder|tank|ballast|valve|pressure|fluid/.test(text)) {
    return {
      tag: 'hydraulic',
      ar: 'ميكانيكا الموائع وقانون باسكال لنقل القوى عبر السوائل غير القابلة للانضغاط.',
      en: 'Fluid mechanics and Pascal’s principle for force multiplication via incompressible fluids.',
    };
  }
  if (/gear|shaft|axle|spring|bolt|carrier|wheel|track|rotor|bearing|chain|clutch|escapement|trigger|magazine|pendulum|arm|boom/.test(text)) {
    return {
      tag: 'mechanical',
      ar: 'الميكانيكا الكلاسيكية وقوانين نيوتن وعزم الدوران (τ = r × F) وحفظ الطاقة.',
      en: 'Classical mechanics, Newton’s laws, torque transmission (τ = r × F), and energy conservation.',
    };
  }
  return {
    tag: 'structural',
    ar: `ميكانيكا المواد وتوزيع الإجهادات (σ = F / A) للحفاظ على صلابة ${model.nameAr}.`,
    en: `Strength of materials and stress distribution (σ = F / A) preserving structural rigidity of ${model.nameEn}.`,
  };
}

function buildDomainFaults(
  tag: PartEncyclopediaEntry['principleTag'],
  part: PartSpec
): FaultEntry[] {
  if (tag === 'electronic' || tag === 'electrical') {
    return [
      {
        symptomAr: `توقف مفاجئ أو عدم استجابة في ${part.nameAr}`,
        symptomEn: `Sudden loss of response in ${part.nameEn}`,
        faultAr: 'انقطاع مسار التغذية أو تلف مكثف/منظم جهد',
        faultEn: 'Open power rail or failed capacitor / voltage regulator',
        causeAr: 'تذبذب الجهد الكهربائي، ارتفاع درجة الحرارة، أو تقادم المكونات.',
        causeEn: 'Voltage surge, thermal stress, or component aging.',
        severity: 'high',
      },
      {
        symptomAr: 'ارتفاع حرارة السطح أو رائحة احتراق خفيفة',
        symptomEn: 'Excessive surface heat or faint burning odor',
        faultAr: 'قصر جزئي أو زيادة في التيار المسحوب',
        faultEn: 'Partial short circuit or excessive current draw',
        causeAr: 'تآكل العزل، تراكم الغبار، أو رطوبة داخل الدائرة.',
        causeEn: 'Insulation wear, dust accumulation, or moisture ingress.',
        severity: 'high',
      },
      {
        symptomAr: 'أداء متقطع أو تشويش في الإشارة',
        symptomEn: 'Intermittent behavior or signal noise',
        faultAr: 'ضعف نقاط اللحام أو ارتخاء الموصلات',
        faultEn: 'Cold solder joints or loose connector pins',
        causeAr: 'الاهتزازات المتكررة ودورات التمدد الحراري.',
        causeEn: 'Repeated vibration and thermal expansion cycles.',
        severity: 'medium',
      },
    ];
  }

  if (tag === 'optical') {
    return [
      {
        symptomAr: 'ضبابية في الصورة أو انخفاض التباين',
        symptomEn: 'Image haziness or reduced contrast',
        faultAr: 'تلوث السطح أو خدوش في الطبقة العاكسة/المضادة للانعكاس',
        faultEn: 'Surface contamination or damaged optical coating',
        causeAr: 'استخدام مواد تنظيف كيميائية غير مخصصة أو الغبار الكاشط.',
        causeEn: 'Improper cleaning solvents or abrasive dust.',
        severity: 'medium',
      },
      {
        symptomAr: 'انحراف في المحور أو عدم وضوح التركيز',
        symptomEn: 'Optical misalignment or focus drift',
        faultAr: 'تحرك طفيف في موضع التثبيت البصري',
        faultEn: 'Micro-shift in mounting collar alignment',
        causeAr: 'صدمات ميكانيكية أو ارتخاء براغي الضبط.',
        causeEn: 'Mechanical shock or loosened calibration fasteners.',
        severity: 'high',
      },
    ];
  }

  if (tag === 'thermodynamic' || tag === 'hydraulic') {
    return [
      {
        symptomAr: 'انخفاض الضغط أو ضعف الكفاءة الحرارية/التدفقية',
        symptomEn: 'Pressure drop or reduced thermal/flow efficiency',
        faultAr: 'تلف موانع التسرب (Seals/O-rings) أو انسداد جزئي',
        faultEn: 'Worn seals/O-rings or partial internal blockage',
        causeAr: 'تآكل المطاط بالحرارة، رواسب كلسية، أو إهمال تغيير المرشحات.',
        causeEn: 'Heat-aged elastomers, mineral deposits, or overdue filter changes.',
        severity: 'high',
      },
      {
        symptomAr: 'ضوضاء أو اهتزازات غير طبيعية أثناء العمل',
        symptomEn: 'Unusual vibration or humming during operation',
        faultAr: 'تجويف هوائي (Cavitation) أو اختلال في التوازن',
        faultEn: 'Cavitation or rotational imbalance',
        causeAr: 'دخول هواء إلى المسار أو تآكل الشفرات/المحامل.',
        causeEn: 'Air ingress or blade/bearing wear.',
        severity: 'medium',
      },
    ];
  }

  return [
    {
      symptomAr: `تآكل واضح أو ارتخاء ميكانيكي في ${part.nameAr}`,
      symptomEn: `Visible wear or mechanical play in ${part.nameEn}`,
      faultAr: 'إجهاد كلل معدني أو نقص في التزييت',
      faultEn: 'Material fatigue or insufficient lubrication',
      causeAr: 'الأحمال الزائدة، التشغيل المستمر لفترات طويلة، أو الاحتكاك الجاف.',
      causeEn: 'Overloading, prolonged continuous duty, or dry friction.',
      severity: 'medium',
    },
    {
      symptomAr: 'صدور صوت صرير أو طقطقة أثناء الحركة',
      symptomEn: 'Squeaking or clicking noise under motion',
      faultAr: 'تضرر المحامل أو انحراف في محاذاة التثبيت',
      faultEn: 'Damaged bearings or mounting misalignment',
      causeAr: 'تلف المسننات، ارتخاء مسامير التثبيت، أو دخول شوائب.',
      causeEn: 'Gear tooth pitting, loose fasteners, or debris ingress.',
      severity: 'high',
    },
  ];
}

function buildDomainDiagnostics(tag: PartEncyclopediaEntry['principleTag']): DiagnosticStep[] {
  if (tag === 'electronic' || tag === 'electrical') {
    return [
      {
        checkAr: 'فحص الاستمرارية والجهد الكهربائي',
        checkEn: 'Continuity & rail voltage check',
        methodAr: 'استخدام مقياس متعدد (Multimeter) على نقاط التغذية الرئيسية.',
        methodEn: 'Probe primary power rails using a calibrated digital multimeter.',
        expectedAr: 'مطابقة الجهد للقيمة الاسمية بهامش ±5%.',
        expectedEn: 'Measured voltage within ±5% of nominal rating.',
      },
      {
        checkAr: 'الفحص الحراري والبصري للوحة',
        checkEn: 'Visual & thermal IR inspection',
        methodAr: 'البحث عن مكثفات منتفخة أو نقاط ساخنة شاذة بالكاميرا الحرارية.',
        methodEn: 'Inspect for bulging capacitors, burnt traces, or abnormal IR hotspots.',
        expectedAr: 'عدم وجود أي علامات احتراق أو حرارة موضعية مفرطة.',
        expectedEn: 'Clean board surface with uniform operating temperature.',
      },
    ];
  }

  if (tag === 'optical') {
    return [
      {
        checkAr: 'اختبار الاستقامة البصرية ونقاء السطح',
        checkEn: 'Optical alignment & surface clarity check',
        methodAr: 'تسليط ضوء مائل وفحص صورة نمط اختباري قياسي.',
        methodEn: 'Illuminate at grazing angle and inspect a calibrated test chart.',
        expectedAr: 'صورة حادة من المركز إلى الحواف بدون انعكاسات أو هالات.',
        expectedEn: 'Sharp center-to-edge resolution with no ghosting or haze.',
      },
    ];
  }

  return [
    {
      checkAr: 'الفحص البصري وقياس الخلوص والمحاذاة',
      checkEn: 'Visual inspection & clearance measurement',
      methodAr: 'فحص التشققات السطحية وقياس الخلوص بمقياس الفيلر أو الساعة القياسية.',
      methodEn: 'Inspect for hairline cracks and measure play using a dial indicator or feeler gauge.',
      expectedAr: 'ثبات الأبعاد وغياب أي تشوه أو شرخ أو لعب غير مسموح.',
      expectedEn: 'Dimensions within tolerance with zero cracks or excessive play.',
    },
    {
      checkAr: 'اختبار التشغيل والاستماع للاهتزازات',
      checkEn: 'Operational load & vibration check',
      methodAr: 'تشغيل المنظومة تدريجياً ومراقبة الصوت والحرارة ومؤشر العزم.',
      methodEn: 'Run progressively under light load monitoring acoustics, heat, and torque.',
      expectedAr: 'حركة سلسة، درجة حرارة مستقرة، وعدم صدور أصوات معدنية.',
      expectedEn: 'Smooth motion, stable temperature, and no metallic knocking.',
    },
  ];
}

function buildDomainTools(tag: PartEncyclopediaEntry['principleTag']): { ar: string[]; en: string[] } {
  if (tag === 'electronic' || tag === 'electrical') {
    return {
      ar: ['جهاز أفوميتر رقمي', 'مكواة لحام دقيقة', 'سوار تفريغ كهرباء ساكنة ESD', 'عدسة فحص مكبرة'],
      en: ['Digital multimeter', 'Fine-tip soldering station', 'ESD anti-static wrist strap', 'Inspection magnifier'],
    };
  }
  if (tag === 'optical') {
    return {
      ar: ['منفاخ هواء نظيف', 'مناديل ألياف دقيقة بصرية', 'سائل تنظيف عدسات معتمد', 'مفكات دقيقة'],
      en: ['Air dust blower', 'Optical microfiber wipes', 'Lens-safe cleaning fluid', 'Precision driver kit'],
    };
  }
  if (tag === 'hydraulic' || tag === 'thermodynamic') {
    return {
      ar: ['مقياس ضغط', 'طقم مفاتيح ربط ومعايرة', 'وعاء تصريف سوائل آمن', 'قفازات مقاومة للحرارة'],
      en: ['Pressure gauge kit', 'Torque & metric wrenches', 'Fluid drain pan', 'Heat-resistant gloves'],
    };
  }
  return {
    ar: ['مفتاح عزم دقيق', 'طقم مفاتيح سداسية وبوكس', 'مسطرة قياس/قدمة ذات ورنية', 'شحم أو زيت صناعي مناسب'],
    en: ['Calibrated torque wrench', 'Metric hex & socket set', 'Vernier caliper', 'OEM-grade lubricant'],
  };
}

export function getPartEncyclopedia(
  model: ModelSpec,
  part: PartSpec,
  customMeta?: CustomPartInput
): PartEncyclopediaEntry {
  const key = `${model.id}:${part.id}`;
  const override = BESPOKE_ENTRIES[key] ?? {};
  const principle = inferPrinciple(part, model);
  const tag = override.principleTag ?? principle.tag;
  const simId = override.simulationId ?? inferSimulation(part, model);
  const tools = buildDomainTools(tag);
  const connected = model.parts
    .filter((p) => p.id !== part.id)
    .slice(0, 3);

  const customFaults: FaultEntry[] = customMeta?.faultAr
    ? [
        {
          symptomAr: customMeta.faultAr,
          symptomEn: customMeta.faultAr,
          faultAr: customMeta.faultAr,
          faultEn: customMeta.faultAr,
          causeAr: customMeta.causeAr || 'تحقق من ظروف التشغيل والتحميل الدوري.',
          causeEn: customMeta.causeAr || 'Verify operating load and periodic service conditions.',
          severity: 'medium',
        },
      ]
    : [];

  return {
    partId: part.id,
    partNumber: part.number,
    nameAr: part.nameAr,
    nameEn: part.nameEn,
    groupAr: part.groupAr,
    groupEn: part.groupAr,
    definitionAr:
      override.definitionAr ??
      `${part.nameAr} (${part.nameEn}) هو أحد المكونات الأساسية ضمن منظومة «${part.groupAr}» في ${model.nameAr}. ${part.descriptionAr}`,
    definitionEn:
      override.definitionEn ??
      `${part.nameEn} is a core functional sub-assembly inside the ${model.nameEn}, engineered from ${part.materialAr} to sustain operational reliability and precision.`,
    primaryFunctionAr: override.primaryFunctionAr ?? part.descriptionAr,
    primaryFunctionEn:
      override.primaryFunctionEn ??
      `Serves as the primary mechanical/functional element responsible for the ${part.nameEn} stage within ${model.nameEn}.`,
    secondaryFunctionsAr: override.secondaryFunctionsAr ?? [
      `دعم وتكامل الأجزاء المجاورة داخل قسم ${part.groupAr}.`,
      `المساهمة في استقرار الأداء وتقليل الاهتزازات أو الفاقد الطاقي.`,
    ],
    secondaryFunctionsEn: override.secondaryFunctionsEn ?? [
      `Supports structural alignment with adjacent assemblies in ${model.nameEn}.`,
      `Improves operational efficiency, damping, and service life.`,
    ],
    locationAr:
      override.locationAr ??
      `يتموضع ضمن طبقة «${part.groupAr}» (ترتيب التجميع #${part.explodeOrder}) داخل هيكل ${model.nameAr}.`,
    locationEn:
      override.locationEn ??
      `Located in assembly layer #${part.explodeOrder} inside the ${model.nameEn} structure.`,
    howItWorksStepsAr: override.howItWorksStepsAr ?? [
      `يستقبل ${part.nameAr} المدخل الميكانيكي أو الطاقي من الأجزاء المرتبطة به.`,
      `يتفاعل التصميم الداخلي وفق مبدأ ${tag === 'electronic' ? 'تنظيم الإشارة الكهربائية' : tag === 'optical' ? 'توجيه الأشعة الضوئية' : tag === 'hydraulic' ? 'نقل الضغط المائعي' : 'نقل العزم وتوزيع الأحمال'}.`,
      `يُخرِج الاستجابة المطلوبة بدقة إلى المرحلة التالية في منظومة ${model.nameAr}.`,
    ],
    howItWorksStepsEn: override.howItWorksStepsEn ?? [
      `Receives mechanical, fluid, optical, or electrical input from adjacent sub-assemblies.`,
      `Processes the input according to its governing engineering principle (${tag}).`,
      `Delivers the calibrated output to the next stage of ${model.nameEn}.`,
    ],
    physicalPrincipleAr: override.physicalPrincipleAr ?? principle.ar,
    physicalPrincipleEn: override.physicalPrincipleEn ?? principle.en,
    principleTag: tag,
    materialsAr: override.materialsAr ?? part.materialAr.split(' و').map((m) => m.trim()),
    materialsEn: override.materialsEn ?? [part.materialAr],
    connectedPartsAr:
      override.connectedPartsAr ?? connected.map((c) => `${c.number} · ${c.nameAr}`),
    connectedPartsEn:
      override.connectedPartsEn ?? connected.map((c) => `${c.number} · ${c.nameEn}`),
    installStepsAr: override.installStepsAr ?? [
      'نظّف أسطح التلامس وتأكد من خلوها من الأتربة والزيوت الزائدة.',
      `ضع ${part.nameAr} بمحاذاته الهندسية الدقيقة مع الأجزاء المجاورة.`,
      'ثبّت المسامير أو المشابك بالتتابع المتقاطع وبعزم الربط الموصى به.',
      'أجرِ فحصاً تشغيلياً أولياً للتأكد من غياب أي اهتزاز أو تسريب.',
    ],
    installStepsEn: override.installStepsEn ?? [
      'Clean mating surfaces thoroughly before positioning.',
      `Align ${part.nameEn} precisely with reference pins and adjacent assemblies.`,
      'Tighten fasteners in a cross pattern to OEM torque specification.',
      'Perform a low-load functional test to confirm smooth operation.',
    ],
    removeStepsAr: override.removeStepsAr ?? [
      'افصل مصدر الطاقة الكهربائية أو حرر الضغط الهيدروليكي قبل البدء.',
      'سجّل مواضع الكابلات أو الأنابيب المتصلة بالقطعة.',
      'فك أدوات التثبيت تدريجياً لتفادي أي التواء أو إجهاد على الهيكل.',
      'اسحب القطعة بحذر وضعها على سطح عمل نظيف ومحمي.',
    ],
    removeStepsEn: override.removeStepsEn ?? [
      'Disconnect power sources and safely relieve stored pressure.',
      'Label or photograph all harness and fluid line connections.',
      'Loosen fasteners evenly to avoid warping the housing.',
      'Withdraw the component carefully onto a clean protective bench.',
    ],
    wearSignsAr: override.wearSignsAr ?? [
      'تغيّر في الصوت أو ظهور اهتزازات غير معتادة أثناء التشغيل.',
      'علامات تآكل أو شروخ دقيقة أو تغير لون بسبب الحرارة الزائدة.',
      'انخفاض تدريجي في دقة الأداء أو كفاءة التحويل.',
    ],
    wearSignsEn: override.wearSignsEn ?? [
      'Unusual acoustic noise or emerging vibration during operation.',
      'Visible wear marks, micro-cracks, or heat discoloration.',
      'Gradual decline in precision or output efficiency.',
    ],
    faults: [...customFaults, ...(override.faults ?? buildDomainFaults(tag, part))],
    diagnostics: override.diagnostics ?? buildDomainDiagnostics(tag),
    repairStepsAr: customMeta?.repairAr
      ? [customMeta.repairAr, 'أعد المعايرة وتحقق من الأداء بعد الإصلاح.']
      : override.repairStepsAr ?? [
          'عزل العطل عبر خطوات التشخيص واستبعاد الأسباب الثانوية.',
          'تنظيف أو إصلاح السطوح والوصلات التالفة أو استبدال القطعة ببديل مطابق.',
          'تزييت الأجزاء المتحركة أو تأمين العزل الكهربائي وفق النوع.',
          'اختبار الأداء تحت حمل تدريجي للتأكد من عودة المواصفات القياسية.',
        ],
    repairStepsEn: override.repairStepsEn ?? [
      'Isolate the root cause through structured diagnostic testing.',
      'Clean, service, or replace damaged elements with spec-matched parts.',
      'Apply proper lubrication or electrical insulation.',
      'Verify full restoration via progressive operational testing.',
    ],
    toolsAr: override.toolsAr ?? tools.ar,
    toolsEn: override.toolsEn ?? tools.en,
    safetyTipsAr: override.safetyTipsAr ?? [
      'افصل مصدر الطاقة وتأكد من تفريغ الشحنات أو الضغوط قبل الصيانة.',
      'استخدم معدات الوقاية الشخصية المناسبة (نظارات سلامة وقفازات).',
      'التزم بدليل الصيانة وعزم الربط الصحيح ولا تجبر القطع على التركيب بالقوة.',
    ],
    safetyTipsEn: override.safetyTipsEn ?? [
      'Isolate power and verify zero stored pressure/charge prior to service.',
      'Wear appropriate PPE including safety glasses and gloves.',
      'Follow calibrated torque specifications; never force misaligned parts.',
    ],
    specs: override.specs ?? [
      { labelAr: 'رمز القطعة', labelEn: 'Part Code', value: `${model.code}-${part.number}` },
      { labelAr: 'المادة الأساسية', labelEn: 'Primary Material', value: part.materialAr },
      { labelAr: 'المجموعة الوظيفية', labelEn: 'Subsystem', value: part.groupAr },
      { labelAr: 'مقياس الرسم', labelEn: 'Model Scale', value: model.scaleLabel },
      { labelAr: 'الحقبة/الجيل', labelEn: 'Generation / Era', value: model.era },
      { labelAr: 'ترتيب التفكيك', labelEn: 'Explode Layer', value: `#${part.explodeOrder}` },
    ],
    quiz: override.quiz ?? [
      {
        id: `q-${model.id}-${part.id}`,
        questionAr: `ما الوظيفة الأساسية لقطعة «${part.nameAr}» داخل ${model.nameAr}؟`,
        questionEn: `What is the primary role of "${part.nameEn}" in ${model.nameEn}?`,
        optionsAr: [
          part.descriptionAr.length > 72 ? `${part.descriptionAr.slice(0, 72)}...` : part.descriptionAr,
          'تُستخدم للتزيين الخارجي فقط ولا تؤثر على التشغيل.',
          'تعمل كخزان وقود احتياطي منفصل في كل الحالات.',
          'مكوّن ثابت لا يتأثر بأي إجهاد أو حرارة.',
        ],
        optionsEn: [
          `Core functional element of the ${part.groupAr} subsystem.`,
          'Purely decorative cover with zero mechanical role.',
          'Standalone backup fuel reservoir.',
          'Unstressed static spacer unaffected by heat.',
        ],
        correctIndex: 0,
        explanationAr: `الإجابة الصحيحة تعكس الدور الهندسي الفعلي لـ ${part.nameAr} ضمن قسم ${part.groupAr}.`,
        explanationEn: `Correct: ${part.nameEn} serves as a functional assembly inside ${model.nameEn}.`,
      },
    ],
    references: customMeta?.reference
      ? [{ title: customMeta.reference, source: 'User Contribution', year: '2026' }]
      : override.references ?? [
          { title: 'Standard Handbook for Mechanical Engineers', source: 'Marks / McGraw-Hill', year: '2020' },
          { title: 'Engineering Design & Maintenance Atlas', source: 'MIQYAS Technical Archive', year: '2025' },
        ],
    simulationId: simId,
  };
}
