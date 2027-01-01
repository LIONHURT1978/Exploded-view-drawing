import type {
  ArchetypeId,
  CategoryId,
  ModelSpec,
  ParametricConfig,
  PartSpec,
} from '@/src/types/exploded';

type BaseCat = Exclude<CategoryId, 'all' | 'favorites'>;

interface ItemSeed {
  ar: string;
  en: string;
  arch: ArchetypeId;
  scale?: string;
  era?: string;
}

interface VariantSeed {
  ar: string;
  en: string;
  eraShift: number;
  primary?: number;
  secondary?: number;
  accent?: number;
  sx?: number;
  sy?: number;
  sz?: number;
}

interface CategoryBlueprints {
  id: BaseCat;
  prefix: string;
  labelAr: string;
  defaultCamera: [number, number, number];
  defaultTarget: [number, number, number];
  palettes: [number, number, number][];
  baseItems: ItemSeed[];
  variants: VariantSeed[];
  targetCount: number;
}

// Deterministic pseudo-random helper
function seededRand(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

// Domain-authentic part manifests per 3D archetype (8–10 parts each matching parametric.ts)
const ARCHETYPE_PARTS: Record<ArchetypeId, Omit<PartSpec, 'explodeOrder'>[]> = {
  vehicle_sedan: [
    { id: 'chassis', number: '01', nameAr: 'الشاصيه القاعدي', nameEn: 'Main Chassis Frame', materialAr: 'فولاذ وألمنيوم', groupAr: 'الهيكل', descriptionAr: 'المنصة الهيكلية السفلية الحاملة لجميع أنظمة الحركة والمقصورة.' },
    { id: 'body_shell', number: '02', nameAr: 'الهيكل الخارجي', nameEn: 'Outer Body Shell', materialAr: 'صفائح ألمنيوم مطلية', groupAr: 'الهيكل', descriptionAr: 'الغلاف الانسيابي المصمم لتوزيع الأحمال وتقليل مقاومة الهواء.' },
    { id: 'glass_cabin', number: '03', nameAr: 'الزجاج والمقصورة العلوية', nameEn: 'Cabin Glasshouse', materialAr: 'زجاج مصفح', groupAr: 'الهيكل', descriptionAr: 'الزجاج الأمامي والخلفي والجانبي المحيط بالمقصورة.' },
    { id: 'powertrain', number: '04', nameAr: 'وحدة الدفع والمحرك', nameEn: 'Powertrain Core', materialAr: 'سبيكة ألمنيوم', groupAr: 'القوة', descriptionAr: 'مصدر العزم الدوراني المتصل بمنظومة نقل الحركة والمبرد.' },
    { id: 'interior', number: '05', nameAr: 'المقاعد ولوحة القيادة', nameEn: 'Interior Cabin Deck', materialAr: 'بوليمر وأقمشة', groupAr: 'الداخلية', descriptionAr: 'مجموعة المقاعد ووحدة التوجيه وشاشات التحكم الداخلية.' },
    { id: 'suspension', number: '06', nameAr: 'المحاور ونظام التعليق', nameEn: 'Axles & Suspension', materialAr: 'فولاذ مقوى', groupAr: 'التعليق', descriptionAr: 'أذرع ونوابض امتصاص الصدمات وتوزيع التوازن على العجلات.' },
    { id: 'wheels', number: '07', nameAr: 'مجموعة العجلات والمكابح', nameEn: 'Wheels & Brake Set', materialAr: 'مطاط وسبائك خفيفة', groupAr: 'الحركة', descriptionAr: 'الإطارات الأربعة والجنوط وأقراص المكابح الميكانيكية.' },
    { id: 'lights_trim', number: '08', nameAr: 'وحدات الإضاءة والشبك', nameEn: 'Lighting & Front Grille', materialAr: 'بولي كربونات وLED', groupAr: 'الكهرباء', descriptionAr: 'المصابيح الأمامية والخلفية وشبك التهوية الأمامي.' },
  ],
  heavy_truck: [
    { id: 'ladder_chassis', number: '01', nameAr: 'شاصيه السلم الفولاذي والعوارض', nameEn: 'Steel Ladder Frame & Crossmembers', materialAr: 'فولاذ مقوى مجلفن', groupAr: 'الشاصيه', descriptionAr: 'عارضتان طوليتان على شكل حرف C مع 7 عوارض عرضية وبراغي تثبيت سداسية وواقي خلفي مضاد للانزلاق.' },
    { id: 'cab_shell', number: '02', nameAr: 'كابينة القيادة والشبك والمصد والدرجات', nameEn: 'Cab-Over Shell, Grille & Steps', materialAr: 'فولاذ مطلي وألمنيوم', groupAr: 'الكابينة', descriptionAr: 'هيكل كابينة أوروبية أمامية مع شبك تبريد بشرائح كرومية ومصد ثقيل بمصابيح LED ودرجات صعود مضادة للانزلاق.' },
    { id: 'cab_glass', number: '03', nameAr: 'الزجاج البانورامي والمرايا والمسّاحات', nameEn: 'Windshield, Mirrors & Wipers', materialAr: 'زجاج مصفح وفولاذ', groupAr: 'الكابينة', descriptionAr: 'زجاج أمامي واسع، حاجب شمس بمصابيح كهرمانية، مسّاحتان مزدوجتان، ومرايا جانبية واسعة الزاوية على أذرع أنبوبية.' },
    { id: 'cab_interior', number: '04', nameAr: 'المقصورة الداخلية والمقاعد والسرير', nameEn: 'Air-Ride Seats, Dash & Sleeper', materialAr: 'جلد ونسيج وبوليمر', groupAr: 'الداخلية', descriptionAr: 'مقعدان هوائيان مريحان، مقود شاحنة كبير، لوحة عدادات رقمية، وسرير استراحة خلفي للسائق.' },
    { id: 'cargo_box', number: '05', nameAr: 'صندوق الشحن والأبواب الخلفية المزدوجة', nameEn: 'Corrugated Cargo Box & Doors', materialAr: 'ألمنيوم مضلع وفولاذ', groupAr: 'الحمولة', descriptionAr: 'حاوية نقل معزولة بأضلاع تقوية جانبية، إطارات ألمنيوم، ومصدات مطاطية وأبواب خلفية بأقفال فولاذية عمودية.' },
    { id: 'roof_fairing', number: '06', nameAr: 'موجّه الهواء العلوي والأبواق', nameEn: 'Aero Roof Deflector & Air Horns', materialAr: 'ألياف مركبة وكروم', groupAr: 'الديناميكا الهوائية', descriptionAr: 'سبويلر هوائي علوي يقلل مقاومة الرياح مع زعانف جانبية وأبواق هوائية كرومية وشريط تحذير كهرماني.' },
    { id: 'powertrain', number: '07', nameAr: 'وحدة الدفع والتروس وعمود الإدارة', nameEn: 'Electric Drive Unit & Driveshaft', materialAr: 'ألمنيوم وفولاذ مطروق', groupAr: 'القوة', descriptionAr: 'محرك كهربائي/منظومة دفع مزعنفة مع علبة تروس تخفيض متعشقة وعمود إدارة بوصلات صليبية نحو المحاور الخلفية.' },
    { id: 'battery_pack', number: '08', nameAr: 'حزم البطاريات الجانبية وكابلات الجهد', nameEn: 'Chassis Battery Packs & HV Cables', materialAr: 'خلايا ليثيوم وألمنيوم', groupAr: 'الطاقة', descriptionAr: 'وحدتا بطاريات عالية السعة مثبتتان على جانبي الشاصيه مع كابلات برتقالية مدرّعة عالية الجهد.' },
    { id: 'cooling_system', number: '09', nameAr: 'المبرد الأمامي والمراوح والخراطيم', nameEn: 'Radiator, Dual Fans & Hoses', materialAr: 'ألمنيوم وسيليكون مقوى', groupAr: 'التبريد', descriptionAr: 'مبرد أمامي مزعنف خلف الشبك بمروحتين كهربائيتين دوّارتين وخراطيم سيليكون زرقاء.' },
    { id: 'suspension', number: '10', nameAr: 'محاور الدفع الخلفية والتعليق الهوائي', nameEn: 'Front Beam & Tandem Air Suspension', materialAr: 'فولاذ مطروق ومطاط', groupAr: 'التعليق', descriptionAr: 'محور توجيه أمامي بنوابض ورقية ومحورين خلفيين مزدوجين بتروس تفاضلية و8 وسائد تعليق هوائي ومخمدات.' },
    { id: 'brakes_system', number: '11', nameAr: 'المكابح الهوائية وخزانات الهواء', nameEn: 'Air Brake Discs & Compressed Tanks', materialAr: 'فولاذ مهوى وألمنيوم', groupAr: 'المكابح', descriptionAr: 'أقراص وملاقط مكابح هوائية على جميع المحاور مع خزانين أسطوانيين للهواء المضغوط وخطوط مجدولة.' },
    { id: 'wheels_tires', number: '12', nameAr: 'العجلات الثقيلة 6×4 (10 إطارات)', nameEn: '6×4 Heavy Wheels & Dual Rear Tires', materialAr: 'مطاط ثقيل وألمنيوم', groupAr: 'الحركة', descriptionAr: 'عجلتان أماميتان عريضتان و8 عجلات خلفية مزدوجة بإطارات مقولبة وأغطية صرة مركزية و8 صواميل لكل عجلة.' },
  ],
  motorcycle: [
    { id: 'frame', number: '01', nameAr: 'الهيكل الأنبوبي الشبكي (Trellis)', nameEn: 'Tubular Trellis Main Frame', materialAr: 'فولاذ كرومولي وألمنيوم', groupAr: 'الهيكل', descriptionAr: 'قفص أنبوبي مثلثي خفيف وعالي الصلابة مع رقبة التوجيه، الهيكل الفرعي الخلفي، دواسات الأقدام والسنادة.' },
    { id: 'engine', number: '02', nameAr: 'المحرك المزعنف وغطاء القابض والترس', nameEn: 'Finned Engine Core & Clutch', materialAr: 'ألمنيوم مصبوب وفولاذ', groupAr: 'القوة', descriptionAr: 'كتلة محرك متعددة الأسطوانات بزعانف تبريد، غطاء قابض ببراغي سداسية، وترس جر أمامي متحرك.' },
    { id: 'tank', number: '03', nameAr: 'خزان الوقود والأغطية الانسيابية', nameEn: 'Sculpted Tank & Side Fairings', materialAr: 'ألياف مركبة مطلية', groupAr: 'الهيكل', descriptionAr: 'خزان وقود انسيابي منحوت بغطاء ألمنيوم CNC مع ألواح جانبية مهوّاة وأجنحة كربونية سفلية.' },
    { id: 'seat', number: '04', nameAr: 'المقعد المتدرج وذيل الدراجة وLED', nameEn: 'Stepped Saddle & Tail Cowl', materialAr: 'جلد صناعي وكربون', groupAr: 'الداخلية', descriptionAr: 'مقعد قيادة مريح منحوت مع ذيل خلفي رياضي وإضاءة خلفية LED وحامل اللوحة.' },
    { id: 'fork_front', number: '05', nameAr: 'الشوكة المقلوبة USD والمقود والشاشة', nameEn: 'Inverted USD Forks, Bars & TFT', materialAr: 'ألمنيوم مؤكسد ذهبي', groupAr: 'التوجيه', descriptionAr: 'مساعدات مقلوبة ذهبية مع مشابك ثلاثية CNC، مقود رياضي بمقابض ومكابح، رفرف أمامي وشاشة TFT رقمية.' },
    { id: 'wheel_front', number: '06', nameAr: 'العجلة الأمامية وقرصا المكابح المزدوجان', nameEn: 'Front 10-Spoke Wheel & Dual Rotors', materialAr: 'مطاط وألمنيوم وفولاذ', groupAr: 'الحركة', descriptionAr: 'إطار رياضي مقولب مع جنط 10 أضلاع وقرصين مثقبين عائمين وملاقط فرامل شعاعية حمراء.' },
    { id: 'wheel_rear', number: '07', nameAr: 'العجلة الخلفية والذراع والممتص والسلسلة', nameEn: 'Rear Wheel, Swingarm & Monoshock', materialAr: 'ألمنيوم وفولاذ مطروق', groupAr: 'الحركة', descriptionAr: 'عجلة خلفية عريضة مع ذراع تأرجح مزدوج، نابض تعليق خلفي حلزوني، قرص مكابح، ترس خلفي وسلسلة نقل حركة.' },
    { id: 'exhaust', number: '08', nameAr: 'أنابيب العادم المنحنية وكاتم التيتانيوم', nameEn: '4-into-1 Headers & Carbon Muffler', materialAr: 'تيتانيوم وألياف كربون', groupAr: 'العادم', descriptionAr: 'مواسير عادم منحنية 4-في-1 من المحرك حتى كاتم صوت كربوني مرفوع بفوهة تيتانيوم.' },
    { id: 'lighting_elec', number: '09', nameAr: 'المصابيح LED والزجاج الأمامي والمبرد', nameEn: 'Projector Headlamps, Screen & Radiator', materialAr: 'ألمنيوم وبولي كربونات', groupAr: 'التبريد والإنارة', descriptionAr: 'عدستا إنارة LED أمامية وزجاج هوائي شفاف مع مبرد ماء ألمنيوم مزعنف خلف العجلة الأمامية.' },
    { id: 'drivetrain_controls', number: '10', nameAr: 'البطارية ووحدة ABS والتوصيلات', nameEn: 'Lithium Battery, ABS & Harness', materialAr: 'ليثيوم ونحاس وألمنيوم', groupAr: 'الكهرباء', descriptionAr: 'بطارية ليثيوم بأقطاب نحاسية مع وحدة تحكم المكابح المانعة للانغلاق ABS والضفيرة الكهربائية.' },
  ],
  heavy_machinery: [
    { id: 'base_track', number: '01', nameAr: 'القاعدة المجنزرة أو الهيكل', nameEn: 'Undercarriage Base', materialAr: 'فولاذ ثقيل', groupAr: 'الحركة', descriptionAr: 'تحمل الأوزان الهائلة وتوفر ثباتاً عالياً في مواقع العمل.' },
    { id: 'turntable', number: '02', nameAr: 'قرص الدوران المركزي', nameEn: 'Slewing Ring Deck', materialAr: 'فولاذ مطروق', groupAr: 'الحركة', descriptionAr: 'محمل دائري يتيح دوران البنية العلوية بسلاسة.' },
    { id: 'cab', number: '03', nameAr: 'كابينة المشغّل المحصنة', nameEn: 'Operator Cabin', materialAr: 'فولاذ وزجاج مقوى', groupAr: 'التحكم', descriptionAr: 'غرفة قيادة مكيفة ومجهزة بعصي التحكم الهيدروليكية.' },
    { id: 'engine_hood', number: '04', nameAr: 'وحدة المحرك والتبريد', nameEn: 'Diesel Engine Housing', materialAr: 'حديد صب وألمنيوم', groupAr: 'القوة', descriptionAr: 'تولّد الطاقة الميكانيكية والضغط الهيدروليكي اللازم للعمل.' },
    { id: 'counterweight', number: '05', nameAr: 'الثقل الموازن الخلفي', nameEn: 'Rear Counterweight', materialAr: 'حديد مصبوب كثيف', groupAr: 'الاتزان', descriptionAr: 'يحفظ استقرار الآلة أثناء رفع أو حفر الحمولات الثقيلة.' },
    { id: 'boom_arm', number: '06', nameAr: 'الذراع المفصلية الرئيسية', nameEn: 'Articulated Boom Arm', materialAr: 'فولاذ سبائكي مقوى', groupAr: 'العمل', descriptionAr: 'الهيكل الممتد لنقل قوة الرفع نحو الأداة الطرفية.' },
    { id: 'hydraulics', number: '07', nameAr: 'الأسطوانات الهيدروليكية', nameEn: 'Hydraulic Cylinders', materialAr: 'فولاذ مطلي بالكروم', groupAr: 'التشغيل', descriptionAr: 'تحوّل ضغط السائل الهيدروليكي إلى حركة خطية جبارة.' },
    { id: 'attachment', number: '08', nameAr: 'أداة العمل الطرفية', nameEn: 'Bucket / Blade Tool', materialAr: 'فولاذ مقاوم للتآكل', groupAr: 'العمل', descriptionAr: 'الدلو أو النصل الأمامي المخصص لمهام الحفر والرفع.' },
  ],
  aircraft_prop: [
    { id: 'fuselage', number: '01', nameAr: 'البدن الهوائي الرئيسي', nameEn: 'Airframe Fuselage', materialAr: 'ألمنيوم طيران ومركبات', groupAr: 'الهيكل', descriptionAr: 'البدن الانسيابي المركزي الحامل للمعدات والطاقم والوقود.' },
    { id: 'canopy', number: '02', nameAr: 'قبة القيادة الشفافة', nameEn: 'Cockpit Canopy', materialAr: 'أكريليك طيران', groupAr: 'القمرة', descriptionAr: 'توفر مجال رؤية واسع وتحمي لوحة الأجهزة الجوية.' },
    { id: 'wings', number: '03', nameAr: 'الأجنحة أو الدوّارات', nameEn: 'Main Wings / Rotors', materialAr: 'ألياف كربون مركبة', groupAr: 'الرفع', descriptionAr: 'أسطح الديناميكا الهوائية الأساسية المولّدة لقوة الرفع.' },
    { id: 'engine', number: '04', nameAr: 'وحدة الدفع والمروحة', nameEn: 'Propulsion Unit', materialAr: 'تيتانيوم وألمنيوم', groupAr: 'الدفع', descriptionAr: 'المحرك الدافع مع الشفرات أو المروحة الأمامية.' },
    { id: 'tail_boom', number: '05', nameAr: 'ذيل التوازن والدفة', nameEn: 'Tail Assembly', materialAr: 'مركبات خفيفة', groupAr: 'الاتزان', descriptionAr: 'يضمن الاستقرار الاتجاهي والمناورة الدقيقة أثناء الطيران.' },
    { id: 'landing_gear', number: '06', nameAr: 'معدات أو زلاجات الهبوط', nameEn: 'Landing Gear / Skids', materialAr: 'فولاذ وتيتانيوم', groupAr: 'الهبوط', descriptionAr: 'تمتص صدمة الهبوط وتحفظ توازن الهيكل على الأرض.' },
    { id: 'avionics', number: '07', nameAr: 'وحدة الملاحة والحساسات', nameEn: 'Avionics Sensor Bay', materialAr: 'إلكترونيات دقيقة', groupAr: 'الأنظمة', descriptionAr: 'أجهزة الاتصال والملاحة وتحديد الارتفاع والتوازن.' },
    { id: 'fuel_bay', number: '08', nameAr: 'خزان الطاقة الداخلي', nameEn: 'Fuel / Battery Bay', materialAr: 'سبيكة محكمة العزل', groupAr: 'الطاقة', descriptionAr: 'يخزن الطاقة اللازمة لاستمرار مدى الطيران المحدد.' },
  ],
  spacecraft: [
    { id: 'core_stage', number: '01', nameAr: 'الوحدة الأساسية والهيكل', nameEn: 'Primary Core Body', materialAr: 'سبيكة ألمنيوم وليثيوم', groupAr: 'الهيكل', descriptionAr: 'البدن المقاوم لتغيرات الحرارة والفراغ الفضائي القاسي.' },
    { id: 'propulsion', number: '02', nameAr: 'فوهات المحركات الصاروخية', nameEn: 'Nozzle / Thruster Pack', materialAr: 'نيوبيوم وتيتانيوم', groupAr: 'الدفع', descriptionAr: 'توفر قوة الدفع الرئيسية وتصحيح المدار في الفضاء.' },
    { id: 'solar_left', number: '03', nameAr: 'مصفوفة الألواح الشمسية اليسرى', nameEn: 'Port Solar Wing Array', materialAr: 'خلايا غاليوم وألمنيوم', groupAr: 'الطاقة', descriptionAr: 'تحوّل ضوء الشمس إلى طاقة كهربائية لتشغيل الأنظمة.' },
    { id: 'solar_right', number: '04', nameAr: 'مصفوفة الألواح الشمسية اليمنى', nameEn: 'Starboard Solar Wing Array', materialAr: 'خلايا غاليوم وألمنيوم', groupAr: 'الطاقة', descriptionAr: 'جناح طاقة متماثل مزود بمحرك تتبع اتجاه الشمس.' },
    { id: 'fairing', number: '05', nameAr: 'الغطاء الأمامي أو الدرع الحراري', nameEn: 'Payload Fairing / Shield', materialAr: 'ألياف كربون حرارية', groupAr: 'الحماية', descriptionAr: 'يحمي الحمولة الدقيقة من الاحتكاك الجوي والإشعاع.' },
    { id: 'antenna', number: '06', nameAr: 'صحن الاتصالات الفضائية', nameEn: 'High-Gain Dish Antenna', materialAr: 'شبك ذهبي مطلي', groupAr: 'الاتصالات', descriptionAr: 'ينقل البيانات العلمية والصور إلى المحطات الأرضية.' },
    { id: 'payload', number: '07', nameAr: 'وحدة الأجهزة العلمية', nameEn: 'Scientific Instrument Bay', materialAr: 'تيتانيوم وبصريات', groupAr: 'المهمة', descriptionAr: 'الحساسات والكاميرات وأجهزة القياس المتخصصة.' },
    { id: 'avionics', number: '08', nameAr: 'حاسوب الملاحة والبطاريات', nameEn: 'Flight Computer & Cells', materialAr: 'رقائق مقاومة للإشعاع', groupAr: 'التحكم', descriptionAr: 'يدير المدار ويوجه الهوائيات ويخزن الطاقة الاحتياطية.' },
  ],
  ship_vessel: [
    { id: 'hull', number: '01', nameAr: 'بدن السفينة المائي', nameEn: 'Hydrodynamic Hull', materialAr: 'فولاذ بحري مقاوم للصدأ', groupAr: 'البدن', descriptionAr: 'القسم المغمور والمحيطي الذي يوفر الطفو ويقاوم الأمواج.' },
    { id: 'deck', number: '02', nameAr: 'السطح الرئيسي والفتحات', nameEn: 'Main Deck Platform', materialAr: 'فولاذ مقوى', groupAr: 'الهيكل', descriptionAr: 'الأرضية العلوية التي تثبت عليها المقصورات والحمولة.' },
    { id: 'bridge', number: '03', nameAr: 'برج القيادة والمراقبة', nameEn: 'Superstructure Bridge', materialAr: 'ألمنيوم بحري وزجاج', groupAr: 'القيادة', descriptionAr: 'غرفة الملاحة وأجهزة الرادار والاتصال البحري.' },
    { id: 'mast', number: '04', nameAr: 'الساري والرادار الدوّار', nameEn: 'Mast & Radar Array', materialAr: 'فولاذ وأجهزة إلكترونية', groupAr: 'الملاحة', descriptionAr: 'يحمل الهوائيات ومصابيح الملاحة ووحدات المسح الجوي والبحري.' },
    { id: 'funnel', number: '05', nameAr: 'المدخنة ومخارج التهوية', nameEn: 'Funnel Exhaust Stack', materialAr: 'فولاذ مقاوم للحرارة', groupAr: 'المحركات', descriptionAr: 'تصرف غازات غرفة المحركات وتغذيها بالهواء النقي.' },
    { id: 'propulsion', number: '06', nameAr: 'المحركات ورفاصات الدفع', nameEn: 'Marine Drive & Propellers', materialAr: 'برونز بحري وفولاذ', groupAr: 'الدفع', descriptionAr: 'وحدة التوليد والرفاص الخلفي والدفة لتحقيق المناورة.' },
    { id: 'cargo_bay', number: '07', nameAr: 'عنابر التخزين الداخلية', nameEn: 'Internal Cargo Holds', materialAr: 'فولاذ مبطن', groupAr: 'الحمولة', descriptionAr: 'الحجرات المخصصة للحاويات أو المعدات أو المقصورات.' },
    { id: 'ballast', number: '08', nameAr: 'خزانات التوازن والاتزان', nameEn: 'Ballast Stabilizer Tanks', materialAr: 'فولاذ معزول', groupAr: 'الاتزان', descriptionAr: 'تحافظ على استقرار الغاطس وتقلل التمايل الجانبي.' },
  ],
  rail_car: [
    { id: 'underframe', number: '01', nameAr: 'الشاصيه الفولاذي السفلي', nameEn: 'Rail Underframe Chassis', materialAr: 'فولاذ إنشائي', groupAr: 'الهيكل', descriptionAr: 'العوارض الطولية المقاومة لقوى الجر والاصطدام.' },
    { id: 'bogies', number: '02', nameAr: 'عربات العجلات الفولاذية', nameEn: 'Wheelset Bogie Trucks', materialAr: 'فولاذ مطروق', groupAr: 'الحركة', descriptionAr: 'محاور السكة المزودة بنوابض التعليق الهوائي والمكابح.' },
    { id: 'body_shell', number: '03', nameAr: 'بدن العربة الأسطواني', nameEn: 'Outer Coach Shell', materialAr: 'ألمنيوم مبثوق', groupAr: 'الهيكل', descriptionAr: 'الغلاف المعزول حرارياً وصوتياً للركاب أو المعدات.' },
    { id: 'interior', number: '04', nameAr: 'المقصورة الداخلية والمقاعد', nameEn: 'Cabin Seating / Cargo', materialAr: 'مواد مقاومة للحريق', groupAr: 'الداخلية', descriptionAr: 'الترتيب الداخلي للمقاعد والأرضيات والممرات.' },
    { id: 'roof_pack', number: '05', nameAr: 'وحدات السقف والتكييف', nameEn: 'Roof HVAC / Pantograph', materialAr: 'ألمنيوم وكهرباء', groupAr: 'الأنظمة', descriptionAr: 'أنظمة التبريد أو ذراع سحب التيار الكهربائي العلوي.' },
    { id: 'drive_core', number: '06', nameAr: 'محوّل أو مولد الجر', nameEn: 'Traction Power Core', materialAr: 'نحاس وفولاذ', groupAr: 'الطاقة', descriptionAr: 'يزوّد محركات العجلات بالعزم الكهربائي أو الميكانيكي.' },
    { id: 'couplers', number: '07', nameAr: 'الروابط الأمامية والخلفية', nameEn: 'Auto Coupler Units', materialAr: 'فولاذ مصبوب', groupAr: 'الهيكل', descriptionAr: 'تربط العربات معاً ميكانيكياً وكهربائياً.' },
    { id: 'doors_glass', number: '08', nameAr: 'الأبواب والنوافذ الجانبية', nameEn: 'Side Doors & Glazing', materialAr: 'ألمنيوم وزجاج مزدوج', groupAr: 'الواجهة', descriptionAr: 'نوافذ بانورامية وأبواب منزلقة محكمة الإغلاق.' },
  ],
  armor_defense: [
    { id: 'hull', number: '01', nameAr: 'البدن المدرع المنحدر', nameEn: 'Armored Hull Body', materialAr: 'فولاذ مدرع ومركبات', groupAr: 'الحماية', descriptionAr: 'يوفر الحماية الأساسية ضد الشظايا والظروف القاسية.' },
    { id: 'turret', number: '02', nameAr: 'البرج أو وحدة الاستشعار', nameEn: 'Rotating Mount / Turret', materialAr: 'سبيكة مدرعة', groupAr: 'العلوية', descriptionAr: 'منصة دوارة تحمل أجهزة الرصد والأنظمة الرئيسية.' },
    { id: 'chassis_drive', number: '03', nameAr: 'نظام الحركة والتعليق', nameEn: 'Heavy Suspension & Drive', materialAr: 'فولاذ ومطاط مقوى', groupAr: 'الحركة', descriptionAr: 'مصمم للعبور فوق الطرق الوعرة والمنحدرات الصعبة.' },
    { id: 'armor_plates', number: '04', nameAr: 'ألواح التدريع الإضافية', nameEn: 'Modular Armor Panels', materialAr: 'سيراميك وفولاذ مركب', groupAr: 'الحماية', descriptionAr: 'وحدات حماية خارجية قابلة للفك والاستبدال الميداني.' },
    { id: 'powerpack', number: '05', nameAr: 'وحدة المحرك والتبريد', nameEn: 'Armored Powerpack', materialAr: 'ألمنيوم وفولاذ', groupAr: 'القوة', descriptionAr: 'محرك عالي العزم متصل بنظام تبريد محصن.' },
    { id: 'optics', number: '06', nameAr: 'منظومة الرصد والرادار', nameEn: 'Optics & Radar Mast', materialAr: 'عدسات حرارية وإلكترونيات', groupAr: 'الاستشعار', descriptionAr: 'أجهزة مسح محيطي وقياس مسافات نهارية وليلية.' },
    { id: 'hatches', number: '07', nameAr: 'الفتحات والأبواب الخلفية', nameEn: 'Hatches & Rear Ramp', materialAr: 'فولاذ مقوى', groupAr: 'الوصول', descriptionAr: 'منافذ محكمة الإغلاق لدخول الطاقم والمعدات.' },
    { id: 'comm_rack', number: '08', nameAr: 'هوائيات الاتصال والتخزين', nameEn: 'Comms & Stowage Frame', materialAr: 'سبائك خفيفة', groupAr: 'الأنظمة', descriptionAr: 'ربط لاسلكي مشفر مع وحدات الإمداد والقيادة.' },
  ],
  electronic_screen: [
    { id: 'bezel', number: '01', nameAr: 'الإطار الخارجي الواقي', nameEn: 'Front Perimeter Bezel', materialAr: 'ألمنيوم أو بوليمر', groupAr: 'الواجهة', descriptionAr: 'يحمي حواف الزجاج الرقيق ويكسب الجهاز صلابته.' },
    { id: 'display_glass', number: '02', nameAr: 'لوح العرض والزجاج', nameEn: 'Display & Touch Panel', materialAr: 'زجاج مقوى وبكسلات OLED', groupAr: 'العرض', descriptionAr: 'السطح المسؤول عن إظهار الصورة واستشعار اللمس.' },
    { id: 'optical_layer', number: '03', nameAr: 'الطبقات البصرية والعاكس', nameEn: 'Diffuser & Optical Film', materialAr: 'أكريليك بصري', groupAr: 'العرض', descriptionAr: 'ينظم سطوع وتوزيع الضوء بالتساوي عبر الشاشة.' },
    { id: 'mid_frame', number: '04', nameAr: 'الهيكل المعدني الداخلي', nameEn: 'Structural Mid-Frame', materialAr: 'مغنيسيوم وألمنيوم', groupAr: 'الهيكل', descriptionAr: 'يحمل جميع المكونات ويشتت الحرارة الناتجة عن المعالج.' },
    { id: 'mainboard', number: '05', nameAr: 'اللوحة الأم والمعالج', nameEn: 'Main Logic PCB', materialAr: 'فايبر غلاس ونحاس', groupAr: 'الإلكترونيات', descriptionAr: 'تجمع المعالج والذاكرة ودوائر التحكم والاتصال.' },
    { id: 'battery', number: '06', nameAr: 'حزمة البطارية الداخلية', nameEn: 'Lithium Battery Cell', materialAr: 'ليثيوم بوليمر', groupAr: 'الطاقة', descriptionAr: 'توفر الطاقة الكهربائية المحمولة لساعات تشغيل طويلة.' },
    { id: 'speakers', number: '07', nameAr: 'السماعات ووحدات الاهتزاز', nameEn: 'Acoustic Speakers Module', materialAr: 'مغناطيس وبوليمر', groupAr: 'الصوت', descriptionAr: 'توفر إخراجاً صوتياً نقياً ضمن حجم مدمج.' },
    { id: 'rear_shell', number: '08', nameAr: 'الغطاء الخلفي والحامل', nameEn: 'Rear Enclosure & Stand', materialAr: 'ألمنيوم مؤكسد', groupAr: 'الهيكل', descriptionAr: 'الغلاف الخلفي الأنيق الحامي للدارات الإلكترونية.' },
  ],
  computer_hardware: [
    { id: 'shroud', number: '01', nameAr: 'الغلاف الخارجي والواجهة', nameEn: 'Outer Shroud Chassis', materialAr: 'ألمنيوم مطلي وبوليمر', groupAr: 'الهيكل', descriptionAr: 'يوجه تدفق الهواء الداخلي ويحمي اللوحات الحساسة.' },
    { id: 'fans', number: '02', nameAr: 'مراوح التبريد النشطة', nameEn: 'Cooling Fan Assembly', materialAr: 'بوليمر مقوى ومحامل', groupAr: 'التبريد', descriptionAr: 'تدفع الهواء البارد عبر الزعانف المعدنية لتبديد الحرارة.' },
    { id: 'heatsink', number: '03', nameAr: 'مشتت الحرارة النحاسي', nameEn: 'Finned Heatsink Array', materialAr: 'نحاس وألمنيوم', groupAr: 'التبريد', descriptionAr: 'يمتص حرارة المعالج والرقائق عبر أنابيب حرارية.' },
    { id: 'pcb', number: '04', nameAr: 'اللوحة الإلكترونية المطبوعة', nameEn: 'Multi-Layer PCB Board', materialAr: 'FR-4 ونحاس مذهب', groupAr: 'الإلكترونيات', descriptionAr: 'الأساس الرابط بين الرقائق والمكثفات ودوائر الطاقة.' },
    { id: 'silicon_die', number: '05', nameAr: 'الشريحة المعالجة والذاكرة', nameEn: 'Processor Die & VRAM', materialAr: 'سيليكون نقي', groupAr: 'الحوسبة', descriptionAr: 'القلب الحسابي المنفذ للعمليات والرسوميات بسرعة عالية.' },
    { id: 'io_bracket', number: '06', nameAr: 'لوحة المنافذ والتوصيل', nameEn: 'I/O Port Shield & Plugs', materialAr: 'فولاذ مقاوم للصدأ', groupAr: 'التوصيل', descriptionAr: 'منافذ البيانات والطاقة والشبكات المثبتة على الحافة.' },
    { id: 'vrm', number: '07', nameAr: 'وحدات تنظيم الجهد', nameEn: 'Power VRM & Chokes', materialAr: 'نحاس وفيريت', groupAr: 'الطاقة', descriptionAr: 'تؤمّن تياراً كهربائياً ثابتاً ونقياً للرقائق الدقيقة.' },
    { id: 'backplate', number: '08', nameAr: 'الصفيحة الخلفية المقوية', nameEn: 'Rigid Metal Backplate', materialAr: 'ألمنيوم مؤكسد', groupAr: 'الهيكل', descriptionAr: 'تمنع انحناء اللوحة وتساعد في التبريد السلبي.' },
  ],
  home_appliance: [
    { id: 'cabinet', number: '01', nameAr: 'الهيكل الخارجي للجهاز', nameEn: 'Outer Appliance Cabinet', materialAr: 'فولاذ مطلي بالمينا', groupAr: 'الهيكل', descriptionAr: 'يحيط بالمكونات الداخلية ويعزل الصوت والحرارة.' },
    { id: 'door', number: '02', nameAr: 'الباب أو الغطاء الأمامي', nameEn: 'Front Door / Cover', materialAr: 'زجاج حراري وبوليمر', groupAr: 'الواجهة', descriptionAr: 'يتيح الوصول الآمن لغرفة العمل مع إحكام الإغلاق.' },
    { id: 'drum_core', number: '03', nameAr: 'الحجرة أو الأسطوانة الداخلية', nameEn: 'Inner Chamber / Drum', materialAr: 'فولاذ مقاوم للصدأ', groupAr: 'العمل', descriptionAr: 'المساحة الفاعلة للغسيل أو التسخين أو التبريد.' },
    { id: 'motor_comp', number: '04', nameAr: 'المحرك أو الضاغط الكهربائي', nameEn: 'Motor / Compressor Unit', materialAr: 'نحاس وحديد صب', groupAr: 'القوة', descriptionAr: 'ينتج الحركة الدورانية أو ضغط سائل التبريد.' },
    { id: 'control_panel', number: '05', nameAr: 'لوحة التحكم والأزرار', nameEn: 'Control Panel Interface', materialAr: 'بولي كربونات وLED', groupAr: 'التحكم', descriptionAr: 'تسمح بضبط البرامج والحرارة والمؤقتات التشغيلية.' },
    { id: 'pcb_module', number: '06', nameAr: 'لوحة الدوائر والحساسات', nameEn: 'Controller PCB Board', materialAr: 'PCB ومستشعرات', groupAr: 'الإلكترونيات', descriptionAr: 'تدير دورات التشغيل والأمان الكهربائي تلقائياً.' },
    { id: 'heater_fan', number: '07', nameAr: 'وحدة التبادل الحراري والمروحة', nameEn: 'Thermal Element & Fan', materialAr: 'سبائك حرارية وألمنيوم', groupAr: 'الحرارة', descriptionAr: 'توزع الحرارة أو البرودة بانتظام داخل الحجرة.' },
    { id: 'base_feet', number: '08', nameAr: 'القاعدة ومانعات الاهتزاز', nameEn: 'Damped Base Frame', materialAr: 'فولاذ ومطاط', groupAr: 'التثبيت', descriptionAr: 'تثبت الجهاز وتمتص الاهتزازات والضوضاء أثناء التشغيل.' },
  ],
  power_engine: [
    { id: 'casing', number: '01', nameAr: 'الغلاف أو البلوك الرئيسي', nameEn: 'Engine Block / Stator', materialAr: 'حديد صب أو ألمنيوم', groupAr: 'الهيكل', descriptionAr: 'الكتلة الحاضنة التي تتحمل الضغط العالي والحرارة.' },
    { id: 'rotor_shaft', number: '02', nameAr: 'عمود الدوران أو المرفق', nameEn: 'Rotor / Crankshaft', materialAr: 'فولاذ سبائكي مطروق', groupAr: 'الحركة', descriptionAr: 'يحوّل الطاقة الميكانيكية أو الحرارية إلى عزم دوراني.' },
    { id: 'cylinders', number: '03', nameAr: 'مجموعة المكابس أو الشفرات', nameEn: 'Pistons / Blade Stages', materialAr: 'ألمنيوم وتيتانيوم', groupAr: 'العمل', descriptionAr: 'العناصر الفاعلة في توليد الضغط والحركة الداخلية.' },
    { id: 'head', number: '04', nameAr: 'الرأس أو الغطاء العلوي', nameEn: 'Cylinder Head / End Cap', materialAr: 'ألمنيوم مصبوب', groupAr: 'الهيكل', descriptionAr: 'يغلق غرفة العمل ويضم الصمامات أو التوصيلات.' },
    { id: 'flywheel', number: '05', nameAr: 'الحدافة الموازنة', nameEn: 'Balanced Flywheel', materialAr: 'فولاذ مقسى', groupAr: 'الاتزان', descriptionAr: 'تخزن الطاقة الحركية وتنعم سرعة الدوران المستمر.' },
    { id: 'cooling_fins', number: '06', nameAr: 'زعانف ومشعب التبريد', nameEn: 'Cooling Fins & Radiator', materialAr: 'ألمنيوم موصل', groupAr: 'التبريد', descriptionAr: 'تبدد الحرارة الناتجة عن الاحتراق أو التيار العالي.' },
    { id: 'manifold', number: '07', nameAr: 'مجمع السحب والتصريف', nameEn: 'Intake / Exhaust Manifold', materialAr: 'فولاذ مقاوم للحرارة', groupAr: 'التدفق', descriptionAr: 'يوجه تدفق الهواء أو الغاز بكفاءة عالية.' },
    { id: 'mount_base', number: '08', nameAr: 'قواعد التثبيت الصناعية', nameEn: 'Mounting Pedestal Base', materialAr: 'فولاذ ثقيل', groupAr: 'التثبيت', descriptionAr: 'تثبت المحرك وتمنع انتقال الاهتزازات إلى الهيكل.' },
  ],
  optical_instrument: [
    { id: 'housing', number: '01', nameAr: 'الأنبوب والهيكل البصري', nameEn: 'Optical Barrel Housing', materialAr: 'ألمنيوم مؤكسد مطفي', groupAr: 'الهيكل', descriptionAr: 'يحجب الضوء المتشتت ويحافظ على استقامة المحور البصري.' },
    { id: 'front_lens', number: '02', nameAr: 'العدسة الشيئية الأمامية', nameEn: 'Objective Glass Lens', materialAr: 'زجاج فلوريت مطلي', groupAr: 'البصريات', descriptionAr: 'تجمع أكبر قدر من الضوء لتشكيل صورة عالية التباين.' },
    { id: 'inner_optics', number: '03', nameAr: 'مجموعة العدسات المصححة', nameEn: 'Corrective Lens Group', materialAr: 'زجاج بصري منخفض التشتت', groupAr: 'البصريات', descriptionAr: 'تقلل التشوهات اللونية وتضبط دقة التركيز.' },
    { id: 'prism', number: '04', nameAr: 'العاكس أو المنشور البصري', nameEn: 'Mirror / Prism Block', materialAr: 'زجاج عالي الانكسار', groupAr: 'البصريات', descriptionAr: 'يعيد توجيه المسار الضوئي نحو العينية أو الحساس.' },
    { id: 'aperture', number: '05', nameAr: 'حلقة التحكم بالإضاءة', nameEn: 'Aperture / Iris Ring', materialAr: 'شفرات معدنية مطفية', groupAr: 'التحكم', descriptionAr: 'تضبط شدة الضوء المار عبر النظام البصري.' },
    { id: 'focus_mech', number: '06', nameAr: 'ميكانيكا التركيز الدقيق', nameEn: 'Precision Focus Gear', materialAr: 'نحاس وألمنيوم', groupAr: 'الميكانيك', descriptionAr: 'تحرك العدسات بدقة ميكرونية لوضوح تام.' },
    { id: 'eyepiece', number: '07', nameAr: 'العدسة العينية أو الحساس', nameEn: 'Eyepiece / Sensor Unit', materialAr: 'زجاج وإلكترونيات', groupAr: 'العرض', descriptionAr: 'تستقبل الصورة النهائية للمشاهدة أو التسجيل الرقمي.' },
    { id: 'mount', number: '08', nameAr: 'قاعدة التثبيت والحامل', nameEn: 'Support Mount & Base', materialAr: 'فولاذ وألمنيوم', groupAr: 'التثبيت', descriptionAr: 'تمنح الجهاز ثباتاً يمنع الاهتزاز أثناء الرصد الدقيق.' },
  ],
  musical_instrument: [
    { id: 'body', number: '01', nameAr: 'صندوق الرنين أو البدن', nameEn: 'Acoustic / Solid Body', materialAr: 'خشب رنين طبيعي', groupAr: 'الرنين', descriptionAr: 'يحدد الطابع الصوتي الأساسي ويضخم الترددات الموسيقية.' },
    { id: 'soundboard', number: '02', nameAr: 'اللوح الصوتي والفتحات', nameEn: 'Soundboard / Top Plate', materialAr: 'خشب تنوب مختار', groupAr: 'الرنين', descriptionAr: 'يهتز بسرعة فائقة لنشر الموجات الصوتية في الهواء.' },
    { id: 'neck_keys', number: '03', nameAr: 'العنق أو لوحة المفاتيح', nameEn: 'Neck / Keyboard Action', materialAr: 'خشب قيقب وإبنوس', groupAr: 'العزف', descriptionAr: 'السطح التفاعلي الذي يعزف عليه الفنان النغمات.' },
    { id: 'strings_valves', number: '04', nameAr: 'الأوتار أو الصمامات', nameEn: 'Strings / Valve Pistons', materialAr: 'فولاذ ونيكل ونحاس', groupAr: 'التوليد', descriptionAr: 'مصدر الاهتزازات المولدة للنغمة الأساسية والتوافقيات.' },
    { id: 'bridge', number: '05', nameAr: 'الجسر أو المطارق الداخلية', nameEn: 'Bridge / Action Hammers', materialAr: 'عاج صناعي وفولاذ', groupAr: 'النقل', descriptionAr: 'ينقل الطاقة الاهتزازية بدقة إلى اللوح الصوتي.' },
    { id: 'tuners', number: '06', nameAr: 'مفاتيح الضبط والدوزان', nameEn: 'Tuning Pegs & Gears', materialAr: 'نحاس مطلي بالكروم', groupAr: 'الضبط', descriptionAr: 'تحافظ على شد الأوتار واستقرار النغمة الدقيقة.' },
    { id: 'pickups', number: '07', nameAr: 'اللاقطات أو البوق المعدني', nameEn: 'Pickups / Acoustic Bell', materialAr: 'مغناطيس ونحاس أصفر', groupAr: 'التضخيم', descriptionAr: 'تلتقط الصوت وتحوله لإشارة أو توجّه الموجة الصوتية.' },
    { id: 'hardware', number: '08', nameAr: 'إطار الدعم والحواف', nameEn: 'Hardware & Bracing', materialAr: 'فولاذ مقاوم للصدأ', groupAr: 'الهيكل', descriptionAr: 'يعزز تحمل الهيكل لقوة شد الأوتار أو الضربات.' },
  ],
  medical_lab: [
    { id: 'gantry', number: '01', nameAr: 'الغلاف أو النفق الرئيسي', nameEn: 'Primary Gantry Housing', materialAr: 'ألياف زجاجية معقمة', groupAr: 'الهيكل', descriptionAr: 'التصميم الخارجي الأملس السهل التنظيف والتعقيم.' },
    { id: 'core_coil', number: '02', nameAr: 'القلب المغناطيسي أو الميكانيكي', nameEn: 'Magnetic / Rotor Core', materialAr: 'نحاس فائق وألمنيوم', groupAr: 'التشغيل', descriptionAr: 'المكون الفاعل المسؤول عن توليد المجال أو الدوران.' },
    { id: 'patient_bed', number: '03', nameAr: 'المنصة أو حامل العينات', nameEn: 'Sample / Support Table', materialAr: 'مركبات كربونية خفيفة', groupAr: 'المنصة', descriptionAr: 'منفذة للإشارات ومصممة لحمل المريض أو الأنابيب بدقة.' },
    { id: 'sensors', number: '04', nameAr: 'مصفوفة الحساسات الطبية', nameEn: 'Detector Sensor Array', materialAr: 'سيليكون ورقائق عالية الدقة', groupAr: 'القياس', descriptionAr: 'تلتقط الإشارات الحيوية أو الطيفية وتحولها لبيانات.' },
    { id: 'console', number: '05', nameAr: 'شاشة المراقبة والتحكم', nameEn: 'Clinical Display Console', materialAr: 'زجاج مقوى وإلكترونيات', groupAr: 'التحكم', descriptionAr: 'تعرض القراءات والرسوم البيانية بشكل فوري واضح.' },
    { id: 'cooling', number: '06', nameAr: 'نظام التبريد والتهوية', nameEn: 'Thermal Regulation Unit', materialAr: 'مبادلات حرارية وألمنيوم', groupAr: 'الحرارة', descriptionAr: 'يحافظ على ثبات درجة حرارة القلب أثناء الفحص الطويل.' },
    { id: 'power_unit', number: '07', nameAr: 'وحدة التغذية المعزولة', nameEn: 'Isolated Power Module', materialAr: 'محوّلات وPCB طبي', groupAr: 'الطاقة', descriptionAr: 'تحقق أعلى معايير السلامة الكهربائية في غرف الفحص.' },
    { id: 'base', number: '08', nameAr: 'القاعدة المضادة للاهتزاز', nameEn: 'Damped Support Base', materialAr: 'فولاذ ثقيل ومطاط', groupAr: 'التثبيت', descriptionAr: 'تضمن استقرار القراءات ومنع انتقال الاهتزازات.' },
  ],
  architecture_structure: [
    { id: 'foundation', number: '01', nameAr: 'الأساسات الخرسانية', nameEn: 'Reinforced Foundation', materialAr: 'خرسانة مسلحة', groupAr: 'الأساس', descriptionAr: 'تنقل أحمال المنشأة الهائلة بأمان إلى طبقات التربة.' },
    { id: 'core', number: '02', nameAr: 'النواة الإنشائية المركزية', nameEn: 'Structural Core Frame', materialAr: 'فولاذ إنشائي وخرسانة', groupAr: 'الهيكل', descriptionAr: 'تقاوم أحمال الرياح والزلازل وتضم الممرات العمودية.' },
    { id: 'decks', number: '03', nameAr: 'الطوابق أو أسطح العبور', nameEn: 'Floor Plates / Decks', materialAr: 'خرسانة مسبقة الإجهاد', groupAr: 'المستويات', descriptionAr: 'الأسطح الأفقية الموزعة للأحمال الحية والمعدات.' },
    { id: 'truss', number: '04', nameAr: 'الجملونات والأعمدة الجانبية', nameEn: 'External Truss System', materialAr: 'فولاذ عالي المتانة', groupAr: 'الهيكل', descriptionAr: 'توفر دعماً هندسياً مثلثياً للبحور الواسعة والارتفاعات.' },
    { id: 'facade', number: '05', nameAr: 'الواجهة الزجاجية والكسوة', nameEn: 'Curtain Wall Facade', materialAr: 'زجاج مزدوج وألمنيوم', groupAr: 'الغلاف', descriptionAr: 'تحمي الفراغات الداخلية وتعزل الحرارة مع إنارة طبيعية.' },
    { id: 'cables', number: '06', nameAr: 'الكوابل أو عناصر الشد', nameEn: 'Tension Cables / Braces', materialAr: 'أسلاك فولاذ مجدولة', groupAr: 'الاتزان', descriptionAr: 'تحمل قوى الشد الهائلة لتوزيع وزن الجسر أو السقف.' },
    { id: 'crown', number: '07', nameAr: 'القبة أو التاج العلوي', nameEn: 'Roof Dome / Spire Crown', materialAr: 'ألمنيوم وفولاذ خفيف', groupAr: 'القمة', descriptionAr: 'يختتم الشكل المعماري ويضم أنظمة التهوية والإضاءة.' },
    { id: 'services', number: '08', nameAr: 'طبقة الأنظمة والخدمات', nameEn: 'MEP Mechanical Core', materialAr: 'أنابيب وكابلات صناعية', groupAr: 'الأنظمة', descriptionAr: 'تشمل التكييف، المصاعد، وشبكات المياه والطاقة.' },
  ],
  robotics_mechatronic: [
    { id: 'pedestal', number: '01', nameAr: 'القاعدة المحورية الثابتة', nameEn: 'Heavy Base Pedestal', materialAr: 'حديد صب وألمنيوم', groupAr: 'التثبيت', descriptionAr: 'ترتكز عليها كامل قوى الرد الفعل أثناء الحركة السريعة.' },
    { id: 'waist_motor', number: '02', nameAr: 'محرك السيرفو الرئيسي', nameEn: 'Primary Servo Drive', materialAr: 'نحاس ومغناطيس دائم', groupAr: 'الحركة', descriptionAr: 'يوفر دقة زاوية عالية مع عزم دوران فوري.' },
    { id: 'lower_arm', number: '03', nameAr: 'الذراع أو الجذع السفلي', nameEn: 'Lower Structural Link', materialAr: 'ألمنيوم مفرغ خفيف', groupAr: 'الهيكل', descriptionAr: 'يربط القاعدة بالمفصل الأوسط بصلابة عالية ووزن قليل.' },
    { id: 'joint_gear', number: '04', nameAr: 'علبة التروس التوافقية', nameEn: 'Harmonic Gear Joint', materialAr: 'فولاذ مقسى', groupAr: 'الحركة', descriptionAr: 'تمنح المفصل حركة خالية من الفجوات ودقة تكرار عالية.' },
    { id: 'upper_arm', number: '05', nameAr: 'الذراع العلوية الممتدة', nameEn: 'Upper Articulated Arm', materialAr: 'ألمنيوم وألياف كربون', groupAr: 'الهيكل', descriptionAr: 'تحمل الأداة الطرفية إلى موقع العمل ثلاثي الأبعاد.' },
    { id: 'effector', number: '06', nameAr: 'الملقط أو رأس العمل', nameEn: 'End-Effector / Tool', materialAr: 'فولاذ ومستشعرات قوة', groupAr: 'التنفيذ', descriptionAr: 'ينفذ الإمساك أو اللحام أو الطباعة أو القص.' },
    { id: 'controller', number: '07', nameAr: 'وحدة التحكم والحساسات', nameEn: 'ECU Controller & Sensors', materialAr: 'PCB ومعالجات حقيقية', groupAr: 'الذكاء', descriptionAr: 'تحسب مسارات الحركة وتقرأ تغذية الكاميرات والحساسات.' },
    { id: 'harness', number: '08', nameAr: 'ضفيرة الكابلات والواقي', nameEn: 'Cable Harness & Cover', materialAr: 'مطاط مرن وبوليمر', groupAr: 'التوصيل', descriptionAr: 'تنقل الطاقة والإشارات بأمان عبر المفاصل المتحركة.' },
  ],
  energy_grid: [
    { id: 'enclosure', number: '01', nameAr: 'الإطار أو الحاوية الواقية', nameEn: 'Protective Frame Housing', materialAr: 'فولاذ مجلفن معزول', groupAr: 'الهيكل', descriptionAr: 'يحمي الأنظمة الكهربائية من الطقس والرطوبة والغبار.' },
    { id: 'active_cells', number: '02', nameAr: 'الخلايا أو اللفائف الفاعلة', nameEn: 'Active Cells / Coils', materialAr: 'سيليكون أو نحاس نقي', groupAr: 'التوليد', descriptionAr: 'تحول الطاقة الشمسية أو الكهرومغناطيسية إلى كهرباء.' },
    { id: 'inverter', number: '03', nameAr: 'وحدة العاكس والإلكترونيات', nameEn: 'Power Inverter PCB', materialAr: 'ألمنيوم ورقائق قدرة', groupAr: 'التحويل', descriptionAr: 'تضبط الجهد والتردد لمواءمة الشبكة أو الأحمال.' },
    { id: 'busbars', number: '04', nameAr: 'قضبان التوصيل النحاسية', nameEn: 'Copper Busbar Array', materialAr: 'نحاس عالي التوصيل', groupAr: 'النقل', descriptionAr: 'تنقل التيارات العالية بأقل قدر من الفقد الحراري.' },
    { id: 'cooling', number: '05', nameAr: 'مشتتات ومراوح التبريد', nameEn: 'Heat Exchanger Fins', materialAr: 'ألمنيوم مبثوق', groupAr: 'التبريد', descriptionAr: 'تحفظ كفاءة الخلايا والعواكس تحت الحمل المستمر.' },
    { id: 'insulators', number: '06', nameAr: 'العوازل الخزفية والأمان', nameEn: 'Ceramic Insulators', materialAr: 'بورسلان صناعي عازل', groupAr: 'الأمان', descriptionAr: 'تعزل الجهد العالي عن الهيكل المعدني المؤرض.' },
    { id: 'monitor', number: '07', nameAr: 'وحدة القياس والحماية', nameEn: 'Metering & Breaker Unit', materialAr: 'إلكترونيات قياس', groupAr: 'المراقبة', descriptionAr: 'ترصد الأداء وتفصل الدائرة تلقائياً عند الطوارئ.' },
    { id: 'pedestal', number: '08', nameAr: 'قاعدة التثبيت الأرضية', nameEn: 'Mounting Pedestal Base', materialAr: 'فولاذ مقاوم للصدأ', groupAr: 'التثبيت', descriptionAr: 'تثبت النظام بزاوية مثالية أو فوق قواعد خرسانية.' },
  ],
  everyday_tool: [
    { id: 'shell_left', number: '01', nameAr: 'نصف الغلاف الأيمن', nameEn: 'Right Clamshell Housing', materialAr: 'بوليمر مقوى ومطاط', groupAr: 'الهيكل', descriptionAr: 'يحمي الأجزاء الميكانيكية ويوفر عزلاً كهربائياً ومريحاً.' },
    { id: 'shell_right', number: '02', nameAr: 'نصف الغلاف الأيسر', nameEn: 'Left Clamshell Housing', materialAr: 'بوليمر مقوى ومطاط', groupAr: 'الهيكل', descriptionAr: 'يكمل الإغلاق المحكم مع فتحات تهوية المحرك.' },
    { id: 'motor', number: '03', nameAr: 'المحرك الكهربائي أو الآلية', nameEn: 'Internal Motor Core', materialAr: 'نحاس ومغناطيس دائم', groupAr: 'القوة', descriptionAr: 'يحول الطاقة الكهربائية إلى حركة سريعة عالية العزم.' },
    { id: 'gearbox', number: '04', nameAr: 'علبة التروس المعدنية', nameEn: 'Planetary Gearbox', materialAr: 'فولاذ مقسى', groupAr: 'النقل', descriptionAr: 'تخفض السرعة وترفع العزم للأعمال الشاقة.' },
    { id: 'chuck_head', number: '05', nameAr: 'الرأس العامل أو الشفرة', nameEn: 'Working Head / Chuck', materialAr: 'فولاذ أداة مصقول', groupAr: 'العمل', descriptionAr: 'يثبت الملحقات أو ينجز مهمة القص أو التثبيت.' },
    { id: 'trigger', number: '06', nameAr: 'مفتاح التشغيل والتحكم', nameEn: 'Trigger & Speed Switch', materialAr: 'بوليمر وإلكترونيات', groupAr: 'التحكم', descriptionAr: 'ينظم سرعة الدوران واتجاه العمل بدقة.' },
    { id: 'battery', number: '07', nameAr: 'حزمة البطارية القابلة للفك', nameEn: 'Detachable Battery Pack', materialAr: 'خلايا ليثيوم أيون', groupAr: 'الطاقة', descriptionAr: 'تغذي الأداة المحمولة وتسمح بالتبديل السريع.' },
    { id: 'bearing', number: '08', nameAr: 'المحامل وحلقات التثبيت', nameEn: 'Bearings & Fasteners', materialAr: 'فولاذ كروم مصقول', groupAr: 'الميكانيك', descriptionAr: 'تقلل الاحتكاك وتضمن استقامة محور العمل.' },
  ],
  horology_mech: [
    { id: 'glass', number: '01', nameAr: 'الزجاج الأمامي الواقي', nameEn: 'Protective Crystal Glass', materialAr: 'زجاج مقوى أو سافير', groupAr: 'الحماية', descriptionAr: 'يكشف الواجهة الداخلية مع حماية من الغبار والخدش.' },
    { id: 'bezel', number: '02', nameAr: 'الإطار المعدني الخارجي', nameEn: 'Outer Metal Bezel', materialAr: 'فولاذ أو نحاس مصقول', groupAr: 'الهيكل', descriptionAr: 'يثبت الزجاج ويمنح الجهاز هويته الكلاسيكية.' },
    { id: 'dial', number: '03', nameAr: 'الميناء ومؤشرات القراءة', nameEn: 'Dial Plate & Hands', materialAr: 'نحاس مطلي بالمينا', groupAr: 'العرض', descriptionAr: 'الواجهة الدقيقة المدرجة لقراءة الزمن أو القيمة.' },
    { id: 'case_body', number: '04', nameAr: 'البدن المعدني الأوسط', nameEn: 'Main Case Enclosure', materialAr: 'فولاذ أو برونز', groupAr: 'الهيكل', descriptionAr: 'الحاضنة المركزية الحامية لمجموعة التروس والنوابض.' },
    { id: 'gear_set', number: '05', nameAr: 'مجموعة التروس المتشابكة', nameEn: 'Interlocking Gear Train', materialAr: 'نحاس أصفر دقيق', groupAr: 'الحركة', descriptionAr: 'تنقل الحركة بنسب محسوبة لضمان دقة التشغيل.' },
    { id: 'spring_core', number: '06', nameAr: 'برميل النابض والطاقة', nameEn: 'Mainspring & Ratchet', materialAr: 'سبيكة مرنة وفولاذ', groupAr: 'الطاقة', descriptionAr: 'يخزن الطاقة الميكانيكية ويطلقها بانتظام.' },
    { id: 'escapement', number: '07', nameAr: 'وحدة التنظيم والتوازن', nameEn: 'Escapement & Balance', materialAr: 'فولاذ وياقوت صناعي', groupAr: 'التنظيم', descriptionAr: 'تقسّم حركة النابض إلى نبضات زمنية متساوية.' },
    { id: 'backplate', number: '08', nameAr: 'الغطاء الخلفي والصفيحة', nameEn: 'Rear Backplate Cover', materialAr: 'فولاذ مصقول', groupAr: 'الهيكل', descriptionAr: 'يغلق الحركة الداخلية ويثبت المحاور الخلفية.' },
  ],
};

// Curated real-world object banks × authentic variants = exactly 1,000 distinct models!
const CATEGORY_BANKS: CategoryBlueprints[] = [
  {
    id: 'land',
    prefix: 'LV',
    labelAr: 'مركبات برية',
    defaultCamera: [5.4, 3.2, 6.2],
    defaultTarget: [0, 0.75, 0],
    palettes: [
      [0x2b507a, 0x323b47, 0xc94a29],
      [0xb83a2d, 0x262d38, 0xd8a63c],
      [0x4f6457, 0x2a2f36, 0xd97336],
      [0xc7cdd6, 0x2b3440, 0x1a52b8],
      [0x3a424f, 0x627080, 0xc94a29],
    ],
    baseItems: [
      { ar: 'سيارة سيدان عائلية', en: 'Family Sedan', arch: 'vehicle_sedan', scale: '1:18' },
      { ar: 'سيارة دفع رباعي SUV', en: 'All-Terrain SUV', arch: 'vehicle_sedan', scale: '1:18' },
      { ar: 'شاحنة نقل ثقيل', en: 'Heavy Cargo Truck', arch: 'heavy_truck', scale: '1:32' },
      { ar: 'حافلة ركاب حضرية', en: 'City Transit Bus', arch: 'heavy_truck', scale: '1:43' },
      { ar: 'سيارة إسعاف مجهزة', en: 'Emergency Ambulance', arch: 'heavy_truck', scale: '1:24' },
      { ar: 'شاحنة إطفاء حرائق', en: 'Fire Rescue Engine', arch: 'heavy_truck', scale: '1:32' },
      { ar: 'سيارة فورمولا سباق', en: 'Formula Race Car', arch: 'vehicle_sedan', scale: '1:18' },
      { ar: 'سيارة بيك أب رباعية', en: 'Pickup Utility Truck', arch: 'heavy_truck', scale: '1:24' },
      { ar: 'سيارة أجرة كلاسيكية', en: 'Classic City Taxi', arch: 'vehicle_sedan', scale: '1:24' },
      { ar: 'شاحنة توصيل مبردة', en: 'Refrigerated Van', arch: 'heavy_truck', scale: '1:32' },
      { ar: 'سيارة كوبيه سياحية', en: 'Grand Tourer Coupe', arch: 'vehicle_sedan', scale: '1:18' },
      { ar: 'سيارة رالي صحراوية', en: 'Desert Rally Raid Car', arch: 'vehicle_sedan', scale: '1:24' },
      { ar: 'دراجة نارية رياضية', en: 'Sport Motorcycle', arch: 'motorcycle', scale: '1:12' },
      { ar: 'دراجة كروزر كلاسيكية', en: 'Cruiser Motorcycle', arch: 'motorcycle', scale: '1:12' },
      { ar: 'دراجة هوائية جبلية', en: 'Mountain Bicycle', arch: 'motorcycle', scale: '1:10' },
      { ar: 'سكوتر حضري كهربائي', en: 'Urban Electric Scooter', arch: 'motorcycle', scale: '1:10' },
      { ar: 'دراجة طرق سريعة', en: 'Road Racing Bike', arch: 'motorcycle', scale: '1:10' },
      { ar: 'دراجة مغامرات صحراوية', en: 'Adventure Enduro Bike', arch: 'motorcycle', scale: '1:12' },
      { ar: 'دراجة نارية ثلاثية', en: 'Touring Trike', arch: 'motorcycle', scale: '1:12' },
      { ar: 'مقطورة نقل سيارات', en: 'Car Carrier Trailer', arch: 'heavy_truck', scale: '1:43' },
    ],
    variants: [
      { ar: 'كهربائية حديثة', en: 'Electric Gen', eraShift: 2025, primary: 0x3b6ea5, accent: 0x1a52b8 },
      { ar: 'هجينة اقتصادية', en: 'Hybrid Edition', eraShift: 2023, primary: 0x4b7063, accent: 0x3ca082 },
      { ar: 'كلاسيكية تاريخية', en: 'Vintage Classic', eraShift: 1968, primary: 0x8f3a2e, accent: 0xd4a64a },
      { ar: 'رياضية عالية الأداء', en: 'Track Performance', eraShift: 2024, primary: 0xc94a29, accent: 0x1e2530 },
      { ar: 'مصفحة للمهام الصعبة', en: 'Heavy Duty Spec', eraShift: 2021, primary: 0x4a5562, accent: 0xd97336 },
      { ar: 'قياسية صناعية', en: 'Standard Utility', eraShift: 2019, primary: 0xbac3cf, accent: 0x1a52b8 },
    ],
    targetCount: 120,
  },
  {
    id: 'aviation',
    prefix: 'AV',
    labelAr: 'طيران ومحركات',
    defaultCamera: [6.0, 3.4, 6.2],
    defaultTarget: [0, 0.7, 0],
    palettes: [
      [0xdce3ec, 0x323b47, 0x1a52b8],
      [0x556474, 0x262d38, 0xc94a29],
      [0xc7cdd6, 0x8e9aab, 0xd4a64a],
      [0x4b5c51, 0x2a312c, 0xd97336],
    ],
    baseItems: [
      { ar: 'مروحية نقل متعددة المهام', en: 'Utility Helicopter', arch: 'aircraft_prop', scale: '1:48' },
      { ar: 'مروحية إنقاذ بحري', en: 'Rescue Helicopter', arch: 'aircraft_prop', scale: '1:48' },
      { ar: 'طائرة شحن استراتيجية', en: 'Cargo Transport Plane', arch: 'aircraft_prop', scale: '1:144' },
      { ar: 'طائرة تدريب مروحية', en: 'Turboprop Trainer', arch: 'aircraft_prop', scale: '1:48' },
      { ar: 'طائرة مائية برمائية', en: 'Amphibious Seaplane', arch: 'aircraft_prop', scale: '1:72' },
      { ar: 'طائرة شراعية انسيابية', en: 'Sailplane Glider', arch: 'aircraft_prop', scale: '1:32' },
      { ar: 'درون تصوير رباعي', en: 'Quadcopter Camera Drone', arch: 'aircraft_prop', scale: '1:4' },
      { ar: 'درون زراعي ثقيل', en: 'Agricultural Hexacopter', arch: 'aircraft_prop', scale: '1:8' },
      { ar: 'طائرة أعمال نفاثة', en: 'Business Private Jet', arch: 'aircraft_prop', scale: '1:72' },
      { ar: 'طائرة رش وإطفاء غابات', en: 'Aerial Firefighter', arch: 'aircraft_prop', scale: '1:72' },
      { ar: 'صاروخ فضائي متعدد المراحل', en: 'Orbital Launch Rocket', arch: 'spacecraft', scale: '1:200' },
      { ar: 'قمر اصطناعي للاتصالات', en: 'Comms Satellite', arch: 'spacecraft', scale: '1:24' },
      { ar: 'تلسكوب فضائي مداري', en: 'Space Observatory', arch: 'spacecraft', scale: '1:32' },
      { ar: 'مركبة استكشاف كوكبية', en: 'Planetary Rover', arch: 'spacecraft', scale: '1:12' },
      { ar: 'كبسولة رواد فضاء', en: 'Crew Re-Entry Capsule', arch: 'spacecraft', scale: '1:20' },
      { ar: 'وحدة محطة فضائية', en: 'Space Station Module', arch: 'spacecraft', scale: '1:100' },
      { ar: 'مسبار استكشاف عميق', en: 'Deep-Space Probe', arch: 'spacecraft', scale: '1:16' },
      { ar: 'مركبة هبوط قمرية', en: 'Lunar Lander Module', arch: 'spacecraft', scale: '1:24' },
      { ar: 'طائرة إقلاع عمودي eVTOL', en: 'Electric eVTOL Air Taxi', arch: 'aircraft_prop', scale: '1:24' },
      { ar: 'منطاد مراقبة علمي', en: 'Scientific Airship', arch: 'aircraft_prop', scale: '1:150' },
    ],
    variants: [
      { ar: 'بحثية علمية', en: 'Research Model', eraShift: 2025, primary: 0xe2e8f0, accent: 0x1a52b8 },
      { ar: 'دفع كهربائي حديث', en: 'Electric Propulsion', eraShift: 2024, primary: 0x4b709c, accent: 0x36a2bd },
      { ar: 'بعيدة المدى', en: 'Long-Range Spec', eraShift: 2022, primary: 0x627080, accent: 0xc94a29 },
      { ar: 'خفيفة مدمجة', en: 'Compact Edition', eraShift: 2020, primary: 0xcbd4e0, accent: 0xd4a64a },
      { ar: 'ثقيلة متعددة الأنظمة', en: 'Heavy-Lift Mk II', eraShift: 2018, primary: 0x4f5a66, accent: 0xd97336 },
    ],
    targetCount: 100,
  },
  {
    id: 'marine_rail',
    prefix: 'MR',
    labelAr: 'سفن وقطارات',
    defaultCamera: [6.4, 3.2, 6.4],
    defaultTarget: [0, 0.7, 0],
    palettes: [
      [0x2b4a6f, 0xd4dce6, 0xc94a29],
      [0x3c4654, 0x7b8899, 0xd97336],
      [0x8f3a2e, 0x262d38, 0xd4a64a],
      [0x4f645c, 0xc7cdd6, 0x1a52b8],
    ],
    baseItems: [
      { ar: 'سفينة حاويات عملاقة', en: 'Container Cargo Ship', arch: 'ship_vessel', scale: '1:400' },
      { ar: 'غواصة أعماق علمية', en: 'Research Submarine', arch: 'ship_vessel', scale: '1:72' },
      { ar: 'يخت سياحي فاخر', en: 'Luxury Motor Yacht', arch: 'ship_vessel', scale: '1:100' },
      { ar: 'سفينة كاسحة جليد', en: 'Polar Icebreaker Ship', arch: 'ship_vessel', scale: '1:250' },
      { ar: 'زورق سحب وموانئ', en: 'Harbor Tugboat', arch: 'ship_vessel', scale: '1:50' },
      { ar: 'سفينة سياحية بحرية', en: 'Ocean Cruise Liner', arch: 'ship_vessel', scale: '1:500' },
      { ar: 'قارب سريع انسيابي', en: 'Offshore Speedboat', arch: 'ship_vessel', scale: '1:24' },
      { ar: 'حوامة برمائية', en: 'Amphibious Hovercraft', arch: 'ship_vessel', scale: '1:48' },
      { ar: 'سفينة أبحاث أوقيانوغرافية', en: 'Ocean Research Vessel', arch: 'ship_vessel', scale: '1:150' },
      { ar: 'ناقلة طاقة مسالة', en: 'LNG Tanker Ship', arch: 'ship_vessel', scale: '1:400' },
      { ar: 'قاطرة بخارية تاريخية', en: 'Steam Locomotive', arch: 'rail_car', scale: '1:87' },
      { ar: 'قطار رصاصة فائق السرعة', en: 'Shinkansen Bullet Train', arch: 'rail_car', scale: '1:87' },
      { ar: 'عربة مترو أنفاق', en: 'Subway Metro Car', arch: 'rail_car', scale: '1:87' },
      { ar: 'ترام حضري كهربائي', en: 'Urban Streetcar Tram', arch: 'rail_car', scale: '1:87' },
      { ar: 'قطار مونوريل معلق', en: 'Elevated Monorail Pod', arch: 'rail_car', scale: '1:64' },
      { ar: 'قطار ماجليف مغناطيسي', en: 'Maglev Levitation Train', arch: 'rail_car', scale: '1:87' },
      { ar: 'عربة شحن سكة حديد', en: 'Rail Freight Boxcar', arch: 'rail_car', scale: '1:87' },
      { ar: 'قاطرة ديزل كهربائية', en: 'Diesel-Electric Loco', arch: 'rail_car', scale: '1:87' },
      { ar: 'عربة طعام قطار سياحي', en: 'Panoramic Dining Car', arch: 'rail_car', scale: '1:87' },
      { ar: 'قطار جبلي مسنن', en: 'Alpine Cog Railway', arch: 'rail_car', scale: '1:64' },
    ],
    variants: [
      { ar: 'جيل حديث عالي الكفاءة', en: 'Next-Gen Eco', eraShift: 2025, primary: 0x2c5c8f, accent: 0x3ca082 },
      { ar: 'تجارية طويلة المدى', en: 'Commercial Long-Haul', eraShift: 2021, primary: 0x455364, accent: 0xc94a29 },
      { ar: 'تاريخية كلاسيكية', en: 'Heritage Classic', eraShift: 1954, primary: 0x7c382c, accent: 0xd4a64a },
      { ar: 'خدمة سريعة', en: 'Express Series', eraShift: 2023, primary: 0xc9d2de, accent: 0x1a52b8 },
      { ar: 'قطبية شاقة', en: 'Heavy Arctic Spec', eraShift: 2019, primary: 0x9c422c, accent: 0xe6edf5 },
    ],
    targetCount: 100,
  },
  {
    id: 'electronics',
    prefix: 'EL',
    labelAr: 'إلكترونيات وبصريات',
    defaultCamera: [4.8, 2.6, 5.6],
    defaultTarget: [0, 0.75, 0],
    palettes: [
      [0x242c38, 0x8e9aab, 0x1a52b8],
      [0x3b4452, 0xc7cdd6, 0x2e856e],
      [0x1f252e, 0xd4a64a, 0xc94a29],
      [0x506278, 0xe2e8f0, 0x3d7ce0],
    ],
    baseItems: [
      { ar: 'هاتف ذكي رائد', en: 'Flagship Smartphone', arch: 'electronic_screen', scale: '2:1' },
      { ar: 'حاسوب محمول فائق النحافة', en: 'Ultrabook Laptop', arch: 'electronic_screen', scale: '1:2' },
      { ar: 'جهاز لوحي للرسم', en: 'Stylus Pro Tablet', arch: 'electronic_screen', scale: '1:2' },
      { ar: 'شاشة عرض منحنية', en: 'Curved Studio Monitor', arch: 'electronic_screen', scale: '1:4' },
      { ar: 'ساعة ذكية رياضية', en: 'GPS Smartwatch', arch: 'electronic_screen', scale: '4:1' },
      { ar: 'جهاز ألعاب محمول', en: 'Handheld Game Console', arch: 'electronic_screen', scale: '1:1' },
      { ar: 'قارئ كتب إلكتروني', en: 'E-Ink Book Reader', arch: 'electronic_screen', scale: '1:1' },
      { ar: 'بطاقة رسوميات GPU', en: 'Graphics Card GPU', arch: 'computer_hardware', scale: '1:1' },
      { ar: 'معالج مركزي ومبرد', en: 'CPU & Tower Cooler', arch: 'computer_hardware', scale: '2:1' },
      { ar: 'لوحة أم للحاسوب', en: 'ATX Motherboard', arch: 'computer_hardware', scale: '1:2' },
      { ar: 'خادم سحابي مركزي', en: 'Rackmount Server Unit', arch: 'computer_hardware', scale: '1:4' },
      { ar: 'راوتر واي فاي شبكي', en: 'Mesh Wi-Fi Router', arch: 'computer_hardware', scale: '1:2' },
      { ar: 'منصة ألعاب منزلية', en: 'Home Game Console', arch: 'computer_hardware', scale: '1:2' },
      { ar: 'مزود طاقة للحاسوب', en: 'Modular Power Supply', arch: 'computer_hardware', scale: '1:2' },
      { ar: 'وحدة تخزين NVMe SSD', en: 'Solid-State Drive SSD', arch: 'computer_hardware', scale: '3:1' },
      { ar: 'مضخم صوت استوديو', en: 'Hi-Fi Audio Amplifier', arch: 'computer_hardware', scale: '1:3' },
      { ar: 'جهاز عرض بروجيكتور', en: 'Laser 4K Projector', arch: 'optical_instrument', scale: '1:3' },
      { ar: 'نظارة واقع افتراضي VR', en: 'VR Spatial Headset', arch: 'optical_instrument', scale: '1:2' },
      { ar: 'لوحة مفاتيح ميكانيكية', en: 'Mechanical Keyboard', arch: 'electronic_screen', scale: '1:2' },
      { ar: 'محول صوتيات رقمي', en: 'Audio Interface Mixer', arch: 'computer_hardware', scale: '1:2' },
    ],
    variants: [
      { ar: 'احترافية للعمل', en: 'Pro Workstation', eraShift: 2025, primary: 0x262e3a, accent: 0x1a52b8 },
      { ar: 'للألعاب والأداء العالي', en: 'Gaming OC', eraShift: 2024, primary: 0x1f252e, accent: 0xc94a29 },
      { ar: 'موفرة للطاقة', en: 'Ultra-Low Power', eraShift: 2023, primary: 0x627080, accent: 0x2e856e },
      { ar: 'مدمجة للسفر', en: 'Compact Mobile', eraShift: 2024, primary: 0x9aa6b5, accent: 0x3d7ce0 },
      { ar: 'إصدار استوديو', en: 'Studio Reference', eraShift: 2022, primary: 0x3a424d, accent: 0xd4a64a },
      { ar: 'أولى تاريخية', en: 'First-Gen Classic', eraShift: 1998, primary: 0xc5cbd4, accent: 0x4b5c70 },
    ],
    targetCount: 120,
  },
  {
    id: 'appliances',
    prefix: 'AP',
    labelAr: 'أجهزة منزلية',
    defaultCamera: [5.0, 2.8, 5.6],
    defaultTarget: [0, 0.9, 0],
    palettes: [
      [0xdce3ec, 0x39424f, 0x1a52b8],
      [0x3a4452, 0x9aa6b5, 0xc94a29],
      [0x5c706b, 0xe8edf3, 0xd4a64a],
      [0xc7cdd6, 0x262d38, 0x3ca082],
    ],
    baseItems: [
      { ar: 'ثلاجة منزلية ذكية', en: 'Smart Refrigerator', arch: 'home_appliance', scale: '1:10' },
      { ar: 'غسالة ملابس أمامية', en: 'Front-Load Washer', arch: 'home_appliance', scale: '1:6' },
      { ar: 'مجفف ملابس حراري', en: 'Heat-Pump Dryer', arch: 'home_appliance', scale: '1:6' },
      { ar: 'غسالة أطباق أوتوماتيكية', en: 'Dishwasher Machine', arch: 'home_appliance', scale: '1:6' },
      { ar: 'ماكينة إسبريسو احترافية', en: 'Espresso Coffee Machine', arch: 'home_appliance', scale: '1:3' },
      { ar: 'فرن ميكروويف رقمي', en: 'Inverter Microwave', arch: 'home_appliance', scale: '1:4' },
      { ar: 'مكيف هواء سبليت', en: 'Split Air Conditioner', arch: 'home_appliance', scale: '1:6' },
      { ar: 'منقي هواء متعدد المراحل', en: 'HEPA Air Purifier', arch: 'home_appliance', scale: '1:4' },
      { ar: 'مكنسة كهربائية عمودية', en: 'Cordless Stick Vacuum', arch: 'everyday_tool', scale: '1:5' },
      { ar: 'مكنسة روبوتية ذاتية', en: 'Robot Floor Vacuum', arch: 'robotics_mechatronic', scale: '1:3' },
      { ar: 'خلاط مطبخ عالي السرعة', en: 'Countertop Blender', arch: 'home_appliance', scale: '1:3' },
      { ar: 'محمصة خبز كهربائية', en: 'Dual-Slot Toaster', arch: 'home_appliance', scale: '1:2' },
      { ar: 'فرن كهربائي مدمج', en: 'Built-In Wall Oven', arch: 'home_appliance', scale: '1:6' },
      { ar: 'غلاية ماء حرارية', en: 'Electric Kettle', arch: 'home_appliance', scale: '1:2' },
      { ar: 'مطحنة قهوة دقيقة', en: 'Burr Coffee Grinder', arch: 'home_appliance', scale: '1:2' },
      { ar: 'ماكينة خياطة ميكانيكية', en: 'Sewing Machine', arch: 'everyday_tool', scale: '1:3' },
      { ar: 'مجفف شعر أيوني', en: 'Ionic Hair Dryer', arch: 'everyday_tool', scale: '1:2' },
      { ar: 'مكواة بخار عمودية', en: 'Steam Garment Iron', arch: 'home_appliance', scale: '1:3' },
      { ar: 'جهاز قلاية هوائية', en: 'Convection Air Fryer', arch: 'home_appliance', scale: '1:3' },
      { ar: 'سخان مياه كهربائي', en: 'Thermal Water Heater', arch: 'home_appliance', scale: '1:6' },
    ],
    variants: [
      { ar: 'ذكية متصلة بالتطبيق', en: 'Smart IoT', eraShift: 2025, primary: 0xe6ecf4, accent: 0x1a52b8 },
      { ar: 'موفرة للطاقة إنفرتر', en: 'Inverter Eco', eraShift: 2024, primary: 0xbac5d1, accent: 0x2e856e },
      { ar: 'فولاذ مقاوم للصدأ', en: 'Brushed Steel', eraShift: 2022, primary: 0x8e9aab, accent: 0xc94a29 },
      { ar: 'مدمجة للمساحات الصغيرة', en: 'Compact Home', eraShift: 2023, primary: 0x45505e, accent: 0xd4a64a },
      { ar: 'كلاسيكية متينة', en: 'Retro Heavy Duty', eraShift: 1978, primary: 0x5c706b, accent: 0xd97336 },
    ],
    targetCount: 100,
  },
  {
    id: 'energy',
    prefix: 'EN',
    labelAr: 'محركات وطاقة',
    defaultCamera: [5.4, 2.8, 5.6],
    defaultTarget: [0, 0.55, 0],
    palettes: [
      [0x6f7a8a, 0x262e3a, 0xc94a29],
      [0x2b507a, 0xd4a64a, 0x1a52b8],
      [0x4b7063, 0xc2cbd6, 0x2e856e],
      [0x8f432b, 0x3b4452, 0xd4a64a],
    ],
    baseItems: [
      { ar: 'محرك احتراق 4 أسطوانات', en: 'Inline-4 Engine', arch: 'power_engine', scale: '1:5' },
      { ar: 'محرك V12 رياضي', en: 'V12 Supercar Engine', arch: 'power_engine', scale: '1:6' },
      { ar: 'محرك بوكسر مسطح', en: 'Flat Boxer Engine', arch: 'power_engine', scale: '1:5' },
      { ar: 'محرك روتاري فانكل', en: 'Wankel Rotary Engine', arch: 'power_engine', scale: '1:4' },
      { ar: 'محرك ديزل بحري ضخم', en: 'Marine Diesel Engine', arch: 'power_engine', scale: '1:24' },
      { ar: 'محرك كهربائي متزامن', en: 'PMSM Electric Motor', arch: 'power_engine', scale: '1:4' },
      { ar: 'مولد كهرباء ديزل', en: 'Diesel Generator Set', arch: 'power_engine', scale: '1:12' },
      { ar: 'توربين بخاري صناعي', en: 'Steam Turbine Unit', arch: 'power_engine', scale: '1:20' },
      { ar: 'توربين غازي لتوليد الطاقة', en: 'Gas Power Turbine', arch: 'power_engine', scale: '1:24' },
      { ar: 'مضخة هيدروليكية محورية', en: 'Axial Hydraulic Pump', arch: 'power_engine', scale: '1:3' },
      { ar: 'علبة تروس صناعية', en: 'Helical Gearbox', arch: 'power_engine', scale: '1:4' },
      { ar: 'شاحن توربيني للمحركات', en: 'Twin-Scroll Turbocharger', arch: 'power_engine', scale: '1:2' },
      { ar: 'توربين رياح عملاق', en: 'Wind Turbine Generator', arch: 'energy_grid', scale: '1:100' },
      { ar: 'مصفوفة ألواح شمسية', en: 'Solar PV Array', arch: 'energy_grid', scale: '1:20' },
      { ar: 'بطارية تخزين منزلية', en: 'Home Energy Battery', arch: 'energy_grid', scale: '1:6' },
      { ar: 'شاحن سيارات كهربائية سريع', en: 'EV DC Fast Charger', arch: 'energy_grid', scale: '1:8' },
      { ar: 'محول كهرباء رئيسي', en: 'Grid Power Transformer', arch: 'energy_grid', scale: '1:16' },
      { ar: 'خلية وقود هيدروجينية', en: 'Hydrogen Fuel Cell', arch: 'energy_grid', scale: '1:6' },
      { ar: 'عاكس طاقة شمسية', en: 'Solar Grid Inverter', arch: 'energy_grid', scale: '1:4' },
      { ar: 'مولد كهرومائي', en: 'Hydroelectric Generator', arch: 'energy_grid', scale: '1:32' },
    ],
    variants: [
      { ar: 'عالية الكفاءة', en: 'High Efficiency', eraShift: 2025, primary: 0x3b6ea5, accent: 0x2e856e },
      { ar: 'صناعية شاقة', en: 'Industrial Heavy', eraShift: 2022, primary: 0x4b5563, accent: 0xd97336 },
      { ar: 'مدمجة خفيفة الوزن', en: 'Lightweight Compact', eraShift: 2024, primary: 0x9aa4b2, accent: 0x1a52b8 },
      { ar: 'توربينية مطورة', en: 'Turbo Series', eraShift: 2023, primary: 0x6f7a8a, accent: 0xc94a29 },
      { ar: 'كلاسيكية تقليدية', en: 'Classic Heritage', eraShift: 1965, primary: 0x7c432d, accent: 0xd4a64a },
    ],
    targetCount: 100,
  },
  {
    id: 'machinery',
    prefix: 'MC',
    labelAr: 'معدات وروبوتات',
    defaultCamera: [5.8, 3.3, 6.0],
    defaultTarget: [0, 0.85, 0],
    palettes: [
      [0xd19a28, 0x2a313b, 0x454f5e],
      [0xc94a29, 0x262d38, 0x9aa4b2],
      [0x3b6696, 0xd8dfe8, 0x1a52b8],
      [0x4f6457, 0x2b3440, 0xd97336],
    ],
    baseItems: [
      { ar: 'حفارة مجنزرة ثقيلة', en: 'Tracked Excavator', arch: 'heavy_machinery', scale: '1:50' },
      { ar: 'جرافة بلدوزر', en: 'Crawler Bulldozer', arch: 'heavy_machinery', scale: '1:50' },
      { ar: 'رافعة شوكية كهربائية', en: 'Electric Forklift', arch: 'heavy_machinery', scale: '1:24' },
      { ar: 'جرار زراعي حديث', en: 'Agricultural Tractor', arch: 'heavy_machinery', scale: '1:32' },
      { ar: 'حصادة قمح آلية', en: 'Combine Harvester', arch: 'heavy_machinery', scale: '1:43' },
      { ar: 'رافعة برجية متنقلة', en: 'Mobile Crane Truck', arch: 'heavy_machinery', scale: '1:64' },
      { ar: 'مدحلة طرق أسفلتية', en: 'Road Roller Compactor', arch: 'heavy_machinery', scale: '1:35' },
      { ar: 'لودر تحميل أمامي', en: 'Front Wheel Loader', arch: 'heavy_machinery', scale: '1:43' },
      { ar: 'ذراع روبوتية صناعية 6 محاور', en: '6-Axis Robot Arm', arch: 'robotics_mechatronic', scale: '1:8' },
      { ar: 'روبوت رباعي الأرجل', en: 'Quadruped Robot Dog', arch: 'robotics_mechatronic', scale: '1:5' },
      { ar: 'طابعة ثلاثية الأبعاد', en: '3D CoreXY Printer', arch: 'robotics_mechatronic', scale: '1:3' },
      { ar: 'ماكينة CNC للحفر والقطع', en: 'CNC Milling Machine', arch: 'robotics_mechatronic', scale: '1:8' },
      { ar: 'عربة نقل آلية AGV', en: 'Warehouse AGV Robot', arch: 'robotics_mechatronic', scale: '1:6' },
      { ar: 'روبوت لحام خطوط الإنتاج', en: 'Welding Robot Cell', arch: 'robotics_mechatronic', scale: '1:8' },
      { ar: 'مثقاب كهربائي لاسلكي', en: 'Cordless Power Drill', arch: 'everyday_tool', scale: '1:2' },
      { ar: 'منشار دائري للخشب', en: 'Circular Power Saw', arch: 'everyday_tool', scale: '1:2' },
      { ar: 'مخرطة معادن صناعية', en: 'Precision Metal Lathe', arch: 'everyday_tool', scale: '1:6' },
      { ar: 'ضاغط هواء بورشة عمل', en: 'Workshop Air Compressor', arch: 'everyday_tool', scale: '1:5' },
    ],
    variants: [
      { ar: 'قيادة آلية ذكية', en: 'Autonomous Series', eraShift: 2025, primary: 0xd19a28, accent: 0x1a52b8 },
      { ar: 'كهربائية صامتة', en: 'Zero-Emission EV', eraShift: 2024, primary: 0x4b7063, accent: 0x3ca082 },
      { ar: 'شاقة للمناجم والمشاريع', en: 'Heavy Mining Spec', eraShift: 2021, primary: 0xc94a29, accent: 0x262d38 },
      { ar: 'مدمجة للورش', en: 'Compact Workshop', eraShift: 2023, primary: 0x3b6696, accent: 0xd4a64a },
      { ar: 'دقة ميكرونية', en: 'High Precision', eraShift: 2022, primary: 0x6f7a8a, accent: 0xc94a29 },
    ],
    targetCount: 90,
  },
  {
    id: 'optics_music',
    prefix: 'OM',
    labelAr: 'بصريات وطب وموسيقى',
    defaultCamera: [5.0, 2.8, 5.4],
    defaultTarget: [0, 0.55, 0],
    palettes: [
      [0x2b3440, 0xc2cbd6, 0x1a52b8],
      [0x8f5532, 0xd4a64a, 0x2b3440],
      [0xe2e8f0, 0x3b6ea5, 0x2e856e],
      [0x4f3d56, 0xc7cdd6, 0xc94a29],
    ],
    baseItems: [
      { ar: 'تلسكوب فلكي كاسر', en: 'Refractor Telescope', arch: 'optical_instrument', scale: '1:6' },
      { ar: 'مجهر ضوئي مخبري', en: 'Lab Compound Microscope', arch: 'optical_instrument', scale: '1:2' },
      { ar: 'منظار مزدوج للرصد', en: 'Binocular Optics', arch: 'optical_instrument', scale: '1:1' },
      { ar: 'كاميرا سينمائية احترافية', en: 'Cinema Film Camera', arch: 'optical_instrument', scale: '1:3' },
      { ar: 'عدسة زوم فائقة', en: 'Telephoto Zoom Lens', arch: 'optical_instrument', scale: '1:1' },
      { ar: 'جهاز رنين مغناطيسي MRI', en: 'MRI Scanner System', arch: 'medical_lab', scale: '1:18' },
      { ar: 'جهاز أشعة مقطعية CT', en: 'CT Imaging Scanner', arch: 'medical_lab', scale: '1:16' },
      { ar: 'جهاز طرد مركزي مخبري', en: 'Lab Centrifuge', arch: 'medical_lab', scale: '1:3' },
      { ar: 'جهاز تنفس اصطناعي', en: 'Medical Ventilator', arch: 'medical_lab', scale: '1:5' },
      { ar: 'شاشة مراقبة المريض', en: 'Vital Signs Monitor', arch: 'medical_lab', scale: '1:3' },
      { ar: 'جهاز أمواج فوق صوتية', en: 'Ultrasound System', arch: 'medical_lab', scale: '1:6' },
      { ar: 'كرسي عيادة أسنان', en: 'Dental Treatment Chair', arch: 'medical_lab', scale: '1:10' },
      { ar: 'غيتار كهربائي كلاسيكي', en: 'Electric Guitar', arch: 'musical_instrument', scale: '1:5' },
      { ar: 'غيتار صوتي خشبي', en: 'Acoustic Guitar', arch: 'musical_instrument', scale: '1:5' },
      { ar: 'آلة كمان كلاسيكية', en: 'Concert Violin', arch: 'musical_instrument', scale: '1:3' },
      { ar: 'بيانو كبير الحجم', en: 'Grand Concert Piano', arch: 'musical_instrument', scale: '1:12' },
      { ar: 'ساكسفون نحاسي', en: 'Alto Saxophone', arch: 'musical_instrument', scale: '1:3' },
      { ar: 'مجموعة طبول إيقاعية', en: 'Acoustic Drum Kit', arch: 'musical_instrument', scale: '1:10' },
      { ar: 'سينثيسايزر تناظري', en: 'Analog Synthesizer', arch: 'musical_instrument', scale: '1:4' },
      { ar: 'آلة عود شرقي', en: 'Traditional Oud Lute', arch: 'musical_instrument', scale: '1:4' },
    ],
    variants: [
      { ar: 'حفلات واستوديو', en: 'Concert Studio', eraShift: 2024, primary: 0x7c4828, accent: 0xd4a64a },
      { ar: 'بحثية فائقة الدقة', en: 'Precision Research', eraShift: 2025, primary: 0xe6ecf4, accent: 0x1a52b8 },
      { ar: 'احترافية طبية', en: 'Clinical Grade', eraShift: 2023, primary: 0xd0d9e4, accent: 0x2e856e },
      { ar: 'كلاسيكية تاريخية', en: 'Vintage Classic', eraShift: 1962, primary: 0x453b34, accent: 0xc9a048 },
      { ar: 'محمولة ميدانية', en: 'Field Portable', eraShift: 2022, primary: 0x394452, accent: 0xc94a29 },
    ],
    targetCount: 100,
  },
  {
    id: 'architecture',
    prefix: 'AR',
    labelAr: 'عمارة وهندسة مدنية',
    defaultCamera: [6.4, 3.8, 6.4],
    defaultTarget: [0, 1.0, 0],
    palettes: [
      [0xc7d0db, 0x3b4a5e, 0x1a52b8],
      [0x9aa4b2, 0x5c6675, 0xc94a29],
      [0xbfb8ac, 0x4b5563, 0xd4a64a],
      [0x7b98b8, 0x2d3748, 0x2e856e],
    ],
    baseItems: [
      { ar: 'جسر معلق عملاق', en: 'Suspension Bridge', arch: 'architecture_structure', scale: '1:500' },
      { ar: 'ناطحة سحاب زجاجية', en: 'Glass Skyscraper Tower', arch: 'architecture_structure', scale: '1:400' },
      { ar: 'منارة بحرية ساحلية', en: 'Coastal Lighthouse', arch: 'architecture_structure', scale: '1:100' },
      { ar: 'قبة جيوديسية هندسية', en: 'Geodesic Dome', arch: 'architecture_structure', scale: '1:120' },
      { ar: 'ملعب رياضي بسقف متحرك', en: 'Retractable Stadium Roof', arch: 'architecture_structure', scale: '1:400' },
      { ar: 'سد كهرومائي خرساني', en: 'Hydroelectric Dam', arch: 'architecture_structure', scale: '1:500' },
      { ar: 'برج مراقبة ومطارات', en: 'Air Traffic Control Tower', arch: 'architecture_structure', scale: '1:150' },
      { ar: 'طاحونة هوائية تقليدية', en: 'Historic Windmill', arch: 'architecture_structure', scale: '1:80' },
      { ar: 'جسر قوسي فولاذي', en: 'Steel Arch Bridge', arch: 'architecture_structure', scale: '1:400' },
      { ar: 'خزان مياه برجي', en: 'Elevated Water Tower', arch: 'architecture_structure', scale: '1:120' },
      { ar: 'محطة قطار حديثة', en: 'Rail Transit Terminal', arch: 'architecture_structure', scale: '1:250' },
      { ar: 'برج إرسال واتصالات', en: 'Broadcast Steel Tower', arch: 'architecture_structure', scale: '1:300' },
      { ar: 'متحف فني حديث', en: 'Modern Art Pavilion', arch: 'architecture_structure', scale: '1:200' },
      { ar: 'مرصد فلكي أرضي', en: 'Astronomical Observatory', arch: 'architecture_structure', scale: '1:100' },
      { ar: 'عجلة ترفيهية عملاقة', en: 'Observation Ferris Wheel', arch: 'architecture_structure', scale: '1:250' },
      { ar: 'محطة طاقة شمسية مركزية', en: 'Solar Power Tower', arch: 'energy_grid', scale: '1:250' },
    ],
    variants: [
      { ar: 'إنشائية فولاذية', en: 'Steel Diagrid', eraShift: 2024, primary: 0x8a97a8, accent: 0x1a52b8 },
      { ar: 'مستدامة خضراء', en: 'Bioclimatic Eco', eraShift: 2025, primary: 0x628076, accent: 0x2e856e },
      { ar: 'خرسانة حديثة', en: 'Brutalist Concrete', eraShift: 1972, primary: 0xb0aba2, accent: 0xc94a29 },
      { ar: 'كلاسيكية تاريخية', en: 'Neo-Classical', eraShift: 1928, primary: 0xc4bca8, accent: 0xd4a64a },
      { ar: 'مقاومة للزلازل', en: 'Seismic-Damped', eraShift: 2023, primary: 0x4b5c70, accent: 0xd97336 },
    ],
    targetCount: 80,
  },
  {
    id: 'defense',
    prefix: 'DF',
    labelAr: 'هندسة دفاعية',
    defaultCamera: [5.8, 3.2, 6.0],
    defaultTarget: [0, 0.7, 0],
    palettes: [
      [0x5c685d, 0x3b443c, 0xc94a29],
      [0x4f5a66, 0x2b3440, 0xd97336],
      [0x9e9278, 0x4a453a, 0x1a52b8],
      [0x404952, 0x737d8a, 0xd4a64a],
    ],
    baseItems: [
      { ar: 'مدرعة نقل جنود 8×8', en: '8x8 Armored Carrier', arch: 'armor_defense', scale: '1:35' },
      { ar: 'مركبة استطلاع خفيفة', en: 'Recon Tactical Vehicle', arch: 'armor_defense', scale: '1:35' },
      { ar: 'عربة رادار ميداني', en: 'Mobile Radar Truck', arch: 'armor_defense', scale: '1:48' },
      { ar: 'مدمرة بحرية حديثة', en: 'Naval Destroyer Ship', arch: 'ship_vessel', scale: '1:350' },
      { ar: 'فرقاطة دفاع ساحلي', en: 'Coastal Frigate Vessel', arch: 'ship_vessel', scale: '1:300' },
      { ar: 'ساعة جيب ميكانيكية تاريخية', en: 'Antique Pocket Watch', arch: 'horology_mech', scale: '5:1' },
      { ar: 'ساعة حائط بندولية', en: 'Pendulum Wall Clock', arch: 'horology_mech', scale: '1:5' },
      { ar: 'بوصلة ملاحية نحاسية', en: 'Maritime Compass', arch: 'horology_mech', scale: '3:1' },
      { ar: 'آلة كاتبة ميكانيكية', en: 'Mechanical Typewriter', arch: 'horology_mech', scale: '1:2' },
      { ar: 'قفل خزنة فولاذية', en: 'Vault Mechanical Lock', arch: 'horology_mech', scale: '2:1' },
      { ar: 'مقياس ارتفاع جوي تاريخي', en: 'Barometric Altimeter', arch: 'horology_mech', scale: '3:1' },
      { ar: 'جهاز تلغراف كلاسيكي', en: 'Telegraph Brass Key', arch: 'horology_mech', scale: '2:1' },
      { ar: 'آلة تشفير ميكانيكية تاريخية', en: 'Rotor Cipher Machine', arch: 'horology_mech', scale: '1:2' },
      { ar: 'خوذة غوص نحاسية كلاسيكية', en: 'Vintage Diving Helmet', arch: 'horology_mech', scale: '1:2' },
      { ar: 'مسدس برشام هوائي صناعي', en: 'Industrial Rivet Gun', arch: 'everyday_tool', scale: '1:2' },
      { ar: 'شاحنة إمداد تكتيكية', en: 'Logistics Support Truck', arch: 'armor_defense', scale: '1:48' },
      { ar: 'نظام اتصالات ميداني', en: 'Field Comms Station', arch: 'armor_defense', scale: '1:24' },
      { ar: 'منظومة دفاع جوي رادارية', en: 'Air Defense Radar Unit', arch: 'armor_defense', scale: '1:48' },
    ],
    variants: [
      { ar: 'صحراوية متطورة', en: 'Desert Spec', eraShift: 2020, primary: 0x9c9076, accent: 0x5c685d },
      { ar: 'متحفية تاريخية', en: 'Museum Archive', eraShift: 1945, primary: 0x5a4c3b, accent: 0xc9a048 },
      { ar: 'بحرية مقاومة للتآكل', en: 'Naval Grade', eraShift: 2023, primary: 0x4f5c6b, accent: 0xc94a29 },
      { ar: 'حديثة رقمية', en: 'Digital Mk III', eraShift: 2025, primary: 0x3b4452, accent: 0x1a52b8 },
      { ar: 'جبلية شاقة', en: 'Alpine Edition', eraShift: 2018, primary: 0x5c685d, accent: 0xd97336 },
    ],
    targetCount: 90,
  },
];

let cachedExtended: ModelSpec[] | null = null;

export function getExtendedCatalog(): ModelSpec[] {
  if (cachedExtended) return cachedExtended;

  const list: ModelSpec[] = [];
  let seq = 1;

  for (const bank of CATEGORY_BANKS) {
    let created = 0;
    for (let vIdx = 0; vIdx < bank.variants.length && created < bank.targetCount; vIdx++) {
      const variant = bank.variants[vIdx];
      for (let iIdx = 0; iIdx < bank.baseItems.length && created < bank.targetCount; iIdx++) {
        const base = bank.baseItems[iIdx];
        const seed = seq * 13 + vIdx * 7 + iIdx * 3;
        const pal = bank.palettes[(seq + vIdx) % bank.palettes.length];
        const primaryColor = variant.primary ?? pal[0];
        const secondaryColor = variant.secondary ?? pal[1];
        const accentColor = variant.accent ?? pal[2];

        const r1 = seededRand(seed);
        const r2 = seededRand(seed + 1);
        const r3 = seededRand(seed + 2);

        const parametric: ParametricConfig = {
          archetype: base.arch,
          seed,
          primaryColor,
          secondaryColor,
          accentColor,
          scaleX: (variant.sx ?? 1) * (0.92 + r1 * 0.18),
          scaleY: (variant.sy ?? 1) * (0.92 + r2 * 0.18),
          scaleZ: (variant.sz ?? 1) * (0.92 + r3 * 0.18),
        };

        const rawParts = ARCHETYPE_PARTS[base.arch];
        const parts: PartSpec[] = rawParts.map((p, idx) => ({
          ...p,
          explodeOrder: (idx % 4) + 1,
        }));

        const id = `ext-${String(seq).padStart(4, '0')}`;
        const code = `${bank.prefix}-${String(created + 1).padStart(3, '0')}`;
        const eraYear = base.era ?? String(variant.eraShift - Math.floor(r1 * 5));

        const isTruck = base.arch === 'heavy_truck';
        const isMoto = base.arch === 'motorcycle';
        const defaultCam: [number, number, number] = isTruck
          ? [8.6, 4.1, 9.6]
          : isMoto
            ? [4.2, 2.0, 4.6]
            : bank.defaultCamera;
        const defaultTgt: [number, number, number] = isTruck
          ? [0, 1.55, 0]
          : isMoto
            ? [0, 0.85, 0]
            : bank.defaultTarget;

        list.push({
          id,
          code,
          nameAr: `${base.ar} — ${variant.ar}`,
          nameEn: `${base.en} (${variant.en})`,
          category: bank.id,
          categoryAr: bank.labelAr,
          era: eraYear,
          scaleLabel: base.scale ?? '1:10',
          summaryAr: `رسم تفكيكي هندسي يوضح المكونات الأساسية وتجميع ${base.ar} (${variant.ar})، مع محاور الفصل والمواد المستخدمة في البنية الداخلية والخارجية.`,
          parametric,
          supportsSim: isTruck || isMoto,
          defaultCameraPos: defaultCam,
          defaultTarget: defaultTgt,
          explodeSpread: 1.0,
          parts,
        });

        seq++;
        created++;
      }
    }
  }

  cachedExtended = list;
  return list;
}
