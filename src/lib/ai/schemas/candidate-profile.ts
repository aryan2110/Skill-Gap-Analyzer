import { z } from "zod";

export const CANDIDATE_PROFILE_SCHEMA_VERSION = "candidate_profile.v1" as const;

export const SkillEvidenceTypeSchema = z.enum([
  "explicit_skill",
  "project_usage",
  "work_experience",
  "education_coursework",
  "certification",
  "manual_entry",
]);

export const ProfileSkillSchema = z.object({
  itemId: z.string().min(1),
  name: z.string().min(1).max(120),
  category: z.string().min(1).max(80),
  proficiency: z.string().max(60).optional(),
  evidenceExcerpt: z.string().max(400).default(""),
  resumeSection: z.string().max(80).default("Manual / Profile"),
  evidenceType: SkillEvidenceTypeSchema.default("manual_entry"),
});

export const ProfileEducationSchema = z.object({
  itemId: z.string().min(1),
  qualification: z.string().min(1).max(180),
  institution: z.string().max(180).default(""),
  field: z.string().max(140).default(""),
  dates: z.string().max(80).default(""),
  evidenceExcerpt: z.string().max(400).default(""),
});

export const ProfileExperienceSchema = z.object({
  itemId: z.string().min(1),
  role: z.string().min(1).max(160),
  organization: z.string().max(160).default(""),
  dates: z.string().max(80).default(""),
  responsibilities: z.array(z.string().max(300)).default([]),
  evidenceExcerpt: z.string().max(500).default(""),
});

export const ProfileProjectSchema = z.object({
  itemId: z.string().min(1),
  name: z.string().min(1).max(160),
  description: z.string().max(800).default(""),
  technologies: z.array(z.string().max(80)).default([]),
  evidenceExcerpt: z.string().max(500).default(""),
});

export const ProfileCertificationSchema = z.object({
  itemId: z.string().min(1),
  name: z.string().min(1).max(180),
  issuer: z.string().max(160).default(""),
  date: z.string().max(80).default(""),
  evidenceExcerpt: z.string().max(400).default(""),
});

export const ProfileCourseSchema = z.object({
  itemId: z.string().min(1),
  name: z.string().min(1).max(180),
  provider: z.string().max(160).default(""),
  duration: z.string().max(80).default(""),
  evidenceExcerpt: z.string().max(400).default(""),
});

export const CandidateProfileDraftSchema = z
  .object({
    schemaVersion: z
      .literal(CANDIDATE_PROFILE_SCHEMA_VERSION)
      .default(CANDIDATE_PROFILE_SCHEMA_VERSION),
    profileSummary: z.string().max(1200).default(""),
    skills: z.array(ProfileSkillSchema).default([]),
    education: z.array(ProfileEducationSchema).default([]),
    experience: z.array(ProfileExperienceSchema).default([]),
    projects: z.array(ProfileProjectSchema).default([]),
    certifications: z.array(ProfileCertificationSchema).default([]),
    completedCourses: z.array(ProfileCourseSchema).default([]),
    relevantCoursework: z.array(z.string().max(120)).optional(),
    languages: z.array(z.string().max(80)).optional(),
    additionalInfo: z.array(z.string().max(240)).optional(),
    extractionWarnings: z.array(z.string().max(300)).default([]),
  })
  .strict();

export type ProfileSkill = z.infer<typeof ProfileSkillSchema>;
export type ProfileEducation = z.infer<typeof ProfileEducationSchema>;
export type ProfileExperience = z.infer<typeof ProfileExperienceSchema>;
export type ProfileProject = z.infer<typeof ProfileProjectSchema>;
export type ProfileCertification = z.infer<typeof ProfileCertificationSchema>;
export type ProfileCourse = z.infer<typeof ProfileCourseSchema>;
export type CandidateProfileDraft = z.infer<typeof CandidateProfileDraftSchema>;

export const CandidateProfileSaveInputSchema = CandidateProfileDraftSchema.omit({
  extractionWarnings: true,
}).extend({
  extractionWarnings: z.array(z.string().max(300)).default([]),
});

export const ProfileSourceModeSchema = z.enum([
  "resume_ai",
  "resume_ai_edited",
  "manual",
]);

export type ProfileSourceMode = z.infer<typeof ProfileSourceModeSchema>;

export type CandidateProfileRecord = CandidateProfileDraft & {
  id: string;
  revision: number;
  extractionMeta?: {
    provider: string;
    model: string;
    promptVersion: string;
    sourceMode: ProfileSourceMode;
    userConfirmedAt?: string | null;
  };
  createdAt: string;
  updatedAt: string;
};
