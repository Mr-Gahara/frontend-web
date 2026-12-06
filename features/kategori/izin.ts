import { IZIN } from "@/lib/auth/permissions";

/**
 * Aksi laman Kategori menurut izin endpoint-nya (keputusan rancangan butir 14,
 * PW73): dialog Tambah memanggil POST /kategori (create-kategori), Edit
 * PUT /kategori/:id (update-kategori), dan Hapus DELETE /kategori/:id
 * (delete-kategori), kategoriRoutes.js. Pemegang read-kategori saja hanya
 * membaca.
 */
export function aksiKategori(permissions: readonly string[]) {
  return {
    tambah: permissions.includes(IZIN.buatKategori),
    ubah: permissions.includes(IZIN.ubahKategori),
    hapus: permissions.includes(IZIN.hapusKategori),
  };
}
