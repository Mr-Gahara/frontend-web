# Kontrak API: Payload Operasi Tulis

Sifat perubahan: **Jarang**: koreksi saat migrasi membuktikan perbedaan.

Aturan payload setiap operasi POST, PUT, dan PATCH yang dipanggil frontend. Field yang dibaca service tetapi tidak diperiksa validator dicatat per operasi.

## 4. Payload operasi tulis

Setiap operasi POST, PUT, dan PATCH yang dipanggil frontend. "Aturan" menunjukkan fungsi validator terakhir di rantai validasi, atau skema model bila tidak ada validator. Validator yang dipanggil dari service tidak tertangkap analisis route; operasi stock opname dan transfer stok sudah dikoreksi manual (21 September 2026, `README.md` bagian 1). Tiga operasi inventory divalidasi di route sejak backend `fc159bd` dan juga dikoreksi manual pada tanggal yang sama. Field yang diisi server sudah dikecualikan dari "Wajib dari klien". DELETE tidak membawa body dan tidak dicantumkan, kecuali `DELETE /akun/admin/users/:id`, yang membawa password admin. Pada 30 September 2026, operasi buat akun kas, penjualan, pembayaran, sesi booking, tipe aset, serta terima dan batal transfer stok dikoreksi terhadap backend `465b438`; operasi pelanggan dan diskon dikoreksi 2 Oktober 2026 terhadap backend `yoga` `50eede7` (`d9365d3`, `1e05df6`); buat metode pembayaran dikoreksi bersama `temuan.md` butir 84, ubah metode pembayaran pada 1 Oktober 2026, dan operasi pajak serta produk pajak pada hari yang sama (`e0aaeca`). Pada 2 Oktober 2026, buat dan ubah produk, ubah penjualan, dan ubah pembayaran dikoreksi terhadap backend `yoga` `50eede7`, dan ubah tenant ditambahkan terhadap backend yang sama (`fcf2dd2`). Pada hari yang sama, login akun, login pengguna, dan ubah pengguna dikoreksi terhadap backend yang sama (`091be4e`, `1c13ee6`). Pada 3 Oktober 2026, operasi akun admin ditambahkan terhadap backend yang sama (`4e2a254`, `10c7efb`, `c824f18`). Pada 4 Oktober 2026, buat dan batal jurnal transfer ditambahkan terhadap backend yang sama (`e53c016`). Pada 6 Oktober 2026, ubah role dikoreksi terhadap backend `yoga` `fc29433` (`597a163`). Pada 7 Oktober 2026, buat dan ubah metode pembayaran, buat diskon, buat akun kas, serta buat dan ubah jurnal transfer dikoreksi, dan ubah sesi booking ditambahkan, terhadap cabang uji lokal `uji-yoga-nizar` `54f787b` (`3b4f35b`, `a80d2fa`, `8072214`, `729c16a`). Pada 8 Oktober 2026, buat dan ubah pelanggan dikoreksi terhadap backend `nizar` `8dc6211` (`1bb26c0`, `5b92d14`). Pada hari yang sama, ubah pajak serta buat dan ubah produk dikoreksi terhadap `yoga` `55328f1` (`50e6485`, `f64b518`). Pada 11 Oktober 2026, buat pembayaran, buat produk pajak, buat dan ubah pengajuan stok, setujui pengajuan stok, buat bahan baku, ubah kategori, dan buat transfer stok dikoreksi terhadap backend `ridho` `2dd57aa` (`26093b0`, `a8aec53`, `ed4bfd3`).

#### `PATCH /inventory/:id/minimum-stok`

- Aturan: `validateMinimumStokPayload` (validators/inventoryValidator.js) di route sejak backend `fc159bd`: allowlist hanya `stokMinimum`, wajib angka tidak negatif; field lain ditolak "Field tidak dikenal", dan `tenantID`, `_id`, `createdAt`, `updatedAt`, serta `__v` ditolak sebagai field yang diisi server
- Dibaca service dari body: `stokMinimum` (ditolak bila negatif)
- Wajib dari klien: `stokMinimum`
- Field lain yang dikenali: - (ditolak allowlist)
- Diisi server: -

#### `PATCH /pengajuanstok/:id/approve`

- Aturan: tanpa validator, dibatasi skema `models/pengajuanStokModel.js`
- Hanya dari SUBMITTED. Stok setiap item diperiksa di `dariLocationID` (gudang asal); stok kurang ditolak 400. Respons `data` berisi dokumen sebelum diperbarui (`temuan.md` butir 26)
- Wajib dari klien: -
- Field lain yang dikenali: `nomorPengajuan`, `jenisPengajuan`, `dariLocationID`, `keLocationID`, `disetujuiOleh`, `ditolakOleh`, `transferStokID`, `items`, `status`, `catatan`, `catatanPenolakan`, `tanggalKebutuhan`, `tanggalApprove`, `tanggalReject`
- Diisi server: `dimintaOleh`
- Sejak `yoga` `816c2a6` dan `2e25bb6` (dikoreksi 11 Oktober 2026): respons `data` berisi dokumen yang sudah disetujui, dan Owner, dikenali dari level role, boleh menyetujui pengajuannya sendiri, ditandai `disetujuiSendiri: true`; peran lain ditolak 403 (butir 26 dan 76 tertutup, terbukti lewat e2e `a8aec53`)

#### `PATCH /pengajuanstok/:id/reject`

- Aturan: tanpa validator, dibatasi skema `models/pengajuanStokModel.js`
- Hanya dari SUBMITTED, selain itu 409. REJECTED adalah status akhir: tidak dapat diubah maupun diajukan ulang
- Wajib dari klien: -
- Field lain yang dikenali: `nomorPengajuan`, `jenisPengajuan`, `dariLocationID`, `keLocationID`, `disetujuiOleh`, `ditolakOleh`, `transferStokID`, `items`, `status`, `catatan`, `catatanPenolakan`, `tanggalKebutuhan`, `tanggalApprove`, `tanggalReject`
- Dibaca controller dari body: `alasan`
- Diisi server: `dimintaOleh`

#### `PATCH /pengajuanstok/:id/submit`

- Aturan: tanpa validator, dibatasi skema `models/pengajuanStokModel.js`
- Hanya dari DRAFT, selain itu 409
- Wajib dari klien: -
- Field lain yang dikenali: `nomorPengajuan`, `jenisPengajuan`, `dariLocationID`, `keLocationID`, `disetujuiOleh`, `ditolakOleh`, `transferStokID`, `items`, `status`, `catatan`, `catatanPenolakan`, `tanggalKebutuhan`, `tanggalApprove`, `tanggalReject`
- Diisi server: `dimintaOleh`

#### `PATCH /stockopname/:id/approve`

- Aturan: `validateApproveOpname` (validators/stockOpnameValidator.js), dipanggil dari `stockOpnameService` baris 383, bukan dari route: `alasan` opsional, tetapi bila dikirim harus teks
- Wajib dari klien: -
- Field lain yang dikenali: `nomorOpname`, `locationID`, `tanggal`, `reviewerID`, `status`, `items`, `catatan`, `catatanReview`, `stockAdjustmentID`
- Dibaca controller dari body: `alasan`
- Diisi server: `picID`

#### `PATCH /stockopname/:id/cancel`

- Aturan: tanpa validator, dibatasi skema `models/stockOpnameModel.js`
- Diizinkan dari DRAFT, SUBMITTED, atau REJECTED; APPROVED dan CANCELLED ditolak (`stockOpnameService.cancel`)
- Wajib dari klien: -
- Field lain yang dikenali: `nomorOpname`, `locationID`, `tanggal`, `reviewerID`, `status`, `items`, `catatan`, `catatanReview`, `stockAdjustmentID`
- Diisi server: `picID`

#### `PATCH /stockopname/:id/items`

- Aturan: `validateUpdateItems` (validators/stockOpnameValidator.js), dipanggil dari `stockOpnameService` baris 214 sampai 216, bukan dari route
- Hanya untuk status DRAFT atau REJECTED. `items` wajib array yang tidak kosong, dan setiap `itemId` wajib ObjectId yang valid
- Validator menolak `qtyPhysical` yang null maupun tidak dikirim ("qtyPhysical wajib diisi."), serta yang bukan angka atau negatif. Loop service sesudahnya sudah menerima `null` sebagai belum dihitung dan membiarkan field yang tidak dikirim, tetapi tidak tercapai (`temuan.md` butir 22). Akibatnya setiap item yang dikirim wajib membawa `qtyPhysical` angka, termasuk bila hanya catatannya yang berubah
- `catatanItem` opsional; bila dikirim harus teks dan disimpan apa adanya, termasuk string kosong. Item yang tidak dikirim tidak berubah
- Wajib dari klien: -
- Field lain yang dikenali: `nomorOpname`, `locationID`, `tanggal`, `reviewerID`, `status`, `items`, `catatan`, `catatanReview`, `stockAdjustmentID`
- Dibaca controller dari body: `items`
- Diisi server: `picID`

#### `PATCH /stockopname/:id/reject`

- Aturan: `validateRejectOpname` (validators/stockOpnameValidator.js), dipanggil dari `stockOpnameService` baris 332, bukan dari route: `catatanReview` wajib teks yang tidak kosong
- Wajib dari klien: -
- Field lain yang dikenali: `nomorOpname`, `locationID`, `tanggal`, `reviewerID`, `status`, `items`, `catatan`, `catatanReview`, `stockAdjustmentID`
- Dibaca controller dari body: `catatanReview`
- Diisi server: `picID`

#### `PATCH /stockopname/:id/submit`

- Aturan: tanpa validator, dibatasi skema `models/stockOpnameModel.js`
- Hanya dari DRAFT atau REJECTED, dan ditolak bila masih ada item tanpa `qtyPhysical`
- Wajib dari klien: -
- Field lain yang dikenali: `nomorOpname`, `locationID`, `tanggal`, `reviewerID`, `status`, `items`, `catatan`, `catatanReview`, `stockAdjustmentID`
- Diisi server: `picID`

#### `PATCH /transferstok/:id/batal`

- Aturan: tanpa validator, dibatasi skema `models/transferStokModel.js`
- Hanya dari PENDING sejak backend `465b438` (P12); DIKIRIM ditolak 400, sehingga barang yang sudah dikirim diselesaikan lewat terima (`temuan.md` butir 36). DITERIMA dan BATAL adalah status akhir. Pengajuan terkait kembali ke PENDING dan `transferStokID`-nya dilepas
- Wajib dari klien: -
- Field lain yang dikenali: `nomorTransfer`, `pengajuanStokID`, `dariLocationID`, `keLocationID`, `status`, `items`, `tanggalKirim`, `tanggalTerima`, `penerimaID`
- Diisi server: `pengirimID`

#### `PATCH /transferstok/:id/kirim`

- Aturan: tanpa validator, dibatasi skema `models/transferStokModel.js`
- Hanya dari PENDING, lewat gerbang atomik (kiriman kedua dijawab 409). Stok setiap item dikurangi di `dariLocationID` dengan syarat stok cukup, dan jurnal Keluar "Transfer Gudang" dicatat, dalam satu transaksi; bila gagal, status dikembalikan ke PENDING
- Wajib dari klien: -
- Field lain yang dikenali: `nomorTransfer`, `pengajuanStokID`, `dariLocationID`, `keLocationID`, `status`, `items`, `tanggalKirim`, `tanggalTerima`, `penerimaID`
- Dibaca controller dari body: seluruh body diteruskan ke service (`...req.body`); service hanya memakai `tanggalKirim`, dengan bawaan waktu server
- Diisi server: `pengirimID`

#### `PATCH /transferstok/:id/terima`

- Aturan: tanpa validator, dibatasi skema `models/transferStokModel.js`
- Hanya dari DIKIRIM, lewat gerbang atomik. Sejak backend `465b438`, `items` dari body hanya memuat barang yang berbeda dari kiriman, dikenali lewat `itemId` (id item surat jalan) atau `bahanBakuID`; barang di luar surat jalan dan `qtyKirim` yang berbeda ditolak, dan body tanpa `items` berarti seluruh barang diterima penuh (`temuan.md` butir 29). Stok di `keLocationID` ditambah per item sebesar `qtyTerima`, dengan jurnal Masuk "Transfer Gudang"; `qtyTerima` 0 berarti barang tidak sampai, tanpa stok maupun jurnal masuk (butir 30, `transferStokService` baris 544 sampai 547). Pengajuan terkait menjadi COMPLETED
- Web mengirim seluruh item dengan `itemId` bila ada, `bahanBakuID` sebagai cadangan, dan `qtyTerima` apa adanya termasuk 0, lewat `susunPayloadTerima` (`features/transfer-stok/payload.ts`, `6e314ae`)
- Wajib dari klien: -
- Field lain yang dikenali: `nomorTransfer`, `pengajuanStokID`, `dariLocationID`, `keLocationID`, `status`, `items`, `tanggalKirim`, `tanggalTerima`, `penerimaID`
- Dibaca controller dari body: seluruh body diteruskan ke service (`...req.body`); service memakai `items` dan `tanggalTerima`, dengan bawaan waktu server
- Diisi server: `penerimaID`

#### `POST /akun/admin/users`

- Aturan: validateBuatAkunKlien (validators/akunValidator.js) di route, setelah `authAkun` dan `adminOnly`. Ditambahkan 3 Oktober 2026 terhadap backend `yoga` `50eede7`
- Allowlist: `email`, `password`, `username`, dan `durasiBulan`; field lain ditolak 400 "Field tidak diizinkan"
- Wajib dari klien: `email` (berformat email, bukan domain disposable) dan `password` (minimal 8 karakter, dengan huruf kapital dan angka)
- Field lain yang dikenali: `username` (3 sampai 25 karakter) dan `durasiBulan` (1, 3, 6, atau 12)
- Aturan service (`langgananService.buatAkunKlien`): email terdaftar ditolak 409 "Email sudah terdaftar." (terbukti lewat e2e, `4e2a254`); akun dibuat ber-role client, aktif, tanpa toko; tanpa `durasiBulan` masa akses diisi masa percobaan dari konfigurasi backend (`TRIAL_DAYS`), dengan durasi dihitung dari sekarang; riwayat `buat` dicatat
- Web mengirim hasil `payloadBuatAkunKlien` (`features/admin-akun/payload.ts`): email dan password, serta username dan `durasiBulan` hanya bila diisi
- Respons 201 dengan `data` berbentuk item `GET /akun/admin/all`, dengan `daftarTenant` kosong
- Diisi server: role, status, `tenantID`, dan `aksesBerakhirPada`
- Sejak N1 allowlist juga memuat `plan` (`basic`, `advanced`, atau `pro`; `config/constants.js` `PLAN`), opsional saat membuat akun klien (dicatat 20 November 2026 dari validator backend `2790fc7`, KT1a)

#### `POST /akun/admin/users/:id/freeze`

- Aturan: validateFreeze di route: body boleh kosong; hanya `alasan` yang dikenali (teks, paling panjang 200), field lain ditolak 400
- Aturan service (`langgananService.freeze`): hanya akun klien yang aktif; akun non-aktif ditolak 409, dan akun admin 400. Status menjadi non-aktif dengan `alasanNonAktif` manual, `tokenVersion` akun diganti, dan cache sesi seluruh pengguna tokonya dihapus; riwayat `freeze` dicatat
- Web mengirim hasil `payloadBekukan` (`features/admin-akun/langganan.ts`): `{ alasan }` yang dipangkas, atau body kosong
- Respons 200 dengan `data` akun, dengan `daftarTenant` kosong walau akunnya punya toko (`temuan.md` butir 118)
- Wajib dari klien: -

