/**
 * @file site.ts
 * الملف المركزي الموحد لإعدادات وهوية المنصة (Single Source of Truth)
 * كل البيانات (الاسم، الألوان، الرقم، الصور، النصوص، وإعدادات الأمان) تُقرأ من هذا الملف حصراً.
 */

import type { ThemeOverrides } from '../lib/themeEngine';
import academyEmblemDataUrl from '../assets/english/academy-emblem.jpg?inline';

export interface FeatureFlags {
  courses: boolean;
  exams: boolean;
  groups: boolean;
  announcements: boolean;
  manualPayments: boolean;
  codingLab: boolean; // يُستخدم الآن كميزة "مختبر النطق والقواعد الصوتية"
  certificates: boolean;
  themeSwitcher: boolean;
  analytics: boolean;
}

export interface DailyEnglishCard {
  word: string;
  ipa: string;
  partOfSpeech: string;
  arabicMeaning: string;
  example: string;
  exampleTranslation: string;
  tip: string;
}

export interface GradeDefinition {
  id: string;
  title: string;
  shortTitle: string;
  description: string;
  badgeColor: string;
  stage?: 'primary' | 'prep' | 'secondary';
}

export interface SiteConfig {
  operationMode: 'offline' | 'hybrid' | 'hosted';
  theme: {
    activeThemeId: string;
    customOverrides?: ThemeOverrides;
  };
  featureFlags: FeatureFlags;
  teacher: {
    name: string;
    shortName: string;
    honorific: string;
    title: string;
    subject: string;
    tagline: string;
    bio: string;
    experienceYears: number;
    studentsCount: number;
    coursesCount: number;
    rating: number;
    successRate: number;
    avatarUrl: string;
    coverUrl?: string;
    codePreviewSnippet: string;
    dailyEnglishCards: DailyEnglishCard[];
  };
  security: {
    teacherPasscodeHash: string;
    codePrefix: string;
    adminPortalLabel: string;
  };
  brand: {
    name: string;
    shortName: string;
    slogan: string;
    logoText: string;
    logoIcon: string;
    footerNote: string;
  };
  colors: {
    light: {
      primary: string;
      primaryHover: string;
      secondary: string;
      accent: string;
      background: string;
      surface: string;
      surfaceHover: string;
      border: string;
      text: string;
      textMuted: string;
    };
    dark: {
      primary: string;
      primaryHover: string;
      secondary: string;
      accent: string;
      background: string;
      surface: string;
      surfaceHover: string;
      border: string;
      text: string;
      textMuted: string;
    };
  };
  payments: {
    currency: string;
    currencySymbol: string;
    vodafoneCash: {
      enabled: boolean;
      number: string;
      accountName: string;
      instructions: string;
    };
    instapay: {
      enabled: boolean;
      identifier: string;
      accountName: string;
      instructions: string;
    };
    bankTransfer: {
      enabled: boolean;
      bankName: string;
      accountNumber: string;
      iban: string;
      holderName: string;
      instructions: string;
    };
  };
  contact: {
    whatsapp: string;
    whatsappDirectUrl: string;
    telegram: string;
    youtube: string;
    facebook: string;
    email: string;
    phone: string;
    supportHours: string;
  };
  grades: GradeDefinition[];
  copy: {
    hero: {
      badge: string;
      title: string;
      highlight: string;
      subtitle: string;
      primaryCta: string;
      secondaryCta: string;
      activateCodeCta: string;
    };
    whyUs: Array<{
      id: string;
      title: string;
      description: string;
      icon: string;
      metric: string;
    }>;
    testimonials: Array<{
      id: string;
      studentName: string;
      grade: string;
      quote: string;
      score: string;
      school: string;
    }>;
    faqs: Array<{
      id: string;
      question: string;
      answer: string;
    }>;
    ctaBanner: {
      badge: string;
      title: string;
      subtitle: string;
      primaryBtn: string;
      secondaryBtn: string;
    };
  };
}

export const defaultFeatureFlags: FeatureFlags = {
  courses: true,
  exams: true,
  groups: true,
  announcements: true,
  manualPayments: true,
  codingLab: true,
  certificates: true,
  themeSwitcher: true,
  analytics: true,
};

