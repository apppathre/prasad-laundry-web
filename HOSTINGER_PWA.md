# Hostinger PWA deploy checklist

Use this after building `prasad-laundry-web` for production.

## 1. Build static export
```bash
cd prasad-laundry-web
npm ci
npm run build
```
Output is in `out/` (Next `output: 'export'`).

## 2. Upload
- Upload `out/` contents to your Hostinger domain/subdomain document root
  (prefer subdomain e.g. `app.yourdomain.com`, not a subpath).
- Ensure these files are publicly reachable:
  - `/manifest.webmanifest`
  - `/sw.js`
  - `/offline.html`
  - `/icons/icon-192.png`, `/icons/icon-512.png`
  - `/robots.txt`, `/sitemap.xml`

### Important — what this upload overwrites
- **Overwrites:** static UI files in the **web** document root (`out/` — JS, CSS, fallback logos, landing images that were in `public/` at build time).
- **Does not touch:** API uploads on `api.` (Laravel `storage/app/public`). Live brand logos, favicon, and user photos stay there.
- **Do not** copy customer photos into `public/` of this repo; use Admin media upload so files stay on the API storage disk.
- Full rules: [ASSETS.md](./ASSETS.md).

## 3. HTTPS (required for PWA + service worker)
- Enable SSL in hPanel (Let’s Encrypt).
- Confirm the site loads on `https://…` with no mixed-content errors.

## 4. API CORS / Sanctum
- Laravel `.env`:
  - `APP_URL=https://api.yourdomain.com` (or your API host)
  - `FRONTEND_URL=https://app.yourdomain.com`
  - `SANCTUM_STATEFUL_DOMAINS=app.yourdomain.com`
  - `FCM_SERVER_KEY=…` when Firebase is ready (optional until push goes live)
- Web `.env` / Hostinger env:
  - `NEXT_PUBLIC_API_BASE_URL=https://api.yourdomain.com/api/v1`

## 5. Verify installability
On Android Chrome (HTTPS):
1. Open the site → menu → **Install app** / Add to Home Screen
2. Confirm standalone launch (no browser chrome)
3. Go offline briefly → offline page should appear for navigations

## 6. Capacitor Android shell
Point `prasad-laundry-android/capacitor.config.json` → `server.url` at the same HTTPS app URL, then:
```bash
cd prasad-laundry-android
npx cap sync android
```
See [PLAY_INTERNAL.md](../prasad-laundry-android/PLAY_INTERNAL.md) and [PHASE2.md](./PHASE2.md) (min version, push tap, offline queue, rider map).
