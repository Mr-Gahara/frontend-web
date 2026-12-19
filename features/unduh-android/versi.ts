/**
 * Info versi aplikasi Android dari `versi.json` (PW95, frontend-web#26).
 *
 * Berkasnya disajikan Caddy dari folder volume VPS di
 * `/berkas/android/versi.json` (backend-js AR108), bukan oleh Next, sehingga
 * dibaca di browser dari asal yang sama. Formatnya kontrak bersama aplikasi
 * mobile (MB18):
 *
 * ```json
 * { "versionCode": 1, "versionName": "1.0.0", "url": "…/unduh",
 *   "apk": "…/berkas/android/tachyon-pos-1.0.0.apk", "ukuran": 0,
 *   "sha256": "…", "minVersionCode": 1, "tanggal": "2027-01-xx",
 *   "catatan": "Rilis pertama." }
 * ```
 *
 * Aturan tampil (Nizar, 10 Desember 2026, UA2a): `versionName` dan `apk`
 * wajib sah, selain itu seluruh info versi diganti pesan galat. Tanggal,
 * ukuran, SHA-256, dan catatan tampil bila sah, dan disembunyikan bila
 * kosong, 0, atau tidak sah.
 */

export const PATH_VERSI_ANDROID = "/berkas/android/versi.json";

/**
 * Syarat minimal Android (minSdk 24). Dari apkanalyzer pada APK hasil
 * build repo mobile (frontend-flutter PR #56); Android 6.0 menolak
 * memasangnya (`INSTALL_FAILED_OLDER_SDK`). Diperiksa ulang pada APK
 * rilis MB17 (UA2a).
 */
export const SYARAT_ANDROID = "Android 7.0 atau lebih baru";

export type VersiAndroid = {
  versi: string;
  apk: string;
  /** "5 Januari 2027", atau null bila tanggal tidak sah. */
  tanggal: string | null;
  /** "48,3 MB", atau null bila ukuran kosong atau 0. */
  ukuran: string | null;
  sha256: string | null;
  catatan: string | null;
};

const POLA_TANGGAL = /^(\d{4})-(\d{2})-(\d{2})$/;
const POLA_SHA256 = /^[0-9a-f]{64}$/i;

function teksTidakKosong(nilai: unknown): string | null {
  if (typeof nilai !== "string") return null;
  const t = nilai.trim();
  return t ? t : null;
}

/** Alamat APK yang boleh dipasang di tautan: http atau https saja. */
export function alamatApk(nilai: unknown, asal: string): string | null {
  const t = teksTidakKosong(nilai);
  if (!t) return null;
  try {
    const url = new URL(t, asal);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}

/**
 * Tanggal `YYYY-MM-DD` dibaca sebagai tanggal kalender, bukan 00.00 UTC
 * (`kontrak/temuan.md` butir 154), lalu ditulis panjang berbahasa Indonesia.
 */
export function teksTanggalRilis(nilai: unknown): string | null {
  const t = teksTidakKosong(nilai);
  const cocok = t ? POLA_TANGGAL.exec(t) : null;
  if (!cocok) return null;
  const [tahun, bulan, hari] = [Number(cocok[1]), Number(cocok[2]), Number(cocok[3])];
  const tanggal = new Date(tahun, bulan - 1, hari);
  if (tanggal.getFullYear() !== tahun || tanggal.getMonth() !== bulan - 1 || tanggal.getDate() !== hari) return null;
  return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric" }).format(tanggal);
}

/** Ukuran dalam byte menjadi MB berpecahan satu; kosong, 0, atau negatif menjadi null. */
export function teksUkuran(nilai: unknown): string | null {
  if (typeof nilai !== "number" || !Number.isFinite(nilai) || nilai <= 0) return null;
  const mb = nilai / (1024 * 1024);
  return `${new Intl.NumberFormat("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(mb)} MB`;
}

export function teksSha256(nilai: unknown): string | null {
  const t = teksTidakKosong(nilai);
  return t && POLA_SHA256.test(t) ? t.toLowerCase() : null;
}

/** Isi `versi.json` menjadi data tampil, atau null bila `versionName` atau `apk` tidak sah. */
export function bacaVersiAndroid(json: unknown, asal: string): VersiAndroid | null {
  if (typeof json !== "object" || json === null || Array.isArray(json)) return null;
  const d = json as Record<string, unknown>;
  const versi = teksTidakKosong(d.versionName);
  const apk = alamatApk(d.apk, asal);
  if (!versi || !apk) return null;
  return {
    versi,
    apk,
    tanggal: teksTanggalRilis(d.tanggal),
    ukuran: teksUkuran(d.ukuran),
    sha256: teksSha256(d.sha256),
    catatan: teksTidakKosong(d.catatan),
  };
}
