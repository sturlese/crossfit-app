-- =============================================================================
-- Chalk — consolidated initial schema
-- =============================================================================
-- Single-file schema (this project is not yet in production, so the incremental
-- migration history was squashed into one create). Represents the final state
-- of all previous migrations: user tables, custom workouts, the exercise
-- catalog + view, and Row Level Security across the board.
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Shared trigger function: keep updated_at fresh on UPDATE.
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = TIMEZONE('utc'::text, NOW());
    RETURN NEW;
END;
$$ LANGUAGE 'plpgsql';


-- =============================================================================
-- user_settings
-- =============================================================================
CREATE TABLE IF NOT EXISTS user_settings (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id             UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    units_weight        TEXT NOT NULL CHECK (units_weight IN ('kg', 'lbs')),
    units_distance      TEXT NOT NULL CHECK (units_distance IN ('km', 'miles')),
    sex                 TEXT CHECK (sex IN ('F', 'M')),
    review_prompt_shown BOOLEAN DEFAULT FALSE,
    created_at          TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at          TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    UNIQUE(user_id)
);

COMMENT ON COLUMN user_settings.review_prompt_shown IS
    'Tracks whether the 5-star review prompt has been shown to this user. Used to avoid showing the prompt multiple times.';

ALTER TABLE user_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own settings"
    ON user_settings FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own settings"
    ON user_settings FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own settings"
    ON user_settings FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE TRIGGER update_user_settings_updated_at
    BEFORE UPDATE ON user_settings
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();


-- =============================================================================
-- custom_workouts (must exist before workout_history references it)
-- =============================================================================
CREATE TABLE IF NOT EXISTS custom_workouts (
    id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id      UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name         TEXT,  -- Optional, can be auto-generated
    wod_type     TEXT NOT NULL CHECK (wod_type IN ('AMRAP', 'EMOM', 'For Time')),
    time_cap     INTEGER,  -- For AMRAP/EMOM (minutes)
    rounds       INTEGER,  -- For 'For Time'
    created_at   TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at   TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    last_used_at TIMESTAMP WITH TIME ZONE  -- When the workout was last started
);

CREATE INDEX IF NOT EXISTS idx_custom_workouts_user_id   ON custom_workouts(user_id);
CREATE INDEX IF NOT EXISTS idx_custom_workouts_last_used ON custom_workouts(user_id, last_used_at DESC);

ALTER TABLE custom_workouts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own custom workouts"
    ON custom_workouts FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own custom workouts"
    ON custom_workouts FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own custom workouts"
    ON custom_workouts FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own custom workouts"
    ON custom_workouts FOR DELETE
    USING (auth.uid() = user_id);

CREATE TRIGGER update_custom_workouts_updated_at
    BEFORE UPDATE ON custom_workouts
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();


-- =============================================================================
-- custom_workout_exercises
-- =============================================================================
CREATE TABLE IF NOT EXISTS custom_workout_exercises (
    id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workout_id    UUID NOT NULL REFERENCES custom_workouts(id) ON DELETE CASCADE,
    exercise_name TEXT NOT NULL,
    exercise_tag  TEXT NOT NULL CHECK (exercise_tag IN ('weightlifting', 'gymnastics', 'monostructural')),
    order_index   INTEGER NOT NULL,  -- To maintain exercise order
    reps          INTEGER,
    weight        DECIMAL(10, 2),
    unit          TEXT CHECK (unit IS NULL OR unit IN ('kg', 'lbs')),
    value         DECIMAL(10, 2),  -- For calories/distance
    metric        TEXT,  -- 'cal', 'meters', 'km', etc.
    demo_url      TEXT
);

CREATE INDEX IF NOT EXISTS idx_custom_workout_exercises_workout_id ON custom_workout_exercises(workout_id);
CREATE INDEX IF NOT EXISTS idx_custom_workout_exercises_order      ON custom_workout_exercises(workout_id, order_index);

ALTER TABLE custom_workout_exercises ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own workout exercises"
    ON custom_workout_exercises FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM custom_workouts
            WHERE custom_workouts.id = custom_workout_exercises.workout_id
              AND custom_workouts.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can insert exercises to their own workouts"
    ON custom_workout_exercises FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM custom_workouts
            WHERE custom_workouts.id = custom_workout_exercises.workout_id
              AND custom_workouts.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can update their own workout exercises"
    ON custom_workout_exercises FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM custom_workouts
            WHERE custom_workouts.id = custom_workout_exercises.workout_id
              AND custom_workouts.user_id = auth.uid()
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM custom_workouts
            WHERE custom_workouts.id = custom_workout_exercises.workout_id
              AND custom_workouts.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can delete their own workout exercises"
    ON custom_workout_exercises FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM custom_workouts
            WHERE custom_workouts.id = custom_workout_exercises.workout_id
              AND custom_workouts.user_id = auth.uid()
        )
    );


-- =============================================================================
-- workout_history
-- =============================================================================
CREATE TABLE IF NOT EXISTS workout_history (
    id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id           UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    wod_id            TEXT NOT NULL,
    wod_type          TEXT NOT NULL CHECK (wod_type IN ('AMRAP', 'EMOM', 'For Time')),
    exercises         JSONB NOT NULL,
    time_cap          INTEGER,
    rounds            INTEGER,
    unit_weight       TEXT CHECK (unit_weight IN ('kg', 'lbs')),
    unit_distance     TEXT CHECK (unit_distance IN ('km', 'miles')),
    comment           TEXT,
    source            TEXT CHECK (source IS NULL OR source IN ('generated', 'custom')),
    custom_workout_id UUID REFERENCES custom_workouts(id) ON DELETE SET NULL,
    created_at        TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    completed_at      TIMESTAMP WITH TIME ZONE,
    completed_time    INTEGER,
    UNIQUE(user_id, wod_id)
);

