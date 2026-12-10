"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import type { CandidateProfileDraft, ProfileSkill } from "@/lib/ai/schemas";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";

function makeId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}`;
}

export function ProfileEditor({
  value,
  onChange,
}: {
  value: CandidateProfileDraft;
  onChange: (next: CandidateProfileDraft) => void;
}) {
  const [newSkillName, setNewSkillName] = useState("");
  const [newSkillCategory, setNewSkillCategory] = useState("Technical");

  function addSkill() {
    const trimmed = newSkillName.trim();
    if (!trimmed) return;
    const item: ProfileSkill = {
      itemId: makeId("skill"),
      name: trimmed,
      category: newSkillCategory.trim() || "General",
      proficiency: "Not specified",
      evidenceExcerpt: "Added manually by candidate",
      resumeSection: "Manual / Profile",
      evidenceType: "manual_entry",
    };
    onChange({ ...value, skills: [...value.skills, item] });
    setNewSkillName("");
  }

  function removeSkill(itemId: string) {
    onChange({ ...value, skills: value.skills.filter((s) => s.itemId !== itemId) });
  }

  function addEducation() {
    onChange({
      ...value,
      education: [
        ...value.education,
        {
          itemId: makeId("edu"),
          qualification: "",
          institution: "",
          field: "",
          dates: "",
          evidenceExcerpt: "Added manually",
        },
      ],
    });
  }

  function addExperience() {
    onChange({
      ...value,
      experience: [
        ...value.experience,
        {
          itemId: makeId("exp"),
          role: "",
          organization: "",
          dates: "",
          responsibilities: [],
          evidenceExcerpt: "Added manually",
        },
      ],
    });
  }

  function addProject() {
    onChange({
      ...value,
      projects: [
        ...value.projects,
        {
          itemId: makeId("proj"),
          name: "",
          description: "",
          technologies: [],
          evidenceExcerpt: "Added manually",
        },
      ],
    });
  }

  function addCertification() {
    onChange({
      ...value,
      certifications: [
        ...value.certifications,
        {
          itemId: makeId("cert"),
          name: "",
          issuer: "",
          date: "",
          evidenceExcerpt: "Added manually",
        },
      ],
    });
  }

  return (
    <div className="space-y-5">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Professional Summary</CardTitle>
          <CardDescription>
            A concise overview of your background. Personal contact details are excluded.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea
            aria-label="Professional summary"
            value={value.profileSummary}
            onChange={(e) => onChange({ ...value, profileSummary: e.target.value })}
            placeholder="Summarize your education, skills, and target career direction..."
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Skills</CardTitle>
          <CardDescription>
            Add, review, or remove skills evidenced in your resume or background.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {value.skills.length === 0 ? (
              <p className="text-sm text-[var(--marg-text-muted)]">No skills added yet.</p>
            ) : (
              value.skills.map((skill) => (
                <span
                  key={skill.itemId}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[var(--marg-border)] bg-[var(--marg-bg)] px-2.5 py-1 text-xs font-medium text-[var(--marg-text)]"
                >
                  <span>{skill.name}</span>
                  {skill.proficiency && skill.proficiency !== "Not specified" && (
                    <span className="text-[var(--marg-forest)] dark:text-[var(--marg-lime)]">
                      · {skill.proficiency}
                    </span>
                  )}
                  <span className="text-[var(--marg-text-muted)]">({skill.category})</span>
                  <span className="rounded border border-[var(--marg-border)] px-1 py-0.5 text-[10px] text-[var(--marg-text-muted)]">
                    {skill.evidenceType === "manual_entry" ? "Manual" : "AI-extracted"}
                  </span>
                  <button
                    type="button"
                    aria-label={`Remove skill ${skill.name}`}
                    onClick={() => removeSkill(skill.itemId)}
                    className="ml-1 rounded text-[var(--marg-text-muted)] hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </span>
              ))
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <Input
              aria-label="New skill name"
              value={newSkillName}
              onChange={(e) => setNewSkillName(e.target.value)}
              placeholder="e.g., SQL, Python, Electrical Wiring"
              className="max-w-xs"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addSkill();
                }
              }}
            />
            <Input
              aria-label="New skill category"
              value={newSkillCategory}
              onChange={(e) => setNewSkillCategory(e.target.value)}
              placeholder="Category"
              className="max-w-[160px]"
            />
            <Button type="button" variant="outline" onClick={addSkill}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add skill</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base">Education</CardTitle>
            <CardDescription>Degrees, diplomas, ITI, or school qualifications.</CardDescription>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={addEducation}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add</span>
          </Button>
        </CardHeader>
        <CardContent className="space-y-3">
          {value.education.length === 0 ? (
            <p className="text-sm text-[var(--marg-text-muted)]">No education entries.</p>
          ) : (
            value.education.map((edu, idx) => (
              <div
                key={edu.itemId}
                className="grid gap-2 rounded-lg border border-[var(--marg-border)] bg-[var(--marg-bg)] p-3 sm:grid-cols-2"
              >
                <Input
                  aria-label="Qualification"
                  placeholder="Qualification (e.g., B.Sc. Computer Science)"
                  value={edu.qualification}
                  onChange={(e) => {
                    const next = [...value.education];
                    next[idx] = { ...edu, qualification: e.target.value };
                    onChange({ ...value, education: next });
                  }}
                />
                <Input
                  aria-label="Institution"
                  placeholder="Institution"
                  value={edu.institution}
                  onChange={(e) => {
                    const next = [...value.education];
                    next[idx] = { ...edu, institution: e.target.value };
                    onChange({ ...value, education: next });
                  }}
                />
                <Input
                  aria-label="Field of study"
                  placeholder="Field of study"
                  value={edu.field}
                  onChange={(e) => {
                    const next = [...value.education];
                    next[idx] = { ...edu, field: e.target.value };
                    onChange({ ...value, education: next });
                  }}
                />
                <div className="flex gap-2">
                  <Input
                    aria-label="Education dates"
                    placeholder="Dates (e.g., 2021 - 2024)"
                    value={edu.dates}
                    onChange={(e) => {
                      const next = [...value.education];
                      next[idx] = { ...edu, dates: e.target.value };
                      onChange({ ...value, education: next });
                    }}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Remove education entry"
                    onClick={() =>
                      onChange({
                        ...value,
                        education: value.education.filter((x) => x.itemId !== edu.itemId),
                      })
                    }
                  >
                    <Trash2 className="h-4 w-4 text-rose-600" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base">Experience &amp; Internships</CardTitle>
            <CardDescription>Work history, apprenticeships, or internships.</CardDescription>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={addExperience}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add</span>
          </Button>
        </CardHeader>
        <CardContent className="space-y-3">
          {value.experience.length === 0 ? (
            <p className="text-sm text-[var(--marg-text-muted)]">No experience entries.</p>
          ) : (
            value.experience.map((exp, idx) => (
              <div key={exp.itemId} className="space-y-2 rounded-lg border border-[var(--marg-border)] bg-[var(--marg-bg)] p-3">
                <div className="grid gap-2 sm:grid-cols-3">
                  <Input
                    aria-label="Role"
                    placeholder="Role / Title"
                    value={exp.role}
                    onChange={(e) => {
                      const next = [...value.experience];
                      next[idx] = { ...exp, role: e.target.value };
                      onChange({ ...value, experience: next });
                    }}
                  />
                  <Input
                    aria-label="Organization"
                    placeholder="Organization"
                    value={exp.organization}
                    onChange={(e) => {
                      const next = [...value.experience];
                      next[idx] = { ...exp, organization: e.target.value };
                      onChange({ ...value, experience: next });
                    }}
                  />
                  <div className="flex gap-2">
                    <Input
                      aria-label="Experience dates"
                      placeholder="Dates"
                      value={exp.dates}
                      onChange={(e) => {
                        const next = [...value.experience];
                        next[idx] = { ...exp, dates: e.target.value };
                        onChange({ ...value, experience: next });
                      }}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label="Remove experience entry"
                      onClick={() =>
                        onChange({
                          ...value,
                          experience: value.experience.filter((x) => x.itemId !== exp.itemId),
                        })
                      }
                    >
                      <Trash2 className="h-4 w-4 text-rose-600" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base">Projects</CardTitle>
            <CardDescription>Academic, personal, or practical projects.</CardDescription>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={addProject}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add</span>
          </Button>
        </CardHeader>
        <CardContent className="space-y-3">
          {value.projects.length === 0 ? (
            <p className="text-sm text-[var(--marg-text-muted)]">No project entries.</p>
          ) : (
            value.projects.map((proj, idx) => (
              <div key={proj.itemId} className="space-y-2 rounded-lg border border-[var(--marg-border)] bg-[var(--marg-bg)] p-3">
                <div className="flex gap-2">
                  <Input
                    aria-label="Project name"
                    placeholder="Project name"
                    value={proj.name}
                    onChange={(e) => {
                      const next = [...value.projects];
                      next[idx] = { ...proj, name: e.target.value };
                      onChange({ ...value, projects: next });
                    }}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Remove project entry"
                    onClick={() =>
                      onChange({
                        ...value,
                        projects: value.projects.filter((x) => x.itemId !== proj.itemId),
                      })
                    }
                  >
                    <Trash2 className="h-4 w-4 text-rose-600" aria-hidden="true" />
                  </Button>
                </div>
                <Textarea
                  aria-label="Project description"
                  placeholder="Project description"
                  value={proj.description}
                  onChange={(e) => {
                    const next = [...value.projects];
                    next[idx] = { ...proj, description: e.target.value };
                    onChange({ ...value, projects: next });
                  }}
                />
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base">Certifications</CardTitle>
            <CardDescription>Verified certificates, trade credentials, or assessments.</CardDescription>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={addCertification}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add</span>
          </Button>
        </CardHeader>
        <CardContent className="space-y-3">
          {value.certifications.length === 0 ? (
            <p className="text-sm text-[var(--marg-text-muted)]">No certification entries.</p>
          ) : (
            value.certifications.map((cert, idx) => (
              <div
                key={cert.itemId}
                className="grid gap-2 rounded-lg border border-[var(--marg-border)] bg-[var(--marg-bg)] p-3 sm:grid-cols-3"
              >
                <Input
                  aria-label="Certification name"
                  placeholder="Certification name"
                  value={cert.name}
                  onChange={(e) => {
                    const next = [...value.certifications];
                    next[idx] = { ...cert, name: e.target.value };
                    onChange({ ...value, certifications: next });
                  }}
                />
                <Input
                  aria-label="Issuing organization"
                  placeholder="Issuer"
                  value={cert.issuer}
                  onChange={(e) => {
                    const next = [...value.certifications];
                    next[idx] = { ...cert, issuer: e.target.value };
                    onChange({ ...value, certifications: next });
                  }}
                />
                <div className="flex gap-2">
                  <Input
                    aria-label="Certification date"
                    placeholder="Date"
                    value={cert.date}
                    onChange={(e) => {
                      const next = [...value.certifications];
                      next[idx] = { ...cert, date: e.target.value };
                      onChange({ ...value, certifications: next });
                    }}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Remove certification entry"
                    onClick={() =>
                      onChange({
                        ...value,
                        certifications: value.certifications.filter((x) => x.itemId !== cert.itemId),
                      })
                    }
                  >
                    <Trash2 className="h-4 w-4 text-rose-600" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
