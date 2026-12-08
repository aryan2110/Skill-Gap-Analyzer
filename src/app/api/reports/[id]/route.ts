import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { z } from "zod";
import { requireExistingSession } from "@/lib/auth/session";
import { connectToMongo } from "@/lib/db/connection";
import { AnalysisReportModel } from "@/lib/db/models";
import {
  CourseRecommendationResultSchema,
  SearchResearchResultSchema,
} from "@/lib/ai/schemas";
import { apiErrorResponse, isDatabaseError } from "@/lib/validation/api-response";

const PatchReportResearchSchema = z.object({
  researchResult: SearchResearchResultSchema,
  recommendationResult: CourseRecommendationResultSchema,
});

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const session = await requireExistingSession();
    if (!session) {
      return NextResponse.json({ error: { code: "UNAUTHORIZED", message: "No active session." } }, { status: 401 });
    }
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: { code: "NOT_FOUND", message: "Report not found." } }, { status: 404 });
    }

    await connectToMongo();
    const doc = await AnalysisReportModel.findOne({
      _id: id,
      ownerSessionId: session.sessionId,
    }).lean();

    if (!doc) {
      return NextResponse.json({ error: { code: "NOT_FOUND", message: "Report not found." } }, { status: 404 });
    }

    // Backwards-compatible retrieval: older reports without trainingCentreSnapshot
    // or foundationCatalogueVersion load cleanly with null defaults.
    return NextResponse.json({
      report: {
        id: doc._id.toString(),
        profileRevision: doc.profileRevision,
        profileSnapshot: doc.profileSnapshot ?? null,
        occupationId: doc.occupationId ?? null,
        qualificationId: doc.qualificationId ?? null,
        occupationCatalogueVersion: doc.occupationCatalogueVersion ?? null,
        courseCatalogueVersion: doc.courseCatalogueVersion ?? null,
        foundationCatalogueVersion: doc.foundationCatalogueVersion ?? null,
        aiModelId: doc.aiModelId ?? null,
        promptVersions: doc.promptVersions ?? {},
        preferredTrainingLocation: doc.preferredTrainingLocation ?? null,
        trainingCentreSnapshot: doc.trainingCentreSnapshot ?? null,
        targetRequirements: doc.targetRequirements,
        comparisonReport: doc.comparisonReport,
        researchResult: doc.researchResult,
        recommendationResult: doc.recommendationResult,
        createdAt: doc.createdAt,
      },
    });
  } catch (err) {
    if (isDatabaseError(err)) {
      console.error(
        "[reports/id] get failed",
        JSON.stringify({ stage: "mongodb_read", errorCategory: "DATABASE_UNAVAILABLE", httpStatus: 503 }),
      );
      return NextResponse.json(
        {
          error: {
            code: "DATABASE_UNAVAILABLE",
            message: "Database temporarily unavailable — could not load this report.",
          },
        },
        { status: 503 },
      );
    }
    return apiErrorResponse(err);
  }
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const session = await requireExistingSession();
    if (!session) {
      return NextResponse.json(
        { error: { code: "UNAUTHORIZED", message: "No active session." } },
        { status: 401 },
      );
    }
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: { code: "NOT_FOUND", message: "Report not found." } },
        { status: 404 },
      );
    }

    const body = PatchReportResearchSchema.parse(await req.json());

    await connectToMongo();
    const updated = await AnalysisReportModel.findOneAndUpdate(
      { _id: id, ownerSessionId: session.sessionId },
      {
        $set: {
          researchResult: body.researchResult,
          recommendationResult: body.recommendationResult,
          queriesUsed: body.researchResult.queriesExecuted,
        },
      },
      { new: true },
    ).lean();

    if (!updated) {
      return NextResponse.json(
        { error: { code: "NOT_FOUND", message: "Report not found." } },
        { status: 404 },
      );
    }

    return NextResponse.json({
      report: {
        id: updated._id.toString(),
        researchResult: updated.researchResult,
        recommendationResult: updated.recommendationResult,
        updatedAt: updated.updatedAt,
      },
    });
  } catch (err) {
    if (isDatabaseError(err)) {
      console.error(
        "[reports/id] patch failed",
        JSON.stringify({ stage: "mongodb_write", errorCategory: "DATABASE_UNAVAILABLE", httpStatus: 503 }),
      );
      return NextResponse.json(
        {
          error: {
            code: "DATABASE_UNAVAILABLE",
            message: "Database temporarily unavailable — could not update this report.",
          },
        },
        { status: 503 },
      );
    }
    return apiErrorResponse(err);
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const session = await requireExistingSession();
    if (!session) {
      return NextResponse.json({ error: { code: "UNAUTHORIZED", message: "No active session." } }, { status: 401 });
    }
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: { code: "NOT_FOUND", message: "Report not found." } }, { status: 404 });
    }

    await connectToMongo();
    const res = await AnalysisReportModel.deleteOne({
      _id: id,
      ownerSessionId: session.sessionId,
    });

    if (res.deletedCount === 0) {
      return NextResponse.json({ error: { code: "NOT_FOUND", message: "Report not found." } }, { status: 404 });
    }

    return NextResponse.json({ deleted: true });
  } catch (err) {
    if (isDatabaseError(err)) {
      return NextResponse.json(
        {
          error: {
            code: "DATABASE_UNAVAILABLE",
            message: "Database temporarily unavailable — could not delete this report.",
          },
        },
        { status: 503 },
      );
    }
    return apiErrorResponse(err);
  }
}
