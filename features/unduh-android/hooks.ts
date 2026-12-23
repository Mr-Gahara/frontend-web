"use client";

import { useQuery } from "@tanstack/react-query";
import { ApiError } from "@/lib/api/error";
import { ulangKecuali4xx } from "@/lib/api/ulang";
import { queryKeys } from "@/lib/queryKeys";
import { bacaVersiAndroid, PATH_VERSI_ANDROID, type VersiAndroid } from "./versi";

/** Isi versi.json terbaca tetapi tidak memenuhi syarat tampil; tidak diulang. */
export class GalatIsiVersi extends Error {
  constructor() {
    super("Isi versi.json tidak sah");
    this.name = "GalatIsiVersi";
  }
}

const ulang = ulangKecuali4xx(1);

/**
 * Info versi dibaca di browser setiap halaman dibuka, dari asal yang sama
 * dan tanpa cache (PW95 butir 2): di dev dan e2e tidak ada Caddy, dan
 * container standalone tidak perlu memanggil domain publiknya sendiri.
 * 404 (folder unduhan masih kosong) tidak diulang (keputusan rancangan 40).
 */
export function useVersiAndroid() {
  return useQuery<VersiAndroid>({
    queryKey: queryKeys.unduhAndroid.versi(),
    queryFn: async () => {
      const res = await fetch(PATH_VERSI_ANDROID, { cache: "no-store" });
      if (!res.ok) {
        // Isi yang tidak dibaca membuat browser menganggap permintaannya masih berjalan.
        await res.body?.cancel().catch(() => undefined);
        throw new ApiError(res.status, `versi.json dijawab ${res.status}`);
      }
      let json: unknown;
      try {
        json = await res.json();
      } catch {
        throw new GalatIsiVersi();
      }
      const versi = bacaVersiAndroid(json, window.location.origin);
      if (!versi) throw new GalatIsiVersi();
      return versi;
    },
    staleTime: 0,
    retry: (percobaan, galat) => !(galat instanceof GalatIsiVersi) && ulang(percobaan, galat),
  });
}
