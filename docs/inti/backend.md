# Backend

Sifat perubahan: **Jarang**: bertambah saat ada laporan untuk tim backend.

Lapis inti: kirim di setiap chat baru. Isinya dipindah dari docs/refactor pada 19 Oktober 2026 tanpa perubahan.

Backend (`~/Documents/backend-js`) hanya dibaca dari sisi frontend. Berkas ini
memuat cara membaca backend dan cache kontrak, cara menangani bug backend, dan
daftar laporan yang sudah diserahkan ke tim backend.

## Mengambil informasi dari backend

Backend hanya dibaca, tidak pernah diubah dari sisi frontend. Perintah yang
sering dipakai (`BE=~/Documents/backend-js`):

```bash
BE=~/Documents/backend-js
grep -rn "checkPermission" "$BE/routes/<modul>Route.js" | cut -c1-120
grep -n "wajib\|allowlist\|enum" "$BE/validators/<modul>Validator.js" | cut -c1-120
grep -rn "<namaField>" "$BE/services/<modul>Service.js" | cut -c1-140
grep -rnE '\b<namaFungsi>\b' "$BE" --include='*.js' --exclude-dir=node_modules --exclude-dir=__tests__ | cut -c1-140
grep -nE 'populate\(' "$BE/services/<modul>Service.js" | cut -c1-140
```

Data di basis data development dapat dibaca lewat skrip Node yang memakai
`mongoose` dan `.env` milik backend; URI Mongo diambil dari nilai `.env`
yang diawali `mongodb` dan tidak dicetak. Skrip selalu memutus koneksi di
`finally`. Operasi yang harus melewati aturan backend, misalnya
membatalkan surat jalan agar stok gudang kembali, dijalankan lewat API
dengan skrip yang masuk lewat `/api/akun/auth/login` lalu
`/api/pengguna/pin-login`, bukan dengan menulis langsung ke basis data.
Login PIN dari skrip mengambil alih sesi web pengguna itu. Skrip yang
dipakai berulang disimpan sebagai helper (`referensi/helper-dan-shell.md`, Helper
penggantian): `tinjau-surat-jalan.js` untuk membaca surat jalan beserta
jurnal dan pengajuannya, dan `api-surat-jalan.js` untuk daftar, detail,
batal, dan terima lewat API. Skrip sekali pakai tetap di `/tmp`.
Skrip yang menulis memilih data yang memenuhi syarat, misalnya akun kas
aktif bersaldo yang bukan sisa uji E2E, bukan baris pertama daftar, dan
keluaran mode tinjaunya diperiksa sebelum mode kirim: pada 28 Oktober
2026 baris pertama ternyata akun E2E nonaktif bersaldo 0.

Data development adalah data pengujian (pemilik proyek, 21 September
2026). Produksi berjalan sejak 30 November 2026
(`https://app.tachyonpos.com`): spec e2e, skrip data, dan helper web hanya
diarahkan ke backend lokal, tidak pernah ke produksi (pemilik proyek, 30
November 2026). Yang dijaga adalah kebenaran alur dan aturan, bukan isi
datanya: spec dan skrip boleh membuat, mengubah, dan membatalkan data, dan
data cacat yang ditemukan dinilai sebagai sisa pengujian. Skrip yang
mengubah data tetap punya mode tinjau, dan perubahannya dicatat di laporan
untuk tim backend bila menyangkut bukti temuan.

Untuk menilai apakah sebuah perilaku backend disengaja, lihat riwayatnya. Pada
modul produk, `blame` menunjukkan bahwa pemeriksaan resep yang berbeda di
`create` dan `update` berasal dari satu commit yang sama:

```bash
git -C "$BE" --no-pager blame -L <awal>,<akhir> services/<modul>Service.js | cut -c1-120
git -C "$BE" --no-pager log --format='%h %ad %s' --date=short -5 -- services/<modul>Service.js | cut -c1-120
```

