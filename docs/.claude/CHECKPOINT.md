# Checkpoint

## Current state

- Branch `chore/adopt-engineering-standards-v1-9-0`, cut from `dev` at
  `f69d2e8`, PR into `dev` for issue #119 (adopt engineering-standards v1.9.0).
- `format:check`, `lint`, `typecheck`, `test` and `build` pass.

## What this change did

- `renovate.json`: replaced with `templates/renovate/renovate.json` of v1.9.0.
  The removed keys (`ignoreUnstable`, `ignoreTests`, `automerge`) are already
  set by the shared preset; there were no repo-specific `customManagers`.
- `.agents/agent-standard.md`: recopied from v1.9.0 (byte-for-byte, new
  bullets under "Documentation").

## Pending

- Delete `.github/dependabot.yml`: already done by open PR #45
  (`chore/remove-dependabot`), left out here to avoid overlapping it.
- Docs check (adoption step 2): the repo has no `shared-docs-check.yml`
  caller yet, so there is no `enforce` input to set. Needs a `docs` job in
  `ci.yml` (pinned to v1.9.0 once PR #118 merges), after running
  `python3 scripts/docs_check.py --enforce` and fixing its findings. The agent
  environment could not run the script, so the findings are unknown.
- Workflow refs to v1.9.0: PR #118.
