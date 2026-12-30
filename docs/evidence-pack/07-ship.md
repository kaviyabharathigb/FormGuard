# 07 · Ship

## Day 14 · 30 December 2026

> Let's start Day 14 of FormGuard. Create a public GitHub repo, set up CI/CD, run all tests, deploy the app and give me the live URL. Check Google Form responses in your own browser and update the Codex Evidence Pack. Keep ShopLedger untouched.

The developer requested public access. Codex selected a static deployment because the browser processes files locally. The initial public snapshot is [1750ad3](https://github.com/kaviyabharathigb/FormGuard/commit/1750ad3). Earlier work was local and had no individual commits.

An initial whole-directory publication request was rejected during approval review. The release uses an explicit file list. Research records, local screenshots and participant files stay outside the release. The tests generate their own sample data.

## Verification

On Windows, 50 tests passed with `npm test`. All eight Chrome scripts passed, including OCR, PDF, mobile layout, accessibility, profiles and ZIP checks. The TypeScript and Vite build passed with a lucide-react directive warning. The survey still had 11 responses. These are discovery responses, not usability results.

[Live FormGuard](https://kaviyabharathigb.github.io/FormGuard/) returned HTTP 200. The browser rendered photo requirements and switched to “Prepare your PDF”. The icon, JavaScript, CSS, OCR worker, English data and WASM loader returned 200. Full document processing was exercised in local and CI tests. The live check covered navigation and asset availability only.

Next, run a volunteer session using synthetic files before submitting the challenge.
