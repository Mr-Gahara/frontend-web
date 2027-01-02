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

### Mulai di sini (keadaan 22 Desember 2026)

**PW113 (`frontend-web#68`, 22 Desember 2026):** isi sel `DataTable`
tidak lagi dipasang ulang setiap render (PW113 di `modul/ui-ux.md`).
Sebelumnya isian Stok Fisik, catatan opname, dan jumlah revisi surat
jalan kehilangan fokus sesudah satu ketikan, dan menu baris Pelanggan
tertutup saat data lain tiba. Bug ini ada di produksi `3d06c8f`.

**PW128 (`frontend-web#100`, 28 Desember 2026):** nama pelanggan yang
diganti terbukti langsung tampil di daftar dan detail booking (B412), dan
kini juga di daftar member, yang sebelumnya menahan nama lama sampai 5
menit karena cache web (Catatan submodul pelanggan di
`modul/pelanggan-diskon.md`).

**PW91 (`frontend-web#18`, 19 dan 21 Desember 2026):** halaman setup
selesai punya tombol "Unduh aplikasi Android" ke `/unduh` (BA1a di
`modul/setup-akun.md`). "Buka aplikasi" lewat intent ditunda sampai
aplikasi menerima intent dari browser (`frontend-flutter#82`).

**PW109 (`frontend-web#57`, 22 dan 24 Desember 2026):** laman
`/syarat-layanan`, kotak persetujuan di `/daftar`, serta dialog dan
penahan bagi Owner toko lama (SY1a sampai SY3a di
`modul/laman-legal.md`). Teks final Ridho terpasang dengan
`VERSI_SYARAT` `2027-01-16`; ikut rilis web kedua (`frontend-web#75`)
sebelum 16 Januari 2027. Sejak PW116
(`frontend-web#76`) Nanti saja berlaku di semua tab.

**PW137 (`frontend-web#115`, 29 Desember 2026):** menghapus pelanggan
ikut memuat ulang daftar member, sehingga nama dan nomor HP yang
disamarkan backend mulai rilis kedua tidak tertahan 5 menit di cache web
(Catatan submodul pelanggan di `modul/pelanggan-diskon.md`). Sejak PW139
(`frontend-web#119`, 1 Januari 2027) ubah dan hapus pelanggan juga
memuat ulang daftar dan detail penjualan.

**PW87 (`frontend-web#14`, 21 Desember 2026):** laman publik
`/kebijakan-privasi` dan `/hapus-akun` dengan teks Ridho beserta
koreksinya, kerangka publik bersama `/unduh`, dan tautan dari login,
Profil Toko, dan Akun Toko (`modul/laman-legal.md`). `TANGGAL_BERLAKU`
rilis pertama 1 Januari 2027 (`frontend-web#2`), lalu berganti di PW119.

**PW119 (`frontend-web#83`, 24 dan 25 Desember 2026):** Kebijakan Privasi
bagian 6 menulis data yang dihapus toko benar-benar hilang (LG6a di
`modul/laman-legal.md`), mengikuti AR114 backend (`yoga` `5419502`), dan
berlaku 16 Januari 2027. Ikut rilis web kedua (`frontend-web#75`),
sesudah migrasi `hapusDataPribadi` diterapkan di produksi.

**PW112 (`frontend-web#66`, 22 Desember 2026):** alamat CV di Kebijakan
Privasi dibetulkan sesuai OSS (LG5a di `modul/laman-legal.md`). Perlu
tayang sebelum 1 Januari 2027.

**PW111 (`frontend-web#62`, 22 Desember 2026):** pembuat opname yang
bukan Owner melihat keterangan, bukan tombol Setujui (OP1a di
`modul/inventaris.md`), mengikuti backend `yoga` `5c5a1a4` (butir 205).
Uji per peran outlet dan gudang disesuaikan; butir 207 juga terbukti.

