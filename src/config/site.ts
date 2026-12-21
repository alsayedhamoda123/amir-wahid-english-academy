/**
 * @file site.ts
 * الملف المركزي الموحد لإعدادات وهوية المنصة (Single Source of Truth)
 * كل البيانات (الاسم، الألوان، الرقم، الصور، النصوص، وإعدادات الأمان) تُقرأ من هذا الملف حصراً.
 */

import type { ThemeOverrides } from '../lib/themeEngine';

export interface FeatureFlags {
  courses: boolean;
  exams: boolean;
  groups: boolean;
  announcements: boolean;
  manualPayments: boolean;
  codingLab: boolean;
  certificates: boolean;
  themeSwitcher: boolean;
  analytics: boolean;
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
  grades: Array<{
    id: string;
    title: string;
    shortTitle: string;
    description: string;
    badgeColor: string;
  }>;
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

export const defaultSiteConfig: SiteConfig = {
  operationMode: 'offline',
  theme: {
    activeThemeId: 'midnight-indigo',
  },
  featureFlags: { ...defaultFeatureFlags },
  teacher: {
    name: "البشمهندس السيد حموده",
    shortName: "السيد حموده",
    honorific: "البشمهندس",
    title: "مدرس البرمجة والذكاء الاصطناعي",
    subject: "البرمجة",
    tagline: "نفهم منطق الكود.. نبني تطبيقات المستقبل",
    bio: "متخصص في تدريس علوم الحاسب والبرمجة والذكاء الاصطناعي لطلاب المرحلة الثانوية المصرية بأسلوب تطبيقي يربط المنهج الدراسي بسوق العمل الحديث ومهارات حل المشكلات.",
    experienceYears: 8,
    studentsCount: 12400,
    coursesCount: 9,
    rating: 4.98,
    successRate: 99.4,
    avatarUrl: "/assets/aistudio/file_00000000e68c8246a0ea3cad014bffed_fbacb7d3.png",
    codePreviewSnippet: `def build_future(student):\n    skills = ["Python", "AI", "Problem Solving"]\n    for skill in skills:\n        student.learn(skill)\n    return "جاهز للتفوق 🚀"`,
  },
  security: {
    teacherPasscodeHash: "",
    codePrefix: "HM",
    adminPortalLabel: "بوابة الإدارة",
  },
  brand: {
    name: "أكاديمية البشمهندس السيد حموده",
    shortName: "HamoudaDev",
    slogan: "منصتك الاحترافية لتعلم البرمجة والذكاء الاصطناعي للثانوية العامة",
    logoText: "السيد حموده",
    logoIcon: "Terminal",
    footerNote: "منصة تعليمية متخصصة لتدريس البرمجة والذكاء الاصطناعي للمرحلة الثانوية",
  },
  colors: {
    light: {
      primary: "#2563EB",
      primaryHover: "#1D4ED8",
      secondary: "#7C3AED",
      accent: "#10B981",
      background: "#F8FAFC",
      surface: "#FFFFFF",
      surfaceHover: "#F1F5F9",
      border: "#E2E8F0",
      text: "#090D16",
      textMuted: "#64748B",
    },
    dark: {
      primary: "#3B82F6",
      primaryHover: "#2563EB",
      secondary: "#8B5CF6",
      accent: "#10B981",
      background: "#090D16",
      surface: "#111827",
      surfaceHover: "#1E293B",
      border: "#1E293B",
      text: "#F8FAFC",
      textMuted: "#94A3B8",
    },
  },
  payments: {
    currency: "جنيه مصري",
    currencySymbol: "ج.م",
    vodafoneCash: {
      enabled: true,
      number: "01208969671",
      accountName: "البشمهندس السيد حموده",
      instructions:
        "حول قيمة الاشتراك إلى رقم المحفظة الموضح أعلاه، ثم أرسل بيانات الطلب عبر واتساب لاستلام كود التفعيل الفوري الخاص بك.",
    },
    instapay: {
      enabled: true,
      identifier: "01208969671",
      accountName: "El-Sayed Hamouda",
      instructions:
        "حول لحظياً عبر تطبيق InstaPay إلى الرقم الموضح أعلاه، ثم أرسل رقم الطلب على واتساب لاستلام كود تفعيل الكورس.",
    },
    bankTransfer: {
      enabled: true,
      bankName: "البنك الأهلي المصري (NBE)",
      accountNumber: "100200300400500",
      iban: "EG38000300100200300400500",
      holderName: "السيد حموده",
      instructions:
        "عند التحويل البنكي يرجى الاحتفاظ برقم المرجع وإرساله مع رقم الطلب لاستلام كود التفعيل.",
    },
  },
  contact: {
    whatsapp: "+201208969671",
    whatsappDirectUrl:
      "https://wa.me/201208969671?text=%D9%85%D8%B1%D8%AD%D8%A8%D8%A7%D9%8B%20%D8%A8%D8%B4%D9%85%D9%87%D9%86%D8%AF%D8%B3%20%D8%A7%D9%84%D8%B3%D9%8A%D8%AF%D8%8C%20%D8%A3%D8%B1%D9%8A%D8%AF%20%D8%A7%D9%84%D8%A7%D8%B3%D8%AA%D9%81%D8%B3%D8%A7%D8%B1%20%D8%B9%D9%86%20%D9%83%D9%88%D8%B1%D8%B3%D8%A7%D8%AA%20%D8%A7%D9%84%D8%A8%D8%B1%D9%85%D8%AC%D8%A9",
    telegram: "https://t.me/+201208969671",
    youtube: "https://youtube.com",
    facebook: "https://facebook.com",
    email: "contact@hamoudadev.com",
    phone: "+201208969671",
    supportHours: "يومياً من 10 صباحاً حتى 11 مساءً",
  },
  grades: [
    {
      id: "all",
      title: "جميع المراحل",
      shortTitle: "الكل",
      description: "كافة المسارات والكورسات الدراسية المتاحة",
      badgeColor: "blue",
    },
    {
      id: "sec1",
      title: "الصف الأول الثانوي",
      shortTitle: "أولى ثانوي",
      description: "أساسيات البرمجة بلغة بايثون والتفكير المنطقي والذكاء الاصطناعي",
      badgeColor: "blue",
    },
    {
      id: "sec2",
      title: "الصف الثاني الثانوي",
      shortTitle: "تانية ثانوي",
      description: "هياكل البيانات، البرمجة الكائنية OOP، وتطوير تطبيقات الويب",
      badgeColor: "purple",
    },
    {
      id: "sec3",
      title: "المراجعات النهائية وبنوك الأسئلة",
      shortTitle: "مراجعات وامتحانات",
      description: "معسكرات المراجعة الشاملة وحل نماذج امتحانات الوزارة والتابلت",
      badgeColor: "emerald",
    },
    {
      id: "general",
      title: "تأسيس البرمجة والذكاء الاصطناعي",
      shortTitle: "مسار التأسيس",
      description: "تأسيس شامل من الصفر في كتابة الكود وبناء المشاريع العملية",
      badgeColor: "indigo",
    },
  ],
  copy: {
    hero: {
      badge: "دفعة 2026 · منهج البرمجة والذكاء الاصطناعي الجديد",
      title: "اتعلم البرمجة صح مع",
      highlight: "البشمهندس السيد حموده",
      subtitle:
        "منصة تعليمية تقنية مصممة لطلاب المرحلة الثانوية: تصفح وجرب الحصص المجانية فوراً بدون تعقيد، وفعل اشتراكك بكود فوري لتبدأ رحلة التفوق.",
      primaryCta: "تصفح الكورسات المتاحة",
      secondaryCta: "تواصل واتساب مباشر",
      activateCodeCta: "معاك كود تفعيل؟ فعّل كورسـك الآن",
    },
    whyUs: [
      {
        id: "1",
        title: "تطبيق عملي بمحرر أكواد مدمج",
        description:
          "اكتب وجرب كود Python و JavaScript مباشرة داخل الدرس بدون تعقيد أو تثبيت برامج خارجية.",
        icon: "Code2",
        metric: "تنفيذ فوري للكود",
      },
      {
        id: "2",
        title: "امتحانات إلكترونية وتصحيح تلقائي",
        description:
          "اختبارات دورية بوقت محدد على كل وحدة مع ظهور النتيجة والتفسير العلمي لكل سؤال فوراً.",
        icon: "FileCheck2",
        metric: "بنك أسئلة محدث",
      },
      {
        id: "3",
        title: "تفعيل فوري بأكواد ذكية بدون تعقيد",
        description:
          "تصفح الحصص المجانية مباشرة، وعند الاشتراك استلم كود التفعيل الخاص بك لفتح الكورس بضغطة زر.",
        icon: "Smartphone",
        metric: "كود تفعيل فوري",
      },
    ],
    testimonials: [
      {
        id: "1",
        studentName: "زياد طارق المنشاوي",
        grade: "أولى ثانوي",
        quote:
          "شرح البشمهندس السيد حموده خلاني أفهم البرمجة من أول حصة وأحل مسائل الكود لوحدي من غير حفظ.",
        score: "الدرجة النهائية",
        school: "إدارة شرق التعليمية",
      },
      {
        id: "2",
        studentName: "مريم وائل عبد العزيز",
        grade: "تانية ثانوي",
        quote:
          "المنصة منظمة جداً والمحرر اللي جوه الموقع خلاني أطبق ورا البشمهندس خطوة بخطوة من الموبايل.",
        score: "99% في الاختبار الشامل",
        school: "مدرسة المتفوقين",
      },
      {
        id: "3",
        studentName: "عبد الله سامح نصار",
        grade: "أولى ثانوي",
        quote:
          "استلمت كود التفعيل على الواتساب ودخلت الكورس في ثانية من غير تعقيد إيميلات وباسوردات.",
        score: "المركز الأول",
        school: "مدرسة اللغات الرسمية",
      },
    ],
    faqs: [
      {
        id: "1",
        question: "هل لازم أسجل حساب عشان أتفرج على الحصص المجانية؟",
        answer:
          "لا إطلاقاً! تقدر تتصفح المنصة وتشغل المحاضرات التجريبية المجانية وتجرب محرر الأكواد فوراً بدون تسجيل دخول. التسجيل وتفعيل الكود بيكون فقط لما تقرر تشترك في الكورس الكامل.",
      },
      {
        id: "2",
        question: "إزاي أشترك في الكورس وأستلم كود التفعيل؟",
        answer:
          "اضغط على 'اشترك الآن' في أي كورس، هيظهرلك رقم طلب خاص بيك وتفاصيل التحويل (فودافون كاش أو إنستاباي)، اضغط على زر إرسال الطلب لواتساب البشمهندس وهتستلم كود التفعيل الخاص بيك فوراً.",
      },
      {
        id: "3",
        question: "لو معايا كود تفعيل من البشمهندس أو السنتر، أفعله إزاي؟",
        answer:
          "اضغط على زر 'تفعيل كود / دخولي' في أعلى المنصة، اكتب اسمك ورقم موبايلك وكود التفعيل، وهيتفتحلك الكورس فوراً على جهازك.",
      },
      {
        id: "4",
        question: "هل أقدر أذاكر وأطبق الكود من الموبايل أو التابلت؟",
        answer:
          "نعم 100%! المنصة مصممة خصيصاً لتعمل بكفاءة عالية على الموبايل والتابلت والكمبيوتر، ومحرر الأكواد يعمل مباشرة داخل المتصفح.",
      },
    ],
    ctaBanner: {
      badge: "انضم لأوائل البرمجة والذكاء الاصطناعي",
      title: "ابدأ رحلتك الآن مع البشمهندس السيد حموده",
      subtitle:
        "احجز مكانك في كورسات الترم الحالي واستلم كود التفعيل الفوري الخاص بك عبر الواتساب.",
      primaryBtn: "استكشف الكورسات المتاحة",
      secondaryBtn: "تحدث معنا عبر واتساب",
    },
  },
};

const CONFIG_STORAGE_KEY = 'educode_site_config_v3';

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
        teacher: { ...defaultSiteConfig.teacher, ...(parsed.teacher || {}) },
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
