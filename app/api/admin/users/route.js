/**
 * app/api/admin/users/route.js
 * Admin API to manage registered users, inspect registration details, and remove users.
 */

import { NextResponse } from 'next/server';
import { getAllUsersSafe, deleteUserById } from '@/lib/usersDb';

export async function GET(request) {
  try {
    const users = getAllUsersSafe();
    
    // Sort latest registered first
    const sortedUsers = [...users].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

    const totalUsers = sortedUsers.length;
    const emailUsers = sortedUsers.filter((u) => u.provider === 'email').length;
    const googleUsers = sortedUsers.filter((u) => u.provider === 'google').length;

    return NextResponse.json({
      success: true,
      users: sortedUsers,
      stats: {
        totalUsers,
        emailUsers,
        googleUsers,
        serverTime: new Date().toISOString(),
      },
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err.message || 'Failed to fetch users' },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  try {
    const body = await request.json();
    const { userId } = body;

    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'User ID is required' },
        { status: 400 }
      );
    }

    const deleted = deleteUserById(userId);
    if (!deleted) {
      return NextResponse.json(
        { success: false, error: 'User not found or could not be removed' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'User successfully removed from system',
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err.message || 'Deletion failed' },
      { status: 500 }
    );
  }
}
