# Kontrak API: Endpoint

Sifat perubahan: **Jarang**: koreksi saat migrasi membuktikan perbedaan.

Endpoint yang dipanggil frontend beserta auth, permission, envelope, dan bentuk respons GET. Aturan umum dan keterbatasannya ada di `README.md`.

## 3. Endpoint yang dipakai frontend

Saat kontrak dibangkitkan, frontend memanggil 126 endpoint unik; 121 di antaranya didefinisikan backend. Backend memiliki 246 route secara keseluruhan (Lampiran A, `route-backend.md`). Audit ulang 22 September 2026 (frontend `580a1e1`, backend `9cd1439`): frontend memanggil 124 endpoint unik, 122 lewat `apiData`, `api`, dan `apiClient` dan 2 lewat `fetch` langsung untuk penyegaran sesi, seluruhnya ada di backend dan tercatat di tabel ini; lima baris `/bahan-baku` tinggal sebagai jejak, dan backend tetap memiliki 246 route. Audit itu sempat mencatat 247 dengan `POST /akun/owner/create-tenant`, padahal route itu dikomentari di `akunRoute.js` baris 74; `audit-endpoint.js` membaca baris komentar sampai diperbaiki pada 28 September 2026. Audit 27 September 2026 (frontend `365553f`, backend `00b9957`) dan 28 September 2026 (frontend `477f258` dan `45187b6`), serta 29 September 2026 (frontend `f99b7cf`, `dcc22e0`, `e2a0cfd`, `845c2cf`, dan `9ce288b`), menghasilkan angka yang sama. Audit 30 September 2026 (frontend `319bd99`) mencatat 125 panggilan unik, bertambah `PUT /location/:id` dari pengaturan gudang, seluruhnya ada di backend dan tercatat di tabel ini. Audit 30 September 2026 (frontend `b5a55c4`, backend `465b438`) tetap mencatat 125 panggilan unik: `GET /pembayaran` tidak dipanggil lagi, dan `PUT /pembayaran/:id` bertambah. Backend kini memiliki 243 route, dan dua panggilan halaman lama, `DELETE /diskon/:id` dan `DELETE /metodepembayaran/:id`, tidak ada lagi di backend (`temuan.md` butir 82). Audit 1 Oktober 2026 (frontend `3359497`) mencatat 124 panggilan unik: `DELETE /metodepembayaran/:id` tidak dipanggil lagi, dan keempat panggilan metode pembayaran kini lewat `features/metode-pembayaran/api.ts`. Audit 1 Oktober 2026 (frontend `e0aaeca`) tetap mencatat 124 panggilan unik: ketujuh panggilan pajak dan produk pajak kini lewat `features/pajak/api.ts`, dan tiga endpoint masih dipanggil `features/` sekaligus halaman lama (`GET /diskon`, `GET /pelanggan`, dan `PUT /pengguna/:id`). Audit 2 Oktober 2026 terhadap backend `yoga` `50eede7` menghasilkan angka yang sama: 243 route dan 124 panggilan unik, dengan `DELETE /diskon/:id` tetap satu-satunya panggilan tanpa route. Audit 2 Oktober 2026 (frontend `fcf2dd2`) mencatat 126 panggilan unik, bertambah `GET /tenant/:id` dan `PUT /tenant/:id` lewat `features/tenant/api.ts`. Audit 2 Oktober 2026 (frontend `d9365d3`) tetap mencatat 126 panggilan unik: keempat panggilan pelanggan kini lewat `features/pelanggan/api.ts`, dan dua endpoint masih dipanggil `features/` sekaligus halaman lama (`GET /diskon` dan `PUT /pengguna/:id`). Audit 2 Oktober 2026 (frontend `52c550e`) mencatat 125 panggilan unik: `DELETE /diskon/:id` tidak dipanggil lagi, ketiga panggilan diskon kini lewat `features/diskon/api.ts`, tidak ada lagi panggilan tanpa route backend, dan hanya `PUT /pengguna/:id` yang masih dipanggil `features/` sekaligus halaman lama. Audit 2 Oktober 2026 (frontend `57a7084`) tetap mencatat 125 panggilan unik: login akun dan login pengguna kini lewat `features/auth/api.ts` (`apiMentah`), detail dan ubah pengguna lewat `features/pengguna/api.ts`, kedua logout lewat `features/auth/api.ts`, dan tidak ada lagi endpoint yang dipanggil halaman lama. Audit 3 Oktober 2026 (frontend `c824f18`) mencatat 133 panggilan unik: bertambah delapan panggilan `/akun/admin/...` lewat `features/admin-akun/api.ts`, seluruhnya ada di backend, dan tetap tidak ada endpoint yang dipanggil halaman lama. Audit 3 Oktober 2026 (frontend `6a57d12`) mencatat 135 panggilan unik: bertambah `GET /akunkas/mutasi` dan `GET /akunkas/:id/ringkasan` lewat `features/akun-kas/api.ts`, keduanya ada di backend. Audit 3 Oktober 2026 (frontend `1bc76f4`) mencatat 136 panggilan unik: bertambah `PUT /akunkas/:id` lewat `features/akun-kas/api.ts`, ada di backend. Audit 4 Oktober 2026 (frontend `e53c016`) mencatat 139 panggilan unik: bertambah `GET` dan `POST /jurnaltransfer` serta `PUT /jurnaltransfer/:id` lewat `features/jurnal-transfer/api.ts`, seluruhnya ada di backend. Kolom "Dipakai di" diisi dari audit terakhir: berkas `features/` pemanggilnya, jumlah berkas halaman lama yang masih memanggil lewat `apiClient`, atau keterangan bila tidak dipanggil lagi. Audit 7 Oktober 2026 (frontend `729c16a`, cabang uji `54f787b`) mencatat 142 panggilan unik dan 243 route: bertambah `GET /akunkas/ringkasan` (`d23844a`) serta `GET` dan `PUT /sesibooking/:id` (`729c16a`), seluruhnya ada di backend; `POST /sesibooking/:id/checkin` tidak ada lagi dan tidak pernah dipakai web. Audit 8 Oktober 2026 (frontend `f573eeb`, backend `nizar` `8dc6211`) menghasilkan angka yang sama: 142 panggilan unik dan 243 route. Audit 11 Oktober 2026 (frontend `69869c1`, backend `ridho` `2dd57aa`) menghasilkan angka yang sama: 142 panggilan unik dan 243 route.

Seluruh path di bagian 3 sampai 5 dan Lampiran A ditulis relatif terhadap `/api`; contoh `/diskon` berarti `/api/diskon`. Kolom Permission berisi `-` bila route tidak memakai `checkPermission`. Kolom Envelope dan ID hanya terisi untuk GET yang diambil sampelnya.

### 3.1 Tabel endpoint per modul

#### `/absensi`

| Method | Path backend | Auth | Permission | Envelope | ID | Dipakai di |
|---|---|---|---|---|---|---|
| GET | `/absensi` | authPengguna | `read-absensi` | `{ page, limit, hasMore, data }` | - | `features/absensi/api.ts` (query `locationID`, `dari`, `sampai`, `penggunaID`, `page`, `limit`; B420; setiap absen memuat `dapatDikoreksi`, B424) |
| POST | `/absensi/manual` | authPengguna | `create-absensi` | `{ data, message }` | - | `features/absensi/api.ts` (JSON, waktu ISO berzona, `alasan` wajib; B421, B422) |
| GET | `/absensi/:id` | authPengguna | `read-absensi` atau pemilik absen | `{ data }` | - | `features/absensi/api.ts` (memuat `riwayatKoreksi` dan `dapatDikoreksi`; B424) |
| GET | `/absensi/:id/foto/:jenis` | authPengguna | sama dengan detail | berkas `image/webp` | - | `features/absensi/api.ts` (`jenis` `masuk` atau `selesai`; 404 bila tanpa foto atau sudah dihapus otomatis; B423) |
| PATCH | `/absensi/:id/koreksi` | authPengguna | `update-absensi` | `{ data, message }` | - | `features/absensi/api.ts` (hanya field yang berubah; B421, B422) |
| GET | `/absensi/monitoring` | authPengguna | `read-absensi` (B141) | `{ data }` | - | `features/absensi/api.ts` (query `tanggal` dan `locationID` lokasi ruang, B183; tanpa `locationID` seluruh staf toko) |

#### `/akun`

| Method | Path backend | Auth | Permission | Envelope | ID | Dipakai di |
|---|---|---|---|---|---|---|
| POST | `/akun/auth/login` | public | - | - | - | `features/auth/api.ts` |
| POST | `/akun/auth/register` | public | - | - | - | `features/auth/api.ts` (`versiSyarat` ikut bila `VERSI_SYARAT` terisi; PW109) |
| POST | `/akun/auth/verifikasi-email` | public | - | - | - | `features/auth/api.ts` (`{ email, otp }`; pembatas 10 per 15 menit per IP dan email; B232). Sejak `nizar` `1901cdc` (B248, A-01) backend mewajibkan `{ email, otp, password }` dengan aturan password daftar, password itu menjadi password akun, dan `tokenVersion` diganti; tanpa `password` dijawab 400 "Password baru wajib diisi." sebelum OTP diperiksa. Web mengirim password titipan daftar atau login sejak `efb05db`; tanpa titipan kode tidak dikirim dan halaman pindah ke login (`kontrak/temuan.md` butir 171) |
| POST | `/akun/auth/verifikasi-email/kirim` | public | - | - | - | `features/auth/api.ts` (`{ email }`, selalu 200; pembatas 5 per 15 menit; B232) |
| POST | `/akun/auth/lupa-password` | public | - | - | - | `features/auth/api.ts` (`{ email }`, selalu 200 dengan pesan yang sama; B217) |
| POST | `/akun/auth/reset-password` | public | - | - | - | `features/auth/api.ts` (`{ email, otp, passwordBaru }`; OTP salah dan email tak terdaftar 400 yang sama; memutus seluruh sesi akun; B217) |
| POST | `/akun/auth/refreshtoken` | public | - | - | - | 2 file (lewat `fetch`: `lib/apiClient.ts` dan `components/providers/session-provider.tsx`) |
| POST | `/akun/auth/logout` | public | - | - | - | `features/auth/api.ts` |
| GET | `/akun/syarat` | authPengguna | `read-akun` | `{ data, message }` | - | `features/syarat-layanan/api.ts` (hanya Owner, peran lain 403; `data` sama di ketiga endpoint syarat; AR117) |
| POST | `/akun/syarat/pengingat` | authPengguna | `read-akun` | `{ data, message }` | - | `features/syarat-layanan/api.ts` (hanya panggilan pertama per versi memulai 14 hari; AR117) |
| POST | `/akun/syarat/setujui` | authPengguna | `update-akun` | `{ data, message }` | - | `features/syarat-layanan/api.ts` (`{ versi }`; versi lain dari yang berlaku 409 `SYARAT_VERSI_BERUBAH`; AR117) |
| GET | `/akun/langganan` | authPengguna | `read-langganan` | `{ data, message }` | - | `features/langganan/api.ts` (`plan`, `status`, `aksesBerakhirPada`, `masaTenggangHari`; B229) |
| GET | `/akun/langganan/riwayat` | authPengguna | `read-langganan` | `{ cursorBerikutnya, data, message, total }` | `id` | `features/langganan/api.ts` (query `limit` dan `cursor`; dibaca lewat `apiMentah.get`; tanpa identitas admin dan `alasan`; B229) |
| GET | `/akun/me` | authAkun | - | `{ data, message }` | `id` | `features/setup/api.ts` (sebentuk data login akun; wizard membaca `daftarTenant[0].namaToko`; B240) |
| GET | `/akun/admin/all` | authAkun+adminOnly | - | `{ data, message, pagination }` | `id` | `features/admin-akun/api.ts` (query `cari`, `status`, `page`, `limit`, B177; `pagination` hanya bila `page` atau `limit` dikirim) |
| GET | `/akun/admin/users/:id` | authAkun+adminOnly | - | `{ data, message }` | `id` | `features/admin-akun/api.ts` (sebentuk item daftar, B176; id rusak 400, tidak ada 404) |
| POST | `/akun/admin/users` | authAkun+adminOnly | - | - | - | `features/admin-akun/api.ts` (`plan` opsional, bawaan Basic; Advanced dan Pro wajib `durasiBulan`; durasi 1, 3, 6, 12, 24; B213) |
| PUT | `/akun/admin/users/:id` | authAkun+adminOnly | - | - | - | `features/admin-akun/api.ts` |
| DELETE | `/akun/admin/users/:id` | authAkun+adminOnly | - | - | - | `features/admin-akun/api.ts` (password admin di body) |
| POST | `/akun/admin/users/:id/freeze` | authAkun+adminOnly | - | - | - | `features/admin-akun/api.ts` |
| POST | `/akun/admin/users/:id/unfreeze` | authAkun+adminOnly | - | - | - | `features/admin-akun/api.ts` |
| POST | `/akun/admin/users/:id/langganan` | authAkun+adminOnly | - | - | - | `features/admin-akun/api.ts` (`plan` opsional untuk ganti plan sekaligus, B213). Perpanjang yang bersamaan dengan perpanjang lain dijawab 409 "Langganan baru saja diubah permintaan lain. Muat ulang lalu coba lagi." (B251, L-01); web memuat ulang akun dan riwayatnya saat aksi langganan ditolak 409 (`a207fae`) |
| PUT | `/akun/admin/users/:id/plan` | authAkun+adminOnly | - | `{ data, message }` | `id` | `features/admin-akun/api.ts` (`{ plan, alasan? }`; masa akses tetap; plan yang sama 409; B213) |
| GET | `/akun/admin/users/:id/langganan` | authAkun+adminOnly | - | `{ cursorBerikutnya, data, message, total }` | `id` (B155) | `features/admin-akun/api.ts` (query `cursor`; dibaca lewat `apiMentah.get`; item memuat `oleh` atau null, serta `planSebelum` dan `planSesudah` sejak B213) |
| POST | `/akun/profil/otp` | authPengguna | `update-akun` | - | - | `features/akun-toko/api.ts` (`{ tujuan }`: `ubah-profil` atau `hapus-akun`; OTP aksi Owner, `modul/setup-akun.md` OA1a sampai OA12a; Dicatat 20 November 2026 (KT1a)) |
| PUT | `/akun/profil/update/:id` | authPengguna | `update-akun` | - | - | `features/akun-toko/api.ts` (ubah email atau password akun dengan OTP; Dicatat 20 November 2026 (KT1a)) |
| DELETE | `/akun/profil` | authPengguna | `update-akun` | - | - | `features/akun-toko/api.ts` (hapus akun dengan OTP; Dicatat 20 November 2026 (KT1a)) |

