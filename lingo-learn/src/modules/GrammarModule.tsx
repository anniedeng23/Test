import { useState, useMemo, useEffect } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  ChevronRight,
  Trophy,
  Sparkles,
  Star,
  Lightbulb,
  BookOpen,
  PenTool,
} from 'lucide-react';
import { Lesson, GrammarPoint } from '../types';
import { useAuthStore, useProgressStore } from '../store';
import { ENGLISH_GRAMMAR, JAPANESE_GRAMMAR, KOREAN_GRAMMAR } from '../data/mockData';
import clsx from 'clsx';

interface Props {
  lesson: Lesson;
  courseId: string;
  onComplete: (moduleId: string, correct: number, total: number, time: number, xp: number) => void;
  onExit: () => void;
}

type QuizQuestion = {
  sentence: string;
  blanks: string[];
  options: string[][];
  answers: string[];
  explanation: string;
};

export const GrammarModule = ({ lesson, courseId, onComplete, onExit }: Props) => {
  const { user, addXP, addAchievement } = useAuthStore();
  const { completeModule } = useProgressStore();
  const lang = user?.currentLanguage || 'en';
  const moduleId = lesson.modules.find((m) => m.type === 'grammar')?.id || `${lesson.id}-grammar`;

  const grammarBank = useMemo(() => {
    if (lang === 'ja') return JAPANESE_GRAMMAR;
    if (lang === 'ko') return KOREAN_GRAMMAR;
    return ENGLISH_GRAMMAR;
  }, [lang]);

  const [mode, setMode] = useState<'learn' | 'quiz' | 'result'>('learn');
  const [learnIndex, setLearnIndex] = useState(0);
  const [quizIndex, setQuizIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<string[]>([]);
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [startTime] = useState(Date.now());
  const [earnedXP, setEarnedXP] = useState(0);
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);

  const points = useMemo(() => {
    return [...grammarBank].sort(() => Math.random() - 0.5).slice(0, Math.min(3, grammarBank.length));
  }, [grammarBank]);

  useEffect(() => {
    if (mode === 'quiz' && quizQuestions.length === 0) {
      const qs: QuizQuestion[] = points.map((gp) => {
        const example = gp.examples[Math.floor(Math.random() * gp.examples.length)];
        const words = example.sentence.split(' ');
        const blankPositions: number[] = [];
        for (let i = 0; i < words.length && blankPositions.length < 1; i++) {
          if (words[i].length > 2 && Math.random() > 0.6) blankPositions.push(i);
        }
        if (blankPositions.length === 0) blankPositions.push(Math.floor(words.length / 2));
        const blanks = blankPositions.map((i) => words[i]);
        const optionsList = blanks.map((correct) => {
          const others = [
            ...new Set(
              points
                .flatMap((p) => p.examples)
                .flatMap((e) => e.sentence.split(' '))
                .filter((w) => w !== correct && w.length > 1)
            ),
          ]
            .sort(() => Math.random() - 0.5)
            .slice(0, 3);
          return [correct, ...others].sort(() => Math.random() - 0.5);
        });
        return {
          sentence: words
            .map((w, i) => (blankPositions.includes(i) ? `___(${blankPositions.indexOf(i) + 1})___` : w))
            .join(' '),
          blanks,
          options: optionsList,
          answers: blanks,
          explanation: `翻译：${example.translation}\n语法解析：${gp.explanation}`,
        };
      });
      setQuizQuestions(qs);
      setUserAnswers(new Array(qs.length).fill(''));
    }
  }, [mode, points, quizQuestions.length]);

  const currentPoint: GrammarPoint | undefined = points[learnIndex];
  const currentQuiz = quizQuestions[quizIndex];

  const finalize = () => {
    const time = Math.round((Date.now() - startTime) / 1000);
    completeModule(courseId, lesson.id, moduleId, correctCount, Math.max(points.length, quizQuestions.length, 1), time);
    const baseXP = 15 + correctCount * 5;
    const bonus = correctCount === Math.max(points.length, quizQuestions.length) ? 10 : 0;
    const total = baseXP + bonus;
    addXP(total);
    setEarnedXP(total);
    if (correctCount >= 2) addAchievement('a1');
    setMode('result');
    setTimeout(() => onComplete(moduleId, correctCount, Math.max(points.length, quizQuestions.length, 1), time, total), 2500);
  };

  const handleNextLearn = () => {
    if (learnIndex < points.length - 1) setLearnIndex(learnIndex + 1);
    else setMode('quiz');
  };

  const handleAnswer = (answer: string) => {
    if (quizSubmitted) return;
    const next = [...userAnswers];
    next[quizIndex] = answer;
    setUserAnswers(next);
  };

  const handleSubmitQuiz = () => {
    if (!currentQuiz || quizSubmitted) return;
    const isRight = userAnswers[quizIndex] === currentQuiz.answers[0];
    if (isRight) setCorrectCount((c) => c + 1);
    setQuizSubmitted(true);
  };

  const handleNextQuiz = () => {
    if (quizIndex < quizQuestions.length - 1) {
      setQuizIndex(quizIndex + 1);
      setQuizSubmitted(false);
    } else {
      finalize();
    }
  };

  const totalQs = Math.max(points.length, quizQuestions.length);
  const accuracy = totalQs > 0 ? Math.round((correctCount / totalQs) * 100) : 0;

  if (mode === 'result') {
    return (
      <div className="min-h-[70vh] flex items-center justify-center animate-fade-in">
        <div className="card max-w-lg w-full text-center p-10 animate-bounce-in">
          <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-purple-400 to-purple-600 flex items-center justify-center shadow-2xl shadow-purple-500/40">
            <Trophy className="w-12 h-12 text-white" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">练习完成！</h2>
          <p className="text-gray-500 mb-8">语法练习模块 · {lesson.title}</p>
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="p-4 rounded-2xl bg-green-50 border border-green-100">
              <p className="text-3xl font-bold text-green-600">{correctCount}/{totalQs}</p>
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
            {accuracy >= 80
              ? '语法掌握得很棒，继续保持！ 🎉'
              : '建议复习语法要点，掌握更牢固的知识结构！'}
          </p>
        </div>
      </div>
    );
  }

  if (mode === 'learn') {
    return (
      <div className="max-w-3xl mx-auto animate-fade-in">
        <div className="flex items-center justify-between mb-6">
          <button onClick={onExit} className="btn-ghost -ml-3">
            <ArrowLeft className="w-5 h-5" />
            <span>退出</span>
          </button>
          <div className="text-center">
            <p className="text-xs text-gray-500">语法讲解</p>
            <p className="font-bold text-gray-900">{lesson.title}</p>
          </div>
          <div className="text-sm font-semibold text-primary-600">
            {learnIndex + 1} / {points.length}
          </div>
        </div>
        <div className="progress-bar mb-8">
          <div className="progress-fill" style={{ width: `${((learnIndex + 1) / points.length) * 100}%` }} />
        </div>

        {currentPoint && (
          <div className="space-y-6">
            <div className="card p-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-400 to-purple-600 text-white flex items-center justify-center shadow-lg shadow-purple-500/30">
                  <PenTool className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">语法点</p>
                  <h2 className="text-2xl font-bold text-gray-900">{currentPoint.title}</h2>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-gradient-to-br from-purple-50 to-indigo-50 border border-purple-100 mb-6">
                <div className="flex items-center gap-2 mb-3 text-purple-700 font-semibold">
                  <Lightbulb className="w-5 h-5" />
                  语法说明
                </div>
                <p className="text-gray-800 leading-relaxed">{currentPoint.explanation}</p>
              </div>

              <div className="p-5 rounded-2xl bg-gray-50 border border-gray-200 mb-6">
                <div className="flex items-center gap-2 mb-3 text-gray-700 font-semibold">
                  <BookOpen className="w-5 h-5" />
                  句型结构
                </div>
                <div className="font-mono text-lg bg-white p-4 rounded-xl border border-gray-200 text-gray-900">
                  {currentPoint.structure}
                </div>
              </div>

              <div>
                <p className="text-sm text-gray-500 mb-3 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  例句示范
                </p>
                <div className="space-y-3">
                  {currentPoint.examples.map((ex, i) => (
                    <div key={i} className="p-4 rounded-xl border-l-4 border-primary-400 bg-white shadow-sm">
                      <p className="font-semibold text-gray-900 text-lg mb-1">{ex.sentence}</p>
                      <p className="text-sm text-gray-500">{ex.translation}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <button onClick={handleNextLearn} className="btn-primary w-full py-4 text-lg">
              {learnIndex < points.length - 1 ? (
                <>
                  下一个语法点
                  <ChevronRight className="w-5 h-5" />
                </>
              ) : (
                <>
                  开始练习
                  <PenTool className="w-5 h-5" />
                </>
              )}
            </button>
          </div>
        )}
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
          <p className="text-xs text-gray-500">语法填空</p>
          <p className="font-bold text-gray-900">根据语法规则选择正确答案</p>
        </div>
        <div className="text-sm font-semibold text-primary-600">
          {quizIndex + 1} / {quizQuestions.length}
        </div>
      </div>
      <div className="progress-bar mb-8">
        <div
          className="h-full bg-gradient-to-r from-purple-400 to-purple-600 rounded-full transition-all duration-500"
          style={{ width: `${((quizIndex + 1) / quizQuestions.length) * 100}%` }}
        />
      </div>

      {currentQuiz && (
        <>
          <div className="card p-8 mb-6">
            <div className="flex items-center gap-2 mb-4">
              <span className="badge bg-purple-100 text-purple-700">第 {quizIndex + 1} 题 · 填空</span>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-8 leading-relaxed p-6 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200 text-center">
              {currentQuiz.sentence.split(/(___\(\d+\)___)/).map((part, i) => {
                if (part.startsWith('___')) {
                  const blankIdx = 0;
                  const selected = userAnswers[quizIndex];
                  const correct = currentQuiz.answers[blankIdx];
                  return (
                    <span
                      key={i}
                      className={clsx(
                        'inline-block px-4 py-1 mx-1 rounded-lg font-bold',
                        quizSubmitted
                          ? selected === correct
                            ? 'bg-green-200 text-green-800'
                            : 'bg-red-200 text-red-800 line-through'
                          : selected
                          ? 'bg-primary-200 text-primary-800'
                          : 'bg-amber-200 text-amber-800'
                      )}
                    >
                      {selected || '____'}
                      {quizSubmitted && selected !== correct && (
                        <span className="ml-2 text-green-700 no-underline">({correct})</span>
                      )}
                    </span>
                  );
                }
                return <span key={i}>{part}</span>;
              })}
            </h2>

            <p className="text-sm font-semibold text-gray-700 mb-3">选择合适的词填入空格：</p>
            <div className="grid grid-cols-2 gap-3">
              {currentQuiz.options[0].map((opt, idx) => {
                const isSelected = userAnswers[quizIndex] === opt;
                const isTrue = opt === currentQuiz.answers[0];
                return (
                  <button
                    key={idx}
                    onClick={() => handleAnswer(opt)}
                    disabled={quizSubmitted}
                    className={clsx(
                      'p-4 rounded-xl border-2 font-semibold transition-all text-left',
                      quizSubmitted && isTrue && 'bg-green-50 border-green-400 text-green-800',
                      quizSubmitted && isSelected && !isTrue && 'bg-red-50 border-red-400 text-red-800',
                      !quizSubmitted && isSelected && 'bg-primary-50 border-primary-400 text-primary-800 shadow-md',
                      !quizSubmitted && !isSelected && 'bg-white border-gray-200 hover:border-purple-400 hover:bg-purple-50'
                    )}
                  >
                    <span className="inline-flex w-7 h-7 rounded-lg bg-gray-100 items-center justify-center text-sm mr-3">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>

          {quizSubmitted && (
            <div
              className={clsx(
                'rounded-2xl p-5 mb-6 border-2 animate-slide-up',
                userAnswers[quizIndex] === currentQuiz.answers[0]
                  ? 'bg-green-50 border-green-300'
                  : 'bg-amber-50 border-amber-300'
              )}
            >
              <div className="flex items-start gap-3">
                {userAnswers[quizIndex] === currentQuiz.answers[0] ? (
                  <CheckCircle2 className="w-7 h-7 text-green-600 flex-shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-7 h-7 text-amber-600 flex-shrink-0 mt-0.5" />
                )}
                <div>
                  <p className="font-bold text-lg">
                    {userAnswers[quizIndex] === currentQuiz.answers[0] ? '回答正确！' : '继续加油，看看解析'}
                  </p>
                  <p className="text-sm mt-2 whitespace-pre-line text-gray-700">{currentQuiz.explanation}</p>
                </div>
              </div>
            </div>
          )}

          {!quizSubmitted ? (
            <button
              onClick={handleSubmitQuiz}
              disabled={!userAnswers[quizIndex]}
              className="btn-primary w-full py-4 text-lg"
            >
              确认答案
            </button>
          ) : (
            <button onClick={handleNextQuiz} className="btn-primary w-full py-4 text-lg">
              {quizIndex < quizQuestions.length - 1 ? (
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
    </div>
  );
};
