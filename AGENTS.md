# Repository Guidelines

## Scope and structure

FormGuard is a solo, 15-day challenge project. Work only inside this repository. Keep the project overview in `README.md`, research and design decisions in `docs/`, and stage records in `docs/evidence-pack/`. Source lives in `src/` and tests in `test/`. Use `npm ci`, `npm run dev`, `npm test` and `npm run build`. See the README for Chrome checks.

## Product rules

Keep document processing in the browser. Do not transmit document contents, extracted text, filenames or previews to external services. Avoid persistent document storage by default. Preserve original files and produce separate downloads. Verify output size, format and dimensions before marking a requirement as passed.

Treat example application rules as editable examples. Show where a requirement came from. Flag uncertain OCR results for human review. Never promise acceptance or silently change identity details.

## Development and testing

Keep changes focused on one issue. Prefer small TypeScript modules for validation once the stack is confirmed. Separate validation from rendering so boundary cases can be tested without a browser.

Use synthetic fixtures. Test exactly at a size limit, one byte above it, empty files, misleading extensions and unreadable input. Check keyboard navigation and narrow screens. For bug fixes, capture the failing case before implementing the fix.

## Evidence and Git

Record the prompt, visible model settings, human decisions, verification and limitations for each stage. Mark unknown settings as unknown. Separate observed evidence from hypotheses. Never commit personal documents, private interview notes, credentials or unredacted screenshots.

Review `git status --short` and `git diff --cached --check` before committing. Use short imperative subjects. Include the problem, verification and relevant screenshots in pull requests. Publish only with the owner's approval.
