# FormGuard

**Check your application files before you upload them.**

[Open FormGuard](https://kaviyabharathigb.github.io/FormGuard/) · [Codex Evidence Pack](docs/evidence-pack/) · [Download the PDF](docs/evidence-pack/FormGuard-Evidence.pdf) · [CI runs](https://github.com/kaviyabharathigb/FormGuard/actions)

A photo can fit an 80 KB limit and still fail because it has the wrong dimensions or format. FormGuard shows which check failed, prepares a separate copy and asks you to review it. Students and job seekers can check several files against one application profile.

![A sample PNG passes the byte limit but fails the JPEG and pixel checks](docs/evidence-pack/example.png)

## Upload together

Open **Upload together** or **Package**. Select or drop JPEG, PNG and PDF files in one or more batches. Each file can be up to 10 MB. The package holds a main photo, a main PDF and six extra documents in any mix.

Review the thumbnails, file types and limits. FormGuard compares image proportions with your rules and looks for colour or dark marks on a light background. These clues can be misleading. Correct a type or remove individual files before choosing **Prepare matched files**. Unreadable inputs are listed separately. Use Scan instructions for portal screenshots.

Matching empty slots fill first. Existing uploads stay in place. New extras inherit the active limits for their type. Check every file before downloading the ZIP in Readiness. Source names appear locally and are excluded from report text and ZIP entry names. Files can still contain metadata.

## Review and download

Open **Readiness** or choose **Review package**. Preview each prepared file and confirm clarity or page review on its card. Choose **Adjust** to crop or pad a photo, edit signature dimensions and size, or change an unlocked PDF limit. A changed copy needs fresh approval. Use **Preview pages** in PDF or **Preview** in Readiness. Navigate with the arrows and zoom from 50% to 300% relative to the fitted width. **Fit width** resets zoom. PDF.js renders one page at a time on your device. Save a copy for a separate viewer if the canvas is inaccessible or a page cannot render.

Save reviewed images individually or download the ZIP after all selected files pass. Your changes carry over to the preparation tabs. Source files stay unchanged.

## Try it with practice files

1. Generate synthetic files with the commands below. Open **Scan instructions** and select `docs/usability/rules.png`. Check the extracted 300 × 400 pixels and 80 KB against the screenshot.
2. Apply and confirm the rules. Select `photo.png`, wait for automatic correction and check the JPEG for clarity.
3. Open **Package**, deselect the main PDF and add `signature.png` as a signature. Wait for automatic fitting and confirm that every stroke is visible.
4. Review the seven checks. Download the ZIP and open the two JPEGs and `readiness.txt`.

## Scan several requirements

Open **Scan instructions** from Photo or PDF. Use one labelled English rule per type. Repeated labels share a draft. Conflicts need manual entry. Rows naming several types together are skipped. Compare each result with the screenshot before applying. Check the rows you want and choose **Apply reviewed rules**. Applying a main rule clears its previous file. Each approved signature adds a new entry in Package. Unchecked drafts are discarded.

To generate a three-row practice screenshot with Vite running, use `$env:SAMPLE17='1'` and then `node test/ocr-browser.mjs` in PowerShell. Select `docs/usability/multi-rules.png`.

If you selected portal instructions as your photo and the proportions fail, choose **Scan this image for rules**. Cancelling returns to the photo check.

## Fit a photo to a different shape

Select a JPEG or PNG. FormGuard keeps compliant JPEGs unchanged. Otherwise it fits the full image, adds white padding when needed and tries progressively stronger compression until a verified JPEG fits. Check clarity and portal border rules. Choose **Adjust framing** for manual changes. The same editor is available for extra photos in Package.

- **Crop to fit** fills the target without stretching. Drag the After preview or use the position sliders. Zoom from 100% to 400%. Only the visible part is exported.
- **White padding** retains the complete image. Zoom from 25% to 100% and position it in the available space. Confirm the portal accepts borders.
- **Apply and verify JPEG** prepares a separate file and checks its dimensions, format and byte size. Inspect the full-size output for clarity. **Adjust framing** clears the previous review. In manual mode, if the normal settings cannot reach the limit, you can opt into stronger compression. It may blur faces or text. If the file is still too large, download stays blocked and the original remains available.

## Other workflows

- **Signature** fits the full image with white padding on upload. Adjust dimensions or the byte limit to regenerate it. Inspect every stroke before approval.
- **PDF** automatically checks unlocked files up to 10 MB and tries lossless compression when needed. Interactive forms and detected signatures are excluded from compression. Change the maximum KB to check again. Some PDFs will remain over the limit. Review every page before including the file in a package.
- **Profiles** saves reusable limits and labels in this browser. Choose a non-personal label. Clearing site data removes saved profiles.
- **Readiness** counts ready files and suggests the next document to check. Failed files take priority over pending ones. Download the report or include it in a package with up to six additional documents.

## Privacy and limits

Files and English OCR are processed locally. The browser fetches app assets from GitHub Pages. Downloads can retain metadata and ZIP files are unencrypted. Keep them private. Confirm portal rules yourself, especially units and strict limits. Passing these checks cannot guarantee acceptance.

## Run locally

Use Node 26, npm 11 and Google Chrome. From the repository root run

```sh
npm ci
node test/make-samples.mjs
npm run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

Open [the local app](http://127.0.0.1:5173/). With Vite running, use a second terminal for `npm test` and `npm run build`. Run all nine Chrome scripts in PowerShell with

```powershell
foreach ($file in Get-ChildItem test/*browser.mjs) {
  node $file.FullName
  if ($LASTEXITCODE) { throw $file.Name }
}
```

In Bash use `for file in test/*browser.mjs; do node "$file" || exit 1; done`.

## Architecture and deployment

React and TypeScript handle the interface. [Rule checks](src/rules.ts), [OCR parsing](src/extract.ts) and [package assembly](src/bundle.ts) are separate modules. Vite stages the OCR assets in `public/ocr/`. The [workflow](.github/workflows/pages.yml) builds for `/FormGuard/` and deploys the entire `dist/` directory after successful checks on main.

[Contributor guide](AGENTS.md) · [Release checks](docs/evidence-pack/07-ship.md) · [Automation](docs/evidence-pack/08-automate.md)
