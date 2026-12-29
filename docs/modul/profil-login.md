# Modul Profil, Login, dan Sidebar

Sifat perubahan: **Jarang**: bertambah saat modul ini dikerjakan; isi lama diubah hanya bila terbukti keliru.

Lapis per modul: kirim hanya saat modul ini dikerjakan. Isinya dipindah dari docs/refactor pada 19 Oktober 2026 tanpa perubahan.

## Keputusan

### Modul Profil, login, dan sidebar

Diputuskan pemilik proyek pada 2 Oktober 2026, dengan prinsip keputusan
rancangan butir 17, 21, dan 23.

- **PF1a: tiga submodul berurutan**: profil (`0ed0e9a`, `091be4e`), login
  akun dan login pengguna (`1c13ee6`), lalu sidebar beserta logout
  (`57a7084`).
- **PF2a: tombol hapus akun tampil nonaktif dengan keterangan**, tanpa
  `alert`. Backend diminta menyediakan jalur hapus akun sendiri: hanya
  Owner, mencakup akun beserta tokonya, dengan konfirmasi password atau
  autentikasi dua kali, dan admin platform tetap berkuasa penuh atas
  semua akun (`kontrak/temuan.md` butir 112). Digantikan OA5a dan OA8a
  (13 November 2026, `modul/setup-akun.md`): hapus akun pindah ke halaman
  Akun Toko di Pengaturan, dan Zona Bahaya profil dibuang.
- **PF3a: form login akun dan login pengguna memakai React Hook Form,
  Zod, dan `noValidate`**, menggantikan validasi HTML5 browser. Login
  pengguna hanya menuntut PIN terisi dan berupa angka; panjang tepat 6
  digit ditegakkan saat PIN dibuat atau diubah.
- **PF4a: sidebar dipecah**, tampilan dipertahankan: data menu, kaki
  sidebar, dan komponen utama (`referensi/arsitektur.md`).
- **PF5a: nama dan PIN diuji sungguhan pada pengguna uji khusus "E2E
  Profil"**, yang tidak memegang `read-pengguna` maupun
  `update-pengguna`, di konteks browser terpisah. Nama dan PIN Ridho
  tidak diubah, karena login seluruh suite bergantung padanya; Ridho
  memulihkan pengguna uji di awal setiap test.
- **PF6a: suite e2e penuh dijalankan sekali saat modul selesai**,
  sebelum pembaruan dokumentasi, bukan sebelum setiap commit. Setiap
  commit kode melewati `tsc`, ESLint, vitest penuh, dan spec yang
  terdampak. Langkah 5 Alur setiap perubahan di `inti/cara-kerja.md` diubah
  atas perintah ini. Diganti pada 6 Oktober 2026: suite penuh hanya
  dijalankan saat penting (Gerbang rute).
- **PF7a: setelah PIN berubah, pengguna diberi pesan lalu login ulang.**
  Backend memutus sesi setiap PIN berubah; halaman menitipkan pesan,
  mengakhiri sesi pengguna, dan menuju login pengguna, tanpa permintaan
  yang pasti dijawab 401.
- **PF8a: nomor HP isian teks** yang hanya menerima angka dan tanda + di
  depan. Nomor yang dikosongkan dikirim sebagai null, dan format akhirnya
  diputuskan backend.
- **PF9a: avatar memakai inisial nama**, di halaman profil dan kaki
  sidebar; gambar contoh dari luar dibuang. Unggah foto profil tidak
  dipakai (pemilik proyek, 26 November 2026; sebelumnya ditinjau setelah
  rilis), sehingga inisial menjadi avatar tetap.
- **Login tahap kedua dinamai "pengguna", bukan "pin"**, di nama berkas,
  komponen, skema, hook, dan tipe. Kata PIN hanya dipakai untuk isian PIN
  itu sendiri.
- **Pekerjaan setelah modul ini adalah panel admin** bagi akun admin
  setelah login akun (selesai di `c824f18`, Modul panel admin).
- Diterapkan tanpa ditanyakan (`091be4e`): PIN baru tepat 6 digit
  (keputusan Fase 0); form dipasang setelah data termuat (butir 8); ubah
  hanya mengirim field yang berubah (butir 15); PIN lama yang diisi
  tanpa PIN baru ditolak form; isian nama dan nomor HP baca-saja selama
  simpan berjalan, agar ketikan tidak hilang saat form dipasang ulang;
  profil yang gagal dimuat tampil sebagai pesan dengan tombol coba lagi;
  dan `useAuthGuard` menuju login pengguna bila token akun masih ada.
