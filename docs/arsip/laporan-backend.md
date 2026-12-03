# Arsip Laporan Backend

Sifat perubahan: **Jarang**: hanya bertambah saat isi dipindah dari lapis lain; isi lama tidak diubah.

Lapis arsip: tidak perlu dikirim di chat baru. Isinya dipindah dari docs/refactor pada 19 Oktober 2026 tanpa perubahan.

## Catatan untuk tim backend

Berkasnya disimpan pemilik proyek di `~/Documents/catatan-backend/`:

- `README.md` — temuan 1 sampai 6 dari Fase 1
- `catatan-lanjutan-backend-hapus-pengguna-dan-aturan-pin.md` — temuan 7 sampai 9
- Laporan Fase 2 — 13 temuan, sudah diserahkan ke tim backend
- Laporan modul produk dan kategori — 8 temuan, disusun 20 September 2026:
  stok tertimpa 0 saat edit produk, hapus kategori tanpa pemeriksaan
  pemakaian, keberadaan kategori tidak diperiksa, field duplikat kategori yang
  salah, satuan resep lebih sempit dari satuan bahan baku, cache daftar produk
  tidak dibersihkan saat kategori berubah, detail produk tanpa timestamp, dan
  import tidak terpakai
- Laporan submodul stock adjustment — 1 temuan, disusun 20 September 2026:
  mapper membaca empat field yang tidak ada di model dan tidak mengirim
  `referenceType`
- Laporan submodul stock opname — 2 temuan, disusun 20 September 2026:
  simpan hitungan menolak isian kosong sehingga simpan sementara sebagian
  tidak mungkin, dan data tidak dibatasi per lokasi (perlu keputusan)
- Laporan submodul pengajuan stok (daftar) — 1 temuan, disusun 20 September
  2026: status yang disembunyikan menurut izin dijawab daftar kosong tanpa
  keterangan, sehingga klien harus mencerminkan aturan service
- Tindak lanjut atas tanggapan tim backend 20 September 2026 (berkas
  README-Temuan-Frontend di repo backend, menanggapi temuan 2, 9, 18, dan
  19) — 3 temuan, disusun 21 September 2026: validator stock opname masih
  menolak `qtyPhysical` null sehingga perbaikan SO-1 tidak sampai ke
  endpoint (butir 22), `referenceID` adjustment berisi objek populate tanpa
  dokumentasi, dan `GET /jurnalstok` tidak membaca query lokasi (bersama
  SO-3), beserta konfirmasi SO-2, koreksi butir 2 dan 9, dan kontrak
  inventory
- Laporan arah lokasi pengajuan stok — 4 temuan, disusun 21 September 2026:
  tipe lokasi pengajuan tidak divalidasi sehingga pengajuan terbalik dari
  web diterima, pengajuan APPROVED dan PENDING masih bisa diubah, respons
  `approve` berisi dokumen sebelum diperbarui, serta dokumentasi arah dan
  nama endpoint lama; beserta catatan pembalikan 8 pengajuan development
- Laporan submodul transfer stok: penerimaan dan surat jalan — 8 temuan,
  disusun 21 September 2026 setelah `dec9d01`: terima mengganti seluruh
  items tanpa validasi, jumlah diterima 0 menambah stok penuh, dugaan
  dampak ke aplikasi Flutter, PUT surat jalan menerima field yang
  seharusnya dikunci, daftar surat jalan mengabaikan query, hapus draf
  tidak melepas ikatan pengajuan, validator update tetap valid tanpa field
  sah, dan batal dari DIKIRIM saat barang di perjalanan (perlu keputusan);
  beserta konfirmasi validator inventory di route (`fc159bd`) dan bukti
  surat jalan development yang rusak (`kontrak/temuan.md` butir 29 sampai
  36)
- Laporan model bisnis MVP dan izin lintas outlet — 3 temuan dan satu
  jawaban keputusan, disusun 22 September 2026: stok produk dihitung dari
  master bahan baku tanpa lokasi, stok awal bahan baku jatuh ke lokasi apa
  pun bila tenant belum punya outlet, dan permintaan permission lintas
  outlet; beserta jawaban SO-3 bahwa data tidak dibatasi per lokasi
  pengguna (`kontrak/temuan.md` butir 20 dan 37 sampai 39)
- Laporan pembatasan stock adjustment per ruang — 1 temuan, disusun 23
  September 2026: daftar dan detail adjustment tidak membedakan ruang
  outlet dan gudang, baik lewat izin maupun lewat penyaring, sehingga
  pemisahan stok outlet dan gudang hanya ditegakkan di tampilan frontend
  (`kontrak/temuan.md` butir 40)
- Laporan modul penjualan dan pembayaran — 9 temuan, disusun 26 September
  2026: validator buat penjualan mewajibkan `penggunaID` yang dibuang
  controller, galat validasi penjualan dan pembayaran tanpa `status` dan
  `message`, daftar pembayaran tanpa filter per penjualan dan tanpa nama
  metode, pembayaran tanpa idempotensi, `isAutomated` yang tidak ada di
  model, cache daftar jurnal yang tidak dibersihkan saat jurnal ditulis,
  hapus bahan baku yang meninggalkan data yatim, pengguna tanpa
  `read-location` yang tidak dapat mengetahui outletnya, dan daftar
  penjualan tanpa filter lokasi; beserta catatan 408 test merah di branch
  `ridho` (`kontrak/temuan.md` butir 41 sampai 49)
- Laporan spec login — 1 temuan, disusun 26 September 2026: login akun
  membedakan email tidak terdaftar (404) dari password salah (400),
  sehingga keberadaan sebuah email dapat diketahui tanpa password
  (`kontrak/temuan.md` butir 50)
- Laporan master data reservasi — 5 temuan, disusun 27 September 2026:
  cache daftar aset tidak dibersihkan saat tipe aset dihapus, hapus aset
  dan tipe aset tanpa pemeriksaan pemakaian, hapus tarif menjawab 500
  setelah datanya terhapus, ubah tarif tidak dapat melepas tipe aset, dan
  cache tipe aset dibersihkan dengan `tenantID` undefined
  (`kontrak/temuan.md` butir 51 sampai 55)
- Laporan modul reservasi: sesi booking — 4 temuan, disusun 27 September
  2026 setelah `eef371a`: booking tanpa pembayaran tidak dapat dibatalkan
  karena penjualannya selalu FINAL (perlu keputusan alur), void penjualan
  tidak membersihkan cache daftar per tanggal dan detail booking, status
  Selesai ditulis saat daftar dibaca, dan kode lama yang dikomentari di
  `services/sesiBooking/sesiBookingService.js` (`kontrak/temuan.md` butir
  56 sampai 59)
