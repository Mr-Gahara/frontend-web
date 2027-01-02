"use client";

import { useSyncExternalStore } from "react";

/**
 * Tahun di HTML yang dibangun, dan tahun terendah yang ditampilkan. Ditulis
 * tetap agar sama di server dan saat hidrasi; tidak perlu diganti tiap tahun.
 */
export const TAHUN_TERENDAH = 2027;

const tanpaLangganan = () => () => {};
const tahunKlien = () => Math.max(TAHUN_TERENDAH, new Date().getFullYear());
const tahunServer = () => TAHUN_TERENDAH;

/**
 * Baris hak cipta di kaki laman utama dan KerangkaPublik (PW142). Kedua laman
 * dibangun statis, sehingga tahun berjalan dibaca di browser pengunjung: tahun
 * yang dihitung saat build basi bila tidak ada rilis sesudah tahun baru.
 */
export function HakCipta() {
  const tahun = useSyncExternalStore(tanpaLangganan, tahunKlien, tahunServer);
  return <span>© {tahun} Tachyon POS. Hak cipta dilindungi.</span>;
}