- Diterapkan tanpa ditanyakan (`1c13ee6`, `57a7084`): "Ganti Akun
  Bisnis" menjadi tombol; logout akun tetap dijalankan walau logout
  pengguna gagal; izin sidebar dibaca dari sesi saat render, bukan
  disalin ke state; nama di sidebar dari satu hook yang berbagi cache
  dengan halaman profil (butir 12); dan `tenantName` dibuang dari
  `PenggunaSesi`.

### Revisi laman profil dan menu popup profil

Diputuskan pemilik proyek pada 24 November 2026 dari kanvas desain
"Revisi Profil Pengguna Tachyon POS" (tiga arah, masing-masing laman
profil di 1280, 768, dan 390 px serta popup terbuka di desktop dan HP).

- **PU1a: laman profil desain C.** Kepala berisi avatar inisial navy,
  nama sebagai h1, dan peran serta toko. Di bawahnya tab Data Diri dan
  Keamanan PIN di `?tab=` (`keamanan-pin`; Data Diri bawaan). Data Diri
  memuat ringkasan baca-saja (Toko, Lokasi kerja dari B339, Akses, Status)
  lalu nama dan nomor HP dengan tombol Simpan Data Diri. Keamanan PIN
  adalah form sendiri dengan tombol Ganti PIN, sehingga kedua isian wajib;
  setelah berhasil pengguna masuk ulang (PF7a). Judul "Profil Pengguna",
  label Inggris (Locked, Read Only), dan isian nonaktif untuk data
  baca-saja dibuang.
- **PU2a: popup profil desain C tanpa jalan pintas Pengaturan.** Isinya
  identitas (avatar, nama, peran, toko), Profil Saya, Ganti pengguna, dan
  Keluar dari toko (logout akun). Akun Toko dan Langganan dibuang dari
  popup atas permintaan pemilik proyek, karena sudah ada di Pengaturan
  Outlet. Ganti pengguna memanggil `pin-logout` lalu kembali ke "Siapa
  yang bertugas?" dengan akun toko tetap masuk; bila gagal, pesan tampil
  dan halaman tidak berpindah. Avatar pemicu dan kepala popup berlatar
  karamel dengan teks putih; kontrasnya sekitar 2,2:1 dan diterima pemilik
  proyek setelah diberi tahu (opsi lain: karamel tua dengan teks putih,
  atau karamel dengan teks navy).
- **PU3a: Ganti pengguna dirilis walau backend ikut menghapus cookie
  akun.** `POST /pengguna/pin-logout` jalur web menghapus cookie refresh
  akun juga (`kontrak/temuan.md` butir 190), sehingga muat ulang atau tab
  baru sebelum pengguna berikutnya masuk meminta login email lagi.
  Dicatat untuk backend (cakupan Ridho, auth dan sesi); opsi lain:
  menyembunyikan menu sampai backend beres, atau menerimanya tanpa
  laporan. Berakhir 26 November 2026: backend `6478d29` (B378) hanya
  menghapus cookie pengguna, dibuktikan di `auth/sidebar-pengguna` (PW03,
  `569c3f9`).
- Diterapkan tanpa ditanyakan: pesan PIN baru kosong menjadi "PIN baru
  wajib diisi", karena form PIN kini berdiri sendiri.

### Sesi saat server terganggu

Diputuskan pemegang web pada 29 Desember 2026 (PW134,
`frontend-web#110`).

- **SG1a: sesi hanya diakhiri bila perpanjangannya ditolak 401 atau 403.**
  Jawaban lain dan jaringan putus dianggap gangguan. Di tengah pemakaian
  permintaannya gagal dengan "Server sedang terganggu. Coba lagi beberapa
  saat lagi.", dan pengguna tetap di halamannya.
- **SG2a: saat halaman dimuat, pesan dan percobaan otomatis.** Dashboard,
  panel admin, dan setup menampilkan "Server sedang terganggu" (halaman
  galat 503, desain GR8a) dengan tombol Coba lagi. Web juga mencoba
  sendiri sesudah 5, 10, 20, lalu setiap 30 detik, dan segera saat
  jaringan perangkat tersambung lagi. Begitu pulih, halaman yang sama
  terbuka tanpa klik. Tidak dipilih: tombol saja.
- **SG3a: `/login` dengan sesi yang masih berlaku langsung menuju
  dashboard**, atau panel admin bagi admin, sama dengan
  `/login/pengguna`. Tidak dipilih: tombol lanjut di atas formulir, atau
  tidak diubah. Pengecualian yang diterapkan tanpa ditanyakan: sesudah
  sesi diakhiri karena akun, toko, atau pengguna dinonaktifkan, formulir
  tetap tampil. Cookie-nya bisa masih diterima backend, sehingga tanpa
  pengecualian ini halaman berputar antara `/login` dan dashboard.

