# TerraCore - Changelog

> Última actualización: 2026-10-04
> Generado por el sync desde `git log` de la rama de cada repo fuente.

## 2026-10-04

| Repo            | PR   | Cambio                                                                   |
| --------------- | ---- | ------------------------------------------------------------------------ |
| terracore-back  | #259 | docs(docs): update docs with the 2026-10-04 implemented changes          |
| terracore-back  | #258 | feat(api): send alert notifications by WhatsApp with opt-in preferences  |
| terracore-back  | #257 | feat(api): implement roadmap items 2026-10-03                            |
| terracore-back  | #255 | docs(docs): add roadmap with pending product items                       |
| terracore-back  | #254 | fix(billing): derive console mrr estimate from the plan prices           |
| terracore-back  | #252 | feat(api): signup profile data, phone and document type, google profile  |
| terracore-back  | #251 | feat(api): referral code on every signup, sync for all modules           |
| terracore-back  | #250 | feat(api): longer sessions, activity log, plan limits, admin sedes       |
| terracore-back  | #248 | docs(deploy): record that production starts with an empty database       |
| terracore-back  | #247 | docs(deploy): document live staging and add the prod readiness list      |
| terracore-back  | #245 | fix(deploy): publish the stg nginx on 2053 for Cloudflare                |
| terracore-back  | #244 | feat(deploy): build the backend image in CI and deploy it by digest      |
| terracore-back  | -    | fix(deploy): reload nginx after recreating web or front                  |
| terracore-back  | #238 | chore(deploy): isolate TerraCore resources on the shared VPS             |
| terracore-back  | #237 | fix(deploy): edit env files in place and document /opt/terracore         |
| terracore-back  | #235 | fix(deploy): recreate scheduler and celery services on stg deploys       |
| terracore-back  | #231 | fix(security): admin-only bulk deletes and stricter stock validation     |
| terracore-back  | #230 | fix(api): return vaccine stock on sync delete and guard absolute stock   |
| terracore-back  | #229 | fix(security): restrict facility on finance writes to permitted sites    |
| terracore-back  | #228 | docs(deploy): note that beat messages now expire                         |
| terracore-back  | #226 | fix(billing): set trial end at signup and keep expired trials readable   |
| terracore-back  | #227 | fix(config): consume the celery queue and rotate container logs          |
| terracore-back  | #224 | docs(docs): import Shared git flow from dev-standards                    |
| terracore-back  | #223 | fix(billing): protect licensed tenants and log errors to stdout          |
| terracore-back  | #222 | fix(db): allow reusing names of deleted suppliers and sites              |
| terracore-back  | #221 | fix(security): restrict facility on writes to permitted sites            |
| terracore-back  | #220 | fix(api): sync stock consumption and restock on vaccine delete           |
| terracore-back  | #219 | fix(security): gate tools in sync pull by plan                           |
| terracore-back  | -    | 3 actualizaciones de dependencias                                        |
| terracore-front | #222 | docs(docs): update docs with the 2026-10-04 implemented changes          |
| terracore-front | #221 | feat(ui): offline cross-module stock and WhatsApp preferences            |
| terracore-front | #220 | feat(ui): implement roadmap items 2026-10-03                             |
| terracore-front | #219 | docs(docs): add roadmap with pending product items                       |
| terracore-front | #217 | feat(ui): signup phone country code, document type and google profile    |
| terracore-front | #216 | fix(auth): need a connection to change the password, with a clear notice |
| terracore-front | -    | feat(ui): offline everywhere, sidebar and bottom menu, cultivos parity   |
| terracore-front | #213 | docs(deploy): add per-environment build values and manual run notes      |
| terracore-front | #212 | fix(ci): restore inline staging publish job in cd-staging                |
| terracore-front | #210 | chore(config): bump dev-standards-ref, standardize commitlintrc/heading  |
| terracore-front | #208 | feat(ui): redesign ui from claude design                                 |
| terracore-front | #204 | ci(deps): bump dev-standards-ref to v0.5.0                               |
| terracore-front | #200 | fix(ui): fix csv import label and hide bulk delete for operators         |
| terracore-front | #202 | fix(auth): guard plan routes on password change and fix voseo            |
| terracore-front | #201 | fix(ui): queue vaccine dose discount offline and refresh stock           |
| terracore-front | #199 | ci(deploy): migrate docker-publish to shared-cd-docker-publish.yml       |
| terracore-front | #197 | docs(docs): import Shared git flow from dev-standards                    |
| terracore-front | #196 | fix(core): show sync rejections and keep pending stock edits             |
| terracore-front | #195 | fix(auth): add tenant inactive screen and admin guard for users          |
| terracore-front | #194 | fix(ui): refresh token when loading salud veterinarians                  |
| terracore-front | #193 | fix(ui): scope animal health and filters by facility and Bogota date     |
| terracore-front | #192 | fix(ui): align notification types and clarify total expenses             |
| terracore-page  | #129 | chore(config): bump dev-standards-ref to v0.6.0, standardize format      |
| terracore-page  | #125 | chore(config): remove dead hero counter and fix env and lefthook notes   |
| terracore-page  | #123 | docs(docs): import Shared git flow, trim GOVERNANCE.md dupes             |
| terracore-page  | #122 | fix(seo): align landing copy and docs with the current product           |
| terracore-page  | #116 | ci(ci): run ci jobs on the ephemeral lumina-w runner (#115)              |
| terracore-page  | #109 | docs(config): point the landing staging domain at www-stg (#108)         |
| terracore-page  | #95  | chore(deploy): promote dev to stg                                        |
