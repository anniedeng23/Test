import { useState, useMemo, useEffect } from 'react';
import {
  ArrowLeft,
  Play,
  Pause,
  Volume2,
  CheckCircle2,
  XCircle,
  ChevronRight,
  Trophy,
  Star,
  Sparkles,
  Eye,
  EyeOff,
  RotateCcw,
  Headphones,
} from 'lucide-react';
import { Lesson, ListeningExercise } from '../types';
import { useAuthStore, useProgressStore } from '../store';
import { ENGLISH_LISTENING, JAPANESE_LISTENING, KOREAN_LISTENING } from '../data/mockData';
import clsx from 'clsx';

interface Props {
  lesson: Lesson;
  courseId: string;
  onComplete: (moduleId: string, correct: number, total: number, time: number, xp: number) => void;
  onExit: () => void;
}

export const ListeningModule = ({ lesson, courseId, onComplete, onExit }: Props) => {
  const { user, addXP, addAchievement } = useAuthStore();
  const { completeModule } = useProgressStore();
  const lang = user?.currentLanguage || 'en';
  const moduleId = lesson.modules.find((m) => m.type === 'listening')?.id || `${lesson.id}-listen`;

  const exerciseBank = useMemo(() => {
    if (lang === 'ja') return JAPANESE_LISTENING;
    if (lang === 'ko') return KOREAN_LISTENING;
    return ENGLISH_LISTENING;
  }, [lang]);

  const exercises = useMemo(
    () => [...exerciseBank].sort(() => Math.random() - 0.5).slice(0, Math.min(2, exerciseBank.length)),
    [exerciseBank]
  );

  const [exIndex, setExIndex] = useState(0);
  const [qIndex, setQIndex] = useState(0);
  const [showTranscript, setShowTranscript] = useState(false);
  const [showTranslation, setShowTranslation] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playProgress, setPlayProgress] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number | null>>({});
  const [submitted, setSubmitted] = useState<Record<string, boolean>>({});
  const [startTime] = useState(Date.now());
  const [earnedXP, setEarnedXP] = useState(0);
  const [mode, setMode] = useState<'exercise' | 'result'>('exercise');

  const currentEx = exercises[exIndex];
  const questions = useMemo(
    () => exercises.flatMap((e) => e.questions.map((q) => ({ ...q, exId: e.id }))),
    [exercises]
  );
  const totalQ = questions.length;
  const globalQIndex =
    exercises.slice(0, exIndex).reduce((s, e) => s + e.questions.length, 0) + qIndex;
  const currentQ = currentEx?.questions[qIndex];

  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setPlayProgress((p) => {
        if (p >= 100) {
          setIsPlaying(false);
          return 0;
        }
        return p + 1.5;
      });
    }, 50);
    return () => clearInterval(interval);
  }, [isPlaying]);

  const speakText = () => {
    if (!currentEx) return;
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(currentEx.transcript);
      utter.lang = lang === 'ja' ? 'ja-JP' : lang === 'ko' ? 'ko-KR' : 'en-US';
      utter.rate = 0.85;
      window.speechSynthesis.speak(utter);
    }
    setIsPlaying(true);
    setPlayProgress(0);
  };

  const correctCount = questions.filter((q) => {
    const a = answers[q.id];
    return a !== undefined && a === q.correctIndex;
  }).length;

  const finalize = () => {
    const time = Math.round((Date.now() - startTime) / 1000);
    completeModule(courseId, lesson.id, moduleId, correctCount, totalQ, time);
    const baseXP = 15 + correctCount * 5;
    const bonus = correctCount === totalQ ? 15 : correctCount >= totalQ * 0.8 ? 5 : 0;
    const totalXP = baseXP + bonus;
    addXP(totalXP);
    setEarnedXP(totalXP);
    if (correctCount >= 2) addAchievement('a1');
    setMode('result');
    setTimeout(() => onComplete(moduleId, correctCount, totalQ, time, totalXP), 2500);
  };

  const handleAnswer = (optIdx: number) => {
    if (submitted[currentQ.id]) return;
    setAnswers({ ...answers, [currentQ.id]: optIdx });
  };

  const handleSubmitQ = () => {
    if (answers[currentQ.id] === undefined || submitted[currentQ.id]) return;
    setSubmitted({ ...submitted, [currentQ.id]: true });
  };

  const nextQ = () => {
    if (qIndex < currentEx.questions.length - 1) {
      setQIndex(qIndex + 1);
    } else if (exIndex < exercises.length - 1) {
      setExIndex(exIndex + 1);
      setQIndex(0);
      setShowTranscript(false);
      setShowTranslation(false);
    } else {
      finalize();
    }
  };

  const accuracy = totalQ > 0 ? Math.round((correctCount / totalQ) * 100) : 0;

  if (mode === 'result') {
    return (
      <div className="min-h-[70vh] flex items-center justify-center animate-fade-in">
        <div className="card max-w-lg w-full text-center p-10 animate-bounce-in">
          <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center shadow-2xl shadow-emerald-500/40">
            <Trophy className="w-12 h-12 text-white" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">练习完成！</h2>
          <p className="text-gray-500 mb-8">听力训练模块 · {lesson.title}</p>
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="p-4 rounded-2xl bg-green-50 border border-green-100">
              <p className="text-3xl font-bold text-green-600">{correctCount}/{totalQ}</p>
              <p className="text-xs text-gray-500 mt-1">正确数</p>
            </div>
            <div className="p-4 rounded-2xl bg-primary-50 border border-primary-100">
              <p className="text-3xl font-bold text-primary-600">{accuracy}%</p>
              <p className="text-xs text-gray-500 mt-1">准确率</p>
            </div>
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-100">
              <div className="flex items-center justify-center gap-1">
                <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
                <p className="text-3xl font-bold text-amber-600">+{earnedXP}</p>
              </div>
              <p className="text-xs text-gray-500 mt-1">获得 XP</p>
            </div>
          </div>
          <p className="text-gray-600">
            {accuracy === 100
              ? '听力满分！你完全听懂了对话内容！ 🎧✨'
              : accuracy >= 80
              ? '听力非常棒，继续挑战更难的内容吧！ 💪'
              : '多看原文，多听几遍，耳朵会越来越灵敏！'}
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
          <p className="text-xs text-gray-500">听力训练 · {globalQIndex + 1}/{totalQ}</p>
          <p className="font-bold text-gray-900">听完对话后回答问题</p>
        </div>
        <div className="text-sm font-semibold text-primary-600">
          ✓ {correctCount}/{globalQIndex + (submitted[currentQ?.id] ? 1 : 0)}
        </div>
      </div>

      <div className="progress-bar mb-8">
        <div
          className="h-full bg-gradient-to-r from-emerald-400 to-teal-500 rounded-full transition-all duration-500"
          style={{ width: `${((globalQIndex + 1) / totalQ) * 100}%` }}
        />
      </div>

      {/* Audio player card */}
      {currentEx && (
        <div className="card p-6 mb-6 bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-100">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 text-white flex items-center justify-center shadow-lg shadow-emerald-500/30">
              <Headphones className="w-6 h-6" />
            </div>
            <div className="flex-1">
              <p className="text-sm text-gray-500">对话 {exIndex + 1} / {exercises.length}</p>
              <p className="font-semibold text-gray-900">点击播放开始听力训练</p>
            </div>
            <button
              onClick={() => {
                setShowTranscript(false);
                setShowTranslation(false);
                speakText();
              }}
              className="text-xs text-gray-500 hover:text-emerald-600 flex items-center gap-1 px-3 py-1.5 rounded-lg hover:bg-white"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              重听
            </button>
          </div>

          {/* Play controls */}
          <div className="flex items-center gap-4 mb-5">
            <button
              onClick={isPlaying ? () => setIsPlaying(false) : speakText}
              className="w-16 h-16 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-white hover:shadow-xl hover:shadow-emerald-500/40 hover:-translate-y-0.5 transition-all flex items-center justify-center"
            >
              {isPlaying ? <Pause className="w-8 h-8 fill-current" /> : <Play className="w-8 h-8 fill-current ml-1" />}
            </button>
            <div className="flex-1 space-y-2">
              <div className="h-3 bg-white rounded-full overflow-hidden shadow-inner">
                <div
                  className="h-full bg-gradient-to-r from-emerald-400 to-teal-500 transition-all duration-75"
                  style={{ width: `${playProgress}%` }}
                />
              </div>
              <div className="flex justify-between text-xs text-gray-500">
                <span>{Math.floor(playProgress * 0.01 * 60)}s</span>
                <span>~ 60s</span>
              </div>
            </div>
            <button
              onClick={() => {
                speakText();
              }}
              className="w-10 h-10 rounded-full bg-white border border-gray-200 hover:border-emerald-300 text-gray-600 hover:text-emerald-600 flex items-center justify-center transition-colors"
              title="慢速播放"
            >
              <Volume2 className="w-5 h-5" />
            </button>
          </div>

          {/* Transcript */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <button
                onClick={() => setShowTranscript(!showTranscript)}
                className="flex items-center gap-1.5 text-sm text-gray-600 hover:text-emerald-700 font-medium"
              >
                {showTranscript ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                {showTranscript ? '隐藏原文' : '查看原文'}
              </button>
              {showTranscript && (
                <button
                  onClick={() => setShowTranslation(!showTranslation)}
                  className="flex items-center gap-1.5 text-sm text-gray-600 hover:text-emerald-700 font-medium"
                >
                  {showTranslation ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  {showTranslation ? '隐藏翻译' : '查看翻译'}
                </button>
              )}
            </div>
            {showTranscript && (
              <div className="animate-fade-in space-y-2">
                <div className="p-5 bg-white rounded-xl border border-gray-200 font-mono text-sm leading-7 whitespace-pre-line text-gray-800">
                  {currentEx.transcript}
                </div>
                {showTranslation && (
                  <div className="p-5 bg-amber-50 rounded-xl border border-amber-200 text-sm leading-7 whitespace-pre-line text-gray-700">
                    💬 {currentEx.translation}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Question */}
      {currentQ && (
        <>
          <div className="card p-6 mb-5">
            <div className="flex items-center gap-2 mb-4">
              <span className="badge bg-emerald-100 text-emerald-700">
                问题 {qIndex + 1} / {currentEx.questions.length}
              </span>
              {submitted[currentQ.id] && answers[currentQ.id] === currentQ.correctIndex && (
                <span className="badge bg-green-100 text-green-700">回答正确</span>
              )}
              {submitted[currentQ.id] && answers[currentQ.id] !== currentQ.correctIndex && (
                <span className="badge bg-red-100 text-red-700">回答错误</span>
              )}
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-5">{currentQ.question}</h3>

            <div className="space-y-3">
              {currentQ.options.map((opt, idx) => {
                const selected = answers[currentQ.id] === idx;
                const isRight = idx === currentQ.correctIndex;
                const isSubmitted = submitted[currentQ.id];
                return (
                  <button
                    key={idx}
                    onClick={() => handleAnswer(idx)}
                    disabled={isSubmitted}
                    className={clsx(
                      'w-full p-4 rounded-xl border-2 text-left flex items-center gap-4 transition-all',
                      isSubmitted && isRight && 'bg-green-50 border-green-400 shadow-md',
                      isSubmitted && selected && !isRight && 'bg-red-50 border-red-400',
                      !isSubmitted && selected && 'bg-primary-50 border-primary-400 shadow-md',
                      !isSubmitted && !selected && 'bg-white border-gray-200 hover:border-emerald-400 hover:bg-emerald-50'
                    )}
                  >
                    <div
                      className={clsx(
                        'w-9 h-9 rounded-lg flex items-center justify-center font-bold text-sm flex-shrink-0 transition-all',
                        isSubmitted && isRight && 'bg-green-500 text-white',
                        isSubmitted && selected && !isRight && 'bg-red-500 text-white',
                        !isSubmitted && selected && 'bg-primary-500 text-white',
                        !isSubmitted && !selected && 'bg-gray-100 text-gray-600'
                      )}
                    >
                      {isSubmitted && isRight && <CheckCircle2 className="w-5 h-5" />}
                      {isSubmitted && selected && !isRight && <XCircle className="w-5 h-5" />}
                      {!isSubmitted && String.fromCharCode(65 + idx)}
                    </div>
                    <span className="font-medium text-gray-800">{opt}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {!submitted[currentQ.id] ? (
            <button
              onClick={handleSubmitQ}
              disabled={answers[currentQ.id] === undefined}
              className="btn-primary w-full py-4 text-lg"
            >
              确认答案
            </button>
          ) : (
            <button onClick={nextQ} className="btn-primary w-full py-4 text-lg">
              {globalQIndex < totalQ - 1 ? (
                <>
                  下一题
                  <ChevronRight className="w-5 h-5" />
                </>
              ) : (
                <>
                  查看成绩
                  <Trophy className="w-5 h-5" />
                </>
              )}
            </button>
          )}
        </>
      )}

      {/* Tips */}
      <div className="mt-6 p-4 rounded-xl bg-emerald-50 border border-emerald-100 text-sm text-gray-700 space-y-1">
        <p className="font-semibold text-emerald-700 mb-1 flex items-center gap-1">
          <Sparkles className="w-4 h-4" />
          听力训练小贴士
        </p>
        <p>• 先完整听 1-2 遍了解大意，再逐句精听</p>
        <p>• 答题前可以先"查看原文"核对，学习新的表达</p>
        <p>• 影子跟听法：播放时轻声跟读，效果加倍！</p>
      </div>
    </div>
  );
};
