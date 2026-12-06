import { describe, expect, it } from "vitest";
import { ROLE_TEMPLATES } from "@/lib/roleTemplates";
import { bolehBukaRute, peranKasir } from "@/lib/auth/permissions";
import { bolehKelolaMesinKasir } from "@/features/sesi-kasir/izin";

/*
 * TR8a (pemilik proyek, 6 Desember 2026, PW67): template Kasir membuka dan
 * menutup kasir di aplikasi; Supervisor, Manajer, dan General Manajer membaca
 * Mesin Kasir dan Laporan Tutup Kasir; Manajer dan General Manajer juga
 * mengelola mesin kasir dan menutup kasir dari web. Hanya Kasir yang wajib
 * membuka kasir sebelum bertransaksi (kasirBuka.js backend).
 */
const izin = (id: string) => ROLE_TEMPLATES.find((t) => t.id === id)?.permissions ?? [];
const RUTE_SESI = [
  "/dashboard/outlet/keuangan/mesinKasir",
  "/dashboard/outlet/keuangan/mesinKasir/abc123",
  "/dashboard/outlet/keuangan/laporanTutupKasir",
  "/dashboard/outlet/keuangan/laporanTutupKasir/abc123",
];

describe("izin sesi kasir per template (TR8a)", () => {
  it.each([
    ["guest", false, false, false],
    ["staff", false, false, false],
    ["kasir", true, false, false],
    ["supervisor", false, true, false],
    ["manajer", false, true, true],
    ["general-manajer", false, true, true],
  ])("%s: buka-tutup %s, baca %s, kelola %s", (id, buka, baca, kelola) => {
    const p = izin(id);
    expect(p.includes("buka-tutup-kasir")).toBe(buka);
    expect(p.includes("read-sesi-kasir")).toBe(baca);
    expect(p.includes("kelola-perangkat-kasir")).toBe(kelola);
  });

  it("Mesin Kasir dan Laporan Tutup Kasir terbuka bagi Supervisor ke atas saja", () => {
    for (const id of ["guest", "staff", "kasir"]) {
      expect(RUTE_SESI.filter((r) => bolehBukaRute(r, izin(id))), id).toEqual([]);
    }
    for (const id of ["supervisor", "manajer", "general-manajer"]) {
      expect(RUTE_SESI.filter((r) => bolehBukaRute(r, izin(id))), id).toEqual(RUTE_SESI);
    }
  });

  it("kelola mesin kasir dari web hanya Manajer dan General Manajer", () => {
    expect(bolehKelolaMesinKasir(izin("supervisor"))).toBe(false);
    expect(bolehKelolaMesinKasir(izin("manajer"))).toBe(true);
    expect(bolehKelolaMesinKasir(izin("general-manajer"))).toBe(true);
  });

  it("Kasir tetap peran kasir (GR12a): laman Laporan tetap ditutup", () => {
    expect(peranKasir(izin("kasir"))).toBe(true);
    expect(bolehBukaRute("/dashboard/outlet/keuangan/ringkasanLabaRugi", izin("kasir"))).toBe(false);
  });
});
