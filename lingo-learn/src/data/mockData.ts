import {
  Course,
  Word,
  GrammarPoint,
  ListeningExercise,
  SpeakingPhrase,
  Achievement,
  CommunityPost,
} from '../types';

export const COURSES: Course[] = [
  // 英语课程
  {
    id: 'en-beginner-1',
    language: 'en',
    level: 'beginner',
    title: '英语入门基础',
    description: '从零开始学习英语，掌握日常基础词汇和简单句型，建立英语学习的信心。',
    icon: '🇺🇸',
    color: 'from-blue-400 to-blue-600',
    totalLessons: 10,
    estimatedHours: 15,
    lessons: [
      {
        id: 'en-b1-l1',
        courseId: 'en-beginner-1',
        title: '问候与自我介绍',
        description: '学习基本问候语和自我介绍的表达方式',
        order: 1,
        duration: 20,
        modules: [
          { id: 'en-b1-l1-v1', lessonId: 'en-b1-l1', type: 'vocabulary', title: '基础问候词汇', duration: 8 },
          { id: 'en-b1-l1-g1', lessonId: 'en-b1-l1', type: 'grammar', title: 'be动词用法', duration: 7 },
          { id: 'en-b1-l1-l1', lessonId: 'en-b1-l1', type: 'listening', title: '问候对话听力', duration: 5 },
        ],
      },
      {
        id: 'en-b1-l2',
        courseId: 'en-beginner-1',
        title: '数字与时间',
        description: '掌握英文数字表达和时间描述',
        order: 2,
        duration: 25,
        modules: [
          { id: 'en-b1-l2-v1', lessonId: 'en-b1-l2', type: 'vocabulary', title: '数字词汇', duration: 10 },
          { id: 'en-b1-l2-g1', lessonId: 'en-b1-l2', type: 'grammar', title: '时间介词', duration: 8 },
          { id: 'en-b1-l2-s1', lessonId: 'en-b1-l2', type: 'speaking', title: '时间表达练习', duration: 7 },
        ],
        isLocked: true,
      },
      {
        id: 'en-b1-l3',
        courseId: 'en-beginner-1',
        title: '家庭与朋友',
        description: '学习家庭称谓和关系描述',
        order: 3,
        duration: 22,
        modules: [
          { id: 'en-b1-l3-v1', lessonId: 'en-b1-l3', type: 'vocabulary', title: '家庭成员', duration: 9 },
          { id: 'en-b1-l3-g1', lessonId: 'en-b1-l3', type: 'grammar', title: '所有格', duration: 7 },
          { id: 'en-b1-l3-l1', lessonId: 'en-b1-l3', type: 'listening', title: '家庭介绍', duration: 6 },
        ],
        isLocked: true,
      },
    ],
  },
  {
    id: 'en-intermediate-1',
    language: 'en',
    level: 'intermediate',
    title: '英语进阶提高',
    description: '扩展词汇量，学习复杂语法结构，提升听说读写综合能力。',
    icon: '📚',
    color: 'from-indigo-400 to-indigo-600',
    totalLessons: 12,
    estimatedHours: 25,
    prerequisites: ['en-beginner-1'],
    lessons: [
      {
        id: 'en-i1-l1',
        courseId: 'en-intermediate-1',
        title: '旅行英语',
        description: '机场、酒店、餐厅等场景英语表达',
        order: 1,
        duration: 30,
        modules: [
          { id: 'en-i1-l1-v1', lessonId: 'en-i1-l1', type: 'vocabulary', title: '旅行词汇', duration: 12 },
          { id: 'en-i1-l1-s1', lessonId: 'en-i1-l1', type: 'speaking', title: '酒店入住对话', duration: 10 },
          { id: 'en-i1-l1-l1', lessonId: 'en-i1-l1', type: 'listening', title: '机场广播', duration: 8 },
        ],
      },
    ],
  },
  // 日语课程
  {
    id: 'ja-beginner-1',
    language: 'ja',
    level: 'beginner',
    title: '日语五十音入门',
    description: '系统学习平假名和片假名，为日语学习打下坚实基础。',
    icon: '🇯🇵',
    color: 'from-rose-400 to-rose-600',
    totalLessons: 8,
    estimatedHours: 12,
    lessons: [
      {
        id: 'ja-b1-l1',
        courseId: 'ja-beginner-1',
        title: 'あ行假名',
        description: '学习あ、い、う、え、お的读写和发音',
        order: 1,
        duration: 20,
        modules: [
          { id: 'ja-b1-l1-v1', lessonId: 'ja-b1-l1', type: 'vocabulary', title: 'あ行假名记忆', duration: 10 },
          { id: 'ja-b1-l1-s1', lessonId: 'ja-b1-l1', type: 'speaking', title: '发音练习', duration: 5 },
          { id: 'ja-b1-l1-g1', lessonId: 'ja-b1-l1', type: 'grammar', title: '简单单词拼读', duration: 5 },
        ],
      },
      {
        id: 'ja-b1-l2',
        courseId: 'ja-beginner-1',
        title: 'か行假名',
        description: '学习か、き、く、け、こ的读写和发音',
        order: 2,
        duration: 18,
        modules: [
          { id: 'ja-b1-l2-v1', lessonId: 'ja-b1-l2', type: 'vocabulary', title: 'か行假名记忆', duration: 8 },
          { id: 'ja-b1-l2-s1', lessonId: 'ja-b1-l2', type: 'speaking', title: '发音练习', duration: 5 },
          { id: 'ja-b1-l2-l1', lessonId: 'ja-b1-l2', type: 'listening', title: '假名辨听', duration: 5 },
        ],
        isLocked: true,
      },
    ],
  },
  {
    id: 'ja-intermediate-1',
    language: 'ja',
    level: 'intermediate',
    title: '日语日常会话',
    description: '学习日常场景对话，掌握实用句型和敬语基础。',
    icon: '🌸',
    color: 'from-pink-400 to-pink-600',
    totalLessons: 10,
    estimatedHours: 20,
    prerequisites: ['ja-beginner-1'],
    lessons: [
      {
        id: 'ja-i1-l1',
        courseId: 'ja-intermediate-1',
        title: '餐厅点餐',
        description: '学习在日本餐厅点餐的常用表达',
        order: 1,
        duration: 25,
        modules: [
          { id: 'ja-i1-l1-v1', lessonId: 'ja-i1-l1', type: 'vocabulary', title: '餐厅词汇', duration: 10 },
          { id: 'ja-i1-l1-s1', lessonId: 'ja-i1-l1', type: 'speaking', title: '点餐对话', duration: 8 },
          { id: 'ja-i1-l1-g1', lessonId: 'ja-i1-l1', type: 'grammar', title: 'です/ます体', duration: 7 },
        ],
      },
    ],
  },
  // 韩语课程
  {
    id: 'ko-beginner-1',
    language: 'ko',
    level: 'beginner',
    title: '韩语发音入门',
    description: '学习韩文字母（Hangul）的发音和书写规则。',
    icon: '🇰🇷',
    color: 'from-emerald-400 to-emerald-600',
    totalLessons: 10,
    estimatedHours: 14,
    lessons: [
      {
        id: 'ko-b1-l1',
        courseId: 'ko-beginner-1',
        title: '基本元音',
        description: '学习韩语10个基本元音的发音',
        order: 1,
        duration: 20,
        modules: [
          { id: 'ko-b1-l1-v1', lessonId: 'ko-b1-l1', type: 'vocabulary', title: '元音记忆', duration: 10 },
          { id: 'ko-b1-l1-s1', lessonId: 'ko-b1-l1', type: 'speaking', title: '元音发音', duration: 5 },
          { id: 'ko-b1-l1-l1', lessonId: 'ko-b1-l1', type: 'listening', title: '元音辨听', duration: 5 },
        ],
      },
      {
        id: 'ko-b1-l2',
        courseId: 'ko-beginner-1',
        title: '基本辅音',
        description: '学习韩语基本辅音的发音',
        order: 2,
        duration: 22,
        modules: [
          { id: 'ko-b1-l2-v1', lessonId: 'ko-b1-l2', type: 'vocabulary', title: '辅音记忆', duration: 10 },
          { id: 'ko-b1-l2-g1', lessonId: 'ko-b1-l2', type: 'grammar', title: '音节拼读', duration: 7 },
          { id: 'ko-b1-l2-s1', lessonId: 'ko-b1-l2', type: 'speaking', title: '音节发音', duration: 5 },
        ],
        isLocked: true,
      },
    ],
  },
  {
    id: 'ko-intermediate-1',
    language: 'ko',
    level: 'intermediate',
    title: '韩语实用会话',
    description: '学习韩国生活常用对话，了解韩国文化表达。',
    icon: '🎎',
    color: 'from-teal-400 to-teal-600',
    totalLessons: 12,
    estimatedHours: 24,
    prerequisites: ['ko-beginner-1'],
    lessons: [
      {
        id: 'ko-i1-l1',
        courseId: 'ko-intermediate-1',
        title: '购物韩语',
        description: '学习在韩国购物的常用表达',
        order: 1,
        duration: 28,
        modules: [
          { id: 'ko-i1-l1-v1', lessonId: 'ko-i1-l1', type: 'vocabulary', title: '购物词汇', duration: 12 },
          { id: 'ko-i1-l1-s1', lessonId: 'ko-i1-l1', type: 'speaking', title: '砍价对话', duration: 8 },
          { id: 'ko-i1-l1-l1', lessonId: 'ko-i1-l1', type: 'listening', title: '商场广播', duration: 8 },
        ],
      },
    ],
  },
];