Tiga lapis yang harus dibedakan, karena sering tidak sejalan:

1. **Route** menentukan izin yang diperiksa.
2. **Validator** menentukan field yang diperiksa, tetapi tidak membuang field lain.
   Validator dapat dipanggil dari route, controller, atau service; stock opname
   memanggil kelimanya dari service, sehingga tidak terlihat dari route.
3. **Service** dapat memakai field yang tidak ada di validator, dan aturannya
   bisa bertentangan dengan validator di depannya (`kontrak/temuan.md` butir 22).

Karena itu, sebelum menghapus sebuah field dari payload frontend, periksa dulu
pemakaiannya di service. Kekeliruan semacam ini pernah terjadi dua kali:
`locationID` dan `stokMinimum` pada bahan baku.

## Cache kontrak API

Hasil pemeriksaan respons nyata tersimpan di
`~/.cache/frontend-web/kontrak/kontrak-respons.json`. Berguna untuk melihat
bentuk respons sebuah endpoint tanpa memanggilnya:

```bash
node -e 'const r=require(process.env.HOME+"/.cache/frontend-web/kontrak/kontrak-respons.json");console.log(JSON.stringify(r["/<endpoint>"].contoh.data[0],null,1).slice(0,400))'
```

## Menyelaraskan permission basis data development

Seed permission backend tidak menghapus nama yang dikeluarkan dari daftar.
`seeds/permissionSeed.js` mode bawaan hanya meng-upsert per nama, dan
`--reset` membuat ulang seluruh permission dengan `_id` baru, sehingga
setiap role selain Owner kehilangan izinnya (`kontrak/temuan.md` butir
97). Karena itu, setiap kali backend berpindah versi, permission basis
data disilang dengan seed lebih dulu, lalu diselaraskan dengan urutan ini
(1 Oktober 2026, keputusan PY3a; basis datanya lokal, `localhost:27017`):

1. Tinjau dengan skrip baca-saja: jumlah permission basis data dan seed,
   nama di luar seed, nama seed yang belum ada, dan role pemegangnya.
   Nama seed dibaca dari ekspor `permissionsList` (aman di-`require`,
   karena koneksi hanya dibuka bila berkasnya dijalankan langsung),
   bukan dari pola teks: sebagian entri ditulis satu baris, dan pola
   `nama:` di awal baris pernah melewatkan 28 nama (21 Oktober 2026).
   Role Owner dicari dengan nama persis (`/^owner$/i`): peran uji
   bernama "E2E … Bukan Owner" ikut cocok dengan pola `/owner/i` dan
   pernah membuat izin membership Owner tampak belum ada (17 November
   2026).
2. Nama yang dikeluarkan dari seed dilepas dari role (`$pull`) lalu
   dihapus, hanya bila daftar di luar seed sama dengan nama yang
   diharapkan, agar permission kustom tidak ikut terhapus. Sejak backend
   `6ba1d87` (B143) sinkron seed melakukannya sendiri, sehingga langkah
   ini dilewati; tinjauan langkah 1 tetap dijalankan.
3. `node seeds/permissionSeed.js` mode sinkron, tanpa `--reset`, dengan
   `MONGO_URI` dari `.env`.
4. `node seeds/seedOwnerPermission.js`, yang menimpa izin setiap role
   Owner dengan seluruh permission basis data kecuali permission
   platform. Langkah 2 harus lebih dulu, agar Owner tidak kembali
   memegang nama lama.
5. Cache Redis `permissions:all`, `role:list:*`, dan `auth:pengguna:*`
   dihapus, lalu tinjauan diulang.

Sejak backend `nizar` `3c9c19f`, indeks pelanggan dan posisi juga
diselaraskan setiap berpindah versi lewat `npm run db:indeks` di repo
backend; skripnya berhenti tanpa mengubah apa pun bila ada data yang
bentrok.