#### `/akunkas`

| Method | Path backend | Auth | Permission | Envelope | ID | Dipakai di |
|---|---|---|---|---|---|---|
| GET | `/akunkas` | authPengguna | `read-akunkas` | `{ data }` | `id` | `features/akun-kas/api.ts` |
| POST | `/akunkas` | authPengguna | `create-akunkas` | - | - | `features/akun-kas/api.ts` |
| PUT | `/akunkas/:id` | authPengguna | `update-akunkas` | `{ data }` | `id` | `features/akun-kas/api.ts` (ubah isian, nonaktifkan, dan aktifkan kembali; tulisan dibatasi 30 per menit per pengguna). Mengganti `tipeAkun` dari `Kas Fisik` pada akun yang dipetakan ke perangkat kasir dijawab 409 (B250, K-07); halaman ubah menampilkan pesan backend, belum dibuktikan karena web belum punya pemetaan perangkat |
| GET | `/akunkas/mutasi` | authPengguna | `read-akunkas` | `{ data, pagination }` | `id` | `features/akun-kas/api.ts` (query `page`, `limit`, `dari`, `sampai`, `akunKasID`, `arah`, dan `jenis`; jenis `SELISIH_KAS_MASUK` dan `SELISIH_KAS_KELUAR` dari sesi kasir sejak B228). `referensi.tipe` selisih kasir untuk baris baru `SesiKasirBuka` atau `SesiKasirTutup` sejak `nizar` `709b24f` (B247, K-02), baris lama tetap `SesiKasir`; web belum membaca `referensi.tipe` |
| GET | `/akunkas/:id/ringkasan` | authPengguna | `read-akunkas` | `{ data }` | - | `features/akun-kas/api.ts` (query `dari` dan `sampai`) |
| GET | `/akunkas/ringkasan` | authPengguna | `read-akunkas` | `{ data }` | - | `features/akun-kas/api.ts` (query `dari` dan `sampai`; gabungan seluruh akun kas, sejak `d23844a`) |

#### `/aset`

| Method | Path backend | Auth | Permission | Envelope | ID | Dipakai di |
|---|---|---|---|---|---|---|
| GET | `/aset` | authPengguna | - | `{ data }` | `id` | `features/aset/api.ts` |
| POST | `/aset` | authPengguna | `create-aset` | - | - | `features/aset/api.ts` |
| GET | `/aset/:id` | authPengguna | - | `{ data }` | `id` | `features/aset/api.ts` |
| PUT | `/aset/:id` | authPengguna | `update-aset` | - | - | `features/aset/api.ts` |
| DELETE | `/aset/:id` | authPengguna | `delete-aset` | - | - | `features/aset/api.ts` |

#### `/bahan-baku`

| Method | Path backend | Auth | Permission | Envelope | ID | Dipakai di |
|---|---|---|---|---|---|---|
| GET | `/bahan-baku` | tidak ada di backend | - | - | - | tidak dipanggil lagi, dibuang di `aab26f3` (`temuan.md` butir 1) |
| POST | `/bahan-baku` | tidak ada di backend | - | - | - | tidak dipanggil lagi, dibuang di `aab26f3` (`temuan.md` butir 1) |
| GET | `/bahan-baku/:param` | tidak ada di backend | - | - | - | tidak dipanggil lagi, dibuang di `aab26f3` (`temuan.md` butir 1) |
| PUT | `/bahan-baku/:param` | tidak ada di backend | - | - | - | tidak dipanggil lagi, dibuang di `aab26f3` (`temuan.md` butir 1) |
| DELETE | `/bahan-baku/:param` | tidak ada di backend | - | - | - | tidak dipanggil lagi, dibuang di `aab26f3` (`temuan.md` butir 1) |

#### `/bahanbaku`

| Method | Path backend | Auth | Permission | Envelope | ID | Dipakai di |
|---|---|---|---|---|---|---|
| GET | `/bahanbaku` | authPengguna | `read-bahan` | `{ data, success }` | `id` | `features/bahan-baku/api.ts` (tanpa `page` dan `limit`; sejak `d6709a1` keduanya opt-in dan menambah `pagination`, B323) |
| POST | `/bahanbaku` | authPengguna | `create-bahan` | - | - | `features/bahan-baku/api.ts` |
| GET | `/bahanbaku/:id` | authPengguna | `read-bahan` | `{ data, success }` | `id` | `features/bahan-baku/api.ts` |
| PUT | `/bahanbaku/:id` | authPengguna | `update-bahan` | - | - | `features/bahan-baku/api.ts` (`stok` 400 sejak `yoga` `1584222`, B259; form edit hanya mengirim nama dan satuan) |
| DELETE | `/bahanbaku/:id` | authPengguna | `delete-bahan` | - | - | `features/bahan-baku/api.ts` |

#### `/bebanoperasional`

| Method | Path backend | Auth | Permission | Envelope | ID | Dipakai di |
|---|---|---|---|---|---|---|
| GET | `/bebanoperasional` | authPengguna | `read-beban-operasional` | `{ data, pagination }` | `id` | `features/beban-operasional/api.ts` (query `page` dan `limit`, serta `akunKasID`, `kategoriBebanID`, `status`, `dari`, dan `sampai` bila diisi) |
| POST | `/bebanoperasional` | authPengguna | `create-beban-operasional` | `{ data }` | `id` | `features/beban-operasional/api.ts` |
| PUT | `/bebanoperasional/:id` | authPengguna | `update-beban-operasional` | `{ data }` | `id` | `features/beban-operasional/api.ts` (ubah keterangan dan kategori, dan VOID) |

#### `/dashboard`

| Method | Path backend | Auth | Permission | Envelope | ID | Dipakai di |
|---|---|---|---|---|---|---|
| GET | `/dashboard/gudang` | authPengguna | `read-dashboard-gudang` | `{ data, success }` | - | `features/dashboard-gudang/api.ts` (sejak `06581f3`; angka pengiriman, dan angka pengajuan sejak `74b6af4` setelah `kontrak/temuan.md` butir 149 ditutup) |

#### `/device`

| Method | Path backend | Auth | Permission | Envelope | ID | Dipakai di |
|---|---|---|---|---|---|---|
| GET | `/device/:userId` | authPengguna | `read-pengguna` | `{ data }` | `id` | tidak dipanggil lagi sejak `e1ea235` (MK3b: `GET /sesikasir/perangkat-toko`); sebelumnya `features/sesi-kasir/api.ts` |

#### `/diskon`

| Method | Path backend | Auth | Permission | Envelope | ID | Dipakai di |
|---|---|---|---|---|---|---|
| GET | `/diskon` | authPengguna | - | `{ data }` | `id` | `features/diskon/api.ts` |
| POST | `/diskon` | authPengguna | `create-diskon` | - | - | `features/diskon/api.ts` |
| PUT | `/diskon/:id` | authPengguna | `update-diskon` | - | - | `features/diskon/api.ts` |
| DELETE | `/diskon/:id` | authPengguna | `delete-diskon` | - | - | tidak dipanggil lagi sejak `1e05df6` (route tidak ada lagi di backend `465b438`; diskon dihentikan lewat `PUT` dengan `status`, `temuan.md` butir 82) |

#### `/inventory`

| Method | Path backend | Auth | Permission | Envelope | ID | Dipakai di |
|---|---|---|---|---|---|---|
| GET | `/inventory` | authPengguna | `read-inventory`, `read-inventory-gudang`, atau `read-inventory-outlet` | `{ count, data, success }` | `id` | `features/inventaris/api.ts` (tanpa `page` dan `limit`; sejak `d6709a1` keduanya opt-in dan menambah `pagination`, B322) |
| POST | `/inventory` | authPengguna | `create-inventory` | - | - | `features/inventaris/api.ts` |
| DELETE | `/inventory/:id` | authPengguna | `delete-inventory` | - | - | `features/inventaris/api.ts` |
| PATCH | `/inventory/:id/minimum-stok` | authPengguna | `update-inventory-minimum` | - | - | `features/inventaris/api.ts` |
| POST | `/inventory/:id/opname` | authPengguna | `opname-inventory` | - | - | `features/inventaris/api.ts` |

#### `/izincuti`

| Method | Path backend | Auth | Permission | Envelope | ID | Dipakai di |
|---|---|---|---|---|---|---|
| GET | `/izincuti` | authPengguna | `read-izin-cuti` | `{ data }` | `id` | `features/izin-cuti/api.ts` (query `status`, `dari`, dan `sampai` hari WIB, B160; query lain 400) |

#### `/jadwalshift`

| Method | Path backend | Auth | Permission | Envelope | ID | Dipakai di |
|---|---|---|---|---|---|---|
| GET | `/jadwalshift` | authPengguna | - (tanpa `read-jadwal-shift` hanya jadwal sendiri, B140) | `{ data, message, success }` | `id` | `features/jadwal/api.ts` (query `startDate`, `endDate`, dan `locationID` lokasi ruang, B184) |
| POST | `/jadwalshift` | authPengguna | `create-jadwal-shift` (B140) | - | - | `features/jadwal/api.ts` (seluruhnya ditolak 409, B147) |
| PUT | `/jadwalshift/:id` | authPengguna | `update-jadwal-shift` (B140) | - | - | `features/jadwal/api.ts` |
| DELETE | `/jadwalshift/:id` | authPengguna | `delete-jadwal-shift` (B140) | - | - | `features/jadwal/api.ts` |
| POST | `/jadwalshift/bulk` | authPengguna | `create-jadwal-shift` (B140) | - | - | `features/jadwal/api.ts` (seluruhnya ditolak 409, B147) |

#### `/jurnaltransfer`

