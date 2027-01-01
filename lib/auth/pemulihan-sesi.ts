/**
 * Pemulihan sesi saat aplikasi dimuat: token akun dulu, lalu token pengguna.
 *
 * Bila server terganggu, statusnya menjadi "terganggu" dan pemulihan dicoba
 * lagi berkala sampai backend menjawab (PW134). Guard halaman tidak
 * mengalihkan selama itu; yang tampil halaman pesan (components/galat/sesi-terganggu.tsx).
 */

import { bacaSesi, setTokenAkun, setTokenPengguna, tandaiKeluar, tandaiTerganggu } from "./session";
import { perpanjangSesi } from "./perpanjang-sesi";

/** Jeda sebelum percobaan ulang ke-n; percobaan sesudahnya memakai jeda terakhir. */
export const JEDA_COBA_MS = [5_000, 10_000, 20_000, 30_000] as const;

async function pulihkan(): Promise<void> {
  const akun = await perpanjangSesi("akun");
  if (bacaSesi().status === "masuk") return;
  if (akun.hasil === "terganggu") return tandaiTerganggu();
  if (akun.hasil === "token") setTokenAkun(akun.token);

  // Akun admin tidak punya pengguna (keputusan PA1a): pin-refresh pasti
  // gagal, sehingga dilewati dan pemulihan selesai di sini.
  if (akun.hasil === "token" && bacaSesi().akun?.role === "admin") return tandaiKeluar();

  const pengguna = await perpanjangSesi("pengguna");
  // Pengguna keburu masuk lewat formulir selagi pemulihan berjalan.
  if (bacaSesi().status === "masuk") return;
  if (pengguna.hasil === "terganggu") return tandaiTerganggu();
  if (pengguna.hasil === "token") setTokenPengguna(pengguna.token);
  // Ditolak, atau token yang tidak dapat dibaca.
  if (bacaSesi().status !== "masuk") tandaiKeluar();
}

let berjalan: Promise<void> | null = null;

/** Mencoba memulihkan sesi sekali; panggilan bersamaan menunggu percobaan yang sama. */
export function pulihkanSesi(): Promise<void> {
  berjalan ??= pulihkan().finally(() => {
    berjalan = null;
  });
  return berjalan;
}

/**
 * Memulihkan sesi, lalu mengulanginya berkala selama server terganggu dan
 * segera saat jaringan perangkat tersambung lagi. Mengembalikan penghentinya.
 */
export function mulaiPemulihan(): () => void {
  let berhenti = false;
  let percobaan = 0;
  let pewaktu: ReturnType<typeof setTimeout> | undefined;

  const jalan = async () => {
    await pulihkanSesi();
    clearTimeout(pewaktu);
    if (berhenti || bacaSesi().status !== "terganggu") return;
    const jeda = JEDA_COBA_MS[Math.min(percobaan, JEDA_COBA_MS.length - 1)];
    percobaan += 1;
    pewaktu = setTimeout(jalan, jeda);
  };
  const saatTersambung = () => {
    if (bacaSesi().status === "terganggu") void jalan();
  };

  void jalan();
  window.addEventListener("online", saatTersambung);
  return () => {
    berhenti = true;
    clearTimeout(pewaktu);
    window.removeEventListener("online", saatTersambung);
  };
}
