# Antrean Web

Sifat perubahan: **Jarang**: riwayat sejak 9 Desember 2026; hanya dilengkapi bila rincian paket lama perlu.

Lapis referensi: dibaca bila tiket menyebut kode PW lama. Sejak 9 Desember 2026 antrean berupa tiket GitHub (`inti/tiket-dan-pr.md`); berkas ini menjadi riwayat.

Antrean pekerjaan web yang dipecah menjadi paket kecil berkode `PWnn`,
satu paket per sesi. Disusun 26 November 2026 sesudah backend `ridho`
maju dari `1718030` ke `6478d29` (AR45 sampai AR51, B369 sampai B384),
dari pembacaan `docs/pengembangan/klien.md`, `status/ridho.md`,
`rencana/struk-tutup-kasir.md`, dan `docs/api/` backend, dicocokkan
dengan kode web `82b24c1`. Diperbarui 28 November 2026 sesudah backend
`ridho` maju lagi dari `6478d29` ke `c4aae0d` (AR53 sampai AR55, B385
dan B386), dicocokkan dengan kode web `ffd3e38` (PW25), dan
29 November 2026 sesudah `ridho` maju dari `c4aae0d` ke `7ca1e9c`
(AR56 sampai AR59, B387), dicocokkan dengan kode web `cc34fcb` (PW30),
dan 30 November 2026 sesudah `ridho` maju dari `7ca1e9c` ke `d4b8967`
(AR32 dan AR59 sampai AR64, B388 sampai B390), dicocokkan dengan kode
web `4ec5ffb` (PW32), dan 3 Desember 2026 sesudah `ridho` dan `main` maju
dari `d4b8967` ke `4b9e5f4` (AR65 sampai AR73, B391 sampai B394),
dicocokkan dengan kode web `31f99fb` (PW53), dan 5 Desember 2026 sesudah
`ridho` dan `main` maju dari `4b9e5f4` ke `ad0379a` (AR74 sampai AR94,
B395 dan B396), dicocokkan dengan kode web `eba3b7a` (PW57), dan
5 Desember 2026 sesudah `ridho` maju dari `ad0379a` ke `ec32023` (AR95
sampai AR99, B397), dicocokkan dengan kode web `03e1256` (PW60).

Kode `PWnn` hanya penanda paket. Keputusan yang lahir di dalam paket
tetap memakai kode keputusan modulnya (misalnya LN22a), dan kode backend
tetap `AR`, `B`, dan `P`.

## Cara memakai

Sejak 9 Desember 2026 malam (serah terima ke sistem tiket,
`inti/tiket-dan-pr.md`) paket yang masih terbuka dipindah ke tiket
GitHub: PW63 `frontend-web#2`, PW78 `#3`, PW80 `#1`, PW83 `#4`, dan
PW85 `#5`. Status di tabel di bawah tidak lagi diperbarui; keadaan
terkini ada di tiket dan papan Project. Butir di bawah ini menjelaskan
cara lama, untuk menelusuri riwayat.

- Sesi baru: `/lanjut-frontend-web PW03`, atau tanpa kode untuk paket
  teratas berstatus Belum di kelompok Sekarang.
- Paket berlabel **Keputusan** memuat pertanyaan untuk pemilik proyek;
  dialog pilihan diajukan sesudah seluruh fakta paket diperiksa, dan
  tidak ada kode ditulis sebelum dijawab (`inti/cara-kerja.md`).
- Paket selesai: kolom Status menjadi `Selesai`, kolom Commit diisi hash
  commit kode (atau dokumen bila paketnya dokumen saja), dan bagian
  rincinya diringkas menjadi satu kalimat hasil. Paket yang memunculkan
  pekerjaan baru menambah baris di akhir kelompoknya.
- PW01 (selesai) menyiapkan backend lokal: kode dan basis data `6478d29`;
  PW25 (selesai) untuk `c4aae0d`, PW30 untuk `7ca1e9c`, PW32 untuk
  `d4b8967`, dan PW53 untuk `4b9e5f4`. PW57 (`ad0379a`) tidak menyiapkan
  basis data, karena tidak ada seed, migrasi, atau index baru.

## Antrean

| Kode | Judul | Kelompok | Status | Commit |
|---|---|---|---|---|
| PW01 | Langkah sesudah tarik backend `6478d29` dan dokumen sinkron | Sekarang | Selesai | `db12e2a` |
| PW02 | Bukti tiga merah disengaja: butir 191, 192 (bersama 189), 193 | Sekarang | Selesai | `09d507e` |
| PW03 | Butir 190: Ganti pengguna bertahan setelah dimuat ulang | Sekarang | Selesai | `569c3f9` |
| PW04 | Butir 194: Rekap Absensi boleh kosong, RK2a dikembalikan | Sekarang | Selesai | `12ded07` |
| PW05 | Butir 195: booking tanpa pajak per aset | Sekarang | Selesai | `c214786` |
| PW06 | Lonceng LN17a: pengembalian menunggu diterima di gudang | Sekarang | Selesai | `efb5596` |
| PW07 | Lonceng LN1a dan LN8a: produk dapat dijual dari ringkasan | Keputusan | Selesai | `b9fe4a0` |
| PW08 | Lonceng: perangkat menunggu izin | Keputusan | Selesai | `9b6c133` |
| PW09 | Mesin Kasir: data sesi tahap 1 dan Pindah Dana buka kasir | Keputusan | Selesai | `b232cad` |
| PW10 | Struk tutup kasir: daftar dan laporan periode | Keputusan | Selesai | `00fbd5d` |
| PW11 | Struk tutup kasir: cetak dari browser 80 mm | Sekarang | Selesai | `c289fd9` |
| PW12 | Struk tutup kasir: unduh PDF dan Excel | Sekarang | Selesai | `e42caa9` |
| PW13 | Struk tutup kasir: e2e alur nyata | Sekarang | Selesai | `86aa357` |
| PW14 | Suite e2e penuh penutup putaran | Menunggu izin | Selesai | `81e9214` |
| PW15 | Pindah Dana buka kasir tanpa Batalkan (butir 196) | Sekarang | Selesai | `0aef46e` |
| PW16 | Kelas `font-mono` menjadi Geist Mono | Keputusan | Selesai | `0d30692` |
| PW17 | Dokumen sinkron sesudah PW14 | Sekarang | Selesai | `3284338` |
| PW18 | Panduan menyiapkan absensi: lonceng, langkah berurutan, dan catatan syarat | Keputusan | Selesai | `041238b` |
| PW19 | Lonceng kesiapan toko: akun baru mendahulukan setup sampai siap beroperasi | Keputusan | Selesai | `f606985` |
| PW20 | Kesiapan ruang gudang (Pro): petugas, absensi, dan barang gudang pertama | Keputusan | Selesai | `3198f5d` |
| PW21 | Staf akses aplikasi tampil di daftar ruang (butir 197) | Keputusan | Selesai | `7553126` |
| PW22 | Suite e2e penuh penutup putaran PW17 sampai PW21 | Menunggu izin | Selesai | `0d124c7` |
| PW23 | Status temuan T3, T4, T6, T7 dan utang pengujian PW15 sinkron | Sekarang | Selesai | `eda7694` |
| PW24 | Daftar ruang kembali ke `GET /pengguna?workspace=` (butir 197) | Sekarang | Selesai | `fa97abd` |
| PW25 | Langkah sesudah tarik backend `c4aae0d` dan pemetaan B385, B386 | Sekarang | Selesai | `93a26c1` |
| PW26 | Suite e2e penuh penutup putaran PW24 dan PW15 | Menunggu izin | Selesai | `c20184a` |
| PW27 | Login ulang tanpa sesi lama (pola RG4a) dan status butir 180 | Sekarang | Selesai | `cb9b8bd` |
| PW28 | Suite e2e penuh penutup PW27 | Menunggu izin | Selesai | `388938d` |
| PW29 | Kartu Laporan Tutup Kasir kembali berpadding (TH1a) | Sekarang | Selesai | `a3993f3` |
| PW30 | Langkah sesudah tarik backend `7ca1e9c` dan pemetaan B387 | Sekarang | Selesai | `60f4d0b` |
| PW31 | Suite e2e penuh terhadap backend `d4b8967` (dependensi R30, AR63, AR60) | Menunggu izin | Selesai | `4f9fbbd` |
| PW32 | Langkah sesudah tarik backend `d4b8967` dan pemetaan B388 sampai B390 | Sekarang | Selesai | `7fb0371` |
| PW33 | Status butir lama temuan dan dokumen yang tertinggal sinkron | Sekarang | Selesai | `d22f96c` |
| PW34 | Status butir lama temuan gelombang kedua dan butir 198 | Sekarang | Selesai | `e573713` |
| PW35 | Judul tab dan favicon aplikasi (uji produksi butir 1) | Keputusan | Selesai | `1c13233` |
| PW36 | Teks Buat Penjualan dan finalisasi sesuai status dan stok (uji produksi butir 2 dan 7) | Sekarang | Selesai | `7e08435` |
| PW37 | Kueri tidak mengulang galat 4xx (uji produksi butir 4) | Sekarang | Selesai | `869ae20` |
| PW38 | Uang diterima dan kembalian di Terima Pembayaran tunai (uji produksi butir 3) | Keputusan | Selesai | `cbfbbd2` |
| PW39 | Klik baris daftar membuka detail (uji produksi butir 5) | Keputusan | Selesai | `0add122` |
| PW40 | Label pembaca layar untuk tombol ikon dan pilihan form (uji produksi butir 6) | Keputusan | Selesai | `0f474d6` |
| PW41 | Suite e2e penuh penutup PW35 sampai PW40 dan PW42 | Menunggu izin | Selesai | `067d058` |
| PW42 | Pil periode daftar penjualan pada tanggal 1: Bulan ini sama dengan Hari ini | Keputusan | Selesai | `270a654` |
| PW43 | Halaman operasional saat setup toko belum selesai (sisa uji produksi butir 4) | Keputusan | Selesai | `578ead3` |
| PW44 | Suite e2e penuh penutup PW43 | Menunggu izin | Selesai | `8d07d5f` |
| PW45 | Ringkasan antrean dan angka vitest di `inti/status.md` sinkron sesudah PW44 | Sekarang | Selesai | `4b27b2a` |
| PW46 | Suite e2e penuh utuh sebagai baseline baru sesudah PW43 | Menunggu izin | Selesai | `51859ee` |
| PW47 | Kirim PW35 sampai PW43 ke produksi | Menunggu izin | Selesai | `4b1ec0f` |
| PW48 | Kartu kosong dan memuat `DataTable` selebar wadah di HP | Sekarang | Selesai | `4f7f508` |
| PW49 | Tombol Pindah Dana dan Tambah Akun di Akun Kas & Bank meluber di lebar 640 px ke atas | Sekarang | Selesai | `76af571` |
| PW50 | Kirim PW48 dan PW49 ke produksi | Menunggu izin | Selesai | `1962d2e` |
| PW51 | `inti/status.md` kembali di bawah sekitar 400 baris dan tiga hal tertinggal sinkron | Sekarang | Selesai | `3424d99` |
| PW52 | `inti/backend.md` ringkas kembali dan pengecualian batas `inti/keputusan-rancangan.md` | Keputusan | Selesai | `d38d6eb` |
| PW53 | Langkah sesudah tarik backend `4b9e5f4` dan pemetaan B391 sampai B394 | Sekarang | Selesai | `8cee9b6` |
| PW54 | Suite e2e penuh terhadap backend `4b9e5f4` | Menunggu izin | Selesai | `8a04bc6` |
| PW55 | Kirim PW53 dan PW56 ke produksi | Menunggu izin | Selesai | `7089d2d` |
| PW56 | Nomor WhatsApp admin halaman Langganan (LG1a) | Keputusan | Selesai | `dec65e5` |
| PW57 | Langkah sesudah tarik backend `ad0379a`, pemetaan B395 dan B396, komentar basi W3 dan W4 | Sekarang | Selesai | `005b06e` |
| PW58 | Suite e2e penuh terhadap backend `ad0379a` | Menunggu izin | Selesai | `8674c30` |
| PW59 | Dua kalimat basi: filter lokasi daftar penjualan dan ringkasan PW57 | Sekarang | Selesai | `d2b85b4` |
| PW60 | Langkah sesudah tarik backend `ec32023` (B397): ruang outlet tanpa `read-location`, template sesuai peran, Guest tidak terpental | Keputusan | Selesai | `9a45e39` |
| PW61 | Peta uji per peran template bawaan: rute dan skenario per rute | Keputusan | Selesai | `57a3f1d` |
| PW62 | Suite e2e penuh terhadap backend `ec32023` sesudah PW60 | Menunggu izin | Selesai | `c964cfc` |
| PW63 | Kirim kode PW60, PW64, PW66 sampai PW69, PW72, PW73, dan PW75 ke produksi | Menunggu izin | Belum | - |
| PW64 | Kelompok pengujian per peran menurut peta PW61, terpisah dari suite penuh | Keputusan | Selesai | `37172fd` |
| PW65 | Template Supervisor membuka Jadwal (`read-pengguna`, TR6a) | Sekarang | Selesai | `d29e839` |
| PW66 | Uji per peran: penjualan, pembayaran, pelanggan, dan membership (6 rute) | Sekarang | Selesai | `53219f4` |
| PW67 | Uji per peran: keuangan, laporan, pajak, metode pembayaran, dan kategori beban (20 rute) | Sekarang | Selesai | `2064666` |
| PW68 | Uji per peran: produk, kategori, bahan baku, stok, jurnal stok, opname, dan adjustment outlet (14 rute) | Sekarang | Selesai | `ce0f402` |
| PW69 | Uji per peran: ruang gudang selain jadwal, shift, dan pengguna gudang (20 rute) | Sekarang | Selesai | `1bfef85` |
| PW70 | Uji per peran: reservasi, promo dan diskon, dan pengaturan outlet (16 rute) | Sekarang | Selesai | `a8bc0a4` |
| PW71 | Uji per peran: SDM dan akses (jadwal, shift, absensi, pengguna, posisi), dashboard, profil, dan Ganti pengguna (18 rute) | Sekarang | Selesai | `90c66fd` |
| PW72 | Akses per peran sesudah tinjauan hasil uji: Guest baca keuangan (GR11a), Kasir lengkap dan membership per peran (GR12a) | Keputusan | Selesai | `4eba5b1` |
| PW73 | Uji per peran: pemindai tombol aksi di seluruh laman terbuka (sebelum PW66) | Sekarang | Selesai | `f239e70` |
| PW74 | Uji per peran: alur stok outlet lintas dokumen (pengajuan, penerimaan, pengiriman, pembelian; 12 rute) | Sekarang | Selesai | `4530a9f` |
| PW75 | Uji per peran: variasi lokasi kerja (Outlet dan Gudang untuk setiap template) | Sekarang | Selesai | `7665b3c` |
| PW76 | Uji per peran: alur lintas peran (pengaju dan penyetuju) | Sekarang | Selesai | `3312679` |
| PW77 | Uji per peran lewat API: endpoint yang tidak dijanjikan template dijawab backend | Sekarang | Selesai | `15bc3d4` |
| PW78 | Hapus barang gudang yang salah dimasukkan, sesudah backend menjaga `DELETE /inventory/:id` (butir 203) | Menunggu backend | Selesai | `dd9cafb` |
| PW79 | Kasir PW68 gagal di kelompok per peran utuh (cari stok sesudah Unduh) | Sekarang | Selesai | `eded55c` |
| PW80 | Bukti PDF arus kas terbaca sesudah backend memperbaiki lebar kolom (butir 204) | Menunggu backend | Selesai | `8bdd6f3` |
| PW81 | Absensi di web: uji monitoring dan rekap per peran, dan keputusan riwayat serta koreksi absensi | Keputusan | Selesai | `dbea3eb` |
| PW82 | Dokumen sinkron sesudah PW77: utang pengujian, merah disengaja butir 207, cakupan PW63, dan urutan rilis | Sekarang | Selesai | `89cd05f` |
| PW83 | Riwayat dan koreksi absensi di web, sesudah backend menyediakan saring dan alur koreksi (butir 209 dan 210) | Sekarang | Belum | - |
| PW84 | Dokumen sinkron sesudah PW81: ringkasan status ke arsip, cakupan PW63, dan PW81 hanya uji | Sekarang | Selesai | `9f8a7ae` |
| PW85 | Langkah sesudah backend maju, bukti ulang butir 205 sampai 207 (tiket `frontend-web#5`) | Menunggu backend | Belum | - |