Skrip tinjau dan penghapusnya sekali pakai di `/tmp`
(`rekonsiliasi-permission.js`), dengan mode tinjau sebagai bawaan.

## Bila menemukan bug backend

Urutannya:

1. **Verifikasi bahwa itu memang bug backend**, dengan membaca route, validator,
   controller, atau service terkait. Gejala di frontend saja tidak cukup.
2. **Jangan ubah backend.** Frontend menyesuaikan diri agar pekerjaan tidak
   tertahan, misalnya dengan mengirim body kosong pada `pin-refresh`.
3. **Catat penanganan sementara itu di komentar kode**, beserta alasannya, agar
   dapat dibersihkan setelah backend diperbaiki.
4. **Bila perilaku tidak dapat diakali**, tandai skenario ujinya `test.fixme`
   dengan keterangan apa yang ditunggu, lalu catat di
   `inti/pengujian.md` (Test yang ditandai fixme dan skip bersyarat).
5. **Setelah commit bersih**, tulis laporan untuk tim backend lengkap di
   `referensi/laporan-untuk-backend.md`, bukan sebagai teks siap salin di
   percakapan (pemilik proyek, 24 November 2026): pemilik proyek membaca
   seluruh dokumentasi frontend saat bekerja di backend. Sampai 24 November
   2026 laporan ditulis siap salin di percakapan, dan berkasnya di
   `~/Documents/catatan-backend/` dibuat sendiri oleh pemilik proyek.

Bentuk tiap temuan dalam laporan:

- **Bukti** — request dan respons nyata, atau potongan kode beserta nomor baris
- **Penyebab** — apa yang membuatnya terjadi
- **Kenapa penting** — dampaknya bagi pengguna atau frontend lain
- **Saran** — arah perbaikan, tanpa memaksakan implementasi
- **Penanganan sementara di frontend** — agar tim backend tahu apa yang akan
  dibersihkan setelah perbaikan

Temuan diurutkan berdasarkan tingkat kepentingan, dan ditutup tabel ringkasan
prioritas.

## Pemilik modul backend

Backend dikerjakan tiga orang di tiga cabang remote: `ridho`, `nizar`, dan
`yoga`. Setiap cabang memuat pekerjaan pemiliknya dan tidak selalu memuat
pekerjaan yang lain, sehingga satu cabang saja tidak menggambarkan backend
seutuhnya. Sumber kepemilikan adalah
`~/Documents/backend-js/docs/pemilik.md`, bukan
riwayat commit: `kategoriBebanService.js` ditulis Nizar, tercatat milik
Ridho, lalu dipindahkan ke Yoga di `149f17f`.

Sejak 4 November 2026 (pemilik proyek) backend hanya diambil: fast-forward,
atau merge beserta penyelesaian konflik bila ada. Kode dan `.env` backend
tidak diubah, dan `ridho` tidak di-push. Pengecualian hanya atas perintah
pemilik proyek per kejadian: pada 6 November 2026 satu commit dokumen di
`docs/pengembangan/status/ridho.md` backend ditambahkan dan `ridho`
di-push, agar Yoga dan Nizar menarik dari cabang itu.

