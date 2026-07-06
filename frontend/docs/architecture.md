# Architecture

Chalk follows a **layered, dependency-inverted architecture**. UI code depends on
abstractions (interfaces), and concrete implementations (Supabase, Amplitude, native
auth providers) are wired together through a lightweight dependency-injection container.
This keeps the domain logic testable and decoupled from any single vendor.

## Layered overview

```
┌──────────────────────────────────────────────────────────┐
│  Screens / Components  (React Native UI)                   │
│  navigation · contexts · hooks                             │
├──────────────────────────────────────────────────────────┤
│  State  (Zustand store: slices + middleware)               │
├──────────────────────────────────────────────────────────┤
│  Domain  (models · services · validators)                  │
├──────────────────────────────────────────────────────────┤
│  Repositories  (interfaces ─► Supabase implementations)    │
├──────────────────────────────────────────────────────────┤
│  Services  (auth · analytics · sound · Supabase client)    │
├──────────────────────────────────────────────────────────┤
│  Dependency Injection  (ServiceContainer + providers)      │
└──────────────────────────────────────────────────────────┘
                          │
                          ▼
        Supabase (Auth · Postgres) · Edge Functions (Gemini)
```

## Folder structure

All application code lives in `frontend/src/`:

| Path | Responsibility |
| --- | --- |
| `screens/` | Full-screen views (12 screens: generator, active workout, history, my WODs, settings, onboarding, auth, legal…). |
| `components/` | Reusable UI. Grouped into `design-system/`, `error-boundaries/`, `history/`, `onboarding/`, `workout-builder/`. |
| `navigation/` | `AppNavigator` — a native stack wrapping a bottom-tab navigator. |
| `contexts/` | React contexts: `I18nContext`, `SettingsContext`, `LoaderContext`, `OptimizingContext`. |
| `hooks/` | Reusable hooks (analytics, calendar data, workout streak, editors, sounds, review prompt…). |
| `store/` | Zustand store: `slices/` and `middleware/`. |
| `domain/` | Framework-agnostic business logic: `models/`, `services/`, `validators/`. |
| `repositories/` | Data-access contracts (`interfaces/`) and their Supabase `implementations/`. |
| `services/` | Infrastructure adapters: `auth/`, `analytics/`, `sound/`, and the Supabase client. |
| `di/` | `ServiceContainer`, `ServiceContext`, and `providers/` that build each dependency. |
| `i18n/` + `locales/` | Localization config and translation catalogs. |
| `constants/` | Static catalogs (exercises, equipment). |
| `styles/` | The design system (`designSystem.ts`: colors, tokens). |
| `types/` | Shared TypeScript types (WODs, calendar, custom workouts, generated Supabase types). |

## Navigation

Defined in `src/navigation/AppNavigator.tsx`:

- A **native stack** (`RootStackParamList`) hosts auth/onboarding, the main app, and modal-like
  flows (active workout, WOD result, create workout, legal screens).
- The `Main` route renders a **bottom-tab navigator** (`MainTabParamList`) with four tabs:
  **Generator**, **MyWods**, **History**, **Settings**.
- Screens are wrapped in **error boundaries** (`AuthErrorBoundary`, `WorkoutErrorBoundary`) and a
  global `LoaderProvider` for full-screen loading states.

## State management

State is managed with **Zustand** (`src/store/`), split into focused slices:

| Slice | Purpose |
| --- | --- |
| `authSlice` | Authenticated session / user state. |
| `settingsSlice` | User preferences (units, language, onboarding). |
| `workoutSlice` | The active/generated workout. |
| `customWorkoutSlice` | User-created workout drafts. |
| `exerciseSlice` | Exercise catalog state. |

Two middlewares augment the store:

- **`persistenceMiddleware`** — persists selected state to `AsyncStorage`.
- **`syncMiddleware`** — synchronizes relevant state changes to Supabase.

## Dependency injection

`src/di/` provides a small container so features depend on **interfaces**, not concrete SDKs:

- `ServiceContainer` — registers and resolves services.
- `ServiceContext` / `ServiceProvider` — exposes the container to the React tree.
- `providers/` — factory functions that construct each dependency:
  `ConfigProvider`, `AuthServiceProvider`, `DatabaseProvider`, `AnalyticsServiceProvider`,
  `WodServiceProvider`.

This is why, for example, the app talks to `IWorkoutRepository` rather than Supabase
directly — the Supabase implementation is injected at startup and can be swapped or mocked
in tests.

## Domain layer

`src/domain/` holds the core business rules, independent of React and Supabase:

- **Models:** `Exercise`, `User`, `Workout`.
- **Services:** `ExerciseSelectionService`, `WodGenerationService`, `WorkoutOptimizationService`.
- **Validators:** `UserPreferencesValidator`, `WorkoutValidator`.

## Repositories

`src/repositories/` defines data-access contracts and their implementations:

- **Interfaces:** `IUserRepository`, `IWorkoutRepository`, `IExerciseRepository`.
- **Implementations:** `SupabaseUserRepository`, `SupabaseWorkoutRepository`,
  `SupabaseExerciseRepository`.

The interface/implementation split keeps the storage backend replaceable and unit tests
free of network calls.

## Services

`src/services/` contains infrastructure adapters:

- **`auth/`** — `AuthService` orchestrating pluggable providers
  (`GoogleAuthProvider`, `AppleAuthProvider`, `DevAuthProvider`) behind `IAuthProvider`.
- **`analytics/`** — `AmplitudeAnalyticsService` behind `IAnalyticsService`, plus a typed
  `AnalyticsEvents` catalog and an initializer.
- **`sound/`** — workout sound playback.
- **`supabase.ts`** — the shared Supabase client, configured from `app.config.js`.
- **`wodOptimizer.ts` / `generateWOD.ts`** — client-side entry points that call the
  Edge Functions (see [Backend](./backend.md)).

## AI workout flow

1. The app assembles a candidate workout (`generateWOD` / domain services).
2. It calls the **`proxyWODValidator`** Edge Function (authenticated with the user's JWT).
3. The proxy forwards the request to **`WODGenerator`**, which uses **Gemini** to generate
   and optimize the WOD.
4. The optimized workout (and any warm-up) is returned to the app and rendered.

The Edge Function URL is derived from `SUPABASE_URL` at runtime, so no project-specific
host is hardcoded.

## Testing seams

Because of DI, interfaces, and the domain/repository split, most logic is testable without
a device or network. See [Testing](./testing.md).