Kelompok: **Sekarang** dapat langsung dikerjakan; **Keputusan** dapat
dikerjakan sekarang tetapi dimulai dengan dialog keputusan;
**Menunggu izin** hanya atas izin pemilik proyek; **Menunggu backend**
dimulai begitu backend menyediakan yang dibutuhkan. Urutan yang disarankan
mengikuti tabel; PW10 sampai PW13 berurutan, dan PW11 serta PW12 butuh
PW10. Sesudah PW25: PW24 (backend P1) lebih dulu, lalu PW15, lalu PW26
atas izin pemilik proyek; ketiganya selesai. Sesudah PW30 dan PW32: PW31
atas izin pemilik proyek; selesai. Dari uji produksi 30 November 2026:
PW36 dan PW37 lebih dulu (tanpa keputusan), lalu PW35, PW38, PW39, dan
PW40 lewat dialog keputusan, lalu PW41 atas izin pemilik proyek. PW42
(dari PW36) dikerjakan sebelum PW41; selesai. PW41 selesai
2 Desember 2026. PW43 (dari laporan sisa 2 Desember 2026) selesai lewat
dialog keputusan; PW44 atas izin pemilik proyek; selesai. Dari laporan
sisa 2 Desember 2026 sesudah PW44: PW45 selesai; PW47 selesai atas
izin pemilik proyek sebelum PW46; PW46 selesai atas izin pemilik proyek
sesudah PW48 dan PW49. PW48 (temuan
pemilik proyek 2 Desember 2026) selesai sebelum PW46, agar suite utuh ikut
membuktikannya. PW49 (temuan pemilik proyek 2 Desember 2026,
produksi) juga selesai sebelum PW46. PW50 (kirim PW48 dan PW49 ke
produksi) atas izin pemilik proyek; selesai. PW51 dari laporan sisa
2 Desember 2026 sesudah PW50, dokumen saja; selesai. PW52 dari laporan
sisa sesudah PW51, dokumen saja lewat dialog keputusan. PW57 dari
laporan sisa 5 Desember 2026 (backend maju ke `ad0379a`); selesai.
PW58 atas izin pemilik proyek; selesai. PW59 dari laporan sisa
5 Desember 2026 sesudah PW58, dokumen saja; selesai. PW60 dari laporan
sisa 5 Desember 2026 (backend maju ke `ec32023`); selesai. PW61
(permintaan pemilik proyek 5 Desember 2026) hanya memetakan; selesai.
PW65 (temuan peta PW61, pemilik proyek 5 Desember 2026) selesai
sebelum PW64. PW64 selesai 6 Desember 2026 lewat dialog keputusan;
skenario khusus per peran dipecah ke PW66 sampai PW71 (berurutan bebas).
PW72 (tinjauan hasil uji, pemilik proyek 6 Desember 2026) selesai.
Uji per peran menyeluruh: PW73, PW66, dan PW67 selesai 6 Desember 2026
dan PW68 sampai PW70 selesai 7 Desember 2026, serta PW71 selesai
8 Desember 2026, serta PW74 sampai PW77 selesai 9 Desember 2026,
lewat dialog keputusan. PW81 (dialog PW77) selesai 9 Desember 2026
lewat dialog keputusan; PW83 (dialog PW81) menunggu backend butir 209
dan 210. PW78 (dialog PW69) selesai 22 Desember 2026 sesudah
backend memasang penjaga butir 203. PW79 (laporan sisa 8 Desember
2026) selesai. PW80 (temuan pemilik proyek 8 Desember 2026) selesai
22 Desember 2026 sesudah backend memperbaiki butir 204.
PW62 selesai (suite penuh utuh terhadap `ec32023`); PW63 atas izin
pemilik proyek. PW82 dari laporan sisa 9 Desember 2026, dokumen saja;
selesai. PW84 dari laporan sisa 9 Desember 2026 sesudah PW81, dokumen
saja; selesai.

**Urutan rilis** (pemilik proyek, 9 Desember 2026): seluruh pekerjaan
yang dapat dikerjakan di frontend (pengujian, temuan, bug dan error,
kerapian dokumen) diselesaikan lebih dulu, baru PW63 (kirim ke
produksi). Kode yang dikirim adalah keadaan web terbaru yang sudah
disesuaikan dengan backend terbaru. PW63 karena itu dikerjakan sesudah
PW81 dan paket frontend lain yang terbuka saat itu; paket berlabel
Menunggu backend tidak menahannya kecuali backend sudah maju.

## Rincian paket

### PW01: langkah sesudah tarik backend `6478d29`

Selesai 26 November 2026. Permission selaras (163 nama, Owner 160, seed
tidak berubah); `hapusPajakAset.js` diterapkan sesudah cadangan
`produkpajaks` (1 field `assetID` dan 2 index lama dibuang); index model
baru terbentuk. Bagian Backend dan Mobile kedua rencana struk dihapus,
dan rencana struk tutup kasir memuat data laporan per periode. Butir 139,
186, 187 sudah Tertutup sejak 23 November 2026. Rincian di
`referensi/keputusan-penyesuaian-backend.md` (`6478d29`).

### PW02: bukti tiga merah disengaja

Selesai 26 November 2026. Spec `akses/template-role`,
`inventaris/bahanBaku/konversi-satuan`, dan `reservasi/daftar/tandai-selesai`
lolos tanpa diubah terhadap backend `6478d29` (B377, B369, B370), dua kali
berturut-turut, 14 dari 14. Butir 191, 192, 193 dipindah ke
`arsip/laporan-backend.md` dan Tertutup di `kontrak/temuan.md`; butir 189
ditutup bersama 192. Suite penuh berikutnya tidak mengharapkan kegagalan.

### PW03: butir 190, Ganti pengguna bertahan setelah dimuat ulang

Selesai 26 November 2026 (`569c3f9`). Skenario muat ulang, `/dashboard`,
dan tab baru sesudah Ganti pengguna di `auth/sidebar-pengguna` lolos
terhadap backend B378. Skenario itu menemukan bug web: `pin-login`
dikecualikan dari percobaan ulang 401, sehingga sesudah tab lain memutar
`tokenVersion` akun, PIN benar ditolak "Sesi telah berakhir atau
dihentikan". Kini penolakan sesi akun disegarkan sekali lalu diulang,
sedangkan PIN salah tidak (`lib/apiClient.ts`, unit test
`tests/unit/lib/api-client-pin-login.test.ts`). Butir 190 dipindah ke
`arsip/laporan-backend.md`.

### PW04: butir 194, Rekap Absensi boleh kosong

Selesai 26 November 2026 (`12ded07`). Teks keadaan kosong dikembalikan
(RK2a); skenario AR40 diganti perilaku B379 (Januari 2019 tanpa staf,
`totalStaf` 0); keadaan kosong diuji dari bulan kosong nyata tanpa
simulasi. Karena bulan berjalan kini dapat kosong, tabel, daftar HP, dan
luberan memakai bulan berstaf terbaru dalam 12 bulan, dibuka lewat Bulan
sebelumnya. Butir 194 dipindah ke `arsip/laporan-backend.md`.

### PW05: butir 195, booking tanpa pajak per aset

Selesai 26 November 2026 (`c214786`). Skenario berhasil buat-reservasi
membaca detail penjualan booking: baris booking tanpa pajak per item dan
pajak per transaksi aktif tetap dikenakan; skenario baru kelola-pajak
membuktikan `assetID` ditolak 400 dan aset tanpa relasi pajak (B383).
Tidak ada kode web yang berubah. Ditemukan dan diperbaiki: R6a mencari
booking lampau menurut aset dan jam saja, sehingga run kedua dalam jam
yang sama memilih booking VOID run sebelumnya. Butir 195 dipindah ke
`arsip/laporan-backend.md`.

### PW06: lonceng LN17a, pengembalian di ringkasan gudang

