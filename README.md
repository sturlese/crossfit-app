<div align="center">

# 🏋️ Chalk

**AI-powered CrossFit workout generator, optimizer and tracker.**

Generate balanced WODs, tweak them to your gear and level, run them with a built-in timer,
and track your streak — on iOS and Android.

![Platform](https://img.shields.io/badge/platform-iOS%20%7C%20Android-blue)
![Expo SDK](https://img.shields.io/badge/Expo%20SDK-53-000000?logo=expo&logoColor=white)
![React Native](https://img.shields.io/badge/React%20Native-0.79-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-typed-3178C6?logo=typescript&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Edge%20Functions-3ECF8E?logo=supabase&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-green)

</div>

---

## Table of contents

- [Overview](#overview)
- [Features](#-features)
- [Tech stack](#-tech-stack)
- [Repository structure](#-repository-structure)
- [Quick start](#-quick-start)
- [Documentation](#-documentation)
- [Testing](#-testing)
- [Security](#-security)
- [FAQ](#-faq)
- [Contributing](#-contributing)
- [License](#-license)

## Overview

Chalk is a cross-platform fitness app built with **Expo / React Native**. It uses **Google
Gemini** (via **Supabase Edge Functions**) to generate and optimize CrossFit-style workouts,
and **Supabase** for authentication and data. The codebase follows a layered, dependency-
inverted architecture with an extensive automated test suite.

## ✨ Features

- 🤖 **AI workout generation** — balanced WODs (AMRAP, EMOM, For Time) tuned to level & equipment
- 🛠️ **Custom workout builder** — create, edit and save your own WODs
- ⏱️ **Active workout mode** — guided execution with timer and sound cues
- 📅 **History & streaks** — calendar view and workout streak tracking
- 🔐 **Auth** — Sign in with Google and Apple
- 🌍 **Localized** — English, Spanish, French, Italian and Portuguese
- 📊 **Analytics** — product analytics via Amplitude

## 🧰 Tech stack

| Area | Technology |
| --- | --- |
| App | Expo SDK 53, React Native 0.79, React 19, TypeScript |
| Navigation | React Navigation (native stack + bottom tabs) |
| State | Zustand (persistence & sync middleware) |
| Backend | Supabase (Auth + Postgres), Edge Functions (Deno) |
| AI | Google Gemini |
| i18n | i18next / react-i18next |
| Analytics | Amplitude |
| Testing | Jest (`jest-expo`) + React Native Testing Library |

## 📦 Repository structure

This is a monorepo with two independent packages:

```
.
├── frontend/    # Expo / React Native application
│   ├── src/     # App source (screens, components, domain, services, store…)
│   └── docs/    # 📚 Project documentation
└── backend/     # Supabase project + Edge Functions (WODGenerator, proxyWODValidator)
```

## 🚀 Quick start

```bash
# 1. Install app dependencies
cd frontend
npm install

# 2. Configure environment variables
cp .env.example .env      # then fill in your Supabase URL & anon key

# 3. Start the dev server and run a native build
npm run start
npm run ios               # or: npm run android
```

> This app relies on native modules, so it runs via a **development build** (not Expo Go).
> Full setup — including the backend and AI generation — is in the docs below.

## 📚 Documentation

Complete documentation lives in [`frontend/docs`](./frontend/docs/README.md):

- [Getting Started](./frontend/docs/getting-started.md) — install and run locally
- [Architecture](./frontend/docs/architecture.md) — design, layers and patterns
- [Configuration](./frontend/docs/configuration.md) — env vars, EAS profiles, signing
- [Backend](./frontend/docs/backend.md) — Supabase Edge Functions & deployment
- [Internationalization](./frontend/docs/i18n.md) — translations
- [Testing](./frontend/docs/testing.md) — test structure and commands
- [Contributing](./frontend/docs/contributing.md) — workflow and conventions

## ✅ Testing

```bash
cd frontend
npm test                  # run the full suite
npm run test:coverage     # with coverage
```

See [Testing](./frontend/docs/testing.md) for the unit / integration / e2e breakdown.

## 🔒 Security

- **No secrets in the repo.** Environment files, `credentials.json` and all signing material
  are git-ignored; only `*.example` templates are versioned.
- **Row Level Security everywhere.** User data (`user_settings`, `workout_history`, custom
  workouts) is scoped per-user; the exercise catalog is public read-only. The client uses only
  the public Supabase **anon key**, which is safe to ship because access is enforced by RLS.
- **No hardcoded credentials.** Development login is available only inside Expo Go and reads its
  credentials from your local (git-ignored) `.env` — nothing ships in release builds.
- **Server-side keys stay server-side.** The `SUPABASE_SERVICE_ROLE_KEY` and `GEMINI_API_KEY`
  live only in the Edge Functions; `WODGenerator` is reachable exclusively through the
  authenticated `proxyWODValidator`.

See [Configuration](./frontend/docs/configuration.md) for the full setup.

## ❓ FAQ

**Why does the app need a development build instead of Expo Go?**
Chalk depends on native modules that aren't included in the Expo Go client, so it runs
via a custom [development build](https://docs.expo.dev/develop/development-builds/introduction/).
See [Getting Started](./frontend/docs/getting-started.md) for the full flow.

**Which AI model powers workout generation?**
Google Gemini. It's never called from the device: the app talks to the authenticated
`proxyWODValidator` Edge Function, which is the only path to the `WODGenerator` function
where the `GEMINI_API_KEY` lives.

**Is my workout data private?**
Yes. Row Level Security scopes every row of user data (`user_settings`, `workout_history`
and custom workouts) to its owner, and the app ships only the public Supabase **anon key**,
so access is enforced server-side. Details in [Security](#-security).

**Which languages are supported?**
English, Spanish, French, Italian and Portuguese, via i18next. See
[Internationalization](./frontend/docs/i18n.md).

**What do I need to run it locally?**
A Supabase project (URL + anon key) and, for AI generation, a Gemini key configured in the
Edge Functions. Full setup lives in [Configuration](./frontend/docs/configuration.md).

## 🤝 Contributing

Contributions are welcome! Please read the [Contributing guide](./frontend/docs/contributing.md)
before opening a pull request.

## 📄 License

Distributed under the **MIT License**. See [`LICENSE`](./LICENSE) for details.
