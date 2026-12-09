# Laporan untuk Backend

Sifat perubahan: **Jarang**: riwayat sejak 9 Desember 2026; temuan backend baru ditulis sebagai tiket `backend-js` (`inti/tiket-dan-pr.md`).

Lapis referensi: riwayat laporan sampai 9 Desember 2026. Butir 199 sampai 210 dipindah ke tiket `backend-js#3` sampai `#14` beserta isi lengkapnya; berkas ini dibaca bila tiket atau butir lama merujuknya.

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
Baris butir 48 di `docs/pengembangan/klien.md` backend (masih `Menunggu
verifikasi`) dapat ditutup `Selesai`: web membuktikannya di PW60 dan
suite penuh PW62 (6 Desember 2026, backend `ec32023`).

**Keadaan 6 sampai 9 Desember 2026 (PW64 sampai PW84):** backend tidak
maju dari `ec32023`. Uji per peran menyeluruh (PW64, PW66 sampai PW77,
PW81) dan temuan pemilik proyek melahirkan butir 201 sampai 210 di
bawah, sehingga laporan terbuka kini dua belas butir (199 sampai 210,
tabel Prioritas di akhir berkas). Tidak ada yang sudah dibaca backend:
`docs/pengembangan/klien.md` backend belum memuat satu pun, dan baris
butir 48 di sana masih `Menunggu verifikasi`. Pemilik proyek
memperbarui dokumentasi backend sesudah seluruh pekerjaan frontend
selesai sampai tidak ada lagi yang dapat dikerjakan (9 Desember 2026);
paket web yang menunggu butir ini: PW78 (203), PW80 (204), dan PW83
(209, 210), sedangkan butir 205 sampai 207 dibuktikan ulang begitu
backend maju.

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

### Butir 201 (laporan 6 Desember 2026): arus kas ditolak bagi staf berlokasi kerja, saldo akun kas tidak

Modul laporan dan akun kas (Ridho).

