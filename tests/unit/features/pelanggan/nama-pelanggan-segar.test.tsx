import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { pelangganApi } from "@/features/pelanggan/api";
import { useHapusPelanggan, usePerbaruiPelanggan } from "@/features/pelanggan/hooks";
import { queryKeys } from "@/lib/queryKeys";

/* Ubah dan hapus pelanggan ikut menyegarkan daftar member (PW128, PW137) dan penjualan (PW139). */
const KUNCI = {
  pelanggan: queryKeys.pelanggan.daftar(),
  membership: queryKeys.membership.daftar(),
  daftarPenjualan: queryKeys.penjualan.daftar({ page: "1" }),
  detailPenjualan: queryKeys.penjualan.detail("j-1"),
  produk: queryKeys.produk.daftar(),
};
const SEGAR = { pelanggan: false, membership: false, daftarPenjualan: false, detailPenjualan: false, produk: false };
const SESUDAH = { pelanggan: true, membership: true, daftarPenjualan: true, detailPenjualan: true, produk: false };

function useUbahUji(onSuccess: () => void) {
  const m = usePerbaruiPelanggan({ onSuccess });
  return { jalankan: () => m.mutate({ id: "p-1", payload: { namaPelanggan: "Baru" } }), gagal: m.isError };
}

function useHapusUji(onSuccess: () => void) {
  const m = useHapusPelanggan({ onSuccess });
  return { jalankan: () => m.mutate("p-1"), gagal: m.isError };
}

const PERKARA = [
  { nama: "usePerbaruiPelanggan", metode: "perbarui" as const, useUji: useUbahUji },
  { nama: "useHapusPelanggan", metode: "hapus" as const, useUji: useHapusUji },
];

function siapkan(useUji: typeof useUbahUji) {
  const klien = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  for (const kunci of Object.values(KUNCI)) klien.setQueryData(kunci, []);
  const basi = () =>
    Object.fromEntries(Object.entries(KUNCI).map(([nama, kunci]) => [nama, klien.getQueryState(kunci)?.isInvalidated]));
  const saatSukses = vi.fn();
  const { result } = renderHook(() => useUji(() => saatSukses(basi())), {
    wrapper: ({ children }: { children: ReactNode }) => <QueryClientProvider client={klien}>{children}</QueryClientProvider>,
  });
  return { basi, saatSukses, result };
}

afterEach(() => vi.restoreAllMocks());

describe.each(PERKARA)("$nama", ({ metode, useUji }) => {
  it("berhasil: pelanggan, membership, dan penjualan dibatalkan sebelum callback halaman", async () => {
    vi.spyOn(pelangganApi, metode).mockResolvedValue({} as never);
    const { saatSukses, result } = siapkan(useUji);
    act(() => result.current.jalankan());
    await waitFor(() => expect(saatSukses).toHaveBeenCalled());
    expect(saatSukses).toHaveBeenCalledExactlyOnceWith(SESUDAH);
  });

  it("gagal: tidak ada yang dibatalkan dan callback tidak dipanggil", async () => {
    vi.spyOn(pelangganApi, metode).mockRejectedValue(new Error("uji"));
    const { basi, saatSukses, result } = siapkan(useUji);
    act(() => result.current.jalankan());
    await waitFor(() => expect(result.current.gagal).toBe(true));
    expect(basi()).toEqual(SEGAR);
    expect(saatSukses).not.toHaveBeenCalled();
  });
});
