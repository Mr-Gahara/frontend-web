/**
 * Persetujuan syarat layanan oleh Owner toko (PW109, backend AR117 dan P99).
 * Ketiganya bertoken pengguna dan menjawab bentuk yang sama; selain Owner
 * dijawab 403, sehingga tidak dipanggil untuk peran lain.
 */
import { apiData } from "@/lib/api/client";
import { EP } from "@/lib/api/endpoints";

export interface StatusSyarat {
  /** Null selama server belum mewajibkan persetujuan. */
  versiBerlaku: string | null;
  perluPersetujuan: boolean;
  diingatkanPada: string | null;
  /** diingatkanPada ditambah 14 hari. */
  batasPada: string | null;
  /** Batas sudah lewat menurut jam server. */
  lewatBatas: boolean;
  persetujuanTerakhir: {
    versi: string;
    disetujuiPada: string;
    cara: "daftar" | "owner";
    namaPengguna: string | null;
  } | null;
}

export const syaratApi = {
  status: () => apiData.get<StatusSyarat>(EP.akun.syarat),
  /** Memulai hitungan 14 hari; hanya panggilan pertama per versi yang dicatat. */
  catatPengingat: () => apiData.post<StatusSyarat>(EP.akun.syaratPengingat, {}),
  setujui: (versi: string) => apiData.post<StatusSyarat>(EP.akun.syaratSetujui, { versi }),
};
