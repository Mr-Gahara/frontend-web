# Akses: Gerbang Rute, Sesi, dan Role

Sifat perubahan: **Jarang**: bertambah saat modul ini dikerjakan; isi lama diubah hanya bila terbukti keliru.

Lapis per modul: kirim hanya saat modul ini dikerjakan. Isinya dipindah dari docs/refactor pada 19 Oktober 2026 tanpa perubahan.

## Keputusan

### useAuthGuard berulang

Diputuskan pemilik proyek pada 4 dan 5 Oktober 2026 (`628f52e`).

- **Guard sesi dashboard hanya dipasang di `app/dashboard/layout.tsx`.**
  Ke-37 pemanggilan `useAuthGuard()` di bawah layout itu dibuang dalam
  satu commit tanpa perubahan perilaku.
- **Suite e2e penuh tidak dijalankan sebelum commit dan dokumentasi
  ditutup** (5 Oktober 2026); baseline dicatat sebagai hitungan, dan
  suite penuh menjadi langkah pertama pekerjaan berikutnya.
- **Pekerjaan setelah ini adalah gerbang rute dari `IZIN_HALAMAN`**
  (selesai di `bc388c6`, Gerbang rute).
- Diterapkan tanpa ditanyakan (`628f52e`): spec baru
  `tests/e2e/auth/guard-dashboard.spec.ts` untuk empat rute tanpa sesi;
  spec e2e terdampak dijalankan sebagai perwakilan tiap jenis berkas
  yang berubah; dan guard halaman login serta panel admin tidak
  disentuh.

### Gerbang rute

Diputuskan pemilik proyek pada 5 dan 6 Oktober 2026 (`bc388c6`). Labelnya
GR:

- **GR1a: gerbang rute dipasang sekali di `app/dashboard/layout.tsx`**,
  di samping guard sesi, sehingga outlet, gudang, dan profil lewat satu
  pintu.
- **GR2a: rute yang ditolak menampilkan pesan di tempat**, tanpa
  pengalihan, dan isi halamannya tidak dipasang, sehingga tidak ada
  permintaan yang pasti dijawab 403 (sejalan GD4a).
- **GR3a: seluruh rute dipetakan sekaligus.** Setiap halaman di bawah
  `/dashboard` punya entri `IZIN_HALAMAN` sendiri, diturunkan dari
  endpoint yang dipanggilnya. Syarat tidak diwariskan dari induk: warisan
  akan menuntut `read-akunkas` di Pindah Dana dan `read-location` di
  detail pengajuan outlet.
- **GR4a: pemeriksaan izin baca di halaman pajak dibuang**; gerbang
  pusat menggantikannya dengan pesan umum.
- **GR5a: halaman form menuntut izin baca dan izin tulisnya**, karena
  tanpa izin tulis form pasti berakhir 403. Halaman detail hanya
  menuntut izin baca, dan tombol aksinya tetap mengikuti izin
  masing-masing (keputusan rancangan butir 14).
- **GR6a: daftar aset, tarif, dan tipe aset tanpa syarat**, mengikuti
  `GET` backend yang tanpa izin; halaman buat dan ubahnya mengikuti GR5a.
  Digantikan GR6b.
- **GR6b: daftar aset, tarif, tipe aset, dan metode pembayaran menuntut
  salah satu izin pemakai atau pengelolanya** (PW135, Nizar, 29 Desember
  2026), dengan daftar izin yang sama seperti backend (P104,
  `backend-js#11`). Daftar Aset ditutup bagi Staff dan Supervisor walau
  backend menerima `read-dashboard-outlet`: keduanya tidak punya menu ke
  sana, dan status aset tetap tampil di panel Status Venue Dashboard. Tab
  reservasi yang lamannya tertutup disembunyikan.
- **GR7a: data pendukung form menjadi syarat hanya bila wajib untuk
  menyimpan**, misalnya kategori di form produk dan akun tujuan di buat
  metode pembayaran. Data opsional tetap menampilkan pesan gagal memuat
  di tempat.
- **GR8a: halaman galat desain A** (pemilik proyek, 12 November 2026):
  satu komponen `components/galat/halaman-galat.tsx` bergaya halaman
  daftar dan verifikasi (panel krem dengan tanda Tachyon, "Kode galat",
  angka kode besar, dan "Data toko Anda aman"; di sampingnya judul,
  penjelasan, tombol navy, dan tautan karamel). 404 (`app/not-found.tsx`,
  judul `title.absolute` sejak PW35)
  dan 500 (`app/error.tsx`, `app/global-error.tsx`, dengan "Coba lagi"
  lewat `unstable_retry` dan kode galat `digest`) memakai halaman penuh;
  403 pesan di tempat GR2a memakai versi tertanam di area isi dashboard,
  sehingga sidebar dan topbar tetap ada. Teks 400 tersedia di komponen
  yang sama, tetapi belum ada rute yang memakainya, karena Next tidak
  punya halaman 400 per rute.