#### `POST /akun/admin/users/:id/langganan`

- Aturan: validatePerpanjang di route: `durasiBulan` wajib (1, 3, 6, atau 12), `alasan` opsional paling panjang 200; field lain ditolak 400
- Aturan service (`langgananService.perpanjang`): masa akses dihitung dari masa akses yang masih berjalan, atau dari sekarang bila kosong atau sudah lewat; akun yang non-aktif karena kedaluwarsa aktif kembali, sedangkan yang dibekukan manual tetap non-aktif; riwayat `perpanjang` dicatat
- Web mengirim hasil `payloadPerpanjang`: `durasiBulan`, serta `alasan` bila diisi
- Respons 200 dengan `data` akun; `message` menyebut bila akun ikut diaktifkan
- Wajib dari klien: `durasiBulan`
- Sejak N1 validatePerpanjang menerima `plan` opsional (`basic`, `advanced`, atau `pro`) untuk naik atau turun plan sekaligus; allowlist `durasiBulan`, `plan`, dan `alasan` (dicatat 20 November 2026 dari validator backend `2790fc7`, KT1a)

#### `POST /akun/admin/users/:id/unfreeze`

- Aturan: validateUnfreeze di route: body boleh kosong; `durasiBulan` dan `alasan` opsional, field lain ditolak 400
- Aturan service (`langgananService.unfreeze`): hanya akun klien non-aktif (akun aktif 409). Dengan `durasiBulan`, masa akses diperpanjang; tanpa itu, akun yang masa aksesnya sudah lewat ditolak 400, sedangkan akun yang masa aksesnya kosong tetap tanpa batas sejak B154 (`temuan.md` butir 115). Status menjadi aktif, `tokenVersion` diganti, dan riwayat `unfreeze` dicatat
- Web mengirim hasil `payloadAktifkan`: body kosong, atau `durasiBulan` dan `alasan` yang diisi; dialognya mewajibkan durasi hanya bila masa akses sudah lewat (`durasiWajibSaatAktifkan`), dan untuk akun tanpa batas bawaannya "Tetap tidak dibatasi" (`482ac79`)
- Respons 200 dengan `data` akun; body kosong terbukti diterima lewat e2e (`10c7efb`)
- Wajib dari klien: -

#### `POST /akun/auth/login`

- Aturan: validateLogin (validators/akunValidator.js)
- Wajib dari klien: `email` (berformat email) dan `password`. Dikoreksi 2 Oktober 2026 terhadap validator: `email` sempat tercatat opsional
- Respons membawa `accessToken` dan `requireSetup` di tingkat atas, di samping `data`; akun admin dijawab tanpa `requireSetup` dan tanpa `daftarTenant` di `data` (respons nyata 2 Oktober 2026, `temuan.md` butir 121). Web membacanya lewat `apiMentah` (`features/auth/api.ts`, `1c13ee6`), karena pembukaan envelope hanya mengembalikan `data`
- Dibaca controller dari body: `-`
- Diisi server: -

#### `POST /akun/auth/logout`

- Aturan: tanpa validator, dibatasi skema `models/akunModel.js`
- Wajib dari klien: -
- Field lain yang dikenali: `username`, `email`, `password`, `role`, `status`, `tokenVersion`, `aksesBerakhirPada`, `alasanNonAktif`, `dibekukanPada`, `masaTenggangHari`
- Diisi server: -

#### `POST /akun/auth/lupa-password`

- Aturan: validateLupaPassword (validators/akunValidator.js). Ditambahkan 20 November 2026 terhadap backend `2790fc7` (KT1a)
- Field: `email`
- Web mengirim `{ email }` (`features/auth/api.ts`); selalu 200 dengan pesan yang sama (B217)
- Diisi server: -

#### `POST /akun/auth/refreshtoken`

- Aturan: tanpa validator; refresh token dibaca dari cookie httpOnly. Ditambahkan 20 November 2026 terhadap backend `2790fc7` (KT1a)
- Web memanggilnya lewat `fetch` langsung di `lib/apiClient.ts` dan `components/providers/session-provider.tsx`, tanpa body
- Diisi server: -

#### `POST /akun/auth/register`

- Aturan: validateRegister (validators/akunValidator.js), lewat `validateRegisterRequest` di route; body diteruskan utuh ke controller. Ditambahkan 20 November 2026 terhadap backend `2790fc7` (KT1a)
- Field: `email`, `password`, dan `username`; `versiSyarat` wajib bila `SYARAT_LAYANAN_VERSI` server terisi (400 tanpanya, 409 `SYARAT_VERSI_BERUBAH` bila berbeda), selain itu diabaikan (AR117, backend `7a1e61b`)
- Web mengirim `versiSyarat` hanya bila `VERSI_SYARAT` terisi (PW109)
- Web mengirim hasil form daftar (`features/auth/api.ts`); pembatas `registerLimiter` 10 per 15 menit per IP kecuali `REGISTER_LIMIT_MAX` (B230)
- Diisi server: role client, status, dan masa percobaan

#### `POST /akun/auth/reset-password`

- Aturan: validateResetPassword (validators/akunValidator.js); body diteruskan utuh. Ditambahkan 20 November 2026 terhadap backend `2790fc7` (KT1a)
- Wajib dari klien: `otp`; field lain `email` dan `passwordBaru`
- Web mengirim `{ email, otp, passwordBaru }` (`features/auth/api.ts`); OTP salah dan email tak terdaftar dijawab 400 yang sama, dan seluruh sesi akun diputus (B217)
- Diisi server: -

#### `POST /akun/auth/verifikasi-email`

- Aturan: validateVerifikasiEmail (validators/akunValidator.js); body diteruskan utuh. Ditambahkan 20 November 2026 terhadap backend `2790fc7` (KT1a)
- Wajib dari klien: `otp`; field lain `email` dan `password`
- Web mengirim `{ email, otp }`, ditambah `password` saat tanpa password titipan (`modul/setup-akun.md` TP6a, B248)
- Diisi server: -

#### `POST /akun/auth/verifikasi-email/kirim`

- Aturan: validateLupaPassword (validators/akunValidator.js). Ditambahkan 20 November 2026 terhadap backend `2790fc7` (KT1a)
- Field: `email`
- Web mengirim `{ email }`; selalu 200 (B232)
- Diisi server: -

#### `POST /akun/profil/otp`

- Aturan: validateKirimOtpAkun (validators/akunValidator.js). Ditambahkan 20 November 2026 terhadap backend `2790fc7` (KT1a)
- Wajib dari klien: `tujuan`, salah satu dari `ubah-profil` dan `hapus-akun` (`TUJUAN_OTP_AKUN`)
- Web mengirim `{ tujuan }` (`features/akun-toko/api.ts`; `modul/setup-akun.md` OA1a sampai OA12a)
- Diisi server: -

#### `POST /akunkas`

- Aturan: validateAkunKasPayload (validators/akunKasValidator.js). Dikoreksi 28 September 2026 terhadap validator: `tipeAkun` wajib saat create, dan `saldo` bila dikirim wajib bertipe number dan tidak negatif
- Wajib dari klien: `namaAkun` dan `nomorAkun` (diperiksa setelah `trim`), `tipeAkun`
- Field lain yang dikenali: `status`, `saldo`, `keterangan` (string paling panjang 255 setelah `trim`, atau `null`). Sejak validator `50eede7` (dibaca 3 Oktober 2026) body diperiksa terhadap daftar putih `FIELD_CREATE`, dan field di luar daftar ditolak 400 "Field tidak dikenal". Sejak `nizar` `c29310c` `saldo` wajib bilangan bulat tidak negatif (dari diff validator)
- Nilai sah: `VALID_TIPE_AKUN`: Kas Fisik, Rekening Bank; `VALID_STATUS`: aktif, non-aktif
- Nomor atau nama akun duplikat dalam tenant, tanpa membedakan huruf besar-kecil, dijawab 409 "Nomor Akun sudah digunakan di tenant ini" atau "Nama Akun sudah digunakan di tenant ini" (`errorDuplikat` di `akunKasService`, dari indeks unik; dibaca dari kode `50eede7` pada 3 Oktober 2026, menggantikan catatan lama 400)
- Sejak backend `465b438`, setiap tenant dibatasi 10 akun kas aktif, dan buat ditolak 409 bila sudah penuh (`akunKasService` baris 141 sampai 144); saldo awal lebih dari 0 dicatat sebagai mutasi `SALDO_AWAL`. Akun bersaldo tidak dapat ditutup, dan `DELETE /akunkas/:id` tidak ada lagi (`temuan.md` butir 81), sehingga spec web tidak membuat akun uji bersaldo (`inti/pengujian.md`)
- Dibaca controller dari body: `-`
- Diisi server: `tenantID`

#### `PUT /akun/admin/users/:id/plan`

- Aturan: validateUbahPlan (validators/akunValidator.js), setelah `authAkun` dan `adminOnly`. Ditambahkan 20 November 2026 terhadap backend `2790fc7` (KT1a)
- Allowlist: `plan` dan `alasan`
- Web mengirim `{ plan, alasan? }` (`features/admin-akun/api.ts`)
- Diisi server: riwayat `ubah-plan`

#### `PUT /akun/profil/update/:id`

- Aturan: validateUpdateProfile (validators/akunValidator.js), lewat `validateUpdateProfileRequest`. Ditambahkan 20 November 2026 terhadap backend `2790fc7` (KT1a)
- Allowlist: `username`, `email`, `password`, `oldPassword`, dan `otp`; wajib `otp`
- Web mengirim email atau password baru beserta `oldPassword` dan `otp` (`features/akun-toko/api.ts`); id dari akun pemilik sesi
- Diisi server: -

#### `PUT /akunkas/:id`

- Aturan: validateAkunKasPayload dengan `isUpdate` (validators/akunKasValidator.js), dibaca 3 Oktober 2026 terhadap backend `yoga` `50eede7`. Body diperiksa terhadap daftar putih `FIELD_UPDATE`: field di luar daftar ditolak 400 "Field tidak dikenal", `saldo` ditolak 400 "saldo tidak bisa diubah langsung. Saldo hanya berubah lewat transaksi", dan `tenantID` ditolak 400. Galat validator dibalas `{ errors }` tanpa `message`
- Wajib dari klien: sedikitnya satu field `FIELD_UPDATE`; tanpa itu 400 "Tidak ada data yang diperbarui"
- Field lain yang dikenali: `namaAkun` (paling panjang 100 setelah `trim`), `nomorAkun` (50), `tipeAkun`, `status`, `keterangan` (255, atau `null` untuk mengosongkan). `namaAkun` dan `nomorAkun` bila dikirim tidak boleh kosong
- Nilai sah: `VALID_TIPE_AKUN`: Kas Fisik, Rekening Bank; `VALID_STATUS`: aktif, non-aktif
- Aturan service (`akunKasService.update`): `status` non-aktif hanya diterima bila saldo akun 0 dan akun tidak dipakai metode pembayaran mana pun, termasuk metode yang sedang nonaktif; keduanya dijawab 409 dengan pesan yang memuat jumlah saldo atau nama metode, dan penjaga metode diperiksa lebih dulu. `status` aktif dihitung ke batas 10 akun kas aktif per tenant, dengan akun itu sendiri dikecualikan, dan dijawab 409 bila penuh. Nama atau nomor akun yang kembar dalam tenant, tanpa membedakan huruf besar-kecil, dijawab 409 (nama kembar terbukti lewat e2e 3 Oktober 2026; nomor kembar dari kode)
- Respons: 200 `{ data, message: "Akun Kas diperbarui" }` dengan `data` sebentuk `GET /akunkas`; akun yang tidak ada atau milik tenant lain dijawab 404 "Akun Kas tidak ditemukan"
- Tulisan ke `/akunkas` dibatasi 30 permintaan per menit per pengguna dan dijawab 429 bila terlampaui; pembatas dilewati hanya bila backend berjalan dengan `NODE_ENV=test`
- Web (`1bc76f4`): form ubah mengirim hanya field yang berubah di antara `namaAkun`, `nomorAkun`, `tipeAkun`, dan `keterangan`; ganti status mengirim hanya `{ status }`
- Dibaca controller dari body: `-`
- Diisi server: -

#### `POST /aset`

- Aturan: validateAsetPayload (validators/asetValidator.js)
- Wajib dari klien: `namaAset`, `tipeAsetID`
- Field lain yang dikenali: `status`
- Nilai sah: `VALID_STATUS`: tersedia, digunakan, perbaikan
- Dibaca controller dari body: `-`
- Diisi server: -
- Service mengganti `status` kosong atau `digunakan` menjadi `tersedia`. Status yang dibaca kembali dihitung ulang dari sesi booking Aktif yang sedang berjalan (`asetService._applyDynamicStatus`), kecuali `perbaikan`. `tipeAsetID` hanya diperiksa formatnya

#### `POST /bahan-baku`

- Tidak ada di backend. Frontend berhenti memanggilnya di `aab26f3` (`temuan.md` butir 1); entri ini dipertahankan sebagai jejak.

#### `POST /bahanbaku`

- Aturan: validateBahanBakuPayload (validators/bahanBakuValidator.js)
- Wajib dari klien: `namaBahan`
- Field lain yang dikenali: `satuan`, `stok`
- Tidak diperiksa validator tetapi dipakai service: `locationID` (lokasi tujuan injeksi stok awal; tanpa ini backend memakai outlet pertama tenant, atau lokasi apa pun bila tenant belum punya outlet, `temuan.md` butir 38), `stokMinimum` (batas minimum entri inventory yang dibuat)
- Nilai sah: `VALID_UNITS`: kg, gram, liter, ml, pcs, pak, unit
- Dibaca controller dari body: `-`
- Diisi server: `tenantID`
- Sejak `yoga` `968749a` (dari kode `2dd57aa`): `locationID` diperiksa format dan tenant-nya sebelum master disimpan (400); tanpa `locationID` dipakai Outlet tenant, dan gudang tidak pernah dipilih otomatis; tenant tanpa outlet ditolak 400 bila stok awal di atas 0 (butir 38 tertutup). Entri inventory dibuat setiap kali lokasi ada, berapa pun stok awalnya, dan entri itu menghalangi `DELETE /bahanbaku/:id` (409, `temuan.md` butir 143)

#### `POST /bebanoperasional`

