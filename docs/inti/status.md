# Status

Sifat perubahan: **Sering**, setiap modul selesai.

Lapis inti: kirim di setiap chat baru. Isinya dipindah dari docs/refactor pada 19 Oktober 2026 tanpa perubahan.

Keadaan pekerjaan refactor: fase yang sudah selesai, metrik, dan pekerjaan
berikutnya. Diperbarui setiap kali satu modul selesai (`docs/README.md`, Cara
memperbarui dokumentasi).

## Metrik sisa pekerjaan

Angka awal sebelum Fase 2, sebagian sudah berkurang seiring migrasi modul.
Diukur ulang 18 November 2026 per `4dc08e2` dengan perintah di
`docs/README.md`; heksadesimal dihitung dengan
`grep -rEo "#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b" app components features lib`.
Diukur ulang 20 November 2026 per `86f2a0b`: kelima angka sama dengan
per `4dc08e2`. Diukur ulang 23 November 2026 sesudah penyesuaian backend
`1718030`: warna heksadesimal 42 karena token baru `--rose-redup`
(RK1a), empat angka lain sama. Diukur ulang 24 November 2026 saat
bersih-bersih dokumentasi: kelima angka sama dengan 23 November 2026.
Diukur ulang 27 November 2026 per `0d30692` (PW16): warna heksadesimal
34 karena blok komentar mati `app/globals.css` dibuang, empat angka lain
sama. Diukur ulang 2 Desember 2026 per `6ea796e` (PW41): warna
heksadesimal 36 karena dua warna di `app/icon.svg` (PW35, `1c13233`),
empat angka lain sama.

