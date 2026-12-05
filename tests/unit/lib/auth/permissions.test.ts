import { describe, expect, it } from "vitest";
import { IZIN, IZIN_HALAMAN, bolehBukaGrup, bolehBukaHalaman } from "@/lib/auth/permissions";

/** Owner memegang seluruh permission yang terdaftar di seed backend. */
const IZIN_OWNER = Object.values(IZIN);

describe("bolehBukaHalaman", () => {
  it("mengizinkan halaman tanpa kebutuhan izin", () => {
    expect(bolehBukaHalaman("/dashboard/profil", [])).toBe(true);
  });

  it("mengizinkan href yang tidak terdaftar di peta", () => {
    // bolehBukaHalaman hanya mencocokkan persis (sidebar dan kartu); rute
    // berparameter dinilai bolehBukaRute.
    expect(bolehBukaHalaman("/dashboard/outlet/penjualan/123", [])).toBe(true);
  });

  it("menolak bila izin tunggal tidak dimiliki", () => {
    expect(bolehBukaHalaman("/dashboard/outlet/inventaris/produk", [])).toBe(false);
    expect(bolehBukaHalaman("/dashboard/outlet/inventaris/produk", [IZIN.produk])).toBe(true);
  });

  it("mensyaratkan seluruh izin untuk halaman dengan kebutuhan ganda", () => {
    // Halaman pengguna memanggil /pengguna dan /role saat dimuat.
    const href = "/dashboard/outlet/pengguna";
    expect(bolehBukaHalaman(href, [IZIN.pengguna])).toBe(false);
    expect(bolehBukaHalaman(href, [IZIN.pengguna, IZIN.role])).toBe(true);
  });

  it("memakai izin transfer stok untuk menu pengiriman stok", () => {
    // Endpoint halaman ini adalah /transferstok, bukan pengiriman stok.
    const href = "/dashboard/gudang/pengirimanStok";
    expect(bolehBukaHalaman(href, ["read-pengiriman-stok"])).toBe(false);
    expect(bolehBukaHalaman(href, [IZIN.transferStok])).toBe(true);
  });

  it("mengizinkan seluruh halaman terpetakan bagi pemilik semua izin", () => {
    for (const href of Object.keys(IZIN_HALAMAN)) {
      expect(bolehBukaHalaman(href, IZIN_OWNER), href).toBe(true);
    }
  });
});

describe("IZIN", () => {
  it("setiap nama izin hanya terdaftar sekali", () => {
    const nama = Object.values(IZIN);
    expect(new Set(nama).size).toBe(nama.length);
  });
});

describe("bolehBukaGrup", () => {
  const anakInventaris = [
    "/dashboard/outlet/inventaris/produk",
    "/dashboard/outlet/inventaris/kategori",
    "/dashboard/outlet/inventaris/bahanBaku",
  ];

  it("menampilkan grup bila berhak atas setidaknya satu anak", () => {
    expect(bolehBukaGrup(anakInventaris, [IZIN.produk])).toBe(true);
  });

  it("menyembunyikan grup bila tidak berhak atas satu pun anak", () => {
    expect(bolehBukaGrup(anakInventaris, [IZIN.penjualan])).toBe(false);
  });

  it("membuka grup lewat bahan baku dengan read-inventory-outlet saja, tanpa read-location (PW60)", () => {
    expect(bolehBukaGrup(anakInventaris, [])).toBe(false);
    expect(bolehBukaGrup(anakInventaris, [IZIN.inventoryOutlet])).toBe(true);
  });
});

describe("gate stok dengan izin alternatif", () => {
  it("membuka stok outlet dan bahan baku dengan read-inventory-outlet tanpa read-inventory", () => {
    const dimiliki = [IZIN.location, IZIN.inventoryOutlet];
    expect(bolehBukaHalaman("/dashboard/outlet/inventaris/stok", dimiliki)).toBe(true);
    expect(bolehBukaHalaman("/dashboard/outlet/inventaris/bahanBaku", dimiliki)).toBe(true);
    expect(bolehBukaHalaman("/dashboard/gudang/inventaris", [...dimiliki, IZIN.bahan])).toBe(false);
  });

  it("membuka inventaris gudang dengan read-inventory-gudang tanpa read-inventory", () => {
    const dimiliki = [IZIN.location, IZIN.inventoryGudang, IZIN.bahan];
    expect(bolehBukaHalaman("/dashboard/gudang/inventaris", dimiliki)).toBe(true);
    expect(bolehBukaHalaman("/dashboard/outlet/inventaris/stok", dimiliki)).toBe(false);
  });

  it("tetap mensyaratkan izin di luar kelompok alternatif", () => {
    // Rute stok outlet tidak lagi menuntut read-location (PW60); pembelian
    // stok outlet masih menuntutnya di luar kelompok alternatif.
    expect(bolehBukaHalaman("/dashboard/outlet/inventaris/pembelianStok", [IZIN.pembelianStokOutlet])).toBe(false);
    expect(bolehBukaHalaman("/dashboard/outlet/inventaris/pembelianStok", [IZIN.pembelianStokOutlet, IZIN.location])).toBe(true);
  });
});
