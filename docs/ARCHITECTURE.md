# Jot — System Architecture

---

## 1. Data Flow: Local-First Write → Background Sync → Firestore

The core architectural principle: **Dexie (IndexedDB) is the single source of
truth for all UI reads. Firestore is a remote backup that enables cross-device
sync.**

```
┌─────────────────────────────────────────────────────────────────────┐
│                        CLIENT (Browser / PWA)                       │
│                                                                     │
│  ┌──────────────┐    0ms     ┌──────────────┐                      │
│  │  React UI    │ ────────── │  Dexie.js    │                      │
│  │  (Zustand)   │  instant   │  (IndexedDB) │                      │
│  │              │ ◄──────── │              │                      │
│  └──────────────┘  reactive  └──────┬───────┘                      │
│                     queries         │                               │
│                                     │ on mutation                   │
│                              ┌──────▼───────┐                      │
│                              │  Sync Queue  │                      │
│                              │  (pending    │                      │
│                              │   changes)   │                      │
│                              └──────┬───────┘                      │
│                                     │                               │
└─────────────────────────────────────┼───────────────────────────────┘
                                      │ background push
                                      │ (when online + authenticated)
                                      ▼
┌─────────────────────────────────────────────────────────────────────┐
│                      FIREBASE (Spark / Free Tier)                   │
│                                                                     │
│  ┌──────────────┐         ┌──────────────────┐                     │
│  │  Firestore   │ ◄────── │  Security Rules  │                     │
│  │  (NoSQL DB)  │         │  (per-user ACL)  │                     │
│  └──────┬───────┘         └──────────────────┘                     │
│         │                                                           │
│         │ real-time listener (onSnapshot)                           │
│         │ (only active when authenticated)                          │
│         ▼                                                           │
│  ┌──────────────┐                                                   │
│  │  Client SDK  │ ──── pushes remote changes back to Dexie          │
│  └──────────────┘                                                   │
│                                                                     │
│  ┌──────────────┐                                                   │
│  │  Firebase    │   Google OAuth (optional, for cross-device sync)  │
│  │  Auth        │                                                   │
│  └──────────────┘                                                   │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

### Write Path (User creates a task)

1. User types in QuickCapture input → presses Enter.
2. Zustand `addTask()` action fires.
3. Task is written to **Dexie immediately** (IndexedDB, 0 ms).
4. UI re-renders via Dexie's `useLiveQuery()` observable (reactive, no
   manual refetch).
5. The task's `syncStatus` is set to `'pending'`.
6. **If authenticated and online**: the sync engine picks up pending tasks
   and pushes them to Firestore via batched writes. On success,
   `syncStatus` updates to `'synced'`.
7. **If guest or offline**: tasks remain local-only. No data loss.

### Read Path (UI displays tasks)

1. UI components call `useLiveQuery()` from Dexie — this returns a reactive
   observable that auto-updates when IndexedDB changes.
2. No Zustand needed for task data reads (Dexie's live queries are more
   efficient and avoid stale state).
3. Zustand is used only for ephemeral UI state (active view, theme, auth
   status).

### Sync Path (Firestore ↔ Dexie reconciliation)

1. On app load (if authenticated): attach a Firestore `onSnapshot` listener
   to the user's task collection.
2. Incoming remote changes are merged into Dexie using **last-write-wins**
   based on the `updatedAt` timestamp.
3. Outbound local changes are pushed via the sync queue (batched writes,
   max 500 per batch per Firestore limits).
4. Soft deletes: tasks are not physically removed from Firestore; they get
   a `deletedAt` timestamp. The sync engine propagates deletions in both
   directions.

### Trade-off: Why Not Use Firestore's Built-in Offline Persistence?

Firestore SDK has its own offline cache. Enabling it alongside Dexie would
create **two competing offline stores**, leading to:
- Cache invalidation ambiguity (which source is canonical?).
- Double storage consumption on mobile devices.
- Race conditions during sync resolution.

**Decision:** Disable Firestore's offline persistence entirely. Dexie is the
sole offline store. Firestore SDK is used only for online reads/writes.

---

## 2. Firestore Data Schema

### Collection: `users/{userId}`

```typescript
interface UserDoc {
  displayName: string;
  email: string;
  photoURL: string | null;
  preferences: {
    theme: 'dark' | 'light';
    accentColor: string; // one of the 8 accent keys
  };
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

### Subcollection: `users/{userId}/tasks/{taskId}`

```typescript
interface TaskDoc {
  title: string;
  section: 'today' | 'this_week' | 'later';
  isCompleted: boolean;
  tag: string | null;          // 'work', 'personal', etc.
  activityDate: string;        // ISO date string 'YYYY-MM-DD'
  completedAt: Timestamp | null;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  deletedAt: Timestamp | null; // soft delete for sync propagation
}
```

### Why Subcollection Instead of Root Collection?

- **Security rules are simpler.** `match /users/{userId}/tasks/{taskId}` with
  `request.auth.uid == userId` — one rule covers everything.
- **No composite indexes needed.** Querying a user's tasks is just querying
  within their subcollection.
- **Firestore pricing.** Reads are per-document. Subcollection queries only
  scan that user's documents, not the entire tasks table.

---

## 3. Dexie.js (IndexedDB) Schema

```typescript
// src/lib/db.ts
import Dexie, { type EntityTable } from 'dexie';

interface Task {
  id: string;           // UUID, generated client-side
  title: string;
  section: 'today' | 'this_week' | 'later';
  isCompleted: boolean;
  tag: string | null;
  activityDate: string; // 'YYYY-MM-DD'
  completedAt: number | null;  // Unix ms timestamp
  createdAt: number;           // Unix ms timestamp
  updatedAt: number;           // Unix ms timestamp
  deletedAt: number | null;    // Unix ms timestamp (soft delete)
  syncStatus: 'pending' | 'synced' | 'conflict';
}

interface Settings {
  key: string;   // 'theme', 'accentColor', 'guestDeviceId'
  value: string;
}

const db = new Dexie('JotDatabase') as Dexie & {
  tasks: EntityTable<Task, 'id'>;
  settings: EntityTable<Settings, 'key'>;
};

db.version(1).stores({
  tasks: 'id, section, activityDate, syncStatus, deletedAt',
  settings: 'key',
});

export { db };
export type { Task, Settings };
```

### Index Choices

| Index | Purpose |
|---|---|
| `id` (primary) | Direct lookups for sync operations |
| `section` | Filter tasks by Today / This Week / Later |
| `activityDate` | Query today's tasks by date string |
| `syncStatus` | Find all `'pending'` tasks for the sync queue |
| `deletedAt` | Exclude soft-deleted tasks from UI queries |

---

## 4. Firebase Security Rules

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Deny all access by default
    match /{document=**} {
      allow read, write: if false;
    }