| Hal | Awal | Per `6ea796e` | Catatan |
|---|---|---|---|
| Pemakaian `any` | 302 | 0 | Dihitung di `app`, `components`, `lib`, dan `features` (perintah di `docs/README.md`). Berkurang tiap modul yang dimigrasikan; dari 25 per `845c2cf` menjadi 16, lewat penyesuaian `465b438` dan halaman metode pembayaran, lalu 12 setelah halaman pajak (`e0aaeca`), 9 setelah halaman pelanggan (`d9365d3`), 7 setelah halaman diskon (`1e05df6`), 4 setelah halaman profil, login, dan sidebar (`57a7084`), dan 0 setelah error ESLint warisan (`4f19e77`) |
| Kemunculan `_id` | - | 7 | Dihitung di `app`, `components`, dan `features` (perintah di `docs/README.md`), tidak termasuk `types/`. Tersisa di modul yang belum dimigrasikan; angka awal 90 dihitung khusus pola `id \|\| _id`. Perintahnya ikut menghitung komentar: naik 1 di `eef371a` dari komentar normalisasi di `features/sesi-booking/api.ts`. Turun 13 di `45187b6`: 12 dari data tiruan mutasi arus kas dan 1 dari daftar akun kas. Turun 3 di `f99b7cf`: 4 dari halaman dan tabel shift, dikurangi 1 dari komentar normalisasi di `features/shift/api.ts`. Turun 7 di `dcc22e0` dari halaman, tabel, dan form pola roster. Turun 7 di `19227f8` dari halaman jadwal outlet, jadwal gudang, dan generate. Turun 9 lagi sampai `3359497`, dari penyesuaian `465b438` dan halaman metode pembayaran. Turun 7 di `e0aaeca` dari halaman pajak. Turun 2 di `d9365d3` dari halaman pelanggan. Turun 2 di `1e05df6` dari halaman diskon. Turun 1 di `091be4e` dari komentar halaman profil. Naik 1 di `10c7efb` dari komentar normalisasi di `features/admin-akun/api.ts`. Turun 1 di `4f19e77` dari cadangan `_id` di dialog pengguna. Per 18 November 2026 ketujuhnya komentar normalisasi (`id`, bukan `_id`), tidak ada di kode |
| `useAuthGuard()` berulang di halaman | 49 | 2 | Dihitung di `app/` saja. Yang tersisa `app/dashboard/layout.tsx`, satu-satunya pemanggil, dan berkas hook-nya sendiri; ke-24 pemanggilan berulang di `app/` dan ke-13 di `features/` dibuang di `628f52e` (26 sebelum itu). Turun saat halaman menjadi tipis atau pemanggilannya dibuang (stock opname, penerimaan barang, stock adjustment, keempat halaman penjualan, buat reservasi, shift outlet, pola roster outlet, ketiga halaman metode pembayaran, halaman pelanggan, halaman diskon, dan halaman profil) |
| Warna heksadesimal hardcoded | 4.544 (28 nilai unik) | 36 | Lima warna utama menjadi token di `app/globals.css` (`584a2d8`, `ba28f25`; keputusan WR1a sampai WR4a). Tepat sebelum penggantian terukur 3.764 di `app`, `components`, `features`, dan `lib`. Per `9cd22e1` tersisa 68. Sejak `c437d68` (CV21a) tidak ada lagi pemakaian di halaman: ke-41 itu 36 definisi token di `app/globals.css` dan 5 selektor bawaan shadcn di `components/ui/chart.tsx`. Menjadi 42 pada 23 November 2026 karena token `--rose-redup` (RK1a). Menjadi 34 pada 27 November 2026 (`0d30692`, PW16): delapan di antaranya berada di blok lama `app/globals.css` yang seluruhnya dikomentari dan kini dibuang, sehingga yang tersisa 29 di `app/globals.css` dan 5 di `components/ui/chart.tsx`. Menjadi 36 pada 2 Desember 2026: dua warna isi dan latar ikon `app/icon.svg` (PW35, JT2a), bukan pemakaian di halaman |
| Berkas di atas 700 baris | 7 | 1 | `components/app-sidebar.tsx` melewati 700 (701 baris) karena menu stock adjustment gudang. Daftar penjualan (701) kini tipis, sedangkan buat penjualan pindah ke `features/penjualan/halaman-buat-penjualan.tsx` dengan 1.127 baris saat itu, kini 1.087 (Utang kecil dari modul penjualan dan pembayaran). Buat dan edit tarif (774 dan 807 baris) turun di bawah 700 setelah skema dan logikanya pindah ke `features/tarif` (`365553f`). Berkurang saat modulnya dimigrasikan atau dipecah. Buat reservasi (1.165 baris) dipecah menjadi tiga berkas di `477f258` (keputusan R9b). Per `e0aaeca`, sama dengan `3359497`: buat penjualan (1.089), `features/produk/form-produk.tsx` (794), `components/app-sidebar.tsx` (704), dan `components/ui/sidebar.tsx` (702). Per `a4304ce` jumlahnya tetap 4; `features/produk/form-produk.tsx` menjadi 803 baris karena lokasi aktif dan petunjuk resep. Per `fcf2dd2` jumlahnya tetap 4; `components/app-sidebar.tsx` menjadi 713 baris. Per `52c550e` tetap 4; buat penjualan 1.090 baris. Per `57a7084` menjadi 3: `components/app-sidebar.tsx` dipecah menjadi 325 baris (keputusan PF4a), dan tersisa buat penjualan (1.090), `features/produk/form-produk.tsx` (803), serta `components/ui/sidebar.tsx` (702). Per `9195472` menjadi 4: `features/stock-opname/halaman-detail-stock-opname.tsx` melewati 700 (714 baris) karena penjaga ruang (`eb0181f`), dan buat penjualan menjadi 1.087 baris setelah kode mati dibuang (`6b5e1cc`). Per `b887278` form produk menjadi 809 baris (pemeriksaan satuan resep). Per `628f52e` tetap 4; detail stock opname menjadi 712 baris setelah pemanggilan guard dibuang. Per `7d4c234` form produk 835 baris (isian stok minimal, B237). Per `5b8cbd9` tetap 4: buat penjualan 1.098 baris (`waktuTransaksi` dan jam berjalan, `7a08b63`), form produk 809, detail stock opname 702, dan `components/ui/sidebar.tsx` 702. Per `a611b59` menjadi 3: dialog aksi detail stock opname dipisah, sehingga halamannya 612 baris. Per `11ed2d4` menjadi 1: buat penjualan dipecah menjadi 693 baris (`584d6ae`) dan form produk 673 baris; tersisa `components/ui/sidebar.tsx` (702, berkas shadcn) |

Tahap desain token sengaja tidak dicampur dengan refactor arsitektur, agar
setiap commit tetap fokus. Warna utama menjadi token pada fase UI/UX
11 Oktober 2026, seluruh warna dan tipografi 14 November 2026 (CV21a,
CV24a), dan spasi pembungkus halaman diseragamkan 18 November 2026
(keputusan rancangan butir 35, SP1a).

## Pekerjaan berikutnya

### Mulai di sini (keadaan akhir 7 Desember 2026, sesudah PW69)

