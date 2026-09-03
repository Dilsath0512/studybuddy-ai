/**
 * lib/usersDb.js
 * Persistent Server-Side User Database (JSON File Store).
 * Safe, synchronous file operations with automatic directory creation.
 */

import fs from 'fs';
import path from 'path';

const DB_DIR = path.join(process.cwd(), 'data');
const USERS_FILE = path.join(DB_DIR, 'users.json');

function initDb() {
  try {
    if (!fs.existsSync(DB_DIR)) {
      fs.mkdirSync(DB_DIR, { recursive: true });
    }
    if (!fs.existsSync(USERS_FILE)) {
      fs.writeFileSync(USERS_FILE, JSON.stringify([], null, 2), 'utf-8');
    }
  } catch (err) {
    console.error('Error initializing users db:', err);
  }
}

export function getAllUsers() {
  initDb();
  try {
    if (!fs.existsSync(USERS_FILE)) return [];
    const data = fs.readFileSync(USERS_FILE, 'utf-8');
    return JSON.parse(data || '[]');
  } catch (_) {
    return [];
  }
}

export function findUserByEmail(email) {
  if (!email) return null;
  const users = getAllUsers();
  return users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase()) || null;
}

export function createUser({ name, email, password, avatar, provider = 'email' }) {
  initDb();
  const users = getAllUsers();
  const cleanEmail = email.trim().toLowerCase();
  
  const existing = users.find((u) => u.email === cleanEmail);
  if (existing) {
    // If password matches existing, log them in smoothly
    if (existing.password === password) {
      const { password: _, ...userSafe } = existing;
      return userSafe;
    }
    throw new Error('An account with this email already exists. Please Sign In.');
  }

  const newUser = {
    id: 'user_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
    name: name?.trim() || cleanEmail.split('@')[0],
    email: cleanEmail,
    password: password || null,
    provider,
    avatar: avatar || null,
    createdAt: new Date().toISOString(),
  };

  users.push(newUser);
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), 'utf-8');

  const { password: _, ...userSafe } = newUser;
  return userSafe;
}

export function verifyUser(email, password) {
  const user = findUserByEmail(email);
  if (!user) {
    throw new Error('No account found with this email. Please Create an Account first.');
  }
  if (user.password && user.password !== password) {
    throw new Error('Incorrect password. Please try again.');
  }
  const { password: _, ...userSafe } = user;
  return userSafe;
}
