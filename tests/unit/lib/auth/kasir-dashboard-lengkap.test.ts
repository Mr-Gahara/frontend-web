import { describe, expect, it } from "vitest";
import { ROLE_TEMPLATES } from "@/lib/roleTemplates";
import { bolehBukaHalaman, bolehBukaRute, peranKasir } from "@/lib/auth/permissions";
import { panelDashboard } from "@/features/dashboard-outlet/izin";
import { aksiMasterReservasi } from "@/features/aset/izin-master";
import { aksiMembership } from "@/features/membership/izin";

/**
 * GR12a (pemilik proyek, 6 Desember 2026): template Kasir memegang
 * read-laporan agar Dashboard outlet lengkap kecuali status staf, dengan
 * laman Laporan tetap ditutup bagi peran kasir; sesi booking dan reservasi
 * CRUD penuh; aset, tarif, dan tipe aset tanpa hapus; membership pelanggan
 * penuh dan paket membership tanpa hapus.
 */
const izin = (id: string) => [...ROLE_TEMPLATES.find((t) => t.id === id)!.permissions];
const DITUTUP = [
  "/dashboard/outlet/keuangan/ringkasanLabaRugi",
  "/dashboard/outlet/keuangan/arusKas",
  "/dashboard/outlet/keuangan/pembayaranMetode",
];

describe("Kasir: Dashboard outlet lengkap, Laporan tertutup (GR12a)", () => {
  it("panel dashboard lengkap kecuali status staf", () => {
    expect(panelDashboard(izin("kasir"))).toEqual({
      laporan: true,
      transaksi: true,
      rincianVenue: true,
      staf: false,
      izinCuti: false,
    });
  });

  it.each(DITUTUP)("Kasir ditolak di %s, rute dan menu", (rute) => {
    expect(bolehBukaRute(rute, izin("kasir"))).toBe(false);
    expect(bolehBukaHalaman(rute, izin("kasir"))).toBe(false);
  });

  it.each(DITUTUP)("Supervisor ke atas tidak terdampak di %s", (rute) => {
    for (const id of ["manajer", "general-manajer"]) expect(bolehBukaRute(rute, izin(id)), id).toBe(true);
  });

  it("hanya peran berizin dalam template Kasir dengan read-laporan atau read-booking", () => {
    expect(peranKasir(izin("kasir"))).toBe(true);
    for (const id of ["guest", "staff", "supervisor", "manajer", "general-manajer"]) {
      expect(peranKasir(izin(id)), id).toBe(false);
    }
    expect(peranKasir(["read-booking", "create-booking"]), "tanpa read-laporan").toBe(false);
    expect(peranKasir(["akses-pos", "read-laporan", "delete-aset"]), "izin di luar template Kasir").toBe(false);
    expect(peranKasir(["read-laporan", "read-dashboard-outlet"]), "pembaca laporan tanpa akses-pos").toBe(false);
  });

  it("laman kasir lain tetap terbuka", () => {
    for (const rute of ["/dashboard/outlet", "/dashboard/outlet/penjualan", "/dashboard/outlet/pelanggan"]) {
      expect(bolehBukaRute(rute, izin("kasir")), rute).toBe(true);
    }
  });
});

describe("Kasir: sesi booking, master reservasi, dan membership pelanggan (GR12a)", () => {
  it("sesi booking dan reservasi terbuka, termasuk Buat Reservasi", () => {
    for (const rute of [
      "/dashboard/outlet/reservasi",
      "/dashboard/outlet/reservasi/buatReservasi",
      "/dashboard/outlet/reservasi/aset",
      "/dashboard/outlet/reservasi/aset/buatAset",
      "/dashboard/outlet/reservasi/aset/abc123/edit",
      "/dashboard/outlet/reservasi/tarif/buatTarif",
      "/dashboard/outlet/reservasi/tarif/abc123/edit",
      "/dashboard/outlet/reservasi/tipeAset/buatTipeAset",
      "/dashboard/outlet/reservasi/tipeAset/abc123/edit",
      "/dashboard/outlet/membership",
    ]) {
      expect(bolehBukaRute(rute, izin("kasir")), rute).toBe(true);
    }
    expect(izin("kasir")).toEqual(expect.arrayContaining(["create-booking", "update-booking"]));
    expect(izin("kasir"), "delete-booking dicabut backend dari seed").not.toContain("delete-booking");
  });

  it.each(["aset", "tarif", "tipeAset"] as const)("master %s: Tambah dan Edit tanpa Hapus", (master) => {
    expect(aksiMasterReservasi(master, izin("kasir"))).toEqual({ tambah: true, ubah: true, hapus: false });
    expect(aksiMasterReservasi(master, izin("general-manajer")).tambah).toBe(true);
  });

  it("membership: anggota penuh, paket tanpa hapus; langganan toko tetap tertutup", () => {
    const aksi = aksiMembership(izin("kasir"));
    expect(aksi.hapusMember).toBe(true);
    expect(aksi.hapusPaket).toBe(false);
    expect(izin("kasir")).not.toContain("read-langganan");
    expect(bolehBukaRute("/dashboard/outlet/pengaturan/langganan", izin("kasir"))).toBe(false);
  });

  it("Supervisor, Manajer, dan General Manajer: membership pelanggan CRUD penuh", () => {
    for (const id of ["supervisor", "manajer", "general-manajer"]) {
      const aksi = aksiMembership(izin(id));
      expect([aksi.bacaMember, aksi.hapusMember, aksi.buatPaket, aksi.ubahPaket, aksi.hapusPaket], id).toEqual([true, true, true, true, true]);
      expect(bolehBukaRute("/dashboard/outlet/membership", izin(id)), id).toBe(true);
    }
  });
});
