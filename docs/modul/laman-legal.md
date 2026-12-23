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
  (todo) tanpa membuat CI merah.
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

## Utang terbuka

- `TANGGAL_BERLAKU` diisi `2027-01-01`, tanggal rilis web pertama (Ridho,
  21 Desember 2026, `frontend-web#2`). Bila rilisnya bergeser, tanggal
  ini ikut diubah sebelum image web dibangun (LG2a).
- Bagian 6 dan laman hapus akun perlu diperbarui bila
  `backend-js#41` mengubah cara penghapusan data (catatan Ridho di
  `frontend-web#13`).
- Teks bagian gaji tayang sesudah `backend-js#63` dirilis (catatan
  Ridho di `frontend-web#14`); lamannya tidak menunggu.
