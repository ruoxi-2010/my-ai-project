'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useGameStore } from '@/lib/store';
import { ModuleType } from '@/lib/types';

interface User {
  id: number;
  username: string;
}

const modules = [
  {
    id: 'friend' as ModuleType,
    title: '朋友',
    subtitle: '18-25岁',
    emoji: '👫',
    description: '朋友之间的矛盾',
    color: 'from-blue-400 to-cyan-400',
  },
  {
    id: 'parent' as ModuleType,
    title: '父母',
    subtitle: '青春期',
    emoji: '👨‍👩‍👧',
    description: '亲子之间的矛盾',
    color: 'from-orange-400 to-red-400',
  },
  {
    id: 'partner' as ModuleType,
    title: '伴侣',
    subtitle: '18-30岁',
    emoji: '💑',
    description: '恋人之间的矛盾',
    color: 'from-pink-400 to-rose-400',
  },
];

export default function HomePage() {
  const router = useRouter();
  const { setModule, resetGame } = useGameStore();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 检查登录状态
    const checkAuth = async () => {
      try {
        // Get token from localStorage as backup
        const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
        
        const res = await fetch('/api/auth/me', {
          credentials: 'include', // 确保发送 cookie
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (res.ok) {
          const data = await res.json();
          setUser(data.user);
        } else {
          // 未登录，跳转到登录页
          router.push('/auth/login');
        }
      } catch {
        router.push('/auth/login');
      } finally {
        setLoading(false);
      }
    };
    checkAuth();
  }, [router]);

  const handleLogout = async () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
    await fetch('/api/auth/logout', { 
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    // Clear localStorage
    if (typeof window !== 'undefined') {
      localStorage.removeItem('auth_token');
    }
    router.push('/auth/login');
  };

  const handleSelect = (module: ModuleType) => {
    resetGame();
    setModule(module);
    router.push('/game/setup');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-500">加载中...</div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-orange-50 flex flex-col items-center justify-center p-4">
      {/* 顶部用户信息 */}
      <div className="absolute top-4 right-4 flex items-center gap-3">
        <button
          onClick={() => router.push('/profile')}
          className="flex items-center gap-2 hover:opacity-80 transition-opacity"
        >
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-pink-400 to-orange-400 flex items-center justify-center text-white text-sm font-bold">
            {user.username.charAt(0).toUpperCase()}
          </div>
          <span className="text-sm text-gray-600 font-medium">{user.username}</span>
        </button>
        <button
          onClick={handleLogout}
          className="text-sm text-gray-400 hover:text-gray-600 transition-colors"
        >
          退出
        </button>
      </div>

      {/* 标题 */}
      <div className="text-center mb-10">
        <h1 className="text-5xl font-bold text-purple-600 mb-4">
          哄哄模拟器
        </h1>
        <p className="text-lg text-gray-500">
          学会哄人，从模拟开始
        </p>
      </div>

      {/* 模块选择 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-4xl">
        {modules.map((mod) => (
          <button
            key={mod.id}
            onClick={() => handleSelect(mod.id)}
            className={`
              group relative overflow-hidden rounded-2xl p-6 
              bg-gradient-to-br ${mod.color}
              shadow-lg hover:shadow-2xl
              transform hover:scale-105 transition-all duration-300
              text-white text-left
            `}
          >
            {/* 背景装饰 */}
            <div className="absolute top-0 right-0 text-8xl opacity-20 transform translate-x-4 -translate-y-4">
              {mod.emoji}
            </div>
            
            {/* 内容 */}
            <div className="relative z-10">
              <div className="text-4xl mb-3">{mod.emoji}</div>
              <h2 className="text-2xl font-bold mb-1">{mod.title}</h2>
              <p className="text-sm opacity-80 mb-2">{mod.subtitle}</p>
              <p className="text-sm opacity-90">{mod.description}</p>
            </div>

            {/* 悬浮效果 */}
            <div className="absolute inset-0 bg-white/0 group-hover:bg-white/10 transition-colors duration-300" />
          </button>
        ))}
      </div>

      {/* 攻略入口 + 底部说明 */}
      <div className="mt-8 flex flex-col items-center gap-3">
        <button
          onClick={() => router.push('/blog')}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full
            bg-white border-2 border-pink-200 text-pink-500
            hover:bg-pink-50 hover:border-pink-300 hover:scale-105
            transition-all duration-200 shadow-sm hover:shadow-md"
        >
          <span className="text-lg">📖</span>
          <span className="font-medium">沟通攻略</span>
        </button>
        <p className="text-sm text-gray-400">选择一个模块开始你的哄人之旅</p>
      </div>
    </div>
  );
}
