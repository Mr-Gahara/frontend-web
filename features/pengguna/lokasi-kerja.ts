import { IZIN, bolehLintasOutlet } from "@/lib/auth/permissions";
import type { Lokasi } from "@/types/location";
import type { Role } from "@/types/role";

/*
 * Lokasi kerja pengguna (backend P46 dan P61, B269; pemilik proyek,
 * 8 November 2026). null berarti tidak dibatasi. Staf non-owner tanpa
 * akses-lintas-outlet yang lokasinya terisi hanya dapat mengelola stok,
 * opname, jurnal, pengajuan, dan surat jalan lokasi itu (B270 sampai
 * B274). Owner tidak pernah dibatasi, sehingga isiannya tidak ditampilkan
 * untuk pengguna berperan Owner.
 */

/** Nilai Select untuk "Tidak dibatasi"; Select tidak menerima nilai kosong. */
export const TANPA_LOKASI_KERJA = "tanpa-lokasi-kerja";

/** Level role Owner (backend OWNER_LEVEL); sama dengan useLevelPenggunaAktif. */
const LEVEL_OWNER = 100;

/** Pilihan lokasi kerja: Outlet lalu Gudang, masing-masing menurut nama. */
export function pilihanLokasiKerja(lokasi: readonly Lokasi[]): Lokasi[] {
  const urutan = { Outlet: 0, Gudang: 1 } as const;
  return lokasi
    .filter((l) => l.tipe === "Outlet" || l.tipe === "Gudang")
    .sort((a, b) => urutan[a.tipe] - urutan[b.tipe] || a.nama.localeCompare(b.nama, "id"));
}

/** Role terpilih adalah Owner, yang tidak dibatasi lokasi kerja. */
export function roleOwner(roleList: readonly Role[], roleID: string): boolean {
  const role = roleList.find((r) => r.id === roleID);
  return (role?.level ?? 0) >= LEVEL_OWNER;
}

/** Izin tulis stok yang tidak dibedakan per ruang di backend (PW60). */
export const IZIN_KELOLA_STOK = [
  IZIN.buatStockOpname,
  IZIN.hitungStockOpname,
  IZIN.opnameInventory,
  IZIN.ubahStokMinimum,
] as const;

export const PERINGATAN_LOKASI_KERJA_STOK =
  "Isi lokasi kerja Outlet agar pengguna ini hanya mengelola stok outlet.";

/**
 * Peringatan lokasi kerja di dialog pengguna (pemilik proyek, 5 Desember
 * 2026, PW60): peran terpilih memegang salah satu IZIN_KELOLA_STOK tanpa
 * akses-lintas-outlet, tetapi lokasi kerja kosong. Batas outlet izin tulis
 * dijaga backend lewat lokasi kerja (P61), sehingga tanpa lokasi kerja
 * pengguna itu dapat mengelola stok lokasi mana pun, termasuk Gudang.
 * Tidak menahan simpan. Izin peran dari GET /role berbentuk { id, nama },
 * walau tipenya string, sehingga keduanya diterima.
 */
export function peringatanLokasiKerjaStok(
  role: Pick<Role, "permissions"> | undefined,
  locationID: string | null,
): boolean {
  if (!role || locationID) return false;
  const nama = (role.permissions as readonly unknown[]).map((p) =>
    typeof p === "string" ? p : ((p as { nama?: string } | null)?.nama ?? ""),
  );
  if (bolehLintasOutlet(nama)) return false;
  return IZIN_KELOLA_STOK.some((izin) => nama.includes(izin));
}

/**
 * Isian lokasi kerja ditampilkan bila pengelola memegang read-location
 * (pilihannya dibaca dari GET /location) dan pengguna yang diisi bukan
 * Owner. Tanpa read-location isiannya disembunyikan dan tidak dikirim, agar
 * lokasi kerja tersimpan tidak berubah (pemilik proyek, 8 November 2026).
 */
export function tampilkanLokasiKerja(bolehBacaLokasi: boolean, owner: boolean): boolean {
  return bolehBacaLokasi && !owner;
}

/**
 * locationID yang dikirim, atau undefined bila tidak perlu dikirim: sama
 * dengan nilai tersimpan (keputusan rancangan butir 15), termasuk pengguna
 * baru tanpa lokasi kerja, karena bawaan backend null.
 */
export function lokasiKerjaDikirim(pilihan: string | null, tersimpan: string | null): string | null | undefined {
  return pilihan === tersimpan ? undefined : pilihan;
}

