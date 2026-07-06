# Configuration

This page describes every configuration surface: runtime environment variables, EAS build
profiles, and signing credentials.

> **Security:** no real secrets are committed to the repository. `.env`, `credentials.json`,
> and all signing material are git-ignored. Only `*.example` templates are versioned.

## Environment variables

### Frontend (`frontend/.env`)

`app.config.js` loads `.env` via `dotenv` and exposes the values to the app through
`expo-constants` (`Constants.expoConfig.extra`). Copy `frontend/.env.example` to
`frontend/.env` and fill in:

| Variable | Required | Notes |
| --- | --- | --- |
| `SUPABASE_URL` | ✅ | Your Supabase project URL. Public — shipped in the client. |
| `SUPABASE_ANON_KEY` | ✅ | Supabase anon key. Public by design; protected by Row Level Security. |
| `YOUTUBE_API_KEY` | – | Used for exercise demo videos. Keep restricted. |
| `EXPO_PUBLIC_GOOGLE_CLIENT_ID` | – | Google OAuth client ID (public by design). |
| `AMPLITUDE_API_KEY` | – | Analytics ingestion key. Analytics are skipped if unset. |
| `EXPO_PUBLIC_SHOW_DEV_LOGIN` | – | `true` enables the dev login shortcut. |

Values consumed at build time by the app are declared in `app.config.js` under
`expo.extra`. `EXPO_PUBLIC_*` variables are additionally inlined by Expo wherever they are
referenced.

### Backend (`backend/.env`)

Copy `backend/.env.example` to `backend/.env`:

| Variable | Required | Notes |
| --- | --- | --- |
| `GEMINI_API_KEY` | ✅ | Google Gemini API key for WOD generation. Server-side only. |
| `SUPABASE_URL` | ✅ | Supabase project URL. |
| `SUPABASE_ANON_KEY` | ✅ | Supabase anon key (used by the proxy function). |
| `SUPABASE_SERVICE_ROLE_KEY` | ✅ | Service-role key. **Never** expose client-side. |
| `TEST_MODE` | – | `true` enables the fixed-token test path in the proxy. |
| `TEST_AUTH_TOKEN` | – | Shared token used only when `TEST_MODE=true`. |

## EAS build profiles

Cloud builds are configured in `frontend/eas.json`. Build-time secrets are **not** stored
in this file. Each profile references an EAS **environment** (`development`, `preview`,
`production`), and the variables are stored as EAS environment variables.

Create them once per environment (via the EAS dashboard or the CLI):

```bash
eas env:create --environment production --name SUPABASE_URL --value "https://your-project-ref.supabase.co"
eas env:create --environment production --name SUPABASE_ANON_KEY --value "..."
eas env:create --environment production --name YOUTUBE_API_KEY --value "..." --visibility secret
eas env:create --environment production --name AMPLITUDE_API_KEY --value "..." --visibility secret
eas env:create --environment production --name EXPO_PUBLIC_GOOGLE_CLIENT_ID --value "..."
```

Repeat for the `development` and `preview` environments as needed.

Build profiles defined in `eas.json`:

| Profile | Distribution | Notes |
| --- | --- | --- |
| `development-device` | internal | Dev client on a physical device. |
| `development-simulator` | internal | Dev client on a simulator. |
| `preview` | internal | Internal test builds. |
| `production` | store | Release builds (App Store / Play Store). |

## Signing credentials (local only)

EAS is configured with `credentialsSource: "local"`, so signing material is read from disk
and referenced by `frontend/credentials.json`. **None of this is committed.**

Expected local layout (git-ignored):

```
frontend/
├── credentials.json                       # from credentials.json.example
├── ios_certs/
│   ├── Certificates.p12
│   └── <YourProfile>.mobileprovision
└── android_certs/
    └── upload-keystore.jks
```

Create your own `credentials.json` from the template:

```bash
cp credentials.json.example credentials.json
```

Then set the real keystore/certificate paths and passwords. Anyone forking the project must
supply their own signing assets.

## What is git-ignored

The following never enter version control (enforced by the root and `frontend/.gitignore`):

- `.env` and `.env.*` (except `.env.example`)
- `credentials.json`
- `ios_certs/`, `android_certs/`
- `*.jks`, `*.keystore`, `*.p12`, `*.p8`, `*.cer`, `*.certSigningRequest`, `*.mobileprovision`, `*.pem`