Selesai 26 November 2026 (`efb5596`). Tipe ringkasan gudang menambah
`transfer.perArah`, dan kartu pengembalian menunggu diterima di gudang
memakai ringkasan gudang per arah bagi pengguna gudang saja; penerimaan
di outlet tetap dari ringkasan outlet (LN21a). Bukti unit test saja, atas
pilihan pemilik proyek (data tanpa surat jalan DIKIRIM; dicatat di utang
pengujian). Kebutuhan lonceng ini dipindah ke `arsip/laporan-backend.md`.

### PW07: lonceng LN1a dan LN8a dari ringkasan dashboard

Selesai 27 November 2026 (`b9fe4a0`). Pemicu LN1a dibaca dari
`produk.total` dan `produk.dapatDijual` ringkasan dashboard outlet (B380);
`GET /produk` dibuang dari lonceng. Kartu tidak ada yang dapat dijual
cukup angka, "N produk stoknya habis.", dengan tautan Lihat produk dan
Pembelian Stok (LN22a). Soal izin gugur karena laman pemakai pesan stok
berada di ruang outlet. B380 dibuktikan e2e terhadap hitungan dari
daftar produk; laporannya dipindah ke `arsip/laporan-backend.md`.

### PW08: lonceng, perangkat menunggu izin

Selesai 27 November 2026 (`9b6c133`). Kartu Perlu tindakan tingkat toko
dari `GET /device?status=pending` (B381) bagi pemegang `update-pengguna`:
angka dan sampai tiga nama pengguna, "Setujui lewat aplikasi.", tanpa
tautan (LN23a). Token pengguna dikirim eksplisit lewat `apiData`, sehingga
`determineTokenKey` tidak diubah. Dibuktikan e2e dengan perangkat kedua
pengguna uji E2E Kasir Outlet; laporannya dipindah ke arsip.

### PW09: Mesin Kasir, data sesi tahap 1

Selesai 27 November 2026 (`b232cad`). Tipe sesi memuat `periodeKasirID`,
`pindahDanaBuka`, dan respons tutup ber-`periode` (`HasilTutupKasir`,
untuk PW10). Kartu "Saat kasir dibuka" di rincian sesi lima baris bila
laci dikosongkan (MK18a); Batalkan Pindah Dana buka kasir tetap tampil
dengan pesan 409 backend apa adanya, dan penanda asalnya dilaporkan
(MK19a, butir 196, PW15). Ringkasan sesi tidak ditampilkan web, sehingga
B374 tidak mengubah label. Helper `bukaKasirLewatAplikasi` menerima modal
kosong, `pindahDana`, dan catatan; skenario baru `keuangan/mesin-kasir`
membuktikan keduanya terhadap respons nyata.

### PW10: struk tutup kasir, daftar dan laporan periode

Selesai 27 November 2026 (`00fbd5d`). Dari kanvas tiga desain, pemilik
proyek memilih desain A untuk kedua laman: anak menu "Tutup Kasir" di
grup Laporan dengan daftar periode (`DataTable` server, filter Periode
dibuka) dan laman laporan bersusunan struk di tengah, serta tautan dari
rincian sesi (PT1a sampai PT5a, `modul/keuangan.md`). Komponen
`StrukLaporan` dipakai cetak PW11. Ditemukan: kelas `font-mono` jatuh ke
tumpukan bawaan Tailwind (PW16).

### PW11: struk tutup kasir, cetak dari browser

Selesai 27 November 2026 (`c289fd9`). Tombol "Cetak struk" di kepala
laman laporan periode TUTUP memanggil `window.print`; salinan
`StrukLaporan` khusus cetak dipasang di body, dan `@media print`
menyembunyikan selainnya. `size: 80mm auto` ternyata tidak sah (PDF
terukur Letter), sehingga kertas 80 mm x tinggi struk disetel pada
`beforeprint`. Dibuktikan e2e lewat `emulateMedia` dan ukuran `/MediaBox`
PDF.

### PW12: struk tutup kasir, unduh

Selesai 27 November 2026 (`e42caa9`). Tombol "Unduh" bergaris tepi di
samping Cetak struk (papan A) memakai `TombolUnduhLaporan` dengan pilihan
PDF dan Excel saja, lewat `sesiKasirApi.unduhPeriode` (`apiClient.unduh`),
hanya untuk periode TUTUP. Isi Excel dibaca `exceljs` di spec dan sama
dengan laporan backend. Penolakan 403 bagi kasir tetap di PW13.

### PW13: struk tutup kasir, e2e alur nyata

Selesai 27 November 2026 (`86aa357`). Spec `keuangan/struk-tutup-kasir-alur`:
sesi pembatas, lalu penjualan POS tunai, non-tunai, dan belum dibayar dari
aplikasi serta invoice dari web, ditutup dari web; laporan backend sama
dengan harapan dari transaksi itu, begitu pula layar, cetak, dan Excel;
kasir tanpa `read-sesi-kasir` ditolak 403; VOID sesudah tutup tidak
mengubah laporan. Batas hitungan buka dan tutup kasir (10 per menit per
pengguna) ditunggu helper `tungguBatasHitungan`. Kriteria selesai MVP
bagian web ditutup.

### PW14: suite e2e penuh

Selesai 27 November 2026 atas izin pemilik proyek, pada web `81e9214`
dan backend `6478d29`, dengan charger tersambung dan layanan uji lengkap
(Mailpit, env inline): e2e 837 lolos dari 837 dalam 54,8 menit, tanpa
gagal maupun dilewati, termasuk spec ber-OTP; vitest 1333 lolos dari
158 berkas. Ketiga merah disengaja (butir 191, 192, 193) lolos tanpa
diubah. Tidak ada perbaikan kode; baseline baru di `inti/pengujian.md`.

### PW15: Pindah Dana buka kasir tanpa Batalkan

Selesai 28 November 2026 (`0aef46e`), atas keputusan pemilik proyek
MK20a (`modul/keuangan.md`, Label dan tautan) sesudah backend B386:
Batalkan disembunyikan untuk asal buka-kasir (`bolehBatalTransfer`),
riwayat bertanda "Dari buka kasir", dan rincian transfer menambah baris
Asal yang bertaut ke rincian sesi kasir bagi pemegang `read-sesi-kasir`.
Skenario 409 di `keuangan/mesin-kasir` diganti pemeriksaan respons
(`asal`, `sesiKasirID`), VOID API tetap 409, baris tanpa menu, dan
tautan; skenario baru tanpa `read-sesi-kasir`. Keduanya gagal dengan
kode lama. Butir 196 dipindah ke `arsip/laporan-backend.md`.

### PW16: kelas `font-mono` menjadi Geist Mono

Selesai 27 November 2026 (`0d30692`). Pemetaan `--font-mono` hanya ada
di blok lama `app/globals.css` yang seluruhnya dikomentari; atas
keputusan pemilik proyek token ditambah ke `@theme inline` aktif, blok
mati dibuang, dan `StrukLaporan` kembali berkelas `font-mono` (FN1a,
FN2a, `modul/ui-ux.md`). Geist Mono 0 sampai 5% lebih sempit tanpa
luberan baru; skenario HP `keuangan/laporan-tutup-kasir` memeriksa
hurufnya.

### PW17: dokumen sinkron sesudah PW14

Selesai 27 November 2026 (`3284338`), dokumen saja: Keadaan di
`inti/status.md` kini menyatakan pembuktian web selesai dan sisa web
hanya PW15, label usulan dibuang dari Kriteria selesai MVP di
`referensi/rencana-struk-tutup-kasir.md`, dan Keadaan
`referensi/laporan-untuk-backend.md` menyebut suite penuh PW14.

### PW18: panduan menyiapkan absensi

Selesai 27 November 2026 (`041238b`), atas keputusan pemilik proyek
KS10a sampai KS13a (`modul/pemberitahuan.md`, Karyawan dan absensi di
kesiapan toko). Kartu Siapkan toko kini memuat langkah karyawan (Buat
posisi, Tambah karyawan; opsional dengan tombol "Toko ini hanya saya" per
perangkat) dan absensi bila ada staf (Master Shift, Pola Roster, Generate
jadwal; jadwal selesai bila pernah ada dalam 62 hari sampai akhir minggu
depan). Catatan syarat bertaut di Tambah Pengguna, dialog Pola Roster
(Simpan mati tanpa shift aktif), dan Generate Jadwal, di outlet dan
gudang; titik tur Atur jadwal kerja menyebut urutannya. Kotak langkah di
Posisi, Pengguna, Master Shift, Pola Roster, dan Generate Jadwal outlet.
Ruang gudang menjadi PW20.

### PW19: lonceng kesiapan toko

Selesai 27 November 2026 (`f606985`), atas keputusan pemilik proyek
KS1a sampai KS9a (`modul/pemberitahuan.md`, Kesiapan toko). Satu kartu
"Siapkan toko (langkah k dari N)" paling atas di lonceng, dihitung terus
dari data, dengan urutan produk, karyawan, absensi, lalu fitur plan;
langkah produk cukup toko punya produk dan menggantikan kartu Toko belum
punya produk, langkah fitur plan menggantikan kartu setup fitur.
Pengingat jadwal minggu depan dan kehadiran ditahan selama belum ada
staf selain Owner, shift aktif, atau pola roster. Kotak langkah yang
sama di Buat Produk dan wizard Setup. Slot karyawan dan absensi di
`langkahKesiapan` diisi PW18. Urutan bergantung di bidang produk (bahan,
satuan, resep, stok, harga, pajak) dijamin wizard (SA9a sampai SA11a),
sehingga langkahnya cukup punya produk (KS5a).

### PW20: kesiapan ruang gudang (Pro)

Selesai 27 November 2026 (`3198f5d`), atas keputusan pemilik proyek
KS14a sampai KS16a (`modul/pemberitahuan.md`, Ruang gudang di kesiapan
toko). Kartu Siapkan toko memuat bidang gudang di akhir: Masukkan barang
gudang, lalu absensi gudang bila ada petugas gudang; staf dihitung per
ruang, sehingga toko dengan petugas gudang saja tidak mendapat langkah
absensi outlet. Kotak langkah di Inventaris, Master Shift, Pola Roster,
dan Generate Jadwal gudang.

### PW21: staf akses aplikasi tampil di daftar ruang

Selesai 27 November 2026 (`7553126`), dari laporan pemilik proyek:
pengguna berakses App Kasir saja tidak tampil di daftar karyawan, karena
backend memilah ruang hanya dari izin dashboard posisi (butir 197). Atas
keputusan RS1a (`modul/jadwal-shift.md`) web memilah ruang dari lokasi
kerja, lalu izin dashboard, lalu outlet, di halaman Pengguna, Generate
Jadwal, kalender Jadwal, Status Staf, dan lonceng. Laporan butir 197 di
`referensi/laporan-untuk-backend.md`.

### PW22: suite e2e penuh penutup putaran PW17 sampai PW21

Selesai 28 November 2026 atas izin pemilik proyek, pada web `fb2a39f`
dan backend `6478d29`, dengan charger tersambung dan layanan uji lengkap
(Mailpit, env inline): e2e 839 lolos dan 1 gagal dari 840 dalam
56,1 menit, tanpa dilewati, termasuk spec ber-OTP; vitest 1362 lolos dari
160 berkas. Penunggu lonceng baru PW18 sampai PW21 tidak menabrak spec
lain. Yang gagal, `keuangan/mesin-kasir` skenario memuat, menunggu
`#judul-kasir-buka` yang sengaja diganti langkah tambah mesin saat toko
uji tanpa mesin kasir (koleksi `perangkatkasirs` 0 dokumen); harapannya
terbukti keliru, penandanya diganti isi riwayat (`0d124c7`), dan
berkasnya lolos 15 dari 15. Kode aplikasi tidak berubah; baseline baru di
`inti/pengujian.md`.

### PW23: status temuan T3, T4, T6, T7 dan utang pengujian PW15 sinkron

Selesai 28 November 2026 (`eda7694`), dokumen saja: butir 32, 34, dan 35
di `kontrak/temuan.md` memuat status backend AR31 `Selesai` (`a5357f9`,
dibuktikan backend), butir 31 `Perlu diverifikasi` tim mobile, dan
skenario 409 Batalkan Pindah Dana tercatat di Menunggu backend
`referensi/utang-pengujian.md` bersama PW15. PW24 ditambah untuk butir
197.

### PW24: daftar ruang kembali ke `GET /pengguna?workspace=`

