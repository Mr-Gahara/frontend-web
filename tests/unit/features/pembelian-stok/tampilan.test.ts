import { describe, expect, it } from "vitest";
import {
  FILTER_AWAL_PEMBELIAN,
  filterAwalDaftarPembelian,
  saldoTidakCukup,
} from "@/features/pembelian-stok/payload";
import {
  TIPE_LOKASI_PEMBELIAN,
  URL_PEMBELIAN,
  urlCatatPembelian,
  urlDetailPembelian,
} from "@/features/pembelian-stok/ruang";
import {
  lokasiPembelian,
  namaAkunPembelian,
  namaBahanItem,
  namaPencatat,
  ringkasBarang,
  saldoTerpotong,
  teksJumlahItem,
} from "@/features/pembelian-stok/tampilan";
import type { ItemPembelianStok, PembelianStok } from "@/types/pembelianStok";

const gula: ItemPembelianStok = {
  bahanBakuID: { id: "gula", namaBahan: "Gula Pasir", satuan: "kg" },
  jumlah: 1.5,
  hargaBeli: 15000,
  subtotal: 22500,
};
const terhapus: ItemPembelianStok = { bahanBakuID: null, jumlah: 2, hargaBeli: 1000, subtotal: 2000 };

const pembelian: PembelianStok = {
  id: "beli-1",
  tanggal: "2026-10-24T05:00:00.000Z",
  akunKasID: { id: "akun-a", namaAkun: "Kas Kecil (Laci)", nomorAkun: "CASH-001" },
  supplier: "CV Manis",
  keterangan: "Belanja mingguan",
  items: [gula],
  totalBiaya: 22500,
  locationID: { id: "lok-outlet", nama: "Outlet Pusat", tipe: "Outlet" },
  nomorFaktur: "FK-1",
  dicatatOleh: { id: "peng-1", nama: "Budi" },
  stokDitambahkan: true,
  tenantID: "tenant-1",
  createdAt: "2026-10-24T05:00:00.000Z",
  updatedAt: "2026-10-24T05:00:00.000Z",
};

describe("nama dan ringkasan barang", () => {
  it("bahan terhapus ditandai", () => {
    expect(namaBahanItem(gula)).toBe("Gula Pasir");
    expect(namaBahanItem(terhapus)).toBe("Bahan Terhapus");
  });

  it("ringkasan menyebut barang pertama dan jumlah barang lain", () => {
    expect(ringkasBarang([])).toEqual({ utama: "-", lainnya: null });
    expect(ringkasBarang([gula])).toEqual({ utama: "Gula Pasir", lainnya: null });
    expect(ringkasBarang([gula, terhapus, gula])).toEqual({ utama: "Gula Pasir", lainnya: "+2 barang lain" });
  });

  it("jumlah memakai koma desimal dan satuan bahan, tanpa satuan bila bahan terhapus", () => {
    expect(teksJumlahItem(gula)).toBe("1,5 kg");
    expect(teksJumlahItem({ ...gula, jumlah: 10 })).toBe("10 kg");
    // Pembelian per kemasan menyebut jumlah dasarnya (B361); pembelian lama satuan null.
    expect(teksJumlahItem({ ...gula, jumlah: 2, satuan: "sak", jumlahDasar: 50 })).toBe("2 sak (50 kg)");
    expect(teksJumlahItem({ ...gula, satuan: null, jumlahDasar: null })).toBe("1,5 kg");
    expect(teksJumlahItem(terhapus)).toBe("2");
  });
});

describe("relasi pembelian", () => {
  it("nama akun dan pencatat, atau tanda hubung bila relasinya terhapus", () => {
    expect(namaAkunPembelian(pembelian)).toBe("Kas Kecil (Laci)");
    expect(namaPencatat(pembelian)).toBe("Budi");
    expect(namaAkunPembelian({ ...pembelian, akunKasID: null })).toBe("-");
    expect(namaPencatat({ ...pembelian, dicatatOleh: null })).toBe("-");
  });

  it("lokasi penerima dibaca dari locationID ter-populate (B112)", () => {
    expect(lokasiPembelian(pembelian)).toEqual({ id: "lok-outlet", nama: "Outlet Pusat", tipe: "Outlet" });
    expect(lokasiPembelian({ ...pembelian, locationID: null })).toBeNull();
  });
});

describe("saldo akun kas pembelian (P64)", () => {
  it("hanya saldoDipotong true yang terpotong; pembelian lama tanpa field tidak", () => {
    expect(saldoTerpotong({ ...pembelian, saldoDipotong: true })).toBe(true);
    expect(saldoTerpotong({ ...pembelian, saldoDipotong: false })).toBe(false);
    expect(saldoTerpotong(pembelian)).toBe(false);
  });

  it("saldo tidak cukup hanya bila total melebihi saldo akun terpilih", () => {
    expect(saldoTidakCukup(22501, { saldo: 22500 })).toBe(true);
    expect(saldoTidakCukup(22500, { saldo: 22500 })).toBe(false);
    expect(saldoTidakCukup(0, { saldo: 0 })).toBe(false);
    expect(saldoTidakCukup(1000000, undefined)).toBe(false);
  });
});

describe("ruang pembelian", () => {
  it("URL dan tipe lokasi per ruang", () => {
    expect(URL_PEMBELIAN.outlet).toBe("/dashboard/outlet/inventaris/pembelianStok");
    expect(urlDetailPembelian("gudang", "beli-1")).toBe("/dashboard/gudang/pembelianStok/beli-1");
    expect(urlCatatPembelian("outlet")).toBe("/dashboard/outlet/inventaris/pembelianStok/catatPembelian");
    expect(TIPE_LOKASI_PEMBELIAN).toEqual({ outlet: "Outlet", gudang: "Gudang" });
  });
});

describe("filterAwalDaftarPembelian", () => {
  it("tanggal 1 bulan berjalan sampai hari ini, tanpa filter lain", () => {
    const filter = filterAwalDaftarPembelian(new Date(2026, 9, 25, 15, 30));
    expect(filter).toEqual({
      ...FILTER_AWAL_PEMBELIAN,
      dari: new Date(2026, 9, 1),
      sampai: new Date(2026, 9, 25),
      periodeCepat: "bulan-ini",
    });
  });
});
describe("tautan mutasi PEMBELIAN (PS10a)", () => {
  it("ruang detail menurut tipe lokasi penerima; tanpa lokasi ke outlet", async () => {
    const { ruangDariPembelian } = await import("@/features/pembelian-stok/ruang");
    expect(ruangDariPembelian({ locationID: { tipe: "Gudang" } })).toBe("gudang");
    expect(ruangDariPembelian({ locationID: { tipe: "Outlet" } })).toBe("outlet");
    expect(ruangDariPembelian({ locationID: null })).toBe("outlet");
  });

  it("hanya mutasi PEMBELIAN bagi pemegang izin baca pembelian", async () => {
    const { idPembelianMutasi } = await import("@/features/akun-kas/mutasi");
    const beli = { jenis: "PEMBELIAN" as const, referensi: { tipe: "PembelianStok", id: "p1" } };
    expect(idPembelianMutasi(beli, true)).toBe("p1");
    expect(idPembelianMutasi(beli, false)).toBeNull();
    expect(idPembelianMutasi({ ...beli, jenis: "PEMBALIK_PEMBELIAN" as const }, true)).toBeNull();
  });
});