| Method | Path backend | Auth | Permission | Envelope | ID | Dipakai di |
|---|---|---|---|---|---|---|
| GET | `/jurnaltransfer` | authPengguna | `read-jurnal-transfer` | `{ data, pagination }` | `id` | `features/jurnal-transfer/api.ts` (query `page`, `limit`, `akunKasID`, `status`, serta `dari` dan `sampai` sejak `8072214`) |
| GET | `/jurnaltransfer/:id` | authPengguna | `read-jurnal-transfer` | `{ data }` | `id` | `features/jurnal-transfer/api.ts` (rincian transfer dari tautan mutasi kas, `modul/keuangan.md` DN5a; Dicatat 20 November 2026 (KT1a)) |
| POST | `/jurnaltransfer` | authPengguna | `create-jurnal-transfer` | - | - | `features/jurnal-transfer/api.ts` |
| PUT | `/jurnaltransfer/:id` | authPengguna | `update-jurnal-transfer` | - | - | `features/jurnal-transfer/api.ts` (pembatalan lewat `status: "VOID"`; 409 untuk Pindah Dana buka kasir, `de0bf66`; sejak backend `c4aae0d` Batalkan tidak ditawarkan untuk `asal: "buka-kasir"`, MK20a) |

#### `/jurnalstok`

| Method | Path backend | Auth | Permission | Envelope | ID | Dipakai di |
|---|---|---|---|---|---|---|
| GET | `/jurnalstok` | authPengguna | `read-jurnal-stok` | `{ data, pagination }` | `_id`, `_id` bersarang | `features/jurnal-stok/api.ts` (`halaman` sejak `081d5dc`: `locationID`, `dari`, `sampai`, `tipeKoreksi`, `alasan`, `page`, dan `limit`; query lain dijawab 400, B102). Sejak backend `d6709a1` juga `penjualanID`, dan `alasan` menerima `Pembelian` serta `Penjualan` (B319) |

#### `/kategori`

| Method | Path backend | Auth | Permission | Envelope | ID | Dipakai di |
|---|---|---|---|---|---|---|
| GET | `/kategori` | authPengguna | `read-kategori` atau `akses-pos` (P76) | `{ data }` | `_id`, `_id` bersarang, `__v` | `features/kategori/api.ts` |
| POST | `/kategori` | authPengguna | `create-kategori` | - | - | `features/kategori/api.ts` |
| PUT | `/kategori/:id` | authPengguna | `update-kategori` | - | - | `features/kategori/api.ts` |
| DELETE | `/kategori/:id` | authPengguna | `delete-kategori` | - | - | `features/kategori/api.ts` |

#### `/kategoribeban`

| Method | Path backend | Auth | Permission | Envelope | ID | Dipakai di |
|---|---|---|---|---|---|---|
| GET | `/kategoribeban` | authPengguna | `read-kategori-beban` | `{ data }` | `_id` | `features/kategori-beban/api.ts` |
| POST | `/kategoribeban` | authPengguna | `create-kategori-beban` | `{ data }` | `_id` | `features/kategori-beban/api.ts` |
| PUT | `/kategoribeban/:id` | authPengguna | `update-kategori-beban` | `{ data }` | `_id` | `features/kategori-beban/api.ts` |
| DELETE | `/kategoribeban/:id` | authPengguna | `delete-kategori-beban` | - | - | `features/kategori-beban/api.ts` |

#### `/laporan`

| Method | Path backend | Auth | Permission | Envelope | ID | Dipakai di |
|---|---|---|---|---|---|---|
| GET | `/laporan/laba-rugi` | authPengguna | `read-laporan` | `{ data, message, success }` | - | `features/laporan/api.ts` |
| GET | `/laporan/arus-kas` | authPengguna | `read-laporan` | `{ data, message, ringkasan, success }` | - | `features/laporan/api.ts` (baris per periode di `data`, `ringkasan` di samping envelope; unduhan berkas lewat `apiClient.unduh` dengan query `format`; `modul/keuangan.md` LR3a sampai LR6a; Dicatat 20 November 2026 (KT1a)) |

#### `/location`

| Method | Path backend | Auth | Permission | Envelope | ID | Dipakai di |
|---|---|---|---|---|---|---|
| GET | `/location` | authPengguna | `read-location` | `{ data, success }` | `id` | `features/inventaris/api.ts` |
| POST | `/location` | authPengguna | `create-location` | - | - | `features/inventaris/api.ts` |
| GET | `/location/current` | authPengguna | `read-location` | `{ data, success }` | `id` | `features/inventaris/api.ts` |
| PUT | `/location/:id` | authPengguna | `update-location` | - | - | `features/inventaris/api.ts` |

#### `/membership`

| Method | Path backend | Auth | Permission | Envelope | ID | Dipakai di |
|---|---|---|---|---|---|---|
| GET | `/membership` | authPengguna | `read-membership` | `{ data }` (`pagination` bila query `page`) | `id` | `features/membership/api.ts` (tanpa paginasi; `modul/pelanggan-diskon.md` MB1a sampai MB3a; Dicatat 20 November 2026 (KT1a)) |
| POST | `/membership` | authPengguna | `create-membership` | - | - | `features/membership/api.ts` (Dicatat 20 November 2026 (KT1a)) |
| PUT | `/membership/:id` | authPengguna | `update-membership` | - | - | `features/membership/api.ts` (Dicatat 20 November 2026 (KT1a)) |
| DELETE | `/membership/:id` | authPengguna | `delete-membership` | - | - | `features/membership/api.ts` (Dicatat 20 November 2026 (KT1a)) |

#### `/metodepembayaran`

| Method | Path backend | Auth | Permission | Envelope | ID | Dipakai di |
|---|---|---|---|---|---|---|
| GET | `/metodepembayaran` | authPengguna | - | `{ data }` | `id` | `features/metode-pembayaran/api.ts` (query `showAll=true` untuk halaman kelola, tanpa query untuk pilihan kasir) |
| POST | `/metodepembayaran` | authPengguna | `create-metode-pembayaran` | - | - | `features/metode-pembayaran/api.ts` |
| GET | `/metodepembayaran/:id` | authPengguna | - | `{ data }` | `id` | `features/metode-pembayaran/api.ts` |
| PUT | `/metodepembayaran/:id` | authPengguna | `update-metode-pembayaran` | - | - | `features/metode-pembayaran/api.ts` |
| DELETE | `/metodepembayaran/:id` | authPengguna | `delete-metode-pembayaran` | - | - | tidak dipanggil lagi sejak `3359497` (route tidak ada lagi di backend `465b438`; metode dihentikan lewat `PUT` dengan `isActive`, `temuan.md` butir 82) |

#### `/pajak`

| Method | Path backend | Auth | Permission | Envelope | ID | Dipakai di |
|---|---|---|---|---|---|---|
| GET | `/pajak` | authPengguna | `read-pajak` atau `akses-pos` | `{ data, success }` | `_id` | `features/pajak/api.ts` |
| POST | `/pajak` | authPengguna | `create-pajak` | - | - | `features/pajak/api.ts` |
| PUT | `/pajak/:id` | authPengguna | `update-pajak` | - | - | `features/pajak/api.ts` |
| DELETE | `/pajak/:id` | authPengguna | `delete-pajak` | - | - | `features/pajak/api.ts` |

#### `/paketmembership`

| Method | Path backend | Auth | Permission | Envelope | ID | Dipakai di |
|---|---|---|---|---|---|---|
| GET | `/paketmembership` | authPengguna | `read-paket-membership` | `{ data }` | `id` | `features/membership/api.ts` (Dicatat 20 November 2026 (KT1a)) |
| POST | `/paketmembership` | authPengguna | `create-paket-membership` | - | - | `features/membership/api.ts` (Dicatat 20 November 2026 (KT1a)) |
| PUT | `/paketmembership/:id` | authPengguna | `update-paket-membership` | - | - | `features/membership/api.ts` (Dicatat 20 November 2026 (KT1a)) |
| DELETE | `/paketmembership/:id` | authPengguna | `delete-paket-membership` | - | - | `features/membership/api.ts` (Dicatat 20 November 2026 (KT1a)) |

#### `/pelanggan`

| Method | Path backend | Auth | Permission | Envelope | ID | Dipakai di |
|---|---|---|---|---|---|---|
| GET | `/pelanggan` | authPengguna | `read-pelanggan` | `{ data }` | `id` | `features/pelanggan/api.ts` (tanpa query; backend menerima `q`, `tipePelanggan`, `page`, dan `limit`, dan menolak query lain dengan 400) |
| POST | `/pelanggan` | authPengguna | `create-pelanggan` | - | - | `features/pelanggan/api.ts` |
| PUT | `/pelanggan/:id` | authPengguna | `update-pelanggan` | - | - | `features/pelanggan/api.ts` (pelanggan `isBawaan` hanya boleh diubah namanya, field lain 400; B218) |
| DELETE | `/pelanggan/:id` | authPengguna | `delete-pelanggan` | - | - | `features/pelanggan/api.ts` (pelanggan `isBawaan` 409, B218) |

#### `/pembayaran`

| Method | Path backend | Auth | Permission | Envelope | ID | Dipakai di |
|---|---|---|---|---|---|---|
| GET | `/pembayaran` | authPengguna | `read-pembayaran` | `{ data }` | `id` | tidak dipanggil lagi sejak `b85c2bd` (riwayat dibaca dari detail penjualan, `temuan.md` butir 43) |
| POST | `/pembayaran` | authPengguna | `create-pembayaran` | - | - | `features/pembayaran/api.ts` (header `x-idempotency-key` sejak `26093b0`, keputusan RH1a) |
| PUT | `/pembayaran/:id` | authPengguna | `update-pembayaran` | - | - | `features/pembayaran/api.ts` (pembatalan lewat `status: "VOID"`) |

#### `/pembelianstok`

| Method | Path backend | Auth | Permission | Envelope | ID | Dipakai di |
|---|---|---|---|---|---|---|
| GET | `/pembelianstok` | authPengguna | `read-pembelian-stok`, `read-pembelian-stok-outlet`, atau `read-pembelian-stok-gudang` (B116) | `{ data, pagination }` | `id` | `features/pembelian-stok/api.ts` (query `page` dan `limit` 1 sampai 100, serta `dari`, `sampai`, `akunKasID`, `locationID`, `bahanBakuID`, dan `supplier`; query lain ditolak 400). Daftar per ruang mengirim `locationID` ruangnya; Belanja Stok tanpa `locationID` dan mengambil seluruh halaman `limit=100` untuk ringkasan (`e073a9d`) |
| POST | `/pembelianstok` | authPengguna | `create-pembelian-stok`, `create-pembelian-stok-outlet`, atau `create-pembelian-stok-gudang` (B116) | `{ data }` | `id` | `features/pembelian-stok/api.ts` (`09c931e`) |
| GET | `/pembelianstok/:id` | authPengguna | `read-pembelian-stok`, `read-pembelian-stok-outlet`, atau `read-pembelian-stok-gudang` (B116) | `{ data }` | `id` | `features/pembelian-stok/api.ts` |
| PUT | `/pembelianstok/:id` | authPengguna | `update-pembelian-stok`, `update-pembelian-stok-outlet`, atau `update-pembelian-stok-gudang` (B116) | `{ data }` | `id` | `features/pembelian-stok/api.ts` (`1e4f042`) |
| DELETE | `/pembelianstok/:id` | authPengguna | `delete-pembelian-stok`, `delete-pembelian-stok-outlet`, atau `delete-pembelian-stok-gudang` (B116) | - | - | `features/pembelian-stok/api.ts` (`1e4f042`; 409 bila stoknya sudah terpakai) |

#### `/pengajuanstok`

| Method | Path backend | Auth | Permission | Envelope | ID | Dipakai di |
|---|---|---|---|---|---|---|
| GET | `/pengajuanstok` | authPengguna | `read-pengajuan-stok` | `{ data, success }` | `id` | `features/pengajuan-stok/api.ts` (query `status`, `locationID`) |
| POST | `/pengajuanstok` | authPengguna | `create-pengajuan-stok` | - | - | `features/pengajuan-stok/api.ts` |
| GET | `/pengajuanstok/:id` | authPengguna | `read-pengajuan-stok` | `{ data, success }` | `id` | `features/pengajuan-stok/api.ts` |
| PUT | `/pengajuanstok/:id` | authPengguna | `update-pengajuan-stok` | - | - | `features/pengajuan-stok/api.ts` (hanya `DRAFT` sejak `yoga` `1584222`, B255) |
| PATCH | `/pengajuanstok/:id/approve` | authPengguna | `approve-pengajuan-stok` | - | - | `features/pengajuan-stok/api.ts` |
| PATCH | `/pengajuanstok/:id/reject` | authPengguna | `reject-pengajuan-stok` | - | - | `features/pengajuan-stok/api.ts` |
| PATCH | `/pengajuanstok/:id/submit` | authPengguna | `update-pengajuan-stok` | - | - | `features/pengajuan-stok/api.ts` |

#### `/pengguna`

