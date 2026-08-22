import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  User,
  RegisterData,
  LoginData,
  Language,
  LanguageLevel,
  CourseProgress,
  LessonProgress,
  DailyStats,
} from '../types';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  register: (data: RegisterData) => Promise<boolean>;
  login: (data: LoginData) => Promise<boolean>;
  logout: () => void;
  updateUser: (updates: Partial<User>) => void;
  setCurrentLanguage: (lang: Language) => void;
  addXP: (amount: number) => void;
  addAchievement: (achievementId: string) => void;
  updateStreak: () => void;
}

const calculateLevel = (xp: number): number => {
  return Math.floor(xp / 500) + 1;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      register: async (data) => {
        set({ isLoading: true, error: null });
        await new Promise((r) => setTimeout(r, 800));

        const existingUsers = JSON.parse(localStorage.getItem('lingo_users') || '[]');
        if (existingUsers.find((u: { email: string }) => u.email === data.email)) {
          set({ isLoading: false, error: '该邮箱已被注册' });
          return false;
        }

        const newUser: User = {
          id: `u_${Date.now()}`,
          username: data.username,
          email: data.email,
          avatar: ['👨‍🎓', '👩‍🎓', '🧑‍💼', '👨‍💻', '👩‍💻'][Math.floor(Math.random() * 5)],
          role: 'student',
          nativeLanguage: data.nativeLanguage,
          learningLanguages: [],
          currentLanguage: 'en',
          currentLevel: { en: 'beginner', ja: 'beginner', ko: 'beginner' },
          xp: 0,
          level: 1,
          streak: 0,
          lastActiveDate: new Date().toISOString().split('T')[0],
          createdAt: new Date().toISOString(),
          achievements: [],
          dailyGoal: 3,
        };

        existingUsers.push({ ...newUser, password: data.password });
        localStorage.setItem('lingo_users', JSON.stringify(existingUsers));

        set({ user: newUser, isAuthenticated: true, isLoading: false });
        return true;
      },

      login: async (data) => {
        set({ isLoading: true, error: null });
        await new Promise((r) => setTimeout(r, 600));

        const existingUsers = JSON.parse(localStorage.getItem('lingo_users') || '[]');
        const found = existingUsers.find(
          (u: { email: string; password: string }) =>
            u.email === data.email && u.password === data.password
        );

        if (!found) {
          set({ isLoading: false, error: '邮箱或密码错误' });
          return false;
        }

        const { password, ...userWithoutPassword } = found;
        const user = userWithoutPassword as User;

        set({ user, isAuthenticated: true, isLoading: false });
        get().updateStreak();
        return true;
      },

      logout: () => {
        set({ user: null, isAuthenticated: false });
      },

      updateUser: (updates) => {
        const { user } = get();
        if (!user) return;
        const updated = { ...user, ...updates };
        const existingUsers = JSON.parse(localStorage.getItem('lingo_users') || '[]');
        const idx = existingUsers.findIndex((u: { id: string }) => u.id === user.id);
        if (idx >= 0) {
          const storedPw = existingUsers[idx].password;
          existingUsers[idx] = { ...updated, password: storedPw };
          localStorage.setItem('lingo_users', JSON.stringify(existingUsers));
        }
        set({ user: updated });
      },

      setCurrentLanguage: (lang) => {
        get().updateUser({ currentLanguage: lang });
        const { user } = get();
        if (user && !user.learningLanguages.includes(lang)) {
          get().updateUser({
            learningLanguages: [...user.learningLanguages, lang],
          });
        }
      },

      addXP: (amount) => {
        const { user } = get();
        if (!user) return;
        const newXP = user.xp + amount;
        const newLevel = calculateLevel(newXP);
        get().updateUser({ xp: newXP, level: newLevel });
      },

      addAchievement: (achievementId) => {
        const { user } = get();
        if (!user || user.achievements.includes(achievementId)) return;
        get().updateUser({
          achievements: [...user.achievements, achievementId],
        });
      },

      updateStreak: () => {
        const { user } = get();
        if (!user) return;

        const today = new Date().toISOString().split('T')[0];
        const lastActive = new Date(user.lastActiveDate);
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split('T')[0];

        if (user.lastActiveDate === today) return;

        let newStreak = user.streak;
        if (user.lastActiveDate === yesterdayStr) {
          newStreak += 1;
        } else if (user.lastActiveDate !== today) {
          newStreak = 1;
        }

        get().updateUser({ streak: newStreak, lastActiveDate: today });
      },
    }),
    {
      name: 'lingo_auth',
    }
  )
);

