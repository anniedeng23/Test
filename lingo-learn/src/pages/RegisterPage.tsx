import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, Globe, Eye, EyeOff, ArrowLeft, Check } from 'lucide-react';
import { useAuthStore } from '../store';
import { Language, LANGUAGE_FLAGS, LANGUAGE_NAMES } from '../types';
import clsx from 'clsx';

export const RegisterPage = () => {
  const navigate = useNavigate();
  const { register, isLoading, error, isAuthenticated } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    nativeLanguage: 'en' as Language,
  });

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const passwordStrength = (() => {
    const p = form.password;
    let score = 0;
    if (p.length >= 8) score++;
    if (/[A-Z]/.test(p)) score++;
    if (/[0-9]/.test(p)) score++;
    if (/[^A-Za-z0-9]/.test(p)) score++;
    return score;
  })();

  const canProceedStep1 =
    form.username.length >= 2 &&
    form.email.includes('@') &&
    form.password.length >= 6 &&
    form.password === form.confirmPassword;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 1) {
      if (canProceedStep1) setStep(2);
      return;
    }
    const success = await register({
      username: form.username,
      email: form.email,
      password: form.password,
      nativeLanguage: form.nativeLanguage,
    });
    if (success) {
      navigate('/dashboard', { replace: true });
    }
  };

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-primary-50 via-white to-secondary-50">
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-secondary-500 via-secondary-600 to-secondary-800 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-32 right-10 w-80 h-80 bg-white rounded-full blur-3xl" />
          <div className="absolute bottom-10 left-32 w-72 h-72 bg-primary-400 rounded-full blur-3xl" />
        </div>
        <div className="relative z-10 w-full flex flex-col justify-center p-16 text-white">
          <div className="flex items-center gap-3 mb-12">
            <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center text-2xl font-bold border border-white/30">
              L
            </div>
            <div>
              <h1 className="text-3xl font-bold">LingoLearn</h1>
              <p className="text-white/70">开启语言学习的新世界</p>
            </div>
          </div>
          <h2 className="text-5xl font-bold mb-6 leading-tight">
            加入全球
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-300 to-primary-500">
              语言学习社区
            </span>
          </h2>
          <div className="space-y-5 mt-12 max-w-md">
            {[
              { t: '🎓 分级课程体系', d: '从入门到精通，科学进阶' },
              { t: '🎯 互动学习模块', d: '听说读写全面训练' },
              { t: '🏆 成就激励系统', d: '学习路上奖励不断' },
            ].map((f) => (
              <div key={f.t} className="flex items-start gap-4 bg-white/10 backdrop-blur rounded-xl p-4 border border-white/20">
                <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center text-lg flex-shrink-0">
                  {f.t.split(' ')[0]}
                </div>
                <div>
                  <p className="font-semibold">{f.t.slice(2)}</p>
                  <p className="text-sm text-white/70">{f.d}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md animate-fade-in">
          <Link
            to="/login"
            className="inline-flex items-center gap-2 text-gray-500 hover:text-primary-600 mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>返回登录</span>
          </Link>

          <div className="flex items-center gap-3 mb-8">
            {[1, 2].map((s) => (
              <div key={s} className="flex items-center flex-1">
                <div
                  className={clsx(
                    'w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all',
                    step >= s
                      ? 'bg-gradient-to-br from-primary-500 to-primary-600 text-white shadow-lg shadow-primary-500/30'
                      : 'bg-gray-100 text-gray-400'
                  )}
                >
                  {step > s ? <Check className="w-5 h-5" /> : s}
                </div>
                {s < 2 && (
                  <div
                    className={clsx(
                      'flex-1 h-1 rounded mx-2 transition-colors',
                      step > s ? 'bg-primary-500' : 'bg-gray-200'
                    )}
                  />
                )}
              </div>
            ))}
          </div>

          <h2 className="text-4xl font-bold text-gray-900 mb-2">
            {step === 1 ? '创建账户 🚀' : '选择母语 🗣️'}
          </h2>
          <p className="text-gray-500 mb-8">
            {step === 1 ? '只需几步，开始你的语言学习之旅' : '你的母语是什么？帮助我们提供更精准的翻译'}
          </p>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm animate-fade-in">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {step === 1 ? (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">用户名</label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      required
                      value={form.username}
                      onChange={(e) => setForm({ ...form, username: e.target.value })}
                      className="input-field pl-12"
                      placeholder="请输入用户名"
                    />
                  </div>
                </div>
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
                      placeholder="至少6位字符"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                  {form.password && (
                    <div className="mt-2 flex items-center gap-2">
                      {[1, 2, 3, 4].map((i) => (
                        <div
                          key={i}
                          className={clsx(
                            'flex-1 h-1.5 rounded-full transition-colors',
                            passwordStrength >= i
                              ? ['bg-red-400', 'bg-orange-400', 'bg-yellow-400', 'bg-green-400'][i - 1]
                              : 'bg-gray-200'
                          )}
                        />
                      ))}
                      <span className="text-xs text-gray-500">
                        {['弱', '一般', '良好', '强'][Math.max(0, passwordStrength - 1)] || '太简单'}
                      </span>
                    </div>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">确认密码</label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={form.confirmPassword}
                      onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                      className={clsx(
                        'input-field pl-12',
                        form.confirmPassword && form.password !== form.confirmPassword && 'border-red-400 focus:border-red-400 focus:ring-red-100'
                      )}
                      placeholder="再次输入密码"
                    />
                  </div>
                  {form.confirmPassword && form.password !== form.confirmPassword && (
                    <p className="mt-1 text-xs text-red-600">两次输入的密码不一致</p>
                  )}
                </div>
              </>
            ) : (
              <div className="grid grid-cols-1 gap-3">
                {(['en', 'ja', 'ko'] as Language[]).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setForm({ ...form, nativeLanguage: lang })}
                    className={clsx(
                      'p-5 rounded-2xl border-2 text-left flex items-center gap-4 transition-all hover:shadow-md',
                      form.nativeLanguage === lang
                        ? 'border-primary-500 bg-primary-50 shadow-lg shadow-primary-500/20'
                        : 'border-gray-200 bg-white hover:border-gray-300'
                    )}
                  >
                    <span className="text-4xl">{LANGUAGE_FLAGS[lang]}</span>
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900 text-lg">{LANGUAGE_NAMES[lang]}</p>
                      <p className="text-sm text-gray-500">{LANGUAGE_NAMES[lang]} · 作为母语</p>
                    </div>
                    <div
                      className={clsx(
                        'w-6 h-6 rounded-full border-2 flex items-center justify-center',
                        form.nativeLanguage === lang
                          ? 'border-primary-500 bg-primary-500'
                          : 'border-gray-300'
                      )}
                    >
                      {form.nativeLanguage === lang && <Check className="w-4 h-4 text-white" />}
                    </div>
                  </button>
                ))}
              </div>
            )}

            <div className="flex gap-3 pt-2">
              {step === 2 && (
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="btn-secondary flex-1 py-4"
                >
                  上一步
                </button>
              )}
              <button
                type="submit"
                disabled={step === 1 ? !canProceedStep1 || isLoading : isLoading}
                className="btn-primary flex-1 text-base py-4"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : step === 1 ? (
                  '下一步'
                ) : (
                  '完成注册'
                )}
              </button>
            </div>
          </form>

          <p className="mt-8 text-center text-gray-600">
            已有账户？{' '}
            <Link to="/login" className="text-primary-600 hover:text-primary-700 font-semibold">
              立即登录
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