- Aturan: `validateBebanPayload` (validators/bebanOperasionalValidator.js), dipanggil `bebanOperasionalService.create` setelah `checkPermission("create-beban-operasional")` di route. Ditambahkan 18 Oktober 2026 terhadap backend `ridho` `00de455`
- Field yang dibaca (`FIELD_BUAT`): `akunKasID`, `kategoriBebanID`, `tanggal`, `jumlah`, dan `keterangan`; field lain di body diabaikan, dan beban selalu dicatat AKTIF
- Wajib dari klien: `akunKasID` dan `kategoriBebanID` (string 24 heksadesimal), `jumlah` (number bilangan bulat minimal 1; teks dan pecahan ditolak 400), `tanggal` (teks tanggal yang sah, `YYYY-MM-DD` atau ISO), dan `keterangan` (tidak kosong setelah `trim`)
- Belum dibatasi backend: tanggal masa depan, panjang `keterangan`, dan pembatas laju tulis (`temuan.md` butir 137). Aturan tanggal lampau hanya untuk Owner (P23 backend) baru diterapkan di jurnal transfer
- Aturan service, dalam satu transaksi: kategori harus milik toko (400); saldo dipotong hanya bila akun aktif milik toko dan saldonya cukup, selain itu akun yang tidak ada di toko 400, akun nonaktif 409, dan saldo kurang 409 dengan saldo di pesan; dokumen beban dan baris mutasi `BEBAN` bertanggal beban ditulis bersama
- Galat isian berbentuk `{ status, message: "Data yang dikirim tidak valid.", errors }`
- Web mengirim hasil `payloadBuatBeban` (`features/beban-operasional/payload.ts`, `b2d84a6`): kelima field, dengan `jumlah` bilangan bulat minimal 1 yang tidak melebihi saldo akun terpilih, `keterangan` dipangkas dan paling panjang 500, dan `tanggal` `YYYY-MM-DD` hari lokal. Owner memilih tanggal (masa depan dinonaktifkan), dan peran lain mengirim hari ini (keputusan BO5a)
- Sejak `6d07b8d`: `tanggal` berupa waktu simpan ISO, kecuali tanggal lampau yang dipilih Owner (`YYYY-MM-DD`). Validator membaca `YYYY-MM-DD` sebagai 00.00 UTC, sehingga tanggal hari ini ditolak antara 00.00 dan 07.00 WIB (`temuan.md` butir 154)
- Respons 201 dengan `data` berbentuk item `GET /bebanoperasional` dan `message` "Beban Operasional berhasil dibuat"
- Diisi server: `tenantID`, `dicatatOleh`, `status`

#### `POST /diskon`

- Aturan: validateDiskonPayload (validators/diskonValidator.js) di route, setelah pembatas laju tulis dan `checkPermission("create-diskon")`. Dikoreksi 2 Oktober 2026 terhadap backend `yoga` `50eede7`
- Allowlist (`FIELD_DIKENAL`, 17 field): `namaDiskon`, `cakupan`, `tipe`, `nilai`, `bisaDigabung`, `status`, `produkIDs`, `tanggalMulai`, `tanggalBerakhir`, `hitungPerBarang`, `minimalBelanja`, `kuota`, `khususMember`, `kuotaPerPelanggan`, `jamMulai`, `jamSelesai`, dan `hariAktif`. Field lain ditolak 400 "Field tidak dikenal"
- Wajib dari klien: `namaDiskon` (paling banyak 100 karakter), `cakupan`, `tipe`, dan `nilai` (angka lebih dari 0; persen paling banyak 100)
- Aturan nilai lain: `bisaDigabung`, `hitungPerBarang`, dan `khususMember` boolean; `produkIDs` array ObjectId paling banyak 500 dan hanya untuk cakupan Item; `tanggalMulai` dan `tanggalBerakhir` teks ISO atau null, dengan berakhir sesudah mulai; `hitungPerBarang` hanya untuk Item bertipe nominal; `minimalBelanja` angka 0 atau lebih; `kuota` dan `kuotaPerPelanggan` bilangan bulat minimal 1 atau null; `jamMulai` dan `jamSelesai` dikirim berpasangan, `HH:mm` atau keduanya null, dan tidak boleh sama; `hariAktif` array 0 (Minggu) sampai 6 (Sabtu)
- Nilai sah: `VALID_TIPE`: persen, nominal; `VALID_STATUS`: Aktif, Non-Aktif; `VALID_CAKUPAN`: Global, Item
- Aturan service: nama kembar dalam tenant ditolak 409 tanpa membedakan huruf besar kecil; produk harus milik tenant (400); paling banyak 50 diskon aktif per tenant, dan pemeriksaan itu berjalan juga saat membuat diskon Non-Aktif (`temuan.md` butir 107). Sejak `nizar` `c29310c` diskon yang dibuat Non-Aktif tidak dihitung ke batas (butir 107 tertutup)
- Web mengirim hasil `payloadBuatDiskon` (`features/diskon/payload.ts`, `1e05df6` dan `54f2938`): enam field dasar, ditambah hanya aturan yang diisi; `khususMember` tidak dikirim (keputusan PD8a)
- Respons 201 dengan `data` berbentuk item `GET /diskon` dan `message` "Data diskon berhasil ditambahkan"
- Dibaca controller dari body: seluruh body, dengan `tenantID` dari sesi
- Diisi server: `tenantID`, `terpakai`

#### `POST /inventory`

- Aturan: `validateCreatePayload` (validators/inventoryValidator.js) di route sejak backend `fc159bd`: allowlist `bahanBakuID`, `barangInventoryID`, `locationID`, `stok`, dan `stokMinimum`; tepat satu di antara `bahanBakuID` dan `barangInventoryID`; `locationID` wajib ObjectId; `stok` dan `stokMinimum` bila dikirim wajib angka tidak negatif
- Item yang sudah terdaftar di lokasi yang sama ditolak: satu catatan stok per item per lokasi (`inventoryService` sekitar baris 24)
- Wajib dari klien: `locationID`, serta salah satu dari `bahanBakuID` atau `barangInventoryID`
- Field lain yang dikenali: `bahanBakuID`, `barangInventoryID`, `locationID`, `stok`, `stokMinimum`
- Dibaca controller dari body: `-`
- Diisi server: `tenantID`

#### `POST /inventory/:id/opname`

- Aturan: `validateOpnamePayload` (validators/inventoryValidator.js) di route sejak backend `fc159bd`: allowlist `fisikAktual` dan `catatan`; `fisikAktual` wajib angka tidak negatif; `catatan` bila dikirim wajib teks
- Dibaca service dari body: `fisikAktual` (stok menjadi nilai ini; wajib angka tidak negatif, string dan `null` ditolak 400, `inventoryService` baris 162 di backend `f27f093`) dan `catatan` (keterangan pencatatan, bawaan "Koreksi stok fisik")
- Wajib dari klien: `fisikAktual`
- Field lain yang dikenali: - (ditolak allowlist)
- Diisi server: -

#### `POST /jadwalshift`

- Aturan: tanpa validator di route. Service `createManual` mewajibkan `penggunaId` dan `tanggal`, serta minimal satu shift bila bukan libur (400), lalu menyusun satu entri per shift dan meneruskannya ke `generateBulk`, sehingga seluruh aturan `POST /jadwalshift/bulk` berlaku. Dikoreksi 29 September 2026; sebelumnya tercatat memakai field model
- Body yang dibaca service: `penggunaId`, `tanggal` (YYYY-MM-DD), `isLibur`, `shiftIds[]`, dan `catatan`. Ejaannya berbeda dari field model (`penggunaID`, `tanggalKerja`, `shiftID`)
- Wajib dari klien: `penggunaId`, `tanggal`, dan `shiftIds` yang tidak kosong bila `isLibur` false
- Upsert per `tenantID`, `penggunaID`, `tanggalKerja`, dan `shiftID`: membuat jadwal yang sama dua kali tidak ditolak, hanya diperbarui. Libur disimpan sebagai dokumen ber-`shiftID` null, sehingga tidak menimpa shift di hari yang sama (`temuan.md` butir 64). Sejak B164 satu hari berisi libur atau shift: libur menghapus jadwal kerja karyawan hari itu, jadwal kerja menghapus liburnya, dan respons memuat `digantikan`; libur yang membawa `shiftID` ditolak 400 (B166). Staf yang izin disetujui dijadikan libur dengan catatan otomatis, juga lewat buat manual (dibuktikan 31 Oktober 2026)
- Respons 201 dengan `data` berisi `message`, `berhasilDiproses`, `ditolak`, dan `detailDitolak`; sejak B147 seluruhnya ditolak dijawab 409 `Seluruh jadwal ditolak.` dengan `errors` berisi `detailDitolak`, yang dibentuk ulang web menjadi hasil biasa (`hasilDariPenolakanSeluruh`, `2319662`). Sebelumnya 201 juga saat seluruh jadwal ditolak (`temuan.md` butir 66)
- Diisi server: `tenantID`

#### `POST /jadwalshift/bulk`

- Aturan: `validateJadwalShiftPayload` (validators/jadwalShiftValidator.js), dipanggil dari `jadwalShiftService.generateBulk`, bukan dari route. Dikoreksi 29 September 2026
- Body: array (satu objek diterima sebagai array berisi satu), maksimal 2000 entri. Setiap entri: `penggunaID` dan `tanggalKerja` wajib, `isLibur` wajib boolean, `shiftID` wajib ObjectId bila bukan libur, dan `catatan` opsional
- Aturan service: setiap `penggunaID` harus milik tenant (400 bila tidak); shift diambil hanya yang Aktif, dan entri dengan shift tidak aktif dilewati tanpa masuk `detailDitolak` (`temuan.md` butir 62); cuti yang disetujui memaksa hari itu libur dengan catatan otomatis; entri yang bentrok jam dengan entri lain di batch yang sama masuk `detailDitolak`, dan bentrok dengan jadwal lama pengguna itu dari sehari sebelum sampai sehari sesudah juga diperiksa
- Ditulis lewat `bulkWrite` upsert per 500 entri, dengan filter yang sama dengan `POST /jadwalshift`; galat penulisan ditelan (`temuan.md` butir 63)
- Respons 200 dengan `data` berisi `message`, `berhasilDiproses`, `ditolak`, dan `detailDitolak`. `berhasilDiproses` hanya menghitung dokumen yang dibuat atau berubah (`temuan.md` butir 66)
- Web mengirim `penggunaID`, `tanggalKerja` (YYYY-MM-DD), `isLibur`, dan `shiftID` untuk hari kerja
- Diisi server: `tenantID`

#### `POST /jurnaltransfer`

- Aturan: validateJurnalTransferPayload (validators/jurnalTransferValidator.js) di route, setelah pembatas laju tulis dan `checkPermission("create-jurnal-transfer")`. Ditambahkan 4 Oktober 2026 terhadap backend `yoga` `50eede7`
- Allowlist (`FIELD_CREATE`): `kasSumberID`, `kasTujuanID`, `jumlah`, `keterangan`, dan `tanggal`. Field lain ditolak 400 "Field tidak dikenal"
- Wajib dari klien: `kasSumberID` dan `kasTujuanID` (ObjectId yang sah dan tidak boleh sama), `jumlah` (angka lebih dari 0), dan `keterangan` (tidak kosong, paling panjang 500 setelah `trim`)
- Field lain yang dikenali: `tanggal` (teks tanggal yang sah, tidak boleh lebih dari 60 detik di masa depan); tanpa itu waktu server
- Validator tidak menuntut `jumlah` bilangan bulat, sedangkan model menuntut minimal 1: 1,5 diterima dan tersimpan, dan 0,5 ditolak 400 "Data yang dikirim tidak valid." tanpa menyebut field (`temuan.md` butir 126, terbukti lewat permintaan nyata). Tertutup di `nizar` `c29310c`: `jumlah` wajib bilangan bulat minimal 1
- Aturan service (`jurnalTransferService.create`), dalam satu transaksi: kas sumber harus aktif dan saldonya cukup, selain itu 400 dengan pesan yang menyebut sebabnya (saldo tidak cukup memuat angka saldo); kas tujuan harus aktif milik tenant (400). Saldo sumber dikurangi dan saldo tujuan ditambah, nama kedua akun disalin ke transfer, dan dua baris mutasi ditulis (`TRANSFER_KELUAR` dan `TRANSFER_MASUK`) dengan `referensi` bertipe `JurnalTransfer`. Penolakan aturan dijawab 400, bukan 409 (butir 128). Sejak `nizar` `c29310c` akun nonaktif dan saldo kurang dijawab 409, akun yang tidak ada di toko 400, kas tujuan yang tidak ada dibedakan dari yang nonaktif, dan saldo di pesan diformat ribuan (dari diff)
- Galat validator dibalas `{ errors }` tanpa `message` dari route (butir 128). Sejak `nizar` `c29310c` berbentuk `{ status, message, errors }` (permintaan nyata 7 Oktober 2026)
- Tulisan dibatasi 30 permintaan per menit per pengguna (429), dengan kunci `jurnal-transfer:<pengguna>` yang terpisah dari `/akunkas`; pembatas dilewati hanya bila backend berjalan dengan `NODE_ENV=test`
- Web mengirim hasil `payloadBuatTransfer` (`features/jurnal-transfer/payload.ts`, `e53c016`): tepat empat field tanpa `tanggal` (keputusan DN3a), dengan jumlah bilangan bulat minimal 1 dari `skemaPindahDana`
- Respons 201 dengan `data` berbentuk item `GET /jurnaltransfer` dan `message` "Transfer saldo berhasil dicatat"
- Diisi server: `tenantID`, `dicatatOleh`, `namaKasSumber`, `namaKasTujuan`, `status`

#### `POST /kategori`

- Aturan: tanpa validator, dibatasi skema `models/kategoriModel.js`
- Wajib dari klien: -
- Field lain yang dikenali: `namaKategori`, `kodeKategori`, `keterangan`
- Duplikat nama atau kode: 400 `{ errors: ["tenantID sudah digunakan di tenant ini"] }` tanpa `message`; field yang bentrok tidak disebut (`temuan.md` butir 14)
- Dibaca controller dari body: `-`
- Diisi server: `tenantID`

#### `POST /kategoribeban`

- Aturan: `validateKategoriPayload` (validators/kategoriBebanValidator.js), dipanggil `kategoriBebanService.create` setelah `checkPermission("create-kategori-beban")`
- Wajib dari klien: `namaKategori` (tidak kosong, paling panjang 50 karakter sesudah trim sejak backend `3c4d500`, B393; lebih panjang ditolak 400 "namaKategori maksimal 50 karakter" dengan `message` "Data yang dikirim tidak valid.")
- Nama kembar di toko yang sama dijawab 400 "Nama kategori sudah ada di tenant ini.", bukan 409 (`temuan.md` butir 148, permintaan nyata 18 Oktober 2026)
- Web mengirim `{ namaKategori }` yang dipangkas dan paling panjang 50 (`skemaKategoriBeban`, `8cee9b6`, PW53; sebelumnya 100 sejak `b2d84a6`)
- Respons 201 dengan `data` berupa dokumen tanpa mapper (`_id`, `tenantID`) dan `message` "Kategori beban berhasil dibuat"
- Diisi server: `tenantID`

#### `POST /location`

- Aturan: validateLocationPayload (validators/locationValidator.js) di route, setelah `tenantID` disuntik dari sesi. Dikoreksi 29 September 2026 terhadap backend `00b9957`; sebelumnya allowlist update tercatat sebagai allowlist buat, dan hanya `alamat` yang tercatat wajib
- Allowlist buat (`DIIZINKAN_BUAT`): `tenantID`, `nama`, `alamat`, `tipe`, `latitude`, `longitude`, `radiusAbsen`. Field lain ditolak "Field tidak dikenal", sedangkan `_id`, `koordinat`, `createdAt`, `updatedAt`, dan `__v` ditolak sebagai field yang diisi server
- Wajib dari klien: `nama` dan `alamat` (teks yang tidak kosong setelah `trim`), `tipe`, `latitude`, dan `longitude`
- Koordinat wajib angka sungguhan (bertipe number dan terhingga; teks angka dan `null` ditolak), dengan latitude -90 sampai 90 dan longitude -180 sampai 180. `radiusAbsen` opsional; bila dikirim wajib angka 10 sampai 50, dan bawaan model 50
- Nilai sah: `VALID_TIPE`: Gudang, Outlet
- Aturan service: satu tenant hanya boleh punya satu lokasi bertipe Outlet (`locationService.create` baris 39 sampai 49, dan indeks unik parsial yang bentroknya dijawab 409 di baris 68); Gudang boleh lebih dari satu. Koordinat disimpan sebagai GeoJSON `koordinat` berurutan longitude, latitude
- Galat validator dijawab 400 lewat errorHandler pusat dengan `message` "Payload lokasi tidak valid." dan `errors`
- Web mengirim hasil `payloadBuatLokasi` (`features/inventaris/schema-lokasi.ts`) dari setup gudang
- Dibaca controller dari body: seluruh body, dengan `tenantID` ditimpa dari sesi
- Diisi server: `tenantID`

