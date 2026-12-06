# Modul Penjualan dan Pembayaran

Sifat perubahan: **Jarang**: bertambah saat modul ini dikerjakan; isi lama diubah hanya bila terbukti keliru.

Lapis per modul: kirim hanya saat modul ini dikerjakan. Isinya dipindah dari docs/refactor pada 19 Oktober 2026 tanpa perubahan.

## Keputusan

### Modul penjualan dan pembayaran

Diputuskan pemilik proyek pada 24 sampai 26 September 2026, dengan prinsip
keputusan rancangan butir 17.

- **K1a: data referensi lintas modul ada di `features/<domain>/`**
  (pelanggan, diskon, pajak, akun kas, metode pembayaran). Masing-masing
  dibuat di submodul pemakai pertamanya, dengan kunci `daftar()` yang
  berbeda dari kunci yang diisi halaman lama (butir 12).
- **K2a: pembayaran dari web tidak mengirim `status`.** Backend
  menentukannya dari metode, dan karena `isAutomated` tidak ada di model,
  hasilnya selalu PAID (`kontrak/temuan.md` butir 45).
- **K3a: buat penjualan mengirim `x-idempotency-key`**, satu kunci per
  pengisian form (butir 20).
  Buat pembayaran memakai pola yang sama sejak `26093b0` (RH1a).
- **K4a: halaman buat penjualan tidak menampilkan stok produk**, karena
  `produk.stok` tidak terhubung ke lokasi mana pun (`kontrak/temuan.md`
  butir 37). Dipertahankan sejak backend `yoga` (keputusan PY4a):
  `produk.stok` kini potret stok outlet saat produk disimpan, belum stok
  yang hidup. Tetap dipertahankan setelah backend `fc29433` (keputusan
  backend P15): finalisasi tidak lagi memakainya, tetapi angkanya di
  respons produk masih potret.
- **K5b dan K11b: daftar penjualan memakai cakupan outlet hanya bagi
  pemegang `read-location`.** Template Guest, Staff, dan Kasir memegang
  `read-penjualan` tanpa `read-location`, sehingga gate tidak ditambah, dan
  pengguna tanpa izin itu melihat penjualan seluruh tenant (pada MVP satu
  outlet sama dengan outlet tenant). Penjualan tanpa `locationID` dianggap
  milik outlet tenant, sama dengan cadangan backend saat finalisasi. Wajib
  ditutup sebelum multi-outlet (`kontrak/temuan.md` butir 48 dan 49).
  Tetap di klien setelah backend punya filter `locationID` (RH2b).
  Disaring server sejak `20c026b` (RG4a), dan anggapan penjualan tanpa
  `locationID` milik outlet tenant ikut dibuang. **Dibuang di PW60**
  (pemilik proyek, 5 Desember 2026): sejak backend B397
  `/location/current` cukup login, sehingga daftar setiap pengguna
  terkunci ke outlet tenant ("Terkunci ke outlet"), dan pemilih lokasi
  hanya bagi pemegang `akses-lintas-outlet` dan `read-location`.
- **K6b: spec alur membuktikan alur bisnis sampai stok dan pembayaran**,
  dengan stok disiapkan sesuai kebutuhan setiap test, walau meninggalkan
  penjualan FINAL (sejak backend `465b438` berstatus PAID) dan pembayaran
  di data uji.
- **K8a: tipe ber-`_id` yang masih dibaca halaman lama menjadi tipe
  `Lama`** (butir 19), dengan syarat pemilik proyek: frontend akhirnya
  harus bersih dari `_id`.
- **K9a: asersi jurnal stok menjadi `test.fixme`** selama cache daftar
  jurnal tidak dibersihkan saat jurnal ditulis (`kontrak/temuan.md` butir
  46).
  Dilepas di `936f073`, setelah backend `yoga` `b63811d` membuang cache itu.
- **K10a: pemeriksaan dialog yang bertahan saat gagal dipisah ke
  `test.fixme` per submodul pemiliknya**, agar suite hijau di setiap
  commit. Ketiganya sudah dibuka di submodul 2 dan 3.
- **K12a: kolom Metode di riwayat pembayaran menampilkan nama metode
  sebenarnya** dari daftar metode pembayaran, dan `-` bila tidak dapat
  ditentukan, menggantikan "Kasir" yang selalu tampil. Sejak `b85c2bd` nama metode
  dibaca dari respons detail (PB4a).
