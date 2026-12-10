import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { requireExistingSession } from "@/lib/auth/session";
import { connectToMongo } from "@/lib/db/connection";
import { SavedOpportunityModel } from "@/lib/db/models";
import { apiErrorResponse } from "@/lib/validation/api-response";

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
      return NextResponse.json({ error: { code: "NOT_FOUND", message: "Item not found." } }, { status: 404 });
    }

    await connectToMongo();
    await SavedOpportunityModel.deleteOne({
      _id: id,
      ownerSessionId: session.sessionId,
    });

    return NextResponse.json({ deleted: true });
  } catch (err) {
    return apiErrorResponse(err);
  }
}
