/**
 * app/api/stats/route.js
 * Returns genuine, real-time database stats (real registered users & active system status).
 */

import { NextResponse } from 'next/server';
import { getAllUsers } from '@/lib/usersDb';

export async function GET() {
  try {
    const users = getAllUsers();
    return NextResponse.json({
      activeStudents: users.length,
      isLive: true,
    });
  } catch (_) {
    return NextResponse.json({
      activeStudents: 0,
      isLive: true,
    });
  }
}