Cabang `ridho` adalah tempat ketiganya disatukan, dan menjadi acuan web
sejak `92d4f27` (7 Oktober 2026: `yoga` `55328f1` digabung `nizar`
`9d45efc`). Setiap kali `yoga` atau `nizar` maju, `ridho` digabung ulang
sebelum web disesuaikan. Pada 8 Oktober 2026 `nizar` maju ke `8dc6211`
tepat di atas `92d4f27`, sehingga `ridho` lokal cukup di-fast-forward;
bila satu sisi tidak punya commit di luar sisi lain, pemeriksaan
kelengkapan di bawah tidak diperlukan. `ridho` `8dc6211` di-push pada
hari yang sama.
Pada 11 Oktober 2026 `yoga` maju ke `2dd57aa`, 42 commit di atas
`8dc6211`, dan sudah memuat `nizar` `b0a77d4`, sehingga `ridho` kembali
cukup di-fast-forward. Gabungan Yoga sendiri (`1d3f2d7`) tetap diperiksa
kelengkapannya untuk berkas yang diubah kedua induknya.
Pada 16 Oktober 2026 `yoga` maju sembilan commit dan `nizar` satu commit
di atas `2dd57aa`, ke arah yang berbeda. `ridho` di-fast-forward ke
`yoga` `723b12f`, lalu `nizar` `38f523a` digabung menjadi `7d28135` dan
di-push. Konflik hanya di `docs/pengembangan/klien.md`: B96 (Yoga) serta
B89 dan B90 (Nizar) ditambahkan di titik yang sama, dan B89 serta B90
dipakai keduanya. Nomornya tidak diubah; baris Nizar dipindah ke bagian
Modul Akun Kas, Pembayaran, dan Penjualan, paragraf nomor kembar
ditambahkan seperti B27 sampai B38, dan nomor baru dimulai dari B97
(keputusan RG2a). Setelah itu permission diselaraskan
(`delete-beban-operasional` dibuang dari seed), lalu
`npm run db:lokasi-penjualan` dan `npm run db:indeks` dijalankan.
Pada 21 Oktober 2026 `yoga` maju sembilan commit di atas `af5f315`, dan
`ridho` tidak punya commit di luarnya, sehingga `ridho` di-fast-forward
ke `b5b367a` dan di-push tanpa pemeriksaan kelengkapan. Seed membuang
`delete-jurnal-stok` (P24); permission diselaraskan lewat langkah di
atas, lalu `npm run db:indeks` dijalankan.
Pada 28 Oktober 2026 `nizar` maju 16 commit dan `yoga` 14 commit di atas
`b5b367a`, dan `nizar` `877e493` memuat seluruh `yoga` `57841d4`, sehingga
`ridho` di-fast-forward ke `877e493` dan di-push tanpa pemeriksaan
kelengkapan. Seed hanya menambah delapan izin pembelian per ruang (B116),
sehingga penyelarasan permission melewati langkah 2; sesudahnya
`npm run db:indeks` dijalankan.
Pada 30 Oktober 2026 `ridho` maju 75 commit di atas `877e493` ke
`0024eb9`, memuat `yoga` `f102c53`, sedangkan `nizar` tidak maju, sehingga
tidak ada yang perlu digabung. Dua migrasi backend dijalankan lebih dulu
(`locationID` shift dan pola roster, indeks lama, dan hari jadwal ganda),
lalu permission diselaraskan lewat langkah 1, 3, 4, dan 5 (160 nama,
Owner 157), dan `npm run db:indeks`
(`referensi/keputusan-penyesuaian-backend.md`).
Pada 4 November 2026 `nizar` maju 33 commit dan `yoga` 23 commit di atas
`ridho` `6c665b3`, dan `nizar` `4759208` memuat seluruh `yoga` `a07c0b1`,
sehingga `ridho` lokal di-fast-forward ke `4759208` tanpa pemeriksaan
kelengkapan dan tanpa di-push: pemilik proyek menetapkan backend hanya
diambil (fast-forward, atau merge beserta konflik bila ada), tanpa
perubahan lain. Langkah sesudah tarik kini tercatat di
`docs/pengembangan/status.md` backend: kedua seed, `db:indeks`,
`db:lokasi-penjualan`, `db:data-bawaan` (N6), dan `db:setup-toko-lama`
(Y2, P48). Seed menambah empat izin (164 nama, Owner 161), tanpa nama
dibuang.
Pada 5 November 2026 `nizar` maju 20 commit ke `aa978cc`, memuat seluruh
`yoga` `e37bf26` (18 commit), sehingga `ridho` lokal di-fast-forward ke
`aa978cc` tanpa di-push. Langkah sesudah tarik dijalankan kecuali
`db:setup-toko-lama` (mengulangnya ikut menandai akun pendaftar uji),
ditambah `db:plan-toko-gudang` yang baru (0 akun dinaikkan); seed tidak
berubah (164 nama, Owner 161) dan tidak ada data yang diisi.
Pada 6 November 2026 `nizar` maju 18 commit ke `4d221f5`, memuat seluruh
`yoga` `cec04de` (7 commit), sehingga `ridho` lokal di-fast-forward.
Langkah sesudah tarik tidak dijalankan: seed tidak mengubah daftar nama
izin, dan tidak ada model maupun skrip migrasi baru. Di atasnya
ditambahkan commit dokumen `c031bde` (paket AR26 untuk temuan audit A-06
milik Ridho), lalu `ridho` di-push ke `c031bde` atas perintah pemilik
proyek (`referensi/keputusan-penyesuaian-backend.md`).
Pada hari yang sama `yoga` maju 12 commit tepat di atas `c031bde` ke
`1584222`, sehingga `ridho` lokal di-fast-forward tanpa di-push. Seed
membuang lima izin `*-pengiriman-stok` (P56); permission diselaraskan
lewat langkah 1, 3, 4, dan 5 (159 nama, Owner 156), lalu
`npm run db:indeks`. Dua skrip migrasi baru tercatat di RUNBOOK backend
(`rapikanJamShift.js` dan `hapusFieldUsang.js`), dijalankan mode laporan
lebih dulu; hanya `hapusFieldUsang.js` yang diterapkan
(`referensi/keputusan-penyesuaian-backend.md`).
Pada 7 November 2026 `ridho` remote maju tujuh commit tepat di atas
`1584222` ke `d267f03` (AR26 sampai AR29, B263 sampai B266), sedangkan
`nizar` dan `yoga` tidak maju, sehingga `ridho` lokal sama dengan
remote. Seed tidak berubah; `db:indeks` dijalankan (wajib sejak AR27:
indeks unik `installationId` perangkat diganti), dan migrasi
`hapusPajakToko.js` dijalankan mode laporan lebih dulu
(`referensi/keputusan-penyesuaian-backend.md`).
Pada 8 November 2026 `yoga` maju 16 commit tepat di atas `d267f03` ke
`916e7df` (P61 sampai P64, B267 sampai B282), sedangkan `nizar` dan
`ridho` remote tidak maju, sehingga `ridho` lokal di-fast-forward tanpa
di-push. Seed dan indeks tidak berubah; migrasi baru `isiLokasiKerja.js`
mode laporan mengisi 0 pengguna, sehingga tidak diterapkan
(`referensi/keputusan-penyesuaian-backend.md`).
Pada hari yang sama `nizar` maju 28 commit ke `e9112a8`, memuat seluruh
`yoga` `1d3851d` (9 commit), sedangkan `ridho` lokal tidak punya commit
di luarnya, sehingga `ridho` lokal di-fast-forward tanpa di-push. Seed
tidak berubah; `db:indeks` membentuk indeks `PemakaianDiskon` per toko,
dan tidak ada skrip migrasi baru
(`referensi/keputusan-penyesuaian-backend.md`).
Pada 10 November 2026 `ridho` remote maju 18 commit di atas `e9112a8`
ke `0e43a6d`, lalu `yoga` maju delapan commit tepat di atasnya ke
`0bbd261`, sedangkan `nizar` tidak maju, sehingga `ridho` lokal
di-fast-forward tanpa di-push. Seed menambah empat izin
`*-barang-inventory` (163 nama, Owner 160) tanpa nama dibuang, dan
migrasi baru `izinBarangInventory.js` dijalankan sesudah kedua seed
(`referensi/keputusan-penyesuaian-backend.md`). Pada hari yang sama, atas
perintah pemilik proyek, dua catatan web ditambahkan di
`docs/pengembangan/klien.md` backend (`dd6bc98` omzet per metode
pembayaran dan `aeb6a52` stok keluar per penjualan), lalu `ridho`
di-push ke `aeb6a52`; sesudahnya keputusan bisnis Mesin Kasir MK15a
sampai MK17a dicatat di `f110c04` dan ikut di-push.
Pada 12 November 2026 `yoga` maju enam commit tepat di atas `f110c04` ke
`d6709a1` (P78, P79, B319 sampai B323), sedangkan `nizar` dan `ridho`
remote tidak maju, sehingga `ridho` lokal di-fast-forward tanpa di-push.
Seed dan skrip migrasi tidak berubah. Index baru jurnal stok
`{ tenantID, penjualanID }` dibentuk Mongoose saat backend menyala, bukan
oleh `npm run db:indeks` (skrip itu hanya menyelaraskan pelanggan, posisi,
kontrak kompensasi, perangkat, dan pemakaian diskon); keberadaannya
diperiksa lewat `getIndexes()` (`referensi/keputusan-penyesuaian-backend.md`).
Pada 16 November 2026 `ridho` remote maju 29 commit di atas `d6709a1` ke
`4a19be8` (Nizar K-08 sampai K-10 dan B324 sampai B329; Ridho P80 sampai
P82 dan B330 sampai B344), dan `ridho` lokal sudah sama dengannya;
`yoga` tidak maju, dan `nizar` `a79c087` (satu commit dokumen di
`docs/pengembangan/status.md`) belum masuk `ridho` dan tidak digabung,
karena akses backend sesi itu baca saja. Seed tidak berubah. Migrasi
baru `jamOperasionalToko.js` (P81, wajib sejak `2d2fb90`) dijalankan
pemilik proyek: mode laporan 7 toko tanpa jam, lalu `--terapkan`
membersihkan field lama ketujuhnya tanpa ada yang dipindah
(`referensi/keputusan-penyesuaian-backend.md`).
Pada 17 November 2026 `ridho` remote maju lima commit di atas `4a19be8`
ke `3570bd4`, termasuk gabungan `nizar` `a79c087` (`782ccde`): masa
tenggang rotasi refresh (P83, B345, butir 185) dan perangkat toko per
lokasi kerja (AR36, B346). `ridho` lokal sudah sama dengannya, dan
`nizar` serta `yoga` tidak punya commit di luarnya. Seed, indeks, dan
skrip migrasi tidak berubah; field baru `rotasiRefresh` di model akun
dan pengguna tanpa indeks, sehingga tidak ada langkah sesudah tarik
selain menyalakan ulang backend
(`referensi/keputusan-penyesuaian-backend.md`).
Pada 22 November 2026 `ridho` remote maju 21 commit di atas `2790fc7` ke
`1718030` (AR37 sampai AR44, B347 sampai B368), dan `ridho` lokal sudah
sama dengannya; `nizar` dan `yoga` tidak punya commit di luarnya. Seed
tidak mengubah daftar nama izin, model hanya menambah field opsional, dan
tidak ada skrip migrasi wajib, sehingga cukup menyalakan ulang backend.
Web menyesuaikan diri 23 November 2026
(`referensi/keputusan-penyesuaian-backend.md`).
Pada 26 November 2026 `ridho` remote maju 15 commit di atas `1718030`
ke `6478d29` (AR45 sampai AR51, B369 sampai B384), dan `ridho` lokal
sudah sama dengannya; `nizar` dan `yoga` tidak punya commit di luarnya.
Seed tidak berubah (tinjauan langkah 1: 163 nama, Owner 160); migrasi
baru `hapusPajakAset.js` dijalankan mode laporan, lalu diterapkan untuk
membuang satu field `assetID` dan dua index lama; index model baru
dibentuk saat backend menyala. Pekerjaan web dipetakan ke paket PW
(`referensi/antrean-web.md`, `referensi/keputusan-penyesuaian-backend.md`).
Pada 28 November 2026 `ridho` remote maju lima commit di atas `6478d29`
ke `c4aae0d` (AR53 sampai AR55, B385 dan B386), dan `ridho` lokal sudah
sama dengannya; `nizar` dan `yoga` tidak punya commit di luarnya. Seed
dan skrip migrasi tidak berubah; satu index parsial baru di sesi kasir
dibentuk saat backend menyala. Pemetaannya PW25
(`referensi/keputusan-penyesuaian-backend.md`).
Pada hari yang sama `ridho` remote maju delapan commit di atas `c4aae0d`
ke `7ca1e9c` (AR56 sampai AR59, B387), dan `ridho` lokal sudah sama
dengannya; `nizar` dan `yoga` tidak punya commit di luarnya. Seed,
model, dan skrip migrasi tidak berubah. Dependensi produksi naik patch
atau minor (R30), dan `node_modules` lokal sudah memuatnya. Pemetaannya
PW30, 29 November 2026 (`referensi/keputusan-penyesuaian-backend.md`).
Pada 30 November 2026 `ridho` remote maju 18 commit di atas `7ca1e9c`
ke `d4b8967` (AR32 dan AR59 sampai AR64, B388 sampai B390), dan `ridho`
lokal sudah sama dengannya; `nizar` dan `yoga` tidak punya commit di
luarnya. Seed tidak berubah; migrasi baru `tenggangAdmin.js` diterapkan
ke basis data lokal. Pemetaannya PW32
(`referensi/keputusan-penyesuaian-backend.md`).