- **Suite e2e penuh hanya dijalankan saat penting** (6 Oktober 2026),
  menggantikan PF6a: penyesuaian backend, penelusuran bug atau galat
  yang butuh uji menyeluruh, atau atas permintaan pemilik proyek. Setiap
  commit kode tetap melewati `tsc`, ESLint, vitest penuh, dan spec e2e
  modul yang terdampak.
- **Pekerjaan setelah ini adalah utang kecil gerbang rute** (selesai di
  `dc0af1c`).
- **Seluruh nama izin di `features/` merujuk `IZIN`** (6 Oktober 2026,
  `dc0af1c`), bukan hanya yang kembar dengan izin gerbang, agar nama izin
  punya satu sumber dan salah ketik tertangkap `tsc`. Aturan aksi tetap
  di `features/<modul>/izin.ts` (keputusan rancangan butir 9), dan data
  template role tetap teks.
- **Pekerjaan setelah itu adalah form role ke React Hook Form dan Zod**
  (selesai di `597a163`, Form role).
- Diterapkan tanpa ditanyakan (`dc0af1c`): objek izin lokal seperti
  `IZIN_PENJUALAN` dipertahankan sebagai alias, sehingga pemakai dan
  test-nya tidak berubah; `revisiTransferStok` diganti nama menjadi
  `buatTransferStok`; izin ruang dan lokasi di layout outlet, halaman
  `/dashboard`, pengaturan gudang, dan sidebar ikut merujuk `IZIN`; dan
  cabang keterangan tanpa `update-akunkas` dibuang setelah terbukti tidak
  tercapai dari kode layout outlet dan gerbang.
- Diterapkan tanpa ditanyakan (`bc388c6`): selama sesi belum masuk, isi
  halaman diteruskan seperti sebelumnya, agar pesan tanpa izin tidak
  tampil sebelum daftar izin diketahui; `bolehBukaHalaman` tetap
  mencocokkan persis untuk sidebar dan kartu, dan gerbang memakai
  `bolehBukaRute`; rute statis didahulukan dari pola `[id]`; halaman
  berizin per bagian (profil toko, Pindah Dana) dan setup gudang ditulis
  sebagai entri kosong; rute tanpa entri tetap diloloskan, dan test unit
  kelengkapan yang menolak halaman tanpa entri; serta spec e2e membaca
  izin peran pengguna uji dari backend, bukan mengandaikannya.

### Form role

Diputuskan pemilik proyek pada 6 Oktober 2026 (`597a163`). Labelnya RL:

- **RL1a: galat validasi form role tampil di bawah tiap isian**, seperti
  form lain; penolakan backend tetap satu paragraf di atas tombol simpan.
- **RL2a: ubah posisi hanya mengirim field yang berubah** (keputusan
  rancangan butir 15). Deskripsi yang dikosongkan dikirim sebagai teks
  kosong, daftar wewenang dikirim utuh hanya bila susunannya berubah,
  dan simpan nonaktif selama tidak ada perubahan.
- **RL3a: batas atas level hanya diperiksa form bila level pengguna
  aktif diketahui.** Bila tidak, form hanya menuntut bilangan bulat
  minimal 1, dan backend yang menolak level setara atau melebihi level
  pengguna, dengan pesannya ditampilkan.
- **Pekerjaan setelah ini adalah fase rancangan dan perbaikan UI/UX,
  layout, dan palet warna.** Seluruh rancangannya ditentukan pemilik
  proyek sendiri; tidak ada usulan desain yang diterapkan tanpa
  arahannya (`inti/status.md`, Pekerjaan berikutnya).
- Diterapkan tanpa ditanyakan (`597a163`): nama dipangkas dan dibatasi 3
  sampai 50 karakter serta deskripsi 255, sesuai validator backend
  (sejalan T4a); level desimal ditolak, bukan dipotong (sejalan SH4a);
  penjelasan wewenang dasar pindah ke `constants.ts` sebagai data;
  `selectedPermissions` dan penulisnya dipertahankan namanya agar handler
  wewenang tidak berubah; teks tombol simpan tetap "Simpan Perubahan" di
  kedua mode; dan kedua skenario e2e dibuktikan gagal terhadap form lama
  sebelum form diubah.

### Template role

Diputuskan pemilik proyek pada 21 Oktober 2026 (`ffd3994`, `4088d9e`):

- **Nama izin template mengikuti seed backend.** `delete-jurnal-stok`
  dibuang setelah P24; nama yang tidak ada di basis data membuat
  pembuatan role dijawab 400, dan skenario e2e template menangkapnya.
