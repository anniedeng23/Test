import { Language, Recommendation, CourseProgress, User, Lesson, Course } from '../types';
import { COURSES } from '../data/mockData';
import { useAuthStore, useProgressStore } from '../store';

export const generateRecommendations = (): Recommendation[] => {
  const user = useAuthStore.getState().user;
  const { courseProgress, lessonProgress, dailyStats } = useProgressStore.getState();

  if (!user) return [];

  const recommendations: Recommendation[] = [];
  const currentLang = user.currentLanguage;
  const userLevel = user.currentLevel[currentLang];

  const todayStats = dailyStats.find(
    (s) => s.date === new Date().toISOString().split('T')[0]
  );
  const doneToday = todayStats?.modulesCompleted || 0;
  const needsReview = doneToday >= 1;

  const langCourses = COURSES.filter(
    (c) => c.language === currentLang && c.level === userLevel
  );

  for (const course of langCourses) {
    const cp = courseProgress[course.id];
    const startedCourse = !!cp;

    if (!startedCourse && !course.prerequisites?.length) {
      recommendations.push({
        id: `rec-course-${course.id}`,
        type: 'course',
        title: course.title,
        description: course.description,
        reason: `推荐开始学习这门${course.level === 'beginner' ? '入门' : ''}课程`,
        targetId: course.id,
        priority: 100,
      });
    }

    if (startedCourse) {
      const completedLessonIds = cp?.completedLessons || [];
      for (const lesson of course.lessons) {
        if (completedLessonIds.includes(lesson.id)) continue;
        if (lesson.isLocked && lesson.order > 1) {
          const prevLesson = course.lessons.find((l) => l.order === lesson.order - 1);
          if (prevLesson && !completedLessonIds.includes(prevLesson.id)) continue;
        }

        const lp = lessonProgress[lesson.id];
        const completedModules = lp?.completedModules || [];
        const pendingModules = lesson.modules.filter(
          (m) => !completedModules.includes(m.id)
        );

        if (pendingModules.length > 0) {
          const nextModule = pendingModules[0];
          recommendations.push({
            id: `rec-module-${nextModule.id}`,
            type: 'module',
            title: nextModule.title,
            description: `${lesson.title} - 继续学习`,
            reason: '继续你的学习进度',
            targetId: `${course.id}:${lesson.id}:${nextModule.id}`,
            priority: 90 - lesson.order * 5,
          });
        } else if (!completedLessonIds.includes(lesson.id)) {
          recommendations.push({
            id: `rec-lesson-${lesson.id}`,
            type: 'lesson',
            title: `完成课程：${lesson.title}`,
            description: '完成本课所有模块，获得课程进度奖励',
            reason: '完成本课获得额外 XP',
            targetId: `${course.id}:${lesson.id}`,
            priority: 80,
          });
        }
        break;
      }
    }
  }

  if (needsReview && recommendations.length > 1) {
    recommendations.splice(1, 0, {
      id: 'rec-review-1',
      type: 'review',
      title: '复习时间到！',
      description: '复习之前学过的单词，巩固记忆',
      reason: '基于艾宾浩斯遗忘曲线的智能复习推荐',
      targetId: 'review-vocab',
      priority: 85,
    });
  }

  if (user.streak > 0 && user.streak % 5 === 0) {
    recommendations.push({
      id: `rec-streak-${user.streak}`,
      type: 'lesson',
      title: `保持你的${user.streak}天连续学习！`,
      description: '不要打破连续学习的记录，来完成一个小任务吧',
      reason: `已经连续学习${user.streak}天，加油！`,
      targetId: 'keep-streak',
      priority: 95,
    });
  }

  const otherLangs = (['en', 'ja', 'ko'] as Language[]).filter(
    (l) => l !== currentLang && !user.learningLanguages.includes(l)
  );
  if (otherLangs.length > 0 && user.level >= 3) {
    const suggestLang = otherLangs[0];
    const suggestCourse = COURSES.find(
      (c) => c.language === suggestLang && c.level === 'beginner'
    );
    if (suggestCourse) {
      recommendations.push({
        id: `rec-new-lang-${suggestLang}`,
        type: 'course',
        title: `挑战新语言：${suggestCourse.title}`,
        description: '多语言学习者有更好的认知能力，来试试吧！',
        reason: '你已经达到一定等级，推荐学习新语言',
        targetId: suggestCourse.id,
        priority: 60,
      });
    }
  }

  return recommendations.sort((a, b) => b.priority - a.priority).slice(0, 6);
};

export const getNextLesson = (course: Course, courseProg: CourseProgress | undefined): Lesson | undefined => {
  if (!courseProg) return course.lessons.find((l) => l.order === 1);
  const completed = new Set(courseProg.completedLessons);
  for (const lesson of course.lessons) {
    if (!completed.has(lesson.id)) {
      if (lesson.order === 1) return lesson;
      const prev = course.lessons.find((l) => l.order === lesson.order - 1);
      if (prev && completed.has(prev.id)) return lesson;
    }
  }
  return undefined;
};

export const formatDate = (isoString: string): string => {
  const date = new Date(isoString);
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const formatRelativeTime = (isoString: string): string => {
  const now = new Date();
  const date = new Date(isoString);
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return '刚刚';
  if (minutes < 60) return `${minutes}分钟前`;
  if (hours < 24) return `${hours}小时前`;
  if (days < 7) return `${days}天前`;
  return formatDate(isoString);
};

export const calculateCourseProgress = (
  completedLessons: number,
  totalLessons: number
): number => {
  if (totalLessons === 0) return 0;
  return Math.round((completedLessons / totalLessons) * 100);
};

export const levelToXP = (level: number): number => (level - 1) * 500;
export const xpInCurrentLevel = (xp: number): number => xp % 500;
export const xpProgressPercent = (xp: number): number => Math.round((xpInCurrentLevel(xp) / 500) * 100);
