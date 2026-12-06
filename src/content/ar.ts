export const site = {
  name: 'ماستري أكاديمي | الأعمال',
  shortName: 'ماستري أكاديمي',
  tagline: 'تدريب يحرّك مؤشرات الأداء',
  phoneNumber: '+966 50 051 4343',
  phoneHref: 'tel:+966500514343',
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
  rotator: ['الأولى عربياً', 'الأكثر تخصصاً', 'مع أفضل الخبراء'],
  primary: 'احجز جلسة استشارية لفريقك',
} as const

/** Hero visual: the field team framed by a live team dashboard and the sales app. */
export const heroVisual = {
  alt: 'فريق مبيعات ماستري الميداني',
  caption: 'لوحة توضيحية من منصة ماستري',
  /** Live company dashboard (laptop + phone share one clock). Illustrative numbers only. */
  dashboard: {
    url: 'ماستري · لوحة تحكم الشركة',
    screens: ['نظرة عامة', 'الموظفون', 'المسارات التدريبية'],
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
    users: { label: 'الموظفون', active: 'نشط', pending: 'بانتظار التفعيل' },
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
  kicker: 'حلول أكاديمية المبيعات وخدمة العملاء',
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

export const accreditationsLabel = 'اعتمادات محلية ودولية'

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
  { name: 'أصول الحديثة للتمويل', src: '/assets/logos/osoul-modern.webp' },
  { name: 'ناتفور', src: '/assets/logos/natfur.webp' },
  { name: 'مصدر', src: '/assets/logos/masdar.webp' },
] as const

export const stats = [
  { value: 188, label: 'دورة تدريبية' },
  { value: 20, prefix: '+', label: 'خبيراً ومدرباً من الميدان' },
  { value: 10, prefix: '+', label: 'قطاعات أعمال مستهدفة' },
  { value: 10000, prefix: '+', label: 'موظف مبيعات مؤهل' },
] as const

export const gaps = {
  title: 'العميل وصل إلى فريقك…',
  /** Second, coral line of the heading. */
  titleMark: 'وخرج بدون صفقة',
  body: 'تنفق الشركات على جلب العملاء أضعاف ما تنفقه على تدريب الفريق الذي يقابلهم. والنتيجة: فرص تضيع في لحظة الحسم، ومحادثات خدمة عملاء تُفقدك عميلاً كان في يدك.',
  groups: [
    {
      key: 'sales',
      label: 'فجوات المبيعات',
      short: 'المبيعات',
      outcome: 'خرجت الفرصة بدون صفقة',
      /** The journey panel: what is being lost, and the meter that falls at every gap. */
      journey: 'فرصة بيع جديدة',
      meter: 'احتمال الإغلاق',
      /** Last line of the illustrative chat, under the outcome. */
      end: 'غادر العميل المحادثة',
      cards: [
        {
          icon: 'percent',
          stage: 'عرض السعر',
          channel: 'store',
          title: 'الخصم أصبح أداة الإغلاق الوحيدة',
          body: 'الفريق لا يدافع عن القيمة، فتتآكل الهوامش.',
          msgs: [
            { who: 'customer', name: 'العميل', text: 'السعر أعلى من العرض اللي وصلني من غيركم.' },
            { who: 'team', name: 'مندوب المبيعات', text: 'ولا يهمك، أنزّل لك السعر إذا أكدت اليوم.', marked: true },
          ],
        },
        {
          icon: 'phone',
          stage: 'المتابعة',
          channel: 'phone',
          title: '«خلني أفكر فيها»… ولا يعود العميل',
          body: 'متابعة بلا خطة، فتتبخّر الفرصة.',
          msgs: [
            { who: 'customer', name: 'العميل', text: 'خلني أفكر فيها.', marked: true },
            { who: 'event', text: 'مرّت أيام… ولم تُرسل أي متابعة' },
          ],
        },
        {
          icon: 'shuffle',
          stage: 'أول لقاء',
          channel: 'field',
          title: 'كل موظف مبيعات يبيع بطريقته',
          body: 'بلا منهجية مدروسة.',
          msgs: [
            { who: 'team', name: 'مندوب آخر', text: 'مرحباً، معك فريق المبيعات. وش اللي تبحث عنه بالضبط؟', marked: true },
            { who: 'customer', name: 'العميل', text: 'شرحت هذا لزميلك من قبل.' },
          ],
        },
        {
          icon: 'hourglass',
          stage: 'أسئلة العميل',
          channel: 'chat',
          title: 'موظف المبيعات الجديد يحتاج شهوراً ليبدأ',
          body: 'وكل شهر انتظار يكلّفك إيراداً.',
          msgs: [{ who: 'team', name: 'موظف جديد', text: 'لحظة، أتأكد من الباقات وأرجع لك.', marked: true }],
        },
      ],
    },
    {
      key: 'service',
      label: 'فجوات خدمة العملاء',
      short: 'خدمة العملاء',
      outcome: 'خرج العميل بدون رضا',
      journey: 'طلب عميل',
      meter: 'رضا العميل',
      end: 'أُغلقت المحادثة دون حل',
      cards: [
        {
          icon: 'headset',
          stage: 'شرح المشكلة',
          channel: 'callcenter',
          title: 'العميل يشرح مشكلته… والفريق يبحث عن الإجابة',
          body: 'بلا مرجع موحّد، يطول الاتصال وتتكرر الأسئلة.',
          msgs: [
            { who: 'customer', name: 'العميل', text: 'المبلغ انخصم من حسابي مرتين.' },
            { who: 'team', name: 'موظف الخدمة', text: 'لحظة، أبحث عن الإجراء وأرجع لك.', marked: true },
          ],
        },
        {
          icon: 'message',
          stage: 'التحويل',
          channel: 'branch',
          title: 'كل موظف خدمة يرد بأسلوبه',
          body: 'بلا معايير موحّدة، تضيع تجربة العميل من موظف لآخر.',
          msgs: [
            { who: 'event', text: 'تحويل إلى موظف آخر' },
            { who: 'team', name: 'موظف آخر', text: 'ممكن تشرح لي المشكلة من البداية؟', marked: true },
          ],
        },
        {
          icon: 'repeat',
          stage: 'إغلاق الشكوى',
          channel: 'email',
          title: 'الشكوى تُغلق… ثم تعود من باب آخر',
          body: 'سببها الجذري بلا علاج، فتتكرر باستمرار.',
          msgs: [
            { who: 'event', text: 'أُغلقت التذكرة' },
            { who: 'customer', name: 'العميل، الشهر التالي', text: 'نفس المشكلة رجعت.', marked: true },
          ],
        },
        {
          icon: 'hourglass',
          stage: 'أول رد',
          channel: 'chat',
          title: 'الموظف الجديد يتعلّم على حساب العميل',
          body: 'كل خطأ في تعلّمه يكلّفك رضا عميل.',
          msgs: [{ who: 'team', name: 'موظف جديد', text: 'أعتذر، ما زلت أتعلّم النظام.', marked: true }],
        },
      ],
    },
  ],
  turnover: {
    label: 'الفجوة التي تدفع ثمنها الإدارتان',
    title: 'كل موظف يغادر يأخذ معه عملاءه وتكلفة تأهيله',
    body: 'دوران الموظفين يعيدك إلى نقطة الصفر كل بضعة أشهر.',
  },
  transitionLead: 'ليست مشكلة أشخاص، بل غياب نظام تطوير مستمر.',
  transitionMark: 'وهذا بالضبط ما تبنيه ماستري لفريقك.',
  /** Where these moments happen: never only in a chat. */
  channels: {
    store: 'في المعرض',
    phone: 'عبر الهاتف',
    field: 'في الميدان',
    chat: 'محادثة إلكترونية',
    callcenter: 'مركز الاتصال',
    branch: 'في الفرع',
    email: 'البريد الإلكتروني',
  },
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
      metric: 'جلسة',
      metricLabel: 'لخريطة فجوات كل فرد',
      body: 'نقيس مستوى كل فرد في كل مهارة، ونحدد الفجوات ذات الأولوية.',
      href: '#how',
      link: 'كيف نشخّص',
    },
    {
      key: 'path',
      title: 'مسار',
      metric: '+1000',
      metricLabel: 'مسار مُمكن لفريقك',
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
      title: 'كوتش المحاكاة الذكي',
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
  kicker: 'لماذا يبدأ الحل من موظف المبيعات؟',
  title: 'ثلاث دقائق مع قادة المبيعات',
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
  title: 'من التشخيص إلى الأثر — بخطوات مدروسة',
  lead: 'كل ساعة تدريب مرتبطة بفجوة محددة في فريقك، ومستشار تدريب يرافقك من أول جلسة حتى آخر تقرير.',
  steps: [
    {
      num: '01',
      title: 'التشخيص مع المديرين',
      body: 'نجلس مع مدير المبيعات أو خدمة العملاء أو الموارد البشرية لتحليل الأداء الحالي، ونحدد الفجوات ذات الأولوية: التنقيب، الإقناع، الاعتراضات، الإغلاق، خدمة العملاء.',
      output: 'صورة واضحة لمستوى كل مهارة.',
      label: 'جلسة استشارية',
      features: [
        ['مقابلة المدير', 'أهداف المبيعات والخدمة'],
        ['تقييم المهارات', 'التنقيب · الإقناع · الاعتراضات · الإغلاق'],
        ['الإطار الزمني'],
      ],
    },
    {
      num: '02',
      title: 'تصميم الخطة',
      body: 'مسار مبني على جدارات فريقك وفجواته وقطاعه والمستوى الإداري لكل فرد.',
      output: 'خطة تدريب بأهداف متفق عليها.',
      label: 'مسار مخصص لفريقك',
      features: [
        ['الجدارات والفجوات', 'مسار مبني على تشخيص فريقك'],
        ['القطاع والمستوى', 'محتوى من واقع بيئة البيع'],
        ['أهداف متفق عليها', 'مؤشرات قياس واضحة'],
      ],
    },
    {
      num: '03',
      title: 'الإطلاق',
      body: 'إسناد المسارات للموظفين بمواعيد وتذكيرات تلقائية، مع جلسات بث مباشر وتمرين يومي مع كوتش المحاكاة الذكي.',
      output: 'فريق يبدأ التدريب من أول أسبوع.',
      label: 'من أول أسبوع',
      meta: '15 دقيقة يومياً',
      features: [
        ['إسناد المسارات', 'مواعيد وتذكيرات تلقائية'],
        ['بث مباشر تفاعلي', 'جلسات مع خبراء الميدان'],
        ['كوتش المحاكاة الذكي', 'محاكاة يومية على محادثات البيع'],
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
      title: 'كوتش المحاكاة الذكي',
      body: 'تمرين يومي على محادثات بيع من واقع قطاعك.',
    },
  ],
  compareTitle: 'التدريب مع ماستري مقابل التدريب التقليدي',
  compare: [
    ['الوقت', 'أيام خارج الميدان', 'دقائق يومية دون إيقاف العمل'],
    ['المواءمة', 'محتوى عام للجميع', 'مسار مبني على تشخيص فريقك'],
    ['التطبيق العملي', 'تمارين محدودة داخل القاعة', 'كوتش المحاكاة الذكي على سيناريوهات من قطاعك، متاح في أي وقت'],
    ['الأعداد', 'محدودة بحجم القاعة', 'مئات أو آلاف الموظفين بسهولة'],
    ['المراجعة', 'لا توجد إعادة', 'إعادة المشاهدة متاحة دائماً'],
    ['القياس', 'يدوي وبطيء', 'آلي بلوحات مؤشرات لحظية'],
    ['المتابعة', 'تنتهي بانتهاء الدورة', 'مستشار تدريب ومدير حساب طوال السنة'],
    ['التكلفة', 'مدرب وقاعة وتنقل وساعات عمل ضائعة، لكل دورة', 'تكلفة مدروسة لكل موظف تغطي الفريق طوال السنة'],
  ],
} as const

export const paths = {
  title: 'ليست 3 مسارات… بل أكثر من 1000 مسار مُمكن',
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
  /** Course pools per option come from `npm run sync:paths` (keyword rules in scripts/sync-path-courses.mjs, keyed by these labels). */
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
      label: 'كوتش المحاكاة الذكي',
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
  /** Tabs kept in the content but not shown for now (client, 2026-12-06: the simulation coach comes back later as a feature). */
  hiddenTabs: ['sim'] as readonly string[],
  /** The assistants a company can connect to its Mastery account (MCP). */
  models: [
    { id: 'claude', name: 'Claude', logo: '/assets/logos/claude.svg' },
    { id: 'chatgpt', name: 'ChatGPT', logo: '/assets/logos/openai-chatgpt.svg' },
    { id: 'gemini', name: 'Gemini', logo: '/assets/logos/gemini.svg' },
  ],
  extra: 'ومعها مكتبة دورات في تطبيقات الذكاء الاصطناعي في المبيعات وخدمة العملاء.',
} as const

/** The AI tabs on screen: `ai.tabs` without `ai.hiddenTabs`. */
export const visibleAiTabs = ai.tabs.filter((tab) => !ai.hiddenTabs.includes(tab.id))

export const reports = {
  title: 'قرارات تدريب مبنية على بيانات… لا على انطباعات',
  lead: 'لوحة تحكم لإدارة التدريب ومديري المبيعات وخدمة العملاء والموارد البشرية تعطيك صورة لحظية عن فريقك، وتجعل تعديل الخطة أو إضافة مسار جديد بضغطة زر.',
  bullets: [
    ['تقارير فورية', 'الحضور والشهادات وساعات التدريب لكل موظف خلال ثوانٍ.'],
    ['تحليل الأداء', 'أكثر الموظفين نشاطاً، والدورات الأعلى إنجازاً، ومن يحتاج متابعة.'],
    ['الالتزام والنتائج', 'نسب الإكمال، ونتائج الاختبارات والمحاكاة، ومتوسط ساعات التدريب.'],
    ['فجوات المهارات', 'أين يقف كل موظف في كل جدارة، وما الخطوة التالية في مساره.'],
    ['إدارة المسارات', 'أنشئ مسارات وأسند الموظفين إليها بمواعيد وتذكيرات تلقائية.'],
    ['متكاملة مع أنظمتك', 'تربط مع الأنظمة التي تستخدمها شركتك.'],
  ],
  note: 'وكل ذلك يراجعه معك مستشار التدريب بشكل دوري، ليتحول التقرير إلى قرار.',
  demoLabel: 'مثال توضيحي',
  /** Each typed query drives exactly one dashboard view (and person, for profiles). */
  scenes: [
    { prompt: 'اعرض أكثر 5 موظفين نشاطاً هذا الشهر', view: 'top', personId: null },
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
    ['الإقناع', 'بث مباشر تفاعلي + كوتش المحاكاة الذكي'],
    ['إدارة الاعتراضات', 'سيناريوهات محاكاة مبنية على اعتراضات عملائهم الفعلية'],
    ['البيع الاستشاري', 'مسار مسجل + تطبيق مباشر على صفقات الفريق'],
    ['المتابعة مع العملاء', 'دورات مسجلة + تقارير متابعة دورية للمدير'],
    ['الالتزام بالإجراءات', 'مسار وظيفي + متابعة المديرين عبر لوحة التحكم'],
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
  /** The company behind the video and the quotes above (its logo sits under the quote). */
  quoteCompany: { name: 'الأصول العقارية', logo: '/assets/logos/mono/alosool.webp' },
  testimonialsTitle: 'آراء عملاء آخرين',
  /**
   * Client testimonials, from https://business.emasteryacademy.com/page (2026-12-02) plus
   * Ultimate Solutions. `logo` is the company's off-white mono logo, tinted by CSS; only
   * companies whose logo could be verified have one, the rest show initials.
   */
  testimonials: [
    {
      quote:
        'أكاديمية المبيعات طورت نظرتي للبيع من مجرد إغلاق الصفقة إلى بناء علاقة قائمة على الفهم وتقديم قيمة حقيقية للعميل. تعلمت كيف أقود الحوار بذكاء، وأوجه العميل للتفكير بطريقة مختلفة تفتح له فرصًا جديدة، وهذا ما أحدث فارقًا واضحًا في عملي كاستشاري مبيعات.',
      name: 'محمد سالم بن سلمه',
      role: 'استشاري مبيعات، شركة أصول الحديثة للتمويل',
      initial: 'م',
      tone: 'yellow',
      company: 'أصول الحديثة للتمويل',
      logo: '/assets/logos/mono/osoul-modern.webp',
    },
    {
      quote:
        'اكتشفت أن البيع ليس مجرد إقناع العميل، بل قيادة الحوار وتغيير طريقة تفكير العميل نفسه. أكثر ما أفادني هو مفهوم Challenger Sale الذي يعلّم البائع أن يضيف معرفة وقيمة للعميل قبل البيع، وهو ما سأطبقه مع فريقي لتحقيق نتائج أفضل.',
      name: 'عبدالله المطيري',
      role: 'مدير مصنع Natfur',
      initial: 'ع',
      tone: 'sky',
      company: 'ناتفور',
      logo: '/assets/logos/mono/natfur.webp',
    },
    {
      quote:
        'أتوجه بكامل شكري للدكتور ثابت حجازي على اتمام دورة اتقان المبيعات خبرتي 14 عام وكانت كل أساليب البيع التي أمارسها تقليدية حتى التحقت في دورة اتقان المبيعات مع د. ثابت غيرت فكري تماماً لأن الدورة تغير فكرك كبائع أو مدير مبيعات أو حتى مدير تنفيذي ومحاور كثيرة جداً يمكنك الاستفادة منها بداية من فهم آلية السوق وأن تجهز خطة تنقيب عن العملاء وخطة استراتيجية وكيف تزود العملاء المحتملين للشركة وكيفية التعامل مع اعتراضات الزبائن وتفهم طبيعة البائعين لديهم وتوعيتهم ..كل الشكر والتقدير لكم ولكل الفريق وعلى رأسهم د. ثابت حجازي',
      name: 'هيثم عادل',
      role: 'مدير فريق المبيعات، شركة مصدر',
      initial: 'ه',
      tone: 'green',
      company: 'مصدر',
      logo: '/assets/logos/mono/masdar.webp',
    },
    {
      quote:
        'التحقت مع ماستري أكاديمي في أكاديمية المبيعات أفادتني الدورة بشكل كبير في عملية بناء وتطوير فريق المبيعات وبدأت تظهر نتائج ممتازة جداً وبشكل ملحوظ حتى بالنسبة لفريق المبيعات لدي تطور أدائهم بشكل كبير أيضاً بعدما تعلمنا عمليات البيع مع د. ثابت.. أنصح الجميع بالدورة هذه تقريباً ثالث أو رابع دورة ألتحق بها مع الأكاديمية وأنصح بها جداً',
      name: 'أشرف الحرازي',
      role: 'مدير تطوير الأعمال، شبكة أباد للتدريب',
      initial: 'أ',
      tone: 'coral',
      company: 'معهد شبكة أباد للتدريب',
      logo: '/assets/logos/mono/abadnet.webp',
    },
    {
      quote:
        'صحيح أنا خبرتي 5 سنوات في مجال العقارات والمبيعات ولكن استفدت كثير من أكاديمية المبيعات، تطورت في البيع وترتيب عملية البيع من A to Z وكيف اقدم عرض البيع بشكل ممتاز وكيف اتعامل مع العملاء في مراحل البيع المختلفة حتى في النهاية أحقق المبيعات التي أطمح لها لذلك أنصح أي شخص حتى لو كانت خبرته كبيرة في مجال البيع أن لا يضيع على نفسه هذه الفرصة للتعلم والتطور بشكل كبير مع د. ثابت حجازي',
      name: 'محمد خليفة',
      role: 'رجل أعمال',
      initial: 'م',
      tone: 'purple',
    },
    {
      quote:
        'تعلمت كيف أكون قائداً فعالاً قادراً على تحفيز الموظفين ورفع أداء الفريق واتخاذ قرارات استراتيجية مؤثرة.',
      name: 'م. محمد الفقيه',
      role: 'مدير الدعم الفني، شركة الحلول التميت',
      initial: 'م',
      tone: 'lilac',
      company: 'Ultimate Solutions',
      logo: '/assets/logos/mono/ultivate.webp',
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
      team: '10 – 49 موظفاً',
      /** Per employee per month, billed on an annual commitment, VAT excluded. */
      price: '59',
      save: null,
      featured: false,
      tag: null,
      cta: 'ابدأ بالانطلاق',
      features: [
        { label: 'مكتبة 188 دورة تدريبية', included: true },
        { label: 'مسار مبني على تشخيص الفريق', included: true },
        { label: 'كوتش الدرس الذكي', included: true },
        { label: 'كوتش المحاكاة الذكي', included: true },
        { label: 'لوحة متابعة وتقارير', included: true },
        { label: 'شهادات معتمدة', included: true },
        { label: 'مدير حساب مخصص', included: true },
        { label: 'بوابة دخول مخصصة', included: true },
      ],
      badge: null,
    },
    {
      id: 'growth',
      name: 'نمو',
      team: '50 – 99 موظفاً',
      /** Per employee per month, billed on an annual commitment, VAT excluded. */
      price: '49',
      save: 'وفّر 17% مقارنة بانطلاق',
      featured: true,
      tag: 'الأكثر طلباً',
      cta: 'اختر باقة النمو',
      features: [
        { label: 'كل مزايا انطلاق', included: true },
        { label: 'بث مباشر تفاعلي', included: true },
        { label: 'مستشار تدريب', included: true },
        { label: 'مصفوفة جدارات وتحليل احتياج تدريبي (TNA)', included: true },
        { label: 'دعم ملف الإفصاح في «قوى»', included: true },
        { label: 'تقارير وأوامر فورية عبر MCP', included: true },
      ],
      badge: null,
    },
    {
      id: 'lead',
      name: 'ريادة',
      team: '100 موظف فأعلى',
      /** Per employee per month, billed on an annual commitment, VAT excluded. */
      price: '85',
      save: null,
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
  note: 'الأسعار غير شاملة ضريبة القيمة المضافة. تبدأ باقة انطلاق من 7,080 ريال سنوياً لفريق من 10 موظفين.',
  friendNote: 'في باقة ريادة تستطيع دعوة شركة صديقة للاستفادة من نفس الباقة والحساب التدريبي، فتشاركها المزايا والسعر نفسه.',
  matrix: [
    { label: 'حجم الفريق', values: ['10 – 49 موظفاً', '50 – 99 موظفاً', '100 موظف فأعلى'] },
    { label: 'مكتبة 188 دورة تدريبية', values: ['✓', '✓', '✓'] },
    { label: 'مسار مبني على تشخيص الفريق', values: ['✓', '✓', '✓'] },
    { label: 'كوتش الدرس الذكي', values: ['✓', '—', '✓'] },
    { label: 'لوحة متابعة وتقارير', values: ['✓', '✓', '✓'] },
    { label: 'شهادات معتمدة', values: ['✓', '✓', '✓'] },
    { label: 'مدير حساب مخصص', values: ['✓', '✓', '✓'] },
    { label: 'بوابة دخول مخصصة', values: ['✓', '—', '✓'] },
    { label: 'كوتش المحاكاة الذكي', values: ['✓', 'سيناريوهات حسب قطاعك', 'سيناريوهات مخصصة لبيئة شركتك'] },
    { label: 'بث مباشر تفاعلي', values: ['—', '✓', '✓'] },
    { label: 'مستشار تدريب', values: ['—', '✓', '✓'] },
    { label: 'مصفوفة جدارات وتحليل احتياج تدريبي (TNA)', values: ['—', '✓', '✓'] },
    { label: 'دعم ملف الإفصاح في «قوى»', values: ['—', '✓', '✓'] },
    { label: 'تقارير وأوامر فورية عبر MCP', values: ['—', '✓', '✓'] },
    { label: 'تكامل مع أنظمتك', values: ['—', '—', '✓'] },
    { label: 'كوتشينج جماعي مع خبير', values: ['—', '—', '✓'] },
    { label: 'برامج ودبلومات معتمدة من CPD', values: ['—', '—', '✓'] },
    { label: 'دعوة شركة صديقة للاستفادة من نفس الباقة والحساب التدريبي', values: ['—', '—', '✓'] },
    { label: 'السعر للموظف شهرياً (التزام سنوي، غير شامل الضريبة)', values: ['59 ريال', '49 ريال', '85 ريال'] },
    { label: 'نسبة التوفير', values: ['—', 'وفّر 17% مقارنة بانطلاق', '—'] },
  ],
  addonsTitle: 'تدريب موجّه',
  addonsLead: 'تُضاف لأي باقة حسب احتياج فريقك، وتُسعّر بشكل مستقل.',
  addons: [
    { title: 'ورش حضورية في مقر العمل', body: 'ورش محاكاة وتطبيق عملي يقدمها خبير داخل شركتك.' },
    { title: 'كوتشينج فردي مع خبير مبيعات', body: 'جلسات لمديري المبيعات أو أفضل موظفي المبيعات.' },
    { title: 'محتوى مخصص', body: 'دورات تُنتج بأدوات شركتك ومنتجاتها وسياساتها.' },
    { title: 'سيناريوهات محاكاة إضافية', body: 'مبنية على صفقاتكم واعتراضات عملائكم الفعلية.' },
    { title: 'جلسات بث مباشر خاصة', body: 'لفريقك فقط، بمواضيع تختارها.' },
  ],
  addonsCta: 'صمّم باقتك مع مستشار',
} as const

export const faq = {
  title: 'أسئلة يطرحها مديرو الشركات قبل أن يبدؤوا',
  items: [
    {
      q: 'متى تظهر النتائج؟',
      a: 'النتائج الأولية تظهر غالباً خلال 8 إلى 10 أسابيع، والتغيير الأكبر خلال 3 إلى 6 أشهر. ومن أول أسبوع ستتابع التقدم في لوحة المؤشرات والتقارير الدورية.',
    },
    {
      q: 'هل الاستثمار في تدريب المبيعات وخدمة العملاء يستحق فعلاً؟',
      a: 'الدراسات التي بحثت العلاقة بين التعلم وأداء المؤسسات تؤكد أن هناك علاقة واضحة ومباشرة بالنتائج المالية وغير المالية. ما تحتاجه هو أن تمنح فريقك وقتاً كافياً ليتبنى المهارات الجديدة، ونحن نتابع التقدم ونعرضه عليك في تقارير واضحة.',
    },
    {
      q: 'هل المحتوى مخصص لقطاعنا؟',
      a: 'نعم. المسار يُبنى حسب قطاعك وبيئة البيع عندك، وسيناريوهات المحاكاة تُبنى على عملائك واعتراضاتهم. وإذا احتجت محتوى بأدوات شركتك ومنتجاتها تحديداً، ننتجه لك ضمن التدريب الموجّه.',
    },
    {
      q: 'هل التدريب عملي أم نظري؟',
      a: 'عملي في الأساس: خبراء يبنون المهارة، وتمرين يومي مع كوتش المحاكاة الذكي على سيناريوهات من قطاعك، وجلسات بث مباشر تفاعلية، وتطبيق على صفقات فريقك الحقيقية. وفي باقة ريادة يُضاف كوتشينج جماعي مع خبير.',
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
      a: 'لأن التدريب الجماعي هو الذي يغيّر أداء الفريق فعلاً. مع 10 موظفين فأكثر نبني خطة بأهداف مشتركة ومستهدفات واضحة، ونقارن أداء الفريق ببعضه، ويتعلم كل موظف من نجاح زملائه، فتظهر النتائج في أرقام الشركة كلها، لا في أداء فرد واحد. وإذا كان فريقك أصغر، تواصل مع خدمة العملاء وسيرتّبون لك مسارات تدريب تناسب حجم فريقك من خلال خيار تدريب الأفراد.',
    },
    {
      q: 'كم يحتاج الموظف من وقته؟',
      a: 'حوالي 20–30 دقيقة يومياً من الجوال، إضافة إلى جلسات البث المباشر. لا أيام غياب، ولا صفقات ضائعة بسبب التدريب.',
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
      q: 'هل الشهادات معتمدة؟',
      a: 'نعم. برامجنا معتمدة من المؤسسة العامة للتدريب التقني والمهني، والمركز الوطني للتعليم الإلكتروني، وCPD البريطاني للبرامج المهنية والدبلومات.',
    },
    {
      q: 'ماذا لو لم تتحقق النتائج المتوقعة؟',
      a: 'نتفق معك على الأهداف من البداية، ويتابعها معك مستشار التدريب ومدير الحساب طوال السنة. إذا لم يتحرك مؤشر، نعدّل المسار وسيناريوهات المحاكاة فوراً بدون تكلفة إضافية. لا نتركك بعد آخر درس.',
    },
  ],
} as const

export const booking = {
  eyebrow: 'جلسة استشارية',
  title: 'لا تترك صفقاتك لحظّ فريقك',
  lead: 'احجز جلسة استشارية مع مستشار التدريب، واخرج منها بثلاثة أشياء:',
  outcomes: [
    'خريطة بأهم الفجوات في فريقك',
    'مسار تدريب مقترح لكل فئة',
    'الباقة المناسبة لحجم فريقك وأهدافه',
  ],
  formTitle: 'احجز جلستك',
  formSub: 'مع مستشار متخصص في قطاعك.',
  /** Shorter line for the /direct hero card. */
  formSubDirect: 'جلسة استشارية مع مستشار متخصص في قطاعك.',
  steps: {
    personalHint: 'الاسم والمسمى الوظيفي والبريد والجوال',
    companyHint: 'الشركة، القطاع، الباقة',
    goalsTitle: 'ما تريد أن تحققه',
    goalsHint: 'التحدي، من يشاركك القرار، موعد البدء',
  },
  fields: {
    company: 'اسم الشركة',
    fullName: 'الاسم الكامل للمسؤول',
    phone: 'رقم الجوال',
    phoneCountry: 'رمز الدولة',
    email: 'البريد الإلكتروني للعمل',
    jobTitle: 'المسمى الوظيفي',
    sector: 'قطاع الشركة',
    sectorOther: 'اكتب القطاع',
    plan: 'الباقة وعدد موظفي المبيعات وخدمة العملاء المطلوب تدريبهم',
    challenge: 'ما أبرز تحدٍ تريد حله في فريقك؟',
    decisionPartner: 'من سيشاركك قرار التدريب في الجلسة؟',
    startTimeline: 'متى تخطط لبدء التدريب؟',
    inviteEmail: 'قم بدعوة متخذ قرار',
  },
  placeholders: {
    company: 'اسم المنشأة',
    fullName: 'الاسم الأول واسم العائلة',
    phone: '501234567',
    email: 'name@company.com',
    jobTitle: 'اختر مسماك الوظيفي',
    sector: 'اختر القطاع',
    sectorOther: 'مثال: الخدمات اللوجستية',
    plan: 'اختر الباقة حسب حجم الفريق',
    challenge: 'مثال: الفريق يخسر الصفقات عند اعتراض السعر',
    decisionPartner: 'اختر (اختياري)',
    startTimeline: 'اختر الموعد',
    inviteEmail: 'name@company.com',
  },
  help: {
    fullName: 'اكتب الاسم الأول واسم العائلة، مع مسافة بينهما.',
    inviteEmail: 'نرسل له دعوة لحضور الجلسة معك.',
  },
  requiredNote: 'الحقول المعلّمة بـ * مطلوبة.',
  submit: 'احجز الجلسة الاستشارية',
  decisionNote: 'نوصيك بحضور صاحب القرار ليخرج الاجتماع بخطوات واضحة.',
  note: 'بياناتك سرية ولا تُشارك مع أي جهة.',
  success: 'شكراً، وصل طلبك. سيتواصل معك مستشارك لتحديد موعد الجلسة الذي يناسبك.',
  error: 'تعذّر إرسال الطلب. جرّب مرة أخرى بعد قليل.',
} as const

export const footer = {
  tagline: 'تدريب يحرّك مؤشرات الأداء',
  linksTitle: 'الموقع',
  contactTitle: 'التواصل',
  accrTitle: 'الاعتمادات',
  copyright: '© 2026 ماستري أكاديمي. جميع الحقوق محفوظة.',
} as const

/**
 * Copy that exists only on the topic pages (/how, /ai, /paths, /pricing).
 * Everything else on those pages reuses the sections' own content above.
 * Drafted from existing site copy, no new numbers or claims: needs client review.
 */
export const pages = {
  how: {
    hero: {
      eyebrow: 'طريقة العمل',
      title: 'من التشخيص إلى الأثر',
      mark: 'في أربع خطوات',
      stats: [
        { value: '4', label: 'خطوات من التشخيص إلى المتابعة' },
        { value: '15', label: 'دقيقة تدريب يومياً دون إيقاف العمل' },
        { value: '24/7', label: 'كوتش المحاكاة الذكي متاح دائماً' },
      ],
    },
    jumpLabel: 'أقسام طريقة العمل',
    stepsGroup: {
      kicker: 'الخطوات',
      title: 'أربع خطوات، كل خطوة لها مخرج واضح',
      lead: 'لا تبدأ ماستري بالمحتوى، بل بفريقك: نعرف أين يقف، ثم نبني له المسار، ونطلقه، ونتابع أثره مع مستشار التدريب.',
    },
    deliveryLead: 'ثلاث طرق تدريب تعمل معاً، كلها من الجوال وبين مهام اليوم.',
    compareGroup: {
      kicker: 'المقارنة',
      lead: 'ثمانية فروق بين التدريب مع ماستري والتدريب التقليدي، لكل فرق مشهد حيّ يوضّحه.',
    },
    compareWas: 'بدلاً من',
  },
  ai: {
    hero: {
      eyebrow: 'الذكاء الاصطناعي',
      title: 'خبير يدرّب فريقك…',
      mark: 'وذكاء اصطناعي يكمل المهمة',
      stats: [
        { value: '24/7', label: 'كوتش المحاكاة الذكي متاح دائماً' },
        { value: '3', label: 'مساعدات تربطها بحسابك: Claude وChatGPT وGemini' },
        { value: '15', label: 'دقيقة تدريب يومياً من الجوال' },
      ],
    },
    jumpLabel: 'أقسام الذكاء الاصطناعي',
    /** Per tab of `ai.tabs` (same ids): what the demo beside it shows. */
    points: {
      sim: [
        'عميل افتراضي من قطاعك وبيئة البيع عندك',
        'تقييم فوري بعد كل رد على مهارات البيع الأساسية',
        'سيناريوهات مبنية على اعتراضات عملائكم الفعلية',
      ],
      lesson: [
        'اسأل بلغتك أثناء الدرس دون أن تتركه',
        'شرح بأمثلة من بيئة عملك ومنتجاتك',
        'اختبار فهم فوري قبل الانتقال للدرس التالي',
      ],
      mcp: [
        'اسأل بلغتك العادية واحصل على تقرير خلال ثوانٍ',
        'أنشئ سيناريوهات تدريب لمجموعة كاملة بطلب واحد',
        'اتصال آمن يلتزم بصلاحيات شركتك',
      ],
    },
    dashboardGroup: {
      kicker: 'لوحة المؤشرات',
    },
    /** The three dashboard views, each with the `reports.bullets` it shows (by index). */
    views: [
      { id: 'dash-top', title: 'من الأكثر نشاطاً؟', bullets: [0, 1] },
      { id: 'dash-gaps', title: 'أين فجوات الفريق؟', bullets: [3, 4] },
      { id: 'dash-profile', title: 'أين يقف كل موظف؟', bullets: [2, 5] },
    ],
  },
  paths: {
    hero: {
      eyebrow: 'المسارات',
      title: 'ليست 3 مسارات…',
      mark: 'بل أكثر من 1000 مسار مُمكن',
      stats: [
        { value: '+1000', label: 'مسار مُمكن لفريقك' },
        { value: '4', label: 'أبعاد يُبنى منها المسار' },
        { value: '188', label: 'دورة تدريبية في المكتبة' },
      ],
    },
    jumpLabel: 'أقسام المسارات',
    /** Lead per dimension of `paths.dimensions` (same keys). */
    dimensions: {
      competency: 'نبدأ من الفجوة التي كشفها التشخيص، ونبني الجدارة التي تسدّها. هذه بعض برامج مكتبة ماستري لكل جدارة.',
      sector: 'المحتوى وسيناريوهات المحاكاة من واقع قطاعك وعملائه واعتراضاتهم.',
      level: 'لكل مستوى إداري مسؤولياته، فيختلف المسار بين موظف المبيعات والمشرف والمدير.',
      env: 'البيع في الميدان غير البيع عبر الهاتف أو في المعرض، فيتدرّب كل موظف على مواقف بيئته.',
    },
    /** One line under each option card, by dimension. `{x}` is the option. */
    optionLine: {
      sector: 'محتوى وسيناريوهات من واقع {x}',
      sectorOther: 'نبني المسار لقطاعك حتى لو لم يكن في القائمة',
      level: 'مسار يناسب مسؤوليات {x}',
      env: 'تمارين على مواقف {x}',
    },
    noCourses: 'برامج هذه الجدارة تُختار لفريقك في جلسة التشخيص.',
    builderTitle: 'ابنِ مسار فريقك',
  },
  pricing: {
    hero: {
      eyebrow: 'الباقات',
      title: 'باقة تناسب حجم فريقك',
      mark: 'وطموحه',
      stats: [
        { value: '59', label: 'ريال شهرياً للموظف · انطلاق' },
        { value: '49', label: 'ريال شهرياً للموظف · نمو' },
        { value: '85', label: 'ريال شهرياً للموظف · ريادة' },
      ],
    },
    jumpLabel: 'أقسام الباقات',
    /** Per plan id: who it fits, from the plan's own features and team size. */
    plans: {
      start: {
        lead: 'لفرق المبيعات التي تريد أن تبدأ بخطة مبنية على تشخيص، بمكتبة كاملة وكوتش المحاكاة الذكي وشهادات معتمدة ومدير حساب مخصص.',
        fits: ['فريقك بين 10 و49 موظفاً', 'تريد مساراً مبنياً على تشخيص الفريق وتمريناً مع كوتش المحاكاة الذكي', 'تريد متابعة التقدّم بلوحة وتقارير'],
      },
      growth: {
        lead: 'للفرق التي تريد التدريب العملي اليومي: محاكاة على سيناريوهات قطاعك، وبث مباشر تفاعلي، ومستشار تدريب يرافقك.',
        fits: [
          'فريقك بين 50 و99 موظفاً',
          'تحتاج محاكاة على سيناريوهات قطاعك',
          'تحتاج مصفوفة جدارات وتحليل احتياج تدريبي، ودعم ملف الإفصاح في «قوى»',
        ],
      },
      lead: {
        lead: 'للشركات التي تريد تدريباً مبنياً على بيئتها: سيناريوهات مخصصة، تكامل مع أنظمتها، وكوتشينج جماعي مع خبير.',
        fits: [
          'فريقك 100 موظف فأكثر',
          'تحتاج سيناريوهات محاكاة مخصصة لبيئة شركتك وتكاملاً مع أنظمتك',
          'تريد برامج ودبلومات معتمدة من CPD ودعوة شركة صديقة',
        ],
      },
    },
    fitsTitle: 'تناسبك إذا:',
    compareTitle: 'قارن كل المزايا',
    compareLead: 'كل ميزة في كل باقة، في جدول واحد.',
    faqTitle: 'أسئلة عن الباقات',
    /** Questions of `faq.items` shown on /pricing (matched by their text). */
    faqQuestions: [
      'هل الاستثمار في تدريب المبيعات وخدمة العملاء يستحق فعلاً؟',
      'لماذا يبدأ حساب الشركات من 10 موظفين؟',
      'هل المحتوى مخصص لقطاعنا؟',
      'هل يمكن أن تستفيد شركة أخرى من باقتنا؟',
      'شركتنا فيها أكثر من 50 موظفاً، هل يساعدنا البرنامج في الإفصاح عن التدريب عبر منصة «قوى»؟',
      'ماذا لو لم تتحقق النتائج المتوقعة؟',
    ],
  },
} as const
