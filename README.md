# LearnHub

An online course marketplace built around Udemy's core concept: instructors publish courses made of sections and video lectures, students browse a catalog, enroll, and track their progress through a video player.

Not a visual clone — no Udemy branding or copy, just the same functional model (instructor/student roles, curriculum structure, catalog, player, progress).

## Stack

- Next.js 16 (App Router) + TypeScript, Tailwind CSS
- Prisma ORM + SQLite (`prisma/dev.db`) — swap the datasource to Postgres later without touching the query code
- Auth.js (NextAuth v5), credentials-based (email + password), JWT sessions
- Self-hosted video: uploads land in `uploads/`, served through a range-request-aware streaming route so seeking works

## Getting started

```bash
npm install
npx prisma migrate dev   # creates prisma/dev.db and applies the schema
npm run db:seed          # demo categories, courses, and accounts
npm run dev
```

Open http://localhost:3000.

Demo accounts (seeded, password `password123` for both):

- Instructor: `instructor@example.com`
- Student: `student@example.com`

## What's implemented (MVP scope)

- Sign up / sign in with a Student or Instructor role
- Instructors: create courses, build curriculum (sections + lectures), upload lecture videos, toggle free-preview lectures, publish/unpublish
- Students: browse/search the catalog by keyword/category/level, view a course page, enroll (free — no payment flow yet), watch lectures, mark lectures complete, see progress on a personal dashboard
- Video is streamed from local disk with HTTP Range support (seeking works in the `<video>` element)

Not included yet: paid checkout (the `price` field is there for it), reviews/ratings, quizzes, Q&A, wishlists, certificates.

## Project layout

- `src/app` — pages and API route handlers (App Router)
- `src/components` — client components (curriculum editor, video player, forms)
- `src/lib` — Prisma client, auth config, video storage, slug helpers
- `prisma/schema.prisma` — data model
- `uploads/` — uploaded lecture videos (gitignored)
