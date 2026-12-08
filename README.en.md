# Solando

[![CI](https://github.com/Rafapizzas/Solando-Project/actions/workflows/ci.yml/badge.svg)](https://github.com/Rafapizzas/Solando-Project/actions/workflows/ci.yml)
![Next.js 14](https://img.shields.io/badge/Next.js-14-black)
![TypeScript strict](https://img.shields.io/badge/TypeScript-strict-3178c6)

**[Live demo](https://solando-project.vercel.app)** · [Português](./README.md) · [Design decisions](./docs/DECISIONS.md) (Portuguese)

A full-stack web app for running tabletop RPG sessions in the **Solando 4.0** system: character sheets
with automatic balancing, a live dice table, game-master tools, turn-based battles, synced music and an
AI assistant that answers rules questions.

It started as a personal project for a group of friends and grew with the players' feedback. The user
interface is in Brazilian Portuguese; the code, tests and this README are what you are reading.

![Solando home page](./docs/img/home.jpg)

| Sheet: identity, race and class | Sheet: attributes and derived stats |
| --- | --- |
| ![Identity tab](./docs/img/ficha-identidade.jpg) | ![Attributes tab](./docs/img/ficha-atributos.jpg) |

> The demo opens in **local mode**: create and edit sheets without an account (they are stored in your
> browser). Shared tables, community content, the feedback board and AI features need a login.

## What it does

| Area | Description |
| --- | --- |
| **Character sheet** | 20 attribute points, ranks F to S, derived Life/Sanity/Entropy, skills, talents, competences, conditions and a weight-based inventory. Imports text sheets (`.txt`, `.md`, `.docx`) with AI. |
| **Entropy Oracle** | Deterministic balance analysis (no AI): score, warnings and suggestions. Hints, not locks: the player decides. |
| **Live table** | Campaign rooms with invite links/emails, d100 rolls with advantage/disadvantage, shared history, critical-hit sound and animation. |
| **Game master** | Sheet overview, NPCs, scene stage, **battle mode** (initiative, turns, HP and conditions in real time) and a synced music player. |
| **Archmage** | AI chat that answers rules questions grounded in the rulebook, with prompt-injection protection and a no-key fallback. |
| **AI suite** | Character generator, names and lore, sheet explainer, skill cost analysis. |
| **Forge** | Custom skills, races and classes with cost calculation. |
| **Community** | Public showcase of player-made races, classes and skills. |
| **Friends, feedback board, extras** | Presence, comments and status on feedback, PNG sheet card export. |

## Engineering highlights

- **Pure rules engine.** All game math lives in `src/lib/solando/`: no React, no network, no database.
  It is unit-tested and shared by the sheet, the Oracle and the AI prompts.
- **Input validation at the boundary.** Every API route parses its body with a [Zod](https://zod.dev)
  schema (`src/lib/api/`) and answers 400 with a readable message instead of trusting `request.json()`.
- **AI is server-only and optional.** The Gemini key never reaches the browser; every AI route has a
  rate limit, a prompt-injection guard and a `{ fallback: true }` response so the UI degrades instead of
  breaking.
- **Works without an account.** With no environment variables the app runs in a `localStorage` mode;
  with Supabase configured, the same sheets move to Postgres with Row Level Security.
- **Tests that were tested.** 120+ Vitest tests cover the rules engine, the schemas and the API routes
  (Gemini mocked, no network). After writing them, 14 bugs were injected on purpose, one at a time;
  five escaped at first, each got a test, and now all are caught. Details in the
  [design decisions](./docs/DECISIONS.md) (Portuguese).
- **CI** runs install, typecheck, lint, test and build on every push and pull request.

## Stack

- **Next.js 14** (App Router) and **TypeScript** in `strict` mode
- **Tailwind CSS** and **Framer Motion**
- **Supabase**: auth (Google and password), Postgres with RLS, Realtime and Storage
- **Google Gemini**: AI, always on the server, with rate limit and fallback
- **Zod**: validation of every API input
- **Resend**: invite, feedback and notification emails (optional)
- **Vitest** and **Playwright** (smoke tests)

## Running locally

Requires Node 20 or newer.

```bash
git clone https://github.com/Rafapizzas/Solando-Project.git
cd Solando-Project
npm install
npm run dev
```

Open <http://localhost:3000>. With no environment variables the app runs in **local mode**: sheets are
saved in the browser, and everything that needs a server (accounts, shared tables, community, feedback
board, AI) is unavailable. To enable everything, copy `.env.example` to `.env.local` and fill it in
(see [`docs/DEPLOY.md`](./docs/DEPLOY.md), in Portuguese).

| Command | Does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build and run |
| `npm run typecheck` | Type check |
| `npm run lint` | ESLint |
| `npm test` | Unit and API tests (Vitest) |
| `npm run test:e2e` | Browser smoke tests (Playwright; run `npm run test:install` once) |

## Project layout

```text
src/
  app/            routes (App Router) and API routes in app/api
  components/     UI components (sheet tabs in components/tabs)
  lib/solando/    rules engine: pure, no network, no React
  lib/api/        Zod schemas and parseJson for the API routes
  lib/ai/         Gemini client, prompts, anti-injection and rate limit (server)
  lib/supabase/   Supabase clients (browser and server)
tests/unit/       rules engine tests
tests/api/        schema and API route tests (Gemini mocked, no network)
e2e/              browser tests
docs/             architecture, decisions, features, deploy, roadmap, database schema
```

## Known limitations

- The interface is Portuguese only.
- The AI rate limit is in memory, per instance: it contains bursts but is not an exact quota.
- Level progression for some races and classes exists only as text, not in the calculation.
- Browser tests cover only public routes; logged-in screens have no end-to-end test yet.
- The `skill-analyze` route still has its own Gemini client (it needs JSON output); unifying it with the
  shared one is on the [roadmap](./docs/ROADMAP.md).

## About the rules

Unofficial fan project, non-profit. The **Solando System** and the text of its manual belong to their
authors; this repository only implements a tool to play it.
