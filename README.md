# Startup Navigator

**Comprehensive AI-powered guide to launching and scaling startups.**
Live Demo - https://startup-navigator-lime.vercel.app/

Premium SaaS experience for founders — Explore playbooks, RAG-powered AI Search with citations, resources/templates, authenticated dashboard analytics, and a full admin panel for knowledge-base management.

![Next.js](https://img.shields.io/badge/Next.js-15-black)
![React](https://img.shields.io/badge/React-19-61dafb)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![Prisma](https://img.shields.io/badge/Prisma-Postgres-2D3748)
![Gemini](https://img.shields.io/badge/AI-Gemini%20RAG-14B8A6)

---

## Project Overview

Startup Navigator helps Indian founders navigate:

- Company registration & Startup India / DPIIT
- Funding, investors, pitch decks
- GST, income tax, legal compliance
- Branding, marketing, hiring, sales, scaling
- AI tools, automation, cyber security, finance

The product ships as a production-ready Next.js App Router application with Clerk auth, Neon Postgres + pgvector, Gemini RAG, and Supabase Storage.

## Architecture

```text
Browser (App Router + Framer Motion UI)
    │
    ├─ Server Components / Server Actions
    ├─ API Routes (SSE chat, admin CRUD, webhooks)
    │
    ├─ Clerk ─────────── Auth + RBAC (USER | ADMIN)
    ├─ Neon Postgres ─── Articles, resources, chat, embeddings (pgvector)
    ├─ Gemini ────────── Embeddings + streaming generation
    └─ Supabase Storage ─ PDF / resource uploads
```

### RAG Flow

1. **Ingest** — Articles/PDFs are chunked with LangChain `RecursiveCharacterTextSplitter`.
2. **Embed** — Chunks are embedded with Gemini `text-embedding-004` and stored as `vector(768)`.
3. **Retrieve** — Query embedding → cosine similarity (`<=>`) top-k chunks (keyword fallback when DB/API offline).
4. **Generate** — Context + chat history → Gemini `gemini-2.0-flash` streaming answer with source citations.
5. **Persist** — Sessions/messages and search history saved for the dashboard.

### Prompt Engineering

System behavior is encoded in `src/lib/ai/rag.ts`:

- Role: India-first startup advisor
- Must cite `[Source N]` when using retrieved context
- If retrieval is weak, still give practical guidance and label general advice
- Follow-ups use last 6 messages for continuity

## Tech Stack

| Layer | Choice |
|-------|--------|
| Frontend | Next.js 15, React 19, TypeScript, Tailwind CSS 4, shadcn-style UI, Framer Motion |
| Forms | React Hook Form + Zod |
| Data | TanStack Query, Prisma, Neon Postgres, pgvector |
| Auth | Clerk (Google/GitHub OAuth via Clerk dashboard) |
| AI | Google Gemini + LangChain text splitters |
| Storage | Supabase Storage |
| Charts | Recharts |
| Toasts | Sonner |
| Deploy | Vercel |

## Folder Structure

```text
src/
  app/
    (marketing)/     Home, Explore, Resources, About, Contact
    admin/           Admin dashboard + CRUD
    ai-search/       RAG chat UI
    dashboard/       User analytics
    api/             Chat SSE, admin, newsletter, contact, Clerk webhook
    sign-in|sign-up  Clerk / demo auth
  components/        UI, layout, marketing, chat, admin, charts
  content/           Seed categories, articles, resources
  lib/               db, auth, rag, supabase, content adapters
prisma/
  schema.prisma
  seed.ts
```

## Installation

```bash
# 1. Install
npm install --legacy-peer-deps

# 2. Environment
cp .env.example .env.local
# Fill keys (see below)

# 3. Database (Neon)
# Enable pgvector in Neon SQL editor:
#   CREATE EXTENSION IF NOT EXISTS vector;
npx prisma db push
npm run db:seed

# 4. Dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

> Without cloud keys, the app still runs using seed content + keyword RAG + `NEXT_PUBLIC_DEV_BYPASS_AUTH=true` demo admin access.

## Environment Variables

```bash
DATABASE_URL=
DIRECT_URL=

NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
CLERK_WEBHOOK_SECRET=

NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard

GOOGLE_GENERATIVE_AI_API_KEY=

NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
SUPABASE_STORAGE_BUCKET=resources

NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_DEV_BYPASS_AUTH=false
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Turbopack dev server |
| `npm run build` | Prisma generate + production build |
| `npm run start` | Start production server |
| `npm run lint` | ESLint |
| `npm run db:push` | Push Prisma schema to Neon |
| `npm run db:seed` | Seed categories, articles, resources, chunks |
| `npm run db:studio` | Prisma Studio |

## Pages

| Route | Description |
|-------|-------------|
| `/` | Marketing home — hero, features, roadmap, topics, testimonials, FAQ, newsletter |
| `/explore` | Topic grid (26 categories) |
| `/explore/[slug]` | Full article + related guides |
| `/ai-search` | Streaming RAG chat with citations & history |
| `/resources` | Filterable templates, PDFs, government links |
| `/dashboard` | Searches, bookmarks, charts, activity |
| `/about` | Mission, vision, technology, timeline |
| `/contact` | Validated form + map + FAQ |
| `/sign-in` `/sign-up` | Clerk auth (or demo bypass) |
| `/admin/*` | Stats, articles, resources, categories, users, AI documents |
| `/profile` | Account + dark mode |

## Authentication & Roles

- **USER** — dashboard, bookmarks, chat history
- **ADMIN** — full admin panel + knowledge base uploads

Set Clerk `publicMetadata.role` to `"admin"` for admin users. Users sync via `getSessionUser()` upsert and optional `/api/webhooks/clerk`.

### Demo credentials (local bypass)

When Clerk keys are empty and `NEXT_PUBLIC_DEV_BYPASS_AUTH=true`:

| Role | Access |
|------|--------|
| Demo Admin | Open `/dashboard` or `/admin` without login |
| Seed emails (after DB seed) | `admin@startupnavigator.app` / `founder@startupnavigator.app` |

With Clerk enabled, create users in the Clerk dashboard and set admin metadata.

## AI Architecture

- **Retrieval:** pgvector cosine similarity, fallback keyword search over seed articles
- **Generation:** Gemini streaming over SSE (`/api/chat`)
- **Offline mode:** Deterministic markdown answers from retrieved seed chunks when no API key

## Deployment

### 1. Neon

1. Create a Neon project
2. Copy connection strings into `DATABASE_URL` / `DIRECT_URL`
3. Run `CREATE EXTENSION IF NOT EXISTS vector;`
4. `npx prisma db push && npm run db:seed`

### 2. Clerk

1. Create application, enable Email, Google, GitHub
2. Add keys to Vercel env
3. (Optional) Webhook → `/api/webhooks/clerk`

### 3. Gemini

1. Create API key in Google AI Studio
2. Set `GOOGLE_GENERATIVE_AI_API_KEY`

### 4. Supabase Storage

1. Create project + public `resources` bucket
2. Set URL + service role key

### 5. Vercel

```bash
npm i -g vercel
vercel
# Add all env vars in Vercel project settings
vercel --prod
```

Set `NEXT_PUBLIC_APP_URL` to your production domain and `NEXT_PUBLIC_DEV_BYPASS_AUTH=false`.

## Screenshots

Run locally and capture:

1. Home hero with glass navbar
2. Explore topic grid
3. AI Search streaming answer + citations
4. Resources filters
5. Dashboard charts
6. Admin knowledge upload

## Testing checklist

- [x] `npm run lint`
- [x] `npm run build`
- [ ] Manual: Home → Explore → Article
- [ ] Manual: AI Search suggested question
- [ ] Manual: Resources filter + save
- [ ] Manual: Dashboard + Admin CRUD
- [ ] Manual: Contact + Newsletter forms

## Future Improvements

- Full-text + hybrid search ranking
- Multi-tenant organization workspaces
- Email digests via Resend
- Real-time collaboration on pitch decks
- Evaluation harness for RAG answer quality
- Playwright E2E suite in CI

## License

Private / proprietary unless otherwise stated by the repository owner.

---

Built as a production-quality founder OS — not a CRUD demo.