**PW129 (`frontend-web#101`, 28 Desember 2026):** paket yang dilaporkan
`npm audit` diperbarui tanpa versi mayor (`zod` 4.6.7, `es-toolkit`
1.54.0, `source-map-js` 1.3.0). Paket produksi 0 kerentanan. Yang tersisa
hanya `exceljs` beserta `unzipper` dan `uuid`, karena hanya dipakai uji
dan perbaikannya versi mayor.

**PW106 (`frontend-web#49`, 19 Desember 2026):** keterangan LR7a di
laman Arus Kas dicabut. Sejak backend `yoga` `b60067f` (P94, butir 201)
staf berlokasi kerja menerima arus kas seluruh toko, sehingga laman
meminta laporan dan menampilkan tombol Unduh bagi semua pemegang
`read-laporan`. Dirilis sesudah atau bersama backend itu; dengan backend
lama staf berlokasi kerja akan mendapat galat 403, bukan keterangan.

**PW131 (`frontend-web#106`, 1 Januari 2027):** cetak struk Tutup Kasir
diuji di printer termal 80 mm. Struk panjang tidak lagi mengecil: kertas
mengikuti printer, teks hitam penuh, dan struk biasa muat satu lembar
(`modul/keuangan.md`; yang belum diuji di `referensi/utang-pengujian.md`).

**PW78 (`frontend-web#3`, 22 Desember 2026):** inventaris gudang punya
menu "Hapus dari gudang" di baris stok 0 bagi pemegang
`delete-inventory` (HG1a dan HG2a di `modul/gudang.md`). Dirilis sesudah
atau bersama backend yang memuat `b2664a5`: backend lama menghapus baris
stok 0 tanpa memeriksa riwayatnya.

**PW83 (`frontend-web#4`, 24 dan 25 Desember 2026):** laman Absensi
punya tab Riwayat dengan detail, koreksi, dan absen manual (RA1a sampai
RA5a di `modul/jadwal-shift.md`). Butuh backend `yoga` `dad94da`; ikut
rilis web kedua (`frontend-web#75`).

**PW122 (`frontend-web#92`, 26 Desember 2026):** detail absen memuat foto
masuk dan pulang (RA2a). Dirilis sesudah atau bersama backend yang memuat
`a9b2145`, yang belum termasuk commit uji rilis kedua (`dad94da`).

**PW125 (`frontend-web#96`, 28 Desember 2026):** tombol Koreksi absen
mengikuti `dapatDikoreksi` dari backend (RA4a). Dirilis sesudah backend
yang memuat `ab7b2cd` (`backend-js#112`), lewat rilis web ketiga
(`frontend-web#99`); di backend lama tombolnya hilang bagi semua peran.

**PW118 (`frontend-web#79`, 23 Desember 2026):** uji `/unduh` tidak lagi
habis waktu saat `versi.json` belum ada (isi jawaban gagal dibatalkan di
`hooks.ts`), dan uji gudang per peran dapat diulang di basis data yang
sama karena bahan ujinya dihapus di akhir.

**PW103 (`frontend-web#43`, 23 Desember 2026):** bagian "Syarat sistem"
di `/unduh` sudah ada, tetapi tidak tampil sampai `SYARAT_SISTEM` diisi
dari tabel MB41 yang disetujui Ridho (SS1a dan SS2a di
`modul/unduh-android.md`). SHA-256 tidak lagi ditampilkan (UA5a).

**PW135 (`frontend-web#111`, 29 Desember 2026):** laman daftar Aset,
Tarif, Kategori Aset, dan Metode Pembayaran menuntut salah satu izin
pemakai atau pengelolanya (GR6b di `modul/akses.md`). Sebaiknya tayang
paling lambat bersama rilis backend yang memuat `backend-js#11`. Bukti
ulang respons API per peran tetap di `frontend-web#5`.

**PW98 (`frontend-web#37`, 18 Desember 2026):** spec
`tampilan/tanpa-melebar` memeriksa setiap rute dari `app/**/page.tsx` di
390, 768, dan 1280 px, termasuk wadah gulir dashboard, menggantikan
pemeriksaan sekali jalan #30. Di lokal Nizar (akun uji Basic) dua run
berturut-turut lolos: 7 rute publik dan 60 rute dashboard terperiksa,
tanpa halaman melebar. Rute yang belum terperiksa dicatat di
`referensi/utang-pengujian.md`.

