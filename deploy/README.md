# Deploy frontend web

Produksi berjalan sejak 30 November 2026 di VPS yang sama dengan backend,
sebagai container `frontend` di belakang Caddy milik stack backend
(keputusan pemilik proyek 7 November 2026, backend AR62). Seluruh
konfigurasi produksi ada di repo backend: `docker-compose.prod.yml`,
`deploy/Caddyfile`, `deploy/kirimFrontend.sh`, dan `deploy/RUNBOOK.md`
(bagian 1, 4, 5.6, 7, dan 8.1). Berkas ini hanya ringkasan untuk sisi web.

| Domain | Isi |
|---|---|
| `https://app.tachyonpos.com` (`WEB_DOMAIN`) | Seluruh web. `/api/*` diteruskan Caddy langsung ke `backend:4000`, `/berkas/android/*` (APK dan `versi.json`) disajikan Caddy dari folder volume VPS (backend AR108), sisanya ke `frontend:3000` |
| `https://tachyonpos.com` (`LANDING_DOMAIN`) | Hanya laman pengenalan `/` beserta `/_next/*` dan `/favicon.ico`. Path lain dialihkan 308 ke `app` dengan path dan query utuh, `/api/*` dijawab Caddy 401 tanpa ke backend (backend B390) |
| `https://www.tachyonpos.com` | Dialihkan 308 ke `tachyonpos.com` |
| `https://api.tachyonpos.com` (`API_DOMAIN`) | API untuk aplikasi Flutter |

Login dan aplikasi hanya di `app`: web dan API satu asal, sehingga browser
tidak butuh CORS lintas domain dan cookie `refreshToken` tetap cookie pihak
pertama. Rewrite `/api` di `next.config.ts` hanya dipakai di development.

| Komponen | Keterangan |
|---|---|
| Image | `pos-frontend:<commit web>` dan `latest`, Next.js output standalone, Node 22, user `node` |
| Sumber daya | Sekitar 165 MB RAM saat berjalan; build memuncak sekitar 2 GB (7 November 2026) |
| Commit di produksi | `3d06c8f` (dikirim 3 Desember 2026, PW55, kode sama dengan `dec65e5`; sebelumnya `405efbe`, tag rollback `sebelum-202612031144`) |

## Rilis

VPS tidak pernah membangun frontend (backend AR61, RUNBOOK 5.6). Image
dibangun di laptop dari commit repo web yang bersih, lalu dikirim lewat SSH
dengan skrip repo backend:

```bash
# di laptop, dari repo backend; repo web harus bersih
deploy/kirimFrontend.sh ~/Documents/frontend-web deploy@191.222.32.193
```

Skrip memberi tag commit web dan `latest`; `latest` sebelumnya disimpan
sebagai `pos-frontend:sebelum-<waktu>`. Lalu di VPS:

```bash
cd /opt/pos-backend
dc() { docker compose -f docker-compose.prod.yml --env-file deploy/.env.production "$@"; }
dc up -d frontend
dc ps frontend
```

Rollback: `docker tag pos-frontend:sebelum-<waktu> pos-frontend:latest` lalu
`dc up -d frontend`, atau paku tag lewat `FRONTEND_TAG` di
`deploy/.env.production` backend (kosong berarti `latest`).

## Verifikasi

```bash
curl -s -o /dev/null -w "%{http_code}\n" https://app.tachyonpos.com/login       # 200
curl -s -o /dev/null -w "%{http_code}\n" https://app.tachyonpos.com/api/tenant  # 401, dijawab backend
curl -s -o /dev/null -w "%{http_code}\n" https://tachyonpos.com/                # 200, laman pengenalan
curl -s -o /dev/null -w "%{http_code} %{redirect_url}\n" https://tachyonpos.com/login  # 308 ke app
```

`/api/tenant` tanpa token dijawab 401 oleh backend, tanda `/api/*` sampai ke
backend. Ketersediaan `app/login` dipantau UptimeRobot tiap 5 menit
(RUNBOOK backend bagian 10).

Sejak 4 Desember 2026 (backend B395, R34) Caddy mengulang sambungan yang
gagal sampai 10 detik. Saat container frontend atau backend diganti,
permintaan tertahan sekitar 1 detik (frontend) atau 4 detik (backend),
bukan dijawab 502; 502 berarti container mati lebih dari 10 detik.

## Menjalankan build produksi di lokal

```bash
npm run build      # next build, lalu salin public dan .next/static ke .next/standalone
npm start          # node .next/standalone/server.js, port 3000 (PORT=3100 npm start untuk port lain)
```
