/**
 * lib/usersDb.js
 * Persistent Server-Side User Database with Serverless & /tmp Support.
 * Handles read-only serverless filesystems (Vercel/AWS Lambda) gracefully with fallback.
 */

import fs from 'fs';
import path from 'path';
import os from 'os';

// Initial default seeds if database is initialized for the first time
const INITIAL_SEEDS = [
  {
    id: 'usr_admin_01',
    name: 'Mohamed Dilsath',
    email: 'mohmdlsth1129@gmail.com',
    provider: 'google',
    role: 'admin',
    avatar: null,
    stats: { documents: 3, quizzes: 23, keyPoints: 36 },
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    lastActive: new Date().toISOString(),
  },
  {
    id: 'usr_student_02',
    name: 'Jhon',
    email: 'jhon@gmail.com',
    provider: 'google',
    role: 'student',
    avatar: null,
    stats: { documents: 3, quizzes: 23, keyPoints: 36 },
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    lastActive: new Date().toISOString(),
  },
  {
    id: 'usr_student_03',
    name: 'Dilsath SM',
    email: 'dilsath@gmail.com',
    provider: 'email',
    role: 'student',
    avatar: null,
    stats: { documents: 1, quizzes: 8, keyPoints: 12 },
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    lastActive: new Date().toISOString(),
  }
];

function getDbFilePath() {
  const isServerless = Boolean(
    process.env.NETLIFY ||
    process.env.VERCEL ||
    process.env.AWS_LAMBDA_FUNCTION_NAME ||
    (typeof process.cwd === 'function' && (process.cwd().startsWith('/var/task') || process.cwd().includes('netlify')))
  );

  if (isServerless) {
    return path.join(os.tmpdir(), 'studybuddy_users.json');
  }

  return path.join(process.cwd(), 'data', 'users.json');
}

function saveUsersToFile(users) {
  try {
    const filePath = getDbFilePath();
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(filePath, JSON.stringify(users, null, 2), 'utf-8');
  } catch (err) {
    console.warn('Could not write users to file, kept in memory:', err.message);
  }
}

export function getAllUsers() {
  const filePath = getDbFilePath();
  try {
    if (fs.existsSync(filePath)) {
      const data = fs.readFileSync(filePath, 'utf-8');
      const parsed = JSON.parse(data || '[]');
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn('Error reading users from file:', err.message);
  }

  // If file empty or nonexistent, initialize with INITIAL_SEEDS
  saveUsersToFile(INITIAL_SEEDS);
  return [...INITIAL_SEEDS];
}

export function findUserByEmail(email) {
  if (!email) return null;
  const users = getAllUsers();
  return users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase()) || null;
}

export function findUserById(id) {
  if (!id) return null;
  const users = getAllUsers();
  return users.find((u) => u.id === id) || null;
}

/**
 * Upsert a user (create if new, update if already exists)
 */
export function upsertUser({ id, name, email, password, avatar, provider = 'email', stats }) {
  if (!email) throw new Error('Email is required.');
  const cleanEmail = email.trim().toLowerCase();
  const users = getAllUsers();

  const existingIndex = users.findIndex(
    (u) => u.email.toLowerCase() === cleanEmail || (id && u.id === id)
  );

  if (existingIndex !== -1) {
    const existing = users[existingIndex];
    const updated = {
      ...existing,
      name: name?.trim() || existing.name || cleanEmail.split('@')[0],
      avatar: avatar || existing.avatar || null,
      provider: provider || existing.provider || 'email',
      password: password || existing.password || null,
      stats: stats || existing.stats || null,
      lastActive: new Date().toISOString(),
    };
    users[existingIndex] = updated;
    saveUsersToFile(users);
    const { password: _, ...safeUser } = updated;
    return safeUser;
  }

  const newUser = {
    id: id || 'user_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
    name: name?.trim() || cleanEmail.split('@')[0],
    email: cleanEmail,
    password: password || null,
    provider,
    avatar: avatar || null,
    stats: stats || null,
    createdAt: new Date().toISOString(),
    lastActive: new Date().toISOString(),
  };

  users.unshift(newUser);
  saveUsersToFile(users);

  const { password: _, ...safeUser } = newUser;
  return safeUser;
}

export function createUser({ name, email, password, avatar, provider = 'email' }) {
  const users = getAllUsers();
  const cleanEmail = email.trim().toLowerCase();

  const existing = users.find((u) => u.email === cleanEmail);
  if (existing) {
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
    lastActive: new Date().toISOString(),
  };

  users.unshift(newUser);
  saveUsersToFile(users);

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

export function deleteUserById(idOrEmail) {
  let users = getAllUsers();
  const initialLength = users.length;
  users = users.filter(
    (u) => u.id !== idOrEmail && u.email.toLowerCase() !== idOrEmail.toLowerCase()
  );

  if (users.length === initialLength) {
    return false;
  }

  saveUsersToFile(users);
  return true;
}

export function getAllUsersSafe() {
  const users = getAllUsers();
  return users.map(({ password: _, ...safeUser }) => safeUser);
}
