# Laporan untuk Backend

Sifat perubahan: **Sering**: bertambah setiap ada temuan backend; butir yang diperbaiki dan dibuktikan web dipindah ke `arsip/laporan-backend.md`.

Lapis referensi: dibaca pemilik proyek saat bekerja di backend, bersama seluruh dokumentasi frontend; dikirim juga saat menyusun atau membuktikan perbaikan backend.

Laporan lengkap temuan backend yang masih terbuka, ditulis di
dokumentasi, bukan sebagai teks siap salin di percakapan (pemilik
proyek, 24 November 2026). Saat bekerja di backend, pemilik proyek
membaca berkas ini bersama `kontrak/temuan.md` (tabel ringkas seluruh
butir), `referensi/rencana-struk-tutup-kasir.md`, dan
`referensi/rencana-struk-dapur.md`.

Bentuk tiap butir mengikuti `inti/backend.md` (Bila menemukan bug
backend): bukti, penyebab, kenapa penting, saran, dan penanganan
sementara di frontend. Nomor butir sama dengan `kontrak/temuan.md`.
Butir diurutkan menurut kepentingan dan ditutup tabel prioritas. Sejak
16 November 2026 Ridho memimpin seluruh pekerjaan backend; pemilik modul
tetap disebut agar jelas modulnya.

**Keadaan 27 November 2026:** seluruh butir dan kebutuhan laporan 24
sampai 26 November 2026 dikerjakan backend `6478d29` (AR46 sampai AR51,
B369 sampai B384) dan sudah dibuktikan web lewat paket PW02 sampai PW13,
lalu dipindah ke `arsip/laporan-backend.md`; suite e2e penuh
27 November 2026 (PW14, web `81e9214`) membuktikan ulang seluruhnya,
837 lolos dari 837. Ridho menutup baris itu `Selesai` di
`docs/pengembangan/klien.md` backend pada 28 November 2026 (AR53).

**Keadaan 28 November 2026:** butir 196 dan 197 dibaca backend (AR53)
dan dikerjakan di `c4aae0d`: butir 197 lewat B385 (AR54, P90,
`6595622`) dan butir 196 lewat B386 (AR55, R29, `df4238e`). Keduanya
dibuktikan web (PW24 `fa97abd`, PW15 `0aef46e`) dan dipindah ke
`arsip/laporan-backend.md`; suite e2e penuh 28 November 2026 siang
(PW26, web `5085336`) membuktikan ulang seluruhnya, tanpa kegagalan
yang berasal dari backend. Tidak ada laporan terbuka; di
`docs/pengembangan/klien.md` backend kedua barisnya ditutup `Selesai`
oleh Ridho (AR56, `d4ff09a`).

**Keadaan 29 November 2026:** backend `7ca1e9c` (AR56 sampai AR59) tidak
memuat perbaikan butir web dan tidak memunculkan butir baru (PW30,
`referensi/keputusan-penyesuaian-backend.md`). Di `docs/pengembangan/klien.md`
backend yang masih terbuka hanya T3 (butir 31, menunggu tim aplikasi) dan struk
dapur pasca-MVP (`Perlu diputuskan`).

**Keadaan 30 November 2026:** backend `d4b8967` (AR32, AR59 sampai AR64)
tidak memunculkan butir baru (PW32). Catatan B390 di
`docs/pengembangan/klien.md` backend menyebut navigasi `<Link>` lintas asal
belum diuji di browser: kini terbukti lewat uji lokal, dan tautan akun laman
menjadi `<a>` (`7fb0371`, LU7a `modul/ui-ux.md`).