#### `POST /membership`

- Aturan: validateMembershipPayload (validators/membershipValidator.js) mode buat, lewat `validateData(false)` di route. Ditambahkan 20 November 2026 terhadap backend `2790fc7` (KT1a)
- Allowlist: `tenantID`, `pelangganID`, `paketMembershipID`, `penjualanID`, dan `tanggalMulai`; `tanggalKadaluarsa` dan `status` diatur server dan ditolak bila dikirim
- Wajib dari klien: `pelangganID`, `paketMembershipID`, dan `penjualanID` (id sah); `tenantID` diisi route dari sesi sebelum validasi; `tanggalMulai` opsional dan harus tanggal sah
- Web mengirim `BuatMembershipPayload` (`types/membership.ts`): `tanggalMulai` YYYY-MM-DD hari WIB, kosong berarti hari ini (`modul/pelanggan-diskon.md` MB1a)
- Diisi server: `tenantID`, `tanggalKadaluarsa`, dan `status`

#### `POST /metodepembayaran`

- Aturan: validateMetodePembayaranPayload (validators/metodePembayaranValidator.js). Dikoreksi 30 September 2026 terhadap backend `465b438`: allowlist `FIELD_DIIZINKAN` berisi `namaPembayaran`, `akunKasID`, `kategori`, dan `isActive`; field lain ditolak 400, dan `tenantID` ditolak sebagai field terlarang (`FIELD_DILARANG`)
- Wajib dari klien: `namaPembayaran`, `akunKasID` (ObjectId yang sah), dan `kategori` (tunai atau non-tunai; tanpa itu 400 "Kategori tidak valid", permintaan nyata 7 Oktober 2026 terhadap cabang uji `54f787b`)
- Field lain yang dikenali: `isActive`
- Aturan service: akun kas tujuan harus aktif, selain itu 400 (`_tulisDenganAkunKas`); satu akun kas boleh dipakai banyak metode; nama kembar dalam tenant ditolak 409 (indeks unik `{ tenantID, namaPembayaran }` tanpa membedakan huruf besar kecil); paling banyak 10 metode aktif per tenant, dan metode ke-11 ditolak 409 (`BATAS_METODE_AKTIF`)
- Web mengirim tepat keempat field allowlist lewat `payloadBuatMetode` (`features/metode-pembayaran/payload.ts`) sejak `3359497`. Halaman lama selalu ikut mengirim `isAutomated` dan `xenditChannelCode`, sehingga seluruh permintaan buatnya ditolak 400 (`temuan.md` butir 84)
- Batas 10 metode aktif ikut diperiksa saat membuat metode nonaktif (`temuan.md` butir 85), dan nama kembar diperiksa sebelum nama dipangkas (butir 86). Keduanya tertutup di `nizar` `c29310c`: metode yang dibuat nonaktif tidak dihitung, dan nama dipangkas sebelum diperiksa
- Dibaca controller dari body: `-`
- Diisi server: -

#### `POST /pajak`

- Aturan: validatePajakPayload (validators/pajakValidator.js) di route. Dikoreksi 1 Oktober 2026 terhadap backend `465b438`
- Wajib dari klien: `namaPajak` (tidak kosong setelah `trim`), `tarifPajak` (angka 0 sampai 100), `modelPerhitungan` (1, 2, atau 3), `prioritas` (1 atau 2), dan `tipePajak` (boolean: true per produk, false per transaksi)
- Field lain yang dikenali: `statusPajak`, tanpa aturan validator. Dikoreksi 1 Desember 2026 terhadap backend `ridho` `d4b8967` (PW33): allowlist `FIELD_UBAH` (`namaPajak`, `tarifPajak`, `tipePajak`, `modelPerhitungan`, `prioritas`, `statusPajak`), field lain ditolak 400 `Field tidak dikenal: ...` (B294), dan `VALID_TIPE` sudah dibuang (`temuan.md` butir 96)
- Aturan service: membuat pajak per transaksi yang aktif menonaktifkan seluruh pajak per transaksi lain lewat `updateMany` sebelum dokumen dibuat dan tanpa transaksi, sehingga penonaktifan tetap terjadi walau pembuatan gagal (butir 90). Nama kembar dalam tenant ditolak indeks unik `{ tenantID, namaPajak }`
- Web mengirim keenam field lewat `payloadBuatPajak` (`features/pajak/payload.ts`, `e0aaeca`): nama dipangkas, serta tarif dan prioritas sebagai angka
- Dibaca controller dari body: seluruh body, dengan `tenantID` ditimpa dari sesi
- Diisi server: `tenantID`

#### `POST /paketmembership`

- Aturan: validatePaketMembershipPayload (validators/paketMembershipValidator.js) mode buat. Ditambahkan 20 November 2026 terhadap backend `2790fc7` (KT1a)
- Allowlist: `namaPaket`, `harga`, `durasiHari`, `deskripsi`, dan `status` (`Aktif` atau `Non-Aktif`); `tenantID` dari klien ditolak (P6)
- Wajib dari klien: `namaPaket`, `harga` (angka, tidak negatif), dan `durasiHari`; `deskripsi` teks atau null
- Web mengirim hasil `payloadBuatPaket` (`features/membership/schema.ts`)
- Diisi server: `tenantID`

#### `POST /pelanggan`

- Aturan: validatePelangganPayload (validators/pelangganValidator.js) di route, setelah `checkPermission("create-pelanggan")`. Dikoreksi 2 Oktober 2026 terhadap backend `yoga` `50eede7`
- Wajib dari klien: `namaPelanggan`, `tipePelanggan`
- Field lain yang dikenali: `nomorHp`, `email`, `alamat`. Ketiganya dibuang validator dari body bila berupa teks kosong atau null; `email` yang diisi diperiksa bentuknya. Tidak ada allowlist
- Nilai sah: `VALID_TYPES`: umum, member, korporat
- Aturan service: nama, nomor HP, dan email unik per tenant di antara pelanggan yang belum dihapus (indeks unik parsial); duplikat dijawab 400 dengan pesan yang menyebut field dan nilainya, bukan 409 (`temuan.md` butir 106)
- Sejak `nizar` `8dc6211` (dikoreksi 8 Oktober 2026): allowlist `namaPelanggan`, `tipePelanggan`, `nomorHp`, `email`, dan `alamat`; field lain ditolak 400 "Field tidak dikenal", dan `poinLoyalitas` serta `isDeleted` ditolak sebagai field yang diatur server. Nama paling panjang 100 karakter; nomor HP hanya angka, spasi, +, dan -, paling panjang 20; email paling panjang 100 dan disimpan huruf kecil; alamat paling panjang 255. Nama boleh kembar, sedangkan nomor HP dan email kembar dijawab 409 dengan pesan yang menyebut nilainya (nomor HP terbukti lewat permintaan nyata dan e2e `5b92d14`; email dari kode). Galat validator berbentuk `{ status, message, errors }`. Di basis data yang sudah berjalan indeks lama masih berlaku, sehingga nama kembar tetap ditolak 409 (`temuan.md` butir 142)
- Web mengirim hasil `payloadBuatPelanggan` (`features/pelanggan/payload.ts`, `d9365d3`): nama dan tipe, serta isian opsional yang diisi saja
- Respons 201 dengan `data` berbentuk item `GET /pelanggan` dan `message` "Pelanggan berhasil ditambahkan"
- Dibaca controller dari body: seluruh body, dengan `tenantID` ditimpa dari sesi
- Diisi server: `tenantID`

#### `POST /pembayaran`

- Aturan: validatePembayaranPayload (validators/pembayaranValidator.js)
- Wajib dari klien: `penjualanID`, `metodePembayaranID`, dan `jumlahBayar` (angka lebih dari 0); `tanggalBayar` wajib bila status akhirnya PAID dan tidak boleh mendahului tanggal transaksi penjualan (`pembayaranService`, dikoreksi 26 September 2026)
- Field lain yang dikenali: `tanggalBayar`, `catatan`, dan `uangDiterima` (opsional; bila dikirim wajib angka, hanya untuk metode berkategori `tunai`, dan tidak boleh kurang dari `jumlahBayar`, keduanya ditolak 400 di service; dicocokkan dari kode `d4b8967`, 1 Desember 2026). Web mengirimnya sejak PW38 hanya untuk metode tunai dan bila diisi (`modul/penjualan.md`, UT1a); kas bertambah sebesar `jumlahBayar`, bukan `uangDiterima`. Sejak backend `465b438`, field yang diatur server (`FIELD_SERVER`), antara lain `akunKasID`, ditolak 400 "Field diatur server dan tidak boleh dikirim": akun kas tujuan diambil dari metode pembayaran, dan `kembalian` dihitung server. Web tidak mengirim `status` (keputusan K2a); cabang gateway `metode.isAutomated` masih ada di service tetapi tidak pernah berjalan (`temuan.md` butir 45 dan 78) Sejak backend `14f1d5e` `dicatatOleh` ikut `FIELD_SERVER` dan ditolak bila dikirim (dicatat 20 November 2026, KT1a)
- Web menolak membayar penjualan DRAFT dan VOID sejak `b85c2bd`: pembayaran baru dibuka setelah finalisasi, untuk penjualan UNPAID atau PARTIAL
- Nilai sah: `VALID_STATUS`: PAID, PENDING, EXPIRED, FAILED, VOID
- Aturan service: penjualan VOID, penjualan yang sudah lunas, dan `jumlahBayar` di atas `sisaTagihan` ditolak 400 (belum diperiksa ulang terhadap backend `465b438`); `sisaTagihan` dikurangi secara atomik sebelum dokumen dibuat. Tanpa idempotensi (`temuan.md` butir 44). Galat validator dibalas mentah `{ errors }` dari route (butir 42)
- Dibaca controller dari body: `-`
- Diisi server: `tenantID` dan `dicatatOleh` (pengguna sesi)
- Header: `x-idempotency-key` (opsional, paling panjang 100 karakter; lebih dari itu 400) sejak `nizar` `3c9c19f`. Kunci disimpan di dokumen pembayaran, unik per toko; kiriman ulang berkunci sama dijawab 201 dengan pembayaran pertama tanpa menambah saldo lagi (dari kode `2dd57aa`, `temuan.md` butir 44). Web mengirim satu kunci per pengisian form sejak `26093b0` (keputusan RH1a), terbukti lewat e2e: percobaan ulang setelah gagal memakai kunci yang sama

#### `POST /pembelianstok`

- Aturan: `validators/pembelianStokValidator.js` dan `pembelianStokService.create`, setelah `checkPermission("create-pembelian-stok")` di route; dicocokkan dari kode `ridho` `b5b367a` pada 25 Oktober 2026
- Wajib dari klien: `akunKasID`, `supplier`, `keterangan`, dan `items` (minimal satu) berisi `bahanBakuID`, `jumlah`, dan `hargaBeli`
- Opsional: `locationID` (tanpa itu dipakai Outlet tenant), `nomorFaktur` (kosong diisi server `INV/YYYYMMDD/HHmmssSSS` dari jam lokal server, `temuan.md` butir 155), dan `tanggal` (tanpa itu waktu sekarang)
- Aturan service, dalam satu transaksi: stok setiap bahan bertambah di lokasi penerima dan jurnal stok Masuk ditulis (P17). Saldo akun kas belum dipotong, dan buku mutasi kas tidak ditulis
- Validator menolak `jumlah` 0 atau kurang, sedangkan skema menuntut minimal 1; `keterangan` wajib menurut skema tetapi tidak diperiksa validator (`temuan.md` butir 160)
- Web mengirim hasil `payloadBuatPembelian` (`features/pembelian-stok/payload.ts`, `09c931e`): `jumlah` desimal minimal 1 (koma atau titik), `hargaBeli` bilangan bulat minimal 0, bahan tidak ganda antarbaris, `nomorFaktur` hanya bila diisi, `tanggal` hanya bila Owner memilih tanggal selain hari ini, dan `locationID` selalu lokasi ruang
- Respons berisi `data` dokumen tanpa populate (relasinya berupa id)
- Diisi server: `tenantID`, `dicatatOleh`, `subtotal`, `totalBiaya`, dan `stokDitambahkan`

#### `POST /pengajuanstok`

- Aturan: tanpa validator, dibatasi skema `models/pengajuanStokModel.js`
- Arah: `dariLocationID` adalah gudang asal barang dan `keLocationID` outlet peminta. Tipe keduanya tidak diperiksa backend (`temuan.md` butir 23 dan 24). Jumlah item dikonversi ke satuan dasar bahan baku. Web mengunci `keLocationID` ke outlet tenant bagi pengguna tanpa izin lintas outlet; backend tidak membatasi outlet peminta (`temuan.md` butir 39)
- Wajib dari klien: -
- Field lain yang dikenali: `nomorPengajuan`, `jenisPengajuan`, `dariLocationID`, `keLocationID`, `disetujuiOleh`, `ditolakOleh`, `transferStokID`, `items`, `status`, `catatan`, `catatanPenolakan`, `tanggalKebutuhan`, `tanggalApprove`, `tanggalReject`
- Dibaca controller dari body: `-`
- Diisi server: `dimintaOleh`, `tenantID`
- Sejak `yoga` `816c2a6` (dari skema `2dd57aa`): pengajuan wajib memuat minimal satu barang, dan `jumlah` setiap barang harus di atas 0; selain itu 400

#### `POST /pengguna/pin-login`

- Aturan: validatePenggunaLogin (validators/penggunaValidator.js) di route, setelah `authAkun` dan pembatas login. Dikoreksi 2 Oktober 2026 terhadap backend `yoga` `50eede7`; sebelumnya `installationId` tercatat wajib, dan `nama` serta `pin` tercatat opsional
- Wajib dari klien: `nama`, `pin`, dan `loginType`; `installationId` hanya wajib untuk `loginType` app
- Respons sukses membawa `accessToken` di tingkat atas; login aplikasi dapat dijawab 200 dengan `success: false` dan `code` `DEVICE_PENDING_APPROVAL` (perangkat menunggu persetujuan)
- Web mengirim `nama`, `pin`, dan `loginType` web lewat `authApi.loginPengguna` (`features/auth/api.ts`, `1c13ee6`) dengan token akun, dan membaca token lewat `hasilLoginPengguna`
- Nilai sah: `validLoginTypes`: web, app
- Dibaca controller dari body: `nama`, `pin`, `loginType`, `installationId`, `deviceName`, `appVersion`, `osVersion`
- Diisi server: -

#### `POST /pengguna/pin-logout`

