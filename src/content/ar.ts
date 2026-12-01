export const site = {
  name: 'ماستري أكاديمي | الأعمال',
  shortName: 'ماستري أكاديمي',
  tagline: 'تدريب يحرّك مؤشرات الأداء',
  whatsappNumber: '+966 50 051 4343',
  whatsappHref: 'https://wa.me/966500514343',
  website: 'www.emasteryacademy.com',
  websiteHref: 'https://www.emasteryacademy.com',
} as const

export const navLinks = [
  { label: 'المسارات', href: '#paths' },
  { label: 'الذكاء الاصطناعي', href: '#ai' },
  { label: 'قصص النجاح', href: '#stories' },
  { label: 'الباقات', href: '#pricing' },
  { label: 'الأسئلة الشائعة', href: '#faq' },
] as const

export const hero = {
  eyebrow: 'تدريب يحرّك مؤشرات المبيعات',
  title: 'أكاديمية المبيعات وخدمة العملاء',
  /** Rotating typewriter line under the title. */
  rotator: ['الأولى عربياً', 'الأكثر تخصصاً', 'أفضل الخبراء'],
  primary: 'احجز جلسة تشخيص مجانية لفريقك',
  note: 'مجانية · 30 دقيقة · بدون أي التزام',
} as const

/** Hero visual: the field team framed by a live team dashboard and the sales app. */
export const heroVisual = {
  alt: 'فريق مبيعات ماستري الميداني',
  caption: 'لوحة توضيحية من منصة ماستري',
  /** Live company dashboard (laptop + phone share one clock). Illustrative numbers only. */
  dashboard: {
    url: 'ماستري · لوحة تحكم الشركة',
    screens: ['نظرة عامة', 'المتدربون', 'المسارات التدريبية'],
    kpis: [
      { key: 'active', label: 'المتعلّمون النشطون', base: 157, delta: '12%' },
      { key: 'assigned', label: 'الدورات المسندة', base: 272, delta: '8%' },
      { key: 'certs', label: 'الشهادات', base: 140, delta: '21%' },
      { key: 'completion', label: 'نسبة الإكمال', base: 87, delta: '5%', unit: '%' },
    ],
    gauge: { label: 'ساعات التعلّم', base: 4918 },
    chart: { label: 'نشاط التعلّم الشهري', badge: '34%', ticks: ['01', '04', '07', '10', '12'] },
    departments: {
      label: 'التقدّم حسب الإدارة',
      items: ['المبيعات', 'خدمة العملاء', 'تطوير الأعمال', 'الحسابات الكبرى', 'الدعم الفني'],
    },
    activity: { label: 'آخر النشاطات', done: 'مكتمل', late: 'متأخر' },
    users: { label: 'المتدربون', active: 'نشط', pending: 'بانتظار التفعيل' },
    paths: {
      label: 'المسارات التدريبية',
      statuses: { done: 'مكتمل', progress: 'قيد التقدّم', late: 'متأخر' },
    },
  },
  badges: {
    /** Faces come from `trainers.people` by name (same spelling). */
    experts: {
      value: 'نخبة من الخبراء',
      names: ['د. ثابت حجازي', 'د. سهل مهدي', 'إبراهيم سلامة'],
      label: 'ثابت حجازي · سهل مهدي · إبراهيم سلامة',
    },
    close: { label: 'معدل إغلاق الصفقات', value: '+32%', note: 'خلال أول 3 أشهر من التدريب' },
    skills: {
      label: 'تقدّم مهارات الفريق',
      items: [
        { label: 'التفاوض', value: 82 },
        { label: 'التعامل مع الاعتراضات', value: 68 },
        { label: 'إغلاق الصفقات', value: 74 },
      ],
    },
    cert: 'شهادات معتمدة من CPD',
  },
} as const

export const demo = {
  kicker: 'المنصة من الداخل',
  title: 'اطلب ما تحتاجه… والمنصة تجيبك بالأرقام',
  lead: 'من تشخيص الفجوات إلى لوحة المؤشرات، كل خطوة في تطوير فريقك على شاشة واحدة.',
} as const

export const heroDemoSteps = [
  {
    pill: 'تشخيص',
    prompt: 'اعرض فجوات فريق المبيعات في إدارة الاعتراضات',
    kind: 'gaps',
  },
  {
    pill: 'مسار',
    prompt: 'ابنِ مساراً لموظفي مبيعات التأمين الميدانيين',
    kind: 'path',
  },
  {
    pill: 'التدريب',
    prompt: 'درّب الفريق 15 دقيقة يومياً حسب فجواتهم',
    kind: 'training',
  },
  {
    pill: 'كوتش',
    prompt: 'درّب أحمد على اعتراض السعر',
    kind: 'sim',
  },
  {
    pill: 'لوحة المؤشرات',
    prompt: 'من أكثر 5 موظفي مبيعات نشاطاً هذا الشهر؟',
    kind: 'dash',
  },
] as const

export type HeroDemoKind = (typeof heroDemoSteps)[number]['kind']

/**
 * One illustrative team shared by every demo (hero dashboard, AI/MCP table,
 * reports dashboard) so the same question always returns the same numbers.
 * `values` follow `reports.skills` order. Sorted by activity (hours).
 */
export const demoPeople = [
  { id: 'ahmed', name: 'أحمد العتيبي', first: 'أحمد', initial: 'أ', tone: 'yellow', role: 'موظف مبيعات ميداني', hours: 18.5, completion: 92, score: 82, values: [78, 74, 62, 71, 55] },
  { id: 'sara', name: 'سارة القحطاني', first: 'سارة', initial: 'س', tone: 'sky', role: 'موظفة خدمة عملاء', hours: 16.2, completion: 84, score: 79, values: [82, 66, 58, 64, 76] },
  { id: 'khaled', name: 'خالد الشمري', first: 'خالد', initial: 'خ', tone: 'lilac', role: 'مشرف مبيعات', hours: 14.8, completion: 76, score: 71, values: [58, 61, 74, 49, 68] },
  { id: 'reem', name: 'ريم الدوسري', first: 'ريم', initial: 'ر', tone: 'green', role: 'موظفة مبيعات هاتفية', hours: 13.1, completion: 68, score: 74, values: [66, 72, 55, 60, 81] },
  { id: 'abdullah', name: 'عبدالله الحربي', first: 'عبدالله', initial: 'ع', tone: 'pink', role: 'موظف مبيعات معارض', hours: 11.4, completion: 54, score: 63, values: [52, 58, 47, 56, 62] },
] as const