PW69 selesai (`1bfef85`), lewat dialog keputusan: uji per peran ruang
gudang, 20 rute (`tests/peran/gudang.spec.ts`,
`referensi/peta-uji-peran.md` Skenario PW69). Ditemukan dan diperbaiki:
Buat Draft Opname Gudang tidak memilih gudang tunggal otomatis bagi
semua peran (spec lama menutupinya; kini diperketat), dan Masukkan
Master Data tampil tanpa `create-inventory` (`modul/gudang.md`). Hapus
barang gudang tidak dibuat; butir backend baru 203, tombolnya PW78
(menunggu backend). Data uji yang menumpuk melewati batas ekspor 10000
baris; `unduhBulan` menerima tolakan itu bila pesannya tampil, dan 97
opname uji CANCELLED Desember dihapus dari Mongo lokal. Kelompok per
peran utuh 47 lolos dan 1 gagal sekali (Kasir PW68, cari stok; diulang
per berkas dua kali lolos) dalam 48,0 menit, 2549 pemeriksaan cocok.
Vitest 1493 lolos dari 169 berkas. Berikutnya: PW70, PW71, dan PW74
sampai PW77; PW63 atas izin pemilik proyek, dan PW73 serta PW66 sampai
PW69 belum termasuk di dalamnya (suite penuh PW62 belum memuatnya;
diputuskan saat PW63).

PW68 selesai (`ce0f402`), lewat dialog keputusan: uji per peran produk,
kategori, bahan baku, stok, jurnal stok, stock opname, dan stock
adjustment outlet (`tests/peran/inventaris.spec.ts`,
`referensi/peta-uji-peran.md` Skenario PW68). Ditemukan: rincian stock
opname dan stock adjustment gudang yang dibuka Staff atau Kasir
berlokasi kerja Outlet menyarankan muat ulang atas tolakan 403; kini
"Dokumen ini di luar lokasi kerja Anda." (LK4a, `modul/inventaris.md`).
Kelompok per peran utuh 42 lolos dalam 41,2 menit, 2336 pemeriksaan
cocok. Vitest 1493 lolos dari 169 berkas. Berikutnya: PW69 sampai PW71
dan PW74 sampai PW77; PW63 atas izin pemilik proyek, dan PW73, PW66,
PW67, serta PW68 belum termasuk di dalamnya (suite penuh PW62 belum
memuatnya; diputuskan saat PW63).

PW67 selesai (`2064666`), lewat dialog keputusan: uji per peran
keuangan, laporan, pajak, metode pembayaran, kategori beban, Mesin
Kasir, dan Laporan Tutup Kasir (`tests/peran/keuangan.spec.ts`,
`referensi/peta-uji-peran.md` Skenario PW67). Ditemukan: izin sesi kasir
tidak dipegang template mana pun; kini Kasir memegang
`buka-tutup-kasir` (wajib membuka kasir di aplikasi), Supervisor ke atas
`read-sesi-kasir`, Manajer dan General Manajer juga
`kelola-perangkat-kasir` (TR8a, `modul/akses.md`). Tautan Kembali ke
Daftar Akun Kas di Pindah Dana tidak lagi tampil bagi yang tidak dapat
membukanya. Butir backend baru 202 (container produksi tanpa batas
memori). Kelompok per peran utuh 36 lolos dalam 32,4 menit, 2068
pemeriksaan cocok. Vitest 1490 lolos dari 169 berkas. Berikutnya: PW68
sampai PW71 dan PW74 sampai PW77; PW63 atas izin pemilik proyek, dan
PW73, PW66, serta PW67 belum termasuk di dalamnya (suite penuh PW62
belum memuatnya; diputuskan saat PW63).

PW66 selesai (`53219f4`), lewat dialog keputusan: uji per peran
penjualan, pembayaran, pelanggan, dan membership
(`tests/peran/penjualan.spec.ts`, `referensi/peta-uji-peran.md`
Skenario PW66). Ditemukan dan diperbaiki: penjualan Kasir di web
berhenti di Draft; template Kasir kini memegang `update-penjualan`
(TR7a, `modul/akses.md`). Rincian booking di detail penjualan tetap bagi
setiap pembaca penjualan. Kelompok per peran utuh 30 lolos dalam 34,3
menit, 1810 pemeriksaan cocok. Vitest 1481 lolos dari 168 berkas.
Berikutnya: PW67 sampai PW71 dan PW74 sampai PW77; PW63 atas izin
pemilik proyek, dan PW73 serta PW66 belum termasuk di dalamnya (suite
penuh PW62 belum memuatnya; diputuskan saat PW63).

PW73 selesai (`f239e70`), lewat dialog keputusan: pemindai tombol aksi
per peran (`tests/helpers/aksi-peran-uji.ts`, `tests/peran/owner.spec.ts`)
dengan harapan dari izin route backend `ec32023`, di 1280 dan 390 px.
Diperbaiki empat tombol tanpa izin: Tambah, Edit, dan Hapus Produk dan
Kategori (Staff, Kasir, Supervisor), Tambah Posisi, Edit, dan Hapus
(Manajer), dan Buat Reservasi Baru di master reservasi (Staff,
Supervisor) (`modul/akses.md`). Kelompok per peran utuh 24 lolos dalam
28,3 menit, 1529 pemeriksaan cocok; spec terdampak 214 lolos. Vitest 1476
lolos dari 167 berkas. Berikutnya: PW66 sampai PW71 dan PW74 sampai PW77;
PW63 atas izin pemilik proyek, dan PW73 belum termasuk di dalamnya
(suite penuh PW62 belum memuatnya; diputuskan saat PW63).