- **K13a: buat penjualan mengirim outlet tenant sebagai `locationID`** bagi
  pemegang `read-location`. Pemilih outlet bagi pemegang izin lintas outlet
  ditunda sampai multi-outlet. Sejak PW60 (5 Desember 2026) berlaku untuk
  setiap pengguna, juga detail penjualan, karena outlet tenant dibaca lewat
  `/location/current` tanpa `read-location` (backend B397).
- **Detail dan pembayaran yang tidak ditemukan menampilkan pesan** tanpa
  pengalihan otomatis, sejalan dengan detail stock opname.
- **Dialog void, hapus, finalisasi, konfirmasi pembayaran, dan buat
  penjualan hanya tertutup saat berhasil** (keputusan Fase 0).

- **WK1a: tanggal dan jam transaksi mengikuti jam berjalan sampai kasir
  mengubahnya**, dan penjualan yang tidak diubah memakai waktu saat
  simpan (pemilik proyek, 26 Oktober 2026, `7a08b63`;
  `inti/keputusan-rancangan.md` butir 28). Sebelumnya keduanya terisi
  waktu layar dibuka, sehingga penjualan yang dikonfirmasi lewat tengah
  malam masuk hari kemarin.
- **VD1a: VOID penjualan tidak mengembalikan stok** (pemilik proyek,
  10 November 2026). Stok yang terpotong saat penjualan disimpan tetap
  keluar setelah penjualan di-VOID, dan menghapus draft tidak memulihkan
  apa pun. Ini aturan produk, bukan bug; jangan dijadikan temuan. Tetapi
  penjualan itu, termasuk setelah di-VOID, harus tetap mencatat stok apa
  saja yang sudah berkurang karenanya. Data uji yang memotong stok lalu
  di-VOID menurunkan stok bahan uji seterusnya, sehingga spec menyetel
  stoknya di awal setiap test.
- **VD2a: pencatatan stok keluar per penjualan diminta ke backend**
  (pemilik proyek, 10 November 2026). Saat ini tidak tertelusur
  (`kontrak/temuan.md` butir 181); dicatat langsung di
  `docs/pengembangan/klien.md` backend `aeb6a52` untuk Nizar dan Yoga.
- **VD3a: tampilan stok keluar di detail penjualan menunggu desain
  pemilik proyek**, dikerjakan setelah backend mengirim rinciannya.
  Backend `d6709a1` mengirimnya sebagai `rincianStok` (P78, B320);
  dikerjakan sebagai pekerjaan UI berikutnya lewat kanvas (pemilik proyek,
  12 November 2026).

### Stok keluar di detail penjualan

Diputuskan pemilik proyek pada 12 November 2026 dari tiga desain kanvas
"Stok Keluar Detail Penjualan" (A sampai C, desktop dan HP 390 px), lalu
tiga revisi warna. Menutup VD3a.

- **VD4a: desain A**, kartu "Stok Keluar" di bawah Rincian Item
  (`features/penjualan/kartu-stok-keluar.tsx`, aturan di
  `features/penjualan/stok-keluar.ts`). `rincianStok` dikelompokkan per
  produk menurut urutan item (judul berlatar krem "Nama × jumlah"); baris
  Barang, Jenis (lencana "Bahan baku" `bg-sage/15` dan "Stok produk"
  `bg-navy/8`, teks navy), dan Jumlah keluar mono tebal merah lembut
  `text-red-800` (sama dengan kolom Keluar Jurnal Stok dan Mutasi Kas);
  judul kolomnya tetap warna biasa. Produk dan bahan yang sama di beberapa
  baris item digabung. Di bawah `sm` baris bertumpuk dengan jumlah di
  kanan. Kartu dibangun sebagai daftar, bukan `Table`, agar sama dengan
  kanvas (pengecualian butir 26).
- **VD5a: penjualan VOID** menampilkan "Penjualan ini di-VOID. Stok di
  bawah tetap keluar dan tidak dikembalikan." tanpa latar: teks tebal
  bergaris bawah tipis navy dengan ikon info.
