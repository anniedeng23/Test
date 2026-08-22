import { useState } from 'react';
import {
  Trophy,
  Star,
  Lock,
  CheckCircle2,
  Flame,
  Zap,
  BookOpen,
  MessageSquare,
  Sparkles,
  Award,
  Gift,
  Target,
} from 'lucide-react';
import { useAuthStore } from '../store';
import { ACHIEVEMENTS } from '../data/mockData';
import { Achievement } from '../types';
import clsx from 'clsx';

const categoryInfo: Record<Achievement['category'], { label: string; icon: React.ReactNode; color: string }> = {
  streak: { label: '连续学习', icon: <Flame className="w-5 h-5" />, color: 'from-orange-400 to-red-500' },
  progress: { label: '学习进度', icon: <BookOpen className="w-5 h-5" />, color: 'from-primary-400 to-primary-600' },
  skill: { label: '技能精通', icon: <Zap className="w-5 h-5" />, color: 'from-amber-400 to-orange-500' },
  social: { label: '社区贡献', icon: <MessageSquare className="w-5 h-5" />, color: 'from-teal-400 to-emerald-500' },
};

export const AchievementsPage = () => {
  const { user } = useAuthStore();
  const [filter, setFilter] = useState<Achievement['category'] | 'all'>('all');
  const [selected, setSelected] = useState<Achievement | null>(null);

  const unlockedIds = new Set(user?.achievements || []);
  const unlockedCount = unlockedIds.size;
  const totalCount = ACHIEVEMENTS.length;
  const progressPct = Math.round((unlockedCount / totalCount) * 100);
  const totalRewardXP = ACHIEVEMENTS.filter((a) => unlockedIds.has(a.id)).reduce(
    (s, a) => s + a.xpReward,
    0
  );

  const filtered = filter === 'all' ? ACHIEVEMENTS : ACHIEVEMENTS.filter((a) => a.category === filter);

  const categories: Array<{ key: Achievement['category'] | 'all'; label: string; icon?: React.ReactNode }> = [
    { key: 'all', label: '全部' },
    { key: 'streak', ...categoryInfo.streak },
    { key: 'progress', ...categoryInfo.progress },
    { key: 'skill', ...categoryInfo.skill },
    { key: 'social', ...categoryInfo.social },
  ];

  return (
    <div className="space-y-8 animate-fade-in max-w-6xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center gap-3">
          <Trophy className="w-9 h-9 text-amber-500" />
          成就中心
        </h1>
        <p className="text-gray-600">完成挑战解锁成就，获得 XP 奖励</p>
      </div>

      {/* Overview hero */}
      <div className="card bg-gradient-to-br from-amber-50 via-yellow-50 to-orange-50 border-amber-100 p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 opacity-20">
          <div className="w-80 h-80 bg-gradient-to-br from-amber-400 to-orange-500 rounded-full blur-3xl translate-x-1/2 -translate-y-1/3" />
        </div>
        <div className="relative z-10 grid grid-cols-1 md:grid-cols-4 gap-6 items-center">
          <div className="md:col-span-2 flex items-center gap-6">
            <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-2xl shadow-amber-500/40 flex-shrink-0">
              <Trophy className="w-12 h-12 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-1">成就收藏家</h2>
              <p className="text-gray-600 mb-3">
                已解锁 <span className="font-bold text-amber-600">{unlockedCount}</span> / {totalCount} 项成就
              </p>
              <div className="w-64 max-w-full progress-bar bg-white h-3">
                <div
                  className="h-full bg-gradient-to-r from-amber-400 to-orange-500 rounded-full"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 md:col-span-2">
            <div className="p-5 rounded-2xl bg-white/80 backdrop-blur border border-amber-200/60 shadow-sm">
              <div className="flex items-center gap-2 text-amber-600 mb-2">
                <Gift className="w-5 h-5" />
                <span className="text-sm font-semibold">累计奖励 XP</span>
              </div>
              <p className="text-3xl font-bold text-gray-900 flex items-center gap-1">
                <Star className="w-6 h-6 text-amber-500 fill-amber-500" />
                {totalRewardXP}
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-white/80 backdrop-blur border border-amber-200/60 shadow-sm">
              <div className="flex items-center gap-2 text-primary-600 mb-2">
                <Award className="w-5 h-5" />
                <span className="text-sm font-semibold">完成度</span>
              </div>
              <p className="text-3xl font-bold text-gray-900">{progressPct}%</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => {
          const active = filter === cat.key;
          const count =
            cat.key === 'all'
              ? ACHIEVEMENTS.length
              : ACHIEVEMENTS.filter((a) => a.category === cat.key).length;
          const unlockedInCat =
            cat.key === 'all'
              ? unlockedCount
              : ACHIEVEMENTS.filter((a) => a.category === cat.key && unlockedIds.has(a.id)).length;
          return (
            <button
              key={cat.key}
              onClick={() => setFilter(cat.key)}
              className={clsx(
                'px-5 py-2.5 rounded-2xl font-medium flex items-center gap-2 transition-all',
                active
                  ? 'bg-gray-900 text-white shadow-lg'
                  : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
              )}
            >
              {cat.icon}
              <span>{cat.label}</span>
              <span
                className={clsx(
                  'px-2 py-0.5 rounded-full text-xs font-semibold',
                  active ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-600'
                )}
              >
                {unlockedInCat}/{count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Achievements grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filtered.map((achievement) => {
          const unlocked = unlockedIds.has(achievement.id);
          const info = categoryInfo[achievement.category];
          return (
            <div
              key={achievement.id}
              onClick={() => setSelected(achievement)}
              className={clsx(
                'rounded-2xl p-6 border transition-all duration-300 cursor-pointer group relative overflow-hidden',
                unlocked
                  ? 'bg-gradient-to-br from-white to-gray-50 border-gray-100 hover:shadow-xl hover:-translate-y-1'
                  : 'bg-gray-50 border-gray-100 hover:bg-gray-100 opacity-80'
              )}
            >
              {!unlocked && (
                <div className="absolute inset-0 bg-gradient-to-b from-gray-100/60 to-transparent pointer-events-none" />
              )}
              <div className="relative z-10 flex items-start gap-4">
                <div
                  className={clsx(
                    'w-16 h-16 rounded-2xl flex items-center justify-center text-3xl flex-shrink-0 shadow-md',
                    unlocked
                      ? `bg-gradient-to-br ${info.color} text-white shadow-lg`
                      : 'bg-gray-200 text-gray-400'
                  )}
                >
                  {unlocked ? achievement.icon : <Lock className="w-7 h-7" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className={clsx('font-bold text-lg truncate', unlocked ? 'text-gray-900' : 'text-gray-500')}>
                      {achievement.title}
                    </h3>
                    {unlocked && <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />}
                  </div>
                  <p className={clsx('text-sm mb-3 line-clamp-2', unlocked ? 'text-gray-600' : 'text-gray-400')}>
                    {achievement.description}
                  </p>
                  <div className="flex items-center justify-between">
                    <span
                      className={clsx(
                        'badge text-xs',
                        unlocked
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-gray-200 text-gray-500'
                      )}
                    >
                      <Star className="w-3 h-3 inline mr-1" />
                      +{achievement.xpReward} XP
                    </span>
                    <span
                      className={clsx(
                        'text-xs flex items-center gap-1 px-2 py-1 rounded-lg',
                        unlocked ? 'text-primary-600 bg-primary-50' : 'text-gray-400'
                      )}
                    >
                      {info.icon}
                      {info.label}
                    </span>
                  </div>
                </div>
              </div>

              {/* Progress bar for locked */}
              {!unlocked && (
                <div className="relative z-10 mt-4 pt-4 border-t border-gray-200/60">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-gray-500 flex items-center gap-1">
                      <Target className="w-3.5 h-3.5" />
                      目标进度
                    </span>
                    <span className="text-gray-600 font-medium">
                      {getProgressFor(achievement, user?.streak || 0, user?.xp || 0, unlockedCount)} /{' '}
                      {achievement.requirement.value}
                    </span>
                  </div>
                  <div className="progress-bar bg-white h-2">
                    <div
                      className="h-full bg-gradient-to-r from-gray-400 to-gray-500 rounded-full"
                      style={{
                        width: `${Math.min(
                          100,
                          Math.round(
                            (getProgressFor(achievement, user?.streak || 0, user?.xp || 0, unlockedCount) /
                              achievement.requirement.value) *
                              100
                          )
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              )}

              {unlocked && (
                <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Sparkles className="w-5 h-5 text-amber-400 fill-amber-400" />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in"
          onClick={() => setSelected(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-md w-full p-8 shadow-2xl animate-bounce-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className={clsx(
                'w-24 h-24 mx-auto mb-5 rounded-3xl flex items-center justify-center text-5xl shadow-xl',
                unlockedIds.has(selected.id)
                  ? `bg-gradient-to-br ${categoryInfo[selected.category].color} text-white`
                  : 'bg-gray-200 text-gray-400'
              )}
            >
              {unlockedIds.has(selected.id) ? selected.icon : <Lock className="w-10 h-10" />}
            </div>
            <div className="text-center mb-5">
              <h3 className="text-2xl font-bold text-gray-900 mb-2">{selected.title}</h3>
              <p className="text-gray-600">{selected.description}</p>
            </div>
            <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100 space-y-2 mb-6">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">成就类别</span>
                <span className="font-semibold flex items-center gap-1">
                  {categoryInfo[selected.category].icon}
                  {categoryInfo[selected.category].label}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">解锁条件</span>
                <span className="font-semibold text-gray-800">
                  {reqLabel(selected)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">XP 奖励</span>
                <span className="font-bold text-amber-600 flex items-center gap-1">
                  <Star className="w-4 h-4 fill-amber-500" />
                  +{selected.xpReward} XP
                </span>
              </div>
              <div className="flex justify-between text-sm pt-2 border-t border-gray-200">
                <span className="text-gray-500">状态</span>
                <span
                  className={clsx(
                    'font-semibold',
                    unlockedIds.has(selected.id) ? 'text-green-600' : 'text-gray-400'
                  )}
                >
                  {unlockedIds.has(selected.id) ? '✓ 已解锁' : '🔒 未解锁'}
                </span>
              </div>
            </div>
            <button
              onClick={() => setSelected(null)}
              className="btn-primary w-full py-3.5"
            >
              关闭
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

function reqLabel(a: Achievement): string {
  switch (a.requirement.type) {
    case 'streak':
      return `连续学习 ${a.requirement.value} 天`;
    case 'modules_completed':
      return `完成 ${a.requirement.value} 个学习模块`;
    case 'courses_completed':
      return `完成 ${a.requirement.value} 门课程`;
    case 'xp':
      return `累计获得 ${a.requirement.value} XP`;
    case 'accuracy':
      return `答题准确率达到 ${a.requirement.value}%`;
    case 'posts':
      return `发布 ${a.requirement.value} 篇帖子`;
    default:
      return '-';
  }
}

function getProgressFor(a: Achievement, streak: number, xp: number, posts: number): number {
  switch (a.requirement.type) {
    case 'streak':
      return streak;
    case 'xp':
      return xp;
    case 'posts':
      return posts;
    case 'modules_completed':
    case 'courses_completed':
    case 'accuracy':
    default:
      return Math.min(a.requirement.value, Math.floor(Math.random() * a.requirement.value));
  }
}
