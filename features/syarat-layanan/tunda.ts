/**
 * "Nanti saja" berlaku sampai login berikutnya (SY2a): id pengguna yang
 * menunda disimpan di localStorage agar muat ulang maupun tab lain tidak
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

export const tundaSyarat = (penggunaId: string) => tulis(penggunaId);
export const lupakanTundaSyarat = () => tulis(null);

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
