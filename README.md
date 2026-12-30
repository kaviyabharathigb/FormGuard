# FormGuard

Check photos and PDFs in your browser and download a separate copy. The app offers editable examples, local checks and a manual clarity review. Confirm the real rules on your application portal.

[Open FormGuard](https://kaviyabharathigb.github.io/FormGuard/)

## Run locally

Use a recent Node.js with native TypeScript stripping. Development was verified with Node 26 and npm 11.

```sh
npm ci
npm run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

Open [FormGuard](http://127.0.0.1:5173/). Choose an example or edit the portal limits. Use a synthetic JPEG or PNG up to 10 MB and 12 megapixels (maximum 8,192 pixels per side) with the required proportions. Review the measurements, prepare a copy and confirm clarity before download. Transparent PNG pixels become white. Changing rules or resetting clears the current selection.

Choose **PDF**, set the maximum in decimal KB and select an unlocked PDF up to 10 MB. Click **Check and compress**. Files within the limit retain their original bytes. Oversized files get a lossless compression attempt. Interactive forms and detected signatures are excluded from compression. Review the downloaded pages before submitting.

## Scan portal instructions

Choose Photo or PDF, then **Scan instructions**. Select a tightly cropped English JPEG or PNG screenshot showing one requirement. Compare the source with the recognized text, correct any numbers, check the review box and apply. Photo rules use width × height in pixels and maximum KB. PDF rules use maximum KB only. MB converts to 1,000 KB. Verify format, minimums and other constraints separately.

Vite stages local Tesseract assets in ignored `public/ocr/`. Deploy the full `dist/` directory including `ocr/`.

## Application profiles

Choose **Profiles**, enter a non-personal label, select JPEG, PDF or both, and check the limits against the application portal. The editor starts with the current requirements, including confirmed OCR values. Photo size uses bytes and PDF size uses decimal KB. **Save and apply** starts a fresh check. Use **Saved profiles** and **Update and apply** to reuse or edit one.

Profiles persist in this browser on the same site. The app saves labels and requirements only. Reset exits the profile and clears session files. Delete a saved profile from the editor. Clearing site data removes all profiles.

## Document readiness

Open **Readiness** to see the current photo and PDF checks together. Use **Open Photo** or **Open PDF** to address failed or pending checks. Confirm photo clarity and review every downloaded PDF page yourself. Profiles include required documents and the application label. General mode includes both main groups by default. Additional files appear in either mode. Reset or refresh clears the session.

Choose **Download report (.txt)** for a dated snapshot including measurements, limits and suggestions. The report omits filenames, document contents and OCR text. Download again after any changes.

## Package multiple files

Open **Package** to select the main files or add up to six extra photos, signature images or PDFs. Profile requirements stay selected. Extras last for this session only. Adjust each limit before preparing the file. Signatures use a JPEG or PNG you provide and fit within a white canvas without cropping. Check every stroke and review every PDF page.

Choose **Review package** and resolve any pending or failed checks. **Download package (.zip)** includes numbered copies and readiness.txt. This archive is unencrypted. Files may retain metadata. Keep it private and extract the files for portals that require separate uploads.

## Usability sessions

Run `node test/make-samples.mjs` with Chrome installed before the sample tests. This generates synthetic practice files in `docs/usability/`.

## Verify

With the dev server running, use `node test/mobile-browser.mjs` for touch layouts and `node test/samples-browser.mjs` for the practice pack. Set DAY13=1 when running the mobile test to refresh screenshots.

Run `node test/package-browser.mjs` against the local Vite server to verify the downloaded ZIP and review gates.

Run `node test/profile-browser.mjs` with Vite running to check profile persistence, switching, report scope and deletion.

- Run `node test/ocr-browser.mjs` with the development server running for English OCR and confirmation checks. Set `$env:PREVIEW="1"` in PowerShell after a build to test the production bundle instead.
- `npm test` runs readiness, OCR parsing, rule, PDF and image validation regressions using synthetic data.
- `npm run build` type-checks and builds into `dist/`.
- With the server running and Chrome installed, use `node test/browser.mjs` for the desktop and mobile workflows. Set CAPTURE=1 only to refresh the evidence screenshots.

## Release

[Contributor guide](AGENTS.md) · [Deployment](docs/evidence-pack/07-ship.md) · [CI](docs/evidence-pack/08-automate.md)
