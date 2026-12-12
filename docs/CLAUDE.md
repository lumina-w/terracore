# CLAUDE.md: terracore-docs

@AGENTS.md

@.agents/agent-standard.md

### Critical

- This repository and its site are public: internal or commercial product
  documentation goes to `lumina-w/luminaw-os-back`, never here
  ([AGENTS.md, Constraints](AGENTS.md#constraints)).
- A script or form that calls another origin breaks under the CSP in
  `vercel.json` unless the CSP is updated in the same change.
- Never commit secrets or a filled-in `.env` (`.env.example` lists the
  build-time variables).

### Shared git flow

<!-- shared-git-flow:start -->

@.claude/shared-git-flow.md

<!-- shared-git-flow:end -->
