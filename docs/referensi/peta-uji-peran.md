# Peta Uji per Peran Template Bawaan

Sifat perubahan: **Jarang**: diperbarui bila template bawaan, `IZIN_HALAMAN`, atau aturan tombol berubah.

Lapis referensi: kirim saat mengerjakan atau menjalankan kelompok pengujian per peran (PW61).

Pemetaan PW61, dibuat 5 Desember 2026 terhadap web `fc23726` (template
Supervisor sesudah PW65) dan backend `ec32023`. Sejak PW64 (6 Desember
2026) skenario umum di bawah diuji otomatis oleh kelompok per peran
(`npm run test:e2e:peran`, `inti/pengujian.md`); skenario khusus per
rute diuji di PW66 sampai PW77. Dokumen ini mencatat, untuk setiap
template bawaan di `lib/roleTemplates.ts`,
rute mana yang diuji terbuka atau ditolak dan skenario apa yang diuji di
setiap rute. Daftar rute dihitung dari `IZIN_HALAMAN` dan
`bolehBukaRute` (`lib/auth/permissions.ts`), bukan ditulis tangan.
Skenario aksi mengikuti aturan tombol di `features/*/izin.ts` dan
catatan `kontrak/izin-halaman.md`.

Singkatan rute: `D` untuk `/dashboard`, `O` untuk `/dashboard/outlet`,
dan `G` untuk `/dashboard/gudang`.

## Skenario umum

Berlaku untuk setiap rute terbuka, di samping skenario khusus rutenya:

- Laman tampil tanpa Akses ditolak dan tanpa pengalihan.
- Tidak ada respons 401 atau 403 dari backend selama laman dimuat.
- Menu sidebar menuju rute itu tampil, juga di layar HP (390 px).
- Tombol, kartu, dan tab yang izinnya tidak dipegang tidak tampil.

Berlaku untuk setiap rute ditolak:

- Laman menampilkan Akses ditolak atau dialihkan ke laman yang boleh.
- Tidak ada permintaan data laman itu ke backend.
- Menu sidebar menuju rute itu tidak tampil, juga di layar HP.

Berlaku sekali per peran: tujuan sesudah login (`D`), lonceng hanya
berisi pemberitahuan yang tindakannya boleh dibuka, dan Ganti pengguna.

## Ringkasan

| Template | Level | Izin | Rute terbuka | Rute ditolak | Skenario khusus |
|---|---|---|---|---|---|
| Guest | 5 | 6 | 5 | 101 | lihat catatan |
| Staff | 10 | 15 | 18 | 88 | 36 |
| Kasir | 20 | 41 | 35 | 71 | lihat catatan |
| Supervisor | 40 | 51 | 57 | 49 | lihat catatan |
| Manajer | 60 | 126 | 101 | 5 | lihat catatan |
| General Manajer | 80 | 143 | 104 | 2 | lihat catatan |

Jumlah rute 106: entri `IZIN_HALAMAN` ditambah `/dashboard`.

Angka di atas sesudah GR11a dan GR12a (PW72, 6 Desember 2026) dan TR8a
(PW67, 6 Desember 2026), serta GR6b (PW135, 29 Desember 2026; angkanya
dibuktikan uji per peran), `modul/akses.md`; tabel per peran di bawah
masih isi PW61, dengan perubahan berikut yang berlaku di atasnya:

- Guest: hanya `D`, `D/profil`, `O/penjualan`, `O/penjualan/[id]`, dan
  `O/keuangan/ringkasanLabaRugi` yang terbuka; rute lain di tabel Guest,
  termasuk akun kas, mutasi kas, arus kas, pembayaran per metode,
  Pengaturan Outlet, dan master reservasi, ditolak. Tombol Buat Penjualan
  tidak tampil.
- Kasir: terbuka tambahan `O/reservasi`, `O/reservasi/buatReservasi`,
  Aset, Tarif, dan Tipe Aset beserta form tambah dan ubahnya (tanpa
  Hapus), dan `O/membership` (anggota penuh, paket tanpa hapus). Dashboard
  outlet menampilkan kartu omzet, laba bersih, HPP, grafik, dan rincian
  venue. Laman Laporan tetap ditolak.
- Supervisor, Manajer, dan General Manajer: `O/membership` terbuka dengan
  anggota dan paket penuh.
- Kasir memegang `update-penjualan` sejak PW66 (TR7a, `modul/akses.md`):
  Finalisasi invoice Draft dan Void Draft atau Belum Bayar tanpa bayar.
- GR6b (PW135): Aset, Tarif, dan Tipe Aset ditolak bagi Staff dan
  Supervisor, dan Metode Pembayaran ditolak bagi Staff, sehingga baris
  "Daftar" keempatnya di tabel per peran dan Skenario PW67 dan PW70 tidak
  berlaku lagi bagi peran itu.
- Skenario khusus keenam rute PW66 (penjualan, pelanggan, membership)
  berlaku menurut bagian Skenario PW66 di bawah, yang mengoreksi baris
  tabel per peran untuk rute itu; reservasi, diskon, dan pengaturan
  toko menurut bagian Skenario PW70; SDM dan akses, Dashboard outlet,
  Profil, dan Ganti pengguna menurut bagian Skenario PW71; alur stok
  outlet lintas dokumen menurut bagian Skenario PW74.
- TR8a (PW67): Kasir memegang `buka-tutup-kasir` (wajib membuka kasir
  di aplikasi; rute Mesin Kasir dan Laporan Tutup Kasir tetap ditolak
  baginya). Supervisor memegang `read-sesi-kasir`, Manajer dan General
  Manajer `read-sesi-kasir` dan `kelola-perangkat-kasir`: keempat rute
  `O/keuangan/mesinKasir`, `O/keuangan/mesinKasir/[id]`,
  `O/keuangan/laporanTutupKasir`, dan `O/keuangan/laporanTutupKasir/[id]`
  terbuka bagi ketiganya, sehingga baris "Rute ditolak" Manajer dan
  General Manajer di bawah tidak lagi memuatnya.
- Skenario khusus kedua puluh rute PW67 berlaku menurut bagian Skenario
  PW67 di bawah, yang mengoreksi baris tabel per peran untuk rute itu.

## Guest

Rute terbuka (16) dan skenario khususnya:

| Rute | Skenario khusus |
|---|---|
| `D` | Mengarah ke laman pertama yang boleh dibuka (Dashboard outlet bila memegang read-dashboard-outlet, selain itu laman outlet pertama di sidebar, ruang gudang bagi lokasi kerja Gudang, atau Profil) |
| `D/profil` | Nama, peran, dan toko diri sendiri tampil; Ubah PIN diri sendiri berhasil |
| `O/penjualan` | Daftar terkunci ke outlet tenant (locationID dari /location/current); Filter, cari nomor referensi, dan paginasi server; Unduh daftar per bulan; Klik baris membuka detail |
| `O/penjualan/[id]` | Rincian item, pajak, diskon, Stok Keluar, dan riwayat pembayaran tampil |
| `O/keuangan/akunkas` | Daftar akun kas dan saldo |
| `O/keuangan/akunkas/pindahDana` | Tanpa izin bagian: keterangan izin per bagian, tanpa permintaan yang pasti 403 (DN1a) |
| `O/keuangan/mutasiArusKas` | Mutasi per akun berhalaman dengan filter dan ringkasan; Unduh mutasi |
| `O/keuangan/ringkasanLabaRugi` | Laba rugi periode berjalan dan pembanding; Kartu saldo menampilkan - tanpa read-akunkas; Unduh laporan |
| `O/keuangan/arusKas` | Laporan arus kas per periode; Pilihan akun di panel filter |
| `O/keuangan/pembayaranMetode` | Pembayaran per metode per periode; Unduh laporan |
| `O/reservasi/aset` | Daftar aset |
| `O/reservasi/tarif` | Daftar tarif |
| `O/reservasi/tipeAset` | Daftar tipe aset |
| `O/pengaturan` | Kartu sub-laman hanya menuju laman yang boleh dibuka |
| `O/pengaturan/metodePembayaran` | Daftar metode pembayaran |
| `O/pengaturan/toko` | Informasi toko tampil |

Rute ditolak (90): seluruh rute lain di luar tabel di atas.

Rute gudang yang lolos `IZIN_HALAMAN` tetapi ditolak layout gudang karena template tidak memegang `read-dashboard-gudang`: `G`. Di rute ini juga diuji sidebar tidak menampilkan menu gudang (`modul/akses.md`, Utang terbuka).

## Staff

Rute terbuka (22) dan skenario khususnya:

| Rute | Skenario khusus |
|---|---|
| `D` | Mengarah ke laman pertama yang boleh dibuka (Dashboard outlet bila memegang read-dashboard-outlet, selain itu laman outlet pertama di sidebar, ruang gudang bagi lokasi kerja Gudang, atau Profil) |
| `D/profil` | Nama, peran, dan toko diri sendiri tampil; Ubah PIN diri sendiri berhasil |
| `O` | Kartu transaksi hari ini tampil; Status Venue tampil; Panel yang izinnya tidak dipegang tidak dipasang dan tidak meminta data |
| `O/penjualan` | Daftar terkunci ke outlet tenant (locationID dari /location/current); Filter, cari nomor referensi, dan paginasi server; Unduh daftar per bulan; Klik baris membuka detail |
| `O/penjualan/[id]` | Rincian item, pajak, diskon, Stok Keluar, dan riwayat pembayaran tampil |
| `O/keuangan/akunkas/pindahDana` | Tanpa izin bagian: keterangan izin per bagian, tanpa permintaan yang pasti 403 (DN1a) |
| `O/reservasi/aset` | Daftar aset |
| `O/reservasi/tarif` | Daftar tarif |
| `O/reservasi/tipeAset` | Daftar tipe aset |
| `O/pengaturan` | Kartu sub-laman hanya menuju laman yang boleh dibuka |
| `O/pengaturan/metodePembayaran` | Daftar metode pembayaran |
| `O/pengaturan/toko` | Informasi toko tampil |
| `O/inventaris/produk` | Daftar produk dengan tab Stok Kritis |
| `O/inventaris/kategori` | Daftar kategori |
| `O/inventaris/bahanBaku` | Daftar bahan baku outlet tenant |
| `O/inventaris/stok` | Stok outlet tenant dengan tab Stok Kritis; Ubah batas minimum sampai tersimpan; Sesuaikan stok sampai jurnal stok tercatat |
| `O/inventaris/stockOpname` | Daftar opname outlet tenant; Tombol Buat Opname tampil; Unduh daftar |
| `O/inventaris/stockOpname/buatStockOpname` | Buat opname outlet sampai DRAFT tersimpan |
| `O/inventaris/stockOpname/[id]` | Rincian opname; Simpan hitungan dan ajukan (SUBMITTED); Dokumen ruang gudang ditolak di ruang outlet |
| `O/inventaris/stockAdjustment` | Daftar adjustment lokasi Outlet saja |
| `O/inventaris/stockAdjustment/[id]` | Rincian adjustment, sumber dokumen; Dokumen ruang gudang ditolak |
| `O/inventaris/jurnalStok` | Jurnal outlet tenant dengan cari dan periode; Unduh jurnal |

Rute ditolak (84): seluruh rute lain di luar tabel di atas.

Rute gudang yang lolos `IZIN_HALAMAN` tetapi ditolak layout gudang karena template tidak memegang `read-dashboard-gudang`: `G`, `G/stockOpname`, `G/stockOpname/[id]`. Di rute ini juga diuji sidebar tidak menampilkan menu gudang (`modul/akses.md`, Utang terbuka).

## Kasir

Rute terbuka (26) dan skenario khususnya:

| Rute | Skenario khusus |
|---|---|
| `D` | Mengarah ke laman pertama yang boleh dibuka (Dashboard outlet bila memegang read-dashboard-outlet, selain itu laman outlet pertama di sidebar, ruang gudang bagi lokasi kerja Gudang, atau Profil) |
| `D/profil` | Nama, peran, dan toko diri sendiri tampil; Ubah PIN diri sendiri berhasil |
| `O` | Kartu transaksi hari ini tampil; Status Venue tampil; Panel yang izinnya tidak dipegang tidak dipasang dan tidak meminta data |
| `O/penjualan` | Daftar terkunci ke outlet tenant (locationID dari /location/current); Filter, cari nomor referensi, dan paginasi server; Tombol Buat Penjualan tampil; Unduh daftar per bulan; Klik baris membuka detail |
| `O/penjualan/buatPenjualan` | Buat penjualan tunai sampai PAID, stok berkurang; Simpan sebagai draft atau invoice tanpa bayar; Pilih pelanggan dan diskon aktif |
| `O/penjualan/[id]` | Rincian item, pajak, diskon, Stok Keluar, dan riwayat pembayaran tampil; Bayar penjualan UNPAID atau PARTIAL; Finalisasi invoice DRAFT; Void DRAFT atau UNPAID tanpa bayar (TR7a) |
| `O/penjualan/[id]/pembayaran` | Terima pembayaran tunai dengan uang diterima dan kembalian, status berubah; Pembayaran non-tunai memilih metode |
| `O/keuangan/akunkas/pindahDana` | Tanpa izin bagian: keterangan izin per bagian, tanpa permintaan yang pasti 403 (DN1a) |
| `O/pelanggan` | Daftar pelanggan dengan cari; Tambah pelanggan; Ubah pelanggan |
| `O/reservasi/aset` | Daftar aset |
| `O/reservasi/tarif` | Daftar tarif |
| `O/reservasi/tipeAset` | Daftar tipe aset |
| `O/pengaturan` | Kartu sub-laman hanya menuju laman yang boleh dibuka |
| `O/pengaturan/pajak` | Daftar pajak |
| `O/pengaturan/metodePembayaran` | Daftar metode pembayaran |
| `O/pengaturan/toko` | Informasi toko tampil |
| `O/inventaris/produk` | Daftar produk dengan tab Stok Kritis |
| `O/inventaris/kategori` | Daftar kategori |
| `O/inventaris/bahanBaku` | Daftar bahan baku outlet tenant |
| `O/inventaris/stok` | Stok outlet tenant dengan tab Stok Kritis; Ubah batas minimum sampai tersimpan; Sesuaikan stok sampai jurnal stok tercatat |
| `O/inventaris/stockOpname` | Daftar opname outlet tenant; Tombol Buat Opname tampil; Unduh daftar |
| `O/inventaris/stockOpname/buatStockOpname` | Buat opname outlet sampai DRAFT tersimpan |
| `O/inventaris/stockOpname/[id]` | Rincian opname; Simpan hitungan dan ajukan (SUBMITTED); Dokumen ruang gudang ditolak di ruang outlet |
| `O/inventaris/stockAdjustment` | Daftar adjustment lokasi Outlet saja |
| `O/inventaris/stockAdjustment/[id]` | Rincian adjustment, sumber dokumen; Dokumen ruang gudang ditolak |
| `O/inventaris/jurnalStok` | Jurnal outlet tenant dengan cari dan periode; Unduh jurnal |

