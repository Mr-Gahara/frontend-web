# Skill Claude Code

Sifat perubahan: **Jarang**: diperbarui saat skill atau cara memasangnya berubah.

Lapis referensi: dibaca saat memasang, membuat, atau mengubah skill.
Ditulis 9 Desember 2026 saat serah terima ke sistem tiket
(`inti/tiket-dan-pr.md`).

## Apa itu skill

Skill adalah instruksi siap pakai untuk Claude Code yang dipanggil
dengan `/nama-skill` di sesi Claude Code. Isinya satu berkas Markdown
`SKILL.md` di folder bernama skill itu. Sejak `frontend-web#6`
(keputusan Ridho, 10 Desember 2026) skill web tidak lagi disimpan di
repo ini, tetapi di repo privat `Mr-Gahara/skill-claude` bersama skill
backend (AR106), lalu dipasang di `~/.claude/skills/` setiap mesin.
Skill web ada empat, semuanya dipakai Nizar. Ridho juga memakai
`/sisa-frontend-web`, `/lanjut-frontend-web` (hanya tiket `jenis:rilis`
web), dan `/gabung-pr-web` (hanya PR pekerjaannya sendiri, dengan
`--admin`):

| Skill | Gunanya | Mengubah repo? |
|---|---|---|
| `/sisa-frontend-web` | Memetakan seluruh sisa pekerjaan web per kategori (dapat dikerjakan, keputusan, menunggu backend, menunggu izin, ditunda, dikecualikan, temuan, dokumen tertinggal) dari tiket dan dokumen, lalu merekomendasikan satu tiket berikutnya | Tidak, hanya membaca dan melaporkan |
| `/lanjut-frontend-web <nomor issue>` | Mengerjakan satu tiket web sampai PR: baca dokumen wajib, rencana, dialog keputusan, kode, uji, dokumen penutup, push branch, PR | Ya, lewat branch dan PR |
| `/gabung-pr-web <nomor PR>` | Dipakai Nizar: memeriksa syarat merge (approval, CI hijau, `Closes`, tanpa atribusi), merge commit, hapus branch, tutup tiket, pindah kartu ke Selesai, beri tahu tiket yang menunggu | Ya, merge ke `main` |
| `/tinjau-pr-backend <nomor PR>` | Dipakai Nizar untuk PR backend Yoga: membaca PR, tiket, diff, dan CI; mencari bug nyata; mencocokkan dengan tiket, kontrak API, dan aturan proyek backend; lalu mengirim approve, request changes, atau comment sesudah peninjau memilih | Hanya review di GitHub |

Pola pakainya: `/sisa-frontend-web` untuk memilih tiket, lalu
`/lanjut-frontend-web 3` untuk mengerjakannya sampai PR, satu tiket per
sesi. Yoga meninjau dengan `/tinjau-pr-web <PR>` (skill di repo
backend-js); sesudah disetujui,
Nizar menjalankan `/gabung-pr-web <PR>` sebelum tiket berikutnya.
`/lanjut-frontend-web` berhenti dan mengingatkan bila masih ada PR
milik Nizar yang sudah disetujui tetapi belum di-merge.

Ridho juga memakai dua skill (Ridho, 10 Desember 2026):
`/sisa-frontend-web` untuk memantau, dengan kolom penanggung jawab di
setiap baris dan rekomendasi menurut pemakai sesi, serta
`/lanjut-frontend-web <nomor>` hanya untuk tiket `jenis:rilis` web
yang di-assign kepadanya. Skill mengenali pemakai dari
`gh api user`. Pada tiket rilis Claude memeriksa kesiapan, memberi
perintah persis, memeriksa 4 URL verifikasi, menulis catatan di
tiket, dan membuka PR dokumen; `kirimFrontend.sh` dan perintah VPS
dijalankan Ridho sendiri lewat `!` (`inti/tiket-dan-pr.md`).

## Letak skill

Claude Code mencari skill di dua tempat:

- `.claude/skills/<nama>/SKILL.md` di dalam repo: berlaku bagi siapa pun
  yang membuka repo itu.
- `~/.claude/skills/<nama>/SKILL.md` di mesin sendiri: berlaku di semua
  repo, hanya di mesin itu.

Sebelum 9 Desember 2026 kedua skill ini hanya ada di mesin Ridho
sebagai perintah lama (`~/.claude/commands/<nama>.md`, bentuk yang sama
tanpa folder). Sejak serah terima keduanya di-commit ke
`.claude/skills/` agar Nizar mendapatkannya lewat `git pull`. Repo ini
publik, sehingga folder itu dikeluarkan dari repo (`frontend-web#6`,
10 Desember 2026): `/.claude/skills/` masuk `.gitignore`, dan riwayat
lama tidak ditulis ulang. Sumber skill web kini repo privat
`Mr-Gahara/skill-claude` (dari `main` `31f0405`, di sana `40704fd`),
dipasang di `~/.claude/skills/` setiap mesin. Yang dipakai Claude Code
adalah tempat kedua di atas; perubahan skill dikerjakan di
`skill-claude`, bukan di repo ini.

Repo mobile `frontend-flutter` (Ajis) punya empat skill sendiri:
`/sisa-mobile`, `/lanjut-mobile`, `/gabung-pr-mobile`, dan
`/tinjau-pr-backend-mobile` (Ajis meninjau PR backend berlabel
`klien:mobile`). Skill peninjau PR mobile, `/tinjau-pr-mobile`, ada di
repo privat `skill-claude` dan dijalankan Yoga (PR yang menyentuh API)
dan Ridho dari backend-js. Nizar tidak meninjau PR mobile, sehingga
tidak memasang skill mobile (Ridho, 11 Desember 2026;
`inti/tiket-dan-pr.md`, Peran).

