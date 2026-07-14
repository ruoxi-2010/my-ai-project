'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useGameStore } from '@/lib/store';
import { ChatMessage, ChatOption } from '@/lib/types';
import { getSpeakerByVoice } from '@/lib/voices';
import { Button } from '@/components/ui/button';
import { Volume2, VolumeX, ArrowLeft } from 'lucide-react';
import FavorBar from '@/components/game/FavorBar';
import ChatBubble from '@/components/game/ChatBubble';
import OptionButton from '@/components/game/OptionButton';
import Confetti from '@/components/game/Confetti';
import CrackEffect from '@/components/game/CrackEffect';

export default function PlayPage() {
  const router = useRouter();
  const store = useGameStore();
  const [isLoading, setIsLoading] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [showCrack, setShowCrack] = useState(false);
  const [displayedMessage, setDisplayedMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const { module, role, scene, language, voice, userAvatar, aiAvatar, favor, currentRound, messages, currentOptions, isGameOver, isSuccessful } = store;

  useEffect(() => {
    if (!module || !scene) {
      router.push('/');
      return;
    }
    // 开始第一轮
    if (messages.length === 0 && currentOptions.length === 0) {
      startRound();
    }
  }, [module, scene]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, displayedMessage]);

  const startRound = async () => {
    setIsLoading(true);
    try {
      const history = messages.map(m => ({ role: m.role, content: m.content }));
      
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scene: scene?.description || '',
          module,
          role,
          language,
          favor,
          round: currentRound,
          history,
        }),
      });

      const data = await response.json();
      
      // 添加AI消息
      const aiMessage: ChatMessage = {
        id: `msg-${Date.now()}`,
        role: 'assistant',
        content: data.message,
        timestamp: Date.now(),
      };
      store.addMessage(aiMessage);
      store.setOptions(data.options);

      // 打字机效果
      setIsTyping(true);
      setDisplayedMessage('');
      const text = data.message;
      let index = 0;
      const typingInterval = setInterval(() => {
        if (index < text.length) {
          setDisplayedMessage(text.slice(0, index + 1));
          index++;
        } else {
          clearInterval(typingInterval);
          setIsTyping(false);
          // 生成语音
          generateAudio(data.message);
        }
      }, 50);
    } catch (error) {
      console.error('Failed to start round:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const generateAudio = async (text: string) => {
    if (!voice) return;
    try {
      const speaker = getSpeakerByVoice(voice);
      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, speaker }),
      });
      const data = await response.json();
      if (data.audioUrl) {
        setAudioUrl(data.audioUrl);
        // 更新最后一条消息的音频URL
        const lastMsg = messages[messages.length - 1];
        if (lastMsg && lastMsg.role === 'assistant') {
          lastMsg.audioUrl = data.audioUrl;
        }
      }
    } catch (error) {
      console.error('Failed to generate audio:', error);
    }
  };

  const playAudio = () => {
    if (audioUrl) {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      const audio = new Audio(audioUrl);
      audioRef.current = audio;
      audio.play();
      setIsPlayingAudio(true);
      audio.onended = () => setIsPlayingAudio(false);
    }
  };

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlayingAudio(false);
    }
  };

  const handleOptionSelect = async (option: ChatOption) => {
    if (isLoading || isGameOver) return;

    // 添加用户消息
    const userMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: option.text,
      timestamp: Date.now(),
    };
    store.addMessage(userMessage);
    store.updateFavor(option.favorChange);
    setAudioUrl(null);
    setDisplayedMessage('');

    // 检查游戏结束条件
    const newFavor = favor + option.favorChange;
    if (newFavor <= 0) {
      // 提前失败
      store.setGameOver(false);
      setShowCrack(true);
      setTimeout(() => {
        router.push('/game/result');
      }, 2000);
      return;
    }

    if (currentRound >= 10) {
      // 10轮结束
      const success = newFavor >= 70;
      store.setGameOver(success);
      if (success) {
        setShowConfetti(true);
      } else {
        setShowCrack(true);
      }
      setTimeout(() => {
        router.push('/game/result');
      }, 2000);
      return;
    }

    // 进入下一轮
    store.nextRound();
    store.setOptions([]);
    
    // 延迟一下再开始下一轮
    setTimeout(() => {
      startNextRound(option.text);
    }, 1000);
  };

  const startNextRound = async (selectedOption: string) => {
    setIsLoading(true);
    try {
      const history = messages.map(m => ({ role: m.role, content: m.content }));
      
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scene: scene?.description || '',
          module,
          role,
          language,
          favor: favor + (currentOptions.find(o => o.text === selectedOption)?.favorChange || 0),
          round: currentRound + 1,
          history,
          selectedOption,
        }),
      });

      const data = await response.json();
      
      // 添加AI消息
      const aiMessage: ChatMessage = {
        id: `msg-${Date.now()}`,
        role: 'assistant',
        content: data.message,
        timestamp: Date.now(),
      };
      store.addMessage(aiMessage);
      store.setOptions(data.options);

      // 打字机效果
      setIsTyping(true);
      setDisplayedMessage('');
      const text = data.message;
      let index = 0;
      const typingInterval = setInterval(() => {
        if (index < text.length) {
          setDisplayedMessage(text.slice(0, index + 1));
          index++;
        } else {
          clearInterval(typingInterval);
          setIsTyping(false);
          generateAudio(data.message);
        }
      }, 50);
    } catch (error) {
      console.error('Failed to start next round:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (!module || !scene) return null;

  return (
    <div className="h-screen flex flex-col bg-gray-100">
      {/* 头部 */}
      <div className="bg-white shadow-sm px-4 py-3 flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={() => router.push('/')}>
          <ArrowLeft className="w-4 h-4 mr-1" />
          退出
        </Button>
        <div className="text-center">
          <div className="font-bold text-gray-800">
            第{scene.difficulty}关 · {scene.title}
          </div>
          <div className="text-xs text-gray-500 flex items-center justify-center gap-1">
            <span>第 {currentRound}/10 轮</span>
            <span>·</span>
            <span>{'⭐'.repeat(scene.difficulty || 1)}</span>
          </div>
        </div>
        <div className="w-16" />
      </div>

      {/* 好感度条 */}
      <div className="px-4 py-2 bg-white border-b">
        <FavorBar favor={favor} />
      </div>

      {/* 聊天区域 */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 wechat-bg">
        {messages.map((msg, index) => (
          <ChatBubble
            key={msg.id}
            message={msg}
            isLast={index === messages.length - 1}
            isTyping={isTyping && index === messages.length - 1}
            displayedText={isTyping && index === messages.length - 1 ? displayedMessage : msg.content}
            userAvatar={userAvatar?.emoji || '😊'}
            aiAvatar={aiAvatar?.emoji || '😐'}
            userAvatarUrl={userAvatar?.imageUrl}
            aiAvatarUrl={aiAvatar?.imageUrl}
            audioUrl={msg.audioUrl}
          />
        ))}
        
        {/* 加载中 */}
        {isLoading && messages.length > 0 && currentOptions.length === 0 && (
          <div className="flex items-center gap-2 text-gray-500">
            <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden">
              {aiAvatar?.imageUrl ? (
                <img src={aiAvatar.imageUrl} alt="AI" className="w-full h-full object-cover" />
              ) : (
                aiAvatar?.emoji || '😐'
              )}
            </div>
            <div className="bg-white rounded-lg px-4 py-2">
              <span className="typing-cursor">对方正在输入</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* 音频播放按钮 */}
      {audioUrl && !isTyping && (
        <div className="bg-white border-t px-4 py-2 flex justify-center">
          <Button
            onClick={isPlayingAudio ? stopAudio : playAudio}
            variant="outline"
            className="gap-2"
          >
            {isPlayingAudio ? (
              <>
                <VolumeX className="w-4 h-4" />
                停止播放
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4" />
                播放语音
              </>
            )}
          </Button>
        </div>
      )}

      {/* 选项区域 */}
      {!isTyping && currentOptions.length > 0 && !isGameOver && (
        <div className="bg-white border-t p-4 space-y-2">
          <div className="text-sm text-gray-500 text-center mb-2">
            选择你的回复：
          </div>
          <div className="grid grid-cols-1 gap-2">
            {currentOptions.map((option) => (
              <OptionButton
                key={option.id}
                option={option}
                onSelect={handleOptionSelect}
                disabled={isLoading}
              />
            ))}
          </div>
        </div>
      )}

      {/* 成功撒花效果 */}
      {showConfetti && <Confetti />}
      
      {/* 失败破碎效果 */}
      {showCrack && <CrackEffect />}
    </div>
  );
}