- **Stock opname**: Supervisor `create`, `read`, dan `submit`; Manajer
  dan General Manajer keempatnya, termasuk `review`.
- **Absensi**: `read-absensi` untuk Supervisor ke atas; `create-absensi`
  dan `update-absensi` untuk Manajer dan General Manajer. Absen diri
  sendiri tidak butuh izin.
- **Stock adjustment per ruang** (`read-stock-adjustment-outlet` dan
  `read-stock-adjustment-gudang`, RH3a) untuk Supervisor ke atas.
- Guest, Staff, dan Kasir tidak mendapat izin tambahan.
- **Pembelian stok** (RH6a, pemilik proyek 26 Oktober 2026, `5b8cbd9`):
  Supervisor `read-pembelian-stok` saja, untuk memantau stok masuk lewat
  daftar dan detail per ruang. Ia tidak membuka catat maupun Belanja
  Stok, karena tidak memegang `read-akunkas`, dan izin itu sengaja tidak
  ditambahkan agar saldo akun kas tidak terbuka baginya. Manajer dan
  General Manajer memegang keempat izin, setara beban operasional.

- **TR1a: batas 120 izin per role dinaikkan di backend** (pemilik
  proyek, 24 November 2026; `kontrak/temuan.md` butir 191). Template
  General Manajer (133 izin) tetap utuh, dan spec `akses/template-role`
  untuk General Manajer tetap merah sampai backend berubah. Backend
  `6478d29` (B377) menyamakan batas dengan jumlah izin seed (163); spec
  itu lolos 26 November 2026 (PW02).

### Utang pengujian akses 24 November 2026

Diputuskan pemilik proyek 24 November 2026, dari temuan spec utang
pengujian kelompok 1.

- **AP1a: aksi Kelola Pengguna mengikuti izin endpoint-nya** (keputusan
  rancangan butir 14, `aksiPengguna` di `features/pengguna/izin.ts`):
  Tambah Pengguna dengan `create-pengguna`, Edit dengan `update-pengguna`
  atau pada baris diri sendiri (`checkPermissionOrSelf` backend), dan
  Hapus dengan `delete-pengguna`. Aturan level tetap berlaku.
- **AP2a: baris tanpa aksi tidak punya tombol menu**, seperti daftar
  diskon bagi pengguna baca-saja.

### Bug dan temuan frontend 23 November 2026

Diputuskan pemilik proyek 23 November 2026, dari daftar bug dan temuan frontend yang tersisa.

- **GR9a: pesan 403 menyebut halaman dan izin yang dibutuhkan**: judul
  tetap "Akses ditolak"; penjelasan menyebut nama halaman dari label menu
  (`labelMenuRute`), dan kotak "Izin yang dibutuhkan" memuat izin yang
  kurang (`syaratKurangRute`) dengan deskripsi dari backend
  (`GET /permission`, terbuka bagi setiap pengguna yang masuk), cadangannya
  nama yang dirapikan (`lib/auth/label-izin.ts`); izin alternatif ditulis
  "Salah satu: A, atau B". Atas permintaan pemilik proyek, nama izin tidak
  ditampilkan teknis.

### Trace syarat rute (25 November 2026)

Spec `akses/syarat-rute` membuka setiap rute `IZIN_HALAMAN` (statis dan
ber-`[id]` dengan id uji) sebagai peran uji yang memegang tepat izin
syaratnya ditambah izin dashboard ruangnya, lalu menolak setiap respons
403. Halaman Akun Toko dikecualikan karena gerbangnya juga memeriksa level
Owner (OA7). Temuannya diputuskan pemilik proyek:

- **SR1a: kartu ringkasan Keuangan mengikuti izin datanya.** Kartu laba
  rugi hanya bagi `read-laporan` dan kartu saldo akun kas hanya bagi
  `read-akunkas`, tanpa permintaan bila izinnya tidak ada; tanpa keduanya
  baris kartu tidak tampil. Sebelumnya layout Keuangan meminta keduanya di
  setiap halaman Keuangan, termasuk Mesin Kasir dan Belanja Stok.
- **SR2a: syarat yang ditambahkan.** Buat Penjualan mensyaratkan
  `read-pajak` atau `akses-pos` (pajak menentukan total); Buat Bahan Baku
  dan Penerimaan Stok gudang mensyaratkan `read-location`, sama dengan
  Penerimaan Barang outlet.
- **SR3a: resep Buat Produk mengikuti `read-bahan`.** Tanpa izin itu
  bagian resep tidak tampil dan bahan tidak diminta, sehingga produk
  berstok langsung tetap dapat dibuat. Mode ubah tidak berubah.
