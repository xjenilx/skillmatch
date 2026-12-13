# SkillMatch — Smart Job Portal

A modern full-stack job portal with AI skill matching. Job seekers see a live percentage match score on every job listing. Recruiters see applicants ranked by skill match automatically.

## Stack

| Layer    | Tech                              |
|----------|-----------------------------------|
| Frontend | React 18 + Vite                   |
| Styling  | Tailwind CSS v3                   |
| Routing  | React Router v6                   |
| Backend  | Supabase (Auth + PostgreSQL + RLS)|
| Icons    | Lucide React                      |

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start development server (works fully in demo mode without Supabase)
npm run dev
```

The app runs in **demo mode** immediately — no Supabase setup needed. Three sample seeker profiles and 8 realistic jobs are pre-loaded with the matching engine fully active.

## Demo Accounts

| Name          | Email                  | Password   | Role      |
|---------------|------------------------|------------|-----------|
| Alex Rivera   | alex@demo.com          | demo1234   | Seeker    |
| Jordan Kim    | jordan@demo.com        | demo1234   | Seeker    |
| Sam Patel     | sam@demo.com           | demo1234   | Seeker    |
| Sarah Chen    | recruiter@demo.com     | demo1234   | Recruiter |

## Connect Supabase (optional)

1. Create a project at [supabase.com](https://supabase.com)
2. Run `supabase/schema.sql` in the SQL Editor
3. Copy `.env.example` to `.env` and fill in your credentials:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

4. Restart the dev server

## Features

### Job Seekers
- **Resume upload** — drag-and-drop a resume; skills are extracted automatically
- **Skill selector** — pick skills from a categorised list of 80+ options
- **Match scores** — every job shows a live % score based on your skills
- **Skill breakdown** — see exactly which skills you have and which are missing
- **One-click apply** — apply with an optional cover note
- **Application tracker** — visual stepper showing Applied → Reviewing → Interviewed → Offer

### Recruiters
- **Post jobs** — with required skills that feed the matching engine
- **Edit / delete** jobs
- **Applicants dashboard** — all applicants ranked highest-to-lowest by match score
- **Status management** — update each applicant through the hiring pipeline
- **Skill breakdown** — see matched vs missing skills per applicant

## Project Structure

```
src/
├── components/
│   ├── layout/     Navbar, Layout
│   └── ui/         MatchScore, SkillPill, Modal, StatusBadge, etc.
├── context/        AppContext (global state + reducer)
├── data/           sampleData.js, skills.js
├── lib/            skillEngine.js, resumeParser.js, supabase.js
└── pages/
    ├── auth/       LoginPage, RegisterPage
    ├── seeker/     JobsPage, JobDetailPage, ApplicationsPage, ProfilePage
    └── recruiter/  RecruiterJobsPage, PostJobPage, ApplicantsPage
```

## Skill Matching Algorithm

The engine in `src/lib/skillEngine.js`:

1. Normalises skill names (lowercase + trim)
2. Resolves aliases (e.g. "react.js" matches "react", "nodejs" matches "node.js")
3. Score = `matched / required * 100`
4. Labels: Excellent (≥90%), Strong (≥70%), Good (≥50%), Partial (≥30%), Low (<30%)
