import { NextResponse } from "next/server";
import { z } from "zod";
import { getOrCreateSession } from "@/lib/auth/session";
import { GeminiApiError, generateStructuredJson } from "@/lib/ai/gemini-client";
import { normalizeAndValidateCandidateProfile } from "@/lib/ai/normalize-profile";
import { RUNTIME_PROMPTS } from "@/lib/ai/prompts";
import { RESUME_PROFILE_RESPONSE_JSON_SCHEMA } from "@/lib/ai/schemas";
import { ConfigMissingError } from "@/lib/env";
import { apiErrorResponse } from "@/lib/validation/api-response";
import { checkRateLimit } from "@/lib/validation/rate-limit";

const ExtractResumeRequestSchema = z.object({
  resumeText: z.string().min(30, "Resume text is too short.").max(60_000),
  consentAccepted: z.literal(true, {
    errorMap: () => ({ message: "Explicit consent is required before AI extraction." }),
  }),
});

const NormalizedProfileSchema = z.unknown().transform((val) =>
  normalizeAndValidateCandidateProfile(val),
);

type ExtractStage =
  | "session_persistence"
  | "rate_limit"
  | "request_validation"
  | "gemini_extraction"
  | "response_serialization";

function classifyExtractError(err: unknown): { category: string; httpStatus: number } {
  if (err instanceof ConfigMissingError || err instanceof GeminiApiError) {
    return { category: err.code, httpStatus: err.statusCode };
  }
  if (err instanceof z.ZodError) {
    return { category: "VALIDATION_ERROR", httpStatus: 400 };
  }
  if (err instanceof SyntaxError) {
    return { category: "INVALID_JSON_BODY", httpStatus: 400 };
  }
  if (err instanceof Error) {
    const name = err.name || "Error";
    if (name.startsWith("Mongo") || name.startsWith("Mongoose")) {
      return { category: `MONGODB_${name.toUpperCase()}`, httpStatus: 500 };
    }
    return { category: name, httpStatus: 500 };
  }
  return { category: "UNKNOWN_ERROR", httpStatus: 500 };
}

export async function POST(req: Request) {
  let stage: ExtractStage = "session_persistence";
  let mongoSessionPersisted = false;
  let geminiReturned = false;
  let validationPassed = false;

  try {
    const session = await getOrCreateSession();
    mongoSessionPersisted = true;

    stage = "rate_limit";
    const rate = checkRateLimit(`resume:${session.sessionId}`, 10, 60_000);
    if (!rate.allowed) {
      console.warn(
        "[resume/extract] rate limited",
        JSON.stringify({
          stage,
          errorCategory: "RATE_LIMITED",
          httpStatus: 429,
          geminiReturned,
          validationPassed,
          mongoSessionPersisted,
        }),
      );
      return NextResponse.json(
        { error: { code: "RATE_LIMITED", message: "Too many requests. Please wait a moment." } },
        { status: 429 },
      );
    }

    stage = "request_validation";
    let rawBody: unknown;
    try {
      rawBody = await req.json();
    } catch {
      throw new z.ZodError([
        {
          code: "custom",
          path: [],
          message: "Request body must be valid JSON.",
        },
      ]);
    }
    const body = ExtractResumeRequestSchema.parse(rawBody);

    stage = "gemini_extraction";
    const prompt = RUNTIME_PROMPTS.RESUME_PROFILE;

    const draft = await generateStructuredJson({
      systemInstruction: prompt.systemInstruction,
      userPrompt: `Extract a structured CandidateProfileDraft JSON from the following resume text:\n\n${body.resumeText}`,
      schema: NormalizedProfileSchema,
      responseJsonSchema: RESUME_PROFILE_RESPONSE_JSON_SCHEMA,
    });
    geminiReturned = true;
    validationPassed = true;

    stage = "response_serialization";
    return NextResponse.json({ draft, promptVersion: prompt.id });
  } catch (err) {
    if (err instanceof GeminiApiError && err.code === "AI_OUTPUT_VALIDATION_FAILED") {
      geminiReturned = true;
    }
    const { category, httpStatus } = classifyExtractError(err);
    console.error(
      "[resume/extract] extraction failed",
      JSON.stringify({
        stage,
        errorCategory: category,
        httpStatus,
        geminiReturned,
        validationPassed,
        mongoSessionPersisted,
      }),
    );
    return apiErrorResponse(err, "Could not extract profile from resume text.");
  }
}
