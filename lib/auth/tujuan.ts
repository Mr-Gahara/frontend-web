/**
 * Aturan pengalihan guard, sebagai fungsi murni agar teruji unit.
 *
 * Dua jenis sesi: pengguna toko (token akun dan token pengguna) dan admin
 * platform (token akun saja, tanpa pengguna; keputusan PA1a). Status sesi
 * hanya mengikuti token pengguna, sehingga admin yang sudah masuk selalu
 * berstatus "keluar" dan dikenali dari role akunnya.
 */
import type { StatusSesi } from "./session";

/** Pemulihan sesi belum selesai, atau tertunda karena server terganggu (PW134): belum boleh mengalihkan. */
export const sesiBelumPasti = (status: StatusSesi) => status === "memuat" || status === "terganggu";

export interface KeadaanSesi {
  status: StatusSesi;
  adaTokenAkun: boolean;
  adalahAdmin: boolean;
}

/** Tujuan pengalihan guard dashboard; null berarti tetap di halaman. */
export function tujuanGuardDashboard(k: KeadaanSesi): string | null {
  if (k.status !== "keluar") return null;
  if (!k.adaTokenAkun) return "/login";
  return k.adalahAdmin ? "/admin" : "/login/pengguna";
}

/** Tujuan pengalihan guard panel admin; null berarti tetap di halaman. */
export function tujuanGuardAdmin(k: KeadaanSesi): string | null {
  if (sesiBelumPasti(k.status)) return null;
  if (!k.adaTokenAkun) return "/login";
  if (k.adalahAdmin) return null;
  return k.status === "masuk" ? "/dashboard" : "/login/pengguna";
}
/** Ringkasan status setup yang dibaca guard wizard (features/setup/status.ts). */
export interface KeadaanSetup {
  tuntas: boolean;
  ownerTerdaftar: boolean;
}

/** Satu-satunya tujuan kembali yang diterima login pengguna, agar parameter tidak menjadi pengalih terbuka. */
export const KEMBALI_SETUP = "/setup";
export const URL_LOGIN_OWNER_SETUP = `/login/pengguna?kembali=${encodeURIComponent(KEMBALI_SETUP)}`;

/** Tujuan sesudah login pengguna: /setup bila diminta, selain itu dashboard. */
export function tujuanSesudahLoginPengguna(kembali: string | null): string {
  return kembali === KEMBALI_SETUP ? KEMBALI_SETUP : "/dashboard";
}

/**
 * Meneruskan ?kembali=/setup ke halaman lain di jalur login pengguna (reset
 * PIN Owner, OA1a), agar Owner yang sedang setup kembali ke wizard setelah
 * masuk lagi. Nilai selain /setup tidak diteruskan, sama dengan
 * tujuanSesudahLoginPengguna.
 */
export function denganKembali(path: string, kembali: string | null): string {
  return kembali === KEMBALI_SETUP ? `${path}?kembali=${encodeURIComponent(KEMBALI_SETUP)}` : path;
}

/**
 * Tujuan pengalihan guard wizard setup; null berarti tetap di halaman.
 * setup null berarti status setup belum termuat. Setup yang tuntas tidak
 * dibuka lagi; Owner yang sudah terdaftar tetapi belum masuk (browser lain
 * atau cookie habis) masuk lewat login PIN lalu kembali ke wizard.
 */
export function tujuanGuardSetup(k: KeadaanSesi, setup: KeadaanSetup | null): string | null {
  if (sesiBelumPasti(k.status)) return null;
  if (!k.adaTokenAkun) return "/login";
  if (k.adalahAdmin) return "/admin";
  if (!setup) return null;
  if (setup.tuntas) return k.status === "masuk" ? "/dashboard" : "/login/pengguna";
  if (setup.ownerTerdaftar && k.status !== "masuk") return URL_LOGIN_OWNER_SETUP;
  return null;
}

/**
 * Tujuan tombol Buka dashboard di laman utama (LU3a); null berarti
 * pengunjung belum masuk, sehingga Masuk dan Coba gratis yang tampil.
 * Admin platform tidak berstatus "masuk" dan dikenali dari role akunnya.
 */
export function tujuanBukaDashboard(k: KeadaanSesi): string | null {
  if (k.adaTokenAkun && k.adalahAdmin) return "/admin";
  return k.status === "masuk" ? "/dashboard" : null;
}

/**
 * Tujuan pengalihan /login bila sesinya masih berlaku (PW134); null berarti
 * formulir tetap tampil. Token akun wajib ada: sesi pengguna yang pulih tanpa
 * token akun akan dikembalikan ke /login oleh permintaan akun pertama.
 */
export function tujuanLoginAkun(k: KeadaanSesi, ditolak: boolean): string | null {
  return k.adaTokenAkun && !ditolak && !sesiBelumPasti(k.status) ? tujuanBukaDashboard(k) : null;
}