export const ENGLISH_WORDS: Word[] = [
  { id: 'w1', word: 'Hello', translation: '你好', pronunciation: '/həˈloʊ/', partOfSpeech: 'interjection', example: 'Hello, how are you?', exampleTranslation: '你好，你好吗？' },
  { id: 'w2', word: 'Goodbye', translation: '再见', pronunciation: '/ɡʊdˈbaɪ/', partOfSpeech: 'interjection', example: 'Goodbye, see you tomorrow!', exampleTranslation: '再见，明天见！' },
  { id: 'w3', word: 'Thank you', translation: '谢谢', pronunciation: '/θæŋk juː/', partOfSpeech: 'interjection', example: 'Thank you for your help.', exampleTranslation: '谢谢你的帮助。' },
  { id: 'w4', word: 'Please', translation: '请', pronunciation: '/pliːz/', partOfSpeech: 'adverb', example: 'Please sit down.', exampleTranslation: '请坐。' },
  { id: 'w5', word: 'Sorry', translation: '对不起', pronunciation: '/ˈsɒri/', partOfSpeech: 'adjective', example: 'I am sorry for being late.', exampleTranslation: '我很抱歉迟到了。' },
  { id: 'w6', word: 'Friend', translation: '朋友', pronunciation: '/frend/', partOfSpeech: 'noun', example: 'She is my best friend.', exampleTranslation: '她是我最好的朋友。' },
  { id: 'w7', word: 'Family', translation: '家庭', pronunciation: '/ˈfæməli/', partOfSpeech: 'noun', example: 'I love my family.', exampleTranslation: '我爱我的家人。' },
  { id: 'w8', word: 'Happy', translation: '快乐的', pronunciation: '/ˈhæpi/', partOfSpeech: 'adjective', example: 'I am very happy today.', exampleTranslation: '我今天非常开心。' },
  { id: 'w9', word: 'Beautiful', translation: '美丽的', pronunciation: '/ˈbjuːtɪfl/', partOfSpeech: 'adjective', example: 'The flower is beautiful.', exampleTranslation: '这朵花很漂亮。' },
  { id: 'w10', word: 'Learn', translation: '学习', pronunciation: '/lɜːrn/', partOfSpeech: 'verb', example: 'I want to learn English.', exampleTranslation: '我想学习英语。' },
  { id: 'w11', word: 'Morning', translation: '早晨', pronunciation: '/ˈmɔːrnɪŋ/', partOfSpeech: 'noun', example: 'Good morning!', exampleTranslation: '早上好！' },
  { id: 'w12', word: 'Night', translation: '夜晚', pronunciation: '/naɪt/', partOfSpeech: 'noun', example: 'Good night!', exampleTranslation: '晚安！' },
];