export type DemoPerson = (typeof demoPeople)[number]

export const accreditationsLabel = 'برامج معتمدة من:'

export const accreditations = [
  { name: 'المؤسسة العامة للتدريب التقني والمهني', short: 'TVTC', src: '/assets/accreditations/tvtc.png' },
  { name: 'المركز الوطني للتعليم الإلكتروني', short: 'NELC', src: '/assets/accreditations/nelc.png' },
  { name: 'CPD البريطاني', short: 'CPD', src: '/assets/accreditations/cpd.png' },
  { name: 'شهادة ISO لإدارة الجودة', short: 'ISO', src: '/assets/accreditations/iso.png' },
] as const

export const clientLogos = [
  { name: 'جفالي', src: '/assets/logos/juffali.webp' },
  { name: 'الفنار', src: '/assets/logos/alfanar.webp' },
  { name: 'جهينة', src: '/assets/logos/juhayna.webp' },
  { name: 'GSK', src: '/assets/logos/gsk.webp' },
  { name: 'تبوك الدوائية', src: '/assets/logos/tabuk.webp' },
  { name: 'الرومانسية', src: '/assets/logos/alromanisiah.webp' },
  { name: 'الروابي للأثاث', src: '/assets/logos/alrawabi.webp' },
  { name: 'أدريس', src: '/assets/logos/address.webp' },
  { name: 'ملاذ', src: '/assets/logos/malaz.webp' },
  { name: 'سعد الدين', src: '/assets/logos/saadeddin.webp' },
  { name: 'بيت البيبا', src: '/assets/logos/bayt-albeba.webp' },
  { name: 'سنام قاف', src: '/assets/logos/snan-qaf.webp' },
  { name: 'C&B Coffee', src: '/assets/logos/cb-coffee.webp' },
  { name: 'ليمون', src: '/assets/logos/lemon.webp' },
  { name: 'رومز', src: '/assets/logos/roomz.webp' },
  { name: 'نقي', src: '/assets/logos/naqi.webp' },
  { name: 'أثمال', src: '/assets/logos/atmaal.webp' },
  { name: 'رياضة للمحاماة', src: '/assets/logos/riada-law.webp' },
  { name: 'الأصول', src: '/assets/logos/alosool.webp' },
  { name: 'ناتشورال تاتش', src: '/assets/logos/natural-touch.webp' },
  { name: 'عنوان الإضاءة', src: '/assets/logos/lighting-address.webp' },
  { name: 'ذي بيوتي سيكرتس', src: '/assets/logos/beauty-secrets.webp' },
  { name: 'فايندرا', src: '/assets/logos/fayendra.webp' },
  { name: 'المهندس للمقاولات', src: '/assets/logos/almohandes.webp' },
  { name: 'MC', src: '/assets/logos/mc.webp' },
  { name: 'كحيلان', src: '/assets/logos/kaheel.webp' },
  { name: 'ألتفيت', src: '/assets/logos/ultivate.webp' },
] as const

export const stats = [
  { value: 188, label: 'دورة تدريبية' },
  { value: 20, prefix: '+', label: 'خبيراً ومدرباً من الميدان' },
  { value: 7, prefix: '+', label: 'قطاعات أعمال مستهدفة' },
  { value: 10000, prefix: '+', label: 'موظف مبيعات مؤهل' },
] as const

export const gaps = {
  title: 'الفرصة تصل إلى فريقك…',
  /** Second, coral line of the heading. */
  titleMark: 'ثم تخرج بدون صفقة',
  body: 'كثير من الشركات تستثمر في جلب العملاء أكثر بكثير مما تستثمر في الفريق الذي يقابلهم. والفجوة لا تقف عند المبيعات، بل تمتد إلى كل محادثة خدمة عملاء.',
  groups: [
    {
      key: 'sales',
      label: 'فجوات المبيعات',
      short: 'المبيعات',
      /** The pill that travels the pipeline and fades at every gap. */
      traveler: 'فرصة جديدة',
      outcome: 'خرجت الفرصة بدون صفقة',
      cards: [
        {
          icon: 'percent',
          title: 'الخصم أصبح أداة الإغلاق الوحيدة',
          body: 'الهوامش تتآكل لأن الفريق لا يعرف كيف يدافع عن القيمة.',
        },
        {
          icon: 'phone',
          title: '«خلني أفكر فيها»… ولا يعود العميل',
          body: 'متابعة بلا خطة، وفرص تبرد شيئاً فشيئاً في قائمة العملاء المحتملين.',
        },
        {
          icon: 'shuffle',
          title: 'كل موظف مبيعات يبيع بطريقته',
          body: 'لا منهجية موحدة، فلا تعرف ما الذي ينجح لتكرّره، وما الذي يفشل لتوقفه.',
        },
        {
          icon: 'hourglass',
          title: 'موظف المبيعات الجديد يحتاج شهوراً ليبدأ',
          body: 'وكل شهر انتظار له ثمن مباشر في الإيرادات.',
        },
      ],
    },
    {
      key: 'service',
      label: 'فجوات خدمة العملاء',
      short: 'خدمة العملاء',
      traveler: 'محادثة عميل',
      outcome: 'خرج العميل بدون رضا',
      cards: [
        {
          icon: 'headset',
          title: 'العميل يشرح مشكلته… والفريق يبحث عن الإجابة',
          body: 'لا مرجع موحّد للمعرفة، فيطول الاتصال وتتكرر الأسئلة نفسها.',
        },
        {
          icon: 'message',
          title: 'كل موظف خدمة يرد بأسلوبه',
          body: 'لا معايير موحّدة للنبرة والحل، فتختلف تجربة العميل من موظف لآخر.',
        },
        {
          icon: 'repeat',
          title: 'الشكوى تُغلق… ثم تعود من باب آخر',
          body: 'لا أحد يعالج سببها الجذري، فيدفع الفريق ثمن تكرارها كل شهر.',
        },
        {
          icon: 'hourglass',
          title: 'الموظف الجديد يتعلّم على حساب العميل',
          body: 'يحتاج أسابيع ليتقن الحوار والحل، وكل تجربة خاطئة تكلّف رضا عميل.',
        },
      ],
    },
  ],
  turnover: {
    label: 'الفجوة التي تدفع ثمنها الإدارتان',
    title: 'كل موظف يغادر يأخذ معه عملاءه وتكلفة تأهيله',
    body: 'دوران الموظفين في المبيعات وخدمة العملاء يعيدك إلى نقطة الصفر كل بضعة أشهر: توظيف جديد، تأهيل جديد، وعملاء ينتظرون.',
  },
  transitionLead: 'هذه ليست مشكلة أشخاص، بل غياب نظام تطوير مستمر.',
  transitionMark: 'وهذا بالضبط ما تبنيه ماستري لفريقك.',
  closeLead: 'قبل أن تجلب عملاء أكثر…',
  closeMark: 'جهّز من يقابلهم.',
} as const

