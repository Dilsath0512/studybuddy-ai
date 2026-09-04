/**
 * lib/usersDb.js
 * Persistent Server-Side User Database with Serverless & /tmp Support.
 * Handles read-only serverless filesystems (Vercel/AWS Lambda) gracefully with fallback.
 */

import fs from 'fs';
import path from 'path';
import os from 'os';

// Maintain in-memory fallback store
global._inMemoryUsers = global._inMemoryUsers || [];

function getDbFilePath() {
  // In serverless environments (Netlify Functions, Vercel, AWS Lambda), root directory (/var/task) is read-only.
  // We must store files in /tmp or os.tmpdir()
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

function initDb() {
  try {
    const filePath = getDbFilePath();
    const dir = path.dirname(filePath);

    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, JSON.stringify(global._inMemoryUsers || [], null, 2), 'utf-8');
    }
  } catch (err) {
    // If filesystem write fails, in-memory array will still work
    console.warn('Filesystem init warning (using in-memory store):', err.message);
  }
}

export function getAllUsers() {
  initDb();
  try {
    const filePath = getDbFilePath();
    if (fs.existsSync(filePath)) {
      const data = fs.readFileSync(filePath, 'utf-8');
      const parsed = JSON.parse(data || '[]');
      if (Array.isArray(parsed) && parsed.length > 0) {
        // Merge with in-memory to keep synched
        parsed.forEach((u) => {
          if (!global._inMemoryUsers.some((mem) => mem.email === u.email)) {
            global._inMemoryUsers.push(u);
          }
        });
        return global._inMemoryUsers;
      }
    }
  } catch (err) {
    console.warn('Read users fallback to memory:', err.message);
  }
  return global._inMemoryUsers || [];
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
  global._inMemoryUsers = users;

  try {
    const filePath = getDbFilePath();
    fs.writeFileSync(filePath, JSON.stringify(users, null, 2), 'utf-8');
  } catch (err) {
    console.warn('Could not write users to file, saved in memory:', err.message);
  }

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
  initDb();
  let users = getAllUsers();
  const initialLength = users.length;
  users = users.filter((u) => u.id !== idOrEmail && u.email.toLowerCase() !== idOrEmail.toLowerCase());
  
  if (users.length === initialLength) {
    return false;
  }

  global._inMemoryUsers = users;
  try {
    const filePath = getDbFilePath();
    fs.writeFileSync(filePath, JSON.stringify(users, null, 2), 'utf-8');
  } catch (err) {
    console.warn('Could not write updated users after deletion:', err.message);
  }
  return true;
}

export function getAllUsersSafe() {
  const users = getAllUsers();
  return users.map(({ password: _, ...safeUser }) => safeUser);
}

