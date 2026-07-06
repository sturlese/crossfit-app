# Getting Started

This guide gets the Chalk app running on your machine for local development.

## Prerequisites

- **Node.js** 18 LTS or newer
- **npm** (bundled with Node)
- **Expo CLI** — used through `npx`, no global install required
- **Watchman** (recommended on macOS): `brew install watchman`
- A **Supabase** project (for the database and auth)
- A **Google Gemini** API key (for the backend WOD generation)
- Platform tooling for native builds:
  - **iOS:** macOS with Xcode and the iOS Simulator
  - **Android:** Android Studio with an emulator or a physical device

> The app uses native modules (Google Sign-In, Apple Authentication, `react-native-reanimated`,
> etc.), so it runs through a **development build**, not Expo Go.

## 1. Install dependencies

```bash
cd frontend
npm install
```

## 2. Configure environment variables

Copy the example file and fill in your own values:

```bash
cp .env.example .env
```

At minimum you need a Supabase URL and anon key:

```env
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_ANON_KEY=your_supabase_anon_key
```

See [Configuration](./configuration.md) for the full list of variables and how they flow
through `app.config.js`.

## 3. Run the app

Start the Metro bundler:

```bash
npm run start
```

Then launch a native development build:

```bash
npm run ios       # build & run on the iOS Simulator
npm run android   # build & run on an Android emulator/device
```

The first native build takes a while (it compiles the native project). Subsequent
`npm run start` launches are fast.

## 4. Run the backend (optional for most UI work)

The AI workout generation lives in Supabase Edge Functions under `backend/`. You only
need them if you are working on WOD generation/optimization. See [Backend](./backend.md).

## Available scripts

Run these from `frontend/`:

| Script | Description |
| --- | --- |
| `npm run start` | Start the Metro dev server (dev client). |
| `npm run ios` | Build and run on iOS. |
| `npm run android` | Build and run on Android. |
| `npm run web` | Run the web target. |
| `npm test` | Run the full Jest suite. |
| `npm run test:watch` | Run Jest in watch mode. |
| `npm run test:coverage` | Run tests with a coverage report. |
| `npm run test:unit` | Run unit tests only. |
| `npm run test:integration` | Run integration tests only. |
| `npm run test:e2e` | Run end-to-end tests only. |

## Troubleshooting

- **"Missing Supabase environment variables"** — your `.env` is missing `SUPABASE_URL` or
  `SUPABASE_ANON_KEY`. These are read in `src/services/supabase.ts` via `app.config.js`.
- **Native module errors in Expo Go** — this app cannot run in Expo Go; use a development
  build (`npm run ios` / `npm run android`).
- **Stale bundler cache** — restart Metro with `npx expo start -c`.
