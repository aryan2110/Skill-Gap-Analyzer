import { z } from "zod";

const envSchema = z.object({
  GEMINI_API_KEY: z.string().trim().optional(),
  GEMINI_MODEL: z.string().trim().min(1).default("gemini-3.5-flash-lite"),
  GEMINI_FALLBACK_MODEL: z.string().trim().optional(),
  GEMINI_SEARCH_MODE: z.enum(["off", "grounded"]).default("off"),
  OPENAI_API_KEY: z.string().trim().optional(),
  OPENAI_SEARCH_MODEL: z.string().trim().min(1).default("gpt-4o-mini"),
  CENTRE_DISCOVERY_PROVIDER: z.enum(["openai", "gemini"]).default("openai"),
  MONGODB_URI: z.string().trim().optional(),
  MONGODB_DB_NAME: z.string().trim().min(1).default("skill_gap_analyzer"),
  SESSION_TOKEN_PEPPER: z.string().trim().optional(),
  APP_BASE_URL: z.string().trim().default("http://localhost:3000"),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  MAX_RESUME_BYTES: z.coerce.number().int().positive().default(8 * 1024 * 1024),
  AI_REQUEST_TIMEOUT_MS: z.coerce.number().int().positive().default(30_000),
});

export type ServerEnv = z.infer<typeof envSchema>;

export function getServerEnv(): ServerEnv {
  return envSchema.parse({
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
    GEMINI_MODEL: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
    GEMINI_FALLBACK_MODEL: process.env.GEMINI_FALLBACK_MODEL || undefined,
    GEMINI_SEARCH_MODE: process.env.GEMINI_SEARCH_MODE || "off",
    OPENAI_API_KEY: process.env.OPENAI_API_KEY,
    OPENAI_SEARCH_MODEL: process.env.OPENAI_SEARCH_MODEL || "gpt-4o-mini",
    CENTRE_DISCOVERY_PROVIDER: process.env.CENTRE_DISCOVERY_PROVIDER || "openai",
    MONGODB_URI: process.env.MONGODB_URI,
    MONGODB_DB_NAME: process.env.MONGODB_DB_NAME || "skill_gap_analyzer",
    SESSION_TOKEN_PEPPER: process.env.SESSION_TOKEN_PEPPER,
    APP_BASE_URL: process.env.APP_BASE_URL || "http://localhost:3000",
    NODE_ENV: process.env.NODE_ENV || "development",
    MAX_RESUME_BYTES: process.env.MAX_RESUME_BYTES || 8 * 1024 * 1024,
    AI_REQUEST_TIMEOUT_MS: process.env.AI_REQUEST_TIMEOUT_MS || 30_000,
  });
}

export class ConfigMissingError extends Error {
  readonly statusCode = 503;
  readonly code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = "ConfigMissingError";
    this.code = code;
  }
}

export function requireGeminiConfig(): {
  apiKey: string;
  model: string;
  fallbackModel?: string;
  timeoutMs: number;
} {
  const env = getServerEnv();
  if (!env.GEMINI_API_KEY || env.GEMINI_API_KEY === "your_gemini_api_key_here") {
    throw new ConfigMissingError(
      "GEMINI_NOT_CONFIGURED",
      "Server GEMINI_API_KEY is not configured. Add a valid key in .env to run live AI analysis.",
    );
  }
  return {
    apiKey: env.GEMINI_API_KEY,
    model: env.GEMINI_MODEL,
    fallbackModel: env.GEMINI_FALLBACK_MODEL,
    timeoutMs: env.AI_REQUEST_TIMEOUT_MS,
  };
}

export function requireOpenAISearchConfig(): {
  apiKey: string;
  model: string;
  timeoutMs: number;
} {
  const env = getServerEnv();
  if (!env.OPENAI_API_KEY || env.OPENAI_API_KEY === "your_openai_api_key_here") {
    throw new ConfigMissingError(
      "OPENAI_NOT_CONFIGURED",
      "Server OPENAI_API_KEY is not configured. Add a valid OpenAI API key in .env.local or switch CENTRE_DISCOVERY_PROVIDER=gemini.",
    );
  }
  return {
    apiKey: env.OPENAI_API_KEY,
    model: env.OPENAI_SEARCH_MODEL,
    timeoutMs: env.AI_REQUEST_TIMEOUT_MS,
  };
}

export function requireMongoConfig(): { uri: string; dbName: string } {
  const env = getServerEnv();
  if (!env.MONGODB_URI || env.MONGODB_URI.includes("<username>")) {
    throw new ConfigMissingError(
      "MONGODB_NOT_CONFIGURED",
      "Server MONGODB_URI is not configured. Add your MongoDB Atlas connection string in .env.",
    );
  }
  return {
    uri: env.MONGODB_URI,
    dbName: env.MONGODB_DB_NAME,
  };
}

export function getSessionPepper(): string {
  const env = getServerEnv();
  if (env.SESSION_TOKEN_PEPPER && env.SESSION_TOKEN_PEPPER.length >= 16) {
    return env.SESSION_TOKEN_PEPPER;
  }
  if (env.NODE_ENV === "production") {
    throw new ConfigMissingError(
      "SESSION_PEPPER_NOT_CONFIGURED",
      "SESSION_TOKEN_PEPPER must be configured with at least 16 characters in production.",
    );
  }
  // Ephemeral fallback strictly for local dev/test when .env is absent
  return "dev-ephemeral-session-pepper-do-not-use-in-prod";
}
