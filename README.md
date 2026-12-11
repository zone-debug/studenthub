# StudentHub

A calm, modern multi-user student productivity web application designed for students worldwide to organize courses, assignments, calendar deadlines, lecture notes, and deep-work focus sessions.

## Features

- **Landing Page (`/`):** Minimalist Linear/Notion-inspired homepage with session-aware header navigation and light/dark workspace preview.
- **Multi-User Authentication (`/login`, `/signup`, `/auth/callback`):** Email/password auth powered by Supabase + Next.js 16 `proxy.ts` session refresh and protected `/dashboard/*` routes.
- **Dashboard Overview (`/dashboard`):** Live metrics (Active Courses, Open Assignments, Study Notes, Focus Time), quick-create modals, upcoming deadlines, and course snapshot.
- **Courses (`/dashboard/courses`):** Full CRUD with 7 curated accent colors, instructors, terms, credits, and open task counts.
- **Assignments (`/dashboard/assignments`):** Full CRUD, one-click status cycling (`To do → In progress → Done`), priority badges, due dates with overdue indicators, and status/course filtering.
- **Study Calendar (`/dashboard/calendar`):** Monthly `Sun–Sat` calendar grid with course color-coded deadline chips, month navigation, day inspection panel, and unscheduled task tracker.
- **Notes (`/dashboard/notes`):** Course-linked lecture notes and study guides with pin/unpin sorting, real-time search, and course filtering.
- **Focus Timer (`/dashboard/focus`):** Pomodoro intervals (`25m` Focus, `5m` Short Break, `15m` Long Break) with progress bar, optional goal & course linking, and PostgreSQL session history.
- **Settings (`/dashboard/settings`):** Profile management (`full_name`, `institution`, `major`, `timezone`) and explicit 3-state Appearance selector (`System`, `Light`, `Dark`).
- **Command Palette (`Ctrl+K` / `⌘K`):** Instant keyboard navigation across pages, live courses, open assignments, and theme switches.

## Tech Stack

- **Framework:** [Next.js 16](https://nextjs.org/) (App Router, React 19, TypeScript, Turbopack)
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/) with CSS `light-dark()` & `<meta name="color-scheme">` theming
- **UI Primitives:** [shadcn/ui](https://ui.shadcn.com/) (`base-nova` style) + [Lucide React](https://lucide.dev/)
- **Backend & Database:** [Supabase](https://supabase.com/) Auth + PostgreSQL with Row Level Security (RLS)

## Project Structure

```text
StudentHub/
├── supabase/
│   ├── migrations/
│   │   ├── 0001_initial_auth_profiles.sql
│   │   ├── 0002_courses_and_assignments.sql
│   │   └── 0003_notes_and_focus_sessions.sql
│   └── run-all-migrations.sql
├── src/
│   ├── app/
│   │   ├── (auth)/             # /login, /signup
│   │   ├── auth/callback/      # Email confirmation & OAuth code exchange
│   │   └── dashboard/          # Protected workspace (/dashboard, courses, assignments, calendar, notes, focus, settings)
│   ├── components/
│   │   ├── layout/             # Public header & session-aware auth nav
│   │   ├── theme/              # Light/dark theme toggle
│   │   ├── ui/                 # shadcn/ui primitives
│   │   └── workspace/          # Sidebar shell & Ctrl+K Command Palette
│   ├── config/                 # Site-wide metadata
│   ├── features/               # Domain modules (auth, courses, assignments, calendar, notes, focus, settings)
│   ├── lib/supabase/           # Browser, server, proxy, and env helpers
│   ├── types/                  # Database & domain TypeScript definitions
│   └── proxy.ts                # Next.js 16 session refresh & route protection
├── .env.example
├── components.json
└── package.json
```

## Getting Started Locally

### 1. Install dependencies

```bash
npm install
```

### 2. Configure Supabase

1. Create a project at [supabase.com](https://supabase.com/).
2. Copy `.env.example` to `.env.local` and set your public project URL and anon/publishable key:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-public-anon-key
```

3. Run [`supabase/run-all-migrations.sql`](supabase/run-all-migrations.sql) in your Supabase **SQL Editor** to create `profiles`, `courses`, `assignments`, `notes`, and `focus_sessions` with RLS policies.
4. In Supabase **Authentication → URL Configuration**, add `http://localhost:3000/auth/callback` to **Redirect URLs**.

### 3. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deploying to Vercel

1. **Push to GitHub:**
   ```bash
   git remote add origin https://github.com/<your-username>/studenthub.git
   git branch -M main
   git push -u origin main
   ```
2. **Import into Vercel:**
   - Go to [vercel.com/new](https://vercel.com/new) and import your `studenthub` repository.
   - Add the two environment variables under **Project Settings → Environment Variables**:
     - `NEXT_PUBLIC_SUPABASE_URL`
     - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - Click **Deploy**.
3. **Update Supabase Auth URLs:**
   - In Supabase **Authentication → URL Configuration**:
     - Set **Site URL** to `https://<your-vercel-domain>.vercel.app`
     - Add `https://<your-vercel-domain>.vercel.app/auth/callback` to **Redirect URLs**

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create an optimized production build |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint across the project |