Rute ditolak (80): seluruh rute lain di luar tabel di atas.

Rute gudang yang lolos `IZIN_HALAMAN` tetapi ditolak layout gudang karena template tidak memegang `read-dashboard-gudang`: `G`, `G/stockOpname`, `G/stockOpname/[id]`. Di rute ini juga diuji sidebar tidak menampilkan menu gudang (`modul/akses.md`, Utang terbuka).

## Supervisor

Rute terbuka (55) dan skenario khususnya:

| Rute | Skenario khusus |
|---|---|
| `D` | Mengarah ke laman pertama yang boleh dibuka (Dashboard outlet bila memegang read-dashboard-outlet, selain itu laman outlet pertama di sidebar, ruang gudang bagi lokasi kerja Gudang, atau Profil) |
| `D/profil` | Nama, peran, dan toko diri sendiri tampil; Ubah PIN diri sendiri berhasil |
| `O` | Kartu Omzet dan laba tampil; Kartu transaksi hari ini tampil; Status Venue tampil; Panel Status Staf tampil; Panel yang izinnya tidak dipegang tidak dipasang dan tidak meminta data |
| `O/penjualan` | Daftar terkunci ke outlet tenant (locationID dari /location/current); Filter, cari nomor referensi, dan paginasi server; Tombol Buat Penjualan tampil; Unduh daftar per bulan; Klik baris membuka detail |
| `O/penjualan/buatPenjualan` | Buat penjualan tunai sampai PAID, stok berkurang; Simpan sebagai draft atau invoice tanpa bayar; Pilih pelanggan dan diskon aktif |
| `O/penjualan/[id]` | Rincian item, pajak, diskon, Stok Keluar, dan riwayat pembayaran tampil; Bayar penjualan UNPAID atau PARTIAL; Finalisasi invoice DRAFT; Void DRAFT atau UNPAID tanpa bayar; Batalkan pembayaran PAID |
| `O/penjualan/[id]/pembayaran` | Terima pembayaran tunai dengan uang diterima dan kembalian, status berubah; Pembayaran non-tunai memilih metode |
| `O/keuangan/akunkas/pindahDana` | Tanpa izin bagian: keterangan izin per bagian, tanpa permintaan yang pasti 403 (DN1a) |
| `O/keuangan/ringkasanLabaRugi` | Laba rugi periode berjalan dan pembanding; Kartu saldo menampilkan - tanpa read-akunkas; Unduh laporan |
| `O/keuangan/arusKas` | Laporan arus kas per periode |
| `O/keuangan/pembayaranMetode` | Pembayaran per metode per periode; Unduh laporan |
| `O/pelanggan` | Daftar pelanggan dengan cari; Tambah pelanggan; Ubah pelanggan |
| `O/reservasi/aset` | Daftar aset |
| `O/reservasi/tarif` | Daftar tarif |
| `O/reservasi/tipeAset` | Daftar tipe aset |
| `O/pengaturan` | Kartu sub-laman hanya menuju laman yang boleh dibuka |
| `O/pengaturan/pajak` | Daftar pajak |
| `O/pengaturan/metodePembayaran` | Daftar metode pembayaran |
| `O/pengaturan/toko` | Informasi toko tampil; Kartu lokasi outlet tampil |
| `O/inventaris/produk` | Daftar produk dengan tab Stok Kritis |
| `O/inventaris/kategori` | Daftar kategori |
| `O/inventaris/bahanBaku` | Daftar bahan baku outlet tenant |
| `O/inventaris/stok` | Stok outlet tenant dengan tab Stok Kritis; Ubah batas minimum sampai tersimpan; Sesuaikan stok sampai jurnal stok tercatat |
| `O/inventaris/stockOpname` | Daftar opname outlet tenant; Tombol Buat Opname tampil; Unduh daftar |
| `O/inventaris/stockOpname/buatStockOpname` | Buat opname outlet sampai DRAFT tersimpan |
| `O/inventaris/stockOpname/[id]` | Rincian opname; Simpan hitungan dan ajukan (SUBMITTED); Dokumen ruang gudang ditolak di ruang outlet |
| `O/inventaris/stockAdjustment` | Daftar adjustment lokasi Outlet saja |
| `O/inventaris/stockAdjustment/[id]` | Rincian adjustment, sumber dokumen; Dokumen ruang gudang ditolak |
| `O/inventaris/jurnalStok` | Jurnal outlet tenant dengan cari dan periode; Unduh jurnal |
| `O/inventaris/pengajuanStok` | Daftar pengajuan per tab; Tombol Buat Pengajuan tampil |
| `O/inventaris/pengajuanStok/buatPengajuan` | Buat pengajuan DRAFT lalu submit |
| `O/inventaris/pengajuanStok/[id]` | Rincian pengajuan; Ubah DRAFT |
| `O/inventaris/pengajuanStok/[id]/edit` | Ubah pengajuan DRAFT sampai tersimpan |
| `O/inventaris/pembelianStok` | Daftar pembelian outlet |
| `O/inventaris/pembelianStok/[id]` | Rincian pembelian |
| `O/jadwal` | Kalender jadwal outlet |
| `O/pola-roster` | Daftar pola roster |
| `O/shift` | Daftar shift |
| `O/rekap-absensi` | Rekap absensi per bulan; Unduh rekap |
| `G` | Ruang gudang terbuka hanya dengan read-dashboard-gudang; tanpa itu dialihkan; Kartu pengajuan; Stok kritis gudang; Panel jurnal |
| `G/inventaris` | Stok gudang dengan tab Stok Kritis; Tambah barang dari master; Ubah batas minimum; Sesuaikan stok |
| `G/jurnalStok` | Jurnal gudang dengan cari dan periode |
| `G/stockOpname` | Daftar opname gudang; Tombol Buat Opname Gudang tampil |
| `G/stockOpname/buatStockOpname` | Buat opname gudang sampai DRAFT tersimpan |
| `G/stockOpname/[id]` | Rincian opname; Simpan hitungan dan ajukan |
| `G/stockAdjustment` | Daftar adjustment lokasi Gudang saja |
| `G/stockAdjustment/[id]` | Rincian adjustment; Dokumen ruang outlet ditolak |
| `G/pengajuanStok` | Pengajuan masuk per tab sesuai izin (statusTerlihat) |
| `G/pengajuanStok/[id]` | Rincian pengajuan |
| `G/pembelianStok` | Daftar pembelian gudang |
| `G/pembelianStok/[id]` | Rincian pembelian |
| `G/jadwal` | Kalender jadwal gudang |
| `G/shift` | Daftar shift gudang |
| `G/pola-roster` | Daftar pola roster gudang |
| `G/pengaturan` | Profil gudang |

Rute ditolak (51): seluruh rute lain di luar tabel di atas.

## Manajer

Rute terbuka (96) dan skenario khususnya:

