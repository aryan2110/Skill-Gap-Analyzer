import { NextResponse } from "next/server";
import { z } from "zod";
import { getOrCreateSession, requireExistingSession } from "@/lib/auth/session";
import { connectToMongo } from "@/lib/db/connection";
import { AnalysisReportModel, type TrainingCentreReportSnapshot } from "@/lib/db/models";
import {
  assertNoScoreFields,
  CandidateProfileDraftSchema,
  ComparisonReportSchema,
  CourseRecommendationResultSchema,
  PreferredTrainingLocationSchema,
  SearchResearchResultSchema,
  TargetRequirementsSchema,
} from "@/lib/ai/schemas";
import {
  getCuratedVerifiedCourses,
  getOccupationCatalogue,
  getTrainingCentreDirectory,
  normalizePreferredTrainingLocation,
} from "@/lib/catalogues";
import {
  discoverAuditedCentres,
  getFoundationManifest,
} from "@/lib/catalogues/foundation";
import { getServerEnv } from "@/lib/env";
import { apiErrorResponse, isDatabaseError } from "@/lib/validation/api-response";

const CreateReportSchema = z.object({
  candidateProfileId: z.string().min(1),
  profileRevision: z.number().int().positive(),
  occupationId: z.string().trim().max(80).nullable().optional(),
  profileSnapshot: z.preprocess((val) => {
    if (val && typeof val === "object" && !Array.isArray(val)) {
      const copy = { ...(val as Record<string, unknown>) };
      delete copy.id;
      delete copy.revision;
      delete copy.updatedAt;
      delete copy.sourceMode;
      return copy;
    }
    return val;
  }, CandidateProfileDraftSchema),
  preferredTrainingLocation: PreferredTrainingLocationSchema,
  targetRequirements: TargetRequirementsSchema,
  comparisonReport: ComparisonReportSchema,
  researchResult: SearchResearchResultSchema,
  recommendationResult: CourseRecommendationResultSchema,
});

export async function GET() {
  try {
    const session = await requireExistingSession();
    if (!session) {
      return NextResponse.json({ reports: [] });
    }
    await connectToMongo();
    const docs = await AnalysisReportModel.find({ ownerSessionId: session.sessionId })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    const reports = docs.map((doc) => {
      const target = doc.targetRequirements as {
        targetTitle?: string;
        mode?: "occupation" | "job_description";
      };
      return {
        id: doc._id.toString(),
        targetTitle: target?.targetTitle ?? "Untitled target",
        occupationId: doc.occupationId ?? null,
        qualificationId: doc.qualificationId ?? null,
        mode: target?.mode ?? "occupation",
        preferredTrainingLocation: doc.preferredTrainingLocation ?? null,
        createdAt: doc.createdAt,
      };
    });

    return NextResponse.json({ reports });
  } catch (err) {
    if (isDatabaseError(err)) {
      console.error(
        "[reports] list failed",
        JSON.stringify({ stage: "mongodb_read", errorCategory: "DATABASE_UNAVAILABLE", httpStatus: 503 }),
      );
      return NextResponse.json(
        {
          error: {
            code: "DATABASE_UNAVAILABLE",
            message: "Database temporarily unavailable — could not load saved reports.",
          },
        },
        { status: 503 },
      );
    }
    return apiErrorResponse(err);
  }
}

