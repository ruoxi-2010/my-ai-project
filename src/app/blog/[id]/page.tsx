'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';

interface BlogPost {
  id: number;
  title: string;
  summary: string;
  content: string;
  created_at: string;
}

export default function BlogDetailPage() {
  const router = useRouter();
  const params = useParams();
  const postId = params.id as string;

  const [post, setPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!postId) return;

    const fetchPost = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch(`/api/blog/${postId}`);
        if (!res.ok) {
          throw new Error('文章加载失败');
        }
        const data = await res.json();
        setPost(data);
      } catch (err) {
        setError('文章加载失败，请稍后重试');
        console.error('Failed to fetch post:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [postId]);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-orange-50">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-pink-100">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center gap-3">
          <button
            onClick={() => router.push('/blog')}
            className="text-gray-500 hover:text-gray-800 transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="text-xl font-bold text-gray-800">沟通攻略</h1>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-8">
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

        {!loading && !error && post && (
          <article>
            {/* Article Header */}
            <div className="mb-8">
              <h1 className="text-2xl font-bold text-gray-800 mb-2">
                {post.title}
              </h1>
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <span>{formatDate(post.created_at)}</span>
                <span>·</span>
                <span>哄哄攻略</span>
              </div>
            </div>

            {/* Article Content */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-pink-50">
              <div className="prose prose-pink max-w-none text-gray-700 leading-relaxed whitespace-pre-wrap">
                {post.content}
              </div>
            </div>

            {/* Bottom Navigation */}
            <div className="mt-8 flex justify-center">
              <button
                onClick={() => router.push('/')}
                className="px-6 py-3 bg-gradient-to-r from-pink-400 to-orange-400 text-white rounded-full
                  font-medium shadow-md hover:shadow-lg hover:scale-105 transition-all duration-200"
              >
                去哄人试试看
              </button>
            </div>
          </article>
        )}
      </div>
    </div>
  );
}
