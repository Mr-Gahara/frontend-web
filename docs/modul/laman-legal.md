# Modul Laman Legal

Sifat perubahan: **Jarang**: bertambah saat modul ini dikerjakan; isi lama diubah hanya bila terbukti keliru.

Lapis per modul: kirim saat laman `/kebijakan-privasi`, `/hapus-akun`,
atau kerangka publik bersama dikerjakan.

Laman publik Kebijakan Privasi dan Hapus Akun dan Data di
`app.tachyonpos.com` (PW87, `frontend-web#14`). Kebijakan privasi wajib
karena UU 27/2022, dan URL-nya diisi di Play Console serta dibuka dari
aplikasi mobile. Teksnya ditulis Ridho (`frontend-web#13`, 20 Desember
2026) dan belum ditinjau ahli hukum.

## Keputusan

### Dari dialog (Nizar, 21 Desember 2026)

- **LG1a: teks kata per kata dari Ridho.** Isi sesudah garis pemisah
  pertama komentar teks di `frontend-web#13`, ditambah seluruh koreksi
  Ridho di komentar `frontend-web#14` tanggal 20 Desember 2026: sumber
  data, ID instalasi Firebase, transfer ke luar Indonesia, masa simpan
  Crashlytics, penghapusan otomatis 6 bulan sesudah pembekuan, kalimat
  risiko di bagian 7 dibuang, tenggat 3 x 24 jam di bagian 9 dan di
  laman hapus akun, dan sebutan gaji dihapus. Teks ditulis sebagai JSX
  di `features/legal/halaman-kebijakan-privasi.tsx` dan
  `halaman-hapus-akun.tsx`, karena repo tidak punya pustaka Markdown.
  Bagian "Penghapusan otomatis" di laman hapus akun diletakkan sesudah
  "Yang dihapus bersama akun toko"; letaknya tidak ditentukan koreksi.
- **LG2a: tanggal berlaku lewat konstanta.** `TANGGAL_BERLAKU`
  (`features/legal/berlaku.ts`, "YYYY-MM-DD") diisi lewat PR kecil
  sebelum laporan "siap dirilis" di `frontend-web#2`, dan diganti hanya
  bila isi kebijakan berubah. Selama kosong, laman menulis "Berlaku
  sejak tanggal rilis" tanpa angka, dan vitest menampilkan pengingat
  (todo) tanpa membuat CI merah. Rilis pertama memakai `2027-01-01`;
  sejak LG6a `2027-01-16`, sama dengan Syarat Layanan (Ridho, 25
  Desember 2026, `frontend-web#83`); kosong lagi sejak LG7a.
- **LG3a: kerangka publik bersama.** Header dan kaki laman `/unduh`
  dipisah menjadi `KerangkaPublik` (`components/kerangka-publik.tsx`),
  dipakai `/unduh`, `/kebijakan-privasi`, dan `/hapus-akun`. Kaki
  lamannya memuat tautan Kebijakan Privasi dan Hapus Akun dan Data,
  sekaligus tautan dari `/unduh` yang dijanjikan di UA1a. Kedua laman
  di luar `/dashboard`, sehingga terbuka tanpa sesi dan tidak memuat
  sidebar, data toko, harga, plan, atau tautan daftar dan langganan.
- **LG4a: tautan masuk.** Baris kecil di bawah form login akun, kartu
  "Privasi dan data" di Profil Toko, dan tautan "Hapus Akun dan Data"
  di bagian Hapus akun dan toko pada Akun Toko.

### Dari tiket (Ridho, 22 Desember 2026)

- **LG5a: alamat CV sama dengan yang terdaftar di OSS** (PW112,
  `frontend-web#66`): Jalan Pancasila, Gg. Pancasila II, No. 32B.
  Kelurahan sampai kode pos tetap. Alamat harus cocok dengan data
  pendaftaran PSE dan D-U-N-S. Laman syarat layanan
  (`frontend-web#57`) memakai alamat yang sama.

### Dari tiket (Ridho, 24 Desember 2026)

- **LG6a: data yang dihapus toko benar-benar hilang** (PW119,
  `frontend-web#83`). Butir penghapusan di bagian 6 diganti kata per
  kata, mengikuti AR114 backend (`yoga` `5419502`). Laman hapus akun
  sudah dicocokkan dan tidak berubah: isinya tentang penghapusan
  seluruh akun toko. Teks ini baru boleh tayang sesudah migrasi
  `hapusDataPribadi` diterapkan di produksi, pada rilis web kedua
  (`frontend-web#75`). Perubahannya diberitahukan Ridho lewat email akun
  toko, sesudah rilis itu tayang dan sebelum 16 Januari 2027 (bagian 10
  kebijakan; keputusan Ridho, 25 Desember 2026).

### Dari tiket (Ridho, 27 Desember 2026)

- **LG7a: cadangan memuat foto absensi dan logo** (PW126,
  `frontend-web#98`). Baris Backblaze di bagian 5 dan butir cadangan di
  bagian 6 diganti kata per kata. Syarat Layanan dan laman hapus akun
  sudah dicocokkan dan tidak berubah: yang pertama merujuk Kebijakan
  Privasi, dan 30 hari ada di dalam 120 hari yang ditulis laman kedua.
  Cadangannya (`backend-js#110`) baru dinyalakan sesudah teks ini tayang
  dan berlaku, dan toko diberi tahu Ridho lewat email sebelum itu.
