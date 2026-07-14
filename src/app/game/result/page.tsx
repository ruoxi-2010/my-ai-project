'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useGameStore } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Home, Share2, Download, RotateCcw, ArrowRight } from 'lucide-react';
import Confetti from '@/components/game/Confetti';
import CrackEffect from '@/components/game/CrackEffect';
import { getScenesByModule } from '@/lib/scenes';

// Toast 组件
function Toast({ message, type }: { message: string; type: 'success' | 'info' }) {
  return (
    <div className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-full shadow-lg animate-bounce-in ${
      type === 'success' ? 'bg-green-500 text-white' : 'bg-blue-500 text-white'
    }`}>
      {message}
    </div>
  );
}

export default function ResultPage() {
  const router = useRouter();
  const store = useGameStore();
  const [advice, setAdvice] = useState<string>('');
  const [isLoadingAdvice, setIsLoadingAdvice] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' } | null>(null);

  const { module, scene, favor, isSuccessful, aiAvatar, role, language, messages, resetGame, setAdvice: setStoreAdvice } = store;

  // 获取当前模块的场景列表
  const moduleScenes = module ? getScenesByModule(module) : [];
  
  // 计算当前关卡索引
  const currentSceneIndex = scene ? moduleScenes.findIndex(s => s.id === scene.id) : 0;
  const hasNextLevel = isSuccessful && currentSceneIndex < moduleScenes.length - 1;
  const nextScene = hasNextLevel ? moduleScenes[currentSceneIndex + 1] : null;

  useEffect(() => {
    if (!module || !store.isGameOver) {
      router.push('/');
      return;
    }

    // 如果成功，生成沟通建议
    if (isSuccessful) {
      generateAdvice();
    }

    // 保存游戏记录
    saveGameRecord();
  }, [module, store.isGameOver]);

  // 保存游戏记录
  const saveGameRecord = async () => {
    try {
      // 检查是否登录
      const authRes = await fetch('/api/auth/me', {
        credentials: 'include',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token') || ''}`,
        },
      });

      if (!authRes.ok) {
        // 未登录，显示提示
        setToast({ message: '登录后可保存你的游戏记录', type: 'info' });
        setTimeout(() => setToast(null), 3000);
        return;
      }

      // 已登录，保存游戏记录
      const scenario = scene?.title || '未知场景';
      const result = isSuccessful ? 'success' : 'failure';

      const saveRes = await fetch('/api/game-records', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('auth_token') || ''}`,
        },
        body: JSON.stringify({
          scenario,
          finalScore: favor,
          result,
        }),
      });

      if (saveRes.ok) {
        setToast({ message: '您的游戏记录已经保存', type: 'success' });
        setTimeout(() => setToast(null), 3000);
      }
    } catch (error) {
      console.error('Save game record error:', error);
    }
  };

  const generateAdvice = async () => {
    setIsLoadingAdvice(true);
    try {
      const history = messages.map(m => `${m.role === 'user' ? '用户' : '对方'}: ${m.content}`).join('\n');
      const sceneDesc = scene?.description || '';
      
      // 根据模块生成不同的prompt
      let prompt = '';
      if (module === 'parent') {
        prompt = `请根据以下亲子对话场景，生成一段道理化的沟通锦囊。

场景：${sceneDesc}

要求：
1. 结合生活实际，用具体的生活例子说明道理
2. 语言要有哲理感，像长辈的人生智慧
3. 先点明这个场景背后的亲子关系本质
4. 给出2-3条道理化的建议，每条结合生活实例
5. 结尾用一句有哲理的话收尾
6. 总字数控制在120-180字
7. 避免说教感，用"就像..."、"生活中..."等自然表达`;
      } else if (module === 'friend') {
        prompt = `请根据以下朋友间的对话场景，生成一段关于友谊的沟通锦囊。

场景：${sceneDesc}

要求：
1. 结合生活实际，用朋友间的真实例子说明道理
2. 语言要有温度，像老友之间的真诚分享
3. 先点明这个场景背后的友谊本质
4. 给出2-3条关于维护友谊的道理，每条结合生活实例
5. 结尾用一句关于友谊的金句收尾
6. 总字数控制在120-180字
7. 避免说教感，用"朋友之间..."、"真正的友谊..."等自然表达`;
      } else {
        prompt = `请根据以下情侣间的对话场景，生成一段关于爱情的沟通锦囊。

场景：${sceneDesc}