## Catatan

### Catatan dari sesi saat server terganggu

- Backend sebelum `backend-js#117` menghapus cookie sesi akun pada galat
  apa pun, termasuk 500. Selama backend itu belum dirilis, gangguan yang
  dijawab backend sendiri tetap berakhir di `/login` pada percobaan
  berikutnya; gangguan yang tidak sampai ke backend (502, jaringan putus)
  sudah pulih tanpa login ulang.
- Tab yang menunggu perpanjangan tab lain kini memasang token hasilnya.
  Sebelumnya permintaannya diulang dengan token lama.

### Catatan dari revisi laman profil dan menu popup profil

- Cacat lama yang dibetulkan: popup profil dan pemilih ruang di kepala
  sidebar selebar 224 px, bukan selebar pemicunya (240 sampai 367 px),
  karena kelas `w-[--radix-dropdown-menu-trigger-width]` bergaya
  Tailwind v3; kini `w-(--radix-dropdown-menu-trigger-width)`. Teks kedua
  pemicu berubah hampir hitam di atas navy saat disorot atau terbuka
  (`hover:text-slate-900` di atas `bg-sidebar-accent`); kini tetap gading
  di atas `gading/14`.
- Saat menerapkan: varian `data-horizontal:flex-col` milik `Tabs` dan
  `data-active:` milik `TabsTrigger` tidak berlaku di proyek ini, sehingga
  daftar tab dan isinya bersisian dan tab aktif tidak berbeda. Laman profil
  menulis `flex-col` dan `data-[state=active]:` sendiri, seperti laman
  pajak.

### Catatan dari modul Profil, login, dan sidebar

Modul terakhir migrasi halaman lama selesai pada 2 Oktober 2026 dalam
empat commit, dengan suite e2e penuh dijalankan sekali di akhir modul
(keputusan PF6a): 393 lolos dan 17 skipped.

| Commit | Isi |
|---|---|
| `0ed0e9a` | Spec pembanding halaman profil terhadap kode lama |
| `091be4e` | Halaman profil ke `features/pengguna`: form berskema, PIN 6 digit, dan login ulang setelah PIN berubah |
| `1c13ee6` | Login akun dan login pengguna ke `features/auth`, dengan form berskema dan respons bertipe |
| `57a7084` | Sidebar dipecah, izin dari sesi saat render, dan logout lewat `features/auth` |

- Tidak ada lagi halaman, komponen, maupun berkas `features/` yang
  mengimpor `apiClient`; ia tinggal lapisan terbawah di `lib/`
  (`referensi/arsitektur.md`). Login memakai `apiMentah`, karena `accessToken`
  berada di tingkat atas respons.
- Backend meloloskan `GET` dan `PUT /pengguna/:id` atas diri sendiri
  tanpa `read-pengguna` dan `update-pengguna`, dan seluruh field `PUT`
  opsional; keduanya berbeda dari kontrak lama dan dibuktikan dari web
  oleh pengguna uji "E2E Profil" (PF5a). Kontrak dikoreksi
  (`kontrak/endpoint.md`, `kontrak/payload.md`).
- Setelah PIN berubah backend memutus sesi. Halaman profil menitipkan
  pesan, mengakhiri sesi pengguna, dan menuju login pengguna (PF7a);
  `useAuthGuard` kini menuju `/login/pengguna` bila token akun masih
  ada, dan area login punya layout ber-Toaster sendiri.
- Sidebar dipecah menjadi `components/app-sidebar.tsx` (325 baris),
  `components/sidebar-menu.ts`, dan `components/sidebar-pengguna.tsx`.
  Nama pengguna dibaca lewat `usePenggunaSaya`, yang berbagi cache dengan
  halaman profil, dan avatar memakai inisial (PF9a).
- Login tahap kedua dinamai "pengguna", bukan "pin", di seluruh kode
  (`HalamanLoginPengguna`, `skemaLoginPengguna`), atas permintaan pemilik
  proyek.
- Temuan backend baru: butir 111 dan 112, dilaporkan 2 Oktober 2026
  (`arsip/laporan-backend.md`).
- Enam kegagalan pada run pertama submodul sidebar berasal dari server
  dev yang belum selesai mengompilasi satu rute, bukan dari kode
  (`referensi/playwright.md`, Catatan Playwright).
- Keputusan pemilik proyek: `modul/profil-login.md` (Modul Profil, login, dan
  sidebar).

## Utang terbuka

### Utang kecil dari modul Profil, login, dan sidebar

- Tidak ada untuk Ganti pengguna: butir 190 diperbaiki backend `6478d29`
  (B378) dan dibuktikan 26 November 2026 (PU3a, PW03).
