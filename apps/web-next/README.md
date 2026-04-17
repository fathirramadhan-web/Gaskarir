# Latview — AI Interview Simulator (Next.js)

Latview is a modern, Neo Brutalist AI-powered interview simulator. It leverages Google's Gemini Generative AI and the native Web Speech API to test candidates under pressure, providing real-time voice transcription, dynamic role-specific questioning, and rigorous feedback based on the S-T-A-R methodology.

This project is the rebuilt **Next.js 16 (App Router)** version, replacing the legacy React/Vite SPA.

## 🌟 Key Features

- **Neo Brutalist Design System:** Striking visual identity utilizing raw shapes, hard drop shadows (`var(--neo-shadow)`), and vibrant primary colors across standard Vanilla CSS Modules.
- **Gemini AI Evaluator:** Dynamic question generation & stringent scoring utilizing the `@google/genai` SDK and strictly structured JSON schemas.
- **Real-Time Speech-to-Text:** Live dictation and conversational logging using the native Browser `window.SpeechRecognition` API.
- **Advanced Metrics:** Live calculating Words-Per-Minute (WPM) and specific "Filler Word" trapping ("um", "ah", "eh").
- **Auth & Database:** Powered by Supabase Backend-as-a-Service, featuring secure magic link + password Auth and deep Row Level Security (RLS) protections.

## 🛠 Tech Stack

- **Framework:** Next.js 16 (App Router), React 19, TypeScript
- **Styling:** Vanilla CSS Modules + CSS Variables (`globals.css`)
- **Backend/DB:** Supabase (PostgreSQL, Auth, RLS)
- **AI/LLM:** Google Gemini 2.0 (`@google/genai`)
- **Speech SDK:** Web Speech API

## 🚀 Getting Started

### 1. Environment Setup

Copy `.env.example` to `.env.local` and add your required keys:

```bash
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
GEMINI_API_KEY=your_gemini_api_key
OPENROUTER_API_KEY=your_openrouter_api_key
AI_MODEL=google/gemini-2.5-flash-lite
```

### 2. Database Migration

Run the provided SQL file inside your Supabase project's SQL Editor:
- Navigate to `supabase/migrations/001_initial_schema.sql` (or wherever your schema file was saved).
- Execute the SQL to instantly create the required tables (`profiles`, `resumes`, `interviews`, `questions`, `answers`, `results`, `feedback_items`) along with their Row Level Security policies.

### 3. Installation & Development

```bash
# Install dependencies
npm install

# Start the development server
npm run dev
```

Visit `http://localhost:3000` to see the landing page.

## 🧠 AI Fallbacks & Graceful Degradation

If the `GEMINI_API_KEY` is not provided or the Google API enters a cooldown, Latview defaults to **Fallback Mode**. 
- Interview questions revert to a static list of high-quality behavioral STAR questions.
- Answer scoring reverts to heuristic measurement, evaluating the candidate strictly based on answer length, duration, and filler word penalty.

## 🗂 Project Structure

- `/src/app` - Next.js App Router pages (Landing, Login, Dashboard, Session, Result)
- `/src/app/api` - Backend Next.js Route Handlers proxying Supabase and Gemini logic
- `/src/components` - Reusable layout & UI elements
- `/src/context` - React Context Providers (e.g., `AuthProvider`)
- `/src/hooks` - Client-side SWR/fetch custom hooks (e.g., `useSpeechRecognition`)
- `/src/services` - Centralized business logic (AI, interviews, results) abstracting DB calls
- `/src/types` - Shared TypeScript Database schema definitions and DTOs

## 🔒 Security Posture

The application strictly enforces Supabase RLS. Standard users are restricted to modifying and viewing only their own `user_id` mapped rows. The AI and System responses bypass RLS safely and deliberately via the `SUPABASE_SERVICE_ROLE_KEY` wrapped securely behind server-side Next.js `/api` Route Handlers.
