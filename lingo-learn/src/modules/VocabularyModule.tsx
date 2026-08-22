import { useState, useMemo, useEffect } from 'react';
import {
  ArrowLeft,
  Volume2,
  RotateCcw,
  CheckCircle2,
  XCircle,
  ChevronRight,
  Sparkles,
  Star,
  Trophy,
  HelpCircle,
} from 'lucide-react';
import { Lesson, Word } from '../types';
import { useAuthStore, useProgressStore } from '../store';
import { ENGLISH_WORDS, JAPANESE_WORDS, KOREAN_WORDS } from '../data/mockData';
import clsx from 'clsx';

interface Props {
  lesson: Lesson;
  courseId: string;
  onComplete: (moduleId: string, correct: number, total: number, time: number, xp: number) => void;
  onExit: () => void;
}

export const VocabularyModule = ({ lesson, courseId, onComplete, onExit }: Props) => {
  const { user } = useAuthStore();
  const { addXP, addAchievement } = useAuthStore();
  const { completeModule } = useProgressStore();
  const lang = user?.currentLanguage || 'en';
  const moduleId = lesson.modules.find((m) => m.type === 'vocabulary')?.id || `${lesson.id}-vocab`;

  const wordBank = useMemo(() => {
    if (lang === 'ja') return JAPANESE_WORDS;
    if (lang === 'ko') return KOREAN_WORDS;
    return ENGLISH_WORDS;
  }, [lang]);

  const words = useMemo(() => {
    return [...wordBank].sort(() => Math.random() - 0.5).slice(0, Math.min(8, wordBank.length));
  }, [wordBank]);

  const [mode, setMode] = useState<'learn' | 'quiz' | 'result'>('learn');
  const [learnIndex, setLearnIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizOptions, setQuizOptions] = useState<string[]>([]);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [answeredWords, setAnsweredWords] = useState<Set<string>>(new Set());
  const [startTime] = useState(Date.now());
  const [showHint, setShowHint] = useState(false);
  const [earnedXP, setEarnedXP] = useState(0);

  const currentLearnWord = words[learnIndex];
  const currentQuizWord = words[quizIndex];

  useEffect(() => {
    if (mode === 'quiz' && currentQuizWord) {
      generateOptions(currentQuizWord);
    }
  }, [mode, quizIndex, currentQuizWord, words]);

  const generateOptions = (word: Word) => {
    const others = words
      .filter((w) => w.id !== word.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3)
      .map((w) => w.translation);
    const all = [word.translation, ...others].sort(() => Math.random() - 0.5);
    setQuizOptions(all);
    setSelectedAnswer(null);
    setIsCorrect(null);
    setShowHint(false);
  };

  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = lang === 'ja' ? 'ja-JP' : lang === 'ko' ? 'ko-KR' : 'en-US';
      utter.rate = 0.85;
      window.speechSynthesis.speak(utter);
    }
  };

  const handleNextLearn = () => {
    setIsFlipped(false);
    if (learnIndex < words.length - 1) {
      setLearnIndex(learnIndex + 1);
    } else {
      setMode('quiz');
    }
  };

  const handleAnswer = (option: string) => {
    if (selectedAnswer !== null) return;
    setSelectedAnswer(option);
    const correct = option === currentQuizWord.translation;
    setIsCorrect(correct);
    if (correct) setCorrectCount((c) => c + 1);
    setAnsweredWords((s) => new Set(s).add(currentQuizWord.id));
  };

  const handleNextQuiz = () => {
    if (quizIndex < words.length - 1) {
      setQuizIndex(quizIndex + 1);
    } else {
      finalize();
    }
  };

  const finalize = () => {
    const time = Math.round((Date.now() - startTime) / 1000);
    const earnedFromStore = completeModule(
      courseId,
      lesson.id,
      moduleId,
      correctCount,
      words.length,
      time
    ) as unknown as number;
    const xp = earnedFromStore || 20;
    const bonus = correctCount === words.length ? 15 : correctCount >= words.length * 0.8 ? 5 : 0;
    const totalXP = xp + bonus;
    addXP(totalXP);
    setEarnedXP(totalXP);
    if (correctCount === words.length) {
      addAchievement('a1');
    }
    setMode('result');
    setTimeout(() => onComplete(moduleId, correctCount, words.length, time, totalXP), 2500);
  };

  const accuracy = words.length > 0 ? Math.round((correctCount / words.length) * 100) : 0;

  if (mode === 'result') {
    return (
      <div className="min-h-[70vh] flex items-center justify-center animate-fade-in">
        <div className="card max-w-lg w-full text-center p-10 animate-bounce-in">
          <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-2xl shadow-orange-500/40">
            <Trophy className="w-12 h-12 text-white" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">练习完成！</h2>
          <p className="text-gray-500 mb-8">单词记忆模块 · {lesson.title}</p>
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="p-4 rounded-2xl bg-green-50 border border-green-100">
              <p className="text-3xl font-bold text-green-600">{correctCount}/{words.length}</p>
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
          {accuracy === 100 ? (
            <p className="text-green-600 font-semibold flex items-center justify-center gap-2">
              <Sparkles className="w-5 h-5" /> 满分！太棒了，你就是单词大师！
            </p>
          ) : accuracy >= 80 ? (
            <p className="text-primary-600 font-semibold">优秀！再接再厉 💪</p>
          ) : (
            <p className="text-orange-600 font-semibold">继续努力，多复习就能掌握！</p>
          )}
        </div>
      </div>
    );
  }

  if (mode === 'learn') {
    return (
      <div className="max-w-2xl mx-auto animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <button onClick={onExit} className="btn-ghost -ml-3">
            <ArrowLeft className="w-5 h-5" />
            <span>退出</span>
          </button>
          <div className="text-center">
            <p className="text-xs text-gray-500">学习模式 · 单词记忆</p>
            <p className="font-bold text-gray-900">{lesson.title}</p>
          </div>
          <div className="text-sm font-semibold text-primary-600">
            {learnIndex + 1} / {words.length}
          </div>
        </div>

        {/* Progress bar */}
        <div className="progress-bar mb-10">
          <div className="progress-fill" style={{ width: `${((learnIndex + 1) / words.length) * 100}%` }} />
        </div>

        {/* Flashcard */}
        <div
          className={clsx('flip-card h-96 cursor-pointer mb-8', isFlipped && 'flipped')}
          onClick={() => setIsFlipped(!isFlipped)}
        >
          <div className="flip-card-inner">
            {/* Front */}
            <div className="flip-card-front">
              <div className="w-full h-full rounded-3xl bg-gradient-to-br from-blue-400 via-blue-500 to-indigo-600 shadow-2xl flex flex-col items-center justify-center p-8 text-white relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-full opacity-20">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full blur-3xl" />
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    speak(currentLearnWord.word);
                  }}
                  className="absolute top-6 right-6 w-12 h-12 rounded-full bg-white/20 backdrop-blur flex items-center justify-center hover:bg-white/30 transition-colors"
                >
                  <Volume2 className="w-6 h-6" />
                </button>
                <p className="text-5xl md:text-6xl font-bold mb-6 text-center drop-shadow-lg">
                  {currentLearnWord.word}
                </p>
                <p className="text-xl text-white/80 font-mono mb-3">{currentLearnWord.pronunciation}</p>
                <span className="badge bg-white/20 backdrop-blur text-white border-0 mt-2">
                  {currentLearnWord.partOfSpeech}
                </span>
                <div className="absolute bottom-6 text-sm text-white/70 flex items-center gap-2">
                  <RotateCcw className="w-4 h-4" />
                  点击卡片查看释义
                </div>
              </div>
            </div>
            {/* Back */}
            <div className="flip-card-back">
              <div className="w-full h-full rounded-3xl bg-white border-2 border-blue-200 shadow-2xl flex flex-col items-center justify-center p-8 relative">
                <div className="absolute top-6 left-6 text-sm font-semibold text-blue-600 flex items-center gap-2">
                  <BookMarkedIcon /> 释义
                </div>
                <p className="text-5xl font-bold text-gray-900 mb-6 text-center">
                  {currentLearnWord.translation}
                </p>
                <div className="w-full max-w-md space-y-3 bg-blue-50 rounded-2xl p-5">
                  <div>
                    <p className="text-xs text-gray-500 mb-1">例句</p>
                    <p className="font-semibold text-gray-800">"{currentLearnWord.example}"</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">翻译</p>
                    <p className="text-gray-600">{currentLearnWord.exampleTranslation}</p>
                  </div>
                </div>
                <div className="absolute bottom-6 text-sm text-gray-500">
                  再次点击返回正面
                </div>
              </div>
            </div>
          </div>
        </div>

        <button onClick={handleNextLearn} className="btn-primary w-full py-4 text-lg">
          {learnIndex < words.length - 1 ? (
            <>
              下一个单词
              <ChevronRight className="w-5 h-5" />
            </>
          ) : (
            <>
              开始测验
              <Sparkles className="w-5 h-5" />
            </>
          )}
        </button>
      </div>
    );
  }

  // Quiz mode
  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <button onClick={onExit} className="btn-ghost -ml-3">
          <ArrowLeft className="w-5 h-5" />
          <span>退出</span>
        </button>
        <div className="text-center">
          <p className="text-xs text-gray-500">测验模式</p>
          <p className="font-bold text-gray-900">选择正确的释义</p>
        </div>
        <div className="text-sm font-semibold text-primary-600">
          {quizIndex + 1} / {words.length}
        </div>
      </div>

      <div className="progress-bar mb-8">
        <div
          className="h-full bg-gradient-to-r from-green-400 to-green-600 rounded-full transition-all duration-500"
          style={{ width: `${((quizIndex + 1) / words.length) * 100}%` }}
        />
      </div>

      {/* Question */}
      <div className="card p-8 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <span className="badge bg-blue-100 text-blue-700">第 {quizIndex + 1} 题</span>
            <span className="text-sm text-gray-500">
              已答对 {correctCount} 题
            </span>
          </div>
          <button
            onClick={() => setShowHint(!showHint)}
            className="text-sm text-gray-500 hover:text-primary-600 flex items-center gap-1"
          >
            <HelpCircle className="w-4 h-4" />
            {showHint ? '隐藏提示' : '提示'}
          </button>
        </div>

        <div className="text-center py-6">
          <div className="inline-flex items-center gap-3 mb-4">
            <button
              onClick={() => speak(currentQuizWord.word)}
              className="w-12 h-12 rounded-full bg-primary-100 text-primary-600 hover:bg-primary-200 flex items-center justify-center transition-colors"
            >
              <Volume2 className="w-6 h-6" />
            </button>
          </div>
          <h2 className="text-5xl font-bold text-gray-900 mb-3">{currentQuizWord.word}</h2>
          <p className="text-gray-500 font-mono">{currentQuizWord.pronunciation}</p>
          {showHint && (
            <p className="mt-5 p-4 bg-amber-50 rounded-xl text-amber-700 text-sm animate-fade-in">
              💡 提示：词性为 <span className="font-semibold">{currentQuizWord.partOfSpeech}</span>
              ，例句："{currentQuizWord.example}"
            </p>
          )}
        </div>
      </div>

      {/* Options */}
      <div className="space-y-3 mb-8">
        {quizOptions.map((opt, idx) => {
          const isSelected = selectedAnswer === opt;
          const isTrue = opt === currentQuizWord.translation;
          const showResult = selectedAnswer !== null;
          return (
            <button
              key={idx}
              onClick={() => handleAnswer(opt)}
              disabled={showResult}
              className={clsx(
                'w-full p-5 rounded-2xl border-2 text-left flex items-center justify-between transition-all group',
                showResult && isTrue && 'bg-green-50 border-green-400',
                showResult && isSelected && !isTrue && 'bg-red-50 border-red-400',
                !showResult && 'bg-white border-gray-200 hover:border-primary-400 hover:bg-primary-50',
                !showResult && 'hover:-translate-y-0.5 hover:shadow-md'
              )}
            >
              <div className="flex items-center gap-4">
                <div
                  className={clsx(
                    'w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm transition-all',
                    showResult && isTrue && 'bg-green-500 text-white',
                    showResult && isSelected && !isTrue && 'bg-red-500 text-white',
                    !showResult && 'bg-gray-100 text-gray-600 group-hover:bg-primary-500 group-hover:text-white'
                  )}
                >
                  {showResult && isTrue && <CheckCircle2 className="w-6 h-6" />}
                  {showResult && isSelected && !isTrue && <XCircle className="w-6 h-6" />}
                  {!showResult && String.fromCharCode(65 + idx)}
                </div>
                <span className="font-semibold text-gray-800 text-lg">{opt}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Feedback */}
      {selectedAnswer !== null && (
        <div
          className={clsx(
            'rounded-2xl p-5 mb-6 border-2 animate-slide-up',
            isCorrect
              ? 'bg-green-50 border-green-300 text-green-800'
              : 'bg-red-50 border-red-300 text-red-800'
          )}
        >
          {isCorrect ? (
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-7 h-7 text-green-600" />
              <div>
                <p className="font-bold text-lg">回答正确！</p>
                <p className="text-sm opacity-80">
                  "{currentQuizWord.word}" 确实是 "{currentQuizWord.translation}" 的意思
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <XCircle className="w-7 h-7 text-red-600" />
              <div>
                <p className="font-bold text-lg">回答错误</p>
                <p className="text-sm opacity-80">
                  正确答案是：<span className="font-semibold">{currentQuizWord.translation}</span>
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      <button
        onClick={handleNextQuiz}
        disabled={selectedAnswer === null}
        className="btn-primary w-full py-4 text-lg"
      >
        {quizIndex < words.length - 1 ? (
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
    </div>
  );
};

function BookMarkedIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
    </svg>
  );
}
