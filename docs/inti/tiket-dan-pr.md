# Tiket dan PR

Sifat perubahan: **Jarang**: bertambah saat alur tiket atau peran berubah.

Lapis inti: kirim di setiap chat baru. Ditulis 9 Desember 2026 saat
serah terima pekerjaan ke sistem tiket.

Sejak 9 Desember 2026 malam Ridho membantu Ajis merilis aplikasi mobile,
sehingga pekerjaan web dan backend diserahkan ke sistem tiket GitHub.
Sejak 10 Desember 2026 prioritas rilis aplikasi adalah unduhan APK dari
website POS (target Januari 2027); Google Play ditunda. Berkas ini
mengalahkan kalimat lain di dokumentasi yang menganggap Ridho
satu-satunya pelaku (push langsung ke `main`, izin pemilik proyek),
untuk pekerjaan sejak tanggal itu.

## Peran

| Orang | GitHub | Peran |
|---|---|---|
| Nizar | `BucinBatagor` | Pemegang web: mengerjakan dan memutuskan tiket web, merge PR web, meninjau PR backend |
| Yoga | `Yanaez` | Pemegang backend: mengerjakan dan memutuskan tiket backend, merge PR backend, meninjau PR web |
| Ridho | `Mr-Gahara` | Admin. Memantau progres; boleh membuat dan meng-assign tiket atau PR bila ada yang menyimpang. Satu-satunya yang merilis ke produksi, web maupun backend (tiket `jenis:rilis`), dan memegang tiket admin: akun, legal (misalnya teks kebijakan privasi `frontend-web#13`), domain, DNS, dan email perusahaan (misalnya `frontend-web#25`), serta dokumen alur rilis. Tiket admin itu sengaja di-assign Ridho walau bukan `jenis:rilis` |
| Ajis | `Deterlicious` | Pemegang aplikasi mobile (repo `frontend-flutter`): mengerjakan tiket mobile berkode `MBnn` lewat PR. Peninjau PR mobile Yoga (yang menyentuh API) dan Ridho, sesuai dokumen tiket-dan-pr di repo mobile; Nizar tidak meninjau PR mobile dan tidak butuh akses repo mobile: info mobile yang dibutuhkan web (misalnya minSdk, screenshot, rilis APK) ditulis Ridho atau Ajis di tiket web terkait (Ridho, 11 Desember 2026). Rilis aplikasi hanya Ridho |

"Pemilik proyek" di dokumen ini, untuk keputusan sejak 9 Desember
2026, berarti Nizar untuk web dan Yoga untuk backend: keputusan
produk, membuang skenario uji, dan izin suite e2e penuh. Keputusan
yang sudah tercatat atas nama pemilik proyek sebelum tanggal itu tetap
berlaku dan tidak dibalik tanpa pembahasan dengan pemegang repo
(`inti/keputusan-rancangan.md`).

**Rilis produksi hanya Ridho** (Ridho, 9 Desember 2026), baik web
maupun backend: membangun dan mengirim image web
(`deploy/kirimFrontend.sh`), memajukan `main` backend, dan apa pun di
VPS. Nizar dan Yoga tidak diberi akses SSH ke VPS dan tidak merilis,
juga tidak lewat Claude Code. Tiket `jenis:rilis` selalu di-assign
Ridho; pemegang repo cukup menyiapkan kode yang siap dirilis dan
memberi tahu di tiket itu. Bila belum ada tiket rilis yang terbuka dan
pemegang repo menilai pekerjaan sudah aman serta siap dirilis, Nizar
atau Yoga membuat tiket `jenis:rilis` untuk Ridho (template Rilis):
commit atau PR yang siap, hasil uji (termasuk suite e2e penuh bila
sudah diizinkan dan dijalankan), dan catatan konfigurasi produksi.

Ridho mengerjakan tiket rilis web dengan `/lanjut-frontend-web <nomor>`
(Ridho, 10 Desember 2026): Claude memeriksa kesiapan (laporan siap
dari Nizar di tiket, commit yang diuji sama dengan `origin/main`, CI
hijau, Urutan rilis, repo bersih), memberi perintah persis, lalu
Ridho sendiri yang menjalankan `kirimFrontend.sh` dan perintah VPS
lewat `!`. Sesudahnya Claude memeriksa 4 URL verifikasi, menulis
catatan rilis di tiket, dan membuka PR dokumen. Larangan bagi Claude
menjalankan perintah produksi tetap berlaku.

