  # AGENTS.md — Library Management System (`Library_System`)

  Operational and engineering standards for human contributors and AI coding agents working in this repository.

  Read this file completely before making changes. Re-check the relevant sections before editing routing, authentication, Axios interceptors, Zod schemas, build configs, or dependencies.

  > **Scope & Accuracy Note:** This document distinguishes between **(1) Verified Existing Conventions** observed directly in the repository, **(2) Recommended Engineering Standards** to follow for all new or modified code, and **(3) Known Limitations / Technical Debt** that exist today. Do not assume unconfigured tools (e.g., tests, CI/CD, path aliases, Prettier) exist unless explicitly documented below.

  ---

  ## A. Project Overview

  ### Purpose
  `Library_System` is a React + TypeScript + Vite single-page frontend application (`name: "frontend"` in `package.json`) for a role-based Library Management System supporting:
  - **Admin Portal (`/admin/*`)**: Dashboard analytics & recent activity, book inventory management with Excel export, user management, book borrowing/issuing, reservations, reviews, and fine/payment tracking.
  - **Member / Librarian Portal (`/user/*`)**: Member dashboard, book browsing and details, book reservations, personal borrow history, fine payment history, and profile management.
  - **Authentication**: Cookie-authenticated Login (`/login`) and Registration (`/register`) flows with role-based route protection (`admin`, `librarian`, `member`).

  ### Verified Technology Stack
  - **Runtime / UI Library:** React `^19.2.0` + `react-dom` `^19.2.0`
  - **Language:** TypeScript `~5.9.3` (strict mode enabled)
  - **Build Tool:** Vite `^7.2.4` with `@vitejs/plugin-react` `^5.1.1`
  - **Package Manager:** `pnpm` (`packageManager: "pnpm@11.25.0"`)
  - **Routing:** `react-router-dom` `^7.9.6`
  - **HTTP Client:** `axios` `^1.13.2`
  - **Forms & Validation:** `react-hook-form` `^7.66.1`, `@hookform/resolvers` `^5.2.2`, `zod` `^4.1.13`
  - **Styling & Icons:** Tailwind CSS `^4.1.17` (`@tailwindcss/vite`), `@heroicons/react` `^2.2.0`, `react-icons` `^5.5.0`
  - **Notifications:** `react-toastify` `^11.0.5`
  - **Charts:** `chart.js` `^4.5.1`, `react-chartjs-2` `^5.3.1`
  - **Utilities:** `exceljs` `^4.4.0` + `file-saver` `^2.0.5` (Excel export), `nanoid` `^5.1.6` (ISBN generation)
  - **Linting:** ESLint `^9.39.1` with `typescript-eslint` `^8.46.4`, `eslint-plugin-react-hooks` `^7.0.1`, `eslint-plugin-react-refresh` `^0.4.24`

  ### Application Architecture & Boundaries
  - **Client-Server Boundary:** The frontend is a standalone SPA communicating with a backend REST API (currently configured for `http://localhost:5000/api`) using HTTP-only/session cookies (`withCredentials: true`).
  - **Auth & Session Boundary:** Authenticated user metadata (`_id`, `name`, `email`, `role`) is stored in `localStorage` under `"user"` for UI state and route gating, while actual API authorization and refresh tokens rely on server cookies.
  - **Role Boundaries (`src/App.tsx`, `src/routers/ProtectedRoute.tsx`):**
    - `/admin/*` allows only `["admin"]`.
    - `/user/*` allows `["member", "librarian"]`.
    - `/` redirects `admin` to `/admin` and other users to `/user/home`.
    - `/unauthorized` renders an unauthorized view when a logged-in user lacks the required role.

  ---

  ## B. Repository Architecture

  ### Directory Structure
  ```text
  Library_System/
  ├── .env                         # Environment variables (VITE_BASE_URL)
  ├── .gitignore                   # Git ignore rules
  ├── eslint.config.js             # ESLint 9 flat config (TS + React Hooks + Vite Refresh)
  ├── index.html                   # SPA HTML entry point
  ├── package.json                 # Project manifest, scripts, pnpm@11.25.0
  ├── pnpm-lock.yaml               # Primary pnpm lockfile
  ├── pnpm-workspace.yaml          # pnpm workspace config (allowBuilds: esbuild: true)
  ├── package-lock.json            # Legacy npm lockfile (do not use)
  ├── tailwind.config.js           # Tailwind content config
  ├── tsconfig.json                # Project references root
  ├── tsconfig.app.json            # App TypeScript compiler options (strict)
  ├── tsconfig.node.json           # Node/Vite config TypeScript options
  ├── vite.config.ts               # Vite + React + Tailwind v4 plugin config
  └── src/
      ├── App.tsx                  # Root router, auth state, ToastContainer
      ├── App.css                  # Currently empty
      ├── index.css                # Tailwind v4 entry (`@import "tailwindcss";`)
      ├── main.tsx                 # ReactDOM root mount
      ├── components/
      │   ├── Header.tsx           # Top header with route-mapped title and mobile toggle
      │   ├── Footer.tsx           # Footer bar
      │   ├── admin/               # Admin feature components (addUsers/, borrows/, dashBoard/)
      │   ├── common/              # Shared forms, modals, GlobalError, LoadingOverlay, SearchSelect
      │   ├── formReuse/           # Reusable form inputs (TextInput, TextArea, SelectInput)
      │   └── user/                # Member-specific UI components (InfoRow, MyFinePaymentHistory)
      ├── congif/                  # NOTE: existing directory spelling ("congif")
      │   └── api.ts               # Axios instance, error helper, 401 refresh-token interceptor
      ├── constants/
      │   └── navigation.ts        # adminNavigation and userNavigation definitions
      ├── layout/
      │   └── AppLayout.tsx        # Sidebar + Header + main content + Footer shell
      ├── pages/
      │   ├── NotFound.tsx         # Currently empty placeholder file
      │   ├── auth/                # Login.tsx, Register.tsx
      │   ├── admin/               # Dashboard, Books, Users, Borrow, Reservations, Reviews, Fines, Chart
      │   └── user/                # UserHome, BrowseBooks, BookDetails, MyBorrows, MyReservations, MyFines, MyProfile
      ├── routers/
      │   ├── AdminRoutes.tsx      # Nested routes for /admin/*
      │   ├── MemberRouters.tsx    # Nested routes for /user/*
      │   └── ProtectedRoute.tsx   # Role-based route guard
      ├── utils/
      │   ├── exportBooksToExcel.ts    # ExcelJS + file-saver export helper
      │   └── generateRandomId .ts     # NOTE: existing filename has a trailing space before .ts
      └── validation/              # Zod schemas and inferred DTO/domain types
          ├── authSchema.ts
          ├── bookSchema.ts
          ├── borrowBookSchema.ts
          ├── dashboardSchema.ts
          ├── fineSchema.ts
          ├── reservationSchema.ts
          ├── reviewSchema.ts
          └── userSchema.ts
  ```

  ### Verified Conventions & Architectural Notes
  - **Import Conventions:** No path aliases (such as `@/`) are configured in `tsconfig.app.json` or `vite.config.ts`. Use relative imports (`../../congif/api`, `../validation/bookSchema`).
  - **Type-Only Imports:** `tsconfig.app.json` enforces `"verbatimModuleSyntax": true` and `"erasableSyntaxOnly": true`. Always use `import type { ... }` for types and avoid non-erasable TypeScript syntax (such as `enum` or parameter properties).
  - **Dependency Direction:**
    - `pages/*` → `components/*`, `validation/*`, `congif/api`, `utils/*`
    - `components/*` → `validation/*` (types/schemas), `components/formReuse/*`
    - `routers/*` → `pages/*`
    - `validation/*` and `utils/*` should remain pure and free of React UI/page dependencies (note: `dashboardSchema.ts` currently imports `type React` for `StatCardProps.icon`).
  - **Preserved Quirks (Do Not Rename Unsolicited):** `src/congif/api.ts`, `src/routers/MemberRouters.tsx`, and `src/utils/generateRandomId .ts` have non-standard spellings/spaces. Keep imports aligned unless a refactor is explicitly requested.

  ---

  ## C. Development Standards

  ### Verified Existing Conventions
  - **TypeScript Strictness (`tsconfig.app.json` / `tsconfig.node.json`):**
    - `"strict": true`
    - `"noUnusedLocals": true`
    - `"noUnusedParameters": true`
    - `"noFallthroughCasesInSwitch": true`
    - `"verbatimModuleSyntax": true`
    - `"erasableSyntaxOnly": true`
    - `"noUncheckedSideEffectImports": true`
  - **Schema-First Types:** Domain entities and form DTOs are defined in `src/validation/*.ts` using `zod` and exported via `z.infer<typeof ...>` (e.g., `Book`, `BookFormDTO`, `BookCreateDTO`, `BookUpdateDTO`, `User`, `Borrow`, `Reservation`, `Review`, `FinePayment`).
  - **Reusable Form Primitives:** Form inputs in `src/components/formReuse/` (`TextInput`, `TextArea`, `SelectInput`) accept `register: UseFormRegisterReturn` and `error?: FieldError` from `react-hook-form`.
  - **Error Extraction:** Axios errors are formatted via `getAxiosErrorMessage(err)` in `src/congif/api.ts`.

  ### Recommended Engineering Standards
  1. **Never use `any`:** Use `unknown` in `catch (err: unknown)` blocks, explicit interfaces, or Zod-inferred types. Never silence type errors with `as any` or `@ts-ignore`.
  2. **Explicit API & Component Contracts:** Define Zod schemas (or explicit TypeScript interfaces when runtime parsing is not used) for every API request payload and response body.
  3. **Separate Business Logic from UI:** Keep data transformations, Excel export logic, ID generation, and validation schemas in `src/utils/` and `src/validation/`, leaving components focused on state orchestration and rendering.
  4. **Naming Conventions:**
    - Components & Pages: `PascalCase.tsx` (`BookForm.tsx`, `BrowseBooks.tsx`).
    - Schemas: `camelCaseSchema.ts` in `src/validation/` exporting `PascalCaseSchema` and `PascalCase` / `PascalCaseDTO` types.
    - Utilities: `camelCase.ts` in `src/utils/` (do not introduce spaces in new filenames).
  5. **Null, Undefined, and Empty Handling:** Safely access optional or nullable populated fields (e.g., `book.genre || "—"`, `borrow.userId?.name || "Unknown User"`). Guard `localStorage.getItem("user")` parsing with `try/catch` in new or touched code so malformed storage never crashes the app.
  6. **Async Operations:** Wrap async page/handler logic in `try / catch / finally` so `loading` states are always cleared on failure. Prefer `Promise.allSettled` when independent dashboard calls can degrade partially (as in `src/pages/admin/Dashboard.tsx` and `src/pages/user/UserHome.tsx`).

  ---

  ## D. React Standards

  ### Verified Existing Conventions
  - All components are functional components using React hooks (`useState`, `useEffect`, `useCallback`, `useRef`).
  - Forms use `react-hook-form` with `zodResolver(...)` and `useWatch(...)` where reactive field syncing is needed (e.g., `BookForm.tsx`).
  - Global notifications use `toast.success(...)` and `toast.error(...)` from `react-toastify`, rendered by `<ToastContainer position="bottom-right" autoClose={3000} />` in `src/App.tsx`.

  ### Recommended Engineering Standards
  1. **Hooks & Effect Dependencies:** Satisfy `eslint-plugin-react-hooks` rules without adding `eslint-disable` comments. Wrap async functions referenced in `useEffect` in `useCallback` or define them inside the `useEffect` body.
  2. **Cleanup & Lifecycle Safety:** Always clean up timers, DOM listeners, abort controllers, or animation loops in `useEffect` cleanup functions.
    - *Technical debt note:* `src/pages/admin/Chart.tsx` triggers `chart.draw()` inside `beforeDatasetsDraw`; if modifying chart components, ensure animations and chart instances clean up cleanly and guard against division by zero (`totalcount === 0`).
  3. **Memoization Discipline:** Use `useMemo` / `useCallback` / `React.memo` only when passing stable callbacks to `useEffect` or optimizing measurably expensive computations—avoid premature memoization.
  4. **Minimal Component Responsibility:** Keep modals, table rows, and cards focused (following `BorrowTableRow.tsx`, `ReservationCard.tsx`, `StatCard.tsx`). Avoid building monolithic pages when a shared form or table component already exists.

  ---

  ## E. API Integration

  ### Verified Existing Conventions
  - **Single HTTP Client (`src/congif/api.ts`):**
    - `api = axios.create({ baseURL: "http://localhost:5000/api", withCredentials: true })`
    - Response interceptor catches HTTP `401` (except `/auth/login` and `/auth/register`), queues concurrent failed requests while refreshing via `GET /auth/refresh`, retries queued requests on success, and clears `localStorage.removeItem("user")` + redirects to `/login` on refresh failure.
  - **Validation & Parsing:**
    - Many pages validate API responses at runtime with Zod (e.g., `z.array(BookSchema).parse(data)`, `ReviewListSchema.parse(response.data.data)`).
    - Note that backend response envelopes vary by endpoint (some endpoints return raw arrays/objects in `res.data`, others nest under `res.data.data`, `res.data.user`, `res.data.recentActivities`, or `res.data.activities`). Always verify the exact endpoint contract before parsing.
  - **UI States:** Pages commonly pair `LoadingOverlay` (`src/components/common/LoadingOverlay.tsx`) for loading, `GlobalError` (`src/components/common/GlobalError.tsx`) with `onRetry` for fatal fetch errors, inline empty-state blocks when lists are empty, and `toast.error(getAxiosErrorMessage(err))` for mutation errors.

  ### Recommended Engineering Standards & Known Debt
  1. **Use the Shared `api` Instance:** Never instantiate ad-hoc `axios.create` instances or use raw `fetch` in components/pages; always import `api` and `getAxiosErrorMessage` from `src/congif/api.ts`.
  2. **Respect Existing Response Shapes:** Never invent or guess response envelopes (e.g., `.data` vs `.data.data`). Verify the backend contract or existing page implementation for that endpoint.
  3. **Avoid Duplicate Requests:** Avoid triggering duplicate fetches on mount or form submission; disable submit/action buttons while mutations are in flight (see `reserving` state in `BookDetails.tsx`).
  4. **Known Technical Debt — Environment Variable Disconnect:** `.env` defines `VITE_BASE_URL=http://localhost:5000/api/`, but `src/congif/api.ts` currently hardcodes `"http://localhost:5000/api"`. Do not assume changing `.env` updates `api.ts` unless `api.ts` is explicitly updated to read `import.meta.env.VITE_BASE_URL`.

  ---

  ## F. UI and Styling Standards

  ### Verified Existing Conventions
  - **Tailwind CSS v4:** Configured via `@tailwindcss/vite` in `vite.config.ts` and `@import "tailwindcss";` in `src/index.css`. (`tailwind.config.js` is present, and `src/App.css` is empty.)
  - **Layout Shell (`src/layout/AppLayout.tsx`):** Fixed responsive sidebar (`w-64`, collapsible on mobile via `lg:hidden` toggle and backdrop overlay), sticky `Header`, scrollable `<main>` (`bg-gray-50 p-4 md:p-6`), and `Footer`.
  - **Page Titles (`src/components/Header.tsx`):** Header titles are mapped from `location.pathname` via `pageTitles`. When adding a new route, update both `src/constants/navigation.ts` (if navigable from the sidebar) and `pageTitles` in `src/components/Header.tsx`.
  - **Icons:** Mixed usage of `@heroicons/react/24/outline` (cards/book views), `react-icons` (`LuLogOut`, `HiUser`, `MdEdit`, `FaPhone`, etc.), inline SVGs, and emoji icons in `navigation.ts` and quick actions.
  - **Currency & Locale Formatting:** Dates and fines in observed pages use `en-IN` date formatting (`toLocaleDateString("en-IN")`) and `₹` currency formatting.

  ### Recommended Engineering Standards
  1. **Reuse Existing Shared Components:** Use `TextInput`, `TextArea`, `SelectInput`, `SearchSelect`, `LoadingOverlay`, `GlobalError`, `AddButton`, `BookForm`, `UserForm`, and `FinePaymentModal` before creating new UI primitives.
  2. **Utility-First Consistency:** Keep styling in Tailwind utility classes. Avoid adding custom CSS files unless Tailwind utilities cannot express the behavior.
  3. **Responsive Design:** Test layout behavior across mobile (`< lg`), tablet (`md`), and desktop (`lg` / `xl`) breakpoints, matching existing responsive grid patterns (`grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4`).
  4. **Accessibility:** Include `type="button"` on non-submit buttons inside forms, associate `<label>` elements with inputs (`htmlFor` / `id`), provide `aria-label` on icon-only buttons (such as modal close `×` and header toggle/notification buttons), and preserve visible focus rings.
  5. **Visual Parity:** Preserve existing color palettes, card structures, spacing, and toast placement unless a UI redesign is explicitly requested.

  ---

  ## G. Testing Standards

  ### Verified Existing State
  - **No automated test suite exists in this repository today.**
    - There are no test files (`*.test.*` / `*.spec.*`), no test runner (`vitest`, `jest`, `playwright`, `cypress`), and no `test` script in `package.json`.

  ### Recommended Standards (When Adding or Updating Tests)
  1. **Validation Commands Today:** Until a test runner is introduced, the required verification commands are `pnpm lint` and `pnpm build` (which runs `tsc -b && vite build`).
  2. **Test Design (If Test Infrastructure Is Added):**
    - Prefer **Vitest + `@testing-library/react`** (compatible with Vite 7) if the user requests adding tests.
    - Co-locate tests as `*.test.ts` / `*.test.tsx` alongside the module under test.
    - Prioritize pure logic first: Zod schemas in `src/validation/`, `getAxiosErrorMessage` and interceptor logic in `src/congif/api.ts`, and `src/utils/`.
    - Mock `api` (`src/congif/api.ts`) at module boundaries in component/page tests rather than hitting a live backend.
    - Test meaningful user flows, validation errors, role guards (`ProtectedRoute`), and error/empty states.

  ---

  ## H. Security Standards

  1. **No Hardcoded Secrets or Credentials:** Never hardcode tokens, passwords, or private API keys in source files.
  2. **Never Commit `.env` Files:** `.gitignore` now ignores `.env` and `.env.*` (while allowing `!.env.example`).
    - *Known Debt:* `.env` is currently tracked in Git (`git ls-files .env` returns `.env`). Do not add sensitive secrets to `.env` while it remains tracked; untrack it via `git rm --cached .env` if needed.
  3. **Validate All External & User Inputs:** Validate form submissions and untrusted API payloads with Zod schemas in `src/validation/`.
  4. **Authentication & Authorization Boundaries:**
    - Keep `withCredentials: true` on `api` requests so auth cookies flow securely.
    - Never treat `ProtectedRoute` or `localStorage.getItem("user")` as a security boundary—they control client UX only; the backend must enforce role permissions on every endpoint.
    - Do not store passwords or sensitive tokens in `localStorage`.
  5. **XSS & Safe Rendering:** Never use `dangerouslySetInnerHTML`, `eval`, or unvalidated HTML injection.
  6. **Clean Logging:** Do not log user objects, auth responses, or sensitive payloads via `console.log`. (Existing `console.log` calls in `Dashboard.tsx`, `Reviews.tsx`, and `Fines.tsx` are legacy debug logs—do not add new ones.)

  ---

  ## I. Performance and Scalability

  1. **Bundle Size Awareness (Verified Baseline):** `vite build` currently emits a single JS chunk (`dist/assets/index-*.js` ≈ `1,562 kB` / `467 kB` gzipped), triggering Vite's >500 kB chunk warning due to eager imports of `exceljs`, `chart.js`, and all route pages.
    - When optimizing or adding heavy pages/libraries, prefer route-level `React.lazy` + `<Suspense>` and dynamic `import("exceljs")` inside export actions.
  2. **Large Dataset Handling:** Currently `Books.tsx`, `BrowseBooks.tsx`, and `Users.tsx` fetch full lists (`/books/all`, `/users/`) and filter client-side. If datasets grow or backend pagination is introduced, adopt server-side pagination/debounced search rather than rendering unbounded lists.
  3. **Prevent Memory Leaks & Infinite Loops:**
    - Guard `useEffect` fetches against infinite re-triggering.
    - In `Chart.tsx`, note that `centerTextPlugin` calls `chart.draw()` until `progressRef.current >= 1` and divides by `totalcount` (if `borrowData` is empty or sums to `0`, guard against `NaN` percentages).
  4. **Avoid Redundant Network Calls:** Reuse fetched state within a view and only refetch after mutations that alter server state.

  ---

  ## J. Package Management

  ### Verified Existing Configuration
  - **Package Manager:** `pnpm` (`"packageManager": "pnpm@11.25.0"` in `package.json`).
  - **Lockfiles & Workspace:**
    - `pnpm-lock.yaml` is the active lockfile.
    - `pnpm-workspace.yaml` configures `allowBuilds: { esbuild: true }`.
    - *Known Debt:* A legacy `package-lock.json` still exists at the repository root. **Do not use `npm` or `yarn`** and do not update `package-lock.json`.

  ### Commands
  - Install dependencies: `pnpm install`
  - Add a runtime dependency: `pnpm add <pkg>`
  - Add a dev dependency: `pnpm add -D <pkg>`
  - Remove a dependency: `pnpm remove <pkg>`

  ### Rules
  1. Never mix `npm`, `yarn`, and `pnpm`.
  2. Do not add new dependencies when existing libraries (`zod`, `axios`, `react-hook-form`, `exceljs`, `chart.js`, `react-toastify`, `@heroicons/react`, `react-icons`) already cover the need.
  3. **Unused Dependencies Notice:** `dotenv`, `isbn-utils`, and `xlsx` are currently listed in `package.json` (`dependencies`) with no verified imports in `src/` (`exceljs` is used instead of `xlsx`, and `nanoid` is used instead of `isbn-utils`). Do not build new features assuming those unused packages are wired up, and do not remove them unless requested.

  ---

