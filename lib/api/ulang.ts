import { isApiError } from "./error";

/**
 * Aturan pengulangan kueri React Query (PW37, uji produksi 30 November
 * 2026 butir 4). Galat 4xx dari backend (400, 401, 403, 404, 409, 429, dan
 * seterusnya) tidak diulang, karena permintaan yang sama akan ditolak
 * dengan alasan yang sama; sebelumnya halaman yang dijawab 403 memanggil
 * API dua kali. Galat jaringan (fetch melempar sebelum ada respons) dan 5xx
 * tetap diulang sampai `batas` kali, karena dapat pulih sendiri.
 */
export function bolehUlangKueri(percobaan: number, galat: unknown, batas: number): boolean {
  if (isApiError(galat) && galat.status >= 400 && galat.status < 500) return false;
  return percobaan < batas;
}

/** Opsi `retry` untuk useQuery dengan batas tertentu. */
export const ulangKecuali4xx =
  (batas: number) =>
  (percobaan: number, galat: unknown): boolean =>
    bolehUlangKueri(percobaan, galat, batas);