PW62 selesai (`c964cfc`, dokumen saja): suite penuh utuh terhadap backend
`ec32023`, web `36f5757` (sesudah PW60, PW64, dan PW72), 887 lolos dan 2
dilewati bersyarat data dari 889 dalam 82,0 menit, tanpa gagal maupun
flaky (Baseline `inti/pengujian.md`). Berikutnya: PW73 (pemindai tombol
aksi per peran), lalu PW66 sampai PW71 dan PW74 sampai PW77; PW63 (kirim
PW60, PW64, dan PW72 ke produksi) atas izin pemilik proyek.

PW72 selesai (`4eba5b1`): GR11a (Guest hanya Penjualan, Ringkasan
Laba/Rugi, dan Profil) dan GR12a (Kasir: Dashboard outlet lengkap, Sesi
Booking, master reservasi tanpa hapus, membership pelanggan, Laporan
ditolak; Supervisor ke atas: membership pelanggan penuh), di
`modul/akses.md`. Tombol Buat Penjualan dan aksi master reservasi kini
mengikuti izin. Kelompok per peran 17 lolos, 701 pemeriksaan cocok.
Vitest 1455 lolos dari 165 berkas. Uji per peran menyeluruh dipetakan ke
PW66 sampai PW77 (PW73 lebih dulu; peta rute ke paket di
`referensi/peta-uji-peran.md`).

PW64 selesai (`2d978d9`, `37172fd`): kelompok uji per peran template
bawaan, `npm run test:e2e:peran`, terpisah dari suite penuh (matriks
106 rute, tujuan login, sidebar 1280 dan 390 px, lonceng, satu CRUD
wakil per modul; `inti/pengujian.md`). Run akhir 17 lolos dalam 14,4
menit, 696 pemeriksaan cocok. Perbaikan sebelum run: sidebar outlet di
laman gudang yang ditolak, rute jadwal outlet tanpa `read-location`,
Pindah Dana tanpa `/akunkas` yang pasti 403, Arus Kas bagi staf
berlokasi kerja (LR7a, `modul/keuangan.md`), dan h1 tersembunyi
Dashboard outlet. Butir backend baru 201. Vitest 1415 lolos dari 163
berkas. Berikutnya: PW66 sampai PW71 (skenario khusus per peran per
kelompok modul), lalu PW62 (suite penuh) dan PW63 (kirim ke produksi)
atas izin pemilik proyek.

PW60 selesai (`9a45e39`): backend `ridho` maju 5 commit dari `ad0379a`
ke `ec32023` (AR95 sampai AR99); B397 membuka `/location/current` cukup
login (butir 48 tertutup). Ruang outlet tidak lagi butuh `read-location`
untuk penjualan, stok, dan lonceng; template Kasir dan Staff mengelola
stok outlet dengan peringatan lokasi kerja di dialog pengguna; Guest
tidak lagi terpental ke Profil; Promo & Diskon hanya bagi pengelola
diskon (`modul/akses.md` TR2a sampai TR5a dan GR10a, PD10a, LN24a). Dua
butir backend baru, 199 dan 200 (`referensi/laporan-untuk-backend.md`).
PW61 memetakan uji per peran template bawaan tanpa menguji
(`referensi/peta-uji-peran.md`); PW65 menambah `read-pengguna` ke
template Supervisor agar Jadwal terbuka (TR6a). Vitest 1414 lolos dari
163 berkas.

PW59 selesai (`d2b85b4`, dokumen saja): dua kalimat basi dari laporan
sisa dibetulkan, filter lokasi daftar penjualan di `modul/penjualan.md`
dan ringkasan PW57 di bawah. Antrean tidak punya paket Belum.

PW58 selesai (`8674c30`, dokumen saja): suite penuh utuh terhadap backend
`ad0379a`, web `dcd8cf6`, 879 lolos dan 2 dilewati bersyarat data dari
881 dalam 60,2 menit, tanpa gagal maupun flaky (kini di
`arsip/riwayat-pengujian.md`, Riwayat baseline).

PW57 selesai (`005b06e`): backend `ridho` dan `main` maju 16 commit dari
`4b9e5f4` ke `ad0379a` (AR74 sampai AR94). B395 (Caddy mengulang
sambungan sampai 10 detik) dan B396 (`code: "SESI_KASIR_DITUTUP"` di 409
sesi kasir) tanpa pekerjaan web; tidak ada seed, migrasi, atau index
baru. Backend kini menulis catatan khusus web di `docs/klien/web.md`
(AR86); W3 dan W4 di sana, dua komentar basi di kode web, dibetulkan.
Vitest 1391 lolos dari 162 berkas. Suite penuhnya PW58 (di atas).

