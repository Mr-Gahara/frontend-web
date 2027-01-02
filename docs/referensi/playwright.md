# Perintah Verifikasi dan Playwright

Sifat perubahan: **Jarang**: bertambah saat ada pelajaran.

Lapis referensi: kirim bila pekerjaannya membutuhkan. Isinya dipindah dari docs/refactor pada 19 Oktober 2026 tanpa perubahan.

## Perintah verifikasi yang biasa dipakai

```bash
echo "tsc: $(npx tsc --noEmit > /tmp/t.log 2>&1; echo $?)"; grep 'error TS' /tmp/t.log | cut -c1-110 | head -5
npx eslint app components features hooks lib tests 2>&1 | tail -3
npx vitest run 2>&1 | tail -5
npx playwright test tests/e2e/<modul> --reporter=json > /tmp/p.json 2>/dev/null; node ~/.cache/frontend-web/alat/ringkas-e2e.js
```

Setelah rute `app/` dihapus, `tsc` dapat gagal di `.next/types/validator.ts`
karena tipe rute bangkitan dev server masih menyebut rute itu; jalankan
`npx next typegen` lalu ulangi `tsc` (16 November 2026, `1171f33`).
Jumlah skenario suite penuh untuk harapan baseline: `npx playwright test
--list 2>/dev/null | tail -1`.

Mencari cacat tampilan di seluruh rute statis dashboard (teks terpotong
ber-ellipsis dan luberan samping di 1280 dan 390 px), dengan tangkapan
layar halaman bermasalah ke `~/Downloads/sampel-visual/`: helper
`~/.cache/frontend-web/alat/pindai-visual` (cara pakai di `BACA.md`-nya).
Spec helper itu disalin ke folder sementara di bawah `tests/` dan tidak
di-commit. Pemicu Select Radix memotong lewat `line-clamp`, bukan
ellipsis, sehingga tetap lihat tangkapannya; uji coba perbaikan tabel
(membungkus kolom di browser lalu mengukur luberan) lebih cepat daripada
mengubah kode lalu memotret ulang (14 November 2026). Sejak 20 November
2026 folder itu juga memuat `rapi.spec.ts`: enam ukuran layar (HP tegak
dan mendatar, dua tablet, dua desktop), dan deteksi elemen bertumpuk,
berdempet, teks mepet tepi kotak, serta elemen yang keluar dari kartunya.
Luberan ke kiri tidak menaikkan `scrollWidth`, sehingga pemeriksaan lebar
halaman saja tidak menangkapnya (tombol Batal generate jadwal). Memotret
setiap rute setinggi isinya (`SEMUA=1`) butuh sekitar 70 menit untuk 468
tangkapan; untuk pindaian berikutnya, potret hanya rute bertemuan, lalu
tinjau satu rute wakil per pola (daftar berfilter, form, detail,
dashboard) di 390, 768, dan 1280 px. Uji coba pola bersama untuk kanvas
lebih cepat lewat CSS yang disuntik ke halaman nyata (`addStyleTag`)
daripada mengubah kode.

Menjalankan satu test saja, dan memeriksa ketahanannya terhadap flakiness:

```bash
npx playwright test tests/e2e/<modul> -g '<potongan judul>' --reporter=json > /tmp/p.json 2>/dev/null; node ~/.cache/frontend-web/alat/ringkas-e2e.js
npx playwright test tests/e2e/<modul> -g '<potongan judul>' --repeat-each 3 --reporter=line 2>&1 | sed 's/\x1b\[[0-9;]*[A-Za-z]//g' | grep -E '^\s+[0-9]+ (passed|failed|flaky|skipped|did not run)'
```

Membandingkan jumlah error ESLint sebuah berkas terhadap `HEAD`, untuk
memisahkan error baru dari error warisan (memakai
`~/.cache/frontend-web/alat/hitung-eslint.js`):

```bash
f=path/ke/berkas.tsx; echo "sekarang:$(npx eslint "$f" -f json 2>/dev/null | node ~/.cache/frontend-web/alat/hitung-eslint.js) HEAD:$(git show "HEAD:$f" | npx eslint --stdin --stdin-filename "$f" -f json 2>/dev/null | node ~/.cache/frontend-web/alat/hitung-eslint.js)"
```

Ringkasan e2e, beserta status dan pesan error setiap test yang tidak lolos
(helper `ringkas-e2e.js`, bagian Helper penggantian di
`referensi/helper-dan-shell.md`):

```bash
npx playwright test tests/e2e --reporter=json > /tmp/p.json 2>/dev/null; node ~/.cache/frontend-web/alat/ringkas-e2e.js
```

Keluaran reporter `line` jangan dipotong dengan `tail` untuk membaca hasil:
daftar judul test yang gagal atau tidak dijalankan tercetak tanpa baris
ringkasan di dekatnya, sehingga hasilnya ambigu. Ringkasan vitest dibaca
dengan `tail -5`, bukan `grep`, karena baris ringkasannya membawa kode warna
ANSI, bahkan saat keluarannya dialihkan ke berkas. Gerbang yang memakai
`grep` atas keluaran alat membuang kode ANSI lebih dulu
(`sed 's/\x1b\[[0-9;]*[A-Za-z]//g'`), dan setiap langkah gerbang mencetak
alasannya saat gagal. `grep -q` yang gagal tanpa pesan sempat menghentikan
commit `08d0a73` diam-diam.

Daftar error ESLint beserta berkas, baris, dan aturannya (helper
`daftar-eslint.js`). Helper ini selalu mencetak `error: N`, sehingga
keluaran kosong tidak pernah berarti bersih. Formatter `unix` tidak ada di
ESLint 9; pakai `json`:

```bash
npx eslint <berkas atau folder> -f json 2>/dev/null | node ~/.cache/frontend-web/alat/daftar-eslint.js
```

Memastikan tidak ada spec yang memalsukan respons sukses (helper
`audit-fulfill.js`, keputusan rancangan butir 21). Helper keluar dengan
kode gagal bila ada `route.fulfill` berstatus sukses tanpa tanda
`// simulasi:`, sehingga dipakai sebagai gerbang di blok commit spec.
Audit seluruh suite bersih sejak `7f1de56`, setelah penanda simulasi
detail PENDING di spec daftar pengajuan stok dipasang tepat di atas
`route.fulfill`. Kekurangannya sempat terlewat karena kode keluar dibaca
dari ujung pipa (`referensi/helper-dan-shell.md`, kode keluar di pipa).
Jalankan untuk seluruh suite
sebelum commit spec, atau untuk folder spec yang diubah saat iterasi:

```bash
node ~/.cache/frontend-web/alat/audit-fulfill.js tests/e2e
```

Saat menutup modul, kolom "Dipakai di" di `docs/kontrak/endpoint.md` dan
kecocokan frontend dengan backend diperiksa lewat helper `audit-endpoint.js`
(`referensi/helper-dan-shell.md`, Helper penggantian). Jalankan
`node ~/.cache/frontend-web/alat/audit-endpoint.js | head -40` dari akar
repo, nilai setiap baris laporannya, lalu ulangi dengan `--tulis`. Audit 22
September 2026 memastikan seluruh panggilan frontend ada di backend dan
tercatat di kontrak. Audit juga dijalankan setiap kali backend berpindah
versi: audit 30 September 2026 terhadap `465b438` menemukan tujuh route
yang hilang, termasuk route hapus yang dipakai pembersihan spec.

Suite e2e penuh memakan sekitar 35 menit (diukur 3 Oktober 2026 dengan
427 test; 26 menit pada 2 Oktober 2026 dengan
393 test; 13 sampai 15 menit pada 28 September 2026)
karena berjalan dengan satu worker dan memakai backend sungguhan. Saat
iterasi cukup jalankan spec modul yang sedang dikerjakan. **Sebelum setiap
commit, `tsc`, ESLint, vitest penuh, dan spec e2e yang terdampak wajib
lolos; suite e2e penuh hanya dijalankan saat penting**: penyesuaian
backend, penelusuran bug atau galat yang butuh uji menyeluruh, atau atas
permintaan pemilik proyek (pemilik proyek, 6 Oktober 2026, menggantikan
PF6a). Commit yang hanya mengubah dokumentasi
dikecualikan; gerbangnya `npm run docs:periksa` (pemilik proyek, 28
September 2026).

Bila suite penuh gagal, perbaikannya dibuktikan dengan spec yang terdampak
saja, tanpa mengulang suite penuh (pemilik proyek, 3 November 2026). Suite
penuh dijalankan dengan reporter `line` untuk progres dan `json` untuk
judul test yang tidak lolos, agar skenario yang gagal atau dilewati
teridentifikasi tanpa run tambahan. Laporannya ditulis ke
`~/.cache/frontend-web/`, bukan `/tmp`, karena `/tmp` dapat dikosongkan
sistem:

```bash
PLAYWRIGHT_JSON_OUTPUT_NAME=$HOME/.cache/frontend-web/penuh.json npx playwright test --reporter=line,json
node -e 'const j=s=>{for(const x of s.suites||[])j(x);for(const p of s.specs||[])for(const t of p.tests)if(t.status!==`expected`)console.log(t.status,p.title)};j(require(process.env.HOME+`/.cache/frontend-web/penuh.json`))'
```

Seluruh spec memakai `page.route` hanya untuk jalur gagal atau untuk
menahan permintaan lalu meneruskannya: audit `audit-fulfill.js` atas
seluruh suite bersih sejak `04830b7`, dengan empat simulasi beralasan (dua
di spec login, satu di spec tipe aset, dan satu di spec ruang gudang sejak
`2d7225b`).

Riwayat baseline lama, sampai `1d7fa7b` (18 Oktober 2026), ada di
`arsip/riwayat-pengujian.md` (Riwayat baseline); baseline terkini ada di
`inti/pengujian.md`.

Setiap run suite penuh menambah tiga dokumen stock opname berstatus
CANCELLED, serta tiga surat jalan BATAL dan empat entri jurnal gudang. Spec
penerimaan dan spec pengiriman masing-masing membatalkan satu surat jalan
DIKIRIM (jurnal kirim dan jurnal batal), dan spec alur transfer membatalkan
satu surat jalan PENDING tanpa jurnal. Terbukti dengan
`tinjau-surat-jalan.js BATAL` pada suite penuh `580a1e1`. Sejak `b85c2bd`
(PB10a), surat jalan DIKIRIM spec penerimaan dan pengiriman ditutup lewat
terima penuh, bukan dibatalkan, sehingga setiap run menambah surat jalan
DITERIMA beserta jurnal kirim dan terima, dan stok outlet uji bertambah;
jumlah per run belum diukur ulang. Spec keuangan menambah satu akun kas
non-aktif bersaldo 0 per run (PB13a), dan spec kelola metode pembayaran
satu metode uji nonaktif per run (PO10a). Spec pajak menghapus pajak
ujinya lewat UI di setiap run; kategori dan produk uji pajak dibuat
sekali. Sejak `f338c74`, test rincian pembayaran di spec mutasi kas
menambah satu penjualan VOID, mutasi `PEMBAYARAN` dan `VOID_PEMBAYARAN`,
serta entri jurnal stok bahan uji penjualan dari opname persiapan dan
pemotongan stok per run (RG5a); jumlah per run belum diukur. Aturan data uji
spec tulis ada di `inti/pengujian.md` (Test yang ditandai fixme dan skip
bersyarat).

## Catatan Playwright

- Path yang di produksi dilayani Caddy, bukan Next (`/berkas/android/`,
  PW95), dijawab 404 oleh dev server, dan jawabannya dapat lebih dari 5
  detik bila mesin sibuk (vitest berjalan bersamaan), sehingga Coba
  lagi di `/unduh` belum tampil. Tunggu respons path itu dengan
  `waitForResponse` sebelum memeriksa keadaan galatnya
  (`tampilan/label-pembaca-layar`). Keadaan berhasil memakai
  `versi.json` tiruan bertanda `// simulasi:`.
- Di Windows, `browserType.launch` gagal "Executable doesn't exist" bila
  revisi browser milik `@playwright/test` proyek (1217 untuk 1.59.1)
  belum terpasang, walau revisi lain sudah ada di `ms-playwright`.
  Pasang dari repo ini: `npx playwright install chromium-headless-shell`
  (PW95, 10 Desember 2026).
- Menunggu animasi selesai lewat `Promise.all(getAnimations().map((a) =>
  a.finished))` rapuh: animasi yang dibatalkan saat elemen dirender ulang
  menolak `finished` dengan AbortError, dan animasi penggantinya belum
  tentu ikut ditunggu, sehingga ukuran diambil saat panel masih bergerak.
  Tunggu dengan `expect.poll` sampai tidak ada animasi berstatus
  `running` (`keuangan/tanggal-filter`, PW42: flaky juga terhadap kode
  lama, lalu 5 kali berturut-turut lolos).
- Audit nama aksesibel memakai axe-core (`pelanggaranNama` di
  `tests/helpers/aksesibel-uji.ts`) ditambah pemeriksaan label
  tersambung (`kontrolTanpaLabel`), karena axe menganggap pemicu Select
  atau combobox yang berisi teks sudah bernama, padahal yang terbaca
  hanya nilainya. Input bawaan Radix Checkbox di dalam `<form>` bertanda
  `aria-hidden` dan bukan temuan; saring `[aria-hidden=true]`, karena
  tanpa saringan itu audit PW40 menghitung 300 kotak centang palsu di
  Generate Jadwal dan peran kostum. Audit halaman tertutup tidak
  menjangkau dialog, popover, dan halaman detail tanpa data: buka
  keadaan itu di spec, dan pilih data yang memunculkan form (penjualan
  Belum Bayar untuk Terima Pembayaran, bukan detail pertama di daftar)
  (PW40).
