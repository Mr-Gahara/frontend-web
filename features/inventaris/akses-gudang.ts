import { IZIN } from "@/lib/auth/permissions";
import type { Lokasi } from "@/types/location";

/**
 * Keputusan layout ruang gudang (keputusan GD4a). Gerbang ruang tetap
 * read-dashboard-gudang, sejalan dengan backend (penggunaCrudService),
 * sidebar, dan layout outlet. Pengalihan hanya ke tujuan yang tidak mungkin
 * mengirim balik ke ruang gudang; galat memuat lokasi dan gudang yang belum
 * ada tampil di tempat, sehingga pengalihan berputar antara /dashboard dan
 * /dashboard/gudang hilang. Gudang didaftarkan hanya lewat wizard /setup
 * (PW43, menggantikan Setup Gudang PF5a); gerbang rute sudah menahan ruang
 * ini selama setup gudang belum selesai, dan "belum-ada" hanya tersisa bila
 * status setup tidak dapat dimuat. Pengguna tanpa read-location membuka
 * ruang gudang tanpa pemeriksaan gudang, karena setiap halaman punya gate
 * sendiri.
 */
export type AksesGudang = "memuat" | "keluar" | "ditolak" | "gagal" | "belum-ada" | "izinkan";

export interface MasukanAksesGudang {
  sesiMemuat: boolean;
  sudahMasuk: boolean;
  permissions: readonly string[];
  lokasi: { memuat: boolean; gagal: boolean; daftar: Lokasi[] | undefined };
}

export function tentukanAksesGudang(m: MasukanAksesGudang): AksesGudang {
  if (m.sesiMemuat) return "memuat";
  if (!m.sudahMasuk) return "keluar";
  if (!m.permissions.includes(IZIN.dashboardGudang)) return "ditolak";
  if (!m.permissions.includes(IZIN.location)) return "izinkan";
  if (m.lokasi.gagal) return "gagal";
  if (m.lokasi.memuat || !m.lokasi.daftar) return "memuat";
  return m.lokasi.daftar.some((l) => l.tipe === "Gudang") ? "izinkan" : "belum-ada";
}

const TUJUAN: Partial<Record<AksesGudang, string>> = {
  keluar: "/login",
  ditolak: "/dashboard",
};

/** Tujuan pengalihan untuk sebuah keputusan, atau null bila halaman tetap di tempat. */
export function tujuanAksesGudang(akses: AksesGudang): string | null {
  return TUJUAN[akses] ?? null;
}