    // User profile: only the owner can read/write
    match /users/{userId} {
      allow read, write: if request.auth != null
                         && request.auth.uid == userId;

      // Tasks subcollection: same owner-only rule
      match /tasks/{taskId} {
        allow read, write: if request.auth != null
                           && request.auth.uid == userId;

        // Validate incoming task data
        allow create: if request.auth.uid == userId
                      && request.resource.data.keys().hasAll([
                           'title', 'section', 'isCompleted',
                           'createdAt', 'updatedAt'
                         ])
                      && request.resource.data.title is string
                      && request.resource.data.title.size() > 0
                      && request.resource.data.title.size() <= 500
                      && request.resource.data.section in
                           ['today', 'this_week', 'later'];
      }
    }
  }
}
```

### Security Notes

- **No guest access to Firestore.** Guest data lives entirely in IndexedDB.
  Firestore is only touched after authentication.
- **Per-user isolation.** Users can never read or write another user's data.
- **Input validation.** Title length capped at 500 characters. Section must
  be one of the three valid enum values.

---

## 5. Project Folder Structure

```text
jot/
├── docs/                              # You are here
│   ├── PROJECT_BRIEF.md
│   ├── ARCHITECTURE.md
│   └── ROADMAP.md
├── ui/                                # Design mockups (existing)
│   ├── input.png
│   ├── task-view.png
│   ├── plan-view.png
│   ├── setting.png
│   ├── quick-capture.png
│   ├── jot_logo.png
│   └── jot_logo.svg
│
├── public/
│   ├── icons/                         # PWA icons (192, 512, maskable)
│   └── jot_logo.svg                   # Favicon / brand mark
│
├── src/
│   ├── app/
│   │   ├── layout.tsx                 # Root layout: font, theme, metadata
│   │   ├── page.tsx                   # Today view (home, default route)
│   │   ├── plan/
│   │   │   └── page.tsx               # Plan view (This Week / Later)
│   │   ├── settings/
│   │   │   └── page.tsx               # Settings (theme, accent, auth, data)
│   │   └── globals.css                # Design system tokens, Tailwind v4 @theme
│   │
│   ├── components/
│   │   ├── ui/                        # shadcn/ui primitives (auto-generated)
│   │   │   ├── button.tsx
│   │   │   ├── checkbox.tsx
│   │   │   ├── toggle-group.tsx
│   │   │   └── ...
│   │   ├── quick-capture.tsx          # Always-focused input bar
│   │   ├── task-item.tsx              # Single task row: checkbox, swipe
│   │   ├── task-list.tsx              # Animated list container
│   │   ├── collapsible-section.tsx    # Expandable This Week / Later groups
│   │   ├── view-switcher.tsx          # Today ↔ Plan pill toggle
│   │   ├── bottom-nav.tsx             # 3-tab bottom navigation
│   │   ├── accent-picker.tsx          # 8-color swatch selector
│   │   ├── auth-card.tsx              # "Sign in to sync" CTA
│   │   └── daily-counter.tsx          # "X done today" footer badge
│   │
│   ├── lib/
│   │   ├── db.ts                      # Dexie database definition & helpers
│   │   ├── firebase.ts                # Firebase app + Firestore + Auth init
│   │   ├── sync.ts                    # Sync engine: Dexie ↔ Firestore
│   │   └── utils.ts                   # shadcn cn() utility
│   │
│   ├── hooks/
│   │   ├── use-tasks.ts               # Task CRUD via Dexie useLiveQuery
│   │   ├── use-auth.ts                # Firebase Auth state hook
│   │   └── use-swipe.ts               # Swipe gesture hook (complete/delete)
│   │
│   ├── store/
│   │   └── ui-store.ts                # Zustand: active view, theme, modals
│   │
│   └── types/
│       └── index.ts                   # Shared TypeScript interfaces
│
├── serwist.config.ts                  # PWA service worker config
├── next.config.ts
├── tailwind.config.ts                 # Tailwind v4 (may be CSS-only)
├── components.json                    # shadcn/ui registry config
├── tsconfig.json
├── .env.local.example                 # Firebase config env vars template
├── .gitignore
├── package.json
└── README.md
```

### Structural Decisions

| Decision | Rationale |
|---|---|
| **Flat `components/` (no nested folders)** | With only ~10 components, nesting into `layout/`, `tasks/`, `settings/` subdirectories adds navigation overhead without clarity. Flat is faster to scan. If the app grows past 20 components, refactor into feature folders. |
| **`hooks/` separate from `components/`** | Hooks contain data logic (Dexie queries, auth state). Keeping them separate from presentational components enforces separation of concerns. |
| **`store/` is minimal** | Zustand manages only ephemeral UI state (active view, theme preference, modal visibility). Task data flows through Dexie's `useLiveQuery` — this avoids stale state bugs from dual-caching in both Zustand and IndexedDB. |
| **No `lib/api/` or `app/api/` routes** | All data operations go directly from client → Dexie → Firestore SDK. No server-side API layer needed. This keeps the architecture simple and avoids cold-start latency on Vercel serverless functions. |

---

## 6. Navigation Architecture

### Design Decision: Pill Toggle + Simplified Bottom Nav

Your mockups show both a `[Today] [Plan]` pill toggle **and** a 3-icon bottom
nav. Your spec says "lightweight pill toggle, not a full nav bar." To resolve
this, the architecture uses **both** with clear separation of concerns:

```
┌─────────────────────────────────────┐
│  [📅 Today]  [📋 Plan]             │  ← ViewSwitcher (pill toggle)
│                                     │     Switches the main content area
│  What's on your mind?        ↵     │     between Today and Plan views.
│─────────────────────────────────────│
│                                     │
│  □ Review design tokens             │
│    ● Work                           │
│  □ Draft update email               │
│  ☑ Review Q3 report  (strikethrough)│
│                                     │
│  ✓ 3 done today                     │
│                                     │
├─────────────────────────────────────┤
│   ⊕        [▣]         ⚙          │  ← BottomNav (3 tabs)
│  Today    Dashboard   Settings      │     ⊕ and [▣] map to Today / Plan
└─────────────────────────────────────┘     ⚙ navigates to /settings
```

- **ViewSwitcher** is inline within the page — fast, thumb-reachable toggle.
- **BottomNav** provides persistent access to Settings and acts as a
  secondary way to switch views (tapping ⊕ goes to Today, tapping [▣] goes
  to Plan).

This matches your mockups exactly while keeping the UX lightweight.

---

## 7. Risk Register

| Risk | Impact | Mitigation |
|---|---|---|
| **Dual offline cache confusion** (Firestore SDK cache + Dexie) | Data inconsistency, duplicate writes | Disable Firestore offline persistence. Dexie is sole offline store. |
| **Firestore Spark plan limits** (50K reads/day) | App breaks under heavy use | For personal use, this is ~700 task operations/hour — impossible to hit. Monitor via Firebase console. |
| **Serwist + Next.js 15 compatibility** | Build failures, broken service worker | Pin Serwist version, test PWA install flow in Phase 3 before shipping. |
| **IndexedDB storage limits** (browser-dependent) | Data loss on mobile Safari (7-day eviction for non-PWA) | PWA installation prevents eviction. Add "Install app" prompt for Safari users. Show storage usage in settings. |
| **Guest → Auth migration** | Local tasks not syncing after sign-in | On first auth, bulk-upload all local Dexie tasks to Firestore under the new userId. Idempotent by task UUID. |
| **Swipe gesture conflicts** | Accidental deletes, interferes with browser back gesture | Require minimum 80px swipe threshold. Add undo toast (5s) after delete. Disable left-swipe near screen edge. |

---

## 8. Firebase SDK Lazy-Loading Strategy

**Problem:** The Firebase Firestore + Auth SDKs add ~80 KB gzipped to the
JavaScript bundle. Guest users (the default experience) never need Firebase.
Loading it eagerly penalizes 100% of users to benefit the subset who sign in.

**Solution:** Dynamic `import()` — Firebase is never loaded at initial page
load. It is only fetched when the user explicitly clicks "Sign In."

### Implementation Pattern

```typescript
// src/lib/firebase.ts
// This file is NEVER imported at the top level.
// It is only loaded via dynamic import().

