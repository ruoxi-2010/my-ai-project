import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { getSupabaseClient } from '@/storage/database/supabase-client';
import { createToken, getAuthCookieOptions } from '@/lib/auth';

interface RegisterRequest {
  username: string;
  password: string;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as RegisterRequest;
    const { username, password } = body;

    // Validate input
    if (!username || !password) {
      return NextResponse.json(
        { error: '用户名和密码不能为空' },
        { status: 400 }
      );
    }

    if (username.length < 2 || username.length > 50) {
      return NextResponse.json(
        { error: '用户名长度需在 2-50 个字符之间' },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: '密码长度至少为 6 个字符' },
        { status: 400 }
      );
    }

    const client = getSupabaseClient();

    // Check if username already exists
    const { data: existingUser, error: checkError } = await client
      .from('users')
      .select('id')
      .eq('username', username)
      .maybeSingle();

    if (checkError) throw new Error(`查询用户失败: ${checkError.message}`);

    if (existingUser) {
      return NextResponse.json(
        { error: '用户名已被注册' },
        { status: 409 }
      );
    }

    // Hash password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Insert user
    const { data: newUser, error: insertError } = await client
      .from('users')
      .insert({
        username,
        password: hashedPassword,
      })
      .select('id, username')
      .single();

    if (insertError) throw new Error(`创建用户失败: ${insertError.message}`);

    if (!newUser) {
      throw new Error('创建用户失败：未返回用户数据');
    }

    // Create JWT token
    const token = await createToken({
      userId: newUser.id,
      username: newUser.username,
    });

    // Set cookie and return response with token
    const response = NextResponse.json({
      success: true,
      user: { id: newUser.id, username: newUser.username },
      token, // Return token for localStorage backup
    });

    response.cookies.set(getAuthCookieOptions(token));

    return response;
  } catch (error) {
    console.error('Register error:', error);
    return NextResponse.json(
      { error: '注册失败，请稍后重试' },
      { status: 500 }
    );
  }
}
