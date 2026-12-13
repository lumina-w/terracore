# Setup local — TerraCore Frontend

Última actualización: 2026-11-17

## Requisitos

| Herramienta       | Versión mínima                             |
| ----------------- | ------------------------------------------ |
| Node.js           | 20.x                                       |
| pnpm              | 11.x (`corepack enable`), Node 24          |
| Backend TerraCore | corriendo en `http://127.0.0.1:8003` (dev) |

## Clonar e instalar

```bash
# desde la raíz del repositorio (workspace pnpm)
pnpm install
cd web
```

## Variables de entorno

```bash
cp .env.example .env.local
```

Editar `.env.local`:

```
# Solo necesario para builds de producción.
# En dev, Vite hace proxy automático a 127.0.0.1:8003
VITE_API_URL=https://terracoreapp.co/api/v1

# Obtener en: console.cloud.google.com → APIs → Credentials → OAuth 2.0 Client IDs
VITE_GOOGLE_OAUTH_CLIENT_ID=tu-client-id-aqui

# Pasarela Wompi, necesaria para tokenizar tarjetas (pub_test_* en sandbox;
# nunca pegues una pub_prod_* en tu .env local)
VITE_WOMPI_PUBLIC_KEY=pub_test_tu-llave-aqui
VITE_WOMPI_BASE_URL=https://sandbox.wompi.co/v1
```

En desarrollo **no es necesario** `VITE_API_URL` — el proxy de Vite en `vite.config.ts` redirige `/api/*` al backend local.

## Levantar servidor de desarrollo

```bash
pnpm run dev
# → http://localhost:5176
```

El backend debe estar corriendo antes de hacer login.

## Verificar que todo funciona

1. Abrir `http://localhost:5176/ingresar`
2. Ingresar credenciales válidas del backend local
3. Verificar que el dashboard carga sin errores en consola

## Comandos útiles

```bash
pnpm run lint          # ESLint: debe pasar con 0 warnings
pnpm run build         # Build de producción → dist/
pnpm run preview       # Servir el build de dist/ localmente
pnpm run test          # Correr todos los tests una vez
pnpm run test:watch    # Tests en modo watch
pnpm run test:coverage # Reporte de cobertura (V8)
pnpm run typecheck    # tsc -b --force (tsc --noEmit no revisa nada aquí)
pnpm run format:check  # Prettier, igual que el CI
```

## Troubleshooting

| Síntoma                                | Solución                                                                                |
| -------------------------------------- | --------------------------------------------------------------------------------------- |
| Pantalla en blanco                     | Backend no está corriendo o CORS bloqueado                                              |
| Error `401` en todas las llamadas      | Token expirado; cerrar sesión y volver a ingresar                                       |
| `VITE_GOOGLE_OAUTH_CLIENT_ID` inválido | Verificar que el origin `http://localhost:5176` esté autorizado en Google Cloud Console |
| Puerto 5176 ocupado                    | `pnpm run dev -- --port 5177`                                                            |
