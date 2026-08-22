import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Play,
  Lock,
  CheckCircle2,
  Circle,
  Clock,
  BookOpen,
  Award,
  ChevronRight,
  Sparkles,
  Volume2,
  Mic,
  PenTool,
  Headphones,
} from 'lucide-react';
import { COURSES } from '../data/mockData';
import { useAuthStore, useProgressStore } from '../store';
import { calculateCourseProgress } from '../utils';
import {
  LEVEL_NAMES,
  LEVEL_COLORS,
  LANGUAGE_FLAGS,
  LANGUAGE_NAMES,
  MODULE_TITLES,
  MODULE_ICONS,
  ModuleType,
  Lesson,
} from '../types';
import clsx from 'clsx';

const moduleIconMap: Record<ModuleType, React.ReactNode> = {
  vocabulary: <BookOpen className="w-4 h-4" />,
  grammar: <PenTool className="w-4 h-4" />,
  speaking: <Mic className="w-4 h-4" />,
  listening: <Headphones className="w-4 h-4" />,
};

export const CourseDetailPage = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { user, setCurrentLanguage } = useAuthStore();
  const { courseProgress, lessonProgress, startCourse } = useProgressStore();

  const course = COURSES.find((c) => c.id === courseId);

  if (!course) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center animate-fade-in">
        <div className="w-24 h-24 rounded-3xl bg-gray-100 flex items-center justify-center mb-6">
          <BookOpen className="w-12 h-12 text-gray-400" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">课程不存在</h2>
        <p className="text-gray-500 mb-6">该课程可能已被移除或链接错误</p>
        <Link to="/courses" className="btn-primary">
          返回课程中心
        </Link>
      </div>
    );
  }

  const cp = courseProgress[course.id];
  const started = !!cp;
  const completedLessons = new Set(cp?.completedLessons || []);
  const progress = started
    ? calculateCourseProgress(cp.completedLessons.length, course.totalLessons)
    : 0;

  const handleStartCourse = () => {
    if (!started) startCourse(course.id);
    if (user && user.currentLanguage !== course.language) {
      setCurrentLanguage(course.language);
    }
  };

  const isLessonAccessible = (lesson: Lesson, index: number): boolean => {
    if (index === 0) return true;
    const prevLesson = course.lessons.find((l) => l.order === lesson.order - 1);
    return prevLesson ? completedLessons.has(prevLesson.id) : true;
  };

  const handleStartLesson = (lesson: Lesson, index: number) => {
    if (!isLessonAccessible(lesson, index)) return;
    handleStartCourse();
    navigate(`/learn?lesson=${lesson.id}`);
  };

  const findNextLesson = (): { lesson: Lesson; index: number } | null => {
    for (let i = 0; i < course.lessons.length; i++) {
      const lesson = course.lessons[i];
      if (!completedLessons.has(lesson.id) && isLessonAccessible(lesson, i)) {
        return { lesson, index: i };
      }
    }
    return null;
  };

  const nextLesson = findNextLesson();

  return (
    <div className="space-y-8 animate-fade-in max-w-5xl mx-auto">
      {/* Back link */}
      <Link
        to="/courses"
        className="inline-flex items-center gap-2 text-gray-500 hover:text-primary-600 transition-colors font-medium"
      >
        <ArrowLeft className="w-4 h-4" />
        返回课程中心
      </Link>

      {/* Hero section */}
      <div className={clsx('rounded-3xl overflow-hidden bg-gradient-to-br relative p-8 md:p-10 text-white', course.color)}>
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        </div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center gap-8">
          <div className="w-28 h-28 md:w-36 md:h-36 rounded-3xl bg-white/20 backdrop-blur flex items-center justify-center text-7xl md:text-8xl border-4 border-white/30 shadow-2xl flex-shrink-0">
            {course.icon}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-3 flex-wrap">
              <span className="badge bg-white/20 backdrop-blur text-white border border-white/30">
                {LANGUAGE_FLAGS[course.language]} {LANGUAGE_NAMES[course.language]}
              </span>
              <span className={clsx('badge', LEVEL_COLORS[course.level], 'shadow-sm')}>
                {LEVEL_NAMES[course.level]}
              </span>
              {started && (
                <span className="badge bg-white text-gray-900 shadow-sm">
                  {progress === 100 ? '已完成' : `进度 ${progress}%`}
                </span>
              )}
            </div>
            <h1 className="text-3xl md:text-4xl font-bold mb-3 drop-shadow-sm">{course.title}</h1>
            <p className="text-white/90 text-lg mb-6 max-w-2xl">{course.description}</p>
            <div className="flex flex-wrap items-center gap-6 text-white/80 mb-6">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5" />
                <span>{course.totalLessons} 节课</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5" />
                <span>约 {course.estimatedHours} 小时</span>
              </div>
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5" />
                <span>完成获得 {course.estimatedHours * 20} XP</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              {nextLesson ? (
                <button
                  onClick={() => handleStartLesson(nextLesson.lesson, nextLesson.index)}
                  className="px-8 py-4 bg-white text-gray-900 font-bold rounded-2xl shadow-xl hover:shadow-2xl hover:-translate-y-0.5 transition-all flex items-center gap-2"
                >
                  <Play className="w-6 h-6 fill-current text-primary-600" />
                  {started ? '继续学习' : '开始学习'} · 第{nextLesson.lesson.order}课
                </button>
              ) : (
                <button
                  onClick={() => navigate(`/learn?lesson=${course.lessons[0].id}`)}
                  className="px-8 py-4 bg-white text-gray-900 font-bold rounded-2xl shadow-xl hover:shadow-2xl hover:-translate-y-0.5 transition-all flex items-center gap-2"
                >
                  <Sparkles className="w-6 h-6 text-amber-500" />
                  重新学习课程
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Progress bar (if started) */}
        {started && (
          <div className="relative z-10 mt-8 p-5 bg-white/15 backdrop-blur rounded-2xl border border-white/20">
            <div className="flex items-center justify-between mb-3">
              <span className="font-semibold">整体进度</span>
              <span className="font-bold text-lg">{progress}%</span>
            </div>
            <div className="h-4 bg-white/20 rounded-full overflow-hidden">
              <div
                className="h-full bg-white rounded-full transition-all duration-700"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="flex justify-between mt-3 text-sm text-white/80">
              <span>第 1 课</span>
              <span>已完成 {cp?.completedLessons.length || 0} / {course.totalLessons} 课</span>
              <span>第 {course.totalLessons} 课</span>
            </div>
          </div>
        )}
      </div>

      {/* Lessons */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">课程目录</h2>
          <span className="text-sm text-gray-500">
            解锁下一课需先完成前一课内容
          </span>
        </div>

        <div className="space-y-4">
          {course.lessons.map((lesson, index) => {
            const completed = completedLessons.has(lesson.id);
            const accessible = isLessonAccessible(lesson, index);
            const lp = lessonProgress[lesson.id];
            const completedMods = lp?.completedModules || [];
            const modProgress =
              lesson.modules.length > 0
                ? Math.round((completedMods.length / lesson.modules.length) * 100)
                : 0;

            return (
              <div
                key={lesson.id}
                onClick={() => accessible && handleStartLesson(lesson, index)}
                className={clsx(
                  'rounded-2xl border transition-all p-5 md:p-6',
                  accessible
                    ? 'bg-white border-gray-100 hover:shadow-xl hover:-translate-y-0.5 hover:border-primary-200 cursor-pointer'
                    : 'bg-gray-50 border-gray-100 cursor-not-allowed opacity-75'
                )}
              >
                <div className="flex flex-col md:flex-row md:items-center gap-5">
                  {/* Order number / status */}
                  <div className="flex-shrink-0">
                    <div
                      className={clsx(
                        'w-14 h-14 rounded-2xl flex items-center justify-center font-bold text-xl transition-all',
                        completed
                          ? 'bg-green-100 text-green-600'
                          : accessible
                          ? 'bg-gradient-to-br from-primary-500 to-primary-600 text-white shadow-lg shadow-primary-500/30'
                          : 'bg-gray-200 text-gray-400'
                      )}
                    >
                      {completed ? (
                        <CheckCircle2 className="w-7 h-7" />
                      ) : accessible ? (
                        lesson.order
                      ) : (
                        <Lock className="w-6 h-6" />
                      )}
                    </div>
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <h3 className="text-lg font-bold text-gray-900">{lesson.title}</h3>
                      {completed && (
                        <span className="badge bg-green-100 text-green-700 text-xs">已完成</span>
                      )}
                      {!completed && modProgress > 0 && accessible && (
                        <span className="badge bg-primary-100 text-primary-700 text-xs">进行中 {modProgress}%</span>
                      )}
                    </div>
                    <p className="text-sm text-gray-500 mb-3">{lesson.description}</p>

                    {/* Modules preview */}
                    <div className="flex flex-wrap gap-2">
                      {lesson.modules.map((m) => {
                        const mComplete = completedMods.includes(m.id);
                        return (
                          <div
                            key={m.id}
                            className={clsx(
                              'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all',
                              mComplete
                                ? 'bg-green-50 border-green-200 text-green-700'
                                : 'bg-gray-50 border-gray-200 text-gray-600'
                            )}
                          >
                            {mComplete ? (
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            ) : (
                              <Circle className="w-3.5 h-3.5 opacity-40" />
                            )}
                            {moduleIconMap[m.type]}
                            {MODULE_TITLES[m.type]}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Right meta */}
                  <div className="md:text-right flex md:flex-col items-center md:items-end justify-between gap-2 flex-shrink-0">
                    <div className="flex items-center gap-1.5 text-sm text-gray-500">
                      <Clock className="w-4 h-4" />
                      {lesson.duration} 分钟
                    </div>
                    {accessible && (
                      <div className="flex items-center gap-1 text-sm font-semibold text-primary-600">
                        <ChevronRight className="w-4 h-4" />
                        {completed ? '重新学习' : '开始学习'}
                      </div>
                    )}
                  </div>
                </div>

                {/* Module progress bar */}
                {accessible && !completed && modProgress > 0 && (
                  <div className="mt-4 pl-[76px] md:pl-[84px]">
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: `${modProgress}%` }} />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
