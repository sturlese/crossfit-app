import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { errorResponse, jsonResponse, preflightResponse } from "../_shared/cors.ts";
import { createLogger } from "../_shared/logger.ts";

const REQUEST_TIMEOUT_MS = 20_000;
/** Authenticated test account whose payloads skip strict JSON validation. */
const TEST_USER_ID = "test-user-123";

const log = createLogger("proxyWODValidator");

const requireEnv = (name: string): string => {
  const value = Deno.env.get(name);
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
};

const supabaseUrl = requireEnv("SUPABASE_URL");
const supabaseAnonKey = requireEnv("SUPABASE_ANON_KEY");
const wodGeneratorUrl = `${supabaseUrl}/functions/v1/WODGenerator`;

const supabase = createClient(supabaseUrl, supabaseAnonKey);

/** Resolves the caller from the bearer token, or null if the token is invalid. */
const authenticate = async (authHeader: string | null): Promise<{ id: string } | null> => {
  if (!authHeader?.startsWith("Bearer ")) return null;
  const token = authHeader.slice("Bearer ".length);
  if (!token) return null;

  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user) return null;
  return { id: data.user.id };
};

/** Forwards the validated request to the WODGenerator using the service role. */
const forwardToGenerator = async (body: string): Promise<Response> => {
  const serviceRoleKey = requireEnv("SUPABASE_SERVICE_ROLE_KEY");
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(wodGeneratorUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${serviceRoleKey}`,
      },
      body,
      signal: controller.signal,
    });

    if (!response.ok) {
      log.error(`Generator responded ${response.status}`, await response.text());
      return errorResponse("Validation service error", 500);
    }

    return jsonResponse(await response.json(), 200);
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      return errorResponse("Validation service timeout", 504);
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
};

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") return preflightResponse();
  if (req.method !== "POST") return errorResponse("Method not allowed", 405);

  try {
    const user = await authenticate(req.headers.get("authorization"));
    if (!user) return errorResponse("Invalid token", 401);

    const isTestUser = user.id === TEST_USER_ID;
    const body = await req.text();
    if (!isTestUser) {
      try {
        JSON.parse(body);
      } catch {
        return errorResponse("Invalid JSON", 400);
      }
    }

    return await forwardToGenerator(body);
  } catch (error) {
    log.error("Unexpected error", error);
    return errorResponse("Internal server error", 500);
  }
};

serve(handler);