Sejak 16 November 2026 Ridho, sebagai pemimpin tim backend, mengambil
alih seluruh pekerjaan backend di modul siapa pun sampai backend siap
produksi (`~/Documents/backend-js/docs/pemilik.md`). Tabel pemilik di bawah tetap
rujukan modul; perubahan Ridho di modul Yoga atau Nizar dicatat sebagai
pemberitahuan di `docs/pengembangan/status.md` backend.

Gabungan tanpa konflik belum tentu lengkap. Pada `92d4f27`, gabung
otomatis membuang lima bagian milik Nizar dari
`docs/pengembangan/klien.md` backend tanpa tanda konflik, karena bagian
itu sudah tertimpa di cabang `yoga`. Karena itu hasil gabungan
dibandingkan dengan kedua ujung cabang dan titik cabangnya sebelum
di-commit:

- tidak ada berkas dari salah satu sisi yang absen;
- tidak ada baris yang ditambahkan salah satu sisi sejak titik cabang
  yang hilang;
- baris lama yang diganti sisi lain berada di modul milik pengubahnya,
  dan yang berada di dokumen bersama dibaca satu per satu.

Sesudah itu suite test backend yang disentuh kedua sisi dijalankan,
permission basis data diselaraskan, dan suite e2e web penuh dijalankan.
Nomor B27 sampai B38 di `docs/pengembangan/klien.md` backend dipakai dua
kali dan dirujuk dengan pemiliknya, misalnya B36 (Yoga).

