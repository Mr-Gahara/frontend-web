import { describe, expect, it } from "vitest";
import { ROLE_TEMPLATES } from "@/lib/roleTemplates";
import { aksiPenjualan, bolehBatalkanPembayaran } from "@/features/penjualan/izin";

/**
 * TR7a (pemilik proyek, 6 Desember 2026, PW66): template Kasir memegang
 * update-penjualan, sehingga penjualan yang dibuat Kasir di web sebagai Draft
 * (FS1a) dapat difinalisasi lalu dibayar. Izin yang sama memberi Void Draft
 * dan Belum Bayar tanpa bayar; hapus Draft dan batalkan pembayaran tetap tidak.
 */
const izin = (id: string) => [...ROLE_TEMPLATES.find((t) => t.id === id)!.permissions];
const penjualan = (statusPenjualan: string, totalDibayar = 0, sisaTagihan = 10_000) =>
  ({ statusPenjualan, jenisTransaksi: "INVOICE", totalDibayar, sisaTagihan }) as Parameters<typeof aksiPenjualan>[0];

describe("Kasir menyelesaikan penjualan web (TR7a)", () => {
  it("template Kasir memegang update-penjualan, tanpa delete-penjualan dan update-pembayaran", () => {
    expect(izin("kasir")).toContain("update-penjualan");
    expect(izin("kasir")).not.toContain("delete-penjualan");
    expect(izin("kasir")).not.toContain("update-pembayaran");
  });

  it("Draft invoice: Finalisasi dan Void tampil, Hapus tidak", () => {
    expect(aksiPenjualan(penjualan("DRAFT"), izin("kasir"))).toEqual({
      finalisasi: true,
      bayar: false,
      void: true,
      hapus: false,
    });
  });

  it("Belum Bayar tanpa bayar: Terima Pembayaran dan Void; Sebagian: hanya Terima Pembayaran", () => {
    expect(aksiPenjualan(penjualan("UNPAID"), izin("kasir"))).toEqual({
      finalisasi: false,
      bayar: true,
      void: true,
      hapus: false,
    });
    expect(aksiPenjualan(penjualan("PARTIAL", 5_000, 5_000), izin("kasir"))).toEqual({
      finalisasi: false,
      bayar: true,
      void: false,
      hapus: false,
    });
  });

  it("pembayaran Lunas tidak dapat dibatalkan Kasir", () => {
    expect(bolehBatalkanPembayaran({ status: "PAID" }, izin("kasir"))).toBe(false);
  });

  it("Staff dan Guest tetap tanpa aksi penjualan", () => {
    for (const id of ["staff", "guest"]) {
      expect(aksiPenjualan(penjualan("DRAFT"), izin(id))).toEqual({
        finalisasi: false,
        bayar: false,
        void: false,
        hapus: false,
      });
    }
  });
});
