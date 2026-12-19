/**
 * Tombol aplikasi di halaman setup selesai (PW91, frontend-web#18; keputusan
 * Nizar 19 Desember 2026). Aplikasi belum punya deep link, sehingga di
 * Android dipakai intent URI ke paket aplikasi: aplikasi yang terpasang
 * terbuka, dan bila belum terpasang Android membuka browser_fallback_url.
 */

/** Nama paket aplikasi kasir (android/app/build.gradle frontend-flutter). */
export const PAKET_ANDROID = "com.tachyon.pos";

/** Laman unduhan aplikasi Android (PW95). */
export const PATH_UNDUH = "/unduh";

/** User agent perangkat Android, termasuk tablet. */
export function perangkatAndroid(userAgent: string): boolean {
  return /android/i.test(userAgent);
}

/**
 * Intent URI yang membuka aplikasi; cadangannya laman unduhan di origin
 * situs yang sedang dibuka, sehingga di produksi menjadi
 * https://app.tachyonpos.com/unduh dan di lokal tetap ke lingkungan itu.
 */
export function intentBukaAplikasi(origin: string): string {
  const cadangan = encodeURIComponent(new URL(PATH_UNDUH, origin).toString());
  return `intent://#Intent;package=${PAKET_ANDROID};S.browser_fallback_url=${cadangan};end`;
}
