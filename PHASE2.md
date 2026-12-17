# Phase 2 — Native ops polish

Phase 2 builds on the Capacitor Android shell + PWA from Phase 1.

## What’s in code

| Feature | Where |
| --- | --- |
| Min version / force update gate | Admin **Settings → Android app release**; public `GET /api/v1/settings/public` → `app`; `AppUpdateGate` in the SPA |
| Push tap → rider order | FCM `data.order_id` + `data.path=/rider/`; rider page highlights `?order=` |
| Offline queue | Rider status + GPS → `localStorage` queue; flushes on online / manual sync |
| Admin rider map | `/admin/riders/` (+ dashboard snippet) |

## Env / ops (not auto-run)

### API (Laravel)
```env
FCM_SERVER_KEY=...          # legacy FCM HTTP; without it, pushes are logged only
FRONTEND_URL=https://app.yourdomain.com
SANCTUM_STATEFUL_DOMAINS=app.yourdomain.com
```

Seed new defaults once (safe if already present):
```bash
php artisan db:seed --class=DatabaseSeeder
# or tinker: \App\Support\WebsiteContent::seedDefaults();
```

### Web / Hostinger
- Redeploy `out/` after build so `AppUpdateGate`, rider offline queue, and `/admin/riders/` ship.
- Set Play Store URL in Admin Settings when the listing exists.

### Android shell (`prasad-laundry-android`)
```bash
cd prasad-laundry-android
npm install
npx cap sync android
```
Requires `@capacitor/app` (native version for the update gate). Keep `server.url` on the HTTPS app host.

Bump `versionName` / `versionCode` in Android when you publish; set Admin **Minimum version** to match what riders must run.

### Play Console
- Internal testing track first; paste the store URL into Admin Settings.
- Enable force update only after the new build is live on that URL.

## Quick checks
1. Admin → Settings → set min version above installed → native shell shows blocking/soft prompt.
2. Assign order to rider with a registered device → tap notification → run sheet opens with that order highlighted.
3. Turn airplane mode on → advance a task → come online → “Sync queued actions” / auto-flush.
4. Admin → Rider map → Open in Google Maps for a recent ping.
