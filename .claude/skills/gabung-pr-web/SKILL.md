---
name: gabung-pr-web
description: Merge satu PR frontend-web yang sudah disetujui dan CI-nya hijau (dipakai Nizar), lalu rapikan branch, tiket, dan papan
argument-hint: <nomor PR>
allowed-tools: Bash(git:*), Bash(gh pr view:*), Bash(gh pr checks:*), Bash(gh pr list:*), Bash(gh pr merge:*), Bash(gh pr update-branch:*), Bash(gh issue view:*), Bash(gh issue comment:*), Bash(gh issue edit:*), Bash(gh project:*), Bash(npm run:*), Bash(grep:*), Bash(cut:*), Bash(head:*), Bash(cd:*)
---
Aku pemegang web Tachyon POS (sejak 9 Desember 2026: Nizar, GitHub `BucinBatagor`; namaku di git:
!`git config user.name`). Aku yang me-merge PR web; peninjaunya Yoga (`Yanaez`). Repo web di
~/Documents/frontend-web. Jawab dalam Bahasa Indonesia, ringkas.

Sesi ini hanya MERGE dan merapikan sesudahnya: jangan mengubah kode, menambah commit ke branch PR,
atau mengerjakan tiket berikutnya.

## Keadaan PR (diambil otomatis)
- PR web terbuka: !`gh pr list -R Mr-Gahara/frontend-web --state open --json number,title,author,headRefName,reviewDecision,isDraft --jq '.[]|"#\(.number) \(.title) | oleh \(.author.login) | \(.headRefName) | review=\(.reviewDecision) draft=\(.isDraft)"' | cut -c1-180`
- Web lokal: !`cd ~/Documents/frontend-web && git fetch --quiet origin && git status --short --branch | head -3`

Rincian PR yang dipilih diambil sendiri sesudah skill dibuka (ganti `<n>` dengan nomornya):
`gh pr view <n> -R Mr-Gahara/frontend-web --json number,title,author,headRefName,baseRefName,state,isDraft,mergeable,mergeStateStatus,reviewDecision,closingIssuesReferences,reviews`,
`gh pr checks <n> -R Mr-Gahara/frontend-web`, `gh pr diff <n> -R Mr-Gahara/frontend-web --name-only`,
dan commit beserta atribusinya:
`git --no-pager log --format='%h %an | %s | %(trailers:key=Co-Authored-By,valueonly)' origin/main..origin/<branch>`.

## Syarat merge (semua harus terpenuhi; bila satu gagal, berhenti dan laporkan)
1. PR terbuka, bukan draft, base `main`.
2. `reviewDecision` = `APPROVED`, dan tidak ada review `CHANGES_REQUESTED` yang lebih baru dari
   approval itu.
3. CI hijau (`tsc, ESLint, vitest, dokumen`). Bila `mergeStateStatus` = `BEHIND` (`main` maju
   sesudah PR dibuat), jalankan `gh pr update-branch <n> -R Mr-Gahara/frontend-web` (merge `main`
   ke branch PR, bukan rebase), tunggu CI hijau lagi, lalu periksa ulang syarat ini. Bila
   `mergeable` = `CONFLICTING`, berhenti: konflik diselesaikan di branch PR lewat
   `/lanjut-frontend-web`, bukan di sini.
4. Isi PR memuat `Closes #<tiket>` (kecuali PR dokumen tanpa tiket yang disebut di isinya).
5. Commit di PR tanpa atribusi Claude:
   `git log origin/main..origin/<branch> --format='%h %an | %(trailers:key=Co-Authored-By,valueonly)'`
   kosong sesudah `|`.

## Merge
- Selalu **merge commit**: `gh pr merge <n> -R Mr-Gahara/frontend-web --merge --delete-branch`.
  Jangan squash maupun rebase: dokumen penutup mengutip hash commit dari branch tiket, dan
  `docs:periksa` menolak hash yang hilang dari riwayat.
- Pesan merge bawaan GitHub dipakai; jangan tambahkan atribusi apa pun.
- Sesudahnya di lokal: `git switch main && git pull`, hapus branch lokal yang sudah di-merge
  (`git branch -d <branch>`), lalu `npm run --silent docs:periksa` di `main` untuk memastikan hash
  di dokumen tetap terbaca.

## Merapikan sesudah merge
- Tiket yang ditutup PR tertutup otomatis lewat `Closes`; pastikan dengan `gh issue view`. Bila
  belum, tutup dengan komentar yang merujuk PR.
- Papan "Tachyon POS": pindahkan kartu tiket (dan PR bila ada di papan) ke Selesai:
  item id dari `gh project item-list 2 --owner Mr-Gahara --format json --limit 200` (cocokkan
  `content.url`), lalu `gh project item-edit --id <item> --project-id PVT_kwHOCAO4Z84BvNM7
  --field-id PVTSSF_lAHOCAO4Z84BvNM7zhtOSdw --single-select-option-id <id opsi Selesai>`
  (id opsi dari `gh project field-list 2 --owner Mr-Gahara --format json`).
- Bila PR menyelesaikan sesuatu yang ditunggu tiket lain (label `menunggu:web` di `backend-js`,
  atau tiket web lain), beri komentar di tiket itu dan pindahkan kartunya dari Menunggu ke Siap.

## Penutup
Laporkan: hash merge, tiket yang tertutup, kartu yang dipindah, dan tiket berikutnya yang Siap.
Sarankan sesi baru dengan `/lanjut-frontend-web <nomor>`.

## Tugas sesi ini
Merge PR: $ARGUMENTS (bila kosong, tampilkan PR web terbuka milikku yang sudah disetujui lewat
`gh pr list -R Mr-Gahara/frontend-web --author @me --search "review:approved"` dan tanyakan yang mana).
