import { IZIN, bolehBukaHalaman } from "@/lib/auth/permissions";

/**
 * Menentukan apakah daftar produk boleh dibaca.
 *
 * GET /produk menerima salah satu dari read-produk atau akses-pos
 * (produkRoutes.js). Gate halaman produk di IZIN_HALAMAN hanya memakai
 * read-produk; fungsi ini dipakai saat halaman lain membutuhkan daftar
 * produk, sehingga pengguna dengan akses-pos saja tetap dapat membacanya.
 */
export function bolehBacaProduk(dimiliki: string[]): boolean {
  return dimiliki.includes(IZIN.produk) || dimiliki.includes(IZIN.aksesPos);
}

/**
 * Aksi daftar produk menurut izin endpoint-nya (keputusan rancangan butir 14,
 * PW73). Tambah dan Edit membuka laman form, sehingga mengikuti gerbang laman
 * itu (POST /produk create-produk dan PUT /produk/:id update-produk, ditambah
 * izin baca isian form); Hapus memanggil DELETE /produk/:id (delete-produk,
 * produkRoutes.js). Pemegang read-produk saja (Staff, Kasir, Supervisor)
 * hanya membaca.
 */
export function aksiProduk(permissions: readonly string[]) {
  const dimiliki = [...permissions];
  return {
    tambah: bolehBukaHalaman("/dashboard/outlet/inventaris/produk/buatProduk", dimiliki),
    ubah: bolehBukaHalaman("/dashboard/outlet/inventaris/produk/[id]/edit", dimiliki),
    hapus: dimiliki.includes(IZIN.hapusProduk),
  };
}