export const offer = {
  title: 'ما الذي تقدّمه ماستري لفريقك؟',
  lead: 'خمس حلقات متصلة، تبدأ بمعرفة أين تقف وتنتهي بمؤشرات تتابعها كل أسبوع.',
  pillars: [
    {
      key: 'gaps',
      title: 'تشخيص',
      metric: '30 دقيقة',
      metricLabel: 'لخريطة فجوات كل فرد',
      body: 'نقيس مستوى كل فرد في كل مهارة، ونحدد الفجوات ذات الأولوية.',
      href: '#how',
      link: 'كيف نشخّص',
    },
    {
      key: 'path',
      title: 'مسار',
      metric: '+1000',
      metricLabel: 'مسار ممكن لفريقك',
      body: 'مسار مبني على جدارات فريقك وقطاعه ومستوى كل موظف.',
      href: '#paths',
      link: 'ابنِ مساراً',
    },
    {
      key: 'training',
      title: 'تدريب',
      metric: '15 دقيقة',
      metricLabel: 'يومياً دون إيقاف العمل',
      body: 'خبراء من الميدان، بث مباشر ومكتبة مسجلة، بين زيارة عميل وأخرى.',
      href: '#trainers',
      link: 'تعرّف على الخبراء',
    },
    {
      key: 'sim',
      title: 'كوتش AI',
      metric: '24/7',
      metricLabel: 'محاكاة متاحة في أي وقت',
      body: 'محاكاة يومية لمحادثات البيع والخدمة من واقع قطاعك، مع تقييم فوري.',
      href: '#ai',
      link: 'جرّب الكوتش',
    },
    {
      key: 'dash',
      title: 'لوحة مؤشرات',
      metric: 'لحظية',
      metricLabel: 'مؤشرات تقدم كل فرد',
      body: 'صورة واضحة عن تقدم الفريق، وقرارات تدريب مبنية على بيانات.',
      href: '#reports',
      link: 'شاهد اللوحة',
    },
  ],
} as const

export const video = {
  kicker: 'لماذا يبدأ الحل من البائع؟',
  title: 'ثلاث دقائق مع خبراء ماستري',
  line: 'ثلاث دقائق عن نقطة الحسم التي تتجاهلها معظم الشركات.',
  cta: 'شاهد الفيديو',
  /** Adaptive HLS ladder (1080p → 240p) on Cloudflare R2. */
  hls: 'https://pub-cd38dfb84aa94a64addbefba6d34f340.r2.dev/videos/b2b-sales-academy/intro/v1/master.m3u8',
  /** Small progressive file for browsers without MSE / HLS support. */
  mp4: 'https://pub-cd38dfb84aa94a64addbefba6d34f340.r2.dev/videos/b2b-sales-academy/intro/v1/fallback-360p.mp4',
  poster: '/assets/video/academy-video-poster.jpg',
  /** Names match `trainers.people` so the avatars come from the same expert data. */
  speakers: ['د. ثابت حجازي', 'د. سهل مهدي'],
} as const

export const how = {
  title: 'من التشخيص إلى الأثر — في أربع خطوات',
  lead: 'كل ساعة تدريب مرتبطة بفجوة محددة في فريقك، ومستشار تدريب يرافقك من أول جلسة حتى آخر تقرير.',
  steps: [
    {
      num: '01',
      title: 'تشخيص الفريق',
      body: 'نجلس مع مدير المبيعات أو خدمة العملاء أو الموارد البشرية لتحليل الأداء الحالي، ونحدد الفجوات ذات الأولوية: التنقيب، الإقناع، الاعتراضات، الإغلاق، خدمة العملاء.',
      output: 'صورة واضحة لمستوى كل مهارة.',
      label: 'جلسة تشخيص مجانية',
      meta: '30 دقيقة',
      features: [
        ['مقابلة المدير', 'أهداف المبيعات والخدمة'],
        ['تقييم المهارات', 'التنقيب · الإقناع · الاعتراضات · الإغلاق'],
        ['خريطة الفجوات', 'أولوية كل فجوة لكل فرد'],
      ],
    },
    {
      num: '02',
      title: 'تصميم الخطة',
      body: 'مسار مبني على جدارات فريقك وفجواته وقطاعه والمستوى الإداري لكل فرد.',
      output: 'خطة تدريب بأهداف متفق عليها.',
      label: 'مسار مخصص لفريقك',
      meta: '+1000 مسار ممكن',
      features: [
        ['الجدارات والفجوات', 'مسار مبني على تشخيص فريقك'],
        ['القطاع والمستوى', 'محتوى من واقع بيئة البيع'],
        ['أهداف متفق عليها', 'مؤشرات قياس واضحة'],
      ],
    },
    {
      num: '03',
      title: 'الإطلاق',
      body: 'إسناد المسارات للموظفين بمواعيد وتذكيرات تلقائية، مع جلسات بث مباشر ومحاكاة يومية مع كوتش AI.',
      output: 'فريق يبدأ التدريب من أول أسبوع.',
      label: 'من أول أسبوع',
      meta: '15 دقيقة يومياً',
      features: [
        ['إسناد المسارات', 'مواعيد وتذكيرات تلقائية'],
        ['بث مباشر تفاعلي', 'جلسات مع خبراء الميدان'],
        ['كوتش AI', 'محاكاة يومية على محادثات البيع'],
      ],
    },
    {
      num: '04',
      title: 'المتابعة والتحسين',
      body: 'تقارير ولوحات مؤشرات لحظية، ومراجعة دورية مع مستشار التدريب لتعديل الخطة بضغطة زر.',
      output: 'قرارات تدريب مبنية على بيانات.',
      label: 'لوحة مؤشرات لحظية',
      meta: 'مراجعة دورية',
      features: [
        ['تقارير فورية', 'الحضور والشهادات وساعات التدريب'],
        ['فجوات المهارات', 'أين يقف كل موظف في كل جدارة'],
        ['مستشار التدريب', 'يحوّل التقرير إلى قرار بضغطة زر'],
      ],
    },
  ],
  deliveryTitle: 'تدريب لا يوقف فريقك',
  delivery: [
    {
      icon: 'clock',
      title: 'مكتبة مسجلة 24/7',
      body: 'دروس قصيرة من الجوال، بين زيارة عميل وأخرى.',
    },
    {
      icon: 'live',
      title: 'بث مباشر تفاعلي',
      body: 'جلسات مع خبراء على تحديات فرق المبيعات وخدمة العملاء والموارد البشرية الفعلية.',
    },
    {
      icon: 'spark',
      title: 'محاكاة مع كوتش AI',
      body: 'تمرين يومي على محادثات بيع من واقع قطاعك.',
    },
  ],
  compareTitle: 'التدريب مع ماستري مقابل التدريب التقليدي',
  compare: [
    ['الوقت', 'أيام خارج الميدان', 'دقائق يومية دون إيقاف العمل'],
    ['المواءمة', 'محتوى عام للجميع', 'مسار مبني على تشخيص فريقك'],
    ['التطبيق العملي', 'تمارين محدودة داخل القاعة', 'كوتش AI للمحاكاة على سيناريوهات من قطاعك، متاح في أي وقت'],
    ['الأعداد', 'محدودة بحجم القاعة', 'مئات أو آلاف الموظفين بسهولة'],
    ['المراجعة', 'لا توجد إعادة', 'إعادة المشاهدة متاحة دائماً'],
    ['القياس', 'يدوي وبطيء', 'آلي بلوحات مؤشرات لحظية'],
    ['المتابعة', 'تنتهي بانتهاء الدورة', 'مستشار تدريب ومدير حساب طوال السنة'],
    ['التكلفة', 'مدرب وقاعة وتنقل وساعات عمل ضائعة، لكل دورة', 'تكلفة مدروسة لكل موظف تغطي الفريق طوال السنة'],
  ],
} as const