- Aturan: tanpa validator, dibatasi skema `models/penggunaModel.js`
- Wajib dari klien: -
- Field lain yang dikenali: `nama`, `pin`, `roleID`, `status`, `nomorHp`, `fotoKaryawan`, `aksesType`, `tokenVersion`, `appTokenVersion`
- Dibaca controller dari body: `installationId`
- Diisi server: -

#### `POST /pengguna/pin-refresh`

- Aturan: validatePenggunaSesi (validators/penggunaValidator.js), lewat `validateSesiRequest` di route sebelum `router.use(authPengguna)`; body opsional, `refreshToken` dan `installationId` bila dikirim harus teks. Ditambahkan 20 November 2026 terhadap backend `2790fc7` (KT1a)
- Web memanggilnya lewat `fetch` langsung dengan body kosong; refresh token dari cookie (`lib/apiClient.ts`, `components/providers/session-provider.tsx`). Cookie lama diterima 30 detik sejak backend `3570bd4` (B345)
- Diisi server: -

#### `POST /pengguna/register-owner`

- Aturan: validateRegisterOwnerPayload (validators/penggunaValidator.js), lewat `validateRegisterOwnerRequest` dengan token akun. Ditambahkan 20 November 2026 terhadap backend `2790fc7` (KT1a)
- Wajib dari klien: `nama` (minimal 3 karakter) dan `pin`; `nama`, `pin`, dan `installationId` bila dikirim harus teks. Controller juga membaca `aksesType`, `installationId`, `deviceName`, `appVersion`, dan `osVersion` (milik aplikasi)
- Web mengirim `{ nama, pin }` lewat `apiMentah` (`features/setup/api.ts`)
- Diisi server: role Owner dan `tenantID` dari token akun

#### `POST /pengguna/register-pengguna`

- Aturan: validatePenggunaPayload (validators/penggunaValidator.js)
- Wajib dari klien: `nama`, `pin`, `roleID`, `aksesType`
- Field lain yang dikenali: `pinBaru`, `nomorHp`, `status`
- Nilai sah: `validTypes`: web, app
- Dibaca controller dari body: `nama`, `pin`, `roleID`, `aksesType`, `nomorHp`, `status`
- Diisi server: -
- `locationID` (lokasi kerja, P46): null berarti tanpa batasan, selain itu harus ObjectId; diisi lewat dialog pengguna (`modul/jadwal-shift.md` LK1a) (dicatat 20 November 2026 dari validator backend `2790fc7`, KT1a)

#### `POST /pengguna/reset-pin-owner`

- Aturan: validateResetPinOwnerPayload (validators/penggunaValidator.js), lewat `validateResetPinOwnerRequest` dengan token akun dan `resetPinOwnerLimiter`. Ditambahkan 20 November 2026 terhadap backend `2790fc7` (KT1a)
- Wajib dari klien: `password` akun, `pinBaru` (tepat 6 digit angka), dan `otp` dari email akun (AR23)
- Web mengirim `{ password, pinBaru, otp }` (`features/auth/api.ts`; `modul/setup-akun.md` OA1a)
- Diisi server: -

#### `POST /pengguna/reset-pin-owner/otp`

- Aturan: tanpa validator; token akun dan `resetPinOwnerLimiter`. Ditambahkan 20 November 2026 terhadap backend `2790fc7` (KT1a)
- Web mengirim body kosong (`features/auth/api.ts`)
- Diisi server: tujuan email dari akun

#### `POST /penjualan`

- Aturan: `validatePenjualanPayload` (validators/penjualanValidator.js), dipasang di route setelah `tenantID` disuntik dari sesi; controller lalu menyaring body dengan allowlist 13 field (`_sanitizePayload`, dikoreksi 30 September 2026 terhadap backend `465b438`). Analisis statis sempat mencatat `validateIdOrArray`, fungsi pembantu di berkas yang sama (dikoreksi 26 September 2026)
- Wajib dari klien: `pelangganID`, `jenisTransaksi`, `tanggalTransaksi` (tidak boleh di masa depan), `jenisPenjualan`, `itemPenjualan` (minimal satu, dengan `produkID` sah dan `jumlah` minimal 1)
- Field lain yang dikenali (allowlist controller): `jatuhTempo`, `diskonGlobal`, `pajakTransaksiIDs`, `keterangan`, `locationID`, `simpanDraft`, `statusPenjualan`, `finalize`; diskon per item lewat `itemPenjualan[].diskonItem`
- Sejak `nizar` `38f523a` (B89 Nizar, `ridho` `7d28135`): tanpa `locationID`, penjualan disimpan dengan Outlet toko, atau lokasi lain bila toko belum punya Outlet, termasuk DRAFT dan penjualan booking; penjualan lama diisi lewat `npm run db:lokasi-penjualan` (996 penjualan development, 16 Oktober 2026)
- Sejak backend `465b438`, `penggunaID` tidak lagi wajib dan kasir diambil dari token (`temuan.md` butir 41). Harga dan diskon tidak dapat diatur kasir: `jumlahDiskon` per item dan `jumlahDiskonTransaksi` ditolak validator ("gunakan diskonItem" dan "gunakan diskonGlobal"), sedangkan nama lama `diskonGlobalIDs` dibuang allowlist tanpa galat, sehingga diskon global hilang diam-diam. Web mengirim `diskonGlobal` dan `diskonItem` sejak `b85c2bd`, dibuktikan lewat e2e
- Header: `x-idempotency-key` (opsional). Kunci yang sama dalam 24 jam per tenant mengembalikan hasil pertama, dan dijawab 409 selama permintaan pertama masih diproses
- Nilai status penjualan: DRAFT, UNPAID, PARTIAL, PAID, dan VOID sejak backend `465b438`; FINAL dihapus, dan UNPAID, PARTIAL, serta PAID dihitung dari pembayaran; `VALID_JENIS_TRANSAKSI`: POS, INVOICE; `VALID_JENIS_PENJUALAN`: dine-in, takeaway, booking
- Dibaca controller dari body: `-`
- Diisi server: `tenantID`

#### `POST /polaroster`

- Aturan: validatePolaRosterPayload (validators/polaRosterValidator.js)
- Wajib dari klien: `namaPola`, `siklusHari`, `detailSiklus`, dan sejak B168 `locationID`
- Field lain yang dikenali: `keterangan`, disimpan model tanpa aturan validator; sejak B174 field asing dan `tenantID` ditolak 400, termasuk di item `detailSiklus`
- Aturan validator: `siklusHari` angka minimal 1; `detailSiklus` array yang panjangnya sama dengan `siklusHari`, dengan `hariKe` unik dari 1 sampai `siklusHari`; hari kerja wajib `shiftID` ObjectId yang sah, dan hari libur boleh tanpa `shiftID`. Controller menolak `detailSiklus` lebih dari 365 hari; web membatasi 31 (keputusan PL4a). Service menolak 400 bila ada shift yang tidak ditemukan atau sudah nonaktif. Nama ganda dalam tenant (indeks `{ tenantID, namaPola }`) dijawab 4xx tanpa pesan galat MongoDB (spec `dcc22e0`). Dikoreksi 29 September 2026
- Web mengirim hasil `payloadPolaRoster` (`features/pola-roster/payload.ts`): nama dipangkas, `shiftID` hanya untuk hari kerja, dan `locationID` lokasi ruang dari `useLokasiRuang` begitu termuat (`8b5ad0f`, `7f6d623`)
- Respons 201 dengan `data` berbentuk item `GET /polaroster`
- Dibaca controller dari body: `-`
- Diisi server: `tenantID`

#### `POST /produk`

- Aturan: validateProdukPayload (validators/produkValidator.js)
- Wajib dari klien: `namaProduk`, `hargaJual`, `hargaDasar`, `kategoriID`
- Field lain yang dikenali: `resep`, `isUnlimitedStok`
- Tidak diperiksa validator tetapi dipakai service: `stok`, `gambarProduk`, `keterangan` (payload diteruskan utuh ke `Produk.create`)
- `locationID` opsional sejak backend `yoga` `5eb72e5`: validator menerimanya sebagai 24 heksadesimal, dan service memakainya untuk menghitung stok produk beresep dari inventory lokasi itu (harus milik tenant, 400 bila tidak), lalu membuangnya dari dokumen; tanpa itu dipakai outlet tenant, lalu lokasi apa pun. Bahan resep yang belum terdaftar di lokasi itu membuat stok 0. Web mengirim lokasi aktif untuk produk beresep (`susunPayloadProduk`, `a4304ce`)
- Nilai sah satuan resep: gram, ml, pcs, kg, liter (lebih sempit dari satuan bahan baku) sampai backend `fc29433`. Sejak `yoga` `05c1149` juga pak dan unit, dan satuan setiap baris resep harus termasuk `availableUnits` bahannya; selain itu 400 dengan pesan yang menyebut pilihan yang sah, dan bahan yang tidak ada di tenant juga 400. Resep bersatuan pak terbukti diterima lewat e2e (`f64b518`)
- `kategoriID` hanya diperiksa formatnya, bukan keberadaannya (`temuan.md` butir 13)
- Dibaca controller dari body: `-`
- Diisi server: `tenantID`
- `stokMinimum` (Y4, P51) opsional, angka 0 atau lebih, diperiksa juga saat ubah (B237) (dicatat 20 November 2026 dari validator backend `2790fc7`, KT1a)

#### `POST /produkpajak`

- Aturan: validateProdukPajakPayload (validators/produkPajakValidator.js) di route dan controller: tepat satu di antara `produkID` dan `assetID` berupa ObjectId yang sah, dan `pajakID` wajib ObjectId. Dikoreksi 1 Oktober 2026 terhadap backend `465b438`
- Wajib dari klien: `pajakID`, serta salah satu dari `produkID` atau `assetID`
- Aturan service (`produkPajakService.assignPajak`): relasi di-upsert per `{ produkID, tenantID }`, sehingga memasang pajak lain menggantikan relasi lama, termasuk relasi ke pajak nonaktif yang tidak terlihat di `GET` (butir 93); nama pajak disalin ke relasi. Pajak dicari tanpa `tenantID`, tipe dan statusnya tidak diperiksa, dan setiap galat dijawab 500 "Gagal mengatur pajak produk." (butir 80). Relasi tidak memperbarui `pajakList` produk (butir 88)
- Web mengirim `{ produkID, pajakID }` untuk pajak per produk yang aktif saja (keputusan PO6a, `e0aaeca`), dan tidak pernah mengirim `assetID`: aset tidak punya pajak khusus (PO19a, 26 November 2026); penghapusan jalur `assetID` dilaporkan ke backend (`temuan.md` butir 195)
- Respons 201 dengan `data` dokumen relasi
- Dibaca controller dari body: seluruh body, dengan `tenantID` dari sesi
- Diisi server: `tenantID`
- Sejak `yoga` `88be128` dan `3bfd84e` (dikoreksi 11 Oktober 2026 dari kode `2dd57aa`): pajak dicari dengan `tenantID` (404 bila tidak ada), pajak per transaksi dan pajak nonaktif ditolak 400, produk atau aset harus milik tenant (404), relasi aset dicari menurut `assetID`, dan galat tidak lagi dibungkus 500 (butir 80 tertutup)

#### `POST /role`

- Aturan: validateRolePayload (validators/roleValidator.js)
- Wajib dari klien: `namaRole`, `permissions`
- Field lain yang dikenali: `deskripsi`
- Allowlist field: `tenantID`, `namaRole`, `deskripsi`, `permissions`, `level`
- Dibaca controller dari body: `-`
- Diisi server: -

#### `POST /sesibooking`

- Aturan: `validateSesiBookingPayload` (validators/sesiBookingValidator.js) di route. Analisis statis sempat mencatat `validateWaktuRange`, fungsi pembantu di berkas yang sama (dikoreksi 27 September 2026)
- Wajib dari klien: `dataPelanggan`, lalu salah satu dari dua jalur yang saling meniadakan: jalur tunggal (`dataAset`, `waktuMulai`, `waktuSelesai`) atau jalur batch (`items` tidak kosong, setiap item dengan `dataAset`, `waktuMulai`, dan `waktuSelesai`). Controller memanggil `createBatch` untuk jalur batch dan `create` untuk jalur tunggal
- Aturan service: kedua jalur membuat penjualan `booking` berstatus UNPAID sejak backend `465b438`, dengan `sisaTagihan` sama dengan `totalTagihan`; penjualan tanpa pembayaran dapat di-void beserta booking-nya (`temuan.md` butir 56); `simpanDraft` tidak dibaca. Bentrok hanya dihitung terhadap booking Aktif yang sudah dibayar, sehingga jadwal baru terkunci setelah pembayaran pertama, dan bentrok ditolak 409 (`checkConflict`). Tarif dipilih otomatis lewat `findBestTarif` menurut tipe aset, hari, dan jam, lalu prioritas, tanpa memeriksa `isActive`
- Field lain yang dikenali: `dataTarif`, `diskonItem`, `diskonGlobal`, `status`, `simpanDraft`, `noReferensi`, `dataPenjualan`
- Nilai sah: `VALID_STATUS`: Aktif, Selesai, VOID (sebelumnya Batal; validator baris 3 dan model baris 53 di backend `465b438`). Tidak Datang tidak disimpan, melainkan dihitung saat dibaca. Sejak `nizar` `60575b5` Tidak Datang, check-in, dan batas terlambat dibuang: booking yang sudah dibayar menempati jadwal sampai `waktuSelesai`
- Dibaca controller dari body: `-`
- Diisi server: `tenantID`, `dataPengguna`

#### `POST /sesikasir/:id/tutup`

- Aturan: validateHitunganKasir (validators/sesiKasirValidator.js). Ditambahkan 20 November 2026 terhadap backend `2790fc7` (KT1a)
- Wajib dari klien: `nominal`; field lain `catatan`, wajib bila hitungan selisih (400)
- Web mengirim `{ nominal, catatan? }` (`features/sesi-kasir/api.ts`); hitung buta, respons tanpa angka
- Diisi server: penutup dan asal penutupan web (MK6b)

#### `POST /sesikasir/perangkat`

- Aturan: validatePerangkatKasir (validators/sesiKasirValidator.js). Ditambahkan 20 November 2026 terhadap backend `2790fc7` (KT1a)
- Wajib dari klien: `installationId`, `akunKasID`, dan `namaPerangkat`
- Web mengirim ketiganya (`features/sesi-kasir/api.ts`); upsert per `installationId`, 404 perangkat bukan milik toko, 409 selama sesi terbuka
- Diisi server: `tenantID`

#### `POST /shift`

- Aturan: validateShiftPayload (validators/shiftValidator.js)
- Wajib dari klien: `namaShift`, `jamMasuk`, `jamPulang`, dan sejak B168 `locationID` (web mengirim lokasi ruang dari `useLokasiRuang` begitu termuat, `8b5ad0f`, `7f6d623`)
- Field lain yang dikenali: `isLintasHari`, `toleransiTerlambat`, `status`; sejak B174 field asing dan `tenantID` ditolak 400
- Jam divalidasi dengan pola yang titik duanya opsional, sehingga "0800" diterima (`temuan.md` butir 68; wajib `HH:mm` sejak B144); `isLintasHari` tidak dicocokkan dengan jam (butir 69; ditentukan jam sejak B145), dan jam masuk yang sama dengan jam pulang hanya sah bila lintas hari. Nama ganda dalam tenant (indeks `{ tenantID, namaShift }`) dijawab 4xx tanpa pesan galat MongoDB; spec `f99b7cf` menerima 400 maupun 409. Controller meneruskan `...req.body` ke `Shift.create`, dan field di luar skema dibuang Mongoose, termasuk `workspace` yang dahulu dikirim web. Web mengirim keenam field dari `payloadShift` (`features/shift/payload.ts`). Dikoreksi 29 September 2026
- Respons 201 dengan `data` berbentuk item `GET /shift`
- Dibaca controller dari body: `-`
- Diisi server: `tenantID`

