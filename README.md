<div align="center">

#  Habit Tracker Dashboard

**A "Don't Break the Chain" habit consistency tracker with a GitHub-contributions-style calendar.**

Built with React 19, TypeScript, and Firebase — designed and documented as a production-grade portfolio project.

[![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)](https://vite.dev)
[![Firebase](https://img.shields.io/badge/Firebase-Auth%20%2B%20Firestore-FFCA28?logo=firebase&logoColor=white)](https://firebase.google.com)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)
[![CI](https://img.shields.io/badge/CI-GitHub%20Actions-2088FF?logo=githubactions&logoColor=white)](./.github/workflows/ci.yml)

</div>

<!--  Screenshot placeholder — replace with an actual capture before publishing.
     Recommended: 1280×800, light mode, a habit with a few weeks of history. -->
<p align="center">
  <img src="./docs/screenshot-dashboard-light.png" alt="Dashboard screenshot — light mode" width="80%" />
</p>

<!-- 🎥 Demo GIF placeholder — a 5-10s clip of toggling a few days and switching habits
     communicates the interaction model faster than any amount of text. -->
<p align="center">
  <img src="./docs/demo.gif" alt="Demo: marking days and watching stats update live" width="80%" />
</p>

---

## Table of contents

- [Overview](#overview)
- [Features](#features)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Firebase setup](#firebase-setup)
- [Project structure](#project-structure)
- [Firestore data model](#firestore-data-model)
- [The streak algorithms](#the-streak-algorithms)
- [Design decisions](#design-decisions)
- [Good practices implemented](#good-practices-implemented)
- [Optimizations](#optimizations)
- [Scalability](#scalability)
- [Possible improvements](#possible-improvements)
- [Lessons learned](#lessons-learned)
- [npm scripts](#npm-scripts)
- [Commit & branch conventions](#commit--branch-conventions)
- [License](#license)

---

## Overview

Habit Tracker Dashboard lets a user register whether they completed a habit on a given day
and visualizes that history the way GitHub visualizes contributions: a grid of cells whose
color intensity encodes how long an unbroken streak was at that point. Break the chain, and
the next cells start again from the lightest shade — the visual is the incentive.

The project isn't a tutorial-scale demo. It's structured, typed, and documented the way a
small habit-tracking product would actually ship: a typed data layer, pure/testable business
logic separated from UI, a deliberately small Firestore schema chosen for query efficiency
and cost, and a component library built for reuse rather than one-off screens.

## Features

**Authentication**

- Email/password sign-up, login, and logout via Firebase Authentication
- Session persistence across page reloads and browser restarts
- Route protection — the dashboard is unreachable without a valid session

**Dashboard**

- Current streak, longest streak, total days completed, and monthly completion rate
- A trailing 53-week contribution calendar, click-to-toggle per day
- Multiple habits per user, switchable from the sidebar

**Interface**

- Light and dark mode, persisted and respecting the OS preference on first visit
- Fully responsive, down to a single-column mobile layout
- Subtle motion (fades, scale-ins) that respects `prefers-reduced-motion`

## Tech stack

| Layer        | Choice                                       | Why                                                                            |
| ------------ | -------------------------------------------- | ------------------------------------------------------------------------------ |
| UI           | React 19 + TypeScript                        | Latest stable React, full type safety, no `any`                                |
| Build tool   | Vite                                         | Sub-second HMR, native ESM, minimal config                                     |
| Auth & data  | Firebase Authentication + Firestore          | Managed auth and a realtime, serverless database — no backend to operate       |
| Routing      | React Router 7                               | Standard, well-documented client-side routing                                  |
| Global state | Context API                                  | See [Design decisions](#design-decisions) for why this was sufficient          |
| Styling      | Tailwind CSS                                 | Utility-first, keeps styling colocated with markup, trivial dark-mode variants |
| Tooling      | ESLint (flat config, typed rules) + Prettier | Consistent, enforced code style; CI-gated                                      |

No state-management, date, or UI-kit libraries were added beyond what's listed above — see
[Design decisions](#design-decisions) for why each one earns its place instead of being
included by default.

## Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                              Pages                                │
│         LoginPage · RegisterPage · DashboardPage · 404           │
├──────────────────────────────────────────────────────────────────┤
│                            Components                             │
│   layout/  ui/  calendar/  dashboard/  auth/  (all reusable)     │
├──────────────────────────────────────────────────────────────────┤
│         Contexts (Auth, Theme, Toast, Habit) + Hooks              │
│   useAuth · useHabits · useHabitEntries · useHabitStats  …       │
├───────────────────────────┬──────────────────────────────────────┤
│         Algorithms          │              Services               │
│  pure fns, zero UI/SDK deps │  Firestore & Firebase Auth I/O      │
│  streaks · completionRate   │  auth.service · habits.service       │
│  monthlyProgress · calendar │  entries.service                     │
├───────────────────────────┴──────────────────────────────────────┤
│                        Firebase (Auth + Firestore)                │
└──────────────────────────────────────────────────────────────────┘
```

The dependency direction only ever points downward: components call hooks, hooks call
services and algorithms, services call the Firebase SDK. No component ever imports
`firebase/firestore` directly, and no algorithm ever imports React — which is what makes the
streak math independently unit-testable and the UI swappable without touching business logic.

## Getting started

**Prerequisites:** Node.js 20+, a Firebase project (see [Firebase setup](#firebase-setup)).

```bash
# 1. Clone and install
git clone https://github.com/your-username/habit-tracker-dashboard.git
cd habit-tracker-dashboard
npm install

# 2. Configure environment variables
cp .env.example .env.local
# then fill in .env.local with your Firebase project's web config

# 3. Run the dev server
npm run dev
```

The app is served at `http://localhost:5173`.

## Environment variables

All configuration is read from Vite env vars, defined in `.env.local` (gitignored — see
`.env.example` for the template):

| Variable                            | Description                                                      |
| ----------------------------------- | ---------------------------------------------------------------- |
| `VITE_FIREBASE_API_KEY`             | Firebase Web API key                                             |
| `VITE_FIREBASE_AUTH_DOMAIN`         | `<project-id>.firebaseapp.com`                                   |
| `VITE_FIREBASE_PROJECT_ID`          | Firebase project ID                                              |
| `VITE_FIREBASE_STORAGE_BUCKET`      | `<project-id>.firebasestorage.app`                               |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Sender ID (unused today, reserved for future push notifications) |
| `VITE_FIREBASE_APP_ID`              | Firebase Web App ID                                              |

## Firebase setup

1. Create a project at [console.firebase.google.com](https://console.firebase.google.com).
2. **Authentication** → Sign-in method → enable **Email/Password**.
3. **Firestore Database** → create a database (production mode is fine; the rules below
   handle access control).
4. **Project settings** → your apps → add a **Web app**, copy the config values into
   `.env.local`.
5. Deploy the included security rules and indexes:
   ```bash
   npm install -g firebase-tools
   firebase login
   cp .firebaserc.example .firebaserc   # then set your project ID
   firebase deploy --only firestore:rules,firestore:indexes
   ```
6. (Optional) Deploy to Firebase Hosting: `npm run deploy` (builds, then runs
   `firebase deploy --only hosting`).

## Project structure

```
src/
├── algorithms/     # Pure functions: streaks, completion rate, calendar intensity
├── components/
│   ├── auth/       # ProtectedRoute
│   ├── calendar/    # ContributionCalendar, CalendarCell
│   ├── dashboard/   # StatsPanel
│   ├── layout/      # Navbar, Sidebar, AuthLayout
│   └── ui/          # DashboardCard, Modal, Toast, LoadingSpinner
├── contexts/        # AuthContext, ThemeContext, ToastContext, HabitContext
├── firebase/        # SDK initialization (config.ts)
├── hooks/           # useAuth, useHabits, useHabitEntries, useHabitStats, …
├── pages/           # LoginPage, RegisterPage, DashboardPage, NotFoundPage
├── services/        # auth.service, habits.service, entries.service (all Firestore I/O)
├── types/           # Shared TypeScript interfaces
├── utils/           # dateUtils, formatters
├── App.tsx          # Routes + provider composition
├── main.tsx         # React entry point
└── index.css        # Design tokens + Tailwind layers
```

Business logic never lives inside a component: a component's job is to render `props` and
call a hook or context action — everything else (Firestore reads/writes, streak math, date
math) is imported from `algorithms/`, `services/`, or `utils/`.

## Firestore data model

```
users/{uid}
    { email, displayName, photoURL, activeHabitId, createdAt }

habits/{uid}/habitList/{habitId}
    { name, emoji, color, archived, createdAt }

entries/{habitId}_{yyyy-mm-dd}
    { uid, habitId, date, completed, updatedAt }
```

This is intentionally **not** the "one giant collection" the brief warns against. Three
choices shape it:

**1. `entries` is flat, not nested under `habits/{uid}/{habitId}/…`.**
The document ID is deterministic: `${habitId}_${date}`. That single decision is what makes
toggling a day a _single targeted write_ — `setDoc`/`deleteDoc` by direct reference, no query,
no read-before-write. A nested-subcollection design would still need a query (or a second
round trip) just to know whether a day's document exists before writing it.

**2. Range queries hit one composite index.**
Rendering a month or a trailing year is one query:

```ts
where('habitId', '==', id).where('date', '>=', start).where('date', '<=', end);
```

served by the composite index in `firestore.indexes.json` (`habitId ASC, date ASC`). Firestore
bills and scales per **document read**, not per collection size — a user with three years of
history pays exactly the same per-query cost as one with three weeks, because only the
documents inside the requested range are ever read.

**3. Unmarking a day deletes the document instead of writing `completed: false`.**
The collection only ever holds "this day happened" records. This keeps both storage and every
range query's result set as small as possible — an unmarked day costs nothing to store or
read.

**4. Habits live in a subcollection scoped to their owner** (`habits/{uid}/habitList`), not a
top-level `habits` collection. Listing "this user's habits" is then a query that can never
scan another user's data, and Firestore security rules can authorize the entire subcollection
with one `isOwner(uid)` check instead of filtering document-by-document.

**Read/cost summary**

| Operation                     | Query                    | Reads            |
| ----------------------------- | ------------------------ | ---------------- |
| Toggle a day                  | direct doc write by ID   | 1 write, 0 reads |
| Load 1 month                  | range query on `entries` | ≤31              |
| Load trailing year (calendar) | range query on `entries` | ≤371             |
| List a user's habits          | subcollection query      | 1 per habit      |

## The streak algorithms

All four required calculations live in `src/algorithms/`, are pure (no side effects, no
Firebase, no React), and are unit-testable in isolation:

- **`calculateCurrentStreak`** (`streaks.ts`) — walks backward day-by-day from today using an
  `O(1)`-lookup `Set` of completed dates. If today isn't marked yet, it isn't treated as a
  break (a habit isn't "missed" until its day is over). **O(n + k)** — `n` to build the
  lookup set, `k` for the length of the current streak.
- **`calculateLongestStreak`** (`streaks.ts`) — sorts completed dates and does a single pass
  comparing consecutive gaps. **O(n log n)**, dominated by the sort.
- **`calculateCompletionRate`** (`completionRate.ts`) — completed days over total days in a
  range. **O(n)**.
- **`calculateMonthlyProgress`** (`monthlyProgress.ts`) — like completion rate, but the
  denominator is _days elapsed_ for the current month (not the full month), so the percentage
  isn't artificially deflated by days that haven't happened yet. **O(n)**.
- **`buildCalendarGrid`** (`calendarIntensity.ts`) — the "break the chain resets the color"
  logic. A single forward pass tracks a running `runLength`, resetting to `0` the moment a day
  is missed; each day's intensity bucket (1-5) is derived from that run length against a fixed
  set of thresholds. **O(n + d)**, where `d` is the number of days in the visible range
  (~371 for a year).

## Design decisions

**Why React Context was enough (and when I'd reach for Redux/Zustand).**
This app has exactly one meaningfully shared, cross-cutting piece of client state — "who's
logged in, which habit is active, what does its calendar look like" — and it's read by a
shallow, predictable part of the tree (the dashboard route). Context re-renders every
consumer on every value change, which is a real cost for high-frequency global state, but
`HabitContext` updates only on user-driven events (toggle a day, switch habits) — not on
every keystroke or animation frame — so that cost never shows up in practice. I'd migrate to
Zustand (over Redux, for less boilerplate) if any of the following became true: state needed
to be read from outside the React tree, selective/partial subscriptions became necessary to
avoid re-rendering unrelated parts of a much larger tree, or the app grew multiple
independent, high-frequency state slices (e.g. a live collaborative calendar) where Context's
"one value, every consumer re-renders" model would start costing real performance.

**Why Tailwind over CSS Modules.**
The brief's visual references — GitHub, Linear, Vercel — all share a small, disciplined
design-token vocabulary (a handful of neutrals, one accent, tight spacing scale). Tailwind
keeps that vocabulary enforced at the class level (`bg-surface`, `text-ink-muted`) instead of
letting each CSS Module quietly invent its own one-off values, and makes dark mode a
zero-cost `dark:` variant rather than a second stylesheet to keep in sync.

**Why no date library, no UI kit, no state library.**
Every date operation this app needs is a handful of lines against the native `Date` API (see
`utils/dateUtils.ts`); every component is simple enough to own its own markup. Pulling in
date-fns, a component kit, or Redux would each solve problems this app doesn't have, at the
cost of bundle size and a dependency to keep patched — the brief's "no unnecessary libraries"
guidance, taken literally.

## Good practices implemented

- **Strict TypeScript**: `strict: true`, no `any` anywhere (enforced by
  `@typescript-eslint/no-explicit-any` at `error` level in CI), explicit interfaces for every
  Firestore document shape.
- **Separation of concerns**: UI (`components/`, `pages/`) never imports the Firebase SDK
  directly; all reads/writes go through `services/`; all math lives in `algorithms/`.
- **DRY**: shared UI chrome (`AuthLayout`), shared Firestore mapping helpers, a single
  `toDateKey`/`fromDateKey` pair used everywhere a date touches Firestore.
- **KISS**: no state library, no date library, no component kit — see
  [Design decisions](#design-decisions).
- **Component-driven development**: every component in `components/` is used in more than one
  context or is designed to be (e.g. `ContributionCalendar` has no idea what a "habit" is —
  it just renders `CalendarDay[]`).
- **Accessible by default**: visible focus rings, `aria-pressed`/`aria-label` on every
  interactive calendar cell, `role="alert"`/`aria-live` on toasts and errors,
  `prefers-reduced-motion` respected globally.
- **CI-gated quality**: lint, format check, typecheck, and build all run on every push (see
  `.github/workflows/ci.yml`).

## Optimizations

- **`React.memo` on `CalendarCell`** — the trailing-year grid renders ~371 cells; without
  memoization, toggling one day would re-render the entire grid instead of just the affected
  cell.
- **Manual Vite chunk splitting** (`vite.config.ts`) — `react`/`react-dom`/`react-router-dom`
  and the Firebase SDK are split into their own chunks so browsers cache the (rarely
  changing) framework code independently of app code.
- **Deterministic Firestore document IDs** — every day-toggle is a single targeted write, with
  no read-before-write round trip.
- **Deletion over soft-deletion** for unmarked days, keeping every range query's result set as
  small as the actual completed history.

## Scalability

The data model scales in the dimension that matters for this product: **history length**.
A user with five years of daily entries costs the same per-query read count as a user with
five weeks, because every query the app issues is range-bounded (a month, a trailing year) —
never "give me everything." The one dimension this schema doesn't optimize for is an
extremely high _number of habits per user_ with heavy cross-habit aggregation (e.g. "show me
a combined heatmap across 50 habits") — at that scale, precomputing aggregates via a Cloud
Function trigger on `entries` writes (rather than computing streaks client-side on every load)
would be the next step; see below.

## Possible improvements

- **Cloud Functions** to precompute and cache `currentStreak`/`longestStreak` on the habit
  document itself on every entry write, so the dashboard's initial load doesn't need to
  download a full year of entries just to show two numbers.
- **Offline support** via Firestore's built-in offline persistence, so toggling a day works
  without a connection and syncs once back online.
- **Habit reminders** via scheduled Cloud Functions + push notifications.
- **A full focus trap** in `<Modal />` (currently Escape-to-close and a backdrop click; a
  proper trap would cycle Tab focus within the dialog).
- **Automated tests** — the algorithms layer is designed to be trivially unit-testable
  (pure functions, no mocks needed); Vitest + Testing Library would be the natural next
  addition.

## Lessons learned

Designing the Firestore schema before writing a single component clarified the UI far more
than sketching screens first — once "a day toggle is one write, a month is one query" was
settled, the hooks and components that consume that data fell out naturally. The trickiest
part wasn't the streak math itself but deciding _what counts as a break_: whether "today"
should count against the streak before the day is over turned out to matter more for how the
app feels to use than any algorithmic complexity concern.

## npm scripts

| Script                 | Description                              |
| ---------------------- | ---------------------------------------- |
| `npm run dev`          | Start the Vite dev server                |
| `npm run build`        | Type-check, then build for production    |
| `npm run preview`      | Preview the production build locally     |
| `npm run lint`         | Run ESLint (zero warnings allowed)       |
| `npm run lint:fix`     | Run ESLint with autofix                  |
| `npm run format`       | Format the codebase with Prettier        |
| `npm run format:check` | Check formatting without writing changes |
| `npm run typecheck`    | Type-check without emitting output       |
| `npm run deploy`       | Build, then deploy to Firebase Hosting   |

## Commit & branch conventions

Commits follow [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: add monthly completion rate card
fix: correct streak reset when a day is unmarked
docs: expand Firestore data model section
refactor: extract date helpers out of the calendar component
chore: bump Firebase SDK to 11.2
```

Branches follow a lightweight Git Flow:

```
main                 → always deployable
feature/<slug>       → new functionality, branched from main
fix/<slug>           → bug fixes
chore/<slug>         → tooling, dependencies, docs
```

## License

Distributed under the [MIT License](./LICENSE).
