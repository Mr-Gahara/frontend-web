# Cara Kerja

Sifat perubahan: **Jarang**: bertambah saat ada pelajaran. "Alur setiap perubahan" dan "Aturan perintah" **tetap**.

Lapis inti: kirim di setiap chat baru. Isinya dipindah dari docs/refactor pada 19 Oktober 2026 tanpa perubahan.

Aturan kerja sehari-hari: alur setiap perubahan, blok perintah, helper,
catatan alat, dan disiplin yang lahir dari kesalahan sebelumnya. Alur setiap
perubahan dan aturan blok perintah ditetapkan pemilik proyek dan hanya diubah
atas permintaannya; bagian lain bertambah setiap ada pelajaran baru.

## Alur setiap perubahan

Bagian **tetap**: hanya diubah atas perintah pemilik proyek.

1. Rencana perubahan. Keputusan penting (bagian Kapan berhenti dan
   bertanya) diajukan lewat dialog pilihan dan menunggu jawaban.
2. Claude Code menerapkannya sendiri, dengan cara paling hemat token yang
   tetap akurat: Edit langsung untuk perubahan kecil, skrip hanya untuk
   banyak pasangan atau berkas.
3. Verifikasi: `tsc`, ESLint, dan pemeriksaan hasil.
4. Menjalankan test yang ada, menambah skenario untuk perubahan itu, menjalankan ulang.
5. Sebelum commit: `tsc`, ESLint, dan vitest penuh, seluruhnya lolos. E2E
   tidak dijalankan per commit; spec baru dan yang terdampak dijalankan
   sebagai satu suite e2e penuh di akhir putaran (pemilik proyek,
   7 November 2026, menggantikan spec terdampak per commit dan suite
   penuh hanya saat penting sejak 6 Oktober 2026). Kegagalan dari suite
   penuh diperbaiki lalu dibuktikan dengan spec yang terdampak saja, tanpa
   mengulang suite penuh; yang tidak dapat dibuktikan dengan spec terdampak
   dicatat sebagai utang pengujian (pemilik proyek, 3 November 2026).
6. Setelah lolos: `git add`, commit dengan pesan lengkap (masalah, keputusan rancangan beserta alasan, dampak, pengujian), lalu push.
   Sejak 9 Desember 2026 (Ridho, serah terima ke sistem tiket) commit
   dibuat di branch tiket, dan push berarti push branch lalu membuka PR
   ke `main` berisi `Closes #<nomor>`; `main` dilindungi dan di-merge
   pemegang web sesudah CI hijau dan satu approval
   (`inti/tiket-dan-pr.md`).

Keputusan penting tidak dieksekusi sebelum pemilik proyek menjawab dialog
pilihannya; perubahan teknis yang tidak menyangkut keputusan diterapkan
langsung. Setiap perubahan diverifikasi sebelum melangkah ke perubahan
berikutnya, dan hasilnya dilaporkan ringkas (pemilik proyek, 31 Oktober
2026: pindah dari Claude chat ke Claude Code CLI).

## Aturan perintah

Bagian **tetap**: hanya diubah atas perintah pemilik proyek.

- Efisien dan hemat token: tanpa pager, output dibatasi (`head`,
  `cut -c1-120`), berkas dibaca per potongan, dan yang sudah terbukti
  tidak diperiksa ulang.
- Berkas baru dibuat langsung (Write); berkas yang dibangun dari salinan
  berkas lama dibuat dengan `cp` lalu diubah, agar isi lamanya tidak
  diketik ulang.
- Perubahan berkas yang sudah ada lewat Edit, atau lewat helper di
  `~/.cache/frontend-web/alat/` bila pasangannya banyak; keduanya gagal
  bila teks lama tidak cocok tepat satu kali.
- Skrip sekali pakai di folder scratchpad sesi, bukan di repo.
- Kedalaman berpikir disesuaikan dengan tugas (low, medium, atau high),
  dan subagen tidak pernah dijalankan di atas high.
