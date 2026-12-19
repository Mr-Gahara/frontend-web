/**
 * Panduan memasang APK di luar Google Play (PW95, butir 4 frontend-web#26).
 *
 * Teks saja sampai screenshot MB19 (frontend-flutter#31) tersedia (Nizar,
 * 10 Desember 2026, UA3a). Setiap langkah punya `gambar` opsional; bila
 * null, halaman tidak memasang bingkai gambar, sehingga menambah gambar
 * kelak cukup mengisi field ini.
 */

export type GambarPanduan = { src: string; alt: string };

export type LangkahPanduan = {
  judul: string;
  isi: readonly string[];
  gambar: GambarPanduan | null;
};

export const LANGKAH_PANDUAN: readonly LangkahPanduan[] = [
  {
    judul: "Izinkan Chrome memasang aplikasi",
    isi: [
      "Buka berkas APK yang sudah diunduh, dari notifikasi unduhan atau folder Download.",
      "Bila Android menolak memasang aplikasi dari sumber ini, ketuk Setelan, aktifkan Izinkan dari sumber ini, lalu kembali dan ketuk Instal.",
    ],
    gambar: null,
  },
  {
    judul: "Peringatan Play Protect",
    isi: [
      "Google Play Protect dapat memperingatkan bahwa aplikasi ini tidak dikenal, karena Tachyon POS belum tersedia di Google Play.",
      "Ketuk Detail selengkapnya, lalu Tetap instal.",
    ],
    gambar: null,
  },
  {
    judul: "Peringatan bawaan Xiaomi, OPPO, dan vivo",
    isi: [
      "Ponsel Xiaomi, OPPO, dan vivo dapat menampilkan pemeriksaan keamanan sendiri sebelum memasang.",
      "Tunggu pemeriksaan selesai, lalu pilih pilihan untuk tetap memasang atau melanjutkan pemasangan.",
    ],
    gambar: null,
  },
  {
    judul: "Samsung: matikan Auto Blocker bila pemasangan diblokir",
    isi: [
      "Buka Setelan, Keamanan dan privasi, lalu Auto Blocker, dan matikan sementara.",
      "Pasang aplikasinya, lalu nyalakan kembali Auto Blocker.",
    ],
    gambar: null,
  },
];
