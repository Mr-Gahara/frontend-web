# Modul Inventaris

Sifat perubahan: **Jarang**: bertambah saat modul ini dikerjakan; isi lama diubah hanya bila terbukti keliru.

Lapis per modul: kirim hanya saat modul ini dikerjakan. Isinya dipindah dari docs/refactor pada 19 Oktober 2026 tanpa perubahan.

## Keputusan

### Submodul stock adjustment

- **Data yang terbukti salah dari backend tidak ditampilkan sebagai nilai.**
  Selama mapper backend salah (`kontrak/temuan.md` butir 18), saldo sistem,
  koreksi, dan alasan tampil sebagai `-` atau keterangan "belum dikirim
  server", bukan 0 atau "tidak ada alasan". Sejak mapper diperbaiki
  (`f27f093`), nilainya ditampilkan apa adanya (`2b3b52d`).
- **Kolom sumber dimunculkan kembali** di daftar dan detail (21 September
  2026). Sumber diturunkan dari `referenceType`: "Stock Opname" disertai
  nomor dokumennya dan bertaut ke dokumen itu, "Koreksi Manual" tanpa
  tautan. Kolom ini sempat dihapus karena respons tidak membawa
  `referenceType` dan kolom lama hanya mengulang nomor jurnal.
- **Kolom catatan per item dihapus**, karena backend tidak punya sumber data
  untuknya dan membuang `catatanItem` dari respons.
- **Saldo sistem adalah saldo saat disetujui** (`qtyCurrent`). Stok saat
  draf dibuat (`qtySnapshot`) tampil di bawahnya hanya bila berbeda, sebagai
  tanda stok bergerak selama opname berlangsung.
- **Ruang outlet hanya menampilkan adjustment lokasi Outlet** (22 September
  2026, `a5e9cec`), dengan cakupan outlet seperti halaman inventaris outlet
  lain. Adjustment hasil opname gudang tidak tampil di ruang outlet, dan
  sampai ruang gudang punya halaman stock adjustment tidak tampil di mana
  pun di web; sejak `247cf2d` halaman itu ada. Gate halaman
  ditambah `read-location` karena cakupan memanggil `/location/current`
  (`fe5dd9c`); dibuang di PW60, karena sejak backend B397 izin itu tidak
  dibutuhkan (`modul/akses.md` TR4a).
- **Ruang gudang menampilkan adjustment seluruh lokasi bertipe Gudang**
  (23 September 2026, `247cf2d`), tanpa cakupan per gudang (Model bisnis
  MVP). Daftar dan detail memakai komponen bersama dengan ruang outlet,
  dibedakan lewat `ruang`. Gate halamannya cukup `read-stock-adjustment`,
  karena ruang gudang tidak memanggil `/location`.
- **Detail menolak adjustment dari ruang yang salah** (23 September 2026).
  Id milik ruang lain yang dibuka lewat URL menampilkan pesan beserta
  tombol kembali, bukan isi dokumen. Ini penjaga tampilan demi aturan stok
  outlet dan gudang tidak tercampur, bukan pengaman akses: backend tidak
  membatasi stock adjustment per ruang (`kontrak/temuan.md` butir 40).
  Adjustment yang lokasinya sudah terhapus tetap ditampilkan.
  Sejak backend `yoga` `12c143f` backend membatasinya lewat izin per ruang
  (RH3a).
- **Tombol setelah setujui di detail opname gudang menuju jurnal
  penyesuaian gudang**, sejalan dengan ruang outlet, menggantikan tautan
  lama ke jurnal stok gudang.
- **Kegagalan memuat daftar stock adjustment tampil sebagai pesan**,
  sejalan dengan keputusan submodul jurnal stok.

### Submodul jurnal stok

- **Kegagalan memuat tidak lagi tampil sebagai daftar kosong.** Tabel
  menampilkan pesan error, dan halaman outlet membedakan "gagal memuat
  lokasi" dari "lokasi belum dikonfigurasi".

Diputuskan pemilik proyek pada 21 Oktober 2026 (penyesuaian backend
`ridho` `b5b367a`, B102; `081d5dc`, `b03c276`):

- **Daftar jurnal berhalaman di server**: lokasi, periode, arah, dan
  alasan dikirim sebagai query, dan `DataTable` memakai paginasi server
  (10, 20, atau 50 baris). Mengganti filter, ukuran, atau lokasi kembali
  ke halaman 1.
- **Kotak cari nama bahan disembunyikan** sampai backend menerima query
  pencarian (`kontrak/temuan.md` butir 150), lalu dikembalikan. Jurnal
  stok adalah pengecualian keputusan rancangan butir 27, karena tumbuh
  satu baris per bahan setiap penjualan.
- **Lingkup per tipe lokasi dikirim sebagai satu `locationID`**: ruang
  gudang memakai lokasi Gudang pertama, dan pilihan Semua Outlet memakai
  satu-satunya outlet; bila outlet lebih dari satu, halaman meminta
  memilih satu outlet (`lokasiSatuOutlet`, MVP). Filter tipe lokasi
  diminta ke backend (butir 151).
- **Filter periode** Dari tanggal dan Sampai tanggal memakai
  `PilihTanggal`, dengan periode awal tanggal 1 bulan berjalan sampai
  hari ini, disetujui dari pratinjau. Reset Filter mengembalikan periode,
  arah, dan alasan.
- **Rute jurnal gudang menuntut `read-location`** selain
  `read-jurnal-stok`, karena halamannya mencari lokasi gudang
  (`029413d`).

Diputuskan pemilik proyek pada 12 November 2026 (penyesuaian backend
`ridho` lokal `d6709a1`, P78, B319):

- **JS1a: filter alasan menerima "Pembelian" dan "Penjualan"**, dan
  badge keduanya berwarna sendiri: Penjualan karamel, Pembelian sage
  (teks navy, karena karamel di latar muda kurang kontras). Jurnal
  penjualan lama tetap "Lainnya".
- **JS2a: rincian jurnal beralasan Penjualan bertaut ke detail
  penjualannya** ("Lihat penjualan <noReferensi>", seperti NZ2a). Nomor
  dibaca dari keterangan bawaan backend karena `penjualanID` tidak
  di-populate; keterangan yang diubah jatuh ke "Lihat penjualan", dan
  tautan disembunyikan bila detail penjualan ditolak izinnya.

### Submodul stok dan inventaris gudang

- **PL1a: pelaku perubahan bahan baku dan batas minimum** (Nizar,
  18 Desember 2026, PW104, `frontend-web#47`). Backend `yoga` `69015e0`
  (B402, B403, P92, butir 199) mengirim `diubahOleh` dan `diubahPada` di
  bahan baku, serta `stokMinimumDiubahOleh` dan `stokMinimumDiubahPada`
  di inventory. Satu baris "Terakhir diubah oleh <nama>, <waktu>"
  (`components/keterangan-diubah.tsx`, `keteranganDiubah` di
  `lib/format.ts`) tampil di bawah judul Edit Master Bahan Baku dan di
  bawah isian Stok Minimum pada dialog Atur Batas Minimum outlet dan
  gudang. Tidak tampil bila backend mengirim `null` (data sebelum
  15 Desember 2026) atau belum memuat field itu; pelaku tanpa nama ditulis
  "pengguna yang sudah dihapus". Backend juga mengisi pelaku saat bahan
  baku dibuat, sehingga bahan baru langsung punya keterangan. Tanpa kolom
  baru di tabel.
