# Reporte de sync 2026-09-29 (incremental)

> Nota 2026-10-03: este reporte es el del sync del 2026-09-29. Los nombres de archivo de la tabla "Docs" se actualizaron a mano tras la alineación con el audit de producto del 2026-10-02 (los documentos se renombraron a `-2026-10-03`). El estado del sync (`state.json`, `manifest.json`) no cambió.

Rango: back `a51ef5e..bd20a78` (5 commits), front `1171c65..dbd6df4` (9), page `a5e37fe..9d304a3` (1).

## Docs

| Doc | Resultado |
|---|---|
| context | Actualizado, renombrado a `context-2026-10-03.md` |
| status | Actualizado, renombrado a `status-2026-10-03.md` |
| roadmap | Actualizado, renombrado a `roadmap-2026-10-03.md` |
| product | Actualizado, renombrado a `product-2026-10-03.md` |
| business-model | Protegido, no se tocó |
| changelog, checkpoint | Los genera el workflow, no se tocaron |

## Desincronizaciones corregidas

| Doc | Qué decía | Qué dice el repo | Acción |
|---|---|---|---|
| status, roadmap, product, context | Cultivos: el admin exporta con el bypass viejo, sin aprobación | El admin pasa por `checkExportApproval` (front #182, `cultivos-page.tsx`) | Marcado resuelto; quitado de Known issues y de Now |
| product, roadmap | Exportación CSV solo en Animales, Insumos, Herramientas, Producción, Cultivos | Salud Animal también exporta con aprobación (front #188) | Agregado |
| context | `.commitlintrc.json` con dev-standards "fijado en `package-lock.json` de cada repo" | Solo el back lo tiene en `package.json`; front y page lo usan en CI con `dev-standards-ref: v0.3.0` | Corregido |
| context | CI de page con gitleaks/trufflehog; `ci.yml` con jobs propios | `ci.yml` de los tres repos es un llamador de workflows compartidos; page cambió trufflehog por gitleaks (#118) | Corregido |
| context, status | Sync sin detalle de `version` REST, facturación ni edición en vuelo | Back #213, #215, #216, #217 y front #184, #189 | Documentado |
| context, status, roadmap | Checks requeridos con nombres viejos | `ci / <job>` y `ci / gate` según `CLAUDE.md` del back y del front | Nombres nuevos anotados como pendiente de branch protection |

## Inconsistencias en los repos (solo reportar)

- `CLAUDE.md` del back lista `ci / Lint & test (pytest)`, `ci / Docker build (backend)`, `ci / gate` como requeridos, pero dice que el workflow de repo-sync que los administra aún no existe: hay que cambiarlos a mano.
- Los `.claude/CHECKPOINT.md` de los tres repos no cambiaron en este rango; siguen sin reflejar los fixes de #197-#217.
- No hay `business-model` que contradecir en este rango. Sigue abierta la contradicción previa sobre `UserFacilityPermission.role` (no reverificada).

## Dudas para la usuaria

1. ¿Branch protection en `dev`, `stg` y `main` ya usa los nombres `ci / ...`? No verificable desde los repos.
2. ¿Existe `PROMOTE_TOKEN` en front y page? Sigue sin verificarse.
3. ¿Se mantienen los scopes de commitlint listados en `context` (incluye `billing`)? Ahora salen del paquete dev-standards y no se pueden leer desde los repos.
4. Los nombres de job de `shared-ci-astro.yml` (page) y el runner real de los jobs de CI compartidos viven en `lumina-w/agents`, fuera de este sync: No verificado.

## Generado por script

- Modo: incremental
- Docs asignados a Claude: context, status, roadmap, product
- Docs generados por script: changelog-2026-09-29.md