export const defaultDailyEnglishCards: DailyEnglishCard[] = [
  {
    word: 'Fluency',
    ipa: '/ˈfluː.ən.si/',
    partOfSpeech: 'noun',
    arabicMeaning: 'الطلاقة اللغوية',
    example: 'Daily practice is the fastest key to English fluency.',
    exampleTranslation: 'الممارسة اليومية هي أسرع مفتاح للطلاقة في اللغة الإنجليزية.',
    tip: 'الصفة منها: fluent · والظرف: fluently',
  },
  {
    word: 'Achieve',
    ipa: '/əˈtʃiːv/',
    partOfSpeech: 'verb',
    arabicMeaning: 'يُحقق / يُنجز',
    example: 'Hard work helps you achieve your highest exam scores.',
    exampleTranslation: 'العمل الجاد يساعدك على تحقيق أعلى درجات الامتحان.',
    tip: 'الاسم منها: achievement (إنجاز) · متلازمة: achieve a goal',
  },
  {
    word: 'Break the ice',
    ipa: '/breɪk ðiː aɪs/',
    partOfSpeech: 'idiom',
    arabicMeaning: 'يكسر حاجز الجمود / يبدأ التعارف',
    example: 'Mr. Amir started the class with a fun game to break the ice.',
    exampleTranslation: 'بدأ المستر أمير الحصة بلعبة ممتعة لكسر حاجز الجمود.',
    tip: 'تعبير اصطلاحي شائع جداً في المحادثة وامتحانات الثانوية.',
  },
  {
    word: 'Resilient',
    ipa: '/rɪˈzɪl.jənt/',
    partOfSpeech: 'adj',
    arabicMeaning: 'مرن / قادر على التكيف والتعافي',
    example: 'Resilient learners turn every mistake into a step forward.',
    exampleTranslation: 'المتعلمون المرنون يحوّلون كل خطأ إلى خطوة للأمام.',
    tip: 'مرادفات: adaptable, strong · العكس: fragile',
  },
  {
    word: 'Expand',
    ipa: '/ɪkˈspænd/',
    partOfSpeech: 'verb',
    arabicMeaning: 'يوسّع / ينمّي',
    example: 'Reading short stories will expand your vocabulary naturally.',
    exampleTranslation: 'قراءة القصص القصيرة توسّع حصيلتك اللغوية بشكل طبيعي.',
    tip: 'انتبه للفرق بين expand (يتوسع) و expend (ينفق/يبذل).',
  },
];

