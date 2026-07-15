import { assertEquals, assertStringIncludes } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import {
  buildV1Prompt,
  buildV2Prompt,
  DEFAULT_LANGUAGE,
  extractJson,
  normalizeLanguage,
} from "./prompts.ts";

Deno.test("normalizeLanguage accepts supported codes case-insensitively", () => {
  assertEquals(normalizeLanguage("es"), "ES");
  assertEquals(normalizeLanguage("FR"), "FR");
});

Deno.test("normalizeLanguage falls back to English for unknown input", () => {
  assertEquals(normalizeLanguage("de"), DEFAULT_LANGUAGE);
  assertEquals(normalizeLanguage(undefined), DEFAULT_LANGUAGE);
  assertEquals(normalizeLanguage(42), DEFAULT_LANGUAGE);
});

Deno.test("extractJson strips markdown code fences", () => {
  assertEquals(extractJson('```json\n{"a":1}\n```'), '{"a":1}');
  assertEquals(extractJson('  {"a":1}  '), '{"a":1}');
});

Deno.test("extractJson strips unlabelled and differently-cased fences", () => {
  // Bare ``` fence (no language label) — a very common LLM output.
  assertEquals(extractJson('```\n{"a":1}\n```'), '{"a":1}');
  // Uppercase / mixed-case label.
  assertEquals(extractJson('```JSON\n{"a":1}\n```'), '{"a":1}');
  // Ensure the parsed result round-trips through JSON.parse without throwing.
  assertEquals(JSON.parse(extractJson('```\n{"a":1}\n```')), { a: 1 });
});

Deno.test("buildV1Prompt embeds the input workout as JSON", () => {
  const prompt = buildV1Prompt({ wodType: "AMRAP" });
  assertStringIncludes(prompt, '"wodType": "AMRAP"');
  assertStringIncludes(prompt, "CONSTRAINTS FOR ADJUSTING THE WOD");
});

Deno.test("buildV2Prompt includes the warmup section and language", () => {
  const prompt = buildV2Prompt({ wodType: "For Time" }, "ES");
  assertStringIncludes(prompt, "REQUIREMENTS FOR THE WARM-UP");
  assertStringIncludes(prompt, '"language": "ES"');
});