export const JAPANESE_WORDS: Word[] = [
  { id: 'jw1', word: 'こんにちは', translation: '你好', pronunciation: 'konnichiwa', partOfSpeech: 'interjection', example: 'こんにちは、元気ですか？', exampleTranslation: '你好，你好吗？' },
  { id: 'jw2', word: 'さようなら', translation: '再见', pronunciation: 'sayounara', partOfSpeech: 'interjection', example: 'さようなら、また明日！', exampleTranslation: '再见，明天见！' },
  { id: 'jw3', word: 'ありがとう', translation: '谢谢', pronunciation: 'arigatou', partOfSpeech: 'interjection', example: 'ありがとうございます。', exampleTranslation: '非常感谢。' },
  { id: 'jw4', word: 'すみません', translation: '对不起/不好意思', pronunciation: 'sumimasen', partOfSpeech: 'interjection', example: 'すみません、遅れました。', exampleTranslation: '对不起，我迟到了。' },
  { id: 'jw5', word: 'はい', translation: '是', pronunciation: 'hai', partOfSpeech: 'interjection', example: 'はい、わかりました。', exampleTranslation: '是，我明白了。' },
  { id: 'jw6', word: 'いいえ', translation: '不', pronunciation: 'iie', partOfSpeech: 'interjection', example: 'いいえ、違います。', exampleTranslation: '不，不是的。' },
  { id: 'jw7', word: '友達', translation: '朋友', pronunciation: 'tomodachi', partOfSpeech: 'noun', example: '彼は私の友達です。', exampleTranslation: '他是我的朋友。' },
  { id: 'jw8', word: '家族', translation: '家人', pronunciation: 'kazoku', partOfSpeech: 'noun', example: '家族と一緒に食事をします。', exampleTranslation: '和家人一起吃饭。' },
];

