import { IZIN } from "@/lib/auth/permissions";

/**
 * Izin aksi halaman pelanggan, mengikuti checkPermission di
 * routes/pelangganRoute.js backend (keputusan rancangan butir 9 dan 14).
 * GET /pelanggan dan GET /pelanggan/:id menuntut read-pelanggan (backend
 * ec32023; komentar lama menyebutnya tanpa izin).
 */
export const IZIN_PELANGGAN = {
  buat: IZIN.buatPelanggan,
  ubah: IZIN.ubahPelanggan,
  hapus: IZIN.hapusPelanggan,
} as const;

/** Hapus per baris: pelanggan bawaan tidak dapat dihapus (B218). */
export const bolehHapusPelanggan = (bolehHapus: boolean, pelanggan: { isBawaan: boolean }): boolean =>
  bolehHapus && !pelanggan.isBawaan;

export function aksiPelanggan(permissions: string[]) {
  return {
    buat: permissions.includes(IZIN_PELANGGAN.buat),
    ubah: permissions.includes(IZIN_PELANGGAN.ubah),
    hapus: permissions.includes(IZIN_PELANGGAN.hapus),
  };
}