import * as z from "zod";

/** Batas panjang nama kategori beban di backend (`MAKS_NAMA`, B393). */
export const MAKS_NAMA_KATEGORI_BEBAN = 50;

/**
 * Skema tambah dan ganti nama kategori beban. Nama dipangkas dan wajib,
 * paling panjang 50 karakter sesudah dipangkas, sama dengan validator dan
 * model backend (B393, AR69). Keunikan per toko diperiksa backend.
 */
export const skemaKategoriBeban = z.object({
  namaKategori: z
    .string()
    .trim()
    .min(1, "Nama kategori wajib diisi.")
    .max(MAKS_NAMA_KATEGORI_BEBAN, `Nama kategori maksimal ${MAKS_NAMA_KATEGORI_BEBAN} karakter.`),
});

export type IsianKategoriBeban = z.infer<typeof skemaKategoriBeban>;
