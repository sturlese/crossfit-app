import { assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { CORS_HEADERS, errorResponse, jsonResponse, preflightResponse } from "./cors.ts";

Deno.test("preflightResponse returns 200 with CORS headers and no body", async () => {
  const res = preflightResponse();
  assertEquals(res.status, 200);
  assertEquals(res.headers.get("Access-Control-Allow-Origin"), "*");
  assertEquals(await res.text(), "");
});

Deno.test("jsonResponse serialises the body and sets JSON + CORS headers", async () => {
  const res = jsonResponse({ ok: true }, 201);
  assertEquals(res.status, 201);
  assertEquals(res.headers.get("Content-Type"), "application/json");
  assertEquals(res.headers.get("Access-Control-Allow-Headers"), CORS_HEADERS["Access-Control-Allow-Headers"]);
  assertEquals(await res.json(), { ok: true });
});

Deno.test("errorResponse wraps the message under an error key", async () => {
  const res = errorResponse("nope", 401);
  assertEquals(res.status, 401);
  assertEquals(await res.json(), { error: "nope" });
});
