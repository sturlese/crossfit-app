# Testing

The project has an extensive automated test suite (~97 test files) built on
**Jest** (`jest-expo` preset) and **React Native Testing Library**.

## Tooling

- **Runner:** Jest with the `jest-expo` preset
- **Rendering:** `@testing-library/react-native` + `@testing-library/jest-native`
- **Language:** TypeScript via `ts-jest` / Babel
- **Config:** `frontend/jest.config.js`, setup in `frontend/jest.setup.js`

## Test layout

```
frontend/
├── __tests__/
│   ├── unit/           # Isolated logic: services, hooks, store, domain, utils, repositories…
│   ├── integration/    # Multi-module flows (e.g. WOD editing)
│   ├── e2e/            # End-to-end user flows (auth, custom workout)
│   ├── setup/          # Shared setup & mocks (ignored by the runner)
│   └── utils/          # Test helpers & data factories (ignored by the runner)
└── src/**/__tests__/   # Co-located component/unit tests next to the code they cover
```

Jest discovers any `*.test.(ts|tsx|js)` or `*.spec.(ts|tsx|js)` file. Files under
`__tests__/setup/` and `__tests__/utils/` are excluded from execution (they are support code).

## Running tests

From `frontend/`:

```bash
npm test                 # run everything
npm run test:watch       # watch mode
npm run test:coverage    # with coverage report
npm run test:unit        # unit tests only
npm run test:integration # integration tests only
npm run test:e2e         # e2e tests only
npm run test:ci          # CI mode (coverage, no watch)
```

Run a single file or pattern:

```bash
npx jest path/to/file.test.ts
npx jest -t "generates an AMRAP workout"
```

## Coverage

Coverage is collected from `src/**` with UI-heavy layers excluded (screens, navigation,
`*.tsx` components, contexts, generated types, and a few RN-dependent hooks) since those are
covered by integration/e2e and manual testing. Minimum thresholds enforced in
`jest.config.js`:

| Metric | Threshold |
| --- | --- |
| Branches | 30% |
| Functions | 60% |
| Lines | 40% |
| Statements | 40% |

## What to test where

- **Unit** — domain services, validators, store slices, utils, repository logic (with mocked
  Supabase). Fast and deterministic.
- **Integration** — interactions across several modules (e.g. editing a WOD end-to-end in
  state).
- **E2E** — full user journeys such as authentication and custom-workout creation.

## Conventions

- Use the factories and helpers in `__tests__/utils/` for building test data.
- Mock external dependencies (Supabase, native modules) via `__tests__/setup/` and
  `__mocks__/`.
- Prefer testing behavior through public interfaces (enabled by the DI/repository design)
  rather than implementation details.
- When you change a hardcoded user-facing string, update the assertions that reference it.