export const paths = {
  title: 'ليست 3 مسارات… بل أكثر من 1000 مسار ممكن',
  lead: 'مسار فريقك لا يُختار من قائمة جاهزة، بل يُبنى من أربعة أبعاد. تغيير بُعد واحد يعطيك مساراً مختلفاً.',
  dimensions: [
    {
      key: 'competency',
      label: 'الفجوات والجدارات',
      /** Gaps and competencies merged into one list: one skill, one chip, no repeats. */
      options: [
        'التنقيب والتأهيل',
        'المحادثات البيعية',
        'إدارة الاعتراضات',
        'التفاوض',
        'الإغلاق',
        'المتابعة',
        'خدمة العملاء',
        'الموارد البشرية',
      ],
      /** Catalog search keyword per option (same order) for the live course list. */
      terms: ['التنقيب', 'المحادثات', 'الاعتراضات', 'التفاوض', 'الإغلاق', 'المتابعة', 'خدمة العملاء', 'الموارد البشرية'],
      /** B2B library track (combined categories, `/api/v1/b2b/tracks`) per option (same order). */
      tracks: [
        'sales-growth',
        'sales-growth',
        'sales-growth',
        'sales-growth',
        'sales-growth',
        'sales-growth',
        'sales-growth',
        'leadership-people',
      ],
    },

    {
      key: 'sector',
      label: 'القطاع',
      options: ['عقار', 'تأمين', 'تمويل وبنوك', 'تجزئة', 'صحي', 'أخرى'],
    },
    {
      key: 'level',
      label: 'المستوى الإداري',
      options: ['موظف مبيعات', 'موظف خدمة عملاء', 'مشرف', 'مدير مبيعات', 'مدير خدمة عملاء'],
    },
    {
      key: 'env',
      label: 'بيئة البيع',
      options: ['البيع الميداني', 'داخل المعارض', 'عبر الهاتف', 'البيع الإلكتروني', 'مراكز خدمة العملاء'],
    },
  ],
  /** Option groups as shown: gaps + competencies merged (open by default); the rest collapse. */
  groups: [
    { key: 'core', label: 'الفجوات والجدارات', dims: ['competency'] },
    { key: 'sector', label: 'القطاع', dims: ['sector'] },
    { key: 'level', label: 'المستوى الإداري', dims: ['level'] },
    { key: 'env', label: 'بيئة البيع', dims: ['env'] },
  ],
  coursesTitle: 'برامج من مكتبة ماستري للأعمال لهذا المسار',
  builder: {
    title: 'مسار مقترح',
    note: 'يتغيّر تلقائياً — اضغط أي بُعد لتجربته',
    countLabel: 'احتمالات المسار',
  },
} as const

export const ai = {
  title: 'خبير يدرّب فريقك… وذكاء اصطناعي يكمل المهمة',
  lead: 'الخبير يبني المهارة، والذكاء الاصطناعي يحوّلها إلى عادة يومية.',
  tabs: [
    {
      id: 'sim',
      label: 'محاكاة مع كوتش AI',
      title: 'تمرّن قبل أن تقابل العميل',
      short: 'عميل افتراضي من قطاعك، وتقييم فوري بعد كل رد.',
      chips: ['اعتراض السعر', 'عميل غاضب', 'تفاوض على الشروط'],
    },
    {
      id: 'lesson',
      label: 'كوتش الدرس',
      title: 'اسأل داخل الدرس',
      short: 'شرح بأمثلة من بيئة عملك، واختبار فهم فوري.',
      chips: ['بلغتك', 'أمثلة من عملك', 'اختبار فوري'],
    },
    {
      id: 'mcp',
      label: 'أدر أكاديميتك بالـ AI',
      title: 'أدر أكاديميتك من خلال',
      short: 'اسأل بلغتك العادية، واحصل على تقرير أو سيناريو خلال ثوانٍ، باتصال آمن يلتزم بصلاحيات شركتك.',
      chips: ['تقارير فورية', 'سيناريوهات للمجموعة', 'صلاحيات الشركة'],
    },
  ],
  /** The assistants a company can connect to its Mastery account (MCP). */
  models: [
    { id: 'claude', name: 'Claude', logo: '/assets/logos/claude.svg' },
    { id: 'chatgpt', name: 'ChatGPT', logo: '/assets/logos/openai-chatgpt.svg' },
    { id: 'gemini', name: 'Gemini', logo: '/assets/logos/gemini.svg' },
  ],
  extra: 'ومعها مكتبة دورات في تطبيقات الذكاء الاصطناعي في المبيعات وخدمة العملاء.',
} as const