PW55 selesai (`7089d2d`): PW53 dan PW56 dikirim ke produksi atas izin
pemilik proyek, image web `3d06c8f` (kode sama dengan `dec65e5`, yang
dibuktikan suite penuh PW54); container frontend sehat, keempat URL
verifikasi `deploy/README.md` sesuai, dan bundel produksi memuat batas
50 karakter kategori beban dan tautan WhatsApp admin. Backend di VPS
saat itu masih `d4b8967` (Produksi di VPS, di bawah).

PW54 selesai (`8a04bc6`, dokumen saja): suite penuh utuh terhadap backend
`4b9e5f4`, web `9b26a9e`, 879 lolos dan 2 dilewati bersyarat data dari
881 dalam 59,0 menit, tanpa gagal maupun flaky (kini di
`arsip/riwayat-pengujian.md`, Riwayat baseline).

PW56 selesai (`dec65e5`): nomor WhatsApp admin halaman Langganan diisi
(LG1a, nomornya sengaja tidak ditulis di dokumentasi), dan tombol
Hubungi admin membuka chat wa.me. Vitest 1391 lolos dari 162 berkas,
spec `pengaturan/langganan` 6 lolos dari 6.

PW53 selesai (`8cee9b6`): backend `ridho` dan `main` maju dari `d4b8967`
ke `4b9e5f4` (AR65 sampai AR73, B391 sampai B394). Nama kategori beban
paling panjang 50 karakter mengikuti B393 (`modul/keuangan.md`); B391,
B392, dan B394 tanpa pekerjaan web. Butir 198 dan sisa butir 74
`Selesai`, sehingga tidak ada laporan backend terbuka. Vitest 1389 lolos
dari 162 berkas, spec `pengaturan/kategori-beban` 4 lolos dari 4.
Berikutnya PW54 (suite penuh) dan PW55 (kirim ke produksi).

PW52 selesai (`d38d6eb`, dokumen saja): kronologi tarik backend dipindah
dari `inti/backend.md` ke `arsip/catatan-putaran.md`, dan
`inti/keputusan-rancangan.md` dikecualikan dari batas sekitar 400 baris
(README, pilihan pemilik proyek). Antrean tidak punya paket Belum.

PW51 selesai (`3424d99`, dokumen saja): berkas ini kembali di bawah
sekitar 400 baris; ringkasan PW15 sampai PW47 dan rantai antrean
dipindah ke `arsip/catatan-putaran.md`.

PW50 selesai (`1962d2e`): PW48 dan PW49 dikirim ke produksi atas izin
pemilik proyek, image web `405efbe` (kode sama dengan `76af571`);
container frontend sehat, keempat URL verifikasi `deploy/README.md`
sesuai, dan CSS produksi memuat kelas kartu PW48. Rollback lewat
`pos-frontend:sebelum-202612021836` (`25069f8`).

PW46 selesai (`51859ee`): suite penuh utuh 2 Desember 2026 malam
terhadap web `9db9796` dan backend `d4b8967`, 877 lolos, 2 dilewati
bersyarat data, dan 1 gagal dari 880 dalam 61,2 menit; yang gagal
(`admin/kelola-akun`, habis waktu di langkah BT2a) tidak tereproduksi
dan dicatat sebagai kejadian sesekali (kini di
`arsip/riwayat-pengujian.md`, Riwayat baseline). Baseline utuh saat itu,
memuat PW43, PW48, dan PW49.

PW49 selesai (`76af571`): tombol Pindah Dana dan Tambah Akun di Akun Kas
& Bank tidak lagi meluber mulai 640 px (temuan pemilik proyek di
produksi); lebarnya mengikuti teks dan rata kanan (TK2a,
`modul/ui-ux.md`). Vitest 1388 lolos dari 162 berkas, tiga skenario baru
`keuangan/tampilan-hp` gagal terhadap kode lama, spec terdampak 44 lolos
dari 44. PW48 dan PW49 dikirim ke produksi di PW50.

PW48 selesai (`4f7f508`): kartu pesan kosong dan "Memuat data..."
`DataTable` di mode kartu selebar wadah, di seluruh 41 pemakainya
(temuan pemilik proyek 2 Desember 2026; KP1a, `modul/ui-ux.md`). Vitest
1388 lolos dari 162 berkas, spec baru `tampilan/kartu-pesan-tabel` 3
lolos dan gagal terhadap kode lama, spec terdampak 116 lolos dari 116.
Dikirim ke produksi di PW50.

