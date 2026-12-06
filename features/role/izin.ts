import { IZIN, bolehBukaHalaman } from "@/lib/auth/permissions";

/**
 * Aksi laman Posisi & Akses menurut izin endpoint-nya (keputusan rancangan
 * butir 14, PW73). Tambah Posisi dan Edit membuka laman form, sehingga
 * mengikuti gerbang laman itu (POST /role create-role dan PUT /role/:id
 * update-role); Hapus memanggil DELETE /role/:id (delete-role, roleRoute.js).
 * Pemegang read-role saja (Manajer) hanya membaca. Perbandingan level role
 * tetap menonaktifkan aksi atas role setara atau lebih tinggi.
 */
export function aksiRole(permissions: readonly string[]) {
  const dimiliki = [...permissions];
  return {
    tambah: bolehBukaHalaman("/dashboard/outlet/pengaturan/roles/buatRole", dimiliki),
    ubah: bolehBukaHalaman("/dashboard/outlet/pengaturan/roles/[id]/edit", dimiliki),
    hapus: dimiliki.includes(IZIN.hapusRole),
  };
}
