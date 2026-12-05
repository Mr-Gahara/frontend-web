import type { Lokasi } from "@/types/location";
import { IZIN, bolehLintasOutlet } from "@/lib/auth/permissions";

/** Nilai pemilih lokasi untuk seluruh outlet. */
export const SEMUA_OUTLET = "SEMUA";

/**
 * Cakupan lokasi halaman di ruang outlet. Pemegang izin lintas outlet
 * (IZIN_LINTAS_OUTLET) melihat seluruh outlet; pengguna lain terkunci ke
 * lokasi aktif, yaitu outlet milik tenant, bukan lokasi pribadi pengguna.
 */
export type CakupanLokasiOutlet =
  | { status: "memuat" }
  | { status: "gagal" }
  | { status: "lintas"; lokasiOutlet: Lokasi[] }
  | { status: "terkunci"; lokasi: Lokasi | null; lokasiId: string };

/**
 * Mode lintas outlet (pemilih seluruh outlet lewat GET /location) hanya bagi
 * pemegang izin lintas outlet yang juga memegang read-location, karena daftar
 * lokasi tetap berizin di backend. Tanpa read-location pengguna terkunci ke
 * outlet tenant dari /location/current, yang terbuka sejak backend B397
 * (pemilik proyek, 5 Desember 2026, PW60).
 */
export function modeLintasCakupan(permissions: readonly string[]): boolean {
  return bolehLintasOutlet(permissions) && permissions.includes(IZIN.location);
}

export interface MasukanCakupan {
  sesiMemuat: boolean;
  lintasOutlet: boolean;
  daftarLokasi: Lokasi[] | undefined;
  gagalDaftar: boolean;
  lokasiAktif: Lokasi | null;
  memuatAktif: boolean;
  gagalAktif: boolean;
}

export function tentukanCakupan(m: MasukanCakupan): CakupanLokasiOutlet {
  // Selama sesi dipulihkan, permission belum diketahui: pemegang izin lintas
  // outlet jangan sampai sempat terkunci.
  if (m.sesiMemuat) return { status: "memuat" };

  if (m.lintasOutlet) {
    if (m.gagalDaftar) return { status: "gagal" };
    if (!m.daftarLokasi) return { status: "memuat" };
    return {
      status: "lintas",
      lokasiOutlet: m.daftarLokasi.filter((l) => l.tipe === "Outlet"),
    };
  }

  if (m.gagalAktif) return { status: "gagal" };
  if (m.memuatAktif) return { status: "memuat" };
  return { status: "terkunci", lokasi: m.lokasiAktif, lokasiId: m.lokasiAktif?.id ?? "" };
}

/**
 * locationID dikirim ke server. tipeLokasi dikirim sebagai filter tipe lokasi
 * oleh daftar yang sudah berhalaman di server (B109: stock adjustment dan
 * stock opname, lewat queryLingkup); daftar yang masih mode klien
 * menyaringnya di klien.
 */
export interface LingkupLokasi {
  locationID?: string;
  tipeLokasi?: string;
}

/** Panjang cari terpanjang yang diterima daftar stok backend (B108). */
export const PANJANG_CARI_SERVER = 100;

/**
 * Query lokasi daftar berhalaman server (B109): locationID didahulukan;
 * tanpa itu tipe lokasi lingkup, sehingga pagination.total hanya menghitung
 * ruang ini (keputusan rancangan butir 27). Dipindah dari filter stock
 * adjustment begitu stock opname memakainya (keputusan rancangan butir 12).
 */
export function queryLingkup(lingkup: LingkupLokasi): Record<string, string> {
  if (lingkup.locationID) return { locationID: lingkup.locationID };
  if (lingkup.tipeLokasi) return { tipeLokasi: lingkup.tipeLokasi };
  return {};
}

/** Query cari daftar stok (B108): dipangkas, yang kosong tidak dikirim, dan panjangnya dibatasi. */
export function queryCari(cari: string): Record<string, string> {
  const kata = cari.trim();
  return kata ? { cari: kata.slice(0, PANJANG_CARI_SERVER) } : {};
}

/** null berarti daftar belum boleh dimuat (cakupan belum siap, gagal, atau lokasi kosong). */
export function lingkupOutlet(
  cakupan: CakupanLokasiOutlet,
  pilihan: string,
): LingkupLokasi | null {
  if (cakupan.status === "lintas") {
    return pilihan === SEMUA_OUTLET ? { tipeLokasi: "Outlet" } : { locationID: pilihan };
  }
  if (cakupan.status === "terkunci") {
    return cakupan.lokasiId ? { locationID: cakupan.lokasiId } : null;
  }
  return null;
}

/**
 * Satu lokasi outlet untuk daftar yang hanya menyaring satu locationID di
 * server (jurnal stok B102, pembelian stok B103). Pilihan Semua Outlet
 * memakai satu-satunya outlet tenant (MVP). Bila outlet lebih dari satu,
 * halaman meminta pengguna memilih satu outlet sampai backend punya filter
 * tipe lokasi (kontrak/temuan.md butir 151). null berarti cakupan belum
 * siap, gagal, atau lokasi aktif kosong. Dipindah dari
 * features/jurnal-stok/filter.ts (lokasiJurnalOutlet) begitu daftar kedua
 * memakainya (keputusan rancangan butir 12).
 */
export type LokasiSatuOutlet = { lokasiID: string } | { pilihSatuOutlet: true } | null;

export function lokasiSatuOutlet(cakupan: CakupanLokasiOutlet, pilihan: string): LokasiSatuOutlet {
  const lingkup = lingkupOutlet(cakupan, pilihan);
  if (!lingkup) return null;
  if (lingkup.locationID) return { lokasiID: lingkup.locationID };
  if (cakupan.status !== "lintas") return null;
  return cakupan.lokasiOutlet.length === 1
    ? { lokasiID: cakupan.lokasiOutlet[0].id }
    : { pilihSatuOutlet: true };
}

/** Pilihan baris per halaman daftar stok dan inventaris gudang (TB11a). */
export const PILIHAN_UKURAN_STOK = [10, 20, 50] as const;

/**
 * Query satu halaman GET /inventory (P79, B342): lokasi atau tipe lokasi,
 * pencarian nama, dan tab Stok Kritis disaring server bersama paginasinya
 * (keputusan rancangan butir 27, PV1a). locationID kosong berarti seluruh
 * lokasi bertipe itu.
 */
export function paramHalamanInventory(kriteria: {
  locationID?: string;
  tipeLokasi?: "Outlet" | "Gudang";
  cari: string;
  kritis: boolean;
  halaman: number;
  ukuran: number;
}): Record<string, string> {
  return {
    page: String(kriteria.halaman),
    limit: String(kriteria.ukuran),
    ...(kriteria.locationID ? { locationID: kriteria.locationID } : {}),
    ...(kriteria.tipeLokasi ? { tipeLokasi: kriteria.tipeLokasi } : {}),
    ...queryCari(kriteria.cari),
    ...(kriteria.kritis ? { stokKritis: "true" } : {}),
  };
}