**Keadaan 1 Desember 2026:** sebelas butir lama `kontrak/temuan.md` yang
kolom statusnya masih "Dilaporkan" (21, 27, 67, 73, 92, 96, 99, 101 sampai
103, dan 111) dicocokkan dengan kode backend `d4b8967` (PW33): sepuluh
sudah diperbaiki backend, dan butir 21 kini tertulis sebagai kontrak di
`docs/api/payload/pengajuanStok.md` backend. Tidak ada butir baru. Satu
catatan dokumentasi backend: baris Utang "Klien belum memakai jam
operasional toko (AR19)" di `docs/pengembangan/status/ridho.md` masih
menyebut penyambungannya pekerjaan web, padahal langkah jam buka web
tersambung ke `jamOperasional` sejak `46d90e1` (16 November 2026, JB8a,
B331), juga di Profil Toko; barisnya dapat ditutup.

**Keadaan 1 Desember 2026, lanjutan (PW34):** pemindaian seluruh tabel
`kontrak/temuan.md` menemukan tujuh butir lain yang statusnya belum
dinilai ulang (5, 6, 42, 45, 74, 97, 98), dicocokkan dengan kode backend
`d4b8967`. Butir 5 dan 6 `Selesai` dengan sisa disengaja (AR44), 45
tertutup sebagai keputusan gateway (butir 78), 97 lewat B143, dan 98
lewat B151. Butir 74 baru sebagian tertutup oleh P77 (B317); sisanya
tidak dipakai web, sehingga tidak ditulis ulang di sini. Butir 42
tertutup untuk penjualan dan pembayaran, dan sisanya di dua route lain
menjadi butir baru 198 (kini di `arsip/laporan-backend.md`). Satu
catatan dokumentasi backend lagi:
baris Utang "Role ber-`permissions` null di produksi belum diperiksa" di
`docs/pengembangan/status/ridho.md` masih terbuka, padahal baris AR32
menyatakan pemeriksaan RUNBOOK 7.2 sudah dijalankan di produksi
30 November 2026 tanpa role `permissions` rusak; barisnya dapat ditutup.

**Keadaan 3 Desember 2026 (PW53):** backend `4b9e5f4` (AR65 sampai AR73,
B391 sampai B394) memperbaiki kedua laporan terbuka, dicocokkan dengan
kodenya: butir 198 lewat B391 (AR66) dan sisa butir 74 lewat B392 (AR68).
Keduanya `Selesai` di `kontrak/temuan.md`, dan bagian butir 198 dipindah
ke `arsip/laporan-backend.md` beserta buktinya. Di
`docs/pengembangan/klien.md` backend keduanya masih `Menunggu verifikasi`
dan dapat ditutup `Selesai`. Kedua catatan dokumentasi di atas (Utang
AR19 dan role ber-`permissions` null) sudah ditutup backend di AR67. B393
(batas 50 karakter nama kategori beban) disesuaikan web di `8cee9b6`.
Tidak ada temuan baru.

**Keadaan 5 Desember 2026 (PW60):** backend `ec32023` (AR95 sampai
AR99) menutup butir 48 lewat B397 (AR96, P91): `GET /location/current`
tidak lagi menuntut `read-location`, dan web memakainya untuk seluruh
pengguna ruang outlet (PW60). Pemilik proyek memutuskan Kasir dan Staff
ikut mengelola stok outlet, sehingga pencatatan pelaku setiap perubahan
stok menjadi penting; dua butir baru di bawah lahir dari pemeriksaan itu.

### Butir 199 (laporan 5 Desember 2026): ubah data induk bahan baku dan stok minimum tanpa pelaku

Modul inventaris dan bahan baku (Ridho).

- **Bukti:** backend `ec32023`. `models/bahanBakuModel.js` tidak punya
  field pelaku (hanya `tenantID` dan `timestamps`), dan
  `services/bahanBakuService.js` `update(id, tenantID, payload)` (baris
  201) serta `delete(id, tenantID)` (baris 295) tidak menerima pengguna.
  `services/inventoryService.js` `updateMinimumStok(id, payload, user)`
  (baris 331) memakai `user` hanya untuk tenant dan lokasi kerja
  (`tolakLuarLokasi`), lalu menyimpan `{ stokMinimum }` tanpa jurnal
  maupun pelaku. Pembanding: jurnal stok mencatat `dicatatOleh` wajib
  (`models/jurnalStokModel.js` baris 43), dan opname serta adjustment
  merujuk Pengguna.