| Rute | Skenario khusus |
|---|---|
| `D` | Mengarah ke laman pertama yang boleh dibuka (Dashboard outlet bila memegang read-dashboard-outlet, selain itu laman outlet pertama di sidebar, ruang gudang bagi lokasi kerja Gudang, atau Profil) |
| `D/profil` | Nama, peran, dan toko diri sendiri tampil; Ubah PIN diri sendiri berhasil |
| `O` | Kartu Omzet dan laba tampil; Kartu transaksi hari ini tampil; Status Venue tampil; Rincian venue (booking hari ini) tampil; Panel Status Staf tampil; Panel izin cuti tampil; Panel yang izinnya tidak dipegang tidak dipasang dan tidak meminta data |
| `O/penjualan` | Daftar terkunci ke outlet tenant (locationID dari /location/current); Filter, cari nomor referensi, dan paginasi server; Tombol Buat Penjualan tampil; Unduh daftar per bulan; Klik baris membuka detail |
| `O/penjualan/buatPenjualan` | Buat penjualan tunai sampai PAID, stok berkurang; Simpan sebagai draft atau invoice tanpa bayar; Pilih pelanggan dan diskon aktif |
| `O/penjualan/[id]` | Rincian item, pajak, diskon, Stok Keluar, dan riwayat pembayaran tampil; Bayar penjualan UNPAID atau PARTIAL; Finalisasi invoice DRAFT; Void DRAFT atau UNPAID tanpa bayar; Hapus DRAFT; Batalkan pembayaran PAID; Rincian booking tampil |
| `O/penjualan/[id]/pembayaran` | Terima pembayaran tunai dengan uang diterima dan kembalian, status berubah; Pembayaran non-tunai memilih metode |
| `O/pengeluaran` | Daftar beban berhalaman dengan filter; Tombol Catat Beban tampil; Void beban; Nama akun kas dan kategori tampil |
| `O/pengeluaran/catatBeban` | Catat beban sampai tersimpan dan saldo akun berkurang |
| `O/keuangan/akunkas` | Daftar akun kas dan saldo; Tombol Tambah Akun tampil; Ubah dan nonaktifkan akun; Tombol Pindah Dana tampil |
| `O/keuangan/akunkas/buatAkunKas` | Buat akun kas sampai tersimpan |
| `O/keuangan/akunkas/[id]/ubah` | Ubah nama dan nonaktifkan akun kas |
| `O/keuangan/akunkas/pindahDana` | Tanpa izin bagian: keterangan izin per bagian, tanpa permintaan yang pasti 403 (DN1a); Pindah dana antar akun sampai saldo kedua akun berubah; Riwayat pindah dana tampil; Batalkan pindah dana |
| `O/keuangan/mutasiArusKas` | Mutasi per akun berhalaman dengan filter dan ringkasan; Unduh mutasi |
| `O/keuangan/ringkasanLabaRugi` | Laba rugi periode berjalan dan pembanding; Kartu saldo menampilkan - tanpa read-akunkas; Unduh laporan |
| `O/keuangan/arusKas` | Laporan arus kas per periode; Pilihan akun di panel filter |
| `O/keuangan/pembayaranMetode` | Pembayaran per metode per periode; Unduh laporan |
| `O/keuangan/belanjaStok` | Ringkasan dan daftar belanja stok; Catat pembelian dari Belanja Stok |
| `O/pelanggan` | Daftar pelanggan dengan cari; Tambah pelanggan; Ubah pelanggan; Hapus pelanggan bukan bawaan |
| `O/reservasi` | Timeline booking per aset dan tanggal; Tombol Buat Reservasi tampil; Tandai Selesai booking Aktif yang dibayar |
| `O/reservasi/buatReservasi` | Buat reservasi sampai booking dan penjualannya tersimpan |
| `O/reservasi/aset` | Daftar aset; Tombol tambah aset tampil; Ubah aset |
| `O/reservasi/aset/buatAset` | Buat aset sampai tersimpan |
| `O/reservasi/aset/[id]/edit` | Ubah aset sampai tersimpan |
| `O/reservasi/tarif` | Daftar tarif; Tombol tambah tarif tampil; Ubah tarif |
| `O/reservasi/tarif/buatTarif` | Buat tarif sampai tersimpan |
| `O/reservasi/tarif/[id]/edit` | Ubah tarif sampai tersimpan |
| `O/reservasi/tipeAset` | Daftar tipe aset; Tombol tambah tipe aset tampil; Ubah tipe aset |
| `O/reservasi/tipeAset/buatTipeAset` | Buat tipe aset sampai tersimpan |
| `O/reservasi/tipeAset/[id]/edit` | Ubah tipe aset sampai tersimpan |
| `O/diskon` | Daftar diskon dengan filter; Tambah diskon; Ubah, aktifkan, dan nonaktifkan diskon |
| `O/pengaturan` | Kartu sub-laman hanya menuju laman yang boleh dibuka |
| `O/pengaturan/pajak` | Daftar pajak; Tambah pajak; Ubah pajak; Hapus pajak; Pasang dan lepas pajak produk |
| `O/pengaturan/metodePembayaran` | Daftar metode pembayaran; Tombol tambah metode tampil; Ubah metode |
| `O/pengaturan/metodePembayaran/buatMetodePembayaran` | Buat metode pembayaran dengan akun tujuan sampai tersimpan |
| `O/pengaturan/metodePembayaran/[id]` | Ubah metode pembayaran sampai tersimpan; Pindah akun tujuan |
| `O/pengaturan/kategoriBeban` | Daftar kategori beban; Tambah kategori; Ganti nama; Hapus kategori |
| `O/pengaturan/roles` | Daftar posisi dan jumlah izin; Posisi berlevel setara atau lebih tinggi tidak dapat diubah |
| `O/pengaturan/toko` | Informasi toko tampil; Kartu lokasi outlet tampil; Simpan lokasi outlet |
| `O/pengguna` | Daftar pengguna ruang outlet; Isian lokasi kerja tampil; Absensi staf tampil |
| `O/inventaris/produk` | Daftar produk dengan tab Stok Kritis; Tombol Tambah Produk tampil; Ubah produk; Hapus produk |
| `O/inventaris/produk/buatProduk` | Buat produk sampai tersimpan; Resep bahan baku; Stok awal di outlet |
| `O/inventaris/produk/[id]/edit` | Ubah produk sampai tersimpan |
| `O/inventaris/kategori` | Daftar kategori; Tambah kategori; Ubah kategori; Hapus kategori tanpa produk |
| `O/inventaris/bahanBaku` | Daftar bahan baku outlet tenant; Tambah Bahan Baru tampil; Edit bahan; Hapus bahan tanpa riwayat |
| `O/inventaris/bahanBaku/buatBahanBaku` | Buat bahan baku dengan stok awal sampai tersimpan |
| `O/inventaris/bahanBaku/[id]/edit` | Ubah bahan baku sampai tersimpan |
| `O/inventaris/stok` | Stok outlet tenant dengan tab Stok Kritis; Ubah batas minimum sampai tersimpan; Sesuaikan stok sampai jurnal stok tercatat |
| `O/inventaris/stockOpname` | Daftar opname outlet tenant; Tombol Buat Opname tampil; Unduh daftar |
| `O/inventaris/stockOpname/buatStockOpname` | Buat opname outlet sampai DRAFT tersimpan |
| `O/inventaris/stockOpname/[id]` | Rincian opname; Simpan hitungan dan ajukan (SUBMITTED); Setujui, tolak, dan batalkan; Dokumen ruang gudang ditolak di ruang outlet |
| `O/inventaris/stockAdjustment` | Daftar adjustment lokasi Outlet saja |
| `O/inventaris/stockAdjustment/[id]` | Rincian adjustment, sumber dokumen; Dokumen ruang gudang ditolak |
| `O/inventaris/jurnalStok` | Jurnal outlet tenant dengan cari dan periode; Unduh jurnal |
| `O/inventaris/pengajuanStok` | Daftar pengajuan per tab; Tombol Buat Pengajuan tampil |
| `O/inventaris/pengajuanStok/buatPengajuan` | Buat pengajuan DRAFT lalu submit |
| `O/inventaris/pengajuanStok/[id]` | Rincian pengajuan; Ubah DRAFT; Setujui dan tolak |
| `O/inventaris/pengajuanStok/[id]/edit` | Ubah pengajuan DRAFT sampai tersimpan |
| `O/inventaris/penerimaanBarang` | Surat jalan menuju outlet |
| `O/inventaris/penerimaanBarang/[id]` | Rincian surat jalan; Terima surat jalan DIKIRIM sampai stok outlet bertambah |
| `O/inventaris/pengirimanBarang` | Surat jalan dari outlet (pengembalian ke gudang); Buat kiriman |
| `O/inventaris/pengirimanBarang/[id]` | Rincian surat jalan; Kirim PENDING; Revisi PENDING |
| `O/inventaris/pengirimanBarang/[id]/edit` | Revisi surat jalan sampai tersimpan |
| `O/inventaris/pembelianStok` | Daftar pembelian outlet; Tombol Catat Pembelian tampil |
| `O/inventaris/pembelianStok/[id]` | Rincian pembelian; Ubah info; Hapus pembelian |
| `O/inventaris/pembelianStok/catatPembelian` | Catat pembelian sampai stok outlet bertambah dan saldo berkurang |
| `O/jadwal` | Kalender jadwal outlet; Isi sel kosong; Ubah sel berisi; Hapus jadwal; Tombol Generate tampil |
| `O/jadwal/generate` | Generate jadwal dari pola roster sampai tersimpan |
| `O/pola-roster` | Daftar pola roster; Tambah pola; Ubah pola; Hapus pola |
| `O/shift` | Daftar shift; Tambah shift; Ubah shift; Nonaktifkan shift |
| `O/rekap-absensi` | Rekap absensi per bulan; Unduh rekap |
| `G` | Ruang gudang terbuka hanya dengan read-dashboard-gudang; tanpa itu dialihkan; Kartu pengajuan; Stok kritis gudang; Panel jurnal |
| `G/inventaris` | Stok gudang dengan tab Stok Kritis; Tambah barang dari master; Ubah batas minimum; Sesuaikan stok |
| `G/jurnalStok` | Jurnal gudang dengan cari dan periode |
| `G/stockOpname` | Daftar opname gudang; Tombol Buat Opname Gudang tampil |
| `G/stockOpname/buatStockOpname` | Buat opname gudang sampai DRAFT tersimpan |
| `G/stockOpname/[id]` | Rincian opname; Simpan hitungan dan ajukan; Setujui, tolak, dan batalkan |
| `G/stockAdjustment` | Daftar adjustment lokasi Gudang saja |
| `G/stockAdjustment/[id]` | Rincian adjustment; Dokumen ruang outlet ditolak |
| `G/pengajuanStok` | Pengajuan masuk per tab sesuai izin (statusTerlihat) |
| `G/pengajuanStok/[id]` | Rincian pengajuan; Setujui dan tolak; Buat surat jalan dari pengajuan disetujui |
| `G/transferStok` | Daftar surat jalan gudang |
| `G/transferStok/[id]` | Rincian surat jalan; Kirim PENDING sampai stok gudang berkurang; Revisi PENDING |
| `G/pembelianStok` | Daftar pembelian gudang; Tombol Catat Pembelian tampil |
| `G/pembelianStok/[id]` | Rincian pembelian; Ubah info; Hapus pembelian |
| `G/pembelianStok/catatPembelian` | Catat pembelian gudang sampai stok gudang bertambah |
| `G/transferStok/[id]/edit` | Revisi surat jalan sampai tersimpan |
| `G/pengirimanStok` | Surat jalan keluar gudang |
| `G/penerimaanStok` | Surat jalan masuk gudang (pengembalian outlet) |
| `G/penerimaanStok/[id]` | Rincian; Terima pengembalian sampai stok gudang bertambah |
| `G/jadwal` | Kalender jadwal gudang; Isi, ubah, dan hapus jadwal |
| `G/jadwal/generate` | Generate jadwal gudang sampai tersimpan |
| `G/shift` | Daftar shift gudang; Tambah, ubah, dan nonaktifkan shift |
| `G/pola-roster` | Daftar pola roster gudang; Tambah, ubah, dan hapus pola |
| `G/pengguna` | Daftar pengguna ruang gudang |
| `G/pengaturan` | Profil gudang; Ubah profil gudang |

Rute ditolak (10): `O/keuangan/mesinKasir`, `O/keuangan/mesinKasir/[id]`, `O/keuangan/laporanTutupKasir`, `O/keuangan/laporanTutupKasir/[id]`, `O/membership`, `O/pengaturan/roles/buatRole`, `O/pengaturan/roles/buatRole/kostum`, `O/pengaturan/roles/[id]/edit`, `O/pengaturan/langganan`, `O/pengaturan/akun`.

## General Manajer

Rute terbuka (99) dan skenario khususnya:

