import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { getSupabaseClient } from '@/storage/database/supabase-client';
import { createToken, getAuthCookieOptions } from '@/lib/auth';

interface LoginRequest {
  username: string;
  password: string;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as LoginRequest;
    const { username, password } = body;

    // Validate input
    if (!username || !password) {
      return NextResponse.json(
        { error: '用户名和密码不能为空' },
        { status: 400 }
      );
    }

    const client = getSupabaseClient();

    // Find user by username
    const { data: user, error: queryError } = await client
      .from('users')
      .select('id, username, password')
      .eq('username', username)
      .maybeSingle();

    if (queryError) throw new Error(`查询用户失败: ${queryError.message}`);

    if (!user) {
      return NextResponse.json(
        { error: '用户名或密码错误' },
        { status: 401 }
      );
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password);

    if (!isValidPassword) {
      return NextResponse.json(
        { error: '用户名或密码错误' },
        { status: 401 }
      );
    }

    // Create JWT token
    const token = await createToken({
      userId: user.id,
      username: user.username,
    });

    // Set cookie and return response with token
    const response = NextResponse.json({
      success: true,
      user: { id: user.id, username: user.username },
      token, // Return token for localStorage backup
    });

    response.cookies.set(getAuthCookieOptions(token));

    return response;
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: '登录失败，请稍后重试' },
      { status: 500 }
    );
  }
}