- Laporan setelah spec keuangan — 2 temuan, disusun 28 September 2026
  setelah `0cfb3bd`: nomor surat jalan yang dapat bentrok karena dibentuk
  dari nomor pengajuan dan empat digit terakhir `Date.now()`, dan
  kebutuhan endpoint mutasi kas untuk halaman mutasi arus kas (perlu
  keputusan) (`kontrak/temuan.md` butir 60 dan 61)
- Laporan spec jadwal shift — 5 temuan, disusun 29 September 2026
  setelah `d9af531`: jadwal dengan shift tidak aktif dilewati diam-diam
  oleh generate, galat `bulkWrite` ditelan, satu hari dapat libur
  sekaligus punya shift (perlu keputusan), nama dan role karyawan di
  respons jadwal selalu "Tidak Diketahui", dan respons sukses walau
  jadwal ditolak (`kontrak/temuan.md` butir 62 sampai 66)
- Laporan submodul shift — 5 temuan dan 1 permintaan, disusun 29
  September 2026 setelah `f99b7cf`: penyebab `GET /shift` tanpa query
  menjawab 500, cache daftar shift yang tidak pernah dibaca, jam tanpa
  titik dua diterima, lintas hari tidak dicocokkan dengan jam, dan
  `tenantID` yang dapat diubah lewat `PUT /shift/:id`; beserta permintaan
  `locationID` untuk shift, pola roster, dan monitoring absensi
  (`kontrak/temuan.md` butir 8 dan 67 sampai 71)
- Laporan submodul pola roster — 2 temuan, disusun 29 September 2026
  setelah `dcc22e0`: `tenantID` yang dapat diubah lewat
  `PUT /polaroster/:id`, dan cache daftar pola roster yang basi saat
  shift diubah (`kontrak/temuan.md` butir 72 dan 73)
- Laporan modul Gudang — 1 temuan, disusun 30 September 2026 setelah
  `319bd99`: dashboard gudang dan outlet mencampur data lokasi (stok
  kritis dan jurnal terbaru dari seluruh lokasi tenant), tidak memeriksa
  izin baca modul, dan mengirim jurnal tanpa mapper
  (`kontrak/temuan.md` butir 74)
- Laporan penyesuaian backend `465b438` — 8 temuan untuk backend dan satu
  catatan milik frontend (butir 82), beserta penilaian ulang, disusun
  30 September 2026 setelah `b63cf08`: catatan pembayaran
  tertimpa alasan pembatalan, larangan pengaju menyetujui pengajuannya
  sendiri tanpa pengecualian Owner (perlu keputusan), `DELETE /tipeaset`
  dan `/tarif` yang sesekali tertahan (pengamatan), sisa jalur payment
  gateway, dokumen metode pembayaran yang masih menyebut gateway,
  `assignPajak` tanpa pemeriksaan tenant, akun kas bersaldo yang tidak
  dapat ditutup (perlu keputusan), route hapus yang hilang sementara
  halaman web lama masih memanggilnya, dan urutan per kolom di
  `GET /penjualan`; beserta konfirmasi butir yang sudah diperbaiki
  (`kontrak/temuan.md` butir 29, 30, 33, 36, 41, 43, 51 sampai 58, dan 75
  sampai 83)
- Laporan submodul metode pembayaran — 3 temuan dan satu perluasan,
  disusun 1 Oktober 2026 setelah `3359497`: membuat metode nonaktif tetap
  dihitung ke batas 10 metode aktif, nama kembar diperiksa sebelum
  dipangkas, dan metode aktif terakhir dapat dinonaktifkan (perlu
  keputusan); beserta perluasan butir 77, yaitu `POST /tipeaset` yang
  juga tertahan setelah data tersimpan dan enam tipe aset uji yang
  tertinggal sebagai jejaknya, serta konfirmasi butir 84 yang diperbaiki
  di frontend (`kontrak/temuan.md` butir 77 dan 85 sampai 87)
- Laporan submodul pajak — 9 temuan, disusun 1 Oktober 2026 setelah
  `b84de56`: `pajakList` produk dibentuk dari field yang tidak pernah
  ditulis, `PUT /pajak/:id` menyimpan `tenantID` dari body, penonaktifan
  otomatis pajak per transaksi yang tidak atomik, `tipePajak` wajib di
  setiap update, relasi pajak yatim saat produk dihapus, relasi ke pajak
  nonaktif yang tersembunyi tetapi tertimpa, cache produk yang tidak
  dibersihkan saat pajak diubah, simulasi pajak transaksi yang berbeda
  dari penjualan, dan konstanta validator yang tidak dipakai
  (`kontrak/temuan.md` butir 88 sampai 96)
- Laporan permission seed — 1 temuan, disusun 1 Oktober 2026 setelah
  `366e9b7`: sinkron seed permission tidak membuang nama yang dikeluarkan
  dari daftar, `--reset` memutus referensi setiap role selain Owner, dan
  izin baru hanya sampai ke role Owner lewat `seedOwnerPermission.js`;
  beserta bukti basis data development (lima nama lama dipegang lima role,
  tiga izin jurnal transfer belum ada) dan cara penyelarasannya
  (`kontrak/temuan.md` butir 97)
- Laporan penyesuaian backend `yoga` — 1 temuan dan satu pengamatan,
  disusun 2 Oktober 2026 setelah `a4304ce`: stok produk yang masih potret
  padahal menjadi gerbang finalisasi (butir 37, sebagian), dan kejadian
  keempat permintaan tertahan (butir 77); beserta konfirmasi butir 11,
  75, dan 83 yang terbukti diperbaiki lewat e2e (`kontrak/temuan.md`)
- Laporan submodul profil outlet — 5 temuan, disusun 2 Oktober 2026
  setelah `fcf2dd2`: token hasil `pin-refresh` web membawa `tenantName`
  "Toko Tidak Diketahui", `isSetupComplete` yang dapat diubah klien,
  panjang `namaToko` dihitung sebelum dipangkas, validasi yang berjalan
  sebelum pemeriksaan izin di `PUT /tenant/:id`, serta `persenPajak`,
  `tipePajak`, dan `logoUrl` tenant tanpa pemakai (perlu keputusan)
  (`kontrak/temuan.md` butir 98 sampai 103)
