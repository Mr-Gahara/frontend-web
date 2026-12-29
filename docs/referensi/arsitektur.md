# Arsitektur dan Langkah Migrasi

Sifat perubahan: **Sering** untuk daftar `features/` (setiap modul); bagian lain **jarang**.

Konteks proyek, fondasi yang wajib dipakai setiap modul, daftar `features/`,
dan urutan migrasi satu modul.

## Konteks proyek

- **Repo**: `~/Documents/frontend-web` (Next.js 16.5, TypeScript, Tailwind v4, shadcn/Radix, TanStack Query, React Hook Form + Zod)
- **Backend**: `~/Documents/backend-js` (Node.js/Express/MongoDB, port 4000). Hanya dibaca, tidak diubah dari sisi frontend.
- **Produk**: Tachyon POS, SaaS POS multi-tenant untuk coffeeshop.
- **Dua frontend berbagi satu backend**: Flutter (mobile) dan Next.js (web ini).
- **Dua ruang kerja**: outlet (POS, keuangan, inventaris, reservasi, jadwal) dan gudang (WMS).
- **Model MVP**: satu tenant satu outlet, ditambah satu gudang khusus plan Pro (`modul/setup-akun.md`, PL6a); pengguna hanya terikat ke tenant, dan tugas outlet atau gudang dibedakan lewat role dan permission (`inti/keputusan-rancangan.md`, Model bisnis MVP).

### Struktur direktori

| Direktori | Isi |
|---|---|
| `app/` | Rute Next.js. Idealnya tipis: tata letak dan interaksi saja |
| `features/<modul>/` | Api, hooks, schema, komponen halaman dan form bersama, serta fungsi murni per modul |
| `components/` | Komponen UI yang dipakai lintas modul, termasuk shadcn di `components/ui/`; kerangka dasbor `topbar.tsx` (pemicu sidebar, tanggal, tombol tur, dan lonceng `LoncengPemberitahuan`), `app-sidebar.tsx`, dan `gerbang-rute.tsx`; halaman galat bersama di `components/galat/` (GR8a), termasuk `sesi-terganggu.tsx` yang menahan dashboard, panel admin, dan setup selama server terganggu (SG2a); kerangka laman publik `kerangka-publik.tsx` (LG3a); unduhan bersama di `components/unduh/` (`DialogUnduhBulan`, `TombolUnduhLaporan`, `PemilihBulan`, P85) |
| `hooks/` | Hook lintas modul yang bukan milik satu domain: `use-debounce.ts`, `use-mobile.ts`, `use-sudah-hidrasi.ts` (deteksi hidrasi, `039ead4`), `use-url-objek.ts` (URL objek untuk Blob seperti logo toko, dicabut otomatis), `use-lebar-elemen.ts` (lebar wadah lewat ResizeObserver, untuk susunan kolom daftar akun admin; keputusan rancangan butir 31), `use-panel-filter.ts` (draf panel filter FL3a dan FL11a, `modul/ui-ux.md`), `use-tab-url.ts` (bagian di bawah), serta `use-hari-ini.ts` dan `use-jam-berjalan.ts` (hari dan jam yang berganti sendiri, `6d07b8d`, `7a08b63`; `inti/keputusan-rancangan.md` butir 28) |
| `lib/` | Fondasi: `api/`, `auth/`, `queryKeys.ts`, `apiClient.ts`, `decodeToken.ts`, serta `panduan.ts` untuk tur sorotan (bagian Tur sorotan) |
| `types/` | Tipe respons dan payload, diturunkan dari kontrak |
| `tests/e2e/` | Playwright, memakai backend sungguhan; `page.route` hanya untuk jalur gagal (`referensi/playwright.md`, Catatan Playwright) |
| `tests/unit/` | Vitest untuk fondasi, hook, dan fungsi murni di `features/` |
| `docs/` | `README.md` (titik masuk), `inti/`, `modul/`, `referensi/`, `kontrak/`, dan `arsip/` |
| `scripts/` | Alat pengembangan; `scripts/dokumen/` memeriksa dokumentasi (`npm run docs:periksa`, `npm run docs:dampak`) |

### Konvensi penamaan dan bahasa

- **Komentar kode, pesan commit, dan dokumentasi**: Bahasa Indonesia.
- **Identifier domain** mengikuti backend apa adanya: `namaBahan`, `roleID`,
  `stokMinimum`, `aksesType`. Jangan diterjemahkan.
- **Fungsi dan variabel baru di `features/`**: Bahasa Indonesia.
  - Api: `daftar`, `detail`, `buat`, `perbarui`, `hapus`
  - Hook: `useDaftarX`, `useX`, `useBuatX`, `usePerbaruiX`, `useSimpanX`, `useHapusX`
  - Helper: `bolehBukaHalaman`, `pesanError`, `tandaiKeluar`, `akhiriSesi`
- **Komponen halaman bersama**: `halaman-<modul>.tsx`, diekspor sebagai
  `Halaman<Modul>`.
- **Komponen form bersama** untuk mode buat dan edit: `form-<modul>.tsx`,
  misalnya `form-role.tsx` dan `form-produk.tsx` (diekspor sebagai `FormProduk`).
- **Tanpa emoji atau simbol dekoratif** di kode maupun dokumen.

### Komponen per modul

Selain `components/ui/` (shadcn), ada komponen khusus modul yang dipakai
halaman: `components/pengguna/`,
dan lainnya. Ada juga komponen di dalam folder rute, misalnya
`app/dashboard/outlet/keuangan/components/` dan `reservasi/components/`.
Saat memigrasikan sebuah modul, periksa juga komponennya, karena pola
`any` dan `_id` sering bersembunyi di sana.

### Autentikasi

Dua lapis token:

- **Token A (akun SaaS)**: login email dan password, endpoint `/akun/auth/login`.
- **Token C (pengguna)**: login PIN, endpoint `/pengguna/pin-login` dengan `loginType: "web"`.

Keduanya hanya hidup di memori (`lib/auth/session.ts`), dipulihkan lewat cookie
refresh httpOnly saat aplikasi dimuat. Backend hanya mengizinkan **satu sesi web
per pengguna**: login PIN baru mencabut sesi sebelumnya.

Akun admin platform (role `admin` di payload token akun) tidak punya toko
maupun pengguna. Setelah login akun ia menuju `/admin` tanpa Token C, dan
sesinya dipulihkan lewat refresh akun saja (keputusan PA1a).

Guard sesi dashboard hanya dipasang di `app/dashboard/layout.tsx`
(`useAuthGuard`, `628f52e`). Halaman dan komponen di bawah `/dashboard`
tidak memanggilnya sendiri, dan `features/` tidak mengimpornya.

Gerbang rute dipasang di layout yang sama (`components/gerbang-rute.tsx`,
`bc388c6`): `GerbangRute` membungkus isi halaman dan menilai
`usePathname()` lewat `bolehBukaRute`. Rute yang syaratnya tidak dipenuhi
tidak dipasang isinya dan menampilkan pesan di tempat; selama sesi belum
masuk, isi diteruskan apa adanya. Layout outlet dan gudang tetap
memeriksa izin ruangnya lebih dulu.

## Fondasi yang sudah tersedia

Seluruh modul baru wajib memakai lapisan ini. Jangan memanggil `apiClient`
langsung dari halaman.

**Status transisi**: selesai di `57a7084`. Tidak ada lagi halaman, komponen,
maupun berkas `features/` yang mengimpor `apiClient`; satu-satunya pemakainya
`lib/api/client.ts`, yang dibangun sebagai pembungkus di atasnya, bukan
pengganti. Penanganan sesi (penyegaran token dan pengalihan saat 401) masih
berada di `lib/apiClient.ts`.

**`apiClient` lama tidak menormalkan `_id`.** Mengganti tipe sebuah entitas ke
`id` mengharuskan seluruh pembacanya, termasuk di modul lain, pindah ke hook
`features/` dalam commit yang sama. Bila tidak, `tsc` tetap hijau tetapi
halaman membaca `id` yang tidak ada saat runtime. Bila pembaca lama itu belum
dapat dimigrasikan bersamaan, tipe lamanya diberi akhiran `Lama` dan dipakai
halaman lama lewat alias impor, sedangkan nama kanonik menjadi tipe ber-`id`
(`inti/keputusan-rancangan.md` butir 19). Jembatan terakhir, `DiskonLama`, dibuang di
`1e05df6`; tidak ada lagi tipe berakhiran `Lama`.

### `lib/apiClient.ts` dan `lib/api/client.ts`

Dua nama yang mirip dan mudah tertukar:

- **`lib/apiClient.ts`** adalah klien lama: menangani header, penyegaran token,
  dan pengalihan ke login saat sesi berakhir. Tidak lagi dipanggil halaman
  mana pun sejak `57a7084`, dan tetap menjadi lapisan terbawah.
- **`lib/api/client.ts`** adalah pembungkus baru di atasnya, mengekspor `api`,
  `apiData`, dan `apiMentah`. Inilah yang dipakai `features/`.

Halaman yang sudah dimigrasikan tidak memanggil keduanya secara langsung,
melainkan lewat hook di `features/`.

### `lib/api/endpoints.ts`
Konstanta path, lowercase kanonik sesuai mount path backend. Endpoint
berparameter berupa fungsi: `EP.produk.detail(id)`.

### `lib/api/client.ts`
`apiData` dan `api`. Mengembalikan data yang sudah dinormalkan dan melempar
`ApiError`. Token pengguna menjadi default. `apiMentah.post` mengembalikan
respons tanpa pembukaan envelope dan tanpa normalisasi, untuk login yang
membawa `accessToken` di tingkat atas (`1c13ee6`). `apiMentah.get`
melakukan hal yang sama untuk GET berkursor (riwayat langganan, `10c7efb`),
dan `api.delete` serta `apiData.delete` menerima body opsional untuk hapus
akun oleh admin (`c824f18`).

```ts
apiData.get<Produk[]>(EP.produk.list)
apiData.post<Produk>(EP.produk.list, payload)
```

### `lib/api/error.ts`
`ApiError` dengan `status`, `message`, `errors[]`, `code`. Helper:
`isUnauthorized`, `isForbidden`, `isNotFound`, `isConflict`, `isRateLimited`,
dan `pesanError(err, fallback)` untuk menampilkan pesan.

### `lib/api/ulang.ts`
`bolehUlangKueri` dan `ulangKecuali4xx(batas)`: aturan `retry` seluruh
kueri. Galat 4xx tidak diulang, galat jaringan dan 5xx sampai batas
(keputusan rancangan butir 40, PW37).

### `lib/api/normalize.ts`
`unwrap` membuka keenam bentuk envelope backend; `normalizeId` mengubah `_id`
menjadi `id` secara rekursif dan membuang `__v`. **Tipe di `types/` wajib
memakai `id`, tidak pernah `_id`.** Tipe modul yang belum dimigrasikan
diperbaiki bersama modulnya (Langkah migrasi satu modul, langkah 3).
`unwrap` juga meneruskan `pagination` (`Paginasi`: page, limit, total, dan
totalPages) sebagai `HasilApi.pagination` bila backend mengirimnya, dengan
nilai yang bukan angka dibaca 0 (daftar penjualan sejak backend `465b438`).

### `lib/auth/`
- `session.ts` — store token dan payload di memori. `tandaiKeluar()` hanya mengakhiri sesi pengguna; `akhiriSesi()` mengakhiri keduanya (logout).
- `perpanjang-sesi.ts` — satu-satunya pemanggil kedua endpoint refresh; hasilnya `token`, `ditolak` (hanya 401 dan 403), atau `terganggu` (SG1a).
- `pemulihan-sesi.ts` — memulihkan sesi saat halaman dimuat, dan mengulanginya berkala selama server terganggu (SG2a).
- `penanda-ditolak.ts` — penanda di `sessionStorage` bahwa sesi diakhiri 403 pembekuan, agar `/login` tidak mengalihkan kembali (SG3a).
- `sessionChannel.ts` — koordinasi refresh antar tab lewat `BroadcastChannel`.
- `useSession.ts` — hook: `pengguna`, `permissions`, `status`, `sudahMasuk`, `adaTokenAkun`, `akun`, dan `adalahAdmin`.
- `tujuan.ts` — aturan pengalihan guard sebagai fungsi murni: `tujuanGuardDashboard` dan `tujuanGuardAdmin` (`0f54b3c`), `tujuanLoginAkun` (SG3a), dan `sesiBelumPasti` untuk status `memuat` dan `terganggu`.
- `pesan-login.ts` — pesan sekali pakai untuk area login (`titipPesanLogin`, `ambilPesanLogin`), ditampilkan `app/login/layout.tsx` setelah sesi diakhiri (keputusan PF7a).
- `permissions.ts` — `IZIN`, `IZIN_HALAMAN`, `bolehBukaHalaman`, `bolehBukaGrup`, serta `IZIN_LINTAS_OUTLET` dan `bolehLintasOutlet` (izin lintas outlet; null sampai backend menetapkan namanya, keputusan rancangan butir 18; berisi `akses-lintas-outlet` sejak `2eb668a`, B142). Syarat di `IZIN_HALAMAN` berupa satu izin, atau array izin yang cukup dipenuhi salah satunya (`SyaratIzin`), untuk endpoint yang menerima izin alternatif (`inti/keputusan-rancangan.md` butir 16). Sejak `bc388c6`: `IZIN` memuat 23 izin tulis halaman form, `IZIN_HALAMAN` memuat seluruh 83 rute di bawah `/dashboard` dengan pola `[id]` untuk rute berparameter, `syaratRute` mencocokkan persis lalu pola bersegmen sama, dan `bolehBukaRute` dipakai gerbang rute (keputusan GR1a sampai GR7a). Sejak `dc0af1c` `IZIN` menjadi satu sumber nama izin (71 nama dalam tiga kelompok: ruang dan baca, tulis halaman form, dan aksi di dalam halaman); `features/<modul>/izin.ts`, layout, dan sidebar merujuk ke sana, dan hanya data template role yang tetap teks. Sejak `729c16a` 72 nama, bertambah `ubahBooking`. Sejak `f61e146` bertambah `stockAdjustmentOutlet` dan `stockAdjustmentGudang`, dan keempat entri stock adjustment memakai syarat alternatif (RH3a). Per `a7ceffd` 95 nama; sejak `90537c7` 107, bertambah 12 izin shift, pola roster, dan jadwal shift (B139, B140), dan delapan rute SDM menuntut `read-location`.