Selesai 28 November 2026 (`fa97abd`). Backend `c4aae0d` memilah ruang
staf dengan aturan RS1a (B385), sehingga `useDaftarPengguna` dan lonceng
kembali ke versi sebelum PW21 (satu `GET /pengguna?workspace=` per ruang)
dan `ruang-staf.ts` di `features/pengguna` beserta unit test-nya dibuang.
Skenario RS1a `pengguna/crud-pengguna` membuktikan staf App Kasir tanpa
izin dashboard ada di respons `workspace=outlet`, tidak di `gudang`, dan
tampil di Pengguna serta Generate Jadwal outlet; `lihat-jadwal` kembali
membandingkan baris dengan respons workspace. Harapan LK1a terbukti
keliru terhadap RS1a (staf berlokasi kerja Gudang dicari di Pengguna
outlet, dan hanya tampil di sana karena tipe lokasinya tidak terbaca
tanpa `read-location`); kini di Pengguna gudang. Butir 197 dipindah ke
`arsip/laporan-backend.md`.

### PW25: langkah sesudah tarik backend `c4aae0d`

Selesai 28 November 2026 (`93a26c1`), dokumen saja. Backend `ridho`
maju lima commit di atas `6478d29` ke `c4aae0d` (AR53 sampai AR55);
`nizar` dan `yoga` tidak punya commit di luarnya. Seed dan skrip migrasi
tidak berubah, dan index parsial baru
`{ tenantID, pindahDanaBuka.jurnalTransferID }` di sesi kasir terbentuk
saat backend menyala. B385 masuk PW24 dan B386 masuk PW15, keduanya
berpindah ke kelompok Sekarang; PW26 ditambah untuk suite penuh.
Rincian di `referensi/keputusan-penyesuaian-backend.md` (`c4aae0d`).

### PW26: suite e2e penuh penutup putaran PW24 dan PW15

Selesai 28 November 2026 atas izin pemilik proyek, pada web `5085336`
dan backend `c4aae0d`, dengan charger tersambung dan layanan uji lengkap
(Mailpit, env inline): e2e 840 lolos dan 1 gagal dari 841 dalam
57,6 menit, tanpa dilewati, termasuk spec ber-OTP; vitest 1359 lolos dari
159 berkas. Skenario baru PW24 dan PW15 ikut lolos. Yang gagal,
`roles/level-bukan-owner` RL3a, gagal di bersih-bersih `hapusPosisi` yang
login ulang sebagai Ridho tanpa membuang cookie sesi pengguna uji (pola
RG4a di arah sebaliknya); cookie kini dibuang lebih dulu (`c20184a`), dan
berkasnya lolos 6 dari 6 dengan `--repeat-each 3`. Harapan spec dan kode
aplikasi tidak berubah; baseline baru di `inti/pengujian.md`.

### PW27: login ulang tanpa sesi lama dan status butir 180

Selesai 28 November 2026 (`cb9b8bd`), diusulkan laporan sisa sesudah
PW26. Penelusuran seluruh spec menemukan lima titik lain yang login ulang
sebagai Ridho dari sesi pengguna uji tanpa membuang cookie, pola yang
menggagalkan PW26: `inventaris/pengajuanStok/alur-pengajuan-stok`
(rekan selokasi), `inventaris/transferStok/pengiriman-penerimaan` (dua
kali, termasuk `finally`), `keuangan/belanja-stok` (`finally`), dan
`akses/jalur-bukan-owner` (gate stock adjustment). Helper `masukUlang`
di `tests/helpers/masuk-uji.ts` membuang cookie lalu login, dan dipakai
di kelima titik itu serta di `roles/level-bukan-owner` dan
`pengguna/crud-pengguna`; `login()` bersama tidak diubah. Keenam berkas
lolos 46 dari 46, dan ketujuh skenario yang disentuh 21 dari 21 dengan
`--repeat-each 3`. Butir 180 di `kontrak/temuan.md` ditandai Tertutup:
backend B329 lalu B353 sudah dipakai halaman Pembayaran per Metode
(OM2a), dan baris itu tertinggal berstatus menunggu endpoint.

### PW28: suite e2e penuh penutup PW27

Selesai 28 November 2026 atas izin pemilik proyek, pada web `fd7a60d`
dan backend `c4aae0d`, dengan charger tersambung dan layanan uji lengkap:
e2e 838 lolos dan 3 gagal dari 841 dalam 73,9 menit, tanpa dilewati,
termasuk spec ber-OTP; vitest 1359 lolos dari 159 berkas. Ketiganya pola
RG4a yang dilewatkan pemindaian PW27, karena pemindaian itu hanya
mengenali nama helper tertentu, bukan pembungkus `const` panah di
`terkunci-uji.ts`. Pemindaian ulang (19 helper ganti pengguna) menemukan
lima titik di empat spec, kini memakai `masukUlang` (`388938d`), dan
tidak ada titik tersisa. Akibat ikutan di `kelola-metode-pembayaran`
(fixture tertinggal bernama "… Ubah", strict mode dan 409 di run
berikutnya) ditangani `pastikanFixture` yang mengganti nama sisa itu.
Sesudahnya berkas itu 10 lolos dari 10, dan keempat skenario yang
disentuh 12 lolos dari 12 dengan `--repeat-each 3`. Harapan spec dan kode
aplikasi tidak berubah.

### PW29: kartu Laporan Tutup Kasir kembali berpadding

Selesai 28 November 2026 (`a3993f3`), dilaporkan pemilik proyek lewat
tangkapan layar: di 640 px ke atas isi kartu Laporan Tutup Kasir menempel
ke tepinya. Layout Keuangan menetralkan padding anak langsung wadah
kontennya (TH1a), dan halaman PW10 merender kartunya langsung tanpa
pembungkus SP1a. Kartu kini dibungkus pembungkus SP1a seperti halaman
Keuangan lain. Pemeriksaan browser atas 34 rute statis ketiga layout
modul menemukan hanya rute ini yang terdampak. Skenario daftar
`keuangan/laporan-tutup-kasir` memeriksa padding kartu 24px (gagal pada
kode lama), dan berkas itu bersama `akses/syarat-rute` lolos 7 dari 7.

### PW30: langkah sesudah tarik backend `7ca1e9c`

Selesai 29 November 2026 (`60f4d0b`), dokumen saja. Backend `ridho`
maju delapan commit di atas `c4aae0d` ke `7ca1e9c` (AR56 sampai AR59);
`nizar` dan `yoga` tidak punya commit di luarnya. Hanya
`config/firebase.js` (B387) yang berubah di kode sumber, sehingga tidak
ada pekerjaan web; B387 masuk tabel di bawah, dan backend menyala dengan
dependensi R30 (login 200). PW31 ditambah untuk suite penuh.
Rincian di `referensi/keputusan-penyesuaian-backend.md`
(`7ca1e9c`).

### PW31: suite e2e penuh terhadap backend `d4b8967`

Selesai 30 November 2026 (`4f9fbbd`), dokumen saja. Suite penuh web
`54fa5ba` terhadap backend `ridho` lokal `d4b8967`: e2e 841 lolos dari
841 dalam 57,3 menit, tanpa gagal, flaky, maupun dilewati, dan vitest
1359 lolos dari 159 berkas. Kenaikan dependensi runtime (R30),
keep-alive server (AR60), dan masa tenggang admin null (AR63) terbukti
tanpa perubahan kode atau harapan spec. Baseline di `inti/pengujian.md`.

### PW32: langkah sesudah tarik backend `d4b8967`

Selesai 30 November 2026 (`7fb0371`). Backend `ridho` maju 18 commit
dari `7ca1e9c` ke `d4b8967` (AR32 dan AR59 sampai AR64); migrasi
`tenggangAdmin.js` diterapkan ke basis data lokal (1 admin). B388 lewat
README deploy web (`4ec5ffb`), B389 tanpa pekerjaan web (tabel di bawah),
dan B390 lewat tautan akun laman berupa `<a>` (LU7a, `modul/ui-ux.md`),
dengan image `7fb0371` di produksi. Rincian di
`referensi/keputusan-penyesuaian-backend.md` (`d4b8967`).

### PW33: status butir lama temuan dan dokumen tertinggal

Selesai 1 Desember 2026 (`d22f96c`), dokumen saja, dari pemeriksaan
`/sisa-frontend-web` hari yang sama. Sebelas butir `kontrak/temuan.md`
yang statusnya masih "Dilaporkan" dicocokkan dengan kode backend
`ridho` `d4b8967`: 67 dan 73 tertutup di AR5 (`54c6c0b`, `93a59d6`), 92
lewat B41, 96 di `yoga` `8e9ed38`, 99, 101, dan 103 lewat B156 sampai
B158, 102 lewat B157 dan B203, 111 lewat B150, 27 `Selesai` di AR30,
dan 21 tertutup sebagai kontrak tertulis backend. Empat aturan
`kontrak/payload.md` dikoreksi (pajak, PIN lama, izin tenant, nama
toko). Baris Utang AR19 di `status/ridho.md` backend yang masih menyebut
penyambungan jam operasional pekerjaan web dicatat di
`referensi/laporan-untuk-backend.md`. Juga dibetulkan: kalimat AR59 di
`inti/status.md`, jumlah berkas `tests/`, pembuka antrean ini, dan
tanggal tabel prioritas laporan. Butir 48 (multi-outlet) dan 31 (tim
aplikasi) tetap terbuka.

### PW34: status butir lama temuan gelombang kedua dan butir 198

Selesai 1 Desember 2026 (`e573713`), dokumen saja. Pemindaian seluruh
tabel `kontrak/temuan.md` menemukan tujuh butir yang statusnya belum
dinilai ulang, dicocokkan dengan kode backend `ridho` `d4b8967`: 5 dan 6
`Selesai` dengan sisa disengaja (AR44), 45 tertutup sebagai keputusan
gateway, 97 lewat B143, dan 98 lewat B151. Butir 74 sebagian tertutup
oleh P77 (B317); sisanya tidak dipakai web. Butir 42 tertutup untuk
penjualan dan pembayaran, dan sisanya di `absensiRoute.js` dan
`izinCutiRoute.js` menjadi butir 198, dilaporkan lengkap di
`referensi/laporan-untuk-backend.md` (prioritas rendah, web tidak
terdampak), bersama baris Utang backend role `permissions` null yang
sudah dijalankan di AR32.

### Uji produksi 30 November 2026: sumber PW35 sampai PW41

Nizar menguji web produksi (`tachyonpos.com`, akun toko uji) 30 November
2026 malam atas permintaan pemilik proyek. Alur penjualan lengkap (buat,
finalisasi, bayar sebagian Rp10.000 tunai, batalkan pembayaran, VOID)
benar, pajak pas, bayar lebih dari tagihan ditolak, saldo laci, buku
mutasi, arus kas, dan omzet konsisten, seluruh menu tanpa galat konsol,
dan tampilan 375 px tidak meluber. Data ujinya (penjualan
`INV/TKA/20261130/214324999-200` berketerangan "UJI Claude" dan satu
pembayaran Rp10.000) sudah di-VOID. POS aplikasi, booking, dan gudang
belum teruji (aplikasi belum rilis, setup toko uji belum selesai).
Ketujuh temuannya dicocokkan dengan kode web `c001550` dan backend
`d4b8967` pada 1 Desember 2026, seluruhnya valid; butir 1 dikonfirmasi
pemilik proyek, beserta favicon yang juga belum diganti. Belum ada yang
dikerjakan.

### PW35: judul tab dan favicon aplikasi

Selesai 1 Desember 2026 (`1c13233`, keputusan JT1a sampai JT3a di
`modul/ui-ux.md`): seluruh aplikasi bertab "Tachyon POS" dengan template
untuk judul per halaman kelak, favicon, ikon SVG, dan ikon Apple dari
TandaTachyon, dan `<html lang="id">`. Judul 404 yang sempat ganda karena
template diperbaiki dengan `title.absolute`; dibuktikan spec baru
`tampilan/judul-ikon`.

### PW36: teks Buat Penjualan dan finalisasi

Selesai 1 Desember 2026 (`7e08435`, keputusan FS1a sampai FS3a di
`modul/penjualan.md`): dialog Buat Penjualan menyebut Draft beserta
syarat finalisasi, toast finalisasi dibaca dari `rincianStok` respons PUT
(`kalimatFinalisasi`), dan dialog Finalisasi Invoice menyebut produk Stok
Tak Terbatas tidak dipotong; dibuktikan spec `penjualan/stok-keluar`,
termasuk skenario baru produk Stok Tak Terbatas.