- Laporan submodul pelanggan — 3 temuan, disusun 2 Oktober 2026 setelah
  `d9365d3`: `PUT /pelanggan/:id` menerima operator MongoDB dari body
  sehingga field yang dilindungi dapat diubah (alasan keamanan, dibuktikan
  lewat permintaan nyata), nomor HP, email, dan alamat yang tidak dapat
  dikosongkan padahal dijawab berhasil, dan duplikat yang dijawab 400
  (`kontrak/temuan.md` butir 104 sampai 106)
- Laporan submodul diskon — 3 temuan dan satu catatan milik frontend,
  disusun 2 Oktober 2026 setelah `52c550e`: diskon khusus member yang
  tidak dapat dipakai karena permission membership tidak ada di seed,
  diskon Non-Aktif yang ikut dihitung ke batas 50 diskon aktif saat
  dibuat, dan jam berlaku yang dibaca dalam WIB tetap (perlu keputusan);
  beserta catatan bahwa halaman diskon lama mengirim `POST` saat mengubah
  (`kontrak/temuan.md` butir 107 sampai 110)
- Laporan modul Profil, login, dan sidebar — 1 temuan, 1 permintaan, dan
  3 konfirmasi kontrak, disusun 2 Oktober 2026 setelah `57a7084`: PIN
  lama yang salah dijawab 401 sehingga klien menyegarkan token dan
  mengirim ulang permintaan, dan permintaan jalur hapus akun sendiri bagi
  Owner (perlu keputusan); beserta konfirmasi bahwa web kini mengandalkan
  izin diri sendiri di `GET` dan `PUT /pengguna/:id`, field `PUT` yang
  seluruhnya opsional, dan kontrak login pengguna
  (`kontrak/temuan.md` butir 111 dan 112)
- Laporan modul panel admin — 10 butir, disusun dan diserahkan 3 Oktober
  2026 setelah `c824f18`: `PUT /akun/admin/users/:id` tanpa validator dan
  allowlist sehingga `role` dan `tenantID` dapat diubah (alasan
  keamanan), password admin yang salah saat hapus dijawab 401, akun tanpa
  masa akses yang tidak dapat diaktifkan tanpa durasi (perlu keputusan),
  hapus akun yang menjawab berhasil sebelum data toko terhapus, riwayat
  langganan yang gagal dicatat ditelan, respons aksi admin yang tidak
  sebentuk dengan daftar, permintaan endpoint detail akun dan daftar yang
  dapat dipotong, riwayat tanpa jumlah total dan tanpa mapper, respons
  login admin yang berbeda bentuk, dan `username` ber-`sparse` tanpa
  indeks; beserta konfirmasi kontrak akun admin yang terbukti lewat e2e
  (`kontrak/temuan.md` butir 113 sampai 122)
- Laporan halaman mutasi arus kas — 1 catatan dan 2 permintaan, disusun
  dan diserahkan 3 Oktober 2026 setelah `6a57d12`: batas periode
  bertanggal saja dibaca
  sebagai tengah malam UTC (dokumentasi atau keputusan zona waktu), baris
  mutasi tanpa nama akun, nama pencatat, dan id penjualan, serta
  ringkasan periode gabungan seluruh akun kas; beserta konfirmasi bahwa
  butir 61 terpenuhi dan kontrak mutasi yang terbukti lewat e2e
  (`kontrak/temuan.md` butir 61 dan 123 sampai 125)
- Laporan Pindah Dana (jurnal transfer) — 3 temuan dan 1 permintaan,
  disusun dan diserahkan 4 Oktober 2026 setelah `e53c016`: jumlah
  transfer pecahan diterima validator, keterangan dan catatan transfer
  yang sudah VOID masih dapat diubah, penolakan aturan dijawab 400 dan
  galat validator tanpa `message`, serta permintaan filter periode di
  daftar transfer; beserta konfirmasi kontrak jurnal transfer yang
  terbukti lewat e2e dan permintaan nyata
  (`kontrak/temuan.md` butir 126 sampai 129)
- Laporan modul beban operasional dan kategori beban — 9 butir, disusun
  4 Oktober 2026 setelah `7fce871`: setiap permintaan ke kedua endpoint
  dijawab 403 karena izinnya tidak ada di seed dan pembandingnya nama
  terhadap `_id` (penghalang), beban mengubah saldo tanpa buku mutasi,
  laporan laba rugi menyaring status VOID yang tidak ada di model (perlu
  keputusan VOID atau hapus), buat beban tanpa pemeriksaan saldo, akun,
  dan kategori serta tidak atomik, ubah beban tanpa `$set` dan allowlist
  yang dapat merusak saldo, kategori yang dapat dihapus selagi dipakai,
  permintaan daftar berpaginasi, berfilter, dan bermapper, bentuk galat
  dan aturan nilai, serta dokumen API yang masih kerangka; hanya butir
  pertama yang terbukti lewat permintaan nyata
  (`kontrak/temuan.md` butir 130 sampai 138)
- Laporan penyesuaian `fc29433` (disusun 5 Oktober 2026): kategori beban
  masih dijawab 403 (butir 130), `tipePajak` masih wajib di
  `PUT /pajak/:id` (butir 91), dan bahan bersatuan pak atau unit tidak
  dapat dipakai di resep (butir 15)
- Laporan 7 Oktober 2026, disusun per pemilik (Yoga, Nizar, Ridho) dan
  semula disebut laporan penyesuaian `nizar` — 3 temuan dan konfirmasi,
  disusun 7 Oktober 2026 setelah `729c16a` dan sudah diserahkan ke tim
  backend (tercatat di `docs/pengembangan/klien.md` backend sebagai
  Laporan Frontend Web 8 Oktober 2026): nomor pengajuan dibentuk dari
  urutan
  `createdAt` sehingga dapat mengunci pembuatan pengajuan sebulan
  (beserta catatan penggeseran tiga dokumen development), permintaan
  filter per penjualan di daftar sesi booking, dan booking lama
  berstatus Batal yang tidak dimigrasikan; beserta konfirmasi butir yang
  terbukti diperbaiki `nizar` `c29310c` dan `60575b5`, dan butir yang
  masih terbuka (`kontrak/temuan.md` butir 139 sampai 141)
- Laporan penyesuaian `nizar` `8dc6211`, untuk Nizar — 1 temuan, 1
  pelurusan, dan konfirmasi, disusun dan diserahkan 8 Oktober 2026
  setelah `5b92d14`:
  perubahan indeks skema pelanggan tidak sampai ke basis data yang sudah
  berjalan, sehingga nama kembar tetap ditolak dan kontak pelanggan
  terhapus tetap terkunci (perlu migrasi indeks); pelurusan bahwa filter
  `?penjualanID=` berasal dari permintaan web dan tidak dipakai; beserta
  konfirmasi butir 104, 105, 106, 140, dan 141 (`kontrak/temuan.md`
  butir 142)