| Rute | Skenario khusus |
|---|---|
| `D` | Mengarah ke laman pertama yang boleh dibuka (Dashboard outlet bila memegang read-dashboard-outlet, selain itu laman outlet pertama di sidebar, ruang gudang bagi lokasi kerja Gudang, atau Profil) |
| `D/profil` | Nama, peran, dan toko diri sendiri tampil; Ubah PIN diri sendiri berhasil |
| `O` | Kartu Omzet dan laba tampil; Kartu transaksi hari ini tampil; Status Venue tampil; Rincian venue (booking hari ini) tampil; Panel Status Staf tampil; Panel izin cuti tampil; Panel yang izinnya tidak dipegang tidak dipasang dan tidak meminta data |
| `O/penjualan` | Semua Outlet tanpa locationID, dengan pemilih lokasi (akses-lintas-outlet); Filter, cari nomor referensi, dan paginasi server; Tombol Buat Penjualan tampil; Unduh daftar per bulan; Klik baris membuka detail |
| `O/penjualan/buatPenjualan` | Buat penjualan tunai sampai PAID, stok berkurang; Simpan sebagai draft atau invoice tanpa bayar; Pilih pelanggan dan diskon aktif |
| `O/penjualan/[id]` | Rincian item, pajak, diskon, Stok Keluar, dan riwayat pembayaran tampil; Bayar penjualan UNPAID atau PARTIAL; Finalisasi invoice DRAFT; Void DRAFT atau UNPAID tanpa bayar; Hapus DRAFT; Batalkan pembayaran PAID; Rincian booking tampil |
| `O/penjualan/[id]/pembayaran` | Terima pembayaran tunai dengan uang diterima dan kembalian, status berubah; Pembayaran non-tunai memilih metode |
| `O/pengeluaran` | Daftar beban berhalaman dengan filter; Tombol Catat Beban tampil; Void beban; Nama akun kas dan kategori tampil |
| `O/pengeluaran/catatBeban` | Catat beban sampai tersimpan dan saldo akun berkurang |
| `O/keuangan/akunkas` | Daftar akun kas dan saldo; Tombol Tambah Akun tampil; Ubah dan nonaktifkan akun; Tombol Pindah Dana tampil |
| `O/keuangan/akunkas/buatAkunKas` | Buat akun kas sampai tersimpan |
| `O/keuangan/akunkas/[id]/ubah` | Ubah nama dan nonaktifkan akun kas |
| `O/keuangan/akunkas/pindahDana` | Tanpa izin bagian: keterangan izin per bagian, tanpa permintaan yang pasti 403 (DN1a); Pindah dana antar akun sampai saldo kedua akun berubah; Riwayat pindah dana tampil; Batalkan pindah dana |
| `O/keuangan/mutasiArusKas` | Mutasi per akun berhalaman dengan filter dan ringkasan; Unduh mutasi |
| `O/keuangan/ringkasanLabaRugi` | Laba rugi periode berjalan dan pembanding; Kartu saldo menampilkan - tanpa read-akunkas; Unduh laporan |
| `O/keuangan/arusKas` | Laporan arus kas per periode; Pilihan akun di panel filter |
| `O/keuangan/pembayaranMetode` | Pembayaran per metode per periode; Unduh laporan |
| `O/keuangan/belanjaStok` | Ringkasan dan daftar belanja stok; Catat pembelian dari Belanja Stok |
| `O/pelanggan` | Daftar pelanggan dengan cari; Tambah pelanggan; Ubah pelanggan; Hapus pelanggan bukan bawaan |
| `O/reservasi` | Timeline booking per aset dan tanggal; Tombol Buat Reservasi tampil; Tandai Selesai booking Aktif yang dibayar |
| `O/reservasi/buatReservasi` | Buat reservasi sampai booking dan penjualannya tersimpan |
| `O/reservasi/aset` | Daftar aset; Tombol tambah aset tampil; Ubah aset; Hapus aset |
| `O/reservasi/aset/buatAset` | Buat aset sampai tersimpan |
| `O/reservasi/aset/[id]/edit` | Ubah aset sampai tersimpan |
| `O/reservasi/tarif` | Daftar tarif; Tombol tambah tarif tampil; Ubah tarif; Hapus tarif |
| `O/reservasi/tarif/buatTarif` | Buat tarif sampai tersimpan |
| `O/reservasi/tarif/[id]/edit` | Ubah tarif sampai tersimpan |
| `O/reservasi/tipeAset` | Daftar tipe aset; Tombol tambah tipe aset tampil; Ubah tipe aset; Hapus tipe aset |
| `O/reservasi/tipeAset/buatTipeAset` | Buat tipe aset sampai tersimpan |
| `O/reservasi/tipeAset/[id]/edit` | Ubah tipe aset sampai tersimpan |
| `O/diskon` | Daftar diskon dengan filter; Tambah diskon; Ubah, aktifkan, dan nonaktifkan diskon |
| `O/pengaturan` | Kartu sub-laman hanya menuju laman yang boleh dibuka |
| `O/pengaturan/pajak` | Daftar pajak; Tambah pajak; Ubah pajak; Hapus pajak; Pasang dan lepas pajak produk |
| `O/pengaturan/metodePembayaran` | Daftar metode pembayaran; Tombol tambah metode tampil; Ubah metode |
| `O/pengaturan/metodePembayaran/buatMetodePembayaran` | Buat metode pembayaran dengan akun tujuan sampai tersimpan |
| `O/pengaturan/metodePembayaran/[id]` | Ubah metode pembayaran sampai tersimpan; Pindah akun tujuan |
| `O/pengaturan/kategoriBeban` | Daftar kategori beban; Tambah kategori; Ganti nama; Hapus kategori |
| `O/pengaturan/roles` | Daftar posisi dan jumlah izin; Tombol Buat posisi tampil; Ubah posisi; Hapus posisi; Posisi berlevel setara atau lebih tinggi tidak dapat diubah |
| `O/pengaturan/roles/buatRole` | Buat posisi dari template sampai tersimpan |
| `O/pengaturan/roles/buatRole/kostum` | Buat posisi kostum sampai tersimpan |
| `O/pengaturan/roles/[id]/edit` | Ubah izin posisi sampai tersimpan |
| `O/pengaturan/toko` | Informasi toko tampil; Ubah informasi toko; Kartu lokasi outlet tampil; Simpan lokasi outlet |
| `O/pengguna` | Daftar pengguna ruang outlet; Tambah pengguna; Ubah pengguna berlevel lebih rendah; Hapus pengguna berlevel lebih rendah; Isian lokasi kerja tampil; Peringatan lokasi kerja Outlet untuk peran kelola stok (TR3a); Absensi staf tampil |
| `O/inventaris/produk` | Daftar produk dengan tab Stok Kritis; Tombol Tambah Produk tampil; Ubah produk; Hapus produk |
| `O/inventaris/produk/buatProduk` | Buat produk sampai tersimpan; Resep bahan baku; Stok awal di outlet |
| `O/inventaris/produk/[id]/edit` | Ubah produk sampai tersimpan |
| `O/inventaris/kategori` | Daftar kategori; Tambah kategori; Ubah kategori; Hapus kategori tanpa produk |
| `O/inventaris/bahanBaku` | Daftar bahan baku outlet tenant; Tambah Bahan Baru tampil; Edit bahan; Hapus bahan tanpa riwayat |
| `O/inventaris/bahanBaku/buatBahanBaku` | Buat bahan baku dengan stok awal sampai tersimpan |
| `O/inventaris/bahanBaku/[id]/edit` | Ubah bahan baku sampai tersimpan |
| `O/inventaris/stok` | Stok outlet tenant dengan tab Stok Kritis; Pemilih lokasi; Ubah batas minimum sampai tersimpan; Sesuaikan stok sampai jurnal stok tercatat |
| `O/inventaris/stockOpname` | Daftar opname outlet tenant; Tombol Buat Opname tampil; Unduh daftar |
| `O/inventaris/stockOpname/buatStockOpname` | Buat opname outlet sampai DRAFT tersimpan |
| `O/inventaris/stockOpname/[id]` | Rincian opname; Simpan hitungan dan ajukan (SUBMITTED); Setujui, tolak, dan batalkan; Dokumen ruang gudang ditolak di ruang outlet |
| `O/inventaris/stockAdjustment` | Daftar adjustment lokasi Outlet saja |
| `O/inventaris/stockAdjustment/[id]` | Rincian adjustment, sumber dokumen; Dokumen ruang gudang ditolak |
| `O/inventaris/jurnalStok` | Jurnal outlet tenant dengan cari dan periode; Unduh jurnal |
| `O/inventaris/pengajuanStok` | Daftar pengajuan per tab; Tombol Buat Pengajuan tampil |
| `O/inventaris/pengajuanStok/buatPengajuan` | Buat pengajuan DRAFT lalu submit |
| `O/inventaris/pengajuanStok/[id]` | Rincian pengajuan; Ubah DRAFT; Setujui dan tolak |
| `O/inventaris/pengajuanStok/[id]/edit` | Ubah pengajuan DRAFT sampai tersimpan |
| `O/inventaris/penerimaanBarang` | Surat jalan menuju outlet |
| `O/inventaris/penerimaanBarang/[id]` | Rincian surat jalan; Terima surat jalan DIKIRIM sampai stok outlet bertambah |
| `O/inventaris/pengirimanBarang` | Surat jalan dari outlet (pengembalian ke gudang); Buat kiriman |
| `O/inventaris/pengirimanBarang/[id]` | Rincian surat jalan; Kirim PENDING; Revisi PENDING; Batalkan PENDING |
| `O/inventaris/pengirimanBarang/[id]/edit` | Revisi surat jalan sampai tersimpan |
| `O/inventaris/pembelianStok` | Daftar pembelian outlet; Tombol Catat Pembelian tampil |
| `O/inventaris/pembelianStok/[id]` | Rincian pembelian; Ubah info; Hapus pembelian |
| `O/inventaris/pembelianStok/catatPembelian` | Catat pembelian sampai stok outlet bertambah dan saldo berkurang |
| `O/jadwal` | Kalender jadwal outlet; Isi sel kosong; Ubah sel berisi; Hapus jadwal; Tombol Generate tampil |
| `O/jadwal/generate` | Generate jadwal dari pola roster sampai tersimpan |
| `O/pola-roster` | Daftar pola roster; Tambah pola; Ubah pola; Hapus pola |
| `O/shift` | Daftar shift; Tambah shift; Ubah shift; Nonaktifkan shift |
| `O/rekap-absensi` | Rekap absensi per bulan; Unduh rekap |
| `G` | Ruang gudang terbuka hanya dengan read-dashboard-gudang; tanpa itu dialihkan; Kartu pengajuan; Stok kritis gudang; Panel jurnal |
| `G/inventaris` | Stok gudang dengan tab Stok Kritis; Tambah barang dari master; Ubah batas minimum; Sesuaikan stok |
| `G/jurnalStok` | Jurnal gudang dengan cari dan periode |
| `G/stockOpname` | Daftar opname gudang; Tombol Buat Opname Gudang tampil |
| `G/stockOpname/buatStockOpname` | Buat opname gudang sampai DRAFT tersimpan |
| `G/stockOpname/[id]` | Rincian opname; Simpan hitungan dan ajukan; Setujui, tolak, dan batalkan |
| `G/stockAdjustment` | Daftar adjustment lokasi Gudang saja |
| `G/stockAdjustment/[id]` | Rincian adjustment; Dokumen ruang outlet ditolak |
| `G/pengajuanStok` | Pengajuan masuk per tab sesuai izin (statusTerlihat) |
| `G/pengajuanStok/[id]` | Rincian pengajuan; Setujui dan tolak; Buat surat jalan dari pengajuan disetujui |
| `G/transferStok` | Daftar surat jalan gudang |
| `G/transferStok/[id]` | Rincian surat jalan; Kirim PENDING sampai stok gudang berkurang; Revisi PENDING; Batalkan PENDING |
| `G/pembelianStok` | Daftar pembelian gudang; Tombol Catat Pembelian tampil |
| `G/pembelianStok/[id]` | Rincian pembelian; Ubah info; Hapus pembelian |
| `G/pembelianStok/catatPembelian` | Catat pembelian gudang sampai stok gudang bertambah |
| `G/transferStok/[id]/edit` | Revisi surat jalan sampai tersimpan |
| `G/pengirimanStok` | Surat jalan keluar gudang |
| `G/penerimaanStok` | Surat jalan masuk gudang (pengembalian outlet) |
| `G/penerimaanStok/[id]` | Rincian; Terima pengembalian sampai stok gudang bertambah |
| `G/jadwal` | Kalender jadwal gudang; Isi, ubah, dan hapus jadwal |
| `G/jadwal/generate` | Generate jadwal gudang sampai tersimpan |
| `G/shift` | Daftar shift gudang; Tambah, ubah, dan nonaktifkan shift |
| `G/pola-roster` | Daftar pola roster gudang; Tambah, ubah, dan hapus pola |
| `G/pengguna` | Daftar pengguna ruang gudang; Tambah, ubah, dan hapus pengguna |
| `G/pengaturan` | Profil gudang; Ubah profil gudang |

Rute ditolak (7): `O/keuangan/mesinKasir`, `O/keuangan/mesinKasir/[id]`, `O/keuangan/laporanTutupKasir`, `O/keuangan/laporanTutupKasir/[id]`, `O/membership`, `O/pengaturan/langganan`, `O/pengaturan/akun`.

## Skenario PW66: penjualan, pelanggan, dan membership

Diuji `tests/peran/penjualan.spec.ts` (PW66, 6 Desember 2026), satu test
per template, di 1280 dan 390 px untuk tombol, menu titik tiga, panel,
dan tab. Owner menyiapkan penjualan Draft, Belum Bayar, Sebagian, Lunas,
dan ber-booking (dibayar, belum lewat jamnya) beserta pelanggan uji
"E2E Peran Pelanggan PW66" lewat API; setiap aksi dikerjakan peran uji
lewat UI sampai backend menjawab sukses dan datanya berubah. Owner
membersihkan sesudahnya: pembayaran dibatalkan lalu penjualan di-void,
pelanggan baru, paket, dan member uji dihapus, dan booking uji
dibatalkan. Harapan tombol dihitung dari `features/penjualan/izin.ts`,
`features/pelanggan/izin.ts`, dan `features/membership/izin.ts`.

| Rute | Skenario | Guest | Staff | Kasir | Supervisor | Manajer | GM |
|---|---|---|---|---|---|---|---|
| `O/penjualan` | Cakupan lokasi: locationID outlet tenant tanpa pemilih, GM Semua Outlet tanpa locationID dengan pemilih | ya | ya | ya | ya | ya | ya |
| `O/penjualan` | Panel filter status, paginasi server, Unduh CSV per bulan, klik baris membuka detail | ya | ya | ya | ya | ya | ya |
| `O/penjualan` | Tombol Buat Penjualan | - | - | ya | ya | ya | ya |
| `O/penjualan` | Menu baris per status (Lihat Detail, Terima Pembayaran, Void Penjualan, Hapus Permanen) sesuai `aksiPenjualan` | ya | ya | ya | ya | ya | ya |
| `O/penjualan` | Void Belum Bayar dari menu baris | - | - | ya | ya | ya | ya |
| `O/penjualan` | Hapus Draft dari menu baris | - | - | - | - | ya | ya |
| `O/penjualan/buatPenjualan` | Buat dengan pelanggan dan diskon item aktif (Draft, FS1a) | - | - | ya | ya | ya | ya |
| `O/penjualan/buatPenjualan` | Penjualan buatan sendiri sampai Lunas | - | - | ya | ya | ya | ya |
| `O/penjualan/[id]` | Tombol detail per status (Finalisasi Invoice, Terima Pembayaran, Void Penjualan) | ya | ya | ya | ya | ya | ya |
| `O/penjualan/[id]` | Finalisasi Draft: Belum Bayar, stok bahan berkurang sesuai resep | - | - | ya | ya | ya | ya |
| `O/penjualan/[id]` | Batalkan pembayaran Lunas dari riwayat, kembali Belum Bayar | - | - | - | ya | ya | ya |
| `O/penjualan/[id]` | Rincian booking tampil | ya | ya | ya | ya | ya | ya |
| `O/penjualan/[id]` | Tandai Selesai booking yang sudah dibayar | - | - | ya | - | ya | ya |
| `O/penjualan/[id]/pembayaran` | Non-tunai sebagian memilih metode; pelunasan tunai dengan uang diterima, kembalian, dan kas sebesar jumlah bayar | - | - | ya | ya | ya | ya |
| `O/pelanggan` | Cari; panel Tambah Pelanggan Cepat dan menu baris sesuai `aksiPelanggan`; pelanggan bawaan tanpa Hapus | - | - | ya | ya | ya | ya |
| `O/pelanggan` | Tambah dan ubah pelanggan | - | - | ya | ya | ya | ya |
| `O/pelanggan` | Hapus pelanggan bukan bawaan | - | - | - | - | ya | ya |
| `O/membership` | Tab Member dan Paket, Daftarkan Member, Tambah Paket | - | - | ya | ya | ya | ya |
| `O/membership` | Tambah, ubah harga, dan nonaktifkan paket; daftarkan member dari penjualan pelanggan, ubah tanggal mulai, dan hapus member | - | - | ya | ya | ya | ya |
| `O/membership` | Hapus paket | - | - | - | ya | ya | ya |

Koreksi atas peta PW61 untuk rute ini:

- "Tambah pelanggan baru dari form" Buat Penjualan dihapus: form itu
  tidak pernah punya kontrol tambah pelanggan (tidak ada di riwayat git);
  baris itu diturunkan dari izin `create-pelanggan` saja. Tambah
  pelanggan diuji di `O/pelanggan`.
- Rincian booking di detail penjualan tampil bagi setiap pembaca
  penjualan, bukan hanya Manajer dan GM (pemilik proyek, 6 Desember
  2026, PW66); Tandai Selesai hanya bagi `update-booking`.
- General Manajer membuka daftar penjualan di Semua Outlet tanpa
  `locationID`, bukan terkunci ke outlet tenant.
- Kasir tidak dapat menyelesaikan penjualan web sebelum TR7a: web selalu
  membuat Draft (FS1a), dan finalisasi menuntut `update-penjualan`.

## Skenario PW67: keuangan, laporan, pajak, metode pembayaran, dan sesi kasir

Diuji `tests/peran/keuangan.spec.ts` (PW67, 6 Desember 2026), satu test
per template, di 1280 dan 390 px untuk tombol, tautan, kartu, dan menu
titik tiga. Owner menyiapkan kategori beban fixture, akun sumber
bersaldo, produk pajak uji, dan bagi pemegang `read-sesi-kasir` mesin
kasir uji "E2E Peran PW67 Mesin" dengan kasir buka (dibuka lewat API
aplikasi); setiap aksi dikerjakan peran uji lewat UI sampai backend
menjawab sukses dan datanya berubah. Data uji berawalan "E2E Peran
PW67" dibersihkan Owner sesudahnya: kategori dan pajak dihapus, relasi
pajak produk dilepas, beban aktif di-void, akun kas dikosongkan lalu
dinonaktifkan, metode dinonaktifkan (akun kas dan metode tidak dapat
dihapus), dan mesin kasir uji dilepas. Harapan dihitung dari
`features/<modul>/izin.ts` dan `bolehBukaRute`.

