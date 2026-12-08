import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { ConfigMissingError } from "@/lib/env";
import { GeminiApiError } from "@/lib/ai/gemini-client";

function sanitizeErrorMessage(raw: string, fallback: string): string {
  const cleaned = raw
    .replace(/mongodb(?:\+srv)?:\/\/[^\s"'`]+/gi, "[redacted-db-uri]")
    .replace(/\b(?:AIza[0-9A-Za-z\-_]{20,}|sk-[0-9A-Za-z\-_]{16,})\b/g, "[redacted-key]")
    .trim();
  return cleaned || fallback;
}

export function isDatabaseError(err: unknown): boolean {
  if (!(err instanceof Error)) return false;
  const name = err.name || "";
  return name.startsWith("Mongo") || name.startsWith("Mongoose");
}

export function apiErrorResponse(err: unknown, fallbackMessage = "Internal server error") {
  if (err instanceof ConfigMissingError || err instanceof GeminiApiError) {
    const headers: Record<string, string> = {};
    if (err instanceof GeminiApiError && err.retryAfterSeconds && err.retryAfterSeconds > 0) {
      headers["Retry-After"] = String(Math.ceil(err.retryAfterSeconds));
    }
    return NextResponse.json(
      { error: { code: err.code, message: err.message } },
      { status: err.statusCode, headers },
    );
  }

  if (err instanceof ZodError) {
    return NextResponse.json(
      {
        error: {
          code: "VALIDATION_ERROR",
          message: "Request validation failed.",
          issues: err.issues.map((i) => ({ path: i.path.join("."), message: i.message })),
        },
      },
      { status: 400 },
    );
  }

  if (err instanceof Error) {
    return NextResponse.json(
      {
        error: {
          code: "REQUEST_FAILED",
          message: sanitizeErrorMessage(err.message || fallbackMessage, fallbackMessage),
        },
      },
      { status: 500 },
    );
  }

  return NextResponse.json(
    { error: { code: "INTERNAL_ERROR", message: fallbackMessage } },
    { status: 500 },
  );
}
