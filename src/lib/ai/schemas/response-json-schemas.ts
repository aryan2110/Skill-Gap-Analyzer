/**
 * Provider-side JSON Schemas transmitted via `@google/genai` `config.responseJsonSchema`
 * alongside `responseMimeType: "application/json"`.
 *
 * Uses only the JSON Schema subset supported by the Gemini API
 * (`type`, `properties`, `required`, `items`, `enum`, `anyOf`, `additionalProperties`,
 * `minItems`, `maxItems`, `minimum`, `maximum`, `description`).
 *
 * All responses STILL undergo full server-side normalization and strict Zod validation
 * after `JSON.parse()`. These schemas constrain generation without replacing Zod.
 */

const nullableString = {
  anyOf: [{ type: "string" }, { type: "null" }],
} as const;

const nullableNumber = {
  anyOf: [{ type: "number" }, { type: "null" }],
} as const;

const verificationStateEnum = [
  "supported",
  "partially_supported",
  "conflicting",
  "not_found",
  "unavailable",
] as const;

const claimVerificationJsonSchema = {
  type: "object",
  properties: {
    state: { type: "string", enum: [...verificationStateEnum] },
    summary: { type: "string" },
    evidenceExcerpt: nullableString,
    sourceRefIds: { type: "array", items: { type: "string" } },
  },
  required: ["state", "summary", "evidenceExcerpt", "sourceRefIds"],
  additionalProperties: false,
};

const sourceRefJsonSchema = {
  type: "object",
  properties: {
    sourceRefId: { type: "string" },
    title: { type: "string" },
    url: { type: "string" },
    domain: { type: "string" },
    publisherType: {
      type: "string",
      enum: [
        "skill_india_digital",
        "msde_pmkvy",
        "nqr",
        "nsdc_ssc",
        "government_awarding_body",
        "training_provider",
        "reputable_secondary",
        "other_public",
      ],
    },
    publisher: { type: "string" },
    providerCitationText: nullableString,
    retrievedAt: { type: "string" },
    publicationOrValidityDate: nullableString,
  },
  required: [
    "sourceRefId",
    "title",
    "url",
    "domain",
    "publisherType",
    "publisher",
    "retrievedAt",
  ],
  additionalProperties: false,
};

export const RESUME_PROFILE_RESPONSE_JSON_SCHEMA: Record<string, unknown> = {
  type: "object",
  properties: {
    schemaVersion: { type: "string", enum: ["candidate_profile.v1"] },
    profileSummary: { type: "string" },
    skills: {
      type: "array",
      items: {
        type: "object",
        properties: {
          name: { type: "string" },
          category: {
            type: "string",
            enum: [
              "Programming",
              "Frontend",
              "Backend & Data",
              "Tools & Platforms",
              "Domain / Core",
              "Other",
            ],
          },
          proficiency: { type: "string" },
          evidenceExcerpt: { type: "string" },
          resumeSection: { type: "string" },
          evidenceType: {
            type: "string",
            enum: [
              "explicit_skill",
              "project_usage",
              "work_experience",
              "education_coursework",
              "certification",
              "manual_entry",
            ],
          },
        },
        required: [
          "name",
          "category",
          "proficiency",
          "evidenceExcerpt",
          "resumeSection",
          "evidenceType",
        ],
        additionalProperties: false,
      },
    },
    education: {
      type: "array",
      items: {
        type: "object",
        properties: {
          qualification: { type: "string" },
          institution: { type: "string" },
          field: { type: "string" },
          dates: { type: "string" },
          evidenceExcerpt: { type: "string" },
        },
        required: ["qualification", "institution", "field", "dates", "evidenceExcerpt"],
        additionalProperties: false,
      },
    },
    experience: {
      type: "array",
      items: {
        type: "object",
        properties: {
          role: { type: "string" },
          organization: { type: "string" },
          dates: { type: "string" },
          responsibilities: { type: "array", items: { type: "string" } },
          evidenceExcerpt: { type: "string" },
        },
        required: ["role", "organization", "dates", "responsibilities", "evidenceExcerpt"],
        additionalProperties: false,
      },
    },
    projects: {
      type: "array",
      items: {
        type: "object",
        properties: {
          name: { type: "string" },
          description: { type: "string" },
          technologies: { type: "array", items: { type: "string" } },
          evidenceExcerpt: { type: "string" },
        },
        required: ["name", "description", "technologies", "evidenceExcerpt"],
        additionalProperties: false,
      },
    },
    certifications: {
      type: "array",
      items: {
        type: "object",
        properties: {
          name: { type: "string" },
          issuer: { type: "string" },
          date: { type: "string" },
          evidenceExcerpt: { type: "string" },
        },
        required: ["name", "issuer", "date", "evidenceExcerpt"],
        additionalProperties: false,
      },
    },
    completedCourses: {
      type: "array",
      items: {
        type: "object",
        properties: {
          name: { type: "string" },
          provider: { type: "string" },
          duration: { type: "string" },
          evidenceExcerpt: { type: "string" },
        },
        required: ["name", "provider", "duration", "evidenceExcerpt"],
        additionalProperties: false,
      },
    },
    relevantCoursework: { type: "array", items: { type: "string" } },
    languages: { type: "array", items: { type: "string" } },
    additionalInfo: { type: "array", items: { type: "string" } },
    extractionWarnings: { type: "array", items: { type: "string" } },
  },
  required: [
    "schemaVersion",
    "profileSummary",
    "skills",
    "education",
    "experience",
    "projects",
    "certifications",
    "completedCourses",
    "extractionWarnings",
  ],
  additionalProperties: false,
};