#### `POST /stockopname`

- Aturan: `validateCreateOpname` (validators/stockOpnameValidator.js), dipanggil dari `stockOpnameService` baris 100, bukan dari route: `locationID` wajib ObjectId yang valid dan `catatan` bila dikirim harus teks; `tenantID` dan `picID` juga diperiksa, keduanya diisi server
- Dibaca service: `locationID` dan `catatan`; item diambil otomatis dari seluruh inventory di lokasi itu
- Opname aktif (DRAFT atau SUBMITTED) di lokasi yang sama ditolak 409 dengan pesan yang menyebut nomor dan statusnya
- Wajib dari klien: -
- Field lain yang dikenali: `nomorOpname`, `locationID`, `tanggal`, `reviewerID`, `status`, `items`, `catatan`, `catatanReview`, `stockAdjustmentID`
- Dibaca controller dari body: `-`
- Diisi server: `picID`, `tenantID`

#### `POST /tarif`

- Aturan: validateTarifPayload (validators/tarifValidator.js)
- Wajib dari klien: `namaTarif`, `basisPerhitungan`, `harga`, `durasiMinimum`
- Field lain yang dikenali: `hariAktif`, `jamMulai`, `jamSelesai`, `tipeAsetID`; `isActive` dan `prioritas` diteruskan service tanpa aturan, dan model berbawaan `isActive: false`
- Dibaca controller dari body: `-`
- Diisi server: `tenantID`
- `isDefault` opsional, boolean (dicatat 20 November 2026 dari validator backend `2790fc7`, KT1a)

#### `POST /tenant`

- Aturan: validateTenantPayload (validators/tenantValidator.js), lewat `validateTenantRequest`; body diteruskan utuh. Ditambahkan 20 November 2026 terhadap backend `2790fc7` (KT1a)
- Wajib dari klien: `namaToko`; allowlist `TENANT_FIELDS` (`namaToko`, `alamat`, `kota`, `kodePos`, `nomorTelepon`, `emailBisnis`, `footerStruk`, `idNPWP`, dan `jamOperasional`)
- Web mengirim `{ namaToko }` dengan token akun (`features/setup/api.ts`)
- Diisi server: role Owner berizin penuh, akun kas `CASH-001`, dan metode Tunai (`tenantService.createWithOwner`)

#### `POST /tipeaset`

- Aturan: validateTipeAsetPayload (validators/tipeAsetValidator.js)
- Wajib dari klien: `namaTipeAset`
- Field lain yang dikenali: `deskripsi`, tanpa aturan di validator dan diteruskan service
- Nama tipe aset kembar dalam toko ditolak 409 "Nama tipe aset sudah digunakan di toko ini" (`tipeAsetService` baris 149 dan 186, juga saat `PUT`), dan hapus tipe aset yang masih dipakai aset ditolak 409 (baris 206), sejak backend `465b438`
- Dibaca controller dari body: `-`
- Diisi server: `tenantID`
- `jamBuka` dan `jamTutup` dikirim berpasangan (`HH:mm`, tidak boleh sama, atau keduanya null); `buka24Jam` boolean dan tidak boleh bersama jam yang terisi (AR19) (dicatat 20 November 2026 dari validator backend `2790fc7`, KT1a)

#### `POST /transferstok`

- Aturan: `validateTransferPayload` (validators/transferStokValidator.js), dipanggil dari `transferStokService` baris 153, bukan dari route, setelah server mengisi arah lokasi, items, nomor, `tenantID`, dan `pengirimID`
- Hanya dari pengajuan APPROVED atau PENDING yang belum punya surat jalan. Arah lokasi disalin dari pengajuan (`transferStokService` baris 143 dan 144); membatalkan surat jalan mengembalikan pengajuan ke PENDING
- `items` opsional: tanpa items, seluruh item pengajuan dipakai dengan jumlah penuh. Item harus berasal dari pengajuan, dan `qtyKirim` setelah dikonversi ke satuan dasar tidak boleh melebihi jumlah permintaan. Stok setiap item di `dariLocationID` diperiksa sebelum dokumen dibuat; stok kurang ditolak 400 "Pembuatan Draft Gagal: Stok untuk salah satu bahan baku tidak mencukupi di lokasi asal."
- `nomorTransfer` dibuat otomatis dari nomor pengajuan bila tidak dikirim
- Wajib dari klien: `pengajuanStokID`
- Field lain yang dikenali: `nomorTransfer`, `pengajuanStokID`, `dariLocationID`, `keLocationID`, `status`, `items`, `tanggalKirim`, `tanggalTerima`, `penerimaID`
- Dibaca controller dari body: `-`
- Diisi server: `pengirimID`, `tenantID`
- Sejak `yoga` `314d5bc` (dari kode `2dd57aa`): nomor otomatis berbentuk `SJ-<nomorPengajuan>-01` dan seterusnya, dari penghitung `urutanSuratJalan` di pengajuan yang dinaikkan atomik (butir 60 tertutup)

#### `PUT /akun/admin/users/:id`

- Aturan: tanpa validator di route (`temuan.md` butir 113). Controller menolak body kosong dan field `status` (400: status hanya lewat freeze dan unfreeze). Ditambahkan 3 Oktober 2026 terhadap backend `yoga` `50eede7`
- Dibaca service dari body (`akunService.updateByAdmin`): `username`, `email`, `role`, `password`, dan `tenantID`, ditulis apa adanya tanpa pemeriksaan bentuk; `tenantID` kosong atau null melepas toko, dan tenant yang sudah dimiliki akun lain ditolak 409
- Perubahan role, tenant, atau password mengganti `tokenVersion` akun itu, sehingga sesinya berakhir
- Web mengirim hasil `payloadPerbaruiAkun` (`features/admin-akun/ubah.ts`, keputusan PA3a): hanya `email`, `username`, dan `password` yang berubah; username yang dikosongkan dikirim sebagai null, dan password hanya bila diisi. Aturan bentuknya ditegakkan `skemaUbahAkun`, sama dengan aturan buat akun
- Email milik akun lain ditolak sebagai galat klien dengan pesan (400 atau 409, terbukti lewat e2e `c824f18`; pemetaannya di `middleware/errorHandler.js` untuk galat indeks unik)
- Respons 200 dengan `data` akun tanpa `langganan` dan dengan `daftarTenant` kosong (butir 118); web tidak memakainya
- Wajib dari klien: - (body tidak boleh kosong)

#### `DELETE /akun/admin/users/:id`

- Body: `password`, yaitu password akun admin yang sedang masuk; tanpa itu 400 dari controller
- Aturan service (`akunService.deleteUserByAdmin`): menghapus diri sendiri ditolak 400; password admin yang salah dijawab 401 (`temuan.md` butir 114, terbukti lewat e2e); akun target yang masih aktif ditolak 400, sehingga akun harus dibekukan lebih dulu; untuk akun klien bertoko, penghapusan data toko dipicu di latar tanpa ditunggu (butir 116)
- Web mengirim `{ password }` lewat `apiData.delete` berbody (`features/admin-akun/api.ts`), dan hanya menawarkan hapus untuk akun klien non-aktif (keputusan PA13a dan PA14a)
- Respons 200 dengan `message` "Akun berhasil dihapus oleh admin."

#### `PUT /aset/:id`

- Aturan: validateAsetPayload (validators/asetValidator.js)
- Wajib dari klien: - (validator memeriksa field wajib hanya saat create; `tipeAsetID` yang dikirim diperiksa formatnya)
- Field lain yang dikenali: `namaAset`, `tipeAsetID`, `status`
- Nilai sah: `VALID_STATUS`: tersedia, digunakan, perbaikan
- Diisi server: -
- Service mengganti `status` `digunakan` menjadi `tersedia`, sehingga status itu tidak dapat dipaksa dari klien

#### `PUT /bahan-baku/:param`

- Tidak ada di backend. Frontend berhenti memanggilnya di `aab26f3` (`temuan.md` butir 1); entri ini dipertahankan sebagai jejak.

#### `PUT /bahanbaku/:id`

- Aturan: validateBahanBakuPayload (validators/bahanBakuValidator.js)
- Wajib dari klien: `namaBahan`
- Field lain yang dikenali: `satuan`, `stok`
- Tidak diperiksa validator tetapi dipakai service: `locationID` (lokasi tujuan injeksi stok awal; tanpa ini backend memakai lokasi default tenant)
- Nilai sah: `VALID_UNITS`: kg, gram, liter, ml, pcs, pak, unit
- Dibaca controller dari body: `-`
- Diisi server: `tenantID`

#### `PUT /bebanoperasional/:id`

- Aturan: `validateUbahBeban` (validators/bebanOperasionalValidator.js), dipanggil `bebanOperasionalService.update` setelah `checkPermission("update-beban-operasional")`. Satu endpoint untuk dua bentuk, dibedakan ada tidaknya `status`
- Ubah: hanya `keterangan` (tidak kosong) dan `kategoriBebanID` (milik toko), minimal satu. `jumlah`, `akunKasID`, dan `tanggal` ditolak 400 dengan anjuran VOID lalu catat ulang; field lain ditolak 400 "Field tidak dikenal"; beban VOID dijawab 409
- VOID: `{ status: "VOID", alasanVoid }` tanpa field lain, dengan `alasanVoid` tidak kosong dan paling panjang 500. Dalam satu transaksi: status VOID beserta `divoidOleh` dan `tanggalVoid`, saldo dikembalikan, dan baris `PEMBALIK_BEBAN` ditulis dengan `mutasiAsalID` ke baris `BEBAN`-nya. VOID kedua 409, dan akun kas yang sudah nonaktif 409
- Tidak ada `DELETE`: dijawab 404
- Web mengirim hasil `payloadUbahBeban` (hanya field yang berubah, keputusan BO6a) dan `payloadBatalBeban` (`features/beban-operasional/payload.ts`); Ubah dan Batalkan hanya ditawarkan untuk beban AKTIF
- Respons 200 dengan `data` berbentuk item `GET /bebanoperasional` dan `message` "Beban Operasional diperbarui"

#### `PUT /diskon/:id`

- Aturan: validateDiskonPayload mode update (validators/diskonValidator.js) di route, setelah pembatas laju tulis dan `checkPermission("update-diskon")`: seluruh field opsional, minimal satu, dengan allowlist dan aturan nilai yang sama dengan `POST`. Dikoreksi 2 Oktober 2026 terhadap backend `yoga` `50eede7`; sebelumnya `namaDiskon` tercatat wajib
- Wajib dari klien: - (minimal satu field)
- Field lain yang dikenali: ketujuh belas field `FIELD_DIKENAL`
- Aturan service (`diskonService.update`): hanya field yang dikenal yang ditulis, lewat `$set` milik service; gabungan nilai baru dan nilai tersimpan diperiksa (persen di atas 100, produk pada cakupan Global, hitung per barang di luar Item nominal, dan urutan tanggal); nama kembar 409; mengaktifkan kembali dihitung ke batas 50 diskon aktif (409); `kuota` tidak boleh di bawah pemakaian tercatat (400); diskon milik tenant lain dijawab 404. Tidak ada `DELETE`: diskon dihentikan lewat `status: "Non-Aktif"` (`temuan.md` butir 82)
- Web mengirim hasil `payloadPerbaruiDiskon` (`features/diskon/payload.ts`): hanya field yang berubah; aturan yang dikosongkan sebagai null (tanggal, kuota, jam), 0 (minimal belanja), atau array kosong (hari, produk); jam selalu berpasangan; dan berpindah ke cakupan Global ikut mengirim `produkIDs: []` serta `hitungPerBarang: false`. Aktifkan dan nonaktifkan dari daftar mengirim `{ status }` saja (keputusan PD2a)
- Respons 200 dengan `data` berbentuk item `GET /diskon` dan `message` "Data diskon berhasil diperbarui"
- Diisi server: -

#### `PUT /jadwalshift/:id`

- Aturan: tanpa validator. Service `update` hanya membaca `isLibur`, `shiftID`, dan `catatan`; field yang tidak dikirim memakai nilai lama, dan pengguna maupun tanggal tidak dapat diubah. Dikoreksi 29 September 2026
- Bukan libur: `shiftID` wajib (400) dan harus shift Aktif milik tenant (400 "Master Shift yang dipilih tidak ditemukan atau sudah tidak aktif."), lalu diperiksa bentrok jam dengan jadwal lain pengguna itu dari sehari sebelum sampai sehari sesudah (400)
- Libur: `shiftID` dikosongkan. Sejak B165 menjadikan libur menghapus jadwal lain karyawan hari itu, dan menjadikan kerja menghapus liburnya, sehingga web tidak lagi mengirim langkah hapus (`rencanaSimpanJadwal`, `6a344b0`)
- Wajib dari klien: -
- Respons 200 dengan detail jadwal, berbentuk seperti item `GET /jadwalshift`
- Diisi server: -

#### `PUT /jurnaltransfer/:id`

- Aturan: validateJurnalTransferPayload mode update (validators/jurnalTransferValidator.js) di route, setelah pembatas laju tulis dan `checkPermission("update-jurnal-transfer")`. Ditambahkan 4 Oktober 2026 terhadap backend `yoga` `50eede7`
- Allowlist (`FIELD_UPDATE`): `keterangan`, `catatan`, dan `status`. Field lain ditolak 400; jumlah, akun, dan tanggal tidak dapat diubah setelah tercatat
- Wajib dari klien: - (minimal satu field)
- Aturan nilai: `status` hanya boleh `VOID`; `keterangan` bila dikirim tidak boleh kosong; `catatan` teks atau null; keduanya paling panjang 500 setelah `trim`
- Aturan service (`jurnalTransferService.update`) untuk VOID, dalam satu transaksi: hanya dari AKTIF, dan transfer yang sudah VOID ditolak 400 "Transfer ini sudah VOID."; kas tujuan harus aktif dan masih bersaldo sebesar transfer, dan kas sumber harus aktif, selain itu 400. Saldo dibalik, dan dua baris mutasi pembalik ditulis (`VOID_TRANSFER_MASUK` dan `VOID_TRANSFER_KELUAR`) dengan `mutasiAsalID` ke baris asalnya; `catatan` yang dikirim bersama VOID ikut ke keterangan mutasi pembalik. Tidak ada `DELETE`. Sejak `nizar` `c29310c` penolakan itu dijawab 409 (dari diff)
- Tanpa `status`, `keterangan` dan `catatan` ditulis tanpa memeriksa status, sehingga transfer yang sudah VOID masih dapat diubah (`temuan.md` butir 127, terbukti lewat permintaan nyata). Tertutup di `nizar` `c29310c`: transfer VOID ditolak 409 "Transfer yang sudah VOID tidak dapat diubah lagi." (dari diff)
- Transfer yang tidak ada, milik tenant lain, atau ber-id tidak sah dijawab 404
- Web hanya memakainya untuk membatalkan, lewat `payloadBatalTransfer` (`features/jurnal-transfer/payload.ts`, `e53c016`): `{ status: "VOID" }`, ditambah `catatan` hanya bila alasan diisi; tombolnya hanya untuk transfer AKTIF dan pemegang `update-jurnal-transfer`
- Respons 200 dengan `data` berbentuk item `GET /jurnaltransfer` dan `message` "Transfer saldo diperbarui"
- Diisi server: -

