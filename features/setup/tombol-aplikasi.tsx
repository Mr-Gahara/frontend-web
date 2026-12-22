import Link from "next/link";
import { Download } from "lucide-react";
import { KELAS_TOMBOL_KEDUA } from "./gaya";

/** Laman unduhan aplikasi Android (PW95). */
export const PATH_UNDUH = "/unduh";

/**
 * "Unduh aplikasi Android" ke /unduh di semua perangkat (PW91, keputusan
 * Nizar 21 Desember 2026). Intent "Buka aplikasi" belum dipasang: aplikasi
 * belum punya intent-filter BROWSABLE, sehingga Chrome selalu membuka alamat
 * cadangan (tinjauan Yoga di PR #52; tiket mobile frontend-flutter#82).
 */
export function TombolAplikasi() {
  return (
    <Link href={PATH_UNDUH} className={KELAS_TOMBOL_KEDUA + " gap-2 self-start"}>
      <Download className="h-5 w-5" aria-hidden="true" />
      Unduh aplikasi Android
    </Link>
  );
}
