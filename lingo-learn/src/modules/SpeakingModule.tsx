import { useState, useMemo, useEffect } from 'react';
import {
  ArrowLeft,
  Volume2,
  Mic,
  MicOff,
  ChevronRight,
  Trophy,
  Star,
  Sparkles,
  PlayCircle,
  RefreshCw,
  Award,
} from 'lucide-react';
import { Lesson, SpeakingPhrase } from '../types';
import { useAuthStore, useProgressStore } from '../store';
import { ENGLISH_SPEAKING, JAPANESE_SPEAKING, KOREAN_SPEAKING } from '../data/mockData';
import clsx from 'clsx';

interface Props {
  lesson: Lesson;
  courseId: string;
  onComplete: (moduleId: string, correct: number, total: number, time: number, xp: number) => void;
  onExit: () => void;
}

export const SpeakingModule = ({ lesson, courseId, onComplete, onExit }: Props) => {
  const { user, addXP, addAchievement } = useAuthStore();
  const { completeModule } = useProgressStore();
  const lang = user?.currentLanguage || 'en';
  const moduleId = lesson.modules.find((m) => m.type === 'speaking')?.id || `${lesson.id}-speak`;

  const phraseBank = useMemo(() => {
    if (lang === 'ja') return JAPANESE_SPEAKING;
    if (lang === 'ko') return KOREAN_SPEAKING;
    return ENGLISH_SPEAKING;
  }, [lang]);

  const phrases = useMemo(
    () => [...phraseBank].sort(() => Math.random() - 0.5).slice(0, Math.min(6, phraseBank.length)),
    [phraseBank]
  );

  const [index, setIndex] = useState(0);
  const [scores, setScores] = useState<number[]>(new Array(phrases.length).fill(0));
  const [attempts, setAttempts] = useState<number[]>(new Array(phrases.length).fill(0));
  const [isRecording, setIsRecording] = useState(false);
  const [recordResult, setRecordResult] = useState<number | null>(null);
  const [mode, setMode] = useState<'practice' | 'result'>('practice');
  const [startTime] = useState(Date.now());
  const [earnedXP, setEarnedXP] = useState(0);
  const [showDemo, setShowDemo] = useState(false);

  const current = phrases[index];

  const speak = (text: string, rate = 0.85) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = lang === 'ja' ? 'ja-JP' : lang === 'ko' ? 'ko-KR' : 'en-US';
      utter.rate = rate;
      window.speechSynthesis.speak(utter);
    }
  };

  useEffect(() => {
    if (current && showDemo) {
      speak(current.phrase, 0.8);
    }
  }, [current, showDemo, index]);

  const simulateRecording = () => {
    if (isRecording) return;
    setIsRecording(true);
    setRecordResult(null);
    setTimeout(() => {
      const prevAttempt = attempts[index];
      const baseScore = 50 + Math.floor(Math.random() * 50);
      const score = Math.min(100, baseScore + prevAttempt * 5);
      setIsRecording(false);
      setRecordResult(score);
      const nextAttempts = [...attempts];
      nextAttempts[index] = prevAttempt + 1;
      setAttempts(nextAttempts);
      const nextScores = [...scores];
      nextScores[index] = Math.max(nextScores[index], score);
      setScores(nextScores);
    }, 2500);
  };

  const next = () => {
    setRecordResult(null);
    if (index < phrases.length - 1) {
      setIndex(index + 1);
    } else {
      finalize();
    }
  };

  const finalize = () => {
    const total = scores.length;
    const correct = scores.filter((s) => s >= 60).length;
    const avg = Math.round(scores.reduce((a, b) => a + b, 0) / Math.max(scores.length, 1));
    const time = Math.round((Date.now() - startTime) / 1000);
    completeModule(courseId, lesson.id, moduleId, correct, total, time);
    const baseXP = 10 + correct * 6;
    const bonus = avg >= 85 ? 15 : avg >= 70 ? 5 : 0;
    const totalXP = baseXP + bonus;
    addXP(totalXP);
    setEarnedXP(totalXP);
    if (correct >= 4) addAchievement('a1');
    setMode('result');
    setTimeout(() => onComplete(moduleId, correct, total, time, totalXP), 2500);
  };

  const averageScore = Math.round(scores.reduce((a, b) => a + b, 0) / Math.max(scores.length, 1));
  const passedCount = scores.filter((s) => s >= 60).length;
  const accuracy = phrases.length > 0 ? Math.round((passedCount / phrases.length) * 100) : 0;

  if (mode === 'result') {
    return (
      <div className="min-h-[70vh] flex items-center justify-center animate-fade-in">
        <div className="card max-w-lg w-full text-center p-10 animate-bounce-in">
          <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-pink-400 to-rose-500 flex items-center justify-center shadow-2xl shadow-pink-500/40">
            <Trophy className="w-12 h-12 text-white" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">练习完成！</h2>
          <p className="text-gray-500 mb-8">口语跟读模块 · {lesson.title}</p>
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="p-4 rounded-2xl bg-green-50 border border-green-100">
              <p className="text-3xl font-bold text-green-600">{passedCount}/{phrases.length}</p>
              <p className="text-xs text-gray-500 mt-1">达标数</p>
            </div>
            <div className="p-4 rounded-2xl bg-primary-50 border border-primary-100">
              <p className="text-3xl font-bold text-primary-600">{averageScore}</p>
              <p className="text-xs text-gray-500 mt-1">平均分</p>
            </div>
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-100">
              <div className="flex items-center justify-center gap-1">
                <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
                <p className="text-3xl font-bold text-amber-600">+{earnedXP}</p>
              </div>
              <p className="text-xs text-gray-500 mt-1">获得 XP</p>
            </div>
          </div>
          <div className="flex justify-center gap-1 mb-4">
            {[1, 2, 3, 4, 5].map((n) => (
              <Star
                key={n}
                className={clsx(
                  'w-8 h-8 transition-all',
                  averageScore >= n * 20
                    ? 'text-amber-400 fill-amber-400'
                    : 'text-gray-200'
                )}
              />
            ))}
          </div>
          <p className="text-gray-600">
            {averageScore >= 85
              ? '发音完美！口语非常地道，继续保持！ 🌟'
              : averageScore >= 70
              ? '不错的表现，多加练习会更流利！ 💪'
              : '继续加油，逐句练习提升发音！'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <button onClick={onExit} className="btn-ghost -ml-3">
          <ArrowLeft className="w-5 h-5" />
          <span>退出</span>
        </button>
        <div className="text-center">
          <p className="text-xs text-gray-500">口语跟读 · {index + 1}/{phrases.length}</p>
          <p className="font-bold text-gray-900">跟着标准发音练习</p>
        </div>
        <div className="text-sm font-semibold text-primary-600 flex items-center gap-1">
          <Award className="w-4 h-4" />
          均分 {averageScore || '-'}
        </div>
      </div>

      <div className="progress-bar mb-8">
        <div
          className="h-full bg-gradient-to-r from-pink-400 to-rose-500 rounded-full transition-all duration-500"
          style={{ width: `${((index + 1) / phrases.length) * 100}%` }}
        />
      </div>

      {/* Difficulty indicator */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500">难度</span>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((d) => (
              <div
                key={d}
                className={clsx(
                  'w-2 h-6 rounded-full transition-all',
                  d <= (current?.difficulty || 1)
                    ? 'bg-gradient-to-t from-orange-500 to-amber-400'
                    : 'bg-gray-200'
                )}
              />
            ))}
          </div>
        </div>
        {scores[index] > 0 && (
          <span className="badge bg-green-100 text-green-700">
            历史最高 {scores[index]} 分
          </span>
        )}
      </div>

      {/* Main phrase card */}
      <div className="relative mb-8">
        <div className="rounded-3xl bg-gradient-to-br from-pink-500 via-rose-500 to-pink-600 text-white p-10 shadow-2xl overflow-hidden relative">
          <div className="absolute inset-0 opacity-20">
            <div className="absolute top-0 right-0 w-80 h-80 bg-white rounded-full blur-3xl -translate-y-1/3 translate-x-1/3" />
          </div>
          <div className="relative z-10 text-center">
            {/* Demo button */}
            <button
              onClick={() => {
                setShowDemo(true);
                speak(current.phrase, 0.8);
              }}
              className="mb-6 inline-flex items-center gap-2 px-5 py-3 bg-white/20 backdrop-blur rounded-full hover:bg-white/30 transition-colors border border-white/30"
            >
              <PlayCircle className="w-5 h-5 fill-white" />
              <span className="font-semibold">听标准发音</span>
            </button>

            <h2 className="text-4xl md:text-5xl font-bold mb-4 drop-shadow-lg leading-tight">
              {current.phrase}
            </h2>
            <p className="text-xl text-white/80 font-mono mb-4">{current.pronunciation}</p>
            <div className="inline-block px-6 py-3 bg-white/20 backdrop-blur rounded-2xl border border-white/30">
              <p className="text-lg font-medium text-white">{current.translation}</p>
            </div>
          </div>
        </div>

        {/* Score badge */}
        {recordResult !== null && (
          <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 animate-bounce-in">
            <div
              className={clsx(
                'px-8 py-3 rounded-2xl shadow-2xl font-bold text-xl flex items-center gap-2',
                recordResult >= 85
                  ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white'
                  : recordResult >= 60
                  ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-white'
                  : 'bg-gradient-to-r from-gray-500 to-gray-600 text-white'
              )}
            >
              {recordResult >= 85 && <Sparkles className="w-6 h-6" />}
              得分 {recordResult}
              <span className="text-sm opacity-80 font-medium">
                ({recordResult >= 85 ? '太棒了！' : recordResult >= 60 ? '不错' : '再试一次'})
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Recording area */}
      <div className="card p-8 text-center mb-8">
        <p className="text-sm text-gray-500 mb-6">
          {isRecording
            ? '正在识别中，请大声朗读...'
            : recordResult !== null
            ? recordResult >= 60
              ? '发音不错！可以继续挑战，或进行下一句'
              : '可以再试一次，挑战更高分数'
            : '点击下方麦克风开始录音跟读'}
        </p>

        <div className="flex items-center justify-center gap-6 mb-6">
          {isRecording && (
            <div className="flex items-end gap-1 h-12">
              {[1, 2, 3, 4, 5].map((n) => (
                <div
                  key={n}
                  className="w-2 bg-gradient-to-t from-pink-500 to-rose-400 rounded-full audio-bar"
                />
              ))}
            </div>
          )}
          {!isRecording && (
            <div className="w-12 h-12 flex items-center justify-center text-gray-300">
              <MicOff className="w-6 h-6" />
            </div>
          )}

          <button
            onClick={simulateRecording}
            disabled={isRecording}
            className={clsx(
              'w-24 h-24 rounded-full flex items-center justify-center transition-all shadow-xl',
              isRecording
                ? 'bg-red-500 text-white animate-pulse shadow-red-500/50'
                : 'bg-gradient-to-br from-pink-500 to-rose-600 text-white hover:shadow-pink-500/50 hover:-translate-y-1 hover:scale-105'
            )}
          >
            {isRecording ? (
              <div className="w-8 h-8 bg-white rounded-sm animate-pulse" />
            ) : (
              <Mic className="w-12 h-12" />
            )}
          </button>

          {!isRecording && recordResult !== null && (
            <button
              onClick={() => {
                setRecordResult(null);
                speak(current.phrase, 0.8);
              }}
              className="w-12 h-12 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center transition-colors"
              title="重新听示范"
            >
              <RefreshCw className="w-5 h-5" />
            </button>
          )}
          {!isRecording && recordResult === null && (
            <div className="w-12 h-12" />
          )}
        </div>

        {/* Tips */}
        <div className="p-4 rounded-xl bg-pink-50 border border-pink-100 text-left text-sm text-gray-600 space-y-1">
          <p className="font-semibold text-pink-700 mb-1">🎙️ 跟读技巧：</p>
          <p>• 先点"听标准发音"熟悉语调和节奏</p>
          <p>• 朗读时保持和标准发音相近的语速</p>
          <p>• 不必强求一次满分，多次练习会更好</p>
        </div>
      </div>

      {/* Progress dots */}
      <div className="flex justify-center gap-2 mb-6">
        {phrases.map((_, i) => (
          <div
            key={i}
            className={clsx(
              'w-2.5 h-2.5 rounded-full transition-all',
              i === index
                ? 'bg-primary-500 w-8'
                : scores[i] >= 60
                ? 'bg-green-400'
                : attempts[i] > 0
                ? 'bg-amber-400'
                : 'bg-gray-200'
            )}
          />
        ))}
      </div>

      <button
        onClick={next}
        disabled={recordResult === null && scores[index] === 0}
        className="btn-primary w-full py-4 text-lg"
      >
        {index < phrases.length - 1 ? (
          <>
            下一句
            <ChevronRight className="w-5 h-5" />
          </>
        ) : (
          <>
            完成练习
            <Trophy className="w-5 h-5" />
          </>
        )}
      </button>
    </div>
  );
};
