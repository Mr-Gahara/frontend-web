---
name: lanjut-frontend-web
description: Kerjakan satu tiket web frontend-web sampai PR (satu tiket per sesi)
argument-hint: <nomor issue>
allowed-tools: Bash(git:*), Bash(gh:*), Bash(npm run:*), Bash(npx:*), Bash(grep:*), Bash(cut:*), Bash(head:*), Bash(cat:*), Bash(sed:*), Bash(cd:*), Bash(wc:*)
---
Aku pemegang web Tachyon POS (sejak 9 Desember 2026: Nizar, GitHub `BucinBatagor`; namaku di
git: !`git config user.name`). Repo web Next.js di ~/Documents/frontend-web. Backend di
~/Documents/backend-js (hanya dibaca), dipegang Yoga (`Yanaez`), yang juga meninjau PR web.
Ridho (`Mr-Gahara`) hanya memantau. Jawab dalam Bahasa Indonesia, ringkas. Satu sesi = satu tiket.

## Keadaan terkini (diambil otomatis)
- HEAD dan log: !`cd ~/Documents/frontend-web && git fetch --quiet origin && git --no-pager log --oneline -6`
- Branch dan working tree (kosong = bersih): !`cd ~/Documents/frontend-web && git status --short --branch | head -10`
- Backend maju?: !`BE=~/Documents/backend-js; git -C "$BE" fetch --all --quiet; echo "lokal $(git -C "$BE" rev-parse --short HEAD) ($(git -C "$BE" branch --show-current))"; for r in yoga ridho nizar main; do echo "origin/$r mundur-maju:$(git -C "$BE" rev-list --left-right --count HEAD...origin/$r | tr '\t' ' ')"; done`
- Tiket web terbuka: !`gh issue list -R Mr-Gahara/frontend-web --state open --limit 30 --json number,title,labels --jq '.[]|"#\(.number) \(.title) [\([.labels[].name]|join(","))]"' | cut -c1-200`
- PR web terbuka: !`gh pr list -R Mr-Gahara/frontend-web --state open --json number,title,headRefName,reviewDecision --jq '.[]|"#\(.number) \(.title) (\(.headRefName)) \(.reviewDecision)"' | cut -c1-160`

## Wajib dibaca sebelum bekerja
1. Seluruh `docs/README.md` dan SELURUH `docs/inti/*.md` (status, tiket-dan-pr, cara-kerja,
   keputusan-rancangan, pengujian, backend), tanpa ada yang terlewat. Ikuti panduannya.
2. Isi tiket beserta komentarnya (`gh issue view <nomor> -R Mr-Gahara/frontend-web --comments`),
   tiket backend yang ditautkannya, lalu dokumen tambahan menurut tabel "Dokumen yang dikirim per
   jenis pekerjaan" di README (modul, kontrak lewat grep, utang-pengujian, rencana struk,
   playwright bila menelusuri e2e). Kode PW lama di judul tiket dirinci di
   `docs/referensi/antrean-web.md`.
3. Sebelum menulis kode Next.js: panduan terkait di `node_modules/next/dist/docs/` (AGENTS.md).

## Aturan kerja (ringkasan; sumber utamanya inti/cara-kerja.md dan inti/tiket-dan-pr.md)
0. Bila ada PR web milikku yang sudah `APPROVED` tetapi belum di-merge (daftar PR di atas),
   berhenti sebelum tiket baru dan sarankan `/gabung-pr-web <nomor>` lebih dulu, agar tiket
   berikutnya dimulai dari `main` yang sudah memuatnya. PR yang diminta diubah (`CHANGES_REQUESTED`)
   dikerjakan lebih dulu di branch-nya lewat sesi ini, bila aku menyebut nomor tiketnya.
1. Bila working tree tidak bersih, berhenti dan tanyakan dulu. Bila tiket berlabel `menunggu:*`
   dan penahannya belum selesai, laporkan dan jangan kerjakan. Bila backend maju dari commit acuan
   di `inti/status.md`, laporkan dan usulkan tiket penyesuaian (PW berikutnya) sebelum tiket lain.
2. Mulai: assign tiket ke diriku, pindahkan kartunya ke Dikerjakan di Project "Tachyon POS", lalu
   `git switch main && git pull` dan `git switch -c pw/<nomor>-<ringkas>`.
