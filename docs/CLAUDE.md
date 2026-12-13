# CLAUDE.md: docs (TerraCore user guide)

@AGENTS.md

### Critical

- This repository and its site are public: internal or commercial product
  documentation goes to `lumina-w/luminaw-os-back`, never here
  ([AGENTS.md, Constraints](AGENTS.md#constraints)).
- A script or form that calls another origin breaks under the CSP in
  `vercel.json` unless the CSP is updated in the same change.
- Never commit secrets or a filled-in `.env` (`.env.example` lists the
  build-time variables).

### Git flow

`docs/` is a component of the TerraCore monorepo: branches, commits, pull requests
and CI follow the `CLAUDE.md` at the repository root.
