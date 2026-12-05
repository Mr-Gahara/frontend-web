import { IZIN } from "@/lib/auth/permissions";
import type { Penjualan, PembayaranPenjualan } from "@/types/penjualan";

/** Izin aksi penjualan dan pembayarannya, sesuai route backend 465b438 (keputusan rancangan butir 14). */
export const IZIN_PENJUALAN = {
  ubah: IZIN.ubahPenjualan,
  hapus: IZIN.hapusPenjualan,
  bayar: IZIN.buatPembayaran,
  batalBayar: IZIN.ubahPembayaran,
} as const;

export interface AksiPenjualan {
  finalisasi: boolean;
  bayar: boolean;
  void: boolean;
  hapus: boolean;
}

/**
 * Aksi yang ditawarkan per status dan izin, sejalan dengan aturan backend
 * 465b438: DRAFT belum dapat dibayar, pembayaran hanya untuk UNPAID dan
 * PARTIAL, void untuk DRAFT dan UNPAID tanpa pembayaran (penjualan yang
 * sudah dibayar harus dibatalkan pembayarannya dulu), dan hapus hanya
 * DRAFT. Finalisasi dari web hanya untuk invoice, sama dengan halaman lama.
 */
export function aksiPenjualan(
  p: Pick<Penjualan, "statusPenjualan" | "sisaTagihan" | "totalDibayar" | "jenisTransaksi">,
  permissions: readonly string[],
): AksiPenjualan {
  const boleh = (izin: string) => permissions.includes(izin);
  const draft = p.statusPenjualan === "DRAFT";
  return {
    finalisasi: draft && p.jenisTransaksi === "INVOICE" && boleh(IZIN_PENJUALAN.ubah),
    bayar:
      (p.statusPenjualan === "UNPAID" || p.statusPenjualan === "PARTIAL") &&
      p.sisaTagihan > 0 &&
      boleh(IZIN_PENJUALAN.bayar),
    void: (draft || (p.statusPenjualan === "UNPAID" && p.totalDibayar === 0)) && boleh(IZIN_PENJUALAN.ubah),
    hapus: draft && boleh(IZIN_PENJUALAN.hapus),
  };
}

/**
 * Pembayaran yang dapat dibatalkan dari riwayat detail: hanya yang PAID, bagi
 * pemegang update-pembayaran (backend 465b438 menerima status VOID lewat
 * PUT /pembayaran/:id). Pembayaran VOID tetap tampil sebagai jejak.
 */
export function bolehBatalkanPembayaran(
  pembayaran: Pick<PembayaranPenjualan, "status">,
  permissions: readonly string[],
): boolean {
  return pembayaran.status === "PAID" && permissions.includes(IZIN_PENJUALAN.batalBayar);
}