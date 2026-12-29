# Kontrak API Backend untuk Frontend Web

Sifat perubahan: **Jarang**.

Kontrak ini adalah sumber kebenaran antara frontend-web dan backend-js: endpoint yang dipanggil frontend, token dan permission yang dibutuhkan, bentuk respons, serta aturan payload setiap operasi tulis. Untuk kebutuhan frontend web, kontrak ini menggantikan tabel endpoint di README backend, yang terbukti tertinggal dari kode.

Kontrak dipecah per jenis isi. Nomor bagian dan butir dipertahankan dari
dokumen asal (`docs/kontrak-api.md`), agar rujukan di pesan commit lama tetap
dapat ditelusuri.

## Cara membaca kontrak

**Kontrak ini adalah acuan utama.** Setiap keputusan tentang endpoint, bentuk
data, atau izin harus diturunkan dari sini, bukan dari dugaan.

| Keperluan | Berkas |
|---|---|
| Path, method, auth, dan permission sebuah endpoint | `endpoint.md` bagian 3.1, dikelompokkan per modul |
| Bentuk respons GET, sebagai dasar menulis tipe | `endpoint.md` bagian 3.3 |
| Field payload operasi tulis, yang wajib dan yang diisi server | `payload.md` (bagian 4) |
| Izin yang dibutuhkan sebuah halaman | `izin-halaman.md` (bagian 5) |
| Ketidakselarasan yang sudah tercatat beserta pemiliknya | `temuan.md` (bagian 6) |
| Seluruh 270 route backend, termasuk yang belum dipakai | `route-backend.md` (Lampiran A, dibangkitkan ulang terhadap `2790fc7`, KT1a) |

## Verifikasi 20 November 2026 (KT1a)

Dibangkitkan lalu digabung terhadap backend `ridho` `2790fc7` dan web
`99ecd4c` atas perintah pemilik proyek (opsi "Bangkitkan lalu gabung"):
hasil pembangkit dibandingkan dengan dokumen, perbedaannya diterapkan,
dan koreksi manual yang masih benar dipertahankan. Sumbernya kode
`routes/`, `validators/`, dan `models/` backend, `lib/api/endpoints.ts`
serta `features/*/api.ts` web, `IZIN_HALAMAN`, dan respons GET nyata dari
backend lokal.

**Sudah benar, dibiarkan:**

- Auth dan permission seluruh baris `endpoint.md` sama dengan route
  backend, kecuali yang dikoreksi di bawah.
- Bentuk item 16 GET tanpa parameter di bagian 3.3 sama dengan respons
  nyata, antara lain absensi, akun kas, bahan baku, diskon, inventory,
  lokasi, metode pembayaran, pajak, role, dan transfer stok. GET
  berparameter (`/:id`) tidak diambil ulang sampelnya.
- 66 dari 80 bagian `payload.md` untuk operasi yang masih dipanggil:
  setiap field dan field wajib validator disebut di bagiannya. Dua bagian
  lain (`/bahan-baku`) jejak operasi yang sudah dibuang.
- 91 dari 104 rute `IZIN_HALAMAN` di `izin-halaman.md`.
- `temuan.md`: statusnya diselaraskan butir per butir 16 sampai
  18 November 2026 dengan `docs/pengembangan/klien.md` backend, dan
  backend tidak maju sejak itu.

**Belum benar, dikoreksi:**

- Lampiran A: satu route baru (`GET /sesikasir/perangkat-toko`), kolom
  "Dipakai frontend" 22 route (membership, paket, Akun Toko, reset PIN
  Owner, arus kas, logo, rincian transfer, dan penyegaran sesi), `GET
  /device/:userId` tidak dipakai lagi, `GET /pajak` yang izinnya di
  konstanta `BACA`, dan auth enam route `/pengguna` yang dideklarasikan
  sebelum `router.use(authPengguna)`. Dua cacat pembangkit yang sudah ada
  sejak RG9a: izin yang disimpan di konstanta tidak terbaca, dan
  `router.use` dianggap berlaku untuk seluruh berkas.