### `lib/queryKeys.ts`
Hierarkis. Setiap domain punya akar `semua`, lalu `daftar(filter)` dan
`detail(id)`. Invalidasi akar membatalkan seluruh turunannya.

```ts
queryKeys.produk.semua          // ["produk"]
queryKeys.produk.daftar(filter) // ["produk", "daftar", filter]
queryKeys.produk.detail(id)     // ["produk", "detail", id]
```

### `features/<modul>/`
Pola yang sudah terbukti di bahan baku, pengguna, role, produk, kategori,
stock adjustment, jurnal stok, stok, stock opname, pengajuan stok, transfer
stok, penjualan, tipe aset, aset, tarif, sesi booking, akun kas, laporan,
shift, pola roster, jadwal, absensi, metode pembayaran, pajak, tenant,
pelanggan, diskon, auth, admin-akun, jurnal-transfer, dan pembelian-stok:

- `api.ts` — pemanggilan endpoint memakai `apiData` dan `EP`
- `hooks.ts` — `useQuery` dan `useMutation`, termasuk aturan invalidasi. Hook mutation menerima `onSuccess` dan `onError` dari halaman untuk toast dan reset dialog (`inti/keputusan-rancangan.md` butir 13)
- `schema.ts` — skema Zod untuk form
- `halaman-*.tsx` — komponen halaman bersama bila outlet dan gudang memakai halaman yang sama
- `form-*.tsx` — komponen form bersama untuk mode buat dan edit
- `payload.ts`, `pesan.ts`, `izin.ts`, `tampilan.ts`, `filter.ts` — fungsi murni untuk penyusunan payload, penerjemahan pesan error, aturan izin endpoint, penyiapan data tampilan, dan penyaringan daftar di klien (`inti/keputusan-rancangan.md` butir 9 sampai 11)
- Komponen pecahan halaman besar, misalnya `kartu-fasilitas.tsx` dan `panel-ringkasan.tsx` di `sesi-booking` (keputusan R9b)

Isi tiap `features/` yang sudah ada:

| Folder | Berkas | Catatan |
|---|---|---|
| `dashboard-outlet` | `kartu.ts`, `staf.ts`, `venue.ts`, `izin.ts`, `hooks.ts`, `kartu-ringkas.tsx`, `panel-grafik.tsx`, `panel-venue.tsx`, `panel-staf.tsx`, `banner-setup.tsx`, `halaman-dashboard-outlet.tsx` | Dashboard outlet (`3812763`, `0c5822b`; keputusan DB1a sampai DB6a). `banner-setup.tsx` mengajak melengkapi setup fitur (PF3a, PF6a). Empat berkas pertama fungsi murni; `izin.ts` menentukan panel yang dipasang, karena `useLabaRugi` dan `useDaftarSesiBooking` tidak dapat dimatikan Sejak `44a81d0` `gabungStatusStaf` menambah karyawan ruang yang izin hari itu, karena monitoring per lokasi tidak memuatnya (`kontrak/temuan.md` butir 165); tambahan itu dibuang 23 November 2026, karena monitoring sudah memuat staf yang izin (B348, butir 187). |
| `dashboard-gudang` | `api.ts`, `hooks.ts`, `izin.ts`, `ringkasan.ts`, `tampilan.ts`, `pesan-gagal.tsx`, `panel-alur.tsx`, `panel-stok-kritis.tsx`, `panel-jurnal.tsx`, `halaman-dashboard-gudang.tsx` | Dashboard gudang desain B (`06581f3`, `50dca2f`). Angka pengajuan dan surat jalan dari `GET /dashboard/gudang` (`antreanDariRingkasan`, `74b6af4`); jurnal lima baris dari lokasi Gudang pertama lewat `useHalamanJurnalStok` (`081d5dc`); panel dipasang menurut izin (`izin.ts`), dan tautan kartu hanya aktif bila gerbang halaman tujuannya terpenuhi (`urlBoleh`) |
| `izin-cuti` | `api.ts`, `hooks.ts` | Daftar izin dan cuti dari `GET /izincuti` untuk status staf dashboard (`3812763`, DB3a). Penyaringan tanggal di klien, karena backend tidak menyaringnya (`kontrak/temuan.md` butir 146) Sejak `96a7b40` `useIzinCutiHari(hari)` mengirim `status`, `dari`, dan `sampai` (B160), dan penyaringan klien dibuang. |
| `bahan-baku` | `api.ts`, `hooks.ts`, `izin.ts`, `schema.ts`, `bahan-baku-combobox.tsx`, `isian-kemasan.tsx`, `satuan.ts`, `pilih-satuan.tsx` | Modul percontohan Fase 2. `izin.ts` memuat `aksiBahanBaku` (Tambah dan Edit mengikuti gate rute buat dan ubah, Hapus `delete-bahan`; PW60, TR5a). Lokasi dan stok diambil dari `features/inventaris`; `useDaftarBahanBaku` juga dipakai inventaris gudang untuk master bahan baku. `BahanBakuCombobox`, pemilih bahan baku berpencarian untuk resep, dipindah dari `app/` di `152088b` (keputusan PR1a) dan dipakai form produk Kemasan per bahan (P87, B359; 23 November 2026): `isian-kemasan.tsx` bagian Kemasan form buat dan ubah, `satuan.ts` fungsi murni pilihan satuan (`pilihanSatuan`), `faktorKeDasar`, dan `teksJumlahBersatuan`, dan `pilih-satuan.tsx` pemilih satuan per baris di pembelian, pengajuan, surat jalan, dan hitung opname. |
| `inventaris` | `api.ts`, `hooks.ts`, `lokasi.ts`, `cakupan.ts`, `pemilih-lokasi-outlet.tsx`, `pesan-lokasi.tsx`, `akses-gudang.ts`, `use-akses-gudang.ts`, `schema-lokasi.ts`, `isian-lokasi.tsx`, `menu-aksi-stok.tsx`, `dialog-hapus-barang.tsx`, `stok-terbaca.ts`, `tab-stok.ts`, `ambil-koordinat.ts` | Lintas halaman inventaris; `MenuAksiStok` menampilkan Ubah batas minimum dan Sesuaikan stok menurut izin endpoint-nya (PW60, TR5a); `tab-stok.ts` memuat tab Semua dan Stok Kritis yang dibaca dari `?tab=` di Stok outlet, Inventaris gudang, dan Produk (LN16a); dipakai bahan baku, jurnal stok, stok outlet, inventaris gudang, stock opname, stock adjustment, pengajuan stok, penerimaan barang, dan penjualan. Lokasi: `useDaftarLokasi` dan `useLokasiBertipe` berbagi kunci `lokasi.daftar()`, sedangkan `useLokasiAktif` menyeragamkan cache lewat `lokasiTunggal`. Stok: `useDaftarInventory` (argumen `null` berarti belum siap; tanpa `locationID` berarti semua lokasi), `useUbahStokMinimum`, `useOpnameInventory`, dan `useTambahInventory`. Cakupan: `useCakupanLokasiOutlet` (status `lintas`: pemegang izin lintas outlet, seluruh outlet dengan pemilih; status `terkunci`: pengguna lain, lokasi aktif yaitu outlet tenant) dengan fungsi murni `tentukanCakupan`, `lingkupOutlet`, dan `modeLintasCakupan` (mode lintas hanya bagi pemegang `akses-lintas-outlet` dan `read-location`; selain itu terkunci lewat `/location/current`, yang cukup login sejak B397, PW60), serta komponen `PemilihLokasiOutlet` dan `PesanLokasi`. `useDaftarLokasi`, `useLokasiAktif`, dan `useCakupanLokasiOutlet` menerima opsi `aktif` (bawaan true) untuk mematikan permintaan yang tidak dibutuhkan. Satu-satunya tempat hook lokasi, inventory, dan cakupan. `useLokasiRuang(ruang, { aktif })` (sejak `dcc22e0`) memberi lokasi satu ruang untuk pemisahan data per ruang di shift dan pola roster, dan tidak meminta apa pun selama `aktif` false. Sejak `9ce288b`: `useBuatLokasi` membuat lokasi dan menunggu invalidasi `lokasi.semua` sebelum callback halaman (setup gudang); `akses-gudang.ts` memuat `tentukanAksesGudang` dan `tujuanAksesGudang` untuk layout gudang (GD4a); `schema-lokasi.ts` memuat `skemaLokasi`, `NILAI_AWAL_LOKASI`, dan `payloadBuatLokasi` untuk form lokasi (GD3a); sidebar dan layout gudang berbagi `useDaftarLokasi` (GD5a). Sejak `319bd99`: `usePerbaruiLokasi` dengan pola yang sama dengan `useBuatLokasi`; `nilaiAwalLokasi` dan `payloadPerbaruiLokasi` di `schema-lokasi.ts`; serta `IsianLokasi` (`isian-lokasi.tsx`), isian form lokasi yang dipakai setup dan pengaturan gudang, dengan mode `bacaSaja` (GD2a). Sejak `fcf2dd2`: `IsianLokasi` menerima `teks` per tipe lokasi (`TEKS_ISIAN_LOKASI`, bawaan gudang), dan Profil Toko memakainya untuk lokasi Outlet lewat `useLokasiAktif` dan `usePerbaruiLokasi` (PO12a). Sejak `753f61e`: `MenuAksiStok` (`menu-aksi-stok.tsx`), menu titik tiga aksi baris tabel stok outlet dan inventaris gudang (TB16a). Sejak `e41fe76`: `useHalamanInventory(params \| null)` dengan `paramHalamanInventory` (`cakupan.ts`: lokasi, `tipeLokasi`, `cari`, `stokKritis`, `page`, `limit`; B342, PV1a) untuk stok outlet, inventaris gudang, dan bahan baku outlet `stok-terbaca.ts` menyusun rincian kemasan dari `stokTerbaca` (B362) untuk daftar stok outlet dan gudang. Sejak PW101: `useAmbilKoordinat` (`ambil-koordinat.ts`) mencari koordinat perangkat dengan batas 15 detik dan pesan per sebab untuk tombol Ambil koordinat Setup dan Deteksi Otomatis `IsianLokasi` (`modul/setup-akun.md`, KO1a). |
| `pengguna` | `api.ts`, `hooks.ts`, `peran.ts`, `izin.ts`, `lokasi-kerja.ts`, `halaman-pengguna.tsx`, `widget-pengguna.tsx`, `hooks-profil.ts`, `schema-profil.ts`, `tampilan-profil.ts`, `halaman-profil.tsx` | Komponen halaman dipakai outlet dan gudang. Profil sendiri (`091be4e`): `usePenggunaSaya` membaca pengguna milik sesi lewat `GET /pengguna/:id` (kunci `pengguna.detail(id)`, dimuat ulang saat dibuka), dan dipakai halaman profil, kaki sidebar, serta form buat stock opname (nama PIC, `eb0181f`), sehingga ketiganya berbagi cache; `usePerbaruiProfil` menunggu invalidasi akar, kecuali bila PIN ikut berubah (PF7a). `schema-profil.ts` memuat `skemaDataDiri` (nama 3 sampai 50 karakter, nomor HP) dan `skemaPin` (PIN baru tepat 6 digit, pasangan `pinLama` dan `pinBaru`) sejak revisi 24 November 2026 (PU1a, `36c3ad7`; sebelumnya satu `skemaProfil`), `nilaiAwalDataDiri`, `NILAI_AWAL_PIN`, `payloadDataDiri` (hanya field yang berubah, butir 15; nomor HP dikosongkan sebagai null), `payloadGantiPin`, `hanyaAngka`, `saringNomorHp`, `inisialNama`, dan `kunciFormProfil` (respons pengguna tanpa `updatedAt`). `HalamanProfil` memasang form lewat kunci itu (butir 8); `tampilan-profil.ts` memuat teks ringkasan (akses, lokasi kerja, status, peran dan toko) dan slug tab `?tab=keamanan-pin`. `components/sidebar-pengguna.tsx` memakai `useGantiPengguna` (`features/auth/hooks.ts`, PU2a). `ruang-staf.ts` memuat `ruangPengguna` dan `penggunaDiRuang` (RS1a): ruang staf dari lokasi kerja, lalu izin dashboard, lalu outlet, dipakai `useDaftarPengguna` dan lonceng. `lokasi-kerja.ts` memuat `aksesRuang` (izin dashboard ruang dan lokasi kerja yang tidak menutupnya, LK3a), satu pintu bagi pemilih ruang sidebar dan lonceng (LN21a), serta `peringatanLokasiKerjaStok` untuk peringatan lokasi kerja di dialog pengguna (TR3a, PW60) |
| `role` | `api.ts`, `hooks.ts`, `constants.ts`, `nilai-awal.ts`, `schema.ts`, `payload.ts`, `izin.ts`, `form-role.tsx` | `izin.ts` (`aksiRole`, PW73) menggerbang Tambah Posisi, Edit, dan Hapus; `form-role.tsx` dipakai halaman edit dan kostum; `useLevelPenggunaAktif` dipakai lintas modul. Sejak `f5fe574`: `FormRole` memuat detail lewat `useRole`, yang dimuat ulang saat halaman dibuka, lalu memasang `IsiFormRole` setelah `isFetchedAfterMount` (butir 8), dan menampilkan pesan beserta tautan kembali bila detail gagal dimuat; `nilaiAwalRole` di `nilai-awal.ts` menyusun nilai awal form (wewenang dasar untuk posisi baru) dan memisahkan wewenang terlarang, yang tidak ditampilkan tetapi tetap dikirim saat simpan. Sejak `597a163`: isian form memakai React Hook Form dan Zod dengan `buatSkemaRole(levelPengguna)` di `schema.ts` (RL1a dan RL3a); `payload.ts` memuat `payloadBuatRole`, `payloadPerbaruiRole` (hanya field yang berubah, butir 15, RL2a), dan `adaPerubahanRole`; `useSimpanRole` menerima `SimpanRole` (tanpa id membuat, dengan id mengubah sebagian); dan `constants.ts` memuat `PENJELASAN_IZIN_DASAR` |
| `produk` | `api.ts`, `hooks.ts`, `filter.ts`, `schema.ts`, `payload.ts`, `izin.ts`, `hapus.ts`, `form-produk.tsx`, `bagian-resep-produk.tsx` | `form-produk.tsx` dipakai halaman buat dan edit; `useDaftarProduk` dipakai halaman kategori, pajak, dan buat penjualan; `bolehBacaProduk` menerima `read-produk` atau `akses-pos`. `susunPayloadProduk` mengirim `locationID` lokasi aktif untuk produk beresep, yang dimuat form lewat `useLokasiAktif` hanya bagi pemegang `read-location` (backend `yoga`, keputusan PY7a). Sejak `b887278`: `schema.ts` memuat `satuanResepUntukBahan` dan `buatSkemaProduk`, yang membatasi satuan resep ke `availableUnits` bahan terpilih. Sejak `f64b518`: `SATUAN_RESEP` memuat pak dan unit (NZ13a). Sejak `624761a`: halaman daftar produk memakai `useHalamanProduk` dengan `paramHalamanProduk` (`filter.ts`: `cari`, `stokKritis`, `page`, `limit`; B340, PV1a) dan `keepPreviousData`. Sejak `826f0ab`: `hapus.ts` memuat `produkSudahTerhapus`; di halaman produk, hapus yang dijawab 404 menutup dialog dan memuat ulang daftar lewat `useInvalidasiProduk` (HP1a, `946ce02`) |
| `kategori` | `api.ts`, `hooks.ts`, `schema.ts`, `pesan.ts`, `izin.ts` | `useDaftarKategori` dipakai form produk; `izin.ts` (`aksiKategori`, PW73) menggerbang Tambah, Edit, dan Hapus; `pesan.ts` menentukan field duplikat karena respons backend tidak dapat diandalkan |
| `stock-adjustment` | `api.ts`, `hooks.ts`, `filter.ts`, `tampilan.ts`, `ruang.ts`, `tautan-sumber.tsx`, `halaman-daftar-stock-adjustment.tsx`, `halaman-detail-stock-adjustment.tsx`, `kolom-item.tsx` | Hanya baca; komponen daftar dan detail dipakai outlet dan gudang lewat `ruang` (`URL_DAFTAR_ADJUSTMENT` dan `TIPE_LOKASI_RUANG` di `ruang.ts`); daftar menerima `lingkup`, `memuatLingkup`, `penghalang`, dan `pemilihLokasi`, dan detail menolak adjustment yang tipe lokasinya bukan milik ruang itu; `useHalamanStockAdjustment(params \| null)` meminta satu halaman lewat `paramHalamanAdjustment` (`filter.ts`: `locationID` atau `tipeLokasi`, `cari`, `page`, `limit`; B106, B108, B109) dengan `keepPreviousData` (null berarti lingkup belum siap), dan `useStockAdjustment` tidak mengulang permintaan saat 404. `tampilan.ts` menyusun baris item (`susunBarisItem`: saldo saat disetujui, stok saat draf bila berbeda, dan koreksi) dan sumber (`susunSumber`: label beserta tautan ke dokumen opname di ruang sesuai tipe lokasi); `tautan-sumber.tsx` dipakai daftar dan detail |
| `jurnal-stok` | `api.ts`, `hooks.ts`, `filter.ts`, `tampilan.ts`, `halaman-jurnal-stok.tsx`, `dialog-rincian-jurnal.tsx` | Hanya baca; daftar memakai `DataTable` dengan dialog rincian (TB9a), dan `teksJumlahJurnal` di `tampilan.ts` dipakai tabel dan dialog; komponen halaman dipakai outlet dan gudang, dibedakan lewat `ruang`, `lokasiID` (satu lokasi; ruang gudang dan pilihan Semua Outlet diterjemahkan halaman pemakainya lewat `useLokasiBertipe` dan `lokasiJurnalOutlet`), `penghalang`, dan `pemilihLokasi` (pemegang izin lintas outlet di ruang outlet). `useHalamanJurnalStok` meminta satu halaman lewat `paramHalamanJurnal` (lokasi, periode, arah, alasan, `cari` nama bahan, `page`, `limit`; B102, B108) dengan `keepPreviousData`, dan tidak meminta data selama lokasi belum diketahui (`b03c276`) |
| `stock-opname` | `api.ts`, `hooks.ts`, `filter.ts`, `payload.ts`, `izin.ts`, `halaman-daftar-stock-opname.tsx`, `halaman-detail-stock-opname.tsx`, `dialog-aksi-opname.tsx`, `form-buat-stock-opname.tsx`, `sel-hitung-fisik.tsx` | Ketiga komponen dipakai outlet dan gudang lewat `ruang` dan `TEKS`. Daftar menerima `lingkup` dan `pemilihLokasi`; form buat menerima `sumberLokasi` (tetap atau pilih). `payload.ts` hanya mengirim item yang berubah dibanding data server (`petakanNilaiServer`), dikendalikan `SERVER_TERIMA_HITUNGAN_KOSONG` selama validator backend menolak hitungan kosong; `izin.ts` memuat `bolehHitungOpname` dan `bolehTinjauOpname`; `useStockOpname` tidak mengulang permintaan saat 404. Sejak `eb0181f`: detail menolak dokumen yang tipe lokasinya bukan milik ruang itu (`TIPE_LOKASI_RUANG` dari `features/stock-adjustment/ruang.ts`), dan form buat membaca nama PIC lewat `usePenggunaSaya`. Daftar meminta satu halaman lewat `useHalamanStockOpname` dan `paramHalamanOpname` (`filter.ts`: lokasi atau `tipeLokasi`, status, `cari`; B106, B108, B109) `sel-hitung-fisik.tsx` sel Stok Fisik: satu isian satuan dasar, atau baris jumlah + satuan untuk bahan berkemasan yang dikirim sebagai `rincianFisik` (B366). Daftar menerima filter Periode dibuat (`queryPeriode`, B356). |
| `pengajuan-stok` | `api.ts`, `hooks.ts`, `filter.ts`, `izin.ts`, `arah.ts`, `payload.ts`, `schema.ts`, `tahap.ts`, `tampilan.ts`, `halaman-daftar-pengajuan-stok.tsx`, `form-pengajuan-stok.tsx`, `halaman-edit-pengajuan-stok.tsx`, `halaman-detail-pengajuan-outlet.tsx`, `halaman-detail-pengajuan-gudang.tsx`, `panel-surat-jalan.tsx`, `kolom-barang.tsx` | Komponen daftar dipakai outlet dan gudang lewat `ruang` dan `TEKS` (tab, label status, kolom lokasi; aksi baris di menu titik tiga `DataTable`, TB10a), `lingkup`, `pemilihLokasi`, dan `penghalang`. `filter.ts` menyusun query satu halaman (`paramHalamanPengajuan`: status tab, `suratJalan`, `dariTipeLokasi`, `locationID`, `cari`; B104, B108 sampai B110) untuk `useHalamanPengajuanStok`; `arah.ts` memuat `arahPengajuanValid` (gudang asal di `dariLokasi`, outlet peminta di `keLokasi`), dipakai penjaga setujui dan surat jalan di detail gudang; `izin.ts` mencerminkan aturan status per izin di `pengajuanStokService.getAll` dan memuat izin aksi per tombol. `form-pengajuan-stok.tsx` dipakai buat dan revisi: `FormPengajuanStok` menentukan outlet peminta (terkunci ke outlet tenant bagi pengguna tanpa izin lintas outlet) lalu memasang `IsiFormPengajuanStok`, dengan skema di `schema.ts` (jumlah sebagai teks) serta `susunPayloadPengajuan` dan `nilaiAwalPengajuan` di `payload.ts`; halaman edit memasang form setelah detail termuat ulang. Detail outlet dan gudang adalah dua komponen terpisah; `usePengajuanStok` tidak mengulang permintaan saat 404. `tahap.ts` memetakan APPROVED dan PENDING menjadi PERLU_SURAT_JALAN atau SURAT_JALAN_DIBUAT menurut `transferStokID`, dasar badge, tab gabungan (`DISETUJUI` dan `PERLU_SURAT_JALAN` di `izin.ts`), panel surat jalan, dan hitungan dashboard gudang; `paramHalamanPengajuan` mengirim tab gabungan sebagai status dipisah koma, dan Perlu Surat Jalan gudang dengan `suratJalan=belum` serta `dariTipeLokasi=Gudang` (B110, AR6a); slug `?tab=` per ruang ada di `tampilan.ts` (`781c861`, `a68a75f`) |
| `transfer-stok` | `api.ts`, `hooks.ts`, `payload.ts`, `filter.ts`, `izin.ts`, `tampilan.ts`, `halaman-daftar-transfer.tsx`, `halaman-detail-transfer.tsx`, `halaman-revisi-transfer.tsx`, `halaman-pengiriman.tsx`, `halaman-daftar-penerimaan.tsx`, `halaman-detail-penerimaan.tsx`, `ruang.ts`, `kolom-muatan.tsx` | Surat jalan dan penerimaan sadar-ruang (`ruang.ts`, P8): ruang gudang (daftar, detail, revisi, pengiriman, Penerimaan Stok) dan outlet (Kirim Barang serta daftar dan detail penerimaan), serta pembuatan surat jalan dari pengajuan (`useBuatSuratJalan`) untuk detail gudang pengajuan. Keenam komponen terpisah menurut perannya dan hanya berbagi lapisan data (`modul/inventaris.md`, submodul transfer). Seluruh daftar berhalaman di server lewat `useHalamanSuratJalan`: daftar surat jalan dengan `paramHalamanSuratJalan` (status, `dariTipeLokasi`, `cari`; B105, B108, B109), dan sejak TS2a (`e056daa`) Penerimaan serta Pengiriman dengan `paramHalamanPemantauan` (DIKIRIM, lokasi atau tipe lokasi asal dan tujuan, `cari`), polling 30 detik, dan `KakiPaginasi` di bawah daftar kartu. `izin.ts` memuat `aksiSuratJalan`: kirim, revisi, dan batal hanya untuk PENDING, terima hanya untuk DIKIRIM, masing-masing dengan izin endpoint-nya. `payload.ts` memuat `susunPayloadTerima` (seluruh item dengan `itemId` bila ada dan `bahanBakuID` sebagai cadangan, jumlah diterima apa adanya termasuk 0, dan item tanpa keduanya menahan penerimaan; `6e314ae`) dan `susunPayloadRevisi`. `useTransferStok` tidak mengulang saat 404 dan dimuat ulang saat halaman dibuka; halaman revisi dan detail penerimaan memasang form setelah `isFetchedAfterMount`. Mutation aksi menginvalidasi akar sesuai efek backend. Daftar penerimaan memakai `useCakupanLokasiOutlet`. Tab daftar surat jalan tersimpan di `?tab=` dengan slug `SLUG_TAB_TRANSFER` (`a68a75f`) |
| `penjualan` | `api.ts`, `hooks.ts`, `filter.ts`, `filter-panel.ts`, `izin.ts`, `payload.ts`, `tampilan.ts`, `stok-keluar.ts`, `kartu-stok-keluar.tsx`, `dialog-void-penjualan.tsx`, `halaman-daftar-penjualan.tsx`, `halaman-detail-penjualan.tsx`, `halaman-pembayaran-penjualan.tsx`, `halaman-buat-penjualan.tsx`, `simulasi.ts`, `kartu-item-penjualan.tsx`, `ringkasan-tagihan.tsx`, `dialog-konfirmasi-penjualan.tsx`, `kartu-pelanggan.tsx`, `kartu-diskon-global.tsx`, `pilihan-diskon.ts`, `kolom-detail.tsx` | Hanya ruang outlet; keempat halaman di `app/` tipis. Daftar menerima `lingkup`, `penghalang`, dan `pemilihLokasi`, dan kembali ke halaman 1 saat lingkup berganti (LP1a). `filter.ts` memuat `filterServerPenjualan` (delapan filter yang diterapkan backend), `tentukanLingkupPenjualan`, `paramLingkupPenjualan` (lingkup satu lokasi sebagai query `locationID`, disaring server sejak `20c026b`, keputusan RG4a), dan pilihan jumlah baris (`PILIHAN_UKURAN_HALAMAN`, `UKURAN_HALAMAN_BAWAAN`). `useDaftarPenjualan(filter, halaman, ukuran, siap, urutan, paramLokasi)` meminta satu halaman (`page` dan `limit`) beserta lingkup outlet dan mempertahankan data halaman sebelumnya selama halaman berikutnya dimuat; daftar menyerahkan angka `pagination` ke footer `DataTable` lewat `paginasiServer`, dan urutan kolom lewat `urutanServer` (PB6a dan PB14a; urutan server sejak `a4304ce`, PY6a). `paramUrutanPenjualan` dan `KOLOM_URUT_PENJUALAN` di `filter.ts` memetakan urutan ke `sort` dan `order`, yang ikut kunci query. `izin.ts` memuat `aksiPenjualan` (aksi per status dan izin, PB1a), `IZIN_PENJUALAN`, dan `bolehBatalkanPembayaran` (PB5a); `tampilan.ts` memuat label dan urutan status (`TAMPILAN_STATUS_PENJUALAN`, `URUTAN_STATUS_PENJUALAN`) serta pesan void dan batal pembayaran. `usePenjualan` tidak mengulang saat 404; `useVoidPenjualan` untuk DRAFT dan UNPAID tanpa pembayaran (PB2a), dengan alasan opsional lewat `susunPayloadVoidPenjualan` dan `DialogVoidPenjualan`, yang dipakai detail dan daftar (PY5a); `useFinalisasiPenjualan` menginvalidasi penjualan, inventory, produk, dan jurnal stok; `useBuatPenjualan` mengirim `x-idempotency-key` (K3a). `payload.ts` memuat `lokasiFinalisasi`, `susunPayloadFinalisasi`, `validasiPenjualan` (termasuk jam transaksi lengkap, keputusan K-TW5a), dan `susunPayloadPenjualan` (tanggal dan jam lewat `gabungTanggalWaktu`, sehingga tidak pernah bergeser; diskon lewat `diskonItem` dan `diskonGlobal`, tanpa `penggunaID`, PB7a). Buat penjualan memakai `PilihTanggal` dan `InputWaktu`, dan filter tanggal daftar memakai `PilihTanggal` (`e43e000`). Sejak 19 November 2026 filter daftar memakai bilah dan panel samping seragam (FL1a): `filter-panel.ts` memuat `FilterPanelPenjualan`, `FILTER_KOSONG`, `filterDariUrl` dan `SLUG_STATUS_URL` (isian Status dari `?status=belum-bayar` atau `?status=sebagian`, LN9a dan LN18a), opsi tipe dan metode, `jumlahFilterAktif`, dan `pilFilterPenjualan`; nomor referensi kotak cari tersendiri. Kartu Stok Keluar di detail (VD4a): `stok-keluar.ts` mengelompokkan `rincianStok` per produk. |
| `pembayaran` | `api.ts`, `hooks.ts`, `payload.ts` | Riwayat pembayaran dibaca dari `pembayaran[]` detail penjualan (PB4a), sehingga `useDaftarPembayaran`, `pembayaranApi.daftar`, dan `filter.ts` dibuang di `b85c2bd`. `useBuatPembayaran` membuat pembayaran, dan `useBatalkanPembayaran` mengirim `PUT /pembayaran/:id` berstatus VOID dengan alasan opsional sebagai `alasanVoid` (PB5a, PY5a). `payload.ts` memuat `nominalDariTeks`, `validasiPembayaran`, `susunPayloadPembayaran` (tanpa `status` dan `akunKasID`, K2a dan PB3a), `susunPayloadBatalPembayaran`, dan `teksAkunTujuan` (akun kas tujuan dari metode terpilih) Sejak `26093b0`: `pembayaranApi.buat` menerima kunci idempotensi sebagai argumen kedua, dan `useBuatPembayaran` menerima `{ payload, kunci }` (RH1a) |
| `metode-pembayaran` | `api.ts`, `hooks.ts`, `filter.ts`, `schema.ts`, `payload.ts`, `izin.ts`, `tampilan.ts`, `form-metode-pembayaran.tsx`, `halaman-form-metode-pembayaran.tsx`, `halaman-daftar-metode-pembayaran.tsx` | Dibuat untuk modul penjualan (K1a), dilengkapi submodul metode pembayaran modul Pengaturan outlet (`3359497`). `useDaftarMetodePembayaran()` memberi metode aktif untuk pilihan kasir (`metodeAktif`), dan `useDaftarMetodePembayaran({ semua: true })` seluruh metode untuk halaman kelola (`showAll=true`, kunci `daftar({ semua: true })`, PO2a). `useMetodePembayaran` dimuat ulang saat halaman dibuka dan tidak mengulang 404; `useBuatMetodePembayaran` dan `usePerbaruiMetodePembayaran` menunggu invalidasi akar. `payload.ts` memuat `payloadBuatMetode` (keempat field allowlist, `kontrak/temuan.md` butir 84) dan `payloadUbahMetode` (hanya field yang berubah, butir 15); `schema.ts` memuat `buatSkemaMetodePembayaran` (akun nonaktif ditolak saat buat, pindah, dan mengaktifkan kembali); `tampilan.ts` memuat `pilihanAkun`, `masihDalamBatas` (PO3a), dan `metodeAktifTerakhir` (PO5a); `izin.ts` memuat `aksiMetodePembayaran`. `FormMetodePembayaran` dipakai buat dan ubah. `namaMetode` dibuang di `b85c2bd` (PB4a). Sejak `3b4f35b`: `metodeAktifTerakhir` dipakai untuk menahan (NZ4a), yaitu menu Nonaktifkan mati dan `FormMetodePembayaran` menerima `bolehNonaktif`; tombol Tambah tetap hidup saat batas tercapai (NZ5a) |
| `akun-kas` | `api.ts`, `hooks.ts`, `filter.ts`, `schema.ts`, `mutasi.ts`, `halaman-mutasi.tsx`, `dialog-rincian-mutasi.tsx`, `ubah.ts`, `izin.ts`, `dialog-status-akun.tsx`, `halaman-ubah.tsx` | Dibuat untuk modul penjualan (K1a), dilengkapi modul keuangan (`45187b6`). `useDaftarAkunKas` (kunci `daftar()`) dipakai daftar akun kas, kartu ringkasan keuangan, pembayaran penjualan, dan form metode pembayaran (`3359497`); `useBuatAkunKas` menginvalidasi akar `akunKas.semua`; `akunKasAktif` untuk pembayaran. `skemaAkunKas` memakai `z.coerce` dengan tipe masukan dan keluaran eksplisit tanpa `.default()` (KU3a), dan nama serta nomor dipangkas (KU7a). Mutasi arus kas (`e129f9d`): `akunKasApi.mutasi` memakai `api.get` agar `pagination` terbawa, dan `ringkasan` membaca `GET /akunkas/:id/ringkasan`; `useDaftarMutasi(filter, halaman, ukuran)` mempertahankan halaman sebelumnya, dan `useRingkasanMutasi(filter)` diam selama tidak ada akun terpilih (MK2a); keduanya ber-`staleTime` 0, karena pembayaran mengubah buku tanpa menginvalidasi akar `akunKas`. `mutasi.ts` memuat `filterAwalMutasi` (MK3a), `paramPeriodeMutasi` dan `filterServerMutasi` (batas hari lokal sebagai ISO utuh), `ARAH_JENIS`, `LABEL_JENIS`, `pilihanJenis`, `gantiArah`, `namaAkunMutasi`, `teksJumlahMutasi`, dan `tanggalTransaksiBerbeda`. `HalamanMutasi` memakai `DataTable` ber-`paginasiServer`. `filter.ts` juga memuat `akunKasNonAktif` untuk bagian lipat halaman akun kas (AK1a, `6a57d12`). Ubah akun kas (`1bc76f4`): `akunKasApi.ubah` memanggil `PUT /akunkas/:id` dengan `PayloadUbahAkunKas` (field `FIELD_UPDATE` validator backend); `useUbahAkunKas` menginvalidasi akar `akunKas.semua` dan `metodePembayaran.semua`. `ubah.ts` memuat `skemaUbahAkunKas` (tanpa saldo dan status, dengan batas panjang backend), `isianAwalUbah`, `payloadUbahAkunKas` yang mengembalikan hanya field yang berubah (UA4a), `adaPerubahanAkunKas`, dan `urlUbahAkunKas`. `izin.ts` memuat `aksiAkunKas` (`update-akunkas`). `DialogStatusAkun` mengirim hanya `{ status }` dan menampilkan penolakan backend di dalam dialog (UA2a dan UA3a). `HalamanUbahAkunKas` membaca akun dari `useDaftarAkunKas`; sejak `dc0af1c` tanpa cabang keterangan izin, karena gerbang rute menuntut `update-akunkas` untuk rutenya (GR5a). Sejak `d23844a`: `akunKasApi.ringkasanGabungan` (`GET /akunkas/ringkasan`), `useRingkasanMutasi` yang memakainya saat tidak ada akun terpilih (NZ1a), serta `namaAkunBaris`, `namaPencatat`, dan `tautanPenjualanMutasi` di `mutasi.ts` (NZ2a) |
| `jurnal-transfer` | `api.ts`, `hooks.ts`, `schema.ts`, `payload.ts`, `izin.ts`, `halaman-pindah-dana.tsx`, `dialog-batal-transfer.tsx`, `dialog-rincian-transfer.tsx` | Pindah Dana antar akun kas (`e53c016`, keputusan DN1a sampai DN3a). `jurnalTransferApi.daftar` memakai `api.get` agar `pagination` terbawa; `buat` memanggil `POST /jurnaltransfer`, dan `batalkan` memanggil `PUT /jurnaltransfer/:id`, karena backend tidak punya `DELETE`. `useDaftarTransfer(filter, halaman, ukuran)` mempertahankan halaman sebelumnya; `useBuatTransfer` dan `useBatalkanTransfer` menginvalidasi akar `jurnalTransfer.semua` dan `akunKas.semua`, karena transfer mengubah saldo dua akun dan buku mutasi. `schema.ts` memuat `skemaPindahDana` (jumlah sebagai teks, bilangan bulat minimal 1; keterangan wajib, paling panjang 500; akun tujuan berbeda dari sumber). `payload.ts` memuat `URL_PINDAH_DANA`, `ISIAN_AWAL_PINDAH_DANA`, `payloadBuatTransfer` (empat field, tanpa `tanggal`, DN3a), `payloadBatalTransfer` (status VOID, dan `catatan` hanya bila alasan diisi), `pesanSaldoKurang`, `pilihanTujuan`, `filterServerTransfer`, `LABEL_STATUS_TRANSFER`, dan `namaAkunTransfer`. `izin.ts` memuat `aksiTransfer` (baca, buat, batal). `HalamanPindahDana` memuat form bagi pemegang izin buat dan riwayat ber-`paginasiServer` bagi pemegang izin baca, dengan akun dari `useDaftarAkunKas`; `DialogBatalTransfer` dipasang saat dibuka, menampilkan penolakan backend di dalam dialog, dan hanya tertutup saat berhasil. Sejak `8072214`: `FilterTransfer` memuat `dari` dan `sampai`, `filterServerTransfer` mengirimnya sebagai `YYYY-MM-DD`, dan `adaFilterTransfer` menentukan tombol Reset Filter (NZ3a); sejak filter seragam 19 November 2026 tombol itu diganti pil aktif dan `pilFilterTransfer`, dan `adaFilterTransfer` dibuang |
| `laporan` | `api.ts`, `hooks.ts`, `periode.ts`, `grafik-laporan.tsx`, `arus-kas.ts`, `halaman-arus-kas.tsx`, `pembayaran-metode.ts`, `halaman-pembayaran-metode.tsx` | Laman Pembayaran per Metode (OM2a, 17 November 2026): `pembayaran-metode.ts` memuat rentang per pilihan periode, porsi, warna, dan busur cincin sebagai fungsi murni; datanya dari `GET /laporan/pembayaran-per-metode` sejak 23 November 2026 (B353). Arus Kas, Ringkasan Laba/Rugi, dan Pembayaran per Metode mengunduh PDF, Excel, atau CSV lewat `TombolUnduhLaporan` (P85). Halaman arus kas (LR3a, 12 November 2026): `arus-kas.ts` memuat filter, parameter, panel masuk dan keluar, serta label periode sebagai fungsi murni. Modul keuangan (`45187b6`). Sejak `b85c2bd` rentang dikirim sebagai tanggal lokal `YYYY-MM-DD` (`keTanggalLokal` dari `lib/waktu.ts`), karena backend `465b438` menolak format ISO. `useLabaRugi(rentang)` menyimpan seluruh filter, termasuk `startDate` dan `endDate`, di kunci `laporan.labaRugi`. `periode.ts` memuat `rentangPeriode` (hari ini, sejak Senin, atau sejak tanggal 1, sampai akhir hari ini), `rentangPeriodeSebelumnya` (pembanding KU5a), `rentangBulanIni` (kartu ringkasan), `jumlahkan`, `persentasePertumbuhan`, dan `teksPertumbuhan` |
| `pelanggan` | `api.ts`, `hooks.ts`, `schema.ts`, `payload.ts`, `izin.ts`, `tampilan.ts`, `halaman-pelanggan.tsx`, `form-pelanggan.tsx`, `dialog-hapus-pelanggan.tsx` | Dibuat untuk modul penjualan (K1a), dilengkapi submodul pelanggan (`d9365d3`). `useDaftarPelanggan` (kunci `daftar()`) dipakai halaman pelanggan, buat penjualan, dan buat reservasi, sehingga ketiganya berbagi satu cache. `useBuatPelanggan`, `usePerbaruiPelanggan`, dan `useHapusPelanggan` menunggu invalidasi akar sebelum callback. `schema.ts` memuat `skemaPelanggan` (buat dan ubah disatukan, isian dipangkas, email diperiksa bentuknya bila diisi); `payload.ts` memuat `NILAI_AWAL_PELANGGAN`, `nilaiAwalPelanggan`, `payloadBuatPelanggan` (isian opsional kosong tidak dikirim), dan `payloadPerbaruiPelanggan` (hanya field yang berubah, butir 15; isian yang dikosongkan dikirim sebagai teks kosong); `isianTidakTerkosongkan` dibuang di `1bb26c0` (NZ10a); `izin.ts` memuat `aksiPelanggan`. `HalamanPelanggan` memuat daftar dan kartu statistik; `form-pelanggan.tsx` memuat `FormTambahPelanggan` (panel dan dialog konfirmasi) dan `DialogUbahPelanggan`, yang memasang form setelah pelanggan dipilih (butir 8); `DialogHapusPelanggan` hanya tertutup saat berhasil. Sejak `fe9631f`: `tampilan.ts` memuat `labelPelanggan`, `labelPelangganTerpilih`, `cocokCariPelanggan`, dan `nilaiPilihanPelanggan`, dipakai pemilih pelanggan di buat penjualan dan buat reservasi (NZ8a) |
| `membership` | `api.ts`, `hooks.ts`, `izin.ts`, `schema.ts`, `tampilan.ts`, `dialog-member.tsx`, `dialog-paket.tsx`, `halaman-membership.tsx` | Laman Membership (MB1a sampai MB3a, 17 November 2026): `tampilan.ts` memuat masa berlaku dalam hari WIB, saringan, penjualan yang dapat dipakai, dan lencana laman Pelanggan sebagai fungsi murni. |
| `diskon` | `api.ts`, `hooks.ts`, `filter.ts`, `schema.ts`, `payload.ts`, `izin.ts`, `tampilan.ts`, `halaman-diskon.tsx`, `form-diskon.tsx`, `aturan-diskon.tsx`, `dialog-status-diskon.tsx`, `syarat-diskon.tsx` | Dibuat untuk modul penjualan (K1a), dilengkapi submodul diskon (`1e05df6`, `54f2938`, `52c550e`). `useDaftarDiskon` (kunci `daftar()` tanpa filter) dipakai halaman diskon, buat penjualan, dan buat reservasi; `useBuatDiskon` dan `usePerbaruiDiskon` menunggu invalidasi akar. `filter.ts` memuat `diskonAktif` (status Aktif, `sedangBerlaku`, dan cakupan, PD4a) dan `pilihDiskon` (aturan `bisaDigabung`, R7b). `schema.ts` memuat `skemaDiskon` (nilai sebagai teks; tanggal YYYY-MM-DD, jam HH:mm berpasangan, kuota bilangan bulat minimal 1). `payload.ts` memuat `NILAI_AWAL_DISKON`, `nilaiAwalDiskon`, `payloadBuatDiskon` (enam field dasar dan hanya aturan yang diisi), dan `payloadPerbaruiDiskon` (hanya yang berubah, butir 15; pengosongan sebagai null, 0, atau array kosong). `tampilan.ts` memuat `saringDiskon` dan `FilterDiskon` (filter di klien), `masihDalamBatas` dan `BATAS_DISKON_AKTIF` (PD2a), `teksNilai`, `ringkasAturan` (kolom Aturan), `aktifTetapiTidakBerlaku`, `syaratPemakaian`, dan `ATURAN_DISKON_KOSONG` untuk pembentuk objek di test. `izin.ts` memuat `aksiDiskon`. `HalamanDiskon` memuat daftar dan filter; `DialogFormDiskon` memasang form setiap kali dibuka (butir 8) beserta `IsianAturanDiskon`, bagian Aturan tambahan yang dapat dibuka dan ditutup (PD9a) dengan `PilihTanggal`, `InputWaktu`, dan daftar centang produk (PD6a, PD7a); `DialogStatusDiskon` menggantikan hapus (PD2a); `SyaratDiskon` dipakai keempat pilihan diskon kasir. Sejak `a80d2fa`: nilai awal form buat Non-Aktif saat batas tercapai, dan tombol tambah tetap hidup (NZ5a) |
| `pajak` | `api.ts`, `hooks.ts`, `izin.ts`, `filter.ts`, `schema.ts`, `payload.ts`, `tampilan.ts`, `halaman-pajak.tsx`, `form-pajak.tsx`, `tab-pajak-produk.tsx`, `pesan-pajak.tsx` | Dibuat untuk modul penjualan (K1a), dilengkapi submodul pajak modul Pengaturan outlet (`e0aaeca`). `useDaftarPajak` (kunci `daftar()`) dipakai halaman pengaturan dan buat penjualan (`pajakTransaksiAktif`, urut prioritas); `useRelasiPajakProduk(produkId)` memakai `queryKeys.produk.pajak`. Invalidasi ditunggu sebelum callback: buat ke akar pajak, perbarui dan hapus ke akar pajak dan produk, pasang dan lepas ke akar produk. `schema.ts` memuat `skemaPajak` (PO8a; tarif dan prioritas sebagai teks, anotasi `boolean` pada `refine`); `payload.ts` memuat `NILAI_AWAL_PAJAK`, `nilaiAwalPajak`, `payloadBuatPajak`, dan `payloadUbahPajak` (hanya field yang berubah sejak `50e6485`, NZ12a; sebelumnya ditambah `tipePajak`, `kontrak/temuan.md` butir 91); `tampilan.ts` memuat `LABEL_MODEL`, `labelModelRelasi`, `pajakTerpasang`, `pilihanPajakProduk` (PO6a), dan `pajakTransaksiTerdampak` (PO7a). `HalamanPajak` memasang `FormPajak` setiap kali dialog dibuka (butir 8) dan `TabPajakProduk`; `PesanPajak` untuk galat memuat. Sejak `d3443e2`: `izin.ts` memuat `URL_PAJAK` dan `aksiPajak`; `HalamanPajak` menjadi gerbang yang memasang `IsiHalamanPajak` hanya bagi pemegang `read-pajak` atau `akses-pos`, dan tombolnya mengikuti izin backend `fc29433`. Sejak `bc388c6` izin baca ditegakkan gerbang rute, dan `HalamanPajak` memasang `IsiHalamanPajak` langsung (GR4a) Sejak `ed4bfd3`: `tampilan.ts` memuat `relasiNonaktif`, dan `TabPajakProduk` menandai relasi ke pajak nonaktif (RH4a) |
| `beban-operasional` | `api.ts`, `hooks.ts`, `schema.ts`, `payload.ts`, `izin.ts`, `halaman-pengeluaran.tsx`, `halaman-catat-beban.tsx`, `petunjuk-kategori.tsx`, `dialog-beban.tsx` | Daftar beban berpaginasi server dengan filter, catat beban (Owner memilih tanggal, BO5a), ubah keterangan dan kategori, dan VOID beralasan (BO6a). Mencatat dan membatalkan menginvalidasi akar beban, akunKas, dan laporan. |
| `kategori-beban` | `api.ts`, `hooks.ts`, `schema.ts`, `izin.ts`, `halaman-kategori-beban.tsx` | Kelola kategori beban di Pengaturan (BO4a); mutasinya menginvalidasi akar kategori dan beban. |
| `pembelian-stok` | `api.ts`, `hooks.ts`, `izin.ts`, `schema.ts`, `payload.ts`, `ruang.ts`, `tampilan.ts`, `ringkasan.ts`, `halaman-daftar-pembelian-stok.tsx`, `halaman-detail-pembelian-stok.tsx`, `tombol-catat-belanja.tsx`, `halaman-catat-pembelian-stok.tsx`, `dialog-pembelian.tsx`, `halaman-belanja-stok.tsx` | Pembelian stok per ruang (`7f5c3ee` sampai `1e4f042`, keputusan PS1a sampai PS9a) dan tab Belanja Stok di Keuangan (`e073a9d`, BS1a sampai BS3a). `ringkasan.ts` mengambil seluruh halaman daftar untuk ringkasan; mencatat dan menghapus menginvalidasi akar pembelian, inventory, jurnal stok, dan bahan baku. Tombol Catat pembelian di Belanja Stok (BS4a): `ruangCatatBelanja` di `ruang.ts` menentukan ruangnya. |
| `tipe-aset` | `api.ts`, `hooks.ts`, `schema.ts`, `payload.ts` | Submodul reservasi (`074e98c`). `useDaftarTipeAset` memakai kunci `daftar()` (keputusan rancangan butir 12), dan dipakai juga form aset serta form buat dan edit tarif; `useTipeAset` tidak mengulang saat 404. Mutation menginvalidasi akar tipe aset, tarif, dan aset, karena daftar tarif dan aset menampilkan nama tipe aset. Satu skema buat dan edit dengan trim; `payloadBuatTipeAset` tidak mengirim deskripsi kosong, sedangkan `payloadUbahTipeAset` mengirim `""` agar deskripsi yang dikosongkan terhapus |
| `aset` | `api.ts`, `hooks.ts`, `schema.ts`, `payload.ts`, `tampilan.ts`, `izin-master.ts` | Submodul reservasi (`d3ae182`). `izin-master.ts` memuat aksi Tambah, Edit, dan Hapus ketiga master reservasi (aset, tarif, tipe aset) menurut izin (GR12a, PW72). `tampilan.ts` memuat `namaTipeAset`, untuk aset yang tipe asetnya sudah tidak ada (PB9a). `useDaftarAset` memakai kunci `daftar()` dan dimuat ulang setiap halaman dibuka, karena status aset dihitung backend dari sesi booking yang sedang berjalan; `useAset` tidak mengulang saat 404. Mutation menginvalidasi akar aset dan sesi booking. Satu skema buat dan edit dengan trim; `payloadAset` tidak mengirim status "digunakan", karena status itu dihitung, bukan disimpan |
| `tarif` | `api.ts`, `hooks.ts`, `schema.ts`, `payload.ts`, `form-tarif.tsx` | Submodul reservasi (`365553f`). `useDaftarTarif` memakai kunci `daftar()`; `useTarif` tidak mengulang saat 404 dan dimuat ulang setiap halaman edit dibuka, dan halaman edit memasang form setelah `isFetchedAfterMount` (keputusan rancangan butir 8). Mutation menginvalidasi akar tarif dan tipe aset, karena daftar tipe aset menampilkan tarif terkait. `skemaTarif` dipakai buat dan edit: `z.coerce` dengan tipe masukan dan keluaran eksplisit (keputusan T2a), harga kosong ditolak lewat `z.preprocess` (T3b), dan nama dipangkas (T4a); `NILAI_AWAL_TARIF` untuk buat. `payloadTarif` menyebut sepuluh field form satu per satu, dan `nilaiAwalTarif` menyusun nilai awal edit, termasuk id tipe aset dari `dataAset`. Jam mulai dan selesai memakai `InputWaktu` dengan `pisahTeksWaktu` dan `gabungTeksWaktu`, sehingga isian yang belum lengkap tetap tersimpan dan divalidasi skema (`e43e000`) Sejak 23 November 2026 halaman buat dan ubah memakai satu `FormTarif` (`form-tarif.tsx`; TF1a, menutup T1a) dengan tampilan halaman ubah. |
| `sesi-booking` | `api.ts`, `hooks.ts`, `tampilan.ts`, `status.ts`, `tautan-penjualan.tsx`, `schema.ts`, `waktu-booking.ts`, `payload.ts`, `halaman-buat-reservasi.tsx`, `kartu-fasilitas.tsx`, `panel-ringkasan.tsx`, `izin.ts`, `booking-penjualan.tsx` | Submodul reservasi (`eef371a`, `477f258`). `useDaftarSesiBooking(tanggal)` memakai kunci `sesiBooking.daftar(tanggal)`, segar 1 menit, dan dimuat ulang saat halaman dibuka dan saat jendela difokus. `useBookingBanyakTanggal` memakai kunci `banyakTanggal` untuk deteksi bentrok di buat reservasi, dimuat ulang tiap menit (keputusan rancangan butir 12). `useBuatBooking` menginvalidasi penjualan dan aset saat berhasil, dan daftar booking saat selesai termasuk gagal, agar penolakan bentrok 409 langsung terlihat. `tampilan.ts` memuat `bookingPerAset` (timeline tanpa booking VOID, R5a dan PB8a), `tautanPenjualanBooking` (R4b), dan `bookingBentrok` (hanya booking Aktif yang sudah dibayar, PB8a); `status.ts` memuat `labelStatusBooking` dan `bookingBertumpukBelumDibayar` (peringatan tanpa menahan simpan). Buat reservasi dipecah menjadi halaman, `KartuFasilitas`, dan `PanelRingkasan` (R9b); waktu per fasilitas disimpan sebagai `WaktuItem` di luar form lalu diisikan ke `waktuMulai` dan `waktuSelesai` lewat `gabungTanggalWaktu`, sehingga jam yang belum lengkap menjadi isian kosong yang ditolak skema (K-TW5a). Sejak `9b25433` tanpa status Tidak Datang. Sejak `729c16a`: `sesiBookingApi.detail` dan `tandaiSelesai`, `useTandaiSelesaiBooking` (menginvalidasi akar sesi booking dan aset; `useSesiBooking` dibuang di `a8ba941`), `bolehTandaiSelesai` di `izin.ts`, dan `BookingPenjualan`, yang dipasang detail penjualan untuk booking milik penjualan itu (NZ7a) |
| `shift` | `api.ts`, `hooks.ts`, `schema.ts`, `payload.ts`, `ruang.ts`, `halaman-shift-ruang.tsx`, `halaman-shift.tsx`, `form-shift.tsx`, `dialog-nonaktif-shift.tsx`, `izin.ts` | Submodul shift modul jadwal (`f99b7cf`). `HalamanShiftRuang` dipakai halaman outlet dan gudang (keputusan SH1b); ia memuat, menyimpan, dan menonaktifkan lewat `useDaftarShift(ruang)`, `useSimpanShift(ruang)`, dan `useNonaktifkanShift`, menampilkan toast, dan melempar ulang galat agar dialog bertahan. Mutation menunggu invalidasi shift, pola roster, dan jadwal shift, sehingga dialog tertutup setelah daftar termuat ulang. `ruang.ts` memuat `KUNCI_LOKASI_SHIFT` (null sampai backend memisahkan shift per lokasi, keputusan rancangan butir 18) dan `filterDaftarShift`, yang selama null mengirim `?workspace=` karena `GET /shift` tanpa query dijawab 500. `form-shift.tsx` memasang `IsiFormShift` setiap kali dialog dibuka (butir 8), dengan `skemaShift` dan `InputWaktu`; `hitungLintasHari`, `nilaiAwalShift`, dan `payloadShift` ada di `payload.ts` (SH2a, SH4a). `useDaftarShift` dipakai pola roster (`dcc22e0`) dan disiapkan untuk jadwal (butir 12); lokasi ruang dari `useLokasiRuang` di `features/inventaris` Sejak `8b5ad0f` `KUNCI_LOKASI_SHIFT` berisi `"locationID"` (B168), sehingga daftar disaring per lokasi ruang dan payload membawa lokasi. Sejak `90537c7` `izin.ts` memuat `aksiShift` (B139). |
| `pola-roster` | `api.ts`, `hooks.ts`, `schema.ts`, `payload.ts`, `ruang.ts`, `halaman-pola-roster-ruang.tsx`, `halaman-pola-roster.tsx`, `form-pola-roster.tsx`, `dialog-hapus-pola-roster.tsx`, `izin.ts` | Submodul pola roster modul jadwal (`dcc22e0`). `HalamanPolaRosterRuang` dipakai halaman outlet dan gudang (keputusan PL5); ia memuat pola lewat `useDaftarPolaRoster(ruang)` dan shift lewat `useDaftarShift(ruang)`, lalu menyimpan dan menghapus lewat `useSimpanPolaRoster(ruang)` dan `useHapusPolaRoster`, dengan toast dan galat yang dilempar ulang agar dialog bertahan. `ruang.ts` memuat `KUNCI_LOKASI_POLA_ROSTER` (null, butir 18) dan `filterDaftarPola`, tanpa query selama null. `form-pola-roster.tsx` memasang `IsiFormPolaRoster` setiap kali dialog dibuka (butir 8), dengan `buatSkemaPolaRoster(idShiftAktif)` yang menolak hari kerja tanpa shift dan shift nonaktif (PL1a). `payload.ts` memuat `terimaKetikanSiklus` dan `sesuaikanRincian` (PL3a), `payloadPolaRoster`, `tambahLokasiPolaRoster`, serta `labelShiftPola` dan `teksLabelShift` untuk penanda nonaktif Sejak `8b5ad0f` `KUNCI_LOKASI_POLA_ROSTER` berisi `"locationID"` (B168). Sejak `90537c7` `izin.ts` memuat `aksiPolaRoster` (B139). |
| `jadwal` | `tipe.ts`, `rentang.ts`, `pemetaan.ts`, `rencana.ts`, `hasil.ts`, `generate.ts`, `api.ts`, `hooks.ts`, `schema.ts`, `halaman-jadwal-ruang.tsx`, `halaman-jadwal.tsx`, `grid-jadwal.tsx`, `sel-shift.tsx`, `toolbar-jadwal.tsx`, `form-jadwal.tsx`, `halaman-generate-ruang.tsx`, `langkah-satu.tsx`, `langkah-dua.tsx`, `izin.ts` | Submodul kalender, kelola manual, dan generate modul jadwal (`19227f8`, `e2a0cfd`). `HalamanJadwalRuang` dan `HalamanGenerateRuang` dipakai rute outlet dan gudang. Karyawan dari `useDaftarPengguna` (`features/pengguna`) lewat `keKaryawanRuang`, shift dari `useDaftarShift`, dan pola dari `useDaftarPolaRoster` (butir 12). `rentangBulan` memakai tanggal lokal (J1a); `itemJadwal` memetakan libur, catatan, dan shift nonaktif; `rencanaSimpanJadwal` dijalankan `useSimpanJadwalHari` dengan satu ringkasan (JD6a); `pesanDitolak` menampilkan jadwal yang ditolak (J2a); `simulasiGenerate` menandai shift bermasalah dan menahan simpan (GN2a) Sejak `6a344b0` `rencanaSimpanJadwal` tanpa langkah hapus (B165), sejak `2319662` `hasilDariPenolakanSeluruh` membentuk ulang 409 (B147), dan sejak `90537c7` `izin.ts` memuat `aksiJadwal` (B140). Sejak `b5a2578` `HalamanJadwalRuang` memuat jadwal lokasi ruang dan jadwal seluruh lokasi, dan `petakanJadwalKaryawan` memisahkan jadwal lokasi lain ke `lainMap` (B184). |
| `absensi` | `api.ts`, `hooks.ts`, `ringkasan.ts`, `rekap.ts`, `halaman-rekap-absensi.tsx` | Submodul monitoring absensi modul jadwal (`845c2cf`). `useMonitoringAbsensi(tanggal)` memuat ulang setiap 30 detik untuk hari ini dan tidak mengulang jawaban 403 (AB3a). `ringkasan.ts` memuat `stafRuang` (AB4a), `hitungAbsensi` (AB5a), dan `jamWIB`. Dipakai `WidgetActiveUsers` di `features/pengguna/widget-pengguna.tsx`, yang membaca nama peran lewat `namaPeran` (`features/pengguna/peran.ts`) Sejak `44a81d0` `useMonitoringAbsensi(tanggal, ruang)` mengirim `locationID` dari `useLokasiRuang` (B183), dan `stafRuang` dibuang. Laman Rekap Absensi (B358; desain D 23 November 2026): `useRekapAbsensi` memakai lokasi ruang seperti monitoring, `rekap.ts` fungsi murni baris TOTAL, teks, dan kelompok rincian; tabel tujuh kolom mulai isi 52rem, daftar berincian di bawahnya. |
| `auth` | `api.ts`, `hooks.ts`, `schema.ts`, `hasil.ts`, `identitas.ts`, `halaman-login-akun.tsx`, `halaman-login-pengguna.tsx`, `halaman-daftar.tsx`, `langkah-daftar.tsx`, `tanda-tachyon.tsx`, `hitung-mundur.ts`, `isian-kode.tsx`, `kredensial-daftar.ts`, `halaman-verifikasi-email.tsx`, `halaman-lupa-password.tsx`, `halaman-reset-pin-owner.tsx`, `jam-kunci.tsx` | Login, logout, dan daftar akun (`1c13ee6`, `57a7084`, `e7fda09`, `1f3b9e4`, `bb17c79`), serta verifikasi email dan lupa password (`6db571d`, TP6a; tersambung ke backend di `67ec690`), yang keduanya memakai `isian-kode.tsx` dan `hitung-mundur.ts`. `kredensial-daftar.ts` menitipkan password di memori dari daftar atau login yang dijawab `EMAIL_BELUM_TERVERIFIKASI` ke halaman verifikasi, agar verifikasi langsung login (B232). `TandaTachyon` dipakai halaman login akun, login pengguna, daftar, verifikasi email, dan lupa password, serta kerangka wizard setup; `LangkahDaftar` dipakai halaman daftar dan wizard setup (TP3a, TP5a). `useDaftarAkun` di sini mendaftarkan akun baru, berbeda dari `useDaftarAkun` di `admin-akun` yang memuat daftar akun. `authApi` memakai `apiMentah` untuk login akun dan login pengguna (token akun), serta `apiData` untuk `daftarAkun`, `logoutAkun`, dan `logoutPengguna`. `useLoginAkun`, `useLoginPengguna`, `useDaftarAkun`, dan `useLogoutAkun` hanya memanggil API; penyimpanan token dan pengalihan diurus halaman lewat callback `mutate`. `useKeluar` menjalankan logout pengguna lalu logout akun, dan logout akun tetap berjalan walau yang pertama gagal. `schema.ts` memuat `skemaLoginAkun` dan `skemaLoginPengguna` (PF3a), serta sejak `6db571d` `aturanPassword` yang dipakai bersama `skemaDaftarAkun`, `skemaKode`, `skemaLupaPassword`, dan `skemaPasswordBaru`; `hasil.ts` memuat `hasilLoginPengguna`, yang membaca `accessToken` tingkat atas dan menolak respons tanpa token. Sejak `0f54b3c`, login akun ber-role admin menuju `/admin`, dan login pengguna mengalihkan akun admin ke sana (PA1a). Reset PIN Owner `/lupa-pin` (OA1a, B178) memakai `isian-kode.tsx`, `hitung-mundur.ts`, dan `JamKunci` dari `jam-kunci.tsx` bersama login pengguna; `skemaResetPinOwner` di `schema.ts` |
| `admin-akun` | `api.ts`, `hooks.ts`, `schema.ts`, `payload.ts`, `tampilan.ts`, `langganan.ts`, `ubah.ts`, `halaman-daftar-akun.tsx`, `halaman-buat-akun.tsx`, `halaman-detail-akun.tsx`, `halaman-ubah-akun.tsx`, `dialog-langganan.tsx`, `dialog-hapus-akun.tsx`, `riwayat-langganan.tsx`, `kepala-admin.tsx`, `lencana-status.tsx`, `ringkasan-akun.tsx`, `pilihan-tombol.tsx` | Panel admin (`4e2a254`, `10c7efb`, `c824f18`), seluruhnya dengan token akun. `useDaftarAkun` (kunci `adminAkun.daftar()`) memuat seluruh akun sekali, dan dipakai daftar, detail, serta ubah, karena backend tidak punya endpoint detail (PA10b); `useBuatAkunKlien`, `useBekukanAkun`, `useAktifkanAkun`, `usePerpanjangLangganan`, dan `usePerbaruiAkun` menunggu invalidasi akar sebelum callback, sedangkan `useHapusAkun` menjalankan callback lebih dulu agar detail akun yang baru dihapus tidak sempat tampil sebagai tidak ditemukan. `useRiwayatLangganan` memakai `useInfiniteQuery` dengan kursor backend (PA11a), dan `adminAkunApi.riwayat` membaca `cursorBerikutnya` lewat `apiMentah.get` lalu menormalkan `_id`. `schema.ts` memuat `skemaBuatAkunKlien`, `PILIHAN_DURASI`, dan `LABEL_DURASI`; `payload.ts` memuat `payloadBuatAkunKlien` (username kosong dan masa percobaan tidak dikirim); `tampilan.ts` memuat `saringAkun`, `namaToko`, `teksToko`, `teksStatus`, `teksMasaAkses`, dan URL halaman; `langganan.ts` memuat `aksiLangganan`, `durasiWajibSaatAktifkan`, `akibatPerpanjang`, payload ketiga aksi, serta label dan teks riwayat; `ubah.ts` memuat `skemaUbahAkun` (diturunkan dari skema buat), `payloadPerbaruiAkun` (hanya yang berubah, butir 15), dan `aksiKelolaAkun` (PA13a, PA14a). `DialogLangganan` dan `DialogHapusAkun` dipasang setiap kali dibuka dan hanya tertutup saat berhasil Sejak `25aa498` detail dan ubah memakai `useAkun` (B176), sejak `1ccf0ef` daftar memakai `useHalamanAkun` dengan `paramDaftarAkun` menggantikan `saringAkun` (B177), sejak `821b7de` `pelakuRiwayat` membaca `oleh` dan riwayat memuat `total` (B155), dan sejak `482ac79` `durasiWajibSaatAktifkan` hanya untuk masa akses yang sudah lewat (B154). Rombak 24 November 2026 (`modul/panel-admin.md`, RP1a sampai RP5a): `KepalaAdmin` (topbar navy, email dari `useAkunSaya` milik `features/setup`), `RingkasanAkun` dengan `useJumlahAkun` (`pagination.total` berukuran 1), `LencanaStatus` (`statusLencana`), `PilihanTombol` (radiogroup Plan dan durasi), dan di `tampilan.ts` `kolomRingkas`, `inisialAkun`, `paramJumlahAkun`, `KELAS_DIALOG_ADMIN`, serta kelas tombol navy. |
| `tenant` | `api.ts`, `hooks.ts`, `schema.ts`, `payload.ts`, `halaman-profil-toko.tsx`, `logo.ts`, `kartu-logo-toko.tsx`, `form-jam-buka.tsx`, `jam-operasional.ts` | Logo toko (PO17a): `logo.ts` memeriksa berkas dan jalur logo; `useLogoToko` dipakai juga sidebar (PO18a). Submodul profil outlet modul Pengaturan outlet (`fcf2dd2`). `useTenant()` membaca tenant sesi lewat `GET /tenant/:id` (kunci `tenant.detail(id)`, id dari token) dan tidak meminta apa pun selama sesi belum pulih; dipakai halaman Profil Toko, sidebar, dan halaman profil untuk nama toko (PO15a). `usePerbaruiTenant` menunggu invalidasi akar `tenant.semua` sebelum callback. `schema.ts` memuat `skemaTenant` (isian dipangkas, nama minimal 3 karakter, email berformat bila diisi); `payload.ts` memuat `FIELD_PROFIL_TOKO` (delapan field, PO13a), `nilaiAwalTenant`, dan `payloadPerbaruiTenant` (hanya field yang berubah, butir 15; field yang dikosongkan dikirim sebagai teks kosong). `HalamanProfilToko` memuat dua kartu dengan simpan masing-masing (PO12a): profil tenant, dan lokasi Outlet lewat `IsianLokasi`, `useLokasiAktif`, dan `usePerbaruiLokasi` dari `features/inventaris`; kedua form dipasang ulang lewat `key` berisi id dan `updatedAt` (butir 8), dan baca-saja tanpa izin ubahnya (PO14a). Sejak `46d90e1`: `FormJamBuka` (`form-jam-buka.tsx`), kartu Jam Buka yang memakai `IsianJamBuka` dari `features/setup` dan menyimpan `jamOperasional` (JB8a). Sejak `fddb3c6`: `jam-operasional.ts`, aturan murni jam buka untuk shift dan jadwal ruang outlet (`peringatanShiftJamBuka`, `hariLiburToko`, `tanggalLiburToko`; JO1a, JO2a), dipakai `features/shift` dan `features/jadwal` |
| `setup` | `tombol-aplikasi.tsx`, `langkah.ts`, `status.ts`, `schema.ts`, `payload.ts`, `api.ts`, `hooks.ts`, `kirim.ts`, `gaya.ts`, `bagian.tsx`, `kerangka-setup.tsx`, `langkah-akun.tsx`, `langkah-lokasi.tsx`, `langkah-kategori.tsx`, `langkah-bahan.tsx`, `langkah-produk.tsx`, `langkah-pajak.tsx`, `langkah-booking.tsx`, `langkah-tersimpan.tsx`, `langkah-tersambung.tsx`, `langkah-selesai.tsx`, `halaman-setup.tsx`, `jam-buka.ts`, `langkah-jam-buka.tsx`, `penanda.ts`, `titik-panduan.ts`, `panduan-langkah.tsx`, `penahan-setup.tsx` | Wizard setup di `/setup` (`modul/setup-akun.md` TP5a, WS1a sampai WS4a), tersambung di `3205982` dan `41194b7`. `status.ts` memetakan `GET /api/setup/status` ke langkah web; tampilan langkah presentasional, dan `langkah-tersambung.tsx` memasang hook modul setelah sesi Owner ada. `jam-buka.ts` berisi logika murni langkah jam buka (JB1a sampai JB7a) dan konverter `jamOperasional` (`keJamOperasional`, `dariJamOperasional`, `barisJamOperasional`); `langkah-jam-buka.tsx` memuat `LangkahJamBuka` dan `IsianJamBuka`, yang juga dipakai Profil Toko, dan langkahnya tersambung lewat `LangkahJamBukaTersambung` sejak `46d90e1` (JB8a); pratinjaunya dihapus di `1171f33`. `penanda.ts` memuat `adaIsian`, `pesanBelumTersimpan`, dan `gulirKe` untuk penanda isian yang belum ditambahkan (PN1a, `58d7eb9`). `titik-panduan.ts` berisi teks tur per langkah, dan `panduan-langkah.tsx` tautan Lihat panduan beserta turnya, dipasang lewat prop `panduan` `JudulLangkah` (PN2a, PN3a, `c8a2e83`). `penahan-setup.tsx` memuat `PenahanSetup`, dipasang gerbang rute di sekeliling isi dashboard, dengan keputusan murni `keputusanPenahan` dan izin `bolehLengkapiSetup` di `status.ts` serta `useStatusSetupPenahan` (`staleTime` 0) di `hooks.ts` (`modul/setup-akun.md`, PH1a sampai PH3a, PW43). |
| `laman-utama` | `konten.ts`, `laman-utama.tsx`, `ilustrasi-dasbor.tsx`, `tombol-akun.tsx`, `tanya-jawab.tsx`, `muncul.tsx` | Laman pengenalan di `/` (desain G, LU1a sampai LU7a). `konten.ts` memuat isi ruang, paket, langkah, tanya jawab, dan data contoh dasbor; `ilustrasi-dasbor.tsx` meniru Dashboard Outlet dari `outletMenus` (LU2a); `tombol-akun.tsx` memilih Masuk dan Coba gratis atau Buka dashboard lewat `tujuanBukaDashboard` (LU3a), dengan tautan tamu berupa `<a>` (LU7a); `muncul.tsx` memasang `data-muncul` untuk gerak saat digulir (LU4a). |
| `langganan` | `data.ts`, `api.ts`, `hooks.ts`, `halaman-langganan.tsx`, `ajakan-fitur.tsx`, `pengingat.ts` | `pengingat.ts` menyusun pengingat masa langganan untuk lonceng topbar (TP8a). Halaman Langganan di Pengaturan (`2716f86`; data backend sejak `c868870`, B229). `ajakan-fitur.tsx` berisi ajakan naik plan dan lengkapi setup untuk fitur per plan (`8d0f1dd`; aturannya di `lib/auth/fitur-plan.ts`). `useLanggananToko` dan `useRiwayatLanggananToko` (berkursor) memakai token pengguna dengan izin `read-langganan`; `ringkasLangganan` membaca masa percobaan dan awal masa berlaku dari `masaPercobaan` dan `aksesMulaiPada` respons (B333, LG4a), `teksRiwayat` menyusun kalimat riwayat, dan `tautanWhatsapp` menunggu `NOMOR_WA_ADMIN` (LG1a) |
| `akun-toko` | `api.ts`, `hooks.ts`, `izin.ts`, `schema.ts`, `tahap-kode.tsx`, `dialog-ubah-email.tsx`, `dialog-ubah-password.tsx`, `dialog-hapus-akun.tsx`, `halaman-akun-toko.tsx` | Halaman Akun Toko di Pengaturan (OA8a; B179 sampai B181), termasuk Zona Bahaya hapus akun dua langkah (OA5a, `namaTokoCocok` OA10a): email dan password akun, khusus Owner pemegang `update-akun` (`bolehKelolaAkunToko`, level lewat `useLevelPenggunaAktif`). Dialog dua tahap memakai `TahapKode` bersama (kode 6 kotak, kirim ulang, galat tahap 2, OA11a). Email dibaca dan diinvalidasi lewat kunci `/akun/me` milik `features/setup` (keputusan rancangan butir 12); ubah password mengakhiri sesi lokal lalu menitipkan pesan ke login akun (OA12a). |
| `notifikasi` | `jenis.ts`, `akses.ts`, `api.ts`, `hooks.ts`, `sumber-langganan.ts`, `sumber-stok-produk.ts`, `sumber-inventaris.ts`, `sumber-operasional.ts`, `sumber-staf.ts`, `sumber-penjualan.ts`, `ruang.ts`, `kesiapan.ts`, `hanya-owner.ts`, `kartu-pemberitahuan.tsx`, `kotak-kesiapan.tsx`, `lonceng-pemberitahuan.tsx`, `pesan-stok-produk.tsx` | Lonceng topbar sebagai pusat pemberitahuan toko (TP8a, lalu `modul/pemberitahuan.md`). Setiap sumber fungsi murni `sumber-*.ts` yang mengubah data endpoint menjadi `Pemberitahuan` (`jenis.ts`: tingkat, urutan, lencana); `akses.ts` menyaring tautan menurut `IZIN_HALAMAN`, plan, dan setup fitur. `hooks.ts` memuat setiap sumber dengan kunci `queryKeys.notifikasi` dan opsi penyegaran LN6a, lalu `usePemberitahuan` mengurutkannya. `kesiapan.ts` (PW19, KS1a sampai KS9a): langkah kesiapan toko berurutan dan satu kartu "Siapkan toko" (`useKesiapanToko`), dengan kotak yang sama di halaman tujuan (`kotak-kesiapan.tsx`); langkah karyawan dan absensi sejak PW18 (KS10a sampai KS13a), dengan pernyataan "Toko ini hanya saya" per perangkat di `hanya-owner.ts`. `ruang.ts` (LN20a, LN21a): `muatRuang` menyaring `enabled` sumber outlet dan gudang menurut ruang yang dapat dimasuki (`aksesRuang` ditambah `siap` detail diri), `ringkasanDimuat` memilih ringkasan outlet atau gudang, dan `saringKartuRuang` menyaring kartu menurut `RUANG_KARTU` (kartu yang belum tercantum disembunyikan; unit test memastikan setiap id kartu di `sumber-*` tercantum). `PesanStokProduk` menampilkan kartu stok LN1a di halaman (LN3a). |
| `sesi-kasir` | `api.ts`, `hooks.ts`, `izin.ts`, `pesan.ts`, `filter.ts`, `tampilan.ts`, `nominal.ts`, `label.tsx`, `halaman-mesin-kasir.tsx`, `halaman-rincian-sesi.tsx`, `susunan-mesin-kasir.tsx`, `bagian-kasir-buka.tsx`, `riwayat-sesi.tsx`, `panel-mesin-kasir.tsx`, `dialog-mesin-kasir.tsx`, `dialog-berhenti.tsx`, `dialog-tutup-kasir.tsx`, `rincian-sesi.tsx`, `laporan.ts`, `struk-laporan.tsx`, `area-cetak-struk.tsx`, `halaman-laporan-tutup-kasir.tsx`, `halaman-laporan-periode.tsx` | Mesin Kasir (B227), tersambung di `b74f30a`. `HalamanMesinKasir` dan `HalamanRincianSesi` memanggil hook, `SusunanMesinKasir` dan komponen lain menerima data lewat props. `izin.ts` memuat `bolehKelolaMesinKasir`, `pesan.ts` penerjemahan catatan wajib (409 dan 404 diteruskan apa adanya, MK14b), dan `filter.ts` parameter riwayat. Pilihan perangkat memakai `usePerangkatToko` (`GET /sesikasir/perangkat-toko`, B334, MK3b, sejak `e1ea235`; sebelumnya `useDaftarPengguna` dan perangkat per karyawan), dan laci `useDaftarAkunKas` dari `features/akun-kas` dengan opsi `enabled`. Nama mesin dibaca dari `namaPerangkat` sesi (`namaMesin`, B335), dan `orangSesi` menulis asal web (MK5b, B336). Laporan Tutup Kasir per periode (PW10, B375): `HalamanLaporanTutupKasir` (daftar `DataTable` server) dan `HalamanLaporanPeriode` memakai `useDaftarPeriode` dan `useDetailPeriode`; `StrukLaporan` menyusun sembilan section struk (varian cetak untuk `AreaCetakStruk`, PW11), dan `laporan.ts` memuat filter, teks, dan angka struk |
| `unduh-android` | `versi.ts`, `panduan.ts`, `syarat-sistem.ts`, `bagian-syarat-sistem.tsx`, `hooks.ts`, `halaman-unduh.tsx` | Laman publik `/unduh` untuk APK Android (PW95, `modul/unduh-android.md`, UA1a sampai UA4a). `versi.ts` memuat `PATH_VERSI_ANDROID`, `SYARAT_ANDROID`, dan `bacaVersiAndroid` beserta `alamatApk`, `teksTanggalRilis`, dan `teksUkuran` (field tidak sah menjadi null); `panduan.ts` memuat `LANGKAH_PANDUAN` dengan `gambar` opsional; `useVersiAndroid` (kunci `unduhAndroid.versi()`) membaca `versi.json` di browser tanpa cache, dan tidak mengulang 404 maupun `GalatIsiVersi`. |
| `syarat-layanan` | `api.ts`, `hooks.ts`, `keadaan.ts`, `tunda.ts`, `kotak-persetujuan.tsx`, `penahan-syarat.tsx` | Persetujuan syarat layanan Owner: dialog saat masuk dan penahan isi dashboard (PW109, `modul/laman-legal.md`, SY1a sampai SY3a) |
| `legal` | `teks-syarat-layanan.tsx`, `halaman-syarat-layanan.tsx`, `berlaku.ts`, `teks-legal.tsx`, `halaman-kebijakan-privasi.tsx`, `halaman-hapus-akun.tsx` | Laman publik `/kebijakan-privasi` dan `/hapus-akun` (PW87, `modul/laman-legal.md`, LG1a sampai LG4a). `berlaku.ts` memuat `TANGGAL_BERLAKU`, diisi sebelum rilis. Kerangkanya `components/kerangka-publik.tsx`, bersama `/unduh` |

