import { IZIN, bolehBukaHalaman } from "@/lib/auth/permissions";

export const URL_BUAT_BAHAN_OUTLET = "/dashboard/outlet/inventaris/bahanBaku/buatBahanBaku";
export const URL_UBAH_BAHAN_OUTLET = "/dashboard/outlet/inventaris/bahanBaku/[id]/edit";

/**
 * Aksi daftar bahan baku outlet menurut izin endpoint-nya (keputusan
 * rancangan butir 14, PW60): Tambah dan Edit mengikuti gerbang rute
 * tujuannya (create-bahan dan update-bahan beserta syarat rutenya), Hapus
 * mengikuti delete-bahan. Sebelumnya ketiganya tampil bagi setiap pembuka
 * halaman dan ditolak 403.
 */
export function aksiBahanBaku(permissions: string[]): { tambah: boolean; ubah: boolean; hapus: boolean } {
  return {
    tambah: bolehBukaHalaman(URL_BUAT_BAHAN_OUTLET, permissions),
    ubah: bolehBukaHalaman(URL_UBAH_BAHAN_OUTLET, permissions),
    hapus: permissions.includes(IZIN.hapusBahan),
  };
}
