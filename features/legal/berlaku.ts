/**
 * Tanggal berlaku Kebijakan Privasi, ditulis "YYYY-MM-DD" (LG2a). Diganti
 * hanya bila isi kebijakan berubah. Kosong sejak teks cadangan foto dan logo
 * (LG7a): tanggalnya ditetapkan Ridho saat rilis ketiga dijadwalkan
 * (frontend-web#99), dan wajib diisi sebelum image web rilis itu dibangun.
 */
export const TANGGAL_BERLAKU: string | null = null;

/** "21 Desember 2026" untuk "YYYY-MM-DD"; null bila belum diisi atau tidak sah. */
export function tanggalBerlaku(nilai: string | null = TANGGAL_BERLAKU): string | null {
  const cocok = nilai?.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!cocok) return null;
  const [, th, bl, hr] = cocok.map(Number);
  const tanggal = new Date(Date.UTC(th, bl - 1, hr));
  if (tanggal.getUTCMonth() !== bl - 1 || tanggal.getUTCDate() !== hr) return null;
  return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(tanggal);
}

/**
 * Versi Syarat Layanan yang ditampilkan web, "YYYY-MM-DD" (PW109, SY1a).
 * Nilai inilah yang dikirim sebagai bukti persetujuan, sehingga harus sama
 * persis dengan SYARAT_LAYANAN_VERSI di server. Bila null, lamannya 404 dan
 * tautan, kotak persetujuan, pengingat, serta penahan tidak tampil. Diganti
 * bersama TEKS_SYARAT_LAYANAN dalam satu PR, hanya bila isinya berubah,
 * karena versi baru meminta persetujuan ulang seluruh toko.
 */
export const VERSI_SYARAT: string | null = "2027-01-16";

/** Nomor versi yang dibaca toko di /syarat-layanan; yang dikirim ke server VERSI_SYARAT. */
export const NOMOR_VERSI_SYARAT = "1.0";