- `endpoint.md`: 18 endpoint yang dipanggil web belum tercatat, termasuk
  bagian baru `/membership` dan `/paketmembership`; `GET /device/:userId`
  ditandai tidak dipanggil lagi; izin `/kategori` (`akses-pos`, P76) dan
  `/pembelianstok` (varian per ruang, B116) tertinggal; `GET /shift`
  tanpa query tidak lagi 500; 19 baris bagian 3.3 mendapat kunci baru dari
  respons nyata, dan delapan GET mendapat baris.
- `payload.md`: 21 operasi tulis yang dipanggil web belum punya bagian, dan
  14 bagian tertinggal dari validator: `PUT /tenant/:id` (allowlist kini
  `jamOperasional`, tanpa `logoUrl` dan `isSetupComplete`), `POST
  /pembayaran` (`dicatatOleh` diatur server), `plan` di buat akun klien
  dan perpanjang langganan, `locationID` di pengguna, shift, dan pola
  roster, `stokMinimum` produk, `isDefault` tarif, serta jam buka tipe
  aset.
- `izin-halaman.md`: gate pembelian stok (varian per ruang), empat grup
  menu yang kini mengikuti `bolehBukaGrup`, dan enam rute yang belum
  tercatat.
- Helper `audit-endpoint.js` belum mengenali `apiClient.unggah` (PUT) dan
  `apiClient.unduh` (GET); kini mengenali keduanya.

Paragraf di bawah adalah riwayat koreksi sebelum verifikasi ini.

