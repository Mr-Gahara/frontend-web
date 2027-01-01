"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";
import { pelangganApi } from "./api";
import { queryKeys } from "@/lib/queryKeys";
import type {
  BuatPelangganPayload,
  Pelanggan,
  PerbaruiPelangganPayload,
} from "@/types/pelanggan";

/** Callback halaman (toast, dialog). Invalidasi diurus hook. */
type OpsiMutasi<H, V> = Pick<UseMutationOptions<H, Error, V>, "onSuccess" | "onError">;

/**
 * Daftar pelanggan tenant, dengan kunci daftar() tanpa filter (keputusan
 * rancangan butir 12). Dipakai halaman pelanggan, buat penjualan, dan buat
 * reservasi, sehingga ketiganya berbagi satu cache.
 */
export function useDaftarPelanggan() {
  return useQuery({
    queryKey: queryKeys.pelanggan.daftar(),
    queryFn: pelangganApi.daftar,
  });
}

/**
 * Invalidasi akar pelanggan ditunggu sebelum callback halaman, agar dialog
 * baru tertutup setelah daftar termuat ulang.
 */
function useInvalidasiPelanggan() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: queryKeys.pelanggan.semua });
}

export function useBuatPelanggan(opsi: OpsiMutasi<Pelanggan, BuatPelangganPayload> = {}) {
  const invalidasi = useInvalidasiPelanggan();
  return useMutation({
    mutationFn: (payload: BuatPelangganPayload) => pelangganApi.buat(payload),
    onSuccess: async (...args) => {
      await invalidasi();
      opsi.onSuccess?.(...args);
    },
    onError: opsi.onError,
  });
}

export interface PerbaruiPelangganVars {
  id: string;
  payload: PerbaruiPelangganPayload;
}

/**
 * Hasilnya pelanggan tersimpan, yang dibandingkan halaman dengan payload (PD5a).
 * Akar membership ikut diinvalidasi karena daftarnya memuat nama dan nomor HP
 * pelanggan dan segar 5 menit (PW128). Booking tidak perlu: daftarnya selalu
 * dimuat ulang saat halamannya dibuka (features/sesi-booking/hooks.ts).
 */
export function usePerbaruiPelanggan(opsi: OpsiMutasi<Pelanggan, PerbaruiPelangganVars> = {}) {
  const queryClient = useQueryClient();
  const invalidasi = useInvalidasiPelanggan();
  return useMutation({
    mutationFn: ({ id, payload }: PerbaruiPelangganVars) => pelangganApi.perbarui(id, payload),
    onSuccess: async (...args) => {
      await Promise.all([
        invalidasi(),
        queryClient.invalidateQueries({ queryKey: queryKeys.membership.semua }),
      ]);
      opsi.onSuccess?.(...args);
    },
    onError: opsi.onError,
  });
}

/**
 * Akar membership ikut diinvalidasi: daftarnya memuat nama dan nomor HP yang
 * disamarkan backend saat pelanggan dihapus, dan segar 5 menit (PW137).
 */
export function useHapusPelanggan(opsi: OpsiMutasi<unknown, string> = {}) {
  const queryClient = useQueryClient();
  const invalidasi = useInvalidasiPelanggan();
  return useMutation({
    mutationFn: (id: string) => pelangganApi.hapus(id),
    onSuccess: async (...args) => {
      await Promise.all([
        invalidasi(),
        queryClient.invalidateQueries({ queryKey: queryKeys.membership.semua }),
      ]);
      opsi.onSuccess?.(...args);
    },
    onError: opsi.onError,
  });
}
