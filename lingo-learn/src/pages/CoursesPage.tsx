import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Clock,
  BookOpen,
  ChevronRight,
  Lock,
  CheckCircle2,
  PlayCircle,
  Filter,
  GraduationCap,
  Globe,
} from 'lucide-react';
import { COURSES } from '../data/mockData';
import { useAuthStore, useProgressStore } from '../store';
import { calculateCourseProgress } from '../utils';
import {
  Language,
  LanguageLevel,
  LANGUAGE_FLAGS,
  LANGUAGE_NAMES,
  LEVEL_NAMES,
  LEVEL_COLORS,
} from '../types';
import clsx from 'clsx';

export const CoursesPage = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { courseProgress } = useProgressStore();
  const [search, setSearch] = useState('');
  const [filterLang, setFilterLang] = useState<Language | 'all'>('all');
  const [filterLevel, setFilterLevel] = useState<LanguageLevel | 'all'>('all');

  const filteredCourses = useMemo(() => {
    return COURSES.filter((c) => {
      if (filterLang !== 'all' && c.language !== filterLang) return false;
      if (filterLevel !== 'all' && c.level !== filterLevel) return false;
      if (search) {
        const q = search.toLowerCase();
        return (
          c.title.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [filterLang, filterLevel, search]);

  const groupedByLanguage = useMemo(() => {
    const groups: Record<string, typeof COURSES> = {};
    for (const c of filteredCourses) {
      if (!groups[c.language]) groups[c.language] = [];
      groups[c.language].push(c);
    }
    return groups;
  }, [filteredCourses]);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center gap-3">
            <GraduationCap className="w-9 h-9 text-primary-500" />
            课程中心
          </h1>
          <p className="text-gray-600">
            探索分级课程体系，选择适合你的语言学习路径
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="card p-5">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="搜索课程名称、描述..."
              className="input-field pl-12"
            />
          </div>

          {/* Language filter */}
          <div className="flex gap-2 flex-wrap">
            <div className="flex items-center gap-2 px-3 text-gray-500">
              <Filter className="w-4 h-4" />
              <span className="text-sm font-medium">筛选:</span>
            </div>
            <button
              onClick={() => setFilterLang('all')}
              className={clsx(
                'px-4 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-2',
                filterLang === 'all'
                  ? 'bg-primary-500 text-white shadow-md shadow-primary-500/20'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              )}
            >
              <Globe className="w-4 h-4" /> 全部
            </button>
            {(['en', 'ja', 'ko'] as Language[]).map((lang) => (
              <button
                key={lang}
                onClick={() => setFilterLang(lang)}
                className={clsx(
                  'px-4 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-2',
                  filterLang === lang
                    ? 'bg-primary-500 text-white shadow-md shadow-primary-500/20'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                )}
              >
                <span>{LANGUAGE_FLAGS[lang]}</span>
                {LANGUAGE_NAMES[lang]}
              </button>
            ))}
          </div>
        </div>

        {/* Level filter */}
        <div className="flex gap-2 flex-wrap mt-4 pt-4 border-t border-gray-100">
          <span className="px-3 text-sm text-gray-500 flex items-center">难度等级:</span>
          <button
            onClick={() => setFilterLevel('all')}
            className={clsx(
              'px-4 py-1.5 rounded-full text-sm font-medium transition-all',
              filterLevel === 'all'
                ? 'bg-gray-900 text-white'
                : 'bg-gray-50 text-gray-600 hover:bg-gray-100 border border-gray-200'
            )}
          >
            全部
          </button>
          {(['beginner', 'intermediate', 'advanced', 'master'] as LanguageLevel[]).map((lv) => (
            <button
              key={lv}
              onClick={() => setFilterLevel(lv)}
              className={clsx(
                'px-4 py-1.5 rounded-full text-sm font-medium transition-all border',
                filterLevel === lv
                  ? `${LEVEL_COLORS[lv]} border-transparent shadow-md`
                  : 'bg-white text-gray-600 hover:bg-gray-50 border-gray-200'
              )}
            >
              {LEVEL_NAMES[lv]}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      {filteredCourses.length === 0 ? (
        <div className="card p-16 text-center">
          <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gray-100 flex items-center justify-center">
            <Search className="w-10 h-10 text-gray-400" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">未找到匹配的课程</h3>
          <p className="text-gray-500">试试调整筛选条件或搜索关键词</p>
        </div>
      ) : (
        <div className="space-y-10">
          {Object.entries(groupedByLanguage).map(([lang, courses]) => (
            <div key={lang}>
              <div className="flex items-center gap-3 mb-5">
                <span className="text-3xl">{LANGUAGE_FLAGS[lang as Language]}</span>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    {LANGUAGE_NAMES[lang as Language]}课程
                  </h2>
                  <p className="text-sm text-gray-500">共 {courses.length} 门课程</p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {courses.map((course) => {
                  const cp = courseProgress[course.id];
                  const started = !!cp;
                  const progress = started
                    ? calculateCourseProgress(cp.completedLessons.length, course.totalLessons)
                    : 0;
                  const completed = progress === 100;
                  return (
                    <div
                      key={course.id}
                      onClick={() => navigate(`/courses/${course.id}`)}
                      className={clsx(
                        'rounded-2xl overflow-hidden border transition-all duration-300 cursor-pointer group bg-white',
                        'hover:shadow-xl hover:-translate-y-1'
                      )}
                    >
                      {/* Cover */}
                      <div className={clsx('h-32 bg-gradient-to-br relative p-5 flex items-start justify-between', course.color)}>
                        <div className="text-5xl drop-shadow-lg">{course.icon}</div>
                        <div className="flex flex-col items-end gap-2">
                          <span className="badge bg-white/90 text-gray-800 backdrop-blur">
                            {LANGUAGE_FLAGS[course.language]} {LANGUAGE_NAMES[course.language]}
                          </span>
                          <span className={clsx('badge backdrop-blur', LEVEL_COLORS[course.level])}>
                            {LEVEL_NAMES[course.level]}
                          </span>
                        </div>
                        {completed && (
                          <div className="absolute inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center">
                            <div className="bg-white rounded-full p-3 shadow-xl">
                              <CheckCircle2 className="w-10 h-10 text-green-500" />
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Info */}
                      <div className="p-5 space-y-4">
                        <div>
                          <h3 className="text-lg font-bold text-gray-900 group-hover:text-primary-600 transition-colors mb-1">
                            {course.title}
                          </h3>
                          <p className="text-sm text-gray-500 line-clamp-2 min-h-[40px]">
                            {course.description}
                          </p>
                        </div>

                        <div className="flex items-center gap-4 text-xs text-gray-500">
                          <div className="flex items-center gap-1">
                            <BookOpen className="w-3.5 h-3.5" />
                            {course.totalLessons} 节课
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            约 {course.estimatedHours} 小时
                          </div>
                        </div>

                        {started ? (
                          <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-600">学习进度</span>
                              <span className="font-semibold text-primary-600">{progress}%</span>
                            </div>
                            <div className="progress-bar">
                              <div className="progress-fill" style={{ width: `${progress}%` }} />
                            </div>
                          </div>
                        ) : (
                          course.prerequisites && course.prerequisites.length > 0 ? (
                            <div className="flex items-center gap-2 p-3 rounded-xl bg-amber-50 text-amber-700">
                              <Lock className="w-4 h-4 flex-shrink-0" />
                              <span className="text-xs">需先完成前置课程</span>
                            </div>
                          ) : null
                        )}

                        <button className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-semibold transition-all group-hover:gap-3 bg-gradient-to-r from-primary-50 to-primary-100 text-primary-700 hover:from-primary-500 hover:to-primary-600 hover:text-white">
                          {completed ? (
                            <>
                              <CheckCircle2 className="w-5 h-5" />
                              重新学习
                            </>
                          ) : started ? (
                            <>
                              <PlayCircle className="w-5 h-5 fill-current" />
                              继续学习
                            </>
                          ) : (
                            <>
                              开始学习
                              <ChevronRight className="w-5 h-5" />
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
