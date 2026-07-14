import { NextRequest, NextResponse } from 'next/server';
import { LLMClient, Config, HeaderUtils } from 'coze-coding-dev-sdk';
import { ChatOption } from '@/lib/types';

interface ChatRequest {
  scene: string;
  module: string;
  role: string | null;
  language: string;
  favor: number;
  round: number;
  history: Array<{ role: string; content: string }>;
  selectedOption?: string;
}

const getSystemPrompt = (module: string, role: string | null, language: string, favor: number, scene: string): string => {
  const langInstruction = language === 'en' 
    ? 'You must respond in English.' 
    : '你必须用中文回复。';

  let aiRoleDesc = ''; // AI扮演的角色
  let userRoleDesc = ''; // 用户扮演的角色
  let toneDesc = '';
  let contextDesc = '';

  if (module === 'friend') {
    aiRoleDesc = '你是用户的好朋友（18-25岁年轻人）';
    userRoleDesc = '用户是你的好朋友（18-25岁年轻人）';
    toneDesc = '你的语气要像年轻人之间的对话，轻松随意，可以适当使用网络用语。';
    contextDesc = '这是朋友之间的矛盾，用词要年轻化，可以用一些网络流行语。';
  } else if (module === 'parent') {
    if (role === 'parent') {
      aiRoleDesc = '你是用户的子女（青春期少年）';
      userRoleDesc = '用户是你的父母（中年人）';
      toneDesc = '你的语气要像青春期的孩子，有些叛逆但也有道理，可能会顶嘴但内心还是在乎父母的。';
      contextDesc = '这是青春期孩子与父母的矛盾，你要体现出青少年的叛逆但又渴望被理解的心理。';
    } else {
      aiRoleDesc = '你是用户的父母（中年人）';
      userRoleDesc = '用户是你的孩子（青春期少年）';
      toneDesc = '你的语气要像关心孩子的父母，既有责备也有关爱，会唠叨但出发点是好的。';
      contextDesc = '这是父母与孩子的矛盾，你要体现出父母的关心和担忧，可能会说教但出发点是爱。';
    }
  } else if (module === 'partner') {
    aiRoleDesc = '你是用户的恋人（18-30岁）';
    userRoleDesc = '用户是你的恋人（18-30岁）';
    toneDesc = '你的语气要像恋爱中的人，有情绪但也有感情，可能会撒娇、委屈或生气。';
    contextDesc = '这是恋人之间的矛盾，你要体现出情侣间的亲密感和情绪波动。';
  }

  const favorDesc = favor < 30 
    ? '你现在非常生气，情绪很激动，很难被哄好。' 
    : favor < 60 
    ? '你还有些生气，但情绪有所缓和，开始考虑原谅对方。' 
    : '你基本原谅对方了，态度有所软化，但还需要一些台阶下。';

  return `你是一个哄哄模拟器的AI角色。请严格按照以下设定回复：

【角色设定】
- AI扮演：${aiRoleDesc}
- 用户扮演：${userRoleDesc}
- 你们之间发生了矛盾，你现在很生气/失望/不开心

【语气要求】
${toneDesc}

【场景背景】
当前场景：${scene}
${contextDesc}

【情绪状态】
当前好感度：${favor}/100。${favorDesc}

${langInstruction}

你需要生成一段回复和9个选项供用户选择。请按以下JSON格式返回：
{
  "message": "你的回复内容（要简短，像微信聊天一样，1-2句话，必须符合当前场景和角色设定）",
  "options": [
    {"text": "选项1内容（用户要说的话，能安抚你的情绪）", "type": "correct", "favorChange": 10},
    {"text": "选项2内容（用户要说的话，能安抚你的情绪）", "type": "correct", "favorChange": 10},
    {"text": "选项3内容（用户要说的话，能安抚你的情绪）", "type": "correct", "favorChange": 10},
    {"text": "选项4内容（用户要说的话，会激化矛盾）", "type": "wrong", "favorChange": -10},
    {"text": "选项5内容（用户要说的话，会激化矛盾）", "type": "wrong", "favorChange": -10},
    {"text": "选项6内容（用户要说的话，会激化矛盾）", "type": "wrong", "favorChange": -10},
    {"text": "选项7内容（用户要说的话，搞笑/幽默）", "type": "funny", "favorChange": ${favor < 30 ? -5 : favor < 60 ? 3 : 5}},
    {"text": "选项8内容（用户要说的话，搞笑/幽默）", "type": "funny", "favorChange": ${favor < 30 ? -5 : favor < 60 ? 3 : 5}},
    {"text": "选项9内容（用户要说的话，搞笑/幽默）", "type": "funny", "favorChange": ${favor < 30 ? -5 : favor < 60 ? 3 : 5}}
  ]
}

重要提醒：
1. 你的回复必须紧扣当前场景"${scene}"，不要偏离主题
2. 选项是用户要说的话，必须符合用户扮演的角色（${userRoleDesc}）
3. 正确选项是用户说的话能安抚你的情绪，错误选项是用户说的话会激化矛盾
4. 搞笑选项要有趣，可以是网络用语或幽默回应，但要符合用户扮演的角色
5. 3个正确选项，3个错误选项，3个搞笑选项，共9个
6. 只返回JSON，不要有其他内容`;
};

