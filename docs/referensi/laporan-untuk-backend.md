# Laporan untuk Backend

Sifat perubahan: **Sering**: bertambah setiap ada temuan backend; butir yang diperbaiki dan dibuktikan web dipindah ke `arsip/laporan-backend.md`.

Lapis referensi: dibaca pemilik proyek saat bekerja di backend, bersama seluruh dokumentasi frontend; dikirim juga saat menyusun atau membuktikan perbaikan backend.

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

## Prioritas seluruh laporan terbuka

| Prioritas | Butir | Pemilik | Dampak |
|---|---|---|---|
| - | Tidak ada butir terbuka per 1 Desember 2026 | - | - |