- **SR4a: Profil Toko tanpa outlet mengarah ke Setup.** Teksnya "Tenant ini
  belum memiliki Outlet. Lengkapi langkah Lokasi outlet di Setup lebih
  dulu." dengan tautan "Lengkapi setup" ke `/setup`, menggantikan arahan
  lewat aplikasi Tachyon POS (setup ada di web sejak SA1a).
- **SR5a: resep Ubah Produk juga mengikuti `read-bahan`.** Ditemukan saat
  trace memakai id nyata untuk rute ber-`[id]`. Tanpa izin itu bagian resep
  tidak tampil dan bahan tidak diminta; resep yang sudah ada tetap di nilai
  form, sehingga menyimpan mengirimnya apa adanya (dibuktikan
  `inventaris/produk/crud-produk`, SR5a).

Rute ber-`[id]` ditelusuri dengan id nyata yang dibaca sebagai Owner dari
endpoint daftarnya; tiga rute ubah (pengajuan DRAFT, surat jalan PENDING di
outlet dan gudang) memakai id uji yang tidak ada selama data uji tidak
punya dokumen berstatus itu.

### Izin kontrak kompensasi dilepas dari template (PW110)

- **TR3a: template tidak memuat izin `*-kontrak-kompensasi`** (Nizar,
  22 Desember 2026, `frontend-web#59`). Tachyon POS tidak menyediakan
  penggajian, dan backend `yoga` `811cabb` menutup seluruh
  `/api/kontrakkompensasi` (AR120, P98). Template Manajer kehilangan
  `read-`, General Manajer keempat izinnya. Role yang sudah ada di toko
  tidak berubah, dan izinnya tetap di seed backend sampai rilis web ini
  ada di produksi, sehingga grup "Manajemen Kontrak" masih tampil di
  form role. Urutan rilis web dan backend bebas.

### Template sesuai peran dan ruang outlet (PW60, 5 Desember 2026)

Diputuskan pemilik proyek pada 5 Desember 2026, sesudah backend B397
(`/location/current` cukup login) dan temuan pemilik proyek bahwa login
Guest selalu terpental ke Profil:

- **TR2a: Kasir dan Staff mengelola stok outlet.** Template Kasir
  ditambah `read-dashboard-outlet`, `read-bahan`, `read-jurnal-stok`,
  `read-stock-adjustment-outlet`, `read-stock-opname`,
  `create-stock-opname`, `submit-stock-opname`, `opname-inventory`, dan
  `update-inventory-minimum`; Staff mendapat izin stok yang sama tanpa
  izin POS dan pelanggan. Tidak ada `create-bahan`, `update-bahan`,
  maupun `delete-bahan`. Deskripsi kedua template menyebut lokasi kerja
  Outlet. Alasan pemilik proyek: Kasir dan Staff ikut mengelola stok
  dan bahan baku di outlet, dan pelakunya tercatat. Opname dan jurnal
  stok memang mencatat pelaku; stok minimum dan data induk bahan belum
  (`kontrak/temuan.md` butir 199).
- **TR3a: batas outlet lewat lokasi kerja.** Izin tulis stok backend
  tidak dibedakan per ruang, sehingga batasnya lokasi kerja Outlet (P61).
  Dialog pengguna memperingatkan "Isi lokasi kerja Outlet agar pengguna
  ini hanya mengelola stok outlet." bila peran terpilih memegang salah
  satu dari `create-stock-opname`, `submit-stock-opname`,
  `opname-inventory`, dan `update-inventory-minimum` tanpa
  `akses-lintas-outlet` dan lokasi kerja kosong; peringatan tidak
  menahan simpan (`peringatanLokasiKerjaStok`,
  `features/pengguna/lokasi-kerja.ts`).
- **TR4a: rute stok outlet tanpa `read-location`.** Stok, Bahan Baku,
  Stock Opname, Buat Stock Opname, Stock Adjustment, dan Jurnal Stok
  outlet membaca outlet tenant lewat `/location/current`; mode lintas
  (`GET /location` dan pemilih lokasi) hanya bagi pemegang
  `akses-lintas-outlet` dan `read-location` (`modeLintasCakupan`,
  `features/inventaris/cakupan.ts`). Rute outlet lain (Buat Bahan Baku,
  pengajuan, penerimaan, pembelian, jadwal, dan lainnya) tidak berubah.
- **TR5a: tombol aksi mengikuti izin endpoint-nya** (keputusan rancangan
  butir 14), di ruang outlet dan gudang: Tambah Bahan Baru, Edit, dan
  Hapus bahan mengikuti gate rute buat dan ubah (`create-bahan`,
  `update-bahan` beserta syarat rutenya) serta `delete-bahan`; Buat
  Opname mengikuti gate rute buatnya (`create-stock-opname`); Ubah batas
  minimum `update-inventory-minimum`; Sesuaikan stok `opname-inventory`.
