# CampusFix 360 – Code Quality Improvement Plan

## Executive Summary
The codebase is well-structured (`pages/`, `components/`, `lib/`, `server/`), builds cleanly with Vite, and has zero known runtime errors. Addressing the items below will eliminate code duplication, tighten error handling, reduce bundle size, and harden security.

---

## Identified Code Quality Issues & Recommendations

### 1. Duplicated Smart Priority Logic
- **File name**: `src/lib/priority.js`, `server/utils/priority.js`
- **Actual problem**: `CRITICAL_KEYWORDS`, `HIGH_KEYWORDS`, `MEDIUM_KEYWORDS`, `CATEGORY_BASE_SCORE`, and `analyzePriority()` are duplicated across frontend and backend.
- **Severity**: **Medium**
- **Recommended solution**: Keep a single source of truth (e.g., a shared ES module or documented parity test) so keyword/threshold updates never drift between client preview and server scoring.
- **Expected benefit**: Eliminates drift between live UI priority previews and persisted priorities.
- **How to verify the fix**: Run unit tests asserting identical output for sample inputs.

### 2. Large Main JS Bundle (> 500 kB Warning)
- **File name**: `src/App.jsx`, `src/pages/AnalyticsPage.jsx`
- **Actual problem**: `vite build` emits a chunk-size warning (`dist/assets/index-*.js` ~1,022 kB) because `Recharts` and all route pages are eagerly bundled.
- **Severity**: **Medium**
- **Recommended solution**: Use `React.lazy()` and `<Suspense>` for `/analytics`, `/admin`, and `/leaderboard` routes.
- **Expected benefit**: Faster initial page load on the Landing and Auth pages and eliminates the Vite chunk-size warning.
- **How to verify the fix**: Run `npm run build` and verify the main entry chunk is under 500 kB.

### 3. Silent `catch {}` Blocks in Background Fetches
- **File name**: `src/lib/auth.js`, `src/pages/AnalyticsPage.jsx`, `src/pages/LeaderboardPage.jsx`
- **Actual problem**: Several `try/catch` blocks swallow errors silently (`catch {}`) without logging or surfacing a retryable error state.
- **Severity**: **Medium**
- **Recommended solution**: Surface a non-intrusive error banner/retry button on initial page load failures in `AnalyticsPage.jsx` and `LeaderboardPage.jsx` (matching `StudentDashboard.jsx` and `AdminDashboard.jsx`).
- **Expected benefit**: Consistent UX and easier debugging when API requests fail.
- **How to verify the fix**: Simulate a failed API call and verify the retry UI appears.

### 4. Inline Seed Data Inside `src/lib/api.js`
- **File name**: `src/lib/api.js`
- **Actual problem**: `src/lib/api.js` currently embeds `RAW_SEED` (30 complaint objects) directly inside the API client file, mixing seed fixtures with API methods.
- **Severity**: **Low**
- **Recommended solution**: Extract `RAW_SEED` and `buildSeedComplaint` into a dedicated `src/lib/demoFixtures.js` module, keeping `api.js` focused purely on data access.
- **Expected benefit**: Cleaner separation of concerns and easier switching between demo mode and live Express backend.
- **How to verify the fix**: Inspect `src/lib/api.js` line count and run `npm run build`.

### 5. Stricter Rate Limiting on Auth Endpoints
- **File name**: `server/index.js`, `server/routes/auth.js`
- **Actual problem**: `server/index.js` applies a single global rate limiter (`300` requests / 15 min) across all routes, without a stricter brute-force limiter on `/api/auth/login` and `/api/auth/register`.
- **Severity**: **Medium**
- **Recommended solution**: Add a dedicated `express-rate-limit` middleware (e.g., `20` requests / 15 min) on `/api/auth/login` and `/api/auth/register`.
- **Expected benefit**: Protects student and admin accounts from credential-stuffing attacks.
- **How to verify the fix**: Send 21 consecutive `POST /api/auth/login` requests in a test and verify HTTP `429` is returned.

### 6. `multer` 1.x Security Advisory
- **File name**: `server/package.json`
- **Actual problem**: `npm install` reported `multer@1.4.5-lts.1` has known 1.x vulnerabilities patched in `2.x`.
- **Severity**: **Medium**
- **Recommended solution**: Upgrade `multer` to `^2.0.0` in `server/package.json` and verify `uploadImage.single('image')` still passes.
- **Expected benefit**: Eliminates known `npm audit` vulnerabilities in file upload handling.
- **How to verify the fix**: Run `npm --prefix server audit` and test image upload.