#### `PUT /kategori/:id`

- Aturan: tanpa validator, dibatasi skema `models/kategoriModel.js`
- Wajib dari klien: -
- Field lain yang dikenali: `namaKategori`, `kodeKategori`, `keterangan`
- Duplikat nama atau kode: 400 `{ errors: ["tenantID sudah digunakan di tenant ini"] }` tanpa `message`, sama seperti `POST /kategori` (`temuan.md` butir 14)
- Diisi server: -
- Sejak `yoga` `ee8ca7f` (dari kode `2dd57aa`): hanya field kategori yang ditulis lewat `$set`, dan field lain ditolak "Field tidak dikenal". `DELETE /kategori/:id` menolak 409 kategori yang masih dipakai produk (`666b918`, butir 12)

#### `PUT /kategoribeban/:id`

- Aturan: `validateKategoriPayload` dengan `isUpdate`, setelah `checkPermission("update-kategori-beban")`; `tenantID` dari body dibuang, dan field di luar skema diabaikan tanpa allowlist
- Field yang dikenali: `namaKategori` (tidak kosong bila dikirim, paling panjang 50 karakter sesudah trim sejak B393, unik per toko; nama kembar 400 "Nama kategori sudah digunakan.")
- Aturan service: cache kategori dan cache detail beban yang memakainya dibuang, sehingga nama baru langsung tampil di beban (`temuan.md` butir 135)
- `DELETE /kategoribeban/:id` (`delete-kategori-beban`) ditolak 409 bila kategori masih dipakai beban, termasuk beban VOID, dengan pesan yang menyebut jumlah bebannya; berhasil 200 `{ message }`
- Web mengirim `{ namaKategori }` dari dialog ganti nama, yang hanya dapat disimpan bila nama berubah (`87fbf7a`)
- Respons 200 dengan `data` berupa dokumen dan `message` "Kategori beban berhasil diperbarui"

#### `PUT /location/:id`

- Aturan: validateLocationPayload mode update (validators/locationValidator.js) di route: seluruh field opsional, tetapi yang dikirim diperiksa, lalu body diganti hasil whitelist (`validation.updates`). Ditambahkan 30 September 2026 terhadap backend `00b9957`
- Allowlist update: `nama`, `alamat`, `latitude`, `longitude`, `radiusAbsen`. `tenantID`, `_id`, `createdAt`, `updatedAt`, dan `tipe` ditolak "tidak diizinkan untuk diubah"; field lain ditolak "Field tidak dikenal"; body tanpa field sah ditolak "Tidak ada data valid untuk diperbarui."
- Aturan nilai sama dengan `POST /location`: nama dan alamat teks yang tidak kosong, koordinat angka sungguhan dalam rentangnya, dan radius 10 sampai 50
- Aturan service: bila salah satu koordinat dikirim, `koordinat` disusun ulang dari nilai baru dan nilai lama, lalu `$set` dijalankan dengan `runValidators`; lokasi milik tenant lain dijawab 404; cache daftar, detail, dan lokasi tenant dibersihkan
- Respons 200 dengan `data` berbentuk item `GET /location` dan `message` "Lokasi berhasil diperbarui"
- Web mengirim kelima field hasil `payloadPerbaruiLokasi` (`features/inventaris/schema-lokasi.ts`) dari pengaturan gudang
- Wajib dari klien: -
- Diisi server: -

#### `PUT /membership/:id`

- Aturan: validateMembershipPayload mode ubah, lewat `validateData(true)`. Ditambahkan 20 November 2026 terhadap backend `2790fc7` (KT1a)
- Allowlist: `paketMembershipID` dan `tanggalMulai`; `tenantID`, `pelangganID`, dan `penjualanID` tidak bisa diubah (400); body kosong ditolak
- Web mengirim `UbahMembershipPayload` (`types/membership.ts`)
- Diisi server: `tanggalKadaluarsa` dihitung ulang

#### `PUT /metodepembayaran/:id`

- Aturan: validateMetodePembayaranPayload mode update (validators/metodePembayaranValidator.js) di route. Dikoreksi 1 Oktober 2026 terhadap backend `465b438`: allowlist dan field terlarang sama dengan `POST`; seluruh field opsional, tetapi minimal satu harus dikirim ("Tidak ada data yang diperbarui"); `isActive` wajib boolean asli, dan `akunKasID` atau `kategori` berupa string kosong atau `null` ditolak 400
- Wajib dari klien: - (minimal satu field)
- Field lain yang dikenali: `namaPembayaran`, `akunKasID`, `kategori`, `isActive`
- Aturan service (`metodePembayaranService.update`): metode yang tidak ada atau milik tenant lain dijawab 404 lebih dulu; `akunKasID` yang dikirim harus akun kas aktif milik tenant (400); mengaktifkan kembali tanpa pindah akun memeriksa ulang akun lamanya (400 bila nonaktif) dan batas 10 metode aktif (409); nama kembar 409, dengan pesan khusus bila bentrok dengan metode nonaktif. Menonaktifkan ditulis tanpa pemeriksaan, termasuk metode aktif terakhir (`temuan.md` butir 87). Tidak ada `DELETE`: metode dihentikan lewat `isActive: false` (butir 82). Sejak `nizar` `c29310c` menonaktifkan metode aktif terakhir ditolak 409 (butir 87 tertutup); web menahannya sejak `3b4f35b` (keputusan NZ4a)
- Web mengirim hanya field yang berbeda dari data server lewat `payloadUbahMetode` (`features/metode-pembayaran/payload.ts`, `3359497`), sehingga akun yang tidak berubah tidak dikirim; aktifkan dan nonaktifkan dari daftar mengirim `{ isActive }` saja
- `POST` dan `PUT` dibatasi 30 permintaan per menit per pengguna (429, `routes/metodePembayaranRoute.js`)
- Respons 200 dengan `data` berbentuk item `GET /metodepembayaran` dan `message` "Metode Pembayaran berhasil diperbarui"
- Diisi server: -

#### `PUT /pajak/:id`

- Aturan: validatePajakPayload mode update (validators/pajakValidator.js) di route: field yang dikirim diperiksa dengan aturan `POST`, tetapi `tipePajak` tetap wajib di setiap permintaan (`temuan.md` butir 91). Dikoreksi 1 Oktober 2026 terhadap backend `465b438`; sebelumnya kelima field tercatat wajib
- Wajib dari klien: `tipePajak` sampai backend `fc29433`. Sejak `yoga` `241802e` tidak ada (minimal satu field), karena `tipePajak` hanya wajib saat `POST` (butir 91 tertutup, terbukti lewat e2e `50e6485`)
- Field lain yang dikenali: `namaPajak`, `tarifPajak`, `modelPerhitungan`, `prioritas`, `statusPajak`
- Sejak backend `fc29433`: hanya `namaPajak`, `tarifPajak`, `tipePajak`, `modelPerhitungan`, `prioritas`, dan `statusPajak` yang diterima. `tenantID` dan field lain ditolak 400 oleh validator, dan service menyaring ulang sebelum `$set` (butir 89 tertutup). `statusPajak` harus boolean. Penulisan dan penonaktifan pajak per transaksi lain berjalan dalam satu transaksi database (butir 90 tertutup). Dikoreksi 5 Oktober 2026 dari kode; `tipePajak` yang tetap wajib dibuktikan lewat permintaan nyata
- Aturan service: pajak milik tenant lain dijawab 404; bila keadaan akhirnya per transaksi dan aktif, pajak per transaksi lain dinonaktifkan sebelum pembaruan (butir 90); cache produk tidak dibersihkan (butir 94)
- Web mengirim hanya field yang berubah lewat `payloadUbahPajak` (`features/pajak/payload.ts`); sampai `50e6485` `tipePajak` selalu ikut dikirim
- Respons 200 dengan `data` dokumen hasil pembaruan dan `message` "Pajak diperbarui"
- Diisi server: -

#### `PUT /paketmembership/:id`

- Aturan: validatePaketMembershipPayload mode ubah. Ditambahkan 20 November 2026 terhadap backend `2790fc7` (KT1a)
- Allowlist sama dengan buat; tidak ada field wajib
- Web mengirim hanya field yang berubah lewat `payloadUbahPaket` (`features/membership/schema.ts`; keputusan rancangan butir 15)
- Diisi server: -

#### `PUT /pelanggan/:id`

- Aturan: validatePelangganPayload mode update (validators/pelangganValidator.js) di route, setelah `checkPermission("update-pelanggan")`: seluruh field opsional. Dikoreksi 2 Oktober 2026 terhadap backend `yoga` `50eede7`; sebelumnya `namaPelanggan` dan `tipePelanggan` tercatat wajib
- Wajib dari klien: -
- Field lain yang dikenali: `namaPelanggan`, `tipePelanggan`, `nomorHp`, `email`, `alamat`
- `nomorHp`, `email`, dan `alamat` yang berupa teks kosong atau null dibuang validator, sehingga isian yang sudah terisi tidak dapat dikosongkan, dan permintaannya tetap dijawab 200 (`temuan.md` butir 104)
- Aturan service: `tenantID`, `_id`, `poinLoyalitas`, dan `isDeleted` dibuang dari tingkat atas body, lalu body diteruskan ke `findOneAndUpdate` tanpa `$set` dan tanpa allowlist, sehingga operator seperti `$set` di body dijalankan (butir 105). Pelanggan milik tenant lain atau yang sudah dihapus dijawab 404; duplikat 400 seperti `POST`
- Web mengirim hanya field yang berubah lewat `payloadPerbaruiPelanggan` (`features/pelanggan/payload.ts`, `d9365d3`), dengan teks kosong untuk isian yang dikosongkan; pembandingan hasil simpan (keputusan PD5a) dibuang di `1bb26c0`
- Sejak `nizar` `8dc6211` (dikoreksi 8 Oktober 2026): allowlist kelima field; `poinLoyalitas`, `isDeleted`, dan kunci operator seperti `$set` ditolak 400 (butir 105 tertutup, permintaan nyata). Kontak yang dikirim null atau teks kosong dihapus dari dokumen lewat `$unset` (butir 104 tertutup, permintaan nyata dan e2e), dan service menulis lewat `$set` serta `$unset` miliknya sendiri. Body tanpa field dijawab 400 "Tidak ada data yang diperbarui"
- Respons 200 dengan `data` berbentuk item `GET /pelanggan` dan `message` "Pelanggan berhasil diperbarui"
- Diisi server: -

#### `PUT /pembayaran/:id`

- Aturan: `FIELD_UPDATE` di `services/pembayaranService.js` baris 27: `catatan`, `status`, dan sejak backend `yoga` `8fad4c0` `alasanVoid` yang dibaca. Ditambahkan 30 September 2026 terhadap backend `465b438`, dikoreksi 2 Oktober 2026 terhadap `yoga`. Validator menolak `alasanVoid` tanpa `status: "VOID"` (400), begitu pula alasan yang bukan teks atau melebihi batas panjang catatan
- Dipakai web untuk membatalkan pembayaran PAID dengan `{ status: "VOID", alasanVoid? }` sejak `a4304ce`, beralasan opsional; tombolnya hanya untuk pembayaran PAID dan pemegang `update-pembayaran` (`bolehBatalkanPembayaran`)
- Aturan service: membatalkan pembayaran PAID mengurangi saldo akun kas tujuannya dan mencatat mutasi `VOID_PEMBAYARAN` beserta alasannya (baris 506 sampai 518), lalu status bayar dan sisa tagihan penjualan disinkronkan. Sejak backend `yoga` alasan mutasi diambil dari `alasanVoid`, dan `catatan` asli tidak lagi ditimpa: `catatan` yang dikirim bersama VOID dipindah ke `alasanVoid` bila `alasanVoid` tidak dikirim. Sampai `465b438` catatan asli ditimpa alasan pembatalan (`temuan.md` butir 75)
- Wajib dari klien: -
- Diisi server: -

#### `PUT /pembelianstok/:id`

- Hanya `supplier`, `keterangan`, `nomorFaktur`, dan `tanggal` diterima (B76); `items`, `locationID`, dan `akunKasID` ditolak 400, sehingga pembelian yang barang, lokasi, atau akun kasnya keliru dihapus lalu dicatat ulang
- Indeks unik `{ tenantID, nomorFaktur }` ikut mengindeks nilai kosong, sehingga web menuntut nomor faktur saat mengubah (`temuan.md` butir 162)
- Web mengirim hasil `payloadUbahPembelian` (`1e4f042`): hanya field yang berubah (keputusan rancangan butir 15), dan `tanggal` hanya bagi Owner
- Respons berisi `data` dokumen tanpa populate

#### `PUT /pengajuanstok/:id`

- Aturan: tanpa validator, dibatasi skema `models/pengajuanStokModel.js`
- Ditolak 400 bila status SUBMITTED, COMPLETED, atau REJECTED; DRAFT, APPROVED, dan PENDING dapat diubah (`temuan.md` butir 25). Arah lokasi sama dengan `POST /pengajuanstok`
- Wajib dari klien: -
- Field lain yang dikenali: `nomorPengajuan`, `jenisPengajuan`, `dariLocationID`, `keLocationID`, `disetujuiOleh`, `ditolakOleh`, `transferStokID`, `items`, `status`, `catatan`, `catatanPenolakan`, `tanggalKebutuhan`, `tanggalApprove`, `tanggalReject`
- Diisi server: `dimintaOleh`
- Sejak `yoga` `bda9da8` (dikoreksi 11 Oktober 2026 dari kode `2dd57aa`): hanya `jenisPengajuan`, `dariLocationID`, `keLocationID`, `items`, `catatan`, dan `tanggalKebutuhan` yang diterima; field lain ditolak 400 "tidak dapat diubah lewat edit pengajuan". Bahan baku di `items` harus milik tenant (400, `ba69c66`). APPROVED dan PENDING masih dapat diubah isinya (`temuan.md` butir 25). Payload web sudah di dalam daftar itu

#### `PUT /pengguna/:id`

- Aturan: validatePenggunaPayload mode update (validators/penggunaValidator.js) di route, setelah `checkPermissionOrSelf("update-pengguna")`: seluruh field opsional, tetapi yang dikirim diperiksa. Dikoreksi 2 Oktober 2026 terhadap backend `yoga` `50eede7`; sebelumnya `nama`, `pin`, `roleID`, dan `aksesType` tercatat wajib
- Wajib dari klien: - (body tidak boleh kosong)
- Field lain yang dikenali: `nama` (3 sampai 50 karakter), `pin` dan `pinBaru` (tepat 6 digit angka), `pinLama`, `nomorHp` (format Indonesia; null dilewati validator, teks kosong ditolak), `roleID`, `status`, `aksesType`, `fotoKaryawan`
- Nilai sah: `validTypes`: web, app
- Mengubah diri sendiri diloloskan tanpa `update-pengguna`. Controller lalu membuang `roleID`, `status`, dan `aksesType`, serta `pin` bagi selain Owner
- Aturan service (`penggunaCrudService.update`): PIN sendiri hanya berubah lewat `pinLama` dan `pinBaru`; PIN lama yang tidak cocok dijawab 400 sejak `0013922` (B150, `temuan.md` butir 111; dulu 401), dan `pin` langsung untuk diri sendiri ditolak 400. Perubahan PIN, status, atau `aksesType` menaikkan `tokenVersion` dan memutus sesi web serta aplikasi
- Web mengubah profil sendiri lewat `payloadDataDiri` (hanya field yang berubah, `nomorHp` null untuk nomor yang dikosongkan) dan `payloadGantiPin` (pasangan `pinLama` serta `pinBaru`) di `features/pengguna/schema-profil.ts` (PU1a, `36c3ad7`; sebelumnya satu `payloadPerbaruiProfil`, `091be4e`)
- Respons 200 dengan `data` berbentuk `GET /pengguna/:id` dan `message` "Data pengguna berhasil diperbarui."
- Diisi server: -
- `locationID` (lokasi kerja, P46): null berarti tanpa batasan, selain itu harus ObjectId (LK1a) (dicatat 20 November 2026 dari validator backend `2790fc7`, KT1a)