### PW37: kueri tidak mengulang galat 4xx

Selesai 1 Desember 2026 (`869ae20`, keputusan rancangan butir 40):
`ulangKecuali4xx` (`lib/api/ulang.ts`) dipakai `QueryClient` (batas 1) dan
15 hook detail di 14 modul (batas 3), sehingga 4xx tidak diulang dan
jaringan serta 5xx tetap diulang dengan jumlah lama. Dibuktikan spec baru
`galat/ulang-kueri` (403 satu permintaan, 500 dua dan empat), yang gagal
terhadap kode lama. Halaman yang seharusnya menahan pengguna sebelum
setup selesai tetap di luar paket ini.

### PW38: uang diterima dan kembalian di Terima Pembayaran

Selesai 1 Desember 2026 (`cbfbbd2`, keputusan UT1a sampai UT4a di
`modul/penjualan.md`): isian Uang Diterima opsional untuk metode tunai,
label isian nominal menjadi Jumlah Bayar, kembalian di simulasi dan
dialog konfirmasi, dan uang diterima beserta kembalian di riwayat
pembayaran; dibuktikan spec `penjualan/buat-penjualan` sampai saldo akun
kas.

### PW39: klik baris daftar membuka detail

Selesai 1 Desember 2026 (`0add122`, keputusan TD1a sampai TD3a di
`modul/ui-ux.md`): nomor dokumen menjadi tautan ke detail di lima daftar
berdetail (penjualan, pengajuan stok, surat jalan, stock opname, stock
adjustment) di ruang outlet dan gudang, juga di kartu HP, serta di kartu
Terima Barang; menu Aksi tetap. Dibuktikan spec baru
`tampilan/tautan-nomor-daftar`, yang gagal terhadap kode lama.

### PW40: label pembaca layar

Selesai 1 Desember 2026 (`0f474d6`, keputusan NA1a sampai NA6a di
`modul/ui-ux.md`, keputusan rancangan butir 41): cakupan diukur lewat
audit axe-core di 94 halaman ditambah grep kode, lalu seluruh temuan
dibereskan dalam satu paket. Tombol Aksi dan hapus baris bernama per
baris, label terlihat tersambung ke Select dan isian, combobox popover
dan baris resep lewat `aria-labelledby`, kotak cari Command dan pemilih
bulan serta tahun kalender ber-`aria-label`, Hak Akses Platform menjadi
grup radio yang terjangkau keyboard, dan empat label kelompok menjadi
`role="group"` dengan `aria-pressed` pada tombol durasi. Dibuktikan spec
baru `tampilan/label-pembaca-layar` (axe-core sebagai devDependency), yang
gagal terhadap kode lama.

### PW41: suite e2e penuh penutup PW35 sampai PW40 dan PW42

Selesai 2 Desember 2026 atas izin pemilik proyek (`067d058`, dokumen
saja), pada web `6ea796e` dan backend `d4b8967`, dengan charger
tersambung dan layanan uji lengkap: e2e 878 lolos dan 2 dilewati dari
880 dalam 60,7 menit, tanpa gagal maupun flaky, termasuk spec ber-OTP;
vitest 1379 lolos dari 161 berkas. Kedua yang dilewati bersyarat data;
satu di antaranya tidak teridentifikasi karena suite memakai reporter
`line` saja, dan perintah `line,json` kini disebut di `inti/pengujian.md`.
Harapan spec dan kode aplikasi tidak berubah; baseline baru di
`inti/pengujian.md`.

### PW42: pil periode daftar penjualan pada tanggal 1

Selesai 1 Desember 2026 (`270a654`). Pada tanggal 1 Bulan ini sama
dengan Hari ini dan pada tanggal 7 sama dengan 7 hari; dulu tombol dan
pil menyebut kecocokan pertama. Keputusan FL21a (`modul/ui-ux.md`):
periode cepat yang diklik disimpan bersama rentangnya di kedua belas
halaman berpanel periode, termasuk bawaannya, dan tidak dikirim ke
backend. Penunggu animasi spec `keuangan/tanggal-filter` yang flaky juga
terhadap kode lama diperbaiki. Vitest 1379 lolos dari 161 berkas; e2e
14 berkas terdampak 126 lolos, 1 dilewati bersyarat data, 1 gagal
(`tanggal-filter`, sesudah perbaikan 5 kali berturut-turut lolos); tiga
skenario pemicu gagal terhadap kode lama dan lolos sekarang.

### PW43: halaman operasional saat setup toko belum selesai

Selesai 2 Desember 2026 (`578ead3`, keputusan PH1a sampai PH3a di
`modul/setup-akun.md`, keputusan rancangan butir 42): gerbang rute
menahan peta reservasi, Buat Reservasi, Pengajuan, Terima, dan Kirim
Barang outlet, dan ruang gudang sebelum ada permintaan selama setup
fiturnya belum selesai, dengan status setup yang segar sendiri; staf
tanpa izin setup diminta menghubungi pemilik; gudang didaftarkan hanya
lewat wizard (Setup Gudang dibuang, membalik PF5a). Vitest 1387 lolos
dari 162 berkas; spec terdampak 127 lolos dan 1 gagal dari 128, yaitu
penunggu timeline reservasi yang menangkap permintaan lonceng, diperbaiki
lalu lolos bersama spec tambahan dan `--repeat-each 2`.

### PW44: suite e2e penuh penutup PW43

Selesai 2 Desember 2026 (`8d07d5f`): suite penuh terhadap web `98cf0da`
terputus di skenario ke-865 dari 874 karena memori sistem nyaris habis;
1 gagal (spec PU2a `auth/sidebar-pengguna` login ulang saat sesi masih
hidup, balapan spec, bukan kode PW43), diperbaiki dan lolos 8 dari 8
ulangan; 10 skenario sisanya dijalankan terpisah dan lolos (Baseline
`inti/pengujian.md`). Baseline utuh terakhir tetap PW41.

### PW45: dokumen status sinkron sesudah PW44

Selesai 2 Desember 2026 (`4b27b2a`, dokumen saja): ringkasan antrean butir 1
dan 3 serta ringkasan vitest (1387 dari 162 berkas) di `inti/status.md`
sinkron sesudah PW44; PW46 dan PW47 masuk antrean sebagai Menunggu izin.

### PW46: suite e2e penuh utuh sesudah PW43

Selesai 2 Desember 2026 (`51859ee`, atas izin pemilik proyek): suite
penuh utuh terhadap web `9db9796` (memuat PW43, PW48, dan PW49) dan
backend `d4b8967`, 877 lolos, 2 dilewati bersyarat data, dan 1 gagal dari
880 dalam 61,2 menit dengan laporan JSON, menjadi baseline utuh baru
(Baseline `inti/pengujian.md`). Yang gagal `admin/kelola-akun` habis
waktu di langkah BT2a, tidak tereproduksi dalam 21 ulangan, dan dicatat
sebagai kejadian sesekali; tidak ada perubahan kode atau harapan spec.
Charger disambungkan lebih dulu atas pilihan pemilik proyek.

### PW47: kirim PW35 sampai PW43 ke produksi

Selesai 2 Desember 2026 (`4b1ec0f`), atas izin pemilik proyek sebelum PW46:
image `pos-frontend:25069f8` dibangun di laptop, dikirim lewat
`deploy/kirimFrontend.sh` repo backend (tidak diubah), dan container
frontend dinyalakan ulang; backend produksi tetap `d4b8967`. Keempat URL
verifikasi `deploy/README.md` sesuai, judul dan `lang="id"` (PW35) tampil,
dan `/dashboard/gudang/setup` 404 (PW43). Rollback lewat tag
`pos-frontend:sebelum-202612021634` (`7fb0371`).

### PW48: kartu kosong dan memuat `DataTable` selebar wadah di HP

Selesai 2 Desember 2026 (`4f7f508`, temuan pemilik proyek di Kelola
Diskon HP; KP1a `modul/ui-ux.md`): di mode kartu baris pesan kosong dan
"Memuat data..." menjadi blok dan selnya flex dengan teks di tengah,
sehingga kartunya selebar wadah (sebelumnya 190 dari 330 px di 390 px,
karena sel tetap `table-cell` di dalam `tbody` yang sudah blok) di
seluruh 41 pemakai `DataTable`; mode tabel lebar meja tidak berubah.
Vitest 1388 lolos dari 162 berkas; spec baru `tampilan/kartu-pesan-tabel`
3 lolos dari 3 dan 2 gagal terhadap kode lama; spec terdampak 9 berkas
116 lolos dari 116.

### PW49: tombol Akun Kas & Bank meluber di lebar meja

Selesai 2 Desember 2026 (`76af571`, temuan pemilik proyek di produksi):
`w-full` dibuang dari tautan Pindah Dana dan Tambah Akun, karena di dalam
baris `sm:w-auto` setiap tautan menjadi selebar baris sehingga Tambah
Akun keluar dari halaman mulai 640 px (berakhir di 2058 px, isi di
1698 px, pada layar 1900 px). Kini lebarnya mengikuti teks dan rata
kanan sesuai TK2a, dan susunan HP tetap TK4a. Pola itu hanya ada di
halaman ini. `keuangan/tampilan-hp` ditambah tiga skenario lebar meja
(768, 1280, 1900 px), gagal terhadap kode lama; vitest 1388 lolos dari
162 berkas; spec terdampak 44 lolos dari 44.

### PW50: kirim PW48 dan PW49 ke produksi

Selesai 2 Desember 2026, atas izin pemilik proyek: image
`pos-frontend:405efbe` (kode sama dengan `76af571`, yang dibuktikan
baseline utuh PW46) dibangun di laptop, dikirim lewat
`deploy/kirimFrontend.sh` repo backend (tidak diubah), dan container
frontend dinyalakan ulang dalam keadaan sehat; backend produksi tetap
`d4b8967`. Keempat URL verifikasi `deploy/README.md` sesuai, dan CSS
produksi memuat kelas mode kartu baru PW48 (`kartu:justify-center`).
Rollback lewat tag `pos-frontend:sebelum-202612021836` (`25069f8`).

### PW51: `inti/status.md` ringkas kembali

Selesai 2 Desember 2026 (`3424d99`, dokumen saja): `inti/status.md` dari
462 menjadi 276 baris. Ringkasan PW15 sampai PW47 di "Mulai di sini"
serta rantai butir 1 dan 3 Antrean pekerjaan (192 baris) dipindah tanpa
perubahan teks ke `arsip/catatan-putaran.md` (Status yang selesai,
dipindah 2 Desember 2026). Jumlah berkas `tests/` menjadi 319, perintah
cek backend ikut memeriksa `main`, dan judul kolom metrik menjadi
`6ea796e`.

### PW52: `inti/backend.md` ringkas kembali

Selesai 2 Desember 2026 (`d38d6eb`, dokumen saja): `inti/backend.md` dari
422 menjadi 277 baris. Kronologi tarik backend 8 Oktober sampai
30 November 2026 (160 baris) dipindah tanpa perubahan teks ke
`arsip/catatan-putaran.md`, dua aturannya yang masih berlaku tetap di
inti, dan `main` sebagai cabang rilis (backend AR64) dicatat.
`inti/keputusan-rancangan.md` tetap utuh; atas pilihan pemilik proyek
("Utuh, catat pengecualian"), README mencatat berkas itu boleh melewati
batas sekitar 400 baris.

### PW53: langkah sesudah tarik backend `4b9e5f4`

Selesai 3 Desember 2026 (`8cee9b6`). Backend `ridho` dan `main` maju
15 commit dari `d4b8967` ke `4b9e5f4` (AR65 sampai AR73); `nizar` dan
`yoga` tidak punya commit di luarnya, dan tidak ada seed, migrasi, atau
index baru. B393 lewat batas 50 karakter nama kategori beban
(`skemaKategoriBeban`, `modul/keuangan.md`), sedangkan B391, B392, dan
B394 tanpa pekerjaan web (tabel di bawah). Butir 198 dan sisa butir 74
ditutup `Selesai` dari kode backend, dan bagian butir 198 dipindah ke
`arsip/laporan-backend.md`. Vitest 1389 lolos dari 162 berkas; spec
`pengaturan/kategori-beban` 4 lolos dari 4, dan skenario barunya gagal
terhadap kode lama. Rincian di
`referensi/keputusan-penyesuaian-backend.md` (`4b9e5f4`).

