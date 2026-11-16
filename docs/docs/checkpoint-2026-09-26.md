# TerraCore - Checkpoint

> Última actualización: 2026-09-26
> Copia del checkpoint de cada repo fuente, generada por el sync. Si difiere, manda el del repo.

## terracore-back

Fuente: `.claude/CHECKPOINT.md` en `dev`.

Estado al 2026-09-23 17:45 UTC: `dev` en f7afccb y ningún PR de esta sesión queda abierto. Hecho en #176: `GET /finance/statements/{id}/` ahora responde 403 a un usuario acotado por sede, con el mismo `detail` que el listado, porque `_deny_if_scoped_to_facilities()` corre en `get_object()`; el test de regresión está en `tests/test_facility_permissions.py` y `docs/API.md` ya lo documenta. El flujo git/CI está unificado en los repos de producto (#167, #169, #172-#174), y el auto-merge a `dev` funcionó en este repo con #176, así que `PROMOTE_TOKEN` ya existe en terracore-back; falta confirmarlo en los demás repos. Pendiente en Settings de cada repo, sin verificar en esta sesión: agregar como checks requeridos en `dev` "PR base must follow dev -> stg -> main" y "PR title (Conventional Commits)". La suite local exige Python 3.14, porque el código usa `except A, B:` sin paréntesis (PEP 758) y con 3.13 falla con SyntaxError, y además un `.env` con SECRET_KEY, DEBUG, ALLOWED_HOSTS y DB_*. Pendiente: que #176 llegue a `stg` con la promoción diaria de las 10:00 UTC y que tú lo pases a `main` a mano.

## terracore-front

Fuente: `.claude/CHECKPOINT.md` en `dev`.

Estado al 2026-09-23 13:30 UTC. Cambio en curso: PR #126.

Flujo git y CI unificado en los seis repos de producto (terracore-back, terracore-front, terracore-page, okroot-back, okroot-front, okroot-page). Regla completa en CLAUDE.md § Shared git flow, bloque idéntico en los seis entre los marcadores shared-git-flow:start/end. Archivos byte-idénticos en los seis: automerge-dev.yml, commit-lint.yml, pr-title.yml, validate-pr-base.yml, delete-merged-branches.yml, promote-dev-to-stg.yml y .commitlintrc.json (tipos y scopes cerrados, scope obligatorio, 72 caracteres; seo y a11y incluidos como scopes). Sin hooks locales: lefthook y commitlint.config.js salieron de terracore-page. Dependabot excluido del auto-merge y con prefijos chore(deps)/chore(ci).

Bloqueo: el secret PROMOTE_TOKEN no existe en ningún repo. automerge-dev.yml y promote-dev-to-stg.yml lo necesitan: hasta que exista, el job enable falla con error explícito y los PR de esta unificación quedan abiertos sin auto-merge. Cuando exista, re-correr el job enable de cada PR.

Pendiente de la usuaria en Settings de cada repo (Claude no tiene permiso de admin): agregar como checks requeridos en dev "PR base must follow dev -> stg -> main" (solo terracore-back y terracore-front lo tienen hoy) y "PR title (Conventional Commits)" (ninguno lo tiene).

## terracore-page

Fuente: `.claude/CHECKPOINT.md` en `dev`.

Estado al 2026-09-23 13:30 UTC. Cambio en curso: PR de chore/unify-git-ci-flow.

Flujo git y CI unificado en los seis repos de producto (terracore-back, terracore-front, terracore-page, okroot-back, okroot-front, okroot-page). Regla completa en CLAUDE.md § Shared git flow, bloque idéntico en los seis entre los marcadores shared-git-flow:start/end. Archivos byte-idénticos en los seis: automerge-dev.yml, commit-lint.yml, pr-title.yml, validate-pr-base.yml, delete-merged-branches.yml, promote-dev-to-stg.yml y .commitlintrc.json (tipos y scopes cerrados, scope obligatorio, 72 caracteres; seo y a11y incluidos como scopes). Sin hooks locales: lefthook y commitlint.config.js salieron de terracore-page. Dependabot excluido del auto-merge y con prefijos chore(deps)/chore(ci).

Bloqueo: el secret PROMOTE_TOKEN no existe en ningún repo. automerge-dev.yml y promote-dev-to-stg.yml lo necesitan: hasta que exista, el job enable falla con error explícito y los PR de esta unificación quedan abiertos sin auto-merge. Cuando exista, re-correr el job enable de cada PR.

Pendiente de la usuaria en Settings de cada repo (Claude no tiene permiso de admin): agregar como checks requeridos en dev "PR base must follow dev -> stg -> main" (solo terracore-back y terracore-front lo tienen hoy) y "PR title (Conventional Commits)" (ninguno lo tiene).
