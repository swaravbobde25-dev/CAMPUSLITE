# CampusFix 360 – Testing Improvement Plan

## Executive Summary
Currently, neither the frontend (`campusfix360/package.json`) nor the backend (`campusfix360/server/package.json`) has an automated test runner (`vitest`, `@testing-library/react`, `supertest`) or a `"test"` script. Introducing automated unit, component, and API integration tests with coverage reporting will raise reliability and testability toward 100/100.

---

## Identified Testing Gaps & Recommendations

### 1. Missing Test Runner & Coverage Tooling
- **File name**: `package.json`, `server/package.json`
- **Actual problem**: No `vitest`, `@vitest/coverage-v8`, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom`, or `supertest` dependencies or `"test"` / `"test:coverage"` scripts exist.
- **Severity**: **Critical**
- **Recommended solution**: Install `vitest`, `@vitest/coverage-v8`, `@testing-library/react`, `@testing-library/jest-dom`, and `jsdom` in root `devDependencies`; install `vitest` and `supertest` in `server/devDependencies`. Add `"test"` and `"test:coverage"` scripts.
- **Expected benefit**: Enables automated regression testing and measurable line/branch coverage reports.
- **How to verify the fix**: Run `npm run test:coverage` and `npm --prefix server test` and confirm exit code `0` with coverage tables printed.

### 2. Smart Priority Engine Unit Tests
- **File name**: `src/lib/priority.js`, `server/utils/priority.js`
- **Actual problem**: `analyzePriority()` has no unit tests verifying keyword tiers (`Critical`, `High`, `Medium`, `Low`), category base scores, `supportCount` escalation thresholds (`>=3`, `>=6`, `>=12`), or score clamping at `100`.
- **Severity**: **High**
- **Recommended solution**: Create `src/lib/__tests__/priority.test.js` testing all 4 priority levels, empty/missing inputs, and support-count escalation.
- **Expected benefit**: Prevents regressions in the core triage algorithm.
- **How to verify the fix**: Run `npx vitest run src/lib/__tests__/priority.test.js`.

### 3. Backend Auth & Role-Based Authorization Tests
- **File name**: `server/routes/auth.js`, `server/middleware/auth.js`
- **Actual problem**: No automated Supertest suite verifying `/api/auth/register`, `/api/auth/login`, `/api/auth/me`, duplicate email (`409`), weak password (`400`), missing JWT (`401`), or student-accessing-admin-route (`403`).
- **Severity**: **Critical**
- **Recommended solution**: Export the Express `app` from `server/index.js` (or `server/app.js`) without auto-listening when `NODE_ENV === 'test'`, and add `server/__tests__/auth.test.js` using Supertest.
- **Expected benefit**: Guarantees authentication and RBAC boundaries cannot break silently.
- **How to verify the fix**: Run `npm --prefix server test`.

### 4. Backend Complaints, Duplicates, Support & Feedback API Tests
- **File name**: `server/routes/complaints.js`, `server/utils/duplicates.js`
- **Actual problem**: No automated tests for `POST /api/complaints` (validation & priority assignment), `POST /api/complaints/check-duplicates`, `POST /api/complaints/:id/support` (`409` on duplicate support), `PATCH /api/complaints/:id` (admin-only timeline + notification creation), or `POST /api/complaints/:id/feedback` (owner-only, resolved-only, once-only).
- **Severity**: **High**
- **Recommended solution**: Add `server/__tests__/complaints.test.js` covering happy paths and `400`/`403`/`404`/`409` edge cases.
- **Expected benefit**: Full regression coverage of the core complaint lifecycle.
- **How to verify the fix**: Run `npm --prefix server test` and inspect pass/fail counts.

### 5. Frontend Component & Form Validation Tests
- **File name**: `src/pages/AuthPage.jsx`, `src/pages/SubmitComplaintPage.jsx`, `src/components/DuplicateModal.jsx`
- **Actual problem**: Form validation (short title/description, invalid email, password < 6 chars) and modal interactions (`Support existing (+1)` vs `Submit anyway`) have no automated component tests.
- **Severity**: **High**
- **Recommended solution**: Add Vitest + React Testing Library tests in `src/pages/__tests__/AuthPage.test.jsx` and `src/pages/__tests__/SubmitComplaintPage.test.jsx`.
- **Expected benefit**: Ensures form validation errors and duplicate modal flows work across refactors.
- **How to verify the fix**: Run `npx vitest run`.

### 6. Heatmap, Loading & Empty State Tests
- **File name**: `src/components/CampusHeatmapSVG.jsx`, `src/pages/StudentDashboard.jsx`, `src/pages/AnalyticsPage.jsx`
- **Actual problem**: No automated tests verifying empty-state rendering, skeleton loaders, or SVG zone click-to-filter callbacks.
- **Severity**: **Medium**
- **Recommended solution**: Add `src/components/__tests__/CampusHeatmapSVG.test.jsx` verifying 9 campus zones render, hover updates the info bar, and clicking a zone invokes `onSelectLocation`.
- **Expected benefit**: Protects the flagship heatmap feature from UI regressions.
- **How to verify the fix**: Run `npx vitest run src/components/__tests__/CampusHeatmapSVG.test.jsx`.