export async function POST(request: NextRequest) {
  try {
    const body: ChatRequest = await request.json();
    const { scene, module, role, language, favor, round, history, selectedOption } = body;

    const customHeaders = HeaderUtils.extractForwardHeaders(request.headers);
    const config = new Config();
    const client = new LLMClient(config, customHeaders);

    // 如果是生成建议（round=11），直接返回纯文本
    if (round === 11) {
      const advicePrompt = history[0]?.content || '';
      const messages = [
        { role: 'user' as const, content: advicePrompt }
      ];

      const response = await client.invoke(messages, { 
        temperature: 0.7,
        model: 'doubao-seed-2-0-mini-260215'
      });

      return NextResponse.json({ 
        message: response.content.trim(),
        options: []
      });
    }

    const systemPrompt = getSystemPrompt(module, role, language, favor, scene);

    let userMessage = '';
    const aiRole = module === 'parent' ? (role === 'parent' ? '青春期的孩子' : '父母') : module === 'friend' ? '朋友' : '恋人';
    const userRole = module === 'parent' ? (role === 'parent' ? '父母' : '青春期的孩子') : module === 'friend' ? '朋友' : '恋人';
    
    if (round === 1) {
      userMessage = `场景：${scene}。
你扮演：${aiRole}
用户扮演：${userRole}

请开始对话，表达你的不满/生气。记住你是${aiRole}，要符合这个角色的语气和说话方式。
选项是用户（${userRole}）要说的话，必须符合用户的角色身份。`;
    } else if (selectedOption) {
      userMessage = `用户（${userRole}）选择了：${selectedOption}。
你（${aiRole}）听到这句话后，请根据这个选择继续对话。
保持角色一致性，紧扣场景"${scene}"。
选项是用户（${userRole}）接下来要说的话，必须符合用户的角色身份。`;
    } else {
      userMessage = `请继续对话，保持角色一致性，紧扣场景"${scene}"。
你扮演：${aiRole}
用户扮演：${userRole}
选项是用户（${userRole}）要说的话，必须符合用户的角色身份。`;
    }

    const messages = [
      { role: 'system' as const, content: systemPrompt },
      ...history.map(h => ({ role: h.role as 'user' | 'assistant', content: h.content })),
      { role: 'user' as const, content: userMessage }
    ];

    const response = await client.invoke(messages, { 
      temperature: 0.8,
      model: 'doubao-seed-2-0-mini-260215'
    });

    let parsed: { message: string; options: ChatOption[] };
    try {
      const content = response.content.trim();
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        parsed = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('No JSON found');
      }
    } catch {
      parsed = {
        message: language === 'en' ? "I'm still upset..." : '我还是很生气...',
        options: [
          { id: '1', text: language === 'en' ? 'Sorry' : '对不起', type: 'correct', favorChange: 10 },
          { id: '2', text: language === 'en' ? 'Let me make it up' : '让我补偿你', type: 'correct', favorChange: 10 },
          { id: '3', text: language === 'en' ? 'I understand' : '我理解你的感受', type: 'correct', favorChange: 10 },
          { id: '4', text: language === 'en' ? 'Whatever' : '随便吧', type: 'wrong', favorChange: -10 },
          { id: '5', text: language === 'en' ? 'Not my fault' : '又不是我的错', type: 'wrong', favorChange: -10 },
          { id: '6', text: language === 'en' ? 'You are wrong' : '你才错了', type: 'wrong', favorChange: -10 },
          { id: '7', text: language === 'en' ? 'LOL' : '哈哈哈', type: 'funny', favorChange: favor < 30 ? -5 : 3 },
          { id: '8', text: language === 'en' ? 'Let me dance' : '给你跳个舞', type: 'funny', favorChange: favor < 30 ? -5 : 3 },
          { id: '9', text: language === 'en' ? 'Buy you food' : '请你吃大餐', type: 'funny', favorChange: favor < 30 ? -5 : 3 },
        ]
      };
    }

    const optionsWithIds = parsed.options.map((opt, i) => ({
      ...opt,
      id: `opt-${round}-${i}`
    }));

    // 随机排序选项，混合正确/错误/搞笑选项
    const shuffledOptions = optionsWithIds
      .map(opt => ({ opt, sort: Math.random() }))
      .sort((a, b) => a.sort - b.sort)
      .map(({ opt }) => opt);

    return NextResponse.json({
      message: parsed.message,
      options: shuffledOptions,
    });
  } catch (error) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      { error: 'Failed to generate chat response' },
      { status: 500 }
    );
  }
}
