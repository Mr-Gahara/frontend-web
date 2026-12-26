import { LEVEL_OWNER } from "@/features/akun-toko/izin";
import { IZIN } from "@/lib/auth/permissions";
import type { SlugTab } from "@/lib/tab-url";
import { gabungTeksWaktu, keTanggalLokal, keTeksWaktu, waktuLengkap, WAKTU_KOSONG, type NilaiWaktu } from "@/lib/waktu";
import type { Absensi, AbsensiDetail, JenisFotoAbsen, PayloadKoreksiAbsensi } from "@/types/absensi";
import type { PenggunaItem } from "@/types/pengguna";
import type { Role } from "@/types/role";

/** Aturan tab Riwayat absensi: saringan, izin, dan isian koreksi (PW83, RA1a sampai RA5a). */
export type TabAbsensi = "rekap" | "riwayat";
export const TAB_ABSENSI: readonly TabAbsensi[] = ["rekap", "riwayat"];
export const SLUG_TAB_ABSENSI: SlugTab<TabAbsensi> = { riwayat: "riwayat" };

export const UKURAN_HALAMAN = 20;
/** Batas alasan dan keterangan di validator backend. */
export const BATAS_TEKS = 500;

export interface FilterRiwayat {
  dari: Date;
  sampai: Date;
  /** null berarti semua staf. */
  penggunaId: string | null;
}

/** Bawaan: awal bulan sampai hari ini. */
export function periodeBawaan(hariIni: Date): { dari: Date; sampai: Date } {
  return { dari: new Date(hariIni.getFullYear(), hariIni.getMonth(), 1), sampai: hariIni };
}

export function paramRiwayat(filter: FilterRiwayat, lokasiId: string, halaman: number): Record<string, string> {
  return {
    locationID: lokasiId,
    dari: keTanggalLokal(filter.dari),
    sampai: keTanggalLokal(filter.sampai),
    ...(filter.penggunaId ? { penggunaID: filter.penggunaId } : {}),
    page: String(halaman),
    limit: String(UKURAN_HALAMAN),
  };
}

export const idStaf = (a: Pick<Absensi, "penggunaID">) =>
  typeof a.penggunaID === "string" ? a.penggunaID : (a.penggunaID?.id ?? null);

/** Staf yang akunnya sudah dihapus tetap punya riwayat absen. */
export const namaStaf = (a: Pick<Absensi, "penggunaID">) =>
  (typeof a.penggunaID === "object" && a.penggunaID?.nama) || "Staf tidak ditemukan";

export const namaLokasi = (a: Pick<Absensi, "lokasiID">) =>
  (typeof a.lokasiID === "object" && a.lokasiID?.nama) || "-";

/** Path foto di dokumen absen, atau null bila absennya tanpa foto. */
export const jalurFoto = (a: Pick<AbsensiDetail, "fotoMasuk" | "fotoSelesai">, jenis: JenisFotoAbsen) =>
  (jenis === "masuk" ? a.fotoMasuk : a.fotoSelesai) || null;

/** Alasan absen tanpa foto: belum pulang, atau dicatat atasan lewat absen manual maupun koreksi. */
export function keteranganTanpaFoto(a: Pick<Absensi, "waktuSelesai" | "manual">, jenis: JenisFotoAbsen): string {
  if (jenis === "selesai" && !a.waktuSelesai) return "Belum absen pulang";
  return a.manual ? "Absen manual, tanpa foto" : "Tanpa foto";
}

/** Level role per id staf. Staf yang rolenya tidak ditemukan tidak dimuat. */
export function petaLevelStaf(
  staf: readonly Pick<PenggunaItem, "id" | "roleID">[],
  role: readonly Pick<Role, "id" | "level">[],
): ReadonlyMap<string, number> {
  const levelRole = new Map(role.map((r) => [r.id, r.level]));
  const peta = new Map<string, number>();
  for (const s of staf) {
    const level = levelRole.get(typeof s.roleID === "string" ? s.roleID : s.roleID?.id);
    if (level !== undefined) peta.set(s.id, level);
  }
  return peta;
}

/**
 * Aksi di tab Riwayat. Selain Owner, absen sendiri dan absen staf berlevel role
 * setara atau lebih tinggi dijawab 403 (P103, B422), sehingga aksinya
 * disembunyikan. Level yang tidak terbaca (tanpa read-role) tidak menyembunyikan
 * apa pun; penolakan backend tampil di dialognya.
 */