- **GR10a: layout ruang outlet tidak menuntut `read-dashboard-outlet`.**
  Setiap laman dijaga `IZIN_HALAMAN` lewat `GerbangRute`, dan laman
  `/dashboard/outlet` sendiri menuntut `read-dashboard-outlet`. Sesudah
  login, pengguna tanpa izin dashboard diarahkan ke laman outlet pertama
  yang boleh dibukanya (`halamanOutletPertama`,
  `components/sidebar-menu.ts`; Guest: Penjualan), dan menu Dashboard
  tidak tampil. Template Guest tidak berubah. Layout tetap menahan isi
  sampai sesi masuk, karena `GerbangRute` memasang isi selama sesi
  dimuat; tanpa penahan itu laman outlet mengirim permintaan sebelum
  lokasi kerja diketahui (ditemukan spec `auth/ruang-lokasi-kerja` dan
  `auth/gerbang-rute` saat PW60).
- Tidak berubah: form produk, kartu lokasi Profil Toko, dan panel Status
  Staf tetap menuntut `read-location`.
- **TR6a: Supervisor membuka Jadwal** (pemilik proyek, 5 Desember 2026,
  PW65). Peta uji PW61 menunjukkan jadwal outlet dan gudang ditolak bagi
  template Supervisor karena tidak memegang `read-pengguna`, padahal
  kalender jadwal menampilkan staf dari `GET /pengguna` yang di backend
  menuntut izin itu (`routes/penggunaRoute.js`). Template Supervisor
  ditambah `read-pengguna` saja, tanpa izin tulis jadwal dan tanpa
  `read-role`: laman Pengguna tetap ditolak, tombol Auto-Generate tidak
  tampil, dan panel Status Staf dashboard ikut tampil. Peran yang sudah
  dibuat dari template sebelum PW65 tidak berubah sendiri.
- **TR7a: Kasir memfinalisasi penjualan** (pemilik proyek, 6 Desember
  2026, PW66). Uji per peran PW66 menunjukkan penjualan yang dibuat Kasir
  di web berhenti di Draft: web selalu membuat Draft (FS1a,
  `modul/penjualan.md`), dan finalisasinya lewat `PUT /penjualan/:id` yang
  menuntut `update-penjualan`, sedangkan template Kasir tidak
  memegangnya (tidak ada catatan keputusan yang menahannya). Template
  Kasir ditambah `update-penjualan`, sehingga Kasir memfinalisasi invoice
  di detail seperti Supervisor. Izin yang sama memberi Kasir Void
  penjualan Draft dan Belum Bayar tanpa bayar, serta ubah Draft; Hapus
  Draft (`delete-penjualan`) dan batalkan pembayaran (`update-pembayaran`)
  tetap tidak. Form buat penjualan tidak berubah (FS1a tetap). Peran Kasir
  yang sudah ada di toko tidak ikut berubah. Pilihan lain yang ditolak:
  tombol Simpan Penjualan langsung di form (membalik FS1a), dan tetap
  hanya Draft dengan finalisasi oleh Supervisor.
- **TR8a: Kasir membuka kasir, atasan membaca sesi kasir** (pemilik
  proyek, 6 Desember 2026, PW67). Izin sesi kasir sudah ada di seed
  backend sejak 3 November 2026 (`32b603b`), tetapi tidak dipegang
  template mana pun, sehingga Mesin Kasir dan Laporan Tutup Kasir
  tertutup bagi setiap template dan penjualan Kasir di aplikasi tidak
  pernah masuk laporan tutup kasir; tidak ada catatan keputusan yang
  menahannya. Template Kasir ditambah `buka-tutup-kasir`: Kasir wajib
  membuka kasir di aplikasi sebelum bertransaksi (`kasirBuka.js`
  backend, `KASIR_BELUM_DIBUKA`), dan penjualannya membawa `sesiKasirID`.
  Supervisor, Manajer, dan General Manajer ditambah `read-sesi-kasir`
  (Mesin Kasir, rincian sesi, dan Laporan Tutup Kasir terbuka untuk
  dibaca); Manajer dan General Manajer juga `kelola-perangkat-kasir`
  (tambah, ubah, dan lepas mesin kasir serta Tutup kasir dari web).
  Supervisor ke atas tidak memegang `buka-tutup-kasir`, sehingga tetap
  bertransaksi memakai sesi yang terbuka di perangkat (K-09). Kasir
  tetap `peranKasir` (GR12a): laman Laporan dan Mesin Kasir ditolak
  baginya. Peran yang sudah ada di toko tidak ikut berubah. Dijaga unit
  test `tests/unit/lib/auth/sesi-kasir-template.test.ts` dan bukti
  aplikasi di `tests/peran/keuangan.spec.ts` (merah terhadap template
  lama: penjualan 201 tanpa sesi, buka kasir 403).

