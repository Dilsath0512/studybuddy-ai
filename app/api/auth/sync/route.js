/**
 * app/api/auth/sync/route.js
 * POST endpoint: synchronizes an active user profile and usage stats into the server database.
 */

import { NextResponse } from 'next/server';
import { upsertUser } from '@/lib/usersDb';

export async function POST(request) {
  try {
    const body = await request.json();
    const { id, name, email, avatar, provider, stats } = body;

    if (!email) {
      return NextResponse.json({ error: 'Email is required.' }, { status: 400 });
    }

    const user = upsertUser({
      id,
      name,
      email,
      avatar,
      provider: provider || 'google',
      stats,
    });

    return NextResponse.json({ success: true, user });
  } catch (err) {
    return NextResponse.json({ error: err.message || 'Sync failed.' }, { status: 500 });
  }
}
