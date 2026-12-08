import { NextResponse } from "next/server";
import {
  deleteSessionAndAllData,
  getOrCreateSession,
  requireExistingSession,
} from "@/lib/auth/session";
import { apiErrorResponse } from "@/lib/validation/api-response";

export async function GET() {
  try {
    const session = await requireExistingSession();
    return NextResponse.json({ active: Boolean(session), expiresAt: session?.expiresAt ?? null });
  } catch (err) {
    return apiErrorResponse(err);
  }
}

export async function POST() {
  try {
    const session = await getOrCreateSession();
    return NextResponse.json({ active: true, expiresAt: session.expiresAt });
  } catch (err) {
    return apiErrorResponse(err);
  }
}

export async function DELETE() {
  try {
    const session = await requireExistingSession();
    if (session) {
      await deleteSessionAndAllData(session.sessionId);
    }
    return NextResponse.json({ deleted: true });
  } catch (err) {
    return apiErrorResponse(err);
  }
}
