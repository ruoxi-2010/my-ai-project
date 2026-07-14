'use client';

import { ChatMessage } from '@/lib/types';
import { Volume2 } from 'lucide-react';

interface ChatBubbleProps {
  message: ChatMessage;
  isLast: boolean;
  isTyping: boolean;
  displayedText: string;
  userAvatar: string;
  aiAvatar: string;
  userAvatarUrl?: string;
  aiAvatarUrl?: string;
  audioUrl?: string;
}

export default function ChatBubble({
  message,
  isLast,
  isTyping,
  displayedText,
  userAvatar,
  aiAvatar,
  userAvatarUrl,
  aiAvatarUrl,
  audioUrl,
}: ChatBubbleProps) {
  const isUser = message.role === 'user';

  return (
    <div className={`flex gap-2 ${isUser ? 'flex-row-reverse' : 'flex-row'} animate-bounce-in`}>
      {/* 头像 */}
      <div className={`w-10 h-10 rounded-full flex items-center justify-center text-xl flex-shrink-0 overflow-hidden ${
        isUser ? 'bg-green-100' : 'bg-gray-200'
      }`}>
        {isUser ? (
          userAvatarUrl ? (
            <img src={userAvatarUrl} alt="用户" className="w-full h-full object-cover" />
          ) : (
            userAvatar
          )
        ) : (
          aiAvatarUrl ? (
            <img src={aiAvatarUrl} alt="AI" className="w-full h-full object-cover" />
          ) : (
            aiAvatar
          )
        )}
      </div>

      {/* 消息气泡 */}
      <div className={`max-w-[70%] flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
        <div
          className={`px-4 py-2 rounded-2xl shadow-sm ${
            isUser
              ? 'wechat-bubble-right text-white'
              : 'wechat-bubble-left text-gray-800'
          }`}
        >
          <p className="text-sm leading-relaxed">
            {isLast && isTyping ? (
              <>
                {displayedText}
                <span className="typing-cursor" />
              </>
            ) : (
              message.content
            )}
          </p>
        </div>
        
        {/* 语音播放按钮 - 放在对方文字下方 */}
        {!isUser && audioUrl && (
          <button
            onClick={() => {
              const audio = new Audio(audioUrl);
              audio.play();
            }}
            className="mt-1 flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600"
          >
            <Volume2 className="w-3 h-3" />
            <span>语音</span>
          </button>
        )}
      </div>
    </div>
  );
}