- Hitung mundur berbentuk `setTimeout` berantai per detik
  (`features/auth/hitung-mundur.ts`) dilewati dengan `page.clock.runFor`
  satu detik per langkah dalam loop sampai tombolnya berubah; satu
  lompatan 61 detik hanya memicu timer yang sedang terpasang, karena
  timer berikutnya baru dipasang React setelah render (`5c9ed69`). Kode
  OTP baru dibaca dari Mailpit setelah jeda nyata 3 detik, karena
  `ambilOtp` menoleransi 2 detik sebelum `sejak`.
- Nama fixture yang menjadi awalan nama fixture lain ("E2E Reservasi
  Aset Booking" dan "E2E Reservasi Aset Perbaikan") dicocokkan lewat
  `filter({ has: getByText(nama, { exact: true }) })`, bukan
  `filter({ hasText })`, yang mencocokkan sebagian (`af77b1f`).
- Jam yang dirender dari `Date.now()` diuji dengan
  `page.clock.setFixedTime`: waktu tetap, sedangkan timer halaman tetap
  berjalan, sehingga detak per detik membaca jam patokan. Patokan
  diletakkan sebelum waktu nyata agar token tidak dianggap kedaluwarsa,
  dan zona waktu dipatok lewat `test.use({ timezoneId })`.
- Radix Select: buka lewat teks yang sedang tampil di trigger, yaitu placeholder (misalnya "Pilih role") atau nilai terpilih (misalnya "Semua Lokasi"), bukan `getByRole("combobox").nth()`, karena Radix merender trigger beserta select tersembunyi.
- Setelah mutation, tunggu permintaan pemuatan ulang selesai sebelum memeriksa tabel, agar tidak berlomba dengan invalidasi cache.
- Toast Sonner menutup sendiri; jangan jadikan satu-satunya bukti keberhasilan.
- Isi Select sebelum input angka, karena perubahan Select memicu render ulang.
- Test yang lolos saat dijalankan sendirian bisa gagal ketika dijalankan
  bersama spec lain, dan sebaliknya. Bila sebuah test baru lolos, jalankan
  ulang bersama spec satu modul sebelum menyimpulkan selesai.
- Jangan menjadikan perpindahan halaman sebagai penanda keberhasilan bila
  mutation-nya sendiri bisa gagal; periksa efeknya pada data, misalnya
  hilangnya baris dari tabel.
- `page.route` hanya dipakai untuk mensimulasikan kegagalan yang tidak dapat
  dibuat backend secara deterministik, dan hanya untuk method serta path yang
  diperlukan. Request lain tetap ke backend sungguhan, dan intersepsi dilepas
  dengan `page.unroute` setelah dipakai.
- `route.fulfill` berstatus sukses dilarang (keputusan rancangan butir 21).
  Keadaan memuat diuji dengan menahan permintaan lalu `route.continue()`,
  sehingga responsnya tetap dari backend. Simulasi berstatus 200 yang tidak
  terhindarkan dibentuk dari respons nyata bila bisa (`route.fetch()` lalu
  mengubah satu field) dan ditandai `// simulasi: <alasan>` di baris
  `fulfill` atau tepat di atasnya. Periksa dengan `audit-fulfill.js`.
- Pesan gagal dibandingkan dengan `message` respons nyata yang ditunggu
  lewat `page.waitForResponse`, bukan dengan teks yang ditulis di spec.
  Spec login lama menulis sendiri 401 "Email atau password salah.",
  padahal backend menjawab 404 dan 400 dengan pesan lain.
- Uji login gagal memakai email atau nama pengguna unik per run, karena
  pembatas login dihitung per IP dan email serta per tenant dan nama.
  Percobaan gagal dengan akun uji menambah hitungan yang, bila habis,
  mengunci login seluruh suite selama 15 menit.
- Input yang dirender lewat `Controller` tidak punya atribut `name`
  (misalnya harga berformat ribuan di edit tarif); pilih lewat atribut
  yang benar-benar ada di kode, seperti `inputmode` dan `placeholder`.
  Selector diturunkan dari kode halaman, bukan dari spec lama: selector
  `menuitem` di spec aset lama tidak pernah cocok dengan UI, karena
  skenarionya selalu di-skip.
- Checkbox Radix yang dibungkus `<label>` bernama sesuai teks labelnya,
  sehingga `getByRole("checkbox", { name })` dan `toBeChecked()` dapat
  dipakai (hari aktif dan tipe aset di form tarif).
- Tombol simpan yang teks menunggunya tidak diketahui diperiksa lewat
  `button[type="submit"]` yang nonaktif selama permintaan ditahan.
- Pesan galat utuh test yang gagal dicetak helper `galat-e2e.js`
  (`referensi/helper-dan-shell.md`, Helper penggantian), karena
  `ringkas-e2e.js` memotong nilai yang diterima.
- Nama data uji dibuat unik per run (misalnya akhiran dari `Date.now()`), agar
  data sisa dari run yang gagal tidak memicu penolakan duplikat.
- Nilai input berformat rupiah diperiksa dengan pola, misalnya
  `toHaveValue(/15\.?000/)`, bukan string persis, karena tampilannya diubah
  oleh format ribuan.
- `getByText(teks, { exact: true })` gagal (strict mode) bila teks yang sama
  tampil di dua tempat. Sempitkan ke elemen pembungkusnya, misalnya
  `getByText(/no\. ref:/i)` lalu `toContainText(nomor)`.
- Untuk halaman yang hanya menampilkan data, ambil data uji dari respons
  server dengan `page.waitForResponse`, lalu bandingkan tampilan dengan isi
  respons itu. Bila halaman sebelumnya (misalnya dashboard setelah login)
  memanggil endpoint yang sama, pasang penunggu setelah
  `page.goto(url, { waitUntil: "commit" })` atau
  `page.reload({ waitUntil: "commit" })`; bila tidak, respons halaman lama
  ikut tertangkap dan isinya sudah dibuang. Pada stock opname, aturan ini
  terlupa di `reload` dan menggagalkan spec alur. Untuk aksi klik, pasang
  penunggu sebelum klik. Baca isi respons segera, seperti helper `tunggu` di
  spec stok.
- Spec untuk operasi tulis mengembalikan data ke nilai semula, misalnya batas
  minimum dinaikkan 1 lalu dikembalikan, dan opname dikirim dengan fisik sama
  dengan stok. Operasi yang tidak bisa dibatalkan dari UI (tambah barang
  gudang) hanya diuji jalur batal dan gagalnya.
- Simulasi kegagalan GET dengan `page.route` (misalnya status 500) butuh
  timeout sekitar 20 detik pada assertion pesan error, karena TanStack Query
  mengulang permintaan beberapa kali sebelum query dinyatakan gagal.
- Spec pembanding mencocokkan path API tanpa membedakan huruf besar kecil
  (`/\/api\/pengajuanstok/i`). Halaman lama memanggil `/pengajuanStok`,
  sedangkan `features/` memakai konstanta kanonik lowercase; spec yang peka
  huruf gagal setelah migrasi padahal perilakunya sama.
- Respons mentah yang dipakai sebagai harapan dinormalkan dengan
  `normalizeId` dari `lib/api/normalize.ts` bila objek bersarangnya dipakai,
  karena halaman menerima data yang sudah dinormalkan. Pada stock
  adjustment, `referenceID` mentah membawa `_id`, sehingga href yang
  diharapkan menjadi `.../undefined` padahal halamannya benar.
  Hal yang sama berlaku untuk id hasil `api()` yang dipakai sebagai
  payload berikutnya: `POST /kategori` dan `GET /role` (beserta
  permission bersarangnya) membawa `_id`, sedangkan `POST /shift`
  membawa `id`. Ambil dengan `id ?? _id` seperti `idMilik`
  (`tests/helpers/terkunci-uji.ts`); `undefined` terkirim sebagai id
  dan ditolak 400 dengan pesan format tidak valid (PW19, dua putaran
  terbuang di skenario kesiapan toko).
- Penyaring permintaan per ruang tidak cukup memakai path bila endpoint
  yang sama dipakai kedua ruang: `/jadwalshift` dibaca lonceng untuk
  outlet dan, sejak PW20, untuk gudang. Bedakan lewat `locationID` di
  URL terhadap id lokasi yang dibaca halaman (`auth/ruang-lokasi-kerja`).
- Run spec yang panjang bergantung pada dev server yang tetap hidup.
  Pada 27 November 2026 (PW18) `next dev` berhenti tanpa galat di log di
  tengah run; kegagalan sesudahnya bukan bukti kode. Begitu notifikasi
  dev server berhenti muncul, hentikan run, nyalakan ulang, periksa
  `curl localhost:3000` 200, lalu ulangi seluruh berkas terdampak.
  Terjadi dua kali saat vitest penuh (dan ESLint) berjalan bersamaan
  dengan `next dev` (PW18 dan PW21): jalankan vitest sebelum atau sesudah
  run e2e, bukan selama run, dan periksa dev server sesudah vitest.
- Bukti bahwa sebuah aksi tidak mengirim permintaan diambil dari penghitung
  `page.on("request", ...)` yang dilepas dengan `page.off`, bukan hanya dari
  toast. Contoh: langkah pengosongan di spec draft stock opname.
- Konfigurasi Playwright tidak menyimpan trace untuk test yang gagal. Untuk
  menelusuri, jalankan ulang test itu dengan `--trace on`; pada spec tulis,
  bersihkan dulu dokumen yang tertinggal agar run ulang tidak `skipped`.
- Blok diagnosis yang menjalankan spec tulis selalu diberi peringatan bahwa
  ia membuat data baru, dan hasil lolos atau gagalnya dicetak, tidak dibuang
  ke `/dev/null`. Spec tulis stock opname membuat dokumen baru setiap kali
  dijalankan, dan dokumen itu tertutup hanya bila test lolos sampai langkah
  pembatalan.
- Payload operasi tulis yang tidak boleh meninggalkan data diperiksa dengan
  `page.route` yang menjawab gagal hanya untuk method dan path itu: isi
  permintaan dibaca dari `page.waitForRequest`, lalu pesan gagal di UI
  diperiksa. Contoh: skenario payload buat di spec daftar pengajuan stok.
- Setiap navigasi penuh (`goto`, `reload`) memulihkan sesi lewat
  `pin-refresh`, dan token yang dipegang spec sebelum refresh itu dijawab
  401 "Sesi tidak valid". Spec yang memanggil API dengan `page.request`
  mengambil token dari respons `pin-refresh` pemuatan halaman, lalu
  menggantinya setiap kali halaman melakukan `pin-refresh` lagi. Token dari
  permintaan pertama yang membawa `Authorization` tidak dipakai, karena
  bisa milik halaman sebelumnya. Contoh: `bukaDenganAuth` di
  `tests/helpers/transfer-uji.ts`, dipakai spec penerimaan, transfer, dan
  alur pengajuan stok. Spec alur pengajuan sempat punya `bukaDenganAuth`
  lokal bernama sama yang membekukan token dari permintaan API pertama,
  dan itulah penyebab kegagalan sesekali "setujui gagal: dialog bertahan
  dan pesan tampil": halaman mendarat di login karena token spec sudah
  dijawab 401. Gejalanya muncul dua kali pada 21 September 2026, sekali
  pada 22 September, dan tiga kali berturut-turut pada `247cf2d`, selalu
  bergantung pada waktu `pin-refresh`. Diperbaiki di `8d62c56` dengan
  memakai helper bersama; 260 dari 260 lolos dengan `--repeat-each 20`.
  Bila gejala serupa muncul di spec lain, periksa lebih dulu apakah spec
  itu memakai helper bersama atau versi lokalnya sendiri.
- Persiapan data lewat API memeriksa status setiap langkah dan menyertakan
  pesan backend. `test.skip` hanya dipakai bila memang tidak ada data yang
  layak; kegagalan persiapan sebagian menggagalkan test setelah dokumen
  yang sempat tercipta dibatalkan. Pada spec penerimaan, `skip` sempat
  menelan `GET` yang dijawab 401 dan meninggalkan surat jalan DIKIRIM.
- Pemeriksaan di blok `finally` memakai `expect.soft`. Pengecualian yang
  dilempar di `finally` menggantikan kegagalan asli test, sehingga
  penyebabnya hilang dari laporan: pada spec penerimaan, kegagalan
  selector sempat tertutup oleh kegagalan pembatalan.
- Spec pembanding memakai `expect.soft` untuk setiap perilaku yang akan
  diubah, agar seluruh perbedaan dengan kode lama terlapor dalam satu run.
  Pemeriksaan keras hanya untuk syarat jalannya skenario.
- Helper pembuka halaman yang menunggu respons tidak mengodekan jalur
  peran. `bukaOutlet` di spec stok sempat menunggu `GET /inventory` tanpa
  `locationID` (jalur owner lama), sehingga saat cakupan berubah, enam test
  yang perilakunya tidak berubah ikut gagal. Penunggu mengikuti lingkup
  pengguna yang masuk: pembuka untuk akun uji Owner menunggu jalur lintas
  outlet, dan jalur terkunci punya pembuka sendiri setelah
  `masukTanpaIzinLintas` (`ADA_IZIN_LINTAS` dibuang 7 November 2026).
- Ringkasan `passed:0 failed:0 skipped:0` berarti tidak ada test yang
  berjalan, biasanya karena spec gagal dikompilasi (misalnya modul helper
  belum ada), bukan hasil bersih. Jalankan `tsc` lebih dulu.
- Asersi "tidak berubah" hanya bermakna bila bacaannya terbukti segar. Di
  spec alur penjualan, asersi "tidak ada jurnal baru" lolos padahal daftar
  jurnal di-cache 300 detik, sehingga bacaan sesudah selalu sama dengan
  sebelumnya. Pastikan lebih dulu bahwa perubahan yang diharapkan memang
  terbaca lewat sumber yang sama (asersi positif), baru percayai asersi
  negatifnya.
- Data uji harus dapat membedakan hasil yang benar dari yang salah. Bila
  data hanya punya satu nilai (satu outlet), skenario penyaringan lolos
  tanpa menguji apa pun; uji aturannya di unit test dan catat
  keterbatasannya di `referensi/utang-pengujian.md`.
- Laporan JSON untuk run berulang atau diagnosis ditulis ke berkas
  tersendiri, misalnya `/tmp/p-daftar.json`. Pada daftar reservasi,
  `/tmp/p.json` tertimpa run penuh yang terhenti, lalu `galat-e2e.js`
  menjawab `gagal: 0` karena statusnya `interrupted`.
- Elemen yang dikenali lewat teks yang dapat berulang dari data run
  sebelumnya dihitung dari respons, bukan ditebak 1. Booking Batal dari
  run sebelumnya dalam menit yang sama berteks jam sama, dan
  `--repeat-each 3` pertama gagal dengan `Received: 2`.
- Helper persiapan tidak membaca kunci cache backend yang juga dibaca
  halaman yang diuji. Helper booking membaca `GET /sesibooking` tanpa
  tanggal, karena daftar per tanggal yang terbaca helper tidak dibersihkan
  saat void (`kontrak/temuan.md` butir 57) dan membuat halaman menerima
  data basi.
- Satu aksi yang memicu dua permintaan ke endpoint dan query yang sama
  membuat `waitForResponse` menangkap salah satunya tanpa urutan yang
  pasti. Sejak KU5a, tombol periode laba rugi meminta periode berjalan dan
  pembandingnya, dan penunggu yang hanya mencocokkan `periode` lolos
  karena kebetulan urutan. Penunggu dipersempit dengan parameter pembeda,
  di sini `endDate` (`responsLabaRugi`, `45187b6`).
- Pemicu bertipe `combobox` tidak mendapat nama aksesibel dari teks di
  dalamnya, sehingga `getByRole("combobox", { name })` tidak pernah cocok
  bila pemicu itu tidak berlabel; pilih lewat `.filter({ hasText })`.
  Tanpa `actionTimeout` di konfigurasi, aksi yang tidak menemukan
  elemennya menunggu sampai batas waktu test habis, dan galatnya hanya
  menunjuk langkah pembersihan sesudahnya. Snapshot DOM diperiksa lebih
  dulu (pemicu pola di generate jadwal, `d9af531`).
- Status respons yang belum pernah dibaca dari kode atau respons nyata
  tidak ditebak dari endpoint serupa: `POST /jadwalshift` menjawab 201,
  sedangkan `POST /jadwalshift/bulk` menjawab 200.
- Setelah menekan simpan di dialog modal, tunggu dialog tertutup
  (`toBeHidden`) sebelum berinteraksi dengan halaman. Hook di `features/`
  menunggu invalidasi sebelum mutation selesai, sehingga dialog baru
  tertutup setelah daftar dimuat ulang, dan klik di luar dialog yang
  masih terbuka hanya menutupnya. Terbukti lewat trace di spec shift
  (`f99b7cf`); spec itu lolos di kode lama hanya karena dialog lama
  tertutup lebih cepat.
- Hasil `--repeat-each N` untuk spec yang memuat `test.fixme` bersyarat
  dihitung sebagai lolos kali N ditambah skipped kali N. Pesan commit
  `f99b7cf` menyebut spec shift 48 lolos, padahal hasilnya 45 lolos dan
  3 skipped.
- Pola path `page.route` ditulis sebagai regex tanpa membedakan huruf
  besar kecil (`/\/api\/polaroster$/i`), bukan glob string. Glob peka
  huruf besar kecil, dan pencegat yang tidak kena gagal diam-diam: di
  spec pola roster, `"**/api/polaRoster"` tidak mengenai path kanonik
  `/polaroster` setelah migrasi, sehingga simulasi simpan gagal justru
  menyimpan pola sungguhan, yang lalu dihapus lewat API (`dcc22e0`). Per
  29 September 2026, enam `page.route` lain masih memakai glob string,
  dan seluruhnya ber-path lowercase yang cocok dengan path kanonik.

- Keberhasilan dibuktikan dari respons atau data yang dibaca ulang dari
  backend, bukan dari teks toast umum. Surat jalan DITERIMA dan
  `qtyTerima: 0` di spec terima dibuktikan lewat detail dari API
  (`6e314ae`).
- Jalur gagal yang diuji lewat `page.route` perlu pasangan jalur sukses
  sungguhan. Terima penerimaan sempat hanya diuji jalur gagalnya, sehingga
  kontrak `itemId` backend `465b438` tidak terlihat sampai terima
  sungguhan ditulis.
- Elemen yang diubah oleh aksi yang diuji tidak dicari lewat nilai yang
  ikut berubah. Baris riwayat pembayaran yang dicari lewat catatannya
  hilang setelah dibatalkan, karena backend menimpa catatan itu dengan
  alasan pembatalan (`kontrak/temuan.md` butir 75, diperbaiki backend
  `yoga`); cari lewat id atau nilai yang tetap.
- Field payload dibandingkan dengan validator dan allowlist backend
  setiap kali backend berpindah versi, lalu efeknya dibuktikan lewat e2e.
  `diskonGlobalIDs` dibuang allowlist `465b438` tanpa galat, sehingga
  diskon hilang diam-diam walau test unit payload lolos.
- Pengguna kedua di e2e (misalnya penyetuju pengajuan) masuk lewat
  `request.newContext()` terpisah, agar sesi web pengguna uji tidak
  diambil alih (PB10a).
- Helper pembersihan memeriksa jawaban setiap permintaannya dengan
  `expect.soft`, yang menerima sukses atau 404. `hapusLewatApi` sempat
  membuang jawabannya, sehingga lima akun kas uji tertinggal tanpa
  terlihat (`b5a55c4`).
- Kegagalan sesekali ditelusuri dari durasi di laporan JSON, yang
  membedakan permintaan tertahan dari test yang lambat; tangkapan layar
  dan trace diambil sebelum run lain menimpanya, dan run ulang dilakukan
  terbuka, bukan dianggap selesai (`kontrak/temuan.md` butir 77).
- Spec baru untuk sebuah halaman menyalin cara pembukaan halaman dari
  spec yang sudah lolos untuk halaman itu. Spec daftar penjualan sempat
  menyalin pola spec keuangan: tanpa `login`, dan penunggu dipasang
  sebelum `reload`, sehingga respons halaman sebelumnya ikut tertangkap
  (`b63cf08`).
- Pesan galat yang juga tampil di overlay galat Next.js (dev) dicari di
  dalam `main`, dan tidak adanya galat runtime dibuktikan lewat
  `page.on("pageerror")`. Di halaman buat metode lama, penolakan backend
  menjadi unhandled rejection, sehingga teks pesannya tampil dua kali
  (`9ca273a`).
- Daftar yang tumbuh karena data uji menumpuk dicari lewat kotak
  pencarian halaman, bukan diasumsikan ada di halaman pertama tabel (spec
  kelola metode pembayaran, `3359497`).
- Trace dibaca per entri: berkas `.trace` juga memuat entri `snapshot`
  milik snapshot DOM tanpa `request`, sehingga skrip yang membaca
  `snapshot.request` memeriksa keberadaannya lebih dulu.
- Pemicu Radix Select yang diberi label `htmlFor` bernama aksesibel sesuai
  labelnya, sehingga dipilih lewat `getByRole("combobox", { name })`
  (helper `pilihOpsi` di `tests/helpers/pajak-uji.ts`); pemicu tanpa label
  tetap dipilih lewat teks yang tampil.
- Pemilih jumlah baris `DataTable` (`pilihanUkuranKlien`) adalah sebuah
  combobox bernama "Jumlah baris per halaman", sehingga
  `page.getByRole("combobox")` tanpa nama menjadi ganda di halaman yang
  juga punya filter Select. Filter dipilih lewat namanya, misalnya
  `{ name: /filter status shift/i }` dari `aria-label` pemicunya (K-D,
  `2177ac3`).
- Spec yang meninggalkan data uji permanen di sebuah daftar membuat spec
  lain di halaman yang sama ikut gagal begitu daftarnya melewati satu
  halaman tabel. Saat menulis spec semacam itu, periksa juga spec lain di
  halaman itu, dan cari baris lewat kotak pencarian. Spec pembanding
  metode pembayaran gagal karena metode uji spec kelola mendorong `CASH`
  ke halaman kedua (`cc65d93`).
- Spec form memeriksa bahwa permintaannya terkirim, bukan hanya hasil
  akhirnya: validasi browser (`required`, `min`) menahan submit tanpa
  pesan yang dapat dibaca test. Form buat pajak lama menahan submit sampai
  prioritas diketik, dan hanya terungkap lewat `waitForResponse` yang habis
  waktu serta snapshot dengan isian prioritas aktif (`9586e3c`).
- Teks yang juga dapat tampil di sidebar atau topbar dicari di dalam
  `main`, bukan di seluruh halaman. Spec generate jadwal mencari nama
  pengguna uji dengan `page.getByText`, dan lolos hanya karena kaki
  sidebar kosong setelah navigasi penuh; begitu sidebar diperbaiki,
  pencariannya mengenai dua elemen (`ca6eb3d`).
- Perilaku setelah halaman dimuat ulang diuji dengan `reload` sungguhan.
  Test yang memeriksa sidebar tepat setelah `login` tidak melewati
  pemulihan sesi, karena navigasi dari halaman login terjadi saat sesi
  sudah ada; menu yang hilang setelah muat ulang tidak terlihat sampai
  spec muat ulang ditulis (`ca6eb3d`).
- Selagi dialog modal terbuka, isi halaman tersembunyi dari pohon
  aksesibilitas, sehingga `getByRole("main")` tidak menemukan apa pun dan
  toast di dalamnya hanya dapat dicari lewat `page.getByText`. Spec
  pembanding pelanggan mencari pesan gagal di dalam `main`, yang hanya
  berhasil karena dialog lama tertutup saat diklik; selector itu berubah
  di commit migrasi begitu dialog bertahan (`d9365d3`). Selector spec
  pembanding tidak boleh bergantung pada perilaku yang akan diubah.
- Tampilan yang bergantung pada perilaku backend yang menunggu perbaikan
  diuji dengan membaca respons nyata lalu memeriksa tampilan yang sesuai
  dengannya, sedangkan perilaku yang benar ditegaskan `test.fixme`
  tersendiri. Langkah pengosongan nomor HP memeriksa peringatan bila
  respons masih membawa nilainya dan pesan berhasil bila tidak, sehingga
  benar di kedua keadaan backend (`d9365d3`).
- Bila seluruh test gagal di `login` (koneksi ditolak, atau habis waktu
  menunggu isian email), periksa server lebih dulu, bukan test-nya:
  `curl` ke `/login` dan `tsc`. Pada submodul diskon itu terjadi dua kali:
  sekali server dev tidak berjalan (388 gagal dengan
  `ERR_CONNECTION_REFUSED`), dan sekali sebuah berkas yang sudah diimpor
  belum dibuat, sehingga tidak ada halaman yang terkompilasi.
- Dugaan bug halaman lama dibuktikan dengan test yang menegaskan perilaku
  benar dan dijalankan terhadap kode lama, lalu dibuang dari spec
  pembanding sebelum commit dan kembali di spec migrasi. Test "ubah
  mengirim PUT ke id diskon" gagal terhadap kode lama dengan
  `POST /diskon` berstatus 409, dan lolos setelah migrasi (`8cb6f31`,
  `1e05df6`).
- Pemeriksaan "tidak ditawarkan" didampingi pemeriksaan positif pada
  daftar yang sama. Spec pilihan kasir memastikan diskon uji yang berlaku
  tampil di popover sebelum menegaskan diskon yang belum berlaku tidak
  ada, sehingga popover yang salah atau daftar yang belum termuat tidak
  lolos diam-diam (`52c550e`).

- Bila beberapa test gagal serentak menunggu satu rute yang sama
  (`waitForURL`), baca status permintaan `_rsc` rute itu di trace lebih
  dulu. Status -1 berarti server dev tidak menjawab, biasanya karena
  masih mengompilasi; pastikan dengan `curl` ke rute itu sebelum kode
  dicurigai. Enam test gagal begitu setelah sidebar dipecah, juga dengan
  sidebar lama, lalu lolos tanpa perubahan (`57a7084`).
- `Toaster` berada di dalam `main` layout dashboard, sehingga toast tidak
  ikut berpindah ke halaman di luar layout itu. Pesan yang harus tampil
  setelah berpindah ke area login dititipkan lewat
  `lib/auth/pesan-login.ts` dan ditampilkan `app/login/layout.tsx`.
  Layout itu hanya mengambil titipan saat terpasang, sehingga halaman yang
  menitipkan pesan harus berada di luar `/login`: pindah antarrute di
  bawah `/login` tidak memasang ulang layout, dan toastnya tidak pernah
  muncul. Karena itu reset PIN Owner di `/lupa-pin`, bukan
  `/login/pengguna/reset-pin` (OA12a).
- `filter({ hasText })` dan `getByText` ikut mencocokkan elemen
  tersembunyi CSS. Tata letak yang menyimpan dua versi panel (penuh dan
  ringkas, satu disembunyikan per lebar layar) diperiksa lewat
  `locator("aside:visible")` dengan jumlah 1, bukan `hasText`, yang
  mencocokkan keduanya lalu gagal di mode strict (`/lupa-pin` tahap 2 di
  HP, OA6a).
- `masukSebagai` di `tests/helpers/terkunci-uji.ts` (`masukBacaSaja` dan
  peran uji lain) membaca token lewat `pin-refresh`, jadi halaman harus
  sudah login sebagai Ridho (`masuk(page)`) lebih dulu; tanpa itu
  `bukaDenganAuth` habis waktu menunggu `pin-refresh` (spec Akun Toko,
  13 November 2026).
- Kembali ke Ridho sesudah `masukSebagai`, `masukBacaSaja`, atau
  `masukTanpaLokasi` di halaman yang sama, termasuk di `finally`, memakai
  `masukUlang` (`tests/helpers/masuk-uji.ts`), bukan `login(page)`:
  cookie sesi pengguna uji dibuang dulu agar tidak dipulihkan bersamaan
  dengan login baru (pola RG4a, PW27).
- Spec ber-OTP yang belum boleh dijalankan sendirian dibuktikan
  prasyaratnya lewat spec sementara yang berhenti tepat sebelum
  permintaan kode pertama (akun sekali pakai, halaman tujuan, dan locator
  utama), lalu dihapus. Akun klien dari `akunBaru` dan `isiTokoDanOwner`
  (Basic, tanpa lokasi outlet) terbukti dapat membuka halaman Pengaturan
  dan `/lupa-pin` (13 November 2026).
- Data yang disaring backend menurut kegiatan (rekap absensi sejak B379)
  dapat kosong di bulan berjalan. Pilih bulan dari respons nyata lewat API
  (bulan berstaf atau kosong terbaru), lalu buka lewat kontrol halaman,
  bukan `test.skip` atas bulan berjalan (`bulanBerdata` dan `mundurKe` di
  `tests/e2e/jadwal/rekap-absensi.spec.ts`, PW04).
- Data yang dibuat skenario dikenali lewat id dari respons pembuatnya,
  bukan lewat atribut yang dapat sama dengan sisa run sebelumnya (aset dan
  jam mulai booking): run kedua R6a dalam jam yang sama memilih booking VOID
  run pertama (PW05).
- Galat validasi backend sering berpesan umum di `message` ("Payload ...
  tidak valid."), dengan rincian di `errors`; helper `api()` hanya membawa
  `message`, jadi baca respons mentah untuk memeriksa rinciannya (PW05).
- Menjalankan satu folder tanpa spec ber-OTP: sebut berkasnya saja, tanpa
  argumen folder. Argumen folder memilih seluruh isinya walau berkas lain
  ikut disebut, sehingga `daftar`, `verifikasi-lupa-password`, dan
  `reset-pin-owner` ikut berjalan (PW03, 26 November 2026: 2 kirim dan 2
  periksa kode terpakai walau Mailpit mati). Contoh:

  ```bash
  npx playwright test $(ls tests/e2e/auth/*.spec.ts | grep -vE 'daftar|verifikasi-lupa|reset-pin-owner')
  ```
- Pemeriksaan "tidak ada" disempitkan ke bagian yang diuji. Locator
  gambar selebar halaman di spec profil mengenai avatar di sidebar, bukan
  halaman profil (`091be4e`).
- Isian yang masih dapat diedit selama simpan berjalan kehilangan
  ketikannya saat form dipasang ulang. Isian dibuat baca-saja selama
  simpan; `fill` menunggu isian dapat diedit, sehingga test menjadi pasti
  tanpa penunggu tambahan (`091be4e`).
- Pengguna kedua yang harus masuk lewat UI memakai `browser.newContext()`
  dan `loginSebagai` (`tests/helpers/profil-uji.ts`), agar cookie sesi
  pengguna pertama tidak tertimpa.

- `getByRole("alert")` selebar halaman juga mengenai route announcer
  Next.js (`__next-route-announcer__`, ber-`role="alert"` di luar `main`),
  sehingga locator-nya ganda. Pesan galat dicari di dalam `main` atau di
  dalam dialog (`c824f18`).
- Klaim "tidak ada permintaan setelah X" dihitung sejak respons X
  diterima, bukan sejak halaman dibuka. Pemulihan sesi di halaman login,
  sebelum ada akun, memang memanggil `pin-refresh`, dan penghitung yang
  mulai dari `goto` ikut mencatatnya (`catatPermintaanPin` dengan
  `sejakRespons`, `0f54b3c`).
- Kredensial yang tidak boleh masuk repo dibaca helper dari berkas yang
  diabaikan git, dan spec-nya dilewati dengan alasan bila berkas itu tidak
  ada. Log panggilan Playwright memuat nilai yang diisikan, sehingga
  keluaran galat disaring dengan `grep -vE 'fill\('` sebelum ditempel.
- Berkas halaman rute baru dibuat sebelum spec dijalankan. Rute yang
  pertama kali dikompilasi `next dev` di tengah run dapat membuat
  `.next/dev/types/validator.ts` tertulis rusak, dan `tsc` lalu gagal di
  berkas bangkitan itu walau kodenya benar (`4e2a254`).
- Pembersihan lewat UI didampingi cadangan API di `finally` yang hanya
  berjalan bila penanda `terhapus` belum diset, sehingga data uji tidak
  tertinggal saat test berhenti di tengah (`hapusAkunDariDetail` dan
  `hapusAkunKlienUji`, `c824f18`).
- Login akun di konteks `request` terpisah memutar `tokenVersion` akun
  itu dan memutus sesi halaman yang sedang diuji; helper semacam itu
  dipanggil setelah halaman tidak dipakai lagi.
- Nama pada `getByRole` dicocokkan sebagian. Tombol "Next" milik footer
  `DataTable` bertabrakan dengan tombol lain yang namanya memuat kata itu
  di mode pengembangan, sehingga dipakai `exact: true` (`e129f9d`). Sejak
  `93490bb` kedua tombol halaman berupa panah ber-`aria-label` "Previous"
  dan "Next", sehingga selector yang sama tetap berlaku.
- Kegagalan suite penuh yang pesannya berasal dari backend, misalnya 500
  "Connection operation buffering timed out", dinilai dari pesannya, lalu
  spec itu dijalankan ulang sendiri dengan `--repeat-each 2`. Hasilnya
  dicatat apa adanya di baseline: jumlah lolos suite penuh tidak
  dinaikkan menjadi angka harapan.
- Harapan spec baca-saja dihitung dari respons yang dibaca halaman itu
  sendiri, dan skenarionya dilewati dengan alasan bila datanya tidak
  cukup (misalnya mutasi bulan berjalan belum sampai dua halaman),
  sehingga spec tetap benar di awal bulan.
- Teks hasil `Intl` yang dihitung spec berasal dari Node, bukan dari
  browser, dan keduanya dapat berbeda: batas pecahan bawaan IDR 0 di
  Node 22 dan lebih dari 0 di Chromium. Harapan rupiah dihitung lewat
  `formatRupiah`, yang batasnya eksplisit (keputusan rancangan butir
  24); skenario ringkasan mutasi gagal karenanya begitu data memuat
  pecahan (`4c9c4ed`).

- Jalur gagal memuat sebuah detail dapat diuji tanpa `page.route`: buka
  halamannya dengan id berformat sah yang tidak ada, tunggu respons
  gagal dari backend, lalu bandingkan pesan yang tampil dengan `message`
  respons itu. Spec menegaskan responsnya gagal, bukan status
  tertentu, selama status itu belum dibaca dari respons nyata (form role,
  `f5fe574`).
- Skenario yang selama ini `test.fixme` bersyarat konstanta belum pernah
  berjalan, sehingga kegagalan pertamanya setelah konstanta diisi
  diperiksa sebagai bug spec lebih dulu. Dari sembilan skenario lintas
  outlet, dua keliru menebak data: `keLokasi` baris pertama yang sejak
  pengembalian dapat berupa gudang, dan permintaan baru yang tidak
  pernah terkirim karena Semua Outlet dengan satu outlet sudah memakai
  outlet itu (`2eb668a`).
- Bukti lewat API dalam spec admin memakai header `Authorization` dari
  permintaan halaman itu sendiri (`respons.request().headers()`), bukan
  login di konteks lain, karena login akun memutar `tokenVersion` admin
  dan mengakhiri sesi halaman (`bukaDaftarAkun`, `1ccf0ef`).
- **Locator judul menyebut tingkatnya bila nama yang sama dapat muncul
  sebagai judul lain.** Di pratinjau Mesin Kasir tanpa izin kelola, nama
  mesin di kartu kasir buka adalah `h3` "Mesin kasir", sama dengan judul
  panel `h2`, sehingga `getByRole("heading", { name, exact: true })` ikut
  menangkapnya. Halaman di bawah layout Keuangan punya dua `h1`
  ("Manajemen Keuangan" dan judul halamannya), sehingga
  `getByRole("heading", { level: 1 })` perlu `name`. Teks ganda untuk HP
  dan desktop yang disembunyikan CSS tetap ditemukan `getByText`; pilih
  lewat lebar viewport atau pola teks yang hanya cocok dengan satu bentuk
  (`0178550`).
- Isi `use` di `playwright.config.ts` juga berlaku untuk
  `browser.newContext()` dan `request.newContext()` di dalam test
  (Playwright 1.59.1, `node_modules/playwright/lib/index.js` baris 283
  sampai 293); itu sebabnya `goto` berpath relatif berjalan di context
  kedua. Saklar tur di `storageState` (keputusan rancangan butir 32)
  karena itu cukup dipasang di config, dan spec yang butuh localStorage
  kosong menulis
  `test.use({ storageState: { cookies: [], origins: [] } })`.
- Balon tur berperan `dialog`, sama dengan sidebar HP, sehingga balon
  dicari lewat teks "Panduan x dari y" (`balonPanduan` di
  `tests/helpers/panduan-uji.ts`). Nama aksesibel balon adalah judul
  titiknya, misalnya "Isi nama toko", yang ikut cocok dengan
  `getByLabel("Nama toko")`; isian di belakang balon dicari dengan
  `exact: true` (`c8a2e83`).
- Tombol Next.js Dev Tools (hanya di dev server) melayang di sudut kiri
  bawah dan menutupi pemicu kaki sidebar mode ikon di desktop, sehingga
  klik pada pemicu itu mengenai tombol dev tools. Buka pemicu lewat
  keyboard: `focus()` lalu `Enter` (`auth/sidebar-pengguna`, `c1f683b`).
- `periksaLetak` (`tests/helpers/panduan-uji.ts`) menuntut elemen yang
  disorot tampil utuh hanya bila muat di layar; elemen yang lebih besar
  dari layar, seperti daftar tujuh hari jam buka, cukup bersinggungan
  dengan layar. Balonnya tetap harus seluruhnya di dalam layar (JB10a).
- Cetak dari browser diuji tanpa dialog cetak, yang tidak dapat
  dikendalikan Playwright: `window.print` diganti pencatat lewat
  `page.evaluate` sebelum tombol diklik, tampilan cetak lewat
  `page.emulateMedia({ media: "print" })`, dan jumlah lembar dari
  `/MediaBox` PDF seukuran kertas printer: `page.pdf` dengan `width`,
  `height`, dan `preferCSSPageSize: false`. Pilihan itu meniru dialog
  cetak, yang mengecilkan isi bila `@page` meminta ukuran lain;
  `preferCSSPageSize: true` tidak menampakkannya, sehingga struk panjang
  yang mengecil di printer lolos di PW11. `page.pdf` tidak memicu
  `beforeprint`, sehingga peristiwa itu dipicu sendiri dengan
  `dispatchEvent` sebelumnya (`keuangan/laporan-tutup-kasir`, PW131).
  Untuk melihat hasilnya, simpan PDF lalu ubah dengan `pdftoppm -png`.
- Perilaku lintas domain produksi (Caddy, pengalihan, CORS) diuji lokal,
  bukan di produksi: Caddyfile backend dijalankan di container dengan
  domain `*.internal` (sertifikat internal Caddy), image frontend yang
  sama dengan produksi, dan stub `backend`; Chromium diarahkan ke IP
  container lewat `--host-resolver-rules=MAP *.internal <ip>` dan
  `ignoreHTTPSErrors`, sehingga pengalihan ke port 443 tetap benar tanpa
  mengganggu Caddy milik laptop. Domain `*.localhost` tidak dapat dipakai:
  Chromium selalu mengarahkannya ke 127.0.0.1 (PW32, LU7a). Navigasi
  `<Link>` ke path yang dialihkan ke asal lain tidak gagal, tetapi
  memunculkan "Failed to fetch RSC payload ... Falling back to browser
  navigation" dan galat CORS di console; galat console dihitung, bukan
  hanya URL akhir.
- Skrip uji yang mengulang klik per tautan menghitung tautan sesudah
  kembali ke halaman yang diuji, bukan di halaman tujuan klik
  sebelumnya: skrip PW32 berhenti diam-diam sesudah empat dari tujuh
  tautan karena jumlahnya dihitung di halaman login. Cetak jumlah yang
  diklik dan cocokkan dengan jumlah tautan sebelum menyimpulkan.
- Pemeriksa penolakan rute menerima dua bentuk: heading "Akses ditolak"
  (izin) dan "Ruang ini di luar lokasi kerja Anda." (ruang di luar
  lokasi kerja, LK3a). Uji coba pertama kelompok per peran salah
  melaporkan 26 rute gudang Guest "terbuka" karena hanya mencari yang
  pertama (PW64); lihat foto laman sebelum menduga masalah waktu.
- Setiap run Playwright mengosongkan `test-results/`, termasuk rekaman
  `test-results/peran-hasil`. Salin rekaman ke scratchpad sebelum
  menjalankan spec lain bila masih dibutuhkan untuk dikemas atau
  diperiksa.
- Sisa data uji dari test yang terhenti dapat menggagalkan run
  berikutnya: opname DRAFT yang tertinggal membuat POST opname di lokasi
  yang sama dijawab 409 "Sudah ada sesi opname aktif". Batalkan sebagai
  Owner (`PATCH /stockopname/:id/cancel`) sebelum mengulang.
- Uji per peran yang harapannya dihitung dari izin template (aturan
  `features/*/izin.ts` atas izin peran) tidak menangkap izin yang kurang
  di template: aksinya tidak tampil dan tidak dicoba, sehingga test tetap
  lolos. Tambahkan pemeriksaan hasil yang dijanjikan, yang tidak
  diturunkan dari izin, lalu buktikan merah dengan template lama. PW66:
  test Kasir lolos terhadap template tanpa `update-penjualan` sampai
  ditambah "penjualan buatan sendiri sampai Lunas", yang gagal dengan
  status akhir DRAFT.
- Penunggu respons yang dipasang sebelum `page.goto` menangkap permintaan
  laman sebelumnya yang masih berjalan, misalnya panel Dashboard outlet
  yang meminta `GET /penjualan` berstatus PAID sesudah peran uji masuk.
  Pasang penunggu sesudah `goto(..., { waitUntil: "commit" })` (PW66,
  `bukaDaftar` di `tests/helpers/penjualan-peran-uji.ts`).
- Nama pelanggan bawaan ("Customer") juga muncul di baris pelanggan lain;
  baris bawaan disaring lewat lencana "Bawaan", bukan nama saja (PW66).
- Pemeriksaan hasil yang dijanjikan template harus dijalankan menurut
  template, bukan menurut izin yang dipegangnya: bukti TR8a (Kasir wajib
  membuka kasir) yang semula dijaga `izin.includes("buka-tutup-kasir")`
  terlewati diam-diam dengan template lama, bukan merah. Diikat ke
  `peran.id === "kasir"`, test gagal dengan penjualan 201 tanpa sesi dan
  buka kasir 403 (PW67, `tests/helpers/keuangan-peran-uji.ts`).
- Pengguna uji kelompok per peran dibuat dengan `aksesType` web saja;
  login aplikasinya dijawab 403 "Akses tidak diizinkan untuk platform
  ini" (`penggunaDeviceService.js`). Bukti aplikasi membuka akses
  aplikasi lewat Owner sementara dan mengembalikannya di `finally`
  (PW67).
- Dialog Nonaktifkan Akun di ubah akun kas ber-role `dialog`, bukan
  `alertdialog` seperti konfirmasi hapus pajak dan kategori; periksa
  role dialog konfirmasi per laman sebelum menyaring (PW67).
- Setiap `npx playwright test` mengosongkan `test-results/`, termasuk
  rekaman `test-results/peran-hasil` run sebelumnya. Sebelum mengulang
  satu test sesudah kelompok per peran utuh, salin rekamannya dulu, atau
  jalankan kelompok utuh dengan `PERAN_HASIL` di luar `test-results`
  (PW67: rekaman run pertama hilang saat test gagal diulang).
- `ChunkLoadError` Turbopack dev di browser (server menjawab 200) membuat
  laman jatuh ke layar galat 500; ini flake server dev, bukan bug laman.
  Ulang test itu per berkas sebelum menelusuri kodenya (PW67, `roles`
  di pemindai tombol aksi Manajer). Pada PW67 itu tanda awal dev server
  yang membengkak: sesudah berjam-jam berjalan `next-server` dibunuh OOM
  killer kernel (8,8 GB) di tengah run berikutnya. Nyalakan ulang dev
  server sebelum kelompok per peran utuh bila sudah lama berjalan.

- Pemeriksaan "menu atau tombol tidak tampil" tanpa penanda siap lolos
  palsu saat daftar belum termuat. `menuPerLebar` menerima penanda siap
  (baris contoh tampil) sebelum membuka menu; tanpa itu menu Manajer di
  daftar produk tercatat "(tidak ada)" pada run pertama PW68.
- Layout inventaris outlet punya heading level 1 sendiri ("Modul
  Inventaris"), jadi `getByRole("heading", { level: 1 })` di laman
  modul itu melanggar strict mode; sebut namanya (PW68).
- Klik pertama pemicu combobox kategori di form produk kadang tidak
  membuka popover saat form baru dirender; buka ulang dalam `toPass`
  sampai kolom Cari kategori tampil (PW68, `isiFormProduk`).
- Cabang cadangan di spec ("bila pemicu tampil, pilih sendiri") dapat
  menutupi bug yang justru dijanjikan laman: spec opname gudang memilih
  gudang manual setiap run, padahal "Gudang otomatis terpilih" rusak
  bagi semua peran (PW69). Cabang cadangan harus memeriksa janji laman
  lebih dulu, baru menangani keadaan lain.
- Kueri pembersihan lewat API harus memakai parameter yang dikenal
  backend: `GET /pembelianstok` menolak `cari` (400), dan `cari` di
  `GET /pengajuanstok` hanya mencocokkan nomor dan nama lokasi, bukan
  catatan. Saring di sisi uji menurut awalan data (PW69).
- Aturan `tetap` di `PETA_AKSI` hanya bermakna bila nama tombolnya
  diawali kata kerja `POLA_AKSI`; tombol di luar pola tidak pernah dibaca
  pemindai sehingga aturannya selalu "tidak tampil". "Masukkan" masuk
  pola di PW69 bersama aturan Masukkan Master Data.
- Data uji per peran menumpuk sebulan dan dapat melewati batas ekspor
  backend (10000 baris): opname outlet Desember ditolak 400 sesudah
  run PW68 dan PW69 berulang. `unduhBulan` menerima tolakan batas itu
  sebagai hasil sah bila pesannya tampil di dialog Unduh (pemilik
  proyek, PW69).
- Pencatat permintaan untuk "ditolak tanpa permintaan data" dipasang
  sesudah `page.goto(..., { waitUntil: "commit" })`, bukan sebelumnya:
  permintaan laman sebelumnya yang masih berjalan (GET `/aset` Status
  Venue di Dashboard outlet tujuan `masukPeran`) ikut tercatat atas rute
  ditolak pertama, dan `networkidle` sebelum navigasi tidak menolongnya
  (PW70).
- Respons master reservasi menamai tipe aset `dataAset`, baik di aset
  (satu objek) maupun tarif (larik), bukan `tipeAsetID`
  (`types/tarif.ts`, edit aset). Jam buka mode "Jam tertentu"
  mewajibkan ketujuh hari terisi; isi Senin lalu "Samakan semua hari
  dengan Senin" (PW70).
- `npx playwright test` membersihkan `test-results` di awal run, termasuk
  `peran-hasil`: hitung pemeriksaan kelompok utuh sebelum menjalankan
  spec lain (PW70 kehilangan rekaman kelompok utuhnya karena ini).
- `isVisible()` dan `count()` menjawab seketika tanpa menunggu. Cabang
  "pilih bila pemicu tampil" (`pilihBila`) langsung sesudah `goto`
  melewatkan pilihan yang belum termuat, lalu Simpan tidak mengirim
  apa pun dan `waitForResponse` habis waktu. Tunggu dulu satu elemen form
  yang pasti ada dan `networkidle` (PW76, form pengajuan outlet; di PW74
  klik mode pengembalian kebetulan menjadi penunggunya).
- Pilih perangkat di dialog mesin kasir lewat nilai radio
  (`input[value="<installationId>"]`), bukan nama: nama perangkat di DB
  bisa "Unknown Device" bila login aplikasi pertamanya tanpa nama (PW76).

- Uji gerbang lewat API (PW77) mengisi parameter path dengan id palsu
  `000000000000000000000000`, kecuali GET yang memang butuh id nyata.
  Tulis ber-`:id` dengan id nyata dapat benar-benar mengubah data walau
  badannya kosong: run pertama PW77 mengirim id pengguna uji sendiri ke
  `DELETE /pengguna/:id`, dan pengguna uji GM terhapus (dibuat ulang
  `masukPeran`). Sebelum memanggil tulis apa pun dengan id nyata,
  pastikan dari kode backend bahwa validasi menolaknya sebelum tulis.
- Jangan mengandalkan query penyaring yang belum dibuktikan dari kode
  backend: `GET /pembayaran?status=PAID` mengabaikan `status`, dan 100
  baris terbaru bisa seluruhnya VOID sisa uji. Cari sasaran dengan
  menyaring di uji, halaman demi halaman (`jalur-aplikasi-uji.ts`).
- Selisih uji API dengan kontrak dicek ke tabel galat
  `docs/api/endpoint/<modul>.md` backend sebelum harapan diubah: 409
  submit pengajuan stok untuk id palsu bertentangan dengan kontraknya
  (butir 207, harapan tetap), sedangkan 200 `GET /produkpajak/:targetID`
  sesuai kontrak (target tanpa relasi dijawab `data: []`, harapan
  diubah).

## Spec rujukan

- `tests/e2e/inventaris/kategori/crud-kategori.spec.ts`: spec pembanding yang
  ditulis sebelum migrasi, nama dan kode unik per run, dan simulasi kegagalan
  dengan `page.route` hanya untuk satu method dan path.
- `tests/e2e/inventaris/produk/crud-produk.spec.ts`: form bersama dua mode,
  input tanpa label dipilih lewat nama aksesibel (`aria-labelledby`), dan
  pemeriksaan data setelah halaman edit dibuka ulang. Sejak `152088b`:
  nama produk unik per run, pemilih bahan baku dibuka lewat teks
  pemicunya (`pemilihBahan`), dan jalur gagal dialog hapus diuji dengan
  menjawab gagal `DELETE` saja, lalu melepas pencegat dan mengulang hapus
  yang sama sampai berhasil.
- `tests/e2e/inventaris/stockAdjustment/lihat-stock-adjustment.spec.ts`:
  halaman hanya baca, data uji diambil dari respons server lewat
  `page.waitForResponse`, `test.skip` bila data kosong, dan pemeriksaan sel
  tabel terhadap isi respons yang dinormalkan dengan `normalizeId`; label
  dan tautan sumber diharapkan dari fungsi tampilan yang sama
  (`susunSumber`), sedangkan angka dibandingkan langsung dengan field mentah.
  Sejak `247cf2d`, satu berkas memuat dua `describe` per ruang: helper
  `bukaDaftar` menerima url dan tipe lokasi, dan skenario gudang memeriksa
  daftar tidak memuat adjustment outlet, penolakan id ruang lain, serta
  tautan setelah setujui dari detail opname gudang.
- `tests/e2e/inventaris/jurnalStok/lihat-jurnal-stok.spec.ts`: halaman outlet
  dan gudang yang berbagi komponen, jumlah baris tabel dihitung dari respons
  server, filter Radix Select dibuka lewat teks nilainya, simulasi kegagalan
  GET dengan `page.route` pada endpoint lokasi yang dipakai jalurnya, dan
  skenario lintas outlet (pilih satu outlet, dengan pemeriksaan bahwa
  permintaan membawa `locationID`) sebagai `test.fixme` bersyarat. Sejak
  `9b06283` jumlah baris dibandingkan dengan halaman pertama (paling
  banyak 10) ditambah kaki "N total data", dan dialog rincian dicocokkan
  dengan jurnal terbaru menurut urutan yang sama dengan `saringJurnal`.
- `tests/e2e/inventaris/stok/lihat-stok.spec.ts`: penunggu dipasang setelah
  `goto(..., { waitUntil: "commit" })`, harapan dihitung dari respons
  permintaan itu sendiri, operasi tulis yang mengembalikan nilai semula,
  aturan tombol nonaktif, dan jalur gagal tambah barang dengan `page.route`
  pada POST saja. Sejak `753f61e` jumlah baris memakai pola K-A, dialog
  dibuka lewat menu titik tiga dengan indeks sel per tabel
  (`KOLOM_OUTLET`, `KOLOM_GUDANG`), target ubah dan opname diambil dari
  sepuluh data pertama karena tabel mempertahankan urutan respons, dan
  dua skenario galat menjawab `GET /inventory` dengan 500 (TB18a).
- `tests/e2e/inventaris/stockOpname/lihat-stok-opname.spec.ts`: tabel
  berpaginasi diperiksa lewat dokumen pertama dari respons, dan skenario
  lintas outlet (pilih satu outlet) sebagai `test.fixme` bersyarat.
- `tests/e2e/inventaris/stockOpname/alur-stok-opname.spec.ts` dan
  `alur-stok-opname-gudang.spec.ts`: alur tulis lengkap dengan `test.step`,
  dokumen baru per run yang ditutup di akhir, skip bila backend menjawab 409,
  dan baris tabel dipilih menurut urutan respons.
- `tests/e2e/inventaris/stockOpname/draft-stok-opname.spec.ts`: payload
  simpan sebagian diperiksa isinya (hanya item yang berubah), pengosongan
  hitungan ditahan tanpa `PATCH` (dibuktikan dengan penghitung request),
  penanda `test.fixme` untuk perilaku yang menunggu backend, dan dokumen yang
  tidak ditemukan.
- `tests/e2e/inventaris/pengajuanStok/lihat-pengajuan-stok.spec.ts`: path API
  dicocokkan tanpa membedakan huruf besar kecil agar berlaku sebelum dan
  sesudah migrasi, harapan dihitung per ruang dengan aturan yang sama
  dengan tampilan (`diOutlet` dan `diGudang` lewat `arahBenar`, dibuang di
  `ebf782b` saat daftar pindah ke halaman server), payload buat
  diperiksa lewat `page.route` yang menjawab gagal sehingga tidak ada data
  tersimpan, dan label tab diambil dari
  kode. Sejak `20e332f` baris dibuka lewat menu titik tiga, dan jumlah
  baris dibandingkan dengan halaman pertama ditambah kaki "N total data".
  Per 25 Oktober 2026 spec tidak mengimpor label dari kode: nama tombol tab
  ditulis apa adanya, mengikuti label yang tampil.
- `tests/e2e/inventaris/pengajuanStok/alur-pengajuan-stok.spec.ts`: spec
  pembanding alur tulis yang ditulis dan dijalankan terhadap kode lama
  sebelum migrasi (pilihan A, `modul/inventaris.md` Catatan dari modul inventaris).
  Test pertama membuat satu
  pengajuan per run dan menutupnya REJECTED; dialog yang harus bertahan
  saat operasi gagal diperiksa dengan `expect.soft` agar alur tetap
  selesai walau pemeriksaan itu gagal. Setujui dan surat jalan memakai
  pengajuan yang sudah ada dan hanya menguji jalur gagalnya; daftar dan
  detail diambil lewat `page.request` dengan header `Authorization` yang
  ditangkap dari permintaan halaman. Itu pola lama yang kini dilarang
  Catatan Playwright, karena tokennya bisa milik halaman sebelumnya; spec
  baru memakai `bukaDenganAuth` (`tests/helpers/transfer-uji.ts`), dan spec
  ini dipindah ke pola itu saat disentuh lagi.
- `tests/e2e/inventaris/bahanBaku/hapus-bahan-baku.spec.ts`: dialog yang harus
  tetap terbuka saat operasi gagal. Sejak `9cd22e1` aksi hapus dibuka
  lewat menu titik tiga di baris, bukan tombol di baris.
- `tests/e2e/inventaris/penerimaanBarang/terima-penerimaan.spec.ts`: surat
  jalan disiapkan lewat API dari pengajuan yang layak dan ditutup di
  `finally`, token API mengikuti `pin-refresh` halaman, payload terima
  dibaca dari permintaan yang dijawab gagal lewat `page.route`, penahanan
  dibuktikan dengan penghitung request, dan sejak `6e314ae` terima
  sungguhan lewat UI tanpa `page.route`, dengan surat jalan DITERIMA dan
  `qtyTerima: 0` dibuktikan dari backend. Helper-nya ada di
  `tests/helpers/transfer-uji.ts`, termasuk `siapkanSuratJalan` dan
  `tutupSuratJalanUji` (PB10a).
  Sejak `a8aec53` pengajuan uji disetujui Ridho sendiri, tanpa pengguna
  kedua.
- `tests/e2e/inventaris/transferStok/alur-transfer-stok.spec.ts`: spec
  pembanding alur tulis gudang dengan surat jalan PENDING dari API. Tab
  status diperiksa dengan `toHaveCount(0)` pada baris yang tidak boleh
  tampil, revisi kuantitas disimpan sungguhan dan dicek lewat API, dan
  pembatalan dari PENDING lewat UI sekaligus menjadi pembersihnya (tanda
  `dibatalkan` mencegah pembatalan ganda di `finally`). Sejak `6f9d3eb`
  baris uji dicari lewat kotak pencarian karena daftar dipaginasi klien
  (TB14a), detail dibuka lewat menu titik tiga, dan skenario galat
  menjawab setiap `GET` daftar dengan 500, lalu menegaskan pesan
  `role="alert"` yang disaring teksnya serta tidak adanya `<table>`
  (TB15a).
- `tests/e2e/inventaris/transferStok/pengiriman-penerimaan.spec.ts`: harapan
  jumlah kartu dihitung dari seluruh surat jalan berstatus DIKIRIM yang
  dibaca tanpa query, lalu dibandingkan dengan jumlah tombol per kartu di
  ruang gudang dan outlet. Sejak `03c4eb3` halaman tidak lagi menyaring
  status di klien, sehingga skenario ini hanya lolos bila server
  menyaring (`kontrak/temuan.md` butir 33).
- `lintas-outlet.ts` di `tests/helpers`: satu sumber keadaan izin lintas outlet
  untuk seluruh spec, dengan `test.fixme` bersyarat untuk jalur lintas
  outlet dan `test.skip` bersyarat untuk jalur terkunci (keputusan
  rancangan butir 18). Contoh pemakaiannya: jalur terkunci di spec stok,
  pengajuan stok (daftar), dan stock adjustment memeriksa `locationID`
  permintaan terhadap id dari `/location/current`. Sejak `2eb668a`
  (B142) jalur lintas outlet berjalan dan jalur terkunci dilewati. Sejak
  `1cd8211` jalur terkunci kembali berjalan lewat `masukTanpaIzinLintas`,
  dan `JALUR_TERKUNCI` beserta `test.skip`-nya dibuang. Pada 7 November
  2026 berkas ini dibuang bersama sembilan `test.fixme(!ADA_IZIN_LINTAS)`
  dan cabang null-nya, karena konstanta tidak kembali null (keputusan
  rancangan butir 18; pemilik proyek).
- `tests/helpers/terkunci-uji.ts` (`1cd8211`): jalur yang menuntut
  ketiadaan sebuah izin diuji lewat peran turunan Owner. Peran memegang
  izin baca milik Owner ditambah izin tulis yang dibutuhkan skenario,
  tanpa izin yang diuji, karena backend membatasi permissions peran 120
  item. Peran dan pengguna dibuat sekali oleh Ridho lewat API, izinnya
  diselaraskan ulang setiap run karena izin Owner bertambah setiap seed
  berubah, dan levelnya 90 agar dapat diubah Owner (B186). Sesudahnya
  `loginSebagai` login ulang di halaman yang sama. Sejak `5f57454` peran
  uji dapat membawa `aksesType` (web dan app), dan `siapkanKasirOutlet`
  menyiapkan peran dan pengguna tanpa berpindah pengguna, agar perangkat
  aplikasinya dibuat lebih dulu lewat `loginAplikasi`
  (`tests/helpers/sesi-kasir-uji.ts`).
- `tests/helpers/izin-cuti-uji.ts` (`96a7b40`): fixture yang tidak dapat
  dihapus (web tanpa halaman izin cuti, backend tanpa `DELETE`) dibuat
  lewat API, dicari menurut keterangannya lebih dulu agar run berulang
  tidak menambah data, dan dipasang ke pengguna uji tersendiri, bukan
  Ridho, karena izin disetujui menjadikan pemiliknya libur di jadwal.
- Skenario yang dulu dilewati karena keadaan data menyiapkan datanya
  sendiri lalu membersihkannya (pemilik proyek, 31 Oktober 2026): stok
  kritis gudang lewat dialog batas minimum yang dikembalikan di `finally`
  (`28eedc1`), `pengajuanUjiDisetujui` di `tests/helpers/transfer-uji.ts`
  (`6cdb61a`), `siapkanAkunLebihSatuHalaman` di
  `tests/helpers/admin-uji.ts` yang akunnya dihapus di `finally`
  (`7ea8427`), dan `tests/helpers/staf-monitoring-uji.ts` yang menghapus
  jadwalnya lewat fungsi yang dikembalikan (`cd07ae1`).
- `tests/e2e/penjualan/alur-penjualan.spec.ts`: spec pembanding alur bisnis
  dengan fixture tetap (`tests/helpers/penjualan-uji.ts`). Bahan baku dan
  produk uji dibuat sekali, lalu stok outlet dan `produk.stok` disetel
  ulang di awal setiap test (sejak `65edf8c`, `produk.stok` lewat stok
  outlet dan simpan ulang resep; sejak B169 angkanya dihitung saat dibaca,
  dan simpan ulang hanya menjaga resep fixture), sehingga pemotongan stok dibuktikan
  dengan angka pasti. Kedua gerbang stok finalisasi diuji terpisah dengan
  menyetel satu angka saja. Payload diperiksa dari permintaan nyata
  (`postDataJSON`, header `x-idempotency-key`), dialog yang harus bertahan
  diuji lewat `page.route`, dan kunci idempotensi dibandingkan antara
  percobaan yang gagal dan ulangannya.
  Sejak `936f073` kedua skenario jurnal berjalan, dan sejak `26093b0`
  kunci idempotensi pembayaran dibandingkan dengan cara yang sama.
- `tests/e2e/auth/login.spec.ts`: spec tanpa respons sukses palsu. Login
  sungguhan dengan status dan token diperiksa dari respons, pesan gagal
  dibandingkan dengan `message` respons nyata, email dan nama unik per run
  agar tidak terhitung pembatas, tombol memuat lewat `tahanLaluTeruskan`,
  simulasi `requireSetup` dari respons login nyata lewat `route.fetch()`,
  dan pemeriksaan sisa kuota dari header `RateLimit`.
- `tests/e2e/reservasi/tipeAset/crud-tipeAset.spec.ts`: data uji dibuat
  lewat API dengan nama unik dan dihapus di `finally` (jawabannya
  diperiksa lunak sejak `b5a55c4`), keberhasilan
  dibuktikan dengan membaca ulang lewat API (404 setelah hapus), galat
  backend sungguhan dari nama duplikat, dan simulasi daftar kosong yang
  dibentuk dari respons nyata. Sejak `9195472` helper-nya diimpor dari
  `tests/helpers/reservasi-uji.ts`, tanpa salinan lokal.
- `tests/e2e/reservasi/aset/crud-aset.spec.ts`: helper bersama
  `tests/helpers/reservasi-uji.ts`. Skenario data yatim (tipe aset uji
  dihapus) beserta `test.fixme` cache backend yang basi dibuang di
  `b85c2bd`, karena hapus tipe aset yang masih dipakai kini ditolak 409
  (PB9a).
- `tests/e2e/reservasi/tarif/crud-tarif.spec.ts`: skenario pendamping yang
  tetap membuktikan efek sebenarnya selama skenario utama menunggu backend
  (tarif terhapus walau `DELETE` menjawab 500; skenario utama dilepas di
  `8134842`), serta selector untuk input
  `Controller` tanpa `name` dan checkbox Radix berlabel.
- Ketiga spec reservasi di atas sejak `eb81a1f`: baris uji dicari lewat
  `cariBaris` (TB14a), hapus dan edit lewat menu titik tiga
  (`MenuEditHapus`), dan total dibaca dari kaki tabel "N total data".
  Penggantiannya dilakukan skrip sekali pakai yang menghitung setiap pola
  dan memeriksa isi baris yang dikecualikan (`referensi/disiplin-perubahan.md`).
- `tests/e2e/reservasi/daftar/lihat-reservasi.spec.ts`: fixture booking
  tetap dengan pembersihan lewat penjualan (`batalkanBooking`, keputusan
  R2c, sejak `b85c2bd` PB8a), booking yang dibaca helper dari daftar
  tanpa tanggal agar kunci
  cache yang dibaca halaman tidak terisi, harapan dari respons yang dibaca
  halaman itu sendiri, dan tautan yang diperiksa lewat `href` lalu dibuka.
- `tests/e2e/penjualan/waktu-penjualan.spec.ts`: input dipilih lewat nama
  aksesibel komponen (`Jam Transaksi (jam)`, tombol `Tanggal Transaksi,
  <tanggal>`), kalender kostum diuji di browser sungguhan (navigasi bulan,
  memilih tanggal, dan popover tertutup), dan harapan tanggal dibandingkan
  dengan payload nyata.
- `tests/integration/components/waktu/`: perilaku mengetik `InputWaktu`
  lewat `user-event`, dan `PilihTanggal` di jsdom dengan stub
  `ResizeObserver`, yang dibutuhkan popover Radix.
- `tests/e2e/reservasi/buat/buat-reservasi.spec.ts`: payload nyata
  dibandingkan utuh, termasuk id diskon item dan diskon global dari
  fixture tetap (keputusan R7b); tanggal dipilih lewat kalender kostum
  (R8b); slot booking uji digeser menurut menit berjalan dan urutan
  pemanggilan, agar tidak tertahan daftar booking per tanggal yang basi
  (`kontrak/temuan.md` butir 57).
- `tests/e2e/keuangan/keuangan.spec.ts`: harapan angka dihitung dari
  respons yang dibaca halaman itu sendiri (jumlah saldo dan field laba
  rugi), rupiah dibandingkan setelah spasi tak-putus dari `Intl` diganti
  spasi biasa, dan permintaan yang dibuat dua komponen sekaligus (periode
  bulanan di halaman ringkasan dan di kartu layout) dihindari dengan
  menguji periode yang hanya diminta satu komponen. Sejak `45187b6`, dua
  rentang periode yang sama (berjalan dan pembanding) dibedakan lewat
  `endDate` (`responsLabaRugi`), harapan badge dihitung dengan fungsi
  murni yang sama dengan tampilan, dan kegagalan per sumber data
  disimulasikan dengan `JAWAB_GAGAL` hanya untuk GET endpoint itu. Sejak
  `b5a55c4`, akun uji dibuat bersaldo 0 dan dinonaktifkan di `finally`,
  dan payload bersaldo diperiksa lewat `POST` yang dijawab gagal (PB13a).
- `tests/e2e/jadwal/jadwal/`: `test.use({ timezoneId: "Asia/Pontianak" })`
  agar perilaku zona waktu sama di mesin mana pun; sel grid dipilih lewat
  indeks hari (sel pertama baris adalah nama karyawan), dan item selnya
  lewat struktur `:scope > div > div`; bulan dinavigasi lewat tombol di
  sebelah label bulan toolbar sambil menunggu `GET /jadwalshift` bulan
  itu; dan hari uji setiap test dibersihkan lewat API di awal dan di
  `finally` (`tests/helpers/jadwal-uji.ts`).
- `tests/e2e/jadwal/shift/crud-shift.spec.ts` (sejak `f99b7cf`): skenario
  yang menunggu pemisahan per ruang ditulis lengkap sebagai `test.fixme`
  bersyarat pada `shiftTerpisahPerRuang()` (dibuang di `7f6d623`),
  keterangan yang hanya berlaku
  selama konstanta null memakai `test.skip` bersyarat, dan penolakan
  validasi browser dibuktikan lewat `validity.valid` beserta penghitung
  permintaan. Sejak `2177ac3` baris uji dicari lewat `cariShift` (TB14a),
  uji ruang gudang memakai pola K-A, dan combobox filter disebut namanya.
  Sejak `7f6d623` `test.fixme` itu berjalan tanpa syarat, dan
  skenario keterangan dibuang bersama `shiftTerpisahPerRuang`.
- `tests/e2e/jadwal/pola-roster/crud-pola-roster.spec.ts` (sejak
  `dcc22e0`): skenario migrasi berada di `describe` tersendiri yang
  memakai helper bersama `tests/helpers`, dan data uji yang tidak dapat
  dibuat lewat UI (pola dengan shift yang kemudian dinonaktifkan)
  disiapkan lewat API lalu dihapus di `finally`. Sejak `2177ac3` baris uji
  dicari lewat `cariPola` (TB14a) dan uji ruang gudang memakai pola K-A.
- `tests/e2e/jadwal/jadwal/` (sejak `19227f8`): penolakan backend (J2a)
  dibuktikan dengan fixture shift kedua yang jamnya bertumpuk
  (`pastikanShiftSiang`), bukan dengan respons tiruan, dan penahanan
  simpan (GN2a) dibuktikan dengan penghitung permintaan bulk yang tetap
  nol.
- `tests/e2e/pengguna/absensi-widget.spec.ts` (sejak `845c2cf`): angka
  widget dibandingkan dengan respons nyata monitoring yang disaring
  karyawan ruang, dan jawaban 403 disimulasikan dengan `route.fulfill`
  berstatus 403 untuk membuktikan pesan izin. Sejak `44a81d0` monitoring
  disaring server per lokasi, dan `locationID` permintaan dicocokkan
  dengan id dari `/location/current`.
- `tests/e2e/gudang/ruang-gudang.spec.ts` (sejak `2d7225b`): keadaan
  tanpa gudang dibentuk dari respons `GET /location` nyata yang disaring,
  dengan `POST` pada pencegat yang sama dijawab gagal; penunggu respons
  dipasang setelah `goto` dengan `waitUntil: "commit"`; dan isian tanpa
  label dipilih lewat placeholder, atau lewat teks saudaranya beserta
  induknya. Sejak `9ce288b`, galat layout disimulasikan dengan
  `JAWAB_GAGAL` untuk GET saja, lalu pencegatnya dilepas sebelum tombol
  coba lagi ditekan dan respons muat ulangnya ditunggu. Sejak PW43
  skenario halaman Setup Gudang dibuang bersama halamannya; simulasi
  tanpa gudang membuktikan ajakan Lengkapi setup di tempat.
- `tests/e2e/gudang/pengaturan-gudang.spec.ts` (sejak `319bd99`): data
  uji tetap ("Gudang A") diubah lewat UI lalu dikembalikan lewat API di
  `finally`; keberhasilan dibuktikan dari payload, respons `PUT`, dan
  pembacaan ulang API; harapan tampilan dihitung dari `GET /location` yang
  dibaca lewat API.
- `tests/e2e/penjualan/daftar-penjualan.spec.ts` (sejak `b63cf08`):
  halaman dibuka dengan `goto` ber-`waitUntil: "commit"` sebelum penunggu
  dipasang, harapan footer dihitung dari respons halaman itu sendiri,
  perpindahan ke kunci yang masih segar di cache dibuktikan dari
  tampilan, dan tidak ada data yang ditulis. Sejak `a4304ce`, urutan
  server dibuktikan dari parameter permintaan dan urutan baris respons,
  mulai dari halaman 2 agar kembalinya ke halaman 1 ikut teruji. Sejak
  `20c026b`, query `locationID` dibandingkan dengan respons
  `/location/current` yang dibaca halaman itu sendiri, dan fixme lintas
  outlet menunggu respons halaman 1 berlokasi setelah outlet dipilih
  dari halaman 2 (LP1a).
- `tests/e2e/pengaturan/metode-pembayaran.spec.ts` (`9ca273a`) dan
  `kelola-metode-pembayaran.spec.ts` (`3359497`): spec pembanding dan
  spec migrasi dipisah, dan berkas pembanding hanya berubah bila asumsinya
  terbukti keliru (pencarian baris sejak `cc65d93`); fixture
  tetap diubah lalu dikembalikan lewat API di `finally`; baris dicari
  lewat kotak pencarian; payload dibandingkan utuh dengan `toEqual`,
  termasuk ketiadaan field gateway; batas 10 lewat simulasi dari respons
  nyata (`route.fetch()`); dan `pageerror` membuktikan tidak ada galat
  runtime.
- `tests/e2e/pengaturan/pajak.spec.ts` (`9586e3c`) dan
  `kelola-pajak.spec.ts` (`e0aaeca`): seluruh operasi pajak lewat UI
  (keputusan rancangan butir 23), helper bersama di
  `tests/helpers/pajak-uji.ts` (isian tanpa label lewat div terdalam yang
  memuat label dan input, pemicu Select berlabel lewat `pilihOpsi`), id
  dicatat lewat callback begitu respons diterima agar pembersihan tetap
  berjalan, payload dibandingkan utuh, dan pajak per transaksi hanya lewat
  `POST` yang dijawab gagal.
  Sejak `ed4bfd3`: skenario relasi ke pajak nonaktif, dengan pajak
  dinonaktifkan lewat dialog Edit dan status relasi dibaca dari respons.
- `tests/e2e/roles/crud-role.spec.ts` (sejak `366e9b7`): setiap template
  dipakai dengan `POST /role` dijawab gagal lewat `JAWAB_GAGAL`, sehingga
  tidak ada role yang tersimpan; harapan diturunkan dari `ROLE_TEMPLATES`
  yang diimpor; dan pembuktian terhadap kode lama baru sah setelah
  permission basis data disilang dengan seed. Sejak `f5fe574`: halaman
  ubah dibuka untuk id berformat sah yang tidak ada, sehingga jalur gagal
  memuat teruji lewat respons backend sungguhan, dan ketiadaan form
  ditegaskan lewat `toHaveCount(0)` pada isian dan tombol simpan. Sejak
  `597a163`: penolakan form dibuktikan dengan `POST` yang dijawab gagal
  dan penghitung yang tetap nol; payload ubah dibandingkan persis, hanya
  `namaRole` lalu hanya `deskripsi` kosong; dan pengosongan dibuktikan
  dengan membuka ulang halaman ubah. Kedua skenario dibuktikan gagal
  terhadap form lama lebih dulu.
- `tests/e2e/auth/sidebar-muat-ulang.spec.ts` (`ca6eb3d`): sidebar
  diperiksa sebelum dan sesudah `reload`, dengan respons `pin-refresh`
  ditunggu setelah `reload` ber-`waitUntil: "commit"`; spec ini dibuktikan
  gagal terhadap kode lama sebelum perbaikannya diterapkan.
- `tests/e2e/pengaturan/profil-toko.spec.ts` (`fcf2dd2`): setiap perubahan
  dijalankan dan dikembalikan lewat UI, dengan payload dibandingkan utuh
  (hanya field yang berubah) dan hasilnya dibaca ulang lewat API; nama
  toko dibuktikan tampil di sidebar dan bertahan setelah muat ulang; dan
  `finally` mengembalikan data lewat API hanya bila nilainya masih
  berbeda.
- `tests/e2e/pelanggan/pelanggan.spec.ts` (`b6de75c`) dan
  `kelola-pelanggan.spec.ts` (`d9365d3`): spec pembanding dan spec
  migrasi dipisah; pelanggan uji dibuat, diubah, dan dihapus lewat UI
  dengan nama, nomor HP, dan email unik per run; dialog yang bertahan
  dibuktikan dengan menjawab gagal lalu melepas pencegat dan mengulang
  aksi yang sama sampai berhasil; dan `test.fixme` berbadan lengkap
  berdampingan dengan langkah yang membaca respons nyata. Sejak `1bb26c0`
  dan `5b92d14`: `test.fixme` itu dilepas, dan penolakan kembar diuji
  lewat nomor HP (409) pada pelanggan uji yang dibuat lewat UI.
- `tests/e2e/diskon/`: `diskon.spec.ts` (`8cb6f31`, pembanding),
  `kelola-diskon.spec.ts` (`1e05df6`), `aturan-diskon.spec.ts`
  (`54f2938`), dan `pilihan-kasir.spec.ts` (`52c550e`). Diskon uji dibuat
  lewat UI berstatus Non-Aktif karena tidak dapat dihapus; tanggal dari
  kalender kostum di dalam dialog diperiksa lewat komponen waktu lokal
  payload, bukan teks ISO; pengosongan aturan ditegaskan dengan payload
  persis; batas 50 lewat simulasi dari respons nyata (`route.fetch()`);
  dan diskon yang sempat diaktifkan dinonaktifkan lewat UI, dengan API di
  `finally` sebagai cadangan.
- `tests/e2e/profil/profil.spec.ts` (`0ed0e9a`) dan `kelola-profil.spec.ts`
  (`091be4e`): pengguna uji khusus dipulihkan oleh Ridho di awal setiap
  test (`tests/helpers/profil-uji.ts`) dan masuk lewat UI di konteks
  browser terpisah; nama dan PIN diubah sungguhan, PIN baru dibuktikan
  dengan login lewat UI, dan bukti dibaca lewat API oleh Ridho. Payload
  dibandingkan utuh, dan penolakan form dibuktikan dengan penghitung
  permintaan.
- `tests/e2e/auth/validasi-login.spec.ts` (`1c13ee6`): pesan skema dan
  penghitung permintaan yang tetap nol, tanpa satu pun percobaan login
  gagal di backend, sehingga pembatas login tidak terhitung.
- `tests/e2e/auth/sidebar-pengguna.spec.ts` (`57a7084`): logout
  dibuktikan dari kedua respons dan dari sesi yang tidak dapat dipulihkan
  saat dashboard dibuka lagi; cache bersama dibuktikan dari nama di
  sidebar yang berubah setelah profil disimpan.
- `tests/e2e/admin/sesi-admin.spec.ts` (`0f54b3c`): `test.skip` bersyarat
  kredensial di tingkat `describe`, penghitung permintaan berjendela
  sejak respons login, sesi yang dibuktikan pulih lewat refresh akun saja
  setelah `reload`, dan logout yang dibuktikan dari respons serta dari
  sesi yang tidak dapat dipulihkan.
- `tests/e2e/admin/akun-klien.spec.ts` (`4e2a254`),
  `langganan-akun.spec.ts` (`10c7efb`), dan `kelola-akun.spec.ts`
  (`c824f18`), dengan helper di `tests/helpers/admin-uji.ts`: akun uji
  beremail unik dibuat, dibekukan, diubah, dan dihapus lewat UI; payload
  dibandingkan utuh, termasuk body kosong dan `username: null`; status
  penolakan backend (409, 401) dan pesannya dibaca dari respons nyata;
  password baru dibuktikan dengan login di konteks terpisah; dan satu
  jalur gagal (bekukan dijawab 500) memakai akun yang sudah ada agar
  tidak ada akun sungguhan yang ikut beku.
- `tests/e2e/keuangan/mutasi-kas.spec.ts` (`e129f9d`, `f338c74`): spec
  untuk daftar berpaginasi dan berfilter server, baca-saja kecuali test
  rincian pembayaran, yang menyiapkan penjualan lunasnya sendiri lewat
  helper penjualan karena spec keuangan berjalan sebelum spec penjualan,
  lalu membatalkannya di `finally`. Query awal dibandingkan
  dengan batas hari lokal yang dihitung spec, baris tabel dengan respons
  yang sama, filter dibuktikan dari query permintaan dan dari isi
  respons, ringkasan dari respons `ringkasan`, dan jalur gagal dipulihkan
  lewat tombol coba lagi setelah `unroute`.
- `tests/e2e/keuangan/ubah-akun-kas.spec.ts` (`1bc76f4`): spec tulis
  terhadap `PUT /akunkas/:id` tanpa respons palsu. Akun uji dibuat lewat
  API bersaldo 0 dan ditutup di `finally`. Payload dibandingkan persis
  (hanya field yang berubah, atau hanya `status`), hasil dibaca ulang
  lewat API, dan pesan penolakan 409 diambil dari respons lalu
  dicocokkan dengan yang tampil di toast atau dialog. Satu putaran
  mengirim 15 tulisan dari kuota 30 per menit.
- `tests/e2e/keuangan/pindah-dana.spec.ts` (`e53c016`): operasi yang
  mengubah saldo diuji sungguhan lalu dipulihkan lewat UI. Rp1 dipindah
  dari akun aktif ke akun uji bersaldo 0, payload dibandingkan persis,
  saldo kedua akun dibaca ulang lewat API, lalu transfer dibatalkan dari
  riwayat dan saldo dibuktikan pulih; `finally` membatalkan lewat API
  hanya bila penanda `dibatalkan` belum diset. Penahanan form dibuktikan
  dengan penghitung permintaan yang tetap nol, dan pemicu Select dipilih
  lewat nama label.
- `tests/e2e/keuangan/pengeluaran.spec.ts` (sejak `1d7fa7b`, menggantikan
  spec keterangan `7fce871`): alur catat, ubah keterangan, dan VOID lewat
  UI dari akun aktif bersaldo dengan kategori fixture (BO7a), dibuktikan
  dari payload persis setiap permintaan, saldo yang berkurang lalu pulih,
  dan rincian yang memuat alasan batal. Form dan galat daftar diuji tanpa
  data: isian kosong dan jumlah di atas saldo ditahan tanpa permintaan,
  dan daftar yang dijawab 500 lewat `page.route` tampil sebagai pesan
  tanpa tabel.
- `tests/e2e/pengaturan/kategori-beban.spec.ts` (`87fbf7a`): kategori
  bernama unik ditambah, diganti nama, dan dihapus lewat UI di run yang
  sama, lalu daftar backend dibaca ulang; penolakan diuji pada fixture
  tetap (nama kembar, dan hapus kategori yang dipakai beban, 409).
  Helper fixture-nya di `tests/helpers/beban-uji.ts`. Sejak PW53
  (`8cee9b6`) batas panjang isian dibuktikan berpasangan dengan
  backend: penolakan server untuk 51 karakter dibaca lewat API lebih
  dulu, lalu form menahan 51 tanpa `POST` (pencatat `page.on("request")`)
  dan tepat 50 tersimpan.
- `tests/e2e/keuangan/tutup-akun-bersaldo.spec.ts` (`f7805ca`): alur
  lintas halaman ber-`test.step` yang membuat datanya sendiri lewat UI,
  sehingga halaman baca-saja (mutasi) diperiksa dengan jumlah dan urutan
  baris yang pasti. Token API diambil ulang lewat `bukaDenganAuth` di
  setiap navigasi penuh, penolakan 409 dibaca dari respons nyata, label
  dan jumlah per baris diharapkan dari fungsi tampilan yang sama
  (`LABEL_JENIS`, `teksJumlahMutasi`), dan `finally` memulihkan saldo
  lewat API hanya bila alur berhenti di tengah. Helper akun kas uji
  bersama ada di `tests/helpers/akun-kas-uji.ts`.
- `tests/e2e/inventaris/stockOpname/ruang-dan-pic.spec.ts` (`eb0181f`):
  spec baca-saja yang dibuktikan gagal terhadap kode lama sebelum
  perbaikannya diterapkan. Id dokumen ruang lain diambil dari respons
  daftar ruang itu, lalu dibuka lewat URL ruang yang salah; nama PIC
  dibandingkan dengan respons `GET /pengguna/:id` yang dibaca halaman.
- `tests/e2e/inventaris/stok/memuat-stok.spec.ts` (`eb0181f`): keadaan
  antara diuji dengan menahan satu permintaan lalu meneruskannya
  (`tahanLaluTeruskan`). Pemeriksaan positif (kepala tabel sudah tampil)
  mendahului pemeriksaan bahwa teks daftar kosong tidak ada, dan batas
  waktu pemeriksaan negatif lebih pendek daripada lama penahanan.
- Skenario "pilihan satuan hanya menawarkan satuan yang sah" di
  `tests/e2e/inventaris/produk/crud-produk.spec.ts` (`b887278`): harapan
  dibaca dari teks pilihan yang ditekan, dan skenario tidak menyimpan
  data. Bukti terhadap kode lama diambil dengan `git stash push` atas
  berkas perubahannya saja, lalu `git stash pop`, tanpa mengubah spec.
- `tests/e2e/auth/guard-dashboard.spec.ts` (`628f52e`): skenario
  dibangkitkan dari daftar rute, tanpa login dan tanpa data. Konteks
  tanpa sesi membuka rute di `app/`, rute berparameter, dan halaman dari
  `features/`, lalu menunggu URL berakhir di `/login`. Spec penjaga
  untuk refactor tanpa perubahan perilaku: lolos sebelum dan sesudahnya.
- `tests/e2e/auth/gerbang-rute.spec.ts` (`bc388c6`): sisi tertolak diuji
  dengan pengguna uji profil di konteks browser terpisah. Izin perannya
  dibaca dari backend, rute yang semestinya tertolak dihitung dengan
  `bolehBukaRute` yang sama dengan gerbang, dan ketiadaan permintaan data
  dibuktikan dengan penghitung permintaan. Pemeriksaan positif
  mendampinginya: profil tetap terbuka, dan Owner memicu `GET /role` dari
  halaman form. Skenario tertolak dibuktikan gagal tanpa gerbang lewat
  `git stash push` atas layout saja.
- `tests/e2e/reservasi/daftar/tandai-selesai.spec.ts` (`729c16a`): data
  milik alur lain (booking dan pembayaran Rp1) disiapkan lewat API,
  sedangkan aksi yang diuji dijalankan lewat UI. Payload dibandingkan
  persis, hasil dibaca ulang lewat detail booking, dan `finally`
  membersihkan lewat void penjualan, yang berlaku juga untuk booking
  yang sudah Selesai.
- Skenario ringkasan dan baris pembayaran di
  `tests/e2e/keuangan/mutasi-kas.spec.ts` (`d23844a`): penunggu respons
  dipasang sebelum helper pembuka, karena permintaannya terkirim saat
  halaman dimuat; baris dipilih lewat indeksnya di respons; dan tautan
  dibuktikan dari `href` lalu dibuka. Sejak `f44db05` pencatat, saldo, dan
  tautan diperiksa di dialog rincian yang dibuka lewat menu titik tiga
  (`bukaRincian`). Label "Penjualan terkait" sengaja berada di luar elemen
  tautan, agar `toHaveText` tetap membandingkan nomor referensi saja.
- `tests/e2e/dashboard/dashboard-outlet.spec.ts` (`0c5822b`): spec
  baca-saja untuk halaman berpanel banyak. Penunggu respons dipasang
  setelah `goto` ber-`waitUntil: "commit"`, dan permintaan yang serupa
  dibedakan lewat query-nya (periode dan batas tanggal). Panel dicari
  lewat `getByRole("region")` dengan nama dari `aria-label`. Skenario
  lebar HP memakai `setViewportSize` sebelum login, dan menghitung baris
  yang tampil lewat `getByRole("row")`, yang tidak menghitung baris
  tersembunyi.
- Skenario riwayat di `tests/e2e/keuangan/pindah-dana.spec.ts`
  (`8072214`): query filter dibuktikan dari permintaan nyata, sedangkan
  kembali ke kunci yang masih segar (Reset Filter) dibuktikan dari
  tampilan, tanpa penunggu jaringan.
- Skenario batas dan aktif terakhir di
  `tests/e2e/pengaturan/kelola-metode-pembayaran.spec.ts` (`3b4f35b`):
  keadaan yang tidak dapat dibuat di data uji dibentuk dari respons
  nyata (`route.fetch()`), lalu terbawa ke halaman berikutnya.
- `tests/e2e/pelanggan/pemilih-pelanggan.spec.ts` (`fe9631f`): data milik
  modul lain dibuat lewat `page.request` dengan header dari
  `bukaDenganAuth`, lalu halaman dimuat ulang penuh agar daftar di cache
  memuatnya. Bukti terhadap kode lama diambil dengan `git stash push`
  atas kedua halaman saja, tanpa mengubah spec.
- Skenario "bahan bersatuan pak" di
  `tests/e2e/inventaris/produk/crud-produk.spec.ts` (`f64b518`): bahan uji
  tetap dibuat lewat API hanya bila belum ada dan tidak dihapus, payload
  dibaca dari permintaan `POST /produk` milik respons yang ditunggu, dan
  produknya dihapus lewat UI.
- `tests/e2e/inventaris/pembelianStok/catat-pembelian-stok.spec.ts`
  (`1e4f042`): satu skenario per ruang menjalankan catat, ubah info, dan
  hapus lewat UI dengan payload persis; hapus yang ditolak 409 dijawab
  `route.fulfill` lalu `unroute`, dan bukti stok dibaca ulang lewat API.
- `tests/e2e/keuangan/pengeluaran.spec.ts` dan
  `tests/e2e/penjualan/waktu-penjualan.spec.ts` (`6d07b8d`, `7a08b63`):
  `page.clock.install` pukul 23.58 atau 23.59 kemarin sebelum halaman
  dibuka, form diisi, `page.clock.runFor` melewati 00.00, lalu payload
  dibaca dari permintaan yang dijawab gagal, sehingga tidak ada data
  tersimpan.
- `tests/e2e/keuangan/tampilan-hp.spec.ts`: pemeriksaan tampilan
  responsif di lebar 390, 768, 1280, dan 1900 px. Elemen diperiksa berada di dalam
  layar (`boundingBox`), label tidak terpotong (`scrollWidth` terhadap
  `clientWidth`), halaman tidak menggulir ke samping, dan lebar isi
  dibandingkan dengan elemen pembanding di halaman, bukan dengan lebar
  layar (`b3f8698`). `pratinjau-mesin-kasir.spec.ts` memakai pola yang
  sama untuk setiap keadaan pratinjau, dan membandingkan kotak region
  bagian untuk tata letak berdampingan (`0178550`).
- `tests/e2e/setup/panduan.spec.ts` dan
  `tests/e2e/dashboard/panduan-dashboard.spec.ts` (`c8a2e83`, `5c3da45`):
  `storageState` dikosongkan agar tur tampil sendiri; setiap titik
  diperiksa nomornya serta letak balon dan elemen yang disorot di dalam
  layar (`periksaLetak`), dan di HP keadaan sidebar diperiksa per titik
  lewat `jalaniTur(page, target, periksa)`. Ketiadaan tur sesudah dimuat
  ulang dibuktikan dengan menunggu lebih lama dari jeda buka otomatis.
- `tests/e2e/unduh/ekspor-daftar.spec.ts` (23 November 2026): unduhan
  dibuktikan dari respons nyata (`waitForResponse` ber-`format`, status,
  dan tipe konten) bersama `page.waitForEvent("download")`, karena berkas
  disimpan lewat Blob dan tautan sementara. Satu tabel `DAFTAR` menjalankan
  skenario yang sama untuk delapan halaman beserta kunci tanggal yang
  harus absen dari query ekspor. Bulan yang melewati 10.000 baris tidak
  menggagalkan spec: penolakan 400 dan pesannya diperiksa, lalu bulan
  sebelumnya dicoba, paling jauh enam bulan (PW123, 25 Desember 2026).
  Opname uji Desember 2026 naik dari 24.181 baris (24 Desember) ke
  32.626 (25 Desember), hampir semuanya CANCELLED buatan spec, sehingga
  membersihkan data hanya menunda kegagalannya.
- `tests/e2e/tampilan/label-pembaca-layar.spec.ts` (PW40): setiap halaman
  yang diperbaiki diperiksa aturan nama axe-core dan label tersambung,
  lalu nama yang dibacakan dibuktikan lewat `getByRole({ name })`,
  `getByLabel`, `getByRole("group" | "radiogroup", { name })`, dan
  keyboard (Tab, Spasi, Enter) untuk grup radio. Popover diperiksa dengan
  lingkup `[data-slot=popover-content]`, dialog dengan `[role=dialog]`.
- `tests/e2e/tampilan/tanpa-melebar.spec.ts` (PW98, `frontend-web#37`):
  setiap rute dari `app/**/page.tsx` dibuka di 390, 768, dan 1280 px
  (`LEBAR_UJI`), lalu lebar dokumen dan wadah gulir dashboard diukur
  (`ukurLebar` dan `salahLebar` di `tests/helpers/tata-letak-uji.ts`).
  Luberan di wadah `overflow-y-auto` dashboard tidak menambah lebar
  dokumen, sehingga wadah itu diukur tersendiri dan wajib terbaca di rute
  dashboard. Tiga test: publik (termasuk `/login/pengguna` dan
  `/lupa-pin` sesudah login akun), dashboard dan `/setup`, serta panel
  admin (dilewati tanpa kredensial admin). Rute di luar plan akun uji
  dilewati, rute ber-[id] memakai `ambilIdNyata` atau `ID_UJI`, dan rute
  yang mengalihkan tidak diukur; ketiganya dicatat sebagai anotasi.
  Halaman baru otomatis tercakup tanpa mengubah spec.
- `tests/peran/uji-peran.ts` dengan `tests/helpers/peran-uji.ts` dan
  `crud-peran-uji.ts` (PW64): kelompok uji per peran template bawaan,
  `npm run test:e2e:peran`. Harapan dihitung dari `IZIN_HALAMAN`, bukan
  ditulis tangan; setiap pemeriksaan dicatat dengan foto ke
  `test-results/peran-hasil`.
- `tests/peran/api.spec.ts` dengan `tests/helpers/api-peran-uji.ts`,
  `jalur-aplikasi-uji.ts`, dan `izin-endpoint-backend.ts` (PW77): uji
  per peran lewat API. Peta izin route dibangkitkan dari backend, bukan
  ditulis tangan; bangkitkan ulang sesudah setiap tarik backend.
