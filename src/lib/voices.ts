import { VoiceType, ModuleType } from './types';

export interface VoiceOption {
  id: VoiceType;
  label: string;
  speaker: string;
}

export const voiceOptions: Record<string, VoiceOption[]> = {
  friend: [
    { id: 'young_male', label: '年轻男声', speaker: 'zh_male_m191_uranus_bigtts' },
    { id: 'young_female', label: '年轻女声', speaker: 'zh_female_xiaohe_uranus_bigtts' },
  ],
  parent: [
    { id: 'young_male', label: '年轻男声', speaker: 'zh_male_m191_uranus_bigtts' },
    { id: 'young_female', label: '年轻女声', speaker: 'zh_female_xiaohe_uranus_bigtts' },
    { id: 'middle_male', label: '中年男声', speaker: 'zh_male_taocheng_uranus_bigtts' },
    { id: 'middle_female', label: '中年女声', speaker: 'zh_female_vv_uranus_bigtts' },
  ],
  partner: [
    { id: 'young_male', label: '年轻男声', speaker: 'zh_male_m191_uranus_bigtts' },
    { id: 'young_female', label: '年轻女声', speaker: 'zh_female_xiaohe_uranus_bigtts' },
  ],
};

export const getVoiceOptionsByModule = (module: ModuleType): VoiceOption[] => {
  return voiceOptions[module] || voiceOptions.friend;
};

export const getSpeakerByVoice = (voice: VoiceType): string => {
  const voiceMap: Record<VoiceType, string> = {
    young_male: 'zh_male_m191_uranus_bigtts',
    young_female: 'zh_female_xiaohe_uranus_bigtts',
    middle_male: 'zh_male_taocheng_uranus_bigtts',
    middle_female: 'zh_female_vv_uranus_bigtts',
  };
  return voiceMap[voice] || voiceMap.young_female;
};