Kontrak terikat pada commit backend `4310d1c` (18 September 2026). Bagian
inventory dan stock opname di `endpoint.md`, `payload.md`, `izin-halaman.md`,
dan `temuan.md` dikoreksi manual terhadap backend `f27f093` (origin/yoga,
20 September 2026) pada 21 September 2026. Pada hari yang sama, bagian
transfer stok dan validator inventory di `endpoint.md`, `payload.md`, dan
`temuan.md` dikoreksi terhadap backend `9cd1439` (branch `ridho` yang
menggabungkan origin/yoga `f0b7157`). Bagian penjualan dan pembayaran di
`endpoint.md`, `payload.md`, `izin-halaman.md`, dan `temuan.md` dikoreksi
terhadap backend `00b9957` (branch `ridho`) pada 26 September 2026, dan
bagian sesi booking di `endpoint.md`, `payload.md`, dan `temuan.md` pada
27 September 2026, serta bagian jadwal shift, shift, dan pola roster
di `endpoint.md`, `payload.md`, dan `temuan.md` terhadap backend
`00b9957` pada
29 September 2026, begitu pula bagian lokasi di `payload.md` dan
`endpoint.md` pada hari yang sama. Pada 30 September 2026, bagian
penjualan, pembayaran, laporan, sesi booking, tipe aset, dan transfer
stok di `endpoint.md`, `payload.md`, `izin-halaman.md`, dan `temuan.md`
dikoreksi terhadap backend `465b438` (branch `nizar`, di-fast-forward
dari `ridho` `00b9957`). Pada 1 Oktober 2026, bagian metode pembayaran
di `endpoint.md` dan `payload.md` dikoreksi terhadap backend yang sama,
begitu pula bagian pajak dan produk pajak di `endpoint.md`, `payload.md`,
`izin-halaman.md`, dan `temuan.md`. Pada 2 Oktober 2026, bagian produk,
penjualan, pembayaran, dan sesi booking di `endpoint.md`, `payload.md`,
dan `temuan.md` dikoreksi terhadap backend `yoga` `50eede7`
(`origin/yoga`, yang menggabungkan `origin/nizar` `3edbdea`), dan
bagian tenant ditambahkan ke `endpoint.md`, `payload.md`,
`izin-halaman.md`, dan `temuan.md` terhadap backend yang sama, begitu
pula bagian pelanggan dan diskon, serta bagian akun dan pengguna (login
akun, login pengguna, detail, dan ubah pengguna) di `endpoint.md`,
`payload.md`, dan `temuan.md`. Pada 3 Oktober 2026, bagian akun admin
(daftar, buat, ubah, hapus, bekukan, aktifkan, perpanjang, dan riwayat
langganan) ditambahkan ke `endpoint.md`, `payload.md`, dan `temuan.md`
terhadap backend yang sama, begitu pula bagian mutasi dan ringkasan akun
kas di `endpoint.md` dan `temuan.md`. Bila
backend berubah cukup jauh, `endpoint.md`, `payload.md`, `izin-halaman.md`,
dan `route-backend.md` perlu dibangkitkan ulang; bagian 1 di bawah menjelaskan
cara pembangkitannya. Gejala bahwa kontrak sudah tertinggal: endpoint yang
dipanggil menjawab 404, permission yang tercatat tidak lagi diperiksa, atau
bentuk respons berbeda dari tipe. Pembangkitan ulang hanya dilakukan atas
permintaan pemilik proyek. Lampiran A dibangkitkan ulang terhadap
backend `ridho` `aeb6a52` pada 10 November 2026 (RG9a); catatan di bawah
tentang ketertinggalannya adalah riwayat sebelum itu. Lampiran A
(`route-backend.md`) sudah menunjukkan gejala itu terhadap backend
`465b438` (audit 30 September 2026): tujuh route tidak ada lagi, yaitu
`DELETE` akun kas, diskon, jurnal transfer, metode pembayaran,
pembayaran, dan sesi booking, serta
`PATCH /metodepembayaran/:id/toggle-active`; dan empat route belum
tercatat, yaitu `GET /akunkas/mutasi`, `GET /akunkas/:id/mutasi`,
`GET /akunkas/:id/ringkasan`, dan `POST /sesibooking/:id/checkin`.
Lampiran A tidak diubah sampai pembangkitan ulang. Delapan route
`/akun/admin/...` yang tercatat tidak dipakai di Lampiran A kini dipakai
web lewat `features/admin-akun/api.ts` (audit 3 Oktober 2026). Dari empat
route yang belum tercatat di Lampiran A, `GET /akunkas/mutasi` dan
`GET /akunkas/:id/ringkasan` dipakai web sejak `e129f9d`.
`PUT /akunkas/:id`, yang tercatat tidak dipakai di Lampiran A, dipakai
web sejak `1bc76f4`. Pada 4 Oktober 2026, bagian jurnal transfer
ditambahkan ke `endpoint.md`, `payload.md`, `izin-halaman.md`, dan
`temuan.md` terhadap backend yang sama. `GET` dan `POST /jurnaltransfer`
serta `PUT /jurnaltransfer/:id`, yang tercatat tanpa izin dan tidak
dipakai di Lampiran A, dipakai web sejak `e53c016`; `DELETE` jurnal
transfer termasuk tujuh route yang tidak ada lagi. Pada hari yang sama,
bagian transfer stok di `endpoint.md` dan `temuan.md` dikoreksi terhadap
backend yang sama (query daftar surat jalan, butir 33), dan temuan modul
beban ditambahkan ke `temuan.md` dan `izin-halaman.md` (butir 130 sampai
138). Sepuluh route `/bebanoperasional` dan `/kategoribeban` tercatat
tanpa izin di Lampiran A, karena izinnya diperiksa di controller, bukan
lewat `checkPermission` di route; keduanya belum dipakai web. Pada
5 Oktober 2026, bagian pajak di `endpoint.md`, `payload.md`,
`izin-halaman.md`, dan `temuan.md` diperbarui terhadap backend `yoga`
`fc29433`, yang memasang izin di route pajak, produk pajak, dan beban
operasional. Lampiran A belum dibentuk ulang, sehingga route itu masih
tercatat tanpa izin di sana.
Pada 7 Oktober 2026, bagian metode pembayaran, diskon, akun kas, jurnal
transfer, sesi booking, dan tipe aset di `endpoint.md`, `payload.md`,
`izin-halaman.md`, dan `temuan.md` dikoreksi terhadap cabang uji lokal
`uji-yoga-nizar` `54f787b`, yaitu `origin/yoga` `fc29433` digabung
`origin/nizar` `9d45efc`; cabang itu tidak di-push. `origin/yoga` maju ke
`55328f1` pada malam yang sama, dan tujuh commit itu belum dicocokkan
dengan kontrak ini. Sejak itu acuan backend adalah `ridho` `92d4f27`,
gabungan ketiga cabang. Terhadap Lampiran
A: `POST /sesibooking/:id/checkin` tidak ada lagi, `GET /akunkas/ringkasan`
belum tercatat dan dipakai web sejak `d23844a`, dan `GET` serta
`PUT /sesibooking/:id`, yang tercatat tidak dipakai, dipakai web sejak
`729c16a`. Pada 8 Oktober 2026, bagian pelanggan dan sesi booking di
`endpoint.md`, `payload.md`, `izin-halaman.md`, dan `temuan.md`
dikoreksi terhadap backend `nizar` `8dc6211`, delapan commit di atas
`ridho` `92d4f27`; `ridho` lokal di-fast-forward ke sana dan sudah
di-push. Pada hari yang sama, bagian pajak dan produk di `payload.md`,
`izin-halaman.md`, dan `temuan.md` dikoreksi terhadap `yoga` `55328f1`,
yang termuat di `ridho` sejak `92d4f27`.
Pada 11 Oktober 2026 acuan backend menjadi `ridho` `2dd57aa`, yaitu
`origin/yoga` yang memuat `origin/nizar` `b0a77d4`, hasil fast-forward
dari `8dc6211` (42 commit). Bagian pembayaran, produk pajak, pengajuan
stok, bahan baku, kategori, transfer stok, penjualan, dan stock
adjustment di `endpoint.md`, `payload.md`, `izin-halaman.md`, dan
`temuan.md` dikoreksi terhadapnya, hanya untuk yang terbukti dari kode
atau dari web. Yang belum dicocokkan dari 42 commit itu: modul
pembelian stok, dan cache produk saat pajak berubah. Cache produk saat
pajak berubah dicocokkan terhadap `1584222` pada 7 November 2026
(`temuan.md` butir 94), dan pembelian stok dibuktikan lewat B112 dan
B114 (butir 156 sampai 164). Terhadap
Lampiran A: route `/pembelianstok` kini memeriksa izin `read-`,
`create-`, `update-`, dan `delete-pembelian-stok`, dan kedua route
`GET /stockopname/adjustments` menerima juga
`read-stock-adjustment-outlet` dan `read-stock-adjustment-gudang`;
Lampiran A masih mencatat keadaan lama.
Pada 16 Oktober 2026 acuan backend menjadi `ridho` `7d28135`, gabungan
`origin/yoga` `723b12f` (sembilan commit) dan `origin/nizar` `38f523a`
(satu commit) di atas `2dd57aa`. Bagian beban operasional, pengajuan
stok, penjualan, dan bahan baku di `endpoint.md`, `payload.md`, dan
`temuan.md` dikoreksi terhadapnya, hanya untuk yang terbukti lewat e2e
atau permintaan nyata. Terhadap Lampiran A: `DELETE /bebanoperasional/:id`
sudah dibuang (dijawab 404), dan beban dibatalkan lewat
`PUT /bebanoperasional/:id` berstatus VOID; Lampiran A masih mencatat
keadaan lama. Pada 17 Oktober 2026 urutan daftar `GET /transferstok`
(`tanggalKirim` lalu `createdAt` turun) ditambahkan ke `endpoint.md`
terhadap `ridho` `00de455`. Pada 18 Oktober 2026 bagian penjualan di
`endpoint.md`, `izin-halaman.md`, dan `temuan.md` diperbarui terhadap
backend yang sama, setelah web memakai filter `locationID` daftar
penjualan (`20c026b`).
Pada hari yang sama, bagian beban operasional dan kategori beban
ditambahkan ke `endpoint.md`, `payload.md`, dan `izin-halaman.md`
terhadap backend yang sama, setelah web memakainya (`61275ac` sampai
`1d7fa7b`), dan temuan beban dinilai ulang (butir 132 sampai 137, dan
butir 148 baru di `temuan.md`).