要求：
1. 结合生活实际，用情侣间的真实例子说明道理
2. 语言要有温度，像过来人的真诚分享
3. 先点明这个场景背后的爱情本质
4. 给出2-3条关于经营感情的道理，每条结合生活实例
5. 结尾用一句关于爱情的金句收尾
6. 总字数控制在120-180字
7. 避免说教感，用"感情中..."、"好的爱情..."等自然表达`;
      }

      prompt += `\n\n对话内容：\n${history}`;
      
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scene: sceneDesc,
          module,
          role,
          language,
          favor,
          round: 11, // 标记为生成建议
          history: [{ role: 'user', content: prompt }],
        }),
      });

      const data = await response.json();
      setAdvice(data.message);
      setStoreAdvice(data.message); // 同时保存到store
    } catch (error) {
      console.error('Failed to generate advice:', error);
      // 根据模块设置不同的默认建议
      let defaultAdvice = '';
      if (module === 'parent') {
        defaultAdvice = '孩子想养宠物，本质上是想学习责任和付出。就像种一棵树，不在于开始的热情，而在于日复一日的浇灌。答应之前先想想：我能坚持多久？能做到什么程度？用行动证明自己，比用承诺说服别人更有力量。';
      } else if (module === 'friend') {
        defaultAdvice = '朋友之间，最珍贵的不是锦上添花，而是雪中送炭。真正的友谊，不在于天天联系，而在于需要时你在。迟到的道歉，不如及时的陪伴。';
      } else {
        defaultAdvice = '感情中，最动人的不是甜言蜜语，而是行动。好的爱情，不是找到完美的人，而是学会用完美的眼光看待不完美的人。陪伴，是最长情的告白。';
      }
      setAdvice(defaultAdvice);
      setStoreAdvice(defaultAdvice); // 同时保存到store
    } finally {
      setIsLoadingAdvice(false);
    }
  };

  const handleRestart = () => {
    resetGame();
    router.push('/');
  };

  const handleShare = async () => {
    const shareText = isSuccessful
      ? `我在哄哄模拟器中成功哄好了${module === 'friend' ? '朋友' : module === 'parent' ? '父母' : '伴侣'}！好感度${favor}分，你也来试试吧！`
      : `我在哄哄模拟器中没能哄好${module === 'friend' ? '朋友' : module === 'parent' ? '父母' : '伴侣'}...好感度只有${favor}分，你能做到吗？`;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: '哄哄模拟器',
          text: shareText,
          url: window.location.origin,
        });
      } catch {
        // 用户取消分享
      }
    } else {
      // 复制到剪贴板
      navigator.clipboard.writeText(shareText);
      alert('已复制到剪贴板！');
    }
  };

  if (!module || !store.isGameOver) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-orange-50 flex flex-col items-center justify-center p-4">
      {/* Toast 提示 */}
      {toast && <Toast message={toast.message} type={toast.type} />}

      {/* 成功/失败效果 */}
      {isSuccessful && <Confetti />}
      {!isSuccessful && <CrackEffect />}

      {/* 结果卡片 */}
      <Card className="w-full max-w-md shadow-2xl animate-bounce-in">
        <CardContent className="p-8 text-center">
          {/* 头像动画 */}
          <div className={`text-8xl mb-6 ${isSuccessful ? 'animate-jump' : 'animate-stomp'}`}>
            {aiAvatar?.emoji || '😐'}
          </div>

          {/* 结果标题 */}
          <h1 className={`text-3xl font-bold mb-2 ${isSuccessful ? 'text-green-500' : 'text-red-500'}`}>
            {isSuccessful ? '哄好了！' : '没哄好...'}
          </h1>

          <p className="text-gray-500 mb-6">
            {isSuccessful
              ? '你成功安抚了对方的情绪！'
              : '对方还是很生气，再试试吧！'}
          </p>

          {/* 好感度 */}
          <div className="bg-gray-50 rounded-xl p-4 mb-6">
            <div className="text-sm text-gray-500 mb-1">最终好感度</div>
            <div className={`text-4xl font-bold ${isSuccessful ? 'text-green-500' : 'text-red-500'}`}>
              {favor}
            </div>
            <div className="text-xs text-gray-400 mt-1">
              {favor >= 70 ? '完美！' : favor >= 50 ? '还不错' : favor >= 30 ? '继续努力' : '需要加油'}
            </div>
          </div>

          {/* 查看沟通锦囊按钮 - 等待建议生成完成 */}
          {isSuccessful && !isLoadingAdvice && (
            <Button
              onClick={() => router.push('/game/advice')}
              className="w-full mb-6 bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white"
            >
              🏆 查看沟通锦囊
            </Button>
          )}
          {isSuccessful && isLoadingAdvice && (
            <div className="w-full mb-6 py-3 text-center text-gray-500 animate-pulse">
              正在生成沟通锦囊...
            </div>
          )}

          {/* 操作按钮 */}
          <div className="space-y-3">
            {/* 下一关按钮（成功且不是最后一关） */}
            {hasNextLevel && nextScene && (
              <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-xl p-4 mb-3 border-2 border-green-200">
                <div className="text-sm font-bold text-green-700 mb-2">🎉 解锁下一关！</div>
                <div className="text-xs text-gray-600 mb-3">
                  第{currentSceneIndex + 2}关 · {nextScene.title}
                </div>
                <Button
                  onClick={() => {
                    // 保留模块和角色，重置游戏状态，直接进入下一关
                    const currentModule = module;
                    const currentRole = role;
                    const nextSceneData = nextScene;
                    resetGame();
                    store.setModule(currentModule);
                    if (currentRole) store.setRole(currentRole);
                    store.setScene(nextSceneData);
                    // 直接跳转到游戏页面，跳过设置页面
                    router.push('/game/play');
                  }}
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
                <div className="text-xs text-gray-600 mb-3">
                  你已完成所有关卡，太厉害了！
                </div>
                <Button
                  onClick={() => {
                    // 添加成就
                    store.addAchievement('first_clear');
                    if (favor === 100) {
                      store.addAchievement('perfect_clear');
                    }
                    // 跳转到惊喜结尾页面
                    router.push('/game/finale');
                  }}
                  className="w-full bg-gradient-to-r from-yellow-400 to-orange-400 hover:from-yellow-500 hover:to-orange-500 text-white"
                >
                  🎁 查看惊喜结尾
                </Button>
              </div>
            )}

            <Button
              onClick={handleShare}
              className="w-full bg-pink-400 hover:bg-pink-500 text-white"
            >
              <Share2 className="w-4 h-4 mr-2" />
              分享结果
            </Button>
            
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
        </CardContent>
      </Card>
    </div>
  );
}
