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
    ],
    locationAr: 'المنتصف الخلفي فوق الشاصيه القاعدي مباشرةً ومرتبط أمامياً بناقل الحركة.',
    locationEn: 'Mid-rear bay mounted directly on the structural chassis frame ahead of the transaxle.',
    howItWorksStepsAr: [
      'شوط السحب: ينزل المكبس للأسفل ويدخل خليط الهواء والوقود عبر صمام السحب المفتوح.',
      'شوط الانضغاط: يصعد المكبس للأعلى ضاغطاً الخليط لرفع حرارته وضغطه.',
      'شوط القدرة: تُطلق شمعة الإشعال شرارة فيتمدد الغاز بقوة ويدفع المكبس للأسفل لتدوير عمود المرفق.',
      'شوط العادم: يفتح صمام العادم ويطرد المكبس الغازات المحترقة نحو مشعب العادم.',
    ],
    howItWorksStepsEn: [
      'Intake stroke: Piston descends as the intake valve opens to draw in the air-fuel charge.',
      'Compression stroke: Piston rises with both valves closed, raising mixture pressure and temperature.',
      'Power stroke: Spark plug ignites the compressed charge, driving the piston down to spin the crankshaft.',
      'Exhaust stroke: Exhaust valve opens while the piston rises to expel spent combustion gases.',
    ],
    physicalPrincipleAr: 'الديناميكا الحرارية (دورة أوتو رباعية الأشواط) وميكانيكا الآليات المنزلقة-المرفقية (Slider-Crank).',
    physicalPrincipleEn: 'Thermodynamics (four-stroke Otto cycle) combined with slider-crank rigid body kinematics.',
    principleTag: 'thermodynamic',
    materialsAr: ['سبيكة ألمنيوم للبلوك والرأس', 'فولاذ مطروق لعمود المرفق', 'حديد زهر لبطانات الأسطوانات'],
    materialsEn: ['Cast aluminum alloy block & heads', 'Forged steel crankshaft', 'Cast-iron cylinder liners'],
    connectedPartsAr: ['ناقل الحركة وعمود الإدارة', 'منظومة العادم المزدوجة', 'الشاصيه القاعدي'],
    connectedPartsEn: ['Gearbox & Driveshaft', 'Dual Exhaust System', 'Floor Chassis Frame'],
    wearSignsAr: ['دخان أزرق أو أسود كثيف من العادم.', 'طرقات معدنية مسموعة داخل البلوك.', 'انخفاض ملحوظ في التسارع واستهلاك مرتفع للزيت.'],
    wearSignsEn: ['Blue or heavy black exhaust smoke.', 'Metallic knocking noises under load.', 'Noticeable power loss and elevated oil consumption.'],
    faults: [
      {
        symptomAr: 'ارتفاع سريع في درجة حرارة المحرك',
        symptomEn: 'Rapid engine overheating',
        faultAr: 'خلل في دائرة التبريد أو تلف جوان الرأس',
        faultEn: 'Cooling circuit failure or blown head gasket',
        causeAr: 'تسرب سائل التبريد، تعطل الثرموستات، أو تلف مروحة المبرد.',
        causeEn: 'Coolant leak, stuck thermostat, or failed cooling fan.',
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
      'في حالة تلف جوان الرأس، يتم فك الرأس وقياس الاستواء واستبدال الحشية مع الربط بمفتاح عزم.',
    ],
    repairStepsEn: [
      'Replace faulty spark plugs and ignition coils with proper gap.',
      'Drain and refill engine oil and filter to OEM viscosity spec.',
      'Pressure-test cooling system and replace defective thermostat.',
      'If head gasket failed, remove head, verify flatness, replace gasket, torque in sequence.',
    ],
    toolsAr: ['مقياس ضغط الأسطوانات', 'مفتاح عزم دقيق', 'جهاز فحص OBD-II', 'طقم مفاتيح بوكس'],
    toolsEn: ['Compression gauge', 'Calibrated torque wrench', 'OBD-II scanner', 'Metric socket set'],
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
      { labelAr: 'سرعة الدوران القصوى', labelEn: 'Redline RPM', value: '7,200 – 8,500 RPM' },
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
    ],
    references: [
      { title: 'Internal Combustion Engine Fundamentals', source: 'John B. Heywood (McGraw-Hill)', year: '2018' },
      { title: 'Automotive Handbook', source: 'Bosch Engineering', year: '2022' },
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