export const TARGET_REQUIREMENTS_RESPONSE_JSON_SCHEMA: Record<string, unknown> = {
  type: "object",
  properties: {
    schemaVersion: { type: "string", enum: ["target_requirements.v1"] },
    mode: { type: "string", enum: ["occupation", "job_description"] },
    targetTitle: { type: "string" },
    targetSummary: { type: "string" },
    sourceBasis: {
      type: "string",
      enum: ["official_standard", "reputable_role_profile", "pasted_job_description"],
    },
    qualificationCode: nullableString,
    nsqfLevel: nullableString,
    awardingBody: nullableString,
    requirements: {
      type: "array",
      minItems: 1,
      items: {
        type: "object",
        properties: {
          requirementId: { type: "string" },
          name: { type: "string" },
          category: { type: "string" },
          importance: { type: "string", enum: ["required", "preferred", "unclear"] },
          description: { type: "string" },
          evidenceExcerpt: { type: "string" },
          sourceRefIds: { type: "array", items: { type: "string" } },
        },
        required: [
          "requirementId",
          "name",
          "category",
          "importance",
          "description",
          "evidenceExcerpt",
        ],
        additionalProperties: false,
      },
    },
    optionalGeneralSuggestions: { type: "array", items: { type: "string" } },
    warnings: { type: "array", items: { type: "string" } },
  },
  required: [
    "targetTitle",
    "targetSummary",
    "mode",
    "sourceBasis",
    "requirements",
    "optionalGeneralSuggestions",
    "warnings",
  ],
  additionalProperties: false,
};

export const OCCUPATION_DISCOVERY_RESPONSE_JSON_SCHEMA: Record<string, unknown> = {
  type: "object",
  properties: {
    query: { type: "string" },
    options: {
      type: "array",
      items: {
        type: "object",
        properties: {
          optionId: { type: "string" },
          title: { type: "string" },
          officialIdentifier: nullableString,
          nsqfLevel: nullableString,
          awardingBodyOrSSC: nullableString,
          sourceBasis: { type: "string", enum: ["official_standard", "reputable_role_profile"] },
          summary: { type: "string" },
          sampleCompetencies: { type: "array", items: { type: "string" } },
          sourceRefIds: { type: "array", items: { type: "string" } },
        },
        required: [
          "optionId",
          "title",
          "officialIdentifier",
          "nsqfLevel",
          "awardingBodyOrSSC",
          "sourceBasis",
          "summary",
          "sampleCompetencies",
          "sourceRefIds",
        ],
        additionalProperties: false,
      },
    },
    sources: { type: "array", items: sourceRefJsonSchema },
    fallbackRecommended: { type: "boolean" },
    warnings: { type: "array", items: { type: "string" } },
  },
  required: ["query", "options", "sources", "fallbackRecommended", "warnings"],
  additionalProperties: false,
};

