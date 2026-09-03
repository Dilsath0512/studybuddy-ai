/**
 * app/api/auth/login/route.js
 * POST endpoint: authenticates a user against the server database.
 */

import { NextResponse } from 'next/server';
import { verifyUser } from '@/lib/usersDb';

export async function POST(request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 });
    }

    const user = verifyUser(email, password);
    return NextResponse.json({ success: true, user });
  } catch (err) {
    return NextResponse.json({ error: err.message || 'Invalid credentials.' }, { status: 401 });
  }
}