| Method | Path backend | Auth | Permission | Envelope | ID | Dipakai di |
|---|---|---|---|---|---|---|
| GET | `/pengguna` | authPengguna | `read-pengguna` | `{ data, message, total }` | `id` | `features/pengguna/api.ts` |
| GET | `/pengguna/:id` | authPengguna | `read-pengguna`, atau diri sendiri tanpa izin (`checkPermissionOrSelf`) | `{ data, message }` | `id` | `features/pengguna/api.ts` |
| PUT | `/pengguna/:id` | authPengguna | `update-pengguna`, atau diri sendiri tanpa izin (`checkPermissionOrSelf`) | - | - | `features/pengguna/api.ts` |
| DELETE | `/pengguna/:id` | authPengguna | `delete-pengguna` | - | - | `features/pengguna/api.ts` |
| POST | `/pengguna/pin-login` | authAkun | - | - | - | `features/auth/api.ts` |
| POST | `/pengguna/reset-pin-owner/otp` | authAkun | - | - | - | `features/auth/api.ts` (token akun; OA1a sampai OA12a; Dicatat 20 November 2026 (KT1a)) |
| POST | `/pengguna/reset-pin-owner` | authAkun | - | - | - | `features/auth/api.ts` (`{ password, pinBaru, otp }`, token akun; Dicatat 20 November 2026 (KT1a)) |
| POST | `/pengguna/register-owner` | authAkun | - | `{ accessToken, data, message, refreshToken, success }` | `id` | `features/setup/api.ts` (`{ nama, pin }` tanpa `installationId`: Owner web dan app; `accessToken` tingkat atas dipakai sebagai sesi pengguna; cookie refresh pengguna dipasang; B219) |
| POST | `/pengguna/pin-logout` | authPengguna | - | - | - | `features/auth/api.ts` |
| POST | `/pengguna/pin-refresh` | public | - | - | - | 2 file (lewat `fetch`: `lib/apiClient.ts` dan `components/providers/session-provider.tsx`) |
| POST | `/pengguna/register-pengguna` | authPengguna | `create-pengguna` | - | - | `features/pengguna/api.ts` |

#### `/penjualan`

| Method | Path backend | Auth | Permission | Envelope | ID | Dipakai di |
|---|---|---|---|---|---|---|
| GET | `/penjualan` | authPengguna | `read-penjualan` | `{ data, pagination }` | `id`, `_id` bersarang | `features/penjualan/api.ts` (query `page` dan `limit` 10, 20, 50, atau 100, serta `sort` dan `order` sejak `a4304ce`, `temuan.md` butir 83, serta `locationID` lingkup outlet sejak `20c026b`, butir 144) |
| POST | `/penjualan` | authPengguna | `create-penjualan` | - | - | `features/penjualan/api.ts` |
| GET | `/penjualan/:id` | authPengguna | `read-penjualan` | `{ data }` | `id`, `_id` bersarang | `features/penjualan/api.ts` |
| PUT | `/penjualan/:id` | authPengguna | `update-penjualan` | - | - | `features/penjualan/api.ts` |
| DELETE | `/penjualan/:id` | authPengguna | `delete-penjualan` | - | - | `features/penjualan/api.ts` |

#### `/permission`

| Method | Path backend | Auth | Permission | Envelope | ID | Dipakai di |
|---|---|---|---|---|---|---|
| GET | `/permission` | authEither | - | `{ data, message }` | `_id`, `__v` | `features/role/api.ts` |

#### `/polaroster`

| Method | Path backend | Auth | Permission | Envelope | ID | Dipakai di |
|---|---|---|---|---|---|---|
| GET | `/polaroster` | authPengguna | `read-pola-roster` (B139) | `{ data, message, success }` | `id` | `features/pola-roster/api.ts` (query `locationID`, B168) |
| POST | `/polaroster` | authPengguna | `create-pola-roster` (B139) | - | - | `features/pola-roster/api.ts` (`locationID` wajib, B168) |
| PUT | `/polaroster/:id` | authPengguna | `update-pola-roster` (B139) | - | - | `features/pola-roster/api.ts` |
| DELETE | `/polaroster/:id` | authPengguna | `delete-pola-roster` (B139) | - | - | `features/pola-roster/api.ts` |

#### `/produk`

| Method | Path backend | Auth | Permission | Envelope | ID | Dipakai di |
|---|---|---|---|---|---|---|
| GET | `/produk` | authPengguna | `read-produk` atau `akses-pos` | `{ data, success }` | `_id` | `features/produk/api.ts` (tanpa `page` dan `limit`; sejak `d6709a1` keduanya opt-in dan menambah `pagination`, B321) |
| POST | `/produk` | authPengguna | `create-produk` | - | - | `features/produk/api.ts` |
| GET | `/produk/:id` | authPengguna | `read-produk` atau `akses-pos` | `{ data, success }` | `_id` | `features/produk/api.ts` |
| PUT | `/produk/:id` | authPengguna | `update-produk` | - | - | `features/produk/api.ts` (sejak `yoga` `1584222` hanya field di daftar validator, field lain 400 `{ errors }` (B261); galat validasi `{ message, errors }` dan nama bentrok 409 (B252)) |
| DELETE | `/produk/:id` | authPengguna | `delete-produk` | - | - | `features/produk/api.ts` |

#### `/produkpajak`

| Method | Path backend | Auth | Permission | Envelope | ID | Dipakai di |
|---|---|---|---|---|---|---|
| POST | `/produkpajak` | authPengguna | `update-produk` | - | - | `features/pajak/api.ts` |
| GET | `/produkpajak/:targetid` | authPengguna | `read-pajak`, `read-produk`, atau `akses-pos` | - | - | `features/pajak/api.ts` |
| DELETE | `/produkpajak/:id` | authPengguna | `update-produk` | - | - | `features/pajak/api.ts` |

#### `/role`

| Method | Path backend | Auth | Permission | Envelope | ID | Dipakai di |
|---|---|---|---|---|---|---|
| GET | `/role` | authPengguna | `read-role` | `{ data, message, total }` | `id` | `features/role/api.ts` |
| POST | `/role` | authPengguna | `create-role` | - | - | `features/role/api.ts` |
| GET | `/role/:id` | authPengguna | `read-role` | `{ data, message }` | `id` | `features/role/api.ts` |
| PUT | `/role/:id` | authPengguna | `update-role` | - | - | `features/role/api.ts` |
| DELETE | `/role/:id` | authPengguna | `delete-role` | - | - | `features/role/api.ts` |

#### `/sesibooking`

| Method | Path backend | Auth | Permission | Envelope | ID | Dipakai di |
|---|---|---|---|---|---|---|
| GET | `/sesibooking` | authPengguna | `read-booking` | `{ data }` | `id`, `_id` bersarang | `features/sesi-booking/api.ts` (query `tanggal`, cache per tanggal, `temuan.md` butir 57) |
| POST | `/sesibooking` | authPengguna | `create-booking` | - | - | `features/sesi-booking/api.ts` |
| GET | `/sesibooking/:id` | authPengguna | `read-booking` | - | - | `features/sesi-booking/api.ts` (dimuat detail penjualan per booking, sejak `729c16a`) |
| PUT | `/sesibooking/:id` | authPengguna | `update-booking` | - | - | `features/sesi-booking/api.ts` (hanya `{ status: "Selesai" }`, keputusan NZ7a) |

#### `/sesikasir`

| Method | Path backend | Auth | Permission | Envelope | ID | Dipakai di |
|---|---|---|---|---|---|---|
| GET | `/sesikasir` | authPengguna | `read-sesi-kasir` | `{ data, pagination }` | `id` | `features/sesi-kasir/api.ts` (query `status`, `installationId`, `dari`, `sampai`, `page`, `limit`; selalu berhalaman, bawaan 20 baris, maksimal 100; parameter lain 400) |
| GET | `/sesikasir/:id` | authPengguna | `read-sesi-kasir` | `{ data }` | `id` | `features/sesi-kasir/api.ts` (dengan `ringkasan` tunai selama sesi; `periodeKasirID` B376, `pindahDanaBuka { jurnalTransferID, akunKasTujuanID, akunKasTujuan, jumlah }` atau null B371; dibaca rincian sesi, MK18a) |
| POST | `/sesikasir/:id/tutup` | authPengguna | `kelola-perangkat-kasir` | `{ data, message }` | `id` | `features/sesi-kasir/api.ts` (`{ nominal, catatan? }`; hitung buta, respons tanpa angka, ditambah `periode { id, status }` atau null (B376, tipe `HasilTutupKasir`); 400 catatan wajib bila selisih tanpa catatan; 10 per menit per pengguna) |
| GET | `/sesikasir/perangkat` | authPengguna | `kelola-perangkat-kasir` | `{ data }` | `id` | `features/sesi-kasir/api.ts` |
| GET | `/sesikasir/periode` | authPengguna | `read-sesi-kasir` atau `buka-tutup-kasir` | `{ data, pagination }` | `id` | `features/sesi-kasir/api.ts` (daftar periode laporan tutup kasir, B375; query `status`, `locationID`, `dari`, `sampai`, `page`, `limit`; terbaru di atas; tanpa `laporan`) |
| GET | `/sesikasir/periode/:id` | authPengguna | `read-sesi-kasir` atau `buka-tutup-kasir` | `{ data }` | `id` | `features/sesi-kasir/api.ts` (detail beserta `laporan`, null selama BUKA; `?format=pdf` atau `xlsx` hanya `read-sesi-kasir`, dipanggil `unduhPeriode` sejak PW12; 409 bila BUKA) |
| GET | `/sesikasir/perangkat-toko` | authPengguna | `kelola-perangkat-kasir` | `{ data }` | `installationId` | `features/sesi-kasir/api.ts` (pilihan perangkat se-toko, `modul/keuangan.md` MK3b, menggantikan `GET /device/:userId`; Dicatat 20 November 2026 (KT1a)) |
| POST | `/sesikasir/perangkat` | authPengguna | `kelola-perangkat-kasir` | `{ data, message }` | `id` | `features/sesi-kasir/api.ts` (upsert per `installationId`: `{ installationId, akunKasID, namaPerangkat }`; 404 perangkat bukan milik toko, 409 sesi terbuka atau laci dipakai mesin lain) |
| DELETE | `/sesikasir/perangkat/:id` | authPengguna | `kelola-perangkat-kasir` | - | - | `features/sesi-kasir/api.ts` (409 selama sesi terbuka) |

#### `/shift`

| Method | Path backend | Auth | Permission | Envelope | ID | Dipakai di |
|---|---|---|---|---|---|---|
| GET | `/shift` | authPengguna | `read-shift` (B139) | `{ data, message, success }` | `id` | `features/shift/api.ts` (query `locationID`, B168) |
| POST | `/shift` | authPengguna | `create-shift` (B139) | - | - | `features/shift/api.ts` (`locationID` wajib, B168) |
| PUT | `/shift/:id` | authPengguna | `update-shift` (B139) | - | - | `features/shift/api.ts` |
| DELETE | `/shift/:id` | authPengguna | `delete-shift` (B139) | - | - | `features/shift/api.ts` (menonaktifkan) |

#### `/stockopname`

| Method | Path backend | Auth | Permission | Envelope | ID | Dipakai di |
|---|---|---|---|---|---|---|
| GET | `/stockopname` | authPengguna | `read-stock-opname` | - | - | `features/stock-opname/api.ts` (query `status` dan `locationID`, divalidasi `validateOpnameQuery` di service; bentuk item di 3.3) |
| POST | `/stockopname` | authPengguna | `create-stock-opname` | - | - | `features/stock-opname/api.ts` |
| GET | `/stockopname/:id` | authPengguna | `read-stock-opname` | - | - | `features/stock-opname/api.ts` |
| PATCH | `/stockopname/:id/approve` | authPengguna | `review-stock-opname` | - | - | `features/stock-opname/api.ts` |
| PATCH | `/stockopname/:id/cancel` | authPengguna | `review-stock-opname` | - | - | `features/stock-opname/api.ts` |
| PATCH | `/stockopname/:id/items` | authPengguna | `submit-stock-opname` | - | - | `features/stock-opname/api.ts` |
| PATCH | `/stockopname/:id/reject` | authPengguna | `review-stock-opname` | - | - | `features/stock-opname/api.ts` |
| PATCH | `/stockopname/:id/submit` | authPengguna | `submit-stock-opname` | - | - | `features/stock-opname/api.ts` |
| GET | `/stockopname/adjustments` | authPengguna | `read-stock-adjustment`, `read-stock-adjustment-outlet`, atau `read-stock-adjustment-gudang` | `{ count, data, success }` | `id` | `features/stock-adjustment/api.ts` (query `locationID`, disaring backend) |
| GET | `/stockopname/adjustments/:id` | authPengguna | `read-stock-adjustment`, `read-stock-adjustment-outlet`, atau `read-stock-adjustment-gudang` | `{ data, success }` | `id` | `features/stock-adjustment/api.ts` |

