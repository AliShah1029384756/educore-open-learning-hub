# EduCore Recovery & Curation Log

Updated: 2026-12-18

## Recovery baseline

Historical GitHub snapshots show that the main dataset expanded substantially over time:

| Snapshot | Subjects | Resource entries |
|---|---:|---:|
| Earlier historical snapshot | 43 | 124 |
| Expanded snapshot | 48 | 219 |
| Later expansion | 49 | 397 |
| Current main dataset at audit | 53 | 423 |

The current supplemental dataset contains 8 subjects and 24 resource entries. The application also contains curated additions in `app.js`; 15 additional curated subjects (47 resource entries) are added after category-aware merging. The pre-follow-up merged inventory was **79 subject placements and 334 unique resource destinations**. After the IT and University expansion in the follow-up section below, the merged runtime inventory is **87 subject placements and 387 unique resource destinations** (counted from `data.json`, `subjects.json`, and the curated additions/enrichment in `app.js`).

A historical comparison identified 46 resource entries whose URLs were absent from the current main `data.json` snapshot; 45 historical entries remain absent from the current merged inventory after this recovery pass. Four suitable historical learning resources have been recovered or replaced with current authoritative destinations: GeeksforGeeks DSA, the Yale-hosted Operating System Concepts exercises, Zainematics mathematics lessons, and FreeScienceLessons science videos. The remaining historical links are not restored wholesale: some are generic search-result pages, repeated links, or links that require individual availability and relevance checks. Recovery should prefer direct, reputable resources and preserve the source context.

## Changes in this implementation branch

- Corrected the curated category mappings for `entry-test` and `special-education`.
- Connected orphaned research additions to the University track.
- Added a dedicated `skills-it` category and connected career/productivity and digital-skills additions.
- Added goal-based homepage entry points for Matric/O-Levels, FSc/ICS/I.Com, entry tests, university, primary/parents, IT skills, and teachers/tutors.
- Changed homepage totals to load dynamically and count unique resource URLs rather than repeated placements of the same destination.
- Added a Top Sources section to the Materials Library with official or established resources: eLearn.Punjab, MIT OpenCourseWare, OpenStax, MDN, PhET, Purdue OWL, and Kaggle Learn.
- Expanded University coverage with engineering, medical/allied health, law/legal research, humanities/social sciences, and additional business resources.
- Consolidated repeated board-wide PCTB, Sabaq and past-paper links into shared subject hubs; consolidated repeated intermediate-wide notes/past-paper links; consolidated generic university textbook/course/student-pack links. Removed generic repeated entry-test search links and kept the official NTS destination under the NTS track only.
- Updated the data-format guide to reflect current category identifiers.

## Curation notes

- A resource count is a count of unique destinations, not the number of times a link is cross-listed under different subjects.
- Do not add filler merely to meet a minimum resource count.
- Do not restore historical links solely because they existed in an earlier commit.
- For Pakistan-specific legal study, Pakistan Code is a federal-law discovery source; learners should verify applicable provincial laws and consult the relevant Gazette or official source when accuracy is critical.
- Clinical/medical resources are for education and revision, not a substitute for supervised training or professional clinical guidance.

## Next validation work

1. Check external destinations and remove or repair broken links.
2. Consolidate repeated board-wide past-paper and textbook links where they add no subject-specific value.
3. Review the remaining historical-only resources individually before recovery.
4. Test homepage category filters, Materials Library filters, mobile layouts, and GitHub Pages deployment.


## Follow-up improvements — 2026-12-18

- Expanded the IT & Digital Skills persona from two broad curated subjects to eight focused learning subjects covering web development, programming, data analysis, cybersecurity, cloud/DevOps, AI literacy, freelancing, and productivity. Each new track now has at least five starter destinations, matching the hub's minimum-content threshold.
- Added two further learning destinations to each of the 18 University subjects, covering core texts, official documentation, open courseware, practical exercises, and Pakistan's federal legal information portal where relevant.
- Added a dedicated IT & Digital Skills learning path with a four-step beginner progression.
- Centralized the repeated PapaCambridge archive destination under one Cambridge archive subject and the repeated Punjab University archive destination under one commerce/arts archive subject. Subject-specific past-paper links remain in their relevant subjects.
- Standardized the school and college shared exam-resource subjects under the name "Past Papers & Board Resources". The audit found one school-wide hub and one intermediate-wide hub in the current dataset; the subject-specific past-paper links were not removed.
- Kept the homepage statistics runtime-generated. The resource KPI is explicitly labelled as **unique resource links**; cross-listed URLs count once, while the subject count is based on merged subject entries.
- Hardened the shared site-shell theme preference handling for browsers where local storage is unavailable and close the mobile navigation menu when returning to desktop width.

## Validation results — 2026-12-18

- `EduCore Quality Check`: passed, including learning-data validation and JavaScript syntax checks.
- `EduCore External Link Check`: passed on the merged commit.
- GitHub Pages was fetched after merge for the homepage, Materials Library, Learning Paths, and About page. The pages returned successfully and the published homepage includes the seven persona entry points. The fetch-based check does not exercise mobile interactions or browser console errors; those still need a real browser session.
- External link workflow passed, but automated link checks cannot guarantee the long-term availability or educational quality of every third-party resource.

- Added an explicit IT & Digital Skills icon and bilingual category label in the category navigation.
