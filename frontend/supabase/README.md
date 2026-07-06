# Supabase Migrations

This directory contains the database migrations for the CrossFit application.

## Structure

- `migrations/`: Contains the SQL migration files
  - `20240320000000_create_tables.sql`: Creates the initial tables and security policies

## How to run the migrations

1. Make sure you have the Supabase CLI installed:
```bash
npm install -g supabase
```

2. Log in to Supabase:
```bash
supabase login
```

3. Link your local project to your Supabase project:
```bash
supabase link --project-ref <tu-project-ref>
```

4. Run the migrations:
```bash
supabase db push
```

## Tables created

### user_settings
Stores user preferences:
- Weight units (kg/lbs)
- Distance units (km/miles)

### workout_history
Stores the WOD history:
- WOD ID
- WOD type (AMRAP/EMOM/For Time)
- Exercises (in JSONB format)
- Time cap
- Rounds
- Creation date
- Completion date
- Completion time

## Security policies

Row Level Security (RLS) policies have been implemented to ensure that:
- Users can only view and modify their own data
- Data is protected at the database level
