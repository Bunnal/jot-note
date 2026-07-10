# Jot — Development Roadmap

Each phase has concrete acceptance criteria. No phase is complete until all
its criteria pass. Phases are executed in order.

---

## Phase 1: Project Setup & Design System

**Goal:** Scaffold the Next.js project, install all dependencies, configure
Tailwind v4 design tokens, and verify the dev environment works.

### Tasks

- [ ] Initialize Next.js 15 project with App Router, TypeScript, Tailwind,
      ESLint, `src/` directory, and `@/*` import alias.
- [ ] Install runtime dependencies:
      `zustand`, `dexie`, `dexie-react-hooks`, `lucide-react`,
      `framer-motion`, `@use-gesture/react`.
- [ ] Initialize shadcn/ui (`npx shadcn@latest init`) and install base
      primitives: `button`, `checkbox`, `toggle-group`, `sonner` (toast).
- [ ] Configure `globals.css` with full design token system:
  - Dark mode colors (bg, card, border, text levels).
  - Light mode overrides via `[data-theme="light"]`.
  - 8 accent color CSS custom properties.
  - Inter font from `next/font/google`.
- [ ] Create `.env.local.example` with Firebase config placeholders.
- [ ] Verify: `npm run dev` starts without errors, dark background renders.

### Acceptance Criteria

- [ ] `npm run build` exits 0 with zero TypeScript errors.
- [ ] Dev server renders a dark-themed page with Inter font.
- [ ] shadcn/ui `<Button>` renders correctly with Tailwind styles.

---

## Phase 2: UI Scaffold (Mock State, No Backend)

**Goal:** Build all UI components and screens matching the design mockups.
Use hardcoded mock data — no Dexie, no Firebase, no sync. This phase is
purely visual and interactive.

### Tasks

#### Layout & Navigation
- [ ] Build `ViewSwitcher` — `[Today]` / `[Plan]` pill toggle with active
      accent color indicator. Controls which view is displayed.
- [ ] Build `BottomNav` — fixed bottom bar with 3 tabs (Today, Plan,
      Settings). Active tab highlighted.
- [ ] Build root `layout.tsx` with theme provider, BottomNav, and safe
      area padding for mobile.

#### Quick Capture Input
- [ ] Build `QuickCapture` — glassmorphic input card with `+` icon prefix.
  - Today view placeholder: `"What's on your mind?"` with `↵ Enter` hint.
  - Plan view placeholder: `"I need to..."`.
  - On Enter: adds task to mock list, clears input, keeps focus.
  - Framer Motion: new tasks animate in with slide-down + fade.

#### Task Items & Lists
- [ ] Build `TaskItem` — single row with:
  - Custom checkbox (accent-colored fill + animated checkmark path on check).
  - Title text (strikethrough + muted when completed).
  - Optional tag sublabel (`● Work`, `▷ Personal`).
  - Swipe gestures: right-swipe (>80px) = complete, left-swipe = delete.
  - Undo toast on delete via `sonner`.
- [ ] Build `TaskList` — renders `TaskItem` array with `AnimatePresence`
      for enter/exit transitions.
- [ ] Build `CollapsibleSection` — expandable group header (`THIS WEEK`,
      `LATER`) with chevron toggle and smooth height animation.
- [ ] Build `DailyCounter` — footer badge showing `✓ X done today`.

#### Screens
- [ ] **Today screen (`/`)**: ViewSwitcher (Today active) → date subtitle →
      QuickCapture → active tasks → completed tasks (separated) →
      DailyCounter.
- [ ] **Plan screen (`/plan`)**: ViewSwitcher (Plan active) → QuickCapture
      (`"I need to..."`) → CollapsibleSection `THIS WEEK` →
      CollapsibleSection `LATER`.
- [ ] **Settings screen (`/settings`)**: Back arrow + title → Appearance
      toggle (Light/Dark) → AccentPicker (8 swatches with ✓) → AuthCard
      (placeholder) → Export Data row → Clear All Data row.

#### Settings Components
- [ ] Build `AccentPicker` — 8 circular color swatches. Active one shows ✓.
      Clicking changes the accent CSS variable live.
- [ ] Build `AuthCard` — glassmorphic card with "Sign in to sync across
      devices" + `AUTHENTICATE →` button. Shows "Coming soon" toast
      in this phase.

#### 🟡 Privacy Policy Page (Pre-Launch Safeguard)
- [ ] Create `src/app/privacy/page.tsx` — static server component.
- [ ] Create `src/content/privacy.md` with policy content covering:
      what we collect, how we use it, third-party services, data
      retention, data portability, data deletion, cookies, children.
      (Full spec in ARCHITECTURE.md §10.)
- [ ] Link to `/privacy` from Settings footer.

