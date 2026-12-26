"use client";

/**
 * Monitoring absensi harian satu ruang, disaring server lewat lokasi ruang
 * (B183, pemilik proyek 31 Oktober 2026: per lokasi, menggantikan AB4a).
 * Untuk hari ini data dimuat ulang setiap 30 detik, sama dengan masa cache
 * backend. Jawaban 403 tidak diulang, agar pesan izin langsung tampil
 * (keputusan AB3a). Lokasi yang gagal dimuat dilaporkan sebagai galat.
 * aktif false menahan lokasi dan monitoring, misalnya tanpa read-location.
 */
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { absensiApi } from "./api";
import { useLokasiRuang } from "@/features/inventaris/hooks";
import { queryKeys } from "@/lib/queryKeys";
import { keTanggalLokal } from "@/lib/waktu";
import { ulangKecuali4xx } from "@/lib/api/ulang";
import type { JenisFotoAbsen, PayloadAbsenManual, PayloadKoreksiAbsensi } from "@/types/absensi";
import { paramRiwayat, type FilterRiwayat } from "./riwayat";

export function useMonitoringAbsensi(
  tanggal: Date,
  ruang: "outlet" | "gudang",
  { aktif = true }: { aktif?: boolean } = {},
) {
  const lokasi = useLokasiRuang(ruang, { aktif });
  const tanggalStr = keTanggalLokal(tanggal);
  const hariIni = tanggalStr === keTanggalLokal(new Date());
  const kueri = useQuery({
    queryKey: queryKeys.absensi.monitoring(tanggalStr, lokasi.lokasiId ?? ""),
    queryFn: () => absensiApi.monitoring(tanggalStr, lokasi.lokasiId!),
    enabled: aktif && lokasi.lokasiId !== null,
    refetchInterval: hariIni ? 30_000 : false,
    retry: ulangKecuali4xx(3),
  });
  return {
    data: kueri.data,
    isLoading: lokasi.memuat || kueri.isLoading,
    isError: lokasi.gagal || kueri.isError,
    error: kueri.error,
  };
}

/**
 * Rekap absensi satu bulan di lokasi ruang (B358), seperti monitoring:
 * locationID dari useLokasiRuang (keputusan rancangan butir 29), sehingga
 * laman menuntut read-location.
 */
export function useRekapAbsensi(bulan: string, ruang: "outlet" | "gudang") {
  const lokasi = useLokasiRuang(ruang);
  const kueri = useQuery({
    queryKey: queryKeys.absensi.rekap(bulan, lokasi.lokasiId ?? ""),
    queryFn: () => absensiApi.rekap(bulan, lokasi.lokasiId!),
    enabled: lokasi.lokasiId !== null,
    retry: ulangKecuali4xx(3),
  });
  return {
    data: kueri.data,
    lokasiId: lokasi.lokasiId,
    isLoading: lokasi.memuat || kueri.isLoading,
    isError: lokasi.gagal || kueri.isError,
    error: kueri.error,
  };
}

/** Satu halaman riwayat absen di lokasi ruang (RA1a, B420). */
export function useRiwayatAbsensi(filter: FilterRiwayat, halaman: number, ruang: "outlet" | "gudang") {
  const lokasi = useLokasiRuang(ruang);
  const params = paramRiwayat(filter, lokasi.lokasiId ?? "", halaman);
  const kueri = useQuery({
    queryKey: queryKeys.absensi.riwayat(params),
    queryFn: () => absensiApi.riwayat(params),
    enabled: lokasi.lokasiId !== null,
    placeholderData: keepPreviousData,
    retry: ulangKecuali4xx(3),
  });
  return {
    data: kueri.data,
    lokasiId: lokasi.lokasiId,
    isLoading: lokasi.memuat || kueri.isLoading,
    sibuk: kueri.isFetching,
    isError: lokasi.gagal || kueri.isError,
    error: kueri.error,
  };
}

/** Selalu diambil ulang saat dibuka: staf dapat absen pulang dari aplikasi di antaranya. */
export function useDetailAbsensi(id: string) {
  return useQuery({
    queryKey: queryKeys.absensi.detail(id),
    queryFn: () => absensiApi.detail(id),
    staleTime: 0,
    retry: ulangKecuali4xx(3),
  });
}

/**
 * Foto absen sebagai Blob. Kunci memuat jalurnya, yang berganti bila foto
 * diganti. Isinya wajah pegawai dan backend mengirim no-store, sehingga
 * tidak disimpan sesudah dialog ditutup (gcTime 0).
 */
export function useFotoAbsensi(id: string, jenis: JenisFotoAbsen, jalur: string | null) {
  return useQuery({
    queryKey: queryKeys.absensi.foto(id, jenis, jalur ?? ""),
    queryFn: () => absensiApi.foto(id, jenis),
    enabled: jalur !== null,
    staleTime: Infinity,
    gcTime: 0,
    retry: ulangKecuali4xx(3),
  });
}

type Callback = { onSuccess?: () => void; onError?: (err: unknown) => void };

/** Waktu absen menentukan rekap dan monitoring, sehingga seluruh akar absensi dimuat ulang. */
function useMutasiAbsensi<T>(kirim: (nilai: T) => Promise<unknown>, opsi: Callback) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: kirim,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.absensi.semua });
      opsi.onSuccess?.();
    },
    onError: (err) => opsi.onError?.(err),
  });
}

export const useKoreksiAbsensi = (id: string, opsi: Callback = {}) =>
  useMutasiAbsensi((payload: PayloadKoreksiAbsensi) => absensiApi.koreksi(id, payload), opsi);

export const useAbsenManual = (opsi: Callback = {}) =>
  useMutasiAbsensi((payload: PayloadAbsenManual) => absensiApi.manual(payload), opsi);
