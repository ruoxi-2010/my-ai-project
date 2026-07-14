'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowLeft, Trophy, Calendar, Target } from 'lucide-react';

interface GameRecord {
  id: number;
  scenario: string;
  finalScore: number;
  result: string;
  playedAt: string;
}

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<{ id: number; username: string } | null>(null);
  const [records, setRecords] = useState<GameRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuthAndLoadRecords();
  }, []);

  const checkAuthAndLoadRecords = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      const res = await fetch('/api/auth/me', {
        credentials: 'include',
        headers: {
          'Authorization': `Bearer ${token || ''}`,
        },
      });

      if (!res.ok) {
        router.push('/auth/login');
        return;
      }

      const data = await res.json();
      setUser(data.user);

      // 加载游戏记录
      const recordsRes = await fetch('/api/game-records', {
        credentials: 'include',
        headers: {
          'Authorization': `Bearer ${token || ''}`,
        },
      });

      if (recordsRes.ok) {
        const recordsData = await recordsRes.json();
        setRecords(recordsData.records);
      }
    } catch (error) {
      console.error('Load profile error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      });
      localStorage.removeItem('auth_token');
      router.push('/');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-orange-50 flex items-center justify-center">
        <div className="text-gray-500">加载中...</div>
      </div>
    );
  }

  if (!user) return null;

  // 统计信息
  const totalGames = records.length;
  const successGames = records.filter(r => r.result === 'success').length;
  const avgScore = totalGames > 0 
    ? Math.round(records.reduce((sum, r) => sum + r.finalScore, 0) / totalGames) 
    : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-orange-50">
      {/* 顶部导航 */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-pink-100 sticky top-0 z-10">
        <div className="max-w-md mx-auto px-4 py-3 flex items-center justify-between">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push('/')}
            className="text-gray-600"
          >
            <ArrowLeft className="w-4 h-4 mr-1" />
            返回
          </Button>
          <h1 className="text-lg font-bold text-gray-800">个人中心</h1>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            className="text-red-500"
          >
            退出
          </Button>
        </div>
      </div>

      <div className="max-w-md mx-auto px-4 py-6">
        {/* 用户信息 */}
        <Card className="mb-6 shadow-lg">
          <CardContent className="p-6 text-center">
            <div className="w-20 h-20 bg-gradient-to-br from-pink-400 to-orange-400 rounded-full flex items-center justify-center text-white text-3xl font-bold mx-auto mb-4">
              {user.username.charAt(0).toUpperCase()}
            </div>
            <h2 className="text-xl font-bold text-gray-800 mb-1">{user.username}</h2>
            <p className="text-sm text-gray-500">哄哄达人</p>
          </CardContent>
        </Card>

        {/* 统计信息 */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <Card className="text-center">
            <CardContent className="p-4">
              <Target className="w-6 h-6 text-blue-500 mx-auto mb-2" />
              <div className="text-2xl font-bold text-gray-800">{totalGames}</div>
              <div className="text-xs text-gray-500">总场次</div>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="p-4">
              <Trophy className="w-6 h-6 text-yellow-500 mx-auto mb-2" />
              <div className="text-2xl font-bold text-green-500">{successGames}</div>
              <div className="text-xs text-gray-500">成功次数</div>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="p-4">
              <div className="text-2xl font-bold text-orange-500 mx-auto mb-2">💯</div>
              <div className="text-2xl font-bold text-gray-800">{avgScore}</div>
              <div className="text-xs text-gray-500">平均分</div>
            </CardContent>
          </Card>
        </div>

        {/* 游戏记录 */}
        <Card>
          <CardContent className="p-4">
            <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
              <Calendar className="w-5 h-5 mr-2 text-pink-500" />
              游戏记录
            </h3>
            
            {records.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                <div className="text-4xl mb-2">🎮</div>
                <p>还没有游戏记录</p>
                <p className="text-sm mt-1">快去玩一局吧！</p>
              </div>
            ) : (
              <div className="space-y-3">
                {records.map((record) => (
                  <div
                    key={record.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-xl"
                  >
                    <div className="flex-1">
                      <div className="font-medium text-gray-800 text-sm">
                        {record.scenario}
                      </div>
                      <div className="text-xs text-gray-400 mt-1">
                        {new Date(record.playedAt).toLocaleDateString('zh-CN', {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`text-lg font-bold ${
                        record.result === 'success' ? 'text-green-500' : 'text-red-500'
                      }`}>
                        {record.finalScore}
                      </div>
                      <div className={`text-xs ${
                        record.result === 'success' ? 'text-green-500' : 'text-red-500'
                      }`}>
                        {record.result === 'success' ? '✓ 成功' : '✗ 失败'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