**Keadaan:** web `main` bersih dan ter-push; produksi berjalan sejak
30 November 2026; image web `3d06c8f` sejak 3 Desember 2026 (PW55,
Produksi di VPS, di bawah), memuat sampai PW56.
Backend `ridho` lokal `ec32023` sejak 5 Desember 2026, sama dengan
`origin/ridho` dan `origin/main` (PW60). Vitest 1490 lolos dari 169
berkas (PW67); image produksi belum memuat PW60, PW64, PW72, PW73, PW66,
dan PW67 (PW63).
Ringkasan PW15 sampai PW47 dipindah ke
`arsip/catatan-putaran.md` (Status yang selesai, dipindah 2 Desember
2026); hasil setiap paket juga tercatat di `referensi/antrean-web.md`.

**Antrean pekerjaan:** `referensi/antrean-web.md`, paket kecil berkode
`PW01` sampai `PW78`, satu paket per sesi lewat
`/lanjut-frontend-web <kode>`. Ringkasnya:

1. **Sekarang:** uji per peran menyeluruh PW70, PW71, dan PW74 sampai
   PW77. PW01 sampai PW62, PW64 sampai PW69, PW72, dan PW73 selesai;
   hasil
   setiap paket di `referensi/antrean-web.md`.
2. **Diawali dialog keputusan:** tidak ada.
3. **Menunggu izin pemilik proyek:** PW63 (kirim PW60, PW64, dan PW72
   ke produksi; suite penuhnya PW62).
4. **Menunggu backend:** PW78 (hapus barang gudang yang salah
   dimasukkan; butir 203). Langkah pertama setiap sesi tetap
   memeriksa apakah cabang backend maju; bila maju, baca
   `docs/klien/web.md` backend (catatan khusus web sejak AR86) lalu
   petakan paket baru di `referensi/antrean-web.md`. Backend dijalankan
   dengan env inline (`inti/pengujian.md`, Menjalankan layanan uji), dan
   kodenya tidak diubah dari sisi frontend:

   ```bash
   BE=~/Documents/backend-js; git -C "$BE" fetch --all --quiet; for r in ridho nizar yoga main; do echo "origin/$r mundur-maju:$(git -C "$BE" rev-list --left-right --count HEAD...origin/$r | tr '\t' ' ')"; done
   ```
5. **Ditunda sampai keadaan tertentu:** multi-outlet (jurnal stok,
   Kirim Barang, beban per lokasi, cakupan penjualan; bagian Utang kecil
   di bawah), aplikasi kasir rilis (tombol Buka aplikasi,
   `modul/setup-akun.md`), dan pasca-MVP (struk dapur). Foto profil
   tidak dipakai (PF9a, 26 November 2026).

Riwayat keadaan sebelum 24 November 2026 ada di
`arsip/catatan-putaran.md` (Status yang selesai, dipindah 20 dan
24 November 2026).

### Pemberitahuan dan lonceng (25 November 2026)

Keputusan LN1a sampai LN21a di `modul/pemberitahuan.md`. Seluruh sumber
LN4a terpasang (tahap 1 sampai 5), termasuk perangkat menunggu izin
sejak PW08.
Ketiga kebutuhan backend selesai di `6478d29` (B380 sampai B382); web
menyesuaikan lewat PW06 sampai PW08 (selesai)
(`referensi/antrean-web.md`). Suite
e2e penuh sesudah lonceng (LN20a, LN21a) dijalankan 26 November 2026:
hanya tiga merah disengaja yang gagal.

### MVP: struk laporan tutup kasir (dicatat 24 November 2026)

Wajib rilis di MVP (pemilik proyek, 24 November 2026): struk laporan
tutup kasir per sesi kasir, untuk toko bershift maupun tanpa shift,
dengan sembilan section yang sudah diputuskan, dan modal awal saat buka
kasir yang boleh kosong (disimpan 0, bukan null). Diperiksa terhadap
backend `1718030`: modal awal sudah ada sebagai `nominalBuka` tetapi
wajib diisi, dan penjualan serta pembayaran non-tunai belum terhubung ke
sesi kasir, sehingga nominal per metode, jumlah transaksi, dan produk
terjual per sesi belum dapat disajikan. Rencana lengkap, peta data per
isi struk, dan sembilan keputusan terbuka (termasuk arti modal kosong,
karena nominal buka sekarang memicu mutasi selisih laci) di
`referensi/rencana-struk-tutup-kasir.md`. Backend menyelesaikannya di
`6478d29`: modal opsional dan laci dikosongkan sebagai pindah dana
(B371), penjualan dan pembayaran seluruh metode bersesi (B373, B374),
dan laporan per periode (gabungan sesi di outlet, per shift atau hari
toko) di `GET /sesikasir/periode/:id` beserta unduhannya (B375, B376).
Pekerjaan web: PW09 sampai PW13 (`referensi/antrean-web.md`), seluruhnya
selesai 27 November 2026 dan terbukti e2e dari transaksi nyata (PW13).

