import { NextResponse } from "next/server";
import { z } from "zod";
import { getOrCreateSession } from "@/lib/auth/session";
import { generateStructuredJson } from "@/lib/ai/gemini-client";
import { RUNTIME_PROMPTS } from "@/lib/ai/prompts";
import { normalizeAndValidateTargetRequirements } from "@/lib/ai/normalize-target";
import {
  OccupationCandidateOptionSchema,
  SourceRefSchema,
  TARGET_REQUIREMENTS_RESPONSE_JSON_SCHEMA,
} from "@/lib/ai/schemas";
import { apiErrorResponse } from "@/lib/validation/api-response";

const OccupationReqBodySchema = z.object({
  option: OccupationCandidateOptionSchema,
  sources: z.array(SourceRefSchema).default([]),
});

export async function POST(req: Request) {
  try {
    await getOrCreateSession();
    const body = OccupationReqBodySchema.parse(await req.json());
    const prompt = RUNTIME_PROMPTS.OCCUPATION_REQUIREMENTS;

    const normalizedSchema = z.unknown().transform((val) =>
      normalizeAndValidateTargetRequirements(val, {
        mode: "occupation",
        sourceBasis: body.option.sourceBasis,
        fallbackTitle: body.option.title,
        sources: body.sources,
      }),
    );

    const targetRequirements = await generateStructuredJson({
      systemInstruction: prompt.systemInstruction,
      userPrompt: `Normalize this selected occupation into TargetRequirements JSON (mode: "occupation") with exact keys: targetTitle, targetSummary, mode, sourceBasis, qualificationCode, nsqfLevel, awardingBody, requirements ([{ requirementId, name, category, importance, description, evidenceExcerpt, sourceRefIds }]), optionalGeneralSuggestions, warnings.\n\nSelected option:\n${JSON.stringify(body.option)}\n\nAvailable sources:\n${JSON.stringify(body.sources)}`,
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