- Konfirmasi untuk Yoga atas `yoga` `55328f1`, disusun 8 Oktober 2026
  setelah `f64b518`, tanpa temuan baru: B36, B37, dan B38 (Yoga) terbukti
  dari web (`kontrak/temuan.md` butir 130, 91, dan 15 tertutup). Butir
  lama yang masih terbuka tidak diulang
- Laporan 11 Oktober 2026, per pemilik (Yoga dan Nizar), terhadap `ridho`
  `2dd57aa` — 3 temuan dan hasil pembuktian, disusun dan diserahkan 11
  Oktober 2026 setelah `43f09af`: bahan baku yang baru dibuat tidak dapat
  dihapus karena entri stok otomatisnya dihitung sebagai keterkaitan
  (Yoga), filter lokasi daftar penjualan yang belum dapat dipakai karena
  sebagian besar penjualan tanpa `locationID` (Nizar), dan nama penyetuju
  yang kosong di daftar pengajuan stok (Yoga); beserta pembuktian butir
  44, 46, 76, 93, dan 142 (`kontrak/temuan.md` butir 143 sampai 145).
  Versi ringkas butir 143 dan 145 juga dikirim ke Yoga, begitu pula
  usulan VOID beralasan untuk beban operasional
- Laporan 11 Oktober 2026 dari fase UI/UX, 2 temuan, disusun dan
  diserahkan 11 Oktober 2026 setelah `5706d4c`: `GET /izincuti` tanpa
  filter tanggal, dan `startDate` bertanggal saja di
  `GET /penjualan` yang dibaca sebagai tengah malam UTC
  (`kontrak/temuan.md` butir 146 dan 147)
- Penyesuaian 16 Oktober 2026 terhadap `ridho` `7d28135` tanpa temuan
  baru, sehingga tanpa laporan. Pembuktian butir 143 sampai 145, 147, dan
  B89 sampai B94 (Yoga) tercatat di `kontrak/temuan.md`; Yoga dan Nizar
  diberi tahu gabungannya
- Laporan untuk Yoga: 1 temuan dan pembuktian, disusun 19 Oktober 2026
  terhadap `ridho` `af5f315`: hitungan `siapDibuatSuratJalan` dashboard
  gudang ikut menghitung pengajuan yang sudah punya surat jalan (butir
  149); B98 sampai B100 terbukti (butir 22, 148, dan 137), dan B97
  dicatat
- Laporan untuk Yoga: 4 temuan dan pembuktian, disusun 21 Oktober 2026
  terhadap `ridho` `b5b367a`: pencarian teks di lima daftar stok (butir
  150), filter tipe lokasi (butir 151), filter tab gabungan pengajuan
  (butir 152), dan komentar arah surat jalan (butir 153); butir 149
  (B101) dan 46 (B102) terbukti
- Laporan untuk Yoga: 10 temuan dalam sembilan bagian, diserahkan 26
  Oktober 2026 terhadap `ridho` `b5b367a`, setelah `383468b`: tanggal
  hari ini ditolak 00.00 sampai 07.00 WIB di beban dan jurnal transfer
  (butir 154, juga menyangkut Nizar), jam lokal server di nomor dokumen
  dan masa langganan (butir 155), urutan pembelian tanpa pemecah seri
  (butir 156), endpoint ringkasan pembelian beserta paginasinya (butir
  157), izin pembelian per ruang (butir 158), populate lokasi (butir
  159), validator dan skema pembelian (butir 160), dokumen API usang
  (butir 161), indeks nomor faktur kosong (butir 162), dan tanggal lampau
  pembelian bagi peran selain Owner (butir 164)
- Laporan pembuktian 28 Oktober 2026 terhadap `ridho` `877e493`, setelah
  `c2a1e73`, tanpa temuan baru: butir 150 sampai 152, B104 sampai B106,
  B111, butir 154 untuk beban dan jurnal transfer, 157, serta 159 dan 161
  terbukti; tercatat di `docs/pengembangan/klien.md` backend
- Laporan 31 Oktober 2026 terhadap `ridho` `0024eb9`, setelah `5f2f92a`,
  ditulis langsung ke dokumentasi backend atas perintah pemilik proyek
  (`128d0de`, `docs/pengembangan/klien.md` dan
  `docs/pengembangan/status/yoga.md` backend): satu temuan, monitoring
  absensi per lokasi tidak memuat staf yang izin (butir 165), diserahkan
  ke Yoga bersama utang SDM berbasis lokasi, ditambah pembuktian B128,
  B136, B139 sampai B142, B147 sampai B150, B154, B155, B160, B165, B168,
  B176, B177, B183, dan B184
- Rancangan plan dan setup akun 1 November 2026 terhadap `ridho`
  `128d0de`, diserahkan sebagai teks siap salin per orang
  (`modul/setup-akun.md`): untuk Nizar butir N1 sampai N6 (plan dan
  langganan, penegakan fitur per plan, verifikasi email saat daftar, lupa
  password akun, transport email SMTP non-produksi, dan pelanggan
  "customer"), untuk Yoga butir Y1 sampai Y6 (status setup, penolakan
  `pin-login` aplikasi, `registerOwner` dari web, stok minimal produk,
  penegakan fitur di route WMS, dan pajak di data toko, butir 166), serta
  perilaku aplikasi untuk Ajis
- Laporan nama toko di login pengguna, disusun 1 November 2026 dan
  diserahkan ke Yoga: token akun tidak memuat nama toko maupun email, dan
  `GET /tenant/:id` menolak token akun (`kontrak/temuan.md` butir 167).
- Kebutuhan backend jam buka toko di wizard setup, disusun dan diserahkan
  7 November 2026 per pemilik (`kontrak/temuan.md` butir 176): jam
  operasional per hari dan penanda 24 jam yang berbeda dari belum diatur
  di tenant untuk Ridho, langkah dan kriteria `jamBuka` di status setup
  tanpa menahan toko lama untuk Yoga, booking yang membaca jam per hari
  untuk Nizar, serta pemakaian jam buka di shift dan jadwal sebagai
  keputusan yang ditunggu.
- Laporan 20 November 2026, disusun atas perintah pemilik proyek untuk
  Ridho dan diberikan ke pemilik proyek: sesi booking di detail
  penjualan (`kontrak/temuan.md` butir 186), staf izin tanpa lokasi kerja
  di monitoring absensi (butir 187), dan pembangkit daftar route backend
  (butir 188).
