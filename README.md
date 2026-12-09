# PaySplit Web

React + Vite frontend for PaySplit.

```bash
npm install
npm run dev
```

## Development

```bash
npm install
npm run dev
```

Set `VITE_API_BASE_URL` in a local `.env` file when connecting to the backend. The example
value is in `.env.example`; do not commit real credentials or tokens.

## Source layout

- `src/api/` – API client modules (scaffolded for future integration)
- `src/components/ui/` – reusable field, modal, and icon components
- `src/components/layout/` – shared layout components
- `src/context/` – application contexts
- `src/features/` – feature-owned screens, grouped by domain
- `src/styles/` – design tokens, reset, utilities, and app-level styles
- `src/utils/` – shared helpers
- `public/assets/` – static application assets

The current landing, auth, KYC, and dashboard screens have been moved into their
corresponding feature folders. Other feature and API folders are placeholders; this
reorganization does not add API integration.