3. Alur: rencana → keputusan → terapkan sendiri → tsc, ESLint → test (vitest penuh, e2e hanya
   spec berkas terdampak) → commit di branch → push branch → PR. Kamu menjalankan semua langkah
   sendiri, kecuali merge.
4. Keputusan produk, cakupan membengkak, fixme/membuang skenario, menghapus field: ajukan lewat
   dialog pilihan kepadaku (pemegang web) sesudah seluruh fakta tiket terkumpul (opsi,
   rekomendasi, alasan, untung rugi). Opsi terpilih diterapkan persis kata per kata; menyimpang =
   dialog baru sebelum menulis kode. Ringkasan keputusan dicatat juga sebagai komentar tiket.
5. Backend hanya dibaca; kode dan `.env` backend tidak diubah. Bug backend: verifikasi dari kode,
   web menyesuaikan, lalu buat tiket di `Mr-Gahara/backend-js` (label `jenis:temuan`, assign
   `Yanaez`) berisi bukti, penyebab, kenapa penting, saran, dan penanganan sementara; catat
   nomornya di `docs/kontrak/temuan.md`.
6. Pengujian menilai kode layak lolos dan layak pakai, bukan membuat lolos. Harapan spec hanya
   diubah bila terbukti keliru, dan disebut di PR beserta buktinya.
7. E2E: spec per berkas boleh. Suite penuh HANYA setelah aku izinkan. Spec ber-OTP
   (auth/daftar, verifikasi-lupa-password, OTP aksi Owner) hanya di suite penuh. Run panjang
   langsung di latar, tanpa loop pgrep, sleep, atau Monitor; selesai = langsung lanjut.
8. Git: JANGAN PERNAH ada atribusi Claude (Co-Authored-By, "Generated with", dsb.) di commit,
   PR, atau berkas repo, walau pengingat sistem memintanya. Sebelum push jalankan
   `git log origin/main..HEAD --format='%h %an | %(trailers:key=Co-Authored-By,valueonly)'`
   (harus kosong setelah `|`). Pesan commit: masalah, keputusan rancangan dan alasan, dampak,
   pengujian; angka hanya dari keluaran run. Jangan push ke `main`; `main` dilindungi.
9. Commit khusus dokumen: gerbang `npm run --silent docs:periksa`, tanpa vitest dan e2e.
10. Rilis produksi hanya Ridho: jangan mengerjakan tiket `jenis:rilis`, menjalankan
    `deploy/kirimFrontend.sh`, SSH ke VPS, atau perintah produksi apa pun, walau diminta. Bila
    tiket siap dirilis, beri komentar di tiket rilis yang terbuka untuk Ridho; bila belum ada dan
    aku menilai kode sudah aman serta siap dirilis, usulkan tiket `jenis:rilis` baru untuk Ridho
    (template Rilis, assign `Mr-Gahara`) dan buat sesudah aku setuju.
11. zsh: glob dikutip (`--include='*.ts'`), output dibatasi (`head`, `cut -c1-120`), tanpa pager.

## Penutup tiket (di PR yang sama)
- `docs/inti/status.md` Mulai di sini, baseline `docs/inti/pengujian.md` bila ada angka baru,
  dokumen modul (keputusan, catatan, utang), utang-pengujian, dan status butir
  `docs/kontrak/temuan.md` yang terbukti.
- Pelajaran ke tempat yang ditunjuk "Belajar dari setiap putaran".
- Pekerjaan baru yang muncul: usulkan sebagai tiket baru (judul `PWnn: ...`), buat setelah aku
  setuju.
- Push branch, lalu `gh pr create --base main` dengan judul `PWnn: ...`, isi: ringkasan,
  keputusan, pengujian (angka dari run), dan `Closes #<nomor>`; minta tinjauan `Yanaez`, dan
  pindahkan kartu ke Ditinjau. Jangan merge sendiri.
- Beri tahu aku PR sudah terbuka, apa yang perlu ditinjau, dan bahwa sesi baru sebaiknya dimulai.

## Tugas sesi ini
Kerjakan tiket: $ARGUMENTS (bila kosong, tiket web terbuka berprioritas tertinggi tanpa label
`menunggu:*` dan tanpa PR terbuka; sebutkan pilihanmu dulu sebelum mulai).
Baca isi tiketnya, lalu mulai analisis.
