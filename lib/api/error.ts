/**
 * Error API bertipe.
 *
 * apiClient lama melempar Error biasa berisi pesan gabungan saja, sehingga
 * status HTTP dan daftar errors hilang. Akibatnya pemanggil tidak dapat
 * membedakan 403 izin ditolak dari 403 akun dibekukan, dan 429 tidak dapat
 * ditangani khusus.
 *
 * Bentuk error backend: { status: "error", message, errors? }
 * Sumber: docs/kontrak/README.md bagian 2.3.
 */

export class ApiError extends Error {
  readonly status: number;
  readonly errors: string[];
  readonly code?: string;
  /** Isi errors apa adanya, untuk galat yang membawa data terstruktur (misalnya jadwal yang ditolak, B147). */
  readonly rincian: unknown[];

  constructor(
    status: number,
    message: string,
    errors: string[] = [],
    code?: string,
    rincian: unknown[] = [],
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
    this.code = code;
    this.rincian = rincian;
  }

  /** Pesan siap tampil: daftar errors bila ada, selain itu message. */
  get pesan(): string {
    return this.errors.length ? this.errors.join(", ") : this.message;
  }
}

export const isApiError = (e: unknown): e is ApiError => e instanceof ApiError;

const berstatus = (e: unknown, status: number) =>
  isApiError(e) && e.status === status;

/** 401: sesi berakhir atau diambil alih. Boleh dicoba refresh sekali. */
export const isUnauthorized = (e: unknown) => berstatus(e, 401);

/** 403: izin ditolak, pengguna nonaktif, atau tenant dibekukan. Jangan refresh. */
export const isForbidden = (e: unknown) => berstatus(e, 403);

/** 404: data tidak ada, atau id tidak valid (backend menjawab 404 untuk CastError). */
export const isNotFound = (e: unknown) => berstatus(e, 404);

/** 409: duplikat, atau data masih dipakai entitas lain. */
export const isConflict = (e: unknown) => berstatus(e, 409);

/** 429: terlalu banyak percobaan login. */
export const isRateLimited = (e: unknown) => berstatus(e, 429);

/**
 * Menyarikan pesan dari error apa pun untuk ditampilkan ke pengguna.
 * Dipakai di onError mutation yang masih menerima Error biasa.
 */
export function pesanError(e: unknown, fallback = "Terjadi kesalahan."): string {
  if (isApiError(e)) return e.pesan;
  if (e instanceof Error && e.message) return e.message;
  return fallback;
}
/** Pesan rincian dokumen yang ditolak 403 di luar lokasi kerja pengguna (backend `tolakLuarLokasi`, PW68). */
export const PESAN_DOKUMEN_LUAR_LOKASI_KERJA = "Dokumen ini di luar lokasi kerja Anda.";

/**
 * Pesan laman rincian dokumen yang gagal dimuat: tidak ada (404 atau data
 * kosong), ditolak di luar lokasi kerja (403; memuat ulang tidak akan
 * berhasil), atau galat lain yang layak dicoba lagi (pemilik proyek, PW68).
 */
export function pesanGagalDokumen(e: unknown, teks: { tidakAda: string; gagal: string }): string {
  if (!e || isNotFound(e)) return teks.tidakAda;
  if (isForbidden(e)) return PESAN_DOKUMEN_LUAR_LOKASI_KERJA;
  return teks.gagal;
}
