import { describe, expect, it } from "vitest";
import { ROLE_TEMPLATES } from "@/lib/roleTemplates";
import { bolehBukaHalaman, bolehBukaRute } from "@/lib/auth/permissions";
import { halamanOutletPertama } from "@/components/sidebar-menu";
import { aksiBahanBaku } from "@/features/bahan-baku/izin";
import { peringatanLokasiKerjaStok } from "@/features/pengguna/lokasi-kerja";

/**
 * PW60 (pemilik proyek, 5 Desember 2026): template sesuai peran, Kasir dan
 * Staff mengelola stok outlet tanpa read-location (backend B397), Guest
 * tidak lagi terpental ke Profil, dan Promo & Diskon hanya bagi pengelola
 * diskon.
 */
const izin = (id: string) => [...ROLE_TEMPLATES.find((t) => t.id === id)!.permissions];
const KELOLA_STOK = [
  "read-inventory-outlet",
  "read-jurnal-stok",
  "read-stock-adjustment-outlet",
  "read-stock-opname",
  "create-stock-opname",
  "submit-stock-opname",
  "opname-inventory",
  "update-inventory-minimum",
];
const RUTE_STOK_OUTLET = [
  "/dashboard/outlet/inventaris/stok",
  "/dashboard/outlet/inventaris/bahanBaku",
  "/dashboard/outlet/inventaris/stockOpname",
  "/dashboard/outlet/inventaris/stockOpname/buatStockOpname",
  "/dashboard/outlet/inventaris/stockAdjustment",
  "/dashboard/outlet/inventaris/jurnalStok",
];

describe("template Kasir dan Staff: kelola stok outlet", () => {
  it.each(["kasir", "staff"])("%s memegang izin kelola stok outlet tanpa read-location dan tanpa data induk bahan", (id) => {
    const p = izin(id);
    for (const nama of KELOLA_STOK) expect(p, nama).toContain(nama);
    expect(p).toContain("read-bahan");
    expect(p).toContain("read-dashboard-outlet");
    for (const nama of ["read-location", "create-bahan", "update-bahan", "delete-bahan", "review-stock-opname", "akses-lintas-outlet"]) {
      expect(p, nama).not.toContain(nama);
    }
  });

  it.each(["kasir", "staff"])("%s membuka keenam rute stok outlet", (id) => {
    for (const rute of RUTE_STOK_OUTLET) expect(bolehBukaHalaman(rute, izin(id)), rute).toBe(true);
  });

  it.each(["kasir", "staff"])("%s tidak membuka rute gudang maupun buat dan ubah bahan", (id) => {
    for (const rute of [
      "/dashboard/gudang/inventaris",
      "/dashboard/outlet/inventaris/bahanBaku/buatBahanBaku",
      "/dashboard/outlet/inventaris/bahanBaku/[id]/edit",
    ]) {
      expect(bolehBukaHalaman(rute, izin(id)), rute).toBe(false);
    }
  });

  it("deskripsi Kasir dan Staff menyebut lokasi kerja Outlet", () => {
    for (const id of ["kasir", "staff"]) {
      expect(ROLE_TEMPLATES.find((t) => t.id === id)!.deskripsi).toContain("lokasi kerja Outlet");
    }
  });

  it("Guest tidak berubah: hanya izin baca keuangan", () => {
    expect(izin("guest").sort()).toEqual(
      ["read-akun", "read-tenant", "read-akunkas", "read-pembayaran", "read-penjualan", "read-laporan"].sort(),
    );
  });
});

