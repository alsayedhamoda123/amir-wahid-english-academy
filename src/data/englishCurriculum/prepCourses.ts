/**
 * @file prepCourses.ts
 * كورسات اللغة الإنجليزية للمرحلة الإعدادية (الأول، الثاني، الثالث الإعدادي)
 * مطابقة للمنهج المصري الجديد 2025/2026 (بما فيها وحدات 2 إعدادي المستخرجة مباشرة من sahl.io).
 */

import { BuiltEnglishCourse, buildEnglishCourse } from './builders';

const PREP_COVER = './assets/english/cover-prep-english.jpg';

export const prepCourses: BuiltEnglishCourse[] = [
  // ========================================================================
  // 7. الصف الأول الإعدادي (Preparatory 1)
  // ========================================================================
  buildEnglishCourse({
    id: 'course-prep1-english',
    title: 'اللغة الإنجليزية — الصف الأول الإعدادي',
    subtitle: 'الحياة الرقمية، التعلم الذكي، القدوة، الحضارة المصرية، والقيم الأسرية',
    description:
      'كورس متكامل لطلاب الصف الأول الإعدادي وفق المنهج المصري المطور 2025/2026 (الترمين الأول والثاني) مع شرح عملي للقواعد وكتابة الإيميل والمحادثات وبنك أسئلة تفاعلي.',
    grade: 'prep1',
    gradeLabel: '1 إعدادي',
    level: 'متوسط',
    price: 200,
    originalPrice: 280,
    coverUrl: PREP_COVER,
    whatYouWillLearn: [
      'إتقان مفردات الحياة الرقمية والتعلم والقدوة والحضارة المصرية',
      'فهم الأزمنة الأساسية والروابط وصيغ النصيحة والإلزام',
      'كتابة إيميل لصديق وفقرة وصفية (Descriptive Paragraph) بسهولة',
    ],
    requirements: ['إتمام المرحلة الابتدائية'],
    enrolledCount: 1890,
    examTitle: 'الامتحان الشامل — أولى إعدادي (English)',
    examDurationMinutes: 40,
    units: [
      {
        id: 'u1',
        title: 'Unit 1–3: Digital World, Learning to Learn & Role Models',
        term: 'Term 1',
        description: 'التكنولوجيا، تحديات التعلم، وشخصيات مصرية ملهمة مثل د. جمال حمدان ود. محمد غنيم.',
        lessons: [
          {
            id: 'l1',
            title: 'Life in a Digital World & Adverbs of Frequency',
            durationMinutes: 30,
            isFreePreview: true,
            vocabIntro: 'مفردات الوحدة الأولى (Life in a Digital World):',
            vocab: [
              { word: 'digital device', meaning: 'جهاز رقمي', pos: 'noun phrase', example: 'We use digital devices to study.' },
              { word: 'screen time', meaning: 'وقت استخدام الشاشة', pos: 'noun phrase', example: 'Limit your daily screen time.' },
              { word: 'challenge', meaning: 'تحدٍ', pos: 'noun', example: 'Learning a new language is a fun challenge.' },
              { word: 'role model', meaning: 'قدوة حسنة', pos: 'noun phrase', example: 'Dr. Mohamed Ghoniem is a great role model.' },
              { word: 'benefit', meaning: 'فائدة / منفعة', pos: 'noun/verb', example: 'Studying together has many benefits.' },
            ],
            grammarTitle: 'ظروف التكرار (Adverbs of Frequency)',
            grammarExplanation: 'تأتي ظروف التكرار (`always, usually, often, sometimes, never`) **قبل** الفعل الأساسي ولكن **بعد** فعل `verb to be (am/is/are)`.',
            grammarFormula: 'Subject + always/usually/never + Main Verb\nSubject + am/is/are + always/usually/never + Adjective',
            grammarExamples: [
              '`I usually check my study plan.`',
              '`She is always polite and helpful.`',
            ],
            commonMistake: 'خطأ: He goes never late. الصحيح: He never goes late.',
            readingTitle: 'A Day in My Digital Life',
            readingText: 'Technology helps me learn faster. I always use educational apps to practice English vocabulary, but I usually turn off my phone before bedtime so I can sleep well.',
            writingTip: 'اكتب إيميلاً قصيراً لصديقك (60 كلمة) تحكي فيه كيف تستخدم التكنولوجيا في المذاكرة.',
            questions: [
              {
                id: 'q1',
                text: 'Ahmed ___ late for school. He is very punctual.',
                options: ['never is', 'is never', 'never goes', 'always is'],
                correctIndex: 1,
                explanation: 'ظرف التكرار never يأتي بعد verb to be (is).',
              },
              {
                id: 'q2',
                text: 'Dr. Gamal Hemdan was a great Egyptian ___ and thinker.',
                options: ['device', 'hero', 'screen', 'recipe'],
                correctIndex: 1,
                explanation: 'د. جمال حمدان شخصية وقدوة وبطل مصري (hero / role model).',
              },
            ],
          },
        ],
      },
      {
        id: 'u2',
        title: 'Unit 4–6: Smart Choices, Future Dreams & Global Citizens',
        term: 'Term 1',
        description: 'اتخاذ القرارات، المهن المستقبلية، والمواطنة العالمية.',
        lessons: [
          {
            id: 'l1',
            title: 'Decisions, Advice & Future Careers',
            durationMinutes: 25,
            vocabIntro: 'مفردات القرارات الذكية والمستقبل:',
            vocab: [
              { word: 'consequence', meaning: 'نتيجة / عاقبة', pos: 'noun', example: 'Every decision has a consequence.' },
              { word: 'advice', meaning: 'نصيحة (غير معدود)', pos: 'noun (U)', example: 'Thank you for your good advice.' },
              { word: 'career', meaning: 'مسار مهني', pos: 'noun', example: 'Plan your future career early.' },
              { word: 'global citizen', meaning: 'مواطن عالمي', pos: 'noun phrase', example: 'A global citizen respects all cultures.' },
            ],
            grammarTitle: 'الأسماء غير المعدودة (advice) وتقديم النصيحة',
            grammarExplanation: 'كلمة `advice` اسم غير معدود فلا تأخذ `a/an` ولا تجمع `advices`؛ بل نقول `a piece of advice`. ولإعطاء النصيحة نستخدم `should / ought to`.',
            grammarFormula: 'Asking: What should I do?\nGiving: You should + base verb. / If I were you, I would...',
            grammarExamples: [
              '`My teacher gave me a useful piece of advice.`',
              '`You should think carefully before you choose.`',
            ],
            readingTitle: 'Discover Your Future!',
            readingText: 'Choosing a dream job starts today. Read about scientists, athletes, and volunteers. Smart choices and curiosity will help you make a positive difference in the world.',
            writingTip: 'اكتب 5 جمل عن وظيفة أحلامك ولماذا ترغب بها.',
            questions: [
              {
                id: 'q1',
                text: 'She gave me ___ useful advice about studying.',
                options: ['a', 'an', 'some', 'many'],
                correctIndex: 2,
                explanation: 'كلمة advice غير معدودة لذا نستخدم معها some وليس a.',
              },
            ],
          },
        ],
      },
      {
        id: 'u3',
        title: 'Unit 7–12 (T2): Civilization, Family Values, Helping Others & Responsibility',
        term: 'Term 2',
        description: 'الموكب الملكي، المتحف المصري الكبير، القيم الأسرية، العمل التطوعي، والمسؤولية.',
        lessons: [
          {
            id: 'l1',
            title: 'Reviving Civilization & Relative Pronouns',
            durationMinutes: 30,
            vocabIntro: 'مفردات الترم الثاني (Unit 7–12):',
            vocab: [
              { word: 'civilization', meaning: 'حضارة', pos: 'noun', example: 'Ancient Egypt built a great civilization.' },
              { word: 'volunteer', meaning: 'متطوع / يتطوع', pos: 'noun/verb', example: 'Volunteers help clean the park.' },
              { word: 'responsible', meaning: 'مسؤول', pos: 'adj', example: 'I will be a responsible student.' },
              { word: 'forecast', meaning: 'نشرة / توقع الطقس', pos: 'noun', example: 'Check the weather forecast first.' },
            ],
            grammarTitle: 'ضمائر الوصل الأساسية (who / which / where)',
            grammarExplanation: 'نستخدم `who` للعاقل، و `which` لغير العاقل والأشياء، و `where` للمكان.',
            grammarFormula: 'who → person | which → thing/animal | where → place',
            grammarExamples: [
              '`A volunteer is a person who helps others for free.`',
              '`The Grand Egyptian Museum is a place where we see ancient treasures.`',
            ],
            readingTitle: 'The Royal Parade & Museum',
            readingText: 'The Royal Parade honored Egypt\'s rich history. Today, the Grand Egyptian Museum welcomes visitors who want to explore thousands of years of civilization.',
            writingTip: 'اكتب فقرة إرشادية (Instructions) باستخدام First / Next / Then / Finally.',
            questions: [
              {
                id: 'q1',
                text: 'A scientist is a person ___ discovers new things.',
                options: ['who', 'which', 'where', 'when'],
                correctIndex: 0,
                explanation: 'scientist عاقل فنستخدم ضمير الوصل who.',
              },
              {
                id: 'q2',
                text: 'The museum ___ we visited last week is huge.',
                options: ['who', 'which', 'where', 'whose'],
                correctIndex: 1,
                explanation: 'لأننا نتحدث عن المتحف كمفعول به للحدث visited نستخدم which.',
              },
            ],
          },
        ],
      },
    ],
  }),

  // ========================================================================
  // 8. الصف الثاني الإعدادي (Preparatory 2)
  // ========================================================================
  buildEnglishCourse({
    id: 'course-prep2-english',
    title: 'اللغة الإنجليزية — الصف الثاني الإعدادي',
    subtitle: 'Gen Alpha، البصمة الرقمية، مواجهة التحديات، الفنون، المبتكرون، وحماية الكوكب',
    description:
      'منهج الصف الثاني الإعدادي المحدّث 2025/2026 كاملاً (وحدات الترم الأول الست المستخرجة من كتاب الوزارة + وحدات الترم الثاني 7–12) مع شرح القواعد والتعبيرات وحروف الجر والأسئلة التفاعلية.',
    grade: 'prep2',
    gradeLabel: '2 إعدادي',
    level: 'متوسط',
    price: 200,
    originalPrice: 300,
    featuredBadge: 'محدّث 2026',
    coverUrl: PREP_COVER,
    whatYouWillLearn: [
      'إتقان مفردات جيل ألفا والبصمة الرقمية والفنون والابتكار',
      'تطبيق القواعد الشرطية (Conditionals)، المضارع التام، والصفات والأحوال',
      'كتابة فقرة من 90–100 كلمة ومقال قصير عن الهوية والتكنولوجيا',
    ],
    requirements: ['إتمام الصف الأول الإعدادي'],
    enrolledCount: 2140,
    examTitle: 'الامتحان الشامل — تانية إعدادي (English)',
    examDurationMinutes: 45,
    units: [
      {
        id: 'u1',
        title: 'Unit 1: Gen Alpha',
        term: 'Term 1',
        description: 'Meet Gen Alpha, Digital Life, The Digital Bridge, Story Time & Identity Online.',
        lessons: [
          {
            id: 'l1',
            title: 'Lesson 1 & 2: Meet Gen Alpha & Their Digital Life',
            durationMinutes: 30,
            isFreePreview: true,
            vocabIntro: 'مفردات الوحدة الأولى الجديدة (Gen Alpha — منهج 2025/2026):',
            vocab: [
              { word: 'generation', meaning: 'جيل (Gen اختصارها)', pos: 'noun', example: 'Gen Alpha is a digital generation.' },
              { word: 'balance', meaning: 'يوازن / توازن', pos: 'verb/noun', example: 'Try to balance online and real life.' },
              { word: 'express', meaning: 'يعبّر عن', pos: 'verb', example: 'Emojis help express emotions quickly.' },
              { word: 'limit', meaning: 'يحدّ من / يقلل', pos: 'verb', example: 'Parents limit daily screen time.' },
              { word: 'identity', meaning: 'هوية', pos: 'noun', example: 'Express your positive identity online.' },
            ],
            vocabNote: 'ملاحظة لغوية: اللاحقة `-ive` تحول الفعل لصفة (`adapt → adaptive`)، و`-ly` تحول الصفة لحال (`constant → constantly`).',
            grammarTitle: 'المضارع البسيط مع حقائق الجيل الرقمي والمقارنة بالمستمر',
            grammarExplanation: 'نستخدم المضارع البسيط للحديث عن **العادات والصفات الثابتة** لجيل ألفا (`always looks / rarely spends`)، والمضارع المستمر لما يتغير **الآن** (`are trying / are discovering`).',
            grammarFormula: 'Habits/Facts: Gen Alpha always uses digital tools.\nHappening now: Parents are trying to limit screen time.',
            grammarExamples: [
              '`Gen Alpha rarely spends a day without technology.`',
              '`Right now, students are creating creative online projects.`',
            ],
            commonMistake: 'تذكر أن ظروف التكرار تأتي قبل الفعل العادي: `rarely spends` وليس `spends rarely`.',
            grammarRuleQuote: 'في رأيي بالإنجليزية = in my opinion · يشير إلى = refer to · يقضي وقتاً على = spend time on',
            readingTitle: 'Who Are Gen Alpha?',
            readingText: 'Born from around 2010, Gen Alpha grew up surrounded by smart technology. They share memes, use emojis to express feelings, and discover new digital trends. At the same time, they are learning to balance online activities with real-life connections.',
            writingTip: 'اكتب فقرة (90 كلمة) عن: "How Gen Alpha can balance screen time and real life".',
            questions: [
              {
                id: 'q1',
                text: 'You should ___ online activities with real-life friendships.',
                options: ['balance', 'ignore', 'spread', 'damage'],
                correctIndex: 0,
                explanation: 'المعنى المقصود هو الموازنة بين الأنشطة الرقمية والواقعية (balance).',
              },
              {
                id: 'q2',
                text: 'In my opinion, parents are ___ to limit screen time right now.',
                options: ['try', 'tries', 'trying', 'tried'],
                correctIndex: 2,
                explanation: 'وجود right now و are يتطلب المضارع المستمر (trying).',
              },
              {
                id: 'q3',
                text: 'The suffix "-ive" in "adaptive" changes the verb into a/an ___.',
                options: ['noun', 'adjective', 'adverb', 'preposition'],
                correctIndex: 1,
                explanation: 'اللاحقة -ive تحوّل الفعل adapt إلى صفة adaptive (متكيف).',
              },
            ],
          },
        ],
      },
      {
        id: 'u2',
        title: 'Unit 2 & 3: My Digital Footprint & Facing Challenges',
        term: 'Term 1',
        description: 'الخصوصية الرقمية، الأمان على الإنترنت، ومواجهة التحديات وحل المشكلات.',
        lessons: [
          {
            id: 'l1',
            title: 'Online Privacy & Overcoming Challenges',
            durationMinutes: 30,
            vocabIntro: 'أهم مفردات البصمة الرقمية والتحديات:',
            vocab: [
              { word: 'digital footprint', meaning: 'البصمة الرقمية', pos: 'noun phrase', example: 'Think before you post to protect your digital footprint.' },
              { word: 'privacy', meaning: 'الخصوصية', pos: 'noun', example: 'Protect your privacy with strong passwords.' },
              { word: 'overcome', meaning: 'يتغلب على', pos: 'verb', example: 'Hard work helps you overcome challenges.' },
              { word: 'data', meaning: 'بيانات', pos: 'noun', example: 'Manage your online data wisely.' },
            ],
            grammarTitle: 'النصيحة والالتزام (should / must / have to)',
            grammarExplanation: 'للنصيحة نستخدم `should`، وللقاعدة الإلزامية القوية `must`، وللواجب الخارجي `have to / has to`.',
            grammarFormula: 'You must keep your password secret.\nYou shouldn\'t share personal data with strangers.',
            grammarExamples: [
              '`You mustn\'t click unknown links.`',
              '`She has to organize her time to overcome stress.`',
            ],
            readingTitle: 'Digital Detectives',
            readingText: 'Every comment, photo, and search becomes part of your digital footprint. Smart students stay safe online by checking privacy settings and never sharing passwords.',
            writingTip: 'اكتب 4 قواعد أمان رقمية لزملائك في المدرسة.',
            questions: [
              {
                id: 'q1',
                text: 'You ___ share your password with strangers online.',
                options: ['must', 'mustn\'t', 'should', 'can'],
                correctIndex: 1,
                explanation: 'مشاركة كلمة المرور مع الغرباء أمر ممنوع/خطير فنستخدم mustn\'t.',
              },
            ],
          },
        ],
      },
      {
        id: 'u3',
        title: 'Unit 4–6: Art & Expression, Around the World & Young Innovators',
        term: 'Term 1',
        description: 'الفنون والتعبير، السفر حول العالم والقاهرة، والمبتكرون الشباب (أحمد إدريس).',
        lessons: [
          {
            id: 'l1',
            title: 'Present Perfect & Inspiring Innovators',
            durationMinutes: 30,
            vocabIntro: 'مفردات الفنون والسفر والابتكار:',
            vocab: [
              { word: 'innovator', meaning: 'مبتكر', pos: 'noun', example: 'Young innovators solve real problems.' },
              { word: 'impact', meaning: 'تأثير / أثر', pos: 'noun', example: 'Good teachers leave a lasting impact.' },
              { word: 'explore', meaning: 'يستكشف', pos: 'verb', example: 'Have you ever explored Old Cairo?' },
              { word: 'expression', meaning: 'تعبير', pos: 'noun', example: 'Art is a wonderful form of expression.' },
            ],
            grammarTitle: 'المضارع التام للتجارب (Present Perfect: ever / never)',
            grammarExplanation: 'للسؤال عن تجربة سابقة دون تحديد وقت نستخدم `Have/Has + S + ever + P.P.?`.',
            grammarFormula: 'Have you ever + P.P.?\nYes, I have. / No, I have never + P.P.',
            grammarExamples: [
              '`Have you ever visited the Egyptian Museum?`',
              '`She has never traveled abroad.`',
            ],
            readingTitle: 'A Man of Impact: Ahmed Idris',
            readingText: 'History celebrates people whose ideas change the world. From young innovators designing clean solutions to heroes who served Egypt with courage, one great idea can make a big impact.',
            writingTip: 'اكتب 3 تجارب قمت بها أو لم تقم بها مستخدماً have ever / have never.',
            questions: [
              {
                id: 'q1',
                text: 'Have you ___ visited Aswan?',
                options: ['ever', 'yesterday', 'ago', 'last'],
                correctIndex: 0,
                explanation: 'في سؤال المضارع التام عن التجربة نستخدم ever.',
              },
            ],
          },
        ],
      },
      {
        id: 'u4',
        title: 'Unit 7–12 (T2): Tech, Healthy Food, Jobs & Protecting Our Planet',
        term: 'Term 2',
        description: 'تكنولوجيا المستقبل، التغذية، الملابس، وظائف المستقبل، وحماية الكوكب.',
        lessons: [
          {
            id: 'l1',
            title: 'First Conditional (If + Present Simple, will + inf)',
            durationMinutes: 30,
            vocabIntro: 'مفردات الترم الثاني (Technology & Planet):',
            vocab: [
              { word: 'invention', meaning: 'اختراع', pos: 'noun', example: 'Smartphones are an important invention.' },
              { word: 'snack', meaning: 'وجبة خفيفة', pos: 'noun', example: 'Choose nuts as a healthy snack.' },
              { word: 'planet', meaning: 'كوكب', pos: 'noun', example: 'Protecting our planet is everyone\'s duty.' },
              { word: 'future job', meaning: 'وظيفة مستقبلية', pos: 'noun phrase', example: 'AI specialists are in high demand.' },
            ],
            grammarTitle: 'الحالة الشرطية الأولى (First Conditional)',
            grammarExplanation: 'تُستخدم للتعبير عن موقف محتمل الحدوث في المستقبل ونتيجته المتوقعة.',
            grammarFormula: 'If + Present Simple, ... will / won\'t + base verb.',
            grammarExamples: [
              '`If we protect our planet, future generations will live happily.`',
              '`If you eat too much sugar, you won\'t feel energetic.`',
            ],
            readingTitle: 'Protecting Our Planet',
            readingText: 'If everyone saves electricity and reduces plastic waste, our cities will become cleaner and healthier. Technology and green future jobs can work together to protect Earth.',
            writingTip: 'كوّن 3 جمل شرطية باستخدام If للتحدث عن حماية البيئة.',
            questions: [
              {
                id: 'q1',
                text: 'If we plant more trees, the air ___ cleaner.',
                options: ['is', 'will be', 'was', 'has been'],
                correctIndex: 1,
                explanation: 'جواب الشرط في الحالة الأولى يكون will + المصدر (will be).',
              },
            ],
          },
        ],
      },
    ],
  }),

  // ========================================================================
  // 9. الصف الثالث الإعدادي (Preparatory 3)
  // ========================================================================
  buildEnglishCourse({
    id: 'course-prep3-english',
    title: 'اللغة الإنجليزية — الصف الثالث الإعدادي (الشهادة الإعدادية)',
    subtitle: 'الهوية الشخصية، التواصل، الذكاء الاصطناعي، التفكير التصميمي، الرياضة، والقيادة',
    description:
      'كورس الشهادة الإعدادية 2025/2026 كاملاً: جميع وحدات الترم الأول والثاني (1–12)، مراجعة القواعد الأساسية (المضارع التام، المبني للمجهول، الماضي المستمر)، وأهم تدريبات الامتحان.',
    grade: 'prep3',
    gradeLabel: '3 إعدادي',
    level: 'متقدم',
    price: 220,
    originalPrice: 320,
    featuredBadge: 'الشهادة الإعدادية',
    coverUrl: PREP_COVER,
    whatYouWillLearn: [
      'إتقان المضارع التام البسيط (since / for / just / already / yet)',
      'فهم المبني للمجهول في المضارع والماضي والمضارع التام',
      'كتابة مقال قصير، قصة، وتقرير رياضي بأسلوب الشهادة الإعدادية',
    ],
    requirements: ['إتمام الصف الثاني الإعدادي'],
    enrolledCount: 2850,
    examTitle: 'الامتحان الشامل — تالتة إعدادي (الشهادة الإعدادية)',
    examDurationMinutes: 50,
    units: [
      {
        id: 'u1',
        title: 'Unit 1–3: Personal Identity, Communication & Artificial Intelligence',
        term: 'Term 1',
        description: 'اكتشاف الذات، التواصل الأسري، الذكاء الاصطناعي، والروبوتات الذكية.',
        lessons: [
          {
            id: 'l1',
            title: 'Present Perfect Simple & Passive Voice (Unit 1–2)',
            durationMinutes: 35,
            isFreePreview: true,
            vocabIntro: 'أهم مفردات الهوية والتواصل والذكاء الاصطناعي (تالتة إعدادي 2026):',
            vocab: [
              { word: 'personal identity', meaning: 'الهوية الشخصية', pos: 'noun phrase', example: 'Reading helps build your personal identity.' },
              { word: 'communication', meaning: 'التواصل', pos: 'noun', example: 'Good communication keeps families close.' },
              { word: 'artificial intelligence', meaning: 'الذكاء الاصطناعي', pos: 'noun phrase', example: 'Artificial intelligence is changing education.' },
              { word: 'self-discovery', meaning: 'اكتشاف الذات', pos: 'noun', example: 'Teenage years are a time of self-discovery.' },
              { word: 'robot', meaning: 'إنسان آلي / روبوت', pos: 'noun', example: 'A smart robot can assist students.' },
            ],
            grammarTitle: 'المضارع التام (Present Perfect) والمبني للمجهول (Passive)',
            grammarExplanation: 'يستخدم `have/has + P.P.` لحدث بدأ في الماضي وما زال مستمراً (`since` بداية المدة، `for` طول المدة). وفي المبني للمجهول نستخدم `have/has + been + P.P.`.',
            grammarFormula: 'Active: I have studied English since I was six.\nPassive: The lesson has been explained clearly.',
            grammarExamples: [
              '`The visitors have just left the school.`',
              '`Many smart apps have been created using AI.`',
            ],
            commonMistake: 'لا ننسى `been` في صيغة المضارع التام المبني للمجهول (`has been explained` وليس `has explained`).',
            readingTitle: 'AI and A Robot Teacher',
            readingText: 'Since the rise of artificial intelligence, schools around the world have started using smart tools. Although a robot teacher can explain facts quickly, real human communication, empathy, and encouragement remain irreplaceable.',
            writingTip: 'تدرّب على كتابة مقال قصير (110 كلمات) عن: "Pros and cons of Artificial Intelligence in education".',
            questions: [
              {
                id: 'q1',
                text: 'I ___ English since I was six years old.',
                options: ['study', 'have studied', 'studied', 'am studying'],
                correctIndex: 1,
                explanation: 'وجود since مع بداية مدة زمنية يتطلب المضارع التام (have studied).',
              },
              {
                id: 'q2',
                text: 'The lesson ___ clearly by our teacher.',
                options: ['has explained', 'has been explained', 'explained', 'explaining'],
                correctIndex: 1,
                explanation: 'الجملة مبنية للمجهول (الدرس شُرِح) لذا نستخدم has been + P.P.',
              },
              {
                id: 'q3',
                text: 'The visitors have ___ left the museum.',
                options: ['just', 'yet', 'ago', 'yesterday'],
                correctIndex: 0,
                explanation: 'كلمة just تأتي بين have و التصريف الثالث (yet في آخر المنفي/السؤال).',
              },
            ],
          },
        ],
      },
      {
        id: 'u2',
        title: 'Unit 4–6: Screen Time, Design Thinking & Why Do We Like Stories?',
        term: 'Term 1',
        description: 'موازنة وقت الشاشة، خطوات التفكير التصميمي، وعناصر القصة.',
        lessons: [
          {
            id: 'l1',
            title: 'Design Thinking & Past Simple vs. Past Continuous',
            durationMinutes: 30,
            vocabIntro: 'مفردات التفكير التصميمي والقصص:',
            vocab: [
              { word: 'prototype', meaning: 'نموذج أولي', pos: 'noun', example: 'Test your prototype and improve it.' },
              { word: 'empathy', meaning: 'التعاطف وفهم الآخر', pos: 'noun', example: 'Design thinking starts with empathy.' },
              { word: 'character', meaning: 'شخصية في قصة', pos: 'noun', example: 'Every great story has a memorable character.' },
              { word: 'balance', meaning: 'توازن', pos: 'noun/verb', example: 'Balance your screen time with sports.' },
            ],
            grammarTitle: 'الماضي المستمر مع الماضي البسيط (while / when)',
            grammarExplanation: 'عندما يقطع حدث قصير (ماضي بسيط) حدثاً أطول كان مستمراً (ماضي مستمر) نستخدم `While + Past Continuous, Past Simple`.',
            grammarFormula: 'While I was reading a story, the phone rang.\nWhen the phone rang, I was reading a story.',
            grammarExamples: [
              '`While they were building the model, they found a better idea.`',
            ],
            readingTitle: 'Think Like a Designer',
            readingText: 'Design thinking encourages students to see through others\' eyes, dream big ideas, build prototypes, try, learn, and improve. Every mistake becomes a lesson toward a smarter future.',
            writingTip: 'تعرّف على عناصر القصة الأساسية: Characters, Setting, Plot, Conflict, Resolution.',
            questions: [
              {
                id: 'q1',
                text: 'While I ___ my homework, my friend called me.',
                options: ['do', 'did', 'was doing', 'have done'],
                correctIndex: 2,
                explanation: 'بعد while يأتي الماضي المستمر (was doing) للحدث الأطول.',
              },
            ],
          },
        ],
      },
      {
        id: 'u3',
        title: 'Unit 7–12 (T2): Sports, Cultures, Courage, Adaptations & Leadership',
        term: 'Term 2',
        description: 'الرياضة والأبطال، الثقافات، الشجاعة والبقاء، تكيف الحيوانات، والقيادة والعمل الجماعي.',
        lessons: [
          {
            id: 'l1',
            title: 'Animal Adaptations, Sports Reports & Reported Speech',
            durationMinutes: 35,
            vocabIntro: 'مفردات الترم الثاني (Unit 7–12):',
            vocab: [
              { word: 'champion', meaning: 'بطل رياضي', pos: 'noun', example: 'A true champion never gives up.' },
              { word: 'adaptation', meaning: 'تكيّف', pos: 'noun', example: 'Camels show amazing desert adaptation.' },
              { word: 'courage', meaning: 'شجاعة', pos: 'noun', example: 'Survival often requires great courage.' },
              { word: 'leadership', meaning: 'القيادة', pos: 'noun', example: 'Good leadership inspires teamwork.' },
            ],
            grammarTitle: 'الكلام غير المباشر الأساسي (Reported Speech)',
            grammarExplanation: 'عند تحويل جملة خبرية من مباشر إلى غير مباشر نغيّر الضمائر ونحوّل الزمن خطوة للماضي (`present → past`، `will → would`).',
            grammarFormula: 'Direct: Ali said, "I will win the race."\nReported: Ali said that he would win the race.',
            grammarExamples: [
              '`The coach said that teamwork was the key to victory.`',
            ],
            readingTitle: 'A True Champion',
            readingText: 'History remembers leaders and champions who showed courage in difficult times. Through teamwork, training, and respect for different cultures, young people can achieve remarkable goals.',
            writingTip: 'اكتب تقريراً رياضياً (Sports Report) من 100 كلمة عن بطولة مدرسية أو مباراة شاهدتها.',
            questions: [
              {
                id: 'q1',
                text: 'Sara said that she ___ ready for the final exam.',
                options: ['is', 'was', 'will be', 'are'],
                correctIndex: 1,
                explanation: 'مع فعل القول في الماضي (said) يتحول الزمن من مضارع لماضٍ (was).',
              },
              {
                id: 'q2',
                text: '___ helps desert animals survive in extreme heat.',
                options: ['Adaptation', 'Report', 'Screen', 'Dinner'],
                correctIndex: 0,
                explanation: 'التكيف (Adaptation) يساعد الحيوانات الصحراوية على البقاء.',
              },
            ],
          },
        ],
      },
    ],
  }),
];