#### `/tarif`

| Method | Path backend | Auth | Permission | Envelope | ID | Dipakai di |
|---|---|---|---|---|---|---|
| GET | `/tarif` | authPengguna | - | `{ data }` | `id` | `features/tarif/api.ts` |
| POST | `/tarif` | authPengguna | `create-tarif` | - | - | `features/tarif/api.ts` |
| GET | `/tarif/:id` | authPengguna | - | `{ data }` | `id` | `features/tarif/api.ts` |
| PUT | `/tarif/:id` | authPengguna | `update-tarif` | - | - | `features/tarif/api.ts` |
| DELETE | `/tarif/:id` | authPengguna | `delete-tarif` | - | - | `features/tarif/api.ts` |

#### `/setup`

| Method | Path backend | Auth | Permission | Envelope | ID | Dipakai di |
|---|---|---|---|---|---|---|
| GET | `/setup/status` | authAkun | - | `{ data, message }` | - | `features/setup/api.ts` (`adaToko`, `plan`, `inti`, `fitur`, dan sebelas `langkah`; B220) |

#### `/tenant`

| Method | Path backend | Auth | Permission | Envelope | ID | Dipakai di |
|---|---|---|---|---|---|---|
| POST | `/tenant` | authAkun | - | `{ data, message }` | `id` | `features/setup/api.ts` (`{ namaToko }`; `data.accessToken` akun baru membawa `tenantID`; cookie refresh akun dipasang di path `/`) |
| GET | `/tenant/:id` | authPengguna | - | - | - | `features/tenant/api.ts` |
| PUT | `/tenant/:id` | authPengguna | `update-tenant` | - | - | `features/tenant/api.ts` |
| PUT | `/tenant/:id/logo` | authPengguna | `update-tenant` | - | - | `features/tenant/api.ts` (multipart lewat `apiClient.unggah`, satu berkas di field `logo`; Dicatat 20 November 2026 (KT1a)) |
| DELETE | `/tenant/:id/logo` | authPengguna | `update-tenant` | - | - | `features/tenant/api.ts` (Dicatat 20 November 2026 (KT1a)) |
| GET | `/tenant/:id/logo/:namaFile` | authPengguna | - | berkas | - | `features/tenant/api.ts` (lewat `apiClient.unduh` dengan `logoUrl` dari respons tenant, bukan `<img src>`; Dicatat 20 November 2026 (KT1a)) |

#### `/tipeaset`

| Method | Path backend | Auth | Permission | Envelope | ID | Dipakai di |
|---|---|---|---|---|---|---|
| GET | `/tipeaset` | authPengguna | - | `{ data }` | `id` | `features/tipe-aset/api.ts` |
| POST | `/tipeaset` | authPengguna | `create-tipe-aset` | - | - | `features/tipe-aset/api.ts` |
| GET | `/tipeaset/:id` | authPengguna | - | `{ data }` | `id` | `features/tipe-aset/api.ts` |
| PUT | `/tipeaset/:id` | authPengguna | `update-tipe-aset` | - | - | `features/tipe-aset/api.ts` |
| DELETE | `/tipeaset/:id` | authPengguna | `delete-tipe-aset` | - | - | `features/tipe-aset/api.ts` |

#### `/transferstok`

| Method | Path backend | Auth | Permission | Envelope | ID | Dipakai di |
|---|---|---|---|---|---|---|
| GET | `/transferstok` | authPengguna | `read-transfer-stok` | `{ count, data, pagination, success }` bila query `page` (`totalPages` 0 bila kosong; respons nyata 20 November 2026), tanpa `page` `{ count, data, success }` | `id` | `features/transfer-stok/api.ts` (selalu berhalaman: daftar surat jalan dengan `status`, `dariTipeLokasi`, dan `cari`; Penerimaan dan Pengiriman sejak TS2a dengan `status=DIKIRIM`, `dariLocationID` atau `dariTipeLokasi`, `keLocationID` atau `keTipeLokasi`, dan `cari`; B105, B108, B109, `temuan.md` butir 33; dicatat 20 November 2026) |
| POST | `/transferstok` | authPengguna | `create-transfer-stok` | - | - | `features/transfer-stok/api.ts` |
| GET | `/transferstok/:id` | authPengguna | `read-transfer-stok` | `{ data, success }` | `id` | `features/transfer-stok/api.ts` |
| PUT | `/transferstok/:id` | authPengguna | `create-transfer-stok` | - | - | `features/transfer-stok/api.ts` |
| PATCH | `/transferstok/:id/batal` | authPengguna | `cancel-transfer-stok` | - | - | `features/transfer-stok/api.ts` |
| PATCH | `/transferstok/:id/kirim` | authPengguna | `approve-transfer-stok` | - | - | `features/transfer-stok/api.ts` |
| PATCH | `/transferstok/:id/terima` | authPengguna | `receive-transfer-stok` | - | - | `features/transfer-stok/api.ts` |

### 3.2 Status sampel GET yang tidak berhasil

- `GET /bahan-baku`: 404 Not Found (route tidak ada di backend; frontend berhenti memanggilnya di `aab26f3`)
- `GET /shift`: 500 Cannot access 'data' before initialization, hanya bila tanpa query apa pun (`shiftService.getAll` baris 21 sampai 28, `temuan.md` butir 8). Tidak terjadi lagi: respons nyata 20 November 2026 tanpa query 200 (backend `2790fc7`, KT1a)

### 3.3 Bentuk item respons GET

Kunci item pertama (atau objek detail) pada sampel respons. Objek bertingkat ditulis `nama{kunci}`, array ditulis `nama[]`.