- **VD6a: tanpa tautan ke Jurnal Stok**; arah sebaliknya sudah ada (JS2a).
- **VD7a: rincian kosong tetap tampil** dengan kalimat: DRAFT "Stok belum
  dipotong. Rinciannya muncul setelah penjualan disimpan.", selain itu
  "Tidak ada stok yang tercatat keluar untuk penjualan ini." Penjualan
  sebelum backend `d6709a1` dan penjualan yang semua produknya Stok Tak
  Terbatas tidak dapat dibedakan.
- **VD8a: tampil bagi semua yang membuka detail penjualan**, tanpa izin
  tambahan, mengikuti respons backend.
- **VD9a: item tanpa rincian disebut tanpa alasan**: "Air Mineral tidak
  memotong stok.", karena respons tidak membawa penanda Stok Tak Terbatas.
- **VD10a: nama outlet di subjudul** ("Dipotong dari <outlet> saat
  penjualan disimpan.") hanya bila outlet tenant terbaca (`read-location`)
  dan sama dengan lokasi rincian; selain itu "Dipotong saat penjualan
  disimpan."

- **BP1a: kolom kanan buat penjualan berhenti di atas baris aksi**
  (pemilik proyek, 12 November 2026). Di lebar `lg` ke atas kolom kanan
  yang `sticky` dibatasi seluruh form, sehingga saat digulir kartu
  Ringkasan menutupi baris Batal dan Buat Penjualan. Kedua kolom kini
  dibungkus grid sendiri; tampilan lain dan HP tidak berubah. Diuji
  `tests/e2e/penjualan/tampilan-buat-penjualan.spec.ts` di 1024 dan
  1280 px, yang gagal terhadap kode lama.

### Uang diterima dan kembalian tunai (PW38)

Diputuskan pemilik proyek pada 1 Desember 2026, dari uji produksi
30 November 2026 butir 3 (`referensi/antrean-web.md`, `cbfbbd2`). Backend
menerima `uangDiterima` untuk metode berkategori tunai (opsional,
minimal `jumlahBayar`), menghitung `kembalian` sendiri, dan menambah kas
sebesar `jumlahBayar` (`kontrak/payload.md`, `POST /pembayaran`).

- **UT1a: isian "Uang Diterima (Rp)" opsional, hanya untuk metode
  tunai.** Kosong tidak dikirim; kurang dari jumlah bayar ditahan dengan
  "Uang diterima tidak boleh kurang dari jumlah bayar."; berganti ke
  metode non-tunai mengosongkannya. Metode tunai berlaci mesin kasir
  tetap dinonaktifkan (PB15a).
- **UT2a: isian nominal berlabel "Jumlah Bayar (Rp)"**, sebelumnya
  "Jumlah Diterima (Rp)", agar berbeda dari uang fisik pelanggan.
- **UT3a: kembalian di panel Simulasi Setelah Pembayaran** (baris Uang
  Diterima dan Kembalian bila uang diterima diisi) **dan di dialog
  konfirmasi** ("Uang diterima Rp..., kembalian Rp...").
- **UT4a: riwayat pembayaran detail penjualan** menulis "Diterima Rp...
  · Kembali Rp..." di bawah nominal bila `uangDiterima` tercatat, tanpa
  kolom baru.

Aturannya fungsi murni di `features/pembayaran/payload.ts`
(`uangDiterimaDikirim`, `kembalianPembayaran`, `teksUangDiterima`), diuji
unit test dan `tests/e2e/penjualan/buat-penjualan.spec.ts` (metode tunai
yang bukan laci mesin kasir: POST, respons kembalian, saldo akun kas, dan
riwayat).

### Teks buat penjualan dan finalisasi (PW36)

Diputuskan pemilik proyek pada 1 Desember 2026, dari uji produksi
30 November 2026 butir 2 dan 7 (`referensi/antrean-web.md`, `7e08435`).

- **FS1a: dialog Buat Penjualan menyebut Draft**: "Penjualan akan
  disimpan sebagai Draft. Stok belum dipotong dan pembayaran belum dapat
  dicatat sampai invoice difinalisasi di halaman detail." Sebelumnya
  "transaksi baru yang belum dibayar", padahal web selalu membuat DRAFT.
  Karena itu setiap pembuat penjualan web juga butuh `update-penjualan`
  untuk finalisasi; template Kasir memegangnya sejak PW66 (TR7a,
  `modul/akses.md`), dan uji per peran `tests/peran/penjualan.spec.ts`
  memeriksa penjualan buatan sendiri sampai Lunas.
- **FS2a: toast finalisasi mengikuti `rincianStok` respons PUT**
  (`kalimatFinalisasi` di `features/penjualan/stok-keluar.ts`;
  `useFinalisasiPenjualan` meneruskan respons ke `onSuccess`): ada
  rincian "Penjualan disimpan sebagai Belum Bayar dan stok keluar dicatat
  di kartu Stok Keluar.", kosong "Penjualan disimpan sebagai Belum Bayar.
  Tidak ada stok yang dipotong." Backend melewati produk Stok Tak
  Terbatas dan memotong bahan untuk produk beresep.
- **FS3a: dialog Finalisasi Invoice** menyebut "memotong stok yang
  dipakai (stok produk, atau bahan baku untuk produk beresep; produk Stok
  Tak Terbatas tidak dipotong)", menggantikan "memotong persediaan stok
  barang secara permanen".

Diuji `tests/e2e/penjualan/stok-keluar.spec.ts` (teks dialog finalisasi,
toast berincian, dan produk Stok Tak Terbatas dengan respons tanpa
rincian) dan `isiFormPenjualan` di `tests/helpers/penjualan-uji.ts` (teks
dialog buat di setiap spec yang membuat draf lewat halaman).

### Sesi Booking dan tombol detail penjualan

- **SB1a: Sesi Booking bergrid di bawah Informasi** (pemilik proyek,
  20 November 2026, opsi B kanvas "Penyetuju dan Sesi Booking",
  `680c330`). Daftar bergrid gaya kartu Stok Keluar (Aset, Waktu, Status
  berlencana, Aksi Tandai Selesai), sesudah Informasi Transaksi dan
  Pelanggan, sebelum Rincian Item; di HP baris bertumpuk tanpa judul
  kolom. Mengakhiri utang tata letak sederhana sejak penyesuaian backend
  `nizar`.
- **Tombol aksi detail penjualan bertumpuk di HP** (`2876fee`, ditemukan
  saat memotret kanvas): Terima Pembayaran dan Void Penjualan sama-sama
  selebar penuh dalam baris yang tidak turun, sehingga Void terdorong
  keluar layar 390 px. Wadahnya kini `flex-col sm:flex-row`; diuji
  `stok-keluar.spec.ts` sesudah finalisasi.

### Cakupan daftar penjualan

Diputuskan pemilik proyek pada 18 Oktober 2026, saat RG4a diterapkan
(`20c026b`). Labelnya LP.

- **LP1a: mengganti outlet di daftar penjualan kembali ke halaman 1**,
  dengan filter, urutan, dan jumlah baris dipertahankan, seperti
  mengganti jumlah baris (PB14a) dan urutan (PY6a). Halaman disesuaikan
  saat render, bukan lewat effect, agar halaman lama tidak diminta untuk
  lingkup baru. Hanya tercapai bagi pemegang izin lintas outlet.
- **LP2a: jalur lintas outlet daftar penjualan ditulis sebagai
  `test.fixme` bersyarat** pada `IZIN_LINTAS_OUTLET` (keputusan
  rancangan butir 18), dengan badan lengkap: memilih satu outlet
  mengirim `locationID` dan kembali ke halaman 1.
- **Rancangan tidak menutup multi-outlet** (pemilik proyek): setiap
  outlet disaring server, dan pemilih outlet serta pilihan "Semua
  Outlet" tetap ada. Multi-outlet direncanakan setelah rilis produksi.
- **Pekerjaan setelah ini adalah pengeluaran (beban operasional)**,
  mengakhiri penundaan BO1a, NZ11a, dan RG6a.
- Diterapkan tanpa ditanyakan (`20c026b`): `saringPenjualan`,
  `dalamLingkupPenjualan`, dan anggapan penjualan tanpa `locationID`
  milik outlet tenant dibuang, karena syaratnya terbukti dari data
  (total dengan filter outlet tenant sama dengan total tenant, 1.685);
  lingkup tidak lagi membawa `outletTenantId`, sehingga halaman daftar
  tidak memuat `useLokasiAktif` sendiri; lingkup dikirim lewat argumen
  `paramLokasi` di `useDaftarPenjualan`; dan K11b tidak berubah.

### Penyesuaian backend `ridho` lokal `4a19be8`

Diputuskan pemilik proyek 16 November 2026 (`referensi/keputusan-penyesuaian-backend.md`).

- **PB15a: metode tunai berlaci mesin kasir dinonaktifkan di form
  pembayaran** (K-10, B325, MK17a): bagi pemegang
  `kelola-perangkat-kasir`, yang dapat membaca daftar mesin kasir,
  metode tunai yang akun kasnya dipetakan ke mesin kasir tidak dapat
  dipilih dan diberi keterangan "Laci mesin kasir. Buka kasir di
  perangkatnya lalu terima tunai di sana, atau pilih metode lain." (inti
  pesan 409 backend, dipilih pemilik proyek); yang lain menerima pesan
  409 backend lewat toast gagal yang sudah ada (`metodeLaciMesinKasir`,
  `46ebfc3`; teks diganti di commit sesudahnya).