### Akses per peran sesudah uji per peran (PW72, 6 Desember 2026)

Permintaan pemilik proyek saat meninjau hasil uji per peran PW64.

- **GR11a: peran baca keuangan hanya membuka Penjualan, Ringkasan
  Laba/Rugi, dan Profil.** Peran baca keuangan adalah pengguna yang
  memegang `read-laporan` dan seluruh izinnya ada di izin template Guest
  (`IZIN_BACA_KEUANGAN`, `lib/auth/permissions.ts`). Baginya hanya
  `RUTE_BACA_KEUANGAN` terbuka: `/dashboard`, Profil, daftar dan detail
  Penjualan, dan Ringkasan Laba/Rugi. Pengaturan Outlet beserta isinya
  (Profil Toko, Metode Pembayaran), master reservasi, Akun Kas & Bank
  (termasuk Pindah Dana), Mutasi Kas, Arus Kas, dan Pembayaran per Metode
  ditolak dari menu maupun alamat langsung, walau izin bacanya dipegang;
  pesannya "Peran Anda hanya untuk membaca Keuangan dan Laporan". Dipilih
  berdasar izin, bukan nama peran, sehingga peran kostum dengan izin
  serupa ikut; peran lain tidak berubah. Backend tetap menjawab data itu
  lewat API (bacanya cukup login atau izin yang dipegang).
- **GR12a: Kasir mengelola dashboard, sesi booking, master reservasi, dan
  membership pelanggan.** Template Kasir ditambah `read-laporan` (kartu
  omzet, laba bersih, HPP, dan grafik Dashboard outlet; status staf tetap
  tidak), `read-booking`, `create-booking`, dan `update-booking` (sesi
  booking dan reservasi penuh; backend tidak punya DELETE sesi booking
  dan mencabut `delete-booking` dari seed), `create-` dan `update-` aset,
  tarif, dan tipe aset (tanpa hapus), serta membership pelanggan: anggota
  penuh dan paket tanpa hapus. Laman Laporan (Ringkasan Laba/Rugi, Arus
  Kas, Pembayaran per Metode) tetap ditutup bagi peran kasir, yaitu
  pemegang `akses-pos` dan `read-laporan` yang seluruh izinnya di template
  Kasir; pesannya "Halaman ini tidak termasuk peran kasir". Supervisor,
  Manajer, dan General Manajer ditambah membership pelanggan penuh
  (anggota dan paket). Langganan akun toko (`read-langganan`) tidak
  termasuk. Peran yang sudah dibuat dari template sebelumnya tidak
  berubah sendiri.
- Ditemukan bersamaan dan diperbaiki: tombol Buat Penjualan tampil tanpa
  izin laman Buat Penjualan, dan laman Aset, Tarif, serta Tipe Aset
  menampilkan Tambah, Edit, dan Hapus tanpa izin. Kini Tambah dan Edit
  mengikuti gerbang laman form, Hapus mengikuti `delete-<master>`
  (`features/aset/izin-master.ts`); `MenuEditHapus` menyembunyikan butir
  yang tidak diberi aksi.

### Tombol aksi menurut izin endpoint (PW73, 6 Desember 2026)

Ditemukan pemindai tombol aksi per peran (`referensi/peta-uji-peran.md`,
Tombol aksi per rute) dan diperbaiki menurut keputusan rancangan butir 9
dan 14, atas pilihan pemilik proyek dalam dialog PW73:

- Produk: Tambah dan Edit mengikuti gerbang laman form (`create-produk`
  atau `update-produk` beserta izin baca isiannya), Hapus mengikuti
  `delete-produk` (`aksiProduk`, `features/produk/izin.ts`).
- Kategori: Tambah, Edit, dan Hapus mengikuti `create-`, `update-`, dan
  `delete-kategori` (`aksiKategori`, `features/kategori/izin.ts`).
- Posisi & Akses: Tambah Posisi dan Edit mengikuti gerbang laman form,
  Hapus mengikuti `delete-role` (`aksiRole`, `features/role/izin.ts`);
  pembanding level tetap menonaktifkan aksi atas posisi setara atau lebih
  tinggi.
- Buat Reservasi Baru di kepala modul reservasi mengikuti gerbang laman
  buat reservasi (`bolehBuatReservasi`, `features/sesi-booking/izin.ts`),
  karena Staff dan Supervisor membuka master reservasi tanpa
  `create-booking` (sampai GR6b menutupnya).

Kolom Aksi Produk dan Kategori kosong bila tidak ada aksi baris, seperti
Pajak dan Bahan Baku. Tidak ada template bawaan yang memegang izin
endpoint tanpa izin baca laman form-nya, sehingga gerbang laman dan izin
endpoint sejalan bagi template.

