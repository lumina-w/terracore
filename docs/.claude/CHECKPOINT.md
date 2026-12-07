# Checkpoint

## Current state

- Branch `docs/adopt-contributing-guide`, cut from `dev` at `b1619e3`, draft
  PR #135 into `dev` for issue #132 (adopt engineering-standards, v1.7.0
  section).
- `format:check`, `lint`, `typecheck`, `test` and `build` pass.

## What this change did

- `CONTRIBUTING.md`: created from `templates/docs/CONTRIBUTING.md`. The
  "Branches and commits" section is copied unchanged; setup, making a change
  (base `dev`), checks and review are filled in for this repo. Table of
  contents written by hand (`docs_toc.py` could not be run in the agent
  environment).
- `.prettierignore`: `CONTRIBUTING.md` added next to the other root Markdown
  files, so Prettier keeps the template's tables byte-for-byte.

## Pending (issue #132)

- v1.4.0 and v1.6.0 (recopy `.agents/agent-standard.md`): superseded by the
  v1.9.0 recopy in #119. Close those sections.
- v1.9.0 step 1: `renovate.json` done in #119; deleting
  `.github/dependabot.yml` is open PR #45.
- v1.9.0 step 2 (docs check): run `python3 scripts/docs_check.py --enforce`
  from v1.9.0 and fix its findings (likely missing `SECURITY.md`, `LICENSE`,
  `CHANGELOG.md`, README title and description), then add a `docs` job in
  `ci.yml` calling `shared-docs-check.yml` with `enforce: true`. Needs code
  owner review (workflow change). The agent environment could not run the
  script.
- The `dev-agent` label does not exist in this repo; PR #135 was opened
  without it.