export const COMPARISON_REPORT_RESPONSE_JSON_SCHEMA: Record<string, unknown> = {
  type: "object",
  properties: {
    schemaVersion: { type: "string", enum: ["comparison_report.v1"] },
    items: {
      type: "array",
      minItems: 1,
      items: {
        type: "object",
        properties: {
          requirementId: { type: "string" },
          requirementName: { type: "string" },
          clusterLabel: { type: "string" },
          importance: { type: "string", enum: ["required", "preferred", "unclear"] },
          status: {
            type: "string",
            enum: ["evidenced", "partially_evidenced", "not_evidenced", "needs_review"],
          },
          matchedProfileItemIds: { type: "array", items: { type: "string" } },
          evidenceExcerpts: { type: "array", items: { type: "string" } },
          evidenceSource: nullableString,
          explanation: { type: "string" },
          nextStep: { type: "string" },
        },
        required: [
          "requirementId",
          "requirementName",
          "clusterLabel",
          "importance",
          "status",
          "matchedProfileItemIds",
          "evidenceExcerpts",
          "evidenceSource",
          "explanation",
          "nextStep",
        ],
        additionalProperties: false,
      },
    },
    summary: {
      type: "object",
      properties: {
        overview: { type: "string" },
        evidencedCount: { type: "integer", minimum: 0 },
        partiallyEvidencedCount: { type: "integer", minimum: 0 },
        notEvidencedCount: { type: "integer", minimum: 0 },
        needsReviewCount: { type: "integer", minimum: 0 },
        keyFocusAreas: { type: "array", items: { type: "string" } },
      },
      required: [
        "overview",
        "evidencedCount",
        "partiallyEvidencedCount",
        "notEvidencedCount",
        "needsReviewCount",
        "keyFocusAreas",
      ],
      additionalProperties: false,
    },
  },
  required: ["schemaVersion", "items", "summary"],
  additionalProperties: false,
};

const courseRecommendationItemJsonSchema = {
  type: "object",
  properties: {
    sourceRecordId: { type: "string" },
    recommendationType: {
      type: "string",
      enum: [
        "pmkvy_association_confirmed",
        "official_qualification_only",
        "related_learning_option",
        "unverified_candidate",
      ],
    },
    gapCoverage: {
      type: "array",
      items: {
        type: "object",
        properties: {
          requirementId: { type: "string" },
          requirementName: { type: "string" },
          curriculumModuleTitle: nullableString,
          nosReference: nullableString,
          coverage: { type: "string", enum: ["direct", "partial", "not_established"] },
          reason: { type: "string" },
        },
        required: [
          "requirementId",
          "requirementName",
          "curriculumModuleTitle",
          "nosReference",
          "coverage",
          "reason",
        ],
        additionalProperties: false,
      },
    },
    whyRecommended: { type: "string" },
    eligibilityStatus: {
      type: "string",
      enum: ["meets", "does_not_meet", "cannot_determine"],
    },
    eligibilityAssessment: { type: "string" },
    limitations: { type: "array", items: { type: "string" } },
  },
  required: [
    "sourceRecordId",
    "recommendationType",
    "gapCoverage",
    "whyRecommended",
    "eligibilityStatus",
    "eligibilityAssessment",
    "limitations",
  ],
  additionalProperties: false,
};

export const COURSE_RECOMMENDATION_RESPONSE_JSON_SCHEMA: Record<string, unknown> = {
  type: "object",
  properties: {
    schemaVersion: { type: "string", enum: ["course_recommendations.v1"] },
    recommendations: {
      type: "array",
      maxItems: 3,
      items: courseRecommendationItemJsonSchema,
    },
    otherOfficialQualifications: {
      type: "array",
      maxItems: 3,
      items: courseRecommendationItemJsonSchema,
    },
    noMatchReason: nullableString,
    overallLimitations: { type: "array", items: { type: "string" } },
  },
  required: [
    "schemaVersion",
    "recommendations",
    "otherOfficialQualifications",
    "noMatchReason",
    "overallLimitations",
  ],
  additionalProperties: false,
};