### Acceptance Criteria

- [ ] All 3 screens + privacy page visually match the mockups / spec.
- [ ] Pill toggle switches between Today and Plan views.
- [ ] Typing + Enter adds a mock task with animation.
- [ ] Checkbox toggles task completion with checkmark animation.
- [ ] Swipe right on a task shows completion. Swipe left shows delete +
      undo toast.
- [ ] Accent color changes apply immediately across all UI elements.
- [ ] Dark/Light theme toggle works.
- [ ] Layout is mobile-first and responsive (320px–768px primary range).
- [ ] `/privacy` page renders complete privacy policy text.

---

## Phase 3: Local-First Data Engine (Dexie.js)

**Goal:** Replace all mock state with Dexie.js (IndexedDB). Every task
operation persists locally. App survives page refresh with zero data loss.

### Tasks

- [ ] Implement `src/lib/db.ts` — Dexie database with `tasks` and
      `settings` tables, version 1 schema, typed interfaces.
- [ ] Implement `src/hooks/use-tasks.ts` — CRUD hook using Dexie's
      `useLiveQuery()` for reactive reads:
  - `addTask(title, section, tag?)` — generates UUID, writes to Dexie.
  - `toggleComplete(id)` — flips `isCompleted`, sets `completedAt`.
  - `deleteTask(id)` — soft delete (sets `deletedAt`).
  - `getTodayTasks()` — returns tasks where `activityDate === today` and
    `deletedAt === null`.
  - `getPlanTasks(section)` — returns tasks where `section` is
    `'this_week'` or `'later'` and `deletedAt === null`.
  - `getCompletedTodayCount()` — count of today's completed tasks.
- [ ] Implement `src/store/ui-store.ts` — Zustand store for ephemeral UI
      state only (active view tab, settings modal open, etc.).
- [ ] Wire all screens to use `use-tasks.ts` instead of mock data.
- [ ] Implement Export Data (JSON download of all tasks from Dexie).
- [ ] Implement Clear All Data (wipe Dexie tables + confirm dialog).
- [ ] Persist theme + accent preferences to Dexie `settings` table.

#### 🔴 Safari PWA Install Prompt (Pre-Launch Safeguard)
- [ ] Implement `src/hooks/use-safari-prompt.ts` — detects Safari browser
      + non-PWA context. Triggers after user creates 3rd task.
      (Full spec in ARCHITECTURE.md §9.)
- [ ] Build `SafariInstallBanner` component — non-intrusive bottom banner
      with "Show me how" (opens share → add to home screen instructions)
      and "Dismiss" (stores dismissal in Dexie, re-prompts after 7 days).
- [ ] Fallback: show softer "Sign in to back up your tasks" nudge if
      Safari prompt is dismissed.

### Acceptance Criteria

- [ ] Add 5 tasks → refresh page → all 5 tasks are still visible.
- [ ] Complete a task → refresh → task is still completed.
- [ ] Delete a task → refresh → task is gone from UI.
- [ ] Export Data downloads a valid `.json` file with all tasks.
- [ ] Clear All Data removes all tasks after confirmation.
- [ ] Theme and accent preferences persist across page refreshes.
- [ ] On Safari (non-PWA): after 3rd task, install prompt banner appears.
- [ ] Dismissing the banner hides it; it re-appears after 7 days.

---

## Phase 4: Firebase Sync & Authentication

**Goal:** Add optional Google sign-in and bidirectional sync between Dexie
and Firestore. App remains fully functional without auth.

### Tasks

- [ ] Create Firebase project (Spark plan). Enable Firestore + Auth
      (Google provider). Set privacy policy URL on OAuth consent screen
      to `https://your-domain.vercel.app/privacy`.
- [ ] Implement `src/lib/firebase.ts` — initialize Firebase app, Firestore
      (with offline persistence **disabled**), and Auth.
- [ ] Deploy Firestore security rules from `ARCHITECTURE.md`.
- [ ] Implement `src/hooks/use-auth.ts` — Firebase Auth state hook:
  - `signInWithGoogle()` — popup OAuth flow.
  - `signOut()`.
  - `user` reactive state (null for guest, `User` object for authed).
- [ ] Implement `src/lib/sync.ts` — bidirectional sync engine:
  - **Push**: on Dexie mutation, if authenticated, queue a Firestore
    write. Batch up to 500 operations. On success, update `syncStatus`
    to `'synced'`.
  - **Pull**: attach `onSnapshot` listener to `users/{uid}/tasks`.
    On remote change, merge into Dexie using last-write-wins
    (`updatedAt` comparison).
  - **Guest → Auth migration**: on first sign-in, bulk-upload all local
    tasks with `syncStatus: 'pending'` to Firestore.
