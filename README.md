# StudyBuddy AI

> An intelligent study assistant and note synthesis platform. Convert lecture slides, PDFs, and study notes into structured summaries, key concept breakdowns, and active recall quizzes in seconds.

**Live Application**: [https://studybuddy-ai-eosin.vercel.app/](https://studybuddy-ai-eosin.vercel.app/)

---

## Overview

StudyBuddy AI streamlines academic preparation by transforming unstructured study material into high-retention study aids. Built with Next.js App Router and powered by Google Gemini, the platform provides automated document parsing, synthesis, and interactive self-testing.

---

## Key Capabilities

| Capability | Description |
|---|---|
| **Multi-Format Processing** | Supports PDF, DOCX, and TXT document ingestion up to 10 MB with 500,000+ character context capacity. |
| **Adaptive Document Synthesis** | Generates comprehensive, structured summaries dynamically scaled to document length and complexity. |
| **Exhaustive Concept Extraction** | Isolates 5 to 25+ core definitions, formulas, theorems, and exam-critical takeaways covering all sections. |
| **Comprehensive Active Recall** | Generates 5 to 20+ multiple-choice quiz questions with instant feedback and reasoned explanations. |
| **Multilingual Support** | Automatically detects document language and generates summaries, key points, and quizzes in the same language. |
| **Authentication System** | Supports Google authentication via Firebase and email/password access. |
| **Client-Side Data Privacy** | In-memory processing ensures documents are not permanently stored on servers. |
| **Offline Export** | Exports summaries and key takeaways into formatted text files for revision. |
| **Adaptive Theme System** | Full support for dark and light interface modes. |

---

## Technical Architecture

- **Frontend Framework**: Next.js 16 (App Router)
- **Styling Architecture**: Vanilla CSS and Tailwind CSS design tokens
- **AI Core**: Google Gemini 2.0 Flash / 1.5 Flash / 1.5 Pro via `@google/generative-ai`
- **Authentication**: Firebase Client SDK & full-stack user session management
- **Document Parsing**: `pdf-parse` (v1.1.1) and `mammoth` (DOCX extraction)
- **Iconography**: Lucide React
- **Deployment & Hosting**: Vercel (Edge Functions & Serverless API Routes)

---

## Project Structure

```
studybuddy-ai/
├── app/
│   ├── api/
│   │   ├── auth/              # Authentication and user registration endpoints
│   │   ├── process/           # In-memory document extraction and Gemini AI processing
│   │   └── stats/             # Real-time platform usage metrics
│   ├── dashboard/             # Authenticated student workspace
│   ├── history/               # Saved study sessions
│   ├── study/                 # Interactive study and quiz viewer
│   ├── globals.css            # Design tokens, theme variables, and keyframe animations
│   ├── layout.js              # Root application layout with providers
│   └── page.js                # Public landing showcase
│
├── components/
│   ├── AuthContext.js         # Global authentication state management
│   ├── AuthModal.js           # Authentication modal with password visibility toggle
│   ├── FileUpload.js          # Drag-and-drop document upload interface
│   ├── LoadingSkeleton.js     # AI reading and document analysis animation
│   ├── Navbar.js              # Top navigation bar with theme and session controls
│   ├── ProductMockup.js       # Interactive interactive landing page preview
│   ├── QuizCard.js            # Active recall multiple-choice testing component
│   ├── RouteProgressBar.js    # Global route transition indicator
│   ├── SplashTransition.js    # Full-screen transition splash screen
│   └── SummaryCard.js         # Structured document summary display
│
├── lib/
│   ├── firebase.js            # Firebase SDK configuration
│   ├── gemini.js              # Gemini API client with exponential backoff retries
│   ├── parseFile.js           # Text extraction utilities for PDF, DOCX, and TXT
│   └── usersDb.js             # Local user storage layer
│
├── public/                    # Static assets and mascot graphics
└── next.config.mjs            # Next.js bundler and external package configuration
```

---

## Local Development Setup

### 1. Prerequisites

- Node.js (v18.0.0 or higher)
- npm or yarn package manager
- Google Gemini API Key from [Google AI Studio](https://aistudio.google.com/)

### 2. Installation

Clone the repository and install project dependencies:

```bash
git clone https://github.com/Dilsath0512/studybuddy-ai.git
cd studybuddy-ai
npm install
```

### 3. Environment Configuration

Create a `.env.local` file in the project root:

```env
# Required: Google Gemini API Key
GEMINI_API_KEY=your_gemini_api_key_here

# Optional: Firebase Authentication Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=studybuddy-2bcab.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=studybuddy-2bcab
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=studybuddy-2bcab.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=791808384306
NEXT_PUBLIC_FIREBASE_APP_ID=your_firebase_app_id
```

### 4. Running the Development Server

```bash
npm run dev
```

Navigate to `http://localhost:3000` in your web browser.

---

## Production Build

To test and build the production bundle locally:

```bash
npm run build
npm run start
```

---

## Deployment Guide

### Netlify Deployment

1. Connect the GitHub repository `Dilsath0512/studybuddy-ai` to Netlify.
2. Under **Site configuration > Environment variables**, configure:
   - `GEMINI_API_KEY`
   - `NEXT_PUBLIC_FIREBASE_API_KEY`
   - `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
   - `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
   - `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
   - `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
   - `NEXT_PUBLIC_FIREBASE_APP_ID`
3. Trigger deploy.

---

## Privacy and Data Handling

- Uploaded files are processed exclusively in-memory during request execution.
- No raw files or uploaded documents are stored permanently on backend servers.
- Session history and generated quizzes are persisted locally in the client browser storage.

---

## License

This project is licensed under the MIT License.