export const reports = {
  title: 'قرارات تدريب مبنية على بيانات… لا على انطباعات',
  lead: 'لوحة تحكم لإدارة التدريب ومدراء المبيعات وخدمة العملاء والموارد البشرية تعطيك صورة لحظية عن فريقك، وتجعل تعديل الخطة أو إضافة مسار جديد بضغطة زر.',
  bullets: [
    ['تقارير فورية', 'الحضور والشهادات وساعات التدريب لكل موظف خلال ثوانٍ.'],
    ['تحليل الأداء', 'أكثر المتدربين نشاطاً، والدورات الأعلى إنجازاً، ومن يحتاج متابعة.'],
    ['الالتزام والنتائج', 'نسب الإكمال، ونتائج الاختبارات والمحاكاة، ومتوسط ساعات التدريب.'],
    ['فجوات المهارات', 'أين يقف كل موظف في كل جدارة، وما الخطوة التالية في مساره.'],
    ['إدارة المسارات', 'أنشئ مسارات وأسند الموظفين إليها بمواعيد وتذكيرات تلقائية.'],
    ['متكاملة مع أنظمتك', 'تربط مع الأنظمة التي تستخدمها شركتك.'],
  ],
  note: 'وكل ذلك يراجعه معك مستشار التدريب بشكل دوري، ليتحول التقرير إلى قرار.',
  demoLabel: 'مثال توضيحي',
  /** Each typed query drives exactly one dashboard view (and person, for profiles). */
  scenes: [
    { prompt: 'اعرض أكثر 5 متدربين نشاطاً هذا الشهر', view: 'top', personId: null },
    { prompt: 'اعرض فجوات المهارات في الفريق', view: 'gaps', personId: null },
    { prompt: 'اعرض ملف أحمد العتيبي المهاري', view: 'profile', personId: 'ahmed' },
    { prompt: 'اعرض ملف سارة القحطاني المهاري', view: 'profile', personId: 'sara' },
  ],
  skills: ['التنقيب', 'الإقناع', 'الاعتراضات', 'الإغلاق', 'خدمة العملاء'],
} as const

export const story = {
  title: 'كيف رفع فريق مبيعات الأصول العقارية مبيعاته 20%',
  challenge:
    'فريق مبيعات يحتاج إلى رفع المبيعات وتسريع الإغلاق خلال 6 أشهر، دون إيقاف الفريق عن العمل يوماً واحداً.',
  rows: [
    ['الإقناع', 'بث مباشر تفاعلي + محاكاة مع كوتش AI'],
    ['إدارة الاعتراضات', 'سيناريوهات محاكاة مبنية على اعتراضات عملائهم الفعلية'],
    ['البيع الاستشاري', 'مسار مسجل + تطبيق مباشر على صفقات الفريق'],
    ['المتابعة مع العملاء', 'دورات مسجلة + تقارير متابعة دورية للمدير'],
    ['الالتزام بالإجراءات', 'مسار وظيفي + متابعة المدراء عبر لوحة التحكم'],
  ],
  results: [
    { value: '+20%', label: 'في المبيعات' },
    { value: '−15%', label: 'في مدة دورة البيع' },
    { value: '6 أشهر', label: 'مدة التنفيذ' },
  ],
  videoTitle: 'اسمع القصة من فريق الأصول العقارية',
  videoNote: 'فيديو العميل — يُضاف قبل النشر',
  /** «تجربة شركة عقارية تحولت لتكون رائدة في مجالها…» — the client story used on the previous homepage. */
  youtubeId: '3djOhQNEtnw',
  youtubeStart: 10,
  /** Lead quote from the client video (transcript, lightly cleaned; dialect kept). */
  quote:
    '«استفدنا من رفع كفاءة الموظف، وقلّلنا الهدر بشكل كبير… صار الموظف اللي يدخل عندك في المنظومة فعلاً مؤهل.»',
  /** Supporting lines from the same video. */
  quotes: [
    '«كنت أعطّل موظف بتدريب موظف جديد. اليوم المشكلة هذه شبه انعدمت: يدخل على كورسات ماستري ويخلّصها قبل ما يباشر العمل.»',
    '«الموظف الجديد إذا أعطيته عميل وهو مو متمكّن من الإجراء، قد تخسر العميل.»',
    '«المبتدئ بيلقى ضالّته، والمتخصص بيلقى اللي في تخصصه… ميزة فعلاً صعب تلقاها في أي مكان ثاني.»',
    '«اليوم أعتبر ماستري شريك نجاح لي: من التدريب، إلى التوظيف، إلى تأسيس شركتي.»',
  ],
  quoteBy: 'يُضاف مع الفيديو قبل النشر',
  testimonialsTitle: 'آراء عملاء آخرين',
  testimonials: [
    {
      quote:
        'طورت نظرتي للبيع من مجرد إغلاق الصفقة إلى بناء علاقة قائمة على الفهم وتقديم قيمة حقيقية للعميل، وهذا ما أحدث فارقاً واضحاً في عملي.',
      name: 'محمد سالم بن سلمه',
      role: 'استشاري مبيعات، أصول الحديثة للتمويل',
      initial: 'م',
      tone: 'yellow',
    },
    {
      quote:
        'اكتشفت أن البيع ليس مجرد إقناع العميل، بل قيادة الحوار وتغيير طريقة تفكير العميل نفسه. أكثر ما أفادني مفهوم Challenger Sale، وهو ما سأطبقه مع فريقي.',
      name: 'عبدالله المطيري',
      role: 'مدير مصنع Natfur',
      initial: 'ع',
      tone: 'sky',
    },
    {
      quote:
        'تعلمت كيف أكون قائداً فعالاً قادراً على تحفيز الموظفين ورفع أداء الفريق واتخاذ قرارات استراتيجية مؤثرة.',
      name: 'م. محمد الفقيه',
      role: 'مدير الدعم الفني، شركة الحلول التميت',
      initial: 'م',
      tone: 'lilac',
    },
  ],
} as const

