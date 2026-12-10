import { NextResponse } from "next/server";
import { z } from "zod";
import { getOrCreateSession, requireExistingSession } from "@/lib/auth/session";
import { connectToMongo } from "@/lib/db/connection";
import { SavedOpportunityModel } from "@/lib/db/models";
import { apiErrorResponse } from "@/lib/validation/api-response";

const SaveOpportunitySchema = z.object({
  reportId: z.string().min(1),
  sourceRecordId: z.string().min(1),
  title: z.string().min(1).max(240),
  officialIdentifier: z.string().max(120).nullable().default(null),
  recommendationType: z.string().min(1).max(80),
  sourceUrl: z.string().url().nullable().default(null),
  sourceDomain: z.string().max(160).nullable().default(null),
  retrievedAt: z.string().min(1),
});

export async function GET() {
  try {
    const session = await requireExistingSession();
    if (!session) {
      return NextResponse.json({ items: [] });
    }
    await connectToMongo();
    const docs = await SavedOpportunityModel.find({ ownerSessionId: session.sessionId })
      .sort({ savedAt: -1 })
      .limit(50)
      .lean();

    return NextResponse.json({
      items: docs.map((d) => ({
        id: d._id.toString(),
        reportId: d.reportId,
        sourceRecordId: d.sourceRecordId,
        title: d.title,
        officialIdentifier: d.officialIdentifier,
        recommendationType: d.recommendationType,
        sourceUrl: d.sourceUrl,
        sourceDomain: d.sourceDomain,
        retrievedAt: d.retrievedAt,
        savedAt: d.savedAt,
      })),
    });
  } catch (err) {
    return apiErrorResponse(err);
  }
}

export async function POST(req: Request) {
  try {
    const session = await getOrCreateSession();
    const body = SaveOpportunitySchema.parse(await req.json());
    await connectToMongo();

    const created = await SavedOpportunityModel.create({
      ownerSessionId: session.sessionId,
      ...body,
      savedAt: new Date(),
      expiresAt: session.expiresAt,
    });

    return NextResponse.json({ id: created._id.toString() }, { status: 201 });
  } catch (err) {
    return apiErrorResponse(err);
  }
}