export const KOREAN_WORDS: Word[] = [
  { id: 'kw1', word: '안녕하세요', translation: '你好', pronunciation: 'annyeonghaseyo', partOfSpeech: 'interjection', example: '안녕하세요, 만나서 반갑습니다.', exampleTranslation: '你好，很高兴认识你。' },
  { id: 'kw2', word: '안녕히 가세요', translation: '再见', pronunciation: 'annyeonghi gaseyo', partOfSpeech: 'interjection', example: '안녕히 가세요, 내일 봐요!', exampleTranslation: '再见，明天见！' },
  { id: 'kw3', word: '감사합니다', translation: '谢谢', pronunciation: 'gamsahamnida', partOfSpeech: 'interjection', example: '도와주셔서 감사합니다.', exampleTranslation: '感谢您的帮助。' },
  { id: 'kw4', word: '미안합니다', translation: '对不起', pronunciation: 'mianhamnida', partOfSpeech: 'adjective', example: '늦어서 미안합니다.', exampleTranslation: '抱歉迟到了。' },
  { id: 'kw5', word: '네', translation: '是', pronunciation: 'ne', partOfSpeech: 'interjection', example: '네, 알겠습니다.', exampleTranslation: '是，我知道了。' },
  { id: 'kw6', word: '아니요', translation: '不/不是', pronunciation: 'aniyo', partOfSpeech: 'interjection', example: '아니요, 그렇지 않아요.', exampleTranslation: '不，不是那样的。' },
  { id: 'kw7', word: '친구', translation: '朋友', pronunciation: 'chingu', partOfSpeech: 'noun', example: '그는 제 친구예요.', exampleTranslation: '他是我的朋友。' },
  { id: 'kw8', word: '가족', translation: '家人', pronunciation: 'gajok', partOfSpeech: 'noun', example: '가족을 사랑해요.', exampleTranslation: '我爱家人。' },
];

