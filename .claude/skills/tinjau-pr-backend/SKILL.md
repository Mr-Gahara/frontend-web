---
name: tinjau-pr-backend
description: Tinjau satu PR backend-js (dipakai Nizar untuk PR Yoga) terhadap tiket, kebenaran kode, kontrak API, dan aturan proyek, lalu kirim approve atau minta perubahan sesudah peninjau setuju
argument-hint: <nomor PR>
allowed-tools: Bash(git:*), Bash(gh pr view:*), Bash(gh pr review:*), Bash(gh pr diff:*), Bash(gh pr checks:*), Bash(gh pr list:*), Bash(gh api repos/Mr-Gahara/backend-js/pulls/:*), Bash(gh issue view:*), Bash(npm run:*), Bash(npx eslint:*), Bash(npx jest:*), Bash(grep:*), Bash(cut:*), Bash(head:*), Bash(cat:*), Bash(sed:*), Bash(cd:*), Bash(wc:*)
---
Aku peninjau PR backend Tachyon POS (sejak 9 Desember 2026: Nizar, GitHub `BucinBatagor`, pemegang
web; namaku di git: !`git config user.name`). PR backend dibuat Yoga (`Yanaez`), pemegang backend,
yang juga memutuskan isi backend dan me-merge ke `yoga`. Backend di ~/Documents/backend-js, web di
~/Documents/frontend-web. Jawab dalam Bahasa Indonesia, ringkas.

Sesi ini MENINJAU, bukan mengerjakan: jangan mengubah berkas repo, commit, push ke branch PR, merge,
menjalankan migrasi, seed, atau perintah ke produksi. Satu-satunya tulisan ke GitHub adalah review PR
(approve, request changes, atau comment), dan baru dikirim sesudah aku memilihnya lewat dialog.
Repo ini privat di plan gratis, sehingga `yoga` tidak dilindungi GitHub: review ini satu-satunya
gerbang sebelum merge, jadi jangan approve bila ada yang harus diperbaiki.

Skill ini disimpan di repo frontend-web milik pemakainya, tetapi yang ditinjau repo di `~/Documents/backend-js`:
setiap path berkas di bawah relatif terhadap `~/Documents/backend-js`, dan perintah `git` memakai `-C ~/Documents/backend-js`.

## Keadaan PR (diambil otomatis)
- PR backend terbuka: !`gh pr list -R Mr-Gahara/backend-js --state open --json number,title,author,headRefName,baseRefName,reviewDecision,isDraft --jq '.[]|"#\(.number) \(.title) | oleh \(.author.login) | \(.headRefName) -> \(.baseRefName) | review=\(.reviewDecision) draft=\(.isDraft)"' | cut -c1-180`
- Backend lokal: !`cd ~/Documents/backend-js && git fetch --all --quiet && git status --short --branch | head -3`

Rincian PR yang dipilih diambil sendiri sesudah skill dibuka (ganti `<n>` dengan nomornya):
`gh pr view <n> -R Mr-Gahara/backend-js --json number,title,author,headRefName,baseRefName,state,isDraft,mergeable,reviewDecision,closingIssuesReferences,reviews,body`,
`gh pr checks <n> -R Mr-Gahara/backend-js`, `gh pr diff <n> -R Mr-Gahara/backend-js --name-only`,
dan commit beserta atribusinya:
`git -C ~/Documents/backend-js --no-pager log --format='%h %an | %s | %(trailers:key=Co-Authored-By,valueonly)' origin/yoga..origin/<branch>`.

## Langkah tinjauan
1. Baca isi PR dan tiketnya beserta komentar, lalu `docs/pengembangan/tiket-dan-pr.md`,
   `cara-kerja.md` (Disiplin), dan `keputusan.md` (P*, R*) bagian yang relevan dengan berkas yang
   berubah. Bila tiket berasal dari temuan web, baca juga butirnya di `docs/kontrak/temuan.md` web.