Keadaan per 7 Oktober 2026 (berkas pemilik di `yoga` `55328f1`):

| Pemilik | Nama git | Cakupan |
|---|---|---|
| Ridho | `Mr-Gahara` | Auth, sesi, RBAC, tenant, keamanan, deploy, SDM (absensi, shift, jadwal shift, pola roster, izin cuti, kontrak kompensasi), paket membership, serta `middleware/` dan `config/` |
| Yoga | `Yoga Pradana` | Inventaris, gudang, WMS (pengajuan stok, transfer stok, stock opname, jurnal stok), produk, pajak, beban operasional, kategori beban, dashboard |
| Nizar | `Nizar Khawarizmi` | Kasir dan uang toko (penjualan, pembayaran, metode pembayaran, diskon, akun kas, transfer saldo), pelanggan, membership, posisi, booking (sesi booking, aset, tipe aset, tarif), laporan |

`seeds/permissionSeed.js` tercatat belum ditentukan pemiliknya dan diubah
lebih dari satu orang, sehingga temuan tentang isi seed dialamatkan ke
pemilik modul yang memakai izinnya.

Yang dibaca di awal setiap penyesuaian, di setiap cabang, sebelum kontrak
dicocokkan atau laporan disusun:

- Berkas pemilik di atas: siapa memegang modul apa.
- `docs/pengembangan/status/<nama>.md`, diambil dari cabang pemiliknya:
  pekerjaan selesai dan utang yang sudah mereka ketahui.
