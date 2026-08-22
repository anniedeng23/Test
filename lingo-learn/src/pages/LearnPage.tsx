import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  BookOpen,
  PenTool,
  Mic,
  Headphones,
  ArrowRight,
  Clock,
  Trophy,
  Sparkles,
  Play,
  GraduationCap,
  ChevronRight,
} from 'lucide-react';
import { useAuthStore } from '../store';
import { COURSES } from '../data/mockData';
import {
  Language,
  LANGUAGE_FLAGS,
  LANGUAGE_NAMES,
  MODULE_TITLES,
  ModuleType,
  Lesson,
} from '../types';
import clsx from 'clsx';
import { VocabularyModule } from '../modules/VocabularyModule';
import { GrammarModule } from '../modules/GrammarModule';
import { SpeakingModule } from '../modules/SpeakingModule';
import { ListeningModule } from '../modules/ListeningModule';

const moduleInfo: Record<
  ModuleType,
  { icon: React.ReactNode; title: string; desc: string; color: string; accent: string }
> = {
  vocabulary: {
    icon: <BookOpen className="w-6 h-6" />,
    title: '单词记忆',
    desc: '通过闪卡、联想记忆法高效掌握核心词汇',
    color: 'from-blue-400 to-blue-600',
    accent: 'bg-blue-50 text-blue-700 border-blue-200',
  },
  grammar: {
    icon: <PenTool className="w-6 h-6" />,
    title: '语法练习',
    desc: '系统讲解语法规则，结合例句和习题巩固',
    color: 'from-purple-400 to-purple-600',
    accent: 'bg-purple-50 text-purple-700 border-purple-200',
  },
  speaking: {
    icon: <Mic className="w-6 h-6" />,
    title: '口语跟读',
    desc: 'AI 发音评分，逐句跟读提升口语流利度',
    color: 'from-pink-400 to-pink-600',
    accent: 'bg-pink-50 text-pink-700 border-pink-200',
  },
  listening: {
    icon: <Headphones className="w-6 h-6" />,
    title: '听力训练',
    desc: '真实场景对话，循序渐进提升听力理解',
    color: 'from-emerald-400 to-emerald-600',
    accent: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
};

export const LearnPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuthStore();
  const lang = user?.currentLanguage || 'en';

  const [activeModule, setActiveModule] = useState<ModuleType | null>(null);
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [activeCourseId, setActiveCourseId] = useState<string | null>(null);

  useEffect(() => {
    const lessonId = searchParams.get('lesson');
    const moduleType = searchParams.get('module') as ModuleType | null;
    if (lessonId) {
      for (const course of COURSES) {
        const lesson = course.lessons.find((l) => l.id === lessonId);
        if (lesson) {
          setActiveLesson(lesson);
          setActiveCourseId(course.id);
          if (moduleType) setActiveModule(moduleType);
          break;
        }
      }
    }
  }, [searchParams]);

  if (activeModule && activeLesson && activeCourseId) {
    const commonProps = {
      lesson: activeLesson,
      courseId: activeCourseId,
      onComplete: (moduleId: string, correct: number, total: number, time: number, xp: number) => {
        setTimeout(() => {
          setActiveModule(null);
        }, 2000);
      },
      onExit: () => {
        setActiveModule(null);
      },
    };

    if (activeModule === 'vocabulary') return <VocabularyModule {...commonProps} />;
    if (activeModule === 'grammar') return <GrammarModule {...commonProps} />;
    if (activeModule === 'speaking') return <SpeakingModule {...commonProps} />;
    if (activeModule === 'listening') return <ListeningModule {...commonProps} />;
  }

  const langCourses = COURSES.filter((c) => c.language === lang);
  const availableLessons = langCourses.flatMap((c) =>
    c.lessons.filter((l) => !l.isLocked).map((l) => ({ ...l, courseId: c.id, courseTitle: c.title, courseIcon: c.icon, courseColor: c.color }))
  );

  const startModule = (lesson: Lesson, courseId: string, mType: ModuleType) => {
    setActiveLesson(lesson);
    setActiveCourseId(courseId);
    setActiveModule(mType);
  };

  return (
    <div className="space-y-8 animate-fade-in max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center gap-3">
            <GraduationCap className="w-9 h-9 text-primary-500" />
            开始学习
          </h1>
          <p className="text-gray-600 flex items-center gap-2">
            当前学习：
            <span className="font-semibold inline-flex items-center gap-1">
              {LANGUAGE_FLAGS[lang as Language]} {LANGUAGE_NAMES[lang as Language]}
            </span>
            · 选择一个模块开始练习
          </p>
        </div>
      </div>

      {/* Four learning modules overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {(Object.keys(moduleInfo) as ModuleType[]).map((type) => {
          const info = moduleInfo[type];
          return (
            <div
              key={type}
              className="card-hover p-6 group relative overflow-hidden"
            >
              <div
                className={clsx(
                  'absolute -top-10 -right-10 w-32 h-32 bg-gradient-to-br rounded-full blur-2xl opacity-20 transition-opacity group-hover:opacity-40',
                  info.color
                )}
              />
              <div className={clsx('w-14 h-14 rounded-2xl bg-gradient-to-br text-white flex items-center justify-center shadow-lg mb-5', info.color)}>
                {info.icon}
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-primary-600 transition-colors">
                {info.title}
              </h3>
              <p className="text-sm text-gray-500 mb-5 line-clamp-3 min-h-[60px]">
                {info.desc}
              </p>
              <div className="pt-3 border-t border-gray-100">
                <p className="text-xs text-gray-400 mb-2">本语言可用练习：</p>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-gray-700">
                    {availableLessons.flatMap((l) => l.modules.filter((m) => m.type === type)).length} 题
                  </span>
                  <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-primary-500 transition-colors" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Available lessons */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-5 flex items-center gap-2">
          <Play className="w-6 h-6 text-primary-500 fill-current" />
          可学习的课程内容
        </h2>

        {availableLessons.length === 0 ? (
          <div className="card p-12 text-center">
            <Sparkles className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-gray-900 mb-2">暂无可解锁的内容</h3>
            <p className="text-gray-500 mb-6">先去课程中心选择并开始一门课程吧！</p>
            <button onClick={() => navigate('/courses')} className="btn-primary">
              浏览课程
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            {availableLessons.map((lesson) => (
              <div key={lesson.id} className="card p-6">
                <div className="flex flex-col md:flex-row md:items-center gap-5">
                  <div
                    className={clsx(
                      'w-16 h-16 rounded-2xl flex items-center justify-center text-3xl bg-gradient-to-br shadow-md flex-shrink-0',
                      lesson.courseColor
                    )}
                  >
                    {lesson.courseIcon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="text-sm text-gray-500">{lesson.courseTitle}</span>
                      <span className="text-gray-300">·</span>
                      <span className="text-sm text-primary-600 font-medium">第{lesson.order}课</span>
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-1">{lesson.title}</h3>
                    <p className="text-sm text-gray-500">{lesson.description}</p>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-500 flex-shrink-0">
                    <Clock className="w-4 h-4" />
                    {lesson.duration} 分钟
                  </div>
                </div>

                {/* Module buttons */}
                <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-3">
                  {lesson.modules.map((m) => {
                    const info = moduleInfo[m.type];
                    return (
                      <button
                        key={m.id}
                        onClick={() => startModule(lesson, lesson.courseId, m.type)}
                        className={clsx(
                          'p-4 rounded-xl border-2 text-left transition-all group hover:-translate-y-0.5 hover:shadow-lg',
                          info.accent
                        )}
                      >
                        <div className="flex items-center gap-3 mb-2">
                          <div
                            className={clsx(
                              'w-9 h-9 rounded-lg bg-gradient-to-br text-white flex items-center justify-center shadow-sm',
                              info.color
                            )}
                          >
                            {info.icon}
                          </div>
                          <div className="text-xs opacity-70">{m.duration} 分钟</div>
                        </div>
                        <div className="font-semibold text-sm mb-0.5">{MODULE_TITLES[m.type]}</div>
                        <div className="text-xs opacity-70 flex items-center gap-1 mt-1">
                          开始练习 <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Tips */}
      <div className="rounded-3xl bg-gradient-to-br from-amber-50 via-yellow-50 to-orange-50 border border-amber-100 p-8 relative overflow-hidden">
        <div className="absolute -top-12 -right-12 w-48 h-48 bg-amber-300/20 rounded-full blur-3xl" />
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center gap-6">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white shadow-xl shadow-amber-500/30 flex-shrink-0">
            <Trophy className="w-8 h-8" />
          </div>
          <div className="flex-1">
            <h3 className="text-xl font-bold text-gray-900 mb-2">💡 学习小贴士</h3>
            <ul className="text-gray-700 space-y-1.5 text-sm">
              <li>• 每天坚持学习 20 分钟，比周末突击更有效</li>
              <li>• 单词记忆模块建议间隔重复，结合例句加深印象</li>
              <li>• 口语练习别怕出错，大声跟读才能提高流利度</li>
              <li>• 完成每日目标可获得额外 XP 奖励哦！</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
