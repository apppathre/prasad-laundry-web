# SWACHHA Laundry — Next.js UI

Customer, rider, and admin UI in one Next.js app.

**API (separate repo):** `C:\xampp\htdocs\prasad-laundry-admin-app`

## Stack

- Next.js 15 (App Router, Turbopack in `npm run dev`)
- Tailwind CSS 3 + theme (light / dark / system)
- Radix + shadcn-style components, Lucide icons
- Static export (`output: 'export'`) for Hostinger

## Run locally

```bash
# 1) API
C:\xampp\htdocs\prasad-laundry-admin-app\scripts\serve84.bat

# 2) UI
cd C:\react\prasad-laundry-web
npm install
npm run dev
```

Open http://localhost:3000/login/

`.env.local`:

```
NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8000/api/v1
```

## Roles

| User | Opens |
|------|--------|
| `client@swachha.local` | `/app` |
| `rider@swachha.local` | `/rider` |
| `admin@swachha.local` | `/admin` |

Password: `password`

## Production (Hostinger)

```bash
npm run build
```

Upload the `out/` folder. Set `NEXT_PUBLIC_API_BASE_URL` to your live API **before** building.

## Repos — what to keep

| Keep | Purpose |
|------|---------|
| `prasad-laundry-web` | **UI only** (this repo) |
| `prasad-laundry-admin-app` | **API + database** |

**Do not use for UI:** `prasad-laundry-client-app`, `prasad-laundry-rider-app` (old Vite apps).

See [REPOS.md](./REPOS.md) for the short maintenance map.
