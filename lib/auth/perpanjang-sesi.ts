/**
 * Perpanjangan sesi lewat cookie refresh, dipakai lib/apiClient.ts (401 di
 * tengah pemakaian) dan lib/auth/pemulihan-sesi.ts (halaman dimuat).
 *
 * Hasilnya dibedakan (PW134): `ditolak` hanya 401 dan 403, yaitu backend
 * menyatakan sesinya tidak berlaku. Jawaban lain (5xx, 429, isi yang tidak
 * terbaca) dan jaringan putus adalah `terganggu`: sesinya belum tentu
 * berakhir, sehingga tidak boleh diakhiri.
 */

import { ApiError } from "@/lib/api/error";
import { refreshTerkoordinasi, type JenisToken } from "./sessionChannel";

export type HasilPerpanjangan =
  | { hasil: "token"; token: string }
  | { hasil: "ditolak" }
  | { hasil: "terganggu" };

const PERMINTAAN: Record<JenisToken, { url: string; body?: string; baca: (isi: unknown) => unknown }> = {
  akun: {
    url: "/api/akun/auth/refreshtoken",
    baca: (isi) => (isi as { accessToken?: unknown } | null)?.accessToken,
  },
  pengguna: {
    url: "/api/pengguna/pin-refresh",
    // Body kosong wajib: backend menjawab 500 bila req.body undefined.
    body: "{}",
    baca: (isi) => (isi as { data?: { accessToken?: unknown } } | null)?.data?.accessToken,
  },
};

async function mintaToken(jenis: JenisToken): Promise<HasilPerpanjangan> {
  const { url, body, baca } = PERMINTAAN[jenis];
  try {
    const res = await fetch(url, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json", "ngrok-skip-browser-warning": "true" },
      body,
    });
    if (res.status === 401 || res.status === 403) return { hasil: "ditolak" };
    if (!res.ok) return { hasil: "terganggu" };
    const token = baca(await res.json());
    return typeof token === "string" && token ? { hasil: "token", token } : { hasil: "terganggu" };
  } catch {
    return { hasil: "terganggu" };
  }
}

/** Perpanjangan yang sedang berjalan di tab ini; permintaan bersamaan menunggu hasil yang sama. */
const berjalan = new Map<JenisToken, Promise<HasilPerpanjangan>>();

/** Memperpanjang sesi sekali saja di antara seluruh permintaan dan tab. Tidak pernah melempar. */
export function perpanjangSesi(jenis: JenisToken): Promise<HasilPerpanjangan> {
  const ada = berjalan.get(jenis);
  if (ada) return ada;
  const janji = refreshTerkoordinasi(jenis, () => mintaToken(jenis)).finally(() => berjalan.delete(jenis));
  berjalan.set(jenis, janji);
  return janji;
}

/** Galat permintaan yang gagal karena sesinya belum dapat diperpanjang; statusnya 503 agar tidak dibaca sebagai sesi berakhir. */
export const galatSesiTerganggu = () =>
  new ApiError(503, "Server sedang terganggu. Coba lagi beberapa saat lagi.");
