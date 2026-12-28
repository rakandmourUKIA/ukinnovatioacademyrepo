# Admin Workflow Audit

Reviewed locally on 28 December 2026. Production was not modified or deployed.

## Findings Corrected

| Priority | Finding | Correction |
| --- | --- | --- |
| High | Failed legacy page loads could open default content, allowing accidental overwrite. | Only an actual 404 starts with defaults; other failures block editing and provide retry. Invalid saved JSON is rejected. |
| High | Block editing and duplication could silently drop malformed saved content. | Admin parsing rejects malformed blocks and duplicate IDs, preserves unknown fields, and stops before editing or copying invalid content. |
| High | Leaving an editor could discard unsaved changes. | Both page editors now confirm navigation, warn on browser exit and block route changes during saving. Edits made during a save remain unsaved instead of being overwritten by the response. |
| High | Renaming or removing a category could break existing course assignments. | Renames update associated courses in the same save; deleting a category used by courses is rejected. |
| Medium | Edit dialogs closed before the API save finished, losing input on failure. | Course, category, person, navigation, ticker and enrolment dialogs close only after success; failures retain inputs with an inline error and retry. Duplicate submissions are blocked. |
| Medium | Contact messages, biographies and enrolment information were difficult to read or caused unwanted navigation. | Same-page detail readers show full text with paragraph spacing, wrapping and copy controls. Email and course names no longer unexpectedly launch another page or application. |
| Medium | Duplicate categories and oversized inputs could cause server errors. | Server validation now checks supported field lengths, prices, message sizes and page JSON before saving. Course title and slug limits match the API. |
| Medium | Repeated page duplication reused a slug; draft and fixed-page links could point to invalid routes. | Copies receive distinct addresses; drafts have no public-page link; built-in pages use their correct routes and cannot be renamed or deleted. |
| Low | Admin login failed for harmless email casing or surrounding spaces. | Email matching is now case-insensitive and whitespace-tolerant. |
| Low | Large lists were difficult to scan. | Search, result counts and empty-search states added to courses, pages, contact messages and enrolments, with responsive table containers and labelled action icons. |

## Verification

- Backend: 24 passing xUnit tests, including isolated admin workflow regressions.
- Frontend: 23 passing regression tests covering save failures, duplicate submission prevention, safe page loading, lossless block parsing and unsaved-change guards.
- Local API integration: 74 passing checks covering authorization, CRUD, validation, publishing and enrolment decisions. Disposable fixtures are removed afterward.
- Browser checks: full contact reader at desktop and narrow widths, duplicate-category error retention, unsaved-change cancel and discard, two distinct copies of one page, course search reset and enrolment details/status filtering.
- Docker API and web production images build successfully. Existing Angular bundle-budget and Quill CommonJS warnings remain.
- A local database backup and table-level row counts/fingerprints were captured before testing. After fixture cleanup and container restart, all 13 tables and 138 original records match that baseline exactly (zero changed tables). No schema migrations were added.

Run the committed regression suites with `dotnet test` from `api/` and `npm ci && npm test` from `web/`.

## Outstanding Separate Work

This is an admin workflow pass, not a complete security certification. Customer password recovery remains a separate high-priority issue: it needs verified mailbox ownership and single-use reset tokens. It was not changed in this admin-focused pass.
