---
name: sisa-frontend-web
description: Jabarkan seluruh sisa pekerjaan frontend-web per kategori dari tiket GitHub dan dokumen, dengan penanggung jawab setiap baris, untuk Nizar dan Ridho (baca saja, tanpa mengubah apa pun)
allowed-tools: Bash(git:*), Bash(gh issue list:*), Bash(gh issue view:*), Bash(gh pr list:*), Bash(gh pr view:*), Bash(gh api user:*), Bash(npm run:*), Bash(grep:*), Bash(cut:*), Bash(head:*), Bash(cat:*), Bash(sed:*), Bash(cd:*), Bash(wc:*), Bash(find:*)
---
Laporan sisa pekerjaan web Tachyon POS. Skill ini dipakai **Nizar dan Ridho**; yang menjalankan
sesi ini: !`git config user.name` (GitHub: !`gh api user --jq .login 2>/dev/null`). Repo web
Next.js di ~/Documents/frontend-web, backend di ~/Documents/backend-js (hanya dibaca dari sini).
Jawab dalam Bahasa Indonesia.

## Peran (sejak 9 Desember 2026, `docs/inti/tiket-dan-pr.md`)

| Orang | GitHub | Mengerjakan |
|---|---|---|
| Nizar | `BucinBatagor` | Pemegang web: seluruh tiket web selain rilis, keputusan web, izin suite e2e penuh, merge PR web |
| Ridho | `Mr-Gahara` | Admin. Hanya tiket `jenis:rilis` (kirim web ke produksi, VPS); selain itu memantau dan membuat atau meng-assign tiket |
| Yoga | `Yanaez` | Backend, peninjau PR web |

Bila assignee tiket web berbeda dari tabel di atas (tiket rilis tidak di-assign `Mr-Gahara`, tiket
web lain di-assign `Mr-Gahara`, atau tanpa assignee), laporkan di kategori Dokumentasi yang
tertinggal sebagai penugasan menyimpang.

Sesi ini HANYA MEMBACA dan MELAPORKAN: jangan mengubah berkas, commit, membuat atau mengubah tiket,
menjalankan e2e, atau menjalankan migrasi. Bila menemukan yang perlu dikerjakan, cukup laporkan dan
sebut tiket yang cocok, atau usulkan tiket baru.

## Keadaan terkini (diambil otomatis)
- HEAD web: !`cd ~/Documents/frontend-web && git fetch --quiet origin && git --no-pager log --oneline -4 && git status --short --branch | head -5`
- Backend: !`BE=~/Documents/backend-js; git -C "$BE" fetch --all --quiet; echo "lokal $(git -C "$BE" rev-parse --short HEAD) ($(git -C "$BE" branch --show-current))"; for r in yoga ridho nizar main; do echo "origin/$r mundur-maju:$(git -C "$BE" rev-list --left-right --count HEAD...origin/$r | tr '\t' ' ')"; done`
- Tiket web terbuka: !`gh issue list -R Mr-Gahara/frontend-web --state open --limit 50 --json number,title,labels,assignees --jq '.[]|"#\(.number) \(.title) [\([.labels[].name]|join(","))] @\([.assignees[].login]|join(","))"' | cut -c1-200`
- PR web terbuka: !`gh pr list -R Mr-Gahara/frontend-web --state open --json number,title,headRefName,reviewDecision --jq '.[]|"#\(.number) \(.title) (\(.headRefName)) \(.reviewDecision)"' | cut -c1-200`
- Tiket backend terbuka: !`gh issue list -R Mr-Gahara/backend-js --state open --limit 50 --json number,title,labels --jq '.[]|"#\(.number) \(.title) [\([.labels[].name]|join(","))]"' | cut -c1-200`
- Pemeriksa dokumen: !`cd ~/Documents/frontend-web && npm run --silent docs:periksa -- --metrik 2>&1 | tail -6`

## Sumber yang dibaca (seluruhnya, bagian yang relevan)
1. `docs/README.md` dan seluruh `docs/inti/*.md`, terutama `inti/tiket-dan-pr.md`.
2. Isi setiap tiket web terbuka (`gh issue view <n> -R Mr-Gahara/frontend-web`) dan tiket backend
   yang ditautkan tiket web (penahan `menunggu:backend`).
