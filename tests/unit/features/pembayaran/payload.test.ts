import { describe, expect, it } from "vitest";
import {
  kembalianPembayaran,
  metodeLaciMesinKasir,
  nominalDariTeks,
  susunPayloadBatalPembayaran,
  susunPayloadPembayaran,
  teksAkunTujuan,
  teksUangDiterima,
  uangDiterimaDikirim,
  validasiPembayaran,
} from "@/features/pembayaran/payload";
import { akunKasAktif } from "@/features/akun-kas/filter";
import { metodeAktif } from "@/features/metode-pembayaran/filter";
import type { AkunKas } from "@/types/akunKas";
import type { MetodePembayaran } from "@/types/metodePembayaran";

const rupiah = (n: number) => `Rp${n}`;
const isianSah = { metodePembayaranID: "m1", jumlahBayarStr: "Rp 50.000" };

function akun(id: string, status: AkunKas["status"]): AkunKas {
  return {
    id,
    tenantID: "t",
    namaAkun: "Kas " + id,
    nomorAkun: "",
    saldo: 0,
    tipeAkun: "Kas Fisik",
    status,
    keterangan: null,
    createdAt: "",
    updatedAt: "",
  };
}

function metode(id: string, isActive: boolean): MetodePembayaran {
  return {
    id,
    tenantID: "t",
    akunKas: null,
    namaPembayaran: "Metode " + id,
    kategori: "tunai",
    isActive,
    createdAt: "",
    updatedAt: "",
  };
}

describe("nominalDariTeks", () => {
  it("mengambil angka dari isian berformat rupiah", () => {
    expect(nominalDariTeks("Rp 50.000")).toBe(50000);
    expect(nominalDariTeks("")).toBeNull();
  });
});

describe("validasiPembayaran", () => {
  it("memeriksa metode lalu nominal, dengan pesan halaman lama", () => {
    expect(validasiPembayaran({ ...isianSah, metodePembayaranID: "" }, 100000, rupiah)).toBe(
      "Silakan pilih Metode Pembayaran.",
    );
    expect(validasiPembayaran({ ...isianSah, jumlahBayarStr: "" }, 100000, rupiah)).toBe(
      "Jumlah pembayaran tidak valid.",
    );
    expect(validasiPembayaran({ ...isianSah, jumlahBayarStr: "0" }, 100000, rupiah)).toBe(
      "Jumlah pembayaran tidak valid.",
    );
  });

  it("menolak nominal di atas sisa tagihan dan menerima yang sah", () => {
    expect(validasiPembayaran(isianSah, 40000, rupiah)).toBe(
      "Jumlah bayar tidak boleh melebihi sisa tagihan (Rp40000).",
    );
    expect(validasiPembayaran(isianSah, 50000, rupiah)).toBeNull();
  });

  it("tidak memeriksa batas atas selama penjualan belum termuat", () => {
    expect(validasiPembayaran(isianSah, null, rupiah)).toBeNull();
  });
});

describe("susunPayloadPembayaran", () => {
  const sekarang = new Date("2026-09-24T04:00:00.000Z");

  it("tanpa status (K2a), dengan tanggalBayar ISO dan nominal angka", () => {
    const payload = susunPayloadPembayaran(
      { penjualanID: "p1", ...isianSah, catatan: "" },
      sekarang,
    );
    expect(payload).toEqual({
      penjualanID: "p1",
      metodePembayaranID: "m1",
      jumlahBayar: 50000,
      tanggalBayar: "2026-09-24T04:00:00.000Z",
    });
    expect(payload).not.toHaveProperty("status");
  });

  it("catatan dipangkas, dan catatan kosong tidak dikirim", () => {
    const payload = susunPayloadPembayaran(
      { penjualanID: "p1", ...isianSah, catatan: "  DP 50%  " },
      sekarang,
    );
    expect(payload.catatan).toBe("DP 50%");
  });
});

describe("teksAkunTujuan", () => {
  it("akun kas tujuan dari metode terpilih", () => {
    expect(teksAkunTujuan({ akunKas: { id: "k1", namaAkun: "Bank BCA", nomorAkun: "11001" } })).toBe(
      "Bank BCA (11001)",
    );
    expect(teksAkunTujuan({ akunKas: { id: "k1", namaAkun: "Laci", nomorAkun: null } })).toBe("Laci");
  });

  it("petunjuk bila metode belum dipilih, dan tanda hubung bila metode tanpa akun kas", () => {
    expect(teksAkunTujuan(undefined)).toBe("Pilih metode pembayaran lebih dulu.");
    expect(teksAkunTujuan({ akunKas: null })).toBe("-");
  });
});

