# Modul Unduhan Aplikasi Android

Sifat perubahan: **Jarang**: bertambah saat modul ini dikerjakan; isi lama diubah hanya bila terbukti keliru.

Lapis per modul: kirim saat laman `/unduh` atau info versi aplikasi
Android dikerjakan.

Laman publik `/unduh` di `app.tachyonpos.com` untuk mengunduh APK
aplikasi kasir (PW95, `frontend-web#26`). Rilis aplikasi Android
pindah dari Google Play ke unduhan APK dari website, target Januari
2027 (Ridho, 10 Desember 2026); Google Play dikejar lagi sesudah
D-U-N-S terbit. Laman ini juga dibuka dialog pembaruan di aplikasi
(MB18).

## Keputusan

### Dari tiket (Ridho, 10 Desember 2026)

- Alamat `https://app.tachyonpos.com/unduh`, publik tanpa login;
  `tachyonpos.com/unduh` dialihkan 308 ke `app` (`deploy/README.md`).
- APK dan `versi.json` disimpan di folder volume VPS dan disajikan
  Caddy di `/berkas/android/` (backend-js AR108, `backend-js#27`; rilis
  VPS `backend-js#28`), bukan oleh Next dan bukan di `public/`. Rilis
  APK cukup menyalin berkas, tanpa build dan deploy ulang web.
- Info versi dibaca di browser saat laman dibuka, dari asal yang sama
  dan `cache: "no-store"`, bukan di server Next: di dev dan e2e tidak
  ada Caddy, dan container standalone tidak perlu memanggil domain
  publiknya sendiri.
- Tanpa harga, plan, tombol upgrade, atau tautan ke `/daftar`, agar
  tidak perlu diaudit ulang (PW88, `frontend-web#15`) saat jalur Google
  Play dibuka lagi.

### Dari dialog (Nizar, 10 Desember 2026)

- **UA1a: belum ada tautan kebijakan privasi.** Laman PW87
  (`frontend-web#14`) belum ada dan menunggu teks `frontend-web#13`;
  tautan 404 dihindari bila web dirilis lebih dulu. PW87 yang menambah
  tautan dari `/unduh` (komentar di `frontend-web#14`).