| Rute | Skenario | Guest | Staff | Kasir | Supervisor | Manajer | GM |
|---|---|---|---|---|---|---|---|
| Layout Keuangan | Kartu Omzet, Pengeluaran, dan Laba Bersih bagi `read-laporan`, Saldo Kas Total bagi `read-akunkas`; kartu tanpa izin tidak tampil (SR1a) | ya | ya | ya | ya | ya | ya |
| `O/pengaturan/kategoriBeban` | Tambah Kategori dan menu baris (Ganti nama, Hapus) sesuai `aksiKategoriBeban`; tambah, ganti nama, dan hapus sampai tersimpan | - | - | - | - | ya | ya |
| `O/pengeluaran` | Daftar berhalaman, tautan Catat Beban, menu baris (Lihat rincian, Ubah, Batalkan) sesuai `aksiBeban` | - | - | - | - | ya | ya |
| `O/pengeluaran/catatBeban` | Catat beban Rp1 sampai saldo akun berkurang; void dari menu baris mengembalikan saldo | - | - | - | - | ya | ya |
| `O/keuangan/akunkas` | Tautan Pindah Dana, Tambah Akun, dan Ubah akun sesuai izin | - | - | - | - | ya | ya |
| `O/keuangan/akunkas/buatAkunKas` | Buat akun aktif bersaldo 0 | - | - | - | - | ya | ya |
| `O/keuangan/akunkas/[id]/ubah` | Ubah nama, lalu nonaktifkan akun bersaldo 0 | - | - | - | - | ya | ya |
| `O/keuangan/akunkas/pindahDana` | Keterangan "Tidak ada izin Pindah Dana" tanpa izin transfer; tautan Kembali ke Daftar Akun Kas hanya bila Akun Kas terbuka | - | ya | ya | ya | ya | ya |
| `O/keuangan/akunkas/pindahDana` | Pindah Rp1 ke akun baru sampai kedua saldo berubah, riwayat tampil, menu Batalkan transfer, batal mengembalikan saldo | - | - | - | - | ya | ya |
| `O/keuangan/mutasiArusKas` | Mutasi berhalaman; Unduh CSV per bulan | - | - | - | - | ya | ya |
| `O/keuangan/ringkasanLabaRugi` | Laba rugi periode berjalan; Unduh laporan CSV | ya | - | - | ya | ya | ya |
| `O/keuangan/arusKas` | Arus kas; pilihan Akun kas di panel filter hanya bagi `read-akunkas`; Unduh laporan CSV | - | - | - | ya | ya | ya |
| `O/keuangan/pembayaranMetode` | Pembayaran per metode; Unduh laporan CSV | - | - | - | ya | ya | ya |
| `O/keuangan/belanjaStok` | Ringkasan; menu Catat pembelian (Ke outlet, Ke gudang); Unduh CSV per bulan; Ke outlet membuka form Catat Pembelian | - | - | - | - | ya | ya |
| `O/pengaturan/pajak` | Tambah Pajak, menu baris (Edit, Hapus), dan Assign pajak produk sesuai `aksiPajak` | - | - | ya | ya | ya | ya |
| `O/pengaturan/pajak` | Tambah, edit, pasang ke produk uji, lepas, dan hapus pajak sampai tersimpan | - | - | - | - | ya | ya |
| `O/pengaturan/metodePembayaran` | Tautan tambah metode dan menu baris (Edit, Nonaktifkan) sesuai `aksiMetodePembayaran` | - | ya | ya | ya | ya | ya |
| `O/pengaturan/metodePembayaran/buatMetodePembayaran`, `[id]` | Buat metode dengan akun tujuan, ubah nama dan pindah akun tujuan, nonaktifkan dari daftar | - | - | - | - | ya | ya |
| `O/keuangan/mesinKasir` | Kartu kasir buka; Tutup kasir dari web, Tambah mesin kasir, dan menu (Ubah nama dan laci, Berhenti jadi mesin kasir) sesuai `bolehKelolaMesinKasir` | - | - | - | ya | ya | ya |
| `O/keuangan/mesinKasir/[id]` | Lihat laporan tutup kasir; Tutup kasir dari web hanya bagi pengelola | - | - | - | ya | ya | ya |
| `O/keuangan/mesinKasir` | Ubah nama selama kasir buka, Tutup kasir dari web, Berhenti jadi mesin kasir, lalu tambah kembali | - | - | - | - | ya | ya |
| `O/keuangan/laporanTutupKasir`, `[id]` | Daftar periode; struk periode yang ditutup sesi uji, Cetak struk, Unduh Excel | - | - | - | ya | ya | ya |
| Aplikasi (TR8a) | Penjualan sebelum kasir dibuka ditolak `KASIR_BELUM_DIBUKA`; buka kasir 201; penjualan membawa `sesiKasirID`; tutup kasir 200 | - | - | ya | - | - | - |

Koreksi atas peta PW61 untuk rute ini:

- "Kartu saldo menampilkan - tanpa read-akunkas" di Ringkasan Laba/Rugi:
  kartu Saldo Kas Total tidak tampil tanpa `read-akunkas` (SR1a), bukan
  bertanda "-".
- Mesin Kasir dan Laporan Tutup Kasir ditolak bagi setiap template pada
  peta PW61; sejak TR8a terbuka bagi Supervisor (baca), Manajer, dan
  General Manajer (kelola).
- Pindah Dana bagi Staff, Kasir, dan Supervisor menampilkan tautan
  Kembali ke Daftar Akun Kas yang berujung Akses ditolak; diperbaiki
  (DN1a, `modul/keuangan.md`).
- "Catat pembelian dari Belanja Stok" hanya diuji sampai form Catat
  Pembelian outlet terbuka; alur catatnya diuji PW74 (outlet) dan PW69
  (gudang).
- Pengguna uji kelompok per peran hanya berakses web; bukti aplikasi
  Kasir membuka akses aplikasi sementara lalu mengembalikannya.

## Skenario PW68: produk, kategori, bahan baku, stok, jurnal, opname, dan adjustment outlet

Diuji `tests/peran/inventaris.spec.ts` (PW68, 7 Desember 2026), satu
test per template, di 1280 dan 390 px untuk tombol dan menu titik tiga.
Owner menyiapkan bahan fixture tetap "E2E Peran PW68 Stok" (stok 10,
minimum 0) di outlet uji serta opname dan adjustment gudang pertama
untuk penjaga ruang; setiap aksi dikerjakan peran uji lewat UI sampai
backend menjawab sukses dan datanya terbaca ulang lewat API Owner. Data
berawalan "E2E Peran PW68" dibersihkan Owner sesudahnya: produk, bahan
(selain fixture), dan kategori dihapus, opname terbuka dibatalkan, dan
stok serta minimum fixture dikembalikan. Harapan dihitung dari
`features/<modul>/izin.ts` (`aksiProduk`, `aksiKategori`,
`aksiBahanBaku`, `bolehHitungOpname`, `bolehTinjauOpname`) dan
`bolehBukaRute`.

| Rute | Skenario | Guest | Staff | Kasir | Supervisor | Manajer | GM |
|---|---|---|---|---|---|---|---|
| Keempat belas rute | Dibuka lewat alamat: Akses ditolak tanpa permintaan data | ya | - | - | - | - | - |
| `O/inventaris/kategori` | Daftar; Tambah Kategori dan menu baris (Edit, Hapus) sesuai `aksiKategori` | - | ya | ya | ya | ya | ya |
| `O/inventaris/kategori` | Tambah, ubah nama, dan hapus kategori tanpa produk sampai tersimpan | - | - | - | - | ya | ya |
| `O/inventaris/bahanBaku` | Daftar bahan outlet (`locationID` outlet); Tambah Bahan Baru dan menu baris sesuai `aksiBahanBaku` | - | ya | ya | ya | ya | ya |
| `O/inventaris/bahanBaku/buatBahanBaku`, `[id]/edit` | Buat bahan dengan stok awal 5 dan minimum 1 sampai terbaca di stok outlet; ubah nama; hapus bahan tanpa riwayat | - | - | - | - | ya | ya |
| `O/inventaris/produk` | Daftar; tab Stok Kritis (`stokKritis=true`); Tambah Produk dan menu baris (Edit Produk, Hapus Produk) sesuai `aksiProduk` | - | ya | ya | ya | ya | ya |
| `O/inventaris/produk/buatProduk`, `[id]/edit` | Produk beresep bahan uji (2 per porsi) dan produk berstok awal 3; ubah harga jual; hapus keduanya | - | - | - | - | ya | ya |
| `O/inventaris/stok` | Daftar outlet (`locationID` outlet); tab Stok Kritis; Unduh CSV; menu Ubah batas minimum dan Sesuaikan stok sesuai izin | - | ya | ya | ya | ya | ya |
| `O/inventaris/stok` | Pemilih Lokasi dan Semua Lokasi tanpa `locationID` (`akses-lintas-outlet`) | - | - | - | - | - | ya |
| `O/inventaris/stok` | Batas minimum 4 lalu kembali 0; Sesuaikan stok +1 lalu kembali, jurnal bertambah dua | - | ya | ya | ya | ya | ya |
| `O/inventaris/jurnalStok` | Jurnal outlet dengan periode; cari bahan fixture; Unduh CSV per bulan | - | ya | ya | ya | ya | ya |
| `O/inventaris/stockOpname` | Daftar opname outlet; Buat Opname Baru; Unduh CSV per bulan | - | ya | ya | ya | ya | ya |
| `O/inventaris/stockOpname/buatStockOpname`, `[id]` | Buat DRAFT, isi seluruh hitungan sama dengan stok sistem, simpan, ajukan (SUBMITTED); tombol peninjau tidak tampil | - | ya | ya | ya | - | - |
| `O/inventaris/stockOpname/[id]` | Tolak, ajukan ulang, setujui opname sendiri ditolak 403 dan tombolnya diganti keterangan, lalu dibatalkan (PW111); opname buatan Owner disetujui (stok fixture tetap), Lihat Jurnal Penyesuaian membuka adjustment bersumber opname; opname DRAFT dibatalkan | - | - | - | - | ya | ya |
| `O/inventaris/stockOpname/[id]`, `O/inventaris/stockAdjustment/[id]` | Dokumen gudang lewat alamat: "Dokumen ini di luar lokasi kerja Anda." (403, LK4a) | - | ya | ya | - | - | - |
| `O/inventaris/stockOpname/[id]`, `O/inventaris/stockAdjustment/[id]` | Dokumen gudang lewat alamat: "milik lokasi Gudang dan tidak ditampilkan di ruang ini" | - | - | - | ya | ya | ya |
| `O/inventaris/stockAdjustment`, `[id]` | Daftar hanya lokasi Outlet; Unduh CSV per bulan; rincian menampilkan sumber dokumen | - | ya | ya | ya | ya | ya |

Koreksi atas peta PW61 untuk rute ini:

- "Dokumen ruang gudang ditolak" berbeda menurut lokasi kerja: Staff dan
  Kasir (lokasi kerja Outlet) ditolak backend 403 dan semula melihat
  "Gagal memuat ... Coba muat ulang halaman"; kini pesan lokasi kerja
  (LK4a). Supervisor ke atas tanpa lokasi kerja menerima dokumennya dan
  web menolaknya per ruang.
- Stok General Manajer tidak terbatas outlet tenant: pemilih Lokasi
  tampil dan bawaannya Semua Lokasi tanpa `locationID`.
- Batalkan opname hanya bagi peninjau (Manajer dan GM); Staff, Kasir,
  dan Supervisor tidak dapat membatalkan opname yang mereka buat.

## Skenario PW69: ruang gudang

Diuji `tests/peran/gudang.spec.ts` (PW69, 7 Desember 2026), satu test
per template, di 1280 dan 390 px untuk tombol dan menu titik tiga.
Owner menyiapkan bahan fixture tetap "E2E Peran PW69 Stok" (stok 10,
minimum 0, di outlet dan gudang uji) dan bahan master "E2E Peran PW69
Tarik Master" tanpa baris gudang; setiap aksi dikerjakan peran uji lewat UI
sampai backend menjawab sukses dan datanya terbaca ulang lewat API
Owner. Pengajuan dibuat Owner lewat API (keputusan rancangan butir 23).
Surat jalan berputar net nol: dikirim dari gudang, diterima Owner di
outlet, lalu Owner mengirim pengembalian yang diterima peran uji di
gudang, sehingga stok fixture kembali 10 di kedua lokasi. Sesudahnya
Owner membatalkan opname dan surat jalan terbuka, menolak pengajuan
yang masih diajukan, menghapus pembelian uji, mengembalikan nama gudang,
stok, dan minimum fixture, dan menghapus bahan master uji beserta baris
gudangnya lewat API, karena baris berstok tidak dapat dihapus sendiri
(P95, sejak PW78). Harapan dihitung dari `features/<modul>/izin.ts`
(`panelDashboardGudang`, `bolehHitungOpname`, `bolehTinjauOpname`,
`bolehSetujuiPengajuan`, `bolehTolakPengajuan`, `bolehBuatSuratJalan`,
`aksiSuratJalan`, `aksiPembelianStok`) dan `bolehBukaRute`.