interface ProgressState {
  courseProgress: Record<string, CourseProgress>;
  lessonProgress: Record<string, LessonProgress>;
  dailyStats: DailyStats[];
  totalQuestions: number;
  correctAnswers: number;

  startCourse: (courseId: string) => void;
  completeLesson: (courseId: string, lessonId: string, score: number) => void;
  completeModule: (
    courseId: string,
    lessonId: string,
    moduleId: string,
    correct: number,
    total: number,
    timeSpent: number
  ) => void;
  getCourseProgress: (courseId: string) => number;
  getLessonProgress: (lessonId: string) => number;
  getOverallAccuracy: () => number;
  getWeeklyStats: () => DailyStats[];
}

export const useProgressStore = create<ProgressState>()(
  persist(
    (set, get) => ({
      courseProgress: {},
      lessonProgress: {},
      dailyStats: [],
      totalQuestions: 0,
      correctAnswers: 0,

      startCourse: (courseId) => {
        const { courseProgress } = get();
        if (courseProgress[courseId]) return;
        set({
          courseProgress: {
            ...courseProgress,
            [courseId]: {
              courseId,
              completedLessons: [],
              progress: 0,
              startedAt: new Date().toISOString(),
            },
          },
        });
      },

      completeLesson: (courseId, lessonId, score) => {
        const { courseProgress, lessonProgress } = get();
        const cp = courseProgress[courseId] || {
          courseId,
          completedLessons: [],
          progress: 0,
          startedAt: new Date().toISOString(),
        };

        if (!cp.completedLessons.includes(lessonId)) {
          cp.completedLessons.push(lessonId);
        }

        set({
          courseProgress: {
            ...courseProgress,
            [courseId]: cp,
          },
          lessonProgress: {
            ...lessonProgress,
            [lessonId]: {
              ...lessonProgress[lessonId],
              lessonId,
              courseId,
              completedModules: lessonProgress[lessonId]?.completedModules || [],
              score: Math.max(lessonProgress[lessonId]?.score || 0, score),
              timeSpent: lessonProgress[lessonId]?.timeSpent || 0,
              completedAt: new Date().toISOString(),
            },
          },
        });
      },

      completeModule: (courseId, lessonId, moduleId, correct, total, timeSpent) => {
        const { lessonProgress, totalQuestions, correctAnswers, dailyStats } = get();
        const today = new Date().toISOString().split('T')[0];

        const lp = lessonProgress[lessonId] || {
          lessonId,
          courseId,
          completedModules: [],
          score: 0,
          timeSpent: 0,
        };

        if (!lp.completedModules.includes(moduleId)) {
          lp.completedModules.push(moduleId);
        }
        lp.timeSpent += timeSpent;

        const todayStats = dailyStats.find((s) => s.date === today) || {
          date: today,
          xpEarned: 0,
          modulesCompleted: 0,
          minutesStudied: 0,
          accuracy: 0,
        };

        const newTotalQuestions = totalQuestions + total;
        const newCorrectAnswers = correctAnswers + correct;

        todayStats.modulesCompleted += 1;
        todayStats.minutesStudied += Math.ceil(timeSpent / 60);
        todayStats.xpEarned += Math.floor((correct / Math.max(total, 1)) * 20) + 5;

        const otherStats = dailyStats.filter((s) => s.date !== today);

        set({
          lessonProgress: {
            ...lessonProgress,
            [lessonId]: lp,
          },
          totalQuestions: newTotalQuestions,
          correctAnswers: newCorrectAnswers,
          dailyStats: [...otherStats, todayStats],
        });

        return todayStats.xpEarned;
      },

      getCourseProgress: (courseId) => {
        const { courseProgress } = get();
        return courseProgress[courseId]?.progress || 0;
      },

      getLessonProgress: (lessonId) => {
        const { lessonProgress } = get();
        return lessonProgress[lessonId]?.completedModules.length || 0;
      },

      getOverallAccuracy: () => {
        const { totalQuestions, correctAnswers } = get();
        if (totalQuestions === 0) return 0;
        return Math.round((correctAnswers / totalQuestions) * 100);
      },

      getWeeklyStats: () => {
        const { dailyStats } = get();
        const week: DailyStats[] = [];
        for (let i = 6; i >= 0; i--) {
          const date = new Date();
          date.setDate(date.getDate() - i);
          const dateStr = date.toISOString().split('T')[0];
          const found = dailyStats.find((s) => s.date === dateStr);
          week.push(
            found || {
              date: dateStr,
              xpEarned: 0,
              modulesCompleted: 0,
              minutesStudied: 0,
              accuracy: 0,
            }
          );
        }
        return week;
      },
    }),
    {
      name: 'lingo_progress',
    }
  )
);