export const ENGLISH_GRAMMAR: GrammarPoint[] = [
  {
    id: 'eg1',
    title: 'Be动词 (am/is/are)',
    explanation: 'Be动词是英语中最基础的动词，用于表示状态、身份、位置等。根据主语的人称和数变化形式。',
    structure: '主语 + am/is/are + 表语',
    examples: [
      { sentence: 'I am a student.', translation: '我是一名学生。' },
      { sentence: 'She is beautiful.', translation: '她很漂亮。' },
      { sentence: 'They are friends.', translation: '他们是朋友。' },
    ],
  },
  {
    id: 'eg2',
    title: '一般现在时',
    explanation: '一般现在时表示经常发生的动作、习惯、客观事实或普遍真理。第三人称单数动词需加-s或-es。',
    structure: '主语 + 动词原形(+s/es) + 其他',
    examples: [
      { sentence: 'I learn English every day.', translation: '我每天学习英语。' },
      { sentence: 'He works in a hospital.', translation: '他在医院工作。' },
      { sentence: 'The sun rises in the east.', translation: '太阳从东方升起。' },
    ],
  },
  {
    id: 'eg3',
    title: '时间介词 (in/on/at)',
    explanation: '表示时间时，in用于月份、季节、年份；on用于具体日期、星期；at用于具体时刻。',
    structure: '介词 + 时间词',
    examples: [
      { sentence: 'I was born in 2000.', translation: '我出生于2000年。' },
      { sentence: 'The meeting is on Monday.', translation: '会议在星期一。' },
      { sentence: 'Class starts at 9:00.', translation: '9点开始上课。' },
    ],
  },
];

export const JAPANESE_GRAMMAR: GrammarPoint[] = [
  {
    id: 'jg1',
    title: 'です/ます体 (礼貌体)',
    explanation: 'です和ます是日语礼貌体的标志。です接在名词、形容词后，ます接在动词连用形后。',
    structure: '名词/形容词 + です | 动词连用形 + ます',
    examples: [
      { sentence: '私は学生です。', translation: '我是学生。' },
      { sentence: 'これは本です。', translation: '这是书。' },
      { sentence: '毎日日本語を勉強します。', translation: '每天学习日语。' },
    ],
  },
  {
    id: 'jg2',
    title: 'は和が的区别',
    explanation: 'は是主题助词，强调后面的内容；が是主格助词，强调前面的主语。',
    structure: '名词 + は/が + 谓语',
    examples: [
      { sentence: '私は田中です。', translation: '我是田中。(强调身份)' },
      { sentence: '私が田中です。', translation: '我才是田中。(强调主语)' },
      { sentence: '象は鼻が長いです。', translation: '大象鼻子长。' },
    ],
  },
];

export const KOREAN_GRAMMAR: GrammarPoint[] = [
  {
    id: 'kg1',
    title: '입니다/이에요/예요 (是)',
    explanation: '입니다是最正式的格式体，이에요/예요是常用的礼貌体。有收音的名词后用이에요，无收音用예요。',
    structure: '名词 + 입니다/이에요/예요',
    examples: [
      { sentence: '저는 학생입니다.', translation: '我是学生。(正式)' },
      { sentence: '이것은 책이에요.', translation: '这是书。(礼貌)' },
      { sentence: '저는 한국사람이에요.', translation: '我是韩国人。' },
    ],
  },
  {
    id: 'kg2',
    title: '은/는和이/가的区别',
    explanation: '은/는是主题助词，强调后面的陈述；이/가是主格助词，强调动作的发出者。',
    structure: '名词 + 은/는/이/가',
    examples: [
      { sentence: '저는 학생이에요.', translation: '我是学生。(陈述)' },
      { sentence: '제가 학생이에요.', translation: '我是学生。(强调主语)' },
      { sentence: '사과는 빨간색이에요.', translation: '苹果是红色的。' },
    ],
  },
];