| Rute | Skenario | Guest | Staff | Kasir | Supervisor | Manajer | GM |
|---|---|---|---|---|---|---|---|
| Kedua puluh rute | Dibuka lewat alamat: "Ruang ini di luar lokasi kerja Anda." tanpa permintaan data | ya | ya | ya | - | - | - |
| `G` | Panel Pengajuan dari outlet, Pengiriman ke outlet, Stok kritis, dan Jurnal terbaru sesuai `panelDashboardGudang` | - | - | - | ya | ya | ya |
| `G/inventaris` | Stok gudang (`locationID` gudang); tab Stok Kritis; Unduh CSV; Masukkan Master Data sampai stok 3 dan minimum 1 tersimpan | - | - | - | ya | ya | ya |
| `G/inventaris` | Menu baris; batas minimum 4 lalu kembali 0; Sesuaikan stok +1 lalu kembali | - | - | - | ya | ya | ya |
| `G/inventaris` | Barang stok 0: menu Hapus dari gudang tampil dan menghapus barisnya (PW78); Supervisor tanpa `delete-inventory` tidak melihatnya | - | - | - | tanpa menu | ya | ya |
| `G/jurnalStok` | Jurnal gudang dengan periode; cari bahan fixture (dua baris dari Sesuaikan stok); Unduh CSV per bulan | - | - | - | ya | ya | ya |
| `G/stockOpname`, `buatStockOpname`, `[id]` | Daftar hanya Gudang; Unduh CSV; buat DRAFT (gudang tunggal terpilih otomatis), isi seluruh hitungan sama dengan stok sistem, simpan, ajukan; tombol peninjau sesuai `bolehTinjauOpname` | - | - | - | ya | ya | ya |
| `G/stockOpname/[id]`, `G/stockAdjustment/[id]` | Tolak, ajukan ulang, setujui opname sendiri ditolak 403 dan tombolnya diganti keterangan, lalu dibatalkan (PW111); opname buatan Owner disetujui (stok fixture tetap), Lihat Jurnal Penyesuaian membuka adjustment bersumber opname; opname DRAFT dibatalkan | - | - | - | - | ya | ya |
| `G/stockOpname/[id]`, `G/stockAdjustment/[id]` | Dokumen outlet lewat alamat: "milik lokasi Outlet dan tidak ditampilkan di ruang ini" | - | - | - | ya | ya | ya |
| `G/stockAdjustment`, `[id]` | Daftar hanya lokasi Gudang; Unduh CSV per bulan; rincian menampilkan sumber dokumen | - | - | - | ya | ya | ya |
| `G/pengajuanStok`, `[id]` | Daftar; Setujui dan Tolak Permintaan sesuai izin pada pengajuan SUBMITTED | - | - | - | ya | ya | ya |
| `G/pengajuanStok/[id]`, `G/transferStok/[id]`, `[id]/edit` | Setujui; Buat Surat Jalan; aksi PENDING sesuai `aksiSuratJalan`; revisi 2 menjadi 1; kirim (stok gudang berkurang 1); pengajuan kedua ditolak | - | - | - | - | ya | ya |
| `G/transferStok`, `G/pengirimanStok` | Daftar memuat surat jalan gudang | - | - | - | - | ya | ya |
| `G/penerimaanStok`, `[id]` | Konfirmasi Terima Barang pengembalian outlet sampai DITERIMA dan stok gudang bertambah 1 | - | - | - | - | ya | ya |
| `G/transferStok/[id]` | Batalkan Pengiriman surat jalan PENDING sampai BATAL | - | - | - | - | - | ya |
| `G/pembelianStok`, `[id]` | Daftar (`locationID` gudang); Catat Pembelian, Ubah Info, dan Hapus sesuai `aksiPembelianStok` | - | - | - | ya | ya | ya |
| `G/pembelianStok/catatPembelian`, `[id]` | Catat Rp1 (stok gudang +1, saldo akun kas -1); ubah supplier; hapus (stok dan saldo kembali) | - | - | - | - | ya | ya |
| `G/pengaturan` | Profil Gudang; Simpan Perubahan sesuai `update-location`; ubah nama lalu kembali | - | - | - | ya | ya | ya |

Koreksi atas peta PW61 untuk rute ini:

- "Hapus barang gudang" tidak ada di web dan tidak dijanjikan: pemilik
  proyek (dialog PW69) hanya menerima hapus barang yang salah
  dimasukkan, sedangkan backend menghapus baris berstok tanpa penjaga
  (butir 203). Tombolnya dibuat di PW78 sesudah backend memasang
  penjaganya (HG1a, `modul/gudang.md`).
