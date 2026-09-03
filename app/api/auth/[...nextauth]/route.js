/**
 * app/api/auth/[...nextauth]/route.js
 * Real Full-Stack Authentication with NextAuth.js
 * Supports Google OAuth 2.0 and Email / Credentials provider.
 */

import NextAuth from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';
import CredentialsProvider from 'next-auth/providers/credentials';

export const authOptions = {
  providers: [
    // Real Google OAuth Provider
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
      authorization: {
        params: {
          prompt: 'consent',
          access_type: 'offline',
          response_type: 'code',
        },
      },
    }),

    // Credentials / Email Provider
    CredentialsProvider({
      name: 'Email / Student Account',
      credentials: {
        email: { label: 'Email', type: 'email', placeholder: 'student@university.edu' },
        name: { label: 'Name', type: 'text', placeholder: 'Your Name' },
      },
      async authorize(credentials) {
        if (!credentials?.email) return null;
        return {
          id: Buffer.from(credentials.email).toString('base64'),
          name: credentials.name || credentials.email.split('@')[0],
          email: credentials.email,
          image: null,
        };
      },
    }),
  ],

  session: {
    strategy: 'jwt',
  },

  pages: {
    signIn: '/',
    error: '/',
  },

  callbacks: {
    async jwt({ token, user, account }) {
      if (user) {
        token.id = user.id;
        token.provider = account?.provider || 'credentials';
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.provider = token.provider;
      }
      return session;
    },
  },

  secret: process.env.NEXTAUTH_SECRET || 'studybuddy-secret-key-32chars-secure-jwt-2026',
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
