# 🎓 StudyBuddy AI — Full-Stack AI Study & Active Recall Platform

[![Live Demo](https://img.shields.io/badge/Live_Demo-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://studybuddy-ai-eosin.vercel.app/)
[![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![Google Gemini](https://img.shields.io/badge/Google_Gemini-4285F4?style=for-the-badge&logo=google&logoColor=white)](https://aistudio.google.com/)
[![Firebase](https://img.shields.io/badge/Firebase_Auth-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)](https://firebase.google.com/)

> An intelligent, full-stack AI-powered study platform that transforms raw study materials, lecture notes, textbooks, and research papers into structured summaries, high-yield key points, and interactive active-recall quizzes in seconds.

🔗 **Live Deployment**: [studybuddy-ai-eosin.vercel.app](https://studybuddy-ai-eosin.vercel.app/)

---

## 💡 Why I Built This

Students and self-learners often spend hours skimming long lecture slides and dense PDF notes without an efficient way to test their knowledge. **StudyBuddy AI** was built to bridge this gap by offering:
1. **Automated Synthesis**: Converting unstructured files into structured revision aids instantly.
2. **Active Recall**: Generating targeted multiple-choice questions grounded strictly in the user's material to boost retention.
3. **Adaptive Intelligence**: Scaling depth dynamically whether a user uploads a 1-page cheatsheet or an entire textbook chapter.

---

## ✨ Key Features

- 📄 **Multi-Format Ingestion**: Ingests PDF, DOCX, and TXT files up to **10 MB** with a capacity of **500,000+ characters** (~150+ pages).
- 🧠 **Dynamic AI Synthesis**: Generates comprehensive summaries, isolating core theorems, mechanisms, equations, and conclusions.
- 🎯 **Exhaustive Concept Extraction**: Automatically identifies and extracts **5 to 25+ critical key points** proportionally based on document density.
- 📝 **Active Recall Quiz Engine**: Builds **5 to 20+ interactive multiple-choice questions** with immediate feedback, detailed answer rationale, and score tracking.
- 🌐 **Multilingual Auto-Detection**: Supports study materials in English, Tamil, French, German, and other languages — producing outputs in the native language of the document.
- 🔒 **Privacy-First Architecture**: Files are processed in-memory as streams and never permanently saved on backend disks.
- 📥 **Offline Export**: Export study guides and notes as clean text files with a single click.
- 🌓 **Adaptive Theme System**: Custom-engineered light & dark modes with persistent user preferences.

---

## 🛠️ Tech Stack & Architecture

| Layer | Technology | Key Details |
|---|---|---|
| **Frontend** | **Next.js 16 (App Router)** & **React 19** | Server & Client Components, Responsive Design, CSS Variables Design System |
| **AI / LLM Engine** | **Google Gemini Models** (`2.0 Flash`, `1.5 Flash`, `1.5 Pro`) | Multi-tier model cascade, exponential backoff retries, strict JSON Schema enforcement |
| **Document Processing** | `pdf-parse`, `mammoth` | Server-side in-memory text extraction from PDF & DOCX binaries |
| **Authentication** | **Firebase Auth** | Google OAuth & Email/Password session handling |
| **Styling & UI** | **Vanilla CSS + Tailwind Tokens** | Custom glassmorphism, micro-animations, Lucide React icons |
| **Deployment** | **Vercel** | Serverless Next.js deployment with automated CI/CD from GitHub |

---

## ⚙️ Engineering & Implementation Highlights

### 1. Resilient Multi-Tier AI Cascade & Exponential Backoff
To avoid downtime during peak API traffic or rate limits, the backend implements a model cascade (`gemini-2.0-flash` → `gemini-1.5-flash` → `gemini-1.5-pro`) with automated retry logic and exponential backoff.

### 2. High-Capacity Document Text Parsing
Utilizes Node.js buffer streaming via `pdf-parse` and `mammoth` within Next.js API route handlers to extract text in-memory, eliminating the need for temporary disk storage and ensuring user privacy.

### 3. Dynamic Prompt Engineering & Strict JSON Schema
Engineered structured prompt templates with JSON schema outputs. The model dynamically balances depth, generating more key points and quiz questions for dense, multi-topic documents while maintaining concise outputs for short notes.

---

## 🚀 Quick Start (Local Setup)

### 1. Clone the repository
```bash
git clone https://github.com/Dilsath0512/studybuddy-ai.git
cd studybuddy-ai
```

### 2. Install dependencies
```bash
npm install
```

### 3. Setup environment variables
Create a `.env.local` file in the project root:
```env
GEMINI_API_KEY=your_gemini_api_key_here

# Firebase Configuration (Optional for Google Auth)
NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
```

### 4. Run development server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 👨‍💻 Author

**Dilsath**  
- GitHub: [@Dilsath0512](https://github.com/Dilsath0512)
- Project: [StudyBuddy AI](https://github.com/Dilsath0512/studybuddy-ai)
- Live: [https://studybuddy-ai-eosin.vercel.app/](https://studybuddy-ai-eosin.vercel.app/)

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).