#### `PUT /penjualan/:id`

- Aturan: `validatePenjualanPayload` dengan `isUpdate` (validators/penjualanValidator.js) di route, lalu allowlist controller yang sama dengan buat. Analisis statis sempat mencatat `validateIdOrArray` (dikoreksi 26 September 2026)
- Wajib dari klien: - (seluruh field opsional saat update)
- Field lain yang dikenali: sama dengan buat. `finalize: true` memfinalisasi DRAFT menjadi UNPAID, memotong stok lewat `inventoryService.processSaleStock` di `locationID` penjualan atau lokasi Outlet pertama tenant; `statusPenjualan: "VOID"` membatalkan DRAFT, atau UNPAID yang belum punya pembayaran aktif, beserta sesi booking-nya. Sejak backend `yoga` `8fad4c0`, `alasanVoid` opsional (teks, paling panjang 500) hanya diterima bersama `statusPenjualan: "VOID"` dan disalin ke sesi booking-nya; selain itu ditolak 400. Web mengirimnya lewat `susunPayloadVoidPenjualan` (`a4304ce`)
- Aturan service: penjualan VOID tidak dapat diubah; sejak backend `465b438`, penjualan yang punya pembayaran aktif tidak dapat di-VOID sampai pembayarannya dibatalkan lewat `PUT /pembayaran/:id`, menggantikan aturan FINAL
- Nilai status penjualan: DRAFT, UNPAID, PARTIAL, PAID, dan VOID; `VALID_JENIS_TRANSAKSI`: POS, INVOICE; `VALID_JENIS_PENJUALAN`: dine-in, takeaway, booking
- Dibaca controller dari body: `-`
- Diisi server: `tenantID`

#### `PUT /polaroster/:id`

- Aturan: validatePolaRosterPayload mode update (validators/polaRosterValidator.js): seluruh field opsional, tetapi `siklusHari` dan `detailSiklus` wajib dikirim bersamaan
- Wajib dari klien: -
- Field lain yang dikenali: `namaPola`, `siklusHari`, `detailSiklus`, `keterangan`
- Dulu selalu gagal selama `detailSiklus` ikut dikirim: validator model memakai `this.siklusHari` di dalam `findOneAndUpdate`, dan di sana `this` adalah query; web selalu mengirimnya. Diperbaiki backend (B128), dan skenario ubah pola roster lolos sejak `ea2e752`. Sejak B127 `tenantID` di body diabaikan, dan sejak B174 field asing serta `tenantID` ditolak 400. Sebelum B127 service menjalankan `$set` atas seluruh body, sehingga `tenantID` yang dikirim ikut disimpan bila berupa ObjectId yang sah (`temuan.md` butir 72); web tidak mengirimnya. Dikoreksi 29 September 2026
- Dibaca controller dari body: `-`
- Diisi server: - (`tenantID` hanya diisi saat create)
- `locationID` (B168) opsional saat ubah tetapi harus ObjectId bila dikirim; saat buat wajib (dicatat 20 November 2026 dari validator backend `2790fc7`, KT1a)

#### `PUT /produk/:id`

- Aturan: validateProdukPayload (validators/produkValidator.js)
- Wajib dari klien: `namaProduk`, `hargaJual`, `hargaDasar`, `kategoriID`
- Field lain yang dikenali: `resep`, `isUnlimitedStok`
- Tidak diperiksa validator tetapi dipakai service: `stok`, `gambarProduk`, `keterangan`
- `resep` yang berisi membuat stok dihitung ulang dari inventory lokasi (`locationID`, sama dengan `POST`). Sampai backend `465b438`, array kosong juga memicunya dan menjadikan stok 0 (`temuan.md` butir 11); sejak `yoga` `a66980c` resep kosong tidak menghitung ulang, sehingga `stok` yang dikirim tersimpan. Web tetap mengirim `resep` hanya bila perlu
- Nilai sah satuan resep: gram, ml, pcs, kg, liter; sejak `yoga` `05c1149` juga pak dan unit, dengan aturan `availableUnits` yang sama dengan `POST`
- `kategoriID` hanya diperiksa formatnya, bukan keberadaannya (`temuan.md` butir 13)
- Dibaca controller dari body: `-`
- Diisi server: `tenantID`
- `stokMinimum` (Y4, P51) opsional, angka 0 atau lebih (B237) (dicatat 20 November 2026 dari validator backend `2790fc7`, KT1a)

#### `PUT /role/:id`

- Aturan: validateRolePayload mode update (validators/roleValidator.js) di route: seluruh field opsional, tetapi yang dikirim diperiksa. Dikoreksi 6 Oktober 2026 terhadap backend `yoga` `fc29433`; sebelumnya `namaRole` dan `permissions` tercatat wajib
- Wajib dari klien: -
- Field lain yang dikenali: `namaRole` (3 sampai 50 karakter setelah `trim`), `deskripsi` (teks paling panjang 255; teks kosong diterima), `level`, dan `permissions` (array id, paling banyak 120)
- Allowlist field: `tenantID`, `namaRole`, `deskripsi`, `permissions`, `level`; field lain ditolak 400
- Aturan service (`roleService.update`): hanya field yang dikirim yang ditulis; `level` divalidasi hanya bila dikirim (bilangan bulat minimal 1, di bawah level Owner dan di bawah level pemanggil), begitu pula `permissions`; nama, level, dan wewenang role Owner tidak dapat diubah (403); role yang tidak ada atau milik tenant lain dijawab 404
- Web mengirim hasil `payloadPerbaruiRole` (`features/role/payload.ts`, `597a163`): hanya field yang berubah, dengan deskripsi yang dikosongkan sebagai teks kosong, terbukti lewat e2e
- Diisi server: -

#### `PUT /sesibooking/:id`

- Aturan: validateSesiBookingPayload mode update (validators/sesiBookingValidator.js) di route, setelah pembatas laju tulis dan `checkPermission("update-booking")`. Ditambahkan 7 Oktober 2026 terhadap cabang uji lokal `uji-yoga-nizar` `54f787b`
- Allowlist `FIELD_UPDATE`; field lain ditolak 400 "Field tidak dikenal atau tidak boleh diubah". `status` hanya Aktif, Selesai, atau VOID, dan `alasanVoid` hanya bersama `status: "VOID"`
- Aturan service (`sesiBookingUpdateService.update`), dalam satu transaksi: hanya booking yang status efektifnya Aktif (booking yang jamnya lewat dianggap Selesai), selain itu 400 "Sesi booking yang sudah ... tidak dapat diubah lagi."; perubahan lain menuntut penjualannya belum menerima pembayaran, kecuali body yang hanya berisi `status: "Selesai"`, yang boleh kapan pun termasuk untuk booking lunas (`nizar` `60575b5`). Cabang Selesai hanya menulis `status`; `waktuSelesai` tidak dipotong, dan jadwalnya terbuka karena hanya booking Aktif yang menempati
- Web hanya memakainya untuk Tandai Selesai dari detail penjualan (`features/sesi-booking/api.ts`, `729c16a`, keputusan NZ7a): body persis `{ status: "Selesai" }`, terbukti lewat e2e; tombolnya hanya untuk booking Aktif yang sudah dibayar dan jamnya belum lewat, bagi pemegang `update-booking`
- Respons 200 dengan `data` berbentuk item `GET /sesibooking` dan `message` "Sesi Booking berhasil diperbarui"; booking yang tidak ada dijawab 404
- Wajib dari klien: - (minimal satu field)
- Diisi server: -

#### `PUT /shift/:id`

- Aturan: validateShiftPayload mode update (validators/shiftValidator.js): seluruh field opsional, tetapi yang dikirim diperiksa formatnya
- Wajib dari klien: -
- Field lain yang dikenali: `namaShift`, `jamMasuk`, `jamPulang`, `isLintasHari`, `toleransiTerlambat`, `status`
- Sebelum B127 service menjalankan `findOneAndUpdate` dengan `$set` atas seluruh body. `tenantID` yang dikirim ikut disimpan bila berupa ObjectId yang sah, sehingga shift dapat dipindah ke tenant lain (`temuan.md` butir 71); web tidak mengirimnya. Sejak B127 `tenantID` diabaikan, dan sejak B174 field asing serta `tenantID` ditolak 400. Dikoreksi 29 September 2026
- Dibaca controller dari body: `-`
- Diisi server: - (`tenantID` hanya diisi saat create)
- `locationID` (B168) ikut allowlist; wajib dan sah saat buat, opsional saat ubah (dicatat 20 November 2026 dari validator backend `2790fc7`, KT1a)

#### `PUT /tarif/:id`

- Aturan: validateTarifPayload (validators/tarifValidator.js)
- Wajib dari klien: - (validator memeriksa field wajib hanya saat create)
- Field lain yang dikenali: `namaTarif`, `basisPerhitungan`, `harga`, `durasiMinimum`, `hariAktif`, `jamMulai`, `jamSelesai`, `tipeAsetID`; `isActive` dan `prioritas` diteruskan service tanpa aturan
- `tipeAsetID` digabung ke tipe aset lama lewat `$addToSet`, sehingga tipe aset tidak dapat dilepas maupun diganti (`temuan.md` butir 54)
- Diisi server: - (`tenantID` hanya disuntikkan saat create, sehingga cache tipe aset dibersihkan dengan `tenantID` undefined, `temuan.md` butir 55)
- `isDefault` opsional, boolean (dicatat 20 November 2026 dari validator backend `2790fc7`, KT1a)

#### `PUT /tenant/:id`

- Aturan: `checkPermission("update-tenant")` di route, lalu validateTenantPayload mode update (validators/tenantValidator.js) sejak `53171f5` (B158, `temuan.md` butir 103; dulu validasi lebih dulu), lalu dijalankan lagi di `tenantService.update`. Ditambahkan 2 Oktober 2026 terhadap backend `yoga` `50eede7`
- Allowlist (`TENANT_FIELDS`, backend `2790fc7`): `namaToko`, `alamat`, `kota`, `kodePos`, `nomorTelepon`, `emailBisnis`, `footerStruk`, `idNPWP`, dan `jamOperasional` (P81, menggantikan `jamBuka` dan `jamTutup` sejak `2d2fb90`, yang kini ditolak sebagai field asing). `logoUrl` dan `isSetupComplete` keluar dari allowlist: logo lewat `PUT /tenant/:id/logo` (AR21), dan `isSetupComplete` tidak dapat diubah klien (butir 101). `persenPajak` dan `tipePajak` keluar sejak `ridho` `a949910` (B266). `absensiLokasiAktif` ditolak karena diatur server. Dikoreksi 20 November 2026 (KT1a); sebelumnya mencatat allowlist lama dengan `logoUrl` dan `isSetupComplete`
- Aturan nilai: `namaToko` tidak boleh dikosongkan dan minimal 3 karakter, dihitung setelah dipangkas sejak `53171f5` (B156, butir 99); field teks wajib bertipe teks atau null; `emailBisnis` berformat email bila tidak kosong; `isSetupComplete` dan `logoUrl` ditolak 400 sejak `53171f5` (B157, butir 101 dan 102). Teks kosong diterima untuk field opsional
- Aturan service: hanya field allowlist yang diteruskan ke `$set` dengan `runValidators`; body tanpa field allowlist ditolak 400 "Tidak ada data tenant yang dapat diperbarui."; controller menolak tenant lain dengan 403; cache daftar dan detail tenant dibersihkan
- Web mengirim hanya field yang berubah dari delapan field profil lewat `payloadPerbaruiTenant` (`features/tenant/payload.ts`, `fcf2dd2`), tanpa `persenPajak`, `tipePajak`, `logoUrl`, dan `isSetupComplete` (keputusan PO13a). Jam operasional per hari dikirim tersendiri sebagai `{ jamOperasional }` dari kartu Jam Buka Profil Toko dan langkah jam buka wizard (`keJamOperasional`, `features/tenant/jam-operasional.ts`; JB8a), null menghapusnya (dicatat 20 November 2026, KT1a)
- Respons 200 dengan `data` berbentuk `GET /tenant/:id` dan `message` "Data toko berhasil diperbarui."
- Wajib dari klien: - (minimal satu field)
- Diisi server: -

#### `PUT /tenant/:id/logo`

- Aturan: tanpa validator payload; `uploadLogo` (multer) menerima satu berkas di field `logo`, izin `update-tenant`. Ditambahkan 20 November 2026 terhadap backend `2790fc7` (KT1a)
- Web mengirim `FormData` lewat `apiClient.unggah` (`features/tenant/api.ts`; `modul/pengaturan-outlet.md` PO17a)
- Respons memuat tenant dengan `logoUrl` baru
- Diisi server: `logoUrl`

#### `PUT /tipeaset/:id`

- Aturan: validateTipeAsetPayload (validators/tipeAsetValidator.js)
- Wajib dari klien: - (`namaTipeAset` yang dikirim tidak boleh kosong dan minimal 2 karakter)
- Field lain yang dikenali: `deskripsi`, tanpa aturan; payload diteruskan utuh ke `findOneAndUpdate`, sehingga string kosong menghapus deskripsi (dikirim frontend sejak `a2adc70`)
- Diisi server: - (`tenantID` hanya disuntikkan saat create, dan dibuang service saat update)
- `jamBuka`, `jamTutup`, dan `buka24Jam` dengan aturan yang sama seperti buat (AR19) (dicatat 20 November 2026 dari validator backend `2790fc7`, KT1a)

#### `PUT /transferstok/:id`

- Aturan: `validateTransferPayload` mode update, dipanggil dari `transferStokService` baris 548, bukan dari route. Whitelist-nya memuat `nomorTransfer`, `dariLocationID`, `keLocationID`, `status`, `items`, `tanggalKirim`, `tanggalTerima`, `pengirimID`, dan `penerimaID`; field lain ditolak
- Hanya untuk status PENDING. `items` hanya diperiksa bentuknya: tidak dikonversi, tidak dibandingkan dengan pengajuan, dan stok tidak diperiksa (`temuan.md` butir 32). Web hanya mengirim `items` berisi `bahanBakuID` dan `qtyKirim` dalam satuan dasar
- Wajib dari klien: -
- Field lain yang dikenali: `nomorTransfer`, `pengajuanStokID`, `dariLocationID`, `keLocationID`, `status`, `items`, `tanggalKirim`, `tanggalTerima`, `penerimaID`
- Diisi server: `pengirimID`