export const defaultSiteConfig: SiteConfig = {
  operationMode: 'offline',
  theme: {
    activeThemeId: 'emerald-academy',
  },
  featureFlags: { ...defaultFeatureFlags },
  teacher: {
    name: 'المستر أمير وحيد',
    shortName: 'أمير وحيد',
    honorific: 'المستر',
    title: 'مدرس اللغة الإنجليزية',
    subject: 'اللغة الإنجليزية',
    tagline: 'أتقن الإنجليزية بثقة.. من التأسيس للتفوق في الامتحان',
    bio: 'متخصص في تدريس اللغة الإنجليزية للمناهج المصرية من الصف الأول الابتدائي حتى الثالث الثانوي بأسلوب تفاعلي يجمع بين التأسيس الصوتي، فهم القواعد بلا حفظ، مهارات القراءة والكتابة، والتدريب المكثف على امتحانات الوزارة.',
    experienceYears: 10,
    studentsCount: 15800,
    coursesCount: 12,
    rating: 4.98,
    successRate: 99.6,
    avatarUrl: academyEmblemDataUrl,
    coverUrl: '/assets/english/hero-english-academy.jpg',
    codePreviewSnippet: 'Fluency = Vocabulary + Grammar + Daily Practice',
    dailyEnglishCards: defaultDailyEnglishCards,
  },
  security: {
    teacherPasscodeHash: '',
    codePrefix: 'AW',
    adminPortalLabel: 'بوابة الإدارة',
  },
  brand: {
    name: 'أكاديمية المستر أمير وحيد للغة الإنجليزية',
    shortName: 'AmirEnglish',
    slogan: 'منصتك المتكاملة لتعلم اللغة الإنجليزية من أولى ابتدائي لتالتة ثانوي',
    logoText: 'أمير وحيد',
    logoIcon: 'BookOpen',
    footerNote: 'منصة متخصصة في تدريس اللغة الإنجليزية لجميع المراحل الدراسية في مصر',
  },
  colors: {
    light: {
      primary: '#0E7C5A',
      primaryHover: '#0A6146',
      secondary: '#B45309',
      accent: '#0F766E',
      background: '#F7FAF8',
      surface: '#FFFFFF',
      surfaceHover: '#EFF5F2',
      border: '#D7E5DE',
      text: '#0C1F18',
      textMuted: '#4B6358',
    },
    dark: {
      primary: '#34D399',
      primaryHover: '#10B981',
      secondary: '#E3B341',
      accent: '#2DD4BF',
      background: '#081411',
      surface: '#0F221D',
      surfaceHover: '#163029',
      border: '#1F3F36',
      text: '#F2FAF7',
      textMuted: '#99B8AC',
    },
  },
  payments: {
    currency: 'جنيه مصري',
    currencySymbol: 'ج.م',
    vodafoneCash: {
      enabled: true,
      number: '01000000000',
      accountName: 'المستر أمير وحيد',
      instructions:
        'حول قيمة الاشتراك إلى رقم المحفظة الموضح أعلاه (يمكنك تحديثه من لوحة المدرس)، ثم أرسل رقم الطلب عبر واتساب لاستلام كود التفعيل الفوري.',
    },
    instapay: {
      enabled: true,
      identifier: 'amirwahid@instapay',
      accountName: 'Mr. Amir Wahid',
      instructions:
        'حول لحظياً عبر تطبيق InstaPay إلى العنوان الموضح أعلاه، ثم أرسل رقم الطلب على واتساب لاستلام كود تفعيل الكورس.',
    },
    bankTransfer: {
      enabled: true,
      bankName: 'البنك الأهلي المصري (NBE)',
      accountNumber: '000000000000000',
      iban: 'EG0000000000000000000000000',
      holderName: 'أمير وحيد',
      instructions:
        'عند التحويل البنكي يرجى الاحتفاظ برقم المرجع وإرساله مع رقم الطلب لاستلام كود التفعيل.',
    },
  },
  contact: {
    whatsapp: '+201000000000',
    whatsappDirectUrl:
      'https://wa.me/201000000000?text=%D9%85%D8%B1%D8%AD%D8%A8%D8%A7%D9%8B%20%D9%85%D8%B3%D8%AA%D8%B1%20%D8%A3%D9%85%D9%8A%D8%B1%20%D9%88%D8%AD%D9%8A%D8%AF%D8%8C%20%D8%A3%D8%B1%D9%8A%D8%AF%20%D8%A7%D9%84%D8%A7%D8%B3%D8%AA%D9%81%D8%B3%D8%A7%D8%B1%20%D8%B9%D9%86%20%D9%83%D9%88%D8%B1%D8%B3%D8%A7%D8%AA%20%D8%A7%D9%84%D9%84%D8%BA%D8%A9%20%D8%A7%D9%84%D8%A5%D9%86%D8%AC%D9%84%D9%8A%D8%B2%D9%8A%D8%A9',
    telegram: 'https://t.me/+201000000000',
    youtube: 'https://youtube.com',
    facebook: 'https://facebook.com',
    email: 'contact@amirenglish.eg',
    phone: '+201000000000',
    supportHours: 'يومياً من 10 صباحاً حتى 11 مساءً',
  },
  grades: [
    {
      id: 'all',
      title: 'جميع الصفوف',
      shortTitle: 'الكل',
      description: 'كافة الـ 12 كورساً من الصف الأول الابتدائي إلى الثالث الثانوي',
      badgeColor: 'emerald',
    },
    // المرحلة الابتدائية
    {
      id: 'prim1',
      title: 'الصف الأول الابتدائي',
      shortTitle: '1 ابتدائي',
      description: 'تأسيس الحروف والأصوات (Phonics) والتحيات والألوان والعائلة والأرقام',
      badgeColor: 'emerald',
      stage: 'primary',
    },
    {
      id: 'prim2',
      title: 'الصف الثاني الابتدائي',
      shortTitle: '2 ابتدائي',
      description: 'الأصوات الطويلة والمركبة، الفصل والمنزل، البيئة والأهرامات والرياضة',
      badgeColor: 'emerald',
      stage: 'primary',
    },
    {
      id: 'prim3',
      title: 'الصف الثالث الابتدائي',
      shortTitle: '3 ابتدائي',
      description: 'المحادثات اليومية، القصص القصيرة، الصحة والأمان والتكنولوجيا',
      badgeColor: 'emerald',
      stage: 'primary',
    },
    {
      id: 'prim4',
      title: 'الصف الرابع الابتدائي',
      shortTitle: '4 ابتدائي',
      description: 'الحواس الخمس، المجتمع المصري، الكتابة الوظيفية والصفات والمقارنة',
      badgeColor: 'emerald',
      stage: 'primary',
    },
    {
      id: 'prim5',
      title: 'الصف الخامس الابتدائي',
      shortTitle: '5 ابتدائي',
      description: 'الهوايات، الصحة، الطقس، المجموعة الشمسية، وكتابة الفقرات والتقارير',
      badgeColor: 'emerald',
      stage: 'primary',
    },
    {
      id: 'prim6',
      title: 'الصف السادس الابتدائي',
      shortTitle: '6 ابتدائي',
      description: 'أماكن مصر المدهشة، الموارد الطبيعية، السيرة الذاتية، والإبداع والامتحانات',
      badgeColor: 'emerald',
      stage: 'primary',
    },
    // المرحلة الإعدادية
    {
      id: 'prep1',
      title: 'الصف الأول الإعدادي',
      shortTitle: '1 إعدادي',
      description: 'الحياة الرقمية، القدوة، الحضارة المصرية، الإيميل والمحادثات اليومية',
      badgeColor: 'teal',
      stage: 'prep',
    },
    {
      id: 'prep2',
      title: 'الصف الثاني الإعدادي',
      shortTitle: '2 إعدادي',
      description: 'جيل ألفا، البصمة الرقمية، مواجهة التحديات، الفنون، والجمل الشرطية',
      badgeColor: 'teal',
      stage: 'prep',
    },
    {
      id: 'prep3',
      title: 'الصف الثالث الإعدادي',
      shortTitle: '3 إعدادي',
      description: 'الشهادة الإعدادية: الهوية، الذكاء الاصطناعي، القصص، الرياضة والمراجعات',
      badgeColor: 'teal',
      stage: 'prep',
    },
    // المرحلة الثانوية
    {
      id: 'sec1',
      title: 'الصف الأول الثانوي',
      shortTitle: '1 ثانوي',
      description: 'التراث المصري، العمل التطوعي، كتابة المقال والـ CV ورواية The Old Man and the Sea',
      badgeColor: 'amber',
      stage: 'secondary',
    },
    {
      id: 'sec2',
      title: 'الصف الثاني الثانوي',
      shortTitle: '2 ثانوي',
      description: 'التنمية المستدامة، الإعلام، المهارات الحياتية ورواية Around the World in 80 Days',
      badgeColor: 'amber',
      stage: 'secondary',
    },
    {
      id: 'sec3',
      title: 'الصف الثالث الثانوي',
      shortTitle: '3 ثانوي',
      description: 'الثانوية العامة كاملة: الـ 12 وحدة ورواية The Count of Monte Cristo وامتحانات شاملة',
      badgeColor: 'amber',
      stage: 'secondary',
    },
  ],
  copy: {
    hero: {
      badge: 'المنهج المصري 2025/2026 · من 1 ابتدائي حتى 3 ثانوي',
      title: 'اتقن الإنجليزية صح مع',
      highlight: 'المستر أمير وحيد',
      subtitle:
        'أكاديمية لغوية متكاملة تضم 12 كورساً هرمياً منظماً (وحدات ← دروس ← صفحات شرح وتدريبات) مع نطق صوتي تفاعلي، قواعد مبسطة، وروايات الثانوية العامة.',
      primaryCta: 'استكشف الـ 12 كورساً',
      secondaryCta: 'تواصل واتساب مباشر',
      activateCodeCta: 'معاك كود تفعيل؟ فعّل كورسـك',
    },
    whyUs: [
      {
        id: '1',
        title: 'نطق صوتي تفاعلي ومفردات منظمة',
        description:
          'استمع لنطق الكلمات والتعبيرات الإنجليزية بلهجة بريطانية أو أمريكية مباشرة داخل المنصة مع جداول المعاني والأمثلة والمترادفات.',
        icon: 'Headphones',
        metric: 'UK / US Audio',
      },
      {
        id: '2',
        title: 'شرح هرمي ذكي: وحدة ← درس ← صفحات',
        description:
          'كل درس مقسم إلى 4 صفحات مركّزة: مفردات، شرح قواعد/صوتيات، قراءة ومحادثة وكتابة، ثم كويز تفاعلي بتصحيح وشرح فوري.',
        icon: 'BookOpen',
        metric: '12 كورساً كاملاً',
      },
      {
        id: '3',
        title: 'امتحانات شاملة على نظام الوزارة',
        description:
          'بنك أسئلة محدّث وامتحان إلكتروني مستقل لكل صف من الأول الابتدائي إلى الثالث الثانوي مع تفسير كل إجابة بالعربية.',
        icon: 'FileCheck2',
        metric: 'تصحيح تلقائي',
      },
    ],
    testimonials: [
      {
        id: '1',
        studentName: 'سلمى أحمد عبد الرحمن',
        grade: 'تالتة ثانوي',
        quote:
          'طريقة المستر أمير وحيد في تقسيم كل درس لصفحات كلمات وجرامر وقراءة ثم كويز فوري خلتني أراجع المنهج كامل وأقفل الامتحان بثقة.',
        score: '49.5 / 50',
        school: 'الثانوية العامة',
      },
      {
        id: '2',
        studentName: 'يوسف محمود الشريف',
        grade: 'تالتة إعدادي',
        quote:
          'أول مرة أفهم القواعد والمحادثات من غير حفظ، وخاصية النطق الصوتي جوه المنصة حسّنت نطقي جداً.',
        score: 'الدرجة النهائية',
        school: 'الشهادة الإعدادية',
      },
      {
        id: '3',
        studentName: 'ولية أمر — فريدة كريم',
        grade: 'رابعة ابتدائي',
        quote:
          'المنصة منظمة جداً ومناسبة للأولاد الصغيرين، بنتي بتذاكر الدرس صفحة صفحة وبتستمتع بحل الكويز في آخر كل درس لوحدها.',
        score: 'ممتازة · 98%',
        school: 'المرحلة الابتدائية',
      },
    ],
    faqs: [
      {
        id: '1',
        question: 'هل تغطي المنصة جميع الصفوف الدراسية في مصر؟',
        answer:
          'نعم! تحتوي المنصة على 12 كورساً كاملاً تغطي المنهج المصري 2025/2026 من الصف الأول الابتدائي حتى الصف الثالث الثانوي (ابتدائي 6 كورسات + إعدادي 3 كورسات + ثانوي 3 كورسات شاملة الروايات المقررة).',
      },
      {
        id: '2',
        question: 'كيف يعمل تقسيم كل درس داخل الكورس؟',
        answer:
          'يتبع كل كورس تسلسلاً هرمياً واضحاً: وحدات (Units) ← دروس (Lessons) ← 4 صفحات داخل كل درس: الصفحة الأولى للمفردات والنطق، الثانية لشرح القواعد أو الصوتيات، الثالثة للقراءة والمحادثة أو الكتابة، والرابعة لتدريبات تفاعلية بتصحيح تلقائي فوري.',
      },
      {
        id: '3',
        question: 'هل يمكنني تجربة الدروس قبل الاشتراك؟',
        answer:
          'نعم بالتأكيد! الدرس الأول في كل كورس متاح كحصة تجريبية مجانية بالكامل لتتأكد من جودة الشرح والأسئلة والنطق الصوتي قبل التفعيل.',
      },
      {
        id: '4',
        question: 'إزاي أشترك في كورس أو أفعّل كود التفعيل الخاص بي؟',
        answer:
          'اضغط على "اشترك الآن" في الكورس المطلوب لتظهر لك تفاصيل الدفع ورقم الطلب، أو اضغط على "تفعيل كود" وأدخل الكود الذي استلمته من المستر أمير وحيد ليفتح الكورس فوراً.',
      },
    ],
    ctaBanner: {
      badge: 'رحلتك نحو الدرجة النهائية في اللغة الإنجليزية',
      title: 'ابدأ التعلم الآن مع المستر أمير وحيد',
      subtitle:
        'اختر صفك الدراسي من الابتدائي حتى الثالث الثانوي، جرّب الحصة المجانية، وفعّل كورسـك في ثوانٍ.',
      primaryBtn: 'تصفح الـ 12 كورساً',
      secondaryBtn: 'تواصل عبر واتساب',
    },
  },
};