### PW54: suite e2e penuh terhadap backend `4b9e5f4`

Selesai 3 Desember 2026 (`8a04bc6`, dokumen saja), atas izin pemilik
proyek. Suite penuh web `9b26a9e` terhadap backend lokal `4b9e5f4`:
e2e 879 lolos dan 2 dilewati bersyarat data dari 881 dalam 59,0 menit,
tanpa gagal maupun flaky, termasuk spec ber-OTP; vitest 1391 lolos dari
162 berkas. Batas kategori beban (PW53), tautan WhatsApp admin (PW56),
mapper jurnal stok (B392), dan galat 400 absensi serta izin cuti (B391)
terbukti tanpa perubahan kode atau harapan spec. Baseline utuh baru di
`inti/pengujian.md`.

### PW55: kirim PW53 dan PW56 ke produksi

Selesai 3 Desember 2026, atas izin pemilik proyek: image
`pos-frontend:3d06c8f` (kode sama dengan `dec65e5`, yang dibuktikan
suite penuh PW54) dibangun di laptop, dikirim lewat
`deploy/kirimFrontend.sh` repo backend (tidak diubah), dan container
frontend dinyalakan ulang dalam keadaan sehat. Keempat URL verifikasi
`deploy/README.md` sesuai, dan bundel produksi memuat "Nama kategori
maksimal 50 karakter." serta tautan wa.me admin. Rollback lewat tag
`pos-frontend:sebelum-202612031144` (`405efbe`). Koreksi atas rincian
sebelumnya: backend di VPS masih `d4b8967`, bukan `4b9e5f4`; `main`
sudah `4b9e5f4` tetapi belum dirilis ke VPS, sehingga B391 sampai B394
belum berlaku di produksi. Web `3d06c8f` cocok dengan keduanya: batas 50
hanya lebih ketat, dan normalisasi `_id` tetap menangani jurnal stok
tanpa mapper.

### PW56: nomor WhatsApp admin halaman Langganan

Selesai 3 Desember 2026 (`dec65e5`). Pemilik proyek memberikan nomor
WhatsApp admin, sehingga penundaan LG1a berakhir: `NOMOR_WA_ADMIN` di
`features/langganan/data.ts` terisi, dan tombol Hubungi admin membuka
chat wa.me di tab baru. Nomornya sengaja tidak ditulis di dokumentasi
mana pun (pemilik proyek). `tautanWhatsapp` mengganti awalan 0 menjadi
62, sehingga nomor bertulis 0, 62, atau +62 mengarah ke chat yang sama
(`modul/setup-akun.md`). Vitest 1391 lolos dari 162 berkas; spec
`pengaturan/langganan` 6 lolos dari 6, dan skenario tautannya gagal
terhadap kode lama.

### PW57: langkah sesudah tarik backend `ad0379a`

Selesai 5 Desember 2026 (`005b06e`). Backend `ridho` dan `main` maju
16 commit dari `4b9e5f4` ke `ad0379a` (AR74 sampai AR94); `nizar` dan
`yoga` tidak punya commit di luarnya, dan tidak ada seed, migrasi, model,
atau index baru. B395 dan B396 tanpa pekerjaan web (tabel di bawah);
AR76 hanya refactor jadwal shift tanpa perubahan API. Backend kini
menulis catatan khusus web di `docs/klien/web.md` (AR86): W1 dan W2
dicatat di dokumen, W3 dan W4 (komentar basi detail stock adjustment
dan spec hapus tarif) dibetulkan di `005b06e`. Backend produksi
`d96b005` sesuai W1, dicek dari VPS lewat SSH yang dijalankan pemilik
proyek (SSH dari sesi Claude Code ditolak izin). Vitest 1391 lolos dari
162 berkas; e2e tidak dijalankan karena kode hanya berubah komentar. Rincian di
`referensi/keputusan-penyesuaian-backend.md` (`ad0379a`).

### PW58: suite e2e penuh terhadap backend `ad0379a`

Selesai 5 Desember 2026 (`8674c30`, dokumen saja), atas izin pemilik
proyek. Suite penuh web `dcd8cf6` (kode sama dengan `005b06e`) terhadap
backend lokal `ad0379a`: e2e 879 lolos dan 2 dilewati bersyarat data dari
881 dalam 60,2 menit, tanpa gagal maupun flaky, termasuk spec ber-OTP;
vitest 1391 lolos dari 162 berkas. Kode 409 `SESI_KASIR_DITUTUP` (B396)
dan refactor `jadwalShiftService` (AR76) tidak mengubah hasil, tanpa
perubahan kode atau harapan spec. Baseline utuh baru di
`inti/pengujian.md`.

### PW59: dua kalimat basi sesudah PW58

Selesai 5 Desember 2026 (`d2b85b4`, dokumen saja), dari laporan sisa
sesudah PW58. Utang terbuka `modul/penjualan.md` tidak lagi menyebut
filter `?locationID=` belum dapat dipakai: butir 144 tertutup lewat B89
Nizar, dan daftar memakainya sejak `20c026b` (RG4a). Daftar keputusan
K5b dan K11b dibiarkan sebagai riwayat. Ringkasan PW57 di
`inti/status.md` tidak lagi menyebut PW58 menyusul.

### PW60: langkah sesudah tarik backend `ec32023`

Selesai 5 Desember 2026 (`9a45e39`), lewat dialog keputusan. Backend
B397 (AR96, P91): `/location/current` cukup login, menutup
`kontrak/temuan.md` butir 48. Keputusan pemilik proyek:

- Penjualan: K11b dibuang; daftar, buat, dan detail membaca outlet tenant
  lewat `/location/current` bagi setiap pengguna, dan daftar terkunci ke
  outlet bagi pengguna tanpa mode lintas (`modul/penjualan.md`).
- Cakupan outlet: mode lintas hanya bagi pemegang `akses-lintas-outlet`
  dan `read-location`; `GET /location` hanya diminta dalam mode itu.
- Lonceng outlet tanpa `read-location` (LN24a).
- Rute Stok, Bahan Baku, Stock Opname, Buat Stock Opname, Stock
  Adjustment, dan Jurnal Stok outlet tanpa `read-location` (TR4a).
- Template Kasir dan Staff mengelola stok outlet (TR2a), dengan
  peringatan lokasi kerja di dialog pengguna (TR3a); tombol aksi stok
  dan bahan mengikuti izin endpoint-nya (TR5a).
- Guest tidak lagi terpental ke Profil: layout ruang outlet tidak
  menuntut `read-dashboard-outlet`, laman Dashboard outlet menuntutnya,
  dan `/dashboard` mengarah ke laman outlet pertama yang boleh dibuka
  (GR10a, `modul/akses.md`). Ditemukan pemilik proyek saat login manual;
  layar yang dilihat Guest sebelum perbaikan direplikasi di kanvas.
- Promo & Diskon hanya bagi pengelola diskon (PD10a).
- Dua butir backend baru: 199 (stok minimum dan data induk bahan tanpa
  pelaku) dan 200 (tidak ada izin baca diskon),
  `referensi/laporan-untuk-backend.md`.

Spec terdampak dijalankan per berkas; harapan yang berubah karena
keputusan dan buktinya tercatat di pesan commit. Spec baru
`akses/template-bawaan` membuktikan Guest dan Kasir dengan izin persis
template.

### PW61: peta uji per peran template bawaan

Selesai 5 Desember 2026, dokumen saja. Atas arahan pemilik proyek, PW61
hanya memetakan dan belum menguji: `referensi/peta-uji-peran.md`
mencatat, untuk setiap template bawaan, rute yang diuji terbuka dan
ditolak (dihitung dari `IZIN_HALAMAN` dan `bolehBukaRute`), skenario
umum setiap rute, dan skenario khusus per rute sesuai izin template.
Rute terbuka: Guest 16, Staff 22, Kasir 26, Supervisor 55 (sesudah
PW65), Manajer 96, General Manajer 99, dari 106 rute.

### PW64: kelompok pengujian per peran menurut peta PW61

Selesai 6 Desember 2026 (`2d978d9` perbaikan, `37172fd` kelompok uji).
Dialog keputusan: cakupan matriks seluruh rute ditambah sidebar,
lonceng, tujuan login, dan satu CRUD wakil per modul; folder
`tests/peran` dengan `npm run test:e2e:peran`; enam pengguna uji "E2E
Peran <Template>" berizin persis template (Guest, Staff, Kasir berlokasi
kerja Outlet); temuan awal diperbaiki dulu. Diperbaiki: menu gudang di
laman gudang yang ditolak, `read-location` di rute jadwal outlet,
`/akunkas` di Pindah Dana tanpa `read-akunkas`, Arus Kas bagi staf
berlokasi kerja (LR7a), dan h1 tersembunyi Dashboard outlet
(`gerbang-baca-saja` kembali lolos). Butir backend baru 201. Run akhir:
17 lolos dalam 14,4 menit, 696 pemeriksaan cocok
(`inti/pengujian.md`); hasil, foto, dan tata cara uji manual dikemas
untuk pemilik proyek di luar repo. Skenario khusus per rute: PW66
sampai PW71.

### PW65: template Supervisor membuka Jadwal

Selesai 5 Desember 2026, sebelum PW64 atas permintaan pemilik proyek.
Peta PW61 menunjukkan jadwal ditolak bagi Supervisor karena template
tidak memegang `read-pengguna`, yang dituntut backend untuk daftar staf
kalender. Template ditambah `read-pengguna` saja (`modul/akses.md`
TR6a); jadwal outlet dan gudang terbuka, laman Pengguna tetap ditolak.
Spec `akses/template-role` membuktikannya.

### PW66 sampai PW77: uji per peran menyeluruh

Pemilik proyek, 6 Desember 2026: "yang penting kita harus uji semuanya;
butirnya boleh dipisah, asal dipetakan dan dicatat". PW64 baru membuktikan
matriks seluruh rute, sidebar, lonceng, tujuan login, dan satu CRUD wakil
per modul. Paket di bawah menutup sisanya; setiap rute `IZIN_HALAMAN`
(106) masuk tepat satu paket modul, daftarnya di
`referensi/peta-uji-peran.md` (Pemetaan rute ke paket).

Definisi selesai setiap paket modul (PW66 sampai PW71 dan PW74), untuk
setiap rute paket itu dan setiap template bawaan:

- Skenario khusus rute itu di peta PW61, ditambah perubahan PW72.
- CRUD lengkap yang dijanjikan template: buat, lihat daftar dan detail,
  ubah, hapus, dan aksi status (finalisasi, bayar, void, setujui, tolak,
  batal, nonaktifkan, unduh) sampai backend menjawab sukses dan datanya
  berubah; aksi yang tidak dijanjikan tidak tampil, dan bila dipaksa
  lewat alamat tidak terbuka.
- Tombol, kartu, tab, kolom, dan menu titik tiga sesuai izin, di 1280 dan
  390 px.
- Data `E2E Peran` dibersihkan Owner; temuan backend ke
  `referensi/laporan-untuk-backend.md`.
- Test ditambahkan di kelompok `tests/peran`, dibuktikan per berkas,
  lalu `npm run test:e2e:peran` utuh; hasil dan foto dikemas ulang untuk
  pemilik proyek seperti PW64.

Pembagian:

- PW73 (selesai 6 Desember 2026, `f239e70`, lewat dialog keputusan):
  pemindai tombol aksi untuk keenam template dan Owner, harapannya dari
  izin route backend `ec32023`. Pemindai menemukan Tambah, Edit, dan
  Hapus Produk dan Kategori bagi Staff, Kasir, dan Supervisor, Tambah
  Posisi, Edit, dan Hapus bagi Manajer, dan Buat Reservasi Baru di master
  reservasi bagi Staff dan Supervisor; keempatnya diperbaiki. Kelompok per
  peran utuh 24 lolos, 1529 pemeriksaan cocok. Aturan yang tidak teramati
  karena data dibawa ke PW67 (mesin kasir) dan PW71 (Non-Aktifkan shift
  outlet); rinciannya di `referensi/peta-uji-peran.md` (Tombol aksi per
  rute).
