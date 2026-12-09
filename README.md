# PaySplit — Automated Salary Partitioning Web App

PaySplit is a personal finance and automated salary-allocation web application built with **React**, **Vite**, and **vanilla CSS**. It is designed to help users onboard through email verification and KYC, configure salary accounts, manage wallets and beneficiaries, define salary split rules, and track their account activity.

[Open the live demo](https://paysplit-web-nine.vercel.app/)

The app currently includes the landing page, API-connected authentication screens, a visual KYC flow, and a dashboard prototype. Dashboard data is still sample data; wallet, beneficiary, split-rule, and transaction flows have not yet been connected to the API.

---

## Table of Contents

- [Tech Stack & Tooling Rationale](#tech-stack--tooling-rationale)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
- [Available Scripts](#available-scripts)
- [Routes](#routes)
- [Project Structure](#project-structure)
- [Architectural Approach](#architectural-approach)
- [Accessibility (WCAG 2.2 AA target)](#accessibility-wcag-22-aa-target)

---

## Tech Stack & Tooling Rationale

- **JavaScript, React 18, and Vite 8:** React provides the component model; Vite provides the development server and production build.
- **Vanilla CSS with design tokens and BEM-style component classes:** Styles are maintained alongside the features and shared components. Dashboard styles are scoped to avoid collisions with the landing and authentication screens.
- **Axios (`src/api/client.js`):** A shared client applies the API base URL, attaches stored bearer tokens, supports per-request token overrides, and normalizes API errors.
- **React Router (`react-router-dom`):** Provides client-side routes and an authentication guard for protected screens. `vercel.json` rewrites app routes to `index.html` so direct navigation and refresh work on Vercel.
- **Lucide React (`lucide-react`):** Provides interface icons.

---

## Prerequisites

- **Node.js** `^20.19.0` or `>=22.12.0` (required by Vite 8)
- **npm** 9 or later

---

## Getting Started

1. **Clone the repository**

   ```bash
   git clone https://github.com/mojeed-painless/paysplit-web.git
   cd paysplit-web
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Configure the API URL**

   Copy `.env.example` to `.env` and set `VITE_API_BASE_URL` to the backend environment you want to use.

   macOS/Linux/Git Bash:

   ```bash
   cp .env.example .env
   ```

   PowerShell:

   ```powershell
   Copy-Item .env.example .env
   ```

   The example points to the PaySplit development API:

   ```dotenv
   VITE_API_BASE_URL=https://paysplit-be-dev-14573850302.europe-west1.run.app/api/v1
   ```

   Do not put private credentials or server secrets in frontend environment variables. Values with the `VITE_` prefix are bundled for browser use. `.env` is ignored by Git; `.env.example` is safe to commit.

4. **Start the development server**

   ```bash
   npm run dev
   ```

   Open the local URL printed in the terminal, typically `http://localhost:5173`.

---

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the Vite development server with HMR. |
| `npm run build` | Builds the production app into `dist/`. |
| `npm run preview` | Serves the production build locally. |

There is currently no lint script configured in `package.json`.

---

## Routes

| Route | Purpose | Access |
| --- | --- | --- |
| `/` | Landing page and login/signup dialogs | Public |
| `/welcome` | Post-signup welcome modal | Authenticated |
| `/dashboard` | Dashboard prototype | Authenticated |
| `/kyc` | KYC verification flow | Authenticated |

Unauthenticated users are redirected from protected routes to `/`. Refreshing a nested route on Vercel is supported by the rewrite in `vercel.json`.

---

## Project Structure

```text
paysplit-web/
├── public/
│   └── assets/                 # Static landing and dashboard images
├── src/
│   ├── api/
│   │   ├── auth.js             # Signup, email verification, password setup, login, session
│   │   └── client.js           # Axios client, bearer token, normalized API errors
│   ├── components/
│   │   ├── layout/             # Shared landing-page navbar
│   │   └── ui/                 # Field, modal, and icon components
│   ├── context/
│   │   └── AuthContext.jsx     # Token persistence, current-user hydration, logout
│   ├── features/
│   │   ├── auth/               # Login, signup, email verification, password setup, welcome
│   │   ├── dashboard/          # Dashboard screen, summary, chart, activity, profile/onboarding modals
│   │   ├── kyc/                # Visual KYC stepper
│   │   └── landing/            # Marketing hero and app-store buttons
│   ├── styles/
│   │   ├── app.css             # App-level layout styles
│   │   ├── reset.css           # Global reset and focus-visible styling
│   │   ├── tokens.css          # Shared colors, typography, spacing, and radii
│   │   └── utilities.css       # Screen-reader utility classes
│   ├── utils/
│   │   ├── authHelpers.js      # Email/password validation and auth response helpers
│   │   ├── errorMessages.js    # Friendly API error messages
│   │   └── money.js            # Kobo/Naira conversion and NGN formatting helpers
│   ├── App.jsx                 # Route definitions and auth guard
│   └── main.jsx                # React entry point and providers
├── .env.example
├── index.html
├── package.json
├── vercel.json                 # SPA route rewrite for Vercel
└── vite.config.js
```

The dashboard currently uses prototype data from `src/features/dashboard/data.js`. KYC, dashboard, wallet, beneficiary, split-rule, history, and settings API integrations are not yet implemented.

---

## Architectural Approach

1. **Feature-oriented organization:** Feature screens and their feature-specific styles live together under `src/features/`; reusable controls and shared layout components live under `src/components/`.
2. **Centralized API client:** Auth requests use the Axios client in `src/api/client.js`. The auth context stores the bearer token in session or local storage and loads the current user from the API.
3. **Currency helpers:** `src/utils/money.js` provides helpers for converting between Naira and Kobo and formatting NGN amounts. Dashboard prototype values are currently display strings and do not yet use API-backed calculations.
4. **Incremental integration:** Authentication is connected to the development API. KYC and dashboard data remain visual/prototype flows and should be wired to their API endpoints as those screens are implemented.

---

## Accessibility (WCAG 2.2 AA target)

The app includes accessibility practices such as semantic form labels, dialog roles, screen-reader announcements for authentication errors, decorative-image hiding, and visible keyboard focus styles. This is an implementation target, not a claim of completed WCAG 2.2 AA certification; accessibility should be validated as screens and interactions are completed.