- `GET /absensi/monitoring`: daftar[], ringkasan{belumAbsen, sudahAbsen, totalStaf}, tanggal (controller memeriksa `read-absensi` sendiri dan menjawab 403 tanpa izin; service memuat seluruh staf aktif tenant tanpa pemisah ruang, `temuan.md` butir 70, menentukan hari ini dalam WIB, dan menyimpan hasilnya 30 detik di produksi)
- `GET /akun/admin/all`: createdAt, daftarTenant[], email, id, langganan{aksesBerakhirPada, alasanNonAktif, dibekukanPada, masaTenggangHari}, role, status, updatedAt, username (dari `mappers/akunMapper.js` backend `yoga` `50eede7` dan respons nyata 2 Oktober 2026: seluruh akun termasuk admin, tanpa paginasi, dengan cache 60 detik yang dibersihkan setiap operasi tulis admin; `daftarTenant[]` berisi `{ tenantID, namaToko }` dan kosong untuk akun tanpa toko; `aksesBerakhirPada` null berarti tidak dibatasi, karena job pembeku hanya menyasar akun bertanggal; `alasanNonAktif` bernilai manual, kedaluwarsa, atau null)
- `GET /akun/admin/users/:param/langganan` (dari `langgananService.riwayat`, bukan dari sampel cache kontrak): _id, __v, akunID, aksi, alasan, berakhirSebelum, berakhirSesudah, createdAt, durasiBulan, olehAkunID, updatedAt. Dokumen mentah tanpa mapper, terbaru lebih dulu; `aksi` bernilai buat, perpanjang, freeze, unfreeze, atau kedaluwarsa, dan `olehAkunID` null untuk tindakan sistem. Query `limit` (1 sampai 100, bawaan 20) dan `cursor` (waktu ISO dari `cursorBerikutnya`); `cursorBerikutnya` berada di tingkat atas respons, null bila habis, tanpa jumlah total, dan id akun yang tidak ada dijawab 200 dengan daftar kosong (`temuan.md` butir 120)
- `GET /akun/langganan` (respons nyata 20 November 2026, backend `2790fc7`, KT1a): amplop `{ data, message }`; aksesBerakhirPada, aksesMulaiPada, masaPercobaan, masaTenggangHari, plan, status
- `GET /akun/langganan/riwayat` (respons nyata 20 November 2026, backend `2790fc7`, KT1a): amplop `{ data, message, total, cursorBerikutnya }`; aksi, berakhirSebelum, berakhirSesudah, createdAt, durasiBulan, id, planSebelum, planSesudah
- `GET /akunkas`: createdAt, id, keterangan, namaAkun, nomorAkun, saldo, status, tenantID, tipeAkun, updatedAt
- `GET /akunkas/:param/ringkasan` (dari `akunKasService._ringkasanMutasi` dan respons nyata 3 Oktober 2026): saldoAkhirPeriode, saldoAwalPeriode, totalKeluar, totalKeluarLain, totalLunas, totalMasuk, totalVoid. Dihitung dari buku mutasi satu akun untuk periode `dari` sampai `sampai`: saldo awal dari `saldoSebelum` baris pertama periode, atau dari saldo sesudah mutasi terakhir sebelum periode bila periodenya kosong; akun yang tidak ada dijawab 404. Tidak ada ringkasan gabungan seluruh akun (butir 125). Sejak `nizar` `c29310c` ada `GET /akunkas/ringkasan`: bentuk yang sama ditambah `jumlahAkun`, gabungan seluruh akun kas tenant termasuk yang non-aktif; `saldoAkhirPeriode` sama dengan jumlah saldo seluruh akun, dan periode ISO maupun tanggal saja memberi hasil yang sama (respons nyata 7 Oktober 2026)
- `GET /akunkas/mutasi` (dari `mappers/akunKasMapper.js` backend `yoga` `50eede7` dan respons nyata 3 Oktober 2026): akunKasID, arah, createdAt, id, jenis, jumlah, keterangan, mutasiAsalID, penggunaID, referensi{id, tipe}, saldoSebelum, saldoSesudah, tanggal. Buku gabungan seluruh akun kas tenant, terbaru dicatat lebih dulu dan selalu per halaman (`page` dan `limit`, bawaan 20, paling besar 100; di atasnya 400), dengan `pagination` berisi page, limit, total, dan totalPages. `akunKasID`, `penggunaID`, dan `referensi.id` berupa id tanpa nama (`temuan.md` butir 124); `arah` MASUK atau KELUAR mengikuti `jenis`, yang bernilai SALDO_AWAL, PEMBAYARAN, VOID_PEMBAYARAN, BEBAN, PEMBALIK_BEBAN, TRANSFER_KELUAR, TRANSFER_MASUK, VOID_TRANSFER_KELUAR, atau VOID_TRANSFER_MASUK. `tanggal` adalah tanggal transaksi, sedangkan urutan dan filter periode memakai `createdAt`. Query `dari` dan `sampai` dibaca sebagai saat ISO 8601, sehingga tanggal tanpa jam berarti tengah malam UTC (butir 123); `akunKasID`, `arah`, dan `jenis` yang tidak sah dijawab 400 dengan pesan. `GET /akunkas/:id/mutasi` berbentuk sama untuk satu akun dan tidak dipakai web. Sejak `nizar` `c29310c` baris juga membawa `akunKas{id, namaAkun}` dan `pengguna{id, nama}`, dan `referensi` mutasi pembayaran membawa `penjualanID` serta `noReferensi` (butir 124); `dari` dan `sampai` berbentuk `YYYY-MM-DD` dibaca sebagai hari WIB (butir 123). Respons nyata 20 November 2026 (backend `2790fc7`, KT1a): akunKas{id, namaAkun}, akunKasID, arah, createdAt, id, jenis, jumlah, keterangan, mutasiAsalID, pengguna{id, nama}, penggunaID, referensi{id, noReferensi, penjualanID, tipe}, saldoSebelum, saldoSesudah, tanggal.
- `GET /akunkas/ringkasan` (respons nyata 20 November 2026, backend `2790fc7`, KT1a): jumlahAkun, saldoAkhirPeriode, saldoAwalPeriode, totalKeluar, totalKeluarLain, totalLunas, totalMasuk, totalVoid
- `GET /aset`: createdAt, dataAset{deskripsi, id, namaTipeAset}, id, namaAset, status, tenantID, updatedAt. Respons nyata 20 November 2026 (backend `2790fc7`, KT1a): bookingBerikutnya, createdAt, dataAset{deskripsi, id, namaTipeAset}, id, namaAset, status, tenantID, updatedAt.
- `GET /aset/:param`: createdAt, dataAset{deskripsi, id, namaTipeAset}, id, namaAset, status, tenantID, updatedAt
- `GET /bahanbaku`: availableUnits[], createdAt, id, namaBahan, satuan, tenantID, updatedAt
- `GET /bahanbaku/:param`: availableUnits[], createdAt, id, namaBahan, satuan, tenantID, updatedAt
- `GET /bebanoperasional` (dari `mappers/bebanOperasionalMapper.js` dan `docs/api/endpoint/bebanOperasional.md` backend `ridho` `00de455`, dicocokkan dengan respons nyata 18 Oktober 2026): akunKas{id, namaAkun, nomorAkun}, alasanVoid, createdAt, dicatatOleh{id, nama}, divoidOleh{id, nama}, id, jumlah, kategori{id, namaKategori}, keterangan, status, tanggal, tanggalVoid, updatedAt. `status` AKTIF atau VOID, dan beban lama tanpa status dijawab AKTIF; `alasanVoid`, `divoidOleh`, dan `tanggalVoid` null selama AKTIF; relasi yang terhapus bernilai null; `tenantID` tidak dikirim. Diurutkan menurut `tanggal` lalu waktu dicatat, terbaru dulu, termasuk beban VOID. Query yang dibaca service: `dari` dan `sampai` atas `tanggal` (`YYYY-MM-DD` dibaca hari WIB), `akunKasID`, `kategoriBebanID`, `status`, serta `page` dan `limit` (paling besar 100; tanpa keduanya daftar dijawab utuh tanpa `pagination`). Query lain ditolak 400 "Query tidak dikenal". Daftar tidak di-cache, sedangkan detail di-cache 300 detik. `GET /bebanoperasional/:id` berbentuk sama dan tidak dipakai web. Respons nyata 20 November 2026 (backend `2790fc7`, KT1a): akunKas{id, namaAkun, nomorAkun}, alasanVoid, createdAt, dicatatOleh{id, nama}, divoidOleh{id, nama}, id, jumlah, kategori{id, namaKategori}, keterangan, lokasi, status, tanggal, tanggalVoid, updatedAt.
- `GET /dashboard/gudang` (dari `dashboardGudangService.getSummary` `ridho` `af5f315`, objek ringkasan): inventory{stokKritis}, jurnalTerbaru[], pengajuan{menungguApproval, siapDibuatSuratJalan}, transfer{sedangDikirim, suratJalanPending}; sejak `yoga` `4b8bca1` (B101) `siapDibuatSuratJalan` hanya menghitung APPROVED atau PENDING tanpa surat jalan. Respons nyata 20 November 2026 (backend `2790fc7`, KT1a): inventory{stokKritis}, jurnalTerbaru[], pengajuan{menungguApproval, siapDibuatSuratJalan, siapDibuatSuratJalanPerArah}, transfer{sedangDikirim, suratJalanPending}.
- `GET /diskon`: bisaDigabung, cakupan, createdAt, hariAktif[], hitungPerBarang, id, jamMulai, jamSelesai, khususMember, kuota, kuotaPerPelanggan, minimalBelanja, namaDiskon, nilai, produkIDs[], sedangBerlaku, sisaKuota, status, tanggalBerakhir, tanggalMulai, tenantID, terpakai, tipe, updatedAt (dari `mappers/diskonMapper.js` backend `yoga` `50eede7`: `sisaKuota` dihitung dari `kuota` dan `terpakai`, null bila tanpa kuota; `sedangBerlaku` dihitung saat respons dibuat dari status, masa berlaku, jam dan hari dalam WIB, dan kuota, `temuan.md` butir 109. Service membaca query `status`, `cakupan`, dan `tipe`, serta `page` dan `limit` yang opsional; daftar diurutkan status lalu terbaru dan di-cache 300 detik. Web memuat daftar tanpa query dan menyaring di klien)
- `GET /inventory`: createdAt, id, isStokKritis, item{id, kategori, nama, satuan, tipeItem}, lokasi{id, nama, tipe}, stok, stokMinimum, tenantID, updatedAt (dari `mappers/inventoryMapper.js` backend `f27f093`: `item.kategori` berisi `tipe` barang inventory; `isStokKritis` hanya true bila `stokMinimum` lebih dari 0 dan stok tidak melebihinya, sehingga `stokMinimum` 0 berarti tidak dipantau. Query yang dibaca service: `locationID`, `kategori` (dicocokkan dengan `BarangInventory.tipe`), dan `search`; tanpa `locationID` mengirim stok seluruh lokasi tenant. Respons `POST /inventory` kini ter-populate dan berbentuk sama)
- `GET /izincuti` (dari `mappers/izinCutiMapper.js` backend `ridho` `2dd57aa`): catatan, createdAt, dicatatOleh{id, nama}, id, keterangan, pengguna{id, nama, email}, status, tanggalMulai, tanggalSelesai, tenantID, tipe, updatedAt
- `GET /jadwalshift`: catatan, id, isLibur, karyawan{id, namaLengkap, role}, shift{id, isLintasHari, jamMasuk, jamPulang, namaShift, status}, tanggalKerja (dari `mappers/jadwalShiftMapper.js` backend `00b9957`: `tanggalKerja` berupa teks YYYY-MM-DD dari tanggal UTC, `shift` null untuk libur, dan `karyawan.namaLengkap` serta `karyawan.role` selalu "Tidak Diketahui", `temuan.md` butir 65. Query yang dibaca: `startDate` dan `endDate`, yang wajib berpasangan dan menyaring `tanggalKerja` dari tengah malam UTC tanggal pertama sampai tengah malam UTC tanggal kedua, serta `penggunaID`)
- `GET /jurnalstok`: _id, alasan, bahanBakuID{_id, namaBahan, satuan}, createdAt, dicatatOleh{_id, nama}, jumlah, keterangan, locationID{_id, nama, tipe}, tanggal, tenantID, tipeKoreksi, updatedAt; dengan `page` atau `limit`, ditambah pagination{page, limit, total, totalPages} (B102). Jurnal penjualan sejak `d6709a1` membawa penjualanID (id tanpa populate), alasan `Penjualan`, dan keterangan `Penjualan <noReferensi>: <produk> x<jumlah>` (B319). Respons nyata 20 November 2026 (backend `2790fc7`, KT1a): _id, alasan, bahanBakuID{_id, namaBahan, satuan}, createdAt, dicatatOleh{_id, nama}, jumlah, keterangan, locationID{_id, nama, tipe}, penjualanID, tanggal, tenantID, tipeKoreksi, updatedAt.
- `GET /jurnaltransfer` (dari `mappers/jurnalTransferMapper.js` backend `yoga` `50eede7` dan respons nyata 4 Oktober 2026): catatan, createdAt, dicatatOleh{id, nama}, id, jumlah, kasSumber{id, namaAkun, nomorAkun}, kasTujuan{id, namaAkun, nomorAkun}, keterangan, status, tanggal, tenantID, updatedAt. `namaAkun` berasal dari salinan nama saat transfer dicatat, sehingga tidak ikut berubah bila akunnya diganti nama; `status` AKTIF atau VOID; `catatan` null sampai diisi, dan berisi alasan bila dikirim bersama VOID. Diurutkan menurut `tanggal` lalu `createdAt`, terbaru dulu. Query yang dibaca service: `status` dan `akunKasID` (sebagai sumber atau tujuan), yang tidak sah dijawab 400; `page` dan `limit` opsional (tanpa keduanya daftar dijawab utuh tanpa `pagination`, `limit` paling besar 100). Query lain, termasuk periode, diabaikan tanpa galat (`temuan.md` butir 129). `GET /jurnaltransfer/:id` berbentuk sama untuk satu transfer, menjawab 404 untuk id yang tidak ada atau tidak sah, dan tidak dipakai web. Sejak `nizar` `c29310c` service juga membaca `dari` dan `sampai` atas `tanggal` (`YYYY-MM-DD` dibaca hari WIB), dan query di luar `status`, `akunKasID`, `dari`, `sampai`, `page`, dan `limit` ditolak 400 (butir 129). Respons nyata 20 November 2026 (backend `2790fc7`, KT1a): catatan, createdAt, dicatatOleh{id, nama}, id, jumlah, kasSumber{id, namaAkun, nomorAkun}, kasTujuan{id, namaAkun, nomorAkun}, keterangan, status, tanggal, tenantID, updatedAt.
- `GET /jurnaltransfer/:param` (respons nyata 20 November 2026, backend `2790fc7`, KT1a): sama dengan item `GET /jurnaltransfer`
- Sejak backend `c4aae0d` (B386, R29; `GET` daftar dan `GET /:id` dibuktikan respons nyata 28 November 2026, PW15, sedangkan `POST` dan `PUT` dari dokumen API backend): setiap item ditambah `asal` (`"buka-kasir"` atau `"manual"`) dan `sesiKasirID` (sesi pencatat saat buka, atau null)
- `GET /kategori`: __v, _id, createdAt, keterangan, kodeKategori, namaKategori, tenantID{_id, namaToko}, updatedAt
- `GET /kategoribeban` (dari `kategoriBebanService` backend `ridho` `00de455` dan respons nyata 18 Oktober 2026): _id, createdAt, namaKategori, tenantID, updatedAt. Dokumen dikirim tanpa mapper, diurutkan menurut nama, dan di-cache 3.600 detik; nama unik per toko. Respons nyata 20 November 2026 (backend `2790fc7`, KT1a): _id, createdAt, namaKategori, tenantID, updatedAt.
- `GET /laporan/arus-kas` (respons nyata 20 November 2026, backend `2790fc7`, KT1a): baris di `data`: arusKasBersih, bebanKeluar, bebanPembalik, pembelianKeluar, pembelianPembalik, penjualanMasuk, penjualanVoid, saldoAwalAkun, selisihKasKeluar, selisihKasMasuk, tanggal, transferKeluar, transferKeluarVoid, transferMasuk, transferMasukVoid; `ringkasan` di samping envelope: akunKasID, arusKasBersih, bebanKeluar, bebanPembalik, endDate, pembelianKeluar, pembelianPembalik, penjualanMasuk, penjualanVoid, saldoAkhirPeriode, saldoAwalAkun, saldoAwalPeriode, selisihKasKeluar, selisihKasMasuk, startDate, transferKeluar, transferKeluarVoid, transferMasuk, transferMasukVoid
- `GET /laporan/laba-rugi`: tanggal, totalBebanOperasional, totalDiskon, totalHPP, totalLabaBersih, totalLabaKotor, totalOmzet, totalPajak, totalPenjualanKotor, totalPenjualanSewa (dari `laporanController` dan `laporanService`: array per kelompok waktu, per jam untuk `harian` dan per tanggal untuk `mingguan` dan `bulanan`; respons juga membawa `ringkasan`, yang belum dibaca web. Sejak backend `465b438`, `startDate` dan `endDate` hanya diterima sebagai tanggal `YYYY-MM-DD` (ISO ditolak), `harian` wajib `startDate` sama dengan `endDate`, omzet tidak lagi memuat pajak, dan route memeriksa `read-laporan`. Web selalu mengirim ketiga query lewat `features/laporan` sebagai tanggal lokal (`keTanggalLokal`))
- `GET /location`: alamat, createdAt, id, koordinat{coordinates, type}, nama, radiusAbsen, tenantID, tipe, updatedAt (diurutkan dari yang terbaru, `locationService` baris 90 di backend `00b9957`, sehingga lokasi pertama bertipe Gudang adalah gudang terbaru; `koordinat.coordinates` berurutan longitude, latitude)
- `GET /location/current`: alamat, createdAt, id, koordinat{coordinates, type}, nama, radiusAbsen, tenantID, tipe, updatedAt (dari `locationService.getByTenant` backend `9cd1439` baris 108: lokasi pertama tenant bertipe Outlet, sama untuk setiap pengguna; null bila tenant belum punya outlet)
- `GET /metodepembayaran`: akunKas{id, namaAkun, nomorAkun}, createdAt, id, isActive, kategori, namaPembayaran, tenantID, updatedAt (sejak backend `465b438`, tanpa `showAll=true` hanya metode aktif yang dikirim)
- `GET /metodepembayaran/:param`: akunKas{id, namaAkun, nomorAkun}, createdAt, id, isActive, kategori, namaPembayaran, tenantID, updatedAt
- `GET /pajak`: _id, createdAt, modelPerhitungan, namaPajak, prioritas, statusPajak, tarifPajak, tenantID, tipePajak, updatedAt (dari `pajakService.getAll` backend `465b438`: diurutkan menurut `prioritas` lalu `createdAt`, tanpa mapper sehingga membawa `_id`; `tipePajak` true untuk per produk dan false untuk per transaksi, `modelPerhitungan` 1 inklusif, 2 eksklusif, dan 3 compound)
- `GET /pelanggan`: alamat, createdAt, email, id, namaPelanggan, nomorHp, poinLoyalitas, tenantID, tipePelanggan, updatedAt (dari `mappers/pelangganMapper.js` backend `yoga` `50eede7`: `nomorHp`, `email`, dan `alamat` null bila tidak diisi; pelanggan yang dihapus lunak tidak dikirim, terbukti di `tests/e2e/pelanggan/pelanggan.spec.ts`; daftar di-cache 300 detik dan dibersihkan saat buat, ubah, dan hapus). Sejak `nizar` `8dc6211` route memeriksa `read-pelanggan`, daftar diurutkan menurut nama, `email` disimpan huruf kecil, dan tanpa `page` serta `limit` daftar tetap dijawab utuh (dari kode dan permintaan nyata 8 Oktober 2026). Respons nyata 20 November 2026 (backend `2790fc7`, KT1a): alamat, createdAt, email, id, isBawaan, namaPelanggan, nomorHp, poinLoyalitas, tenantID, tipePelanggan, updatedAt.
- `GET /pembayaran`: akunKasID, catatan, createdAt, gatewayPaymentID, id, jumlahBayar, metodePembayaranID, noReferensi, penjualanID, qrString, status, tanggalBayar, tenantID, updatedAt (dari `mappers/pembayaranMapper.js` backend `00b9957`: `akunKasID`, `penjualanID`, dan `metodePembayaranID` berupa id string lewat `_extractId`, tanpa nama metode; service hanya membaca `tenantID`, sehingga daftar selalu berisi seluruh pembayaran tenant, `temuan.md` butir 43). Tidak dipanggil web lagi sejak `b85c2bd`. Sejak backend `yoga` `8fad4c0` item membawa `alasanVoid`
- `GET /pembelianstok` (dari `pembelianStokService.js` `ridho` `b5b367a` dan respons nyata 25 Oktober 2026, tanpa mapper): akunKasID{id, namaAkun, nomorAkun}, createdAt, dicatatOleh{id, nama}, id, items[]{bahanBakuID{id, namaBahan, satuan}, hargaBeli, jumlah, subtotal}, keterangan, locationID (id, tidak di-populate), nomorFaktur, stokDitambahkan, supplier, tanggal, tenantID, totalBiaya, updatedAt
- `GET /pengajuanstok`: catatan, catatanPenolakan, createdAt, dariLokasi{id, nama, tipe}, dimintaOleh{id, nama}, disetujuiOleh{id, nama}, ditolakOleh{id, nama}, id, items[], jenisPengajuan, keLokasi{id, nama, tipe}, nomorPengajuan, status, tanggalApprove, tanggalKebutuhan, tanggalReject, tenantID, transferStokID, updatedAt (query yang dibaca service: `status`, `jenisPengajuan`, dan `locationID` untuk lokasi asal atau tujuan; status dibatasi menurut izin, `temuan.md` butir 21). Arah: `dariLokasi` adalah gudang asal barang dan `keLokasi` outlet peminta (`temuan.md` butir 23); `GET /pengajuanstok/:param` menambahkan `items[].stokGudangSaatIni`, yaitu stok item di `dariLocationID`. Sejak `yoga` `2e25bb6` item membawa `disetujuiSendiri`; di daftar, `disetujuiOleh` dan `ditolakOleh` berisi id dengan `nama` null (`temuan.md` butir 145). Respons nyata 20 November 2026 (backend `2790fc7`, KT1a): catatan, catatanPenolakan, createdAt, dariLokasi{id, nama, tipe}, dimintaOleh{id, locationID, nama}, disetujuiOleh{id, nama}, disetujuiSendiri, ditolakOleh, id, items[], jenisPengajuan, keLokasi{id, nama, tipe}, nomorPengajuan, status, tanggalApprove, tanggalKebutuhan, tanggalReject, tenantID, transferStokID, updatedAt.
- `GET /pengajuanstok/:param`: catatan, catatanPenolakan, createdAt, dariLokasi{id, nama, tipe}, dimintaOleh{id, nama}, disetujuiOleh, ditolakOleh, id, items[], jenisPengajuan, keLokasi{id, nama, tipe}, nomorPengajuan, status, tanggalApprove, tanggalKebutuhan, tanggalReject, tenantID, transferStokID, updatedAt
- `GET /pengguna`: aksesType[], fotoKaryawan, id, nama, nomorHp, role, roleID, status. Respons nyata 20 November 2026 (backend `2790fc7`, KT1a): aksesType[], fotoKaryawan, id, locationID, nama, nomorHp, role, roleID, status.
- `GET /pengguna/:param`: aksesType[], fotoKaryawan, id, nama, nomorHp, role, roleID, status (dari `mappers/penggunaMapper.js` backend `yoga` `50eede7`, dipakai juga respons `PUT /pengguna/:id`: `nomorHp` dan `fotoKaryawan` null bila kosong, `roleID` berupa id dan `role` nama peran, tanpa timestamps; detail di-cache 3.600 detik dan dibersihkan saat pengguna diubah)
- `GET /penjualan`: createdAt, dataPelanggan{_id, namaPelanggan, nomorHp, tipePelanggan}, dataPengguna{_id, nama}, diskonGlobal[], id, itemPenjualan[], jatuhTempo, jenisPenjualan, jenisTransaksi, jumlahDiskonTransaksi, jumlahPajakTransaksi, keterangan, locationID, noReferensi, pajakTransaksi[], sisaTagihan, statusBayar, statusPenjualan, tanggalTransaksi, tenantID, totalDibayar, totalHargaProduk, totalTagihan, updatedAt (dari `mappers/penjualanMapper.js` backend `00b9957`: `pajakTransaksi[]` dan `itemPenjualan[].rincianPajak[]` berbentuk `{_id, namaPajak, tarifPajak, jumlah, model}`, sedangkan `diskonGlobal[]` dan `itemPenjualan[].diskonItem[]` berisi hasil populate diskon. Sejak backend `465b438` daftar disaring di basis data menurut query yang sama (`statusBayar`, `statusPenjualan`, `jenisTransaksi`, `jenisPenjualan`, `pelangganID`, `startDate`, `endDate`, dan `noReferensi`) dan selalu per halaman: tanpa `page` dan `limit` dijawab 20 terbaru, dan respons membawa `pagination`. `statusPenjualan` bernilai DRAFT, UNPAID, PARTIAL, PAID, atau VOID; FINAL dihapus, dan UNPAID, PARTIAL, serta PAID dihitung dari pembayaran. Tanpa `locationID`, `temuan.md` butir 49. Sejak backend `yoga` `8fad4c0` daftar menerima `sort` (`tanggalTransaksi`, `totalTagihan`, atau `noReferensi`) dan `order` (`asc` atau `desc`), diterapkan sebelum `skip` dan `limit` dengan `_id` sebagai pemecah nilai kembar; tanpa keduanya tetap terbaru dulu, dan nilai lain ditolak 400. Item membawa `alasanVoid`, berisi alasan void atau null). Sejak `nizar` `3c9c19f` daftar menerima `locationID`, dicocokkan persis, dan nilai yang bukan ObjectId ditolak 400; penjualan tanpa `locationID` tidak ikut terkirim, sehingga belum dipakai web (`temuan.md` butir 144, keputusan RH2b). Sejak `nizar` `38f523a` setiap penjualan menyimpan `locationID`: total tenant uji dengan dan tanpa filter outlet sama-sama 1.685 (permintaan nyata 18 Oktober 2026), dan web memakainya sejak `20c026b` (keputusan RG4a). Respons nyata 20 November 2026 (backend `2790fc7`, KT1a): alasanVoid, createdAt, dataPelanggan{_id, namaPelanggan, nomorHp, tipePelanggan}, dataPengguna{_id, nama}, diskonGlobal[], id, itemPenjualan[], jatuhTempo, jenisPenjualan, jenisTransaksi, jumlahDiskonTransaksi, jumlahPajakTransaksi, keterangan, locationID, noReferensi, pajakTransaksi[], rincianStok[], sisaTagihan, statusBayar, statusPenjualan, tanggalTransaksi, tenantID, totalDibayar, totalHargaProduk, totalTagihan, updatedAt.
- `GET /penjualan/:param`: createdAt, dataPelanggan{_id, namaPelanggan, tipePelanggan}, dataPengguna{_id, nama}, diskonGlobal[], id, itemPenjualan[], jatuhTempo, jenisPenjualan, jenisTransaksi, jumlahDiskonTransaksi, jumlahPajakTransaksi, keterangan, locationID, noReferensi, pajakTransaksi[], sisaTagihan, statusBayar, statusPenjualan, tanggalTransaksi, tenantID, totalDibayar, totalHargaProduk, totalTagihan, updatedAt (bentuk seperti daftar; `dataPelanggan` detail mem-populate `alamat` dan `email`, bukan `nomorHp`. Sejak backend `465b438` detail juga membawa `pembayaran[]` berisi id, namaMetodePembayaran, jumlahBayar, uangDiterima, kembalian, status, tanggalBayar, dan catatan, termasuk pembayaran VOID; sejak backend `yoga` `8fad4c0` setiap pembayaran juga membawa `alasanVoid`, begitu pula penjualannya); sejak `d6709a1` ditambah rincianStok[{jenis, produkID, bahanBakuID, nama, satuan, jumlah, locationID}] ([] untuk DRAFT dan penjualan lama, B320)
- `GET /permission`: __v, _id, deskripsi, grup, nama
- `GET /polaroster`: detailSiklus[], dibuatPada, id, keterangan, namaPola, siklusHari (dari `mappers/polaRosterMapper.js` backend `00b9957`: setiap `detailSiklus[]` berisi hariKe, isLibur, shiftID yang null untuk libur, dan shift{id, namaShift, jamMasuk, jamPulang, status} hasil populate. Service tidak membaca query apa pun, dan daftarnya di-cache 3.600 detik tanpa dibersihkan saat shift berubah, `temuan.md` butir 73). Respons nyata 20 November 2026 (backend `2790fc7`, KT1a): detailSiklus[], dibuatPada, id, keterangan, locationID, namaPola, siklusHari.
- `GET /produk`: _id, createdAt, gambarProduk, hargaDasar, hargaJual, isUnlimitedStok, kategori, kategoriID, keterangan, namaProduk, pajakList[], resep[], stok, updatedAt (`stok` adalah potret: sejak backend `yoga` `5eb72e5` dihitung dari inventory lokasi (`locationID` payload, atau outlet tenant) saat produk dibuat atau diubah, dan tidak ikut berubah saat opname, transfer, atau penerimaan, `temuan.md` butir 37; `pajakList[]` berisi `{ _id, namaPajak }` dari field `pajak` di dokumen produk, bukan dari relasi `ProdukPajak` yang dipasang lewat `POST /produkpajak`, sehingga tidak mencerminkan pajak per produk yang dikenakan penjualan, butir 88). Sejak `yoga` `e9bd1ae` `pajakList` dibaca dari relasi `ProdukPajak` (dari kode `2dd57aa`, belum dari respons nyata, butir 88). Respons nyata 20 November 2026 (backend `2790fc7`, KT1a): _id, createdAt, gambarProduk, hargaDasar, hargaJual, isStokKritis, isUnlimitedStok, kategori, kategoriID, keterangan, namaProduk, pajakList[], resep[], stok, stokMinimum, updatedAt.
- `GET /produk/:param`: _id, createdAt, gambarProduk, hargaDasar, hargaJual, isUnlimitedStok, kategori, kategoriID, keterangan, namaProduk, pajakList[], resep[], stok, updatedAt
- `GET /produkpajak/:param` (dari `produkPajakService.getPajakByTarget` backend `465b438`, bukan dari sampel cache kontrak; web hanya memanggilnya dengan id produk, dan tipe `RelasiPajakProduk` tidak memuat `assetID` sejak 26 November 2026, PO19a): _id, produkID atau assetID, pajak{_id, nama, tarif, tipe, prioritas, model}. `model` berupa teks Inclusive, Exclusive, atau Compound, dan `statusPajak` tidak dikirim, karena relasi ke pajak nonaktif sudah disaring (`temuan.md` butir 93). Parameter dicocokkan dengan `produkID` maupun `assetID`; satu produk paling banyak punya satu relasi (upsert per produk). Sejak `yoga` `ac33df2` seluruh relasi dikirim, termasuk ke pajak nonaktif, dan `pajak` membawa `status` (boolean dari `statusPajak`); relasi yang pajaknya sudah terhapus dilewati (dari kode `2dd57aa`, dan respons nyata lewat e2e `ed4bfd3`, `temuan.md` butir 93)
- `GET /role`: deskripsi, id, level, namaRole, permissions[]
- `GET /role/:param`: deskripsi, id, level, namaRole, permissions[]
- `GET /sesibooking`: dataAset{id, namaAset, status}, dataPelanggan{id, namaPelanggan, tipePelanggan}, dataPengguna{id, nama}, dataPenjualan{_id, noReferensi, statusPenjualan, statusBayar, totalTagihan, totalDibayar, sisaTagihan, itemPenjualan[], dan lainnya}, dataTarif{id, harga, namaTarif}, durasiMenit, id, status, tenantID, totalBiaya, waktuMulai, waktuSelesai (dari `mappers/sesiBookingMapper.js` backend `00b9957`, bukan dari sampel cache kontrak: referensi dibentuk `_formatRef`, sehingga selalu `{ id, ...field }` atau null, dan `dataPenjualan` dari `_formatPenjualanOutput` membawa `_id`. Service hanya membaca query `tanggal` (YYYY-MM-DD lokal) dan menyaring `waktuMulai` pada tanggal itu tanpa menyaring status, sehingga booking VOID ikut terkirim. Sejak backend `465b438` status bernilai Aktif, Selesai, VOID (sebelumnya Batal), atau Tidak Datang, yang dihitung saat dibaca tanpa ditulis (`temuan.md` butir 58); item membawa `sudahDibayar`, `waktuCheckIn`, dan `batasCheckIn`; dan void penjualan membersihkan cache daftar per tanggal (butir 57, terbukti di `e4bfc86`). Sejak backend `yoga` `8fad4c0` daftar menerima `sort` (`waktuMulai`, `totalBiaya`, atau `createdAt`) dan `order`, yang tidak dipakai web, dan item membawa `alasanVoid`, yang disalin dari void penjualannya). Sejak `nizar` `60575b5` status hanya Aktif, Selesai (dihitung saat dibaca bila jamnya lewat), atau VOID; Tidak Datang, `waktuCheckIn`, dan `batasCheckIn` dibuang, dan item berkunci alasanVoid, dataAset, dataPelanggan, dataPengguna, dataPenjualan, dataTarif, durasiMenit, id, status, sudahDibayar, tenantID, totalBiaya, waktuMulai, dan waktuSelesai (respons nyata 7 Oktober 2026). Data lama masih membawa status Batal (butir 141). `GET /sesibooking/:id` berbentuk sama dan dipakai web sejak `729c16a`; query `penjualanID` di daftar diabaikan (butir 140). Sejak `nizar` `8dc6211` daftar menerima `penjualanID` (dibaca langsung dari basis data; tidak dipakai web, keputusan NZ9a), query di luar `tanggal`, `penjualanID`, `sort`, `order`, `page`, dan `limit` ditolak 400 (permintaan nyata 8 Oktober 2026), dan status Batal pada data lama dibaca VOID (butir 141, dari kode). Respons nyata 20 November 2026 (backend `2790fc7`, KT1a): alasanVoid, dataAset{id, namaAset, status}, dataPelanggan{id, namaPelanggan, tipePelanggan}, dataPengguna{id, nama}, dataPenjualan{_id, createdAt, dataPelanggan, dataPengguna, diskonGlobal, itemPenjualan, jatuhTempo, jenisPenjualan, jenisTransaksi, jumlahDiskonTransaksi, jumlahPajakTransaksi, keterangan, noReferensi, pajakTransaksi, sisaTagihan, statusBayar, statusPenjualan, tanggalTransaksi, tenantID, totalDibayar, totalHargaProduk, totalTagihan, updatedAt}, dataTarif{harga, id, namaTarif}, durasiMenit, id, status, sudahDibayar, tenantID, totalBiaya, waktuMulai, waktuSelesai.
- `GET /sesikasir` (respons nyata 20 November 2026, backend `2790fc7`, KT1a): akunKas{id, namaAkun}, akunKasID, catatanBuka, catatanTutup, createdAt, dibukaOleh{id, nama}, dibukaPada, ditutupDari, ditutupOleh{id, nama}, ditutupPada, id, installationId, locationID, namaPerangkat, nominalBuka, nominalTutup, saldoSistemBuka, saldoSistemTutup, selisihBuka, selisihTutup, status, tenantID, updatedAt
- `GET /sesikasir/perangkat-toko` (respons nyata 20 November 2026, backend `2790fc7`, KT1a): deviceName, installationId, mesinKasir, pengguna[], platform, terakhirDipakai
- `GET /setup/status` (respons nyata 20 November 2026, backend `2790fc7`, KT1a): token akun; adaToko, fitur{sesi-booking, wms}, inti{selesai, selesaiPada}, langkah[], plan
- `GET /shift`: dibuatPada, id, isLintasHari, jamMasuk, jamPulang, namaShift, status, toleransiTerlambat (dari `mappers/shiftMapper.js` backend `00b9957`, bukan dari sampel cache kontrak: tanpa `tenantID`, dan waktu dibuat bernama `dibuatPada`. Service hanya membaca query `status` dan mengurutkan menurut `jamMasuk`; tanpa query apa pun dijawab 500, `temuan.md` butir 8). Respons nyata 20 November 2026 (backend `2790fc7`, KT1a): dibuatPada, id, isLintasHari, jamMasuk, jamPulang, locationID, namaShift, status, toleransiTerlambat.
- `GET /stockopname` dan `GET /stockopname/:param` (dari `mappers/stockOpnameMapper.js`, bukan dari sampel cache kontrak; sekurang-kurangnya): catatan, catatanReview, id, items[] (itemId, namaSnapshot, satuanSnapshot, qtySystemSnapshot, qtyPhysical, varianceSnapshot, adaSelisih, catatanItem), lokasi{id, nama, tipe}, nomorOpname, pic{id, nama}, reviewer, status, stockAdjustment, tanggal (`qtyPhysical` dan `varianceSnapshot` null selama item belum dihitung, dan `adaSelisih` false untuk item itu; mapper backend `f27f093` baris 90 dan 93). Respons nyata 20 November 2026 (backend `2790fc7`, KT1a): catatan, catatanReview, createdAt, id, lokasi{id, nama, tipe}, nomorOpname, pic{id, nama}, reviewer, status, stockAdjustment, tanggal, tenantID, updatedAt.
- `GET /stockopname/adjustments` (dari `mappers/stockOpnameMapper.js` backend `f27f093`, bukan dari sampel cache kontrak): alasan, createdAt, id, items[], lokasi{id, nama, tipe}, nomorAdjustment, pic{id, nama}, referenceID{id, nomorOpname, tanggal}, referenceType, tanggal, tenantID, updatedAt. `referenceID` berisi objek hasil populate (`stockOpnameService` baris 557), null untuk koreksi manual atau dokumen opname yang sudah tidak ada; `referenceType` bernilai `STOCK_OPNAME` atau `MANUAL_CORRECTION`. Query `referenceType` dan `locationID` divalidasi `validateAdjustmentQuery` di service, lalu dipakai sebagai filter (`getAllAdjustments` baris 538 sampai 552 di backend `9cd1439`). Respons nyata 20 November 2026 (backend `2790fc7`, KT1a): alasan, createdAt, id, items[], lokasi{id, nama, tipe}, nomorAdjustment, pic{id, nama}, referenceID{_id, nomorOpname, tanggal}, referenceType, tanggal, tenantID, updatedAt.
- `GET /stockopname/adjustments/:param`: seperti daftar, dengan lokasi{alamat, id, nama, tipe} dan referenceID{id, nomorOpname, tanggal, picID} (`picID` tidak dipopulate, `stockOpnameService` baris 581). Setiap item: itemId, bahanBakuID, barangInventoryID, namaSnapshot, satuanSnapshot, qtySnapshot (stok saat draf dibuat), qtyCurrent (stok saat approval), qtyPhysical, dan qtyDifference (qtyPhysical dikurangi qtyCurrent); keempat kuantitas wajib di model
- `GET /tarif`: basisPerhitungan, createdAt, dataAset[], durasiMinimum, harga, hariAktif[], id, isActive, jamMulai, jamSelesai, namaTarif, prioritas, tenantID, updatedAt. Respons nyata 20 November 2026 (backend `2790fc7`, KT1a): basisPerhitungan, createdAt, dataAset[], durasiMinimum, harga, hariAktif[], id, isActive, isDefault, jamMulai, jamSelesai, namaTarif, prioritas, tenantID, updatedAt.
- `GET /tarif/:param`: basisPerhitungan, createdAt, dataAset[], durasiMinimum, harga, hariAktif[], id, isActive, jamMulai, jamSelesai, namaTarif, prioritas, tenantID, updatedAt
- `GET /tenant/:param` (dari `mappers/tenantMapper.js` backend `yoga` `50eede7`, bukan dari sampel cache kontrak): absensiLokasiAktif, alamat, createdAt, emailBisnis, footerStruk, id, idNPWP, isSetupComplete, kodePos, kota, logoUrl, namaToko, nomorTelepon, status, updatedAt; `persenPajak` dan `tipePajak` dibuang di `ridho` `a949910` (B266). Field teks yang belum diisi bernilai null. Controller menolak id yang bukan tenant sesi dengan 403, dan service menyimpan hasilnya 60 detik di cache yang dibersihkan saat `PUT`
- `GET /tipeaset`: createdAt, dataTarif[], deskripsi, id, namaTipeAset, tenantID, updatedAt. Respons nyata 7 Oktober 2026 juga membawa `jamBuka` dan `jamTutup` (ada sejak backend `465b438`, belum dipakai web); `batasTerlambatMenit` dibuang `nizar` `60575b5`. Respons nyata 20 November 2026 (backend `2790fc7`, KT1a): buka24Jam, createdAt, dataTarif[], deskripsi, id, jamBuka, jamTutup, namaTipeAset, tenantID, updatedAt.
- `GET /tipeaset/:param`: createdAt, dataTarif[], deskripsi, id, namaTipeAset, tenantID, updatedAt
- `GET /transferstok`: createdAt, dariLokasi{id, nama, tipe}, id, items[], keLokasi{id, nama, tipe}, nomorTransfer, penerima{id, nama}, pengajuanStokID, pengirim{id, nama}, status, tanggalKirim, tanggalTerima, tenantID, updatedAt (dari `mappers/transferStokMapper.js` baris 49 sampai 75: setiap item berisi bahanBaku{id, namaBahan, satuan}, qtyKirim, qtyTerima, selisih yaitu qtyTerima dikurangi qtyKirim, dan catatanItem; qtyKirim dan qtyTerima dalam satuan dasar bahan baku. Tidak ada `bahanBakuID` di respons (`temuan.md` butir 28), dan `bahanBaku` null bila master bahan bakunya terhapus, karena populate menghasilkan null dan id-nya ikut hilang (butir 29). Sejak backend `465b438` setiap item juga membawa `id`, yang dipakai sebagai `itemId` saat terima, dan service membaca query daftar `status`, `dariLocationID`, `keLocationID`, dan `locationID` (asal atau tujuan); nilai yang tidak sah dijawab 400 (butir 33, terbukti lewat permintaan nyata 4 Oktober 2026)). Sejak `yoga` `314d5bc` nomor surat jalan baru berbentuk `SJ-<nomorPengajuan>-01` dan seterusnya (dari kode `2dd57aa`, butir 60). Daftar diurutkan `tanggalKirim` lalu `createdAt` turun, tanpa paginasi (`transferStokService` baris 360, dari kode `ridho` `00de455`)
- `GET /transferstok/:param`: createdAt, dariLokasi{id, nama, tipe}, id, items[], keLokasi{id, nama, tipe}, nomorTransfer, penerima{id, nama}, pengajuanStokID, pengirim{id, nama}, status, tanggalKirim, tanggalTerima, tenantID, updatedAt (bentuk item sama dengan daftar)