/*
 * Ruang mengikuti lokasi kerja (LK3a; pemilik proyek, 10 November 2026).
 * Staf berlokasi kerja tanpa akses-lintas-outlet hanya membuka ruang
 * lokasinya; ruang lain ditolak seluruhnya, termasuk halaman tingkat toko.
 * Tipe lokasi dibaca dari lokasiKerja di detail diri sendiri (B339), yang
 * terbaca juga tanpa read-location, sehingga staf tanpa izin itu ikut
 * dibatasi sejak backend 4a19be8 (kontrak/temuan.md butir 182).
 */

export type RuangKerja = "outlet" | "gudang";

const RUANG_DARI_TIPE: Record<Lokasi["tipe"], RuangKerja> = { Outlet: "outlet", Gudang: "gudang" };

/** Ruang satu-satunya bagi pengguna, atau null bila tidak dibatasi. */
export function ruangLokasiKerja(
  lokasiKerja: Pick<Lokasi, "tipe"> | null | undefined,
  lintasOutlet: boolean,
): RuangKerja | null {
  if (lintasOutlet || !lokasiKerja) return null;
  return RUANG_DARI_TIPE[lokasiKerja.tipe] ?? null;
}

/** Ruang sebuah path dashboard, atau null untuk path di luar kedua ruang (misalnya profil). */
export function ruangDariPath(pathname: string): RuangKerja | null {
  if (/^\/dashboard\/outlet(\/|$)/.test(pathname)) return "outlet";
  if (/^\/dashboard\/gudang(\/|$)/.test(pathname)) return "gudang";
  return null;
}

/** True bila path berada di ruang lain dari ruang lokasi kerja pengguna. */
export function ruangDitolak(pathname: string, ruang: RuangKerja | null): boolean {
  const ruangPath = ruangDariPath(pathname);
  return ruang !== null && ruangPath !== null && ruangPath !== ruang;
}

/**
 * Ruang yang dapat dimasuki pengguna: izin dashboard ruang itu dan lokasi
 * kerja yang tidak menutupnya (LK3a). Satu pintu bagi pemilih ruang sidebar
 * dan lonceng (LN21a).
 */
export function aksesRuang(
  permissions: readonly string[],
  ruang: RuangKerja | null,
): { outlet: boolean; gudang: boolean } {
  return {
    outlet: permissions.includes(IZIN.dashboardOutlet) && ruang !== "gudang",
    gudang: permissions.includes(IZIN.dashboardGudang) && ruang !== "outlet",
  };
}

/**
 * Menu ruang yang ditampilkan sidebar (PW75; pemilik proyek, 9 Desember
 * 2026): pengguna berlokasi kerja Gudang melihat menu gudang di laman mana
 * pun, termasuk Profil dan alamat outlet yang ditolak, bila boleh masuk
 * gudang; bila tidak, tidak ada menu ruang (null). Pengguna lain mengikuti
 * path seperti sebelumnya: menu gudang hanya di laman gudang yang boleh
 * dimasuki (PW64), selain itu menu outlet.
 */
export function ruangMenuSidebar(
  pathname: string,
  ruang: RuangKerja | null,
  akses: { outlet: boolean; gudang: boolean },
): RuangKerja | null {
  if (ruang === "gudang") return akses.gudang ? "gudang" : null;
  return ruangDariPath(pathname) === "gudang" && akses.gudang ? "gudang" : "outlet";
}

export const PERINGATAN_LOKASI_KERJA_GUDANG =
  "Posisi ini tidak dapat membuka ruang gudang, sehingga pengguna berlokasi kerja Gudang hanya dapat membuka Profil.";

/**
 * Peringatan di dialog pengguna (PW75; pemilik proyek, 9 Desember 2026):
 * lokasi kerja terpilih bertipe Gudang, tetapi peran terpilih tidak memegang
 * read-dashboard-gudang. Ruang outlet ditolak lokasi kerja (LK3a) dan ruang
 * gudang ditolak izin, sehingga pengguna itu hanya dapat membuka Profil.
 * Tidak menahan simpan. Izin peran dari GET /role berbentuk { id, nama },
 * walau tipenya string, sehingga keduanya diterima.
 */
export function peringatanLokasiKerjaGudang(
  role: Pick<Role, "permissions"> | undefined,
  lokasi: Pick<Lokasi, "tipe"> | undefined,
): boolean {
  if (!role || lokasi?.tipe !== "Gudang") return false;
  const nama = (role.permissions as readonly unknown[]).map((p) =>
    typeof p === "string" ? p : ((p as { nama?: string } | null)?.nama ?? ""),
  );
  return !nama.includes(IZIN.dashboardGudang);
}
