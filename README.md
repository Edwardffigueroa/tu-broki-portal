# TuBroki — Portal del propietario

App Next.js separada (BFF) para que propietarios gestionen inmuebles de arriendo. El navegador **solo** habla con `/api/*` de este origen; el core es `tu-broki-app` vía Bearer.

## Requisitos

- Node 20+
- pnpm
- Mismo proyecto Supabase que `tu-broki-app`
- Core corriendo y con gates de portal (Bearer middleware, `PATCH /api/users/me`, dueño en fotos/horarios)

## Variables de entorno

Copia `.env.example` → `.env.local`:

| Variable | Descripción |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL del proyecto Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Anon key |
| `TUBROKI_CORE_API_URL` | Base de `tu-broki-app` (ej. `http://localhost:3000`) |

Registra la URL del portal en Supabase Auth → Redirect URLs.

## Comandos

El core (`tu-broki-app`) y el portal son dos procesos. El portal no abre Prisma.

```bash
# 1. Core — sistema de registro (puerto 3000 por defecto)
cd ../tu-broki-app
pnpm dev

# 2. Portal — este repo (puerto 3001)
cd ../tu-broki-customer-portal
cp .env.example .env.local   # rellena Supabase (mismo proyecto) y TUBROKI_CORE_API_URL
pnpm install
pnpm dev                     # http://localhost:3001
pnpm tsc
pnpm test
pnpm build
```

`TUBROKI_CORE_API_URL` tiene que ser **exactamente** el origen del core (protocolo + host + puerto). Sin barra final. El valor por defecto en `.env.example` es `http://localhost:3000`; si el core corre en otro puerto, el BFF fallará con 502/ECONNREFUSED hasta que lo corrijas y reinicies el portal.

### Troubleshooting — puerto del core

```bash
# Ver procesos Node escuchando en puertos típicos del core (macOS/Linux)
lsof -nP -iTCP -sTCP:LISTEN | grep -E ':(3000|3003)\s'
```

Si ves `tu-broki-app` en `:3003`, pon `TUBROKI_CORE_API_URL=http://localhost:3003` en `.env.local`.

En Supabase Auth → Redirect URLs registra `http://localhost:3001` (y el origen de producción cuando exista). Sin eso el OTP no vuelve a este host.

## Post-QA fixes

- **Catálogo `propertyType`:** selects y BFF usan los mismos valores en minúscula que el admin/core (`apartamento`, `casa`, …). Valores legacy en Title Case se normalizan al cargar; Datos ya no deja el tipo vacío.
- **`TUBROKI_CORE_API_URL`:** `.env.example` documenta que debe coincidir con el puerto real del core; README incluye troubleshooting con `lsof`.

## Rutas

- `/login` — OTP
- `/cuenta` — perfil
- `/mis-inmuebles` — lista
- `/mis-inmuebles/nuevo` — alta
- `/mis-inmuebles/[id]?seccion=resumen|datos|fotos|horarios` — hub

Todo el origen es `noindex`.