- **Gagal mengubah batas minimum atau opname di gudang kini menampilkan
  pesan.** Sebelumnya dialog tetap terbuka tanpa keterangan apa pun.
- **Perilaku lain dipertahankan**: catatan opname tetap wajib, opname tanpa
  selisih tetap diizinkan, dan pilihan "Semua Lokasi" di outlet tetap
  menampilkan stok seluruh lokasi bertipe Outlet. Sejak commit cakupan
  lokasi, pilihan itu hanya untuk owner; staf dibatasi ke lokasi aktif tanpa
  pemilih. Sejak `085ec78`, pembedanya izin lintas outlet, bukan peran
  (Model bisnis MVP).
- **Gate halaman stok menerima izin inventory per ruang** (21 September
  2026). Stok outlet dan bahan baku menerima `read-inventory` atau
  `read-inventory-outlet`; inventaris gudang menerima `read-inventory` atau
  `read-inventory-gudang`. Backend menerima ketiganya untuk lokasi mana pun
  (`kontrak/temuan.md` butir 2), tetapi nama izinnya dimaksudkan per ruang.

- **Tabel stok outlet menampilkan kerangka memuat selama lokasi aktif
  dimuat** (4 Oktober 2026, `eb0181f`), bukan "Tidak ada data stok yang
  ditemukan.": selama itu query stok belum berjalan, sehingga daftar
  kosong belum dapat disimpulkan. Diterapkan tanpa ditanyakan, sejalan
  dengan keputusan submodul jurnal stok. Sejak `753f61e` keadaan memuat
  itu ditampilkan `DataTable` sebagai "Memuat data...", bukan kerangka.

### Submodul stock opname

- **OP1a: pembuat tidak menyetujui opnamenya sendiri** (Nizar,
  22 Desember 2026, PW111, `frontend-web#62`). Backend `yoga` `5c5a1a4`
  (P97, B410, butir 205) menjawab 403 bila penyetuju sama dengan
  pembuatnya, kecuali Owner. Di detail opname outlet dan gudang, tombol
  Setujui bagi pembuat bukan Owner diganti keterangan "Opname Anda
  sendiri harus disetujui pengguna lain atau Owner."
  (`pembuatOpnameSendiri` di `features/stock-opname/izin.ts`), sama
  dengan pola pengajuan stok. Tolak dan Batalkan tetap tampil.
- **Cakupan lokasi di ruang outlet mengikuti peran.** Owner melihat seluruh
  outlet dengan pemilih lokasi (bawaan "Semua Outlet"); staf hanya lokasi
  aktifnya. Dokumen gudang tetap di ruang gudang. Owner dikenali lewat
  `useLevelPenggunaAktif` (keputusan rancangan butir 2). Pembatasan ini hanya di
  tampilan, karena backend mengirim data seluruh tenant kepada pemegang izin
  baca (`kontrak/temuan.md` butir 20). Aturan yang sama diterapkan juga ke
  jurnal stok dan stok outlet dalam commit cakupan lokasi, dan ke daftar
  pengajuan stok (`59e10a1`), serta daftar penerimaan barang (`580a1e1`).
  Sejak `085ec78`, pembedanya bukan peran owner melainkan izin lintas
  outlet, sehingga selama izin itu belum ada di backend semua pengguna
  terkunci ke outlet tenant (Model bisnis MVP). Daftar stock adjustment
  ikut aturan ini sejak `a5e9cec`.
- **Membuat opname di outlet tetap memakai lokasi aktif** untuk semua
  pengguna, termasuk owner, karena opname adalah hitungan fisik di tempat.
- **Tombol aksi disembunyikan sesuai izin**: `submit-stock-opname` untuk
  menghitung dan mengajukan, `review-stock-opname` untuk menyetujui, menolak,
  dan membatalkan (keputusan rancangan butir 14).
- **Pembatalan tersedia untuk DRAFT, SUBMITTED, dan REJECTED** bagi pemegang
  izin tinjau, sejalan dengan backend. Sebelumnya hanya dari SUBMITTED.
- **Simpan sementara hanya mengirim item yang berubah** dibanding data server
  (21 September 2026). Catatan yang dihapus dikirim sebagai string kosong,
  dan simpan tanpa perubahan menampilkan "Tidak ada perubahan untuk
  disimpan" tanpa memanggil backend.
- **Hitungan kosong ditahan selama validator backend menolaknya**
  (`kontrak/temuan.md` butir 22, opsi B). Setiap item yang dikirim membawa
  hitungan angka, dan item berubah yang hitungannya kosong tidak dikirim,
  melainkan dilaporkan dengan pesan "Sebagian perubahan tidak disimpan".
  Konsekuensi yang diterima pemilik proyek: item yang hanya berubah
  catatannya ikut mengirim hitungan yang tampil di layar, sehingga hitungan
  staf lain untuk item yang sama yang tersimpan setelah halaman dimuat dapat
  tertimpa. Risiko ini sama dengan perilaku sebelumnya, dan hilang begitu
  `SERVER_TERIMA_HITUNGAN_KOSONG` di `features/stock-opname/payload.ts`
  dibalik menjadi true.
- **Dialog aksi hanya tertutup saat berhasil**; saat gagal tetap terbuka
  beserta isiannya (keputusan Fase 0).
- **Detail membedakan dokumen yang tidak ditemukan dari kegagalan memuat.**
- **Gate daftar stock opname outlet ditambah `read-location`**, karena
  cakupan outlet memanggil `/location` dan `/location/current`. Dibuang
  di PW60: `/location/current` cukup login sejak B397, dan `/location`
  hanya diminta dalam mode lintas (`modul/akses.md` TR4a).

- **Detail menolak dokumen dari ruang yang salah** (4 Oktober 2026,
  `eb0181f`), sejalan dengan detail stock adjustment. Id milik ruang lain
  yang dibuka lewat URL menampilkan pesan beserta tombol kembali, bukan
  isi dokumen. Ini penjaga tampilan demi aturan stok outlet dan gudang
  tidak tercampur, bukan pengaman akses, dan dokumen yang tipe lokasinya
  tidak diketahui tetap ditampilkan.
