// types/absensi.ts
export type StatusAbsensi = "belum_absen" | "sedang_bekerja" | "sudah_pulang";

/** statusAbsensi absen masuk (models/absensiModel.js backend). */
export type StatusKedatangan = "Tepat Waktu" | "Terlambat" | "Luar Jadwal";

export interface MonitoringStaf {
  penggunaID: string;
  nama: string;
  status: StatusAbsensi;
  jumlahSesi: number;
  sesiTerakhir: {
    waktuMasuk: string;
    waktuSelesai: string | null;
    /** Hasil pencocokan absen masuk ke jadwal shift (backend P62, B276, B278). */
    statusAbsensi?: StatusKedatangan | null;
    /** Menit lewat toleransi bila Terlambat; selain itu 0. */
    menitTerlambat?: number;
  } | null;
  totalJamKerja: number;
}

export interface MonitoringAbsensiResponse {
  tanggal: string;
  ringkasan: { totalStaf: number; sudahAbsen: number; belumAbsen: number };
  daftar: MonitoringStaf[];
}
/**
 * Satu staf di GET /absensi/rekap?bulan= (backend B358, AR40, P85, P86).
 * shiftTidakHadir dihitung per shift: jadwal kerja sebelum hari ini tanpa
 * absen tertaut dan tanpa izin cuti disetujui (P86), bukan status alpha
 * harian (DB3a).
 */
export interface RekapAbsensiStaf {
  penggunaID: string;
  nama: string;
  shiftDijadwalkan: number;
  hariHadir: number;
  sesiHadir: number;
  tepatWaktu: number;
  terlambat: number;
  menitTerlambat: number;
  luarJadwal: number;
  menitPulangAwal: number;
  jamKerja: number;
  hariSakit: number;
  hariIzin: number;
  hariCuti: number;
  shiftTidakHadir: number;
}

/** ringkasan memuat totalStaf dan jumlah setiap field angka staf. */
export type RingkasanRekapAbsensi = { totalStaf: number } & Partial<Omit<RekapAbsensiStaf, "penggunaID" | "nama">>;

export interface RekapAbsensiResponse {
  bulan: string;
  locationID: string | null;
  ringkasan: RingkasanRekapAbsensi;
  data: RekapAbsensiStaf[];
}

/** Satu absen di GET /absensi (backend B420, B421). */
export interface Absensi {
  id: string;
  /** Objek di daftar dan detail; id murni bila tidak dipopulasi, null bila datanya sudah dihapus. */
  penggunaID: { id: string; nama: string } | string | null;
  lokasiID: { id: string; nama: string; tipe?: string } | string | null;
  statusAbsensi: StatusKedatangan | null;
  menitTerlambat: number;
  menitPulangAwal: number;
  waktuMasuk: string;
  /** null selama belum absen pulang. */
  waktuSelesai: string | null;
  /** Jam, dua angka di belakang koma. */
  durasiKerja: number;
  keterangan: string | null;
  manual: boolean;
  dikoreksi: boolean;
  /** true bila backend menerima koreksi absen ini dari pembacanya (B424); tidak ada sebelum `ab7b2cd`. */
  dapatDikoreksi?: boolean;
}

interface NilaiKoreksi {
  waktuMasuk: string;
  waktuSelesai: string | null;
  keterangan: string | null;
}

export interface EntriKoreksi {
  /** null bila akun pelakunya sudah dihapus. */
  oleh: { id: string; nama: string } | null;
  pada: string;
  alasan: string;
  /** null untuk pencatatan absen manual. */
  sebelum: NilaiKoreksi | null;
  sesudah: NilaiKoreksi;
}

/** Jenis di jalur GET /absensi/:id/foto/:jenis (backend B423). */
export type JenisFotoAbsen = "masuk" | "selesai";

export interface AbsensiDetail extends Absensi {
  /** Path berkas di server; tetap terisi sesudah fotonya dihapus otomatis (6 bulan). */
  fotoMasuk?: string | null;
  fotoSelesai?: string | null;
  riwayatKoreksi?: EntriKoreksi[];
}

/** Halaman riwayat; hasMore tetap true bila halaman terakhir tepat penuh. */
export interface HalamanAbsensi {
  page: number;
  limit: number;
  hasMore: boolean;
  data: Absensi[];
}

/** PATCH /absensi/:id/koreksi; field yang tidak dikirim tidak berubah. */
export interface PayloadKoreksiAbsensi {
  waktuMasuk?: string;
  waktuSelesai?: string;
  keterangan?: string;
  alasan: string;
}

/** POST /absensi/manual. */
export interface PayloadAbsenManual {
  penggunaID: string;
  lokasiID: string;
  waktuMasuk: string;
  waktuSelesai?: string;
  keterangan?: string;
  alasan: string;
}
