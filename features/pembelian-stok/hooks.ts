"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { isNotFound } from "@/lib/api/error";
import { queryKeys } from "@/lib/queryKeys";
import type {
  PayloadBuatPembelianStok,
  PayloadUbahPembelianStok,
  PembelianStokTersimpan,
} from "@/types/pembelianStok";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { pesanError } from "@/lib/api/error";
import { pembelianStokApi } from "./api";
import { ruangDariPembelian, urlDetailPembelian } from "./ruang";
import { BATAS_SUPPLIER_TERATAS } from "./ringkasan";
import { ulangKecuali4xx } from "@/lib/api/ulang";

/** Callback halaman untuk toast, dialog, dan navigasi (keputusan rancangan butir 13). */
type Callback<T = void> = { onSuccess?: (hasil: T) => void; onError?: (err: unknown) => void };

/**
 * Satu halaman daftar pembelian (B103). params disusun paramDaftarPembelian;
 * null berarti lokasi ruang belum diketahui, sehingga belum ada permintaan.
 * Data halaman sebelumnya dipertahankan selama halaman berikutnya dimuat.
 */
export function useDaftarPembelianStok(params: Record<string, string> | null) {
  return useQuery({
    queryKey: queryKeys.pembelianStok.daftar(params ?? undefined),
    queryFn: () => pembelianStokApi.daftar(params ?? {}),
    enabled: params !== null,
    placeholderData: keepPreviousData,
  });
}

/**
 * Ringkasan Belanja Stok di Keuangan dari GET /pembelianstok/ringkasan
 * (B117), dengan filter yang sama dengan daftar. page dan limit hanya
 * memotong daftar supplier, sehingga hanya supplier teratas yang diminta.
 * Berada di bawah akar pembelianStok, sehingga catat, ubah, dan hapus ikut
 * memperbaruinya. Hasil sebelumnya dipertahankan selama filter baru dimuat.
 */
export function useRingkasanBelanjaStok(filter: Record<string, string>) {
  return useQuery({
    queryKey: queryKeys.pembelianStok.ringkasan(filter),
    queryFn: () => pembelianStokApi.ringkasan({ ...filter, page: "1", limit: String(BATAS_SUPPLIER_TERATAS) }),
    placeholderData: keepPreviousData,
  });
}

/**
 * Detail pembelian. Dimuat ulang setiap halaman dibuka, karena form ubah
 * memakai datanya sebagai nilai awal (keputusan rancangan butir 8), dan
 * tidak diulang saat 404.
 */
export function usePembelianStok(id: string) {
  return useQuery({
    queryKey: queryKeys.pembelianStok.detail(id),
    queryFn: () => pembelianStokApi.detail(id),
    refetchOnMount: "always",
    retry: ulangKecuali4xx(3),
  });
}

/**
 * Mencatat dan menghapus pembelian mengubah stok, jurnal stok, dan riwayat
 * bahan baku (bahan yang pernah dibeli tidak dapat dihapus), serta saldo dan
 * buku mutasi akun kas (P64, B281, B282), sehingga akar inventory,
 * jurnalStok, bahanBaku, dan akunKas ikut diinvalidasi bersama akar
 * pembelian (keputusan rancangan butir 3). Mengubah info hanya menyentuh
 * pembelian.
 */
function useInvalidasiPembelian(ikutStok: boolean) {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.pembelianStok.semua }),
      ...(ikutStok
        ? [
            queryClient.invalidateQueries({ queryKey: queryKeys.inventory.semua }),
            queryClient.invalidateQueries({ queryKey: queryKeys.jurnalStok.semua }),
            queryClient.invalidateQueries({ queryKey: queryKeys.bahanBaku.semua }),
            queryClient.invalidateQueries({ queryKey: queryKeys.akunKas.semua }),
          ]
        : []),
    ]);
}

/** Invalidasi ditunggu sebelum callback, agar daftar sudah termuat ulang saat halaman berpindah. */
export function useBuatPembelianStok(opsi: Callback<PembelianStokTersimpan> = {}) {
  const invalidasi = useInvalidasiPembelian(true);
  return useMutation({
    mutationFn: (payload: PayloadBuatPembelianStok) => pembelianStokApi.buat(payload),
    onSuccess: async (hasil) => {
      await invalidasi();
      opsi.onSuccess?.(hasil);
    },
    onError: (err) => opsi.onError?.(err),
  });
}

export function usePerbaruiPembelianStok(opsi: Callback = {}) {
  const invalidasi = useInvalidasiPembelian(false);
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: PayloadUbahPembelianStok }) =>
      pembelianStokApi.perbarui(id, payload),
    onSuccess: async () => {
      await invalidasi();
      opsi.onSuccess?.();
    },
    onError: (err) => opsi.onError?.(err),
  });
}

/**
 * Callback dijalankan lebih dulu, seperti useHapusAkun, agar detail yang
 * baru dihapus tidak sempat dimuat ulang dan tampil sebagai tidak
 * ditemukan; invalidasi berjalan sesudahnya.
 */
export function useHapusPembelianStok(opsi: Callback = {}) {
  const invalidasi = useInvalidasiPembelian(true);
  return useMutation({
    mutationFn: (id: string) => pembelianStokApi.hapus(id),
    onSuccess: async () => {
      opsi.onSuccess?.();
      await invalidasi();
    },
    onError: (err) => opsi.onError?.(err),
  });
}
/**
 * Membuka detail pembelian dari tempat yang hanya tahu id-nya, misalnya
 * mutasi kas PEMBELIAN (PS10a): detail dimuat lebih dulu untuk mengetahui
 * ruang lokasi penerimanya, lalu halaman detail di ruang itu dibuka.
 */
export function useBukaPembelian() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const [memuat, setMemuat] = useState(false);
  const buka = async (id: string) => {
    setMemuat(true);
    try {
      const pembelian = await queryClient.fetchQuery({
        queryKey: queryKeys.pembelianStok.detail(id),
        queryFn: () => pembelianStokApi.detail(id),
        staleTime: 0,
      });
      router.push(urlDetailPembelian(ruangDariPembelian(pembelian), id));
    } catch (e) {
      toast.error("Pembelian tidak dapat dibuka", {
        description: isNotFound(e) ? "Pembelian ini sudah dihapus." : pesanError(e, "Gagal memuat pembelian."),
      });
    } finally {
      setMemuat(false);
    }
  };
  return { buka, memuat };
}
