import { useMemo } from 'react';
import {
  BarChart3,
  TrendingUp,
  Clock,
  Target,
  BookOpen,
  Flame,
  Star,
  Calendar,
  Award,
  CheckCircle2,
  Brain,
} from 'lucide-react';
import { useAuthStore, useProgressStore } from '../store';
import { COURSES } from '../data/mockData';
import { calculateCourseProgress, xpProgressPercent } from '../utils';
import { LANGUAGE_FLAGS, LANGUAGE_NAMES, LEVEL_NAMES, LEVEL_COLORS } from '../types';
import clsx from 'clsx';

export const ProgressPage = () => {
  const { user } = useAuthStore();
  const {
    courseProgress,
    lessonProgress,
    getWeeklyStats,
    getOverallAccuracy,
    dailyStats,
  } = useProgressStore();

  const weeklyStats = getWeeklyStats();
  const accuracy = getOverallAccuracy();

  const startedCourses = useMemo(() => {
    return COURSES.filter((c) => courseProgress[c.id]);
  }, [courseProgress]);

  const totalCompletedLessons = Object.values(courseProgress).reduce(
    (s, cp) => s + cp.completedLessons.length,
    0
  );
  const totalCompletedModules = Object.values(lessonProgress).reduce(
    (s, lp) => s + lp.completedModules.length,
    0
  );
  const totalMinutes = weeklyStats.reduce((s, d) => s + d.minutesStudied, 0) +
    Object.values(lessonProgress).reduce((s, lp) => s + Math.round(lp.timeSpent / 60), 0);
  const totalXP = weeklyStats.reduce((s, d) => s + d.xpEarned, 0);
  const totalDaysActive = dailyStats.filter((d) => d.modulesCompleted > 0).length;

  const daysLabels = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
  const maxMin = Math.max(...weeklyStats.map((s) => s.minutesStudied), 60);

  const xpPct = user ? xpProgressPercent(user.xp) : 0;
  const nextLevelXP = (user?.level || 1) * 500;
  const remainingXP = nextLevelXP - (user?.xp || 0) % 500;

  const monthStats = useMemo(() => {
    const map = new Map<string, number>();
    for (const s of dailyStats) {
      const m = s.date.slice(0, 7);
      map.set(m, (map.get(m) || 0) + s.modulesCompleted);
    }
    return map;
  }, [dailyStats]);

  return (
    <div className="space-y-8 animate-fade-in max-w-6xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center gap-3">
          <BarChart3 className="w-9 h-9 text-primary-500" />
          学习进度
        </h1>
        <p className="text-gray-600">查看你的学习数据、成就和成长轨迹</p>
      </div>

      {/* Overview cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="card bg-gradient-to-br from-primary-50 to-primary-100 border-primary-100">
          <div className="flex items-center gap-2 text-primary-600 mb-3">
            <Star className="w-5 h-5" />
            <span className="text-sm font-semibold">总 XP</span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-4xl font-bold text-gray-900">{user?.xp || 0}</span>
            <span className="text-gray-500">xp</span>
          </div>
          <div className="mt-3 space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-gray-500">距离 Lv.{(user?.level || 1) + 1}</span>
              <span className="text-primary-600 font-medium">还需 {remainingXP} XP</span>
            </div>
            <div className="progress-bar bg-white">
              <div className="progress-fill" style={{ width: `${xpPct}%` }} />
            </div>
          </div>
        </div>

        <div className="card bg-gradient-to-br from-orange-50 to-orange-100 border-orange-100">
          <div className="flex items-center gap-2 text-orange-600 mb-3">
            <Flame className="w-5 h-5 fill-current" />
            <span className="text-sm font-semibold">连续学习</span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-4xl font-bold text-gray-900">{user?.streak || 0}</span>
            <span className="text-gray-500">天</span>
          </div>
          <p className="mt-3 text-xs text-orange-700 bg-orange-200/40 px-3 py-1.5 rounded-lg inline-block font-medium">
            活跃天数 {totalDaysActive} 天
          </p>
        </div>

        <div className="card bg-gradient-to-br from-green-50 to-green-100 border-green-100">
          <div className="flex items-center gap-2 text-green-600 mb-3">
            <Target className="w-5 h-5" />
            <span className="text-sm font-semibold">答题准确率</span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-4xl font-bold text-gray-900">{accuracy}</span>
            <span className="text-gray-500">%</span>
          </div>
          <p className="mt-3 text-sm text-gray-600">
            已掌握 <span className="font-bold text-green-600">{totalCompletedModules}</span> 个模块
          </p>
        </div>

        <div className="card bg-gradient-to-br from-secondary-50 to-secondary-100 border-secondary-100">
          <div className="flex items-center gap-2 text-secondary-600 mb-3">
            <Clock className="w-5 h-5" />
            <span className="text-sm font-semibold">累计学习时长</span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-4xl font-bold text-gray-900">{totalMinutes}</span>
            <span className="text-gray-500">分钟</span>
          </div>
          <p className="mt-3 text-sm text-gray-600">
            ≈ <span className="font-bold text-secondary-600">{(totalMinutes / 60).toFixed(1)}</span> 小时
          </p>
        </div>
      </div>

      {/* Two columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly activity */}
        <div className="lg:col-span-2 space-y-6">
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-primary-500" />
                本周学习记录
              </h3>
              <span className="badge bg-primary-100 text-primary-700">
                本周获得 {totalXP} XP
              </span>
            </div>
            <div className="grid grid-cols-7 gap-3 items-end h-52 mb-6">
              {weeklyStats.map((stat, idx) => {
                const heightPct = (stat.minutesStudied / maxMin) * 100;
                const isToday = idx === 6;
                return (
                  <div key={stat.date} className="flex flex-col items-center gap-3 h-full">
                    <div className="flex-1 w-full flex items-end justify-center relative group">
                      <div
                        className={clsx(
                          'w-full max-w-[48px] rounded-2xl transition-all duration-500 relative',
                          isToday
                            ? 'bg-gradient-to-t from-primary-500 to-primary-400 shadow-lg shadow-primary-500/30'
                            : heightPct > 0
                            ? 'bg-gradient-to-t from-primary-200 to-primary-100 hover:from-primary-400 hover:to-primary-300'
                            : 'bg-gray-100'
                        )}
                        style={{ height: `${Math.max(heightPct, 5)}%` }}
                      >
                        <div className="absolute -top-16 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-xs px-3 py-2 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10 shadow-lg min-w-[120px]">
                          <p className="font-semibold">{stat.minutesStudied} 分钟</p>
                          <p className="text-white/70 mt-0.5">+{stat.xpEarned} XP</p>
                          <p className="text-white/70">完成 {stat.modulesCompleted} 模块</p>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-1 text-center">
                      <div className="flex justify-center gap-0.5">
                        {Array.from({ length: Math.min(stat.modulesCompleted, 4) }).map((_, i) => (
                          <CheckCircle2 key={i} className="w-3 h-3 text-green-500" />
                        ))}
                      </div>
                      <span className={clsx('text-xs font-medium', isToday ? 'text-primary-600' : 'text-gray-500')}>
                        {daysLabels[idx]}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="grid grid-cols-3 gap-4 pt-5 border-t border-gray-100">
              <div className="text-center">
                <p className="text-2xl font-bold text-gray-900">{weeklyStats.reduce((s, d) => s + d.modulesCompleted, 0)}</p>
                <p className="text-xs text-gray-500 mt-1">本周模块数</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-gray-900">
                  {weeklyStats.filter((d) => d.modulesCompleted > 0).length}
                </p>
                <p className="text-xs text-gray-500 mt-1">活跃天数</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-gray-900">
                  {Math.round(
                    weeklyStats.reduce((s, d) => s + d.accuracy, 0) / Math.max(weeklyStats.filter((d) => d.modulesCompleted > 0).length, 1)
                  )}%
                </p>
                <p className="text-xs text-gray-500 mt-1">平均准确率</p>
              </div>
            </div>
          </div>

          {/* Course progress */}
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-primary-500" />
                课程进度一览
              </h3>
              <span className="text-sm text-gray-500">
                已学习 {startedCourses.length} / {COURSES.length} 门课程
              </span>
            </div>
            {startedCourses.length === 0 ? (
              <div className="p-10 text-center text-gray-500">
                <Brain className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p>还没有开始的课程，去课程中心挑一门开始吧！</p>
              </div>
            ) : (
              <div className="space-y-5">
                {startedCourses.map((c) => {
                  const cp = courseProgress[c.id];
                  const pct = calculateCourseProgress(cp.completedLessons.length, c.totalLessons);
                  return (
                    <div key={c.id} className="p-5 rounded-2xl bg-gray-50 border border-gray-100">
                      <div className="flex items-center gap-4 mb-4">
                        <div
                          className={clsx(
                            'w-14 h-14 rounded-2xl flex items-center justify-center text-2xl bg-gradient-to-br shadow-md flex-shrink-0',
                            c.color
                          )}
                        >
                          {c.icon}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <h4 className="font-bold text-gray-900">{c.title}</h4>
                            <span className={clsx('badge text-xs', LEVEL_COLORS[c.level])}>
                              {LANGUAGE_FLAGS[c.language]} {LANGUAGE_NAMES[c.language]} · {LEVEL_NAMES[c.level]}
                            </span>
                          </div>
                          <p className="text-xs text-gray-500">
                            已完成 {cp.completedLessons.length} / {c.totalLessons} 课 · 开始于{' '}
                            {new Date(cp.startedAt).toLocaleDateString('zh-CN')}
                          </p>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <p className="text-2xl font-bold text-primary-600">{pct}%</p>
                        </div>
                      </div>
                      <div className="progress-bar bg-white h-2">
                        <div
                          className={clsx('h-full rounded-full transition-all duration-700 bg-gradient-to-r', c.color)}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          {/* Level progress */}
          <div className="card bg-gradient-to-br from-amber-50 via-yellow-50 to-orange-50 border-amber-100 overflow-hidden relative">
            <div className="absolute -top-8 -right-8 w-32 h-32 bg-amber-400/20 rounded-full blur-2xl" />
            <div className="relative">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white shadow-xl shadow-amber-500/40">
                  <Award className="w-7 h-7" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">当前等级</p>
                  <h3 className="text-3xl font-bold text-gray-900">Lv.{user?.level || 1}</h3>
                </div>
              </div>
              <div className="flex items-baseline justify-between mb-2 text-sm">
                <span className="text-gray-600">
                  <span className="font-semibold text-amber-600">{user?.xp || 0}</span> / {nextLevelXP} XP
                </span>
                <span className="text-amber-700 font-semibold">{xpPct}%</span>
              </div>
              <div className="progress-bar bg-white mb-4">
                <div
                  className="h-full bg-gradient-to-r from-amber-400 to-orange-500 rounded-full"
                  style={{ width: `${xpPct}%` }}
                />
              </div>
              <p className="text-sm text-gray-600">
                再学习 <span className="font-bold text-orange-600">{Math.ceil(remainingXP / 20)}</span> 个模块
                即可升级到 <span className="font-bold text-amber-600">Lv.{(user?.level || 1) + 1}</span>
              </p>
            </div>
          </div>

          {/* Learning stats */}
          <div className="card">
            <h3 className="text-lg font-bold text-gray-900 mb-5 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-green-500" />
              学习统计
            </h3>
            <div className="space-y-4">
              {[
                { label: '开始学习课程', value: startedCourses.length, unit: '门', icon: BookOpen, color: 'text-blue-500', bg: 'bg-blue-50' },
                { label: '完成总课数', value: totalCompletedLessons, unit: '节', icon: CheckCircle2, color: 'text-green-500', bg: 'bg-green-50' },
                { label: '掌握学习模块', value: totalCompletedModules, unit: '个', icon: Brain, color: 'text-purple-500', bg: 'bg-purple-50' },
                { label: '学习积累 XP', value: totalXP, unit: 'xp', icon: Star, color: 'text-amber-500', bg: 'bg-amber-50' },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-4">
                  <div className={clsx('w-10 h-10 rounded-xl flex items-center justify-center', item.bg)}>
                    <item.icon className={clsx('w-5 h-5', item.color)} />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs text-gray-500">{item.label}</p>
                    <p className="font-bold text-gray-900 text-lg">
                      {item.value}
                      <span className="text-sm text-gray-500 font-normal ml-1">{item.unit}</span>
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Language breakdown */}
          <div className="card">
            <h3 className="text-lg font-bold text-gray-900 mb-5">多语言进度</h3>
            {(['en', 'ja', 'ko'] as const).map((lang) => {
              const learningCourses = COURSES.filter(
                (c) => c.language === lang && courseProgress[c.id]
              );
              const totalPct =
                learningCourses.length === 0
                  ? 0
                  : Math.round(
                      learningCourses.reduce(
                        (s, c) => s + calculateCourseProgress(courseProgress[c.id].completedLessons.length, c.totalLessons),
                        0
                      ) / learningCourses.length
                    );
              return (
                <div key={lang} className="flex items-center gap-3 py-3 border-b border-gray-100 last:border-0">
                  <span className="text-2xl">{LANGUAGE_FLAGS[lang]}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-semibold text-sm text-gray-800">{LANGUAGE_NAMES[lang]}</span>
                      <span className="text-xs text-gray-500">{totalPct}%</span>
                    </div>
                    <div className="progress-bar h-2">
                      <div className="progress-fill" style={{ width: `${totalPct}%` }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
