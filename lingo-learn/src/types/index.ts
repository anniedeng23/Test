export type Language = 'en' | 'ja' | 'ko';

export type LanguageLevel = 'beginner' | 'intermediate' | 'advanced' | 'master';

export type UserRole = 'student' | 'teacher' | 'admin';

export type ModuleType = 'vocabulary' | 'grammar' | 'speaking' | 'listening';

export interface User {
  id: string;
  username: string;
  email: string;
  avatar?: string;
  role: UserRole;
  nativeLanguage: Language;
  learningLanguages: Language[];
  currentLanguage: Language;
  currentLevel: Record<Language, LanguageLevel>;
  xp: number;
  level: number;
  streak: number;
  lastActiveDate: string;
  createdAt: string;
  achievements: string[];
  dailyGoal: number;
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
  nativeLanguage: Language;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface Course {
  id: string;
  language: Language;
  level: LanguageLevel;
  title: string;
  description: string;
  icon: string;
  color: string;
  lessons: Lesson[];
  totalLessons: number;
  estimatedHours: number;
  prerequisites?: string[];
}

export interface Lesson {
  id: string;
  courseId: string;
  title: string;
  description: string;
  order: number;
  duration: number;
  modules: Module[];
  isCompleted?: boolean;
  isLocked?: boolean;
}

export interface Module {
  id: string;
  lessonId: string;
  type: ModuleType;
  title: string;
  duration: number;
  isCompleted?: boolean;
  isLocked?: boolean;
}

export interface Word {
  id: string;
  word: string;
  translation: string;
  pronunciation: string;
  partOfSpeech: string;
  example: string;
  exampleTranslation: string;
  image?: string;
}

export interface GrammarPoint {
  id: string;
  title: string;
  explanation: string;
  structure: string;
  examples: { sentence: string; translation: string }[];
  exceptions?: string[];
}

export interface ListeningExercise {
  id: string;
  audioUrl: string;
  transcript: string;
  translation: string;
  questions: ListeningQuestion[];
}

export interface ListeningQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
}

export interface SpeakingPhrase {
  id: string;
  phrase: string;
  translation: string;
  pronunciation: string;
  difficulty: number;
}

export interface LessonProgress {
  lessonId: string;
  courseId: string;
  completedModules: string[];
  score: number;
  timeSpent: number;
  completedAt?: string;
}

export interface CourseProgress {
  courseId: string;
  completedLessons: string[];
  progress: number;
  startedAt: string;
  completedAt?: string;
}

export interface DailyStats {
  date: string;
  xpEarned: number;
  modulesCompleted: number;
  minutesStudied: number;
  accuracy: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: 'streak' | 'progress' | 'skill' | 'social';
  requirement: {
    type: 'streak' | 'modules_completed' | 'courses_completed' | 'xp' | 'accuracy' | 'posts';
    value: number;
  };
  xpReward: number;
}

export interface CommunityPost {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar?: string;
  title: string;
  content: string;
  language: Language;
  tags: string[];
  likes: number;
  comments: number;
  createdAt: string;
  isLiked?: boolean;
}

export interface PostComment {
  id: string;
  postId: string;
  authorId: string;
  authorName: string;
  authorAvatar?: string;
  content: string;
  createdAt: string;
  likes: number;
}

export interface Recommendation {
  id: string;
  type: 'lesson' | 'module' | 'course' | 'review';
  title: string;
  description: string;
  reason: string;
  targetId: string;
  priority: number;
}

export const LANGUAGE_NAMES: Record<Language, string> = {
  en: '英语',
  ja: '日语',
  ko: '韩语',
};

export const LANGUAGE_NATIVE_NAMES: Record<Language, string> = {
  en: 'English',
  ja: '日本語',
  ko: '한국어',
};

export const LANGUAGE_FLAGS: Record<Language, string> = {
  en: '🇺🇸',
  ja: '🇯🇵',
  ko: '🇰🇷',
};

export const LEVEL_NAMES: Record<LanguageLevel, string> = {
  beginner: '入门',
  intermediate: '中级',
  advanced: '高级',
  master: '精通',
};

export const LEVEL_COLORS: Record<LanguageLevel, string> = {
  beginner: 'bg-green-100 text-green-700',
  intermediate: 'bg-blue-100 text-blue-700',
  advanced: 'bg-purple-100 text-purple-700',
  master: 'bg-amber-100 text-amber-700',
};

export const MODULE_TITLES: Record<ModuleType, string> = {
  vocabulary: '单词记忆',
  grammar: '语法练习',
  speaking: '口语跟读',
  listening: '听力训练',
};

export const MODULE_ICONS: Record<ModuleType, string> = {
  vocabulary: 'BookOpen',
  grammar: 'PenTool',
  speaking: 'Mic',
  listening: 'Headphones',
};
