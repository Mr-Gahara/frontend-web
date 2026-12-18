import { IZIN } from "@/lib/auth/permissions";

/**
 * Izin yang diterima GET /diskon dan /diskon/:id (routes/diskonRoute.js
 * backend 09f83db, P93, butir 200). read-diskon membaca seluruh diskon;
 * ketiga izin kasir hanya menerima diskon Aktif.
 */
export const IZIN_BACA_DISKON = [IZIN.diskon, IZIN.aksesPos, IZIN.buatPenjualan, IZIN.buatBooking] as const;

/** Pengguna boleh memanggil GET /diskon (sekurang-kurangnya diskon Aktif). */
export function bolehBacaDiskon(permissions: readonly string[]): boolean {
  return IZIN_BACA_DISKON.some((n) => permissions.includes(n));
}

/**
 * Izin aksi halaman diskon, mengikuti checkPermission di
 * routes/diskonRoute.js backend (keputusan rancangan butir 9 dan 14).
 * Tidak ada DELETE: diskon dihentikan lewat PUT status, sehingga aktifkan
 * dan nonaktifkan mengikuti izin ubah.
 */
export const IZIN_DISKON = {
  buat: IZIN.buatDiskon,
  ubah: IZIN.ubahDiskon,
} as const;

export function aksiDiskon(permissions: string[]) {
  return {
    buat: permissions.includes(IZIN_DISKON.buat),
    ubah: permissions.includes(IZIN_DISKON.ubah),
  };
}