3. `docs/referensi/utang-pengujian.md` (kelima bagiannya).
4. `docs/kontrak/temuan.md` (butir yang masih terbuka; tabelnya lebar, ambil lewat grep) dan
   `docs/referensi/antrean-web.md` bagian Ditunda (riwayat paket PW sebelum 9 Desember 2026).
5. `docs/referensi/rencana-struk-tutup-kasir.md` dan `rencana-struk-dapur.md` (keputusan terbuka).
6. Bagian "Utang terbuka" setiap `docs/modul/*.md` (grep judulnya).
7. Backend: baris `Menunggu verifikasi`, `Perlu diperbaiki`, `Perlu diputuskan` di
   `docs/pengembangan/klien.md`, dan `docs/klien/web.md` bila backend maju dari commit acuan di
   `docs/inti/status.md`.
8. Dokumentasi yang belum diperbarui: bandingkan commit acuan di status.md, pengujian.md, dan
   tiket dengan HEAD web dan backend; laporkan angka, hash, atau status yang tertinggal, termasuk
   tiket yang sudah selesai tetapi masih terbuka, atau tiket tanpa assignee.
   Penanda sementara di kode: grep `TODO|FIXME|sementara|menunggu backend` di `app components
   features lib hooks` (glob dikutip).

## Bentuk laporan
Satu tabel per kategori. Setiap baris WAJIB punya kode pekerjaan: kolom pertama nomor tiket
(`#3`, atau `backend-js#7` untuk tiket backend); bila hal itu belum punya tiket, tulis
`baru` beserta usulan judul `PWnn: ...` (nomor sesudah PW tertinggi di judul tiket dan
antrean-web.md) agar dapat langsung dibuat tiketnya. Kolom kedua **Penanggung jawab** menurut
tabel Peran (Nizar, Ridho, atau Yoga untuk tiket backend). Kolom lain: rujukan terkait (butir temuan,
label B, kode keputusan, kode PW lama), isi singkat, sumber (berkas:bagian atau tiket), dan
langkah berikutnya. Kategori, urut:
1. **Dapat dikerjakan sekarang**
2. **Dikerjakan sesudah keputusan pemegang web** (sebut pertanyaannya)
3. **Menunggu backend** (sebut tiket backend penahannya)
4. **Menunggu izin dan rilis**: suite e2e penuh menunggu izin Nizar; tiket `jenis:rilis` hanya
   dikerjakan Ridho. Untuk setiap tiket rilis sebut kesiapannya: laporan "siap dirilis" dari
   Nizar di tiket (commit `main` yang diuji dan hasil uji), apakah commit itu sama dengan
   `origin/main`, CI `main` hijau, dan Urutan rilis di `docs/referensi/antrean-web.md` (pekerjaan
   web lain yang masih harus selesai lebih dulu).
5. **Ditunda** (multi-outlet, rilis aplikasi, VPS, pasca-MVP, dsb.) beserta syarat dibukanya
6. **Dikecualikan / tidak dapat dibuktikan** (utang pengujian yang alasannya data atau lingkungan)
7. **Temuan, bug, dan error terbuka** (frontend maupun backend)
8. **Dokumentasi yang tertinggal**
Lalu daftar PR terbuka beserta keadaannya (menunggu tinjauan Yoga, CI merah, siap merge).
Tutup dengan rekomendasi satu tiket untuk sesi berikutnya beserta perintahnya
(`/lanjut-frontend-web <nomor>`), menurut pemakai sesi ini:
- Nizar: tiket web berprioritas tertinggi yang dapat dikerjakan sekarang, bukan `jenis:rilis`.
- Ridho: tiket `jenis:rilis` yang di-assign kepadanya bila sudah siap menurut kategori 4; bila
  belum, sebut apa yang menahannya dan siapa yang harus bertindak, tanpa merekomendasikan tiket
  web lain untuk dikerjakan Ridho.