describe("Guest tanpa read-dashboard-outlet", () => {
  // Sejak GR11a (6 Desember 2026) Akun Kas dan Mutasi Kas juga ditutup bagi
  // Guest; rinciannya di guest-baca-keuangan.test.ts.
  it("laman Dashboard outlet ditutup, Penjualan dan Ringkasan Laba/Rugi tetap terbuka", () => {
    const p = izin("guest");
    expect(bolehBukaRute("/dashboard/outlet", p)).toBe(false);
    for (const rute of ["/dashboard/outlet/penjualan", "/dashboard/outlet/keuangan/ringkasanLabaRugi"]) {
      expect(bolehBukaRute(rute, p), rute).toBe(true);
    }
  });

  it("/dashboard mengarah ke laman outlet pertama yang boleh dibuka: Penjualan", () => {
    expect(halamanOutletPertama("pro", izin("guest"))).toBe("/dashboard/outlet/penjualan");
  });

  it("pemegang izin dashboard tetap mendapat Dashboard lebih dulu", () => {
    expect(halamanOutletPertama("pro", izin("kasir"))).toBe("/dashboard/outlet");
  });

  it("tanpa izin apa pun: Pengaturan Outlet, laman indeks yang terbuka bagi semua", () => {
    expect(halamanOutletPertama("pro", ["read-akun"])).toBe("/dashboard/outlet/pengaturan");
  });
});

// Sejak PW105 (backend 09f83db, P93, keputusan Nizar di frontend-web#48)
// gerbangnya read-diskon, bukan lagi izin kelola: daftar lengkap termasuk
// Non-Aktif hanya terbaca dengan read-diskon.
describe("Promo & Diskon hanya bagi pemegang read-diskon", () => {
  it.each(["guest", "staff", "kasir", "supervisor"])("%s tidak membukanya", (id) => {
    expect(bolehBukaHalaman("/dashboard/outlet/diskon", izin(id))).toBe(false);
  });

  it("read-diskon membukanya, izin kelola tanpa read-diskon tidak", () => {
    expect(bolehBukaHalaman("/dashboard/outlet/diskon", ["read-diskon"])).toBe(true);
    expect(bolehBukaHalaman("/dashboard/outlet/diskon", ["create-diskon"])).toBe(false);
    expect(bolehBukaHalaman("/dashboard/outlet/diskon", ["update-diskon"])).toBe(false);
    expect(bolehBukaHalaman("/dashboard/outlet/diskon", izin("manajer"))).toBe(true);
    expect(bolehBukaHalaman("/dashboard/outlet/diskon", izin("general-manajer"))).toBe(true);
  });
});

describe("aksiBahanBaku", () => {
  it("Kasir tidak melihat Tambah, Edit, maupun Hapus", () => {
    expect(aksiBahanBaku(izin("kasir"))).toEqual({ tambah: false, ubah: false, hapus: false });
  });

  it("Manajer melihat ketiganya", () => {
    expect(aksiBahanBaku(izin("manajer"))).toEqual({ tambah: true, ubah: true, hapus: true });
  });

  it("Supervisor (read-bahan tanpa izin tulis bahan) tidak melihatnya", () => {
    expect(aksiBahanBaku(izin("supervisor"))).toEqual({ tambah: false, ubah: false, hapus: false });
  });
});

describe("peringatanLokasiKerjaStok", () => {
  const peran = (nama: string[]) => ({ permissions: nama.map((n, i) => ({ id: `p${i}`, nama: n })) as unknown as string[] });

  it("muncul untuk peran kelola stok tanpa lintas outlet dan tanpa lokasi kerja", () => {
    expect(peringatanLokasiKerjaStok(peran(izin("kasir")), null)).toBe(true);
    expect(peringatanLokasiKerjaStok(peran(["opname-inventory"]), null)).toBe(true);
    expect(peringatanLokasiKerjaStok(peran(["update-inventory-minimum"]), null)).toBe(true);
    expect(peringatanLokasiKerjaStok({ permissions: ["create-stock-opname"] }, null)).toBe(true);
  });

  it("tidak muncul bila lokasi kerja terisi, peran lintas outlet, atau peran tanpa izin tulis stok", () => {
    expect(peringatanLokasiKerjaStok(peran(izin("kasir")), "outlet-1")).toBe(false);
    expect(peringatanLokasiKerjaStok(peran(izin("general-manajer")), null)).toBe(false);
    expect(peringatanLokasiKerjaStok(peran(izin("guest")), null)).toBe(false);
    expect(peringatanLokasiKerjaStok(undefined, null)).toBe(false);
  });
});