## K. Git and Commit Standards

### Verified Hook & Workflow Setup
- **Hooks Manager:** Husky v9 (`"prepare": "husky"`) in `.husky/` with `lint-staged` (`.lintstagedrc.mjs`) and policy scripts in `scripts/git-hooks/`.
- **Branch Naming (`scripts/git-hooks/check-branch-name.mjs`):**
  - Long-lived branches: `master`, `main`, `develop`, `dev`, `qa`, `uat`, `prod` (plus detached `HEAD`).
  - Working branches: `<tag>-<name>` or `<tag>/<name>` where `<tag>` is `feature | bug | fix | chore | devops | docs`.
- **Commit Messages (`scripts/git-hooks/check-commit-message.mjs`):**
  - Conventional Commits header (`<= 100` chars): `type(scope): description` or `type: description` where `type` is `feat | fix | chore | docs | refactor | test | build | ci | style | perf`.
  - `Merge` and `Revert` commits are exempt; Git trailers (e.g., `Co-authored-by:`, `Signed-off-by:`) are supported.
- **Protected Files (`scripts/git-hooks/check-protected-files.mjs`):**
  - Staged changes to `.github/`, `.husky/`, `scripts/git-hooks/`, `.lintstagedrc.mjs`, `eslint.config.js`, `tsconfig*.json`, `vite.config.ts`, or `pnpm-workspace.yaml` are allowed only on `chore-*`/`chore/*` branches or long-lived branches.
