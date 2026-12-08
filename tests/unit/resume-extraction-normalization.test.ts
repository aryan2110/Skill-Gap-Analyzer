import { describe, expect, it } from "vitest";
import { normalizeAndValidateCandidateProfile } from "@/lib/ai/normalize-profile";

describe("Resume Extraction Normalization & Regression Tests", () => {
  it("resolves reported Gemini schema mismatches: missing itemId/category, >500 char project description, and summary/courses aliases", () => {
    const rawGeminiOutput = {
      summary: "Final-year B.Tech Computer Science student with full-stack web development experience.",
      skills: [
        { name: "JavaScript", evidenceExcerpt: "JavaScript (intermediate)", resumeSection: "Skills" },
        { name: "Java", evidenceExcerpt: "Java (intermediate)", resumeSection: "Skills" },
        { name: "Python", evidenceExcerpt: "Python (basic)", resumeSection: "Skills" },
        { name: "SQL", evidenceExcerpt: "SQL (basic)", resumeSection: "Skills" },
        { name: "React", evidenceExcerpt: "Built UI with React", resumeSection: "Projects" },
        { name: "Next.js", evidenceExcerpt: "Next.js App Router", resumeSection: "Projects" },
        { name: "Node.js", evidenceExcerpt: "Node.js REST APIs", resumeSection: "Experience" },
        { name: "react", evidenceExcerpt: "Duplicate casing", resumeSection: "Skills" },
      ],
      education: [
        {
          qualification: "B.Tech in Computer Science",
          institution: "Sample Institute of Technology",
          field: "Computer Science",
          dates: "2022 - 2026",
          evidenceExcerpt: "CGPA: 7.8/10",
        },
      ],
      experience: [
        {
          role: "Software Engineering Intern",
          organization: "Acme Tech Pvt Ltd",
          dates: "May 2025 - Jul 2025",
          responsibilities: ["Built REST endpoints in Node.js"],
          evidenceExcerpt: "Software Engineering Intern at Acme Tech Pvt Ltd",
        },
      ],
      projects: [
        {
          name: "Campus Placement Portal",
          description: "A".repeat(620),
          technologies: ["React", "Next.js", "Node.js"],
          evidenceExcerpt: "Campus Placement Portal",
        },
        {
          name: "Student Attendance Tracker",
          description: "Built a SQL-backed attendance dashboard for faculty.",
          technologies: ["Python", "SQL"],
          evidenceExcerpt: "Student Attendance Tracker",
        },
      ],
      certifications: [
        {
          name: "MongoDB Node.js Developer Path",
          issuer: "MongoDB University",
          date: "2025",
          evidenceExcerpt: "MongoDB certification",
        },
        {
          name: "Responsive Web Design",
          issuer: "freeCodeCamp",
          date: "2024",
          evidenceExcerpt: "freeCodeCamp certification",
        },
      ],
      courses: [
        {
          name: "Full-Stack Web Development",
          provider: "freeCodeCamp",
          duration: "300 hours",
          evidenceExcerpt: "Completed freeCodeCamp coursework",
        },
      ],
    };

    const normalized = normalizeAndValidateCandidateProfile(rawGeminiOutput);

    expect(normalized.profileSummary).toContain("B.Tech Computer Science");
    expect(normalized.skills).toHaveLength(7); // deduplicated 'react'
    for (const skill of normalized.skills) {
      expect(skill.itemId).toMatch(/^skill_\d+$/);
      expect(skill.category).toBeTruthy();
    }
    expect(normalized.projects).toHaveLength(2);
    expect(normalized.projects[0]?.description.length).toBe(620);
    expect(normalized.experience).toHaveLength(1);
    expect(normalized.education[0]?.evidenceExcerpt).toContain("7.8/10");
    expect(normalized.certifications).toHaveLength(2);
    expect(normalized.completedCourses).toHaveLength(1);
  });

  it("handles project evidenceExcerpt lengths: <500, =500, and >500 chars with word-boundary truncation", () => {
    const shortExcerpt = "Built a Next.js + MongoDB portal for campus placement tracking.";
    const exact500 = "x".repeat(500);
    const over500Words = Array.from({ length: 85 }, (_, i) => `word${i}`).join(" ");
    expect(over500Words.length).toBeGreaterThan(500);

    const normalized = normalizeAndValidateCandidateProfile({
      profileSummary: "CS graduate",
      projects: [
        { name: "Short Excerpt Project", description: "Desc 1", evidenceExcerpt: shortExcerpt },
        { name: "Exact 500 Project", description: "Desc 2", evidenceExcerpt: exact500 },
        { name: "Over 500 Project", description: "Desc 3", evidenceExcerpt: over500Words },
      ],
    });

    expect(normalized.projects).toHaveLength(3);
    expect(normalized.projects[0]?.evidenceExcerpt).toBe(shortExcerpt);
    expect(normalized.projects[1]?.evidenceExcerpt).toBe(exact500);
    expect(normalized.projects[2]?.evidenceExcerpt.length).toBeLessThanOrEqual(500);
    expect(normalized.projects[2]?.evidenceExcerpt.endsWith("...")).toBe(true);
  });

  it("rejects non-object or truly unexpected top-level keys", () => {
    expect(() => normalizeAndValidateCandidateProfile("not an object")).toThrow();
    expect(() =>
      normalizeAndValidateCandidateProfile({
        profileSummary: "Valid",
        unexpectedSecretField: "should_fail",
      }),
    ).toThrow();
  });
});
