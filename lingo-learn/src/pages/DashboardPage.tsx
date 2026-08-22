import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Flame,
  Clock,
  Target,
  Trophy,
  BookOpen,
  Play,
  ArrowRight,
  TrendingUp,
  Sparkles,
  Star,
  Zap,
} from 'lucide-react';
import { useAuthStore, useProgressStore } from '../store';
import { COURSES } from '../data/mockData';
import { generateRecommendations, xpProgressPercent, calculateCourseProgress } from '../utils';
import { LANGUAGE_FLAGS, LANGUAGE_NAMES, LEVEL_NAMES, LEVEL_COLORS, MODULE_TITLES } from '../types';
import clsx from 'clsx';

export const DashboardPage = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { courseProgress, lessonProgress, getWeeklyStats, getOverallAccuracy } = useProgressStore();

  const recommendations = useMemo(() => generateRecommendations(), [user, courseProgress]);
  const weeklyStats = getWeeklyStats();
  const accuracy = getOverallAccuracy();
  const today = weeklyStats[weeklyStats.length - 1];

  const currentLangCourses = useMemo(
    () => COURSES.filter((c) => c.language === user?.currentLanguage),
    [user?.currentLanguage]
  );

  const totalWeeklyMinutes = weeklyStats.reduce((sum, s) => sum + s.minutesStudied, 0);
  const totalWeeklyModules = weeklyStats.reduce((sum, s) => sum + s.modulesCompleted, 0);
  const totalWeeklyXP = weeklyStats.reduce((sum, s) => sum + s.xpEarned, 0);

  const xpPct = user ? xpProgressPercent(user.xp) : 0;
  const daysLabels = ['一', '二', '三', '四', '五', '六', '日'];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            你好，{user?.username}！{' '}
            {user && user.streak >= 7 ? '🔥' : user && user.streak >= 3 ? '⭐' : '👋'}
          </h1>
          <p className="text-gray-600">
            当前正在学习 <span className="font-semibold text-primary-600 flex items-center inline-flex gap-1">
              <span>{LANGUAGE_FLAGS[user?.currentLanguage || 'en']}</span>
              {LANGUAGE_NAMES[user?.currentLanguage || 'en']}
            </span>
            {' '}· 让我们继续今天的学习吧！
          </p>
        </div>
        <button
          onClick={() => navigate('/learn')}
          className="btn-primary gap-2 self-start lg:self-auto"
        >
          <Play className="w-5 h-5 fill-current" />
          开始今日学习
        </button>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="card bg-gradient-to-br from-orange-50 to-orange-100 border-orange-100">
          <div className="flex items-center justify-between mb-3">
            <div className="w-12 h-12 rounded-xl bg-orange-500 text-white flex items-center justify-center shadow-lg shadow-orange-500/30">
              <Flame className="w-6 h-6 fill-current" />
            </div>
            <span className="text-xs text-orange-700 bg-orange-200/60 px-2 py-1 rounded-full font-medium">
              连续学习
            </span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-4xl font-bold text-gray-900">{user?.streak || 0}</span>
            <span className="text-gray-600">天</span>
          </div>
          <p className="text-sm text-gray-500 mt-1">
            {user && user.streak > 0 ? '继续保持，不要中断！' : '今天开始连续学习的第一天'}
          </p>
        </div>

        <div className="card bg-gradient-to-br from-primary-50 to-primary-100 border-primary-100">
          <div className="flex items-center justify-between mb-3">
            <div className="w-12 h-12 rounded-xl bg-primary-500 text-white flex items-center justify-center shadow-lg shadow-primary-500/30">
              <Star className="w-6 h-6 fill-current" />
            </div>
            <span className="text-xs text-primary-700 bg-primary-200/60 px-2 py-1 rounded-full font-medium">
              等级
            </span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-4xl font-bold text-gray-900">Lv.{user?.level || 1}</span>
          </div>
          <div className="mt-2 space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-gray-500">XP 进度</span>
              <span className="text-primary-600 font-medium">{xpPct}% · {user?.xp || 0} XP</span>
            </div>
            <div className="progress-bar bg-white">
              <div className="progress-fill" style={{ width: `${xpPct}%` }} />
            </div>
          </div>
        </div>

        <div className="card bg-gradient-to-br from-secondary-50 to-secondary-100 border-secondary-100">
          <div className="flex items-center justify-between mb-3">
            <div className="w-12 h-12 rounded-xl bg-secondary-500 text-white flex items-center justify-center shadow-lg shadow-secondary-500/30">
              <Clock className="w-6 h-6" />
            </div>
            <span className="text-xs text-secondary-700 bg-secondary-200/60 px-2 py-1 rounded-full font-medium">
              本周学习
            </span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-4xl font-bold text-gray-900">{totalWeeklyMinutes}</span>
            <span className="text-gray-600">分钟</span>
          </div>
          <p className="text-sm text-gray-500 mt-1">
            完成 <span className="font-semibold text-secondary-600">{totalWeeklyModules}</span> 个学习模块
          </p>
        </div>

        <div className="card bg-gradient-to-br from-green-50 to-green-100 border-green-100">
          <div className="flex items-center justify-between mb-3">
            <div className="w-12 h-12 rounded-xl bg-green-500 text-white flex items-center justify-center shadow-lg shadow-green-500/30">
              <Target className="w-6 h-6" />
            </div>
            <span className="text-xs text-green-700 bg-green-200/60 px-2 py-1 rounded-full font-medium">
              准确率
            </span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-4xl font-bold text-gray-900">{accuracy}</span>
            <span className="text-gray-600">%</span>
          </div>
          <p className="text-sm text-gray-500 mt-1">
            今日获得 <span className="font-semibold text-green-600">+{today?.xpEarned || 0}</span> XP
          </p>
        </div>
      </div>

      {/* Two column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly chart + recommendations */}
        <div className="lg:col-span-2 space-y-6">
          {/* Weekly activity */}
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-primary-500" />
                  本周学习活动
                </h3>
                <p className="text-sm text-gray-500 mt-1">共获得 {totalWeeklyXP} XP · 加油保持！</p>
              </div>
            </div>
            <div className="grid grid-cols-7 gap-3 items-end h-40">
              {weeklyStats.map((stat, idx) => {
                const maxMin = Math.max(...weeklyStats.map((s) => s.minutesStudied), 30);
                const heightPct = (stat.minutesStudied / maxMin) * 100;
                const isToday = idx === 6;
                return (
                  <div key={stat.date} className="flex flex-col items-center gap-2">
                    <div className="w-full flex-1 flex items-end justify-center">
                      <div
                        className={clsx(
                          'w-full max-w-[40px] rounded-t-xl transition-all duration-500 relative group',
                          isToday
                            ? 'bg-gradient-to-t from-primary-500 to-primary-400 shadow-lg shadow-primary-500/30'
                            : heightPct > 0
                            ? 'bg-gradient-to-t from-primary-200 to-primary-100 hover:from-primary-400 hover:to-primary-300'
                            : 'bg-gray-100'
                        )}
                        style={{ height: `${Math.max(heightPct, 4)}%` }}
                      >
                        <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                          {stat.minutesStudied}分钟 · {stat.xpEarned}XP
                        </div>
                      </div>
                    </div>
                    <span className={clsx('text-xs font-medium', isToday ? 'text-primary-600' : 'text-gray-500')}>
                      周{daysLabels[idx]}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Personalized recommendations */}
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-amber-500 fill-amber-500" />
                  为你推荐
                </h3>
                <p className="text-sm text-gray-500 mt-1">基于你的学习进度和习惯智能推荐</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {recommendations.map((rec, idx) => (
                <button
                  key={rec.id}
                  onClick={() => {
                    if (rec.type === 'course') navigate(`/courses`);
                    else if (rec.type === 'module' || rec.type === 'lesson') navigate(`/learn`);
                    else navigate(`/learn`);
                  }}
                  className={clsx(
                    'p-5 rounded-2xl text-left border transition-all hover:-translate-y-0.5 hover:shadow-lg group',
                    idx === 0
                      ? 'bg-gradient-to-br from-primary-50 to-secondary-50 border-primary-200 hover:border-primary-400'
                      : 'bg-white border-gray-100 hover:border-gray-200'
                  )}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div
                      className={clsx(
                        'w-10 h-10 rounded-xl flex items-center justify-center',
                        idx === 0
                          ? 'bg-gradient-to-br from-primary-500 to-secondary-500 text-white shadow-lg shadow-primary-500/30'
                          : 'bg-gray-100 text-gray-600'
                      )}
                    >
                      {rec.type === 'course' && <BookOpen className="w-5 h-5" />}
                      {rec.type === 'module' && <Zap className="w-5 h-5" />}
                      {rec.type === 'lesson' && <Play className="w-5 h-5" />}
                      {rec.type === 'review' && <Sparkles className="w-5 h-5" />}
                    </div>
                    <ArrowRight className="w-5 h-5 text-gray-300 group-hover:text-primary-500 transition-colors" />
                  </div>
                  <h4 className="font-semibold text-gray-900 mb-1">{rec.title}</h4>
                  <p className="text-sm text-gray-500 mb-2">{rec.description}</p>
                  <p className="text-xs text-primary-600 font-medium flex items-center gap-1">
                    {idx === 0 && <Zap className="w-3 h-3 fill-current" />}
                    {rec.reason}
                  </p>
                </button>
              ))}
              {recommendations.length === 0 && (
                <div className="md:col-span-2 p-8 text-center text-gray-500">
                  去课程中心选择一门课程开始学习吧！
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          {/* Today goal */}
          <div className="card bg-gradient-to-br from-amber-50 via-yellow-50 to-orange-50 border-amber-100 overflow-hidden relative">
            <div className="absolute -top-8 -right-8 w-24 h-24 bg-amber-400/20 rounded-full blur-2xl" />
            <div className="relative">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-white flex items-center justify-center shadow-lg shadow-amber-500/30">
                  <Target className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-gray-900">每日目标</h3>
              </div>
              <div className="flex items-baseline gap-1 mb-1">
                <span className="text-3xl font-bold text-gray-900">{today?.modulesCompleted || 0}</span>
                <span className="text-gray-500">/ {user?.dailyGoal || 3} 模块</span>
              </div>
              <div className="progress-bar bg-white/60 mb-3">
                <div
                  className="h-full bg-gradient-to-r from-amber-400 to-orange-500 rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, ((today?.modulesCompleted || 0) / (user?.dailyGoal || 3)) * 100)}%` }}
                />
              </div>
              {today && today.modulesCompleted >= (user?.dailyGoal || 3) ? (
                <p className="text-sm text-amber-700 font-medium flex items-center gap-1">
                  <Trophy className="w-4 h-4" />
                  今日目标已完成！太棒了 🎉
                </p>
              ) : (
                <p className="text-sm text-gray-600">
                  还需完成 <span className="font-semibold text-orange-600">{(user?.dailyGoal || 3) - (today?.modulesCompleted || 0)}</span> 个模块即可达成今日目标
                </p>
              )}
            </div>
          </div>

          {/* Current course progress */}
          <div className="card">
            <div className="flex items-center gap-2 mb-4">
              <BookOpen className="w-5 h-5 text-primary-500" />
              <h3 className="font-bold text-gray-900">当前学习</h3>
            </div>
            <div className="space-y-4">
              {currentLangCourses.slice(0, 3).map((course) => {
                const cp = courseProgress[course.id];
                const progress = cp
                  ? calculateCourseProgress(cp.completedLessons.length, course.totalLessons)
                  : 0;
                return (
                  <div
                    key={course.id}
                    className="p-4 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer"
                    onClick={() => navigate(`/courses/${course.id}`)}
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <div
                        className={clsx(
                          'w-10 h-10 rounded-xl flex items-center justify-center text-xl bg-gradient-to-br',
                          course.color
                        )}
                      >
                        {course.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-gray-900 truncate">{course.title}</p>
                        </div>
                        <span className={clsx('badge text-xs mt-1', LEVEL_COLORS[course.level])}>
                          {LEVEL_NAMES[course.level]}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-xs mb-1 mt-3">
                      <span className="text-gray-500">学习进度</span>
                      <span className="text-primary-600 font-semibold">{progress}%</span>
                    </div>
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: `${progress}%` }} />
                    </div>
                    <div className="flex gap-1 mt-3 flex-wrap">
                      {['vocabulary', 'grammar', 'speaking', 'listening'].map((m) => (
                        <span
                          key={m}
                          className="text-[10px] px-2 py-0.5 rounded-full bg-white text-gray-500 border border-gray-200"
                        >
                          {MODULE_TITLES[m as keyof typeof MODULE_TITLES]}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
