/**
 * Pemanggilan API absensi. GET /absensi/monitoring memeriksa read-absensi
 * di route (B141). Dengan locationID (B183) daftar memuat staf yang
 * berjadwal shift di lokasi itu pada tanggal tersebut ditambah yang absen
 * di sana, dan hanya sesi di lokasi itu yang dihitung.
 */
import { apiData, apiMentah } from "@/lib/api/client";
import { EP } from "@/lib/api/endpoints";
import { normalizeId } from "@/lib/api/normalize";
import { apiClient } from "@/lib/apiClient";
import type {
  AbsensiDetail,
  HalamanAbsensi,
  JenisFotoAbsen,
  MonitoringAbsensiResponse,
  PayloadAbsenManual,
  PayloadKoreksiAbsensi,
  RekapAbsensiResponse,
} from "@/types/absensi";
import type { FormatDaftar } from "@/lib/unduh";

export const absensiApi = {
  monitoring: (tanggal: string, locationID: string) =>
    apiData.get<MonitoringAbsensiResponse>(EP.absensi.monitoring, { tanggal, locationID }),

  /** Rekap per staf satu bulan di lokasi ruang (B358, read-absensi). */
  rekap: (bulan: string, locationID: string) =>
    apiData.get<RekapAbsensiResponse>(EP.absensi.rekap, { bulan, locationID }),

  /** Berkas rekap-absensi_<bulan> CSV atau Excel, ditutup baris TOTAL (B358, P85). */
  unduhRekap: (bulan: string, locationID: string, format: FormatDaftar) =>
    apiClient.unduh(EP.absensi.rekap, { bulan, locationID, format }, `rekap-absensi_${bulan}.${format}`, "pengguna"),

  /** Riwayat berhalaman (B420); hasMore di luar data, sehingga envelope dibaca utuh. */
  riwayat: async (params: Record<string, string>): Promise<HalamanAbsensi> =>
    normalizeId(await apiMentah.get<HalamanAbsensi>(EP.absensi.daftar, params)),

  /** Detail beserta riwayatKoreksi. */
  detail: (id: string) => apiData.get<AbsensiDetail>(EP.absensi.detail(id)),

  /** Berkas foto WebP, diambil dengan token karena tidak dapat menjadi <img src> (B423). */
  foto: async (id: string, jenis: JenisFotoAbsen) =>
    (await apiClient.unduh(EP.absensi.foto(id, jenis), {}, "foto.webp", "pengguna")).berkas,

  /** Koreksi waktu dan keterangan (B421, update-absensi). */
  koreksi: (id: string, payload: PayloadKoreksiAbsensi) =>
    apiData.patch<AbsensiDetail>(EP.absensi.koreksi(id), payload),

  /** Absen staf lain tanpa foto dan GPS (B421, create-absensi). */
  manual: (payload: PayloadAbsenManual) => apiData.post<AbsensiDetail>(EP.absensi.manual, payload),
};
