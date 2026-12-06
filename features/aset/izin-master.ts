import { IZIN, bolehBukaHalaman } from "@/lib/auth/permissions";

/** Master reservasi: aset, tarif, dan tipe aset. */
export type MasterReservasi = "aset" | "tarif" | "tipeAset";

const RUTE: Record<MasterReservasi, { buat: string; ubah: string; hapus: string }> = {
  aset: {
    buat: "/dashboard/outlet/reservasi/aset/buatAset",
    ubah: "/dashboard/outlet/reservasi/aset/[id]/edit",
    hapus: IZIN.hapusAset,
  },
  tarif: {
    buat: "/dashboard/outlet/reservasi/tarif/buatTarif",
    ubah: "/dashboard/outlet/reservasi/tarif/[id]/edit",
    hapus: IZIN.hapusTarif,
  },
  tipeAset: {
    buat: "/dashboard/outlet/reservasi/tipeAset/buatTipeAset",
    ubah: "/dashboard/outlet/reservasi/tipeAset/[id]/edit",
    hapus: IZIN.hapusTipeAset,
  },
};

/**
 * Aksi daftar master reservasi menurut izin endpoint-nya (GR12a, pemilik
 * proyek 6 Desember 2026): Tambah dan Edit mengikuti gerbang laman form,
 * Hapus mengikuti delete-<master> (backend DELETE). Kasir mendapat Tambah
 * dan Edit tanpa Hapus.
 */
export function aksiMasterReservasi(master: MasterReservasi, permissions: readonly string[]) {
  const dimiliki = [...permissions];
  const rute = RUTE[master];
  return {
    tambah: bolehBukaHalaman(rute.buat, dimiliki),
    ubah: bolehBukaHalaman(rute.ubah, dimiliki),
    hapus: dimiliki.includes(rute.hapus),
  };
}
