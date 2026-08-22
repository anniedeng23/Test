import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock, User, Globe, Eye, EyeOff, Sparkles } from 'lucide-react';
import { useAuthStore } from '../store';
import { Language, LANGUAGE_FLAGS, LANGUAGE_NAMES } from '../types';
import clsx from 'clsx';

export const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isLoading, error, isAuthenticated } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ email: '', password: '' });

  useEffect(() => {
    if (isAuthenticated) {
      const from = (location.state as any)?.from || '/dashboard';
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, location]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await login(form);
    if (success) {
      navigate('/dashboard', { replace: true });
    }
  };

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-primary-50 via-white to-secondary-50">
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary-500 via-primary-600 to-primary-800 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 w-72 h-72 bg-white rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-secondary-400 rounded-full blur-3xl" />
        </div>
        <div className="relative z-10 w-full flex flex-col justify-center p-16 text-white">
          <div className="flex items-center gap-3 mb-12">
            <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center text-2xl font-bold border border-white/30">
              L
            </div>
            <div>
              <h1 className="text-3xl font-bold">LingoLearn</h1>
              <p className="text-white/70">沉浸式多语种学习平台</p>
            </div>
          </div>
          <h2 className="text-5xl font-bold mb-6 leading-tight">
            开启你的
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-secondary-300 to-secondary-500">
              语言学习之旅
            </span>
          </h2>
          <p className="text-xl text-white/80 mb-12 max-w-md">
            专业分级课程体系，互动式学习体验，让英语、日语、韩语学习不再枯燥。
          </p>
          <div className="grid grid-cols-3 gap-6 max-w-md">
            {(['en', 'ja', 'ko'] as Language[]).map((lang) => (
              <div
                key={lang}
                className="bg-white/10 backdrop-blur border border-white/20 rounded-2xl p-4 text-center"
              >
                <div className="text-4xl mb-2">{LANGUAGE_FLAGS[lang]}</div>
                <div className="font-medium">{LANGUAGE_NAMES[lang]}</div>
              </div>
            ))}
          </div>
          <div className="mt-16 flex items-center gap-6 text-white/70">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5" />
              <span>AI 智能推荐</span>
            </div>
            <div className="flex items-center gap-2">
              <Globe className="w-5 h-5" />
              <span>60+ 国家用户</span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md animate-fade-in">
          <div className="lg:hidden text-center mb-10">
            <div className="inline-flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white text-xl font-bold">
                L
              </div>
              <span className="text-2xl font-bold text-gray-900">LingoLearn</span>
            </div>
          </div>
          <h2 className="text-4xl font-bold text-gray-900 mb-2">欢迎回来 👋</h2>
          <p className="text-gray-500 mb-8">登录你的账户继续学习</p>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm animate-fade-in">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">邮箱地址</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="input-field pl-12"
                  placeholder="you@example.com"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">密码</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="input-field pl-12 pr-12"
                  placeholder="请输入密码"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={isLoading} className="btn-primary w-full text-base py-4">
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                '登录'
              )}
            </button>
          </form>

          <div className="mt-6 p-4 bg-primary-50 border border-primary-100 rounded-xl">
            <p className="text-sm text-primary-700 mb-2">🎯 演示账户快速登录：</p>
            <p className="text-xs text-gray-600">
              邮箱：<span className="font-mono bg-white px-2 py-0.5 rounded">demo@lingo.com</span>{' '}
              密码：<span className="font-mono bg-white px-2 py-0.5 rounded">demo123</span>
            </p>
          </div>

          <p className="mt-8 text-center text-gray-600">
            还没有账户？{' '}
            <Link to="/register" className="text-primary-600 hover:text-primary-700 font-semibold">
              立即注册
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
