import { keTanggalLokal } from "@/lib/waktu";

/**
 * "Nanti saja" berlaku sampai login berikutnya (SY2a), kecuali di 3 hari
 * terakhir yang diingatkan lagi sekali sehari (SY4a). Id pengguna dan hari
 * menundanya disimpan di localStorage agar muat ulang maupun tab lain tidak
 * memunculkan dialog lagi, dan dibuang saat login pengguna berhasil.
 */
const KUNCI = "tachyon.syarat.ditunda";
const pelanggan = new Set<() => void>();
/** Pengganti bila browser menolak localStorage. */
let cadangan: string | null = null;

export function bacaTunda(): string | null {
  try {
    return window.localStorage.getItem(KUNCI) ?? cadangan;
  } catch {
    return cadangan;
  }
}

function tulis(nilai: string | null) {
  cadangan = nilai;
  try {
    if (nilai) window.localStorage.setItem(KUNCI, nilai);
    else window.localStorage.removeItem(KUNCI);
  } catch {
    // Cukup di memori.
  }
  pelanggan.forEach((fn) => fn());
}

export const tundaSyarat = (penggunaId: string) => tulis(`${penggunaId}|${keTanggalLokal(new Date())}`);
export const lupakanTundaSyarat = () => tulis(null);

const HARI_MS = 86_400_000;
/** Lama pengingat harian menjelang batas, tanggal batasnya ikut dihitung (SY4a). */
const HARI_PENGINGAT_AKHIR = 3;

/** Apakah "Nanti saja" yang tersimpan masih menutup dialog bagi pengguna ini pada `hariIni` ("YYYY-MM-DD"). */
export function tundaBerlaku(tersimpan: string | null, penggunaId: string, batasPada: string | null, hariIni: string): boolean {
  const [id, hariTunda] = tersimpan?.split("|") ?? [];
  if (id !== penggunaId) return false;
  if (!batasPada) return true;
  const awal = keTanggalLokal(new Date(new Date(batasPada).getTime() - (HARI_PENGINGAT_AKHIR - 1) * HARI_MS));
  // Lebih baru dari hariIni: menunda lewat tengah malam selagi useHariIni belum berganti.
  return hariIni < awal || hariTunda >= hariIni;
}

export function langgananTunda(fn: () => void): () => void {
  pelanggan.add(fn);
  // Tab lain yang dialognya masih terbuka ikut menutup.
  const dariTabLain = (e: StorageEvent) => {
    if (e.key === KUNCI) fn();
  };
  window.addEventListener("storage", dariTabLain);
  return () => {
    pelanggan.delete(fn);
    window.removeEventListener("storage", dariTabLain);
  };
}
