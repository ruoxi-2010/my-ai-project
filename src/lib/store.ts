'use client';

import { create } from 'zustand';
import { 
  GameState, 
  ModuleType, 
  RoleType, 
  LanguageType, 
  VoiceType, 
  Avatar, 
  Scene, 
  ChatMessage, 
  ChatOption 
} from './types';

interface GameStore extends GameState {
  setModule: (module: ModuleType) => void;
  setRole: (role: RoleType) => void;
  setScene: (scene: Scene) => void;
  setLanguage: (language: LanguageType) => void;
  setVoice: (voice: VoiceType) => void;
  setUserAvatar: (avatar: Avatar) => void;
  setAIAvatar: (avatar: Avatar) => void;
  addMessage: (message: ChatMessage) => void;
  setOptions: (options: ChatOption[]) => void;
  updateFavor: (change: number) => void;
  nextRound: () => void;
  setGameOver: (successful: boolean) => void;
  setAdvice: (advice: string) => void;
  addAchievement: (achievement: string) => void;
  resetGame: () => void;
}

const initialState: GameState = {
  module: null,
  role: null,
  scene: null,
  language: 'zh',
  voice: null,
  userAvatar: null,
  aiAvatar: null,
  favor: 20,
  totalFavor: 0,
  currentRound: 1,
  messages: [],
  currentOptions: [],
  isGameOver: false,
  isSuccessful: false,
  advice: undefined,
  achievements: [],
};

export const useGameStore = create<GameStore>((set) => ({
  ...initialState,

  setModule: (module) => set({ module }),
  setRole: (role) => set({ role }),
  setScene: (scene) => set({ scene }),
  setLanguage: (language) => set({ language }),
  setVoice: (voice) => set({ voice }),
  setUserAvatar: (userAvatar) => set({ userAvatar }),
  setAIAvatar: (aiAvatar) => set({ aiAvatar }),
  
  addMessage: (message) => set((state) => ({ 
    messages: [...state.messages, message] 
  })),
  
  setOptions: (options) => set({ currentOptions: options }),
  
  updateFavor: (change) => set((state) => {
    const newFavor = Math.max(0, Math.min(100, state.favor + change));
    return { 
      favor: newFavor,
      totalFavor: state.totalFavor + change
    };
  }),
  
  nextRound: () => set((state) => ({ 
    currentRound: state.currentRound + 1 
  })),
  
  setGameOver: (successful) => set({ 
    isGameOver: true, 
    isSuccessful: successful 
  }),
  
  setAdvice: (advice) => set({ advice }),
  
  addAchievement: (achievement) => set((state) => ({
    achievements: state.achievements.includes(achievement) 
      ? state.achievements 
      : [...state.achievements, achievement]
  })),
  
  resetGame: () => set(initialState),
}));
