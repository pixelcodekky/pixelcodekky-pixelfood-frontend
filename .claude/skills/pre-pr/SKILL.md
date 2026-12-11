---
name: pre-pr
description: Run every check CI runs (plus bundle budget and clean npm ci), summarise the branch diff and draft a PR description. Run manually as /pre-pr before asking for a push/PR.
disable-model-invocation: true
---

# Pre-PR check

Never push or open a PR from this skill — the user pushes (project settings deny `git push`).

## 1. Local checks (stop at the first failure and fix it)

```bash
npx tsc --noEmit
npm run lint            # must be 0 problems
npm run check:deps      # must print NO CYCLES
npm run format:check
npm run test
npm run build           # main chunk (dist/assets/index-*.js) must stay < 500 KB
```

## 2. Reproduce CI from a clean checkout

Local `node_modules` can hide install problems (a jest-dom peer conflict once broke `main`):

```bash
git worktree add <scratchpad>/ci-check HEAD
cd <scratchpad>/ci-check && npm ci && npm run test && npm run build
git worktree remove --force <scratchpad>/ci-check
```

Use the CI env values from `.github/workflows/ci.yml`.

## 3. Summarise

`git log --oneline main..HEAD` and `git diff --stat main...HEAD`. Note behaviour changes, new
env vars, migrations/data impact, and anything only testable logged in (checkout, addresses,
profile, manage restaurant).

## 4. Draft the PR description

```
<one-line summary>

## What / why
- …
## Verification
- tsc, lint, check:deps, format, N tests, build (main chunk X KB) — green; clean npm ci
- Manually checked: …
- Not checked (needs login / credentials): …

🤖 Generated with [Claude Code](https://claude.com/claude-code)
```

Report as a checklist and give the user the push command to run.