## 1. Acuan dan metodologi

| Repo | Commit acuan |
|---|---|
| backend-js | 4310d1c (2026-09-18) fix(pengguna): hapus pengguna tidak lagi gagal acak dan riwayat absensi dijaga |
| frontend-web | 668951d (2026-09-18) docs(kontrak): kontrak API backend untuk frontend web berbasis bukti |

Bagian 3 sampai 5 dan Lampiran A (`endpoint.md`, `payload.md`, `izin-halaman.md`, dan `route-backend.md`) dibangkitkan dari bukti, bukan ditulis tangan:

| Sumber | Cara | Menghasilkan |
|---|---|---|
| `routes/*.js` backend | Analisis statis rantai `router`, termasuk `router.route().get().post()`, dengan urutan `router.use` diperhitungkan | Method, path, auth, dan permission setiap route |
| Kode frontend (`app`, `components`, `hooks`, `lib`) | Analisis statis setiap `apiClient.<method>(...)` | Endpoint yang benar-benar dipanggil frontend |
| Backend lokal yang berjalan | Panggilan GET dengan token pengguna web; tidak ada POST, PUT, PATCH, maupun DELETE | Bentuk respons yang sebenarnya |
| Route, controller, `validators/`, dan `models/` backend | Penelusuran route ke controller ke validator, dengan skema model sebagai cadangan | Aturan payload operasi tulis |

