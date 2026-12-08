import { describe, expect, it, vi, beforeEach } from "vitest";
import { compareProfileDeterministically } from "@/lib/comparison/deterministic-compare";
import {
  clearSourceCacheForTest,
  normalizeCacheKey,
  validateAndCapSourceUrls,
  withSourceCacheAndDedupe,
} from "@/lib/search/source-cache";
import { getServerEnv } from "@/lib/env";
import { runGroundedSearch } from "@/lib/ai/gemini-client";
import type { CandidateProfileDraft, TargetRequirements } from "@/lib/ai/schemas";

describe("Free-Tier Gemini & Source Optimization Tests", () => {
  beforeEach(() => {
    clearSourceCacheForTest();
    delete process.env.GEMINI_SEARCH_MODE;
  });

  it("defaults GEMINI_SEARCH_MODE to off and blocks googleSearch grounding in free mode", async () => {
    expect(getServerEnv().GEMINI_SEARCH_MODE).toBe("off");
    await expect(
      runGroundedSearch({
        systemInstruction: "Test",
        queryPrompt: "Data Analyst PMKVY",
      }),
    ).rejects.toThrow(/disabled in free mode/i);
  });

  it("validates public URLs and caps URL Context to a maximum of 3 URLs", () => {
    const urls = validateAndCapSourceUrls([
      "http://localhost:3000/secret",
      "ftp://example.com/file",
      "https://nqr.gov.in/qual/1",
      "https://skillindiadigital.gov.in/course/2",
      "https://nsdcindia.org/qp/3",
      "https://msde.gov.in/pmkvy/4",
      "https://nqr.gov.in/qual/1", // duplicate
    ]);
    expect(urls).toHaveLength(3);
    expect(urls).toEqual([
      "https://nqr.gov.in/qual/1",
      "https://skillindiadigital.gov.in/course/2",
      "https://nsdcindia.org/qp/3",
    ]);
  });

  it("performs deterministic skill comparison with zero Gemini calls and zero numerical scores", () => {
    const profile: CandidateProfileDraft = {
      schemaVersion: "candidate_profile.v1",
      profileSummary: "CS student",
      skills: [
        {
          itemId: "skill_1",
          name: "JavaScript",
          category: "Programming Language",
          evidenceExcerpt: "JavaScript (intermediate)",
          resumeSection: "Skills",
          evidenceType: "explicit_skill",
        },
      ],
      education: [],
      experience: [],
      projects: [
        {
          itemId: "proj_1",
          name: "Placement Portal",
          description: "Built with React and Node.js",
          technologies: ["React", "Node.js"],
          evidenceExcerpt: "React and Node.js",
        },
      ],
      certifications: [],
      completedCourses: [],
      extractionWarnings: [],
    };

    const target: TargetRequirements = {
      schemaVersion: "target_requirements.v1",
      mode: "job_description",
      targetTitle: "Junior Web Developer",
      targetSummary: "Entry-level web role",
      sourceBasis: "pasted_job_description",
      qualificationCode: null,
      nsqfLevel: null,
      awardingBody: null,
      sources: [],
      requirements: [
        {
          requirementId: "req_1",
          name: "JavaScript",
          category: "Programming",
          importance: "required",
          description: "Core JavaScript",
          evidenceExcerpt: "JavaScript required",
          sourceRefIds: [],
        },
        {
          requirementId: "req_2",
          name: "Docker",
          category: "DevOps",
          importance: "preferred",
          description: "Containerization with Docker",
          evidenceExcerpt: "Docker preferred",
          sourceRefIds: [],
        },
      ],
      optionalGeneralSuggestions: [],
      warnings: [],
    };

    const report = compareProfileDeterministically(profile, target);
    expect(report.items).toHaveLength(2);
    expect(report.items[0]?.status).toBe("evidenced");
    expect(report.items[1]?.status).toBe("not_evidenced");
    expect("score" in report).toBe(false);
  });

  it("caches source results for 24h and deduplicates simultaneous identical requests", async () => {
    const fetcher = vi.fn(async () => ({ ok: true }));
    const key = normalizeCacheKey(["research", "off", "Data Analyst"]);

    const [a, b] = await Promise.all([
      withSourceCacheAndDedupe(key, fetcher),
      withSourceCacheAndDedupe(key, fetcher),
    ]);
    expect(a).toEqual({ ok: true });
    expect(b).toEqual({ ok: true });
    expect(fetcher).toHaveBeenCalledTimes(1);

    const c = await withSourceCacheAndDedupe(key, fetcher);
    expect(c).toEqual({ ok: true });
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
});
