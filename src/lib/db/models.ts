import mongoose, { Schema, type Model } from "mongoose";

export interface SessionDoc {
  _id: mongoose.Types.ObjectId;
  tokenHash: string;
  createdAt: Date;
  lastSeenAt: Date;
  expiresAt: Date;
  revokedAt?: Date | null;
}

const sessionSchema = new Schema<SessionDoc>(
  {
    tokenHash: { type: String, required: true, unique: true, index: true },
    createdAt: { type: Date, required: true, default: () => new Date() },
    lastSeenAt: { type: Date, required: true, default: () => new Date() },
    expiresAt: { type: Date, required: true, index: { expireAfterSeconds: 0 } },
    revokedAt: { type: Date, default: null },
  },
  { collection: "sessions" },
);

export interface CandidateProfileDoc {
  _id: mongoose.Types.ObjectId;
  ownerSessionId: string;
  revision: number;
  schemaVersion: string;
  profileSummary: string;
  skills: unknown[];
  education: unknown[];
  experience: unknown[];
  projects: unknown[];
  certifications: unknown[];
  completedCourses: unknown[];
  relevantCoursework?: string[];
  languages?: string[];
  additionalInfo?: string[];
  extractionWarnings: string[];
  extractionMeta?: {
    provider: string;
    model: string;
    promptVersion: string;
    sourceMode: "resume_ai" | "resume_ai_edited" | "manual";
    userConfirmedAt?: string | null;
  };
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const candidateProfileSchema = new Schema<CandidateProfileDoc>(
  {
    ownerSessionId: { type: String, required: true, unique: true, index: true },
    revision: { type: Number, required: true, default: 1 },
    schemaVersion: { type: String, required: true },
    profileSummary: { type: String, default: "" },
    skills: { type: [Schema.Types.Mixed], default: [] },
    education: { type: [Schema.Types.Mixed], default: [] },
    experience: { type: [Schema.Types.Mixed], default: [] },
    projects: { type: [Schema.Types.Mixed], default: [] },
    certifications: { type: [Schema.Types.Mixed], default: [] },
    completedCourses: { type: [Schema.Types.Mixed], default: [] },
    relevantCoursework: { type: [String], default: [] },
    languages: { type: [String], default: [] },
    additionalInfo: { type: [String], default: [] },
    extractionWarnings: { type: [String], default: [] },
    extractionMeta: {
      provider: String,
      model: String,
      promptVersion: String,
      sourceMode: String,
      userConfirmedAt: { type: String, default: null },
    },
    expiresAt: { type: Date, required: true, index: { expireAfterSeconds: 0 } },
  },
  { collection: "candidateProfiles", timestamps: true },
);

export interface TrainingCentreReportSnapshot {
  matchStatus: string;
  matchedDistrictCanonical: string | null;
  canonicalState: string;
  totalListedCentres: number;
  excludedConflictCount: number;
  locationGuidance: string | null;
  sourceFilename: string;
  sourceSnapshotDate: string;
  limitationsNote: string;
  sampleCentres: Array<{
    tcId: string;
    centreName: string;
    trainingPartner: string;
    district: string;
    state: string;
    sourceRow: number;
    currentActiveStatus: "unconfirmed";
    currentBatchAvailability: "unconfirmed";
    courseAssociationStatus: "unavailable";
  }>;
}

export interface AnalysisReportDoc {
  _id: mongoose.Types.ObjectId;
  ownerSessionId: string;
  candidateProfileId: string;
  profileRevision: number;
  profileSnapshot: unknown;
  occupationId?: string | null;
  qualificationId?: string | null;
  occupationCatalogueVersion?: string | null;
  courseCatalogueVersion?: string | null;
  foundationCatalogueVersion?: string | null;
  aiModelId?: string | null;
  preferredTrainingLocation?: {
    city: string;
    stateOrUT: string;
    normalizedCity?: string;
    normalizedDistrict?: string | null;
    normalizedState?: string;
    matchedLocationType?: string;
  } | null;
  trainingCentreSnapshot?: TrainingCentreReportSnapshot | null;
  targetRequirements: unknown;
  comparisonReport: unknown;
  researchResult: unknown;
  recommendationResult: unknown;
  queriesUsed: string[];
  promptVersions: Record<string, string>;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const analysisReportSchema = new Schema<AnalysisReportDoc>(
  {
    ownerSessionId: { type: String, required: true, index: true },
    candidateProfileId: { type: String, required: true },
    profileRevision: { type: Number, required: true },
    profileSnapshot: { type: Schema.Types.Mixed, required: true },
    occupationId: { type: String, default: null },
    qualificationId: { type: String, default: null },
    occupationCatalogueVersion: { type: String, default: null },
    courseCatalogueVersion: { type: String, default: null },
    foundationCatalogueVersion: { type: String, default: null },
    aiModelId: { type: String, default: null },
    preferredTrainingLocation: { type: Schema.Types.Mixed, default: null },
    trainingCentreSnapshot: { type: Schema.Types.Mixed, default: null },
    targetRequirements: { type: Schema.Types.Mixed, required: true },
    comparisonReport: { type: Schema.Types.Mixed, required: true },
    researchResult: { type: Schema.Types.Mixed, required: true },
    recommendationResult: { type: Schema.Types.Mixed, required: true },
    queriesUsed: { type: [String], default: [] },
    promptVersions: { type: Schema.Types.Mixed, default: {} },
    expiresAt: { type: Date, required: true, index: { expireAfterSeconds: 0 } },
  },
  { collection: "analysisReports", timestamps: true },
);

analysisReportSchema.index({ ownerSessionId: 1, createdAt: -1 });

export interface SavedOpportunityDoc {
  _id: mongoose.Types.ObjectId;
  ownerSessionId: string;
  reportId: string;
  sourceRecordId: string;
  title: string;
  officialIdentifier: string | null;
  recommendationType: string;
  sourceUrl: string | null;
  sourceDomain: string | null;
  retrievedAt: string;
  savedAt: Date;
  expiresAt: Date;
}

const savedOpportunitySchema = new Schema<SavedOpportunityDoc>(
  {
    ownerSessionId: { type: String, required: true, index: true },
    reportId: { type: String, required: true },
    sourceRecordId: { type: String, required: true },
    title: { type: String, required: true },
    officialIdentifier: { type: String, default: null },
    recommendationType: { type: String, required: true },
    sourceUrl: { type: String, default: null },
    sourceDomain: { type: String, default: null },
    retrievedAt: { type: String, required: true },
    savedAt: { type: Date, required: true, default: () => new Date() },
    expiresAt: { type: Date, required: true, index: { expireAfterSeconds: 0 } },
  },
  { collection: "savedOpportunities" },
);

savedOpportunitySchema.index({ ownerSessionId: 1, savedAt: -1 });

export interface CentreDiscoveryCacheDoc {
  _id: mongoose.Types.ObjectId;
  cacheKey: string;
  payload: unknown;
  retrievedAt: Date;
  expiresAt: Date;
}

const centreDiscoveryCacheSchema = new Schema<CentreDiscoveryCacheDoc>(
  {
    cacheKey: { type: String, required: true, unique: true, index: true },
    payload: { type: Schema.Types.Mixed, required: true },
    retrievedAt: { type: Date, required: true, default: () => new Date() },
    expiresAt: { type: Date, required: true, index: { expireAfterSeconds: 0 } },
  },
  { collection: "centreDiscoveryCache" },
);

export const SessionModel: Model<SessionDoc> =
  mongoose.models.Session || mongoose.model<SessionDoc>("Session", sessionSchema);

export const CandidateProfileModel: Model<CandidateProfileDoc> =
  mongoose.models.CandidateProfile ||
  mongoose.model<CandidateProfileDoc>("CandidateProfile", candidateProfileSchema);

export const AnalysisReportModel: Model<AnalysisReportDoc> =
  mongoose.models.AnalysisReport ||
  mongoose.model<AnalysisReportDoc>("AnalysisReport", analysisReportSchema);

export const SavedOpportunityModel: Model<SavedOpportunityDoc> =
  mongoose.models.SavedOpportunity ||
  mongoose.model<SavedOpportunityDoc>("SavedOpportunity", savedOpportunitySchema);

export const CentreDiscoveryCacheModel: Model<CentreDiscoveryCacheDoc> =
  mongoose.models.CentreDiscoveryCache ||
  mongoose.model<CentreDiscoveryCacheDoc>("CentreDiscoveryCache", centreDiscoveryCacheSchema);
