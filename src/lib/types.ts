export type ModuleType = 'friend' | 'parent' | 'partner';

export type RoleType = 
  | 'parent' 
  | 'teenager' 
  | 'girlfriend' 
  | 'boyfriend' 
  | null;

export type LanguageType = 'zh' | 'en';

export type VoiceType = 
  | 'young_male' 
  | 'young_female' 
  | 'middle_male' 
  | 'middle_female';

export interface Avatar {
  id: string;
  name: string;
  emoji: string;
  imageUrl?: string;
  module: ModuleType;
}

export interface Scene {
  id: string;
  title: string;
  description: string;
  module: ModuleType;
  difficulty?: number;
  emoji?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  audioUrl?: string;
  timestamp: number;
}

export interface ChatOption {
  id: string;
  text: string;
  type: 'correct' | 'wrong' | 'funny';
  favorChange: number;
}

export interface GameRound {
  round: number;
  aiMessage: string;
  audioUrl?: string;
  options: ChatOption[];
  selectedOption?: ChatOption;
}

export interface GameState {
  module: ModuleType | null;
  role: RoleType;
  scene: Scene | null;
  language: LanguageType;
  voice: VoiceType | null;
  userAvatar: Avatar | null;
  aiAvatar: Avatar | null;
  favor: number;
  totalFavor: number;
  currentRound: number;
  messages: ChatMessage[];
  currentOptions: ChatOption[];
  isGameOver: boolean;
  isSuccessful: boolean;
  advice?: string;
  achievements: string[];
}

export interface AIResponse {
  message: string;
  options: ChatOption[];
  favorChange: number;
}