Cara memeriksa apakah sebuah modul sudah dimigrasikan: halamannya tidak lagi
memanggil `apiClient`, dan lapisan datanya ada di `features/<modul>/` atau di
`features/` lintas modul (halaman stok memakai `features/inventaris`).

### `lib/tab-url.ts` dan `hooks/use-tab-url.ts`

Tab halaman daftar disimpan di `?tab=` (`a68a75f`), agar tautan, misalnya
dari dashboard gudang, dapat membuka tab tertentu, dan tab bertahan saat
halaman dimuat ulang. Dipakai daftar pengajuan stok dan daftar surat
jalan.

- URL memuat slug terbaca per fitur, bukan kode status internal.
- Nilai `?tab=` tidak dipercaya: hanya slug milik tab yang boleh tampil
  yang diterima, dicocokkan dengan menelusuri daftar tab, tidak pernah
  sebagai kunci objek, sehingga `__proto__` tidak menyentuh prototipe.
  Selain itu kembali ke tab bawaan. Nilai mentahnya tidak dirender dan
  tidak dikirim ke server; akses data tetap dijaga gerbang rute dan
  backend.
- URL disusun lewat `URLSearchParams`; parameter lain dipertahankan, dan
  tab bawaan menghapus `?tab=`.
- URL adalah satu-satunya sumber tab; ganti tab memakai `router.replace`
  tanpa menggulir. Komponen pemakainya wajib di dalam `<Suspense>`, yang
  dipasang di modul komponennya sendiri, sehingga `page.tsx` tidak
  berubah dan halaman tetap prerender statis.