export type TrainerPerson = {
  name: string
  role: string
  initial: string
  tone: string
  photo?: string
  /** The two co-founders get a featured card and a public expert profile. */
  founder?: boolean
  /** One-line descriptor used under the name. */
  title?: string
  bio?: string
  focus?: string[]
  profile?: string
}

const trainerPeople: TrainerPerson[] = [
  {
    name: 'د. ثابت حجازي',
    role: 'شريك مؤسس والمدير التنفيذي · إتقان المبيعات والتسويق',
    initial: 'ث',
    tone: 'yellow',
    photo: 'https://s3.eu-west-1.amazonaws.com/trainer.emasteryacademy.com/4r3ydzma8m.webp',
    founder: true,
    title: 'خبير في المبيعات والقيادة',
    bio: 'درّب أكثر من 12 ألف متدرب في أكثر من 100 منظمة عربية، ويقود أكاديمية ماستري من بريطانيا.',
    focus: ['المبيعات وخدمة العملاء', 'التسويق المتكامل', 'القيادة الإدارية'],
    profile:
      'https://landing.emasteryacademy.com/experts/2-%D8%AB%D8%A7%D8%A8%D8%AA_%D8%AD%D8%AC%D8%A7%D8%B2%D9%8A',
  },
  {
    name: 'د. سهل مهدي',
    role: 'شريك مؤسس · خبير التسويق الإلكتروني',
    initial: 'س',
    tone: 'lilac',
    photo: 'https://s3.eu-west-1.amazonaws.com/trainer.emasteryacademy.com/hbc570co9e.png',
    founder: true,
    title: 'خبير في التسويق والقيادة',
    bio: 'خبير التسويق الإلكتروني والتجارة الرقمية، ومستشار تسويقي لعدد من الشركات الصغيرة والمتوسطة.',
    focus: ['التسويق الإلكتروني', 'التجارة الإلكترونية', 'القيادة'],
    profile:
      'https://landing.emasteryacademy.com/experts/3-%D8%B3%D9%87%D9%84_%D9%85%D9%87%D8%AF%D9%8A',
  },
]

const trainerTeam: TrainerPerson[] = [
  {
    name: 'إبراهيم سلامة',
    role: 'مدرب مبيعات',
    photo: '/assets/trainers/ibrahim-salama.png',
    initial: 'إ',
    tone: 'sky',
  },
  {
    name: 'أيمن السيد',
    role: 'مدرب مبيعات',
    photo: '/assets/trainers/ayman-elsayed.png',
    initial: 'أ',
    tone: 'coral',
  },
  {
    name: 'نشمي الحربي',
    role: 'خبير مبيعات',
    initial: 'نش',
    tone: 'green',
  },
  {
    name: 'نايف العوبثاني',
    role: 'خبير مبيعات',
    initial: 'نا',
    tone: 'purple',
  },
  {
    name: 'الحارث العمري',
    role: 'خبير مبيعات',
    initial: 'ح',
    tone: 'yellow',
  },
  {
    name: 'غانم العنزي',
    role: 'خبير مبيعات',
    initial: 'غ',
    tone: 'sky',
  },
]

export const trainers = {
  title: 'يدرّب فريقك من باع وقاد فرق مبيعات، لا مجرد محاضرين',
  lead: 'نخبة من المدربين العرب ذوي الخبرة العالية في المبيعات وخدمة العملاء والقيادة، يدرّبون على مواقف من واقع عمل فريقك.',
  people: [
    ...trainerPeople,
    ...trainerTeam,
  ],
  criteria: ['خبرة عملية في الميدان', 'مؤهل علمي وشهادات مهنية', 'مهارة مثبتة في نقل المعرفة'],
} as const

