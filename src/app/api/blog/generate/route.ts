import { NextRequest, NextResponse } from 'next/server';
import { LLMClient, Config, HeaderUtils } from 'coze-coding-dev-sdk';
import { getSupabaseClient } from '@/storage/database/supabase-client';

// POST /api/blog/generate - 调用 LLM 生成一篇新的恋爱沟通技巧文章并保存到数据库
export async function POST(request: NextRequest) {
  try {
    const customHeaders = HeaderUtils.extractForwardHeaders(request.headers);
    const config = new Config();
    const client = new LLMClient(config, customHeaders);

    // 先查询已有文章标题，避免重复
    const supabase = getSupabaseClient();
    const { data: existingPosts, error: queryError } = await supabase
      .from('blog_posts')
      .select('title');

    if (queryError) throw new Error(`查询已有文章失败: ${queryError.message}`);

    const existingTitles = (existingPosts || []).map((p: { title: string }) => p.title).join('、');

    const systemPrompt = `你是一位擅长写轻松幽默恋爱沟通技巧文章的作者，文章风格像跟朋友聊天一样，接地气、有画面感、会让人会心一笑。你的读者是18-30岁的年轻人，他们正在学习如何更好地处理恋爱关系中的冲突。你的文章发布在一个叫"哄哄模拟器"的互动游戏App的攻略页面中。`;

    const userPrompt = `请写一篇关于恋爱沟通技巧的新文章。

要求：
1. 风格轻松幽默，像跟朋友聊天一样自然
2. 字数300-500字
3. 主题围绕恋爱中的沟通技巧，比如：如何表达需求、如何倾听对方、如何处理分歧、如何道歉、如何表达爱意等
4. 用生活化的场景和例子来说明，让读者有代入感
5. 不要用学术腔，不要列参考文献，接地气最重要
6. 不要和以下已有文章主题重复：${existingTitles || '无'}

请严格按照以下 JSON 格式输出（不要输出其他内容）：
{
  "title": "文章标题（10-20字，吸引眼球）",
  "summary": "文章摘要（50-80字，概括核心观点，让人想点进去看）",
  "content": "文章正文（300-500字）"
}`;

    const messages = [
      { role: 'system' as const, content: systemPrompt },
      { role: 'user' as const, content: userPrompt },
    ];

    const response = await client.invoke(messages, {
      model: 'doubao-seed-2-0-lite-260215',
      temperature: 0.9,
    });

    let content = response.content.trim();

    // 尝试解析 JSON
    let article: { title: string; summary: string; content: string };

    try {
      // 尝试提取 JSON 部分
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        article = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('No JSON found in response');
      }
    } catch {
      // 如果 JSON 解析失败，使用默认格式
      article = {
        title: '恋爱沟通小技巧',
        summary: content.substring(0, 80) + '...',
        content: content,
      };
    }

    // 保存到数据库
    const { data: newPost, error: insertError } = await supabase
      .from('blog_posts')
      .insert({
        title: article.title,
        summary: article.summary,
        content: article.content,
      })
      .select()
      .single();

    if (insertError) throw new Error(`保存文章失败: ${insertError.message}`);

    return NextResponse.json({
      success: true,
      post: newPost,
    });
  } catch (error) {
    console.error('Failed to generate blog post:', error);
    return NextResponse.json({ error: '文章生成失败，请稍后重试' }, { status: 500 });
  }
}
