<div align="center">
  <img src="apps/web-next/public/gaskarir-logo.png" alt="GasKarir Logo" width="76" />
  <h1>GasKarir</h1>
  <p><strong>AI Career Prep Suite</strong> — Platform persiapan karir berbasis AI untuk analisis &amp; pembuatan CV ATS-friendly, simulasi interview suara, latihan assessment, pencarian lowongan, dan pelacakan lamaran kerja.</p>
  <p>
    <a href="#tangkapan-layar">Tangkapan Layar</a> ·
    <a href="#alur-aplikasi">Alur Aplikasi</a> ·
    <a href="#arsitektur-sistem">Arsitektur Sistem</a> ·
    <a href="#modul-utama">Modul Utama</a> ·
    <a href="#skema-database">Database</a> ·
    <a href="#memulai">Memulai</a>
  </p>
</div>

---

## Ringkasan Proyek

**GasKarir** adalah monorepo aplikasi persiapan karir berbasis **Next.js 16 (App Router)**, **React 19**, **TypeScript (strict mode)**, dan **Supabase** yang dirancang untuk pencari kerja di Indonesia. Aplikasi utama berada di `apps/web-next`, menggantikan prototipe Vite terdahulu (`apps/web-vite-backup` disimpan sebagai arsip).

Seluruh alur persiapan kerja disatukan dalam satu siklus terhubung: mulai dari menganalisis atau menyusun CV siap ATS, berlatih *mock interview* berbasis suara (*Speech-to-Text* + *Text-to-Speech*), mengikuti *assessment test* terstruktur, mencari lowongan yang sesuai profil dengan skor kecocokan AI, hingga memantau seluruh status lamaran di satu *tracker*.

---

## Tangkapan Layar

| Landing Page (Hero) | Enam Fitur Utama (Bento Grid) |
| :---: | :---: |
| ![Landing Page Hero](docs/screenshots/landing-hero.png) | ![Enam Fitur Utama](docs/screenshots/landing-features.png) |
| **Alur Kerja Platform** | **Halaman Autentikasi (`/login`)** |
| ![Alur Kerja](docs/screenshots/landing-workflow.png) | ![Login Page](docs/screenshots/login.png) |

<div align="center">
  <img src="docs/screenshots/error-404.png" alt="Halaman Error 404 Kustom GasKarir" width="72%" />
  <br />
  <sub><em>Halaman error kustom (400 / 401 / 403 / 404 / 408 / 409) dengan ilustrasi maskot GasKarir</em></sub>
</div>

---

## Alur Aplikasi

### 1. Alur Pengguna End-to-End

Pengguna memulai dari halaman publik, melewati autentikasi serta verifikasi email sebelum onboarding, lalu mengakses enam modul utama dari Dashboard yang bermuara ke riwayat dan pelacakan lamaran.

```mermaid
flowchart TD
    Landing["Landing Page (/)"] --> Login["Auth (/login): Email / Google OAuth"]
    Login -->|"Email belum terverifikasi"| Verify["Banner Verifikasi Email (Blokir /onboarding)"]
    Login -->|"Terverifikasi & belum onboarding"| Onboarding["Onboarding Multi-Langkah (/onboarding)"]
    Login -->|"Sudah onboarding"| Dashboard["Dashboard (/dashboard)"]
    Onboarding --> Dashboard

    Dashboard --> CVAnalyze["CV Analyzer (/cv -> /cv/analyze/[id])"]
    Dashboard --> CVBuilder["CV Builder (/cv/builder)"]
    Dashboard --> Interview["AI Mock Interview (/interview/setup -> /interview/[id] -> /result)"]
    Dashboard --> Assessment["Assessment Prep (/assessment/setup -> /assessment/[id] -> /review -> /result)"]
    Dashboard --> JobFinder["Job Finder (/jobs)"]
    Dashboard --> JobTracker["Job Tracker (/jobs/tracker)"]

    CVAnalyze -->|"Perbaiki kekurangan CV"| CVBuilder
    JobFinder -->|"Simpan lowongan & skor kecocokan"| JobTracker
    Interview -->|"Tautkan sesi latihan ke lamaran"| JobTracker
    Interview --> History["Riwayat & Profil (/history, /profile)"]
    Assessment --> History
```