- Laporan satuan kemasan di resep, disusun 20 November 2026 atas temuan
  pemilik proyek untuk Ridho dan diberikan ke pemilik proyek
  (`kontrak/temuan.md` butir 189): bahan yang
  dibeli per pak atau dus tidak dapat dipakai sebagian di resep, beserta
  tiga arah solusi untuk diputuskan bersama.
- Laporan utang pengujian, disusun 24 November 2026, diberikan ke
  pemilik proyek sebagai teks siap salin, lalu atas permintaannya ditulis
  lengkap di `referensi/laporan-untuk-backend.md` (`kontrak/temuan.md`
  butir 190 sampai 194): revisi surat jalan per kemasan tersimpan dalam satuan
  dasar yang salah (192), status booking mentah di detail penjualan
  (193), rekap absensi memuat staf berlokasi kerja tanpa kegiatan (194),
  template General Manajer melewati batas 120 izin (191), dan logout
  pengguna web ikut mengeluarkan akun toko (190).

Cakupan laporan Fase 2: `pin-refresh` 500 tanpa body, `GET /shift`
500, validator pola roster, hapus pengguna, field yang dipakai service tetapi
tidak ada di validator, envelope tidak seragam, identitas tidak seragam,
33 endpoint tanpa `checkPermission`, 17 permission tanpa route, nama permission
pengiriman stok tidak sejalan, permission jadwal belum ada, allowlist tidak
universal, dan konfirmasi kebijakan sesi web tunggal.

## Butir yang dibuktikan diperbaiki

Dipindah dari `referensi/laporan-untuk-backend.md` sesudah web membuktikan
perbaikannya (paket `referensi/antrean-web.md`). Isi laporan tidak diubah;
baris Dibuktikan ditambahkan di bawah setiap butir.

### Butir 190 (laporan 24 November 2026): logout pengguna web ikut mengeluarkan akun toko

Modul auth (Ridho).

- **Bukti:** sesudah Ganti pengguna di popup profil, memuat ulang
  `/dashboard` berakhir di `/login`, bukan `/login/pengguna`. Spec
  `auth/sidebar-pengguna`.
- **Penyebab:** `controllers/penggunaController.js` `logout` baris 446
  sampai 450 memanggil `res.clearCookie("refreshToken", { path:
  "/api/akun/auth" })` dengan komentar "clear cookie akun sekalian", di
  jalur web dan di `catch`.
- **Kenapa penting:** Ganti pengguna hanya bertahan di tab yang sama;
  muat ulang atau tab baru sebelum pengguna berikutnya masuk meminta
  login email toko lagi.
- **Saran:** jalur web `pin-logout` hanya mengakhiri sesi pengguna dan
  tidak menghapus cookie akun.
- **Penanganan sementara di frontend:** tidak ada (PU3a); Ganti pengguna
  dirilis apa adanya.
- **Dibuktikan:** 26 November 2026 (PW03, `569c3f9`) terhadap backend
  `6478d29` (B378): skenario muat ulang, `/dashboard`, dan tab baru sesudah
  Ganti pengguna di `auth/sidebar-pengguna` tetap di "Siapa yang
  bertugas?" tanpa login email.

### Butir 192 (laporan 24 November 2026): revisi surat jalan per kemasan menyimpan jumlah yang salah

Modul transfer stok (Yoga).

- **Bukti:** `PUT /transferstok/:id` dengan
  `items[{bahanBakuID, qtyKirim: 1, satuan: "kaleng"}]` untuk bahan
  "E2E Bahan Kaleng" (ml, kaleng = 290) dijawab 200, lalu
  `GET /transferstok/:id` membaca `qtyKirim` 1, bukan 290. Spec
  `inventaris/bahanBaku/konversi-satuan` skenario "surat jalan per
  kemasan: revisi 1 kaleng tersimpan 290 ml (B365)".
- **Penyebab:** `validators/transferStokValidator.js` baris 141 sampai
  145 mengizinkan `satuan` di item, tetapi menyusun ulang
  `updates.items` hanya dengan `bahanBakuID`, `qtyKirim`, dan
  `catatanItem`. `services/transferStok/itemKiriman.js` baris 52 lalu
  memakai satuan item pengajuan (satuan dasar) karena `item.satuan`
  kosong.
