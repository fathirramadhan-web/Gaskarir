# Latview

Platform karir berbasis AI yang membantu pengguna membuat CV profesional, latihan interview, assessment skill, dan melacak lamaran kerja.

## Tech Stack

- **Framework**: Next.js 16 (App Router) + React 19
- **Language**: TypeScript (strict mode)
- **Database**: Supabase (PostgreSQL + Auth + Storage)
- **AI**: Google Gemini AI + OpenAI (fallback)
- **Styling**: CSS Modules
- **Validation**: Zod v4
- **Testing**: Vitest
- **Package Manager**: npm

## Project Structure

```
apps/web-next/              # Main Next.js application
├── src/
│   ├── app/               # App Router pages & layouts
│   │   ├── (auth)/       # Authentication pages
│   │   ├── (dashboard)/  # Dashboard pages
│   │   ├── api/          # API routes
│   │   ├── cv/           # CV builder pages
│   │   ├── interview/    # Interview training pages
│   │   ├── assessment/   # Skill assessment pages
│   │   └── jobs/         # Job tracking pages
│   ├── components/        # React components
│   ├── services/          # Business logic layer
│   ├── lib/              # Utilities & helpers
│   ├── hooks/            # Custom React hooks
│   ├── types/            # TypeScript definitions
│   └── context/          # React Context providers
├── supabase/             # Database migrations & config
└── __tests__/            # Test files
```

## Getting Started

### Prerequisites

- Node.js 20+
- npm
- Supabase account

### Installation

```bash
# Install dependencies
npm install

# Set up environment variables
cp apps/web-next/.env.local.example apps/web-next/.env.local

# Run development server
cd apps/web-next
npm run dev
```

### Environment Variables

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
GEMINI_API_KEY=your_gemini_api_key
OPENAI_API_KEY=your_openai_api_key
```

## Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm start            # Start production server
npm run lint         # Run ESLint
npm test             # Run tests
npm run test:watch   # Run tests in watch mode
```

## Features

- **CV Builder**: AI-powered CV generation & templates
- **Interview Training**: Mock interview with AI feedback
- **Skill Assessment**: Technical & soft skill evaluation
- **Job Tracker**: Track job applications & deadlines
- **Profile Management**: User profiles & career history

## Architecture

### Server vs Client Components
- Default to Server Components
- Use `'use client'` only for: useState, useEffect, event handlers, browser APIs

### API Routes
- All routes use `src/lib/api-handler.ts`
- Request body validated with Zod schemas
- Response format: `{ success: boolean, data?: T, error?: string }`

### Services Layer
- Business logic in `src/services/*.service.ts`
- Service functions are pure (no side effects except DB calls)

### Database
- All tables have RLS policies
- Migrations are idempotent
- Always use parameterized queries

## Design System

Refer to `DESIGN.md` for complete design specifications including:
- Color palette & roles
- Typography rules
- Component styling
- Layout principles
- Responsive behavior

## Contributing

1. Read `CLAUDE.md` for project context & conventions
2. Follow TypeScript strict mode
3. Use CSS Modules for styling
4. Write tests for new features
5. Run lint before committing

## License

Proprietary - All rights reserved
