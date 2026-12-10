import { NextResponse } from "next/server";
import { z } from "zod";
import { getOrCreateSession, requireExistingSession } from "@/lib/auth/session";
import { connectToMongo } from "@/lib/db/connection";
import { CandidateProfileModel } from "@/lib/db/models";
import { CandidateProfileSaveInputSchema, ProfileSourceModeSchema } from "@/lib/ai/schemas";
import { apiErrorResponse, isDatabaseError } from "@/lib/validation/api-response";

const PutProfileBodySchema = z.object({
  profile: CandidateProfileSaveInputSchema,
  sourceMode: ProfileSourceModeSchema.default("manual"),
});

export async function GET() {
  try {
    const session = await requireExistingSession();
    if (!session) {
      return NextResponse.json({ profile: null });
    }
    await connectToMongo();
    const doc = await CandidateProfileModel.findOne({ ownerSessionId: session.sessionId }).lean();
    if (!doc) {
      return NextResponse.json({ profile: null });
    }
    return NextResponse.json({
      profile: {
        id: doc._id.toString(),
        revision: doc.revision,
        schemaVersion: doc.schemaVersion,
        profileSummary: doc.profileSummary,
        skills: doc.skills,
        education: doc.education,
        experience: doc.experience,
        projects: doc.projects,
        certifications: doc.certifications,
        completedCourses: doc.completedCourses,
        relevantCoursework: doc.relevantCoursework ?? [],
        languages: doc.languages ?? [],
        additionalInfo: doc.additionalInfo ?? [],
        extractionWarnings: doc.extractionWarnings,
        extractionMeta: doc.extractionMeta ?? null,
        updatedAt: doc.updatedAt,
      },
    });
  } catch (err) {
    if (isDatabaseError(err)) {
      console.error(
        "[profile] get failed",
        JSON.stringify({ stage: "mongodb_read", errorCategory: "DATABASE_UNAVAILABLE", httpStatus: 503 }),
      );
      return NextResponse.json(
        {
          error: {
            code: "DATABASE_UNAVAILABLE",
            message: "Database temporarily unavailable — could not load your profile.",
          },
        },
        { status: 503 },
      );
    }
    return apiErrorResponse(err);
  }
}

export async function PUT(req: Request) {
  try {
    const session = await getOrCreateSession();
    const body = PutProfileBodySchema.parse(await req.json());
    await connectToMongo();

    const existing = await CandidateProfileModel.findOne({ ownerSessionId: session.sessionId });
    const nextRevision = existing ? existing.revision + 1 : 1;

    const updated = await CandidateProfileModel.findOneAndUpdate(
      { ownerSessionId: session.sessionId },
      {
        $set: {
          ...body.profile,
          revision: nextRevision,
          expiresAt: session.expiresAt,
          extractionMeta: {
            provider: body.sourceMode === "manual" ? "manual" : "gemini",
            model:
              body.sourceMode === "manual"
                ? "manual"
                : process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
            promptVersion: body.sourceMode === "manual" ? "manual" : "resume-profile.v2",
            sourceMode: body.sourceMode,
            userConfirmedAt: new Date().toISOString(),
          },
        },
      },
      { upsert: true, new: true },
    ).lean();

    return NextResponse.json({
      profile: {
        id: updated._id.toString(),
        revision: updated.revision,
        schemaVersion: updated.schemaVersion,
        profileSummary: updated.profileSummary,
        skills: updated.skills,
        education: updated.education,
        experience: updated.experience,
        projects: updated.projects,
        certifications: updated.certifications,
        completedCourses: updated.completedCourses,
        relevantCoursework: updated.relevantCoursework ?? [],
        languages: updated.languages ?? [],
        additionalInfo: updated.additionalInfo ?? [],
        extractionWarnings: updated.extractionWarnings,
        extractionMeta: updated.extractionMeta ?? null,
        updatedAt: updated.updatedAt,
      },
    });
  } catch (err) {
    if (isDatabaseError(err)) {
      console.error(
        "[profile] save failed",
        JSON.stringify({ stage: "mongodb_write", errorCategory: "DATABASE_UNAVAILABLE", httpStatus: 503 }),
      );
      return NextResponse.json(
        {
          error: {
            code: "DATABASE_UNAVAILABLE",
            message: "Database temporarily unavailable — could not save your profile.",
          },
        },
        { status: 503 },
      );
    }
    return apiErrorResponse(err);
  }
}

export async function DELETE() {
  try {
    const session = await requireExistingSession();
    if (session) {
      await connectToMongo();
      await CandidateProfileModel.deleteOne({ ownerSessionId: session.sessionId });
    }
    return NextResponse.json({ deleted: true });
  } catch (err) {
    return apiErrorResponse(err);
  }
}
