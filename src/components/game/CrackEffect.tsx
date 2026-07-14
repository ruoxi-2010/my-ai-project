'use client';

export default function CrackEffect() {
  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {/* 破碎效果 */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="relative">
          {/* 裂纹 */}
          <svg
            className="absolute inset-0 w-full h-full animate-crack"
            viewBox="0 0 200 200"
          >
            <path
              d="M100,100 L80,60 L90,40 L70,20"
              stroke="#666"
              strokeWidth="2"
              fill="none"
              opacity="0.8"
            />
            <path
              d="M100,100 L120,70 L140,80 L160,60"
              stroke="#666"
              strokeWidth="2"
              fill="none"
              opacity="0.8"
            />
            <path
              d="M100,100 L90,130 L70,150 L60,180"
              stroke="#666"
              strokeWidth="2"
              fill="none"
              opacity="0.8"
            />
            <path
              d="M100,100 L130,120 L150,140 L170,160"
              stroke="#666"
              strokeWidth="2"
              fill="none"
              opacity="0.8"
            />
          </svg>
          
          {/* 碎片 */}
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              className="absolute w-8 h-8 bg-gray-400 animate-crack"
              style={{
                left: `${50 + Math.cos(i * Math.PI / 4) * 30}%`,
                top: `${50 + Math.sin(i * Math.PI / 4) * 30}%`,
                transform: `rotate(${i * 45}deg)`,
                animationDelay: `${i * 0.1}s`,
                clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)',
              }}
            />
          ))}
        </div>
      </div>

      {/* 失败文字 */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-6xl animate-bounce-in">
          💔
        </div>
      </div>
    </div>
  );
}