PW102 (`frontend-web#42`, 18 Desember 2026, Nizar): tombol Tampilkan /
Sembunyikan login akun dipisah menjadi `IsianPassword`
(`components/isian-password.tsx`) dan dipasang di `/daftar`,
`/lupa-password`, dialog Ubah password Akun Toko, dan Ubah akun admin
(`modul/setup-akun.md`, TP9a). Langkah di spec ber-OTP lupa password dan
spec admin menunggu suite penuh (`referensi/utang-pengujian.md`).

**PW80 (`frontend-web#1`, 22 Desember 2026):** PDF Arus Kas terbukti
terbaca lewat tombol Unduh (butir 204, backend `yoga` `24f1d81`), dan
spec `keuangan/arus-kas` kini memeriksa tata letaknya (LR5a di
`modul/keuangan.md`).

**PW100 (`frontend-web#39`, 23 Desember 2026):** spec `setup/setup`
memeriksa dua kategori beban bawaan toko baru di Catat Beban (BO9a di
`modul/keuangan.md`). Butuh backend yang memuat `11c3505`; dengan backend
lama skenario itu gagal.

**PW114 (`frontend-web#73`, 23 Desember 2026):** Next.js naik dari 16.2.3
ke 16.5.3, sehingga tab bawaan dan menu tidak lagi kembali ke `?tab=` atau
`?status=` lama di hasil build (`referensi/arsitektur.md`, bagian
`use-tab-url`).

**PW104 (`frontend-web#47`, 18 Desember 2026):** form Edit Master Bahan
Baku dan dialog Atur Batas Minimum menampilkan "Terakhir diubah oleh
<nama>, <waktu>" dari backend `yoga` `69015e0` (P92, butir 199, PL1a di
`modul/inventaris.md`). Dirilis sesudah atau bersama backend itu; dengan
backend lama keterangan tidak tampil.

**`frontend-web#6` (10 Desember 2026, Nizar):** skill web dipasang dari
repo privat `Mr-Gahara/skill-claude` ke `~/.claude/skills/` mesin Nizar
(directory junction, karena Windows), dan `.claude/skills/` dikeluarkan
dari repo lewat `.gitignore` tanpa menulis ulang riwayat
(`referensi/skill-claude-code.md`). Lingkungan lokal Nizar disiapkan:
`CLAUDE.md` dan `AGENTS.md`, backend lokal `main` `ec32023` (sama dengan
acuan web; `origin/yoga` memuatnya sejak Yoga mem-push gabungan
`ridho` ke `yoga` pada 11 Desember 2026, `a77f163`), MongoDB dan
Redis lokal, Mailpit, dan `.env.e2e`.

PW101 (`frontend-web#41`, 18 Desember 2026, Nizar): pencarian koordinat
Setup dan isian lokasi berbatas 15 detik, berpenanda, dan berpesan per
sebab lewat `useAmbilKoordinat` (`modul/setup-akun.md`, KO1a).
Skenario e2e timeout belum ditulis, karena spec setup dan profil toko
tidak dapat dijalankan di mesin Nizar (`referensi/utang-pengujian.md`).

**PW110 (`frontend-web#59`, 22 Desember 2026):** uji per peran lewat API
mengikuti backend `yoga` `811cabb`: API kontrak kompensasi ditutup
(AR120) dan perangkat sendiri dapat dicabut tanpa izin (AR113). Izin
kontrak kompensasi dilepas dari template role (TR3a di
`modul/akses.md`).

**PW105 (`frontend-web#48`, 18 Desember 2026):** web menyesuaikan izin
baca diskon backend `yoga` `09f83db` (P93, butir 200): laman Promo &
Diskon digerbang `read-diskon` (PD10b, menggantikan PD10a), lonceng
diskon hanya bagi pemegang `read-diskon` atau izin kasir, dan templat
Manajer serta General Manajer memegang `read-diskon`. Backend lokal
dipindah ke `yoga` `d91745a` untuk tiket ini. Rilis web harus bersamaan
dengan rilis backend yang memuat `09f83db`.

