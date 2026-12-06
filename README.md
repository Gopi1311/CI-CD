# Library Management System (Frontend)

A role-based Library Management System web application built with React, TypeScript, Vite, and Tailwind CSS. It provides separate portals and workflows for administrators and library members/librarians.

## Features

### Admin Portal (`/admin/*`)
- **Dashboard** (`/admin`): Library overview, statistics cards, charts, and recent activity.
- **Books Management** (`/admin/books`): Add, view, manage, and export book inventory to Excel (`xlsx` / `exceljs`).
- **Users Management** (`/admin/users`): Manage library users and roles.
- **Borrowing** (`/admin/borrow`): Issue and track borrowed books.
- **Reservations** (`/admin/reservations`): View and manage book reservations.
- **Reviews** (`/admin/reviews`): Manage book reviews.
- **Fines** (`/admin/fines`): Track and process fine payments.

### Member / Librarian Portal (`/user/*`)
- **Home** (`/user/home`): Member home page.
- **Browse Books** (`/user/browsebook`) & **Book Details** (`/user/books/:id`): Search, filter, inspect, and reserve books.
- **My Borrows** (`/user/myborrows`): View active and past borrowed books.
- **My Reservations** (`/user/reservations`): Track current reservations.
- **My Fines** (`/user/fines`): View fines and fine payment history.
- **My Profile** (`/user/profile`): View and manage user profile details.

### Authentication & Routing
- Public routes for **Login** (`/login`) and **Register** (`/register`).
- Role-based route protection via `ProtectedRoute` (`admin`, `member`, `librarian`) with an `/unauthorized` fallback.
- Cookie-based Axios client (`withCredentials: true`) with automatic `/auth/refresh` token retry handling.

## Tech Stack

- **Framework:** React 19 + TypeScript
- **Build Tool:** Vite 7
- **Styling:** Tailwind CSS 4 (`@tailwindcss/vite`)
- **Routing:** `react-router-dom` v7
- **Forms & Validation:** `react-hook-form`, `zod`, `@hookform/resolvers`
- **HTTP Client:** `axios`
- **Charts:** `chart.js`, `react-chartjs-2`
- **Excel Export:** `exceljs`, `xlsx`, `file-saver`
- **Icons & Notifications:** `@heroicons/react`, `react-icons`, `react-toastify`

## Getting Started

### Prerequisites
- Node.js (LTS recommended)
- `pnpm` (configured as `pnpm@11.25.0` in `package.json`, or `npm`)
- Running backend API server (defaults to `http://localhost:5000/api`)

### Installation

```bash
pnpm install
```

### Environment Variables

The `.env` file configures the backend API URL:

```env
VITE_BASE_URL=http://localhost:5000/api/
```

> Note: `src/congif/api.ts` currently sets `baseURL: "http://localhost:5000/api"` directly. Make sure your backend is running on port `5000` (or update `api.ts` if your API runs elsewhere).

### Available Scripts

- **Start development server:**
  ```bash
  pnpm dev
  ```
- **Type-check and build for production:**
  ```bash
  pnpm build
  ```
- **Preview production build:**
  ```bash
  pnpm preview
  ```
- **Run ESLint:**
  ```bash
  pnpm lint
  ```

## Project Structure

```text
src/
├── components/
│   ├── admin/          # Admin tables, modals, and dashboard widgets
│   ├── common/         # Shared forms, modals, error, and loading UI
│   ├── formReuse/      # Reusable input, textarea, and select components
│   └── user/           # Member-specific UI components
├── congif/
│   └── api.ts          # Axios instance and refresh-token interceptor
├── constants/
│   └── navigation.ts   # Role-based navigation links
├── layout/
│   └── AppLayout.tsx   # Main application shell
├── pages/
│   ├── admin/          # Admin pages (Dashboard, Books, Users, Borrow, etc.)
│   ├── auth/           # Login and Register pages
│   └── user/           # Member pages (Home, BrowseBooks, MyBorrows, etc.)
├── routers/            # AdminRoutes, MemberRouters, ProtectedRoute
├── utils/              # Excel export and ID generation helpers
└── validation/         # Zod validation schemas
```
