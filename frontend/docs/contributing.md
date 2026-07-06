# Contributing

Thanks for your interest in improving Chalk! This guide covers the conventions and workflow
for contributing.

## Getting set up

Follow [Getting Started](./getting-started.md) to install dependencies and run the app, then
skim [Architecture](./architecture.md) to understand how the pieces fit together.

## Workflow

1. **Fork** the repository and create a feature branch off `main`:
   ```bash
   git checkout -b feat/short-description
   ```
2. Make your change with accompanying tests.
3. Run the suite and make sure it passes:
   ```bash
   cd frontend && npm test
   ```
4. Commit using clear, conventional messages (see below).
5. Push and open a **pull request** describing the change and its motivation.

## Commit messages

Use [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: add streak counter to history
fix: correct time-cap rounding for EMOM workouts
refactor: extract exercise selection into domain service
docs: document EAS environment variables
test: cover UserPreferencesValidator edge cases
```

Common types: `feat`, `fix`, `refactor`, `docs`, `test`, `chore`.

## Coding conventions

- **Language:** TypeScript throughout. Keep code and comments in **English**.
- **Architecture:** respect the layering. UI and hooks depend on **interfaces**; wire concrete
  implementations through the DI providers in `src/di/providers/`. Don't call Supabase directly
  from screens/components — go through a repository or service.
- **State:** put shared state in the appropriate Zustand slice; keep view state local.
- **Strings:** never hardcode user-facing copy. Add keys to every locale (see [i18n](./i18n.md)).
- **Styling:** use the design system in `src/styles/designSystem.ts` (colors, tokens) rather
  than ad-hoc values.
- **Tests:** add/extend tests for new logic. Prefer domain/unit tests where possible.

## Security

- Never commit secrets. `.env`, `credentials.json`, and signing material are git-ignored;
  keep it that way and update the `*.example` templates instead.
- Don't hardcode API keys, tokens, or project-specific hosts — read them from configuration.
  See [Configuration](./configuration.md).

## Before opening a PR

- [ ] Tests pass (`npm test`).
- [ ] New user-facing strings are translated in all locales.
- [ ] No secrets or credentials are included in the diff.
- [ ] Commit messages follow the convention above.
- [ ] Documentation is updated if behavior or configuration changed.