describe("susunPayloadBatalPembayaran", () => {
  it("status VOID, dengan alasan dipangkas bila diisi", () => {
    expect(susunPayloadBatalPembayaran("  salah metode  ")).toEqual({ status: "VOID", alasanVoid: "salah metode" });
  });

  it("alasan kosong tidak dikirim", () => {
    expect(susunPayloadBatalPembayaran("   ")).toEqual({ status: "VOID" });
  });
});

describe("penyaring referensi pembayaran", () => {
  it("akunKasAktif hanya akun berstatus aktif", () => {
    expect(akunKasAktif([akun("1", "aktif"), akun("2", "non-aktif")]).map((a) => a.id)).toEqual(["1"]);
  });

  it("metodeAktif membuang metode nonaktif", () => {
    expect(metodeAktif([metode("1", true), metode("2", false)]).map((m) => m.id)).toEqual(["1"]);
  });
});

describe("metodeLaciMesinKasir (PB15a, K-10, B325)", () => {
  const mesin = [{ akunKasID: "laci1" }];
  const metode = (kategori: "tunai" | "non-tunai", akunKasID: string | null) => ({
    kategori,
    akunKas: akunKasID ? { id: akunKasID, namaAkun: "Laci", nomorAkun: null } : null,
  });

  it("tunai ke akun kas yang dipetakan ke mesin kasir", () => {
    expect(metodeLaciMesinKasir(metode("tunai", "laci1"), mesin)).toBe(true);
  });

  it("non-tunai, akun kas lain, tanpa akun kas, atau tanpa daftar mesin bukan laci", () => {
    expect(metodeLaciMesinKasir(metode("non-tunai", "laci1"), mesin)).toBe(false);
    expect(metodeLaciMesinKasir(metode("tunai", "kas2"), mesin)).toBe(false);
    expect(metodeLaciMesinKasir(metode("tunai", null), mesin)).toBe(false);
    expect(metodeLaciMesinKasir(metode("tunai", "laci1"), [])).toBe(false);
  });
});

describe("uang diterima dan kembalian tunai (PW38, UT1a sampai UT4a)", () => {
  const sekarang = new Date("2026-12-01T04:00:00.000Z");
  const tunai = { penjualanID: "p1", ...isianSah, catatan: "", tunai: true };

  it("tunai yang diisi dikirim sebagai uangDiterima; kosong tidak dikirim", () => {
    expect(susunPayloadPembayaran({ ...tunai, uangDiterimaStr: "Rp 100.000" }, sekarang)).toMatchObject({
      jumlahBayar: 50000,
      uangDiterima: 100000,
    });
    const kosong = susunPayloadPembayaran({ ...tunai, uangDiterimaStr: "" }, sekarang);
    expect(kosong).not.toHaveProperty("uangDiterima");
    expect(kosong).not.toHaveProperty("kembalian");
  });

  it("metode non-tunai tidak pernah mengirim uangDiterima, walau isiannya tersisa", () => {
    const payload = susunPayloadPembayaran({ ...tunai, tunai: false, uangDiterimaStr: "Rp 100.000" }, sekarang);
    expect(payload).not.toHaveProperty("uangDiterima");
    expect(uangDiterimaDikirim({ tunai: false, uangDiterimaStr: "100.000" })).toBeNull();
  });

  it("validasi menolak uang diterima di bawah jumlah bayar; sama atau lebih dan kosong sah", () => {
    const pesan = "Uang diterima tidak boleh kurang dari jumlah bayar.";
    expect(validasiPembayaran({ ...isianSah, tunai: true, uangDiterimaStr: "49.999" }, 100000, rupiah)).toBe(pesan);
    expect(validasiPembayaran({ ...isianSah, tunai: true, uangDiterimaStr: "50.000" }, 100000, rupiah)).toBeNull();
    expect(validasiPembayaran({ ...isianSah, tunai: true, uangDiterimaStr: "" }, 100000, rupiah)).toBeNull();
    expect(validasiPembayaran({ ...isianSah, tunai: false, uangDiterimaStr: "1" }, 100000, rupiah)).toBeNull();
  });

  it("kembalian sama dengan hitungan backend, null bila tidak diisi atau kurang", () => {
    expect(kembalianPembayaran(50000, 36000)).toBe(14000);
    expect(kembalianPembayaran(36000, 36000)).toBe(0);
    expect(kembalianPembayaran(null, 36000)).toBeNull();
    expect(kembalianPembayaran(20000, 36000)).toBeNull();
  });

  it("keterangan riwayat hanya bila uang diterima tercatat", () => {
    expect(teksUangDiterima({ uangDiterima: 50000, kembalian: 14000 }, rupiah)).toBe("Diterima Rp50000 · Kembali Rp14000");
    expect(teksUangDiterima({ uangDiterima: null, kembalian: 0 }, rupiah)).toBeNull();
  });
});
