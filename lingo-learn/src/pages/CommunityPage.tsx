import { useState, useMemo } from 'react';
import {
  MessageSquare,
  Heart,
  MessageCircle,
  Send,
  Plus,
  Search,
  Filter,
  TrendingUp,
  Clock,
  X,
  User,
  ChevronDown,
  ChevronUp,
  ThumbsUp,
  Tag,
} from 'lucide-react';
import { useAuthStore } from '../store';
import { SAMPLE_POSTS } from '../data/mockData';
import { CommunityPost, Language, LANGUAGE_FLAGS, LANGUAGE_NAMES } from '../types';
import { formatRelativeTime } from '../utils';
import clsx from 'clsx';

const MOCK_COMMENTS: Record<string, Array<{ id: string; author: string; avatar: string; content: string; time: string; likes: number }>> = {
  p1: [
    { id: 'c1', author: '日语小白', avatar: '🧑‍🎓', content: '恭喜恭喜！我也在备考N2，请问用的什么单词书呀？', time: '2小时前', likes: 5 },
    { id: 'c2', author: '樱花酱', avatar: '🌸', content: '日剧真的超有用！我之前看《半泽直树》学到了好多商务日语', time: '1小时前', likes: 12 },
  ],
  p2: [
    { id: 'c3', author: '口语练习生', avatar: '🗣️', content: '把舌头放在上下齿之间这个技巧太棒了，终于能区分s和th了😭', time: '30分钟前', likes: 8 },
  ],
};