export async function POST(req: Request) {
  try {
    const session = await getOrCreateSession();
    const body = CreateReportSchema.parse(await req.json());
    assertNoScoreFields(body.comparisonReport);

    const dir = getTrainingCentreDirectory();
    const occCatalogue = getOccupationCatalogue();
    const curatedCourses = getCuratedVerifiedCourses();
    const foundationManifest = getFoundationManifest();
    const env = getServerEnv();
    const enrichedLocation = normalizePreferredTrainingLocation(
      {
        city: body.preferredTrainingLocation.city,
        stateOrUT: body.preferredTrainingLocation.stateOrUT,
      },
      dir.officialDistrictAggregateCounts2026.rows,
    );

    // Deterministic Phase 3 audited training centre snapshot (zero AI calls)
    const centreDiscovery = discoverAuditedCentres({
      city: body.preferredTrainingLocation.city,
      state: body.preferredTrainingLocation.stateOrUT,
      page: 1,
      pageSize: 10,
    });

    const trainingCentreSnapshot: TrainingCentreReportSnapshot | null = centreDiscovery.ok
      ? {
          matchStatus: centreDiscovery.location.matchStatus,
          matchedDistrictCanonical: centreDiscovery.location.matchedDistrictCanonical,
          canonicalState: centreDiscovery.location.canonicalState,
          totalListedCentres: centreDiscovery.pagination.totalItems,
          excludedConflictCount: centreDiscovery.excludedConflictCount,
          locationGuidance: centreDiscovery.location.locationGuidance,
          sourceFilename: centreDiscovery.provenance.sourceFilename,
          sourceSnapshotDate: centreDiscovery.provenance.sourceSnapshotDate,
          limitationsNote: centreDiscovery.provenance.limitationsNote,
          sampleCentres: centreDiscovery.centres.map((c) => ({
            tcId: c.tcId,
            centreName: c.normalizedValues.centreName,
            trainingPartner: c.normalizedValues.trainingPartner,
            district: c.normalizedValues.districtCanonical,
            state: c.normalizedValues.stateLookupCanonical,
            sourceRow: c.provenance.sourceRow,
            currentActiveStatus: "unconfirmed",
            currentBatchAvailability: "unconfirmed",
            courseAssociationStatus: "unavailable",
          })),
        }
      : null;

    const matchedOccupation =
      (body.occupationId
        ? occCatalogue.occupations.find((o) => o.occupationId === body.occupationId)
        : occCatalogue.occupations.find(
            (o) =>
              o.qualificationCode &&
              o.qualificationCode === body.targetRequirements.qualificationCode,
          )) ?? null;

    const occupationId = body.occupationId ?? matchedOccupation?.occupationId ?? null;
    const qualificationId =
      body.targetRequirements.qualificationCode ?? matchedOccupation?.qualificationCode ?? null;
    const occupationCatalogueVersion = `${occCatalogue.schemaVersion}@${occCatalogue.importedAt}`;
    const courseCatalogueVersion = `${curatedCourses.schemaVersion}@${curatedCourses.generatedAt}`;
    const foundationCatalogueVersion = `${foundationManifest.schemaVersion}@${foundationManifest.auditReferenceDate}`;
    const aiModelId = env.GEMINI_MODEL;

    await connectToMongo();
    const created = await AnalysisReportModel.create({
      ownerSessionId: session.sessionId,
      candidateProfileId: body.candidateProfileId,
      profileRevision: body.profileRevision,
      profileSnapshot: body.profileSnapshot,
      occupationId,
      qualificationId,
      occupationCatalogueVersion,
      courseCatalogueVersion,
      foundationCatalogueVersion,
      aiModelId,
      preferredTrainingLocation: enrichedLocation,
      trainingCentreSnapshot,
      targetRequirements: body.targetRequirements,
      comparisonReport: body.comparisonReport,
      researchResult: body.researchResult,
      recommendationResult: body.recommendationResult,
      queriesUsed: body.researchResult.queriesExecuted,
      promptVersions: {
        skillComparison: "skill-comparison.v2",
        sourceFactExtraction: "catalogue-deterministic-filter.v2",
        courseRecommendations: "course-recommendations.v3",
      },
      expiresAt: session.expiresAt,
    });

    return NextResponse.json(
      {
        report: {
          id: created._id.toString(),
          occupationId: created.occupationId ?? occupationId,
          qualificationId: created.qualificationId ?? qualificationId,
          occupationCatalogueVersion:
            created.occupationCatalogueVersion ?? occupationCatalogueVersion,
          courseCatalogueVersion: created.courseCatalogueVersion ?? courseCatalogueVersion,
          foundationCatalogueVersion:
            created.foundationCatalogueVersion ?? foundationCatalogueVersion,
          aiModelId: created.aiModelId ?? aiModelId,
          preferredTrainingLocation: created.preferredTrainingLocation ?? enrichedLocation,
          trainingCentreSnapshot: created.trainingCentreSnapshot ?? trainingCentreSnapshot,
          createdAt: created.createdAt,
        },
      },
      { status: 201 },
    );
  } catch (err) {
    if (isDatabaseError(err)) {
      console.error(
        "[reports] persistence failed",
        JSON.stringify({
          stage: "mongodb_write",
          errorCategory: "DATABASE_UNAVAILABLE",
          httpStatus: 503,
        }),
      );
      return NextResponse.json(
        {
          error: {
            code: "DATABASE_UNAVAILABLE",
            message:
              "Database temporarily unavailable — your report could not be saved. Your skill comparison results are still visible; please try saving again shortly.",
          },
        },
        { status: 503 },
      );
    }
    return apiErrorResponse(err);
  }
}