import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
const firestore = getFirestore(app);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export { app, firestore, auth, googleProvider };
```

```typescript
// src/hooks/use-auth.ts
// Firebase is loaded ONLY when signIn() is called.

let firebaseModule: typeof import('@/lib/firebase') | null = null;

async function loadFirebase() {
  if (!firebaseModule) {
    firebaseModule = await import('@/lib/firebase');
  }
  return firebaseModule;
}

export function useAuth() {
  const signIn = async () => {
    const { auth, googleProvider } = await loadFirebase();
    const { signInWithPopup } = await import('firebase/auth');
    return signInWithPopup(auth, googleProvider);
  };

  // ... rest of hook
}
```

### Bundle Impact

| Scenario | JS Downloaded | Savings |
|---|---|---|
| Guest user (no sign-in) | ~45 KB (React + Next.js + Dexie + UI) | **80 KB saved** — Firebase never loaded |
| Authenticated user | ~125 KB (everything) | Firebase loaded once on sign-in click, cached by browser |

### Rules

1. **No top-level `import` of `firebase/*` anywhere except `src/lib/firebase.ts`.**
2. **`src/lib/firebase.ts` is only ever loaded via `await import('@/lib/firebase')`.**
3. **The sync engine (`src/lib/sync.ts`) is also lazy-loaded** — it depends on Firebase and should only activate after auth.

---

## 9. Safari IndexedDB Eviction Detection & PWA Install Prompt

**Problem:** Safari (iOS and macOS) applies a **7-day eviction policy** to
IndexedDB storage for websites that are not installed as PWAs. If a guest
user visits Jot in Safari, adds tasks, and doesn't return for 7 days, Safari
may silently delete all their data.

This is the single highest-risk data loss scenario in the architecture.

### Detection Strategy

```typescript
// src/hooks/use-safari-prompt.ts

function isSafari(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent;
  return /Safari/.test(ua) && !/Chrome/.test(ua) && !/Chromium/.test(ua);
}

function isInstalledPWA(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as any).standalone === true
  );
}

export function useSafariPrompt() {
  const shouldShowPrompt = isSafari() && !isInstalledPWA();
  const hasTasks = /* check if Dexie has > 0 tasks */;

  // Show prompt only when the user has data worth protecting
  return {
    showPrompt: shouldShowPrompt && hasTasks,
  };
}
```

### UX Behavior

1. **When to show:** After the user creates their 3rd task (they now have
   data worth protecting), if they are on Safari and have not installed the
   PWA.
2. **What to show:** A non-intrusive bottom banner:
   ```
   ┌─────────────────────────────────────────────┐
   │ 📱 Install Jot to keep your data safe       │
   │ Safari may clear local data after 7 days.   │
   │                                             │
   │ [Show me how]              [Dismiss]        │
   └─────────────────────────────────────────────┘
   ```
3. **"Show me how":** Opens a brief instruction overlay explaining:
   - Tap the **Share** button (⬆) in Safari
   - Tap **"Add to Home Screen"**
   - Tap **"Add"**
4. **Dismiss behavior:** Stores `safariPromptDismissed: true` in Dexie
   settings. Prompt does not reappear for 7 days after dismissal.
5. **Why not auto-trigger `beforeinstallprompt`?** Safari does not support
   the `beforeinstallprompt` Web API. Manual guidance is the only option.

### Alternative Safeguard: Sign-In Nudge

For users who dismiss the PWA prompt, show a softer periodic nudge:
> "Sign in to back up your tasks to the cloud — free forever."

This offers a second path to data safety without requiring PWA installation.

---

## 10. Privacy Policy & GDPR Compliance

**Problem:** Any app that collects user data (even an email via Google OAuth)
should have a privacy policy. GDPR requires it for EU users. Google OAuth
consent screens also require a privacy policy URL.

### Route: `/privacy`

A static Next.js page rendering the privacy policy content. No dynamic data.

### Policy Content Requirements

The privacy policy must clearly state:

| Section | Content |
|---|---|
| **What we collect** | **Guest mode:** Nothing. All data is stored locally on your device. We have no servers, no databases, no access to your data. **Signed-in mode:** Email address, display name, and profile photo from your Google account. Your tasks and notes are stored in Firebase Firestore under your user account. |
| **How we use it** | Solely to sync your tasks across your devices. We do not analyze, sell, share, or monetize your data in any way. |
| **Third-party services** | Firebase (Google Cloud) for data storage and authentication. Vercel for website hosting. No analytics, no tracking pixels, no advertising SDKs. |
| **Data retention** | Your data is stored as long as your account exists. You can delete all data at any time via Settings → Clear All Data. |
| **Data portability** | You can export all your data as a JSON file via Settings → Export Data. |
| **Data deletion** | Settings → Clear All Data removes all local data. For cloud data, deleting your account removes all Firestore documents. |
| **Cookies** | We do not use cookies. Authentication state is managed via Firebase Auth SDK tokens stored in browser memory. |
| **Children** | This app is not directed at children under 13. |
| **Contact** | [Your email address] for privacy questions. |

### Implementation

```
src/app/privacy/page.tsx    — Static page, server component (no JS)
src/content/privacy.md      — Privacy policy content in markdown
```

The page uses `@next/mdx` or a simple markdown renderer to display the
policy. This keeps the content editable without touching React code.

### Google OAuth Requirement

When configuring Firebase Auth → Google provider, the Google OAuth consent
screen requires:
- **Privacy policy URL**: `https://your-domain.vercel.app/privacy`
- **Terms of service URL** (optional but recommended): can point to the
  same privacy page for a personal project.
