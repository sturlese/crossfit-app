export const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, x-client-info, content-type",
};

const JSON_HEADERS = { ...CORS_HEADERS, "Content-Type": "application/json" };

/** Response for a CORS preflight (`OPTIONS`) request. */
export const preflightResponse = (): Response =>
  new Response(null, { headers: CORS_HEADERS });

/** Serialises `data` as a JSON response with CORS headers. */
export const jsonResponse = (data: unknown, status = 200): Response =>
  new Response(JSON.stringify(data), { status, headers: JSON_HEADERS });

/** Standard `{ error }` response body with CORS headers. */
export const errorResponse = (message: string, status: number): Response =>
  jsonResponse({ error: message }, status);