### 2. Alur Request API & Perlindungan Keamanan

Setiap mutasi dari sisi klien menggunakan wrapper `fetchApi` / `fetchApiBlob` (`src/lib/fetch-api.ts`) agar token CSRF selalu tersinkronisasi dengan middleware dan respons error diparsing seragam.

```mermaid
sequenceDiagram
    autonumber
    participant Client as Browser (fetchApi / fetchApiBlob)
    participant MW as Next.js Middleware (middleware.ts)
    participant RL as Rate Limiter (Upstash Redis / Memory)
    participant Auth as Supabase SSR Session
    participant API as Route Handler (api-handler.ts + Zod)
    participant Svc as Service Layer & AI Cache
    participant DB as Supabase DB (RLS / Admin Client)

    Client->>MW: Request + cookie csrf_token + header X-CSRF-Token
    MW->>MW: Validasi double-submit CSRF (POST/PUT/PATCH/DELETE non-auth)
    MW->>RL: checkRateLimit(category, clientIP)
    RL-->>MW: Lolos + header X-RateLimit-*
    MW->>Auth: updateSession() & cek protected route
    MW->>API: Teruskan request
    API->>API: requireAuth() + validasi payload (Zod)
    API->>Svc: Eksekusi logika domain & cek ai-cache (TTL per userId)
    Svc->>DB: Query user-scoped RLS atau createAdminClient() pasca cek ownership
    DB-->>Client: JSON { data } atau { error: { code, message } }
```

---

## Modul Utama

| Modul | Rute Halaman | Kemampuan Utama |
| :--- | :--- | :--- |
| **AI Mock Interview** | `/interview/setup`, `/interview/[id]`, `/interview/[id]/result` | Setup 4 langkah (CV, lowongan dari teks/foto/tersimpan, persona pewawancara, bahasa `id`/`en`, gaya `santai`/`profesional`/`teknis`), tanya-jawab adaptif dengan hard-guard anti-kebocoran soal teknis pada interview HR, TTS via **OpenRouter Fish Audio S2.1 Pro** (fallback **ElevenLabs**), STT via **Web Speech API** dengan deduplikasi `isFinal`, perhitungan WPM & *filler words*, contoh jawaban, dan skor STAR/kompetensi. |
| **CV Analyzer** | `/cv`, `/cv/analyze/[id]` | Upload PDF, DOC, DOCX, atau gambar (maks. 5 MB); ekstraksi multi-jalur (`pdf-parse` + polyfill DOM, `mammoth`, metadata CV Builder, dan multimodal OCR via AI); skor kelolosan ATS, analisis *keyword gap*, dan saran perbaikan per section. |
| **CV Builder** | `/cv/builder` | Editor terstruktur dengan **Live Preview split pane**, autosave ke `localStorage` (debounce 2 detik), pengurutan ulang section, validasi inline, autofill dari CV teks, generate konten AI, **CV Tailoring** ke target lowongan, translasi ID/EN, serta ekspor **DOCX** dan **PDF LaTeX**. |
| **Assessment Prep** | `/assessment/setup`, `/assessment/[id]`, `/assessment/[id]/review`, `/assessment/[id]/result` | Simulasi tes seleksi terpadu (~52 menit, 142 soal) mencakup *Working Principle Fitness* (12 skenario), *W-Cognitive IQ Ability* (40 soal dengan timer 12 menit), dan *PAPIKostick Ver 2* (90 pasang pernyataan *forced-choice*), lengkap dengan navigasi lokal per section, *auto-advance* saat waktu habis, dan profil hasil. |
| **Job Finder** | `/jobs` | Pencarian lowongan LinkedIn & Indeed Indonesia lewat `scripts/scrape.py` (`python-jobspy`), pencocokan CV dengan persentase & rincian *match breakdown* (skill, pengalaman, pendidikan), filter tipe pekerjaan, pagination, generator **Cover Letter** 3 paragraf, dan **Saved Searches** dengan pengecekan lowongan baru otomatis. |
| **Job Tracker** | `/jobs/tracker` | Manajemen pipeline lamaran (`saved`, `applied`, `interview`, `offer`, `accepted`, `rejected`), grafik funnel proporsional, badge pengingat *Follow up* untuk lamaran `applied > 7 hari`, penautan sesi mock interview, sorting, dan ekspor **CSV** ramah Excel (UTF-8 BOM, separator `;`). |
| **Profil, Riwayat & Error Pages** | `/profile`, `/history`, `/not-found`, `/forbidden`, dll. | Pengelolaan profil target karir & avatar Supabase Storage, riwayat sesi terpusat, serta 6 halaman error kustom (400, 401, 403, 404, 408, 409). |

