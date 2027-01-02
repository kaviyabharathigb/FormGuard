# FormGuard · Codex Evidence Pack

[Live app](https://kaviyabharathigb.github.io/FormGuard/) · [Evidence PDF](FormGuard-Evidence.pdf) · [Source and setup](../../README.md) · [Guide for contributors](../../AGENTS.md)

FormGuard helps students and job seekers prepare photos, signatures and PDFs against limits set by an application portal. It checks the prepared copies in the browser and requires human review before export.

## How to read the record

The stages below follow the challenge form. Design falls under Plan. Day numbers identify project milestones. Prompts are excerpts from the developer's requests. Only aggregate survey counts and generated examples are included.

The Day 16 audit matched 32 context records to 30 distinct turns in one local Codex session. All recorded gpt-6.3-astra with low reasoning effort. Applied settings agreed throughout. Page 6 explains the method and limits.

## Day 16 model audit

From the first Day 1 setup request through the Day 16 audit request, group turn_context records by turn_id. Compare model and effort with the latest preceding thread_settings_applied model and reasoning_effort. All 32 comparisons agreed. Days 5 and 14 each had a repeated context for one turn.

| Milestones | Work including follow-ups | Distinct turns |
|---|---|---:|
| 1 | Setup, research and survey | 8 |
| 2-3 | Planning and design | 3 |
| 4-10 | Implementation | 7 |
| 11-12 | Testing and review | 4 |
| 13-14 | Mobile checks and release | 2 |
| 15 | Documentation and follow-ups | 5 |
| 16 | Evidence audit | 1 |

The records establish configured settings. They do not establish why the setting was chosen, whether it was a default, or whether another effort level would improve outcomes. No model switch or cost comparison was observed.

Verification varied by task. OCR edge cases used failing parser tests. Profile conflicts used a second browser write. The release used automated checks and a live navigation check. These outcomes cannot be attributed to the effort setting alone.

For future work, record the task risk, chosen setting and reason before starting. Document any change alongside a reproducible check. Raw session data and identifiers stay private.

## 1. Understand

**Day 1** · Prompt excerpt

> Research existing competitors, identify market gaps and document how FormGuard can stand out.

In the Day 16 Google Forms summary, 11 of 12 who answered the retry question reported retrying. Among 13 submissions, PDF preparation, resizing and finding documents each received four selections. This small discovery survey cannot establish product impact.

Codex compared local checks and package tools. The design pairs a screenshot of one portal rule with explicit confirmation, then checks the resulting files together.

[Vytra comparison](https://vytra.in/forms/) · [Toolyconvert](https://www.toolyconvert.com/application-kit)

## 2. Plan

**Days 2-3** · Prompt excerpt

> Prepare the PRD, MVP features, tech stack, user stories, acceptance criteria and Codex Evidence Pack.

The developer chose a 15-day solo build. Codex mapped the workflow from a portal rule to a reviewed copy. React and TypeScript keep the interface and validation logic separate. Processing stays in the browser.

A 300 by 400 photo can still exceed 80,000 bytes. Check both constraints independently. Require human confirmation of extracted limits and visual quality before packaging.

[Rule checks](https://github.com/kaviyabharathigb/FormGuard/blob/main/src/rules.ts) · [Readiness logic](https://github.com/kaviyabharathigb/FormGuard/blob/main/src/readiness.ts)

## 3. Build

**Days 4-10** · Prompt excerpt

> Implement OCR-based requirement extraction from application screenshots with manual confirmation

The developer requested photo and PDF checks, profiles and multi-document downloads. Codex implemented local English OCR, editable limits and an explicit review step. Profiles retain requirements. Document contents stay in the session.

A signature fits on a white canvas. A PDF gets a lossless compression attempt if needed. The package combines reviewed copies with a text report. A failed or pending requirement blocks export.

[OCR implementation](https://github.com/kaviyabharathigb/FormGuard/blob/main/src/Scan.tsx) · [ZIP assembly](https://github.com/kaviyabharathigb/FormGuard/blob/main/src/bundle.ts)

## 4. Test

**Day 11** · Prompt excerpt

> Run comprehensive tests across all features, cover edge cases

Five of eight new edge cases initially failed in the Day 11 record. A rule in millimetres could be read as pixels. The parser now leaves ambiguous limits for review. Profile loading rejects case-insensitive duplicate labels.

Codex added synthetic regressions and checked the browser workflow. The release passed 50 unit tests and eight Chrome scripts, including touch layouts, OCR and ZIP contents.

[Edge cases](https://github.com/kaviyabharathigb/FormGuard/blob/main/test/edges.test.mjs) · [Practice workflow](https://github.com/kaviyabharathigb/FormGuard/blob/main/test/samples-browser.mjs)

## 5. Review

**Day 12** · Prompt excerpt

> Review the code, privacy and accessibility

A stale profile editor could overwrite another tab's changes. Codex reproduced the conflict, checked the saved snapshot before writes and added a regression. This check is not an atomic lock.

The save helper now selects only approved fields. PDF headings and file-card labels were corrected. Automated accessibility checks cover selected states. Screen-reader usability still needs human review.

[Privacy tests](https://github.com/kaviyabharathigb/FormGuard/blob/main/test/privacy.test.mjs) · [Browser review](https://github.com/kaviyabharathigb/FormGuard/blob/main/test/review-browser.mjs)

## 6. Document

**Days 13 and 15** · Prompt excerpt

> Finalize and publish the sanitized Codex Evidence Pack, polish the README

Codex converted the application workflow into a synthetic demo, setup instructions and a reproducible walkthrough. The developer requested a public evidence pack. Only aggregate findings and generated examples appear here.

The Day 15 demo checks an 80 KB limit, prepares a photo and signature, and reaches seven passed checks. Opening the downloaded ZIP confirmed two JPEG files and readiness.txt. No volunteer outcome is claimed.

[Run instructions](https://github.com/kaviyabharathigb/FormGuard/blob/main/README.md) · [Fixture generator](https://github.com/kaviyabharathigb/FormGuard/blob/main/test/make-samples.mjs)

## 7. Ship

**Day 14** · Prompt excerpt

> Create a public GitHub repo, set up CI/CD, run all tests, deploy the app and give me the live URL.

The developer authorized public release. Codex published an explicit file list after the whole-folder approach was rejected. Source history starts with snapshot 1750ad3. Earlier milestones were local and have no individual commits.

GitHub Pages served the interface and OCR assets. A browser check opened the PDF workflow. The app cannot guarantee portal acceptance. ZIP files are unencrypted and may retain metadata.

[Try FormGuard](https://kaviyabharathigb.github.io/FormGuard/) · [Release checks](https://github.com/kaviyabharathigb/FormGuard/blob/main/docs/evidence-pack/07-ship.md)

## 8. Automate

**Day 14** · Prompt excerpt

> set up CI/CD, run all tests

Codex configured GitHub Actions to install locked dependencies, test, build for /FormGuard/ and run Chrome against Vite with synthetic data. Pull requests verify changes. Deployment permissions belong to the deploy job.

Run 52753013058 passed verification and deployment in 92 seconds. Only successful main pushes or manual main runs can publish. A failed check blocks release.

[Workflow](https://github.com/kaviyabharathigb/FormGuard/blob/main/.github/workflows/pages.yml) · [Successful run](https://github.com/kaviyabharathigb/FormGuard/actions/runs/52753013058)

## Reproduce the result

Follow the [setup and test instructions](../../README.md). Generate the practice files and run `node test/samples-browser.mjs`. Compare the original and prepared image, review the signature and inspect the archive with `node test/package-browser.mjs`.

## Day 17 · Local OCR extension

> Improve OCR to extract multiple document requirements from one screenshot

The Day 17 request was to extract multiple document requirements from one screenshot. Codex separated labelled rows before parsing numbers. Each checked row applies independently. Editing a field clears that row's confirmation. A signature adds a new Package entry.

The local turn context and applied settings both recorded gpt-6.3-astra with low reasoning effort. The session inherited this configuration. No selection rationale was recorded. The main risk was assigning one document's limit to another, so verification covered both parsing and the applied values.

All 56 unit tests and eight Chrome scripts passed locally. The build passed with existing lucide-react warnings. At 360 px the OCR test read a 300 x 400 photo at 80 KB, a 240 x 90 signature at 40 KB and a PDF at 250 KB. Editing the signature to 42 KB set its package limit to 42,000 bytes. Applying only the PDF on a second scan preserved the signature.

Use one labelled English rule per type. Repeated labels share a draft. Conflicts need manual entry. Rows naming several types together are skipped. Compare each result with the screenshot before applying.

On 30 December 2026, Google Forms still showed 13 submissions on 30 December 2026. Of 12 people answering the retry question, 11 reported retrying. Resizing, PDF preparation and gathering documents each received four selections. These are discovery responses.

[Parser regressions](../../test/extract.test.mjs) · [Chrome checks](../../test/ocr-browser.mjs)

## Day 18

> Prepare real-user testing, collect feedback, improve usability

Google Forms held 13 discovery responses on 30 December 2026. Eleven of 12 respondents reported retries. Seven of 13 last checked file details on their device. Preparing a PDF, resizing and gathering documents received four selections each. The session log had zero participant rows. Completion and ease scores remain unknown.

A project screenshot showed an instruction image in the portrait checker. Its 1100 by 160 dimensions failed the required 300 by 400 check. This is one observed input mix-up. The reason is unconfirmed.

The local preview distinguishes instructions from portraits before selection. When proportions fail, Scan this image for rules opens local OCR on the same file. Cancel returns to the original check. The user still has to review the extracted values.

The volunteer kit includes synthetic documents, a plain-text fallback and a feedback sheet. Three tasks work on the public version. A fourth tests multi-document rules locally. Participants choose whether to return a summary privately. No invitations were sent.

The new mobile regression failed before the change and passed afterward, including cancel, retry and confirmation. All 56 unit tests and eight Chrome scripts passed. The build passed with existing lucide-react warnings. The feedback sheet passed a 320 px check for consent, reply generation and no HTTP requests during entry.

Day 18 turn context and applied settings agree on gpt-6.3-astra with low reasoning effort. The selection reason was unrecorded. Codex checked the survey, prepared the kit and tested the recovery path. Volunteer validation remains pending.

[Recovery regression](../../test/samples-browser.mjs)

## Day 19

> Check the latest Google Form responses, implement feedback, run all tests, deploy the Day 17 and 18 improvements and update the Codex Evidence Pack.

Google Forms still showed 13 discovery responses. Four people picked gathering documents, four picked resizing and four picked PDF preparation. Eleven of twelve who answered the retry question had retried. No volunteer sessions were logged. The effect on completion rates is unknown.

The dashboard now counts ready files separately from individual checks. It points to a failed file first, then an unfinished one. A file counts only when it passes the same checks used to unlock ZIP download. The empty state links to Package.

This release combines Day 17 multi-document OCR, Day 18 screenshot recovery and Day 19 readiness changes. Only checked rules apply. A mistaken upload can be reused for OCR without selecting the file again. The updated study kit is kept locally.

Codex ran 57 unit tests, eight Chrome scripts and a production build. The readiness regression covers empty, pending, failed and completed states. The offline study sheet was checked at 320 px and its seven-file archive was verified separately.

The recorded turn context and applied settings agreed on gpt-6.3-astra with low reasoning effort. No model change was recorded. The main risk was counting a document as ready before review, so the counter reuses the package eligibility check.

GitHub Actions verified and deployed c446138 to Pages. On 31 December 2026, Chrome tests against the public URL passed screenshot recovery, multi-rule OCR, selective approval and ZIP downloads at 360 and 1366 px.

An initial browser run caught duplicated advice in the summary and document card. The detailed suggestion now appears only on the card. The affected test passed on rerun.

[Deployment run](https://github.com/kaviyabharathigb/FormGuard/actions/runs/52776383933) · [Readiness tests](../../test/bundle.test.mjs) · [Package workflow](../../test/package-browser.mjs)

## Day 20

> Evaluate the project against all judging criteria, refresh the demo video, check Google Form responses and finalize the Evidence Pack and challenge submission.

### Live walkthrough

On 31 December 2026, a synthetic test on the public site treated a misplaced screenshot as instructions. OCR read the photo, signature and PDF limits. The demonstration explicitly confirmed each draft.

### Verified result

The dashboard moved from one to three ready files. The ZIP contained two JPEGs, a byte-identical two-page PDF and readiness.txt. The report showed 10 passed, 0 failed and 0 pending. The test simulated review confirmations.

### Where preparation stops

At Day 20, JPEG and PNG photos had to match the target proportions. Day 21 adds framing. A 1100 x 160 screenshot cannot become an 800 x 1200 portrait by proportional resizing. A separate 7723-byte JPEG at 800 x 1200 passed all three live checks under an 8000-byte limit. Compression may miss very small targets.

### Evidence boundaries

The survey remained at 13 responses on 31 December. Eleven of 12 reported retries. No volunteer sessions were logged. The demo verifies behavior with synthetic inputs. It cannot establish time savings or acceptance by real portals.

### Codex use

The Day 20 configuration was gpt-6.3-astra with low effort, confirmed against the applied settings. Codex checked public release c446138, compared the PDF bytes, inspected the archive and reviewed the five criteria. No model comparison was performed.

## Day 21

> Implement interactive cropping, zoom, repositioning, optional padding and before/after previews.

The project owner asked why a user needed a correctly shaped photo before using a repair tool. The editor now offers crop or white padding on main and extra photos. Drag, zoom and keyboard controls adjust the frame. Users decide what stays visible and review the encoded result.

The preview and JPEG encoder share one geometry calculation. Chrome tests verified the downloaded pixels, dimensions, size and review reset at 360 and 1366 px. An impossible one-byte target blocked download. All 62 unit tests, nine Chrome scripts and the build passed.

Live Chrome verified both modes at 360 and 1366 px. With stronger compression, a synthetic 600 x 800 PNG became an 800 x 1200 JPEG under 8000 bytes in both modes. Crop used 7788 bytes and padding used 7821. The first CI run timed out on the one-byte check. Allowing 60 seconds for that assertion resolved it.

The session recorded gpt-6.3-astra at low effort. Codex implemented the editor, tested output pixels and verified deployment. The applicant must still check clarity and whether the portal accepts borders.

[Geometry tests](../../test/framing.test.mjs) · [Browser tests](../../test/framing-browser.mjs) · [Release 5690260](https://github.com/kaviyabharathigb/FormGuard/actions/runs/52914645197)

## Day 22

**Goal**
Make photo correction automatic based on the requirements, with manual adjustments optional.

**Design decision**
Keep the entire portrait visible. On upload, fit the image inside the confirmed dimensions and fill gaps with white. Let the applicant crop manually when the portal disallows borders. A compliant JPEG stays byte-for-byte identical.

**Implementation**
Codex connected main and package photo uploads to the same local JPEG encoder. It tries decreasing quality and verifies the format, dimensions and bytes before reporting success. Cancelling a main photo adjustment restores the automatic preview.

**Regression checks**
All 62 unit tests, 10 Chrome scripts and the production build passed. Checks cover unchanged JPEG bytes, invalid uploads, impossible limits, optional edits, screenshot recovery and ZIP packaging.

**Live verification**
A synthetic 600 x 800 PNG uploaded on a 390 px viewport produced an 800 x 1200 JPEG at 7821 bytes under an 8000-byte limit. The test opened the editor after automatic correction, cancelled and decoded the download.

**Limits and attribution**
Strong compression can blur details. The applicant reviews clarity, content and border rules. Portal acceptance is unverified. Exact model and reasoning effort were unconfirmed for Day 22.

[Automatic photo test](../../test/automatic-browser.mjs) ? [Deployment](https://github.com/kaviyabharathigb/FormGuard/actions/runs/52933131612)

## Day 23

**Goal**
Make signature preparation and PDF compression automatic based on the requirements, with manual adjustments optional.

**User control**
Choose a signature in Package or a PDF in either workspace. Change the dimensions or file limit if needed. The app discards the previous review and processes the original again after a short pause.

**Implementation**
Codex connected uploads and rule changes to the existing local image encoder and PDF worker. Signatures fit on white without cropping. Only oversized PDFs enter lossless compression. The worker checks page count, dimensions and rotation.

**Verification**
All 62 unit tests, ten Chrome scripts, the production build and the volunteer kit check passed. Tests include invalid limits, changed requirements, rejected fake PDFs and clearing approval before ZIP export.

**Public release**
Chrome at 360 and 1366 px verified a synthetic signature at 280 x 100 px and a byte-identical in-limit PDF in the ZIP. A separate 12-page PDF went from 2166 to 674 bytes under a 2000-byte limit.

**Limits and attribution**
Some PDFs cannot shrink enough. Detected forms and signed PDFs are excluded from compression. Users check every page and signature stroke. Exact model and effort settings for Day 23 were unconfirmed.

[Package test](../../test/package-browser.mjs) ? [PDF test](../../test/browser.mjs) ? [Deployment](https://github.com/kaviyabharathigb/FormGuard/actions/runs/52943912741)

## Day 24

**Goal**
Build a unified upload flow that automatically detects and prepares photos, signatures and PDFs based on the requirements.

**Design decision**
One selection can fill the main photo, first signature and main PDF. Show the suggested matches, replacement targets and limits together. Require one confirmation before processing because an incorrect guess could replace an existing document.

**Implementation**
Codex connected the batch picker to the existing local processors and readiness checks. PDF headers identify candidates before structural checks. Decoded image proportions are compared with the active dimensions. Unknown roles require a choice.

**Regression checks**
65 unit tests, 11 browser scripts, the build and volunteer kit passed. Duplicate roles block preparation. A browser test exposed a 57 px layout jump. Matching the upload button padding across hover states fixed it. A regression test now checks its height.

**Live verification**
At 360 and 1366 px, deliberately misleading filenames still produced a ZIP with a 300 x 400 JPEG photo, a 280 x 100 JPEG signature, the byte-identical practice PDF and a readiness report.

**Limits and attribution**
Image proportions cannot establish identity or content. Review matches and output clarity. Add duplicate types separately. Exact model and reasoning effort were unconfirmed for Day 24.

[Detection tests](../../test/detect.test.mjs) and [mixed upload test](../../test/unified-browser.mjs) and [deployment](https://github.com/kaviyabharathigb/FormGuard/actions/runs/52946114619)

## Day 25

**Goal**
Improve automatic document detection, support multiple files of each type and make the unified upload experience more intuitive.

**User control**
Add files in several selections. Preview images, see suggested types and limits, correct a guess or remove one file. Valid files survive a rejected input. Existing uploads stay in place.

**Implementation**
Codex added local thumbnail analysis for ink coverage and colour alongside shape matching. Conflicting evidence leaves the choice open. PDF candidates need a header and end marker before the worker checks structure. Matching empty slots fill first.

**Regression checks**
68 unit tests, 11 browser scripts, production build and volunteer kit passed. Coverage includes incomplete PDFs, ambiguous previews, a seven-signature overflow, role corrections, removing a file and keeping source names out of the report.

**Public release**
At 360 and 1366 px, two batches of synthetic fixtures with misleading filenames produced a ZIP with two 300 x 400 photos, two 280 x 100 signatures, two unchanged PDFs and a readiness report.

**Limits and attribution**
The package holds a main photo, a main PDF and six extras. Colour and ink are heuristics. Real-world accuracy was not measured. Exact model and reasoning effort were unconfirmed for Day 25.

[Detection tests](../../test/detect.test.mjs) and [mixed upload test](../../test/unified-browser.mjs) and [deployment](https://github.com/kaviyabharathigb/FormGuard/actions/runs/52949064790)

## Day 26

**Goal**
Build one dashboard to preview, adjust and download prepared documents.

**Design**
Readiness now shares approvals with the preparation tabs. Applicants can adjust photo framing, signature dimensions and size, or an unlocked PDF limit. Edits require a fresh review of that file before ZIP export.

**Implementation**
Codex connected the cards to the existing processors. An accessibility check caught a PDF label mismatch. Synchronizing state before paint fixed a stale review checkbox.

**Checks**
68 unit tests, 12 Chrome scripts, the production build and volunteer kit passed. At 360 and 1366 px the live dashboard test edited all three types and matched individual downloads byte for byte against ZIP entries.

**Limits**
The PDF preview uses the browser viewer. The test checked its local URL, not page rendering. A download is available for manual inspection. Exact model and effort settings for Day 26 were unconfirmed.

[Dashboard test](../../test/dashboard-browser.mjs) and [deployment](https://github.com/kaviyabharathigb/FormGuard/actions/runs/52954961188)

## Day 27

**Goal**
Replace the browser-dependent preview with page controls and verify actual rendering on mobile and desktop layouts.

**Implementation**
Codex integrated PDF.js with a local worker and bundled resources. PDF and Readiness share one viewer. Page changes cancel stale work. The canvas is capped at eight megapixels.

**Checks**
68 unit tests, 13 Chrome scripts, the production build and volunteer kit passed. The dashboard test now checks for ink on the rendered practice page.

**Live verification**
At 360 px with touch emulation and 1366 px on desktop, the test sampled text, white paper and distinct page colours. It checked navigation, 75%, 100% and 125% zoom, fit width and unchanged download bytes.

**Limits**
This was Chrome emulation, not a physical phone test. The canvas has no selectable text. Download the PDF for an accessible reader. Exact model and reasoning effort were unconfirmed for Day 27.

[Rendering test](../../test/pdf-viewer-browser.mjs) and [deployment](https://github.com/kaviyabharathigb/FormGuard/actions/runs/52964553945)

## Day 28

**Goal**
Add selectable text and search to the PDF viewer, then verify it on mobile and desktop layouts.

**Implementation**
PDF.js text spans overlay the rendered page for selection. Search scans embedded document text locally, moves between matching pages and highlights matching spans. Status is announced to assistive technology.

**Checks**
68 unit tests, 13 browser scripts, the production build and volunteer kit passed. The two-page fixture verifies selection, cross-page search, highlighted results, no-match feedback, navigation, zoom and unchanged PDF bytes.

**Live verification**
Chrome touch emulation at 360 px and desktop at 1366 px verified page pixels, text, selection and search. Physical mobile devices were not tested.

**Limits**
Scanned pages without embedded text still need OCR. Search highlights text items containing the phrase. Exact model and effort settings were unconfirmed for Day 28.

[PDF viewer test](../../test/pdf-viewer-browser.mjs)

## Day 29

**Goal**
Run end-to-end release checks across document workflows, accessibility, privacy and deployment.

**Results**
68 unit tests and the production build passed. All 13 browser scripts passed against the live site. The volunteer kit passed. Privacy checks reported zero unexpected external requests. Dashboard accessibility checks passed at both tested layouts.

**Release review**
PDF text selection and search passed at 360 px with Chrome touch emulation and 1366 px desktop. Photo, signature and PDF flows, mixed file packages, download parity and OCR review also passed.

**Limitations**
Mobile checks used browser emulation, not physical devices. The build reports existing non-blocking lucide-react client-directive warnings. Exact model and effort settings for Day 29 were unconfirmed.