- **`TANGGAL_BERLAKU` dikosongkan** (dialog Nizar, 1 Januari 2027), karena
  tanggalnya baru ditetapkan Ridho sesudah rilis kedua. Ditolak:
  membiarkan `2027-01-16`, karena bila terlupa teks baru tayang dengan
  tanggal lama tanpa pengingat.

## Utang terbuka

- `TANGGAL_BERLAKU` kosong: isi tanggal dari Ridho lewat PR kecil sebelum
  laporan "siap dirilis" di `frontend-web#99` (LG2a, LG7a).
- Teks bagian gaji tayang sesudah `backend-js#63` dirilis (catatan
  Ridho di `frontend-web#14`); lamannya tidak menunggu.
- Bagian 12 syarat layanan menjanjikan penghapusan otomatis sesudah 6
  bulan beserta emailnya, sama dengan Kebijakan Privasi. Backendnya
  belum ada (`backend-js#60`).

## Syarat layanan (PW109, dialog Nizar, 22 Desember 2026)

Dari `frontend-web#57`: persetujuan diambil di web, Owner lama diingatkan
14 hari lalu ditahan, pegawai tidak (Ridho). Kontraknya AR117 dan P99
backend (`yoga` `7a1e61b`).

- **SY1a: saklar versi.** `VERSI_SYARAT` (`features/legal/berlaku.ts`)
  dan `TEKS_SYARAT_LAYANAN` (`teks-syarat-layanan.tsx`) diisi dalam satu
  PR; uji unit menolak bila hanya satu yang terisi. Bila null,
  `/syarat-layanan` 404, dan tautan, kotak persetujuan, pengingat, serta
  penahan tidak tampil. Terisi 24 Desember 2026 dengan teks final Ridho,
  kata per kata: `2027-01-16`, nomor versi 1.0 (`NOMOR_VERSI_SYARAT`).
  Sejak 27 Desember 2026 cadangan foto absensi dan logo merujuk Kebijakan
  Privasi (Ridho, `frontend-web#57`), sehingga saat cadangannya dinyalakan
  (`frontend-web#98`) teks syarat dan versinya tidak berubah.
- **SY2a: dialog saat masuk.** Muncul sekali setiap kali masuk, dengan
  Setujui dan Nanti saja. Tampilnya dialog memanggil
  `POST /akun/syarat/pengingat`, yang memulai hitungan 14 hari di server.
  Nanti saja disimpan di localStorage, sehingga berlaku di semua tab, dan
  dibuang saat login pengguna.
  Tur panduan dan panel lonceng yang terbuka sendiri menunggu dialog.
- **SY3a: isi halaman diganti.** Sesudah `lewatBatas`, isi setiap menu
  diganti kartu persetujuan di luar `GerbangRute`; sidebar tetap ada
  sehingga Keluar tersedia. Akun Toko tetap terbuka untuk hapus akun.
- **SY4a: diingatkan lagi di 3 hari terakhir, sekali sehari** (dialog
  Nizar, 24 Desember 2026, PW116 `frontend-web#76`). Owner yang tidak
  pernah keluar sebelumnya hanya melihat dialog sekali, lalu tertahan
  tanpa peringatan. Pada tanggal batas dan dua hari sebelumnya, Nanti
  saja hanya berlaku sampai hari berganti (`tundaBerlaku`,
  `features/syarat-layanan/tunda.ts`).

Penerapannya:

- Web mengirim versi teks yang ditampilkannya, bukan versi dari server.
  Bila `versiBerlaku` berbeda dari `VERSI_SYARAT`, Owner tidak diminta
  maupun ditahan, karena teks yang berlaku tidak ada di web itu.
- Status yang gagal dimuat tidak menahan toko.
- `/setup` di luar dashboard, sehingga tidak ditahan.

**Urutan rilis:** backend dengan `SYARAT_LAYANAN_VERSI` kosong, web, lalu
env diisi versi yang sama persis dengan `VERSI_SYARAT` (`backend-js#67`).
Env yang diisi lebih dulu membuat pendaftaran dijawab 400.

**Saat versinya berganti:** `VERSI_SYARAT`, `NOMOR_VERSI_SYARAT`, teksnya,
dan env `SYARAT_LAYANAN_VERSI` diganti dalam satu sesi rilis. Selama keduanya
berbeda, pendaftaran toko baru dijawab 409 `SYARAT_VERSI_BERUBAH`, dan
Owner lama tidak diminta menyetujui.

**Menguji di lokal:** jalankan `tests/e2e/legal/syarat-layanan.spec.ts`;
bagian versi belum diisi dilewati selama `VERSI_SYARAT` terisi. Untuk
memeriksa jawaban server sungguhan, jalankan backend dengan env
`SYARAT_LAYANAN_VERSI` yang sama dengan `VERSI_SYARAT`.