### Pasca-MVP: struk dapur (dicatat 24 November 2026)

Fitur pengembangan versi berikutnya, bukan rilis MVP (pemilik proyek,
24 November 2026): struk dapur untuk orderan POS aplikasi, berisi menu
dan catatan opsional per menu. Rencana lengkapnya, termasuk bagian
backend dan mobile yang kelak dipindah ke backend, ada di
`referensi/rencana-struk-dapur.md`. Di web tidak ada pekerjaan sebelum
backend menerima catatan per item.

### Catatan data development

- Akun uji `toko@gmail.com` berplan Pro (dinaikkan lewat API admin,
  karena akun lama dibaca Basic, B212, dan Basic menolak sesi booking,
  B216); riwayat langganannya berisi satu catatan `ubah-plan`.
- `db:setup-toko-lama` jangan dijalankan ulang di basis data lokal
  sesudah spec membuat akun pendaftar, karena akun itu ikut ditandai
  selesai setup inti.
- Data uji dibersihkan 18, 20, 24, dan 26 November 2026 lewat skrip bermode
  tinjau `bersih-akunkas.js` dan `bersih-data-uji.js` di
  `~/.cache/frontend-web/alat/` (bawaan tinjau, `--hapus` untuk
  menerapkan), dengan cadangan di `~/Documents/cadangan-db/`. Data bukti
  temuan tidak disentuh: transfer Rp1,5 butir 126 beserta akun E2E-nya,
  bahan uji butir 143, surat jalan rusak, dan data butir 142. Keenam tipe
  aset uji bukti butir 77 dihapus lewat API 25 November 2026 saat butir
  itu ditutup (cadangan
  `db_produk-sebelum-hapus-tipeaset77-2026-11-25.gz`).
- Pembersihan 26 November 2026 (cadangan
  `db_produk-sebelum-bersih-2026-11-26.gz`, dibuat lewat `docker exec
  tachyon-mongo mongodump` karena `mongodump` tidak terpasang di host)
  menghapus 11 akun kas, 18 metode pembayaran, 61 diskon, 91 shift, dan 65
  pelanggan uji. Tidak disentuh: fixture "E2E Kategori Beban" (RG7a), 69
  beban VOID, dan 995 penjualan booking VOID (181 pembayaran terhubung),
  karena keduanya riwayat keuangan yang saling terkait dan tidak ada skrip
  yang aman untuk menghapusnya.

## Utang kecil yang tertunda

### Produksi di VPS

Produksi berjalan sejak 30 November 2026 (backend AR62): web di
`https://app.tachyonpos.com`, laman pengenalan di `https://tachyonpos.com`
(`www` dialihkan ke sana, path selain laman dialihkan ke `app`; backend
B390), API aplikasi di `https://api.tachyonpos.com`. Frontend berjalan
sebagai container di VPS yang sama, di belakang Caddy backend, dengan
image yang dibangun di laptop dan dikirim lewat `deploy/kirimFrontend.sh`
repo backend; VPS tidak pernah membangunnya. Commit web di produksi:
`3d06c8f` (PW55, 3 Desember 2026, kode sama dengan `dec65e5`;
sebelumnya `405efbe` dari PW50, tersimpan sebagai
`pos-frontend:sebelum-202612031144` untuk rollback). Backend di VPS
per 3 Desember 2026 masih `d4b8967` (dicek PW55), dan sejak 4 Desember
2026 `d96b005` (catatan backend `docs/klien/web.md` W1, dicek dari VPS
5 Desember 2026, PW57), lalu `3a307c5` (AR97, B397; klaim backend,
belum dicek dari VPS). Web produksi belum memuat PW60 (PW63). Rilis
backend dikerjakan dari repo backend.
Rincian sisi web di `deploy/README.md`, konfigurasinya di repo
backend (`deploy/RUNBOOK.md`).

Yang menjadi dasarnya (7 November 2026): `output: "standalone"` di
`next.config.ts`, `Dockerfile` dan `.dockerignore`, serta grafik dashboard
outlet lewat `next/dynamic` (muatan awal 449 menjadi 356 KB gzip).
`deploy/Caddyfile.web` dan `deploy/compose.web.yml` dihapus 30 November
2026 karena isinya sudah berada di repo backend. Ukuran: server produksi
sekitar 112 sampai 165 MB RAM, build memuncak sekitar 2 GB.