- **UA2a: `versionName` dan `apk` wajib sah.** Bila tidak, atau
  `versi.json` gagal dibaca, seluruh info versi diganti pesan galat
  dengan tombol Coba lagi. Tanggal, ukuran (MB), dan catatan
  tampil bila sah, dan disembunyikan bila kosong, 0, atau tidak sah;
  contoh di tiket (`ukuran` 0, `tanggal` `2027-01-xx`) tetap terbaca.
  Syarat "Android 7.0 atau lebih baru" satu konstanta,
  `SYARAT_ANDROID`: minSdk 24 dari apkanalyzer pada APK hasil build
  (`frontend-flutter` PR #56), dan Android 6.0 menolak memasangnya.
  Angka itu diperiksa ulang pada APK rilis MB17 (`frontend-flutter#29`).
- **UA3a: panduan instalasi teks saja** sampai screenshot MB19
  (`frontend-flutter#31`) tersedia: empat langkah (izin Chrome, Play
  Protect, peringatan Xiaomi, OPPO, dan vivo, Auto Blocker Samsung).
  Setiap langkah punya `gambar` opsional; bila null, tanpa bingkai
  gambar.
- **UA4a: gaya laman utama, tanpa kanvas.** Kepala navy dengan tanda
  Tachyon POS yang tidak menaut ke laman utama (laman utama memuat
  harga dan `/daftar`), latar gading, kartu info versi krem dengan
  tombol Unduh APK, panduan, dan kaki yang menyebut C.V. TACHYON TECH
  LABS. Tanpa sidebar, tombol Masuk, atau data toko.

### Dari tiket (Ridho, 23 Desember 2026, `frontend-web#43`)

- **UA5a: SHA-256 tidak ditampilkan.** Alasannya kerapian, bukan
  keamanan. Nilainya tetap di `versi.json` dan kontraknya tidak berubah;
  pencocokan di `frontend-web#38` memakai berkas itu, bukan laman.

### Syarat sistem (Nizar, 23 Desember 2026, PW103, `frontend-web#43`)

- **SS1a: dua kartu, Minimum dan Rekomendasi.** Berdampingan dari 768 px
  dengan baris yang sejajar, bertumpuk di HP. Di HP letaknya sesudah
  kartu info versi dan sebelum "Cara memasang", supaya terbaca sebelum
  memasang; dari 768 px selebar halaman di bawah keduanya. Ditolak: satu
  tabel perbandingan (kolomnya sempit di HP), serta letak paling bawah
  atau paling atas di semua layar.
- **SS2a: tidak tampil sampai tabelnya disetujui.** `SYARAT_SISTEM` di
  `features/unduh-android/syarat-sistem.ts` bernilai `null` sampai
  Ridho menyetujui tabel MB41 (`frontend-flutter#67`), yang diukur di HP
  sungguhan 1 sampai 16 Januari 2027. Usulan Ajis 19 Desember 2026
  berasal dari emulator, jadi tidak disalin.
- **Sumber dan cara memperbarui:** isi `SYARAT_SISTEM` persis sama
  dengan tabel yang disetujui di `frontend-flutter#67`, lalu jalankan
  spec `unduh-android`. Delapan barisnya wajib terisi di kedua kartu
  (dijaga tipe). Begitu terisi, baris "Syarat" di info versi memakai
  versi Android Minimum apa adanya, menggantikan `SYARAT_ANDROID` (UA2a),
  jadi isinya ditulis lengkap, misalnya "Android 8.0 atau lebih baru". Bila
  jumlah baris berubah, sesuaikan angka span di
  `bagian-syarat-sistem.tsx`. Bukan dari `versi.json`, agar kontrak
  AR108 tidak berubah.

### Jalan masuk ke laman (Nizar, 1 Januari 2027, PW140, `frontend-web#121`)

- `/unduh` ditautkan dari laman utama (hero dan kaki laman, LU8a di
  `modul/ui-ux.md`), `/login` (baris sendiri di atas tautan legal), dan
  setup selesai (PW91). Semuanya memakai `PATH_UNDUH` di
  `features/setup/tombol-aplikasi.tsx`. Di `tachyonpos.com` alamat itu
  dialihkan 308 ke `app`, seperti tautan akun lain.
- Arah sebaliknya tetap tidak ada: `/unduh` tidak menaut ke laman utama
  (UA4a).

## Catatan

- Rute `app/unduh/page.tsx` berada di luar `/dashboard`, sehingga tidak
  dibungkus `GerbangRute` dan tidak butuh entri `IZIN_HALAMAN`; test
  kelengkapan gerbang (GR3a) hanya memeriksa rute di bawah
  `app/dashboard`. `SessionProvider` tetap mencoba memulihkan sesi
  seperti di laman publik lain, tanpa memuat data toko.
- `useVersiAndroid` (`features/unduh-android/hooks.ts`) melempar
  `ApiError` untuk status gagal, sehingga 404 (folder unduhan masih
  kosong) tidak diulang (keputusan rancangan butir 40), dan
  `GalatIsiVersi` untuk isi yang tidak sah, yang juga tidak diulang.
- `alamatApk` hanya menerima `http` dan `https`, dan path relatif
  dibaca terhadap asal laman.
- Sesudah AR108 di-merge, `deploy/README.md` perlu menyebut bahwa
  `/berkas/android/*` dilayani Caddy, bukan Next (butir 8 tiket).
- **Tautan legal di kaki laman (PW87, LG3a).** Kerangka `/unduh` kini
  `KerangkaPublik` bersama laman legal, dan kaki lamannya menautkan
  Kebijakan Privasi dan Hapus Akun dan Data (melunasi catatan UA1a).
  Spec UA4a disesuaikan: tautan laman kini APK dan kedua laman legal.

## Utang terbuka

- Membaca `versi.json` sungguhan baru dapat dibuktikan sesudah AR108
  dirilis Ridho ke VPS (`referensi/utang-pengujian.md`).
- Syarat Android 7.0 (minSdk 24, UA2a) dicocokkan sekali lagi dengan APK
  yang dirilis, bersama pemeriksaan `versi.json` (`frontend-web#38`).
- Gambar panduan dari MB19 lewat tiket lanjutan (UA3a).
- Isi syarat sistem menunggu MB41 (SS2a); tiga skenario SS1a di spec
  `unduh-android` dilewati sampai konstantanya terisi.