- **Kenapa penting:** jumlah kirim tersimpan salah tanpa galat; gudang
  mengirim 1 kaleng, surat jalan mencatat 1 ml, dan stok berpindah
  menurut angka yang salah. Bertentangan dengan B365 di
  `docs/pengembangan/klien.md` ("satuan opsional ... di POST dan PUT
  draf").
- **Saran:** teruskan `satuan` di `updates.items` hasil validasi edit
  draf, sama dengan jalur `POST`.
- **Penanganan sementara di frontend:** tidak ada (pemilik proyek:
  lapor saja). Spec revisi dibiarkan merah sampai backend memperbaiki.
- **Dibuktikan:** 26 November 2026 (PW02) terhadap backend `6478d29`
  (B369: revisi 1 kaleng tersimpan 290 ml): spec
  `inventaris/bahanBaku/konversi-satuan` lolos tanpa diubah, dua kali
  berturut-turut.

### Butir 193 (laporan 24 November 2026): status booking mentah di detail penjualan

Modul penjualan dan booking (Nizar).

- **Bukti:** booking 19.14 sampai 20.14 yang dibayar Rp1 tampil "Aktif"
  di bagian Sesi Booking detail penjualan pada pukul 22.14, sedangkan
  `GET /sesibooking` membacanya "Selesai". Spec
  `reservasi/daftar/tandai-selesai` skenario "Tandai Selesai tidak
  tampil untuk booking yang belum dibayar, maupun yang jamnya sudah
  lewat".
- **Penyebab:** `services/penjualan/bacaPenjualan.js` baris 193 sampai
  197 membaca `SesiBooking` dengan `.lean()` tanpa `denganStatusEfektif`
  (`services/sesiBooking/sesiBookingConstants.js` baris 124 dan 191),
  padahal booking yang jam selesainya lewat dianggap Selesai saat dibaca.
- **Kenapa penting:** satu booking tampil berbeda di dua tempat; kasir
  dapat mengira aset masih dipakai.
- **Saran:** terapkan `denganStatusEfektif` pada `sesiBooking[]` detail
  penjualan (B347).
- **Penanganan sementara di frontend:** tidak ada (pemilik proyek:
  lapor saja). Tombol Tandai Selesai sudah tersembunyi oleh aturan web;
  yang merah hanya label status.
- **Dibuktikan:** 26 November 2026 (PW02) terhadap backend `6478d29`
  (B370: booking lewat jam terbaca Selesai di detail penjualan): spec
  `reservasi/daftar/tandai-selesai` lolos tanpa diubah, dua kali
  berturut-turut.

### Butir 191 (laporan 24 November 2026): template General Manajer ditolak batas 120 izin

Modul RBAC (Ridho).

- **Bukti:** membuat role berizin template General Manajer dijawab 400
  "permissions maksimal 120 item". Spec `akses/template-role` skenario
  General Manajer.
- **Penyebab:** `validators/roleValidator.js` baris 85 membatasi 120
  izin per role, sedangkan template web berisi 133 izin dan seed kini
  163 izin. Template Manajer (116 izin) sudah dekat batas.
- **Kenapa penting:** role General Manajer tidak dapat dibuat sama
  sekali dari template yang ditawarkan web.
- **Saran:** naikkan batas mengikuti jumlah izin seed (batas tetap
  berguna untuk melindungi dari array membengkak).
- **Penanganan sementara di frontend:** tidak ada (TR1a). Spec General
  Manajer dibiarkan merah.
- **Dibuktikan:** 26 November 2026 (PW02) terhadap backend `6478d29`
  (B377: role dari template General Manajer (133 izin) dibuat): spec
  `akses/template-role` lolos tanpa diubah, dua kali berturut-turut.

### Butir 194 (laporan 24 November 2026): Rekap Absensi memuat staf tanpa kegiatan

Modul SDM (Ridho). Dicatat atas keputusan pemilik proyek sebagai temuan
yang harus diperbaiki backend.

- **Bukti:** `GET /absensi/rekap?bulan=2019-01&locationID=<outlet>`
  memuat "E2E Kasir Outlet" dengan seluruh angka 0, termasuk bulan
  sebelum toko ada.
- **Penyebab:** `services/absensi/rekapAbsensiService.js` baris 22
  sampai 23 dan 109 (AR40) selalu memasukkan staf yang berlokasi kerja
  di lokasi itu.
- **Kenapa penting:** rekap tidak pernah kosong dan berisi baris serba
  nol; total staf di ringkasan ikut menghitung staf tanpa kegiatan.
- **Saran:** muat hanya staf yang punya jadwal, absen, atau izin pada
  bulan itu.
- **Penanganan sementara di frontend:** teks keadaan kosong menyebut
  staf berlokasi kerja (RK2a), dan keadaan kosong diuji lewat simulasi
  bertanda. Bila backend memperbaiki, teks itu dikembalikan.
- **Dibuktikan:** 26 November 2026 (PW04, `12ded07`) terhadap backend
  `6478d29` (B379): Januari 2019 tanpa staf dan `totalStaf` 0 di
  `jadwal/rekap-absensi`; teks keadaan kosong dikembalikan (RK2a) dan
  diuji dari bulan kosong nyata, tanpa simulasi.

### Butir 195 (laporan 26 November 2026): relasi pajak per aset harus dihapus

Modul pajak dan booking (Yoga untuk pajak, Nizar untuk booking).

- **Keputusan:** tidak ada pajak per aset (pemilik proyek,
  26 November 2026; `modul/pengaturan-outlet.md`, PO19a). Sesi booking
  hanya dikenai pajak global (per transaksi), sama dengan penjualan
  produk. Pajak per produk tetap.
- **Bukti:** `validators/produkPajakValidator.js` (`FIELD_BUAT` memuat
  `assetID`, baris 3, 25 sampai 37) dan `services/produkPajakService.js`
  (baris 39 sampai 66, `getPajakByAsset` baris 133) masih menerima dan
  menyimpan relasi pajak ke aset. `services/pajakService.js`
  `hitungPajakProdukBanyak` (baris 121 sampai 140) mencocokkan id dengan
  `produkID` maupun `assetID`, dan
  `services/sesiBooking/sesiBookingHelperService.js` baris 477 memanggilnya
  dengan id aset, sehingga relasi per aset ikut menambah pajak baris
  booking. Pajak per transaksi sudah diterapkan pada booking (baris 519).
  Data development tidak punya relasi per aset (26 November 2026).
- **Kenapa penting:** jalur yang tidak dipakai web tetap dapat diisi lewat
  API atau aplikasi, dan booking lalu dikenai pajak ganda (per aset dan
  global) tanpa tampil di pengaturan pajak web.
- **Saran:** tolak `assetID` di `POST /produkpajak`, buang
  `getPajakByAsset` dan pencocokan `assetID` di `hitungPajakProdukBanyak`,
  hentikan pajak per item pada baris booking, lalu hapus field dan indeks
  `assetID` di `models/produkPajakModel.js` sesudah memastikan basis data
  produksi tidak punya relasi per aset. Aplikasi (Ajis) perlu dipastikan
  tidak memakai jalur itu.
- **Penanganan sementara di frontend:** tidak perlu; web tidak pernah
  mengirim `assetID`.
- **Dibuktikan:** 26 November 2026 (PW05, `c214786`) terhadap backend
  `6478d29` (B383, B384): `POST /produkpajak` dengan `assetID` dijawab
  400 "Field tidak dikenal: assetID" dan aset tanpa relasi pajak
  (`pengaturan/kelola-pajak`); baris booking yang dibuat lewat UI tanpa
  pajak per item, sedangkan pajak per transaksi tetap dikenakan
  (`reservasi/buat/buat-reservasi`).

### Butir 197 (laporan 27 November 2026): staf tanpa izin dashboard tidak masuk daftar ruang

Modul pengguna dan RBAC (Ridho).

- **Bukti:** `services/pengguna/penggunaCrudService.js` `getByWorkspace`
  memuat Owner (`isOwnerRole`) dan pengguna yang role-nya memegang
  `read-dashboard-outlet` atau `read-dashboard-gudang`; pengguna lain
  dibuang (`return false`). Data development 27 November 2026: tiga staf
  baru pemilik proyek, "nijar", "nijar hitam" (role Staff, 7 izin), dan
  "aril" (role Kasir, 13 izin), ber-`aksesType` `["app"]` dan berlokasi
  kerja outlet, tidak memegang kedua izin itu, sehingga
  `GET /pengguna?workspace=outlet` tidak memuat mereka. Dibuktikan e2e
  `pengguna/crud-pengguna` (skenario RS1a): staf akses aplikasi dengan
  posisi tanpa izin dashboard tidak ada di respons `workspace=outlet`.
- **Penyebab:** ruang staf diturunkan dari izin dashboard web, padahal
  staf aplikasi (kasir) tidak membutuhkan dashboard web, dan lokasi kerja
  (P61) yang menyatakan ruangnya tidak dibaca.
- **Kenapa penting:** staf aplikasi hilang dari halaman Pengguna, Generate
  Jadwal, kalender Jadwal, dan Status Staf web, sehingga tidak dapat
  dijadwalkan dan absensinya tidak berjalan; aplikasi dan modul lain yang
  memakai `workspace` terdampak sama.
- **Saran:** pakai aturan yang sama dengan web (RS1a): lokasi kerja
  terisi menentukan ruang; tanpa lokasi kerja, izin dashboard role; tanpa
  keduanya, ruang outlet; Owner di kedua ruang.
- **Penanganan sementara di frontend:** `ruang-staf.ts` di `features/pengguna`
  memuat seluruh pengguna (`GET /pengguna`) dan memilah sendiri, memakai
  kedua daftar `workspace` hanya sebagai sumber izin dashboard. Begitu
  backend memakai aturan yang sama, web cukup kembali ke
  `GET /pengguna?workspace=`.
- **Dibuktikan:** 28 November 2026 (PW24, `fa97abd`) terhadap backend
  `c4aae0d` (B385, AR54, P90): staf App Kasir dengan posisi tanpa izin
  dashboard ada di respons `GET /pengguna?workspace=outlet` dan tidak di
  `workspace=gudang`, lalu tampil di daftar Pengguna dan Generate Jadwal
  outlet (`pengguna/crud-pengguna`); staf berlokasi kerja Gudang hanya di
  ruang gudang, juga bagi pengelola tanpa `read-location`. Web kembali ke
  `GET /pengguna?workspace=` dan `ruang-staf.ts` di `features/pengguna`
  dibuang.

### Butir 196 (laporan 27 November 2026): penanda asal Pindah Dana buka kasir di jurnal transfer

Modul akun kas dan jurnal transfer (Nizar), dikerjakan Ridho.

- **Bukti:** `mappers/jurnalTransferMapper.js` `mapJurnalTransferResponse`
  mengirim `tanggal`, `kasSumber`, `kasTujuan`, `jumlah`, `keterangan`,
  `status`, `catatan`, dan `dicatatOleh`, tanpa penanda asal. Penolakan
  VOID di `services/jurnalTransferService.js` (`de0bf66`) mengenali
  jurnal buka kasir lewat
  `SesiKasir.exists({ "pindahDanaBuka.jurnalTransferID": id })`,
  dan `GET /sesikasir` tidak menerima filter per jurnal. Keterangan
  "Laci dikosongkan saat buka kasir" dapat diubah lewat `PUT`, sehingga
  bukan penanda. Dibuktikan e2e 27 November 2026
  (`keuangan/mesin-kasir`, PW09): Batalkan di halaman Pindah Dana dijawab
  409 dan transfer tetap Aktif.
- **Penyebab:** asal jurnal hanya tersimpan di dokumen sesi kasir.
- **Kenapa penting:** halaman Pindah Dana menawarkan Batalkan untuk
  setiap transfer Aktif kepada pemegang `update-jurnal-transfer`; untuk
  jurnal buka kasir tombol itu selalu berakhir 409.
- **Saran:** respons `GET /jurnaltransfer` dan `GET /jurnaltransfer/:id`
  membawa penanda, misalnya `sesiKasirID` atau `asal: "buka-kasir"`
  (bisa juga `bolehVoid: false`), tanpa memaksakan bentuknya.
- **Penanganan sementara di frontend:** tidak ada kode khusus; dialog
  batal menampilkan pesan 409 backend apa adanya (MK19a,
  `modul/keuangan.md`). Begitu penandanya ada, Batalkan disembunyikan
  untuk jurnal itu (PW15, `referensi/antrean-web.md`).
- **Dibuktikan:** 28 November 2026 (PW15, `0aef46e`) terhadap backend
  `c4aae0d` (B386, AR55, R29): `GET /jurnaltransfer/:id` Pindah Dana buka
  kasir membawa `asal: "buka-kasir"` dan `sesiKasirID` sesi pencatatnya,
  VOID-nya tetap 409, dan halaman Pindah Dana tidak lagi menawarkan
  Batalkan; rincian transfer bertaut ke sesi kasirnya
  (`keuangan/mesin-kasir`, MK20a).

### Butir 198 (laporan 1 Desember 2026): galat validator absensi dan izin cuti tanpa `status` dan `message`

Modul absensi dan izin cuti (Ridho).

- **Bukti:** `routes/absensiRoute.js` baris 33 (`validateData`, dipakai
  `POST /absensi` dan `PUT /absensi/:id`) dan `routes/izinCutiRoute.js`
  baris 32 membalas `res.status(400).json({ errors: validation.errors })`.
  Pemindaian seluruh `routes/` backend `ridho` `d4b8967`: hanya kedua
  berkas ini yang membalas 400 tanpa `status` dan `message`; route lain,
  termasuk penjualan dan pembayaran (butir 42), membalas
  `{ status: "error", message, errors }`.
- **Penyebab:** kedua middleware validasi membalas sendiri, tidak
  meneruskan galat ke `errorHandler` seperti R12 (`next(createError(400,
  pesan))` dengan `err.errors`). Absensi terakhir diubah di `6dcdc70`
  (AR40) tanpa menyentuh bentuk galat ini.
- **Kenapa penting:** absen dan pengajuan izin cuti dikirim aplikasi,
  sehingga klien yang membaca `message` (bentuk umum seluruh endpoint)
  tidak mendapat pesan apa pun saat isian ditolak, dan harus menangani
  dua bentuk galat. Web tidak terdampak, karena hanya membaca izin cuti
  dan absensi.
- **Saran:** ikuti R12: middleware memanggil
  `next(createError(400, validation.errors.join("; ")))` dengan
  `errors` terlampir, seperti `routes/penjualanRoute.js`.
- **Penanganan sementara di frontend:** tidak ada. `ApiError` web
  (`lib/api/error.ts`) menampilkan daftar `errors` bila ada, selain itu
  `message`.
- **Dibuktikan:** 3 Desember 2026 (PW53) dari kode backend `4b9e5f4`
  (B391, AR66, `849dd2a`): kedua middleware dan lima titik controller
  memanggil `next(galatValidasi(errors))` (`middleware/validasiBody.js`),
  sehingga 400 berbentuk `{ status: "error", message, errors }` dengan
  `message` pelanggaran pertama. Web hanya membaca kedua modul, sehingga
  tidak ada perubahan web.

### Kebutuhan: surat jalan dikirim per arah di ringkasan gudang (laporan 25 November 2026)

Modul dashboard dan transfer stok (Yoga).

- **Bukti:** `services/dashboardGudangService.js` `getSummary` mengirim
  `transfer.sedangDikirim` sebagai satu angka untuk kedua arah, sedangkan
  `getOutletSummary` sudah memisahkannya (`transfer.perArah`).
- **Kenapa penting:** pengguna yang hanya memegang
  `read-dashboard-gudang` tidak dapat diberi tahu pengembalian yang
  menunggu diterima di gudang (`modul/pemberitahuan.md`, LN17a).
- **Saran:** tambahkan `transfer.perArah` di `GET /dashboard/gudang`
  dengan bentuk yang sama dengan ringkasan outlet.
- **Penanganan sementara di frontend:** pemberitahuan penerimaan
  pengembalian hanya tampil bagi pemegang izin dashboard outlet.
- **Dibuktikan:** 26 November 2026 (PW06, `efb5596`) terhadap backend
  `6478d29` (B382): lonceng pengguna gudang saja membaca
  `transfer.perArah.pengembalian.sedangDikirim` dari ringkasan gudang;
  teruji di unit test, karena data development tidak punya surat jalan
  pengembalian yang sedang dikirim (pilihan pemilik proyek, 26 November
  2026).

### Kebutuhan: hitungan produk yang dapat dijual di ringkasan dashboard (laporan 25 November 2026)

Modul produk dan dashboard (Yoga).

- **Bukti:** `services/dashboardGudangService.js` `getOutletSummary`
  hanya menghitung `produk.stokKritis` untuk produk berstok langsung
  (`"resep.0": { $exists: false }`). Stok terhitung produk beresep hanya
  diisi `#isiStokTerkini` di `services/produkService.js` `getAll`.
- **Kenapa penting:** pemicu LN1a ("tidak ada satu pun produk yang dapat
  dijual", termasuk produk beresep berstok terhitung 0) hanya dapat
  dihitung web dari `GET /produk` tanpa paginasi, yang dimuat lonceng di
  setiap halaman dashboard dan berkala tiap 5 menit.
- **Saran:** tambahkan di `GET /dashboard/outlet` jumlah produk
  (`produk.total`) dan jumlah produk yang dapat dijual (`produk.dapatDijual`:
  unlimited, atau stok, termasuk stok terhitung resep, di atas 0).
- **Penanganan sementara di frontend:** lonceng memuat seluruh produk
  dengan kunci cache sendiri dan menghitungnya; pindah ke ringkasan
  begitu field itu ada.
- **Dibuktikan:** 27 November 2026 (PW07, `b9fe4a0`) terhadap backend
  `6478d29` (B380): `produk.total` dan `produk.dapatDijual` ringkasan sama
  dengan hitungan dari `GET /produk` beserta stok terhitung resepnya
  (`dashboard/lonceng-pemberitahuan`). Lonceng kini membaca pemicu LN1a
  dari ringkasan dan tidak lagi memuat seluruh produk (LN22a).

### Kebutuhan: daftar perangkat menunggu persetujuan se-toko (laporan 25 November 2026)

Modul auth dan perangkat (Ridho).

- **Bukti:** `routes/deviceRoute.js` hanya punya `GET /device/:userId`
  (per pengguna, `read-pengguna`) dan SSE `GET /device/events` untuk
  sesi aplikasi; tidak ada daftar atau hitungan perangkat berstatus
  PENDING untuk seluruh toko.
- **Kenapa penting:** pemberitahuan "perangkat menunggu izin" (LN4a)
  tidak dapat dibentuk tanpa memanggil endpoint per pengguna satu per
  satu.
- **Saran:** `GET /device?status=PENDING` (atau hitungannya) per toko,
  dengan izin yang sama dengan persetujuan (`update-pengguna`), memuat
  pengguna pemilik perangkat.
- **Penanganan sementara di frontend:** tidak ada; sumber ini belum
  tampil sampai endpointnya tersedia.
- **Dibuktikan:** 27 November 2026 (PW08, `9b6c133`) terhadap backend
  `6478d29` (B381): perangkat kedua pengguna uji berlevel rendah yang login
  aplikasi tercantum di `GET /device?status=pending` dengan nama
  penggunanya, dan lonceng Owner menampilkannya sebagai kartu Perlu
  tindakan; pengguna tanpa `update-pengguna` tidak memintanya
  (`dashboard/lonceng-pemberitahuan`, LN23a).

### Kebutuhan fitur MVP: struk laporan tutup kasir (laporan 24 November 2026)

Bukan bug, tetapi data yang dibutuhkan rilis MVP. Rinciannya di
`referensi/rencana-struk-tutup-kasir.md`:

- `nominal` buka kasir opsional dengan bawaan 0. Laci yang dikosongkan
  saat buka dicatat sebagai pindah dana dari laci ke akun kas lain yang
  dipilih, bukan mutasi selisih kas keluar seperti sekarang (keputusan 9,
  25 November 2026).
- Penjualan dan pembayaran seluruh metode terhubung ke sesi kasir
  (`sesiKasirID`); sekarang hanya pembayaran tunai.
- Endpoint laporan tutup kasir per shift atau per hari toko, menggabungkan
  seluruh mesin kasir dan seluruh kasir di periode itu, dihitung backend
  dan dipotret saat tutup (keputusan 2, 3, dan 5, 25 November 2026).
- "Total penerimaan kasir" dari transaksi POS realtime, dan "Total
  penerimaan" yang menambahkan pembayaran invoice (penjualan dan sesi
  booking) dalam periode dan outlet struk, termasuk yang dicatat tanpa
  sesi kasir (keputusan 10), dengan baris "Total penerimaan invoice"
  tersendiri di bawah "Total penerimaan kasir" (keputusan 11).
- **Dibuktikan:** 27 November 2026 (PW09 sampai PW13; e2e `86aa357`)
  terhadap backend `6478d29` (B371 sampai B376): modal opsional dan
  pindah dana saat buka (`keuangan/mesin-kasir`), lalu satu periode berisi
  penjualan POS tunai, non-tunai, dan belum dibayar dari aplikasi serta
  pembayaran invoice dari web memberi laporan yang sama persis dengan
  harapan yang disusun dari transaksi itu (kasir, modal, per metode,
  penerimaan kasir dan invoice, saldo akhir, transaksi, laci, produk);
  angka yang sama di layar, cetak, dan Excel; unduhan ditolak 403 tanpa
  `read-sesi-kasir`; VOID sesudah tutup tidak mengubah laporan
  (`keuangan/struk-tutup-kasir-alur`).