export const CommunityPage = () => {
  const { user } = useAuthStore();
  const [posts, setPosts] = useState<CommunityPost[]>(SAMPLE_POSTS);
  const [search, setSearch] = useState('');
  const [filterLang, setFilterLang] = useState<Language | 'all'>('all');
  const [sortBy, setSortBy] = useState<'hot' | 'new'>('hot');
  const [showCreate, setShowCreate] = useState(false);
  const [expandedComments, setExpandedComments] = useState<Set<string>>(new Set());
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});

  const [newPost, setNewPost] = useState({
    title: '',
    content: '',
    language: (user?.currentLanguage || 'en') as Language,
    tags: [] as string[],
    tagInput: '',
  });

  const filteredPosts = useMemo(() => {
    let ps = [...posts];
    if (filterLang !== 'all') ps = ps.filter((p) => p.language === filterLang);
    if (search) {
      const q = search.toLowerCase();
      ps = ps.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.content.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q))
      );
    }
    if (sortBy === 'hot') ps.sort((a, b) => b.likes + b.comments * 2 - (a.likes + a.comments * 2));
    else ps.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return ps;
  }, [posts, filterLang, search, sortBy]);

  const toggleLike = (postId: string) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        return { ...p, isLiked: !p.isLiked, likes: p.likes + (p.isLiked ? -1 : 1) };
      })
    );
  };

  const toggleComments = (postId: string) => {
    setExpandedComments((prev) => {
      const next = new Set(prev);
      next.has(postId) ? next.delete(postId) : next.add(postId);
      return next;
    });
  };

  const submitComment = (postId: string) => {
    const text = commentInputs[postId]?.trim();
    if (!text) return;
    setCommentInputs({ ...commentInputs, [postId]: '' });
    setPosts((prev) => prev.map((p) => (p.id === postId ? { ...p, comments: p.comments + 1 } : p)));
  };

  const submitPost = () => {
    if (!newPost.title.trim() || !newPost.content.trim()) return;
    const post: CommunityPost = {
      id: `p_${Date.now()}`,
      authorId: user?.id || 'u_me',
      authorName: user?.username || '我',
      authorAvatar: user?.avatar,
      title: newPost.title.trim(),
      content: newPost.content.trim(),
      language: newPost.language,
      tags: newPost.tags,
      likes: 0,
      comments: 0,
      createdAt: new Date().toISOString(),
      isLiked: false,
    };
    setPosts([post, ...posts]);
    setShowCreate(false);
    setNewPost({ title: '', content: '', language: user?.currentLanguage || 'en', tags: [], tagInput: '' });
  };

  const addTag = () => {
    const t = newPost.tagInput.trim().replace(/^#/, '');
    if (!t || newPost.tags.includes(t) || newPost.tags.length >= 5) return;
    setNewPost({ ...newPost, tags: [...newPost.tags, t], tagInput: '' });
  };

  return (
    <div className="space-y-8 animate-fade-in max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center gap-3">
            <MessageSquare className="w-9 h-9 text-primary-500" />
            社区交流
          </h1>
          <p className="text-gray-600">和全球学习者一起交流心得，分享进步</p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="btn-primary gap-2 self-start lg:self-auto"
        >
          <Plus className="w-5 h-5" />
          发布帖子
        </button>
      </div>

      {/* Filters */}
      <div className="card p-5 flex flex-col lg:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜索帖子、话题标签..."
            className="input-field pl-12"
          />
        </div>
        <div className="flex gap-2 flex-wrap items-center">
          <span className="text-sm text-gray-500 flex items-center gap-1 px-2">
            <Filter className="w-4 h-4" />
            语言：
          </span>
          <button
            onClick={() => setFilterLang('all')}
            className={clsx(
              'px-4 py-2 rounded-xl text-sm font-medium transition-all',
              filterLang === 'all'
                ? 'bg-primary-500 text-white shadow-md shadow-primary-500/20'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            )}
          >
            全部
          </button>
          {(['en', 'ja', 'ko'] as Language[]).map((l) => (
            <button
              key={l}
              onClick={() => setFilterLang(l)}
              className={clsx(
                'px-4 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-1.5',
                filterLang === l
                  ? 'bg-primary-500 text-white shadow-md shadow-primary-500/20'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              )}
            >
              {LANGUAGE_FLAGS[l]}
              {LANGUAGE_NAMES[l]}
            </button>
          ))}
          <div className="h-8 w-px bg-gray-200 mx-1 hidden lg:block" />
          <div className="flex items-center gap-1.5 rounded-xl bg-gray-100 p-1">
            <button
              onClick={() => setSortBy('hot')}
              className={clsx(
                'px-3 py-1.5 rounded-lg text-sm font-medium transition-all flex items-center gap-1',
                sortBy === 'hot' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              )}
            >
              <TrendingUp className="w-4 h-4" />
              热门
            </button>
            <button
              onClick={() => setSortBy('new')}
              className={clsx(
                'px-3 py-1.5 rounded-lg text-sm font-medium transition-all flex items-center gap-1',
                sortBy === 'new' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              )}
            >
              <Clock className="w-4 h-4" />
              最新
            </button>
          </div>
        </div>
      </div>

      {/* Posts list */}
      <div className="space-y-5">
        {filteredPosts.length === 0 ? (
          <div className="card p-16 text-center">
            <MessageSquare className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">暂无相关帖子</h3>
            <p className="text-gray-500 mb-6">换个关键词试试，或者发布第一篇帖子</p>
            <button onClick={() => setShowCreate(true)} className="btn-secondary gap-2">
              <Plus className="w-5 h-5" />
              发帖分享
            </button>
          </div>
        ) : (
          filteredPosts.map((post) => (
            <article key={post.id} className="card p-6 hover:shadow-md transition-shadow">
              {/* Header */}
              <div className="flex items-start gap-4 mb-4">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-2xl flex-shrink-0 shadow-md">
                  {post.authorAvatar || <User className="w-6 h-6 text-white" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="font-bold text-gray-900">{post.authorName}</span>
                    <span className="badge bg-gray-100 text-gray-600 text-xs flex items-center gap-1">
                      {LANGUAGE_FLAGS[post.language]}
                      {LANGUAGE_NAMES[post.language]}
                    </span>
                    <span className="text-xs text-gray-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatRelativeTime(post.createdAt)}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2 hover:text-primary-600 transition-colors cursor-pointer">
                    {post.title}
                  </h3>
                </div>
              </div>

              {/* Content */}
              <p className="text-gray-700 leading-7 mb-4 whitespace-pre-line line-clamp-4">
                {post.content}
              </p>

              {/* Tags */}
              {post.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {post.tags.map((t) => (
                    <span
                      key={t}
                      className="badge bg-primary-50 text-primary-700 border border-primary-100 text-xs flex items-center gap-1 hover:bg-primary-100 cursor-pointer transition-colors"
                    >
                      <Tag className="w-3 h-3" />
                      {t}
                    </span>
                  ))}
                </div>
              )}

              {/* Actions */}
              <div className="flex items-center gap-3 pt-3 border-t border-gray-100">
                <button
                  onClick={() => toggleLike(post.id)}
                  className={clsx(
                    'flex items-center gap-2 px-4 py-2 rounded-xl transition-all font-medium text-sm',
                    post.isLiked
                      ? 'bg-red-50 text-red-600'
                      : 'text-gray-600 hover:bg-red-50 hover:text-red-600'
                  )}
                >
                  <Heart className={clsx('w-5 h-5', post.isLiked && 'fill-red-500 stroke-red-500')} />
                  {post.likes}
                </button>
                <button
                  onClick={() => toggleComments(post.id)}
                  className={clsx(
                    'flex items-center gap-2 px-4 py-2 rounded-xl transition-all font-medium text-sm',
                    expandedComments.has(post.id)
                      ? 'bg-primary-50 text-primary-700'
                      : 'text-gray-600 hover:bg-primary-50 hover:text-primary-600'
                  )}
                >
                  <MessageCircle className="w-5 h-5" />
                  {post.comments}
                  {expandedComments.has(post.id) ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </button>
              </div>

              {/* Comments */}
              {expandedComments.has(post.id) && (
                <div className="mt-5 pt-5 border-t border-gray-100 space-y-4 animate-slide-up">
                  {/* Comment input */}
                  <div className="flex gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-300 to-primary-500 flex items-center justify-center text-lg flex-shrink-0">
                      {user?.avatar || '🧑'}
                    </div>
                    <div className="flex-1 flex gap-2">
                      <input
                        type="text"
                        value={commentInputs[post.id] || ''}
                        onChange={(e) =>
                          setCommentInputs({ ...commentInputs, [post.id]: e.target.value })
                        }
                        onKeyDown={(e) => e.key === 'Enter' && submitComment(post.id)}
                        placeholder="说点什么吧..."
                        className="input-field py-2.5 px-4 text-sm"
                      />
                      <button
                        onClick={() => submitComment(post.id)}
                        disabled={!commentInputs[post.id]?.trim()}
                        className="px-4 rounded-xl bg-primary-500 text-white hover:bg-primary-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                      >
                        <Send className="w-5 h-5" />
                      </button>
                    </div>
                  </div>

                  {/* Comment list */}
                  <div className="space-y-3 pl-13">
                    {(MOCK_COMMENTS[post.id] || []).map((c) => (
                      <div key={c.id} className="flex gap-3">
                        <div className="w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center text-lg flex-shrink-0">
                          {c.avatar}
                        </div>
                        <div className="flex-1 p-3 rounded-2xl bg-gray-50 border border-gray-100">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-semibold text-sm text-gray-900">{c.author}</span>
                            <span className="text-xs text-gray-400">{c.time}</span>
                          </div>
                          <p className="text-sm text-gray-700 leading-6">{c.content}</p>
                          <button className="mt-2 text-xs text-gray-500 flex items-center gap-1 hover:text-red-500 transition-colors">
                            <ThumbsUp className="w-3.5 h-3.5" />
                            {c.likes}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </article>
          ))
        )}
      </div>

      {/* Create post modal */}
      {showCreate && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in"
          onClick={() => setShowCreate(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl animate-bounce-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-6 border-b border-gray-100 sticky top-0 bg-white z-10 rounded-t-3xl">
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <Plus className="w-6 h-6 text-primary-500" />
                发布新帖子
              </h2>
              <button
                onClick={() => setShowCreate(false)}
                className="w-10 h-10 rounded-xl hover:bg-gray-100 flex items-center justify-center text-gray-500 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">帖子标题 *</label>
                <input
                  type="text"
                  value={newPost.title}
                  onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
                  maxLength={80}
                  placeholder="写一个吸引人的标题..."
                  className="input-field text-base"
                />
                <div className="text-right text-xs text-gray-400 mt-1">{newPost.title.length}/80</div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">内容 *</label>
                <textarea
                  value={newPost.content}
                  onChange={(e) => setNewPost({ ...newPost, content: e.target.value })}
                  maxLength={2000}
                  rows={8}
                  placeholder="分享你的学习经验、心得体会，或者提出问题让大家帮忙解答..."
                  className="input-field resize-none text-base leading-7"
                />
                <div className="text-right text-xs text-gray-400 mt-1">{newPost.content.length}/2000</div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">相关语言</label>
                <div className="flex gap-2 flex-wrap">
                  {(['en', 'ja', 'ko'] as Language[]).map((l) => (
                    <button
                      key={l}
                      type="button"
                      onClick={() => setNewPost({ ...newPost, language: l })}
                      className={clsx(
                        'px-5 py-2.5 rounded-xl border-2 text-sm font-medium transition-all flex items-center gap-2',
                        newPost.language === l
                          ? 'border-primary-500 bg-primary-50 text-primary-700'
                          : 'border-gray-200 hover:border-gray-300'
                      )}
                    >
                      <span className="text-lg">{LANGUAGE_FLAGS[l]}</span>
                      {LANGUAGE_NAMES[l]}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  话题标签 <span className="text-xs font-normal text-gray-400">(最多5个，回车添加)</span>
                </label>
                <div className="flex gap-2 flex-wrap mb-3">
                  {newPost.tags.map((t) => (
                    <span
                      key={t}
                      className="badge bg-primary-50 text-primary-700 border border-primary-200 text-sm flex items-center gap-1.5 pl-3 pr-2 py-1.5"
                    >
                      #{t}
                      <button
                        onClick={() => setNewPost({ ...newPost, tags: newPost.tags.filter((x) => x !== t) })}
                        className="hover:text-red-600 w-5 h-5 rounded hover:bg-red-100 flex items-center justify-center transition-colors"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
                <input
                  type="text"
                  value={newPost.tagInput}
                  onChange={(e) => setNewPost({ ...newPost, tagInput: e.target.value })}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addTag();
                    }
                  }}
                  placeholder="输入标签后按回车添加"
                  className="input-field"
                  disabled={newPost.tags.length >= 5}
                />
              </div>
            </div>

            <div className="p-6 border-t border-gray-100 flex gap-3 sticky bottom-0 bg-white rounded-b-3xl">
              <button onClick={() => setShowCreate(false)} className="btn-secondary flex-1 py-3.5">
                取消
              </button>
              <button
                onClick={submitPost}
                disabled={!newPost.title.trim() || !newPost.content.trim()}
                className="btn-primary flex-1 py-3.5"
              >
                立即发布
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
