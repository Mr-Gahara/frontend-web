import type { StatusSyarat } from "./api";

/**
 * - bebas: tidak ada yang ditampilkan.
 * - tunggu: status belum dimuat; isi dashboard tetap tampil, tetapi layar lain
 *   yang terbuka sendiri (tur, lonceng) menunggu agar tidak bertumpuk.
 * - ingatkan: dialog saat masuk (SY2a).
 * - tahan: isi dashboard diganti kartu persetujuan (SY3a).
 */
export type KeadaanSyarat = "bebas" | "tunggu" | "ingatkan" | "tahan";

/**
 * Versi server yang berbeda dari teks di web tidak diminta maupun menahan:
 * Owner tidak dapat menyetujui teks yang tidak ditampilkan, dan server
 * menolaknya 409. Status yang gagal dimuat juga tidak menahan toko.
 */
export function keadaanSyarat(m: {
  aktif: boolean;
  versiWeb: string | null;
  status: StatusSyarat | undefined;
  gagal: boolean;
  ditunda: boolean;
}): KeadaanSyarat {
  if (!m.aktif || !m.versiWeb) return "bebas";
  if (!m.status) return m.gagal ? "bebas" : "tunggu";
  if (!m.status.perluPersetujuan || m.status.versiBerlaku !== m.versiWeb) return "bebas";
  if (m.status.lewatBatas) return "tahan";
  return m.ditunda ? "bebas" : "ingatkan";
}

/** Akun Toko tetap terbuka selama ditahan, karena di sanalah akun dihapus (SY3a). */
export const RUTE_AKUN_TOKO = "/dashboard/outlet/pengaturan/akun";
export const ruteBebasSyarat = (pathname: string) => pathname === RUTE_AKUN_TOKO;