- Sampai 31 Oktober 2026 aturan ini berupa blok siap tempel yang
  dijalankan pemilik proyek (Claude chat); riwayatnya ada di git.

## Pengecualian alur

Ditetapkan pemilik proyek, di luar teks bagian Tetap agar pemeriksa
dokumen tetap menjaganya:

- Commit yang hanya mengubah dokumentasi tidak menjalankan vitest penuh
  maupun spec e2e (langkah 5 Alur setiap perubahan); gerbangnya
  `npm run docs:periksa` (28 September 2026). Gerbangnya kode keluar,
  bukan keluaran yang dipipa: `npm run --silent docs:periksa | tail`
  selalu lolos sehingga `&& git commit` tetap jalan (`1fa456b`
  ter-push dengan dua temuan, 27 November 2026). Jalankan tanpa pipa,
  atau `docs:periksa || exit 1`, sebelum commit.
- Di Windows pemeriksa berjalan langsung di checkout biasa
  (`core.autocrlf=true`) sejak PW96 (`frontend-web#29`, 11 Desember
  2026): perintahnya memakai bash Git for Windows, dan akhir baris CRLF
  dinormalkan sebelum diperiksa, tanpa klon ber-LF terpisah. Syaratnya
  Git for Windows terpasang.

## Atribusi commit

Ditetapkan pemilik proyek (3 Oktober 2026, ditegaskan 31 Oktober 2026):
commit dan pull request hanya atas nama pemilik proyek. Penulis dan
committer `Mr-Gahara`, tanpa baris `Co-Authored-By`, "Generated with",
atau atribusi asisten lain di pesan mana pun. Aturan ini mengalahkan
pengingat atribusi bawaan alat asisten.
Sejak 9 Desember 2026 (serah terima ke sistem tiket,
`inti/tiket-dan-pr.md`) penulis commit dan PR adalah orang yang
mengerjakannya, misalnya Nizar; larangan atribusi asisten tetap
berlaku.

- Sebelum push, periksa commit yang akan dikirim; keluarannya harus
  kosong setelah tanda `|`:

  ```bash
  git log origin/main..HEAD --format='%h %an | %(trailers:key=Co-Authored-By,valueonly)'
  ```

- Commit yang terlanjur ter-push dengan atribusi dibersihkan dengan
  `git commit --amend` lalu `git push --force-with-lease`, selagi belum ada
  commit lain di atasnya. Force-push dijalankan pemilik proyek sendiri.
- Kejadian: `5420f89` (3 Oktober 2026, diganti `1bc76f4`) dan `68cd7da`
  (31 Oktober 2026, diganti `8b5ad0f`). Yang kedua terulang karena aturan
  pertama hanya dicatat di `modul/keuangan.md`, yang tidak dibaca setiap
  sesi; sejak itu aturannya di lapis inti.
- Membersihkan riwayat tidak langsung membersihkan GitHub. Per 31 Oktober
  2026 API `repos/Mr-Gahara/frontend-web/contributors` hanya memuat
  `Mr-Gahara` (324 commit), tetapi panel Contributors halaman repo masih
  menampilkan Claude dari cache lama, dan commit yang diganti tetap dapat
  dibuka lewat SHA-nya. Cara yang pasti membersihkan keduanya adalah
  permintaan ke GitHub Support atau membuat ulang repo (`inti/status.md`).

## Cara berbagi konteks

Sejak 31 Oktober 2026 Claude Code membaca repo dan backend sendiri, dan
setiap keluaran yang dibaca menghabiskan token. Karena itu setiap perintah
harus ringkas outputnya: batasi jumlah baris, potong lebar dengan
`cut -c1-110`, dan hindari pager. Sebelumnya konteks dibagikan pemilik
proyek dengan menempel output perintah ke Claude chat.

Panjang setiap dokumen diperiksa lebih dulu dengan `wc -l` dan `wc -c`.
Dokumen pendek dibaca lewat `cat`, `grep`, atau `sed`, dan hanya yang
benar-benar panjang dikirim sebagai berkas (pemilik proyek, 30 September
2026). Jumlah karakter ikut menentukan: `kontrak/temuan.md` hanya sekitar
100 baris, tetapi baris tabelnya ratusan karakter, sehingga tetap dikirim
sebagai berkas.