- **`pre-commit` Sequence (`.husky/pre-commit`):**
  1. `node scripts/git-hooks/check-protected-files.mjs`
  2. `node scripts/git-hooks/check-branch-name.mjs`
  3. `pnpm exec lint-staged` (`eslint --fix --no-warn-ignored` on staged `*.{ts,tsx}`)
  4. `pnpm build` (`tsc -b && vite build`)
- **CI Workflow & Bypass Limitations:** Local hooks can be bypassed (`--no-verify`, `HUSKY=0`, `core.hooksPath`). Server-side CI in `.github/workflows/ci.yml` runs on PRs and pushes to long-lived branches (`master`, `main`, `dev`, `qa`, `uat`, `prod`) and executes `quality` (PR branch/commit validation, `pnpm lint`, `pnpm typecheck`, `pnpm build`) followed by `docker` (`docker compose config -q`, BuildKit image build with `push: false`, and Trivy filesystem/image scans). Enforce GitHub branch protection requiring `Quality & App Build` and `Docker Build & Security Scan`.

---

## L. Build and Deployment

### Verified Scripts (`package.json`)
| Purpose | Command | Underlying Script |
| --- | --- | --- |
| Start dev server | `pnpm dev` | `vite` |
| Typecheck only | `pnpm typecheck` | `tsc -b` |
| Typecheck + Production build | `pnpm build` | `tsc -b && vite build` |
| Lint codebase | `pnpm lint` | `eslint .` |
| Preview production build | `pnpm preview` | `vite preview` |
| Initialize Git hooks | `pnpm prepare` | `husky` |