const CONFIG_STORAGE_KEY = 'amir_english_site_config_v1';

function loadInitialConfig(): SiteConfig {
  try {
    const saved = localStorage.getItem(CONFIG_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      return {
        ...defaultSiteConfig,
        ...parsed,
        operationMode: parsed.operationMode || defaultSiteConfig.operationMode,
        theme: {
          activeThemeId: parsed.theme?.activeThemeId || defaultSiteConfig.theme.activeThemeId,
          customOverrides: parsed.theme?.customOverrides || undefined,
        },
        featureFlags: { ...defaultFeatureFlags, ...(parsed.featureFlags || {}) },
        teacher: {
          ...defaultSiteConfig.teacher,
          ...(parsed.teacher || {}),
          avatarUrl:
            !parsed.teacher?.avatarUrl ||
            parsed.teacher.avatarUrl === '/assets/english/teacher-emblem.jpg' ||
            parsed.teacher.avatarUrl === '/assets/english/academy-emblem.jpg'
              ? defaultSiteConfig.teacher.avatarUrl
              : parsed.teacher.avatarUrl,
          dailyEnglishCards:
            Array.isArray(parsed.teacher?.dailyEnglishCards) &&
            parsed.teacher.dailyEnglishCards.length > 0
              ? parsed.teacher.dailyEnglishCards
              : defaultDailyEnglishCards,
        },
        security: {
          teacherPasscodeHash:
            typeof parsed.security?.teacherPasscodeHash === 'string'
              ? parsed.security.teacherPasscodeHash
              : '',
          codePrefix: parsed.security?.codePrefix || defaultSiteConfig.security.codePrefix,
          adminPortalLabel:
            parsed.security?.adminPortalLabel || defaultSiteConfig.security.adminPortalLabel,
        },
        brand: { ...defaultSiteConfig.brand, ...(parsed.brand || {}) },
        colors: {
          light: { ...defaultSiteConfig.colors.light, ...(parsed.colors?.light || {}) },
          dark: { ...defaultSiteConfig.colors.dark, ...(parsed.colors?.dark || {}) },
        },
        payments: { ...defaultSiteConfig.payments, ...(parsed.payments || {}) },
        contact: { ...defaultSiteConfig.contact, ...(parsed.contact || {}) },
        grades:
          Array.isArray(parsed.grades) && parsed.grades.length > 0
            ? parsed.grades
            : defaultSiteConfig.grades,
        copy: { ...defaultSiteConfig.copy, ...(parsed.copy || {}) },
      };
    }
  } catch {
    // ignore storage errors
  }
  return defaultSiteConfig;
}

export const siteConfig: SiteConfig = loadInitialConfig();

export function updateSiteConfig(partial: Partial<SiteConfig>): SiteConfig {
  Object.assign(siteConfig, partial);
  try {
    localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(siteConfig));
  } catch {
    // ignore quota errors
  }
  return siteConfig;
}

export function resetSiteConfig(): SiteConfig {
  try {
    localStorage.removeItem(CONFIG_STORAGE_KEY);
  } catch {
    // ignore
  }
  Object.assign(siteConfig, JSON.parse(JSON.stringify(defaultSiteConfig)));
  return siteConfig;
}
