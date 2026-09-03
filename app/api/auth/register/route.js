/**
 * app/api/auth/register/route.js
 * POST endpoint: creates a real user account in the server database.
 */

import { NextResponse } from 'next/server';
import { createUser } from '@/lib/usersDb';

export async function POST(request) {
  try {
    const { name, email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 });
    }

    if (password.length < 6) {
      return NextResponse.json({ error: 'Password must be at least 6 characters.' }, { status: 400 });
    }

    const user = createUser({ name, email, password });
    return NextResponse.json({ success: true, user });
  } catch (err) {
    return NextResponse.json({ error: err.message || 'Registration failed.' }, { status: 400 });
  }
}