export const ENGLISH_LISTENING: ListeningExercise[] = [
  {
    id: 'el1',
    audioUrl: '',
    transcript: 'A: Hello! My name is Tom. What is your name?\nB: Hi Tom! I am Sarah. Nice to meet you.\nA: Nice to meet you too, Sarah. Where are you from?\nB: I am from Canada. How about you?\nA: I am from the United States.',
    translation: 'A：你好！我叫汤姆。你叫什么名字？\nB：你好汤姆！我是莎拉。很高兴认识你。\nA：我也很高兴认识你，莎拉。你来自哪里？\nB：我来自加拿大。你呢？\nA：我来自美国。',
    questions: [
      { id: 'el1-q1', question: 'What is the girl\'s name?', options: ['Sarah', 'Sara', 'Sally', 'Susan'], correctIndex: 0 },
      { id: 'el1-q2', question: 'Where is Tom from?', options: ['Canada', 'United States', 'United Kingdom', 'Australia'], correctIndex: 1 },
      { id: 'el1-q3', question: 'Where is Sarah from?', options: ['United States', 'Australia', 'Canada', 'New Zealand'], correctIndex: 2 },
    ],
  },
];

export const JAPANESE_LISTENING: ListeningExercise[] = [
  {
    id: 'jl1',
    audioUrl: '',
    transcript: 'A：こんにちは、はじめまして。山田です。\nB：はじめまして、佐藤です。よろしくお願いします。\nA：こちらこそ、よろしくお願いします。佐藤さんはどこから来ましたか？\nB：私は東京から来ました。山田さんは？\nA：私は大阪から来ました。',
    translation: 'A：你好，初次见面。我是山田。\nB：初次见面，我是佐藤。请多关照。\nA：我才是，请多关照。佐藤小姐是从哪里来的？\nB：我来自东京。山田先生呢？\nA：我来自大阪。',
    questions: [
      { id: 'jl1-q1', question: '女性の名前は何ですか？', options: ['田中さん', '佐藤さん', '山田さん', '鈴木さん'], correctIndex: 1 },
      { id: 'jl1-q2', question: '佐藤さんはどこから来ましたか？', options: ['大阪', '京都', '東京', '横浜'], correctIndex: 2 },
    ],
  },
];

export const KOREAN_LISTENING: ListeningExercise[] = [
  {
    id: 'kl1',
    audioUrl: '',
    transcript: 'A：안녕하세요, 처음 뵙겠습니다. 김민수입니다.\nB：안녕하세요, 이지영입니다. 만나서 반갑습니다.\nA：저도 반갑습니다. 이 씨는 어디에서 오셨어요?\nB：저는 서울에서 왔어요. 김 씨는요?\nA：저는 부산에서 왔어요.',
    translation: 'A：你好，初次见面。我是金民秀。\nB：你好，我是李智英。很高兴认识你。\nA：我也很高兴。李小姐是从哪里来的？\nB：我来自首尔。金先生呢？\nA：我来自釜山。',
    questions: [
      { id: 'kl1-q1', question: '여자의 이름은 무엇입니까?', options: ['김민수', '이지영', '박민지', '최수진'], correctIndex: 1 },
      { id: 'kl1-q2', question: '이지영 씨는 어디에서 왔습니까?', options: ['부산', '대구', '인천', '서울'], correctIndex: 3 },
    ],
  },
];

