"use client";

import { useSyncExternalStore } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { LEVEL_OWNER } from "@/features/akun-toko/izin";
import { VERSI_SYARAT } from "@/features/legal/berlaku";
import { useLevelPenggunaAktif } from "@/features/role/hooks";
import { useHariIni } from "@/hooks/use-hari-ini";
import { useSession } from "@/lib/auth/useSession";
import { queryKeys } from "@/lib/queryKeys";
import { syaratApi, type StatusSyarat } from "./api";
import { keadaanSyarat } from "./keadaan";
import { bacaTunda, langgananTunda, tundaBerlaku } from "./tunda";

/** Keadaan persetujuan syarat pengguna yang masuk; selain Owner selalu bebas tanpa permintaan. */
export function useSyaratLayanan() {
  const { sudahMasuk, pengguna } = useSession();
  const level = useLevelPenggunaAktif();
  const aktif = VERSI_SYARAT !== null && sudahMasuk && level >= LEVEL_OWNER;
  const kueri = useQuery({ queryKey: queryKeys.syaratLayanan.status(), queryFn: syaratApi.status, enabled: aktif });
  const tersimpan = useSyncExternalStore(langgananTunda, bacaTunda, () => null);
  const hariIni = useHariIni();
  const keadaan = keadaanSyarat({
    aktif,
    versiWeb: VERSI_SYARAT,
    status: kueri.data,
    gagal: kueri.isError,
    ditunda: !!pengguna && tundaBerlaku(tersimpan, pengguna.id, kueri.data?.batasPada ?? null, hariIni),
  });
  return { keadaan, status: kueri.data, penggunaId: pengguna?.id ?? null };
}

/**
 * Jawaban kedua POST sebentuk status, sehingga langsung menjadi isi cache.
 * Jawaban pengingat yang datang terlambat tidak menimpa persetujuan yang
 * sudah tersimpan untuk versi yang sama.
 */
function useSimpanStatus() {
  const queryClient = useQueryClient();
  return (baru: StatusSyarat) =>
    queryClient.setQueryData<StatusSyarat>(queryKeys.syaratLayanan.status(), (lama) =>
      lama && !lama.perluPersetujuan && lama.versiBerlaku === baru.versiBerlaku ? lama : baru,
    );
}

export function useCatatPengingatSyarat() {
  return useMutation({ mutationFn: syaratApi.catatPengingat, onSuccess: useSimpanStatus() });
}

export function useSetujuiSyarat() {
  return useMutation({ mutationFn: syaratApi.setujui, onSuccess: useSimpanStatus() });
}