### Penyesuaian backend `ridho` `1718030`

Diputuskan pemilik proyek 23 November 2026 (`referensi/keputusan-penyesuaian-backend.md`).

- Sesi Booking detail penjualan dibaca dari `sesiBooking[]` respons
  detail (B347, butir 186), tanpa `GET /sesibooking/:id` per item, sehingga
  tampil bagi pemegang `read-penjualan` tanpa `read-booking`; Tandai
  Selesai tetap menuntut `update-booking` dan membuang cache penjualan.
- **BH1a: toko yang turun dari plan bersesi booking melihat Sesi Booking
  sebagai riwayat**, tanpa Tandai Selesai (sebelumnya bagian disembunyikan
  karena `GET /sesibooking/:id` ditolak plan).
- **UD1a**: Unduh per bulan di daftar penjualan (B349); `bulan`
  menggantikan `startDate` dan `endDate` (`modul/keuangan.md`, UD1a).

## Catatan

### Catatan dari cakupan daftar penjualan

Dikerjakan pada 18 Oktober 2026 dalam satu commit, terhadap backend
`ridho` `00de455`. `origin/nizar` tetap dua commit di depan (`96e890e`
dan `3efd05b`), dan cabang lain tidak maju.

| Commit | Isi |
|---|---|
| `20c026b` | Cakupan daftar penjualan disaring server lewat `locationID` (RG4a, LP1a, LP2a) |

