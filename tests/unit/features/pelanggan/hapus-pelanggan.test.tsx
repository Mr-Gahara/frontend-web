import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { pelangganApi } from "@/features/pelanggan/api";
import { useHapusPelanggan } from "@/features/pelanggan/hooks";
import { queryKeys } from "@/lib/queryKeys";

/* Hapus pelanggan ikut menyegarkan daftar member (PW137). */
function siapkan() {
  const klien = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  klien.setQueryData(queryKeys.pelanggan.daftar(), []);
  klien.setQueryData(queryKeys.membership.daftar(), []);
  const basi = () => ({
    pelanggan: klien.getQueryState(queryKeys.pelanggan.daftar())?.isInvalidated,
    membership: klien.getQueryState(queryKeys.membership.daftar())?.isInvalidated,
  });
  const saatSukses = vi.fn();
  const { result } = renderHook(() => useHapusPelanggan({ onSuccess: () => saatSukses(basi()) }), {
    wrapper: ({ children }: { children: ReactNode }) => <QueryClientProvider client={klien}>{children}</QueryClientProvider>,
  });
  return { basi, saatSukses, result };
}

afterEach(() => vi.restoreAllMocks());

describe("useHapusPelanggan", () => {
  it("berhasil: pelanggan dan membership dibatalkan sebelum callback halaman", async () => {
    vi.spyOn(pelangganApi, "hapus").mockResolvedValue(undefined as never);
    const { saatSukses, result } = siapkan();
    await act(() => result.current.mutateAsync("p-1"));
    expect(saatSukses).toHaveBeenCalledExactlyOnceWith({ pelanggan: true, membership: true });
  });

  it("gagal: tidak ada yang dibatalkan dan callback tidak dipanggil", async () => {
    vi.spyOn(pelangganApi, "hapus").mockRejectedValue(new Error("uji"));
    const { basi, saatSukses, result } = siapkan();
    act(() => result.current.mutate("p-1"));
    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(basi()).toEqual({ pelanggan: false, membership: false });
    expect(saatSukses).not.toHaveBeenCalled();
  });
});