PW86 (`frontend-web#10`, 11 Desember 2026): dokumen disinkronkan
sesudah serah terima: rilis PW63 oleh Ridho, nomor tiket backend butir
199 sampai 210, butir 112 dan 171 bertanda Selesai, peran Ridho
(rilis dan tiket admin), dan pengecualian merge `--admin` bagi PR
pekerjaan Ridho sendiri (`inti/tiket-dan-pr.md`).

PW90 (`frontend-web#17`, 11 Desember 2026): dokumen web disinkronkan
dengan aplikasi mobile `4036487`: Ajis pemegang mobile (kode `MBnn`,
label `menunggu:mobile`), butir 31 tertutup, layar akun toko di
aplikasi dan nama paket di `modul/setup-akun.md`, dan skill mobile di
`referensi/skill-claude-code.md`.

PW95 (`frontend-web#26`, 10 Desember 2026, PR ke `main`): laman
publik `/unduh` untuk APK Android, dengan info versi dari `versi.json`
yang disajikan Caddy (AR108, `backend-js#27`); keputusan UA1a sampai
UA4a di `modul/unduh-android.md`. Rilis Android pindah dari Google Play
ke unduhan APK dari website, target Januari 2027 (Ridho, 10 Desember
2026). Syarat Android 7.0 dipastikan dari minSdk 24 APK (UA2a,
`frontend-flutter` PR #56).
Sesudah merge: laman dibuktikan membaca `versi.json` sungguhan begitu
Ridho merilis AR108 (`backend-js#28`), dan tayang bersama rilis web
untuk `frontend-flutter#32`. Tautan kebijakan privasi menyusul lewat
PW87 (`frontend-web#14`, UA1a). Uji di Windows: vitest 1528 lolos
dari 1529 di 170 berkas; yang gagal kelengkapan `IZIN_HALAMAN` (GR3a),
karena path Windows memakai `\`, juga di `main`, dan lolos di CI Linux.
Spec `unduh-android` 6 lolos, ditambah skenario `/unduh` di
`tampilan/label-pembaca-layar`.

PW92 (`frontend-web#20`, 11 Desember 2026): Catat Beban menampilkan
petunjuk Pengeluaran vs Belanja Stok di bawah pilihan kategori, dengan
tautan Belanja Stok bagi pemegang izinnya (BO8a), dan pembagian
kategori bawaan dicatat (BO9a, `modul/keuangan.md`). Spec kategori
bawaan menunggu AR103 (`referensi/utang-pengujian.md`).

PW96 (`frontend-web#29`, 11 Desember 2026): `docs:periksa` berjalan
langsung di checkout Windows: bash Git for Windows dipilih per
platform dan akhir baris CRLF dinormalkan di skrip (keputusan Nizar,
bukan `.gitattributes`; `inti/cara-kerja.md`).

**Serah terima (9 Desember 2026 malam):** Ridho membantu Ajis merilis
aplikasi mobile, sehingga web dipegang Nizar dan backend Yoga, lewat
tiket GitHub dan PR. Ridho memantau dan, sejak 10 Desember 2026,
menjadi admin yang memegang tiket `jenis:rilis` (rilis web lewat
`/lanjut-frontend-web`) serta tiket admin (akun, legal, domain, DNS,
email perusahaan). Prioritas rilis aplikasi kini unduhan APK dari
website POS, target Januari 2027; Google Play ditunda. Peran, label, papan
Project, alur branch dan PR, serta peta paket lama ke tiket ada di
`inti/tiket-dan-pr.md`. Antrean kerja kini tiket web terbuka:
`frontend-web#1` (PW80), `#2` (PW63), `#3` (PW78), `#4` (PW83), `#5`
(PW85), dan `#6` (pasang skill lalu keluarkan `.claude/skills`).
Laporan backend butir 199 sampai 210 menjadi tiket `backend-js#3`
sampai `#14` untuk Yoga. Sekalian dibuat: CI web (tsc, ESLint, vitest,
pemeriksa dokumen) di `.github/workflows/ci.yml`, template tiket dan
PR, `main` dilindungi (wajib PR, CI hijau, satu approval), dan skill
`/sisa-frontend-web` serta `/lanjut-frontend-web` di `.claude/skills/`
(`referensi/skill-claude-code.md`). PW63 dibatalkan sebelum kirim:
suite penuh terhenti di skenario 46 dari 890, sehingga belum ada hasil
uji untuk rilis (`frontend-web#2`). Pertama bagi Nizar: `frontend-web#6`.

PW84 selesai (`9f8a7ae`), dokumen saja, dari laporan sisa 9 Desember 2026 sesudah
PW81: ringkasan PW70, PW71, PW74 sampai PW77, dan PW79 dipindah ke
`arsip/catatan-putaran.md` lewat skrip pemindah, kalimat Keadaan di
bawah menyebut PW81 (uji saja) dan PW79 (konfigurasi kelompok per peran
saja), dan PW63 di `referensi/antrean-web.md` dinamai menurut isi
kodenya serta menyebut PW81. Backend tidak maju (`ec32023`). Tidak ada
lagi paket frontend Sekarang maupun Keputusan. Berikutnya: PW63 atas
izin pemilik proyek, diawali keputusan suite penuh ulang sebelum kirim
dan pemeriksaan commit backend yang berjalan di VPS.

PW81 selesai (`dbea3eb`), lewat dialog keputusan: web belum menyediakan
riwayat maupun koreksi absensi (AB7a, AB8a `modul/jadwal-shift.md`),
keduanya dilaporkan sebagai butir backend 209 dan 210 dan menjadi PW83
(Menunggu backend). Uji per peran absensi dengan data nyata setiap run
(AB9a, `tests/peran/absensi.spec.ts`, `referensi/peta-uji-peran.md`
Skenario PW81): per berkas dua kali lolos, 123 pemeriksaan cocok, tanpa
temuan web. Vitest 1499 lolos dari 169 berkas. Prinsip data uji reuse,
reduce, dan recycle dicatat di `inti/cara-kerja.md` (`b9a26fc`).
Tidak ada lagi paket frontend Sekarang maupun Keputusan; paket Menunggu
backend (PW78, PW80, PW83) tidak menahan rilis. Berikutnya menurut
Urutan rilis: PW63, dirilis Ridho lewat `frontend-web#2`, termasuk
keputusan suite penuh ulang sebelum kirim.

PW82 selesai (`89cd05f`), dokumen saja, dari laporan sisa 9 Desember
2026:
`referensi/utang-pengujian.md` disinkronkan (butir lunas ke arsip,
absensi PW81 di Menunggu keputusan, butir 203 sampai 207 di Menunggu
backend), tiga merah disengaja butir 207 dicatat di `inti/pengujian.md`,
dan rincian PW63 menyebut seluruh commit kode sesudah suite penuh PW62.
Urutan rilis (pemilik proyek, 9 Desember 2026): seluruh pekerjaan
frontend yang terbuka diselesaikan lebih dulu, baru PW63, agar yang
dikirim keadaan web terbaru (`referensi/antrean-web.md`, Urutan rilis).
PW81 sesudahnya selesai (`dbea3eb`); berikutnya PW63.

**Jadwal rilis (Ridho, 21 Desember 2026):** wajib rilis ke produksi
1 Januari 2027, pengujian di produksi 1 sampai 16 Januari 2027, dan
siap dipakai 16 Januari 2027 (`frontend-web#27`, `#2`).

**Keadaan (1 Januari 2027):** rilis web pertama selesai (PW63,
`frontend-web#2`). Produksi memuat web `d989ca12` sejak pukul 15.11 WIB
dan backend `e7596ef`, yang dirilis lebih dulu di sesi yang sama beserta
seed izin dan migrasinya (`backend-js#48`, `backend-js#38`). Diperiksa
Ridho di produksi: laman publik, diskon Owner dan kasir, role dari
templat General Manajer, dan satu transaksi kasir sampai Lunas. APK
v1.0.0 dan `versi.json` tayang di `/unduh` pada hari yang sama
(`frontend-flutter#32`). Rilis web berikutnya: kedua `frontend-web#75`
(sebelum 16 Januari 2027), lalu ketiga `frontend-web#99`.
Ringkasan PW15 sampai PW60, PW62, PW64, PW66 sampai PW77, dan PW79
dipindah ke
`arsip/catatan-putaran.md` (Status yang selesai, dipindah 2, 7, dan
9 Desember 2026); hasil setiap paket juga tercatat di `referensi/antrean-web.md`.

**Antrean pekerjaan:** sejak 9 Desember 2026 tiket GitHub
(`inti/tiket-dan-pr.md`), satu tiket per sesi lewat
`/lanjut-frontend-web <nomor issue>`. Sebelumnya
`referensi/antrean-web.md`, paket kecil berkode `PW01` sampai `PW85`.
Keadaan 1 Januari 2027; yang berlaku label dan papan tiket:

1. **Urutan kerja:** `frontend-web#27`, diatur Ridho.
2. **Suite e2e penuh dan per peran sebelum rilis:** dijalankan Nizar,
   lalu dilaporkan di tiket rilisnya (rilis pertama di `frontend-web#2`,
   24 Desember 2026).
3. **Rilis oleh Ridho:** PW63 (`frontend-web#2`) selesai 1 Januari 2027;
   berikutnya rilis kedua (`frontend-web#75`).
4. **Menunggu backend:** PW85 (tinggal butir 206, `#5`). PW83 (riwayat
   dan koreksi absensi, `frontend-web#4`) tidak lagi menunggu: butir 209
   dan 210 sudah di `yoga` `624ae20`, untuk rilis kedua.
   Backendnya sudah di produksi sejak 1 Januari 2027: PW99 (`/unduh`,
   `#38`) dan PW107 (perangkat sendiri, `#54`). PW109 (syarat layanan,
   `#57`) menunggu rilis kedua (`backend-js#67`). Langkah
   pertama setiap sesi tetap memeriksa apakah cabang backend maju; bila maju, baca
   `docs/klien/web.md` backend (catatan khusus web sejak AR86) lalu
   petakan paket baru di `referensi/antrean-web.md`. Backend dijalankan
   dengan env inline (`inti/pengujian.md`, Menjalankan layanan uji), dan
   kodenya tidak diubah dari sisi frontend:

   ```bash
   BE=~/Documents/backend-js; git -C "$BE" fetch --all --quiet; for r in ridho nizar yoga main; do echo "origin/$r mundur-maju:$(git -C "$BE" rev-list --left-right --count HEAD...origin/$r | tr '\t' ' ')"; done
   ```
5. **Ditunda sampai keadaan tertentu:** multi-outlet (jurnal stok,
   Kirim Barang, beban per lokasi, cakupan penjualan; bagian Utang kecil
   di bawah), aplikasi menerima intent dari browser (tombol Buka
   aplikasi, BA1a; `frontend-flutter#82`), dan pasca-MVP (struk dapur). Foto profil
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
`d989ca12` (PW63, 1 Januari 2027; sebelumnya `3d06c8f` dari PW55,
tersimpan sebagai `pos-frontend:sebelum-202701011511` untuk rollback).
Backend di VPS `e7596ef` sejak hari yang sama, dicek dari VPS. Rilis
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
  kredensial uji. Ini kerapian repo, bukan risiko keamanan (pemilik
  proyek, 9 Desember 2026): akun `toko@gmail.com` dan pengguna uji
  "E2E ..." hanya ada di basis data development lokal dan tidak ada di
  produksi, seluruh uji mengarah ke `localhost`, dan kredensial admin
  platform tidak masuk git (`.env.e2e`, PA5a). Rencananya (pemilik
  proyek, 7 November 2026, dicatat sebagai utang): isi `tests/`
  dipindah ke repo privat terpisah, misalnya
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
