# Which repos to use

## Use these (current)

| Repo | Path | Role |
|------|------|------|
| **UI** | `C:\react\prasad-laundry-web` | Only frontend — Next.js client + rider + admin |
| **API** | `C:\xampp\htdocs\prasad-laundry-admin-app` | Laravel API, MySQL, Sanctum, business logic |

Open the app at `http://localhost:3000`. Point `.env.local` at the API (`NEXT_PUBLIC_API_BASE_URL`).

## Do not use for UI (deprecated)

| Repo | Why |
|------|-----|
| `C:\react\prasad-laundry-client-app` | Old Vite SPA — superseded by Next.js |
| `C:\react\prasad-laundry-rider-app` | Old rider app — now `/rider` inside Next.js |

Do not add features or fix UI bugs in those two. Change UI only in `prasad-laundry-web`.

## Hostinger install

**Prefer subdomains** (URL-based): `api.…` for Laravel, `app.…` for Next `out/`.  
**Avoid path-based** folders (`/laundry/…`) unless you set Next `basePath` and rebuild.  
Full steps: `prasad-laundry-admin-app/HOSTINGER.md`. Tables need `php artisan migrate --force` (not automatic).

## Security notes (dev)

- Auth: Sanctum Bearer after login
- Admin API: `auth:sanctum` + `admin` middleware
- UI gates: `RequireRole` on `/app`, `/rider`, `/admin`
- Secrets stay in Laravel `.env` only

## Health

`GET /api/v1/health` — login shows a friendly message only when the API is down.
