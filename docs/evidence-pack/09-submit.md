# Day 30 · Challenge submission pack

## Project

**FormGuard** helps students and job seekers prepare application photos, signatures and PDFs against requirements they enter or extract from screenshots. Files remain in the browser. The applicant confirms document matches and reviews every output before download.

## Submission links

- Live app: https://kaviyabharathigb.github.io/FormGuard/
- Public repository: https://github.com/kaviyabharathigb/FormGuard
- Evidence Pack: [PDF](FormGuard-Evidence.pdf) and [stage notes](.)
- CI and deployment history: https://github.com/kaviyabharathigb/FormGuard/actions
- Contributor guide: [AGENTS.md](../../AGENTS.md)

## Verification snapshot

- 68 unit tests passed with `npm test`.
- Production build passed with `npm run build -- --base=/FormGuard/`.
- All 13 browser scripts passed, including selectable PDF text, cross-page search, mixed document batches and privacy checks.
- Volunteer-kit check passed.
- Release-readiness checks used Chrome at 360 px with touch emulation and 1366 px desktop. No physical phone test is claimed.
- Build output includes existing non-blocking `lucide-react` client-directive warnings.

## Demo path

1. Open the live app and select **Upload together**.
2. Upload the practice photo, signature and PDF from `docs/usability/`.
3. Review role suggestions and choose **Prepare matched files**.
4. Open **Review package**. Preview the photo and signature, then use **Preview PDF** to select text and search for a phrase on page two.
5. Confirm each document and download the ZIP.

Use synthetic practice files for the recorded demo. Do not show personal application documents, participant responses, local paths or private session records.

## Judging criteria evidence

| Criterion | Evidence |
|---|---|
| Lifecycle coverage and depth | Stage notes 01–08 plus this release and submission record |
| Codex capability use and fit | Evidence Pack records, regression tests, browser automation, generated documentation and deployment checks |
| Model and reasoning discipline | [Model usage record](model-usage.md). Unknown settings remain marked unknown |
| Working result and craft | Live app, CI history, test suite and user-reviewed document flows |
| Problem worth solving | Problem statement, competitor research and survey record |

## Outstanding caveats

Survey responses are discovery data, not proof of demand or usability. The PDF viewer can select text embedded in a PDF. Scanned pages still need OCR. Portal acceptance is not guaranteed. Model settings for recent days remain unconfirmed where the session record did not expose them.

The external challenge form has not been submitted. This repository contains the materials and links needed to complete that submission.