- Next.js minimal 16.3.0. Di 16.2.3 cache rute menyimpan halaman statis
  berparameter di tempat alamat tanpa parameter
  (`vercel/next.js#94144`), sehingga tab bawaan dan menu ke halaman yang
  sama kembali ke `?tab=` atau `?status=` lama. Hanya terjadi di hasil
  build (PW114, Next.js 16.5.3).

### `components/providers/`

- `query-provider.tsx` — penyedia TanStack Query, dengan `staleTime` bawaan
  5 menit: kembali ke kunci yang masih segar tidak memicu permintaan
  (`inti/pengujian.md`, Urutan debug kegagalan e2e). `retry` bawaan
  `ulangKecuali4xx(1)`: 4xx tidak diulang, jaringan dan 5xx sekali (PW37).
- `session-provider.tsx` — memulihkan sesi saat aplikasi dimuat, dengan
  memanggil refresh akun lalu refresh pengguna; untuk akun admin refresh
  pengguna dilewati (PA1a). Alurnya di `lib/auth/pemulihan-sesi.ts`.
  Keduanya dipasang di
  `app/layout.tsx`.

### Sidebar

Dipecah di `57a7084` (keputusan PF4a):

- `components/app-sidebar.tsx` — kepala (pilihan ruang kerja) dan daftar
  menu. Izin dibaca langsung dari sesi saat render, bukan disalin ke state
  lewat effect, sehingga menu berizin mengikuti sesi begitu pulih.
  Setiap tombol menu ditandai `data-panduan` dari `targetMenu(href)`
  untuk tur dashboard (`5c3da45`). Menu ruang dipilih `ruangMenuSidebar`
  (`features/pengguna/lokasi-kerja.ts`) menurut lokasi kerja, bukan
  alamat saja (LK3b, PW75).