- `docs/pengembangan/status.md` bagian Temuan untuk pemilik modul lain.
- `docs/pengembangan/klien.md`: status tiap butir laporan web
  (`Perlu diperbaiki`, `Perlu diputuskan`, `Menunggu verifikasi`,
  `Selesai`, `Bukan backend`, `Dicatat`) dan label B untuk perubahan yang
  perlu diteruskan ke klien.

```bash
BE=~/Documents/backend-js; git -C "$BE" fetch --all --quiet; for b in ridho nizar yoga; do echo "== $b $(git -C "$BE" rev-parse --short origin/$b)"; git -C "$BE" show origin/$b:docs/pengembangan/status/$b.md | cut -c1-200; done; git -C "$BE" show origin/yoga:docs/pemilik.md
```

Laporan disusun per pemilik, memakai nomor butir `kontrak/temuan.md`,
label B mereka bila ada, dan kosakata status di atas. Butir yang sudah
mereka catat cukup dirujuk. Laporan 7 Oktober 2026 adalah yang pertama
disusun dengan cara ini.

Laporan tidak mengulang temuan yang sudah diserahkan dan dicatat (pemilik
proyek, 8 Oktober 2026). Isinya hanya temuan baru, dan hasil pembuktian
atas perbaikan mereka, satu baris per butir. Butir lama yang masih
terbuka tidak ditulis ulang, juga tidak sebagai pengingat; bila perlu
disebut, cukup nomornya. Sebelum laporan disusun, setiap calon butir
dicocokkan dengan daftar laporan di bawah dan dengan
`docs/pengembangan/klien.md` backend. Bila tidak ada temuan baru maupun
pembuktian baru, tidak ada laporan yang dibuat.

