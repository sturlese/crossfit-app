# Chalk - CrossFit WOD Generator

Mobile fitness app that generates personalized WODs using AI, allows creating custom workouts, and tracks your progress.

## Features

- **WOD Generator** - Generate AMRAP, EMOM, For Time with AI
- **Custom Workouts** - Create and save your own WODs
- **Workout Tracking** - Integrated timer and real-time tracking
- **History** - Complete workout history
- **Warmups** - AI-generated personalized warmups
- **Multi-language** - EN, ES, FR, IT, PT

## Quick Start

```bash
npm install
cp .env.example .env  # Configure variables
npm start
```

## Stack

- React Native 0.79 + Expo 53
- TypeScript
- Zustand (state)
- Supabase (backend)
- Jest + RTL (testing)

## Documentation

| Document | Description |
|----------|-------------|
| [docs/](./docs/README.md) | Documentation index |
| [DEVELOPMENT](./docs/DEVELOPMENT.md) | Setup, commands, structure |
| [FEATURES](./docs/FEATURES.md) | All app features |
| [RELEASES](./docs/RELEASES.md) | iOS/Android builds, certificates |
| [TESTING](./docs/TESTING.md) | Testing strategy and examples |
| [LLMS](./LLMS.md) | Technical spec for LLMs |

## Testing

```bash
npm test           # All tests
npm run test:coverage  # With coverage (>85%)
```

## Builds

```bash
# iOS device
eas build --profile development-device --local

# Android simulator
rm -rf android && eas build --profile development-simulator --platform android --local
```

See [RELEASES.md](./docs/RELEASES.md) for complete documentation.

## License

MIT
