/**
 * Koordinasi refresh sesi antar tab.
 *
 * Backend memutar tokenVersion setiap kali refresh web dijalankan
 * (penggunaDeviceService.refreshToken, cabang web), dan refresh token
 * lama langsung tidak berlaku. Bila dua tab memanggil refresh bersamaan,
 * tab yang kalah akan membawa cookie basi dan terlempar ke login.
 *
 * Karena itu refresh dijalankan satu tab saja, lalu hasilnya disiarkan
 * ke tab lain. Tab lain menunggu siaran itu dan tidak memanggil refresh
 * sendiri. Bila BroadcastChannel tidak tersedia, perilakunya kembali
 * seperti semula: setiap tab refresh sendiri.
 */

import type { HasilPerpanjangan } from "./perpanjang-sesi";

// Nama berganti bersama bentuk pesannya (PW134), agar tab yang masih memuat
// versi lama tidak salah membaca hasil.
const NAMA_KANAL = "tachyon-sesi-2";
const BATAS_TUNGGU_MS = 10_000;

type Pesan =
  | { tipe: "mulai-refresh"; jenis: JenisToken; waktu: number }
  | { tipe: "hasil-refresh"; jenis: JenisToken; hasil: HasilPerpanjangan };

export type JenisToken = "akun" | "pengguna";

const kanal =
  typeof window !== "undefined" && "BroadcastChannel" in window
    ? new BroadcastChannel(NAMA_KANAL)
    : null;

/** Tab lain sedang refresh: jenis token -> waktu mulai. */
const sedangBerjalanDiTabLain = new Map<JenisToken, number>();
/** Penunggu hasil di tab ini. */
const penunggu = new Map<JenisToken, Array<(hasil: HasilPerpanjangan) => void>>();

kanal?.addEventListener("message", (e: MessageEvent<Pesan>) => {
  const pesan = e.data;
  if (pesan.tipe === "mulai-refresh") {
    sedangBerjalanDiTabLain.set(pesan.jenis, pesan.waktu);
    return;
  }
  sedangBerjalanDiTabLain.delete(pesan.jenis);
  const daftar = penunggu.get(pesan.jenis) ?? [];
  penunggu.set(pesan.jenis, []);
  daftar.forEach((selesai) => selesai(pesan.hasil));
});

const masihHangat = (waktu?: number) =>
  waktu !== undefined && Date.now() - waktu < BATAS_TUNGGU_MS;

/**
 * Menjalankan refresh sekali saja di antara seluruh tab.
 *
 * Bila tab lain sedang refresh, fungsi ini menunggu hasilnya. Bila
 * hasilnya tidak datang dalam batas waktu, tab ini mengambil alih agar
 * tidak menggantung selamanya.
 */
export function refreshTerkoordinasi(
  jenis: JenisToken,
  jalankan: () => Promise<HasilPerpanjangan>,
): Promise<HasilPerpanjangan> {
  if (!kanal) return jalankan();

  if (masihHangat(sedangBerjalanDiTabLain.get(jenis))) {
    return new Promise((resolve) => {
      const daftar = penunggu.get(jenis) ?? [];
      const selesai = (hasil: HasilPerpanjangan) => {
        clearTimeout(pewaktu);
        resolve(hasil);
      };
      const pewaktu = setTimeout(() => {
        penunggu.set(
          jenis,
          (penunggu.get(jenis) ?? []).filter((f) => f !== selesai),
        );
        sedangBerjalanDiTabLain.delete(jenis);
        jalankan().then(resolve, () => resolve({ hasil: "terganggu" }));
      }, BATAS_TUNGGU_MS);
      daftar.push(selesai);
      penunggu.set(jenis, daftar);
    });
  }

  kanal.postMessage({ tipe: "mulai-refresh", jenis, waktu: Date.now() } satisfies Pesan);
  return jalankan().then(
    (hasil) => {
      kanal.postMessage({ tipe: "hasil-refresh", jenis, hasil } satisfies Pesan);
      return hasil;
    },
    (e) => {
      kanal.postMessage({ tipe: "hasil-refresh", jenis, hasil: { hasil: "terganggu" } } satisfies Pesan);
      throw e;
    },
  );
}