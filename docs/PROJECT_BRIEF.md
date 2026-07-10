# Jot — Project Brief

> **type it. done.**

---

## What Is Jot?

Jot is a daily task and note capture app built for one purpose: getting
thoughts out of your head and into a list with the absolute minimum number
of interactions. It is not a project manager, not a calendar, not a second
brain. It is a fast, disposable scratchpad that happens to persist.

---

## Goals

1. **Zero-friction capture.** A single always-focused input field. Type →
   Enter → task appears as a checkbox. The interaction must feel instant
   (0 ms perceived latency via local-first write to IndexedDB).

2. **Two views, nothing more.** "Today" for what needs doing now, "Plan" for
   what can wait (grouped into "This Week" and "Later"). Switchable via a
   lightweight pill toggle.

3. **No signup wall.** The app is fully functional from the first keystroke
   with no account. Data is stored locally. Sign-in (Google OAuth) is only
   required when the user wants cross-device sync.

4. **$0 operating cost.** Hosted on Vercel free tier. Backend data on
   Firebase Spark (free) plan. No paid services, no vendor lock-in that
   forces a paid upgrade at low scale.

5. **Installable & offline-capable.** Ships as a Progressive Web App. Works
   without network. Installable on mobile home screens and desktop.

6. **Dark mode default.** Light mode available via settings.

---

## Non-Goals

These are explicitly out of scope for v1. They may be revisited later, but
building toward them should not influence current architecture decisions.

- **Collaboration / shared lists.** This is a personal app.
- **Rich text editing, markdown, or note formatting.** Plain text only.
- **Subtasks, priorities, labels, or due dates.** Complexity is the enemy.
- **Notifications, reminders, or scheduled alerts.** The app is passive.
- **Gamification (streaks, XP, badges).** A simple "X done today" counter is
  the only feedback.
- **Calendar integration.** No syncing with Google Calendar, Apple Calendar, etc.
- **Analytics dashboard.** No charts, graphs, or productivity tracking.
- **Native mobile apps.** PWA covers mobile use cases for v1.

---

## Target User

**Primary:** Myself — a developer who opens 15+ tabs and forgets half of
what they intended to do. Needs a brutally fast capture tool that stays out
of the way.

**Secondary:** GenZ knowledge workers (2025–2026) who are fatigued by
complex productivity apps (Notion, Todoist, TickTick) and want something
that feels like texting yourself a reminder. They value speed over features,
dark aesthetics over corporate design, and zero onboarding over guided tours.

---

## Success Criteria

| Criteria | Measurement |
|---|---|
| **Capture speed** | Input → visible task in < 50 ms (local write, no network) |
| **Time to first task** | < 3 seconds from opening the app to typing the first task (no signup, no onboarding) |
| **Offline resilience** | App is fully functional with airplane mode enabled |
| **Installability** | Passes Lighthouse PWA audit with a score ≥ 90 |
| **Build health** | `npm run build` exits 0 with zero TypeScript errors |
| **Sync correctness** | Local tasks sync to Firestore within 5 seconds of regaining network, with no data loss |
| **Hosting cost** | $0/month at < 1,000 MAU |

---

## Tech Stack (Confirmed)

| Layer | Technology | Rationale |
|---|---|---|
| Framework | Next.js 15 (App Router) | Server components, edge runtime, Vercel-native deployment |
| Language | TypeScript (strict) | Type safety, IDE support, catch bugs at compile time |
| Styling | Tailwind CSS v4 | CSS-first config, zero-runtime, design token system |
| Components | shadcn/ui | Accessible, unstyled primitives we fully own (not a dependency) |
| Local DB | Dexie.js (IndexedDB) | Instant reads/writes, observable queries, offline persistence |
| State | Zustand | Minimal boilerplate, works with React 19, no providers needed |
| Cloud DB | Firebase Firestore (Spark) | Real-time listeners, generous free tier (50K reads/day) |
| Auth | Firebase Auth (Google) | Zero-friction OAuth, pairs with Firestore security rules |
| PWA | Serwist | Active maintained successor to next-pwa, Next.js 15 support |
| Animations | Framer Motion | Swipe gestures, checkbox animations, list transitions |
| Gestures | @use-gesture/react | Touch swipe detection for complete/delete actions |
| Deployment | Vercel (free tier) | Zero-config Next.js hosting, edge functions, preview deploys |
