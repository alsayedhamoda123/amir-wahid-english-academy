/**
 * @file secondaryCourses.ts
 * كورسات اللغة الإنجليزية للمرحلة الثانوية (الأول، الثاني، الثالث الثانوي — الثانوية العامة)
 * مطابقة للمنهج المصري المحدّث 2025/2026 مع الوحدات الـ 12 والروايات المقررة:
 * - أولى ثانوي: The Old Man and the Sea
 * - تانية ثانوي: Around the World in 80 Days
 * - تالتة ثانوي: The Count of Monte Cristo
 */

import { BuiltEnglishCourse, buildEnglishCourse } from './builders';

const SECONDARY_COVER = './assets/english/cover-secondary-english.jpg';

export const secondaryCourses: BuiltEnglishCourse[] = [
  // ========================================================================
  // 10. الصف الأول الثانوي (Secondary 1)
  // ========================================================================
  buildEnglishCourse({
    id: 'course-sec1-english',
    title: 'اللغة الإنجليزية — الصف الأول الثانوي',
    subtitle: 'التراث المصري، العمل التطوعي، الحقيقة vs الكذب، التكنولوجيا، الـ CV، ورواية The Old Man and the Sea',
    description:
      'المنهج المطور للصف الأول الثانوي 2025/2026 (الثانوية العامة والبكالوريا): شرح عميق للمفردات والقواعد المتقدمة وكتابة المقال والـ CV بالإضافة إلى فصول رواية The Old Man and the Sea.',
    grade: 'sec1',
    gradeLabel: '1 ثانوي',
    level: 'متوسط',
    price: 250,
    originalPrice: 350,
    featuredBadge: 'النظام الجديد',
    coverUrl: SECONDARY_COVER,
    whatYouWillLearn: [
      'إتقان مفردات الوحدات الـ 6 الأولى وموضوعات الترم الثاني والقواعد المتقدمة',
      'كتابة مقال احترافي (Essay) وسيرة ذاتية (Resume / CV) باللغة الإنجليزية',
      'تحليل أحداث وشخصيات رواية The Old Man and the Sea (Chapters 1–6)',
    ],
    requirements: ['إتمام الشهادة الإعدادية'],
    enrolledCount: 2430,
    examTitle: 'الامتحان الشامل — أولى ثانوي (English)',
    examDurationMinutes: 50,
    units: [
      {
        id: 'u1',
        title: "Unit 1 & 2: Egypt's Heritage & Hands Help, Hearts Care",
        term: 'Term 1',
        description: 'الفخر بالتراث المصري، العمل التطوعي، خدمة المجتمع، وزمني الماضي البسيط والمستمر.',
        lessons: [
          {
            id: 'l1',
            title: "Taking Pride in Egypt's Heritage & Past Tenses",
            durationMinutes: 35,
            isFreePreview: true,
            vocabIntro: "أهم مفردات Unit 1 (Egypt's Heritage):",
            vocab: [
              { word: 'heritage', meaning: 'تراث', pos: 'noun', example: 'We take pride in Egypt\'s rich heritage.' },
              { word: 'voluntary work', meaning: 'عمل تطوعي', pos: 'noun phrase', example: 'Voluntary work builds strong communities.' },
              { word: 'shape', meaning: 'يشكّل / يصوغ', pos: 'verb', example: 'History shaped our modern identity.' },
              { word: 'community', meaning: 'مجتمع', pos: 'noun', example: 'Serve your community in times of need.' },
              { word: 'pride', meaning: 'فخر', pos: 'noun', example: 'He spoke about Egypt with great pride.' },
            ],
            grammarTitle: 'الماضي البسيط vs الماضي المستمر (Past Simple vs Continuous)',
            grammarExplanation: 'الماضي المستمر (`was/were + V-ing`) يصف حدثاً مستمراً في وقت محدد في الماضي أو قطعه حدث آخر في الماضي البسيط (`V2`). انتبه أن أفعال الحالة (`know, want, believe`) لا تأتي عادةً في المستمر.',
            grammarFormula: 'While / As / Just as + Past Continuous, Past Simple\nDuring + Noun phrase (NOT a clause!)',
            grammarExamples: [
              '`While tourists were exploring Luxor, they met a friendly guide.`',
              '`During the trip, we learned amazing historical facts.`',
            ],
            commonMistake: 'بعد `During` يأتي اسم فقط (noun) وليس جملة تحتوي على فعل!',
            readingTitle: 'Moments That Shaped Us',
            readingText: 'Egypt\'s heritage connects our proud past with our ambitious future. From ancient builders to modern volunteers helping neighbors in times of danger, kindness and pride remain at the heart of our society.',
            writingTip: 'تدرّب على مبدأ الكتابة الإبداعية: "Show, Don\'t Just Tell" باستخدام تفاصيل حسية ومواقف حية.',
            questions: [
              {
                id: 'q1',
                text: '___ the visit to Karnak Temple, we took many photos.',
                options: ['While', 'During', 'When', 'As'],
                correctIndex: 1,
                explanation: 'the visit عبارة اسمية وليست جملة، لذلك نستخدم During.',
              },
              {
                id: 'q2',
                text: 'Voluntary work means helping others ___.',
                options: ['for a high salary', 'without being paid', 'against the rules', 'only on holidays'],
                correctIndex: 1,
                explanation: 'العمل التطوعي (voluntary work) يتم بدون مقابل مادي.',
              },
            ],
          },
        ],
      },
      {
        id: 'u2',
        title: 'Unit 3–6: Truth vs Lies, Save & Shine, Tech at Schools & Job Hunting',
        term: 'Term 1',
        description: 'التفكير النقدي، حماية البيئة، تعلم اللغات الأجنبية، والمقابلة الوظيفية والـ CV.',
        lessons: [
          {
            id: 'l1',
            title: 'Multilingual Learning, Job Interview & Future Forms',
            durationMinutes: 35,
            vocabIntro: 'مفردات التكنولوجيا واللغات والبحث عن وظيفة:',
            vocab: [
              { word: 'multilingual', meaning: 'متعدد اللغات', pos: 'adj', example: 'Being multilingual opens global doors.' },
              { word: 'curriculum vitae (CV)', meaning: 'السيرة الذاتية الوظيفية', pos: 'noun phrase', example: 'Keep your CV clear and updated.' },
              { word: 'trap', meaning: 'فخ / خدعة', pos: 'noun', example: 'Avoid the trap of fake appearances.' },
              { word: 'interview', meaning: 'مقابلة عمل', pos: 'noun/verb', example: 'Prepare smart questions for your interview.' },
            ],
            grammarTitle: 'صيغ المستقبل (will / going to / Present Continuous)',
            grammarExplanation: 'نستخدم `will` للتنبؤ بدون دليل والقرار السريع، `going to` للنية أو التنبؤ بدليل واضح، والمضارع المستمر للترتيبات الرسمية المحددة.',
            grammarFormula: 'Decision now: I will send my CV today.\nPlan/Intention: I am going to learn French.\nArrangement: I am meeting the manager tomorrow at 10 AM.',
            grammarExamples: [
              '`Look at the sky! It is going to rain.`',
              '`She is attending a job interview next Monday.`',
            ],
            readingTitle: 'Why Learning a Foreign Language Matters',
            readingText: 'In the modern job hunt, speaking a foreign language is a major advantage. It sharpens your thinking, connects you with global cultures, and makes your resume stand out.',
            writingTip: 'رتّب الـ CV في 5 أقسام واضحة: Contact Info, Summary, Education, Skills, Experience.',
            questions: [
              {
                id: 'q1',
                text: 'I have booked my ticket. I ___ to Alexandria tomorrow.',
                options: ['will travel', 'am traveling', 'travel', 'traveled'],
                correctIndex: 1,
                explanation: 'حجز التذكرة يعني ترتيباً مؤكداً (arrangement) فنستخدم المضارع المستمر.',
              },
            ],
          },
        ],
      },
      {
        id: 'u3',
        title: 'Novel & Term 2 Grammar: The Old Man and the Sea + Past Perfect & Modals',
        term: 'Novel & Skills',
        description: 'تحليل الفصول 1–6 من رواية إرنست همنجواي + الماضي التام والأفعال الناقصة للترم الثاني.',
        lessons: [
          {
            id: 'l1',
            title: 'The Old Man and the Sea & Past Perfect Tense',
            durationMinutes: 40,
            vocabIntro: 'مفردات القصة وقواعد الترم الثاني (Past Perfect):',
            vocab: [
              { word: 'determination', meaning: 'إصرار وعزيمة', pos: 'noun', example: 'Santiago showed extraordinary determination.' },
              { word: 'struggle', meaning: 'يكافح / صراع', pos: 'verb/noun', example: 'His struggle with the marlin lasted days.' },
              { word: 'dignity', meaning: 'كرامة / عزة نفس', pos: 'noun', example: 'He returned to the shore with dignity.' },
              { word: 'regret', meaning: 'يندم', pos: 'verb/noun', example: 'Never regret doing your best.' },
            ],
            grammarTitle: 'الماضي التام (Past Perfect: had + P.P.)',
            grammarExplanation: 'عند وقوع حدثين في الماضي، نضع الحدث **الأقدم (الأول)** في الماضي التام (`had + P.P.`)، والحدث **الأحدث (الثاني)** في الماضي البسيط (`V2`).',
            grammarFormula: 'After / As soon as + Past Perfect, Past Simple\nBefore / By the time + Past Simple, Past Perfect',
            grammarExamples: [
              '`After Santiago had caught the marlin, the sharks attacked.`',
              '`By the time he reached the village, everyone had gone to sleep.`',
            ],
            commonMistake: 'الماضي التام لا يُستخدم مع حدث واحد فقط في الماضي — يجب وجود حدث آخر أو نقطة زمنية أقدم منه.',
            grammarRuleQuote: 'A man can be destroyed but not defeated. — Ernest Hemingway',
            readingTitle: 'The Old Man and the Sea (Key Summary)',
            readingText: 'Santiago, an aging Cuban fisherman, sails far into the Gulf Stream after 84 unlucky days. He hooks a giant marlin and battles for strength and will. Even when sharks destroy the fish, Santiago\'s courage and dignity prove he is never defeated.',
            writingTip: 'سؤال تفكير نقدي: Why do you think Manolin stayed loyal to Santiago?',
            questions: [
              {
                id: 'q1',
                text: 'After he ___ his lunch, he went out to fish.',
                options: ['has eaten', 'had eaten', 'eats', 'was eating'],
                correctIndex: 1,
                explanation: 'بعد After يأتي الحدث الأقدم في الماضي التام (had eaten).',
              },
              {
                id: 'q2',
                text: 'What main theme does "The Old Man and the Sea" emphasize?',
                options: ['Laziness', 'Courage and perseverance', 'Greed', 'Fear of water'],
                correctIndex: 1,
                explanation: 'الرواية تبرز الشجاعة والمثابرة وعزة النفس في مواجهة الشدائد.',
              },
            ],
          },
        ],
      },
    ],
  }),

  // ========================================================================
  // 11. الصف الثاني الثانوي (Secondary 2)
  // ========================================================================
  buildEnglishCourse({
    id: 'course-sec2-english',
    title: 'اللغة الإنجليزية — الصف الثاني الثانوي',
    subtitle: 'التعاون المصري الأفريقي، ريادة الأعمال، الإعلام، المهارات، ورواية Around the World in 80 Days',
    description:
      'تغطية شاملة لوحدات الصف الثاني الثانوي (1–12) وفق المنهج المصري 2025/2026، بالإضافة إلى تحليل رواية حول العالم في 80 يوماً وتدريبات الكتابة والمقال الوصفي ومقال الرأي.',
    grade: 'sec2',
    gradeLabel: '2 ثانوي',
    level: 'متقدم',
    price: 280,
    originalPrice: 380,
    coverUrl: SECONDARY_COVER,
    whatYouWillLearn: [
      'إتقان الفارق بين الصفات والأحوال (Adjectives vs. Adverbs) والمقارنات المتقدمة',
      'تحليل قضايا الإعلام والأخبار الزائفة والمهارات الناعمة والتقنية',
      'فهم فصول رواية Around the World in 80 Days (Ch 1–12)',
    ],
    requirements: ['إتمام الصف الأول الثانوي'],
    enrolledCount: 2610,
    examTitle: 'الامتحان الشامل — تانية ثانوي (English)',
    examDurationMinutes: 55,
    units: [
      {
        id: 'u1',
        title: 'Unit 1–3: Egypt-Africa, Startups & Sustainable Development (SDG)',
        term: 'Term 1',
        description: 'رؤية مصر 2030، ريادة الأعمال الشبابية، والفرق بين الصفات والأحوال.',
        lessons: [
          {
            id: 'l1',
            title: 'Egypt Vision 2030 & Adjectives vs. Adverbs',
            durationMinutes: 35,
            isFreePreview: true,
            vocabIntro: 'أهم مفردات التعاون الأفريقي وريادة الأعمال والتنمية المستدامة:',
            vocab: [
              { word: 'entrepreneur', meaning: 'رائد أعمال', pos: 'noun', example: 'Young entrepreneurs launch innovative startups.' },
              { word: 'sustainable', meaning: 'مستدام', pos: 'adj', example: 'Egypt supports sustainable development.' },
              { word: 'cooperation', meaning: 'تعاون', pos: 'noun', example: 'Egypt-Africa cooperation strengthens growth.' },
              { word: 'startup', meaning: 'شركة ناشئة', pos: 'noun', example: 'Their startup focuses on green energy.' },
              { word: 'healthcare', meaning: 'الرعاية الصحية', pos: 'noun', example: 'Vision 2030 improves healthcare access.' },
            ],
            grammarTitle: 'الفرق بين الصفة (Adjective) والحال/الظرف (Adverb)',
            grammarExplanation: 'الصفة تصف **الاسم** وتأتي بعد أفعال الربط (`be, seem, look, feel`). أما الحال (`adverb`) فيصف **الفعل** أو صفة أخرى وينتهي غالباً بـ `-ly` (ما عدا الشواذ: `fast, hard, well`).',
            grammarFormula: 'Adj + Noun: a quick solution / She feels happy.\nVerb + Adv: She solves problems quickly. / He works hard.',
            grammarExamples: [
              '`She is a fluent speaker.` (صفة) vs. `She speaks fluently.` (حال).',
              '`He drives fast.` (fast صفة وحال معاً).',
            ],
            commonMistake: 'لا تقل He speaks good؛ الصحيح He speaks **well** لأن well هي الحال من good.',
            readingTitle: 'Egypt Vision 2030 & Youth Startups',
            readingText: 'Across Egypt and Africa, young entrepreneurs are building startups that drive sustainable development. Better healthcare, clean energy, and modern education form the pillars of Egypt Vision 2030.',
            writingTip: 'اكتب مدونة (Blog Post) من 150 كلمة حول: "How youth startups support sustainable development".',
            questions: [
              {
                id: 'q1',
                text: 'She explained the startup plan very ___.',
                options: ['clear', 'clearly', 'clarity', 'clearness'],
                correctIndex: 1,
                explanation: 'نصف الفعل explained فنحتاج حالاً/ظرفاً (clearly).',
              },
              {
                id: 'q2',
                text: 'A person who starts a new business is an ___.',
                options: ['entrepreneur', 'audience', 'accident', 'apology'],
                correctIndex: 0,
                explanation: 'مؤسس المشروع الجديد ورائد الأعمال يُسمى entrepreneur.',
              },
            ],
          },
        ],
      },
      {
        id: 'u2',
        title: 'Unit 4–6: Natural Disasters, Media Manipulation & Soft vs Hard Skills',
        term: 'Term 1',
        description: 'الكوارث الطبيعية، تشريح الأخبار الزائفة، والمهارات الناعمة مقابل التقنية.',
        lessons: [
          {
            id: 'l1',
            title: 'Fake News, Media Literacy & Opinion Essays',
            durationMinutes: 30,
            vocabIntro: 'مفردات الإعلام والمهارات:',
            vocab: [
              { word: 'manipulation', meaning: 'تلاعب / تضليل', pos: 'noun', example: 'Be alert to media manipulation.' },
              { word: 'soft skills', meaning: 'مهارات شخصية/ناعمة', pos: 'noun phrase', example: 'Communication and teamwork are soft skills.' },
              { word: 'hard skills', meaning: 'مهارات تقنية متخصصة', pos: 'noun phrase', example: 'Languages and design are hard skills.' },
              { word: 'adaptation', meaning: 'تكيّف', pos: 'noun', example: 'Climate change calls for fast adaptation.' },
            ],
            grammarTitle: 'المقارنة المتقدمة (Comparative Emphasis & as...as)',
            grammarExplanation: 'لتأكيد درجة المقارنة نضع `much / far / a lot / slightly` قبل صفة المقارنة (`much faster than`).',
            grammarFormula: 'much / far / a bit + comparative + than\nnot as + adjective + as',
            grammarExamples: [
              '`Checking facts is far more reliable than trusting rumors.`',
            ],
            readingTitle: 'Finding the Balance',
            readingText: 'Employers look for candidates who balance hard skills with strong soft skills. In an age of rapid information and media manipulation, critical thinking is one of the most valuable abilities you can develop.',
            writingTip: 'مقال الرأي (Opinion Essay) يتكون من: Hook & Thesis → 2 Body Paragraphs → Conclusion.',
            questions: [
              {
                id: 'q1',
                text: 'Fact-checking is ___ more important than sharing quickly.',
                options: ['very', 'far', 'many', 'too'],
                correctIndex: 1,
                explanation: 'لتأكيد صفة المقارنة more important نستخدم far أو much وليس very.',
              },
            ],
          },
        ],
      },
      {
        id: 'u3',
        title: 'Unit 7–12 (T2) & Novel: Around the World in 80 Days',
        term: 'Novel & Skills',
        description: 'المجتمعات الداعمة، الفن، الشغف، الصحة، الانضباط بالوقت، ورحلة فيلياس فوج.',
        lessons: [
          {
            id: 'l1',
            title: 'Time Habits, Formal Apology & Phileas Fogg',
            durationMinutes: 35,
            vocabIntro: 'مفردات الترم الثاني والرواية:',
            vocab: [
              { word: 'punctuality', meaning: 'الانضباط بالوقت', pos: 'noun', example: 'Phileas Fogg was famous for his punctuality.' },
              { word: 'gratitude', meaning: 'امتنان / شكر', pos: 'noun', example: 'Acts of gratitude strengthen communities.' },
              { word: 'passion', meaning: 'شغف', pos: 'noun', example: 'Follow your passion to excel.' },
              { word: 'apology', meaning: 'اعتذار رسمي', pos: 'noun', example: 'Send a formal apology letter when late.' },
            ],
            grammarTitle: 'استخدام الروابط السببية والنتيجة (Due to / Although / Despite)',
            grammarExplanation: 'بعد `Although` تأتي جملة كاملة، وبعد `Despite / In spite of / Due to` يأتي اسم أو `V-ing`.',
            grammarFormula: 'Although + S + V, ... | Despite + Noun / V-ing, ...',
            grammarExamples: [
              '`Despite facing great danger, Fogg completed his journey on time.`',
            ],
            readingTitle: 'Around the World in 80 Days (Journey Summary)',
            readingText: 'At the Reform Club in London, precise gentleman Phileas Fogg bets he can circle the globe in 80 days. Passing through Suez, Cairo, India, Japan, and America, he learns that kindness, courage, and loyalty matter even more than racing the clock.',
            writingTip: 'درّب نفسك على كتابة رسالة اعتذار رسمية (Formal Apology Letter) تبدأ بـ Dear Sir/Madam.',
            questions: [
              {
                id: 'q1',
                text: '___ the difficult weather, they reached Suez on schedule.',
                options: ['Although', 'Despite', 'Because', 'However'],
                correctIndex: 1,
                explanation: 'بعد الفراغ عبارة اسمية (the difficult weather) فنستخدم Despite.',
              },
            ],
          },
        ],
      },
    ],
  }),

  // ========================================================================
  // 12. الصف الثالث الثانوي — الثانوية العامة (Secondary 3)
  // ========================================================================
  buildEnglishCourse({
    id: 'course-sec3-english',
    title: 'اللغة الإنجليزية — الصف الثالث الثانوي (الثانوية العامة)',
    subtitle: 'الـ 12 وحدة كاملة (2025/2026) + رواية The Count of Monte Cristo + قواعد وامتحانات الوزارة',
    description:
      'الكورس الأشمل لطلاب الثانوية العامة 2025/2026: تغطية منهج English for Secondary Three (Inside the World of Care، Power of Machines، Protect Nature، Marine Life، AI 2050، المطار، الفضاء، الأدب، والحياة الجامعية) بالإضافة إلى رواية The Count of Monte Cristo.',
    grade: 'sec3',
    gradeLabel: '3 ثانوي',
    level: 'متقدم',
    price: 300,
    originalPrice: 450,
    discountPrice: 250,
    discountLabel: 'عرض الثانوية العامة',
    featuredBadge: 'الأكثر طلباً',
    coverUrl: SECONDARY_COVER,
    whatYouWillLearn: [
      'إتقان كافة مفردات ومترادفات ومشتقات الـ 12 وحدة لمنهج الثانوية العامة 2026',
      'احتراف قواعد الامتحان (المضارع التام والمستمر، الماضي التام، المجهول، الشرطيات، الاستنتاج)',
      'تحليل شخصيات وأحداث رواية The Count of Monte Cristo (Ch 1–12)',
      'إتقان كتابة المقالات (Expository, Descriptive, Blog Post, Biography)',
    ],
    requirements: ['إتمام الصف الثاني الثانوي والتركيز على الحل اليومي'],
    enrolledCount: 4120,
    examTitle: 'الامتحان التجريبي الشامل — الثانوية العامة (3 ثانوي)',
    examDurationMinutes: 60,
    units: [
      {
        id: 'u1',
        title: 'Unit 1: Inside the World of Care',
        term: 'Term 1',
        description: 'My Day in the Hospital, Emergency Call, Tired Hands Caring Hearts, Beyond the White Coat & Blog Post.',
        lessons: [
          {
            id: 'l1',
            title: 'Lesson 1 & 2: Healthcare Vocabulary & Present Perfect Continuous',
            durationMinutes: 40,
            isFreePreview: true,
            vocabIntro: 'أهم مفردات الوحدة الأولى للثانوية العامة 2026 (Inside the World of Care):',
            vocab: [
              { word: 'emergency', meaning: 'حالة طوارئ', pos: 'noun', example: 'In case of emergency, call an ambulance.' },
              { word: 'consciousness', meaning: 'الوعي / الإدراك', pos: 'noun', example: 'The injured man lost consciousness briefly.' },
              { word: 'administer', meaning: 'يُعطي (دواءً) / يدير', pos: 'verb', example: 'Nurses administer medication on time.' },
              { word: 'shift', meaning: 'نوبة عمل / وردية', pos: 'noun', example: 'She finished a 12-hour night shift.' },
              { word: 'critical', meaning: 'حرج / خطير', pos: 'adj', example: 'The patient was in a critical condition.' },
            ],
            vocabNote: 'فروق مهمة للامتحان: `raise` (يرفع / يجمع مالاً — يأتي بعده مفعول) vs `arouse` (يثير مشاعر أو نقداً).',
            grammarTitle: 'المضارع التام والمضارع التام المستمر (Present Perfect vs Continuous)',
            grammarExplanation: 'المضارع التام (`have/has + P.P.`) يركّز على **اكتمال الحدث أو عدده** (`written 3 reports`). أما المضارع التام المستمر (`have/has + been + V-ing`) فيركّز على **استمرارية النشاط وطول مدته** مع `for / since / all day`.',
            grammarFormula: 'Result / Count: She has treated 15 patients today.\nOngoing duration: He has been working at this hospital for three years.',
            grammarExamples: [
              '`Nurse Sarah has been checking monitors all morning.`',
              '`How many emergencies have they handled so far?`',
            ],
            commonMistake: 'لا نستخدم صيغة الاستمرار مع أفعال الحالة مثل `know, own, love, be`؛ نقول `I have known him for 5 years.`',
            grammarRuleQuote: 'spring into action = ينطلق للعمل فوراً · remain calm = يحافظ على هدوئه',
            readingTitle: 'A Day in the Life of a Hospital Nurse',
            readingText: 'Every morning, Nurse Sarah starts her shift by reviewing night updates. At midday, an emergency arrives and the entire medical team springs into action. Despite exhaustion, she remains calm and relieves patients\' pain with caring hands and empathy.',
            writingTip: 'مهمة الكتابة (Lesson 5): اكتب تدوينة (Blog Post) بعنوان "Heroes Beyond the White Coat".',
            questions: [
              {
                id: 'q1',
                text: 'She ___ at this hospital for three years and she still loves her job.',
                options: ['worked', 'has been working', 'was working', 'works'],
                correctIndex: 1,
                explanation: 'حدث بدأ منذ 3 سنوات وما زال مستمراً حتى الآن فنستخدم المضارع التام المستمر (has been working).',
              },
              {
                id: 'q2',
                text: 'Nurses are trained to ___ medication carefully according to hospital rules.',
                options: ['administer', 'arouse', 'trip', 'collapse'],
                correctIndex: 0,
                explanation: 'administer medication تعني إعطاء/صرف الدواء للمريض بدقة.',
              },
              {
                id: 'q3',
                text: 'The lifeguard immediately ___ into action when he saw the swimmer in danger.',
                options: ['sprang', 'broke', 'raised', 'left'],
                correctIndex: 0,
                explanation: 'التعبير الصحيح هو spring into action (الماضي: sprang).',
              },
            ],
          },
        ],
      },
      {
        id: 'u2',
        title: 'Unit 2 & 3: The Power of Machines & Protect Nature',
        term: 'Term 1',
        description: 'الآلات في مصر، الدعم الفني، العدالة المناخية، وتغير المناخ في المدن الساحلية.',
        lessons: [
          {
            id: 'l1',
            title: 'Passive Voice & Climate Justice',
            durationMinutes: 35,
            vocabIntro: 'مفردات الآلات وتغير المناخ:',
            vocab: [
              { word: 'climate justice', meaning: 'العدالة المناخية', pos: 'noun phrase', example: 'Youth activists demand climate justice.' },
              { word: 'meteorologist', meaning: 'خبير أرصاد جوية', pos: 'noun', example: 'The meteorologist warned of strong winds.' },
              { word: 'coastal', meaning: 'ساحلي', pos: 'adj', example: 'Rising seas threaten coastal cities.' },
              { word: 'automation', meaning: 'الأتمتة / التشغيل الآلي', pos: 'noun', example: 'Automation boosts modern factories.' },
            ],
            grammarTitle: 'المبني للمجهول المتقدم (Causative & Passive)',
            grammarExplanation: 'القاعدة السببية `have/get + object + P.P.` تُستخدم عندما نجعل شخصاً آخر يقوم بالعمل لنا (مثل إصلاح الآلة).',
            grammarFormula: 'Causative: S + have/get + object + P.P.\nExample: We had the machine repaired yesterday.',
            grammarExamples: [
              '`Coastal cities must be protected from flooding.`',
              '`She got her laptop checked by technical support.`',
            ],
            readingTitle: 'For or Against a Machine-Driven World?',
            readingText: 'Machines have transformed Egypt from ancient irrigation tools to modern smart factories. However, balancing technological efficiency with environmental responsibility is essential to protect nature and future generations.',
            writingTip: 'درّب نفسك على كتابة مقال نقاشي (For or Against Essay) بعرض الرأيين بموضوعية قبل الخاتمة.',
            questions: [
              {
                id: 'q1',
                text: 'I didn\'t fix my phone myself; I ___ it repaired.',
                options: ['made', 'had', 'let', 'did'],
                correctIndex: 1,
                explanation: 'التركيب السببي هو have/had + object + P.P.',
              },
            ],
          },
        ],
      },
      {
        id: 'u3',
        title: 'Unit 4–6: Marine Life, From Muscles to Mindset & Let’s Hang Out',
        term: 'Term 1',
        description: 'عالم ما تحت الماء، مهارات المستقبل والذكاء الاصطناعي 2050، وأهمية التواصل الإنساني.',
        lessons: [
          {
            id: 'l1',
            title: 'Modal Deduction (must / can\'t / might have + P.P.)',
            durationMinutes: 35,
            vocabIntro: 'مفردات الحياة البحرية ومهارات المستقبل:',
            vocab: [
              { word: 'mindset', meaning: 'عقلية / طريقة تفكير', pos: 'noun', example: 'A growth mindset fuels lifelong learning.' },
              { word: 'marine', meaning: 'بحري', pos: 'adj', example: 'Marine life thrives in clean oceans.' },
              { word: 'socializing', meaning: 'التواصل الاجتماعي', pos: 'noun', example: 'Real socializing boosts mental health.' },
              { word: 'rapid', meaning: 'سريع جداً', pos: 'adj', example: 'Adapt to rapid technological change.' },
            ],
            grammarTitle: 'الاستنتاج في الماضي (Past Deduction)',
            grammarExplanation: 'للتأكد من حدوث شيء في الماضي نستخدم `must have + P.P.`، وللتأكد من استحالته `can\'t have + P.P.`، وللاحتمال `might/may have + P.P.`.',
            grammarFormula: 'Certain (+) → must have + P.P.\nCertain (-) → can\'t have + P.P.\nUncertain → might have + P.P.',
            grammarExamples: [
              '`He looks exhausted; he must have worked all night.`',
              '`She can\'t have forgotten the exam — she studied all week!`',
            ],
            readingTitle: 'Life in the Year 2050',
            readingText: 'As society shifts from muscles to mindset, creativity, empathy, and AI literacy will define future careers. Yet human connection—laughing and socializing with friends—remains our greatest strength.',
            writingTip: 'تجنب الجمل الإنشائية المكررة وابدأ مقالك بـ Topic Sentence قوية ومحددة.',
            questions: [
              {
                id: 'q1',
                text: 'Ali didn\'t answer the door. He ___ left early.',
                options: ['must have', 'can\'t have', 'shouldn\'t have', 'mustn\'t'],
                correctIndex: 0,
                explanation: 'عدم رده دليل قوي على أنه بالتأكيد غادر مبكراً (must have + P.P.).',
              },
            ],
          },
        ],
      },
      {
        id: 'u4',
        title: 'Unit 7–12 (T2): Travel, History, Black Holes, Literature & University',
        term: 'Term 2',
        description: 'في المطار، رحلة عبر الزمن، أسرار الثقوب السوداء، الضيافة، الأدب، والحياة الجامعية.',
        lessons: [
          {
            id: 'l1',
            title: 'Third Conditional, Literature & University Paths',
            durationMinutes: 35,
            vocabIntro: 'أهم مفردات الترم الثاني (Unit 7–12):',
            vocab: [
              { word: 'misconception', meaning: 'مفهوم خاطئ', pos: 'noun', example: 'Science corrects common misconceptions.' },
              { word: 'hospitality', meaning: 'كرم الضيافة', pos: 'noun', example: 'Egyptians are renowned for their hospitality.' },
              { word: 'apprenticeship', meaning: 'تدريب مهني', pos: 'noun', example: 'Apprenticeships offer real work experience.' },
              { word: 'expository', meaning: 'تفسيري / توضيحي (مقال)', pos: 'adj', example: 'Write an expository essay about space.' },
            ],
            grammarTitle: 'الحالة الشرطية الثالثة (Third Conditional) للندم والتخيل بالماضي',
            grammarExplanation: 'نستخدم الحالة الثالثة للتخيل عكس ما حدث بالفعل في الماضي.',
            grammarFormula: 'If + Past Perfect (had + P.P.), ... would / could have + P.P.',
            grammarExamples: [
              '`If he had checked the announcement, he wouldn\'t have missed the flight.`',
            ],
            readingTitle: 'University Life vs. Apprenticeships',
            readingText: 'Choosing a path after secondary school is exciting. Some students pursue academic degrees at university, while others gain practical mastery through apprenticeships. Real passion and discipline lead to success on both roads.',
            writingTip: 'المقال التفسيري (Expository Essay) يشرح فكرة بموضوعية وحقائق بدون انحياز عاطفي.',
            questions: [
              {
                id: 'q1',
                text: 'If she ___ earlier, she wouldn\'t have missed the flight.',
                options: ['arrives', 'arrived', 'had arrived', 'has arrived'],
                correctIndex: 2,
                explanation: 'جواب الشرط would have + P.P. يدل على الحالة الثالثة، لذا فعل الشرط ماضٍ تام (had arrived).',
              },
            ],
          },
        ],
      },
      {
        id: 'u5',
        title: 'Novel: The Count of Monte Cristo (Ch 1–12)',
        term: 'Novel & Skills',
        description: 'خيانة أدمون دانتيس، قلعة شاتو ديف، كنز جزيرة مونت كريستو، العدالة والانتقام.',
        lessons: [
          {
            id: 'l1',
            title: 'Betrayal, Château d\'If & Justice (Themes & Characters)',
            durationMinutes: 40,
            vocabIntro: 'أهم مفردات رواية كونت مونت كريستو:',
            vocab: [
              { word: 'betrayal', meaning: 'خيانة', pos: 'noun', example: 'Dantès suffered a cruel betrayal.' },
              { word: 'treacherous', meaning: 'غادر / خائن', pos: 'adj', example: 'A treacherous plot put him in prison.' },
              { word: 'revenge', meaning: 'انتقام', pos: 'noun', example: 'He struggled between justice and revenge.' },
              { word: 'redemption', meaning: 'خلاص / بداية جديدة', pos: 'noun', example: 'The novel ends with hope and redemption.' },
            ],
            grammarTitle: 'تحليل أدبي: كيفية الإجابة عن أسئلة القصة في الثانوية العامة',
            grammarExplanation: 'الإجابة النموذجية تعتمد على 3 خطوات: **الموقف (Claim)** ← **الدليل من الفصل (Evidence)** ← **التحليل أو الدرس (Insight)**.',
            grammarFormula: '1. State your opinion clearly.\n2. Support it with a specific event from the chapter.\n3. Explain what it shows about the character.',
            grammarExamples: [
              '`Abbe Faria is the true turning point because he gives Dantès knowledge, hope, and the secret of the treasure.`',
            ],
            grammarRuleQuote: 'All human wisdom is contained in these two words: Wait and Hope.',
            readingTitle: 'From Château d\'If to a New Dawn',
            readingText: 'Young sailor Edmond Dantès arrives in Marseilles full of hope, only to be falsely imprisoned by a treacherous plot. Inside Château d\'If, Abbé Faria transforms Dantès\' despair into wisdom. Escaping to the Island of Monte Cristo, Dantès discovers both treasure and the hard truth that mercy heals where revenge destroys.',
            writingTip: 'سؤال تفكير نقدي: How did Abbé Faria change Edmond Dantès\' life more than the treasure itself?',
            questions: [
              {
                id: 'q1',
                text: 'Who became Edmond Dantès\' wise mentor inside Château d\'If?',
                options: ['Danglars', 'Abbé Faria', 'Fernand', 'The Governor'],
                correctIndex: 1,
                explanation: 'الأب فاريا (Abbé Faria) هو الذي علّم دانتيس ودلّه على سر الكنز.',
              },
              {
                id: 'q2',
                text: 'Which word best describes a secret, disloyal plan to harm someone?',
                options: ['treacherous plot', 'hospitality', 'apprenticeship', 'biography'],
                correctIndex: 0,
                explanation: 'المؤامرة الغادرة تُسمى treacherous plot.',
              },
            ],
          },
        ],
      },
    ],
  }),
];