export function aksiAbsensi(
  izin: readonly string[],
  penggunaId: string | undefined,
  level: number,
  levelStaf: ReadonlyMap<string, number> = new Map(),
) {
  const bolehUntuk = (staf: string | null) => {
    if (level >= LEVEL_OWNER) return true;
    if (staf === null || staf === penggunaId) return false;
    const levelnya = levelStaf.get(staf);
    // Level 0 berarti role pelakunya sendiri tidak terbaca.
    return level === 0 || levelnya === undefined || levelnya < level;
  };
  const ubah = izin.includes(IZIN.ubahAbsensi);
  // Absen manual memilih staf dari GET /pengguna, yang menuntut read-pengguna.
  const bacaStaf = izin.includes(IZIN.pengguna);
  return {
    bacaStaf,
    manual: izin.includes(IZIN.buatAbsensi) && bacaStaf,
    koreksi: (a: Pick<Absensi, "penggunaID">) => ubah && bolehUntuk(idStaf(a)),
    bolehUntuk,
  };
}

const JAM_MS = 3_600_000;
/** Tanggal dan jam WIB sebuah waktu, apa pun zona browsernya (AB7). */
export function pecahWIB(iso: string): { tanggal: Date; jam: NilaiWaktu } {
  const w = new Date(new Date(iso).getTime() + 7 * JAM_MS);
  const dua = (n: number) => String(n).padStart(2, "0");
  return {
    tanggal: new Date(w.getUTCFullYear(), w.getUTCMonth(), w.getUTCDate()),
    jam: { jam: dua(w.getUTCHours()), menit: dua(w.getUTCMinutes()) },
  };
}

/** Waktu ISO berzona WIB, bentuk yang diwajibkan backend; null bila belum lengkap. */
export function isoWIB(tanggal: Date | undefined, jam: NilaiWaktu): string | null {
  const teks = keTeksWaktu(jam);
  return tanggal && teks ? `${keTanggalLokal(tanggal)}T${teks}:00+07:00` : null;
}

const FORMAT_TANGGAL_WIB = new Intl.DateTimeFormat("id-ID", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});
export const tanggalWIB = (iso: string) => FORMAT_TANGGAL_WIB.format(new Date(iso));

/** "8 jam 5 mnt" dari durasiKerja (jam desimal); "-" selama belum pulang. */
export function teksDurasi(a: Pick<Absensi, "waktuSelesai" | "durasiKerja">): string {
  return a.waktuSelesai ? teksMenit(Math.round(a.durasiKerja * 60)) : "-";
}

function teksMenit(menit: number): string {
  const jam = Math.floor(menit / 60);
  const sisa = menit % 60;
  if (jam === 0) return `${sisa} mnt`;
  return sisa === 0 ? `${jam} jam` : `${jam} jam ${sisa} mnt`;
}

export function teksStatus(a: Pick<Absensi, "statusAbsensi" | "menitTerlambat">): string {
  if (a.statusAbsensi === "Terlambat") return `Terlambat ${a.menitTerlambat} mnt`;
  return a.statusAbsensi ?? "-";
}

export interface IsianAbsen {
  masukTanggal: Date | undefined;
  masukJam: NilaiWaktu;
  pulangTanggal: Date | undefined;
  pulangJam: NilaiWaktu;
  keterangan: string;
  alasan: string;
}

export const isianManual = (hariIni: Date): IsianAbsen => ({
  masukTanggal: hariIni,
  masukJam: WAKTU_KOSONG,
  pulangTanggal: hariIni,
  pulangJam: WAKTU_KOSONG,
  keterangan: "",
  alasan: "",
});

/** Isian awal koreksi; sesi terbuka memakai tanggal masuk sebagai tanggal pulang. */
export function isianKoreksi(a: Absensi): IsianAbsen {
  const masuk = pecahWIB(a.waktuMasuk);
  const pulang = a.waktuSelesai ? pecahWIB(a.waktuSelesai) : { tanggal: masuk.tanggal, jam: WAKTU_KOSONG };
  return {
    masukTanggal: masuk.tanggal,
    masukJam: masuk.jam,
    pulangTanggal: pulang.tanggal,
    pulangJam: pulang.jam,
    keterangan: a.keterangan ?? "",
    alasan: "",
  };
}

const HARI_MS = 24 * JAM_MS;
/**
 * Mengganti tanggal masuk menggeser tanggal pulang sebanyak hari yang sama,
 * sehingga absen hari lain tidak tersimpan berhari-hari dan shift lewat tengah
 * malam tetap berselisih satu hari (RA3a). Dibulatkan karena panjang hari
 * dapat berbeda di zona browser yang memakai waktu musim panas.
 */
export function gantiTanggalMasuk(i: IsianAbsen, masukTanggal: Date): IsianAbsen {
  if (!i.masukTanggal || !i.pulangTanggal) return { ...i, masukTanggal };
  const geser = Math.round((masukTanggal.getTime() - i.masukTanggal.getTime()) / HARI_MS);
  const p = i.pulangTanggal;
  return { ...i, masukTanggal, pulangTanggal: new Date(p.getFullYear(), p.getMonth(), p.getDate() + geser) };
}

