# Tool-Choice Writeup - PaySplit Web

This document outlines the core frameworks, libraries, and architectural tools chosen to build the PaySplit web application, along with the engineering trade-offs behind each decision.

---

## 1. Core Framework & Build Tooling

### React (JavaScript)

- **Why it was chosen:** PaySplit is an interactive, state-heavy financial dashboard with multi-step wizards, live bank-account resolution, tabbed ledgers, and modal workflows. React's component model and hook lifecycle cleanly isolate stateful steps while keeping shared data such as categories, wallets, beneficiaries, and onboarding progress synchronized across views.
- **Why JavaScript over TypeScript for this build:** Moving quickly from an OpenAPI specification to a complete end-to-end integration benefited from low compile-time friction. JSDoc types and focused test coverage provide payload clarity and IDE support without adding a separate build-time type-checking workflow.

### Vite

- **Why it was chosen:** Vite provides fast cold starts, Hot Module Replacement (HMR) during UI and API work, native `import.meta.env` environment variable handling for switching API hosts, and optimized static asset bundling for SPA deployment on platforms such as Vercel or Netlify.

---

## 2. Networking & API Integration

### Axios

- **Why it was chosen over raw `fetch`:**

  1. **Centralized authentication and error handling:** PaySplit uses JWT bearer tokens across authenticated endpoints. Axios interceptors attach tokens automatically and normalize backend error codes and messages for predictable UI feedback.
  2. **Clean query serialization:** Transaction filters and ledger queries use parameter objects for fields such as type, direction, status, search, and date range. Axios serializes these parameters natively.
  3. **CSV and multipart downloads/uploads:** Axios supports blob downloads for CSV statement exports and works with `FormData` for KYC identity, liveness, and profile-image requests.

---

## 3. Styling & UI Architecture

### Vanilla CSS with BEM Naming & CSS Custom Properties

- **Why it was chosen over utility frameworks or heavy UI kits:**

  1. **Zero CSS runtime overhead and visual fidelity:** The PaySplit interface uses bespoke allocation bars, wallet progress indicators, accent-colored cards, and responsive fintech modals that map cleanly to semantic component classes and CSS variables.
  2. **Maintainability and debuggability:** Feature styles remain alongside components. This makes layout adjustments, responsive breakpoints, and modal layering predictable without fighting third-party component overrides or shipping a large UI toolkit.

### Lucide React

- **Why it was chosen:** Lucide React provides lightweight, tree-shakeable, consistent vector icons across navigation, wallets, beneficiaries, transaction directions, copy actions, and status indicators without requiring an icon font.

---

## 4. State Management & Data Precision

### React Hooks & Domain Service Modules

PaySplit does not use Redux or another heavyweight global state library. API calls are grouped into stateless domain modules under `src/api/`, while focused custom hooks manage screen-specific loading and synchronization. This keeps state close to the feature that owns it and avoids unnecessary global-store boilerplate.

### Custom Integer Kobo Utility (`src/utils/money.js`)

The PaySplit API stores monetary values in integer kobo, while users enter and read values in Naira. Deterministic helpers in `src/utils/money.js` convert between Naira and kobo and format NGN amounts. Integer arithmetic avoids floating-point drift when validating split allocations against salary totals.

---

## 5. Summary of Stack Trade-Offs

| Layer | Tool or Choice | Primary Benefit |
| :--- | :--- | :--- |
| UI library | React | Component and hook composition for multi-step fintech flows |
| Bundler | Vite | Fast development HMR and lightweight static SPA builds |
| HTTP client | Axios | Bearer-token support, normalized errors, multipart uploads, and blob downloads |
| Styling | Vanilla CSS with BEM and CSS variables | Precise visual control with no CSS runtime |
| Icons | Lucide React | Tree-shakeable, consistent vector iconography |
| Currency math | Custom Naira/Kobo helpers | Integer arithmetic matching backend kobo contracts |
