# terracore-docs

Guía pública de usuario de TerraCore (`https://docs.terracoreapp.co`), construida con Astro y desplegada en Vercel.

> Última actualización: 2026-12-03

## Estructura

- `src/content/guide/`: páginas MDX de la guía pública para clientes de TerraCore.
- `src/`, `public/`, `scripts/`: código, estilos, activos y utilidades del sitio estático en Astro.
- `docs/`: documentación técnica exclusiva de este repositorio:
  - `docs/site-authoring.md`: reglas de redacción y uso de componentes MDX del sitio.
  - `docs/roadmap-2026-12-03.md`: roadmap técnico de este repositorio.

La documentación interna y comercial de producto de TerraCore (contexto, estado, modelo de negocio, marca, comercial, modelo de datos de producto, changelog, roadmap de producto, hallazgos abiertos y operación) vive en `lumina-w/luminaw-os` (`docs/products/terracore/`).

Los documentos transversales de la organización (`git-flow`, `secrets-organizacion`, `dev-agent`) viven en `lumina-w/luminaw-docs`.

## Desarrollo y verificación

Consulta `AGENTS.md` para los comandos de desarrollo (`pnpm run dev`, `format:check`, `lint`, `typecheck`, `test`, `build`, `test:e2e`) y las reglas del design system, y `.claude/shared-git-flow.md` para el flujo de git.