- Syarat RG4a dibuktikan lewat permintaan nyata sebelum kode diubah:
  total penjualan tenant uji dan total dengan `?locationID=` outlet
  tenant sama-sama 1.685, dan 100 penjualan terbaru seluruhnya membawa
  `locationID` (`kontrak/temuan.md` butir 144).
- Penyaringan klien lama berjalan setelah server memotong halaman,
  sehingga dengan lebih dari satu outlet satu halaman dapat tampil
  kurang dari ukurannya, dan footer menghitung penjualan di luar
  lingkup. Pada MVP satu outlet cacat ini tidak terlihat.
- K11b tidak berubah: pengguna tanpa `read-location` tetap melihat
  seluruh penjualan tenant, tanpa `locationID`.
- `outletTenantId` di `lokasiFinalisasi` (`features/penjualan/payload.ts`)
  tetap: itu cadangan lokasi finalisasi, bukan lingkup daftar.
- Gerbang commit pertama menolak karena pemeriksaan sisanya mencakup
  seluruh `features/penjualan`, bukan berkas yang di-commit; yang
  diperbaiki gerbangnya (`arsip/pelajaran.md`).
- Vitest 659 lolos di 81 berkas, tidak berubah. Spec daftar penjualan 4
  lolos dan 1 skipped (fixme lintas outlet). Suite penuh tidak
  dijalankan (`inti/pengujian.md`).
- Tidak ada temuan backend baru, sehingga tidak ada laporan.
- Keputusan: `modul/penjualan.md` (Cakupan daftar penjualan, LP1a dan LP2a).

## Utang terbuka

### Utang kecil dari modul penjualan dan pembayaran

- Halaman buat belum punya pemilih outlet bagi pemegang izin lintas
  outlet; wajib ditutup sebelum multi-outlet (`kontrak/temuan.md` butir
  49). Jalur tanpa `read-location` (butir 48) tertutup di PW60: daftar,
  buat, dan detail membaca outlet tenant lewat `/location/current` untuk
  setiap pengguna.
