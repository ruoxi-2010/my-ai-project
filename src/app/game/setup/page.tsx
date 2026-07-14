'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useGameStore } from '@/lib/store';
import { getScenesByModule } from '@/lib/scenes';
import { getAvatarsByModule, getAIAvatar } from '@/lib/avatars';
import { getVoiceOptionsByModule } from '@/lib/voices';
import { RoleType, LanguageType, VoiceType, Scene, Avatar } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, ArrowRight } from 'lucide-react';

type SetupStep = 'role' | 'scene' | 'settings' | 'avatar';

export default function SetupPage() {
  const router = useRouter();
  const store = useGameStore();
  const [step, setStep] = useState<SetupStep>('role');
  const [selectedRole, setSelectedRole] = useState<RoleType>(store.role);
  const [selectedScene, setSelectedScene] = useState<Scene | null>(store.scene);
  const [selectedLanguage, setSelectedLanguage] = useState<LanguageType>(store.language);
  const [selectedVoice, setSelectedVoice] = useState<VoiceType | null>(store.voice);
  const [selectedAvatar, setSelectedAvatar] = useState<Avatar | null>(store.userAvatar);

  const gameModule = store.module;

  useEffect(() => {
    if (!gameModule) {
      router.push('/');
    }
  }, [gameModule, router]);

  if (!gameModule) return null;

  const scenes = getScenesByModule(gameModule);
  const avatars = getAvatarsByModule(gameModule, selectedRole || undefined);
  const voices = getVoiceOptionsByModule(gameModule);
  const needsRoleSelection = gameModule === 'parent' || gameModule === 'partner';

  const handleNext = () => {
    if (step === 'role') {
      if (needsRoleSelection && !selectedRole) return;
      setStep('scene');
    } else if (step === 'scene') {
      if (!selectedScene) return;
      setStep('settings');
    } else if (step === 'settings') {
      if (!selectedVoice) return;
      setStep('avatar');
    } else if (step === 'avatar') {
      if (!selectedAvatar) return;
      // 保存所有设置
      if (selectedRole) store.setRole(selectedRole);
      if (selectedScene) store.setScene(selectedScene);
      store.setLanguage(selectedLanguage);
      if (selectedVoice) store.setVoice(selectedVoice);
      if (selectedAvatar) store.setUserAvatar(selectedAvatar);
      // 设置AI头像
      const aiAvatar = getAIAvatar(gameModule, selectedRole || undefined);
      store.setAIAvatar(aiAvatar);
      // 开始游戏
      router.push('/game/play');
    }
  };

  const handleBack = () => {
    if (step === 'role') {
      router.push('/');
    } else if (step === 'scene') {
      setStep(needsRoleSelection ? 'role' : 'scene');
      if (!needsRoleSelection) setStep('settings');
    } else if (step === 'settings') {
      setStep('scene');
    } else if (step === 'avatar') {
      setStep('settings');
    }
  };

  const getStepTitle = () => {
    switch (step) {
      case 'role': return '选择你的角色';
      case 'scene': return '选择场景';
      case 'settings': return '设置';
      case 'avatar': return '选择头像';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-orange-50 p-4">
      <div className="max-w-2xl mx-auto">
        {/* 头部 */}
        <div className="flex items-center justify-between mb-6">
          <Button variant="ghost" onClick={handleBack}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            返回
          </Button>
          <h1 className="text-xl font-bold text-gray-800">{getStepTitle()}</h1>
          <div className="w-20" />
        </div>

        {/* 进度条 */}
        <div className="flex gap-2 mb-8">
          {['role', 'scene', 'settings', 'avatar'].map((s, i) => (
            <div
              key={s}
              className={`h-1 flex-1 rounded-full transition-colors ${
                i <= ['role', 'scene', 'settings', 'avatar'].indexOf(step)
                  ? 'bg-pink-400'
                  : 'bg-gray-200'
              }`}
            />
          ))}
        </div>

        {/* 步骤内容 */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="text-center text-lg">
              {getStepTitle()}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {/* 角色选择 */}
            {step === 'role' && needsRoleSelection && (
              <div className="grid grid-cols-2 gap-4">
                {gameModule === 'parent' ? (
                  <>
                    <button
                      onClick={() => setSelectedRole('parent')}
                      className={`p-6 rounded-xl border-2 transition-all ${
                        selectedRole === 'parent'
                          ? 'border-pink-400 bg-pink-50'
                          : 'border-gray-200 hover:border-pink-200'
                      }`}
                    >
                      <div className="text-4xl mb-2">👨‍👩‍👧</div>
                      <div className="font-bold">扮演父母</div>
                      <div className="text-sm text-gray-500 mt-1">哄你的孩子</div>
                    </button>
                    <button
                      onClick={() => setSelectedRole('teenager')}
                      className={`p-6 rounded-xl border-2 transition-all ${
                        selectedRole === 'teenager'
                          ? 'border-pink-400 bg-pink-50'
                          : 'border-gray-200 hover:border-pink-200'
                      }`}
                    >
                      <div className="text-4xl mb-2">🧑</div>
                      <div className="font-bold">扮演子女</div>
                      <div className="text-sm text-gray-500 mt-1">哄你的父母</div>
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => setSelectedRole('boyfriend')}
                      className={`p-6 rounded-xl border-2 transition-all ${
                        selectedRole === 'boyfriend'
                          ? 'border-pink-400 bg-pink-50'
                          : 'border-gray-200 hover:border-pink-200'
                      }`}
                    >
                      <div className="text-4xl mb-2">🤵</div>
                      <div className="font-bold">扮演男朋友</div>
                      <div className="text-sm text-gray-500 mt-1">哄你的女朋友</div>
                    </button>
                    <button
                      onClick={() => setSelectedRole('girlfriend')}
                      className={`p-6 rounded-xl border-2 transition-all ${
                        selectedRole === 'girlfriend'
                          ? 'border-pink-400 bg-pink-50'
                          : 'border-gray-200 hover:border-pink-200'
                      }`}
                    >
                      <div className="text-4xl mb-2">👰</div>
                      <div className="font-bold">扮演女朋友</div>
                      <div className="text-sm text-gray-500 mt-1">哄你的男朋友</div>
                    </button>
                  </>
                )}
              </div>
            )}

            {step === 'role' && !needsRoleSelection && (
              <div className="text-center py-8">
                <div className="text-6xl mb-4">👫</div>
                <p className="text-gray-600">朋友模块无需选择角色</p>
                <p className="text-sm text-gray-400 mt-2">直接选择场景开始游戏</p>
              </div>
            )}

            {/* 场景选择 - 只显示第1关 */}
            {step === 'scene' && (
              <div className="text-center py-4">
                <div className="mb-4">
                  <div className="text-6xl mb-3">{scenes[0].emoji}</div>
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <span className="text-lg font-bold text-pink-500">
                      第1关
                    </span>
                    <span className="text-sm">
                      {'⭐'.repeat(scenes[0].difficulty || 1)}
                    </span>
                  </div>
                  <div className="text-lg font-medium mb-2">{scenes[0].title}</div>
                  <div className="text-sm text-gray-500">
                    完成本关后解锁下一关
                  </div>
                </div>
                <button
                  onClick={() => setSelectedScene(scenes[0])}
                  className={`w-full p-4 rounded-xl border-2 transition-all ${
                    selectedScene?.id === scenes[0].id
                      ? 'border-pink-400 bg-pink-50'
                      : 'border-gray-200 hover:border-pink-200'
                  }`}
                >
                  <div className="font-medium text-pink-600">选择本关</div>
                </button>
              </div>
            )}

            {/* 设置 */}
            {step === 'settings' && (
              <div className="space-y-6">
                {/* 语言选择 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    语言
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => setSelectedLanguage('zh')}
                      className={`p-3 rounded-lg border-2 transition-all ${
                        selectedLanguage === 'zh'
                          ? 'border-pink-400 bg-pink-50'
                          : 'border-gray-200 hover:border-pink-200'
                      }`}
                    >
                      中文
                    </button>
                    <button
                      onClick={() => setSelectedLanguage('en')}
                      className={`p-3 rounded-lg border-2 transition-all ${
                        selectedLanguage === 'en'
                          ? 'border-pink-400 bg-pink-50'
                          : 'border-gray-200 hover:border-pink-200'
                      }`}
                    >
                      English
                    </button>
                  </div>
                </div>

                {/* 声音选择 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    对方声音
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {voices.map((voice) => (
                      <button
                        key={voice.id}
                        onClick={() => setSelectedVoice(voice.id)}
                        className={`p-3 rounded-lg border-2 transition-all ${
                          selectedVoice === voice.id
                            ? 'border-pink-400 bg-pink-50'
                            : 'border-gray-200 hover:border-pink-200'
                        }`}
                      >
                        {voice.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 头像选择 */}
            {step === 'avatar' && (
              <div className="grid grid-cols-4 gap-3">
                {avatars.map((avatar) => (
                  <button
                    key={avatar.id}
                    onClick={() => setSelectedAvatar(avatar)}
                    className={`p-3 rounded-xl border-2 transition-all text-center ${
                      selectedAvatar?.id === avatar.id
                        ? 'border-pink-400 bg-pink-50'
                        : 'border-gray-200 hover:border-pink-200'
                    }`}
                  >
                    {avatar.imageUrl ? (
                      <img 
                        src={avatar.imageUrl} 
                        alt={avatar.name}
                        className="w-16 h-16 rounded-full mx-auto mb-1 object-cover"
                      />
                    ) : (
                      <div className="text-3xl mb-1">{avatar.emoji}</div>
                    )}
                    <div className="text-xs text-gray-600">{avatar.name}</div>
                  </button>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* 下一步按钮 */}
        <div className="mt-6 flex justify-center">
          <Button
            onClick={handleNext}
            className="bg-pink-400 hover:bg-pink-500 text-white px-8"
            disabled={
              (step === 'role' && needsRoleSelection && !selectedRole) ||
              (step === 'scene' && !selectedScene) ||
              (step === 'settings' && !selectedVoice) ||
              (step === 'avatar' && !selectedAvatar)
            }
          >
            {step === 'avatar' ? '开始游戏' : '下一步'}
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </div>
    </div>
  );
}
