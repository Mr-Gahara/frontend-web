import { describe, expect, it } from "vitest";
import { ROLE_TEMPLATES } from "@/lib/roleTemplates";
import { IZIN_HALAMAN, bolehBukaHalaman, bolehBukaRute, hanyaBacaKeuangan } from "@/lib/auth/permissions";

/**
 * GR11a (pemilik proyek, 6 Desember 2026): peran baca keuangan, seperti
 * template Guest, hanya membuka Penjualan, Ringkasan Laba/Rugi, dan Profil.
 * Pengaturan Outlet, master reservasi, Akun Kas & Bank, Mutasi Kas, Arus
 * Kas, dan Pembayaran per Metode ditolak baginya walau izin bacanya
 * dipegang, dan menunya tidak tampil; peran lain tidak berubah.
 */
const izin = (id: string) => [...ROLE_TEMPLATES.find((t) => t.id === id)!.permissions];
const DITUTUP = [
  "/dashboard/outlet/pengaturan",
  "/dashboard/outlet/pengaturan/metodePembayaran",
  "/dashboard/outlet/pengaturan/toko",
  "/dashboard/outlet/reservasi/aset",
  "/dashboard/outlet/reservasi/tarif",
  "/dashboard/outlet/reservasi/tipeAset",
  "/dashboard/outlet/keuangan/akunkas",
  "/dashboard/outlet/keuangan/akunkas/pindahDana",
  "/dashboard/outlet/keuangan/mutasiArusKas",
  "/dashboard/outlet/keuangan/arusKas",
  "/dashboard/outlet/keuangan/pembayaranMetode",
];

describe("peran baca keuangan (GR11a)", () => {
  it("template Guest termasuk, template lain tidak", () => {
    expect(hanyaBacaKeuangan(izin("guest"))).toBe(true);
    for (const id of ["staff", "kasir", "supervisor", "manajer", "general-manajer"]) {
      expect(hanyaBacaKeuangan(izin(id)), id).toBe(false);
    }
    expect(hanyaBacaKeuangan([]), "tanpa izin bukan peran baca keuangan").toBe(false);
    expect(hanyaBacaKeuangan(["read-akunkas"]), "tanpa read-laporan bukan peran baca keuangan").toBe(false);
    expect(hanyaBacaKeuangan(["read-laporan", "read-sesi-kasir"]), "izin lain di luar template Guest").toBe(false);
  });

  it.each(DITUTUP)("Guest ditolak di %s, rute dan menu", (rute) => {
    expect(bolehBukaRute(rute, izin("guest"))).toBe(false);
    expect(bolehBukaHalaman(rute, izin("guest"))).toBe(false);
  });

  it.each(DITUTUP)("peran lain yang memegang izinnya tetap membuka %s", (rute) => {
    expect(bolehBukaRute(rute, izin("general-manajer"))).toBe(true);
  });

  it("Pengaturan Outlet dan Profil Toko tetap terbuka bagi Staff", () => {
    for (const rute of ["/dashboard/outlet/pengaturan", "/dashboard/outlet/pengaturan/toko"]) {
      expect(bolehBukaRute(rute, izin("staff")), rute).toBe(true);
    }
  });

  it("Guest hanya membuka Profil, Penjualan beserta detailnya, dan Ringkasan Laba/Rugi", () => {
    const terbuka = Object.keys(IZIN_HALAMAN).filter((r) => bolehBukaRute(r.replace("[id]", "abc123"), izin("guest")));
    expect(terbuka.sort()).toEqual(
      [
        "/dashboard",
        "/dashboard/profil",
        "/dashboard/outlet/penjualan",
        "/dashboard/outlet/penjualan/[id]",
        "/dashboard/outlet/keuangan/ringkasanLabaRugi",
      ].sort(),
    );
  });
});
