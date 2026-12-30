# FormGuard · Codex Evidence Pack

[Live app](https://kaviyabharathigb.github.io/FormGuard/) · [Evidence PDF](FormGuard-Evidence.pdf) · [Source and setup](../../README.md) · [Guide for contributors](../../AGENTS.md)

FormGuard helps students and job seekers prepare photos, signatures and PDFs against limits set by an application portal. It checks the prepared copies in the browser and requires human review before export.

## How to read the record

The stages below follow the challenge form. Design falls under Plan. Day numbers identify project milestones. Prompts are excerpts from the developer's requests. Only aggregate survey counts and generated examples are included.

Codex assisted with research, planning, code changes, browser checks, debugging, release automation and documentation. The project log does not capture the model IDs or reasoning-effort settings for Days 1-15. Both are recorded as unknown throughout. No model comparisons or effort savings are claimed.

## 1. Understand

**Day 1** · Prompt excerpt

> Research existing competitors, identify market gaps and document how FormGuard can stand out.

Students and job seekers can hit a file limit after already fixing the dimensions. In the Day 15 Google Forms summary, 9 of 10 who answered the retry question reported retrying. Of 11 submissions, four picked PDF preparation, three resizing and three gathering documents. This small discovery survey cannot establish product impact.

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

The demo checks an 80 KB limit, prepares a photo and signature, and reaches seven passed checks. Opening the downloaded ZIP confirmed two JPEG files and readiness.txt. No volunteer outcome is claimed.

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
