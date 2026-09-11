# StudyBuddy AI — Intelligent Active Recall & Exam Preparation Platform

[![Live Application](https://img.shields.io/badge/Live_App-Visit_StudyBuddy_AI-FF6B2C?style=for-the-badge&logo=vercel&logoColor=white)](https://studybuddy-ai-eosin.vercel.app/)
[![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![Google Gemini](https://img.shields.io/badge/Google_Gemini-4285F4?style=for-the-badge&logo=google&logoColor=white)](https://aistudio.google.com/)
[![Firebase Auth](https://img.shields.io/badge/Firebase_Auth-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)](https://firebase.google.com/)

> **StudyBuddy AI** is an advanced, student-centric study and exam preparation platform. It transforms course documents, lecture notes, and textbooks into structured synthesis, active recall flashcards with SM-2 spaced repetition, dynamic question banks, timed mock exams, focus area mastery analytics, and deterministic daily exam study schedules.

---

## 🚀 Live Demo

Experience the platform live:

👉 **[https://studybuddy-ai-eosin.vercel.app/](https://studybuddy-ai-eosin.vercel.app/)**

---

## 🎯 Core Features & Capabilities

### 1. Document Ingestion & AI Synthesis (Workspace)
- **Multi-Format Processing**: Seamlessly ingests PDF, DOCX, and TXT materials.
- **Structured Knowledge Synthesis**: Extracts concise summaries, core definitions, mechanisms, and key takeaways.
- **Key Concepts Extraction**: Auto-detects critical principles organized with clean, scannable hierarchies.
- **Ask StudyBuddy AI**: Interactive conversational tutor grounded strictly in the user's uploaded materials.
- **PDF Export**: Single-click export of structured study notes and revision sheets.

### 2. Active Recall Flashcards & Spaced Repetition
- **SM-2 Spaced Repetition**: Dynamic rating system (*Again*, *Hard*, *Good*, *Easy*) calculating deterministic review intervals.
- **Due Flashcards Mode**: Automatically surfaces cards that need immediate review to combat the forgetting curve.
- **Live State Synchronization**: Keeps review counts and upcoming due dates consistent across all sessions.

### 3. Comprehensive Question Bank & Quiz Practice
- **Reusable Question Inventory**: Maintains an expanding pool of targeted multiple-choice questions.
- **Instant Explanations & Rationale**: In-depth explanations for correct and incorrect answers to reinforce understanding.
- **Focus Topic Filtering**: Enables students to isolate and practice specific concepts.

### 4. Realistic Exam Mode
- **Timed Simulations**: Practice with realistic countdown timers mirroring actual exam conditions.
- **Exam Results Breakdown**: Detailed performance analytics, score percentages, and topic-by-topic mastery summaries.
- **Answer Review & Retake**: Step-by-step post-exam review with instant targeted remediation.

### 5. Focus Areas Mastery Tracking
- **Intelligent Mastery Categorization**: Automatically groups topics into **Needs Review**, **Developing**, and **Strong** based on cumulative interaction accuracy.
- **Targeted Practice Launcher**: One-click targeted quiz drills specifically designed to reinforce weak areas.

### 6. Progress Analytics Dashboard
- **Cumulative Learning Metrics**: Real-time tracking of total study sessions, overall quiz accuracy, flashcards reviewed, and exam performance.
- **Weak Topics Spotlight**: Quick-action links to immediately review concepts categorized as *Needs Review*.
- **Recent Activity Timeline**: Visual chronicle of recent quizzes, flashcard ratings, and completed exam attempts.

### 7. Exam Study Planner
- **Deterministic Study Scheduling**: Tailors daily preparation plans based on exam dates, daily available study hours, weak focus topics, due flashcards, and question bank inventory.
- **Strict Daily Time Budgeting**: Allocates focused 10m, 15m, 20m, and 30m tasks without exceeding the student's daily time limit.
- **Exam Countdown & Milestones**: Schedules mock exams 1–3 days prior to the test date, with light concept review on exam day.
- **Multi-Plan & Rescheduling Support**: Independent tracking for multiple course exams with task rescheduling and automatic past-task status tracking.

---

## 🛠️ Technology Stack

| Layer | Technologies & Architecture |
|---|---|
| **Frontend Framework** | **Next.js 16 (App Router)**, **React 19** |
| **Styling & Design System** | Custom Vanilla CSS, CSS Variables Design System, Responsive Breakpoints |
| **Artificial Intelligence** | **Google Gemini Models** (Structured JSON Schema synthesis, Multi-tier model cascade) |
| **Authentication & Security** | **Firebase Auth** (Google OAuth & Email/Password, UID-isolated user data) |
| **Spaced Repetition** | Deterministic SM-2 (SuperMemo-2) interval algorithm |
| **Document Processing** | In-memory text extraction for PDF and DOCX |
| **Hosting & CI/CD** | **Vercel** Cloud Platform |

---

## 👤 Author & Project

Developed by **Dilsath**

- **Live App**: [https://studybuddy-ai-eosin.vercel.app/](https://studybuddy-ai-eosin.vercel.app/)
- **GitHub**: [@Dilsath0512](https://github.com/Dilsath0512)