Keterbatasan:

- Validasi yang hanya ada di service tidak tertangkap; operasi seperti itu tercatat memakai skema model. Termasuk validator di `validators/` yang dipanggil dari service, bukan route: stock opname memanggil lima validator dari service (`POST /stockopname`, `PATCH /stockopname/:id/items`, `.../approve`, `.../reject`, dan query kedua daftar), dikoreksi manual di `payload.md` pada 21 September 2026; transfer stok memanggil `validateTransferPayload` dari service untuk `POST` dan `PUT`, dikoreksi pada tanggal yang sama. Sebelum menyimpulkan sebuah operasi tidak divalidasi atau sebuah validator tidak terpakai, cari pemanggilnya di seluruh backend, termasuk `services/`.
- Daftar field pada bagian 4 (`payload.md`) berasal dari validator, sedangkan validator hanya memeriksa dan tidak membuang field lain. Service dapat memakai field di luar daftar itu, seperti `locationID` pada `POST /bahanbaku`. Sebelum sebuah field dihapus dari payload frontend, periksa dulu pemakaiannya di service.
- Bentuk respons operasi tulis tidak diambil dengan memanggil endpoint, agar data tidak berubah.
- Analisis statis route hanya membaca argumen pertama `checkPermission`. Route yang menerima salah satu dari beberapa izin perlu dikoreksi manual; `GET /produk` dan `GET /produk/:id` (`read-produk` atau `akses-pos`) sudah dikoreksi pada 20 September 2026, dan `GET /inventory` (`read-inventory`, `read-inventory-gudang`, atau `read-inventory-outlet`) pada 21 September 2026. Sapuan seluruh route pada tanggal itu, termasuk pemanggilan yang argumennya dipecah ke beberapa baris, hanya menemukan satu route lain yang berizin ganda, yaitu `PATCH /jurnalstok/wms/*`, yang tidak dipakai frontend. Lampiran A (`route-backend.md`) belum mencerminkan koreksi inventory karena bertanda Tetap.
- Analisis statis frontend hanya menangkap panggilan `apiClient` dengan path tertulis. Path yang disusun dinamis terlewat, sehingga `GET /stockopname` sempat tercatat tidak dipakai (dikoreksi 20 September 2026). Untuk modul yang sudah dipindah ke `features/`, pemanggilan terpusat di `features/<modul>/api.ts`, dan kolom "Dipakai di" di bagian 3.1 (`endpoint.md`) diaudit ulang pada 22 September 2026, lalu setiap penutupan modul, terakhir 30 September 2026 terhadap backend `465b438`, lewat helper `audit-endpoint.js` (`referensi/helper-dan-shell.md`), sehingga menyebut berkas itu serta jumlah halaman lama yang masih memanggil langsung. Bagian 5 (`izin-halaman.md`) untuk modul itu diperbarui manual. Panggilan yang tidak lewat `apiClient.<method>` juga terlewat: `POST /pengguna/pin-refresh` dan `POST /akun/auth/refreshtoken` dipanggil lewat `fetch` langsung oleh `components/providers/session-provider.tsx` (pemulihan sesi saat aplikasi dimuat) dan `lib/apiClient.ts` (penyegaran token). Keduanya kini tercatat di `endpoint.md`, tetapi Lampiran A (`route-backend.md`) mencatatnya tidak dipakai. Sejak `1c13ee6` login memanggil lewat `apiMentah`, yang sempat tidak dikenali `audit-endpoint.js` sampai polanya ditambahkan pada 2 Oktober 2026. Riwayat langganan akun dibaca lewat `apiMentah.get` sejak `10c7efb`.
- Kontrak ini berlaku untuk commit acuan di atas. Bila backend berubah, bagian 3 sampai 5 dan Lampiran A perlu dibangkitkan ulang.

