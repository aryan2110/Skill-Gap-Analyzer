# Project Specification — Skill Gap Analyzer for PMKVY

## Overview
**Skill Gap Analyzer** (subtitle: *Career insights and PMKVY learning pathways*) is an anonymous, evidence-first career guidance web application for students, freshers, and job seekers.

## Core User Flow
1. User enters an anonymous browser session (no login or password).
2. User uploads a PDF or DOCX resume (parsed locally in browser) or enters profile details manually, then reviews and confirms a structured `CandidateProfile`.
3. User selects a target via:
   - **Occupation mode**: live web discovery of occupational standards, NQR qualifications, QP/NOS references, and role requirements.
   - **Job-description mode**: structured extraction from a pasted job description.
4. AI performs a **score-free, requirement-by-requirement** comparison using four statuses:
   - `evidenced`
   - `partially_evidenced`
   - `not_evidenced`
   - `needs_review`
5. Server performs live Google Search grounding and source retrieval (no static course catalogue) to discover real PMKVY programmes, official NSQF qualifications, curriculum/modules, duration, eligibility, and training/batch details.
6. User reviews verified recommendations with explicit citations, retrieval timestamps, and honest limitations, and can save/reopen reports in the same anonymous browser session.

## Non-Negotiable Product Decisions
- **No numerical skill-gap score** anywhere in backend or UI.
- **No static or manually maintained course catalogue** (`courses.json`, `programmes.json`, global `courses` collection, etc. are prohibited).
- **Independent claim verification**: qualification existence, PMKVY association, training centre listing, batch availability, and user eligibility are evaluated separately.
- **Evidence-grounded AI**: every URL and factual claim must be backed by provider-returned metadata from the current request.