export const pricing = {
  title: 'باقة تناسب حجم فريقك وطموحه',
  lead: 'اشتراك سنوي لكل موظف، يشمل التشخيص والمنصة والشهادات المعتمدة ومدير حساب مخصص. كلما كبر فريقك، زادت المزايا وانخفضت تكلفة الموظف.',
  plans: [
    {
      id: 'start',
      name: 'انطلاق',
      team: '10 – 19 موظفاً',
      /** Per employee per month, billed on an annual commitment. */
      price: '67',
      save: null,
      featured: false,
      tag: null,
      cta: 'ابدأ بالانطلاق',
      features: [
        { label: 'مكتبة 188 دورة تدريبية', included: true },
        { label: 'مسار مبني على تشخيص الفريق', included: true },
        { label: 'كوتش الدرس الذكي', included: true },
        { label: 'لوحة متابعة وتقارير', included: true },
        { label: 'شهادات معتمدة', included: true },
        { label: 'مدير حساب مخصص', included: true },
        { label: 'محاكاة مع كوتش AI', included: false },
        { label: 'بث مباشر تفاعلي', included: false },
      ],
      badge: null,
    },
    {
      id: 'growth',
      name: 'نمو',
      team: '20 – 99 موظفاً',
      /** Per employee per month, billed on an annual commitment. */
      price: '50',
      save: 'وفّر 25% مقارنة بانطلاق',
      featured: true,
      tag: 'الأكثر طلباً',
      cta: 'اختر باقة النمو',
      features: [
        { label: 'كل مزايا انطلاق', included: true },
        { label: 'محاكاة مع كوتش AI — سيناريوهات حسب قطاعك', included: true },
        { label: 'بث مباشر تفاعلي', included: true },
        { label: 'مستشار تدريب', included: true },
        { label: 'بوابة تدريب باسم شركتك', included: true },
        { label: 'مصفوفة جدارات وتحليل احتياج تدريبي (TNA)', included: true },
        { label: 'دعم ملف الإفصاح في «قوى»', included: true },
        { label: 'تقارير فورية عبر Claude وMCP', included: true },
      ],
      badge: null,
    },
    {
      id: 'lead',
      name: 'ريادة',
      team: '100 موظف فأعلى',
      /** Per employee per month, billed on an annual commitment. */
      price: '42',
      save: 'وفّر 17% مقارنة بنمو (38% مقارنة بانطلاق)',
      featured: false,
      tag: null,
      cta: 'تحدث مع مستشار',
      features: [
        { label: 'كل مزايا نمو', included: true },
        { label: 'محاكاة بسيناريوهات مخصصة لبيئة شركتك', included: true },
        { label: 'تكامل مع أنظمتك', included: true },
        { label: 'كوتشينج جماعي مع خبير', included: true },
        { label: 'برامج ودبلومات معتمدة من CPD', included: true },
        { label: 'دعوة شركة صديقة للاستفادة من نفس الباقة', included: true },
      ],
      badge: 'ادعُ شركة صديقة لتستفيد معك من نفس الباقة والحساب التدريبي.',
    },
  ],
  note: 'الأسعار غير شاملة ضريبة القيمة المضافة. تبدأ باقة انطلاق من 7,990 ريال سنوياً لفريق من 10 موظفين.',
  friendNote: 'في باقة ريادة تستطيع دعوة شركة صديقة للاستفادة من نفس الباقة والحساب التدريبي، فتشاركها المزايا والسعر نفسه.',
  matrix: [
    { label: 'حجم الفريق', values: ['10 – 19 موظفاً', '20 – 99 موظفاً', '100 موظف فأعلى'] },
    { label: 'مكتبة 188 دورة تدريبية', values: ['✓', '✓', '✓'] },
    { label: 'مسار مبني على تشخيص الفريق', values: ['✓', '✓', '✓'] },
    { label: 'كوتش الدرس الذكي', values: ['✓', '✓', '✓'] },
    { label: 'لوحة متابعة وتقارير', values: ['✓', '✓', '✓'] },
    { label: 'شهادات معتمدة', values: ['✓', '✓', '✓'] },
    { label: 'مدير حساب مخصص', values: ['✓', '✓', '✓'] },
    { label: 'محاكاة مع كوتش AI', values: ['—', 'سيناريوهات حسب قطاعك', 'سيناريوهات مخصصة لبيئة شركتك'] },
    { label: 'بث مباشر تفاعلي', values: ['—', '✓', '✓'] },
    { label: 'مستشار تدريب', values: ['—', '✓', '✓'] },
    { label: 'بوابة تدريب باسم شركتك', values: ['—', '✓', '✓'] },
    { label: 'مصفوفة جدارات وتحليل احتياج تدريبي (TNA)', values: ['—', '✓', '✓'] },
    { label: 'دعم ملف الإفصاح في «قوى»', values: ['—', '✓', '✓'] },
    { label: 'تقارير فورية عبر Claude وMCP', values: ['—', '✓', '✓'] },
    { label: 'تكامل مع أنظمتك', values: ['—', '—', '✓'] },
    { label: 'كوتشينج جماعي مع خبير', values: ['—', '—', '✓'] },
    { label: 'برامج ودبلومات معتمدة من CPD', values: ['—', '—', '✓'] },
    { label: 'دعوة شركة صديقة للاستفادة من نفس الباقة والحساب التدريبي', values: ['—', '—', '✓'] },
    { label: 'السعر للموظف شهرياً (التزام سنوي)', values: ['67 ريال', '50 ريال', '42 ريال'] },
    { label: 'ما يعادل شهرياً', values: ['67 ريال للموظف', '50 ريال للموظف', '42 ريال للموظف'] },
    {
      label: 'نسبة التوفير',
      values: ['—', 'وفّر 25% مقارنة بانطلاق', 'وفّر 17% مقارنة بنمو (38% مقارنة بانطلاق)'],
    },
  ],
  addonsTitle: 'الإضافات المخصصة',
  addonsLead: 'تُضاف لأي باقة حسب احتياج فريقك، وتُسعّر بشكل مستقل.',
  addons: [
    { title: 'ورش حضورية في مقر العمل', body: 'ورش محاكاة وتطبيق عملي يقدمها خبير داخل شركتك.' },
    { title: 'كوتشينج فردي مع خبير مبيعات', body: 'جلسات لمدراء المبيعات أو أفضل موظفي المبيعات.' },
    { title: 'محتوى مخصص', body: 'دورات تُنتج بأدوات شركتك ومنتجاتها وسياساتها.' },
    { title: 'سيناريوهات محاكاة إضافية', body: 'مبنية على صفقاتكم واعتراضات عملائكم الفعلية.' },
    { title: 'جلسات بث مباشر خاصة', body: 'لفريقك فقط، بمواضيع تختارها.' },
    { title: 'مقاعد إضافية', body: 'لأي موظف جديد ينضم للفريق خلال السنة.' },
  ],
  addonsCta: 'صمّم باقتك مع مستشار',
} as const

