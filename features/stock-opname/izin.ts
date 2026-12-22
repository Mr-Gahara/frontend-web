import { IZIN } from "@/lib/auth/permissions";

/** Menghitung: simpan hitungan dan ajukan (route PATCH items dan submit). */
export const IZIN_HITUNG_OPNAME = IZIN.hitungStockOpname;
/** Meninjau: setujui, tolak, dan batalkan (route PATCH approve, reject, dan cancel). */
export const IZIN_TINJAU_OPNAME = IZIN.tinjauStockOpname;

export function bolehHitungOpname(permissions: readonly string[]): boolean {
  return permissions.includes(IZIN_HITUNG_OPNAME);
}

export function bolehTinjauOpname(permissions: readonly string[]): boolean {
  return permissions.includes(IZIN_TINJAU_OPNAME);
}

/**
 * Pembuat opname (PIC) tidak menyetujui opnamenya sendiri, kecuali Owner
 * (backend P97, butir 205, PW111): approve dijawab 403. Menolak dan
 * membatalkan tetap boleh. Setujui diganti keterangan, seperti pengajuan
 * stok (pengajuSendiri di features/pengajuan-stok/izin.ts).
 */
export function pembuatOpnameSendiri(
  idSaya: string | null | undefined,
  owner: boolean,
  idPembuat: string | null | undefined,
): boolean {
  if (owner || !idSaya || !idPembuat) return false;
  return idSaya === idPembuat;
}

export const PESAN_PEMBUAT_OPNAME = "Opname Anda sendiri harus disetujui pengguna lain atau Owner.";
