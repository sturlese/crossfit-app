# Chalk Documentation

Chalk is a cross-platform (iOS / Android) fitness app that generates, optimizes and
tracks CrossFit-style workouts (WODs). The app is built with **Expo / React Native**
and backed by **Supabase** (Postgres, Auth) and **Supabase Edge Functions** powered by
**Google Gemini** for AI workout generation.

This folder contains the technical documentation for the project.

## Contents

| Document | What it covers |
| --- | --- |
| [Getting Started](./getting-started.md) | Prerequisites, installation and running the app locally. |
| [Architecture](./architecture.md) | High-level design, layers, folder structure and the patterns used. |
| [Configuration](./configuration.md) | Environment variables, EAS build profiles and signing credentials. |
| [Backend](./backend.md) | Supabase Edge Functions (`WODGenerator`, `proxyWODValidator`) and deployment. |
| [Internationalization](./i18n.md) | The i18n setup and how to add or update translations. |
| [Testing](./testing.md) | Test structure, tooling and how to run the suites. |
| [Contributing](./contributing.md) | Branching, coding conventions and the pull-request workflow. |

## Repository layout

This is a monorepo with two independent packages:

```
.
├── frontend/   # Expo / React Native application
└── backend/    # Supabase project + Edge Functions (Deno)
```

## Tech stack at a glance

- **App:** Expo SDK 53, React Native 0.79, React 19, TypeScript
- **State:** Zustand (with persistence & sync middleware)
- **Navigation:** React Navigation (native stack + bottom tabs)
- **Backend:** Supabase (Auth + Postgres), Edge Functions on Deno
- **AI:** Google Gemini (workout generation & validation)
- **Analytics:** Amplitude
- **i18n:** i18next / react-i18next (English, Spanish, French, Italian, Portuguese)
- **Testing:** Jest (`jest-expo`) + React Native Testing Library

> New to the codebase? Start with [Getting Started](./getting-started.md), then read
> [Architecture](./architecture.md).