COMMENT ON COLUMN workout_history.source IS
    'Source of workout: generated (AI), custom (user-created), null (legacy/generated)';
COMMENT ON COLUMN workout_history.custom_workout_id IS
    'Reference to custom workout if source is custom';

ALTER TABLE workout_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own workout history"
    ON workout_history FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own workouts"
    ON workout_history FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own workouts"
    ON workout_history FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);


-- =============================================================================
-- Exercise catalog (read-only reference data)
-- =============================================================================
CREATE TABLE IF NOT EXISTS exercises (
    id                INT PRIMARY KEY,
    name              TEXT NOT NULL UNIQUE,
    category          TEXT NOT NULL,          -- weightlifting / gymnastics / monostructural
    equipment         TEXT NOT NULL,          -- barbell, dumbbell, bodyweight, …
    movement_pattern  TEXT NOT NULL,          -- squat, hinge, press, pull, run, …
    demo_url          TEXT NOT NULL,
    active            BOOLEAN NOT NULL DEFAULT TRUE,
    created_at        TIMESTAMPTZ NOT NULL DEFAULT TIMEZONE('utc', NOW())
);

CREATE TABLE IF NOT EXISTS rx_weights (
    exercise_id  INT REFERENCES exercises(id) ON DELETE CASCADE,
    sex          TEXT NOT NULL CHECK (sex IN ('M', 'F')),
    kg           INT,
    lbs          INT,
    PRIMARY KEY (exercise_id, sex)
);

CREATE TABLE IF NOT EXISTS mono_metrics (
    exercise_id     INT REFERENCES exercises(id) ON DELETE CASCADE PRIMARY KEY,
    default_metric  TEXT NOT NULL,            -- m, km, cal, reps, s
    default_value   INT  NOT NULL
);

CREATE TABLE IF NOT EXISTS scales (
    id                  INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    exercise_id         INT REFERENCES exercises(id) ON DELETE CASCADE,
    description         TEXT NOT NULL,        -- Scaled, Beginner, …
    relative_intensity  NUMERIC NOT NULL      -- 0 ≤ x ≤ 1
);

CREATE TABLE IF NOT EXISTS tags (
    exercise_id INT REFERENCES exercises(id) ON DELETE CASCADE,
    tag         TEXT NOT NULL,
    PRIMARY KEY (exercise_id, tag)
);

CREATE TABLE IF NOT EXISTS exercise_attributes (
    exercise_id      INT PRIMARY KEY REFERENCES exercises(id) ON DELETE CASCADE,
    affected_zones   TEXT[],                  -- e.g. ['knee', 'lumbar']
    movement_pattern TEXT,                    -- e.g. 'push', 'pull', 'squat', 'hinge', 'core'
    primary_muscle   TEXT[],                  -- e.g. ['core', 'legs']
    created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS exercises_pattern_idx ON exercises (movement_pattern);
CREATE INDEX IF NOT EXISTS tags_tag_idx          ON tags (tag);


-- =============================================================================
-- exercise_catalog_view — enriched, active-only catalog consumed by the app
-- =============================================================================
CREATE OR REPLACE VIEW public.exercise_catalog_view AS
SELECT
    e.id            AS exercise_id,
    e.name,
    e.equipment,
    e.demo_url,
    e.active,
    e.category      AS tag,
    r.kg,
    r.lbs,
    r.sex,
    m.default_metric,
    m.default_value,
    ea.affected_zones,
    ea.movement_pattern,
    ea.primary_muscle,
    json_agg(
        json_build_object(
            'description', s.description,
            'relative_intensity', s.relative_intensity
        )
    ) FILTER (WHERE s.id IS NOT NULL) AS scales
FROM exercises e
    LEFT JOIN rx_weights          r  ON r.exercise_id  = e.id
    LEFT JOIN mono_metrics        m  ON m.exercise_id  = e.id
    LEFT JOIN exercise_attributes ea ON ea.exercise_id = e.id
    LEFT JOIN scales              s  ON s.exercise_id  = e.id
WHERE e.active = TRUE
GROUP BY
    e.id, e.name, e.equipment, e.demo_url, e.active, e.category,
    r.kg, r.lbs, r.sex,
    m.default_metric, m.default_value,
    ea.affected_zones, ea.movement_pattern, ea.primary_muscle;


-- =============================================================================
-- RLS for catalog tables: public read-only, no client writes.
-- Without RLS, PostgREST exposes these for full read AND write to anon /
-- authenticated. The app reads them through exercise_catalog_view (which runs
-- with owner privileges, so SELECT keeps working); direct reads are allowed by
-- the SELECT policy, and writes are denied both by RLS and by REVOKE.
-- =============================================================================
DO $$
DECLARE
    catalog_table text;
BEGIN
    FOREACH catalog_table IN ARRAY ARRAY[
        'exercises', 'exercise_attributes', 'tags', 'scales', 'rx_weights', 'mono_metrics'
    ]
    LOOP
        EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', catalog_table);

        EXECUTE format('DROP POLICY IF EXISTS "Public read access to catalog" ON public.%I;', catalog_table);
        EXECUTE format(
            'CREATE POLICY "Public read access to catalog" ON public.%I FOR SELECT TO anon, authenticated USING (true);',
            catalog_table
        );

        EXECUTE format('REVOKE INSERT, UPDATE, DELETE ON public.%I FROM anon, authenticated;', catalog_table);
    END LOOP;
END $$;
