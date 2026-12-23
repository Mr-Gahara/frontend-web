import { SYARAT_ANDROID } from "./versi";

/**
 * Syarat sistem aplikasi Android di /unduh (PW103, frontend-web#43).
 *
 * Sumbernya hanya tabel yang disetujui Ridho di frontend-flutter#67 (MB41),
 * dari uji di HP sungguhan. Jangan mengisi angka dari `minSdk`, emulator, atau
 * dugaan. Sengaja bukan dari `versi.json`, agar kontraknya (AR108) tetap.
 */

/** Baris kartu, urut seperti tabel MB41. */
export const KOMPONEN_SYARAT = [
  { kunci: "versiAndroid", label: "Versi Android" },
  { kunci: "ram", label: "RAM" },
  { kunci: "prosesor", label: "Prosesor" },
  { kunci: "ruangKosong", label: "Ruang kosong" },
  { kunci: "layar", label: "Layar" },
  { kunci: "perangkatKeras", label: "Perangkat keras" },
  { kunci: "layananGoogle", label: "Google Play Services" },
  { kunci: "jaringan", label: "Jaringan" },
] as const;

/**
 * Isi setiap baris tampil apa adanya. `versiAndroid` juga menjadi baris
 * "Syarat" di info versi, jadi ditulis lengkap, misalnya "Android 8.0 atau
 * lebih baru", bukan "8.0".
 */
export type NilaiSyarat = Record<(typeof KOMPONEN_SYARAT)[number]["kunci"], string>;

export type SyaratSistem = {
  minimum: NilaiSyarat;
  rekomendasi: NilaiSyarat;
  /** Catatan di bawah kartu, misalnya dampak di HP tanpa Google Play Services. */
  catatan: readonly string[];
};

/** `null` sampai tabel MB41 disetujui: bagiannya tidak tampil sama sekali (SS2a). */
export const SYARAT_SISTEM: SyaratSistem | null = null;

/**
 * Baris "Syarat" di info versi: versi Android Minimum dari MB41 begitu ada,
 * sebelum itu batas pemasangan (`SYARAT_ANDROID`, UA2a).
 */
export function teksSyaratAndroid(syarat: SyaratSistem | null): string {
  return syarat ? syarat.minimum.versiAndroid : SYARAT_ANDROID;
}
