---
tipo: qa
fecha: 2026-10-28
área: 03-tecnologia
tags: [qa, portal-propietario]
estado: amarillo
---

# QA — Portal del propietario v1

**Veredicto: amarillo.** El portal compila, el build pasa y las APIs sin sesión responden 401. El camino con un propietario real (OTP, perfil, alta, publicar) no se ejecutó de punta a punta.

Plan de contrato: [[portal-propietario-v1]]. Repo real: `tu-broki-customer-portal` (el plan dice `tu-broki-portal`).

## Checklist

| Check | Resultado |
|---|---|
| `pnpm tsc --noEmit` en el portal | Pass |
| `pnpm build` (`.next` limpio) | Pass. Next 16 avisa que `middleware` pasa a `proxy`; sigue funcionando |
| `pnpm test` en el portal | Pass (6). Jest no resolvía `@/` hasta este pase |
| Jest core: clamp, DTO owner, owner-access, Bearer, `assert-property-owner`, `users/me`, rutas de dueño | Pass (39) |
| Navegador no llama al core | Pass (revisión). `TUBROKI_CORE_API_URL` solo en servidor (`core-client.ts`, `server-only`) |
| Sin Prisma / `SERVICE_ROLE` / `DATABASE_URL` en el portal | Pass |
| Rutas `/login`, `/cuenta`, `/mis-inmuebles`, `/nuevo`, `/[id]` | Pass (build) |
| Hub `resumen\|datos\|fotos\|horarios` | Pass (código). No se recorrió en el browser |
| `noindex` + `X-Robots-Tag` + `robots.txt` `Disallow: /` | Pass. `GET /login` y `GET /api/me` traen el header |
| BFF: ensure-user, me PATCH, properties, photos, slots, publicar | Pass de cableado. Slots del core venían como `{ slots }` y el alta como `{ slot }`; el BFF ahora devuelve la franja |
| Motion vía `@/shared/motion/react` | Pass. Un solo `/login` |
| Curl BFF sin sesión → 401 | Pass (`/api/me`, `/api/properties`, ensure-user, publicar) |
| `/` sin sesión → `/login` | Pass (307) |
| Core Bearer basura y sin token → 401 | Pass en el core que ya corría en **:3003** (`PATCH /api/users/me`, properties, photos, documents) |
| Dueño real (403 ajeno, DTO, publicar 409) contra HTTP | **No corrido.** No hay JWT de propietario en esta sesión |
| OTP, perfil, alta, fotos, horarios en el browser | **No corrido.** Falta confirmar Redirect URL de Supabase para `http://localhost:3001` |
| Viewport 375 y 1280 | **No corrido** |
| Tests de UI (lista vacía, diálogo de publicar) | **Fail de alcance.** No existen. CA15 queda a medias |
| Comercio | No se amplió |

## Arreglos en este pase

- Horarios: el listado del core es `{ slots, groupedByDay }` y el alta es `{ slot }`. La UI hacía `.map` sobre el objeto. El BFF aplana a `{ id, day, startTime, endTime }` y acepta `HH:mm:ss`.
- Publicar dos veces: el core devolvía 403 «No puedes cambiar ese estado» y el portal lo mostraba como «no encontramos ese inmueble». Ahora un `pending → active` repetido es **409** «Ya está publicado». El resto de cambios de estado sigue en 403.
- Perfil: `EnsureUserFromAuthSession` guarda apellido `"."`. Eso contaba como apellido y podía saltarse `/cuenta` si el celular ya venía en metadata. `"."` ya no completa el perfil, el formulario lo muestra vacío y el BFF lo rechaza.
- Fotos: se puede titular (blur → `PATCH`). `source: owner` lo pone el core cuando el actor no es staff.
- DTO: el schema del portal era `.strict()`. Un staff que entra al portal recibe el inmueble completo (contactos, slug, compras) y la lista quedaba vacía. Ahora Zod **descarta** esas claves. Contacto de visita no se pinta; el DTO de owner del core tampoco lo manda.
- Jest del portal: `moduleNameMapper` de `@/`.
- README: cómo levantar core y portal, y que el puerto del core tiene que coincidir con `TUBROKI_CORE_API_URL`.