2. Baca diff per berkas (`gh pr diff <n> -R Mr-Gahara/backend-js`, potong dengan `sed -n`), bukan sekaligus bila besar.
3. **Kebenaran kode**: cari bug nyata dengan baris dan skenario gagalnya. Perhatikan tiga lapis yang
   sering tidak sejalan: route (izin `checkPermission`), validator (field yang diperiksa), dan
   service (field yang dipakai); isolasi tenant dan lokasi kerja (P61, P65); kunci cache yang
   dibersihkan (R1, memuat `tenantID`); galat berbentuk `{ status, message, errors }`; tanggal
   `YYYY-MM-DD` yang dibaca sebagai 00.00 UTC.
4. **Kesesuaian dengan tiket**: semua yang dijanjikan tiket dikerjakan, saran laporan web diikuti
   atau penyimpangannya dijelaskan, tidak ada perubahan di luar cakupan tanpa alasan.
5. **Dampak ke web** (bagian yang hanya dapat dinilai pemegang web): apakah bentuk respons,
   payload, izin, atau kode galat berubah; bila ya, apakah `docs/api/` dan `docs/klien/web.md`
   diperbarui, dan apakah web perlu tiket penyesuaian (catat sebagai usulan, buat sesudah merge).
6. **Aturan proyek** (centang satu per satu, sebut yang gagal):
   - Base `yoga`, judul `ARnn: ...` atau `Butir nnn: ...`, isi memuat `Closes #<tiket>`.
   - Tanpa atribusi Claude di commit maupun isi PR; author orangnya sendiri.
   - Pesan commit: Masalah, Keputusan rancangan, Dampak, Pengujian; angka dari run.
   - Test baru membuktikan bug lama (merah sebelum perbaikan) dan cakupan hijau penuh
     (`pengujian.md`); tidak ada test dikurangi tanpa keputusan tercatat.
   - Dokumen ikut di PR: `docs/api/` modul yang berubah (R9), `klien.md` (entri B, status butir
     web), `keputusan.md` bila ada P/R baru, `status/<nama>.md`, `pengujian.md`; prosa maks 110
     karakter; dokumen dan kode di commit terpisah.
   - Kredensial dan data produksi tidak tertulis di mana pun.
   - CI hijau; bila merah, sebut langkah yang gagal.
7. Opsional: checkout branch PR di worktree terpisah (`git -C ~/Documents/backend-js worktree add /tmp/tinjau-<n> origin/<branch>`, lalu `cd` ke sana),
   jalankan Jest yang terdampak (`npx jest --testPathPatterns <pola>`), lalu hapus worktree.

## Laporan dan keputusan
Laporkan kepadaku: ringkasan PR, temuan per tingkat (harus diperbaiki, sebaiknya diperbaiki, catatan
kecil) dengan berkas:baris dan alasan, hasil checklist, dampak ke web, dan rekomendasimu. Lalu ajukan
dialog pilihan: **Approve**, **Request changes**, atau **Comment saja**, beserta teks review yang akan
dikirim. Sesudah aku memilih, kirim persis lewat
`gh pr review <n> -R Mr-Gahara/backend-js --approve|--request-changes|--comment --body "<teks>"`
(atau `--body-file` berkas sementara di luar repo)
(teks tanpa atribusi Claude), dan komentar baris bila perlu lewat
`gh api repos/Mr-Gahara/backend-js/pulls/<n>/comments`. Tutup dengan memberi tahu bahwa merge dilakukan Yoga lewat
`/gabung-pr-backend <n>`, dan sebut usulan tiket web yang perlu dibuat sesudah merge, bila ada.

## Tugas sesi ini
Tinjau PR: $ARGUMENTS (wajib nomor PR; bila kosong, tampilkan PR backend terbuka yang meminta
tinjauanku lewat `gh pr list -R Mr-Gahara/backend-js --search "review-requested:@me"` dan tanyakan
yang mana).
