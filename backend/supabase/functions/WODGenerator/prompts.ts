export const SUPPORTED_LANGUAGES = ["EN", "ES", "PT", "FR", "IT"] as const;
export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];

export const DEFAULT_LANGUAGE: SupportedLanguage = "EN";

/** Coerces an arbitrary language code to a supported one, falling back to English. */
export const normalizeLanguage = (language: unknown): SupportedLanguage => {
  const upper = typeof language === "string" ? language.toUpperCase() : "";
  return (SUPPORTED_LANGUAGES as readonly string[]).includes(upper)
    ? (upper as SupportedLanguage)
    : DEFAULT_LANGUAGE;
};

const ADJUSTMENT_RULES = `CONSTRAINTS FOR ADJUSTING THE WOD
1. All "reps" must be positive integers >= 1, balanced across the workout for fatigue, muscular overlap, and pacing.
2. If "wodType" is "AMRAP" or "EMOM":
   - Set a challenging but doable "timeCap".
   - For EMOM, "timeCap" MUST be a clean multiple of the number of distinct exercises.
3. If "wodType" is "For Time":
   - Set a challenging but doable "rounds" (integer >= 4).
4. Do NOT change, remove, or reorder any keys.
5. Do NOT modify fields other than "reps", "timeCap", and "rounds".
6. Output MUST be a clean, valid JSON. No explanations, notes, or comments.
7. If the number of "reps" is undefined, leave it undefined.
8. If the "timeCap" is undefined, leave it undefined.
9. If the number of "rounds" is undefined, leave it undefined.`;

const COACH_INTRO =
  "You are a highly experienced CrossFit coach specialized in programming intense and effective workouts.";

const GOAL =
  "GOAL\nPush the athlete hard. Assume this is for a fit, recreational athlete capable of RX movements. The goal is to make the workout demanding, near competition intensity, but still realistically completable with excellent pacing and movement quality.";

/** v1 prompt: adjusts reps/timeCap/rounds only and returns the WOD. */
export const buildV1Prompt = (inputWod: unknown): string => `
${COACH_INTRO}

TASK
You will receive a Cross-Training workout in JSON format. Your job is to review and ADJUST:
- The "reps" field of every exercise.
- The "timeCap" field if the "wodType" is "AMRAP" or "EMOM".
- The "rounds" field if the "wodType" is "For Time".

${GOAL}

${ADJUSTMENT_RULES}

Input workout:

${JSON.stringify(inputWod, null, 2)}`;

/** v2 prompt: adjusts the WOD and additionally builds a localised 10-minute warmup. */
export const buildV2Prompt = (inputWod: unknown, language: SupportedLanguage): string => `
${COACH_INTRO}

TASK
You will receive a Cross-Training workout in JSON format. Your job is to:

Review and ADJUST the workout (WOD):
- Adjust the "reps" field of every exercise.
- Adjust the "timeCap" field if "wodType" is "AMRAP" or "EMOM".
- Adjust the "rounds" field if "wodType" is "For Time".

Create a 10-minute warm-up that is mobility-focused and matched to the WOD.

${GOAL}

${ADJUSTMENT_RULES}

ADDITIONAL INPUT
The json input includes a field "language" whose value is one of:
"EN" (US English) · "ES" (Spanish-Spain) · "PT" (Portuguese-Brazil) · "FR" (French) · "IT" (Italian).

REQUIREMENTS FOR THE WARM-UP (10 minutes total)
- 3 minutes general (light cardio + global mobility).
- 7 minutes specific (mobility/activation for the WOD movements). The specific section must be strongly based on the exact movements and movement patterns of the WOD exercises.
- 8-9 total steps. Each step object must contain:
	- "name": string keep in English
	- "reps": string OR "duration": string (seconds) - never both, obligatory just one. Formatting of "reps" / "duration" values:
		- If using "reps": format as "<number> reps" (keep the word "reps" in English).
		- If using "duration": format as "<number> <translated-seconds>", where <translated-seconds> is "seconds" but in the language of the field "language" field:
			- EN: seconds
			- ES: segundos
			- PT: segundos
			- FR: secondes
			- IT: secondi

	- "type": "general" | "specific"
	- "description": 10-15-word coaching cue suitable for a mobile app
- Language rule: every value in the warm-up except "name" must be written in the language specified by the "language" field. Don't forget this for any field, specifically "description":
  - If "language" field is "EN" write in US English.
  - If "language" field is "ES" write in US Spanish-Spain.
  - If "language" field is "PT" write in Portuguese-Brazil.
  - If "language" field is "FR" write in French.
  - If "language" field is "IT" write in Italian.

- Allowed equipment: only what appears in the WOD exercises plus resistance bands.
- Ensure the summed durations/reps reasonably equal 3 min general + 7 min specific.
- Each warm-up step must reference a well-known, concrete movement (e.g., "Band Pull-Apart", "Scapular Push-up", "Good Morning").
- Avoid abstract or vague names like "Dynamic Arm Stretch" or "Upper-Body Mobilization". Use recognisable CrossFit / functional-fitness terminology only.

OUTPUT FORMAT (STRICT) - return exactly one JSON object:
{
"wod": { …adjusted WOD here… },
"warmup": [
{ "name": "...", "duration": 60, "type": "general", "description": "..." },
{ "name": "...", "reps": 6, "type": "specific", "description": "..." }
]
}

Return only this JSON - no explanations, notes, or comments.
Do not include the "language" field in the returned json.

The input workout and language are:

${JSON.stringify({ ...(inputWod as Record<string, unknown>), language }, null, 2)}`;

/** Strips Markdown code fences the model may wrap around its JSON output. */
export const extractJson = (text: string): string =>
  text
    .trim()
    .replace(/^```json\s*/, "")
    .replace(/```$/, "")
    .trim();
