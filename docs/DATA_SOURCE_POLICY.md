# Data Source Policy

## Principles
1. **Dynamic discovery only**: All occupation standards, qualification records, and PMKVY training opportunities are discovered at request time via live search and source retrieval.
2. **No static catalogue**: This application does not store or query a pre-seeded master list of courses, programmes, or training centres.
3. **Citation integrity**: URLs shown in the UI must come from provider grounding/search metadata captured on the server during the current request. Model-authored URLs are rejected.

## Source Hierarchy
1. **Tier 1 — Official PMKVY / Skill India / MSDE**
   - `skillindiadigital.gov.in`, `msde.gov.in`, `pmkvyofficial.org`
   - Used for PMKVY scheme association, active offerings, and official training information.
2. **Tier 2 — National Qualifications Register (NQR)**
   - `nqr.gov.in`
   - Used for official qualification identity, status, NSQF level, awarding body, and notional hours.
   - *Rule*: Presence in NQR confirms a qualification exists; it is **not** proof of an active PMKVY offering.
3. **Tier 3 — NSDC, Sector Skill Councils (SSCs), and Official Awarding Bodies**
   - `nsdcindia.org` and official SSC / government / awarding body domains (`*.gov.in`, `*.nic.in`, recognized SSC domains)
   - Used for QP/NOS codes, occupational standards, model curriculum, and learning outcomes.
4. **Tier 4 — Official Training Providers / Centres**
   - Published pages of recognized training partners/centres.
   - *Rule*: A centre listing is **not** proof that a batch is currently open; batch availability requires explicit current evidence.
5. **Tier 5 — Reputable Secondary Learning Sources**
   - Used only for supplemental `related_learning_option` suggestions when official PMKVY pathways are unavailable or partial. Never labelled as `pmkvy_association_confirmed`.

## Verification States
- `supported`: Explicitly confirmed in a retrieved official/relevant source.
- `partially_supported`: Related or partial information found; key specifics missing.
- `conflicting`: Retrieved sources disagree.
- `not_found`: Researched in retrieved sources but not present.
- `unavailable`: Source could not be accessed or inspected (e.g., gated/login/timeout).
