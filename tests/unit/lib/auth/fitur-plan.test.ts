import { describe, expect, it } from "vitest";
import { bacaPlanToken, bolehMenurutPlan, fiturRute, fiturWajibSetupRute, planMencakup } from "@/lib/auth/fitur-plan";
import { bolehLengkapiSetup, fiturPerluSetup, keputusanPenahan, type StatusSetup } from "@/features/setup/status";

describe("fitur per plan (butir 5)", () => {
  it("plan token: nilai tidak dikenal atau kosong dibaca Basic", () => {
    expect(bacaPlanToken("pro")).toBe("pro");
    expect(bacaPlanToken(undefined)).toBe("basic");
    expect(bacaPlanToken("enterprise")).toBe("basic");
  });

  it("sesi booking mulai Advanced, gudang hanya Pro", () => {
    expect(planMencakup("basic", "sesi-booking")).toBe(false);
    expect(planMencakup("advanced", "sesi-booking")).toBe(true);
    expect(planMencakup("advanced", "wms")).toBe(false);
    expect(planMencakup("pro", "wms")).toBe(true);
  });

  it("rute fitur dikenali per awalan, dan Pembelian Stok outlet ada di semua plan", () => {
    expect(fiturRute("/dashboard/outlet/reservasi")).toBe("sesi-booking");
    expect(fiturRute("/dashboard/outlet/reservasi/aset/buatAset")).toBe("sesi-booking");
    expect(fiturRute("/dashboard/gudang/stockOpname")).toBe("wms");
    expect(fiturRute("/dashboard/outlet/inventaris/pengajuanStok/abc")).toBe("wms");
    expect(fiturRute("/dashboard/outlet/inventaris/pembelianStok")).toBeNull();
    expect(fiturRute("/dashboard/outlet/reservasiku")).toBeNull();
    expect(bolehMenurutPlan("/dashboard/outlet/inventaris/penerimaanBarang", "advanced")).toBe(false);
    expect(bolehMenurutPlan("/dashboard/outlet/penjualan", "basic")).toBe(true);
  });
});

describe("fiturPerluSetup", () => {
  const status = (booking: { termasukPlan: boolean; selesai: boolean }, wms: { termasukPlan: boolean; selesai: boolean }) =>
    ({
      fitur: {
        "sesi-booking": { ...booking, selesaiPada: null },
        wms: { ...wms, selesaiPada: null },
      },
    }) as unknown as StatusSetup;
  const semuaIzin = ["create-tipe-aset", "create-aset", "create-tarif", "create-location"];

  it("hanya fitur termasuk plan yang belum selesai", () => {
    expect(fiturPerluSetup(status({ termasukPlan: true, selesai: false }, { termasukPlan: false, selesai: false }), semuaIzin)).toEqual([
      "sesi-booking",
    ]);
    expect(fiturPerluSetup(status({ termasukPlan: true, selesai: true }, { termasukPlan: true, selesai: false }), semuaIzin)).toEqual([
      "wms",
    ]);
  });

  it("hanya bagi pemegang izin buat data setup fitur itu", () => {
    const s = status({ termasukPlan: true, selesai: false }, { termasukPlan: true, selesai: false });
    expect(fiturPerluSetup(s, ["create-location"])).toEqual(["wms"]);
    expect(fiturPerluSetup(s, ["create-aset", "create-tarif"])).toEqual([]);
  });
});

describe("fiturWajibSetupRute (PW43)", () => {
  it("peta reservasi dan Buat Reservasi menunggu setup sesi booking, aset, tipe aset, dan tarif tidak", () => {
    expect(fiturWajibSetupRute("/dashboard/outlet/reservasi")).toBe("sesi-booking");
    expect(fiturWajibSetupRute("/dashboard/outlet/reservasi/buatReservasi")).toBe("sesi-booking");
    expect(fiturWajibSetupRute("/dashboard/outlet/reservasi/aset")).toBeNull();
    expect(fiturWajibSetupRute("/dashboard/outlet/reservasi/tipeAset/buatTipeAset")).toBeNull();
    expect(fiturWajibSetupRute("/dashboard/outlet/reservasi/tarif/abc/edit")).toBeNull();
  });

  it("ruang gudang dan ketiga halaman Suplai Gudang outlet menunggu setup gudang", () => {
    expect(fiturWajibSetupRute("/dashboard/gudang")).toBe("wms");
    expect(fiturWajibSetupRute("/dashboard/gudang/pengguna")).toBe("wms");
    expect(fiturWajibSetupRute("/dashboard/outlet/inventaris/pengajuanStok/abc")).toBe("wms");
    expect(fiturWajibSetupRute("/dashboard/outlet/inventaris/penerimaanBarang")).toBe("wms");
    expect(fiturWajibSetupRute("/dashboard/outlet/inventaris/pengirimanBarang")).toBe("wms");
  });

  it("rute lain dan awalan mirip tidak ditahan", () => {
    expect(fiturWajibSetupRute("/dashboard/outlet")).toBeNull();
    expect(fiturWajibSetupRute("/dashboard/outlet/inventaris/pembelianStok")).toBeNull();
    expect(fiturWajibSetupRute("/dashboard/gudangLain")).toBeNull();
  });
});

describe("bolehLengkapiSetup (PW43)", () => {
  it("menuntut seluruh izin buat data setup fitur itu", () => {
    expect(bolehLengkapiSetup("sesi-booking", ["create-tipe-aset", "create-aset", "create-tarif"])).toBe(true);
    expect(bolehLengkapiSetup("sesi-booking", ["create-aset", "create-tarif"])).toBe(false);
    expect(bolehLengkapiSetup("wms", ["create-location"])).toBe(true);
    expect(bolehLengkapiSetup("wms", [])).toBe(false);
  });
});

describe("keputusanPenahan (PW43)", () => {
  const status = (selesai: boolean) =>
    ({ fitur: { "sesi-booking": { selesai }, wms: { selesai } } }) as unknown as StatusSetup;
  const dasar = { fitur: "wms" as const, aktif: true, diperbarui: true, gagal: false };

  it("rute bebas atau tanpa sesi akun dibuka", () => {
    expect(keputusanPenahan({ ...dasar, fitur: null, status: status(false) })).toBe("buka");
    expect(keputusanPenahan({ ...dasar, aktif: false, status: status(false) })).toBe("buka");
  });

  it("setup selesai langsung dibuka, juga dari cache yang belum dimuat ulang", () => {
    expect(keputusanPenahan({ ...dasar, diperbarui: false, status: status(true) })).toBe("buka");
  });

  it("status belum dari cache menunggu status terbaru, lalu menahan", () => {
    expect(keputusanPenahan({ ...dasar, diperbarui: false, status: status(false) })).toBe("tunggu");
    expect(keputusanPenahan({ ...dasar, diperbarui: false, status: undefined })).toBe("tunggu");
    expect(keputusanPenahan({ ...dasar, status: status(false) })).toBe("tahan");
  });

  it("status gagal dimuat tetap membuka isi, agar halaman kembali ke ajakan dari 403", () => {
    expect(keputusanPenahan({ ...dasar, gagal: true, status: undefined })).toBe("buka");
    expect(keputusanPenahan({ ...dasar, gagal: true, status: status(false) })).toBe("buka");
  });
});
