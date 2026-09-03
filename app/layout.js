/**
 * app/layout.js
 * Root layout — wraps every page with ThemeProvider, AuthProvider, AuthModal, Navbar, and global meta.
 */

import { Inter } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from '@/components/ThemeProvider';
import { AuthProvider } from '@/components/AuthContext';
import Navbar from '@/components/Navbar';
import AuthModal from '@/components/AuthModal';
import RouteProgressBar from '@/components/RouteProgressBar';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata = {
  title: 'StudyBuddy AI — Smart AI Study Companion & Notes Summarizer',
  description:
    'StudyBuddy AI turns lectures, PDFs, and study notes into clear summaries, key concepts & interactive active recall quizzes in seconds.',
  keywords: ['study', 'AI', 'notes', 'summary', 'quiz', 'Gemini', 'student', 'exam prep'],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning className={inter.variable}>
      <body className="font-sans min-h-screen antialiased">
        <ThemeProvider>
          <AuthProvider>
            <RouteProgressBar />
            <Navbar />
            <main className="min-h-[calc(100vh-4rem)]">
              {children}
            </main>
            <AuthModal />
            <footer style={{
              borderTop: '1px solid var(--border)',
              padding: '24px',
              textAlign: 'center',
              fontSize: '12px',
              color: 'var(--text-subtle)',
              backgroundColor: 'var(--surface)',
            }}>
              StudyBuddy AI · Powered by Google Gemini · Free & Private AI Notes Companion 🎓
            </footer>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