---

## Arsitektur Sistem

```mermaid
flowchart TB
    subgraph Browser["Client Layer (Browser)"]
        UI["Next.js Pages & Client Components ('use client')"]
        Speech["Web Speech API (use-speech.ts)"]
        ClientFetch["fetchApi / fetchApiBlob + localStorage Draft"]
    end

    subgraph NextServer["Next.js 16 App Router (apps/web-next)"]
        MW["Edge Middleware (CSRF + Rate Limit + Session Guard)"]
        RSC["Server Components (Default Rendering + SEO Metadata)"]
        API["API Route Handlers (src/app/api/**)"]
        Services["Domain Services (src/services/*.service.ts)"]
        Cache["In-Memory AI Cache (SHA-256 + userId scope)"]
    end

    subgraph External["External Services & Runtimes"]
        OpenRouter["OpenRouter API (LLM + Fish Audio TTS)"]
        ElevenLabs["ElevenLabs API (TTS Fallback)"]
        LaTeX["LaTeXOnline API (pdflatex PDF Compile)"]
        JobSpy["Python JobSpy Worker (scripts/scrape.py)"]
        Redis["Upstash Redis REST (Rate Limit)"]
    end

    subgraph Supabase["Supabase Platform"]
        SupaAuth["Supabase Auth (Email Verification + Google OAuth)"]
        SupaDB["PostgreSQL + Row Level Security (16 Tabel)"]
        SupaStorage["Supabase Storage (CV & Avatar)"]
    end

    UI --> ClientFetch --> MW
    Speech --> UI
    MW --> Redis
    MW --> SupaAuth
    MW --> RSC
    MW --> API
    API --> Services
    Services --> Cache
    Services --> OpenRouter
    Services --> ElevenLabs
    Services --> LaTeX
    Services --> JobSpy
    Services --> SupaDB
    Services --> SupaStorage
```

### Prinsip Desain & Konvensi Kode

- **Server vs Client Components**: Seluruh halaman secara default dirender sebagai Server Component; direktif `'use client'` hanya dipakai untuk state interaktif, *event handler*, `localStorage`, atau Web Speech API.
- **Pemisahan Layer (`api-handler.ts` & `services/`)**: Route handler memvalidasi autentikasi (`requireAuth`), kepemilikan resource (`requireOwnership`), dan schema input **Zod v4** (`src/lib/schemas.ts`), lalu mendelegasikan logika bisnis ke `src/services/*.service.ts`.
- **Format Respons Seragam**: Berhasil menggunakan `{ data }`; gagal menggunakan `{ error: { code, message } }` melalui hierarki `ApiError` (`UnauthorizedError`, `ForbiddenError`, `NotFoundError`, `ValidationError`).
- **Keamanan Berlapis**:
  - **Security Headers** di `apps/web-next/next.config.ts`: `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Strict-Transport-Security`, `Referrer-Policy`, dan `Permissions-Policy` (`camera=(self), microphone=(self)`).
  - **CSRF Double-Submit Cookie**: Divalidasi dengan perbandingan *constant-time* pada seluruh method `POST/PUT/PATCH/DELETE` di `/api/*` (kecuali `/api/auth/*`).
  - **Rate Limiting**: Menggunakan Upstash Redis REST (*fixed-window* `INCR + EXPIRE`) bila dikonfigurasi, dengan fallback *in-memory sliding window* per kategori endpoint dan IP klien.
  - **Row Level Security + Admin Guard**: Seluruh tabel memiliki kebijakan RLS; `createAdminClient()` (`SUPABASE_SERVICE_ROLE_KEY`) gagal secara eksplisit jika key hilang dan hanya dipakai di server untuk penulisan sistem setelah verifikasi kepemilikan.