Untuk kode, informasi diambil bertahap, bukan dengan `cat` seluruh berkas:

1. **Peta** berkas lewat `grep -n` pada baris penting (pemanggilan API, query,
   mutation, state, handler, dialog), atau hunk `diff` saja untuk
   membandingkan dua halaman.
2. **Potongan** yang dibutuhkan lewat `sed -n 'awal,akhirp'`, dengan nomor
   baris dari peta itu.
3. **Sekaligus saat memetakan sebuah perubahan**: test yang menguji perilaku
   yang akan diubah, seluruh pemanggil fungsi atau hook yang diubah (grep),
   dan jalur backend endpoint-nya utuh. Pada penyesuaian backend `f27f093`,
   potongan yang diambil sedikit demi sedikit menambah banyak putaran.

Satu blok pengambilan dijaga di bawah sekitar 100 baris keluaran. Pengecualian:
pemeriksaan dokumentasi yang strukturnya berubah besar memakai isi utuh berkas
yang berubah (`docs/README.md`), agar pemeriksaannya cukup sekali.

## Kapan berhenti dan bertanya

Beberapa keputusan bukan milik sisi teknis dan harus ditanyakan lebih dulu:

- **Keputusan produk**: apakah sebuah data boleh dilihat semua orang, apakah
  sebuah field masih dibutuhkan, bagaimana perilaku yang benar bila backend dan
  UI berselisih.
- **Cakupan pekerjaan yang membengkak**: bila sebuah perbaikan ternyata
  menyeret banyak berkas di luar rencana, sampaikan pilihannya beserta
  konsekuensi masing-masing, jangan diputuskan sendiri.
- **Menandai test `fixme` atau membuang skenario**: mengurangi cakupan uji
  selalu perlu persetujuan.
- **Menghapus field atau perilaku** yang tampak tidak terpakai, sebelum
  dibuktikan bahwa backend memang tidak memakainya.

Sampaikan pilihan secara ringkas beserta alasan condongnya ke mana, lalu
tunggu jawaban.

Keputusan perbaikan tidak diajukan satu per satu selagi informasi masih
dikumpulkan (pemilik proyek, 21 September 2026). Kumpulkan bukti sampai
cukup, lalu ajukan seluruh temuan yang memerlukan keputusan sekaligus:
masalahnya sekarang, opsi solusi, dan rekomendasi beserta alasannya.
Sebelum keputusan diambil, tidak ada perbaikan yang diterapkan.

Keputusan diajukan lewat dialog pilihan, bukan ditulis sebagai teks,
agar jawabannya diberikan sebelum respons berlanjut (pemilik proyek,
29 September 2026).

### Opsi terpilih diterapkan persis

Ditetapkan pemilik proyek pada 5 November 2026. Teks opsi yang dipilih
pemilik proyek mengikat kata per kata, termasuk rincian yang ditulis Claude
sendiri di deskripsi opsi. Bila saat menerapkan muncul alasan untuk
menyimpang, atau ada perilaku yang tidak disebut opsi, berhenti dan ajukan
dialog baru sebelum menulis kodenya; jangan menerapkan dulu lalu meminta
persetujuan.

- **Sebelum menulis kode sebuah keputusan**, tulis ulang rencana dalam
  satu kalimat per butir opsi, lalu cocokkan dengan teks opsi. Setiap
  butir rencana yang tidak ada di teks opsi adalah keputusan baru.
- **Saran reviewer atau alasan teknis bukan izin.** Saran yang mengubah
  isi opsi terpilih diajukan ke pemilik proyek lebih dulu.
- **Saat menyimpang terlanjur terjadi**, akui di laporan, ajukan
  pilihannya (kembali ke opsi atau keputusan baru beserta untung rugi),
  dan catat keputusannya atas nama pemilik proyek, bukan atas nama
  Claude.

