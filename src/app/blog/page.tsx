'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface BlogPost {
  id: number;
  title: string;
  summary: string;
  created_at: string;
}

export default function BlogListPage() {
  const router = useRouter();
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch('/api/blog');
        if (!res.ok) throw new Error('获取文章列表失败');
        const data = await res.json();
        setPosts(data.posts || []);
      } catch (err) {
        setError('加载文章失败，请稍后重试');
        console.error('Failed to fetch posts:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, []);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return `${date.getMonth() + 1}月${date.getDate()}日`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-orange-50">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-pink-100">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center gap-3">
          <button
            onClick={() => router.push('/')}
            className="text-gray-500 hover:text-gray-800 transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="text-xl font-bold text-gray-800">沟通攻略</h1>
        </div>
      </div>

      {/* Article List */}
      <div className="max-w-3xl mx-auto px-4 py-6">
        <p className="text-sm text-gray-500 mb-4">
          哄人也是一门学问，来看看这些实用小技巧
        </p>

        {loading && (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <div className="w-8 h-8 border-3 border-pink-200 border-t-pink-500 rounded-full animate-spin" />
            <p className="text-sm text-gray-400">加载中...</p>
          </div>
        )}

        {error && (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <p className="text-4xl">😢</p>
            <p className="text-sm text-gray-500">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="text-sm text-pink-500 hover:text-pink-600 underline"
            >
              重新加载
            </button>
          </div>
        )}

        {!loading && !error && posts.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <p className="text-4xl">📝</p>
            <p className="text-sm text-gray-500">暂无文章</p>
          </div>
        )}

        {!loading && !error && posts.length > 0 && (
          <div className="space-y-4">
            {posts.map((post) => (
              <button
                key={post.id}
                onClick={() => router.push(`/blog/${post.id}`)}
                className="w-full text-left bg-white rounded-2xl p-5 shadow-sm border border-pink-50
                  hover:shadow-md hover:border-pink-200 hover:scale-[1.01]
                  transition-all duration-200 group"
              >
                <div className="flex items-start gap-4">
                  {/* Emoji */}
                  <div className="flex-shrink-0 w-12 h-12 bg-pink-50 rounded-xl flex items-center justify-center text-2xl
                    group-hover:bg-pink-100 transition-colors">
                    📖
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <h2 className="text-base font-bold text-gray-800 mb-1 group-hover:text-pink-600 transition-colors">
                      {post.title}
                    </h2>
                    <p className="text-sm text-gray-500 line-clamp-2 mb-2">
                      {post.summary}
                    </p>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-400">{formatDate(post.created_at)}</span>
                    </div>
                  </div>

                  {/* Arrow */}
                  <div className="flex-shrink-0 self-center text-gray-300 group-hover:text-pink-400 transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
