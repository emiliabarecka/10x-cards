import { defineMiddleware } from "astro:middleware";
import { supabaseClient } from "../db/supabase.client";
import { AIError, AIErrorType } from "../lib/types";
import type { APIContext, MiddlewareNext } from "astro";

const handleError = (error: unknown): Response => {
  if (error instanceof AIError) {
    const statusCode =
      error.type === AIErrorType.Timeout ? 504 : error.type === AIErrorType.ConnectionError ? 502 : 500;

    return new Response(JSON.stringify({ error: error.type, message: error.message }), {
      status: statusCode,
      headers: { "Content-Type": "application/json" },
    });
  }

  return new Response(JSON.stringify({ error: "Internal server error", message: "An unexpected error occurred" }), {
    status: 500,
    headers: { "Content-Type": "application/json" },
  });
};

export const onRequest = defineMiddleware(async (context: APIContext, next: MiddlewareNext) => {
  try {
    context.locals.supabase = supabaseClient;
    return await next();
  } catch (error) {
    return handleError(error);
  }
});