## 2. Aturan umum

### 2.1 Alamat dan pembentukan path

- Browser selalu memanggil path relatif `/api/...`. Next.js meneruskannya ke backend lewat rewrite di `next.config.ts` (`BACKEND_URL`, default `127.0.0.1` port 4000).
- Mount path backend dibentuk dari nama file route: akhiran `Route.js` atau `Routes.js` dibuang, lalu di-lowercase (`routes/index.js`). Contoh: `tipeAsetRoute.js` menjadi `/api/tipeaset`, `produkRoutes.js` menjadi `/api/produk`.
- Express tidak membedakan huruf besar kecil, sehingga `/tipeAset` dan `/tipeaset` sama-sama berjalan. Frontend memakai bentuk kanonik lowercase yang didefinisikan di satu modul konstanta endpoint.

### 2.2 Token

| Token | Didapat dari | Masa berlaku | Dipakai untuk |
|---|---|---|---|
| Akun | `POST /api/akun/auth/login` | 15 menit | Login PIN, endpoint `/akun`, pembuatan tenant, panel admin |
| Pengguna (web) | `POST /api/pengguna/pin-login` dengan `loginType: "web"` | 1 jam | Seluruh operasi toko |

- Keduanya dikirim sebagai header `Authorization: Bearer <token>`.
- Refresh akun lewat `POST /api/akun/auth/refreshtoken`, refresh pengguna web lewat `POST /api/pengguna/pin-refresh`. Keduanya membaca refresh token dari cookie httpOnly, sehingga request wajib menyertakan cookie.
- Hanya satu sesi web aktif per pengguna. Login di tempat lain membuat sesi lama dijawab 401.
- Payload token pengguna web memuat id, tenantID, tenantName, roleID, role, permissions, aksesType, loginType, dan version, tanpa nama pengguna. `tenantName` tidak dapat diandalkan: token hasil `pin-refresh` membawa "Toko Tidak Diketahui" (`temuan.md` butir 98), sehingga nama toko dibaca dari `GET /tenant/:id`.
- Payload token akun memuat id, role, dan version, ditambah tenantID bila akun terikat toko (respons nyata, 2 Oktober 2026). Web mengenali admin platform dari `role` itu; akun admin tidak punya token pengguna.
- Kolom Auth di bagian 3 (`endpoint.md`) menunjukkan middleware yang diperiksa backend: `authAkun`, `authPengguna`, `authEither`, dan `adminOnly`.

### 2.3 Format error dan kode status

Semua error berbentuk `{ status: "error", message, errors? }`; `errors` hanya ada pada sebagian error 4xx.

| Status | Arti | Tindakan frontend |
|---|---|---|
| 400 | Payload tidak valid | Tampilkan `errors` atau `message` di form |
| 401 | Token kedaluwarsa atau sesi diambil alih | Refresh sekali. Refresh dijawab 401 atau 403: kembali ke login; 5xx atau jaringan putus: sesi dibiarkan dan permintaannya gagal dengan pesan (PW134) |
| 403 | Izin ditolak, pengguna nonaktif, atau tenant/akun dibekukan | Jangan refresh; tampilkan pesan akses ditolak |
| 404 | Data tidak ada atau id tidak valid | Tampilkan keadaan tidak ditemukan |
| 409 | Duplikat atau data masih dipakai | Tampilkan pesan konflik. Tidak semua modul memakainya: duplikat kategori dijawab 400 (`temuan.md` butir 14), sedangkan opname aktif ganda di satu lokasi dijawab 409 (`payload.md`, `POST /stockopname`), begitu pula nama tipe aset ganda dan tipe aset yang masih dipakai sejak backend `465b438` |
| 429 | Terlalu banyak percobaan login | Tampilkan waktu tunggu |

