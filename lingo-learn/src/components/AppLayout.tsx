import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Home,
  BookOpen,
  GraduationCap,
  BarChart3,
  MessageSquare,
  Trophy,
  LogOut,
  Flame,
  Star,
  Globe,
  ChevronDown,
} from 'lucide-react';
import { useState } from 'react';
import { useAuthStore } from '../store';
import { LANGUAGE_FLAGS, LANGUAGE_NAMES, Language } from '../types';
import { xpProgressPercent } from '../utils';
import clsx from 'clsx';

const navItems = [
  { to: '/dashboard', icon: Home, label: '首页' },
  { to: '/courses', icon: BookOpen, label: '课程中心' },
  { to: '/learn', icon: GraduationCap, label: '开始学习' },
  { to: '/progress', icon: BarChart3, label: '学习进度' },
  { to: '/community', icon: MessageSquare, label: '社区交流' },
  { to: '/achievements', icon: Trophy, label: '成就中心' },
];

export const AppLayout = () => {
  const navigate = useNavigate();
  const { user, logout, setCurrentLanguage } = useAuthStore();
  const [langDropdown, setLangDropdown] = useState(false);

  const xpPct = user ? xpProgressPercent(user.xp) : 0;

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const switchLanguage = (lang: Language) => {
    setCurrentLanguage(lang);
    setLangDropdown(false);
  };

  if (!user) {
    return <Outlet />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-primary-50 flex">
      {/* Sidebar */}
      <aside className="w-64 min-h-screen bg-white border-r border-gray-100 flex flex-col sticky top-0 h-screen">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white text-xl font-bold shadow-lg shadow-primary-500/30">
              L
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">LingoLearn</h1>
              <p className="text-xs text-gray-500">多语种学习平台</p>
            </div>
          </div>
        </div>

        {/* Language selector */}
        <div className="px-4 py-4">
          <div className="relative">
            <button
              onClick={() => setLangDropdown(!langDropdown)}
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-gradient-to-r from-primary-50 to-secondary-50 border border-primary-100 hover:border-primary-200 transition-all"
            >
              <div className="flex items-center gap-2">
                <span className="text-2xl">{LANGUAGE_FLAGS[user.currentLanguage]}</span>
                <div className="text-left">
                  <p className="text-sm font-semibold text-gray-900">
                    {LANGUAGE_NAMES[user.currentLanguage]}
                  </p>
                  <p className="text-xs text-gray-500">
                    学习中 · {LANGUAGE_NAMES[user.nativeLanguage]} 母语
                  </p>
                </div>
              </div>
              <ChevronDown className={clsx('w-4 h-4 text-gray-500 transition-transform', langDropdown && 'rotate-180')} />
            </button>
            {langDropdown && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl border border-gray-100 shadow-lg z-20 overflow-hidden animate-slide-up">
                {(['en', 'ja', 'ko'] as Language[]).map((lang) => (
                  <button
                    key={lang}
                    onClick={() => switchLanguage(lang)}
                    className={clsx(
                      'w-full flex items-center gap-3 px-4 py-3 hover:bg-primary-50 transition-colors text-left',
                      user.currentLanguage === lang && 'bg-primary-50 text-primary-700'
                    )}
                  >
                    <span className="text-xl">{LANGUAGE_FLAGS[lang]}</span>
                    <div>
                      <p className="text-sm font-medium">{LANGUAGE_NAMES[lang]}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-2 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                clsx('nav-link', isActive && 'nav-link-active')
              }
            >
              <item.icon className="w-5 h-5" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* User profile */}
        <div className="p-4 border-t border-gray-100">
          <div className="card p-4 mb-3">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-2xl">
                {user.avatar}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-900 truncate">{user.username}</p>
                <div className="flex items-center gap-1 text-xs text-gray-500">
                  <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                  <span>Level {user.level}</span>
                </div>
              </div>
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-gray-500">
                <span>XP 进度</span>
                <span className="text-primary-600 font-medium">{xpPct}%</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${xpPct}%` }} />
              </div>
              <div className="flex items-center justify-between mt-2">
                <div className="flex items-center gap-1">
                  <Flame className="w-4 h-4 text-orange-500 fill-orange-500" />
                  <span className="text-xs font-semibold text-orange-600">
                    {user.streak}天
                  </span>
                </div>
                <span className="text-xs text-gray-500">
                  <span className="font-semibold text-primary-600">{user.xp}</span> XP
                </span>
              </div>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-500 hover:bg-red-50 hover:text-red-600 transition-all font-medium"
          >
            <LogOut className="w-5 h-5" />
            <span>退出登录</span>
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 flex flex-col min-w-0">
        <div className="flex-1 p-8 overflow-x-hidden">
          <Outlet />
        </div>
      </main>
    </div>
  );
};
