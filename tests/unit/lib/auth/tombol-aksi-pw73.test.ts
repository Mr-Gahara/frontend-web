import { describe, expect, it } from "vitest";
import { ROLE_TEMPLATES } from "@/lib/roleTemplates";
import { aksiProduk } from "@/features/produk/izin";
import { aksiKategori } from "@/features/kategori/izin";
import { aksiRole } from "@/features/role/izin";
import { bolehBuatReservasi } from "@/features/sesi-booking/izin";

/**
 * Tombol aksi yang tampil tanpa izin endpoint-nya, ditemukan pemindai tombol
 * aksi per peran (PW73, keputusan rancangan butir 14): Produk dan Kategori bagi
 * Staff, Kasir, dan Supervisor (read saja), Posisi & Akses bagi Manajer
 * (read-role saja), dan Buat Reservasi Baru di master reservasi bagi Staff dan
 * Supervisor (tanpa create-booking).
 */
const izin = (id: string) => [...ROLE_TEMPLATES.find((t) => t.id === id)!.permissions];
const TIDAK_ADA = { tambah: false, ubah: false, hapus: false };
const SEMUA = { tambah: true, ubah: true, hapus: true };

describe("aksi Produk dan Kategori menurut izin endpoint", () => {
  it.each(["guest", "staff", "kasir", "supervisor"])("%s hanya membaca", (id) => {
    expect(aksiProduk(izin(id))).toEqual(TIDAK_ADA);
    expect(aksiKategori(izin(id))).toEqual(TIDAK_ADA);
  });

  it.each(["manajer", "general-manajer"])("%s mengelola penuh", (id) => {
    expect(aksiProduk(izin(id))).toEqual(SEMUA);
    expect(aksiKategori(izin(id))).toEqual(SEMUA);
  });

  it("setiap aksi berdiri sendiri: hapus tanpa ubah, ubah tanpa tambah", () => {
    expect(aksiProduk(["read-produk", "delete-produk"])).toEqual({ tambah: false, ubah: false, hapus: true });
    expect(aksiProduk(["read-produk", "read-kategori", "update-produk"])).toEqual({ tambah: false, ubah: true, hapus: false });
    expect(aksiKategori(["read-kategori", "update-kategori"])).toEqual({ tambah: false, ubah: true, hapus: false });
  });

  it("Tambah dan Edit Produk mengikuti gerbang laman form, termasuk read-kategori untuk pilihan kategori", () => {
    expect(aksiProduk(["read-produk", "create-produk", "update-produk"])).toEqual({ tambah: false, ubah: false, hapus: false });
  });
});

describe("aksi Posisi & Akses menurut izin endpoint", () => {
  it("Manajer (read-role saja) hanya membaca", () => {
    expect(aksiRole(izin("manajer"))).toEqual(TIDAK_ADA);
  });

  it("General Manajer mengelola penuh", () => {
    expect(aksiRole(izin("general-manajer"))).toEqual(SEMUA);
  });

  it("hapus mengikuti delete-role sendiri", () => {
    expect(aksiRole(["read-role", "delete-role"])).toEqual({ tambah: false, ubah: false, hapus: true });
  });
});

describe("Buat Reservasi Baru di kepala modul reservasi", () => {
  it.each([
    ["staff", false],
    ["supervisor", false],
    ["kasir", true],
    ["manajer", true],
    ["general-manajer", true],
  ] as const)("%s: %s", (id, boleh) => {
    expect(bolehBuatReservasi(izin(id))).toBe(boleh);
  });

  it("create-booking tanpa read-pelanggan tidak membuka laman buat reservasi", () => {
    expect(bolehBuatReservasi(["read-booking", "create-booking"])).toBe(false);
  });
});