export const ENGLISH_SPEAKING: SpeakingPhrase[] = [
  { id: 'es1', phrase: 'Hello, how are you today?', translation: '你好，今天好吗？', pronunciation: '/həˈloʊ haʊ ɑːr juː təˈdeɪ/', difficulty: 1 },
  { id: 'es2', phrase: 'Nice to meet you!', translation: '很高兴认识你！', pronunciation: '/naɪs tuː miːt juː/', difficulty: 1 },
  { id: 'es3', phrase: 'My name is Sarah.', translation: '我的名字是莎拉。', pronunciation: '/maɪ neɪm ɪz ˈserə/', difficulty: 1 },
  { id: 'es4', phrase: 'Where are you from?', translation: '你来自哪里？', pronunciation: '/weər ɑːr juː frɒm/', difficulty: 2 },
  { id: 'es5', phrase: 'I am from Canada.', translation: '我来自加拿大。', pronunciation: '/aɪ æm frɒm ˈkænədə/', difficulty: 2 },
  { id: 'es6', phrase: 'Thank you very much for your help.', translation: '非常感谢你的帮助。', pronunciation: '/θæŋk juː ˈveri mʌtʃ fɔːr jɔːr help/', difficulty: 3 },
];

export const JAPANESE_SPEAKING: SpeakingPhrase[] = [
  { id: 'js1', phrase: 'こんにちは、はじめまして。', translation: '你好，初次见面。', pronunciation: 'konnichiwa, hajimemashite.', difficulty: 1 },
  { id: 'js2', phrase: 'よろしくお願いします。', translation: '请多关照。', pronunciation: 'yoroshiku onegaishimasu.', difficulty: 2 },
  { id: 'js3', phrase: '私は田中です。', translation: '我是田中。', pronunciation: 'watashi wa tanaka desu.', difficulty: 1 },
  { id: 'js4', phrase: 'ありがとうございます。', translation: '非常感谢。', pronunciation: 'arigatou gozaimasu.', difficulty: 2 },
  { id: 'js5', phrase: 'すみません、お待たせしました。', translation: '对不起，让您久等了。', pronunciation: 'sumimasen, omatase shimashita.', difficulty: 3 },
];

export const KOREAN_SPEAKING: SpeakingPhrase[] = [
  { id: 'ks1', phrase: '안녕하세요, 처음 뵙겠습니다.', translation: '你好，初次见面。', pronunciation: 'annyeonghaseyo, cheoeum boepgetseumnida.', difficulty: 1 },
  { id: 'ks2', phrase: '만나서 반갑습니다.', translation: '很高兴认识你。', pronunciation: 'mannaseo bangapseumnida.', difficulty: 2 },
  { id: 'ks3', phrase: '저는 김민수입니다.', translation: '我是金民秀。', pronunciation: 'jeoneun kimminsuimnida.', difficulty: 1 },
  { id: 'ks4', phrase: '도와주셔서 감사합니다.', translation: '感谢您的帮助。', pronunciation: 'dowajusyeoseo gamsahamnida.', difficulty: 3 },
  { id: 'ks5', phrase: '죄송합니다, 늦었습니다.', translation: '对不起，我迟到了。', pronunciation: 'joesonghamnida, neujeotseumnida.', difficulty: 3 },
];

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'a1', title: '初学者', description: '完成第一个学习模块', icon: '🌱', category: 'progress', requirement: { type: 'modules_completed', value: 1 }, xpReward: 50 },
  { id: 'a2', title: '坚持不懈', description: '连续学习3天', icon: '🔥', category: 'streak', requirement: { type: 'streak', value: 3 }, xpReward: 100 },
  { id: 'a3', title: '学习达人', description: '连续学习7天', icon: '⚡', category: 'streak', requirement: { type: 'streak', value: 7 }, xpReward: 200 },
  { id: 'a4', title: '坚持一个月', description: '连续学习30天', icon: '👑', category: 'streak', requirement: { type: 'streak', value: 30 }, xpReward: 1000 },
  { id: 'a5', title: '单词达人', description: '完成20个单词模块', icon: '📚', category: 'skill', requirement: { type: 'modules_completed', value: 20 }, xpReward: 300 },
  { id: 'a6', title: '课程征服者', description: '完成第一门课程', icon: '🏆', category: 'progress', requirement: { type: 'courses_completed', value: 1 }, xpReward: 500 },
  { id: 'a7', title: '多语言学者', description: '开始学习第二门语言', icon: '🌍', category: 'progress', requirement: { type: 'modules_completed', value: 50 }, xpReward: 400 },
  { id: 'a8', title: '社区新星', description: '发布第一篇帖子', icon: '💬', category: 'social', requirement: { type: 'posts', value: 1 }, xpReward: 30 },
  { id: 'a9', title: '经验大师', description: '累计获得1000 XP', icon: '⭐', category: 'progress', requirement: { type: 'xp', value: 1000 }, xpReward: 200 },
  { id: 'a10', title: '精准学习者', description: '答题准确率达到90%', icon: '🎯', category: 'skill', requirement: { type: 'accuracy', value: 90 }, xpReward: 300 },
];