- **Penyebab:** keduanya hanya mengubah dokumen induk, bukan mutasi
  stok, sehingga tidak lewat jurnal.
- **Kenapa penting:** sejak PW60 (pemilik proyek, 5 Desember 2026)
  template Kasir dan Staff memegang `update-inventory-minimum`, dengan
  alasan "yang penting nanti tercatat siapa yang ubah stok, opname dan
  lain lain". Perubahan batas minimum memengaruhi peringatan stok kritis
  di dashboard dan lonceng, tetapi tidak dapat ditelusuri siapa yang
  mengubahnya. Data induk bahan (nama, satuan, konversi) dipegang Manajer
  ke atas, dan perubahannya juga tanpa jejak.
- **Saran:** catat pelaku dan waktu perubahan, misalnya `diubahOleh` di
  BahanBaku dan Inventory, atau riwayat perubahan terpisah (nilai lama,
  nilai baru, pelaku) yang dapat dibaca dengan izin baca modulnya.
- **Penanganan sementara di frontend:** tidak ada. Tombol Ubah batas
  minimum, Tambah, Edit, dan Hapus bahan disembunyikan menurut izin
  endpoint-nya (`features/inventaris/menu-aksi-stok.tsx`,
  `features/bahan-baku/izin.ts`), dan dialog pengguna mengingatkan
  pengisian lokasi kerja Outlet bagi peran kelola stok.

### Butir 200 (laporan 5 Desember 2026): tidak ada izin baca diskon

Modul diskon (Nizar).

- **Bukti:** backend `ec32023` `routes/diskonRoute.js` baris 55 sampai
  68: `GET /diskon` dan `GET /diskon/:id` hanya di belakang
  `authPengguna`, tanpa `checkPermission`; seed
  (`seeds/permissionSeed.js`) hanya punya `create-diskon` dan
  `update-diskon`. Ini disengaja: unit test
  `__tests__/unit/routes/diskonRoute.test.js` baris 139 ("Membaca cukup
  login: tidak ada izin read-diskon").
- **Kenapa penting:** pemilik proyek memutuskan laman Promo & Diskon hanya
  untuk pengelola diskon (PW60, keputusan PD10a di
  `modul/pelanggan-diskon.md`). Tanpa izin baca, web menggerbang laman
  itu dengan `create-diskon` atau `update-diskon`, sedangkan data diskon
  tetap terbaca setiap pengguna masuk lewat API. Buat Penjualan dan
  aplikasi kasir memang perlu membaca diskon aktif.
- **Saran (perlu keputusan backend):** bila daftar diskon lengkap
  (termasuk yang Non-Aktif dan kedaluwarsa) dianggap data pengelola,
  pisahkan baca kasir (diskon aktif, cukup `akses-pos` atau
  `create-penjualan`) dari baca pengelola (`read-diskon`). Bila baca
  terbuka tetap dikehendaki, cukup dicatat sebagai keputusan, dan butir
  ini ditutup.
- **Penanganan sementara di frontend:** gerbang laman Promo & Diskon
  `[[create-diskon, update-diskon]]` (`lib/auth/permissions.ts`);
  `useDaftarDiskon` di Buat Penjualan tidak berubah.

## Prioritas seluruh laporan terbuka

| Prioritas | Butir | Modul | Isi |
|---|---|---|---|
| 1 | 199 | Inventaris dan bahan baku (Ridho) | Pelaku perubahan stok minimum dan data induk bahan baku tidak tercatat |
| 2 | 200 | Diskon (Nizar) | Tidak ada izin baca diskon; perlu keputusan backend |