- **Bukti:** backend `ec32023` `services/laporan/laporanService.js`
  baris 417 sampai 419: `getArusKas` menolak 403 "Laporan arus kas hanya
  untuk tingkat toko, di luar lokasi kerja Anda." bila
  `lokasiKerja(pengguna) !== null` (komentar: "Kas tidak terikat lokasi:
  staf berlokasi kerja tidak melihat kas toko"; sejak `cab06a2`).
  Sebaliknya `controllers/akunKasController.js` `getAll` (baris 54
  sampai 69) menjawab seluruh akun kas tenant beserta saldonya hanya
  dengan `read-akunkas`, tanpa memeriksa lokasi kerja. Uji per peran
  PW64: pengguna uji template Guest (memegang `read-laporan` dan
  `read-akunkas`, berlokasi kerja Outlet) ditolak di Arus Kas, tetapi
  kartu "Saldo Kas Total" di laman keuangan yang sama menampilkan saldo
  seluruh kas toko.
- **Kenapa penting:** alasan penolakan arus kas (kas tingkat toko tidak
  untuk staf berlokasi kerja) tidak berlaku sama di endpoint lain yang
  membuka data kas yang sama, sehingga batasnya tidak melindungi apa
  pun dan web tidak dapat mengikuti satu aturan.
- **Saran (perlu keputusan backend):** pilih satu aturan untuk data kas
  bagi staf berlokasi kerja: bila kas toko memang tertutup bagi mereka,
  `GET /akunkas` (dan mutasi kas) ikut menolak atau menyaring; bila
  terbuka, penolakan di `getArusKas` dilepas. Template bawaan Guest
  memegang `read-akunkas` dan `read-laporan` sejak PW60.
- **Penanganan sementara di frontend:** Arus Kas memberi keterangan
  tanpa meminta laporan bagi staf berlokasi kerja (LR7a,
  `modul/keuangan.md`); kartu Saldo Kas Total dan laman akun kas tidak
  diubah, mengikuti jawaban backend.

### Butir 202 (laporan 6 Desember 2026): container produksi tanpa batas memori

Deploy produksi (Ridho).

- **Bukti:** backend `ec32023` `docker-compose.prod.yml`: kelima service
  yang berjalan terus (`mongo` baris 31, `redis` baris 81, `backend`
  baris 105, `frontend` baris 159, `caddy` baris 179) tidak punya
  `mem_limit` maupun `deploy.resources`; berkas itu tidak memuat
  keduanya sama sekali. Yang membatasi hanya isi proses: MongoDB lewat
  `--wiredTigerCacheSizeGB 1`, Redis lewat `--maxmemory 256mb`. Backend
  dan frontend (Node) tanpa batas. Sebaliknya `perf/compose.perf.yml`
  memasang batas per container (frontend 512 MB, backend 1 GB, MongoDB
  1,5 GB, Redis 384 MB, Caddy 256 MB pada 2c4g;
  `docs/pengembangan/performa.md`). Belum ada catatan di dokumentasi
  backend maupun web bahwa produksi berjalan tanpa batas itu.
- **Kenapa penting:** backend, frontend web, MongoDB, dan Redis berbagi
  satu VPS 8 GB. Pemakaian normal jauh di bawahnya (AR60, `ramai-ramai`:
  total 1467 MiB, frontend 87 MiB, backend 244 MiB), tetapi bila satu
  proses Node bocor memori, ia mengambil RAM sampai OOM killer kernel
  memilih korban, yang dapat jatuh pada MongoDB karena pemakaiannya
  terbesar. Dengan batas per container, hanya container yang bocor yang
  mati, lalu `restart: unless-stopped` (sudah ada di kelima service)
  menyalakannya kembali tanpa menyentuh data. Pemicunya teramati di
  laptop saat PW67: dev server Next (`next dev`, bukan server produksi)
  tumbuh sampai 8,8 GB dalam beberapa jam lalu dibunuh OOM killer. Server
  produksi tidak mengompilasi sehingga tidak tumbuh dengan cara itu,
  tetapi kejadian itu menunjukkan akibatnya bila satu proses tak
  terbatas.
- **Saran:** pasang `mem_limit` per service di `docker-compose.prod.yml`
  dengan ruang di atas pemakaian terukur, misalnya frontend 512 MB,
  backend 1 GB, MongoDB 2 GB (cache 1 GB ditambah overhead), Redis
  384 MB, dan Caddy 256 MB, mengikuti angka `perf/compose.perf.yml` yang
  sudah diuji; total sekitar 4,2 GB dari 8 GB, menyisakan ruang untuk
  sistem dan backup harian. Untuk Node, pertimbangkan juga
  `NODE_OPTIONS=--max-old-space-size` sedikit di bawah batas container
  agar proses gagal dengan jejak heap, bukan dibunuh tanpa pesan.
  Ukur ulang dengan `docker stats` di VPS sesudah dipasang.
- **Penanganan sementara di frontend:** tidak ada; image web dibangun
  di laptop dan berjalan sebagai `node server.js` standalone (sekitar
  112 sampai 165 MB, `inti/status.md` Produksi di VPS).

### Butir 203 (laporan 7 Desember 2026): hapus baris inventory tanpa penjaga stok dan riwayat

Inventaris (Ridho).

- **Bukti:** backend `ec32023` `routes/inventoryRoute.js` baris 53:
  `DELETE /inventory/:id` hanya memeriksa izin `delete-inventory`
  (`seeds/permissionSeed.js` baris 592, "Hapus stok"). `services/
  inventoryService.js` baris 274 sampai 284 (`delete`) hanya menolak
  lokasi di luar lokasi kerja (`tolakLuarLokasi`) dan gudang yang tertutup
  plan (`tolakDokumenGudang`, `utils/gudangPlan.js` baris 63), lalu
  langsung `Inventory.findOneAndDelete`. Tidak ada pemeriksaan stok,
  jurnal stok, opname, surat jalan, pengajuan, atau pembelian bahan itu
  di lokasi itu, dan tidak ada baris jurnal yang mencatat stok yang
  hilang. Tidak ada model yang menyimpan `_id` inventory sebagai rujukan
  (dokumen merujuk bahan baku dan lokasi), jadi tidak ada data yatim,
  tetapi stok lenyap tanpa jejak dan riwayat bahan di lokasi itu
  kehilangan barisnya.
- **Kenapa penting:** pemilik proyek (dialog PW69, 7 Desember 2026)
  menilai barang yang sudah punya stok atau sudah dipakai tidak boleh
  dihapus; yang wajar hanya membatalkan barang yang salah dimasukkan
  saat itu juga. Kini Manajer, General Manajer, dan Owner (pemegang
  `delete-inventory`) dapat menghapus baris bernilai stok lewat API.
- **Saran:** tolak `DELETE /inventory/:id` (409) kecuali stok 0 dan belum
  ada jurnal stok maupun dokumen (opname, surat jalan, pengajuan,
  pembelian) untuk bahan itu di lokasi itu, yaitu barang yang salah
  dimasukkan. Pesan tolakan menyebut alasannya, misalnya "Barang ini
  sudah punya stok atau riwayat; sesuaikan stok ke 0 bila tidak dipakai
  lagi."
- **Penanganan sementara di frontend:** web tidak punya tombol hapus
  barang gudang (peta PW61 dikoreksi di PW69). Tombolnya dibuat sesudah
  backend memasang penjaga ini (paket PW78 di `referensi/antrean-web.md`).
  Uji PW69 menghapus barang ujinya lewat API sebagai Owner.

### Butir 204 (laporan 8 Desember 2026): kolom PDF arus kas saling menimpa

Laporan (Ridho).

- **Bukti:** temuan pemilik proyek, 8 Desember 2026: unduhan PDF laman
  Arus Kas berisi teks kolom yang saling menimpa. Backend `ec32023`
  `services/laporan/laporanEkspor.js` baris 229 sampai 251 (`kePdf`):
  halaman A4 mendatar 842 pt, margin 36 pt, kolom tanggal 90 pt, dan
  sisa lebar dibagi rata ke kolom lain (`lebarKolom`). Arus kas membawa
  14 kolom angka (`FIELD_ARUS_KAS`, `services/laporan/laporanService.js`
  baris 42 sampai 58), sehingga setiap kolom hanya sekitar 48,6 pt.
  Judul kolom seperti "Transfer Keluar Void", "Pembelian Dibatalkan",
  dan "Selisih Kas Kurang" (`JUDUL_KOLOM`, `controllers/laporanController.js`)
  dalam Helvetica Bold 8 pt jauh lebih lebar dari itu, dan angka jutaan
  hampir memenuhinya. Teks ditulis rata kanan tanpa dipotong atau
  dibungkus, sehingga melebar ke kolom sebelah kirinya. Laba Rugi
  (kolom lebih sedikit) tidak terdampak.
- **Kenapa penting:** PDF adalah berkas yang dicetak atau dikirim
  pemilik toko; tabel yang saling menimpa tidak dapat dibaca, sedangkan
  web tidak dapat memperbaikinya karena berkas ekspor dibangun backend
  (keputusan rancangan butir 37).
- **Saran:** sesuaikan tata letak dengan jumlah kolom: judul kolom
  dibungkus dua atau tiga baris, ukuran huruf mengecil bila kolom
  sempit, atau tabel arus kas dipecah (misalnya kelompok masuk dan
  keluar dalam dua tabel, atau tabel dialihkan menjadi baris per jenis
  dan kolom per tanggal). Pemeriksaan sederhana di unit test: lebar
  setiap teks (`lebarTeks`) tidak melebihi lebar kolomnya.
- **Penanganan sementara di frontend:** tidak ada; CSV dan Excel tidak
  terdampak. Pembuktian sesudah perbaikan di paket PW80
  (`referensi/antrean-web.md`).

### Butir 205 (laporan 9 Desember 2026): opname dapat ditinjau pembuatnya sendiri

Laporan (Ridho).

- **Bukti:** ditemukan saat memetakan PW76 (alur lintas peran),
  backend `ec32023`. `services/stockOpnameService.js` `reject` (baris
  361) dan `approve` (baris 413) hanya memeriksa format id, ruang gudang
  (`#tolakOpnameGudang`), validasi isian, dan status SUBMITTED; `picID`
  opname (pembuat dan penghitung) tidak dibandingkan dengan peninjau.
  Rute `PATCH /stockopname/:id/approve` dan `/reject` cukup
  `review-stock-opname`. Template Manajer dan General Manajer memegang
  `create-stock-opname`, `submit-stock-opname`, dan `review-stock-opname`
  sekaligus, sehingga keduanya dapat menghitung, mengajukan, lalu
  menyetujui penyesuaian stoknya sendiri. Pengajuan stok menolak hal
  serupa (`services/pengajuanStokService.js` baris 440 sampai 452:
  "Pengajuan tidak dapat disetujui oleh pengajunya sendiri." kecuali
  Owner, P20).
- **Kenapa penting:** persetujuan opname mengubah stok tanpa dokumen
  lain; pemisahan penghitung dan peninjau adalah kendali utamanya.
  Tanpa penjaga, selisih stok dapat disahkan oleh orang yang sama yang
  menghitungnya.
- **Saran:** samakan dengan P20: `approve` dan `reject` menolak 403 bila
  `picID` sama dengan peninjau, kecuali Owner (dikenali dari level role,
  G7), agar toko satu pengelola tetap dapat beropname. Bila pemilik
  proyek ingin aturan lokasi kerja seperti P66, putuskan sekalian.
- **Penanganan sementara di frontend:** tidak ada; web tetap menampilkan
  Setujui dan Tolak bagi pemegang `review-stock-opname`. Uji PW76 tidak
  menguji harapan apa pun tentang opname yang ditinjau pembuatnya
  (dialog PW76): Staff dan Supervisor menghitung, Manajer dan GM
  meninjau. Sesudah backend memperbaikinya, web perlu keterangan
  pengganti tombol seperti `PESAN_PENGAJU_SENDIRI` pengajuan stok.

### Butir 206 (laporan 9 Desember 2026): master data dibaca tanpa izin baca

Laporan (Ridho).

- **Bukti:** uji PW77 (`tests/peran/api.spec.ts`) terhadap backend
  `ec32023`. `GET /aset` dan `/aset/:id` (`routes/asetRoute.js` baris 48
  dan 62), `GET /tarif` dan `/tarif/:id` (`routes/tarifRoute.js` baris 46
  dan 58), `GET /tipeaset` dan `/tipeaset/:id` (`routes/tipeAsetRoute.js`
  baris 46 dan 58), serta `GET /metodepembayaran` dan
  `/metodepembayaran/:id` (`routes/metodePembayaranRoute.js` baris 59
  dan 76) hanya butuh login. `seeds/permissionSeed.js` tidak punya izin
  baca untuk keempatnya. Template Guest dan Staff, yang tidak memegang
  izin apa pun di modul ini, dijawab 200 berisi daftar.
- **Kenapa penting:** sama dengan butir 200 (diskon): data induk harga
  sewa, aset, dan metode pembayaran terbaca oleh pengguna mana pun di
  toko, tanpa dapat dicabut lewat role.
- **Saran:** putuskan sekalian dengan butir 200: tambahkan izin baca
  (misalnya `read-aset`, `read-tarif`, `read-metode-pembayaran`, dengan
  kasir tetap lewat `akses-pos`), atau catat di kontrak bahwa
  pembacaannya sengaja terbuka bagi semua pengguna toko.
- **Penanganan sementara di frontend:** tidak ada. Uji PW77 mencatat
  status keempatnya tanpa harapan sampai diputuskan.

### Butir 207 (laporan 9 Desember 2026): submit dan reject pengajuan stok menjawab 409 untuk id yang tidak ada

Laporan (Ridho).

- **Bukti:** uji PW77 dengan id palsu `000000000000000000000000`,
  backend `ec32023`: `PATCH /pengajuanstok/:id/submit` dijawab 409
  "Gagal: Data tidak ditemukan, atau sudah di-submit oleh pihak lain."
  dan `PATCH /pengajuanstok/:id/reject` dijawab 409 "Gagal menolak: Data
  tidak ditemukan atau sudah diproses oleh pihak lain.".
  `services/pengajuanStokService.js` `submit` (baris 522 sampai 537) dan
  `reject` (baris 547 sampai 567) menyaring `_id`, `tenantID`, dan status
  dalam satu `findOneAndUpdate`, sehingga dokumen yang tidak ada dan
  dokumen yang statusnya sudah berubah sama-sama dijawab 409. Tabel galat
  `docs/api/endpoint/pengajuanStok.md` baris 171 menjanjikan 404 untuk
  "Id tidak ada atau milik tenant lain".
- **Kenapa penting:** klien tidak dapat membedakan pengajuan yang
  dihapus dari pengajuan yang baru diproses orang lain, sehingga pesan
  dan tindakan lanjutnya (muat ulang atau kembali ke daftar) bisa keliru.
- **Saran:** bila `findOneAndUpdate` tidak menemukan dokumen, periksa
  keberadaannya (`_id` dan `tenantID`): tidak ada dijawab 404, ada
  dengan status lain dijawab 409. Atau ubah tabel galat kontrak bila 409
  untuk keduanya memang disengaja.
- **Penanganan sementara di frontend:** tidak ada; web hanya memanggil
  keduanya atas pengajuan yang tampil di daftar. Uji gerbang PW77
  Supervisor (submit), Manajer, dan General Manajer (submit dan reject)
  merah disengaja sampai backend memperbaikinya atau kontrak diubah.

### Butir 208 (laporan 9 Desember 2026): absensi aplikasi perlu diuji di mobile

Laporan (Ridho), untuk dokumentasi backend.

- **Bukti:** pemetaan PW77, backend `ec32023`. Web hanya memakai
  `GET /absensi/monitoring` dan `GET /absensi/rekap`
  (`routes/absensiRoute.js` baris 53 dan 55, izin `read-absensi`).
  Masuk dan pulang (`POST /absensi` baris 48 dengan `uploadFotoMasuk`,
  `PUT /absensi/:id` baris 61 dengan `uploadFotoSelesai`) membutuhkan
  foto multipart, koordinat GPS (`validators/absensiValidator.js`), dan
  perangkat aplikasi; keduanya hanya butuh login.
- **Kenapa penting:** jalur yang dipakai karyawan setiap hari tidak
  dapat diuji dari web, sehingga uji per peran web tidak menutupnya.
  Uji PW77 hanya memastikan badan kosong ditolak 400.
- **Saran:** catat di dokumentasi backend bahwa masuk dan pulang absensi
  (foto, koordinat dan radius lokasi, perangkat terdaftar, satu sesi
  terbuka per pengguna, pulang tanpa masuk) diuji lewat aplikasi mobile
  atau uji integrasi backend, bukan e2e web.
- **Penanganan sementara di frontend:** tidak ada. Apakah web perlu
  menyediakan riwayat (`GET /absensi`) dan koreksi absensi bagi Manajer
  dan General Manajer diputuskan di paket PW81 (`referensi/antrean-web.md`).

### Butir 209 (laporan 9 Desember 2026): riwayat absensi tanpa saring dan tanpa batas lokasi kerja

Laporan (Ridho), perlu diputuskan backend.

- **Bukti:** backend `ec32023`. `GET /absensi` bagi pemegang
  `read-absensi` (`controllers/absensiController.js` baris 48 sampai 89)
  memanggil `absensiService.getAll(tenantID, page, limit)`
  (`services/absensiService.js` baris 143): hanya `page` dan `limit`,
  tanpa saring staf, tanggal atau rentang, maupun lokasi, dan tanpa
  `req.pengguna`, sehingga lokasi kerja pembaca (P61, P67) tidak
  membatasinya. Monitoring dan rekap absensi membatasinya
  (`tolakLuarLokasi` dan `lokasiKerja` di
  `services/absensi/rekapAbsensiService.js` baris 73 dan 74, dan
  `getMonitoringHarian`).
- **Kenapa penting:** Supervisor atau Manajer berlokasi kerja Gudang dapat
  membaca absensi seluruh outlet lewat `GET /absensi`, padahal monitoring
  dan rekap menolaknya (403 "Lokasi di luar lokasi kerja Anda."). Tanpa
  saring, riwayat absensi tidak dapat ditampilkan di web secara berguna
  (rincian per hari per staf); karena itu web belum menyediakan laman
  riwayat (keputusan pemilik proyek, PW81).
- **Saran:** tambah saring `penggunaID`, `tanggalMulai` dan
  `tanggalSelesai` (atau `bulan`), dan `locationID` di `GET /absensi`, dan
  batasi hasilnya dengan lokasi kerja pembaca seperti monitoring dan
  rekap (`tolakLuarLokasi` untuk `locationID` di luar lokasi kerja,
  `lokasiKerja` sebagai bawaan).
- **Penanganan sementara di frontend:** tidak ada; web tidak memanggil
  `GET /absensi`. Laman riwayat absensi dibuat sesudah backend
  menyediakannya (paket web baru, Menunggu backend).

### Butir 210 (laporan 9 Desember 2026): koreksi absensi hanya untuk sesi yang belum pulang

Laporan (Ridho), perlu diputuskan backend.

- **Bukti:** backend `ec32023`. `PUT /absensi/:id` dengan
  `update-absensi` (`controllers/absensiController.js` baris 257) boleh
  mengubah `waktuMasuk`, `waktuSelesai`, `durasiKerja`, dan `keterangan`
  tanpa foto, tetapi `absensiService.update` menolak sesi yang sudah
  ditutup ("Sesi absensi sudah ditutup dan tidak dapat diperbarui.",
  `services/absensiService.js` baris 537). `POST /absensi` atas nama staf
  lain (`create-absensi`) tetap wajib foto dan koordinat dalam radius
  lokasi (`controllers/absensiController.js` baris 204, geofencing di
  `create`).
- **Kenapa penting:** Manajer dan General Manajer memegang
  `create-absensi` dan `update-absensi`, tetapi tidak dapat membetulkan
  absen yang keliru sesudah staf pulang, dan tidak dapat mencatat
  kehadiran staf yang tidak sempat absen (misalnya HP rusak) tanpa
  berada di lokasi dengan foto. Koreksi juga tidak mencatat pelaku dan
  alasan terpisah dari `keterangan`.
- **Saran:** putuskan alur koreksi: ubah sesi tertutup dan tambah absen
  manual tanpa foto dan GPS bagi pemegang `update-absensi` dan
  `create-absensi`, dengan jejak pelaku dan alasan, serta rekap dan
  monitoring yang menghitung ulang. Sesudah itu web dapat menyediakan
  koreksi di laman absensi.
- **Penanganan sementara di frontend:** tidak ada; web belum menyediakan
  koreksi absensi (keputusan pemilik proyek, PW81). Staf yang lupa absen
  pulang tetap ditutup lewat aplikasi.

## Prioritas seluruh laporan terbuka

| Prioritas | Butir | Modul | Isi |
|---|---|---|---|
| 1 | 199 | Inventaris dan bahan baku (Ridho) | Pelaku perubahan stok minimum dan data induk bahan baku tidak tercatat |
| 2 | 200 | Diskon (Nizar) | Tidak ada izin baca diskon; perlu keputusan backend |
| 3 | 201 | Laporan dan akun kas (Ridho) | Arus kas ditolak bagi staf berlokasi kerja, saldo akun kas tidak; perlu satu aturan |
| 4 | 202 | Deploy produksi (Ridho) | Container produksi tanpa batas memori; satu proses bocor dapat menjatuhkan MongoDB |
| 5 | 203 | Inventaris (Ridho) | Hapus baris inventory tanpa penjaga stok dan riwayat; stok hilang tanpa jurnal |
| 6 | 204 | Laporan (Ridho) | Kolom PDF arus kas saling menimpa; berkas cetak tidak terbaca |
| 7 | 205 | Stock opname (Ridho) | Opname dapat disetujui atau ditolak pembuatnya sendiri, tidak seperti pengajuan stok (P20) |
| 8 | 207 | Pengajuan stok (Ridho) | Submit dan reject menjawab 409 untuk id yang tidak ada; kontrak menjanjikan 404 |
| 9 | 206 | Aset, tarif, tipe aset, metode pembayaran | Dibaca tanpa izin baca; putuskan bersama butir 200 |
| 10 | 209 | Absensi (Ridho) | Riwayat absensi tanpa saring dan tanpa batas lokasi kerja; perlu keputusan backend |
| 11 | 210 | Absensi (Ridho) | Koreksi absensi hanya untuk sesi yang belum pulang; perlu alur koreksi |
| 12 | 208 | Absensi (dokumentasi) | Masuk dan pulang absensi aplikasi diuji di mobile atau integrasi backend, bukan e2e web |