- PW66 (selesai 6 Desember 2026, `53219f4`, lewat dialog keputusan):
  penjualan (daftar, buat, detail, pembayaran), pelanggan, dan
  membership (6 rute), `tests/peran/penjualan.spec.ts`. Ditemukan:
  penjualan Kasir di web berhenti di Draft karena template tidak memegang
  `update-penjualan`; template Kasir kini memegangnya (TR7a,
  `modul/akses.md`). Rincian booking di detail penjualan tetap bagi
  setiap pembaca penjualan. Peta dikoreksi (tambah pelanggan dari form
  buat penjualan tidak pernah ada, GM Semua Outlet). Kelompok per peran
  utuh 30 lolos, 1810 pemeriksaan cocok; rinciannya di
  `referensi/peta-uji-peran.md` (Skenario PW66).
- PW67 (selesai 6 Desember 2026, `2064666`, lewat dialog keputusan):
  pengeluaran, akun kas, Pindah Dana, mutasi kas, laporan, Mesin Kasir,
  Laporan Tutup Kasir, Belanja Stok, pajak, metode pembayaran, dan
  kategori beban (20 rute), `tests/peran/keuangan.spec.ts`. Ditemukan:
  izin sesi kasir tidak dipegang template mana pun, sehingga Mesin Kasir
  dan Laporan Tutup Kasir tertutup bagi semua dan penjualan Kasir di
  aplikasi tidak masuk laporan tutup kasir; kini Kasir memegang
  `buka-tutup-kasir`, Supervisor ke atas `read-sesi-kasir`, Manajer dan
  GM juga `kelola-perangkat-kasir` (TR8a, `modul/akses.md`). Tautan
  Kembali ke Daftar Akun Kas di Pindah Dana kini hanya bagi yang dapat
  membukanya. Keempat aturan mesin kasir bawaan PW73 diamati. Butir
  backend baru 202 (container produksi tanpa batas memori). Kelompok per
  peran utuh 36 lolos, 2068 pemeriksaan cocok; rinciannya di
  `referensi/peta-uji-peran.md` (Skenario PW67).
- PW68 (selesai 7 Desember 2026, `ce0f402`, lewat dialog keputusan):
  produk, kategori, bahan baku, stok, jurnal stok, stock opname, dan
  stock adjustment outlet (14 rute), `tests/peran/inventaris.spec.ts`.
  Ditemukan: Staff dan Kasir (lokasi kerja Outlet) yang membuka rincian
  stock opname atau stock adjustment gudang lewat alamat melihat "Gagal
  memuat ... Coba muat ulang halaman" atas tolakan 403 backend; kini
  "Dokumen ini di luar lokasi kerja Anda." di ruang outlet dan gudang
  (LK4a, `modul/inventaris.md`). Guest ikut diuji: keempat belas rute
  ditolak tanpa permintaan data. Kelompok per peran utuh 42 lolos,
  2336 pemeriksaan cocok; rinciannya di `referensi/peta-uji-peran.md`
  (Skenario PW68).
- PW74 selesai (`4530a9f`, 9 Desember 2026): `tests/peran/stok-outlet.spec.ts`,
  12 rute. Supervisor ke atas membuat, merevisi, dan mengajukan
  pengembalian lewat UI; Manajer dan GM membuat, merevisi, dan mengirim
  surat jalannya sesudah Owner menyetujui, mengonfirmasi penerimaan, dan
  mencatat, mengubah, serta menghapus pembelian Rp1; GM membatalkan
  surat jalan PENDING. Rincian pengajuan outlet tanpa Setujui dan Tolak
  (koreksi peta PW61). Tanpa temuan aplikasi. Per berkas 6 lolos (118
  pemeriksaan); kelompok utuh 66 lolos dalam 60,8 menit, 3199
  pemeriksaan cocok.
- PW69 (selesai 7 Desember 2026, `1bfef85`, lewat dialog keputusan): ruang
  gudang selain jadwal, shift, pola roster, dan pengguna gudang (20
  rute), `tests/peran/gudang.spec.ts`. Ditemukan: Buat Draft Opname
  Gudang tidak memilih gudang tunggal otomatis bagi semua peran (Select
  mengosongkannya; spec lama menutupinya), kini diperbaiki dan spec
  diperketat; Masukkan Master Data kini hanya bagi `create-inventory`.
  Hapus barang gudang tidak dibuat: backend menghapus stok tanpa penjaga
  (butir 203), tombolnya di PW78. Data uji yang menumpuk melewati batas
  ekspor 10000 baris; `unduhBulan` menerima tolakan itu bila pesannya
  tampil, dan opname uji CANCELLED Desember dihapus dari Mongo lokal.
  Kelompok per peran utuh 47 lolos, 1 gagal sekali (Kasir PW68, lolos
  dua kali per berkas), 2549 pemeriksaan cocok; rinciannya di
  `referensi/peta-uji-peran.md` (Skenario PW69).
- PW70 selesai (`a8bc0a4`, 7 Desember 2026): reservasi, master
  reservasi, promo dan diskon, indeks Pengaturan, Profil Toko,
  Langganan, dan Akun toko (16 rute), `tests/peran/reservasi.spec.ts`.
  Kasir, Manajer, dan GM membuat reservasi lewat UI dan menandainya
  selesai sesudah Owner membayar Rp1; master rantai penuh dibuat dan
  diubah lewat form, GM menghapusnya lewat menu baris; Manajer dan GM
  menambah, mengubah, mengaktifkan, dan menonaktifkan diskon; GM mengubah
  catatan kaki struk, jam buka, dan logo, Manajer dan GM radius absen
  outlet, lalu semuanya dipulihkan. Tidak ada temuan di kode aplikasi.
  Per berkas 6 lolos, 223 pemeriksaan cocok; rinciannya di
  `referensi/peta-uji-peran.md` (Skenario PW70).
- PW79 selesai (`eded55c`, 8 Desember 2026): kegagalan Kasir PW68 di
  kelompok per peran utuh (cari stok sesudah Unduh tanpa permintaan)
  tidak terulang di dua run kelompok utuh dengan trace maupun dua run
  sebagian; penyebab pastinya belum terbukti. Diperkuat: konfigurasi
  kelompok menyimpan trace saat gagal, `unduhBulan` menunggu dialog
  tertutup sesudah berhasil (celah perangkap fokus Radix selama animasi
  tutup), dan `cariDi` menyebut isi kotak, dialog terbuka, dan GET yang
  terkirim bila gagal. Kelompok utuh 54 lolos dalam 59,2 menit.
- PW71 selesai (`90c66fd`): `tests/peran/sdm.spec.ts`, 18 rute ditambah
  Ganti pengguna; Manajer dan GM mengerjakan shift, pola roster, sel
  jadwal, dan Generate lewat UI di kedua ruang, GM juga posisi dan
  pengguna; keenam template mengubah dan mengembalikan PIN. Tanpa temuan
  aplikasi. Per berkas 6 lolos (286 pemeriksaan); kelompok utuh 60 lolos
  dalam 70,9 menit.
- PW75 selesai (`7665b3c`, 9 Desember 2026): `tests/peran/lokasi-kerja.spec.ts`,
  12 varian (Guest, Staff, Kasir dengan Gudang dan tanpa lokasi;
  Supervisor, Manajer, GM dengan Outlet dan Gudang): tujuan login,
  matriks, sidebar tiga laman, lonceng, tombol aksi, dan CRUD wakil.
  Lokasi kerja pengguna E2E Peran diubah lewat API Owner lalu
  dipulihkan. Temuan aplikasi diperbaiki: sidebar pengguna berlokasi
  kerja Gudang kini mengikuti lokasi kerja (LK3b), dan dialog pengguna
  memperingatkan lokasi Gudang untuk posisi tanpa ruang gudang (LK3c).
  Kode uji dibetulkan: id Pembelian Stok per tipe lokasi, unduhan Arus
  Kas hanya bagi pengguna tanpa lokasi kerja, peta aksi detail Pembelian
  Stok outlet, dan jangkar penolakan di matriks. Kelompok utuh 111 lolos
  dan 1 flake (dibetulkan, lolos ulang) dalam 118 menit; rekaman varian
  2271 baris cocok. Rinciannya di `referensi/peta-uji-peran.md`
  (Skenario PW75).
- PW76 selesai (`3312679`, 9 Desember 2026): `tests/peran/lintas-peran.spec.ts`,
  satu test per alur dengan pengaju dan penyetuju dari template berbeda:
  permintaan dan pengembalian (Supervisor Outlet mengajukan, Manajer
  Gudang dan GM menyetujui, menolak, membuat, mengirim, dan menerima
  surat jalan, lonceng hasil pengajuan Supervisor); lokasi lain (P66:
  Manajer Gudang tanpa Setujui dan approve 403, GM menyetujui) dan
  pengaju sendiri (P20); opname (Staff dan Supervisor menghitung,
  Manajer menolak dan menyetujui, Staff mengajukan ulang, GM
  menyetujui); izin cuti dan HP baru Kasir lewat API aplikasi dengan
  lonceng Manajer dan GM; rantai mesin kasir (Manajer memasang dan
  menutup dari web, Kasir membuka dan menjual lewat aplikasi, Supervisor
  membaca). Tanpa temuan web; opname yang ditinjau pembuatnya sendiri
  dilaporkan sebagai butir backend 205 dan tidak diuji. Per berkas 6
  lolos dalam 5,7 menit, 91 pemeriksaan cocok. Rinciannya di
  `referensi/peta-uji-peran.md` (Skenario PW76).
- PW77 selesai (`15bc3d4`, 9 Desember 2026): `tests/peran/api.spec.ts`,
  satu test gerbang per template dan satu test jalur aplikasi. Peta izin
  route backend `ec32023` dibangkitkan ke
  `tests/helpers/izin-endpoint-backend.ts`. Tidak dijanjikan: 403
  berpesan tanpa izin; dijanjikan: GET daftar 2xx, id palsu 404 atau
  400, tulis berbadan kosong 400, tanpa data dibuat. Ditambah milik
  sendiri (jadwal shift, absensi, izin cuti) dan ruang gudang bagi
  Guest, Staff, Kasir berlokasi kerja Outlet. Jalur aplikasi: tujuh
  kelompok tulis tanpa tombol web sampai 2xx, lalu dipulihkan Owner
  (33 pemeriksaan cocok). Per berkas 4 lolos dan 3 merah disengaja
  (Supervisor, Manajer, GM: butir backend 207, submit dan reject
  pengajuan stok 409 untuk id tidak ada). Master data tanpa izin baca
  dicatat sebagai butir 206 tanpa harapan; absensi aplikasi sebagai
  butir 208 untuk dokumentasi backend. Rinciannya di
  `referensi/peta-uji-peran.md` (Skenario PW77). Sesudah setiap tarik
  backend: bangkitkan ulang `izin-endpoint-backend.ts` (perintah di
  kepala berkasnya) dan jalankan spec ini.

### PW78: hapus barang gudang yang salah dimasukkan

Dari dialog PW69 (7 Desember 2026): pemilik proyek hanya menerima hapus
barang gudang yang salah dimasukkan, bukan barang yang sudah punya stok
atau riwayat. Menunggu backend menolak `DELETE /inventory/:id` kecuali
stok 0 dan tanpa jurnal maupun dokumen untuk bahan itu di lokasi itu
(`referensi/laporan-untuk-backend.md` butir 203). Sesudahnya: menu baris
Hapus di `G/inventaris` bagi pemegang `delete-inventory`, dengan
konfirmasi dan pesan tolakan backend, aturan di `PETA_AKSI`, dan uji
per peran.

### PW81: absensi di web

Selesai 9 Desember 2026 (`dbea3eb`), lewat dialog keputusan: web belum
menyediakan riwayat (AB7a) maupun koreksi absensi (AB8a), keduanya
dilaporkan ke backend (butir 209 dan 210) dan menjadi PW83. Uji per
peran `tests/peran/absensi.spec.ts` dengan data nyata setiap run (AB9a,
`referensi/peta-uji-peran.md` Skenario PW81): Owner mengabsenkan masuk
dan pulang staf uji outlet dan gudang, dan Supervisor, Manajer, serta
General Manajer (tanpa lokasi kerja, Outlet, Gudang) memeriksa Status
Staf, widget Aktif Bekerja, dan Rekap Absensi. Per berkas dua kali lolos
(2,8 dan 2,2 menit), 123 pemeriksaan cocok. Tanpa temuan web.