export const faq = {
  title: 'أسئلة يسألها مدراء الشركات قبل أن يبدؤوا',
  items: [
    {
      q: 'متى تظهر النتائج؟',
      a: 'النتائج الأولية تظهر غالباً خلال 8 إلى 10 أسابيع، والتغيير الأكبر خلال 3 إلى 6 أشهر. ومن أول أسبوع ستتابع التقدم في لوحة المؤشرات والتقارير الدورية.',
    },
    {
      q: 'هل الاستثمار في تدريب المبيعات وخدمة العملاء والموارد البشرية يستحق فعلاً؟',
      a: 'الدراسات التي بحثت العلاقة بين التعلم وأداء المؤسسات تؤكد أن هناك علاقة واضحة ومباشرة بالنتائج المالية وغير المالية. ما تحتاجه هو أن تمنح فريقك وقتاً كافياً ليتبنى المهارات الجديدة، ونحن نتابع التقدم ونعرضه عليك في تقارير واضحة.',
    },
    {
      q: 'هل التدريب عملي أم نظري؟',
      a: 'عملي في الأساس: خبراء يبنون المهارة، ومحاكاة يومية مع كوتش AI على سيناريوهات من قطاعك، وجلسات بث مباشر تفاعلية، وتطبيق على صفقات فريقك الحقيقية. وفي باقة ريادة يُضاف كوتشينج جماعي مع خبير.',
    },
    {
      q: 'شركتنا فيها أكثر من 50 موظفاً، هل يساعدنا البرنامج في الإفصاح عن التدريب عبر منصة «قوى»؟',
      a: 'نعم، وهذه من أكبر المزايا التي تحصل عليها. المنشآت التي تضم 50 موظفاً فأكثر مطالبة بإفصاح سنوي دقيق عن تدريب موظفيها. مع ماستري، كل ساعة تدريب وكل شهادة وكل نتيجة اختبار موثّقة تلقائياً وجاهزة للرفع، ومستشارك يرافقك في تجهيز الملف حتى يُرفع بدون أخطاء. يعني الميزانية التي ترفع بها مبيعاتك هي نفسها التي تحمي بها شركتك من المخالفات: استثمار واحد، وفائدتان.',
    },
    {
      q: 'هل يمكن أن تستفيد شركة أخرى من باقتنا؟',
      a: 'نعم، في باقة ريادة. تستطيع دعوة شركة صديقة للاستفادة من نفس الباقة والحساب التدريبي، فتحصل على المزايا نفسها وبالسعر نفسه.',
    },
    {
      q: 'لماذا يبدأ حساب الشركات من 10 موظفين؟',
      a: 'لأن التدريب الجماعي هو الذي يغيّر أداء الفريق فعلاً. مع 10 موظفين فأكثر نبني خطة بأهداف مشتركة ومستهدفات واضحة، ونقارن أداء الفريق ببعضه، ويتعلم كل بائع من نجاح زملائه، فتظهر النتائج في أرقام الشركة كلها، لا في أداء فرد واحد. وإذا كان فريقك أصغر، تواصل مع خدمة العملاء وسيرتّبون لك مسارات تدريب تناسب حجم فريقك من خلال خيار تدريب الأفراد.',
    },
    {
      q: 'كم يحتاج الموظف من وقته؟',
      a: 'حوالي 20–30 دقيقة يومياً من الجوال، إضافة إلى جلسات البث المباشر. لا أيام غياب، ولا صفقات ضائعة بسبب التدريب.',
      todo: 'الفترة 20–30 دقيقة تحتاج تأكيداً',
    },
    {
      q: 'كيف تتابعون الأثر؟',
      a: 'نبدأ بتشخيص يحدد مستوى كل مهارة في فريقك، ثم تتابع في لوحة التحكم نسب الإكمال ونتائج الاختبارات والمحاكاة وفجوات المهارات لكل موظف. ويراجع معك مستشار التدريب التقارير بشكل دوري لتعديل الخطة حسب ما يظهر.',
    },
    {
      q: 'هل تتكامل المنصة مع أنظمتنا؟',
      a: 'نعم، تتكامل مع أي نظام تستخدمونه، وأنظمة CRM والموارد البشرية، فتصلكم بيانات التدريب داخل أنظمتكم.',
    },
    {
      q: 'هل المحتوى مخصص لقطاعنا؟',
      a: 'نعم. المسار يُبنى حسب قطاعك وبيئة البيع عندك، وسيناريوهات المحاكاة تُبنى على عملائك واعتراضاتهم. وإذا احتجت محتوى بأدوات شركتك ومنتجاتها تحديداً، ننتجه لك ضمن الإضافات المخصصة.',
    },
    {
      q: 'هل الشهادات معتمدة؟',
      a: 'نعم. برامجنا معتمدة من المؤسسة العامة للتدريب التقني والمهني، والمركز الوطني للتعليم الإلكتروني، وCPD البريطاني للبرامج المهنية والدبلومات.',
    },
    {
      q: 'ماذا لو لم تتحقق النتائج المتوقعة؟',
      a: 'نتفق معك على الأهداف من البداية، ويتابعها معك مستشار التدريب ومدير الحساب طوال السنة. إذا لم يتحرك مؤشر، نعدّل المسار وسيناريوهات المحاكاة فوراً بدون تكلفة إضافية. لا نتركك بعد آخر درس.',
      todo: 'سياسة «بدون تكلفة إضافية» تحتاج تأكيداً',
    },
  ],
} as const

export const booking = {
  eyebrow: 'جلسة تشخيص مجانية',
  title: 'لا تترك صفقاتك لحظّ فريقك',
  lead: 'احجز جلسة تشخيص مجانية مع مستشار مبيعات، واخرج منها بثلاثة أشياء:',
  outcomes: [
    'خريطة بأهم الفجوات في فريقك',
    'مسار تدريب مقترح لكل فئة',
    'الباقة المناسبة لحجم فريقك وأهدافه',
  ],
  formTitle: 'احجز جلستك',
  formSub: '30 دقيقة مع مستشار متخصص في قطاعك.',
  fields: {
    company: 'اسم الشركة',
    fullName: 'الاسم الكامل للمسؤول',
    phone: 'رقم الهاتف',
    email: 'البريد الإلكتروني للعمل',
    employees: 'عدد الموظفين',
    salesEmployees: 'عدد موظفي المبيعات في الشركة',
    country: 'الدولة',
    website: 'الموقع الإلكتروني',
  },
  placeholders: {
    company: 'اسم المنشأة',
    fullName: 'الاسم الأول واسم العائلة',
    phone: '+966501234567',
    email: 'name@company.com',
    employees: 'اختر عدد الموظفين',
    salesEmployees: '0',
    country: 'ابحث عن الدولة',
    website: 'company.com',
  },
  help: {
    fullName: 'اكتب الاسم الأول واسم العائلة، مع مسافة بينهما.',
    phone: 'يرجى إدخال رمز الدولة مع رقم الهاتف.',
    website: 'مثال: company.com',
  },
  requiredNote: 'الحقول المعلّمة بـ * مطلوبة.',
  submit: 'احجز جلسة التشخيص المجانية',
  note: 'يتواصل معك مستشار خلال 24 ساعة عمل. بياناتك سرية ولا تُشارك مع أي جهة.',
  success: 'شكراً، وصل طلبك. سيتواصل معك مستشارك عبر الواتساب لتحديد موعد الجلسة الذي يناسبك.',
  error: 'تعذّر إرسال الطلب. جرّب مرة أخرى، أو راسلنا على',
} as const

export const footer = {
  tagline: 'تدريب يحرّك مؤشرات الأداء',
  linksTitle: 'الموقع',
  contactTitle: 'التواصل',
  accrTitle: 'الاعتمادات',
  copyright: '© 2026 ماستري أكاديمي. جميع الحقوق محفوظة.',
} as const
