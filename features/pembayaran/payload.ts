import type { PembatalanPembayaranRequest, PembayaranRequest } from "@/types/pembayaran";
import type { MetodePembayaran } from "@/types/metodePembayaran";
import type { PerangkatKasir } from "@/types/sesiKasir";

/** Nominal dari isian berformat rupiah; null bila tidak ada angka. */
export function nominalDariTeks(teks: string): number | null {
  const n = parseInt(teks.replace(/\D/g, ""), 10);
  return Number.isNaN(n) ? null : n;
}

/**
 * Keterangan akun kas tujuan untuk metode terpilih. Sejak backend 465b438
 * pembayaran selalu masuk ke akun kas milik metodenya, sehingga form hanya
 * menampilkannya.
 */
export function teksAkunTujuan(metode: Pick<MetodePembayaran, "akunKas"> | undefined): string {
  if (!metode) return "Pilih metode pembayaran lebih dulu.";
  const akun = metode.akunKas;
  if (!akun?.namaAkun) return "-";
  return akun.nomorAkun ? `${akun.namaAkun} (${akun.nomorAkun})` : akun.namaAkun;
}

/**
 * Payload PUT /pembayaran/:id untuk membatalkan pembayaran. Alasan opsional
 * (keputusan PB5a) dikirim sebagai alasanVoid sejak backend yoga 8fad4c0,
 * sehingga catatan asli pembayaran tetap terbaca di riwayat; backend juga
 * menyalinnya ke keterangan mutasi kas.
 */
export function susunPayloadBatalPembayaran(alasan: string): PembatalanPembayaranRequest {
  const alasanVoid = alasan.trim();
  return alasanVoid ? { status: "VOID", alasanVoid } : { status: "VOID" };
}

export interface IsianPembayaran {
  penjualanID: string;
  metodePembayaranID: string;
  jumlahBayarStr: string;
  catatan: string;
  /** Uang tunai dari pelanggan (UT1a); "" bila tidak diisi. */
  uangDiterimaStr?: string;
  /** Metode terpilih berkategori tunai; uang diterima hanya dikirim untuk tunai. */
  tunai?: boolean;
}

/**
 * Uang diterima yang dikirim: hanya untuk metode tunai dan bila diisi
 * (opsional, UT1a); selain itu null, sehingga tidak dikirim.
 */
export function uangDiterimaDikirim(isian: Pick<IsianPembayaran, "uangDiterimaStr" | "tunai">): number | null {
  if (!isian.tunai) return null;
  return nominalDariTeks(isian.uangDiterimaStr ?? "");
}

/**
 * Kembalian untuk tampilan form (UT3a), dihitung sama dengan backend
 * (uangDiterima - jumlahBayar); null bila uang diterima tidak diisi atau
 * kurang dari jumlah bayar.
 */
export function kembalianPembayaran(uangDiterima: number | null, jumlahBayar: number): number | null {
  if (uangDiterima === null || uangDiterima < jumlahBayar) return null;
  return uangDiterima - jumlahBayar;
}

/** Keterangan riwayat pembayaran tunai (UT4a); null bila uang diterima tidak tercatat. */
export function teksUangDiterima(
  p: { uangDiterima: number | null; kembalian: number | null },
  formatRupiah: (angka: number) => string,
): string | null {
  if (p.uangDiterima === null || p.uangDiterima === undefined) return null;
  return `Diterima ${formatRupiah(p.uangDiterima)} · Kembali ${formatRupiah(p.kembalian ?? 0)}`;
}

/**
 * Pesan validasi form pembayaran, atau null bila sah. Urutan dan teks pesan
 * sama dengan halaman lama, karena spec pembayaran memeriksanya. sisaTagihan
 * null berarti penjualan belum termuat, sehingga batas atas tidak diperiksa.
 */
export function validasiPembayaran(
  isian: Pick<IsianPembayaran, "metodePembayaranID" | "jumlahBayarStr" | "uangDiterimaStr" | "tunai">,
  sisaTagihan: number | null,
  formatRupiah: (angka: number) => string,
): string | null {
  if (!isian.metodePembayaranID) return "Silakan pilih Metode Pembayaran.";
  const nominal = nominalDariTeks(isian.jumlahBayarStr);
  if (nominal === null || nominal <= 0) return "Jumlah pembayaran tidak valid.";
  if (sisaTagihan !== null && nominal > sisaTagihan) {
    return `Jumlah bayar tidak boleh melebihi sisa tagihan (${formatRupiah(sisaTagihan)}).`;
  }
  const uangDiterima = uangDiterimaDikirim(isian);
  if (uangDiterima !== null && uangDiterima < nominal) {
    return "Uang diterima tidak boleh kurang dari jumlah bayar.";
  }
  return null;
}

/**
 * Payload POST /pembayaran. status dan akunKasID tidak dikirim: sejak backend
 * 465b438 keduanya diatur server (akun kas diambil dari metode) dan
 * mengirimnya ditolak 400. tanggalBayar wajib untuk PAID dan tidak boleh
 * mendahului tanggal transaksi.
 */
export function susunPayloadPembayaran(isian: IsianPembayaran, sekarang: Date): PembayaranRequest {
  const catatan = isian.catatan.trim();
  const uangDiterima = uangDiterimaDikirim(isian);
  return {
    penjualanID: isian.penjualanID,
    metodePembayaranID: isian.metodePembayaranID,
    jumlahBayar: nominalDariTeks(isian.jumlahBayarStr) ?? 0,
    tanggalBayar: sekarang.toISOString(),
    ...(catatan ? { catatan } : {}),
    // Hanya metode tunai dan bila diisi (UT1a); kembalian dihitung server.
    ...(uangDiterima !== null ? { uangDiterima } : {}),
  };
}

/**
 * Metode tunai yang akun kasnya laci mesin kasir. Tunai ke laci itu hanya
 * diterima lewat sesi kasirnya yang terbuka, sehingga dari web ditolak 409
 * (K-10, B325). Hanya dapat dikenali pemegang kelola-perangkat-kasir, yang
 * dapat membaca daftar mesin kasir; selain itu pesan 409 tampil lewat toast
 * (PB15a, pemilik proyek 16 November 2026).
 */
export function metodeLaciMesinKasir(
  metode: Pick<MetodePembayaran, "kategori" | "akunKas">,
  mesin: readonly Pick<PerangkatKasir, "akunKasID">[],
): boolean {
  const akunKasID = metode.akunKas?.id;
  return metode.kategori === "tunai" && !!akunKasID && mesin.some((m) => m.akunKasID === akunKasID);
}

/** Inti pesan 409 backend (K-10), dipilih pemilik proyek 16 November 2026 (PB15a). */
export const KETERANGAN_METODE_LACI =
  "Laci mesin kasir. Buka kasir di perangkatnya lalu terima tunai di sana, atau pilih metode lain.";
