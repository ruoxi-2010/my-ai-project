'use client';

import { useEffect, useState } from 'react';

interface FavorBarProps {
  favor: number;
}

export default function FavorBar({ favor }: FavorBarProps) {
  const [displayFavor, setDisplayFavor] = useState(favor);
  const [isJumping, setIsJumping] = useState(false);
  const [prevFavor, setPrevFavor] = useState(favor);

  useEffect(() => {
    if (favor !== prevFavor) {
      setIsJumping(true);
      // 数字跳动动画
      const start = prevFavor;
      const end = favor;
      const duration = 500;
      const startTime = Date.now();

      const animate = () => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const current = Math.round(start + (end - start) * progress);
        setDisplayFavor(current);

        if (progress < 1) {
          requestAnimationFrame(animate);
        } else {
          setTimeout(() => setIsJumping(false), 200);
        }
      };

      requestAnimationFrame(animate);
      setPrevFavor(favor);
    }
  }, [favor, prevFavor]);

  const getColor = () => {
    if (favor < 30) return 'bg-red-400';
    if (favor < 60) return 'bg-yellow-400';
    return 'bg-green-400';
  };

  const getChangeIndicator = () => {
    const change = favor - prevFavor;
    if (change > 0) return <span className="text-green-500 text-xs ml-2">+{change}</span>;
    if (change < 0) return <span className="text-red-500 text-xs ml-2">{change}</span>;
    return null;
  };

  return (
    <div className="flex items-center gap-3">
      <span className="text-sm text-gray-600 whitespace-nowrap">好感度</span>
      <div className="flex-1 h-4 bg-gray-200 rounded-full overflow-hidden">
        <div
          className={`h-full favor-bar ${getColor()} rounded-full`}
          style={{ width: `${favor}%` }}
        />
      </div>
      <span className={`text-sm font-bold ${isJumping ? 'number-jump' : ''}`}>
        {displayFavor}
      </span>
      {getChangeIndicator()}
    </div>
  );
}