### Environment & Deployment Notes
- **Environment File:** `.env` defines `VITE_BASE_URL=http://localhost:5000/api/` (see `.env.example`).
- **Containerization & CI:** `Dockerfile`, `docker-compose.yml`, `nginx.conf`, and `.dockerignore` provide a multi-stage Node/pnpm build served via non-root `nginxinc/nginx-unprivileged:1.27-alpine`. `.github/workflows/ci.yml` handles CI verification only (no CD, no registry push, no deployment).
- **Windows / Corepack Note:** On Windows environments where `pnpm` invokes Corepack outside the workspace or PowerShell blocks `.ps1` shims, local binaries can be verified directly via `./node_modules/.bin/eslint .` and `./node_modules/.bin/tsc -b` + `./node_modules/.bin/vite build`.

  ---

  ## M. AI Agent Working Rules

  Every coding agent working in this repository **must** follow these rules:

  1. Read `AGENTS.md` before making changes.
  2. Analyze the existing implementation and related files before proposing modifications.
  3. Identify the root cause of a defect before applying a fix.
  4. Follow the existing repository architecture, folder layout, and Zod/Axios/React Hook Form conventions.
  5. Prefer minimal, focused changes that directly solve the requested task.
  6. Avoid unrelated refactoring, formatting sweeps, or renaming files (such as `src/congif/api.ts` or `src/utils/generateRandomId .ts`) unless explicitly requested.
  7. Never replace existing implementations without understanding all callers and dependencies.
  8. Preserve existing UI, routes, roles, API contracts, and behavior unless explicitly requested otherwise.
  9. Avoid introducing unnecessary packages when existing dependencies suffice.
  10. Never silently change public component props, Zod schemas, or shared utility signatures.
  11. Never suppress TypeScript (`@ts-ignore`, `as any`) or ESLint (`eslint-disable`) errors merely to make checks pass.
  12. Never invent or guess backend API endpoints or response structures—verify them against existing calls/schemas or ask the user.
  13. Never remove existing tests (once a test suite exists) to make a change pass.
  14. Add or update tests for meaningful behavior changes once a test framework is configured.
  15. Run `pnpm lint` and `pnpm build` (or the equivalent `eslint` + `tsc -b` + `vite build` checks) after implementation to verify zero lint errors, zero type errors, and a clean production build.
  16. In your final report, clearly state modified files, implemented behavior, exact validation results, and any unresolved risks or assumptions.

  ---

  ## N. Production Readiness Checklist

  Before considering a change ready for production or merge, verify:

  - [ ] **Type Safety:** `tsc -b` passes with `strict: true` and zero `any` introductions or type suppressions.
  - [ ] **Linting:** `eslint .` passes with zero errors and no unjustified disables.
  - [ ] **Error Handling:** Async calls handle failures cleanly (`try/catch/finally`), clear loading state, and surface user-friendly messages via `getAxiosErrorMessage` + `toast.error` or `GlobalError`.
  - [ ] **Security:** No hardcoded secrets, `.env` not committed with credentials, Zod validates inputs/responses, and no unsafe HTML injection.
  - [ ] **Authorization:** Route access aligns with `ProtectedRoute` roles (`admin`, `librarian`, `member`) and relies on backend enforcement.
  - [ ] **Accessibility:** Proper `<label>` bindings, `type="button"` on non-submit buttons, `aria-label` on icon buttons, and keyboard-accessible controls.
  - [ ] **Performance:** No duplicate/unbounded requests, no `useEffect` loops, and no unnecessary bundle bloat.
  - [ ] **Responsive Behavior:** UI works cleanly across mobile (`< lg`), tablet (`md`), and desktop (`lg`/`xl`) layouts alongside `AppLayout`.
  - [ ] **Testing:** Relevant manual verification performed (and automated tests updated/added if test tooling is present).
  - [ ] **Build & Config Safety:** `pnpm build` succeeds cleanly, `package.json` / `pnpm-lock.yaml` remain consistent, and `src/congif/api.ts` base URL / environment assumptions are verified.

