# Assets — what survives deployment

## Safe from deploy (do not wipe)

These live on the **API server**, not in the Next.js `out/` folder:

| Asset | Where |
|-------|--------|
| Admin-uploaded **light / dark logos** | Laravel `storage/app/public/uploads/brand_logo_*` + URLs in `system_settings` |
| Admin-uploaded **favicon** | Same uploads folder + `brand_favicon` setting |
| Weight photos, item images, etc. | `storage/app/public/uploads/...` |
| DB content (website copy, rates…) | MySQL |

**Rule:** When updating Laravel code on Hostinger, **never delete** `storage/app/public` (or the whole `storage/` tree). Only replace application code (`app/`, `routes/`, etc.). Keep `php artisan storage:link` so `/storage/...` URLs keep working.

**Also:** Keep Hostinger “delete files not in repo” **OFF**. Uploads and `.env` are gitignored on purpose.  
**`.htaccess`:** stays **in git** (`public/.htaccess`) so each API deploy restores the correct Laravel rewrite file (Hostinger defaults break `/api/v1/...`).

Admin logos shown in the app come from those API URLs once you upload + save in **Admin → Settings → Brand**. Default packaged logos are only fallbacks.

## Packaged with the web build (can be replaced on UI deploy)

These ship inside Next `public/` → `out/` and **are overwritten** every time you upload a new UI build:

| Asset | Notes |
|-------|--------|
| `public/logo-light.png`, `logo-dark.png` | **Fallback only** if Admin brand URLs are empty |
| `public/landing/*.jpg` | Marketing hero images (commit if you want them on every build) |
| `public/icons/*` | PWA icons (defaults) |
| `sw.js`, `manifest`, static JS/CSS | Always redeployed |

**Rule:** Do not put customer photos or “live” logos into `prasad-laundry-web/public/`. Always upload via Admin / API media so they land in Laravel storage.

## Recommended deploy habits

1. **UI (`app.` subdomain):** upload new `out/` contents. Safe — does not touch API storage.
2. **API (`api.` subdomain):** sync code; **preserve** `storage/` and `.env`.
3. After first API setup: `php artisan storage:link` once.
4. Change live logos only from **Admin → Settings → Brand** (not by replacing files in the web repo).