- **Ekstraksi & Kompilasi Dokumen**: `pdf-parse` di-*lazy-load* saat runtime dan dimasukkan ke `serverExternalPackages` (bersama `pdfjs-dist`, `@napi-rs/canvas`, `mammoth`) dengan polyfill `DOMMatrix`/`Path2D` agar berjalan stabil di lingkungan serverless Vercel. Ekspor PDF CV menyusun arsip `.tar` LaTeX dari `public/templates/cv-template.tex` lalu mengkompilasinya via `https://latexonline.cc/data`.
- **Design System**: CSS Modules murni tanpa framework CSS eksternal (mengikuti `DESIGN.md`), memadukan tipografi **Comfortaa** dan **IBM Plex Mono**.

---

## Skema Database

Migrasi SQL berada di `apps/web-next/supabase/migrations/` (`001`–`010`):

| Migrasi | Cakupan & Tabel Utama |
| :--- | :--- |
| `001_initial_schema.sql` | Tabel inti: `profiles`, `resumes`, `interviews`, `questions`, `answers`, `results`, `feedback_items` beserta kebijakan RLS. |
| `002_profile_extra_fields.sql` | Penambahan kolom profil karier pada `profiles`. |
| `003_add_language_to_interviews.sql` | Dukungan bahasa (`id` / `en`) pada tabel `interviews`. |
| `004_create_question_reviews.sql` | Tabel `question_reviews` untuk ulasan & contoh jawaban per pertanyaan. |
| `005_assessment_cv_jobs.sql` | Modul baru: `assessments`, `assessment_questions`, `assessment_answers`, `cv_analyses`, `cv_builds`, `job_listings`, `job_applications`. |
| `006_unified_assessment.sql` | Dukungan sesi *unified assessment* 3 bagian. |
| `007_profile_desired_skills.sql` | Kolom target keahlian pada `profiles`. |
| `008_add_onboarding_completed.sql` | Flag status penyelesaian onboarding (`onboarding_completed`). |
| `009_backfill_interview_saved_jobs.sql` | Sinkronisasi data lowongan tersimpan dari sesi interview. |
| `010_job_saved_searches.sql` | Tabel `job_saved_searches` + tautan `job_applications.interview_session_id`. |

---

## Ringkasan API Routes (`apps/web-next/src/app/api`)

- **Auth & Onboarding**: `/api/auth/{login,register,logout,callback,forgot-password,reset-password}`, `/api/onboarding`
- **Profil & Analitik**: `/api/profile`, `/api/profile/avatar`, `/api/analytics`, `/api/public/stats`
- **Mock Interview & TTS**: `/api/interviews`, `/api/interviews/[id]`, `/api/interviews/[id]/{questions,answers,feedback,analyze,acknowledge,qna,example,result}`, `/api/tts`
- **CV & Resume**: `/api/resumes`, `/api/resumes/extract`, `/api/resumes/[id]`, `/api/resumes/[id]/extract`, `/api/cv/{analyze,generate-content,tailor,translate}`, `/api/cv/analyses`, `/api/cv/analyses/[id]`, `/api/cv/builds`, `/api/cv/builds/[id]`, `/api/cv/export/{docx,pdf}`
- **Assessment**: `/api/assessments`, `/api/assessments/[id]`, `/api/assessments/[id]/{submit,complete,review}`
- **Job Finder & Tracker**: `/api/jobs`, `/api/jobs/[id]`, `/api/jobs/search`, `/api/jobs/cover-letter`, `/api/jobs/stats`, `/api/jobs/applications`, `/api/jobs/applications/[id]`, `/api/jobs/saved-searches`, `/api/jobs/saved-searches/[id]`, `/api/jobs/saved-searches/[id]/check`

---

## Struktur Direktori