---

## O. Change Management and Existing Technical Debt

1. **Understand Before Changing:** Before modifying a file, inspect its implementation, imports, consumers, related schemas, API calls, and relevant configuration.
2. **Existing Code vs New Code:** Apply recommended standards to all new code. For existing code, avoid unrelated refactoring; improve legacy implementation only when necessary for the requested task or when a directly related production risk is identified.
3. **No Assumed Architecture:** Do not introduce new state-management libraries, API clients, data-fetching frameworks, folder structures, design systems, or architectural patterns without a clear requirement.
4. **Compatibility First:** Preserve existing route behavior, role permissions, API contracts, component props, form behavior, and user workflows unless the requested change explicitly requires modifying them.
5. **Dependency Discipline:** Before adding a package, verify whether the existing dependencies already provide the required functionality. Avoid dependency upgrades unrelated to the task.
6. **Configuration Safety:** Inspect the existing configuration before modifying Vite, TypeScript, ESLint, Tailwind, environment variables, or package-manager settings. Do not overwrite working configuration with generic templates.
7. **Technical Debt Awareness:** Known limitations documented in this file are not permission to perform broad cleanup. Address them only when requested or when they directly affect the implementation.
8. **Security Escalation:** If a task exposes a potentially committed credential, authentication weakness, or authorization issue, report the risk clearly. Do not expose secrets in logs, generated documentation, or final responses.
9. **Validation Honesty:** Never claim that linting, typechecking, tests, or builds passed unless the corresponding command was actually executed and its result verified.
10. **Final Response:** Summarize the root cause where applicable, changed files, implementation details, validation commands and results, and outstanding risks.

