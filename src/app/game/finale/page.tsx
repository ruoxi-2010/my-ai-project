'use client';

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useGameStore } from '@/lib/store';
import Confetti from '@/components/game/Confetti';

export default function FinalePage() {
  const router = useRouter();
  const { module, totalFavor, achievements } = useGameStore();
  const [showConfetti, setShowConfetti] = useState(true);

  useEffect(() => {
    // 3秒后停止撒花
    const timer = setTimeout(() => setShowConfetti(false), 3000);
    return () => clearTimeout(timer);
  }, []);

  // 计算勋章等级
  const getMedalLevel = (favor: number) => {
    if (favor >= 95) return { level: 'gold', label: '金牌', color: 'from-yellow-400 to-yellow-600' };
    if (favor >= 85) return { level: 'silver', label: '银牌', color: 'from-gray-300 to-gray-500' };
    return { level: 'bronze', label: '铜牌', color: 'from-orange-400 to-orange-600' };
  };

  // 根据模块获取证书信息
  const getCertificateInfo = () => {
    const medal = getMedalLevel(totalFavor);
    
    if (module === 'friend') {
      return {
        title: '友谊勋章',
        subtitle: 'Friendship Medal',
        icon: '🤝',
        description: '你已成功通关朋友模块，展现了出色的沟通能力和友谊智慧！',
        medalLabel: medal.label,
        medalColor: medal.color,
        quote: '真正的友谊，不在于天天联系，而在于需要时你在。',
        achievement: totalFavor === 100 ? '最佳损友' : '友谊达人',
      };
    } else if (module === 'parent') {
      return {
        title: '成长证书',
        subtitle: 'Growth Certificate',
        icon: '🌱',
        description: '你已成功通关父母模块，展现了成熟的理解和沟通能力！',
        medalLabel: medal.label,
        medalColor: medal.color,
        quote: '理解父母的唠叨，是成长的第一步。',
        achievement: totalFavor === 100 ? '贴心小棉袄' : '孝顺孩子',
      };
    } else {
      return {
        title: '爱情证书',
        subtitle: 'Love Certificate',
        icon: '💕',
        description: '你已成功通关伴侣模块，展现了甜蜜的经营智慧！',
        medalLabel: medal.label,
        medalColor: medal.color,
        quote: '陪伴，是最长情的告白。',
        achievement: totalFavor === 100 ? '完美恋人' : '甜蜜恋人',
      };
    }
  };

  const certInfo = getCertificateInfo();

  // 使用useMemo生成闪光位置，避免在渲染时使用Math.random
  const sparklePositions = useMemo(() => {
    return [...Array(20)].map(() => ({
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      delay: `${Math.random() * 2}s`,
      duration: `${1 + Math.random() * 2}s`,
    }));
  }, []);

  const handleShare = () => {
    // 生成分享图片的逻辑
    alert('分享功能已触发！可以生成精美的分享图片。');
  };

  const handlePlayAgain = () => {
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-500 via-pink-500 to-red-500 flex items-center justify-center p-4 relative overflow-hidden">
      {/* 撒花效果 */}
      {showConfetti && <Confetti />}

      {/* 闪光效果 */}
      <div className="absolute inset-0 pointer-events-none">
        {sparklePositions.map((pos, i) => (
          <div
            key={i}
            className="absolute w-2 h-2 bg-white rounded-full animate-ping"
            style={{
              left: pos.left,
              top: pos.top,
              animationDelay: pos.delay,
              animationDuration: pos.duration,
            }}
          />
        ))}
      </div>

      {/* 证书卡片 */}
      <div className="relative z-10 bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full animate-scale-in">
        {/* 顶部图标 */}
        <div className="text-center mb-6">
          <div className="text-6xl mb-2 animate-bounce">{certInfo.icon}</div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            {certInfo.title}
          </h1>
          <p className="text-sm text-gray-500 mt-1">{certInfo.subtitle}</p>
        </div>

        {/* 勋章 */}
        <div className="flex justify-center mb-6">
          <div className={`w-24 h-24 rounded-full bg-gradient-to-br ${certInfo.medalColor} flex items-center justify-center shadow-lg animate-pulse`}>
            <div className="text-white text-center">
              <div className="text-3xl font-bold">{certInfo.medalLabel}</div>
              <div className="text-xs">勋章</div>
            </div>
          </div>
        </div>

        {/* 描述 */}
        <p className="text-center text-gray-700 mb-4">{certInfo.description}</p>

        {/* 好感度 */}
        <div className="bg-gradient-to-r from-pink-100 to-purple-100 rounded-xl p-4 mb-4">
          <div className="text-center">
            <div className="text-sm text-gray-600">最终好感度</div>
            <div className="text-4xl font-bold text-pink-600">{totalFavor}</div>
          </div>
        </div>

        {/* 成就 */}
        <div className="bg-gradient-to-r from-yellow-100 to-orange-100 rounded-xl p-4 mb-4">
          <div className="text-center">
            <div className="text-sm text-gray-600">获得成就</div>
            <div className="text-2xl font-bold text-orange-600">{certInfo.achievement}</div>
          </div>
        </div>

        {/* 金句 */}
        <div className="bg-gray-50 rounded-xl p-4 mb-6 border-l-4 border-pink-500">
          <p className="text-gray-700 italic text-center">"{certInfo.quote}"</p>
        </div>

        {/* 按钮 */}
        <div className="space-y-3">
          <button
            onClick={handleShare}
            className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all"
          >
            📸 分享成就
          </button>
          <button
            onClick={handlePlayAgain}
            className="w-full py-3 bg-gray-100 text-gray-700 rounded-xl font-semibold hover:bg-gray-200 transition-all"
          >
            🏠 返回首页
          </button>
        </div>
      </div>

      <style jsx>{`
        @keyframes scale-in {
          from {
            transform: scale(0.5);
            opacity: 0;
          }
          to {
            transform: scale(1);
            opacity: 1;
          }
        }
        .animate-scale-in {
          animation: scale-in 0.5s ease-out;
        }
      `}</style>
    </div>
  );
}