Nizar boleh membuat tiket dan PR untuk Yoga di `backend-js` (misalnya
temuan backend dari web), dan Yoga sebaliknya untuk Nizar di
`frontend-web`.

## Tempat tiket

- Tiket web: Issues repo `Mr-Gahara/frontend-web`.
- Tiket backend: Issues repo `Mr-Gahara/backend-js`.
- Papan bersama: GitHub Project "Tachyon POS"
  (`https://github.com/users/Mr-Gahara/projects/2`), kolom Status:
  Baru, Siap, Menunggu, Dikerjakan, Ditinjau, Selesai.

Label yang sama di kedua repo:

| Label | Arti |
|---|---|
| `jenis:paket` | Pekerjaan terencana (dulu paket PW di web, AR di backend) |
| `jenis:temuan` | Ketidakselarasan atau bug terverifikasi (dulu butir `kontrak/temuan.md`) |
| `jenis:keputusan` | Harus diputuskan pemegang repo sebelum dikerjakan |
| `jenis:rilis` | Kirim ke produksi; selalu di-assign dan dikerjakan Ridho |
| `jenis:dokumen` | Dokumentasi saja |
| `menunggu:backend`, `menunggu:web`, `menunggu:mobile` | Tertahan tiket di repo lain (backend, web, atau aplikasi mobile); tiket penahannya ditautkan di isi |
| `menunggu:izin` | Tertahan sampai diizinkan: suite penuh oleh pemegang repo, rilis oleh Ridho |
| `prioritas:tinggi`, `prioritas:sedang`, `prioritas:rendah` | Urutan kerja |

Judul tiket web tetap memakai kode paket agar rujukan lama tersambung:
`PWnn: <isi>`. Kode berikutnya PW107. Kode yang sudah ada di
`referensi/antrean-web.md` tidak dipakai ulang.

## Alur satu tiket web

1. Ambil tiket berstatus Siap, assign diri sendiri, pindah ke
   Dikerjakan.
2. Branch dari `main` terbaru: `pw/<nomor issue>-<ringkas>`, misalnya
   `pw/3-hapus-barang-gudang`.
3. Kerjakan menurut `inti/cara-kerja.md` (Alur setiap perubahan):
   rencana, keputusan lewat dialog, tsc, ESLint, vitest penuh, spec e2e
   terdampak.
4. Dokumen penutup (status, pengujian, modul, utang pengujian) masuk
   PR yang sama, bukan commit terpisah di `main`.
5. Push branch, buka PR ke `main` berisi `Closes #<nomor>`, minta
   tinjauan Yoga, pindah ke Ditinjau.
6. Yoga meninjau dengan `/tinjau-pr-web <nomor PR>` (skill di repo
   backend-js). `main` dilindungi:
   wajib PR, CI hijau, dan 1 approval. Pengecualian (Ridho, 10
   Desember 2026): PR atas pekerjaan atau tiket yang dibuat dan
   di-assign Ridho untuk dirinya sendiri, termasuk tiket rilis dan PR
   dokumen sesudah rilis, tidak butuh approval dan di-merge Ridho
   dengan hak admin (`gh pr merge <n> --merge --admin --delete-branch`).
   Syarat lain tetap: CI hijau (bila `BEHIND`, `gh pr update-branch`
   lalu tunggu CI hijau lagi), merge commit, dan tanpa atribusi Claude.
   Contoh pertama PR #22 (`89b7b27`) dan #23 (`31f0405`).
7. Sesudah disetujui, Nizar merge dengan `/gabung-pr-web <nomor PR>`
   (PR Nizar tetap wajib approval Yoga dan di-merge Nizar)
   sebelum mengambil tiket berikutnya. Selalu merge commit, bukan
   squash atau rebase: dokumen penutup mengutip hash commit dari branch
   tiket, dan `docs:periksa` menolak hash yang hilang dari riwayat.
   Branch dihapus, tiket tertutup lewat `Closes`, kartu ke Selesai.

Temuan backend yang muncul saat mengerjakan tiket web: verifikasi dari
kode backend, lalu buat tiket di `backend-js` berlabel `jenis:temuan`
dan assign Yoga, berisi bukti, penyebab, kenapa penting, saran, dan
penanganan sementara di web (`inti/backend.md`, Bila menemukan bug
backend). Tiket web yang tertahan diberi `menunggu:backend` dan tautan
tiket itu. Nomor butir baru tetap dicatat di `kontrak/temuan.md`.

## Alur backend (ringkas)

