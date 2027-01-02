import { IZIN } from "@/lib/auth/permissions";

/**
 * Izin tulis metode pembayaran, sesuai route backend 465b438 (keputusan
 * rancangan butir 14). Aktifkan dan nonaktifkan memakai izin ubah, karena
 * keduanya lewat PUT. Laman daftarnya menuntut salah satu izin pemakai atau
 * pengelola (GR6b, BACA_METODE_PEMBAYARAN di lib/auth/permissions.ts).
 */
export const IZIN_METODE_PEMBAYARAN = {
  buat: IZIN.buatMetodePembayaran,
  ubah: IZIN.ubahMetodePembayaran,
} as const;

export function aksiMetodePembayaran(permissions: readonly string[]) {
  return {
    buat: permissions.includes(IZIN_METODE_PEMBAYARAN.buat),
    ubah: permissions.includes(IZIN_METODE_PEMBAYARAN.ubah),
  };
}