- [ ] Wire `AuthCard` component to real Firebase Auth flow.
- [ ] Show sync status indicator in UI (subtle icon: synced ✓ / syncing ↻).
- [ ] Write unit tests for the sync engine:
  - Test: local write with no auth → stays in Dexie only.
  - Test: local write with auth → pushed to Firestore mock.
  - Test: remote change arrives → merged into Dexie.
  - Test: conflict (same task edited locally and remotely) → last-write
    wins by `updatedAt`.

#### 🔴 Firebase SDK Lazy-Loading (Pre-Launch Safeguard)
- [ ] Enforce lazy-loading rule: `src/lib/firebase.ts` is **never**
      imported at the top level of any file. All access goes through
      `await import('@/lib/firebase')`. (Full spec in ARCHITECTURE.md §8.)
- [ ] `src/lib/sync.ts` is also lazy-loaded — only activated after auth.
- [ ] Add ESLint `no-restricted-imports` rule to flag any accidental
      top-level `import` of `firebase/*` outside of `src/lib/firebase.ts`.
- [ ] Verify: guest user's network tab shows **zero** Firebase SDK requests.

### Acceptance Criteria

- [ ] App works identically with and without sign-in (no regressions).
- [ ] Sign in with Google → all local tasks appear in Firestore console.
- [ ] Create a task on Device A → appears on Device B within 5 seconds.
- [ ] Sign out → app continues working locally, no data loss.
- [ ] Airplane mode → create tasks → go online → tasks sync to Firestore.
- [ ] All sync unit tests pass.
- [ ] **Guest user bundle check**: open Network tab → zero `firebase`
      chunk downloads until "Sign In" is clicked.
- [ ] ESLint `no-restricted-imports` rule catches any direct firebase
      imports outside `src/lib/firebase.ts`.

---

## Phase 5: PWA & Polish

**Goal:** Make the app installable, offline-capable, and production-ready.

### Tasks

- [ ] Configure Serwist for Next.js 15 App Router:
  - Service worker with precaching of app shell.
  - Runtime caching strategy for static assets.
  - Offline fallback page.
- [ ] Add PWA manifest (`public/manifest.json`):
  - App name: "Jot", short name: "Jot".
  - Theme color matching dark mode.
  - Icons: 192x192, 512x512, maskable.
  - `display: "standalone"`, `start_url: "/"`.
- [ ] Generate PWA icons from `jot_logo.svg`.
- [ ] Add `<meta>` tags for iOS Safari: `apple-mobile-web-app-capable`,
      status bar style, splash screens.
- [ ] Test Lighthouse PWA audit → target score ≥ 90.
- [ ] Performance polish:
  - Code-split settings page (not needed on initial load).
  - Optimize Framer Motion bundle (tree-shake unused features).
  - Verify First Contentful Paint < 1.5s on 4G throttled.
- [ ] Final visual QA against all mockups on:
  - iPhone SE (375px) — small mobile.
  - iPhone 15 Pro (393px) — standard mobile.
  - iPad (768px) — tablet.
  - Desktop (1280px) — ensure centered, max-width container.
- [ ] Write `README.md` with:
  - Project description.
  - Local development setup.
  - Firebase configuration steps.
  - Deployment to Vercel instructions.
  - Environment variables reference.

### Acceptance Criteria

- [ ] App installs on iOS Safari (Add to Home Screen) and Android Chrome.
- [ ] App works fully offline (create tasks, check them off, navigate).
- [ ] Lighthouse PWA score ≥ 90.
- [ ] Lighthouse Performance score ≥ 85.
- [ ] `npm run build` exits 0, deploy preview on Vercel works.
- [ ] README is complete and accurate.

---

## Pre-Launch Safeguard Traceability

These three critical items from the architecture rating are now wired into
the roadmap with acceptance criteria:

| Safeguard | Phase | Section | Verification |
|---|---|---|---|
| 🔴 Firebase SDK lazy-loading | Phase 4 | Sync & Auth | Guest network tab shows zero Firebase requests |
| 🔴 Safari PWA install prompt | Phase 3 | Local-First | Banner appears after 3rd task on Safari non-PWA |
| 🟡 Privacy policy page | Phase 2 | UI Scaffold | `/privacy` renders complete policy text |

---

## Phase Summary

| Phase | Scope | Depends On |
|---|---|---|
| **1. Setup** | Scaffold, deps, design tokens | Nothing |
| **2. UI Scaffold** | All screens + privacy page, mock data | Phase 1 |
| **3. Local-First** | Dexie.js persistence + Safari prompt | Phase 2 |
| **4. Sync & Auth** | Firebase (lazy-loaded), sync engine, tests | Phase 3 |
| **5. PWA & Polish** | Installability, offline, perf | Phase 4 |
