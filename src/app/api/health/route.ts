import { NextResponse } from "next/server";
import { getServerEnv } from "@/lib/env";
import { checkMongoHealth } from "@/lib/db/connection";

export const dynamic = "force-dynamic";

export async function GET() {
  const env = getServerEnv();
  const hasGeminiKey = Boolean(
    env.GEMINI_API_KEY && env.GEMINI_API_KEY !== "your_gemini_api_key_here",
  );
  const mongo = await checkMongoHealth();

  return NextResponse.json(
    {
      status: "ok",
      service: "skill-gap-analyzer-pmkvy",
      timestamp: new Date().toISOString(),
      model: env.GEMINI_MODEL,
      capabilities: {
        geminiConfigured: hasGeminiKey,
        mongoConfigured: mongo.configured,
        mongoConnected: mongo.connected,
      },
    },
    { status: 200 },
  );
}