```text
Gaskarir/
├── package.json                        # Root npm workspaces
├── docs/screenshots/                   # Tangkapan layar halaman untuk dokumentasi
├── apps/
│   ├── web-next/                       # Aplikasi utama Next.js 16 (App Router)
│   │   ├── next.config.ts              # Security headers & serverExternalPackages
│   │   ├── vitest.config.mts           # Konfigurasi unit test Vitest
│   │   ├── public/                     # Logo maskot, ilustrasi error, template CV (.tex/.html/.docx)
│   │   ├── scripts/scrape.py           # Scraper lowongan LinkedIn & Indeed (python-jobspy)
│   │   ├── supabase/migrations/        # 10 file migrasi SQL (001 - 010)
│   │   ├── __tests__/                  # Unit & integration test suite
│   │   └── src/
│   │       ├── middleware.ts           # CSRF, rate limiting, session guard
│   │       ├── app/                    # Pages & /api route handlers
│   │       ├── components/             # Layout (Sidebar, TopBar) & UI primitives
│   │       ├── context/                # AuthProvider context
│   │       ├── hooks/                  # use-api.ts, use-speech.ts
│   │       ├── lib/                    # api-handler, csrf, fetch-api, rate-limit, schemas, ai-client, ai-cache, seo
│   │       ├── services/               # Domain business logic (*.service.ts)
│   │       └── types/                  # Database & application TypeScript types
│   └── web-vite-backup/                # Arsip prototipe Vite terdahulu
└── README.md
```

---

## Tech Stack

- **Framework**: Next.js `16.2.6` (App Router + Turbopack), React `19.2.4`, TypeScript `5` (strict mode)
- **Backend & Database**: Supabase (`@supabase/ssr`, `@supabase/supabase-js` — PostgreSQL, Auth, Storage, RLS)
- **AI & Speech**: OpenRouter via `openai` SDK (`AI_MODEL`, Fish Audio TTS `TTS_MODEL`), `@google/genai`, ElevenLabs API (fallback TTS), Browser Web Speech API
- **Dokumen & Scraping**: `pdf-parse`, `mammoth`, `docx`, `docxtemplater`, `html2canvas`, LaTeXOnline PDF API, Python `python-jobspy`
- **Validasi, Cache & Rate Limit**: Zod `4.4.3`, SHA-256 in-memory AI cache, Upstash Redis REST
- **Testing**: Vitest `4.1.7` + `jsdom`

---

## Memulai

### Prasyarat

- **Node.js** 20+ dan **npm**
- **Python 3** dengan paket `python-jobspy` (dibutuhkan untuk fitur scraping Job Finder)
- Proyek **Supabase** aktif (jalankan migrasi `001` sampai `010` di `apps/web-next/supabase/migrations/`)

### Instalasi

```bash
# 1. Install dependencies monorepo dari root
npm install

# 2. (Opsional untuk fitur Job Finder) Install dependency Python JobSpy
pip install python-jobspy

# 3. Buat file environment di apps/web-next/.env.local
# (lihat daftar variabel environment di bawah)

# 4. Jalankan server pengembangan
cd apps/web-next
npm run dev
```

Buka `http://localhost:3000` di browser.

### Environment Variables (`apps/web-next/.env.local`)

```env
# Wajib — Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Wajib untuk AI & TTS — OpenRouter (atau GEMINI_API_KEY sebagai fallback key)
OPENROUTER_API_KEY=your_openrouter_api_key
AI_MODEL=google/gemini-2.5-flash-lite
TTS_MODEL=fish-audio/s2.1-pro-free:free

# Opsional — Fallback TTS, Rate Limit produksi, dan SEO URL
ELEVENLABS_API_KEY=your_elevenlabs_api_key
UPSTASH_REDIS_REST_URL=your_upstash_redis_rest_url
UPSTASH_REDIS_REST_TOKEN=your_upstash_redis_rest_token
NEXT_PUBLIC_SITE_URL=https://gaskarir.com
```

### Script Tersedia (`apps/web-next`)

```bash
npm run dev          # Jalankan Next.js dev server (Turbopack)
npm run build        # Build production Next.js
npm start            # Jalankan server production
npm run lint         # Jalankan ESLint
npm test             # Jalankan seluruh test Vitest (vitest run)
npm run test:watch   # Jalankan test Vitest dalam mode watch
```

---

## Lisensi

Proprietary — All rights reserved.