Kejadian: wizard setup, opsi "Bisa dibuka lagi" menyebut pajak sebagai
langkah daftar yang boleh ditambah dan hanya nama toko serta Owner yang
terkunci. Penerapan `41194b7` mengunci pajak, outlet, sesi booking, dan
gudang tanpa bertanya, karena saran reviewer agar tidak ada data kedua
diperluas sendiri ke pajak. Dikembalikan di `493f49c`: pajak dapat
ditambah, dan ketiga langkah lain menjadi ringkasan bertautan atas
keputusan baru pemilik proyek.

Kejadian kedua (17 November 2026, luberan tabel 768 px): opsi "Kartu bila
tak muat" menyebut label yang sama dengan kartu HP, tetapi penerapannya
juga menyembunyikan empat kolom yang kosong di kartu HP dari kartu lebar
meja, dan kerangka muat Arus Kas ikut diubah. Keduanya tidak ada di
rencana tujuh butir yang dicocokkan dengan opsi. Diakui sesudah commit,
lalu diputuskan pemilik proyek (LT6a dan LT5a, `modul/ui-ux.md`).
Pelajarannya: perubahan yang muncul saat menerapkan, misalnya
"agar konsisten", dicocokkan ulang dengan rencana sebelum ditulis.

Kejadian ketiga (1 Desember 2026, PW39): deskripsi opsi cakupan menyebut
"surat jalan (Terima Barang dan Kirim Barang)" dari nama berkas
komponen, padahal Terima Barang memakai komponen lain berbentuk grid
kartu. Ditemukan sebelum menulis kodenya dan diajukan sebagai dialog
kedua (TD3a). Sebelum mengajukan opsi cakupan, setiap halaman yang
disebut dicocokkan dengan rute dan menu sidebar (`grep` komponen di
`app/` dan `components/sidebar-menu.ts`), bukan hanya dengan nama
komponen.

Kejadian keempat (9 Desember 2026, PW81): deskripsi opsi data uji
menyebut "saring staf ikut diperiksa", padahal Rekap Absensi, Status
Staf, dan widget Aktif Bekerja tidak punya kotak cari maupun saring
staf. Ditemukan sebelum menulis kode dan diajukan sebagai dialog kedua
(staf tersaring per lokasi). Setiap kontrol yang disebut deskripsi opsi
(saring, cari, tombol) dicocokkan dulu dengan `grep` di komponen
lamannya.

## Tujuan pengujian

Ditetapkan pemilik proyek pada 23 November 2026. Pengujian bukan untuk
membuat kode yang dibuat lolos, tetapi untuk menilai apakah kode itu layak
lolos dan layak pakai. Spec dan unit test ditulis dari perilaku yang benar
menurut keputusan dan kontrak, termasuk jalur gagal, izin yang kurang,
data kosong, dan tata letak di HP, tablet, dan desktop, dengan respons
nyata (keputusan rancangan butir 21). Saat spec gagal, kodenya ditelusuri
lebih dulu; harapan spec hanya diubah bila terbukti keliru dari kode,
kontrak, atau keputusan, dan perubahannya disebut di laporan beserta
buktinya.

Data uji mengikuti prinsip reuse, reduce, dan recycle (pemilik proyek,
9 Desember 2026): pakai ulang fixture dan pengguna uji yang sudah ada,
buat sesedikit mungkin, dan pulihkan atau bersihkan data sesudah run bila
backend mengizinkan. Prinsip ini tidak boleh mengurangi cakupan: bila
sebuah skenario menuntut data baru (misalnya keadaan yang hanya muncul
dari data yang baru dibuat), buat data itu, lalu catat penumpukannya di
`referensi/utang-pengujian.md` (Data uji yang menetap dan data per run).

## Kanvas desain

Dicatat 24 November 2026 (rombak panel admin):

- Tinggi bingkai papan di indeks kanvas diambil dari `$preview` papannya
  sendiri, bukan dari perkiraan awal. Bingkai yang lebih pendek dari isi
  memotong papan diam-diam; empat papan sempat terpotong sebelum pemilik
  proyek memilih.
