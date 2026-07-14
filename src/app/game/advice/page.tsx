'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { ArrowRight, Home, RotateCcw } from 'lucide-react';
import { useGameStore } from '@/lib/store';
import { getScenesByModule } from '@/lib/scenes';

export default function AdvicePage() {
  const router = useRouter();
  const { module, role, scene, favor, isSuccessful, advice, resetGame, setScene } = useGameStore();
  const [isLoading, setIsLoading] = useState(false);

  // 获取当前模块的场景列表
  const moduleScenes = module ? getScenesByModule(module) : [];
  
  // 获取当前场景索引
  const currentSceneIndex = scene && module
    ? moduleScenes.findIndex((s: { id: string }) => s.id === scene.id)
    : 0;
  
  // 获取下一关场景
  const hasNextLevel = module && currentSceneIndex < moduleScenes.length - 1;
  const nextScene = module && hasNextLevel ? moduleScenes[currentSceneIndex + 1] : null;

  // 如果没有场景数据，跳转到首页
  useEffect(() => {
    if (!module || !scene) {
      router.push('/');
    }
  }, [module, scene, router]);

  if (!module || !scene) {
    return null;
  }

  const handleNextLevel = () => {
    if (!nextScene) return;
    
    // 保留模块和角色，重置游戏状态，直接进入下一关
    const currentModule = module;
    const currentRole = role;
    const nextSceneData = nextScene;
    resetGame();
    useGameStore.getState().setModule(currentModule);
    if (currentRole) useGameStore.getState().setRole(currentRole);
    useGameStore.getState().setScene(nextSceneData);
    router.push('/game/play');
  };

  const handleRestart = () => {
    resetGame();
    router.push('/game/setup');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 via-white to-blue-50 flex flex-col items-center justify-center p-4">
      {/* 标题 */}
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">
          {isSuccessful ? '🎉 通关成功！' : '💪 继续加油！'}
        </h1>
        <p className="text-sm text-gray-600">
          第{currentSceneIndex + 1}关 · {scene.title}
        </p>
        <div className="mt-2 text-lg font-bold text-pink-500">
          好感度: {favor}
        </div>
      </div>

      {/* 锦旗形式的沟通建议 */}
      {isSuccessful && (
        <div className="w-full max-w-sm mb-6">
          <div className="flex flex-col items-center">
            {/* 锦旗主体 */}
            <div className="relative w-64">
              {/* 顶部横杆 */}
              <div className="w-full h-3 bg-gradient-to-r from-yellow-700 via-yellow-600 to-yellow-700 rounded-t-sm shadow-md" />
              
              {/* 锦旗布面 */}
              <div className="relative bg-gradient-to-b from-red-600 via-red-500 to-red-600 shadow-xl border-4 border-yellow-500" style={{ minHeight: '400px' }}>
                {/* 内部装饰边框 */}
                <div className="absolute inset-2 border-2 border-yellow-400/50 rounded" />
                
                {/* 内容区域 */}
                <div className="relative z-10 p-4 pt-6 text-center">
                  {isLoading ? (
                    <div className="text-sm text-yellow-200 animate-pulse">生成锦旗中...</div>
                  ) : (
                    <>
                      {/* 锦旗标题 */}
                      <div className="text-yellow-300 text-xs font-bold mb-3 tracking-wider">
                        ✨ 沟通锦囊 ✨
                      </div>
                      
                      {/* 建议内容 - 竖排风格 */}
                      <div className="text-yellow-100 text-sm leading-relaxed whitespace-pre-wrap font-serif">
                        {advice || '暂无建议'}
                      </div>
                      
                      {/* 底部装饰 */}
                      <div className="mt-4 text-yellow-300 text-xs">
                        ━━━━━━ ❖ ━━━━━━
                      </div>
                    </>
                  )}
                </div>
              </div>
              
              {/* 底部流苏 */}
              <div className="flex justify-center gap-1 mt-0">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="w-1 h-4 bg-yellow-500 rounded-b-full" />
                ))}
              </div>
              
              {/* 左右挂绳 */}
              <div className="absolute -top-2 left-4 w-0.5 h-4 bg-yellow-600" />
              <div className="absolute -top-2 right-4 w-0.5 h-4 bg-yellow-600" />
            </div>
          </div>
        </div>
      )}

      {/* 操作按钮 */}
      <div className="w-full max-w-sm space-y-3">
        {/* 下一关按钮（成功且不是最后一关） */}
        {hasNextLevel && nextScene && (
          <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-xl p-4 mb-3 border-2 border-green-200">
            <div className="text-sm font-bold text-green-700 mb-2">🎉 解锁下一关！</div>
            <div className="text-xs text-gray-600 mb-3">
              第{currentSceneIndex + 2}关 · {nextScene.title}
            </div>
            <Button
              onClick={handleNextLevel}
              className="w-full bg-gradient-to-r from-green-400 to-blue-400 hover:from-green-500 hover:to-blue-500 text-white"
            >
              <ArrowRight className="w-4 h-4 mr-2" />
              挑战下一关
            </Button>
          </div>
        )}

        {/* 通关成功提示（最后一关） */}
        {isSuccessful && !hasNextLevel && (
          <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl p-4 mb-3 border-2 border-yellow-200">
            <div className="text-lg font-bold text-yellow-700 mb-1">🏆 恭喜通关！</div>
            <div className="text-xs text-gray-600">
              你已完成所有关卡，太厉害了！
            </div>
          </div>
        )}

        <div className="flex gap-3">
          <Button
            onClick={handleRestart}
            variant="outline"
            className="flex-1"
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            再玩一次
          </Button>
          
          <Button
            onClick={() => router.push('/')}
            variant="outline"
            className="flex-1"
          >
            <Home className="w-4 h-4 mr-2" />
            返回首页
          </Button>
        </div>
      </div>
    </div>
  );
}
