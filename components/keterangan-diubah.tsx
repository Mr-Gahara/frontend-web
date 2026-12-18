import { keteranganDiubah } from "@/lib/format";
import { cn } from "@/lib/utils";

interface Props {
  oleh: { nama: string | null } | null | undefined;
  pada: string | null | undefined;
  className?: string;
}

/**
 * Satu baris "Terakhir diubah oleh <nama>, <waktu>" (PW104, keputusan Nizar
 * di frontend-web#47). Tidak tampil bila backend belum mencatat pelakunya.
 */
export function KeteranganDiubah({ oleh, pada, className }: Props) {
  const teks = keteranganDiubah(oleh, pada);
  if (!teks) return null;
  return <p className={cn("text-kecil font-medium text-navy/60", className)}>{teks}</p>;
}