### Utang kecil dari kerapian repo

- Repo frontend dibuat ulang sebagai repo baru dengan pemilik proyek
  sebagai satu-satunya kontributor, setelah seluruh pekerjaan selesai dan
  masuk produksi (pemilik proyek, 25 Oktober 2026). Seluruh commit yang
  terjangkau per tanggal itu ditulis `Mr-Gahara` tanpa atribusi lain,
  dan remote hanya punya `main` tanpa ref pull request, tetapi daftar
  kontributor GitHub masih menampilkan Claude.
  Per 31 Oktober 2026 API contributors hanya memuat `Mr-Gahara`; yang
  tertinggal panel Contributors halaman repo dan commit `68cd7da` yang
  diganti `8b5ad0f` (`inti/cara-kerja.md`, Atribusi commit).
- Folder `tests/` (319 berkas terlacak per 2 Desember 2026) masih ikut di repo publik GitHub, termasuk
  kredensial uji. Rencananya (pemilik proyek, 7 November 2026, dicatat
  sebagai utang): isi `tests/` dipindah ke repo privat terpisah, misalnya
  `Mr-Gahara/frontend-web-tests`; di `frontend-web`, `tests/` masuk
  `.gitignore` dan dikeluarkan dari pelacakan (`git rm -r --cached
  tests`). Di laptop lain: `git clone` `frontend-web`, lalu `git clone`
  repo test ke folder `tests`. Commit test dijalankan di dalam `tests/`.
  Riwayat lama tidak ditulis ulang; isinya hilang saat repo dibuat ulang
  (keputusan 25 Oktober 2026).
- `CLAUDE.md` dan `AGENTS.md` dikeluarkan dari repo dan masuk
  `.gitignore` (pemilik proyek, 7 November 2026). Di laptop lain keduanya
  dibuat ulang: `CLAUDE.md` berisi `@AGENTS.md`, dan `AGENTS.md` berisi
  peringatan bahwa versi Next.js ini berbeda dari data latih dan panduan
  di `node_modules/next/dist/docs/` dibaca sebelum menulis kode.

### Utang kecil dari penyesuaian backend `ridho` `0024eb9`

- Jurnal stok tetap mengirim satu `locationID` untuk Semua Outlet,
  walau backend menerima `tipeLokasi` (B109); berpengaruh hanya bila
  tenant punya lebih dari satu outlet (`kontrak/temuan.md` butir 151).
  Ditunda sampai multi-outlet (pemilik proyek, 7 November 2026).
- Fixture izin cuti menetap di basis data development, karena backend
  tidak punya hapus izin; setiap hari yang menjalankan spec dashboard
  menambah dua izin.

### Utang kecil dari penyesuaian backend `ridho` `877e493`

- B112 terbukti dari respons nyata 7 November 2026; B114 hanya jalur
  Owner dan B115 hanya formatnya (`kontrak/temuan.md` butir 155 dan
  164).

### Utang kecil dari penyesuaian backend `ridho` lokal `916e7df`

- Beban tetap dicatat tanpa `locationID` (tingkat toko) atas keputusan
  pemilik proyek; pilihan lokasi beban ditinjau bersama laporan laba
  rugi per outlet saat multi-outlet (P63, B279, B280, LR1a).
- Label kedatangan Status Staf (AB6a) hanya teruji di unit test
  (`referensi/utang-pengujian.md`).

### Utang kecil dari pengembalian Outlet ke Gudang

- Daftar Kirim Barang memakai asal bertipe Outlet tanpa pemilih (AR10a).
  Untuk multi-outlet, terapkan cakupan outlet seperti Terima Barang
  (`lingkupOutlet` dan `PemilihLokasiOutlet`). Ditunda sampai
  multi-outlet (pemilik proyek, 7 November 2026).

### Utang kecil dari penyesuaian backend `ridho` `7d28135`

- Kategori fixture "E2E Kategori Beban" dan satu beban VOID menetap di
  basis data development (RG7a).

### Utang kecil dari penyesuaian backend `fc29433`

- Pilihan satuan resep hanya terbukti dari respons nyata untuk bahan
  bersatuan pcs, gram, ml, dan pak (pak lewat e2e sejak `f64b518`).
  Untuk kg, liter, dan unit, isi `availableUnits` dibaca dari kode
  backend, karena data development tidak punya bahan bersatuan itu.

### Utang kecil dari penyesuaian backend `f27f093`

- Kontrak dikoreksi tertarget terhadap `f27f093`, lalu terhadap `9cd1439`
  untuk transfer stok dan validator inventory. Pembangkitan ulang penuh
  ditunda sampai backend menyelesaikan modul produk, bahan baku, stok, dan
  WMS, dan hanya atas perintah pemilik proyek.