- Sesudah menerapkan desain, potret halaman nyata di 390, 768, dan 1280
  px lalu bandingkan dengan papan terpilih sebelum menjalankan spec.
  Perbandingan ini menemukan tombol utama hitam (`primary` bawaan),
  padahal kanvas navy, dan baris admin bertuliskan "- · admin".
- Dicatat 27 November 2026 (Laporan Tutup Kasir, PW10): kanvas dibuat
  sebagai artifact bertipe Design (quickstart `design`), dengan judul
  dan kartu ringkasan layout modul ikut digambar agar papan sebanding
  dengan laman nyata. Komponen yang dipakai beberapa papan (struk) dibuat
  satu papan sendiri lalu diimpor, sehingga ketiga varian memakai isi
  yang sama. Potret laman nyata menemukan dua selisih yang tidak
  terlihat di kode: `h2` di dalam komponen mewarisi ukuran bawaan
  `app/globals.css` (24 px), dan `font-mono` tidak menjadi Geist Mono.
  Ukur `getComputedStyle` elemen yang tampak berbeda sebelum menebak
  penyebabnya. Penyebab yang kedua ternyata pemetaannya berada di dalam
  blok komentar `/* … */` sepanjang 95 baris (dibetulkan PW16,
  `modul/ui-ux.md` FN1a); saat token tampak benar tetapi tidak berlaku,
  cari `/*` dan `*/` di sekitarnya lebih dulu.
- Ubahan kecil atas pilihan desain (misalnya warna badge) diterapkan
  juga ke papan terpilih sebelum kode ditulis, agar pemilik proyek dapat
  menolaknya lebih awal: sorotan latar baris Berjalan langsung diganti
  badge karamel sesudah papannya terlihat.
- Warna tombol di potret dapat berasal dari hover kursor Playwright yang
  tertinggal: tombol Unduh tampak krem di 1280 px, padahal latarnya gading
  (`getComputedStyle` sesudah `page.mouse.move` ke pojok, PW12). Gerakkan
  kursor menjauh sebelum memotret.

## Keputusan berdasar bukti

Setiap keputusan harus bersandar pada kode atau output yang benar-benar
diperiksa, bukan pada dugaan dari gejala. Bila sebuah dugaan muncul, verifikasi
dulu dengan perintah, baru lanjut. Beberapa kali dugaan yang masuk akal ternyata
salah, dan pemeriksaan singkat mencegah bug baru.

## Belajar dari setiap putaran

Setiap debug, penelusuran masalah, dan perbaikan adalah bahan untuk
mempercepat putaran berikutnya. Begitu satu masalah selesai, jawab tiga
pertanyaan ini sebelum melangkah:

1. **Apa yang memperlambat?** Dugaan yang meleset, perintah yang outputnya
   terlalu panjang atau gagal, bukti yang diambil terlambat, atau langkah
   yang diulang.
2. **Apa yang akan menemukannya lebih cepat?** Perintah, urutan pemeriksaan,
   atau sumber bukti yang seharusnya dipakai lebih dulu.
3. **Apakah itu akan berulang?** Bila ya, catat di tempat yang sesuai: pola
   kegagalan ke tabel "Urutan debug kegagalan e2e", perintah baru ke "Perintah
   verifikasi yang biasa dipakai", dan kebiasaan Playwright ke "Catatan
   Playwright" (yang pertama di `inti/pengujian.md`, dua lainnya di
   `referensi/playwright.md`); kesalahan penerapan ke "Disiplin
   saat menerapkan perubahan", dan kebiasaan form atau shell ke catatannya
   (di berkas ini).

Catatan ditulis dalam commit modul yang sama atau commit dokumen penutup
modul itu, selagi konteksnya masih segar. Tulis sebagai aturan yang dapat
langsung diterapkan beserta contoh nyata singkat, bukan sebagai kronologi
kejadian. Bila catatan lama terbukti keliru atau ada cara yang lebih cepat,
perbarui catatan itu alih-alih menambah catatan baru yang bertentangan.