export const SOURCE_FACT_BUNDLE_RESPONSE_JSON_SCHEMA: Record<string, unknown> = {
  type: "object",
  properties: {
    schemaVersion: { type: "string", enum: ["source_fact_bundle.v1"] },
    queriesExecuted: { type: "array", items: { type: "string" } },
    sources: { type: "array", items: sourceRefJsonSchema },
    records: {
      type: "array",
      items: {
        type: "object",
        properties: {
          sourceRecordId: { type: "string" },
          recordType: {
            type: "string",
            enum: [
              "qualification",
              "pmkvy_programme",
              "course",
              "model_curriculum",
              "training_provider",
              "training_centre",
              "batch",
              "general_learning_resource",
            ],
          },
          officialTitle: nullableString,
          officialIdentifier: nullableString,
          qualificationLevel: nullableString,
          awardingBody: nullableString,
          curriculumModules: {
            type: "array",
            items: {
              type: "object",
              properties: {
                title: { type: "string" },
                moduleCode: nullableString,
                topics: { type: "array", items: { type: "string" } },
                evidenceExcerpt: nullableString,
                sourceRefIds: { type: "array", items: { type: "string" } },
              },
              required: ["title", "topics", "evidenceExcerpt", "sourceRefIds"],
              additionalProperties: false,
            },
          },
          skillsCovered: { type: "array", items: { type: "string" } },
          learningOutcomes: {
            type: "array",
            items: {
              type: "object",
              properties: {
                outcome: { type: "string" },
                evidenceExcerpt: nullableString,
                sourceRefIds: { type: "array", items: { type: "string" } },
              },
              required: ["outcome", "evidenceExcerpt", "sourceRefIds"],
              additionalProperties: false,
            },
          },
          duration: {
            type: "object",
            properties: {
              statedText: nullableString,
              numericHours: nullableNumber,
              verificationState: { type: "string", enum: [...verificationStateEnum] },
              evidenceExcerpt: nullableString,
              sourceRefIds: { type: "array", items: { type: "string" } },
            },
            required: [
              "statedText",
              "numericHours",
              "verificationState",
              "evidenceExcerpt",
              "sourceRefIds",
            ],
            additionalProperties: false,
          },
          eligibility: {
            type: "object",
            properties: {
              statedText: nullableString,
              verificationState: { type: "string", enum: [...verificationStateEnum] },
              evidenceExcerpt: nullableString,
              sourceRefIds: { type: "array", items: { type: "string" } },
            },
            required: ["statedText", "verificationState", "evidenceExcerpt", "sourceRefIds"],
            additionalProperties: false,
          },
          qualificationExistence: claimVerificationJsonSchema,
          pmkvyAssociation: claimVerificationJsonSchema,
          centreAvailability: claimVerificationJsonSchema,
          centreDetails: {
            anyOf: [
              {
                type: "object",
                properties: {
                  providerName: nullableString,
                  centreName: nullableString,
                  city: nullableString,
                  state: nullableString,
                  locationNote: nullableString,
                },
                additionalProperties: false,
              },
              { type: "null" },
            ],
          },
          batchAvailability: claimVerificationJsonSchema,
          batchDetails: {
            anyOf: [
              {
                type: "object",
                properties: {
                  statusText: nullableString,
                  startDateText: nullableString,
                  deliveryMode: nullableString,
                },
                additionalProperties: false,
              },
              { type: "null" },
            ],
          },
          sourceRefIds: { type: "array", minItems: 1, items: { type: "string" } },
        },
        required: [
          "sourceRecordId",
          "recordType",
          "officialTitle",
          "officialIdentifier",
          "qualificationLevel",
          "awardingBody",
          "curriculumModules",
          "skillsCovered",
          "learningOutcomes",
          "duration",
          "eligibility",
          "qualificationExistence",
          "pmkvyAssociation",
          "centreAvailability",
          "centreDetails",
          "batchAvailability",
          "batchDetails",
          "sourceRefIds",
        ],
        additionalProperties: false,
      },
    },
    researchWarnings: { type: "array", items: { type: "string" } },
    limitations: { type: "array", items: { type: "string" } },
    retrievedAt: { type: "string" },
  },
  required: [
    "schemaVersion",
    "queriesExecuted",
    "sources",
    "records",
    "researchWarnings",
    "limitations",
    "retrievedAt",
  ],
  additionalProperties: false,
};

export const RAW_CENTRE_EXTRACTION_RESPONSE_JSON_SCHEMA: Record<string, unknown> = {
  type: "object",
  properties: {
    candidates: {
      type: "array",
      maxItems: 20,
      items: {
        type: "object",
        properties: {
          centreName: { type: "string" },
          centreId: nullableString,
          trainingPartner: nullableString,
          city: nullableString,
          district: nullableString,
          stateOrUT: nullableString,
          address: nullableString,
          centreType: nullableString,
          schemeName: nullableString,
          claimsExplicitPmkvyAssociation: { type: "boolean" },
          claimsCurrentOperationalStatus: {
            type: "string",
            enum: ["active", "inactive", "historical_or_unconfirmed"],
          },
          isAggregateCountOnly: { type: "boolean" },
          explicitCourseMappings: { type: "array", items: { type: "string" } },
          sourceRefId: { type: "string" },
          sourceDate: nullableString,
          supportingEvidence: { type: "string" },
        },
        required: [
          "centreName",
          "claimsExplicitPmkvyAssociation",
          "claimsCurrentOperationalStatus",
          "isAggregateCountOnly",
          "explicitCourseMappings",
          "sourceRefId",
          "supportingEvidence",
        ],
        additionalProperties: false,
      },
    },
    extractionNotes: { type: "array", maxItems: 8, items: { type: "string" } },
  },
  required: ["candidates", "extractionNotes"],
  additionalProperties: false,
};
