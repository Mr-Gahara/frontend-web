import { describe, expect, it } from "vitest";
import { aksiKategoriBeban } from "@/features/kategori-beban/izin";
import { skemaKategoriBeban } from "@/features/kategori-beban/schema";

describe("skemaKategoriBeban", () => {
  it("menerima nama sah dan memangkasnya", () => {
    const hasil = skemaKategoriBeban.safeParse({ namaKategori: "  Listrik  " });
    expect(hasil.success).toBe(true);
    expect(hasil.data?.namaKategori).toBe("Listrik");
  });

  it("menolak nama kosong dan lebih dari 50 karakter (B393)", () => {
    expect(skemaKategoriBeban.safeParse({ namaKategori: "   " }).success).toBe(false);
    const lebih = skemaKategoriBeban.safeParse({ namaKategori: "a".repeat(51) });
    expect(lebih.success).toBe(false);
    expect(lebih.error?.issues[0]?.message).toBe("Nama kategori maksimal 50 karakter.");
  });

  it("menerima tepat 50 karakter, dihitung sesudah dipangkas seperti backend", () => {
    expect(skemaKategoriBeban.safeParse({ namaKategori: "a".repeat(50) }).success).toBe(true);
    const berspasi = skemaKategoriBeban.safeParse({ namaKategori: "  " + "a".repeat(50) + "  " });
    expect(berspasi.success).toBe(true);
    expect(berspasi.data?.namaKategori).toHaveLength(50);
  });
});

describe("aksiKategoriBeban", () => {
  it("mengikuti izin endpoint", () => {
    expect(aksiKategoriBeban(["read-kategori-beban", "delete-kategori-beban"])).toEqual({
      baca: true,
      buat: false,
      ubah: false,
      hapus: true,
    });
  });
});