Setiap tiket atau PR backend memakai branch sendiri dan di-merge ke
cabang `yoga`, yang kini menjadi cabang integrasi. Rinciannya di
dokumentasi repo backend. Web membandingkan backend lokal dengan
`origin/yoga` (selain `ridho`, `nizar`, dan `main`) setiap memulai
sesi.

## Antrean lama

`referensi/antrean-web.md` (PW01 sampai PW85) dan
`referensi/laporan-untuk-backend.md` (butir 199 sampai 210) menjadi
riwayat sejak 9 Desember 2026. Isinya yang masih terbuka dipindah ke
tiket:

| Asal | Tiket |
|---|---|
| PW80 | `frontend-web#1` |
| PW63 | `frontend-web#2` |
| PW78 | `frontend-web#3` |
| PW83 | `frontend-web#4` |
| PW85 (baru) | `frontend-web#5` |
| Pasang skill dan keluarkan `.claude/skills` | `frontend-web#6` |
| Butir 199 sampai 210 | `backend-js#3` sampai `backend-js#14` (urut tabel Prioritas: 199, 200, 201, 202, 203, 204, 205, 207, 206, 209, 210, 208) |
| Catatan backend `docs/pengembangan/klien.md`: butir 48 dan 199 sampai 210 | `backend-js#15` |
| Gabungkan `ridho` ke `yoga` dan pasang skill backend | `backend-js#16` |
| Akses SSH deploy VPS (ditutup: rilis tetap Ridho, tanpa akses untuk Nizar dan Yoga) | `backend-js#17` |

## Aturan yang dulu hanya di catatan lokal Ridho

Berlaku untuk siapa pun yang bekerja dengan Claude Code di repo ini:

- Tanpa atribusi Claude (`Co-Authored-By`, "Generated with") di commit,
  PR, maupun berkas repo; penulis commit adalah orangnya sendiri
  (`inti/cara-kerja.md`, Atribusi commit).
- Claude menjalankan sendiri seluruh langkah, termasuk push branch dan
  membuka PR; keputusan penting tetap lewat dialog.
- Suite e2e penuh hanya atas izin pemegang web; spec per berkas boleh
  ditulis dan dijalankan kapan saja. Spec ber-OTP hanya di suite penuh
  (`inti/pengujian.md`).
- Run panjang (suite penuh, kelompok per peran) dijalankan langsung di
  latar, bukan dipantau dengan loop `pgrep`, `sleep`, atau Monitor;
  begitu selesai, langsung lanjut (`referensi/helper-dan-shell.md`).
- Rilis produksi hanya dikerjakan Ridho, paling akhir sesudah
  pekerjaan web yang dapat dikerjakan selesai
  (`referensi/antrean-web.md`, Urutan rilis). Claude tidak menjalankan
  `kirimFrontend.sh`, SSH ke VPS, maupun perintah produksi lain.
- Nomor WhatsApp admin (LG1a) dan data kontak sejenis tidak ditulis di
  dokumentasi, tiket, maupun pesan commit.
- Laporan temuan backend ditulis lengkap di tiket `backend-js`, bukan
  teks siap salin di percakapan.

## Skill Claude Code

Di repo privat `Mr-Gahara/skill-claude`, dipasang di `~/.claude/skills/`
(sejak `frontend-web#6`; sebelumnya `.claude/skills/` repo ini):

| Skill | Pemakai | Gunanya |
|---|---|---|
| `/sisa-frontend-web` | Nizar, Ridho | Laporan sisa pekerjaan web dengan penanggung jawab per baris, baca saja |
| `/lanjut-frontend-web <nomor issue>` | Nizar, Ridho | Kerjakan satu tiket sampai PR; Ridho hanya tiket rilis web |
| `/gabung-pr-web <nomor PR>` | Nizar, Ridho | Merge PR yang sudah disetujui, lalu rapikan branch, tiket, dan papan; Ridho hanya PR pekerjaannya sendiri, dengan `--admin` |
| `/tinjau-pr-backend <nomor PR>` | Nizar | Tinjau PR backend Yoga; approve atau minta perubahan sesudah dipilih peninjau |

Skill web dan backend disimpan bersama di repo privat
`Mr-Gahara/skill-claude`, bukan di repo publik web maupun backend
(keputusan Ridho, 10 Desember 2026, menggantikan "repo milik
pemakainya"). Pasangannya di `backend-js`: `/sisa-backend-js`, `/lanjut`,
`/gabung-pr-backend`, dan `/tinjau-pr-web` (semuanya Yoga). Cara
membuat, memasang, dan mengubahnya di `referensi/skill-claude-code.md`.
