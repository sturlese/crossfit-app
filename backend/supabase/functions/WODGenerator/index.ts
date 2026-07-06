import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { GoogleGenerativeAI } from "npm:@google/generative-ai";
import { errorResponse, jsonResponse, preflightResponse } from "../_shared/cors.ts";
import { createLogger } from "../_shared/logger.ts";
import { buildV1Prompt, buildV2Prompt, extractJson, normalizeLanguage } from "./prompts.ts";

const REQUEST_TIMEOUT_MS = 20_000;
const GEMINI_MODEL = "gemini-2.5-flash-lite";

const log = createLogger("WODGenerator");

const requireEnv = (name: string): string => {
  const value = Deno.env.get(name);
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
};

const geminiApiKey = requireEnv("GEMINI_API_KEY");
const serviceRoleKey = requireEnv("SUPABASE_SERVICE_ROLE_KEY");
const model = new GoogleGenerativeAI(geminiApiKey).getGenerativeModel({ model: GEMINI_MODEL });

/** Constant-time string comparison to avoid leaking the secret via timing. */
const secureEquals = (a: string, b: string): boolean => {
  const enc = new TextEncoder();
  const bufA = enc.encode(a);
  const bufB = enc.encode(b);
  if (bufA.length !== bufB.length) return false;
  let diff = 0;
  for (let i = 0; i < bufA.length; i++) diff |= bufA[i] ^ bufB[i];
  return diff === 0;
};

/**
 * WODGenerator is internal-only: it must be reachable exclusively through
 * proxyWODValidator, which authenticates the end user and then forwards the
 * request signed with the service-role key. We therefore require the bearer
 * token to be exactly that key — a length check let anyone with the public
 * anon key (or any ≥10-char string) hit Gemini directly and burn quota.
 */
const isValidToken = (authHeader: string | null): boolean => {
  if (!authHeader?.startsWith("Bearer ")) return false;
  const token = authHeader.slice("Bearer ".length);
  return secureEquals(token, serviceRoleKey);
};

serve(async (req) => {
  if (req.method === "OPTIONS") return preflightResponse();
  if (req.method !== "POST") return errorResponse("Method not allowed", 405);

  if (!isValidToken(req.headers.get("authorization"))) {
    return errorResponse("Invalid or missing authorization token", 401);
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    let requestData: { wod?: unknown; language?: unknown; version?: unknown };
    try {
      requestData = await req.json();
    } catch {
      return errorResponse("Invalid JSON in request body", 400);
    }

    const inputWod = requestData?.wod;
    if (!inputWod) return errorResponse("No WOD provided in request", 400);

    const language = normalizeLanguage(requestData?.language);
    const version = requestData?.version === "v2" ? "v2" : "v1";
    const prompt = version === "v2" ? buildV2Prompt(inputWod, language) : buildV1Prompt(inputWod);

    const result = await model.generateContent(prompt, { signal: controller.signal });
    const text = result.response.candidates?.[0]?.content?.parts?.[0]?.text ?? "";

    let responseData: { wod?: unknown };
    try {
      responseData = JSON.parse(extractJson(text));
    } catch {
      log.error("Failed to parse model response", text);
      return errorResponse("Invalid response format from AI model", 500);
    }

    const payload = version === "v2" ? responseData : responseData.wod ?? responseData;
    return jsonResponse(payload, 200);
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      return errorResponse("Request timed out", 504);
    }
    log.error("Unhandled error", error);
    return errorResponse("Internal server error", 500);
  } finally {
    clearTimeout(timeoutId);
  }
});
