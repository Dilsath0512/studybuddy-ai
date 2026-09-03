# 📚 StudyBuddy AI

> **Your AI Study Companion & Notes Summarizer** — Turn lectures, PDFs, and study notes into instant summaries, key concept breakdowns, and active recall quizzes in seconds.

🌐 **Live Website**: [https://stdybuddy.netlify.app/](https://stdybuddy.netlify.app/)

---

## ✨ Key Features

| Feature | Description |
|---|---|
| 📤 **Multi-Format Upload** | Drag-and-drop or browse PDF, DOCX, or TXT lecture notes (up to 10 MB) |
| 🦉 **Pixar Mascot AI Reading Animation** | Delightful scholar mascot animation with real-time percentage & rotating student study tips |
| 📖 **Structured Summary** | Concise, high-retention summary of your notes & textbook chapters |
| 🔑 **High-Yield Key Points** | Core concepts, formulas, and definitions highlighted for quick revision |
| 🧠 **Active Recall Quizzes** | Interactive multiple-choice questions with instant explanations & score screen |
| 🔐 **Real Firebase & Account Auth** | Google Popup Sign-in, email/password registration, and student workspace |
| ⚡ **Netlify-Style Splash Transition** | Cinematic loading & route transition animations |
| 🌙 **Adaptive Dark & Light Mode** | Sleek Studley sunset theme with ambient glow backgrounds |
| 📥 **1-Click Export** | Download clean summaries and quizzes for offline study |
| 🔒 **100% Private & Free** | In-memory processing with zero permanently stored documents |

---

## 🚀 Quick Start

### 1. Prerequisites
- [Node.js](https://nodejs.org/) v18 or higher
- A **Gemini API key** from [Google AI Studio](https://aistudio.google.com/)
- (Optional) **Firebase project** for Google Authentication

### 2. Clone & Install

```bash
git clone https://github.com/Dilsath0512/studybuddy-ai.git
cd studybuddy-ai
npm install
```

### 3. Configure Environment Variables

Create a `.env.local` file in the root directory:

```env
GEMINI_API_KEY=your_gemini_api_key

# Optional: Firebase Authentication keys
NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=studybuddy-2bcab.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=studybuddy-2bcab
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=studybuddy-2bcab.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=791808384306
NEXT_PUBLIC_FIREBASE_APP_ID=your_firebase_app_id
```

### 4. Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🌐 Deployment

### 🟢 Deploy to Netlify (Current Live Platform)

1. Push your project to **GitHub**.
2. Go to [Netlify Dashboard](https://app.netlify.com/) ➔ Click **"Add new site"** ➔ **"Import an existing project"**.
3. Select your GitHub repository: `Dilsath0512/studybuddy-ai`.
4. Add your Environment Variables in **Site configuration ➔ Environment variables**:
   - `GEMINI_API_KEY`
   - `NEXT_PUBLIC_FIREBASE_API_KEY`
   - `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
   - `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
   - `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
   - `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
   - `NEXT_PUBLIC_FIREBASE_APP_ID`
5. Click **"Deploy Site"** — your live site is ready at [https://stdybuddy.netlify.app/](https://stdybuddy.netlify.app/)!

---

## 🛠️ Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Styling**: Vanilla CSS & Tailwind CSS Tokens
- **AI Model**: Google Gemini 3.6 Flash / 1.5 Flash via `@google/generative-ai`
- **Authentication**: Firebase Client SDK (Google Auth) + Full-Stack Local DB
- **Document Parsing**: `pdf-parse` v1.1.1 & `mammoth`
- **Icons**: Lucide React
- **Hosting**: Netlify

---

## 📝 Student Privacy Note

- **Your documents are private**: Document text is parsed in-memory and processed strictly for generating your summary & quiz.
- **Notes history is stored locally in your browser** for complete privacy.
