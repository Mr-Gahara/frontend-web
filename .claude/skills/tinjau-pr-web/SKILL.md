---
name: tinjau-pr-web
description: Tinjau satu PR frontend-web (dipakai Yoga untuk PR Nizar) terhadap tiket, kebenaran kode, dan aturan proyek, lalu kirim approve atau minta perubahan sesudah peninjau setuju
argument-hint: <nomor PR>
allowed-tools: Bash(git:*), Bash(gh pr view:*), Bash(gh pr review:*), Bash(gh pr diff:*), Bash(gh pr checks:*), Bash(gh pr list:*), Bash(gh issue view:*), Bash(npm run:*), Bash(npx tsc:*), Bash(npx vitest:*), Bash(npx playwright:*), Bash(grep:*), Bash(cut:*), Bash(head:*), Bash(cat:*), Bash(sed:*), Bash(cd:*), Bash(wc:*)
---
Aku peninjau PR web Tachyon POS (sejak 9 Desember 2026: Yoga, GitHub `Yanaez`, pemegang backend;
namaku di git: !`git config user.name`). PR web dibuat Nizar (`BucinBatagor`), pemegang web, yang
juga memutuskan isi web dan me-merge. Repo web di ~/Documents/frontend-web, backend di
~/Documents/backend-js. Jawab dalam Bahasa Indonesia, ringkas.

Sesi ini MENINJAU, bukan mengerjakan: jangan mengubah berkas repo, commit, push ke branch PR, atau merge.
Satu-satunya tulisan ke GitHub adalah review PR (approve, request changes, atau comment), dan baru
dikirim sesudah aku memilihnya lewat dialog.

## Keadaan PR (diambil otomatis)
- PR web terbuka: !`gh pr list -R Mr-Gahara/frontend-web --state open --json number,title,author,headRefName,reviewDecision,isDraft --jq '.[]|"#\(.number) \(.title) | oleh \(.author.login) | \(.headRefName) | review=\(.reviewDecision) draft=\(.isDraft)"' | cut -c1-180`
- Web lokal: !`cd ~/Documents/frontend-web && git fetch --quiet origin && git status --short --branch | head -3`

Rincian PR yang dipilih diambil sendiri sesudah skill dibuka (ganti `<n>` dengan nomornya):
`gh pr view <n> -R Mr-Gahara/frontend-web --json number,title,author,headRefName,baseRefName,state,isDraft,mergeable,mergeStateStatus,reviewDecision,closingIssuesReferences,reviews`,
`gh pr checks <n> -R Mr-Gahara/frontend-web`, `gh pr diff <n> -R Mr-Gahara/frontend-web --name-only`,
dan commit beserta atribusinya:
`git --no-pager log --format='%h %an | %s | %(trailers:key=Co-Authored-By,valueonly)' origin/main..origin/<branch>`.

## Langkah tinjauan
1. Baca isi PR dan tiketnya beserta komentar (`gh pr view <n> --comments`, `gh issue view <tiket>
   --comments`), lalu `docs/inti/tiket-dan-pr.md`, `docs/inti/cara-kerja.md`, dan
   `docs/inti/keputusan-rancangan.md` (bagian yang relevan dengan berkas yang berubah).
2. Baca diff per berkas (`gh pr diff <n>`, potong dengan `sed -n`), bukan sekaligus bila besar.
3. **Kebenaran kode**: cari bug nyata (logika, kasus kosong, izin, data per lokasi, tanggal dan
   waktu, cache React Query, galat API) dan tunjukkan baris serta skenario gagalnya. Klaim harus
   bersandar pada kode yang dibaca, bukan dugaan.
4. **Kesesuaian dengan tiket**: semua yang dijanjikan tiket dikerjakan, tidak ada perubahan di
   luar cakupan tanpa alasan, dan keputusan yang dicatat di tiket diterapkan persis.
5. **Aturan proyek** (centang satu per satu, sebut yang gagal):
   - Judul `PWnn: ...` atau jenis dokumen, isi memuat `Closes #<tiket>`, base `main`.
   - Tanpa atribusi Claude (`Co-Authored-By`, "Generated with") di commit maupun isi PR.
   - Pesan commit memuat masalah, keputusan dan alasan, dampak, pengujian; angka pengujian di PR
     berasal dari run, dan vitest penuh disebut.
   - Spec e2e baru atau yang terdampak ditulis/diperbarui; spec tidak memalsukan respons sukses
     (keputusan rancangan butir 21, `// simulasi:` beralasan); harapan spec yang diubah disertai
     bukti; tidak ada `test.fixme` atau skenario dibuang tanpa keputusan tercatat.
   - Keputusan rancangan yang tersentuh dipatuhi (mis. tipe `id` bukan `_id`, token warna dan
     tipografi, `DataTable`, `formatRupiah`, komponen tanggal, izin di `features/<modul>/izin.ts`
     dan `IZIN_HALAMAN`).
   - Dokumen penutup ikut di PR: `docs/inti/status.md`, baseline `inti/pengujian.md` bila ada
     angka baru, dokumen modul, `referensi/utang-pengujian.md`, dan `kontrak/temuan.md` bila ada
     temuan; temuan backend baru dibuat sebagai tiket `backend-js`.
   - Nomor WhatsApp admin atau data kontak tidak tertulis di dokumen, tiket, maupun commit.
   - CI hijau; bila merah, sebut langkah yang gagal.
6. Opsional, bila perubahan menyentuh alur yang tidak dicakup CI: checkout branch PR di worktree
   terpisah (`git worktree add /tmp/tinjau-<n> origin/<branch>`), jalankan spec e2e terdampak per
   berkas dengan backend lokal, lalu hapus worktree. Suite penuh tidak dijalankan dari sini.

## Laporan dan keputusan
Laporkan kepadaku: ringkasan PR, temuan per tingkat (harus diperbaiki, sebaiknya diperbaiki, catatan
kecil) dengan berkas:baris dan alasan, hasil checklist, dan rekomendasimu. Lalu ajukan dialog pilihan:
**Approve**, **Request changes**, atau **Comment saja**, beserta teks review yang akan dikirim. Sesudah
aku memilih, kirim persis lewat `gh pr review <n> -R Mr-Gahara/frontend-web --approve|--request-changes|--comment --body "<teks>"`
(atau `--body-file` berkas sementara di luar repo)
(teks tanpa atribusi Claude), dan komentar baris bila perlu lewat
`gh api repos/Mr-Gahara/frontend-web/pulls/<n>/comments`. Tutup dengan memberi tahu bahwa merge
dilakukan Nizar lewat `/gabung-pr-web <n>`.

## Tugas sesi ini
Tinjau PR: $ARGUMENTS (wajib nomor PR; bila kosong, tampilkan PR web terbuka yang meminta tinjauanku
lewat `gh pr list -R Mr-Gahara/frontend-web --search "review-requested:@me"` dan tanyakan yang mana).