/** Durasi dari isian; "-" selama belum lengkap atau pulang tidak sesudah masuk. */
export function durasiIsian(i: IsianAbsen): string {
  const masuk = isoWIB(i.masukTanggal, i.masukJam);
  const pulang = isoWIB(i.pulangTanggal, i.pulangJam);
  if (!masuk || !pulang) return "-";
  const menit = menitDari(pulang) - menitDari(masuk);
  return menit > 0 ? teksMenit(menit) : "-";
}

type Hasil<T> = { payload: T; galat: null } | { payload: null; galat: string };
const tolak = (galat: string) => ({ payload: null, galat });

const pulangKosong = (i: IsianAbsen) => gabungTeksWaktu(i.pulangJam) === ":";

/** Pemeriksaan yang sama untuk koreksi dan absen manual, dengan urutan isian di layar. */
function periksaWaktu(i: IsianAbsen, sekarang: Date): Hasil<{ masuk: string; pulang: string | null }> {
  const masuk = isoWIB(i.masukTanggal, i.masukJam);
  if (!masuk) return tolak("Lengkapi jam masuk.");
  if (new Date(masuk) > sekarang) return tolak("Waktu masuk tidak boleh di masa depan.");
  if (pulangKosong(i)) return { payload: { masuk, pulang: null }, galat: null };
  const pulang = waktuLengkap(i.pulangJam) ? isoWIB(i.pulangTanggal, i.pulangJam) : null;
  if (!pulang) return tolak("Lengkapi jam pulang.");
  if (new Date(pulang) > sekarang) return tolak("Waktu pulang tidak boleh di masa depan.");
  return { payload: { masuk, pulang }, galat: null };
}

const menitDari = (iso: string) => Math.floor(new Date(iso).getTime() / 60_000);

/**
 * Isi PATCH koreksi: hanya yang berubah. Waktu dibandingkan per menit, karena
 * absen asli menyimpan detik yang tidak ada di isian; tanpa itu membuka lalu
 * menyimpan koreksi keterangan ikut menggeser waktunya.
 */
export function payloadKoreksi(a: Absensi, i: IsianAbsen, sekarang: Date): Hasil<PayloadKoreksiAbsensi> {
  const waktu = periksaWaktu(i, sekarang);
  if (waktu.galat !== null) return tolak(waktu.galat);
  const { masuk, pulang } = waktu.payload;
  if (a.waktuSelesai && !pulang) return tolak("Jam pulang tidak dapat dikosongkan, karena absen ini sudah pulang.");

  const ubahMasuk = menitDari(masuk) !== menitDari(a.waktuMasuk);
  const ubahPulang = pulang !== null && (!a.waktuSelesai || menitDari(pulang) !== menitDari(a.waktuSelesai));
  const akhirMasuk = new Date(ubahMasuk ? masuk : a.waktuMasuk);
  const akhirPulang = ubahPulang ? pulang : a.waktuSelesai;
  if (akhirPulang && new Date(akhirPulang) <= akhirMasuk) return tolak("Waktu pulang harus sesudah waktu masuk.");

  const keterangan = i.keterangan.trim();
  const ubahKeterangan = keterangan !== (a.keterangan ?? "").trim();
  if (!ubahMasuk && !ubahPulang && !ubahKeterangan) return tolak("Belum ada yang diubah.");
  const alasan = i.alasan.trim();
  if (!alasan) return tolak("Alasan wajib diisi.");
  return {
    payload: {
      ...(ubahMasuk ? { waktuMasuk: masuk } : {}),
      ...(ubahPulang ? { waktuSelesai: pulang! } : {}),
      ...(ubahKeterangan ? { keterangan } : {}),
      alasan,
    },
    galat: null,
  };
}

/** Isi POST absen manual selain staf dan lokasi. */
export function payloadManual(
  i: IsianAbsen,
  sekarang: Date,
): Hasil<{ waktuMasuk: string; waktuSelesai?: string; keterangan?: string; alasan: string }> {
  const waktu = periksaWaktu(i, sekarang);
  if (waktu.galat !== null) return tolak(waktu.galat);
  const { masuk, pulang } = waktu.payload;
  if (pulang && new Date(pulang) <= new Date(masuk)) return tolak("Waktu pulang harus sesudah waktu masuk.");
  const alasan = i.alasan.trim();
  if (!alasan) return tolak("Alasan wajib diisi.");
  const keterangan = i.keterangan.trim();
  return {
    payload: {
      waktuMasuk: masuk,
      ...(pulang ? { waktuSelesai: pulang } : {}),
      ...(keterangan ? { keterangan } : {}),
      alasan,
    },
    galat: null,
  };
}