## Memasang di mesin baru

1. Clone repo dan siapkan lingkungan:
   - `CLAUDE.md` dan `AGENTS.md` tidak masuk git; buat ulang di akar
     repo. `CLAUDE.md` berisi satu baris `@AGENTS.md`, dan `AGENTS.md`
     berisi peringatan bahwa versi Next.js ini berbeda dari data latih
     dan panduan di `node_modules/next/dist/docs/` dibaca sebelum
     menulis kode (`inti/status.md`, Utang kecil dari kerapian repo).
   - Backend di `~/Documents/backend-js` (skill memakai path ini; bila
     berbeda, ubah path di kedua skill), MongoDB dan Redis lokal,
     Mailpit, dan `.env.e2e` berisi kredensial admin uji
     (`inti/pengujian.md`).
   - `gh auth login` dengan akun GitHub sendiri, karena skill membaca
     dan membuat tiket serta PR lewat `gh`.
2. Pasang skill dari repo privat `Mr-Gahara/skill-claude` (minta
   undangan collaborator ke Ridho bila belum ada):

   ```bash
   git clone git@github.com:Mr-Gahara/skill-claude.git ~/Documents/skill-claude
   ~/Documents/skill-claude/pasang.sh
   ```

   `pasang.sh` membuat symlink `~/.claude/skills/<skill>` ke folder di
   repo itu, sehingga `git -C ~/Documents/skill-claude pull` cukup untuk
   memperbarui. Di Windows, `ln -s` Git Bash menyalin folder alih-alih
   membuat symlink; pakai directory junction agar perilakunya sama
   (Nizar, 10 Desember 2026), per skill di PowerShell:
   `New-Item -ItemType Junction -Path <tujuan> -Target <folder skill>`,
   dengan tujuan `~\.claude\skills\<skill>`.
3. Buka Claude Code di akar repo, lalu jalankan `/sisa-frontend-web`.
   Bila skill tidak muncul di daftar `/`, mulai ulang Claude Code.

## Bentuk berkas `SKILL.md`

```markdown
---
name: lanjut-frontend-web
description: Kalimat singkat; dipakai Claude untuk mengenali kapan skill relevan
argument-hint: <nomor issue>
allowed-tools: Bash(git:*), Bash(gh:*), Bash(npm run:*)
---
Isi instruksi, ditulis seperti pesan kepada Claude.

- Keadaan: !`git --no-pager log --oneline -4`

Kerjakan tiket: $ARGUMENTS
```

- **Frontmatter** di antara `---`: `name` sama dengan nama folder,
  `description` satu kalimat, `argument-hint` contoh argumen, dan
  `allowed-tools` daftar perintah yang boleh dijalankan tanpa bertanya
  izin. Daftar itu sengaja sempit: skill baca saja tidak diberi
  perintah penulis.
- **`` !`perintah` ``** dijalankan saat skill dipanggil, dan keluarannya
  menggantikan baris itu sebelum Claude membaca instruksi. Dipakai
  untuk keadaan terkini (log git, status kerja, tiket terbuka,
  backend maju) agar Claude tidak menebak. Perintahnya harus ringkas
  keluarannya (`head`, `cut -c1-160`) dan tidak boleh mengubah apa pun.
- **`$ARGUMENTS`** diganti teks sesudah nama skill, misalnya `3` pada
  `/lanjut-frontend-web 3`.
- Isi instruksi berupa ringkasan; sumber aturannya tetap dokumentasi
  (`inti/cara-kerja.md`, `inti/tiket-dan-pr.md`). Skill menyuruh
  Claude membaca seluruh lapis inti lebih dulu, sehingga aturan yang
  berubah cukup diubah di dokumen.

## Membuat skill baru

1. Tentukan satu tugas yang berulang dan batasnya: apakah hanya
   membaca, atau boleh menulis; apa keluarannya.
2. Tulis keadaan terkini yang dibutuhkan sebagai `` !`perintah` ``.
3. Tulis sumber yang wajib dibaca, aturan kerja (ringkas, rujuk
   dokumen), dan bentuk keluaran atau penutup.
4. Simpan di repo `skill-claude` sebagai `<nama>/SKILL.md` (atau
   langsung di `~/.claude/skills/` bila hanya untuk diri sendiri),
   jalankan `pasang.sh` lagi, mulai ulang Claude Code, lalu coba di
   sesi baru.
5. Perubahan skill yang dipakai bersama di-commit ke `skill-claude`
   tanpa atribusi asisten (README repo itu), dan dokumen ini diperbarui
   bila letak atau cara memasangnya berubah.

## Perubahan saat serah terima (9 Desember 2026)

Dibanding versi lokal Ridho:

- Identitas pemakai tidak lagi "Ridho": skill menyebut pemegang web dan
  membaca nama dari `git config user.name`.
- Sumber antrean dari tiket (`gh issue list`) dan PR terbuka, bukan
  tabel `referensi/antrean-web.md`. Kode di setiap baris laporan adalah
  nomor issue (`#3`), atau usulan tiket baru beserta kode PW
  berikutnya.
- `/lanjut-frontend-web` menerima nomor issue, membuat branch
  `pw/<nomor>-<ringkas>`, dan berakhir dengan PR ber-`Closes #<nomor>`
  yang meminta tinjauan Yoga; merge dilakukan Nizar sesudah CI hijau
  dan approval, bukan oleh skill.
- Pemeriksaan backend maju ikut membandingkan `origin/yoga`, `origin/main`,
  dan tiket `backend-js` yang terbuka.
- Temuan backend dibuat sebagai tiket `backend-js` untuk Yoga.
