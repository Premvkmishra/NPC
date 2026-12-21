# NPC Mobile App — Initial Setup & Release Plan

## Goal
Bring **NPC** to iOS and Android as a native mobile app while keeping the existing web app (`frontend/`) and FastAPI backend (`backend/`) intact in the same monorepo.

## Architecture (Monorepo Layout)
```text
NPC/
├── backend/    # Shared FastAPI API (unchanged)
├── frontend/   # Existing React web app (+ PWA manifest, icons, service worker)
└── mobile/     # New Expo (React Native + TypeScript + Expo Router) app
```

### Why Expo (React Native)?
- **Zero-cost device testing:** Instant preview on physical iPhones via **Expo Go** (no Xcode or paid Apple Developer account needed to develop and validate).
- **Free Android builds:** Cloud `.apk` builds via **EAS Build** free tier for direct beta sharing.
- **Native capabilities:** Uses native GPS (`expo-location`), camera/gallery (`expo-image-picker`), haptics (`expo-haptics`), clipboard (`expo-clipboard`), and Maps deep links.
- **Shared contract:** Mirrors `openapi.json` and the existing NPC design system (paper `#efe8da`, ink `#1f1b18`, lime `#c6ea45`, orange `#f06a3a`).

## Included in This PR (Initial Setup)
- **Mobile app scaffold (`mobile/`):**
  - Expo Router 5-tab layout (`Home`, `Explore`, `Rewards`, `Journey`, `Stats`)
  - Onboarding screen with native GPS button and **Try Sample Player** flow
  - Quest Details screen with Start/Skip/Complete, native Camera/Gallery picker, and Open in Maps
  - `AsyncStorage`-backed offline Demo Mode (`src/mock.ts`) + live FastAPI HTTP client (`src/api.ts`)
  - App config (`app.json`) with iOS/Android permission strings and pixel-art icons
- **Web PWA prep (`frontend/`):**
  - Pixel-art PNG icons (`192`, `512`, `maskable`, `apple-touch-icon`)
  - `manifest.webmanifest`, `sw.js`, `viewport-fit=cover`, iOS meta tags, and top safe-area padding

## Proposed Roadmap (Post-Approval)

### Phase 1 — Validation & Polish (Free)
- [ ] Run `npm install && npx expo install --fix` in `mobile/` and test all screens on iOS & Android via Expo Go.
- [ ] Connect to live backend over LAN / staging HTTPS (`EXPO_PUBLIC_USE_MOCK=false`).
- [ ] Add pixel font loading (`expo-font`) and polish animations/empty states.

### Phase 2 — Backend Productionization (Free-Tier Friendly)
- [ ] Deploy FastAPI over HTTPS (e.g., Render / Fly.io / Cloud Run).
- [ ] Migrate SQLite (`npc.db`) → PostgreSQL (e.g., Supabase / Neon).
- [ ] Migrate local `uploads/` → object storage (Supabase Storage / Cloudflare R2).
- [ ] Lock down CORS and add rate limiting on quest generation.

### Phase 3 — Auth & Store Compliance
- [ ] Replace bare `X-Player-Id` header with real JWT auth (keeping guest/demo mode for first launch).
- [ ] Add **Account Deletion** endpoint & in-app flow (`DELETE /api/v1/players/me`, required by Apple Guideline 5.1.1(v)).
- [ ] Add **Sign in with Apple** if any social login is added (Apple Guideline 4.8).
- [ ] Replace or authorize third-party brand vouchers (Starbucks, McDonald's, Amazon) before any public App Store / Play Store submission.
- [ ] Add Privacy Policy URL, Support URL, and App Privacy labels.

### Phase 4 — Distribution & Store Release
- [ ] **Beta (Free):** Share PWA link + Android `.apk` via EAS Build free tier.
- [ ] **Google Play (optional):** One-time \$25 developer fee.
- [ ] **Apple App Store (when ready):** \$99/year Apple Developer Program → TestFlight → App Review.

## Open Decisions for Review
1. Confirm **Expo (React Native)** as the mobile direction (vs. Capacitor web wrapper).
2. Confirm how to handle **Rewards** brands for the public mobile release (original/local partners vs. demo-only).
3. Decide auth provider preference (e.g., Supabase Auth vs. custom FastAPI JWT).
