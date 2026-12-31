# 08 · Automate

## Day 14 · 30 December 2026

For the [Day 14 request](07-ship.md), Codex added [the workflow](../../.github/workflows/pages.yml) in [e42cabd](https://github.com/kaviyabharathigb/FormGuard/commit/e42cabd). The Day 16 audit recovered the configured model gpt-6.3-astra and low reasoning effort.

Pull requests, main pushes and manual runs install locked dependencies with Node 26, run unit tests and build with `--base=/FormGuard/`. The runner generates synthetic fixtures, waits for Vite and runs every `test/*browser.mjs` script against the development server.

Only successful main pushes and manual main runs can deploy. The deploy job receives Pages and identity token permissions. It publishes only the built dist directory. A failed check blocks publication. To recover from a bad release, revert the offending commit through a reviewed change and verify the new deployment.

[First deployment run](https://github.com/kaviyabharathigb/FormGuard/actions/runs/52753013058) passed both verify and deploy in 1 minute 32 seconds. See [live checks](07-ship.md).
