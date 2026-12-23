/**
 * "Nanti saja" berlaku sampai login berikutnya (SY2a): id pengguna yang
 * menunda disimpan di sessionStorage agar muat ulang tidak memunculkan dialog
 * lagi, dan dibuang saat login pengguna berhasil.
 */
const KUNCI = "tachyon.syarat.ditunda";
const pelanggan = new Set<() => void>();
/** Pengganti bila browser menolak sessionStorage. */
let cadangan: string | null = null;

export function bacaTunda(): string | null {
  try {
    return window.sessionStorage.getItem(KUNCI) ?? cadangan;
  } catch {
    return cadangan;
  }
}

function tulis(nilai: string | null) {
  cadangan = nilai;
  try {
    if (nilai) window.sessionStorage.setItem(KUNCI, nilai);
    else window.sessionStorage.removeItem(KUNCI);
  } catch {
    // Cukup di memori.
  }
  pelanggan.forEach((fn) => fn());
}

export const tundaSyarat = (penggunaId: string) => tulis(penggunaId);
export const lupakanTundaSyarat = () => tulis(null);

export function langgananTunda(fn: () => void): () => void {
  pelanggan.add(fn);
  return () => pelanggan.delete(fn);
}
