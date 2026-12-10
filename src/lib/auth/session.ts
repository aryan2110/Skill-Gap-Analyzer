import crypto from "node:crypto";
import { cookies } from "next/headers";
import { getServerEnv, getSessionPepper } from "@/lib/env";
import { connectToMongo } from "@/lib/db/connection";
import {
  AnalysisReportModel,
  CandidateProfileModel,
  SavedOpportunityModel,
  SessionModel,
} from "@/lib/db/models";

export const SESSION_COOKIE_NAME = "sga_session";
export const SESSION_TTL_DAYS = 30;

export function hashSessionToken(rawToken: string): string {
  const pepper = getSessionPepper();
  return crypto.createHmac("sha256", pepper).update(rawToken).digest("hex");
}

export function generateOpaqueToken(): string {
  return crypto.randomBytes(32).toString("base64url");
}

export function computeSessionExpiry(from = new Date()): Date {
  return new Date(from.getTime() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000);
}

export async function setSessionCookie(rawToken: string, expiresAt: Date): Promise<void> {
  const cookieStore = await cookies();
  const env = getServerEnv();
  cookieStore.set(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export interface ActiveSession {
  sessionId: string;
  expiresAt: Date;
}

export async function getOrCreateSession(): Promise<ActiveSession> {
  await connectToMongo();
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (rawToken) {
    const tokenHash = hashSessionToken(rawToken);
    const existing = await SessionModel.findOne({
      tokenHash,
      revokedAt: null,
      expiresAt: { $gt: new Date() },
    });

    if (existing) {
      existing.lastSeenAt = new Date();
      await existing.save();
      return {
        sessionId: existing._id.toString(),
        expiresAt: existing.expiresAt,
      };
    }
  }

  const newToken = generateOpaqueToken();
  const tokenHash = hashSessionToken(newToken);
  const expiresAt = computeSessionExpiry();
  const created = await SessionModel.create({
    tokenHash,
    createdAt: new Date(),
    lastSeenAt: new Date(),
    expiresAt,
    revokedAt: null,
  });

  await setSessionCookie(newToken, expiresAt);

  return {
    sessionId: created._id.toString(),
    expiresAt: created.expiresAt,
  };
}

export async function requireExistingSession(): Promise<ActiveSession | null> {
  await connectToMongo();
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) return null;

  const tokenHash = hashSessionToken(rawToken);
  const existing = await SessionModel.findOne({
    tokenHash,
    revokedAt: null,
    expiresAt: { $gt: new Date() },
  });

  if (!existing) return null;
  return {
    sessionId: existing._id.toString(),
    expiresAt: existing.expiresAt,
  };
}

export async function deleteSessionAndAllData(sessionId: string): Promise<void> {
  await connectToMongo();
  await Promise.all([
    CandidateProfileModel.deleteMany({ ownerSessionId: sessionId }),
    AnalysisReportModel.deleteMany({ ownerSessionId: sessionId }),
    SavedOpportunityModel.deleteMany({ ownerSessionId: sessionId }),
    SessionModel.updateOne({ _id: sessionId }, { $set: { revokedAt: new Date() } }),
  ]);
  await clearSessionCookie();
}