Status butir `kontrak/temuan.md` ikut ditutup saat backend memperbaikinya,
dan dicocokkan dengan kode, bukan hanya dengan nomor web di
`docs/pengembangan/klien.md`: perbaikan sering tercatat dengan label B
atau AR tanpa nomor butir web, sehingga kolom status tertinggal. Pada
1 Desember 2026 sebelas butir (PW33) masih "Dilaporkan" walau sudah
diperbaiki sejak Oktober; `git log -S'<potongan kode>' -- <berkas>` di
backend menemukan commit perbaikannya, misalnya `VALID_TIPE` butir 96.
Pindai seluruh tabel, bukan butir berawalan "Dilaporkan" saja: PW33
melewatkan tujuh butir yang statusnya berupa catatan lama ("Dicatat",
"Per ... sebagian"), yang ditangkap PW34 dengan menyaring sel Status
yang tidak memuat kata penutup (`Tertutup`, `Selesai`, `Diperbaiki`,
`Terpenuhi`) lewat `awk -F'|'` atas kolom terakhir.

Label B ditulis di kode, commit, dan laporan hanya setelah dicocokkan
dengan barisnya di `docs/pengembangan/klien.md` backend. Paginasi stock
adjustment sempat ditulis B105 di `98054b8`, padahal B105 milik surat
jalan dan paginasi stock opname serta adjustment adalah B106
(dibetulkan di `0ca6764`).