## Catatan

### Catatan dari form role

Dikerjakan pada 6 Oktober 2026 dalam satu commit, `597a163`, terhadap
backend `yoga` `fc29433`; `origin/yoga` tidak maju sejak itu.

- Isian form role beralih dari `useState` dan validasi di `handleSubmit`
  ke React Hook Form dan Zod, dengan `noValidate`. Tampilan, teks, label,
  dan id isian tidak berubah, dan ketiga handler wewenang tidak disentuh.
- Empat cacat form lama terbukti dari kode dan diperbaiki: nama hanya
  dijaga atribut `required` browser dan dikirim tanpa `trim`; deskripsi
  yang dikosongkan tidak dikirim; level desimal dipotong `parseInt`; dan
  setiap simpan ditolak bila level pengguna aktif tidak dapat ditentukan.
- Galat validasi tampil di bawah tiap isian (RL1a). Ubah hanya mengirim
  field yang berubah, dan simpan nonaktif selama tidak ada perubahan
  (RL2a). Batas atas level hanya diperiksa form bila level pengguna
  diketahui (RL3a).
- Lapisan murninya di `features/role/schema.ts` dan
  `features/role/payload.ts` (`referensi/arsitektur.md`).
- Dasar RL2a dibaca dari backend lebih dulu: `roleService.update` menulis
  hanya field yang dikirim, dan validator mode update menjadikan seluruh
  field opsional. Kontrak `PUT /role/:id` dikoreksi (`kontrak/payload.md`).
- Kedua skenario e2e baru dijalankan terhadap form lama lebih dulu dan
  gagal keduanya, lalu lolos setelah peralihan. Vitest 620 lolos di 73
  berkas, dan `tests/e2e/roles` 7 lolos (`inti/pengujian.md`). Suite e2e penuh
  tidak dijalankan.
- Tidak ada temuan backend baru.
- Keputusan: `modul/akses.md` (Form role, RL1a sampai RL3a).

### Catatan dari utang kecil gerbang rute

Dikerjakan pada 6 Oktober 2026 dalam satu commit, `dc0af1c`, terhadap
backend `yoga` `fc29433`; `origin/yoga` tidak maju sejak itu.

- `IZIN` menjadi satu sumber nama izin: 24 izin aksi ditambahkan,
  sehingga memuat 71 nama dalam tiga kelompok (ruang dan baca, tulis
  halaman form, dan aksi di dalam halaman). Atas keputusan pemilik
  proyek, seluruh izin tulis dipindah, bukan hanya yang kembar.
- Sebelas `features/<modul>/izin.ts` merujuk `IZIN`. Objek lokal seperti
  `IZIN_PENJUALAN` dan fungsi aksi dipertahankan, sehingga pemakai dan
  test unitnya tidak berubah.
- Izin ruang, lokasi, dan tenant di layout outlet, halaman `/dashboard`,
  pengaturan gudang, sidebar, `akses-gudang.ts`, dan halaman profil toko
  ikut merujuk `IZIN`.
- `revisiTransferStok` diganti nama menjadi `buatTransferStok`, karena
  `create-transfer-stok` dipakai untuk membuat dan merevisi surat jalan.
- Cabang keterangan tanpa `update-akunkas` di halaman ubah akun kas
  dibuang. Cabang itu terbukti mati dari kode: layout outlet tidak
  memasang isi sampai sesi masuk, dan sesudahnya gerbang rute menuntut
  `update-akunkas` untuk rute itu (GR5a).
- Yang sengaja tetap teks: `lib/roleTemplates.ts` dan
  `features/role/constants.ts` (data), serta dua pembanding nama di
  `features/role/form-role.tsx`.
- Seluruh 71 nama di `IZIN` disilang dengan `seeds/permissionSeed.js`
  backend lewat skrip: tidak ada yang hilang.
- Vitest 604 lolos di 72 berkas, dan spec e2e terdampak 121 lolos dan 3
  skipped (`inti/pengujian.md`). Suite e2e penuh tidak dijalankan.
- Tidak ada perubahan perilaku selain cabang mati itu, tidak ada temuan
  backend baru, dan kontrak tidak berubah.
- Keputusan: `modul/akses.md` (Gerbang rute).

### Catatan dari gerbang rute

Dikerjakan pada 5 dan 6 Oktober 2026 dalam satu commit, `bc388c6`,
terhadap backend `yoga` `fc29433`; `origin/yoga` tidak maju sejak itu.

- Suite e2e penuh yang tertunda sejak `628f52e` dijalankan di awal sesi,
  sebelum perubahan: 436 lolos dan 16 skipped, sesuai hitungan.
- `GerbangRute` (`components/gerbang-rute.tsx`) dipasang di
  `app/dashboard/layout.tsx`. Rute yang syaratnya tidak dipenuhi tidak
  dipasang isinya dan menampilkan pesan di tempat, tanpa pengalihan.
