import { Scene } from './types';

// 场景按难度排序（由易到难）
export const scenes: Scene[] = [
  // 朋友模块 - 按难度排序
  {
    id: 'friend-1',
    title: '迟到15分钟',
    description: '你迟到了15分钟，朋友在咖啡厅等你',
    module: 'friend',
    difficulty: 1
  },
  {
    id: 'friend-2',
    title: '忘了回复消息',
    description: '你忘了回复朋友的消息，朋友有点不开心',
    module: 'friend',
    difficulty: 2
  },
  {
    id: 'friend-3',
    title: '迟到30分钟',
    description: '你迟到了30分钟，朋友在寒风中等了你很久',
    module: 'friend',
    difficulty: 3
  },
  {
    id: 'friend-4',
    title: '朋友圈没@',
    description: '你在朋友圈发了合照但没@朋友，朋友觉得被忽视',
    module: 'friend',
    difficulty: 4
  },
  {
    id: 'friend-5',
    title: '搬家爽约',
    description: '你答应了帮朋友搬家，但当天爽约了',
    module: 'friend',
    difficulty: 5
  },
  {
    id: 'friend-6',
    title: '借钱没还',
    description: '你借了朋友的钱一直没还，朋友不好意思催',
    module: 'friend',
    difficulty: 6
  },
  {
    id: 'friend-7',
    title: '讲糗事',
    description: '你在聚会上讲了朋友的糗事，朋友觉得很尴尬',
    module: 'friend',
    difficulty: 7
  },
  {
    id: 'friend-8',
    title: '总是放鸽子',
    description: '你最近总是放朋友鸽子，朋友觉得你不在乎这段友谊',
    module: 'friend',
    difficulty: 8
  },
  {
    id: 'friend-9',
    title: '炫耀新工作',
    description: '你在朋友面前炫耀新工作，朋友最近刚失业',
    module: 'friend',
    difficulty: 9
  },
  {
    id: 'friend-10',
    title: '指手画脚',
    description: '你给朋友提了很多建议，朋友觉得你在指手画脚',
    module: 'friend',
    difficulty: 10
  },

  // 父母模块 - 按难度排序
  {
    id: 'parent-1',
    title: '周末出去玩',
    description: '你周末想和同学出去玩，父母担心安全问题',
    module: 'parent',
    difficulty: 1
  },
  {
    id: 'parent-2',
    title: '不想参加聚会',
    description: '你不想参加家庭聚会，父母觉得你不懂事',
    module: 'parent',
    difficulty: 2
  },
  {
    id: 'parent-3',
    title: '沉迷手机',
    description: '你整天玩手机不学习，父母觉得你沉迷网络',
    module: 'parent',
    difficulty: 3
  },
  {
    id: 'parent-4',
    title: '总是熬夜',
    description: '你总是熬夜，父母担心你的身体',
    module: 'parent',
    difficulty: 4
  },
  {
    id: 'parent-5',
    title: '挑食毛病',
    description: '你挑食的毛病越来越严重，父母担心你的健康',
    module: 'parent',
    difficulty: 5
  },
  {
    id: 'parent-6',
    title: '想养宠物',
    description: '你想养宠物，父母觉得你会三分钟热度',
    module: 'parent',
    difficulty: 6
  },
  {
    id: 'parent-7',
    title: '想染头发',
    description: '你想染头发/打耳洞，父母觉得不符合学生形象',
    module: 'parent',
    difficulty: 7
  },
  {
    id: 'parent-8',
    title: '不愿沟通',
    description: '你不愿意和父母沟通，父母觉得你越来越疏远',
    module: 'parent',
    difficulty: 8
  },
  {
    id: 'parent-9',
    title: '顶嘴',
    description: '你和父母顶嘴，父母觉得你不尊重他们',
    module: 'parent',
    difficulty: 9
  },
  {
    id: 'parent-10',
    title: '成绩下滑',
    description: '你考试成绩下滑，父母很担心你的学习',
    module: 'parent',
    difficulty: 10
  },

  // 伴侣模块 - 按难度排序
  {
    id: 'partner-1',
    title: '玩手机不听话',
    description: '你最近总是玩手机，不认真听伴侣说话',
    module: 'partner',
    difficulty: 1
  },
  {
    id: 'partner-2',
    title: '忘了纪念日',
    description: '你忘了纪念日，伴侣很失望',
    module: 'partner',
    difficulty: 2
  },
  {
    id: 'partner-3',
    title: '答应没做到',
    description: '你答应的事情又没做到，伴侣觉得你不靠谱',
    module: 'partner',
    difficulty: 3
  },
  {
    id: 'partner-4',
    title: '挑剔穿搭',
    description: '你对伴侣的穿搭/发型指指点点，伴侣觉得被嫌弃',
    module: 'partner',
    difficulty: 4
  },
  {
    id: 'partner-5',
    title: '加班太多',
    description: '你最近加班太多，陪伴时间太少',
    module: 'partner',
    difficulty: 5
  },
  {
    id: 'partner-6',
    title: '冷战',
    description: '你在吵架时总是冷战，伴侣觉得你在逃避问题',
    module: 'partner',
    difficulty: 6
  },
  {
    id: 'partner-7',
    title: '不想参加聚会',
    description: '你不想参加伴侣的家庭聚会，伴侣觉得你不重视这段关系',
    module: 'partner',
    difficulty: 7
  },
  {
    id: 'partner-8',
    title: '异性朋友',
    description: '你和异性朋友走得太近，伴侣吃醋了',
    module: 'partner',
    difficulty: 8
  },
  {
    id: 'partner-9',
    title: '朋友面前吐槽',
    description: '你在朋友面前吐槽伴侣，伴侣觉得很受伤',
    module: 'partner',
    difficulty: 9
  },
  {
    id: 'partner-10',
    title: '花钱大手大脚',
    description: '你最近花钱大手大脚，伴侣担心你们的未来',
    module: 'partner',
    difficulty: 10
  }
];

// 获取指定模块的场景，按难度排序
export const getScenesByModule = (module: string): Scene[] => {
  return scenes
    .filter(s => s.module === module)
    .sort((a, b) => a.difficulty! - b.difficulty!);
};

// 根据难度获取场景描述
export const getDifficultyLabel = (difficulty: number): string => {
  if (difficulty <= 3) return '简单';
  if (difficulty <= 6) return '中等';
  if (difficulty <= 9) return '困难';
  return '地狱';
};

// 根据难度获取星星数
export const getDifficultyStars = (difficulty: number): number => {
  if (difficulty <= 3) return 1;
  if (difficulty <= 6) return 2;
  if (difficulty <= 9) return 3;
  return 4;
};