- Guest, Staff, dan Kasir (lokasi kerja Outlet) ditolak di kedua puluh
  rute oleh penjaga lokasi kerja ("Ruang ini di luar lokasi kerja
  Anda."), sebelum gerbang izin maupun layout gudang.
- Masukkan Master Data kini hanya tampil bagi pemegang
  `create-inventory` (sebelumnya tampil bagi siapa pun yang membuka
  laman).

## Skenario PW70: reservasi, diskon, dan pengaturan toko

Diuji `tests/peran/reservasi.spec.ts` (PW70, 7 Desember 2026), satu test
per template, di 1280 dan 390 px untuk tombol, menu titik tiga, dan
kartu Pengaturan. Setiap aksi dikerjakan peran uji lewat UI sampai
backend menjawab sukses dan datanya terbaca ulang lewat API Owner.
Fixture booking dipakai bersama spec reservasi (aset, tarif, tipe aset,
dan pelanggan "E2E Reservasi ..."). Sesudahnya Owner membatalkan
pembayaran dan me-void penjualan booking uji, menghapus master
berawalan "E2E Peran PW70", dan memulihkan catatan kaki struk, jam buka,
logo, dan radius absen outlet ke keadaan semula. Harapan dihitung dari
`bolehBuatReservasi`, `aksiDiskon`, izin halaman, dan `bolehBukaRute`.

| Rute | Skenario | Guest | Staff | Kasir | Supervisor | Manajer | GM |
|---|---|---|---|---|---|---|---|
| Keenam belas rute | Dibuka lewat alamat: Akses ditolak tanpa permintaan data laman | ya | - | - | - | - | - |
| `O/pengaturan/langganan`, `O/pengaturan/akun` | Akses ditolak tanpa permintaan data laman | ya | ya | ya | ya | ya | ya |
| `O/reservasi`, `buatReservasi`, `O/diskon`, form tambah dan ubah master | Akses ditolak tanpa permintaan data laman | ya | ya | - | ya | - | - |
| `O/reservasi/tipeAset`, `aset`, `tarif` | Daftar; tombol tambah dan menu baris fixture (Edit, Hapus) sesuai izin create, update, dan delete | - | ya | ya | ya | ya | ya |
| `buatTipeAset`, `buatAset`, `buatTarif`, `[id]/edit` | Tipe aset, aset bertipe itu, dan tarif untuk tipe itu dibuat lewat form, lalu ketiganya diganti nama | - | - | ya | - | ya | ya |
| `O/reservasi/tarif`, `aset`, `tipeAset` | Hapus lewat menu baris: tarif, aset, lalu tipe aset (GET 404 sesudahnya) | - | - | - | - | - | ya |
| `O/reservasi` | Timeline hari ini; Buat Reservasi Baru sesuai `bolehBuatReservasi` | - | - | ya | - | ya | ya |
| `O/reservasi/buatReservasi`, `O/reservasi` | Reservasi satu jam pada aset fixture sampai penjualan booking terbentuk; blok booking di timeline membuka detail penjualannya | - | - | ya | - | ya | ya |
| `O/penjualan/[id]` | Owner membayar Rp1 non-tunai; Tandai Selesai sampai booking Selesai | - | - | ya | - | ya | ya |
| `O/diskon` | Daftar; Tambah Diskon Non-Aktif; menu Edit dan Aktifkan; ubah nilai 5 menjadi 7; aktifkan lalu nonaktifkan | - | - | - | - | ya | ya |
| `O/pengaturan` | Kartu sub-laman hanya menuju laman yang boleh dibuka (Langganan dan Akun Toko tidak tampil) | - | ya | ya | ya | ya | ya |
| `O/pengaturan/toko` | Simpan Profil Toko, Simpan Jam Buka, dan unggah logo hanya bagi `update-tenant`; kartu Lokasi Outlet menolak tanpa `read-location` | - | ya | ya | ya | ya | ya |
| `O/pengaturan/toko` | Radius absen outlet diubah lalu dikembalikan lewat Simpan Lokasi Outlet | - | - | - | - | ya | ya |
| `O/pengaturan/toko` | Catatan kaki struk diubah lalu dikembalikan; jam buka tujuh hari disimpan; logo uji diunggah lalu dihapus (toko semula tanpa logo) | - | - | - | - | - | ya |

Koreksi atas peta PW61 untuk rute ini:

- Guest tidak membuka satu pun dari keenam belas rute (GR11a), termasuk
  master reservasi, Pengaturan, dan Profil Toko yang masih tercantum di
  tabel Guest.
- Kasir membuat dan mengubah tipe aset, aset, dan tarif tanpa Hapus
  (GR12a), dan membuat reservasi serta menandainya selesai.
- Staff dan Kasir membuka Profil Toko tanpa `read-location`: kartu
  Lokasi Outlet menampilkan "Anda tidak memiliki izin melihat lokasi
  outlet." Supervisor melihatnya tanpa tombol simpan.
- Langganan dan Akun toko ditolak bagi setiap template (Owner saja).

## Skenario PW71: SDM dan akses, Dashboard outlet, Profil, dan Ganti pengguna

Diuji `tests/peran/sdm.spec.ts` (PW71, 8 Desember 2026), satu test per
template, di 1280 dan 390 px untuk tombol dan menu titik tiga. Setiap aksi
dikerjakan peran uji lewat UI sampai backend menjawab sukses dan datanya
terbaca ulang lewat API Owner. Jadwal memakai baris Ridho dengan shift
dan pola fixture spec jadwal ("E2E Jadwal Pagi", "E2E Jadwal Pola"), pada
hari bulan uji yang tidak dipakai spec jadwal lain. Sesudahnya Owner
memulihkan PIN peran uji, menghapus jadwal hari uji serta posisi,
pengguna, dan pola berawalan "E2E Peran PW71", dan menonaktifkan shift uji
yang tersisa aktif; shift nonaktif menumpuk (dialog PW71). Harapan
dihitung dari `aksiJadwal`, `aksiShift`, `aksiPolaRoster`, `aksiRole`,
`aksiPengguna`, `panelDashboard`, dan `harapanTerbuka`.

| Rute | Skenario | Guest | Staff | Kasir | Supervisor | Manajer | GM |
|---|---|---|---|---|---|---|---|
| Rute yang tidak terbuka | Akses ditolak tanpa permintaan data laman (di luar permintaan lonceng) | ya | ya | ya | ya | ya | - |
| `D` | Dialihkan ke tujuan sesudah login | ya | ya | ya | ya | ya | ya |
| `O` | Panel sesuai `panelDashboard`; panel yang tidak dipasang tidak meminta data; tanpa 401 dan 403 | - | ya | ya | ya | ya | ya |
| `O/pengaturan/roles` | Daftar; Tambah Posisi, Edit, dan Hapus sesuai izin; aktif pada posisi lebih rendah, nonaktif pada posisi sendiri | - | - | - | - | ya | ya |
| `buatRole`, `kostum`, `roles/[id]/edit`, `roles` | Posisi dari template berlevel lebih rendah yang namanya belum dipakai; posisi kostum level 1; ubah izin (menambah `read-pelanggan`); hapus keduanya | - | - | - | - | - | ya |
| `O/pengguna`, `G/pengguna` | Daftar ruang; absensi staf tanpa pesan izin; menu baris sendiri (Edit, Hapus bila memegang `delete-pengguna`); baris Owner tanpa menu atau Edit dan Hapus nonaktif | - | - | - | - | ya | ya |
| `O/pengguna`, `G/pengguna` | Edit diri sendiri: Lokasi Kerja tampil terkunci | - | - | - | - | ya | - |
| `O/pengguna`, `G/pengguna` | Tambah pengguna berposisi E2E Peran Guest berlokasi kerja ruang itu, ubah nama, hapus | - | - | - | - | - | ya |
| `O/shift`, `G/shift` | Daftar; Tambah Master Shift dan menu baris shift fixture sesuai izin | - | - | - | ya | ya | ya |
| `O/shift`, `G/shift` | Tambah shift berlokasi ruang itu, ubah jam, nonaktifkan | - | - | - | - | ya | ya |
| `O/pola-roster`, `G/pola-roster` | Daftar; Buat Pola Roster dan menu baris pola fixture sesuai izin | - | - | - | ya | ya | ya |
| `O/pola-roster`, `G/pola-roster` | Buat pola dua hari (hari 1 shift fixture), ubah menjadi tiga hari, hapus (GET 404) | - | - | - | - | ya | ya |
| `O/jadwal`, `G/jadwal` | Kalender; Tambah Manual dan Auto-Generate sesuai izin; klik sel kosong tanpa form bagi yang tidak memegang `create-jadwal-shift` | - | - | - | ya | ya | ya |
| `O/jadwal`, `G/jadwal` | Isi sel kosong dengan shift fixture, ubah menjadi libur, hapus | - | - | - | - | ya | ya |
| `O/jadwal/generate`, `G/jadwal/generate` | Generate dua hari dari pola fixture sampai tersimpan (hari 1 shift, hari 2 libur) | - | - | - | - | ya | ya |
| `O/rekap-absensi` | Rekap bulan berjalan; Unduh Excel dan CSV | - | - | - | ya | ya | ya |
| `D/profil` | Nama, peran, dan toko; Ganti pengguna kembali ke "Siapa yang bertugas?" tanpa logout akun; ubah PIN, masuk dengan PIN baru, kembalikan PIN | ya | ya | ya | ya | ya | ya |

Koreksi atas peta PW61 untuk rute ini:

- Manajer di Kelola Pengguna hanya membaca: Edit tersedia di baris
  sendiri saja (`tawarkanEdit`), dengan Lokasi Kerja terkunci; baris lain
  tanpa menu.
- Lonceng meminta data SDM (pengguna, shift, pola roster, jadwal,
  monitoring absensi, posisi) di setiap laman bagi pemegang izinnya
  (sumber kesiapan dan staf, `modul/pemberitahuan.md`), sehingga
  "tanpa permintaan data laman" di rute yang ditolak dinilai di luar
  tanda permintaan lonceng yang diambil dari laman Profil.

## Skenario PW74: alur stok outlet lintas dokumen

Diuji `tests/peran/stok-outlet.spec.ts` (PW74, `4530a9f`, 9 Desember
2026), satu
test per template, di 1280 dan 390 px. Setiap aksi dikerjakan peran uji
lewat UI sampai backend menjawab sukses dan datanya terbaca ulang lewat
API Owner. Fixture tetap "E2E Peran PW74 Stok" (pcs, stok 10 di outlet
dan gudang) dipulihkan sebelum dan sesudah test. Owner menyiapkan data
yang menuntut peran lain lewat API (dialog PW74): menyetujui
pengembalian peran uji, menerima surat jalannya di gudang, dan
menyiapkan surat jalan Gudang ke Outlet yang sudah dikirim. Sesudahnya
Owner mengajukan lalu menolak pengajuan berawalan "E2E Peran PW74" yang
tersisa Draft atau Diajukan, membatalkan surat jalan PENDING, menerima
yang DIKIRIM, dan menghapus pembelian uji; dokumen menumpuk. Alur
pengaju dan penyetuju antarperan diuji PW76 (Skenario PW76). Harapan dihitung dari
`bolehUbahPengajuan`, `bolehBuatSuratJalan`, `aksiSuratJalan`,
`aksiPembelianStok`, `IZIN.buatPengajuanStok`, dan `harapanTerbuka`.

| Rute | Skenario | Guest | Staff | Kasir | Supervisor | Manajer | GM |
|---|---|---|---|---|---|---|---|
| Rute yang tidak terbuka | Akses ditolak tanpa permintaan data laman (di luar permintaan lonceng) | ya | ya | ya | ya | - | - |
| `O/inventaris/pengajuanStok` | Daftar; Buat Pengajuan Baru sesuai `create-pengajuan-stok` | - | - | - | ya | ya | ya |
| `buatPengajuan`, `[id]`, `[id]/edit` | Pengembalian ke gudang Draft berjumlah 3 (asal outlet, tujuan gudang); Revisi Draft menjadi 2; Ajukan ke Gudang (SUBMITTED) | - | - | - | ya | ya | ya |
| `O/inventaris/pengajuanStok/[id]` | Draft: Revisi Draft dan Ajukan ke Gudang; Diajukan: tanpa tombol; Setujui dan Tolak tidak pernah tampil | - | - | - | ya | ya | ya |
| `O/inventaris/pengajuanStok/[id]`, `pengirimanBarang/[id]`, `[id]/edit` | Sesudah disetujui Owner: Buat Surat Jalan (PENDING, 2); aksi PENDING sesuai `aksiSuratJalan`; revisi 2 menjadi 1; kirim (stok outlet berkurang 1) | - | - | - | - | ya | ya |
| `O/inventaris/pengirimanBarang` | Daftar pengiriman outlet | - | - | - | - | ya | ya |
| `O/inventaris/pengirimanBarang/[id]` | Batalkan Pengiriman surat jalan pengembalian PENDING sampai BATAL | - | - | - | - | - | ya |
| `O/inventaris/penerimaanBarang`, `[id]` | Daftar; Konfirmasi Terima Barang surat jalan Gudang ke Outlet sampai DITERIMA dan stok outlet bertambah 1 | - | - | - | - | ya | ya |
| `O/inventaris/pembelianStok`, `[id]` | Daftar (`locationID` outlet); Catat Pembelian, Ubah Info, dan Hapus sesuai `aksiPembelianStok` | - | - | - | ya | ya | ya |
| `O/inventaris/pembelianStok/catatPembelian`, `[id]` | Catat Rp1 ke outlet (stok outlet +1, saldo akun kas -1); ubah supplier; hapus (stok dan saldo kembali) | - | - | - | - | ya | ya |

Koreksi atas peta PW61 untuk rute ini:

- Rincian pengajuan ruang outlet tidak punya Setujui dan Tolak bagi
  Manajer dan GM; keduanya hanya di ruang gudang (diuji PW69), dan
  rincian outlet hanya menawarkan Revisi Draft, Ajukan ke Gudang, dan
  Buat Surat Jalan untuk pengembalian yang disetujui (dialog PW74).
- Rincian dokumen outlet lain tidak dapat diuji: toko uji MVP hanya
  punya satu outlet (`referensi/utang-pengujian.md`).

Hasil: per berkas 6 lolos dalam 2,9 menit, 118 pemeriksaan cocok (Guest,
Staff, dan Kasir 12; Supervisor 21; Manajer 30; GM 31). Kelompok per
peran utuh 66 lolos dalam 60,8 menit, 3199 pemeriksaan cocok. Tidak ada
temuan di kode aplikasi.

## Skenario PW75: variasi lokasi kerja

Diuji `tests/peran/lokasi-kerja.spec.ts` (PW75, `7665b3c`, 9 Desember
2026) lewat `daftarkanUjiPeran(id, lokasi)` di `tests/peran/uji-peran.ts`.
Varian di luar lokasi kerja bawaan PW64: Guest, Staff, dan Kasir dengan
Gudang dan tanpa lokasi kerja; Supervisor, Manajer, dan GM dengan Outlet
dan Gudang. GM membuktikan `akses-lintas-outlet` mengabaikan lokasi kerja.
Lokasi kerja pengguna E2E Peran diubah lewat API Owner sebelum varian dan
dipulihkan di `finally` (Outlet untuk Guest, Staff, Kasir; tanpa lokasi
untuk Supervisor ke atas); penyiapan pengguna juga memulihkannya sendiri.

| Pemeriksaan per varian | Harapan |
|---|---|
| Tujuan sesudah login | Ruang Gudang: `G` bila memegang dashboard gudang, selain itu Profil; lainnya seperti PW64 |
| Matriks 106 rute | Ruang Outlet menolak rute gudang dan sebaliknya ("Ruang ini di luar lokasi kerja Anda."); tanpa 401 dan 403 |
| Sidebar di 1280 dan 390 px | Dashboard outlet, Dashboard gudang, dan Profil: menu menurut lokasi kerja (LK3b), menu tingkat atas ruang lain tidak tampil |
| Lonceng | Seperti PW64 |
| Tombol aksi | Seperti PW73; unduhan Arus Kas hanya bagi pengguna tanpa lokasi kerja |
| CRUD wakil | Hanya modul template yang ruangnya terbuka; bila tidak ada, dicatat tidak dikerjakan |

Temuan aplikasi, diperbaiki di paket yang sama (dialog PW75):

- Menu sidebar dibaca dari alamat, sehingga pengguna berlokasi kerja
  Gudang melihat menu outlet di Profil (LK3b, `modul/jadwal-shift.md`).
- Dialog pengguna kini memperingatkan lokasi kerja Gudang untuk posisi
  tanpa `read-dashboard-gudang` (LK3c), diuji di
  `tests/e2e/akses/template-bawaan.spec.ts`.

Koreksi kode uji (harapan aplikasi tidak berubah): id detail Pembelian
Stok kini dibaca per tipe lokasi (`LOKASI_SUMBER`,
`tests/helpers/id-rute-uji.ts`), karena backend menolak detail lokasi
lain (P65); aturan pemindai Arus Kas diberi `tanpaLokasiKerja` (cab06a2);
rincian Pembelian Stok outlet diberi aturan Ubah Info dan Hapus; dan
matriks menunggu penolakan atau pengalihan sebelum menilai rute yang
diharapkan ditolak (flake Supervisor bawaan di kelompok utuh).

Hasil: per berkas 42 lolos dan 4 gagal (diperbaiki di atas, lolos
ulang). Kelompok per peran utuh 111 lolos dan 1 gagal (flake, lolos
ulang) dalam 118 menit, 5467 dari 5470 pemeriksaan cocok; rekaman varian
2271 baris, seluruhnya cocok (Guest Gudang 115, tanpa lokasi 121; Staff
116 dan 157; Kasir 116 dan 187; Supervisor Outlet 205, Gudang 148;
Manajer 274 dan 166; GM 333 dan 333).

## Skenario PW76: alur lintas peran

`tests/peran/lintas-peran.spec.ts` (helper
`tests/helpers/lintas-peran-uji.ts`), satu test per alur karena satu
alur melibatkan beberapa template (dialog PW76, 9 Desember 2026).
Setiap perpindahan pengguna login ulang sebagai Owner (pola RG4a), lalu
menyiapkan pengguna "E2E Peran <Template>" dengan lokasi kerja yang
diminta; lokasi kerja yang divariasikan dipulihkan di akhir. Rekaman di
`test-results/peran-hasil/lintas/hasil-pw76-<alur>.json`.

| Alur | Pengaju | Penyetuju dan pelaku lanjutan | Yang dibuktikan |
|---|---|---|---|
| Permintaan dan pengembalian | Supervisor (Outlet): dua permintaan dan satu pengembalian lewat UI | Manajer (Gudang, lokasi lain): lonceng menunggu persetujuan, setujui permintaan, buat dan kirim surat jalan, setujui pengembalian; GM: tolak permintaan kedua, terima kiriman di outlet, buat dan kirim surat jalan pengembalian dari outlet; Manajer: lonceng dan terima di gudang | Supervisor tanpa Setujui dan Tolak di rinciannya; stok bergerak 1 per langkah lalu net nol; lonceng Supervisor "Pengajuan stok Anda sudah diputuskan" menyebut yang disetujui dan ditolak |
| Lokasi lain dan pengaju sendiri | Supervisor (Gudang) lewat API aplikasi; Manajer tanpa lokasi kerja lewat UI (pengembalian) | Manajer (Gudang): Setujui diganti `PESAN_REKAN_SELOKASI`, approve lewat API 403 (P66), laman tidak mengirim approve; Manajer pengaju: `PESAN_PENGAJU_SENDIRI` (P20); GM (Outlet, lintas outlet) menyetujui keduanya | Owner menuntaskan kedua surat jalan; stok net nol |
| Opname | Staff (outlet) dan Supervisor (gudang) menghitung, menyimpan, mengajukan | Manajer: kedua kartu lonceng, tolak opname Staff dengan catatan, setujui opname Supervisor; Staff melihat catatan dan mengajukan ulang; GM menyetujui | Penghitung tanpa tombol peninjau (1280 dan 390 px); stok tetap; Staff membuka adjustment hasil persetujuan GM |
| Izin cuti | Staff lewat `POST /izincuti/pengguna` (tanggal jauh ke depan) | Manajer menolak lewat `PUT /izincuti/:id` | Lonceng "Izin dan cuti menunggu persetujuan" menyebut Staff bagi Manajer dan GM, tidak bagi Supervisor, dan hilang sesudah ditolak; satu catatan ditolak menumpuk per run |
| Perangkat menunggu izin | Kasir login aplikasi dari HP kedua: `DEVICE_PENDING_APPROVAL` | GM menyetujui lewat `POST /device/approve` | Lonceng "Perangkat menunggu izin" hanya bagi GM (`update-pengguna`), hilang sesudah disetujui; Kasir dapat login dari HP itu; Owner mencabutnya lagi |
| Mesin kasir | Manajer memasang HP Kasir sebagai mesin kasir di web | Kasir membuka kasir dan menjual lewat aplikasi; Supervisor melihat kartu kasir buka tanpa Tutup kasir dari web dan Tambah mesin kasir; Manajer menutup dari web | Sesi TUTUP dari web, penjualan Kasir sesudahnya 403, struk laporan periode tampil |

Tidak diuji: opname yang ditinjau pembuatnya sendiri (backend
membolehkannya, butir 205; dialog PW76), dan Manajer berlokasi Outlet
di ruang gudang (tidak berlaku, LK3a). Hasil: per berkas 6 lolos dalam
5,7 menit, 91 pemeriksaan cocok; tanpa temuan web.

## Skenario PW77: uji per peran lewat API

`tests/peran/api.spec.ts` (helper `tests/helpers/api-peran-uji.ts`,
`jalur-aplikasi-uji.ts`, dan peta `izin-endpoint-backend.ts` yang
dibangkitkan dari backend `ec32023` lewat `izin-route.js`, dicocokkan
ulang dengan `yoga` `811cabb` di PW110), dialog PW77
(9 Desember 2026). Satu test gerbang per template dan satu test jalur
aplikasi. Rekaman di `test-results/peran-hasil/<template>/hasil-pw77.json`
dan `api/hasil-pw77-jalur-aplikasi.json`.

| Bagian | Yang dipanggil | Harapan |
|---|---|---|
| Tidak dijanjikan | Setiap route berizin yang tidak dipegang template | 403 "Akses ditolak. Anda tidak memiliki izin untuk tindakan ini." |
| Dijanjikan | GET daftar; GET dan tulis ber-`:id` dengan id palsu; tulis koleksi berbadan kosong | 2xx; 404 atau 400; 400. Tidak ada data dibuat. 403 lain (lokasi kerja, plan, kasir hanya aplikasi) dicatat tanpa menggagalkan |
| Diri sendiri | `GET /pengguna/:id` dan `GET /device/:userId` (AR113) diri dan pengguna uji berlevel terendah; tulis `/pengguna/:id` dengan id palsu atau id lain | Diri 2xx; lain 2xx bila memegang `read-pengguna`, selain itu 403 |
| Cukup login | Route tanpa izin | Bukan 403 tanpa izin dan di bawah 500 |
| Milik sendiri | `/jadwalshift`, `/absensi?milikSendiri=true`, `/izincuti/pengguna` | Tanpa izin baca semua: setiap baris milik sendiri |
| Ruang gudang | Guest, Staff, Kasir berlokasi kerja Outlet: daftar dan detail inventory, opname, adjustment, pembelian stok gudang | Ditolak, atau kosong tanpa baris gudang; detail 403 atau 404 |
| Jalur aplikasi | process-sale (Kasir ke atas); wms kirim, terima, rollback, opname (Supervisor ke atas); catatan pembayaran (Supervisor ke atas); keterangan jurnal stok dan hapus inventory stok 0 (Manajer, GM); cabut perangkat Kasir (GM), dan ditolak 403 bagi Supervisor dan Manajer (AR113, PW110) | 2xx dan efeknya terbaca ulang; dipulihkan Owner |

Tidak dipanggil: `/akun/auth`, `/akun/admin`, pengirim OTP, hapus akun,
pin-login dan sejenisnya, `POST /tenant`, dan `GET /device/events`
(SSE). Tanpa harapan: `GET /aset`, `/tarif`, `/tipeaset`,
`/metodepembayaran` (butir 206). Jalur aplikasi hanya diuji gerbangnya,
tanpa 2xx: absensi (foto dan GPS; butir 208, PW81), self-approve
perangkat (OTP), transfer-primary, fcm-token, izin cuti dan
device/approve (sudah di PW76), barang inventory dan posisi (tidak ada
template pemegangnya). `GET /produkpajak/:targetID` menjawab 200
`data: []` untuk target tanpa relasi sesuai kontrak.

Hasil: per berkas 4 lolos dan 3 merah disengaja dalam 2,1 menit. Guest,
Staff, Kasir 288 baris tanpa selisih; Supervisor, Manajer, GM 280
baris dengan 1, 2, dan 2 selisih, seluruhnya `PATCH
/pengajuanstok/:id/submit` dan `reject` id palsu dijawab 409 (butir
207); jalur aplikasi 33 pemeriksaan cocok. Tanpa temuan web.

## Skenario PW81: absensi dengan data nyata

`tests/peran/absensi.spec.ts` (helper `tests/helpers/absensi-peran-uji.ts`),
dialog PW81 (9 Desember 2026, AB7a sampai AB9a `modul/jadwal-shift.md`).
Satu test: Owner mengabsenkan masuk "E2E Peran Staff" di koordinat outlet
dan "E2E Lokasi Gudang" di koordinat gudang (`POST /absensi`, foto JPEG
kecil, jalur aplikasi), sembilan penonton memeriksa, Owner mengabsenkan
pulang (`PUT /absensi/:id`), lalu sembilan penonton memeriksa lagi.
Penonton: Supervisor, Manajer, dan General Manajer, masing-masing tanpa
lokasi kerja, berlokasi kerja Outlet, dan Gudang; permukaan yang dibuka
mengikuti `harapanTerbuka`. Rekaman di `lintas/hasil-pw81.json`.

| Permukaan | Sesudah masuk | Sesudah pulang |
|---|---|---|
| `O` panel Status Staf | Staf outlet berlabel Masuk; staf gudang tidak tampil | Staf outlet berlabel Pulang; staf gudang tidak tampil |
| `O/pengguna` widget Aktif Bekerja | Staf outlet tercantum; staf gudang tidak | Keduanya tidak tercantum |
| `G/pengguna` widget Aktif Bekerja | Staf gudang tercantum; staf outlet tidak | Keduanya tidak tercantum |
| `O/rekap-absensi` | - | Bulan berjalan per lokasi outlet: sesi hadir staf outlet bertambah satu, staf gudang tidak dimuat, baris tampil sama dengan respons; bulan lalu sama dengan responsnya |

Supervisor berlokasi kerja Gudang tidak membuka permukaan mana pun (ruang
outlet di luar lokasi kerjanya, tanpa dashboard gudang); dicatat sebagai
satu baris tanpa permukaan. General Manajer memegang
`akses-lintas-outlet`, sehingga lokasi kerjanya tidak membatasi. Guest,
Staff, dan Kasir tidak memegang `read-absensi` (PW64, PW71, PW77).

Hasil: per berkas dua kali lolos (2,8 dan 2,2 menit), run kedua 123
pemeriksaan cocok. Tanpa temuan web; riwayat dan koreksi absensi
dilaporkan sebagai butir 209 dan 210.

## Tombol aksi per rute

Pemindai PW73 (6 Desember 2026, `f239e70`), dalam kelompok per peran:
`tests/helpers/aksi-peran-uji.ts` beserta test tombol aksi di
`tests/peran/uji-peran.ts` dan `tests/peran/owner.spec.ts`. Keputusan
pemilik proyek lewat dialog PW73:

- Harapan setiap tombol diambil dari izin route backend `ridho`
  `ec32023` (`checkPermission` di `routes/<modul>Route.js`, salah satu
  izin cukup), bukan dari aturan izin web, dan ditulis di `PETA_AKSI` per
  rute. Pembelian stok, inventory, dan stock adjustment memakai izin
  umum atau izin ruang laman itu, karena service menyaringnya per ruang
  (`utils/izinRuang.js`). Izin route dibaca dengan helper
  `izin-route.js` (`referensi/helper-dan-shell.md`).
- Yang dipindai di 1280 dan 390 px: tombol dan tautan berkata kerja aksi
  di isi laman (bukan sidebar, topbar, tab, atau paginasi), butir menu
  titik tiga baris pertama, dan menu lain di luar baris (Unduh). Menu
  hanya dibuka lalu ditutup; tidak ada aksi yang diklik.
- Kontrol aksi tanpa aturan gagal sebagai belum dipetakan; aturan
  bertanda tetap (tombol kepala laman, Unduh, simpan form buat) wajib
  tampil bagi pemegang izinnya. Kontrol tanpa endpoint (Batal, baris
  isian, pil penyaring) dipetakan cukup login.
- Owner dipindai dengan izin dari token sesinya, agar peta lengkap.
  Aturan yang tidak pernah terlihat karena data dicatat, lalu diuji di
  paket modulnya: menu mesin kasir (Ubah nama dan laci, Berhenti jadi
  mesin kasir) dan Tutup kasir dari web di daftar maupun rincian sesi
  (data uji tanpa mesin kasir dan sesi buka; diamati PW67, Skenario
  PW67), serta Non-Aktifkan shift outlet (baris pertama shift outlet
  nonaktif, PW71). Run utuh PW67 juga mencatat Buat Surat Jalan di
  `G/pengajuanStok/[id]` tidak teramati (bergantung status pengajuan
  yang dibuka pemindai); diuji PW69 pada pengajuan APPROVED (Skenario
  PW69).

Pelanggaran yang ditemukan terhadap kode `f225ec3` dan diperbaiki di
`f239e70` (`modul/akses.md`): Tambah, Edit, dan Hapus Produk dan Kategori
bagi Staff, Kasir, dan Supervisor; Tambah Posisi, Edit, dan Hapus bagi
Manajer; Buat Reservasi Baru di Aset, Tarif, dan Tipe Aset bagi Staff dan
Supervisor. Guest dan General Manajer tanpa pelanggaran.

Kata kerja aksi dicocokkan beserta akhiran -kan (`POLA_AKSI`): versi
pertama berbatas kata setelah kata dasar sehingga "Pindahkan Dana"
lolos tanpa dinilai, dan "Ganti nama" serta "Berhenti jadi mesin kasir"
tidak termasuk daftar. Saat menambah tombol berkata kerja baru, periksa
`POLA_AKSI` dan tambahkan aturannya di `PETA_AKSI`; test Owner gagal bila
kontrol aksi baru belum dipetakan, dan unit test
`tests/unit/lib/auth/peta-aksi-peran.test.ts` menjaga rute dan nama
izinnya.

## Pemetaan rute ke paket

Setiap rute `IZIN_HALAMAN` masuk tepat satu paket uji per peran
(pemilik proyek, 6 Desember 2026; definisi selesai di
`referensi/antrean-web.md`, PW66 sampai PW77). Dihitung dari
`IZIN_HALAMAN` saat dipetakan: 106 rute. PW73 (tombol aksi), PW75
(lokasi kerja), PW76 (alur lintas peran), dan PW77 (API), keempatnya selesai,
melintasi seluruh rute.

| Paket | Rute | Daftar |
|---|---|---|
| PW66 | 6 | `O/penjualan`, `O/penjualan/buatPenjualan`, `O/penjualan/[id]`, `O/penjualan/[id]/pembayaran`, `O/pelanggan`, `O/membership` |
| PW67 | 20 | `O/pengeluaran`, `O/pengeluaran/catatBeban`, `O/keuangan/akunkas`, `O/keuangan/akunkas/buatAkunKas`, `O/keuangan/akunkas/[id]/ubah`, `O/keuangan/akunkas/pindahDana`, `O/keuangan/mutasiArusKas`, `O/keuangan/ringkasanLabaRugi`, `O/keuangan/arusKas`, `O/keuangan/pembayaranMetode`, `O/keuangan/mesinKasir`, `O/keuangan/mesinKasir/[id]`, `O/keuangan/laporanTutupKasir`, `O/keuangan/laporanTutupKasir/[id]`, `O/keuangan/belanjaStok`, `O/pengaturan/pajak`, `O/pengaturan/metodePembayaran`, `O/pengaturan/metodePembayaran/buatMetodePembayaran`, `O/pengaturan/metodePembayaran/[id]`, `O/pengaturan/kategoriBeban` |
| PW68 | 14 | `O/inventaris/produk`, `O/inventaris/produk/buatProduk`, `O/inventaris/produk/[id]/edit`, `O/inventaris/kategori`, `O/inventaris/bahanBaku`, `O/inventaris/bahanBaku/buatBahanBaku`, `O/inventaris/bahanBaku/[id]/edit`, `O/inventaris/stok`, `O/inventaris/stockOpname`, `O/inventaris/stockOpname/buatStockOpname`, `O/inventaris/stockOpname/[id]`, `O/inventaris/stockAdjustment`, `O/inventaris/stockAdjustment/[id]`, `O/inventaris/jurnalStok` |
| PW69 | 20 | `G`, `G/inventaris`, `G/jurnalStok`, `G/stockOpname`, `G/stockOpname/buatStockOpname`, `G/stockOpname/[id]`, `G/stockAdjustment`, `G/stockAdjustment/[id]`, `G/pengajuanStok`, `G/pengajuanStok/[id]`, `G/transferStok`, `G/transferStok/[id]`, `G/pembelianStok`, `G/pembelianStok/[id]`, `G/pembelianStok/catatPembelian`, `G/transferStok/[id]/edit`, `G/pengirimanStok`, `G/penerimaanStok`, `G/penerimaanStok/[id]`, `G/pengaturan` |
| PW70 | 16 | `O/reservasi`, `O/reservasi/buatReservasi`, `O/reservasi/aset`, `O/reservasi/aset/buatAset`, `O/reservasi/aset/[id]/edit`, `O/reservasi/tarif`, `O/reservasi/tarif/buatTarif`, `O/reservasi/tarif/[id]/edit`, `O/reservasi/tipeAset`, `O/reservasi/tipeAset/buatTipeAset`, `O/reservasi/tipeAset/[id]/edit`, `O/diskon`, `O/pengaturan`, `O/pengaturan/toko`, `O/pengaturan/langganan`, `O/pengaturan/akun` |
| PW71 | 18 | `D`, `D/profil`, `O`, `O/pengaturan/roles`, `O/pengaturan/roles/buatRole`, `O/pengaturan/roles/buatRole/kostum`, `O/pengaturan/roles/[id]/edit`, `O/pengguna`, `O/jadwal`, `O/jadwal/generate`, `O/pola-roster`, `O/shift`, `O/rekap-absensi`, `G/jadwal`, `G/jadwal/generate`, `G/shift`, `G/pola-roster`, `G/pengguna` |
| PW74 | 12 | `O/inventaris/pengajuanStok`, `O/inventaris/pengajuanStok/buatPengajuan`, `O/inventaris/pengajuanStok/[id]`, `O/inventaris/pengajuanStok/[id]/edit`, `O/inventaris/penerimaanBarang`, `O/inventaris/penerimaanBarang/[id]`, `O/inventaris/pengirimanBarang`, `O/inventaris/pengirimanBarang/[id]`, `O/inventaris/pengirimanBarang/[id]/edit`, `O/inventaris/pembelianStok`, `O/inventaris/pembelianStok/[id]`, `O/inventaris/pembelianStok/catatPembelian` |

## Temuan awal yang dibawa

Semua diperbaiki di PW64 (`2d978d9`) sebelum kelompok per peran
dijalankan:

- Sidebar menampilkan menu gudang di laman tolak `G/...` bagi pengguna
  tanpa akses gudang (Guest, Staff, Kasir); kini sidebar outlet.
- Rute `O/jadwal`, `O/jadwal/generate`, `O/shift`, `O/pola-roster`,
  dan `O/rekap-absensi` menuntut `read-location`; kini dilepas.
- Ditemukan uji coba PW64: Pindah Dana meminta `/akunkas` tanpa
  `read-akunkas` (403 pada Staff, Kasir, Supervisor); kini tidak diminta.
- Ditemukan uji coba PW64: Arus Kas ditolak backend bagi staf berlokasi
  kerja (Guest berlokasi kerja Outlet); kini keterangan LR7a
  (`modul/keuangan.md`), dan ketidakselarasannya dengan `/akunkas`
  dilaporkan sebagai butir 201.
- Dashboard outlet tanpa h1 sejak bersyarat izin di PW60; kini h1
  tersembunyi "Dashboard Outlet".
- Diperbaiki PW65 sebelum pengujian: Supervisor tidak memegang
  `read-pengguna`, sehingga jadwal ditolak baginya; sejak PW65
  template Supervisor memegangnya dan jadwal outlet serta gudang terbuka.