- `IZIN_HALAMAN` kini memuat seluruh 83 halaman di bawah `/dashboard`: 44
  entri baru, dengan rute berparameter sebagai pola `[id]`. `syaratRute`
  mencocokkan persis lebih dulu, lalu pola bersegmen sama
  (`referensi/arsitektur.md`).
- `IZIN` bertambah 23 izin tulis: halaman form menuntut izin baca dan
  izin tulisnya, sedangkan halaman detail hanya izin baca (GR5a).
- Syarat setiap rute diturunkan dari hook yang dipanggil halamannya,
  lewat skrip sekali pakai yang menelusuri impor setiap `page.tsx`, dan
  dari izin endpoint di kontrak; tidak ada yang diwariskan dari induk.
- Lokasi di buat bahan baku, bahan baku di form produk, dan pajak di buat
  penjualan terbukti opsional dari kode, sehingga tidak menjadi syarat
  (GR7a).
- Pemeriksaan izin baca di halaman pajak dibuang (GR4a); kartu indeks
  pengaturan tetap membaca `bolehBukaHalaman`.
- Vitest 603 lolos di 72 berkas. Spec baru
  `tests/e2e/auth/gerbang-rute.spec.ts` lolos 2, dan skenario tertolaknya
  terbukti gagal tanpa gerbang. Spec terdampak: 83 lolos, lalu 60 lolos
  dan 2 skipped (`inti/pengujian.md`).
- Suite e2e penuh tidak dijalankan ulang setelah perubahan. Sejak
  6 Oktober 2026 suite penuh hanya dijalankan saat penting
  (`modul/akses.md`, Gerbang rute).
- Tidak ada temuan backend baru. `kontrak/izin-halaman.md` mendapat
  tabel rute turunan; kontrak lain tidak berubah.
- Keputusan: `modul/akses.md` (Gerbang rute, GR1a sampai GR7a).

### Catatan dari useAuthGuard berulang

Dikerjakan pada 5 Oktober 2026 dalam satu commit, `628f52e`, terhadap
backend `yoga` `fc29433`; `origin/yoga` tidak maju sejak itu.

- Baris impor dan baris pemanggilan `useAuthGuard()` dibuang dari 37
  berkas: 24 di `app/` dan 13 di `features/`, beserta empat baris kosong
  yang menjadi berlebih. Tidak ada baris yang ditambahkan, dan perilaku
  tidak berubah.
- Pemetaan terhadap `9195472` dibuktikan ulang sebelum diterapkan:
  jumlah pemanggil sama, tidak ada yang memakai nilai kembalian hook,
  dan bentuk kedua baris seragam di setiap berkas.
- Guard sesi dashboard kini hanya dipasang di `app/dashboard/layout.tsx`
  (`referensi/arsitektur.md`), dan `features/` tidak lagi mengimpor
  `useAuthGuard`.
- Spec baru `tests/e2e/auth/guard-dashboard.spec.ts`: tanpa sesi, empat
  rute di bawah `/dashboard` berakhir di `/login`. Skenarionya lolos
  juga terhadap kode lama; gunanya menjaga guard layout sebagai
  satu-satunya penjaga.
- Vitest penuh 593 lolos, dan spec e2e terdampak 98 lolos dan 2
  skipped. Suite e2e penuh tidak dijalankan, atas keputusan pemilik
  proyek, dan menjadi langkah pertama pekerjaan berikutnya
  (`inti/pengujian.md`).
- Tidak ada temuan backend baru, dan kontrak tidak berubah.
- Keputusan: `modul/akses.md` (useAuthGuard berulang).

## Utang terbuka

Tidak ada utang terbuka per 26 November 2026. Syarat 44 entri baru
`IZIN_HALAMAN` dibuktikan lewat trace nyata `akses/syarat-rute` dan
dilunasi 25 November 2026 (`arsip/riwayat-pengujian.md`).

Temuan PW60 yang dibawa ke PW64 dilunasi 6 Desember 2026 (`2d978d9`):
menu gudang hanya tampil bila ruang gudang boleh dibuka, dan rute jadwal,
Generate, shift, pola roster, serta rekap absensi outlet melepas
`read-location`. Uji per peran template bawaan kini menjadi kelompok
pengujian sendiri (`npm run test:e2e:peran`, `inti/pengujian.md`);
skenario khusus per rute yang belum diuji dipecah ke PW66 sampai PW77.
Tombol aksi di seluruh laman terbuka diuji sejak PW73 (`f239e70`), dan
skenario penjualan, pelanggan, dan membership per template sejak PW66
(`53219f4`; `referensi/peta-uji-peran.md`, Skenario PW66).
