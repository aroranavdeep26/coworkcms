# Client Cases — Lightweight Local CRM

A simple, single-user CRM for tracking client cases, requirements, and notes. Runs entirely in your browser — no backend, no signup, no setup.

## Features

- 📊 Dashboard with stats (Total / Active / Converted / Conversion Rate)
- 🔍 Search & filter cases by status (All / Active / Converted / Lost)
- ➕ Create cases with client info, contact type, value, and requirements
- 📝 Add, edit, and delete dated notes per case
- ✅ Requirements checklist per case
- 📤 Export all cases to Excel (`.xlsx`)
- 🎨 Modern UI built with shadcn/ui + Tailwind

## How data is stored

All data lives in your browser's `localStorage` under the key `client_cases_v1`. That means:

- ✅ Works offline
- ✅ Zero setup, zero cost
- ✅ Completely private — nothing leaves your device
- ⚠️ Data is per-browser. Clearing site data or switching browsers gives you a fresh, empty app.
- ⚠️ Not suitable for sharing data between multiple users or devices.

If you need multi-user/cloud sync, fork this project and wire up a backend (e.g. Supabase, Firebase) by replacing `src/hooks/useClientCases.ts`.

## Run locally

Requires Node.js 18+.

```sh
npm install
npm run dev
```

Then open the URL printed in the terminal (usually http://localhost:5173).

## Build

```sh
npm run build
npm run preview
```

## Deploy to GitHub Pages

The included GitHub Actions workflow builds and deploys the app whenever you push to `main` (or run it manually from the Actions tab). In your repository, open **Settings → Pages** and set the publishing source to **GitHub Actions**. The workflow automatically handles both repository URLs and `username.github.io` sites.

## Tech stack

- Vite + React + TypeScript
- Tailwind CSS + shadcn/ui
- `xlsx` for Excel export

## Preview
Goto: https://coworkcms.lovable.app/

## License

Free to use, fork, and modify. No warranty.