## Bloqueos que quedan

- **Supabase Redirect URLs.** Sin `http://localhost:3001` (y el origen de prod) el OTP no cierra. No se comprobó en el dashboard.
- **`.env.local` del portal** (gitignored): post-QA apunta `TUBROKI_CORE_API_URL` a **http://localhost:3003** cuando el core ya corre ahí. Ver `.env.example` y README (troubleshooting `lsof`).
- No hay sesión de propietario, así que no se vio un 200 de `PATCH /api/users/me` ni el gate de dueño con un id ajeno real. El 401 de Bearer inválido sí está cubierto en vivo; el 403/409 de dueño está cubierto por Jest.
- ~~Tipos de inmueble~~ **Corregido (post-QA):** catálogo unificado con el core; normalización al parsear y en formularios.
- CA15: faltan tests de UI (lista vacía y confirmación de publicar).
- Aviso de Next 16: `middleware.ts` deprecado a favor de `proxy`. No se migró.

## Cómo correr las dos apps

```bash
# Terminal 1 — core (puerto que uses, 3000 por defecto)
cd 03-tecnologia/tu-broki-app
pnpm dev

# Terminal 2 — portal
cd 03-tecnologia/tu-broki-customer-portal
cp .env.example .env.local
# NEXT_PUBLIC_SUPABASE_* = mismo proyecto que el core
# TUBROKI_CORE_API_URL = origen real del core, sin barra final
pnpm install
pnpm dev          # http://localhost:3001
pnpm tsc && pnpm test && pnpm build
```

En esta sesión el portal quedó en http://localhost:3001. El core que ya estaba abierto es el de :3003, no uno nuevo.

## Nota pragmática

- **Must-fix antes de prod:** registrar el origen del portal en Supabase; apuntar `TUBROKI_CORE_API_URL` al core que de verdad tenga Bearer + clamp + `PATCH /api/users/me`. Sin un login real, el verde de este QA no cubre fotos ni publicar.
- **Seguridad:** el DTO de owner del core ya quita contactos, visitas, slug y compras. El BFF ahora también los pela si el core manda el objeto completo (staff). Un cliente sin privilegios sigue recibiendo el DTO corto. Bearer inválido muere en el middleware (401), no llega a Prisma.
- **SEO:** el origen no rankea. `noindex` en metadata, `X-Robots-Tag` en todas las respuestas probadas, `robots.txt` con `Disallow: /`. No hay sitemap. No se tocó el landing.
- **Arquitectura:** el portal sigue siendo BFF. El dominio (dueño, status, `verified=false`) queda en el core. El aviso de `middleware` → `proxy` es de Next 16; migrarlo es higiene, no un agujero.
- **Estado del arte:** cookie httpOnly en el portal y JWT de usuario hacia el core, validado con `getUser`, encaja. Falta la prueba de red con sesión (CA12 en vivo) y tests de UI.
- **Mejora siguiente:** (1) tests RTL de lista vacía y del diálogo «Publicar en TuBroki»; (2) ~~unificar `propertyType`~~ hecho post-QA; (3) tope de 20 fotos en el core.

## Post-QA fixes

- Catálogo `propertyType` alineado con `tu-broki-app` (`property-catalog-options`): valores en minúscula, labels para UI, normalización de legacy Title Case en BFF y Datos/Resumen.
- Documentación de `TUBROKI_CORE_API_URL` en `.env.example`, README (troubleshooting de puertos) y `.env.local` local apuntando a `:3003` cuando aplica.
- Tests Jest nuevos para normalización del catálogo.
- **Bar alto:** el 409 de «ya publicado» tiene test de clamp y de controller. Un JWT de propietario contra :3003 cerraría el hueco que este pase no pudo correr.
