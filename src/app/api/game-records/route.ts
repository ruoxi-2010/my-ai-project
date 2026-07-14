import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { getSupabaseClient } from '@/storage/database/supabase-client';
import { gameRecords } from '@/storage/database/shared/schema';
import { eq, desc } from 'drizzle-orm';

// POST /api/game-records - 保存游戏记录
export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: '未登录' }, { status: 401 });
    }

    const body = await request.json();
    const { scenario, finalScore, result } = body;

    if (!scenario || finalScore === undefined || !result) {
      return NextResponse.json({ error: '缺少必要参数' }, { status: 400 });
    }

    const supabase = getSupabaseClient();

    // 插入游戏记录
    const { data: record, error } = await supabase
      .from('game_records')
      .insert({
        user_id: session.userId,
        scenario,
        final_score: finalScore,
        result,
      })
      .select()
      .single();

    if (error) {
      console.error('Insert game record error:', error);
      return NextResponse.json({ error: '保存游戏记录失败' }, { status: 500 });
    }

    return NextResponse.json({ success: true, record });
  } catch (error) {
    console.error('Save game record error:', error);
    return NextResponse.json({ error: '保存游戏记录失败' }, { status: 500 });
  }
}

// GET /api/game-records - 获取当前用户的游戏记录
export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: '未登录' }, { status: 401 });
    }

    const supabase = getSupabaseClient();

    // 查询用户的游戏记录，按时间倒序
    const { data: records, error } = await supabase
      .from('game_records')
      .select('*')
      .eq('user_id', session.userId)
      .order('played_at', { ascending: false });

    if (error) {
      console.error('Query game records error:', error);
      return NextResponse.json({ error: '获取游戏记录失败' }, { status: 500 });
    }

    return NextResponse.json({ records: records || [] });
  } catch (error) {
    console.error('Get game records error:', error);
    return NextResponse.json({ error: '获取游戏记录失败' }, { status: 500 });
  }
}
