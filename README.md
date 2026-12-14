# PaySplit Web - Automated Salary Partitioning Frontend

PaySplit is a React web application that helps users automate salary distribution into savings wallets and external bank beneficiaries when payroll is received.

> **Live Demo:** [Demo](https://paysplit-web-nine.vercel.app/) `https://paysplit-web-nine.vercel.app/`
>
> **Tool Choice Writeup:** See [TOOL_CHOICES.md](./TOOL_CHOICES.md)
>
> **Backend API Base URL:** `https://paysplit-be-dev-14573850302.europe-west1.run.app/api/v1`

---

## Tooling & Architecture Decisions

For a detailed breakdown of why React, Vite, Vanilla CSS, Axios, and Lucide React were selected, see [TOOL_CHOICES.md](./TOOL_CHOICES.md).

---

## Features

1. **Authentication and Onboarding**
   - Signup, email verification, password setup, login, password reset, and logout.
   - Authenticated route protection and persistent user sessions.

2. **KYC and Salary Account Provisioning**
   - Country and mobile profile setup.
   - Nigerian BVN/NIN identity verification and international identity upload.
   - Selfie liveness verification.
   - Salary-account status polling and identity retry fallback.

3. **Salary Partition Setup**
   - Configure employer information, monthly income, and payday.
   - Create goal-based wallets with categories and accent colors.
   - Resolve Nigerian NUBAN accounts and add beneficiaries.
   - Create fixed-amount or percentage split rules with priority ordering.

4. **Dashboard and Analytics**
   - Salary-account balance and partition allocation.
   - Setup checklist and onboarding progress.
   - Recent activity and cash-flow charting.

5. **Destinations**
   - Create, edit, inspect, and delete wallets.
   - Move funds between wallets and the primary salary account.
   - Create, edit, pause, resume, inspect, and delete beneficiaries.

6. **Split Rules**
   - View allocation summaries and rule status.
   - Search, filter, create, edit, pause, resume, and delete rules.
   - Trigger on-demand split runs.

7. **Transactions**
   - Filter salary, wallet, and beneficiary transactions.
   - Search the transaction ledger.
   - View transaction details and export CSV statements.

8. **Profile and Settings**
   - Update profile details and upload a profile image.
   - Update salary income and notification preferences.
   - Change account password.

---

## Project Structure

```text
paysplit-web/
├── public/
│   ├── assets/
│   │   ├── dashboard/
│   │   ├── apple.png
│   │   ├── bio-image.jpg
│   │   ├── liveness-sample.svg
│   │   ├── laptop-screen.webp
│   │   ├── laptop-body.webp
│   │   ├── play-store.png
│   │   └── stepper-image.png
│   └── paysplit-logo.png
├── src/
│   ├── api/
│   │   ├── auth.js
│   │   ├── beneficiaries.js
│   │   ├── categories.js
│   │   ├── client.js
│   │   ├── dashboard.js
│   │   ├── kyc.js
│   │   ├── salaryAccount.js
│   │   ├── security.js
│   │   ├── setup.js
│   │   ├── splitRules.js
│   │   ├── transactions.js
│   │   ├── users.js
│   │   └── wallets.js
│   ├── components/
│   │   ├── layout/
│   │   │   ├── AppNavbar.jsx
│   │   │   ├── MainLayout.jsx
│   │   │   └── Navbar.jsx
│   │   └── ui/
│   │       ├── Field.jsx
│   │       ├── Icons.jsx
│   │       └── Modal.jsx
│   ├── context/
│   │   └── AuthContext.jsx
│   ├── features/
│   │   ├── auth/
│   │   ├── dashboard/
│   │   │   └── setup-checklist/
│   │   ├── history/
│   │   ├── kyc/
│   │   │   ├── components/
│   │   │   └── styles/
│   │   ├── landing/
│   │   ├── settings/
│   │   ├── split/
│   │   └── wallet/
│   │       ├── components/
│   │       └── pages/
│   ├── hooks/
│   │   ├── useDashboardData.js
│   │   └── useKycFlow.js
│   ├── styles/
│   │   ├── app.css
│   │   ├── reset.css
│   │   ├── tokens.css
│   │   └── utilities.css
│   ├── utils/
│   │   ├── accountHelpers.js
│   │   ├── authHelpers.js
│   │   ├── dashboardHelpers.js
│   │   ├── errorMessages.js
│   │   ├── kycHelpers.js
│   │   └── money.js
│   ├── App.jsx
│   └── main.jsx
├── .env.example
├── index.html
├── package.json
├── vercel.json
└── vite.config.js
```

---

## Architecture and Engineering Approach

- **Feature-Oriented Organization:** Screen implementations and feature-specific styles are grouped under `src/features/`, while shared layout and UI components live under `src/components/`.
- **Domain API Modules:** API access is separated into modules in `src/api/` and routed through a shared Axios client that attaches bearer tokens and normalizes API errors.
- **Integer Kobo Currency Precision:** `src/utils/money.js` converts Naira values to integer kobo before API submission and formats kobo values back for display.
- **Server-Driven Onboarding:** Setup progress and KYC state are loaded from the backend so users resume from their current completed state.
- **Resilient Financial UX:** API error codes are mapped to clear feedback for duplicate records, insufficient allocations, name locks, and account resolution failures.
- **Responsive Shared Layout:** Shared authenticated navigation is used across dashboard, destinations, transactions, split rules, KYC, and profile screens.

---

## Local Setup

### Prerequisites

- Node.js `^20.19.0` or `>=22.12.0`
- npm `>=9`

### 1. Clone and Install

```bash
git clone https://github.com/mojeed-painless/paysplit-web.git
cd paysplit-web
npm install
```

### 2. Configure Environment Variables

Create a `.env` file from the example:

```bash
cp .env.example .env
```

On PowerShell:

```powershell
Copy-Item .env.example .env
```

Set the API base URL:

```dotenv
VITE_API_BASE_URL=https://paysplit-be-dev-14573850302.europe-west1.run.app/api/v1
```

Do not place secrets or server credentials in `VITE_*` variables.

### 3. Start the Development Server

```bash
npm run dev
```

Open `http://localhost:5173`.

### 4. Build for Production

```bash
npm run build
npm run preview
```

---

## Routes

| Route | Purpose | Access |
| --- | --- | --- |
| `/` | Landing page | Public |
| `/welcome` | Post-signup welcome screen | Authenticated |
| `/dashboard` | Account summary and setup progress | Authenticated |
| `/kyc` | KYC verification flow | Authenticated |
| `/destination/*` | Wallet and beneficiary destinations | Authenticated |
| `/split-rules` | Split-rule management | Authenticated |
| `/transactions` | Transaction history and export | Authenticated |
| `/settings/profile` | Profile and account settings | Authenticated |

Protected routes redirect unauthenticated users to `/`. Vercel SPA route rewrites are configured in `vercel.json`.

---

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create a production build |
| `npm run preview` | Preview the production build locally |
| `npm test` | Run the Node.js test suite |