export const SAMPLE_POSTS: CommunityPost[] = [
  {
    id: 'p1',
    authorId: 'u1',
    authorName: '小明同学',
    authorAvatar: '👨‍🎓',
    title: '分享我的日语学习心得 - 坚持一年终于过了N2！',
    content: '大家好！从去年开始学习日语，到现在正好一年。分享一下我的学习方法：1. 每天坚持背30个单词；2. 周末看日剧练习听力；3. 每周写一篇日语日记。最重要的是坚持！大家有什么问题欢迎评论交流～',
    language: 'ja',
    tags: ['日语', '学习经验', 'JLPT'],
    likes: 128,
    comments: 32,
    createdAt: '2024-01-15T10:30:00Z',
  },
  {
    id: 'p2',
    authorId: 'u2',
    authorName: '英语老师Linda',
    authorAvatar: '👩‍🏫',
    title: '英语发音技巧：如何掌握th音？',
    content: '很多中国学生发不好英语的th音，今天分享几个小技巧：1. 把舌尖轻轻放在上下齿之间；2. 发清辅音/θ/时送气（think）；3. 发浊辅音/ð/时声带振动（this）。可以对着镜子练习，慢慢来一定能掌握！',
    language: 'en',
    tags: ['英语', '发音', '学习技巧'],
    likes: 89,
    comments: 24,
    createdAt: '2024-01-14T15:20:00Z',
  },
  {
    id: 'p3',
    authorId: 'u3',
    authorName: 'K-pop迷',
    authorAvatar: '🎵',
    title: '想学韩语但不知道从哪开始？看这篇就够了！',
    content: '因为喜欢BTS开始学韩语，分享我的入门路线：第一步先学完40个字母（大概2-3周）；第二步学习基本句型和礼貌体；第三步用韩剧和K-pop歌词辅助学习。推荐综艺《新西游记》，超级搞笑又能学日常用语！',
    language: 'ko',
    tags: ['韩语', 'K-pop', '入门指南'],
    likes: 256,
    comments: 67,
    createdAt: '2024-01-13T09:15:00Z',
  },
  {
    id: 'p4',
    authorId: 'u4',
    authorName: '多语言学习者',
    authorAvatar: '🌏',
    title: '同时学多门语言是种什么体验？',
    content: '目前同时在学英语、日语、韩语三门语言，分享一下感受：优点是语言之间有帮助，比如汉字词在日韩中都有相似的；缺点是容易混淆语法。建议至少一门达到中级后再开始下一门，不要同时从零开始学多门～',
    language: 'en',
    tags: ['多语言', '学习方法', '经验分享'],
    likes: 178,
    comments: 45,
    createdAt: '2024-01-12T14:45:00Z',
  },
];