### PW83: riwayat dan koreksi absensi di web

Dari dialog PW81 (9 Desember 2026). Menunggu backend menyediakan saring
staf, tanggal, dan lokasi serta pembatasan lokasi kerja di `GET /absensi`
(butir 209), dan alur koreksi sesi tertutup serta absen manual oleh
Manajer dan General Manajer (butir 210). Sesudahnya: dialog rancangan
laman riwayat dan koreksi, lalu uji per peran.

### PW80: PDF arus kas terbaca

Dari temuan pemilik proyek (8 Desember 2026): kolom PDF laman Arus Kas
saling menimpa karena `kePdf` backend membagi lebar halaman rata ke 14
kolom angka (`referensi/laporan-untuk-backend.md` butir 204). Sesudah
backend memperbaikinya: unduh PDF arus kas sebulan berisi angka besar,
periksa berkasnya (teks tiap kolom tidak melewati batas kolom), lalu
tutup butir 204. Bila perlu, tambah pemeriksaan ke spec unduh laporan.

### PW82: dokumen sinkron sesudah PW77

Selesai 9 Desember 2026 (`89cd05f`), dari laporan sisa hari itu,
dokumen saja.
`referensi/utang-pengujian.md`: dua butir Dapat dikerjakan sekarang yang
hanya merujuk paket selesai (PW79, PW66 sampai PW77) dipindah ke arsip,
absensi PW81 masuk Menunggu keputusan, dan butir 203 sampai 207 masuk
Menunggu backend. `inti/pengujian.md`: tiga merah disengaja butir 207 di
kelompok per peran. Rincian PW63: commit kode sesudah suite penuh PW62.
`kontrak/temuan.md` butir 195. Urutan rilis pemilik proyek dicatat.

### PW84: dokumen sinkron sesudah PW81

Selesai 9 Desember 2026 (`9f8a7ae`), dari laporan sisa hari itu, dokumen saja.
Ringkasan PW70, PW71, PW74 sampai PW77, dan PW79 di `inti/status.md`
dipindah ke `arsip/catatan-putaran.md` lewat skrip pemindah (78 baris,
teks tidak diubah), kalimat Keadaan menyebut PW81 (uji saja) dan PW79
(konfigurasi saja), dan PW63 dinamai menurut kode yang akan terkirim
serta menyebut PW81. Backend tidak maju (`ec32023`).

### PW72: akses per peran sesudah tinjauan hasil uji

Selesai 6 Desember 2026 (`4eba5b1`), atas permintaan pemilik proyek saat
meninjau hasil uji per peran PW64, lewat dialog keputusan. GR11a: Guest
hanya membuka Penjualan, Ringkasan Laba/Rugi, dan Profil. GR12a: Kasir
mendapat Dashboard outlet lengkap kecuali status staf, Sesi Booking dan
reservasi (tanpa hapus, karena backend tidak punya), master reservasi
tanpa hapus, dan membership pelanggan; laman Laporan ditolak baginya.
Supervisor ke atas mendapat membership pelanggan penuh. Sekalian
diperbaiki: tombol Buat Penjualan dan aksi master reservasi yang tampil
tanpa izin. Rinciannya di `modul/akses.md`; kelompok per peran 17 lolos,
701 pemeriksaan cocok; hasil dikemas ulang untuk pemilik proyek di luar
repo, menggantikan run pertama.

### PW62: suite e2e penuh sesudah PW60

Selesai 6 Desember 2026 atas izin pemilik proyek: suite penuh utuh
terhadap backend `ec32023` dan web `36f5757` (sesudah PW60, PW64, dan
PW72), 887 lolos dan 2 dilewati bersyarat data dari 889 dalam 82,0
menit, tanpa gagal maupun flaky, termasuk spec ber-OTP. Baseline di
`inti/pengujian.md`; tanpa perubahan kode.

### PW63: kirim kode PW60, PW64, PW66 sampai PW69, PW72, PW73, dan PW75 ke produksi

Atas izin pemilik proyek. Backend produksi sudah `3a307c5` (B397, AR97),
sehingga PW60 dapat dikirim tanpa menunggu backend. Perbaikan kode PW64
(`2d978d9`) dan PW72 (`4eba5b1`) ikut terkirim.

Sejak 6 Desember 2026 `main` juga memuat PW73 (`f239e70`, tombol aksi
Produk, Kategori, Posisi, dan Buat Reservasi Baru mengikuti izin), yang
ikut terkirim bila image dibangun dari `main`. PW73 dibuktikan spec
terdampak (214 lolos) dan kelompok per peran utuh (1529 pemeriksaan
cocok), bukan suite penuh: suite penuh PW62 berjalan pada `36f5757`.
Perlu tidaknya suite penuh ulang sebelum kirim diputuskan pemilik proyek
saat PW63; urutannya sesudah seluruh pekerjaan frontend yang terbuka
(Urutan rilis, di atas). Hal yang sama berlaku untuk PW66 (`53219f4`, template Kasir
memegang `update-penjualan`), dibuktikan kelompok per peran utuh (1810
pemeriksaan cocok) dan `akses/template-role`, serta PW67 (`2064666`,
izin sesi kasir di template, TR8a), dibuktikan kelompok per peran utuh
(2068 pemeriksaan cocok) dan spec terdampak (35 lolos).

Diperiksa PW82 (9 Desember 2026) lewat `git log 36f5757..HEAD` di luar
`docs` dan `tests`: selain PW73, PW66, dan PW67, kode aplikasi juga
diubah PW68 (`ce0f402`, pesan 403 lokasi kerja di rincian opname dan
adjustment, LK4a), PW69 (`1bfef85`, gudang tunggal terpilih otomatis di
buat opname), dan PW75 (`7665b3c`, sidebar mengikuti lokasi kerja dan
peringatan Gudang, LK3b dan LK3c), serta konfigurasi kelompok per peran
oleh PW79 (`eded55c`, `playwright.peran.config.ts`). PW70, PW71, PW74,
PW76, dan PW77 hanya menambah uji. Ketujuh commit itu belum dibuktikan
suite penuh. Diperiksa ulang PW84 (9 Desember 2026): sesudah PW79 tidak
ada lagi commit di luar `docs` dan `tests`; PW81 (`dbea3eb`) hanya
menambah uji. Judul paket ini semula "Kirim PW60, PW64, dan PW72 ke
produksi", dinamai ulang PW84 menurut kode yang akan terkirim.

## Perubahan backend tanpa pekerjaan web

Diperiksa 26 November 2026 terhadap kode web `82b24c1`:

| Label | Isi | Alasan tidak ada pekerjaan web |
|---|---|---|
| B372 | `GET /sesikasir/akun-tujuan` | Hanya untuk aplikasi saat buka kasir; web tidak membuka kasir |
| B373 | `sesiKasirID` di penjualan dan 409 sesi ditutup | Web selalu `null` dan tidak punya sesi kasir; tidak ditampilkan |
| B374 | `sesiKasirID` di pembayaran non-tunai | Sama; dampaknya pada ringkasan sesi dibahas di PW09 |
| B383 | `assetID` ditolak di `POST /produkpajak` | Web tidak pernah mengirimnya (PW05 hanya membuktikan) |

Setiap label B369 sampai B384 lainnya masuk tepat satu paket di atas:
B369, B370, B377 (PW02); B378 (PW03); B379 (PW04); B384 (PW05); B382
(PW06); B380 (PW07); B381 (PW08); B371, B376 (PW09); B375 (PW10 sampai
PW13).

Diperiksa 28 November 2026 terhadap kode web `ffd3e38`: B385 (PW24) dan
B386 (PW15) sama-sama punya pekerjaan web, sehingga tidak ada label
`c4aae0d` yang masuk tabel di atas.

Diperiksa 29 November 2026 terhadap kode web `cc34fcb` (PW30):

| Label | Isi | Alasan tidak ada pekerjaan web |
|---|---|---|
| B387 | Push notification "perangkat baru minta akses" terkirim lagi lewat API modular firebase-admin 14 | Hanya untuk perangkat aplikasi; web cukup menampilkan perangkat menunggu izin di lonceng tanpa push (PW08, LN23a: disetujui lewat aplikasi), dan bentuk API tidak berubah |

Diperiksa 30 November 2026 terhadap kode web `4ec5ffb` (PW32):

| Label | Isi | Alasan tidak ada pekerjaan web |
|---|---|---|
| B389 | `masaTenggangHari` null untuk akun admin di respons admin | `halaman-detail-akun.tsx` sudah menampilkan `-` untuk null; akun client tidak berubah |

B388 (README deploy, `4ec5ffb`) dan B390 (LU7a, `7fb0371`) punya pekerjaan
web di PW32.

Diperiksa 3 Desember 2026 terhadap kode web `31f99fb` (PW53):

| Label | Isi | Alasan tidak ada pekerjaan web |
|---|---|---|
| B391 | Galat 400 absensi dan izin cuti berbentuk `{ status, message, errors }` (AR66, butir 198) | Web hanya membaca kedua modul dan tidak mengirim tulisannya; `errors` tetap sama |
| B392 | Jurnal stok lewat `mappers/jurnalStokMapper.js`; stok kritis dan jurnal dashboard gudang tanpa lokasi kerja hanya Gudang (AR68, butir 74) | Bentuk mapper sama dengan `JurnalStok` web sesudah normalisasi (`types/jurnalStok.ts`); dashboard gudang web sudah menyaring jurnal Gudang (`jurnalTerbaruGudang`) dan stok kritisnya dari daftar inventory (GD1a) |
| B394 | `daftarTenant` terisi di `GET` dan `PUT /akun/profil`, profil tanpa cache (AR73) | Web tidak membaca respons `PUT /akun/profil/update/:id` dan tidak memanggil `GET /akun/profil`; `EP.akun.profil` hanya dipakai `DELETE` hapus akun (`features/akun-toko/api.ts`) |

B393 punya pekerjaan web di PW53.

Diperiksa 5 Desember 2026 terhadap kode web `eba3b7a` (PW57):

| Label | Isi | Alasan tidak ada pekerjaan web |
|---|---|---|
| B395 | Caddy tanpa health check aktif; setiap `reverse_proxy` mengulang sambungan yang gagal sampai 10 detik, lalu 502 (R34, AR79, AR80) | Saat backend atau image web diganti, permintaan tertahan sebentar, tidak gagal; web tidak mengubah apa pun (`deploy/README.md`, Verifikasi) |
| B396 | 409 "Sesi kasir sudah ditutup" di penjualan, pembayaran, dan pembatalan pembayaran tunai membawa `code: "SESI_KASIR_DITUTUP"` (R35, AR87) | Web tidak punya sesi kasir: penjualan dan pembayaran web `sesiKasirID` null, dan pembatalan memeriksa sesi milik peminta, bukan sesi yang tersimpan di pembayaran (`pembayaranService.js` baris 465). `lib/apiClient.ts` sudah membaca `code` |

W3 dan W4 di `docs/klien/web.md` backend (komentar basi) dibereskan di
PW57.

Diperiksa 5 Desember 2026 terhadap kode web `03e1256` (PW60): AR95 dan
AR97 sampai AR99 hanya dokumen backend, tanpa pekerjaan web. B397 punya
pekerjaan web di PW60.

## Ditunda

Tidak masuk antrean sampai keadaannya berubah:

- **Multi-outlet**: jurnal stok Semua Outlet (butir 151), cakupan outlet
  Kirim Barang (AR10a), lokasi beban (LR1a), dan cakupan penjualan
  (`inti/status.md`, Utang kecil).
- **Tombol Buka aplikasi** (BA1a, `modul/setup-akun.md`): menunggu
  aplikasi menerima intent dari browser (`frontend-flutter#82`). PW91
  sudah selesai dengan tombol "Unduh aplikasi Android".
- **Struk dapur** (pasca-MVP): backend AR52 `Perlu diputuskan`, tujuh
  keputusan terbuka di `referensi/rencana-struk-dapur.md`.
- **Folder `tests/` ke repo privat**, dan `kontrak/route-backend.md`
  (Tetap) dibangkitkan ulang untuk route baru: keduanya hanya atas
  perintah pemilik proyek.