- `components/sidebar-menu.ts` — tipe menu serta `outletMenus` dan
  `gudangMenus`. Kelayakan tiap menu tetap ditentukan `IZIN_HALAMAN`.
  Sejak `5c3da45` juga `bolehLihatMenu`, aturan menu tampil (izin dan
  plan) yang dipakai sidebar dan tur dashboard. Sejak PW60 juga
  `halamanOutletPertama`, laman outlet pertama yang boleh dibuka, tujuan
  `/dashboard` bagi pengguna tanpa izin dashboard outlet (GR10a).
- `components/sidebar-pengguna.tsx` — kaki sidebar: nama dari
  `usePenggunaSaya`, peran dari sesi, avatar inisial, tautan profil, dan
  logout lewat `useKeluar`.

### Tur sorotan

Mesin bersama (keputusan rancangan butir 32):

- `lib/panduan.ts` — tipe `TitikPanduan`, catatan sudah dilihat di
  localStorage (`tachyon.panduan.v1.<kunci>`) dengan penyimpanan yang
  dapat disuntik dan galat yang ditangkap, saklar e2e
  `tachyon.panduan.otomatis`, dan kotak sorotan (`aa3c1c6`).
- `components/panduan/tur-sorotan.tsx` — `usePanduan(kunci)` (tampil
  sendiri 400 ms setelah dipasang bila belum dilihat, `mulai`, dan
  `tutup`) dan `TurSorotan`. Balon berupa Popover Radix yang dipasang
  ulang di setiap titik sesudah elemennya ditemukan, sehingga menjadi
  lapisan Radix teratas di atas dialog modal seperti sidebar HP;
  `pointerdown` di balon dihentikan agar lapisan lain tidak
  menganggapnya klik di luar (`5c3da45`). Sorotan hanya hiasan yang
  tidak menahan klik (z-60, balon z-70, Sheet z-50). Elemen titik yang
  tidak ditemukan dalam 800 ms dilewati searah langkah pengguna.