Login PIN untuk aplikasi dapat menjawab 200 dengan `success: false` (perangkat menunggu persetujuan). Web tidak terdampak, tetapi lapisan API tetap memeriksa `success` bila ada.

Login yang gagal tidak mengikuti tabel di atas. Email tidak terdaftar
dijawab 404 dengan `Email tidak ditemukan.`, password salah 400 dengan
`Password salah.`, dan nama atau PIN salah 401 dengan
`Nama atau PIN salah.` (backend `00b9957`: `akunService` baris 103 dan
106, `penggunaDeviceService` baris 269 dan 271). Halaman login
menampilkan `message` itu apa adanya tanpa refresh, terbukti di
`tests/e2e/auth/login.spec.ts` (`5a3deea`). Pembedaan 404 dan 400
tercatat di `temuan.md` butir 50.

### 2.4 Envelope respons

Semua respons GET yang sukses memuat `data`. Kunci lain tidak seragam antarmodul (`success`, `message`, `count`, `total`). Lapisan API frontend mengambil `data` sebagai isi dan menyeragamkan `count` atau `total` menjadi satu nama. Kolom Envelope di bagian 3 (`endpoint.md`) menunjukkan kunci yang benar-benar dikirim. Pembukaan envelope ini, dan normalisasi identitas di 2.5, hanya dilakukan `lib/api/client.ts`. Sejak `57a7084` tidak ada lagi halaman yang memakai klien lama `lib/apiClient.ts` secara langsung; hanya `apiMentah` (login) yang menerima respons mentah, karena `accessToken` berada di tingkat atas. Daftar penjualan sejak backend `465b438` selalu per halaman dan membawa `pagination` (`page`, `limit`, `total`, `totalPages`); `lib/api/client.ts` meneruskannya lewat `HasilApi.pagination`, dan nilai yang bukan angka dibaca 0.

### 2.5 Identitas dan field referensi

- Sebagian modul memakai `id`, sebagian `_id`, dan sebagian mencampur keduanya (`id` di tingkat atas, `_id` di objek bertingkat). Beberapa masih membawa `__v`. `lib/api/client.ts` menormalkan `_id` menjadi `id` secara rekursif dan membuang `__v`, sehingga halaman yang memakai lapisan itu hanya mengenal `id`. Respons lewat `apiMentah` tidak dinormalkan (2.4).
- Nama field referensi tidak selalu mencerminkan isinya. Contoh: `bahanBakuID` dan `locationID` di jurnal stok berisi objek hasil populate, `dataAset` di aset berisi tipe aset, dan `referenceID` di stock adjustment berisi dokumen opname `{ id, nomorOpname, tanggal }`. Tipe frontend mengikuti bentuk nyata di bagian 3.3 (`endpoint.md`), bukan nama field; untuk field referensi, periksa `.populate(` di service sebelum menulis tipenya. Nama juga bisa menyesatkan arah: pada pengajuan stok, `dariLocationID` adalah gudang asal barang dan `keLocationID` outlet peminta, walau pengajuannya dibuat oleh outlet (`temuan.md` butir 23).

### 2.6 Field yang diisi server

Backend mengisi sendiri field berikut dari token pengguna; frontend tidak mengirimnya:

- `tenantID` pada hampir semua operasi create.
- `dataPengguna` (sesi booking), `dimintaOleh` (pengajuan stok), `picID` (stock opname), `pengirimID` (buat dan kirim transfer stok), `penerimaID` (terima transfer stok), dan `dicatatOleh` (pembelian stok).
- Sejak backend `465b438`: `akunKasID` pembayaran (akun kas diambil dari metode; `akunKasID` termasuk `FIELD_SERVER` dan ditolak 400 bila dikirim), `kembalian` pembayaran, serta kasir penjualan (`penggunaID` tidak lagi dikirim). `status` pembayaran tidak dikirim web (keputusan K2a).

Daftar "Wajib dari klien" di bagian 4 (`payload.md`) sudah mengecualikan field ini.