- **LK4a: rincian di luar lokasi kerja berpesan sendiri** (pemilik
  proyek, 7 Desember 2026, PW68, `ce0f402`). Rincian stock opname dan
  stock adjustment yang ditolak backend 403 (`tolakLuarLokasi`, "Lokasi
  di luar lokasi kerja Anda") menampilkan "Dokumen ini di luar lokasi
  kerja Anda." beserta tombol Kembali ke Daftar, bukan saran muat ulang
  yang tidak akan berhasil; 404 dan galat lain tetap. Berlaku di ruang
  outlet dan gudang (komponen bersama), lewat `pesanGagalDokumen` di
  `lib/api/error.ts`. Di ruang gudang, pengguna berlokasi kerja Outlet
  sudah ditolak penjaga
  lokasi kerja sebelum rincian dibuka (PW69); rincian dokumen outlet lain
  tidak dapat diuji karena toko uji MVP hanya punya satu outlet (PW74,
  `referensi/utang-pengujian.md`).
- **PIC di form buat menampilkan nama pengguna dari server** (`eb0181f`),
  lewat `usePenggunaSaya`. `picID` tetap dari sesi; selama nama dimuat
  tampil "Memuat data Anda...", dan bila gagal dimuat kembali ke teks
  cadangan, sehingga form tidak tertahan permintaan nama.

### Submodul pengajuan stok

- **Daftar outlet mengikuti cakupan outlet**: pemegang izin lintas outlet
  melihat seluruh outlet dengan pemilih lokasi, pengguna lain hanya
  pengajuan outlet tenant (`085ec78`).
- **Daftar gudang menampilkan pengajuan ke seluruh lokasi bertipe
  Gudang.** Rencana beralih ke per gudang (owner seluruh gudang, petugas
  gudang hanya gudangnya), yang dijadwalkan pemilik proyek pada 22
  September 2026, dibatalkan pada hari yang sama: pengguna tidak terikat ke
  lokasi, dan akses ditentukan RBAC (Model bisnis MVP).
- **Draf tidak pernah tampil di ruang gudang**, karena belum diajukan dan
  belum menjadi urusan gudang.
- **Tab status yang selalu kosong karena izin disembunyikan.** Backend
  hanya mengirim status tertentu kepada petugas transfer tanpa izin setujui
  (`kontrak/temuan.md` butir 21); tab lainnya disembunyikan lewat
  `features/pengajuan-stok/izin.ts`.
- **Kegagalan memuat daftar tampil sebagai pesan**, sejalan dengan
  keputusan submodul jurnal stok.
- **Arah lokasi mengikuti backend** (21 September 2026): gudang asal di
  `dariLocationID`, outlet peminta di `keLocationID`. Halaman buat dan edit
  tetap menampilkan outlet di atas dan gudang di bawah; yang berubah hanya
  field yang diikat dan labelnya ("Outlet Peminta", "Gudang Asal Barang").
  Ditinjau ulang di `7f1de56` (P8, AR1a dan AR5a): `dariLocationID`
  adalah asal barang, bukan selalu gudang. Form menyimpan sisi outlet dan
  gudang beserta arahnya, dan `lokasiMenurutArah` menentukan field yang
  diikat; label mengikuti arah ("Outlet Asal Barang" dan "Gudang Tujuan"
  pada pengembalian).
- **Pengajuan yang tersimpan terbalik tidak tampil di daftar mana pun**, dan
  di detail gudang tombol setujui serta buat surat jalannya dikunci dengan
  keterangan, agar stok tidak bergerak ke arah salah. Tolak tetap aktif.
  Penjaga ini dipertahankan sampai backend memvalidasi tipe lokasi
  (`kontrak/temuan.md` butir 24).
  Ditinjau ulang di `7f1de56` (AR3a): sejak P8 backend memeriksa pasangan
  Gudang dan Outlet saat buat, ubah lokasi, dan setujui, sehingga butir 24
  terjawab. `arahPengajuanValid` kini menerima kedua arah dan menjadi
  cadangan tampilan untuk pasangan lain.
- **Data development yang terbalik dibalik langsung di basis data**, atas
  izin pemilik proyek karena belum ada data produksi (8 pengajuan,
  21 September 2026).
- **Outlet peminta di halaman buat dan edit** (22 September 2026,
  `085ec78`): staf outlet A hanya mengajukan untuk outlet A. Pengguna tanpa
  izin lintas outlet melihat outlet peminta terisi lokasi aktif dan
  terkunci, dan tidak dapat merevisi draf milik outlet lain; pemegang izin
  lintas outlet memilih dari seluruh outlet. Form menentukan outlet lebih
  dulu, lalu memasang form (keputusan rancangan butir 8).
- **Buat dan revisi memakai satu form** (`form-pengajuan-stok.tsx`). Jumlah
  disimpan sebagai teks agar isian kosong tetap tampil kosong, dan aturan
  lama dipertahankan: baris tanpa barang atau berjumlah 0 diabaikan tanpa
  pesan, tetapi harus ada minimal satu baris valid.
- **Detail outlet dan detail gudang tetap dua komponen**, karena perannya
  berbeda (outlet mengajukan, gudang meninjau dan membuat surat jalan);
  keduanya berbagi lapisan data, izin, dan pemformat.
- **Tombol aksi mengikuti izin masing-masing**, tidak hanya status:
  `update-pengajuan-stok` untuk revisi dan ajukan, `approve-pengajuan-stok`
  untuk setujui, `reject-pengajuan-stok` untuk tolak, dan
  `create-transfer-stok` untuk surat jalan.
- **Halaman detail, edit, dan buat tidak punya entri `IZIN_HALAMAN`**,
  mengikuti pola detail stock opname: `useAuthGuard` menjaga sesi, tombol
  aksi mengikuti izin, dan backend menolak dengan 403. Sejak `628f52e`
  sesi dijaga guard layout dashboard, tanpa pemanggilan di halaman.
  Diganti di `bc388c6`: ketiganya punya entri sendiri (GR3a dan GR5a).
- **Revisi hanya untuk DRAFT** di halaman edit, walau backend masih
  mengizinkan APPROVED dan PENDING diubah (`kontrak/temuan.md` butir 25).

Diputuskan pemilik proyek pada 19 Oktober 2026 (perbaikan pengajuan
PENDING, `781c861`, dan tab di URL, `a68a75f`):

- **Pengajuan PENDING kembali dapat dibuatkan surat jalan.** Membatalkan
  surat jalan atau menghapus drafnya mengembalikan pengajuan ke PENDING
  dan mengosongkan `transferStokID`. Backend mengizinkan surat jalan dari
  APPROVED maupun PENDING, tetapi web dulu hanya mengenali APPROVED,
  sehingga pengajuan itu macet tanpa tombol, berlabel "Perlu Tinjauan" di
  gudang dan "Menunggu" di outlet.
- **Tahap, bukan status, menjadi dasar tampilan** (`tahap.ts`): APPROVED
  dan PENDING menjadi PERLU_SURAT_JALAN atau SURAT_JALAN_DIBUAT menurut
  ada tidaknya `transferStokID`, karena membuat surat jalan tidak
  mengubah status pengajuan. Badge, label, tab, panel surat jalan, dan
  hitungan dashboard gudang memakai fungsi yang sama.
- **Tab gabungan**: gudang "PERLU SURAT JALAN" (APPROVED atau PENDING
  tanpa surat jalan) dan outlet "DISETUJUI" (APPROVED dan PENDING)
  menggantikan tab "APPROVED". Backend hanya menerima satu status per
  permintaan, sehingga tab gabungan meminta tanpa status lalu disaring
  di klien (`statusServerTab` dan `cocokTab` di `filter.ts`; sejak `ebf782b`
  daftar berhalaman di server lewat `paramHalamanPengajuan`).
  Sejak `a972956` keduanya berlabel "Perlu Surat Jalan" dan "Disetujui"
  (Label tab dan status pengajuan stok serta surat jalan).
  Sejak `7f1de56` tab gudang Perlu Surat Jalan hanya memuat pengajuan
  yang surat jalannya dibuat gudang (AR6a).
- **Tab tersimpan di `?tab=`**, dengan slug terbaca per ruang di
  `tampilan.ts`. Aturan keamanannya ada di `referensi/arsitektur.md`
  (bagian `lib/tab-url.ts`).

Diputuskan pemilik proyek pada 21 Oktober 2026:

- **Pengajuan stok berjalan dua arah, mengikuti P8 backend**: gudang
  mengirim ke outlet, dan outlet mengembalikan ke gudang. Dukungan web
  untuk pengembalian dikerjakan terpisah dengan pratinjau, dan selesai
  di `621e753` sampai `a505783` (keputusan 25 Oktober 2026, di bawah).
- **Daftar pengajuan, surat jalan, stock opname, dan stock adjustment
  tetap mode klien** dengan pencarian yang berfungsi, sampai backend
  punya pencarian teks (butir 150) dan, untuk pengajuan, filter tab
  gabungan (butir 152); keputusan rancangan butir 27.

Diputuskan pemilik proyek pada 25 Oktober 2026, dari pratinjau desain
(pengembalian Outlet ke Gudang):

- **Pengembalian dibuat di ruang outlet dan disetujui di inbox ruang
  gudang** (AR1a). Form buat punya pilihan arah "Minta dari Gudang" atau
  "Kembalikan ke Gudang".
- **Surat jalan dibuat dan dikirim ruang asal barang, dan diterima ruang
  tujuannya** (AR2a): pada pengembalian, outlet membuat dan mengirim,
  gudang menerima. Komponen surat jalan dan penerimaan sadar-ruang
  (`features/transfer-stok/ruang.ts`) dan dipasang di kedua ruang.
- **`arahPengajuanValid` menjadi penjaga pasangan Gudang dan Outlet di
  kedua arah** (AR3a), cadangan tampilan untuk pasangan lain.
- **Satu daftar per ruang dengan penanda arah** (AR4a): kolom Arah
  (Permintaan atau Pengembalian), kolom Rute, dan filter arah di klien.
- **Arah terkunci sejak dibuat** (AR5a); revisi draf menampilkannya
  sebagai teks.
- **Pengembalian yang disetujui berlabel "Menunggu Surat Jalan Outlet" di
  inbox gudang dan hanya tampil di tab Semua** (AR6a); tab Perlu Surat
  Jalan gudang hanya memuat permintaan.
- **Menu**: sub-menu Kirim Barang di bawah Suplai Gudang (AR7b,
  menggantikan AR7a "Pengiriman Barang" setelah sidebar yang ada
  diperiksa), Minta Barang menjadi Pengajuan Barang (AR8a), dan
  Penerimaan Stok di Distribusi & WMS setelah Pengiriman Stok (AR9a).
- **Daftar Kirim Barang memakai asal bertipe Outlet tanpa pemilih**
  (AR10a), setara di MVP satu outlet per tenant; cakupan outlet untuk
  multi-outlet menjadi utang.
- **Detail surat jalan di ruang yang bukan pengirimnya tampil baca-saja**
  (AR11a): kirim, revisi, dan batal hanya di ruang pengirim, dan ruang
  penerima mendapat tombol Buka Penerimaan saat surat jalan DIKIRIM.
- **Setujui oleh rekan selokasi pengaju ditolak backend apa adanya**
  (PG1a, pemilik proyek, 8 November 2026; B284, P66). Tombol Setujui
  tetap tampil, karena detail tidak memuat lokasi kerja pengaju; pesan
  403 backend tampil lewat toast yang sudah ada. Permintaannya ke Yoga
  di `kontrak/temuan.md` butir 179.

- **PI1a: nama peninjau di daftar pengajuan** (pemilik proyek,
  20 November 2026, opsi A kanvas "Penyetuju dan Sesi Booking", `680c330`).
  "oleh <nama>" di bawah lencana kolom Status, dari `disetujuiOleh` atau
  `ditolakOleh` (`namaPeninjau`, butir 145); tanpa baris bila belum
  ditinjau dan tanpa kolom baru, agar Rute tidak terpotong di 1280 px.
  Atas permintaan pemilik proyek pada hari yang sama, kartu HP daftar ini
  memakai `kartuLega` `DataTable` (jarak antar-field 12 px, padding 16 px,
  label berjarak dari nilai), dan di kartu HP peninjau sebaris di samping
  lencana agar tidak berdempet. Sejak KL1b (20 November 2026,
  `modul/ui-ux.md`, Kerapian seluruh laman) kartu lega menjadi bawaan
  semua `DataTable`, sehingga prop `kartuLega` di daftar ini tidak lagi
  mengubah apa pun.

### Submodul transfer, pengiriman, dan penerimaan

Diputuskan pemilik proyek pada 21 September 2026, dengan satu prinsip yang
mengikat seluruhnya (keputusan rancangan butir 17): frontend hanya
memperbaiki bagiannya sendiri dan ditulis untuk kontrak yang benar; setiap
bug backend dilaporkan dan tidak diakali agar test lolos.

- **Penerimaan yang mengosongkan surat jalan diperbaiki sebagai commit
  tersendiri sebelum migrasi** (`dec9d01`, `kontrak/temuan.md` butir 28),
  mengikuti preseden arah lokasi pengajuan (`08d0a73`).
- **Jumlah diterima 0 ditahan dengan pesan** selama backend menghitungnya
  sebagai diterima penuh (butir 30). Penahanan dikendalikan
  `SERVER_TERIMA_JUMLAH_NOL` di `features/transfer-stok/payload.ts`, dan
  payload sudah membawa 0 apa adanya. Konsekuensi yang diterima: surat jalan
  yang salah satu barangnya tidak diterima sama sekali tertahan DIKIRIM.
  Dicabut 30 September 2026 (PB12a): backend `465b438` mencatat 0
  sebagai barang tidak sampai.
- **Item yang master bahan bakunya terhapus menahan penerimaan** (butir 29).
  Aturan ini tidak dikendalikan konstanta, karena payload yang benar untuk
  item itu baru ada bila kontrak terima berubah. Sejak `6e314ae` penahanan
  hanya berlaku bila `itemId` juga tidak ada (PB12a).
- **Spec memakai data sungguhan yang dibuat dan ditutup sendiri.** Surat
  jalan dibuat dari pengajuan APPROVED atau PENDING tanpa surat jalan,
  dikirim lewat API bila skenarionya butuh DIKIRIM, dan dibatalkan di akhir,
  sehingga pengajuannya kembali ke PENDING. Kirim dan terima hanya diuji
  jalur gagalnya lewat `page.route`; batal dari DIKIRIM lewat API hanya
  dipakai membersihkan data uji. Sejak backend `465b438` surat jalan
  DIKIRIM ditutup lewat terima (PB10a), dan terima sungguhan diuji lewat
  UI sejak `6e314ae` (PB12a).
- **Daftar penerimaan outlet mengikuti cakupan outlet**: pemegang izin
  lintas outlet seluruh outlet dengan pemilih, pengguna lain hanya outlet
  tenant (`580a1e1`, `085ec78`).
- **Batal surat jalan di web hanya untuk PENDING**, walau backend menerima
  batal dari DIKIRIM, karena stok gudang langsung dikembalikan saat barang
  masih di perjalanan (butir 36). Backend `465b438` kini menerapkan aturan
  yang sama (P12).
- **Surat jalan development yang rusak dibiarkan** sebagai bukti untuk tim
  backend (butir 29).
- **Halaman pengiriman dan daftar transfer gudang tetap dua halaman** dan
  hanya berbagi lapisan `features/`: pengiriman memantau surat jalan
  DIKIRIM dengan lama perjalanan dan polling, sedangkan daftar transfer
  adalah arsip bertab (`referensi/arsitektur.md`, Kapan halaman disatukan).
- **Tombol aksi surat jalan mengikuti izin endpoint-nya** (`aksiSuratJalan`,
  keputusan rancangan butir 14): kirim `approve-transfer-stok`, revisi
  `create-transfer-stok`, batal `cancel-transfer-stok`, dan terima
  `receive-transfer-stok`.
- **Revisi mempertahankan aturan lama**: baris tanpa barang, berjumlah 0,
  atau bukan angka diabaikan, tetapi harus ada minimal satu baris valid.
  Karena PUT mengganti items apa adanya (`kontrak/temuan.md` butir 32),
  baris yang diabaikan hilang dari surat jalan.
- **Kegagalan memuat daftar penerimaan tampil sebagai pesan**, sejalan
  dengan keputusan submodul jurnal stok, termasuk lokasi yang gagal dimuat
  dan tenant tanpa outlet (lokasi aktif kosong).
- **TS1a: daftar surat jalan memakai penyaringan server** (4 Oktober
  2026, `03c4eb3`), setelah butir 33 terbukti diperbaiki lewat permintaan
  nyata terhadap backend `50eede7`. Lingkup satu lokasi tujuan dikirim
  sebagai `keLocationID`, karena `locationID` di server berarti asal atau
  tujuan, dan status tidak lagi disaring di klien. Lingkup per tipe
  lokasi dan pencarian tetap disaring di klien, karena tidak punya
  padanan di server.
- **TS2a: Penerimaan dan Pengiriman berhalaman di server** (pemilik
  proyek, 20 November 2026, opsi "Paginasi server", `e056daa`). Status
  DIKIRIM, lokasi atau tipe lokasi asal dan tujuan (`dariLocationID`,
  `keLocationID`, `dariTipeLokasi`, `keTipeLokasi`, B109), pencarian, dan
  halaman dikirim lewat `paramHalamanPemantauan`; pencarian mencocokkan
  nomor serta nama lokasi asal maupun tujuan, sama dengan daftar surat
  jalan. Polling 30 detik tetap pada halaman yang dibuka, dengan kontrol
  10/20/50 di bawah daftar kartu (`KakiPaginasi`, kaki `DataTable` yang
  dipisah). `saringTransfer`, `filterServerTransfer`, dan
  `useDaftarTransferStok` dibuang, sehingga bagian TS1a tentang
  penyaringan klien berakhir. Diterapkan tanpa ditanyakan: mengganti cari,
  pilihan outlet, atau ukuran kembali ke halaman 1, dan halaman yang
  hilang karena polling dimundurkan ke halaman terakhir.

### Submodul pembelian stok

Diputuskan pemilik proyek pada 25 Oktober 2026, dari pratinjau desain
yang disetujui (`7f5c3ee` sampai `1e4f042`):

- **PS1a: pembelian dicatat di ruang outlet dan ruang gudang.** Barang
  dan stok dipisah per lokasi, sedangkan uang (akun kas milik tenant),
  katalog bahan, nomor faktur, supplier, dan pengawasan pemilik tetap
  satu. Lokasi penerima selalu lokasi ruang itu; pandangan gabungan ada
  di Keuangan (BS1a, `modul/keuangan.md`).
- **PS2a: menu Pembelian Stok** di sidebar outlet sesudah Kirim Barang,
  dan di sidebar gudang sesudah Penerimaan Stok.
- **PS3a: daftar** memakai `DataTable` berpaginasi server dengan filter
  supplier, akun kas, bahan baku, dan periode (bawaan tanggal 1 bulan
  berjalan sampai hari ini). Filter akun dan bahan hanya dipasang bagi
  pemegang izin bacanya. Di ponsel baris menjadi kartu seperti daftar
  lain.
- **PS4a: catat** memakai form dengan baris barang. Jumlah desimal
  minimal 1 (koma atau titik), harga beli bilangan bulat boleh 0, dan
  bahan yang sama di dua baris ditolak dengan pesan.
- **PS5a: tanggal lampau hanya untuk Owner**, seperti beban (BO5a);
  peran lain mencatat hari ini, dan backend memakai waktu sekarang.
- **PS6a: akun kas pembayar adalah seluruh akun kas aktif**, dengan
  gerbang `read-akunkas`. Form dan detail menerangkan bahwa saldo akun
  kas belum terpotong oleh pembelian, karena backend belum memotongnya.
  Keterangan itu diganti PS10a sejak backend memotong saldo.
- **PS7a: detail** menampilkan barang di `DataTable` tanpa paginasi
  server, total, pencatat, lokasi penerima, dan penanda pembelian yang
  dicatat sebelum stok bertambah otomatis.
- **PS8a: ubah info dan hapus dari detail.** Ubah info (supplier, nomor
  faktur, tanggal bagi Owner, dan keterangan) lewat dialog dan hanya
  mengirim field yang berubah. Hapus lewat konfirmasi yang menyebut stok
  yang akan dikurangi kembali; penolakan 409 (stok sudah terpakai) tampil
  di dalam dialog. Barang, lokasi, dan akun kas tidak dapat diubah; yang
  keliru dihapus lalu dicatat ulang.
- **PS9a: izin per ruang diminta ke backend** (`kontrak/temuan.md` butir
  158). Sampai itu `IZIN_PEMBELIAN_STOK_RUANG` di
  `features/pembelian-stok/izin.ts` bernilai null, dan kedua ruang
  memakai izin yang sama.
- **PS10a: pembelian memotong saldo akun kas** (pemilik proyek, 8
  November 2026; backend `916e7df`, P64, B281, B282; `b66a6eb`).
  Peringatan PS6a di form catat dibuang; di bawah pilihan akun tampil
  galat "Saldo akun kas tidak mencukupi" bila total melebihi saldo, dan
  simpan ditahan, sedangkan 409 backend tetap tampil sebagai toast.
  Peringatan di detail hanya untuk pembelian lama (`saldoDipotong` bukan
  true). Di Belanja Stok kalimat umum dibuang, dan baris pembelian lama
  ditandai "Saldo tidak terpotong" di kolom Dibayar dari. Konfirmasi
  hapus menyebut saldo dikembalikan bila `saldoDipotong` true. Buku
  mutasi mengenal `PEMBELIAN` dan `PEMBALIK_PEMBELIAN`, belum bertaut ke
  detail pembelian.
- Pembagian izin di template role (RH6a) ada di `modul/akses.md`.

### Label tab dan status pengajuan stok serta surat jalan

Diputuskan pemilik proyek pada 22 Oktober 2026, dari pratinjau
(`a972956`):

- **Label tab dan badge status berbahasa awam, berhuruf kapital awal**,
  seragam dengan tab pajak. Kode status mentah tidak pernah tampil.
- **Satu peta label per modul** dipakai tab, badge daftar, dan badge
  detail: `LABEL_TAHAP_PENGAJUAN` dan `labelTabPengajuan` di
  `features/pengajuan-stok/tampilan.ts`, serta `LABEL_STATUS_TRANSFER`
  di `features/transfer-stok/tampilan.ts`, tempat `LABEL_TAB_TRANSFER`
  diturunkan. Fungsi badge tetap per halaman, karena ukurannya berbeda.
- **Istilahnya** selaras dengan dashboard gudang (perlu disetujui, belum
  dikirim, dalam perjalanan):

| Daftar | Label |
|---|---|
| Pengajuan outlet | Semua, Draft, Menunggu Persetujuan, Disetujui (tab DISETUJUI dan tahap PERLU_SURAT_JALAN), Surat Jalan Dibuat, Ditolak, Selesai |
| Pengajuan gudang | Perlu Disetujui, Perlu Surat Jalan, Surat Jalan Dibuat, Selesai, Ditolak, Semua |
| Surat jalan | Semua, Belum Dikirim, Dalam Perjalanan, Diterima, Dibatalkan |

- **Draft tetap Draft**, seragam dengan penjualan dan stock opname.
- **Badge detail memakai kata yang sama dengan tab dan daftar**:
  Menunggu Persetujuan tanpa "Gudang", karena dengan P8 dua arah kata itu
  tidak selalu benar, dan Disetujui menggantikan "Telah Disetujui".
- **Slug `?tab=` tidak berubah** (`perlu-tinjauan`, `draf`, `selesai`, dan
  lainnya), agar tautan dashboard gudang dan tautan tersimpan tetap
  berlaku.

### Penyesuaian backend `ridho` lokal `4a19be8`

Diputuskan pemilik proyek 16 November 2026 (`referensi/keputusan-penyesuaian-backend.md`).

- **PG2a: Setujui disembunyikan bagi rekan selokasi pengaju**,
  menggantikan PG1a. Mengikuti aturan P66: bila penyetuju punya lokasi
  kerja tanpa `akses-lintas-outlet` dan lokasi kerja pengaju
  (`dimintaOleh.locationID`, B338) sama, tombol Setujui diganti
  keterangan "Pengajuan dari lokasi kerja Anda harus disetujui pengguna
  lokasi lain atau Owner."; Tolak tetap tersedia
  (`rekanSelokasiPengaju`, `ef307ad`).
- **PG3a: Setujui disembunyikan bagi pengaju bukan Owner pada
  pengajuannya sendiri** (pemilik proyek, 24 November 2026; P20). Tombol
  diganti keterangan "Pengajuan Anda sendiri harus disetujui pengguna lain
  atau Owner.", dan Tolak tetap tersedia (`pengajuSendiri`). Pengaju
  dikenali dari `dimintaOleh.id`, dan Owner dari `useLevelPenggunaAktif`.
- **PV1a: stok outlet dan inventaris gudang berhalaman di server**
  bersama pencarian (`cari`), tab Stok Kritis (`stokKritis`), dan untuk
  stok outlet `tipeLokasi=Outlet` (B342), dengan tombol urut kolom
  dibuang (`e41fe76`). Pilihan Tambah Barang gudang dibaca dari seluruh
  inventory gudang yang dimuat selama dialog terbuka, dan nonaktif sampai
  termuat; tidak lagi ikut tersaring pencarian tabel (disetujui pemilik
  proyek sesudah diterapkan).

### Penyesuaian backend `ridho` `1718030`

Diputuskan pemilik proyek 23 November 2026 (`referensi/keputusan-penyesuaian-backend.md`).

- **KN2a: stok terbaca di daftar stok outlet dan gudang** (B362): teks
  utama rincian "1 pak 9 kaleng 25 ml", angka satuan dasar kecil di
  bawahnya; bahan tanpa kemasan tetap satu baris
  (`features/inventaris/stok-terbaca.ts`).
- **KN3a: pilihan satuan per baris di semua form masukan** (B361, B364
  sampai B366): pembelian stok (harga per satuan pilihan; detail menulis
  "22 kaleng (6.380 ml)"), pengajuan stok (satuan wajib dari
  `availableUnits`, cadangan `"pcs"` dibuang; detail menulis masukan dan
  jumlah dasar), surat jalan revisi dan terima (selisih dibandingkan dalam
  satuan dasar lewat `faktorKeDasar`), dan hitung fisik stock opname yang
  boleh beberapa baris satuan, misalnya 21 kaleng + 170 ml, dikirim sebagai
  `rincianFisik` (`sel-hitung-fisik.tsx`). Bawaan setiap pilihan satuan
  dasar. Tanpa `read-bahan` hanya satuan dasar yang ditawarkan di surat
  jalan dan opname. Jurnal stok manual (B367) tidak dipakai web.
- **UD1a: Unduh per bulan di daftar** (B354 sampai B357): jurnal stok,
  stock opname, dan adjustment memakai dialog pilih bulan dan format
  Excel atau CSV dengan filter aktif; stok saat ini outlet dan gudang
  tanpa pilihan bulan (potret). Rincian di `modul/keuangan.md`, UD1a.
- **UD3a: filter Periode dibuat di daftar stock opname dan adjustment**
  (B356), di panel Filter lainnya dengan pil cepat, ruang outlet dan
  gudang; daftar adjustment kini memakai bilah filter.

## Catatan

### Catatan dari modul inventaris

Modul inventaris (24 halaman, sekitar 8.900 baris) dikerjakan dalam enam
submodul, masing-masing dengan spec pembanding, suite penuh, dan commit
sendiri:

| No | Submodul | Baris | Commit |
|---|---|---|---|
| 1 | Stock adjustment | 431 | `a52afbf` |
| 2 | Jurnal stok | 617 | `98735d4` |
| 3 | Stok dan inventaris gudang | 1.094 | `ad590f9` |
| 4 | Stock opname | 2.544 | `fc3f220` |
| 5 | Pengajuan stok | 2.298 | `59e10a1`, `08d0a73`, `90eb935` |
| 6 | Transfer, pengiriman, penerimaan | 1.950 | `dec9d01`, `ad77a14`, `580a1e1` |

Angka `diff` antarhalaman tidak cukup untuk memutuskan penyatuan. Jurnal
stok (341 dari 617 baris berbeda, hampir seluruhnya teks), stock opname, dan
daftar pengajuan stok (161 dari 474) disatukan, sedangkan stok dan
inventaris gudang, detail pengajuan, serta seluruh halaman surat jalan hanya
berbagi lapisan `features/`. Baca isi perbedaannya lewat `diff` tanpa baris
`className` sebelum memutuskan.

Yang masih berlaku:

- `features/inventaris` memuat seluruh hook lokasi, stok, dan cakupan
  (`referensi/arsitektur.md`); jangan membuat hook serupa (keputusan rancangan butir
  12).
- `kontrak/izin-halaman.md` sudah diselaraskan dengan `IZIN_HALAMAN` untuk
  halaman yang disebut kalimat pembukanya; baris lain masih mencerminkan
  keadaan sebelum Fase 2 dan diperbarui saat halamannya dimigrasikan.
- `kontrak/temuan.md` butir 10: operasi tulis tanpa validator di modul lain
  masih perlu ditelusuri sampai ke service, termasuk validator yang
  dipanggil dari service (butir 22). Stock opname, pengajuan stok, transfer
  stok, dan inventory sudah diperiksa.
- Belum diverifikasi: `inventoryService` (sekitar baris 106 di backend
  `f27f093`) membangun `new RegExp(search, "i")` langsung dari masukan
  pengguna. Dugaannya, karakter seperti `(` membuat pencarian stok dijawab
  500. Buktikan lewat e2e atau trace sebelum dilaporkan ke backend atau
  ditangani di frontend.
- Belum diverifikasi: `kontrak/payload.md` mencatat `PUT /bahanbaku/:id`
  memakai `locationID` untuk injeksi stok awal, tetapi
  `bahanBakuService.update` di backend `9cd1439` (baris 124 sampai 140)
  hanya menjalankan `$set` atas body. Telusuri route dan controller-nya
  sebelum kontrak dikoreksi.
- `components/calendar.tsx` (240 baris) adalah kalender kostum standar
  sejak `e43e000` (keputusan rancangan butir 22) dan dipakai lewat
  `PilihTanggal`; kedua `any`-nya dibereskan di `4f19e77`.
- Folder `components` di rute inventaris outlet sempat berisi
  `inventaris-nav-tabs.tsx`, yang tidak dipasang di halaman mana pun; berkas
  dan foldernya dihapus 14 November 2026 atas keputusan pemilik proyek.
  `BahanBakuCombobox` pindah ke
  `features/bahan-baku/bahan-baku-combobox.tsx` di `152088b`.
- Tambah barang di inventaris gudang hanya menawarkan master bahan baku.
  Barang inventory non-bahan (`barangInventoryID`, `/baranginventory`)
  belum dipakai web sama sekali; master data tetap bersumber dari outlet
  (`inti/keputusan-rancangan.md`, Model bisnis MVP). Dirapikan di modul gudang.
- Di ruang gudang, `gudang/layout.tsx` memakai `features/inventaris`
  sejak `9ce288b` (modul Gudang); `gudang/setup` dibuang di PW43. Jadwal gudang
  sudah beralih ke `features/jadwal` di `19227f8`.
- Backend lokal: branch `ridho` `9cd1439`, yang menggabungkan origin/yoga
  `f0b7157` (21 September 2026, belum di-push). Berkas transfer stok tidak
  berubah sejak `f27f093`; `fc159bd` memasang validator allowlist di route
  inventory, dan spec stok lolos terhadapnya. Sejak 30 September 2026
  backend lokal adalah `nizar` `465b438` (Catatan dari penyesuaian backend
  `465b438`), dan sejak 1 Oktober 2026 `yoga` `50eede7` (Catatan dari
  penyesuaian backend `yoga`).
- Pengajuan stok:
  - Aturan status per izin di `pengajuanStokService.getAll` (baris 30
    sampai 47) dicerminkan di `features/pengajuan-stok/izin.ts`; keduanya
    diperbarui bersama.
  - `jenisPengajuan` `PENGIRIMAN` tidak dipakai backend maupun frontend:
    semua pengajuan adalah permintaan dari outlet ke gudang.
    Sejak keputusan 21 Oktober 2026 (P8), pengajuan juga dapat berupa
    pengembalian dari outlet ke gudang; `jenisPengajuan` tetap tidak
    dipakai. Arah dibaca dari tipe lokasi asal dan tujuan
    (`arahLokasi`), dan kepala kedua detail menampilkan label arah,
    bukan kode `jenisPengajuan` (`7f1de56`).
  - Strategi data uji spec alur (keputusan pemilik proyek, pilihan A): buat,
    edit, ajukan, lalu tolak, dengan dokumen baru per run yang berakhir
    REJECTED; setujui dan buat surat jalan diuji jalur gagalnya saja dengan
    `page.route`, karena keduanya meninggalkan dokumen permanen.
  - Outlet peminta diputuskan pemilik proyek pada 22 September 2026
    (`085ec78`): pengguna tanpa izin lintas outlet terkunci ke outlet
    tenant dan tidak dapat merevisi draf outlet lain; pemegang izin lintas
    outlet memilih dari seluruh outlet (`modul/inventaris.md`, submodul pengajuan
    stok). Izin itu menunggu backend (`kontrak/temuan.md` butir 39).
  - Usulan tertunda: daftar outlet tidak menampilkan outlet peminta,
    sehingga pemegang izin lintas outlet di pilihan "Semua Outlet" tidak
    dapat membedakan outlet pengaju. Relevan begitu tenant punya lebih dari
    satu outlet.

### Catatan dari perbaikan pengajuan PENDING dan tab di URL

- `781c861`: pengajuan PENDING dapat dibuatkan surat jalan lagi (tahap
  pengajuan dan tab gabungan). Skenario e2e baru di
  `lihat-pengajuan-stok.spec.ts`: tab DISETUJUI, tab PERLU SURAT JALAN,
  dan detail PENDING tanpa surat jalan yang menampilkan tombol buat surat
  jalan (respons detail diubah lewat `page.route`; tombol tidak diklik
  sesuai strategi data uji pilihan A, Catatan dari modul inventaris).
- `a68a75f`: tab daftar pengajuan dan surat jalan disimpan di `?tab=`,
  dengan `aria-pressed` di tombol tab. Skenario e2e: `?tab=` membuka tab,
  klik tab menulis dan tab bawaan menghapusnya, dan `?tab=` berisi markup
  serta `__proto__` kembali ke tab bawaan tanpa dirender.
- `d6f8ba0` (penyesuaian backend `ridho` `af5f315`, B98): penanganan
  sementara hitungan kosong stock opname dihapus; `susunPayloadHitungan`
  kini hanya mengirim field yang berubah, dan hitungan yang dikosongkan
  dikirim null. `test.fixme` "hitungan tersimpan dapat dikosongkan
  kembali" menjadi langkah sungguhan di `draft-stok-opname.spec.ts`.
- Tab daftar pengajuan yang tidak diisi `labelTab` masih tampil sebagai
  kode mentah (DRAFT, REJECTED, dan COMPLETED di outlet; COMPLETED dan
  REJECTED di gudang), dan label tab surat jalan (`LABEL_TAB_TRANSFER`,
  misalnya DRAFT SJ) masih diambil dari halaman lama; dijadwalkan sebagai
  pekerjaan berikutnya (`inti/status.md`).
  Selesai di `a972956` (Catatan dari label tab berbahasa awam).
- Tiga spec transfer (`alur-transfer-stok.spec.ts`,
  `pengiriman-penerimaan.spec.ts`, dan `terima-penerimaan.spec.ts`)
  merujuk keputusan pemilik proyek "K3 pilihan B" dan K4, dan
  `alur-transfer-stok.spec.ts` juga merujuk R8 dan R13. Keempat label itu
  tidak tercatat di dokumentasi (diperiksa 19 Oktober 2026). Komentarnya
  dibetulkan ke rujukan yang benar saat spec itu disentuh lagi.

### Catatan dari penyesuaian backend `ridho` `b5b367a`

- `081d5dc`: `jurnalStokApi.halaman`, `paramHalamanJurnal`, dan
  `useHalamanJurnalStok` (`keepPreviousData`); panel jurnal dashboard
  gudang meminta lima baris dari lokasi Gudang pertama.
- `b03c276`: halaman jurnal stok mode server. `saringJurnal`,
  `dalamLingkup`, `filterServer`, `useDaftarJurnalStok`, dan
  `jurnalStokApi.daftar` dibuang; spec disusun ulang agar setiap
  skenario membuktikan query yang terkirim, lalu mencocokkan tabel dengan
  respons halaman itu.
- `029413d`: rute jurnal gudang dan panel jurnal dashboard menuntut
  `read-location`.
- Pemetaan paginasi kelima daftar: hanya jurnal stok yang pindah ke
  server. Empat daftar lain mencari di klien (`saringTransfer`, dibuang
  di TS2a,
  `saringPengajuan`, dan `searchKey` `DataTable` di stock opname serta
  stock adjustment), sedangkan backend tidak membaca query pencarian.

### Catatan dari label tab berbahasa awam

- `a972956`: peta label di kedua `tampilan.ts`; `labelTab` dan
  `labelStatus` dibuang dari `TeksRuang` daftar pengajuan, dan kedua
  `badgeTahap` detail pengajuan serta kedua `getStatusBadge` surat jalan
  membaca peta itu. Delapan test unit baru (lima di
  `pengajuan-stok.test.ts`, tiga di `transfer-stok.test.ts`), termasuk
  slug yang tetap. Nama tombol tab dan judul test diperbarui di spec
  lihat pengajuan stok, alur transfer stok, dan dashboard gudang.
- Dialog batal surat jalan sebelumnya menulis bahwa pengajuan kembali
  menjadi Perlu Tinjauan. Backend `b5b367a` (`transferStokService.js`
  baris 649 sampai 668) mengembalikannya ke PENDING tanpa
  `transferStokID`, yaitu tahap Perlu Surat Jalan; teksnya kini membaca
  `LABEL_TAHAP_PENGAJUAN.gudang.PERLU_SURAT_JALAN`.
- Komentar `features/pengajuan-stok/tahap.ts` merujuk baris 636 sampai
  655 `transferStokService.js` untuk pembatalan; di `b5b367a` bagian itu
  berada di baris 649 sampai 668. Rujukannya dibetulkan saat berkas itu
  disentuh lagi.
- Label tab pajak sudah berbahasa awam, tetapi gayanya (garis bawah
  `text-sm`) berbeda dengan tombol pil pengajuan dan surat jalan;
  penyeragamannya bukan bagian putaran ini.

### Catatan dari pengembalian Outlet ke Gudang

- `621e753`: lapisan murni di `arah.ts` (`arahLokasi`, `peranRuang`),
  `payload.ts` (`lokasiMenurutArah`, `sisiMenurutDokumen`),
  `tampilan.ts` (`LABEL_ARAH_PENGAJUAN`), dan filter arah di
  `saringPengajuan`, tanpa perubahan perilaku.
- `7f1de56`: form, daftar, dan kedua detail pengajuan. `cocokTab`
  menerima ruang secara wajib, agar tidak ada pemanggil yang diam-diam
  memakai aturan satu arah. `stokGudangSaatIni` adalah stok di
  `dariLocationID` (`pengajuanStokService.js` baris 152 sampai 159),
  sehingga kolom stok detail gudang berlabel Stok Outlet pada
  pengembalian.
- `0590920`: lingkup asal di `filter.ts` (`LingkupTujuan` menjadi
  `LingkupSisi`); daftar surat jalan dan pemantauan pengiriman gudang
  hanya memuat surat jalan berasal Gudang.
- `96985cd`: prop `ruang` di kelima komponen surat jalan dan
  penerimaan. `transferStokApi.daftar` sebelumnya tidak meneruskan
  `dariLocationID`.
- `77fb600`: rute Kirim Barang dan Penerimaan Stok, sidebar,
  `IZIN_HALAMAN`, dan `PanelBuatSuratJalan`
  (`features/pengajuan-stok/panel-surat-jalan.tsx`).
- `a505783`: spec alur pengembalian penuh dengan bukti stok kedua lokasi.
- Spec yang membuka baris pertama sebuah daftar rapuh begitu daftar
  memuat dua jenis data: test detail PENDING membuka pengembalian yang
  baru dibuat spec alur. Pilih baris menurut data yang memenuhi syarat,
  lewat nomornya.
- Istilah pencarian dampak harus nama yang khas: "arah" mencocokkan
  "ke arah yang berbeda" dan "arah perbaikan" di 58 baris yang tidak
  relevan. Baca keluarannya per berkas tujuan, tanpa digabung lewat
  `sort -u` lalu dipotong.

### Catatan dari pembelian stok

- `7f5c3ee`: tipe, `EP.pembelianStok`, `queryKeys.pembelianStok`, izin
  `read-`, `create-`, `update-`, dan `delete-pembelian-stok`, serta
  lapisan murni `features/pembelian-stok` (`api.ts`, `izin.ts`,
  `schema.ts`, `payload.ts`, `hooks.ts`). Mencatat dan menghapus
  menginvalidasi akar pembelian, inventory, jurnal stok, dan bahan baku;
  akun kas tidak, karena saldo belum terpotong.
- `21abcd8`: `lokasiJurnalOutlet` dipindah ke
  `features/inventaris/cakupan.ts` sebagai `lokasiSatuOutlet`, dipakai
  jurnal stok dan pembelian outlet.
- `0db77ed`: daftar dan detail per ruang (`ruang.ts`, `tampilan.ts`,
  `halaman-daftar-pembelian-stok.tsx`,
  `halaman-detail-pembelian-stok.tsx`), rute, `IZIN_HALAMAN`, dan
  sidebar. `09c931e`: catat (`halaman-catat-pembelian-stok.tsx`).
  `1e4f042`: ubah info dan hapus (`dialog-pembelian.tsx`).
- Respons `GET /pembelianstok` tidak melewati mapper: `akunKasID`,
  `items.bahanBakuID`, dan `dicatatOleh` di-populate, sedangkan
  `locationID` tetap id, sehingga nama lokasi dibaca dari daftar lokasi
  (`lokasiPembelian`). Respons POST dan PUT tanpa populate.
- Item sidebar tanpa subItem dirender `SidebarMenuButton` berperan
  `button`, bukan `link`: menu Pembelian Stok gudang dicari dengan
  `getByRole("button")`.
- Respons `GET /inventory` memetakan bahan ke `item` (`tipeItem`, `id`,
  `nama`, `satuan`), bukan `bahanBakuID`. Helper stok di spec catat
  sempat membaca 0 karena itu, padahal backend benar; trace dan basis
  data membuktikannya.
- Spec catat menjalankan alur penuh lewat UI di kedua ruang: catat, ubah
  info, hapus yang dijawab 409 lewat `route.fulfill`, lalu hapus
  sungguhan dengan bukti stok pulih. Helper e2e pembelian ada di
  `tests/helpers/pembelian-uji.ts` sejak `e073a9d`.
- `7a08b63`: form catat memakai `useHariIni`; tanggal yang belum diubah
  Owner ikut berganti saat hari berganti (`inti/keputusan-rancangan.md`
  butir 28).

## Utang terbuka

### Utang kecil dari pembelian stok

- Filter periode bawaan tidak ikut bergeser saat hari berganti
  (keputusan pemilik proyek, 26 Oktober 2026); tanggalnya terlihat dan
  Reset Filter tersedia.