- `components/panduan/titik-dashboard.ts` dan `panduan-dashboard.tsx` —
  teks dan tombol tur dashboard ruang outlet di topbar (PN4a,
  `5c3da45`). Tur wizard ada di `features/setup` (tabel di atas).

### Panel admin

Ruang kerja akun admin platform, di luar `/dashboard` (keputusan PA1a):

- `app/admin/layout.tsx` — kepala, tombol logout akun, dan `Toaster`
  sendiri. Dijaga `app/hooks/useAdminGuard.ts`, yang menunggu pemulihan
  sesi lalu mengalihkan selain akun admin (`tujuanGuardAdmin`).
- `app/admin/page.tsx` (daftar akun), `app/admin/akun/buat`,
  `app/admin/akun/[id]`, dan `app/admin/akun/[id]/ubah` — halaman tipis
  di atas `features/admin-akun`.
- Halaman admin tidak punya entri `IZIN_HALAMAN`: gerbangnya role akun,
  bukan permission pengguna, dan backend menegakkannya lewat `authAkun`
  dan `adminOnly`.

### Komponen tanggal dan waktu

Seluruh input tanggal dan waktu memakai komponen ini (keputusan rancangan
butir 22). ESLint menolak impor kalender shadcn murni dan input `type`
date, time, datetime-local, month, maupun week di JSX, di `app`,
`components`, `features`, `hooks`, `lib`, dan `types`.

