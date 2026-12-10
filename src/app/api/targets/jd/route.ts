import { NextResponse } from "next/server";
import { z } from "zod";
import { getOrCreateSession } from "@/lib/auth/session";
import { generateStructuredJson } from "@/lib/ai/gemini-client";
import { RUNTIME_PROMPTS } from "@/lib/ai/prompts";
import { TARGET_REQUIREMENTS_RESPONSE_JSON_SCHEMA } from "@/lib/ai/schemas";
import { normalizeAndValidateTargetRequirements } from "@/lib/ai/normalize-target";
import { apiErrorResponse } from "@/lib/validation/api-response";

const JdRequestSchema = z.object({
  title: z.string().trim().max(180).optional(),
  jobDescriptionText: z.string().min(40).max(40_000),
});

export async function POST(req: Request) {
  try {
    await getOrCreateSession();
    const body = JdRequestSchema.parse(await req.json());
    const prompt = RUNTIME_PROMPTS.JD_REQUIREMENTS;

    const normalizedSchema = z.unknown().transform((val) =>
      normalizeAndValidateTargetRequirements(val, {
        mode: "job_description",
        sourceBasis: "pasted_job_description",
        fallbackTitle: body.title,
        sources: [],
      }),
    );

    const targetRequirements = await generateStructuredJson({
      systemInstruction: prompt.systemInstruction,
      userPrompt: `Optional title: ${body.title ?? "Not specified"}\n\nJob Description:\n${body.jobDescriptionText}\n\nReturn TargetRequirements JSON with exact keys: targetTitle, targetSummary, mode ("job_description"), sourceBasis ("pasted_job_description"), requirements ([{ requirementId, name, category, importance: "required"|"preferred"|"unclear", description, evidenceExcerpt }]), optionalGeneralSuggestions, warnings.`,
      schema: normalizedSchema,
      responseJsonSchema: TARGET_REQUIREMENTS_RESPONSE_JSON_SCHEMA,
    });

    return NextResponse.json({
      targetRequirements,
      promptVersion: prompt.id,
    });
  } catch (err) {
    return apiErrorResponse(err);
  }
}
