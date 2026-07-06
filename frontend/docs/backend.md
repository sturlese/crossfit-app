# Backend

The backend is a **Supabase** project. Beyond the managed Postgres database and Auth, it
hosts two **Edge Functions** (Deno runtime) that power AI workout generation.

```
backend/
└── supabase/
    ├── config.toml                 # Supabase project config (git-ignored)
    └── functions/
        ├── WODGenerator/           # AI generation (Google Gemini)
        └── proxyWODValidator/      # Auth + validation proxy in front of WODGenerator
```

## Edge Functions

### `proxyWODValidator`

The public entry point the app calls. Responsibilities:

- Authenticates the request using the caller's Supabase JWT (`Authorization: Bearer <token>`).
- Validates the incoming workout payload.
- Forwards valid requests to `WODGenerator`.
- Handles errors, timeouts, and CORS.

It has a `TEST_MODE` path (guarded by the `TEST_MODE` env var) that accepts a fixed
`TEST_AUTH_TOKEN` instead of a real JWT — for local development only.

The downstream `WODGenerator` URL is derived from `SUPABASE_URL`
(`${SUPABASE_URL}/functions/v1/WODGenerator`), so no host is hardcoded.

### `WODGenerator`

The core generation service. It:

- Builds a prompt and calls **Google Gemini** to generate/optimize a WOD.
- Supports workout types such as **AMRAP**, **EMOM**, and **For Time**.
- Tunes parameters (reps, rounds, time caps) and returns a structured workout (plus warm-up).

## Environment variables

Set these on the Supabase project (see [Configuration](./configuration.md) for the full table):

**`WODGenerator`**
```
SUPABASE_URL=...
SUPABASE_SERVICE_ROLE_KEY=...
GEMINI_API_KEY=...
```

**`proxyWODValidator`**
```
SUPABASE_URL=...
SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
TEST_MODE=false
TEST_AUTH_TOKEN=...      # only used when TEST_MODE=true
```

## Local setup

Install dependencies (the functions use the Google Generative AI SDK):

```bash
cd backend
npm install
```

Install the Supabase CLI if you don't have it:

```bash
npm install -g supabase
```

## Deployment

Link your project once:

```bash
supabase link --project-ref your-project-ref
```

Deploy the functions:

```bash
supabase functions deploy WODGenerator
supabase functions deploy proxyWODValidator
```

`proxyWODValidator` performs its own JWT verification. If you deploy it as a public endpoint
that verifies tokens internally, you may deploy with `--no-verify-jwt`:

```bash
supabase functions deploy proxyWODValidator --no-verify-jwt
```

> **Security:** only disable the platform JWT check when the function verifies auth itself.
> Keep the service-role key server-side only.

## Calling the proxy

```javascript
const response = await fetch(
  'https://<your-project-ref>.supabase.co/functions/v1/proxyWODValidator',
  {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${userJwt}`,
    },
    body: JSON.stringify({ wod, version: 'v2', language: 'EN' }),
  }
);
```

The mobile app performs exactly this call in `src/services/wodOptimizer.ts`, deriving the
URL from the configured `SUPABASE_URL`.