- `components/catatan-syarat.tsx` — `CatatanSyarat`: catatan syarat yang
  belum ada beserta tautan ke halamannya bagi yang boleh membukanya
  (`role="note"`, nama "Syarat belum ada"; KS12a, `modul/pemberitahuan.md`).
- `components/pilih-tanggal.tsx` — `PilihTanggal`: tombol berformat
  "dd MMMM yyyy" dan kalender kostum `components/calendar.tsx` di popover.
  Nama aksesibel tombol "<label>, <tanggal>"; kalender dibuka di bulan
  terpilih, popover tertutup setelah memilih, dan `tanggalNonaktif`
  diteruskan ke kalender.
- `components/input-waktu.tsx` — `InputWaktu`: nilai `{ jam, menit }`,
  grup dan isian bernama "<label>", "<label> (jam)", dan "<label>
  (menit)", `inputMode` numeric, dan placeholder "--".
- `lib/waktu.ts` — aturan murni: `terimaKetikan` (hanya angka, ketikan di
  atas batas ditolak), `rapikanBagian`, `waktuLengkap`, `keTeksWaktu` dan
  `dariTeksWaktu` (teks "HH:mm" ketat), `pisahTeksWaktu` dan
  `gabungTeksWaktu` (teks mentah untuk form yang memvalidasi di skema),
  `waktuDari`, `gabungTanggalWaktu` (null untuk waktu belum lengkap), serta
  `keTanggalLokal` dan `dariTanggalLokal` (YYYY-MM-DD lokal), serta
  `msSampaiTengahMalam`.
- `hooks/use-hari-ini.ts` — `useHariIni` (YYYY-MM-DD lokal yang berganti
  sendiri setelah 00.00) dan `useTanggalHariIni` (Date pukul 00.00 yang
  objeknya hanya berganti saat hari berganti); `hooks/use-jam-berjalan.ts`
  — `useJamBerjalan` (waktu sekarang setiap 30 detik). Keduanya diperiksa
  ulang saat tab terlihat kembali (`inti/keputusan-rancangan.md` butir
  28).

### Tabel data (`components/ui/data-table.tsx`)

`DataTable` membungkus `@tanstack/react-table` dengan pengurutan dan
paginasi klien (10 baris per halaman). Pemakai dapat mengisi
`pilihanUkuranKlien` (opt-in sejak `4677447`, keputusan TB11a): pemilih
"Tampilkan" muncul di kaki tabel, nilai pertama menjadi ukuran awal, dan
mengganti ukuran kembali ke halaman 1. Kaki tabelnya memuat "N total
data", "Halaman X dari Y", dan dua panah halaman tanpa kotak yang
ber-`aria-label` "Previous" dan "Next", nama yang dipakai spec (keputusan
TB3a). Tabel yang datanya sudah dipotong server mengisi `paginasiServer`
(`PaginasiServerTabel`): paginasi klien dimatikan, dan footer yang sama
memakai halaman, jumlah halaman, dan total dari server, beserta pilihan
"Tampilkan" bila `pilihanUkuran` diisi (`b63cf08`, daftar penjualan).
Kaki itu komponen sendiri sejak 20 November 2026, `KakiPaginasi`
(`components/ui/kaki-paginasi.tsx`), yang juga dipakai daftar kartu
Penerimaan dan Pengiriman (TS2a). Prop `kartuLega` melonggarkan kartu
HP (jarak antar-field 12 px, padding 16 px, jarak antarkartu 12 px, label
berjarak dari nilai); diperkenalkan di daftar pengajuan stok (PI1a), dan
sejak KL1b (20 November 2026) bawaannya `true` untuk semua `DataTable`;
`false` mengembalikan kartu rapat. Baris pesan kosong dan "Memuat
data..." ikut menjadi kartu selebar wadah di mode kartu (KP1a, PW48).
Tabel semacam itu juga mengisi `urutanServer` (`UrutanServerTabel`) bila
backend menerima urutan: pengurutan klien dimatikan (`manualSorting`), dan
pergantian urutan diteruskan ke pemakai tabel, yang mengirimnya ke server
dan kembali ke halaman 1. Judul kolom yang dapat diurutkan memakai
`KepalaUrut` (`components/ui/kepala-urut.tsx`): naik, lalu bergantian
turun dan naik (`a4304ce`, daftar penjualan). Tanpa `urutanServer`, kolom
tabel berpaginasi server tidak diberi tombol urutkan, karena pengurutan
klien hanya mengurutkan baris halaman yang tampil.

Sejak `93490bb` tiap baris tampil sebagai kartu terpisah (keputusan TB1a).
Strukturnya tetap `<table>`, sehingga selector `row`, `cell`, dan
`columnheader` di spec tetap berlaku: kartu dibentuk lewat
`border-separate` dengan jarak antarbaris dan bingkai di sel, dengan sudut
membulat di sel pertama dan terakhir (`components/ui/table.tsx`). Warna
kartu dibaca dari `var(--warna-baris, var(--permukaan))`, sehingga pemakai
dapat menyetelnya, dan bayangannya dipasang pada `tr` yang berisi sel data
lewat `filter` (`cc1092e`). Di bawah 640px `DataTable` menyembunyikan
kepala kolom dan menyusun sel ke bawah dalam satu kartu: sel pertama
menjadi judul, kolom ber-id `aksi` menempel di kanan atas, dan label kecil
per sel tampil bila kolom punya `meta.label` atau `header` berupa teks.

Data yang diberikan ke `DataTable` harus stabil di antara render
(`useMemo`), karena tabel kembali ke halaman 1 setiap kali datanya
berganti; daftar hasil `.filter()` langsung di badan komponen membuat
pengguna terlempar ke halaman 1 saat dialog dibuka (K-E, `eb81a1f`).
Aksi baris memakai menu titik tiga bersama bila pola aksinya sama:
`features/inventaris/menu-aksi-stok.tsx` (TB16a) dan
`components/menu-edit-hapus.tsx` (TB21a).

### Token warna (`app/globals.css`)

Lima warna utama dan satu peran permukaan didefinisikan di `:root` dan
dirujuk `@theme inline` sebagai `--color-*` (keputusan rancangan butir 25):

| Token | Nilai | Peran |
|---|---|---|
| `navy` | `#0A2947` | Teks, tombol utama, kartu dashboard, dan latar sidebar |
| `gading` | `#FFFAF3` | Latar halaman |
| `krem` | `#F2EAE2` | Aksen sekunder: panel, sorotan baris, dan lencana netral |
| `karamel` | `#D4A373` | Ikon dan aksen |
| `sage` | `#718355` | Status positif |
| `permukaan` | `#FFFFFF` | Kartu baris tabel dan isian di atas latar halaman |

## Langkah migrasi satu modul

Urutan yang dipakai pada bahan baku, pengguna, role, produk, kategori, stock
adjustment, jurnal stok, stok, stock opname, pengajuan stok, dan transfer stok,
dan terbukti menjaga `tsc` tetap hijau di tiap langkah:

1. **Petakan keadaan.** Hitung baris tiap berkas, cari pemakaian `apiClient`,
   `any`, `_id`, dan `queryKey`. Bila ada dua halaman serupa (outlet dan
   gudang), bandingkan dengan `diff` untuk mengetahui apakah keduanya kembar.
   Bila modul belum punya spec e2e, tulis spec pembanding untuk perilaku yang
   ada dan jalankan terhadap kode lama sebelum mengubah apa pun.
2. **Periksa kontrak.** Buka `docs/kontrak/endpoint.md` (bagian 3.1 dan 3.3)
   dan `docs/kontrak/payload.md` untuk modul itu. Bila ada field yang
   meragukan, periksa validator dan service backend sebelum memutuskan.
   Untuk field referensi, grep `.populate("<field>"` di service: isinya bisa
   objek, bukan id (`referenceID` stock adjustment sempat ditipekan string
   dan membuat halaman crash). Pemanggil validator dicari di seluruh backend,
   termasuk `services/` (`inti/backend.md`).
3. **Perbaiki tipe** di `types/` agar memakai `id` dan sesuai bentuk respons
   nyata. Jalankan `tsc`; error yang muncul adalah peta migrasinya. Bereskan
   seluruh error itu dulu (umumnya penggantian `_id` menjadi `id`) sampai `tsc`
   hijau kembali, sebelum melangkah ke berkas `features/`. Dengan begitu tiap
   langkah tetap dapat di-commit. `tsc` hijau belum berarti aman bila pembaca
   entitas itu masih memakai `apiClient` lama, karena data mentahnya masih
   membawa `_id` (lihat Fondasi yang sudah tersedia).
4. **Buat `features/<modul>/api.ts`** memakai `apiData` dan `EP`.
5. **Buat `features/<modul>/hooks.ts`**, termasuk aturan invalidasi. Bila satu
   perubahan memengaruhi modul lain (misalnya bahan baku memengaruhi
   inventory), invalidasi keduanya di sini, bukan di halaman.
6. **Buat `schema.ts`** bila modul punya form. Satukan skema buat dan edit bila
   entitasnya sama.
7. **Sambungkan halaman satu per satu**, mulai dari yang paling kecil.
   Jalankan `tsc` setiap selesai satu halaman.
8. **Bersihkan** import yang tidak terpakai dan `any` yang tersisa dengan
   ESLint sebagai penuntun.
9. **Uji**: jalankan spec modul itu, tambahkan skenario untuk perilaku yang
   berubah atau bug yang ditemukan, jalankan ulang.
10. **Commit** dengan pesan lengkap, lalu perbarui dokumentasi (`docs/README.md`).

### Kapan halaman disatukan

Satukan bila kedua halaman benar-benar menjalankan alur yang sama dan hanya
berbeda pada satu atau dua nilai, seperti halaman pengguna outlet dan gudang
yang `diff`-nya hanya satu baris. Komponen bersama menerima pembeda itu
sebagai prop.

Jangan satukan hanya karena tampilannya mirip. Bila perbedaannya bermakna
(sumber data berbeda, aturan penyimpanan berbeda, atau ada blok UI yang hanya
ada di salah satunya), komponen bersama akan penuh percabangan dan justru lebih
sulit dibaca daripada dua berkas terpisah. Dalam hal itu, cukup bagikan lapisan
`features/` dan biarkan halamannya terpisah.

### Kapan halaman besar dipecah

Pola dari buat reservasi (keputusan R9b): bagian halaman yang berdiri
sendiri dan dapat menerima datanya lewat prop, seperti kartu per item dan
panel ringkasan, dipindah ke komponen tersendiri di `features/<modul>/`.
State yang hanya dipakai satu bagian, misalnya popover pemilih diskon,
ikut pindah ke komponennya. Apakah sebuah halaman dipecah diputuskan
pemilik proyek per halaman: buat penjualan (`f33ffa6`) dipindah tanpa
dipecah, dan pemecahannya tercatat sebagai utang di `inti/status.md`.

### Definisi selesai untuk satu modul

- `tsc --noEmit` tanpa error
- ESLint tanpa error pada berkas modul itu (peringatan warisan boleh tersisa)
- Tidak ada lagi `apiClient`, `any`, maupun `_id` di halaman modul itu
- Spec e2e modul lolos, termasuk skenario baru untuk perilaku yang berubah
- `tsc`, ESLint, vitest penuh, dan spec e2e yang terdampak lolos sebelum commit; suite e2e penuh hanya dijalankan saat penting, misalnya penyesuaian backend (pemilik proyek, 6 Oktober 2026)
- Pelajaran dari debug dan perbaikan selama modul ini sudah dicatat di `inti/cara-kerja.md` atau `inti/pengujian.md`
- Setiap rute baru di bawah `app/dashboard` punya entri `IZIN_HALAMAN` (dijaga `tests/unit/lib/auth/gerbang-rute.test.ts`)
- Sudah di-commit dan di-push
- Dokumentasi di `docs/refactor/` dan `docs/kontrak/` diperbarui lalu diperiksa
  ulang utuh sebelum commit (`docs/README.md`)
