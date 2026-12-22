import { bolehBukaHalaman } from "@/lib/auth/permissions";
import { describe, expect, it } from "vitest";
import { ROLE_TEMPLATES } from "../../../lib/roleTemplates";

const izinTemplate = (id: string): string[] => {
  const template = ROLE_TEMPLATES.find((t) => t.id === id);
  if (!template) throw new Error(`template ${id} tidak ada`);
  return template.permissions;
};

const STOCK_OPNAME = [
  "create-stock-opname",
  "read-stock-opname",
  "submit-stock-opname",
  "review-stock-opname",
];
const ADJUSTMENT_RUANG = ["read-stock-adjustment-outlet", "read-stock-adjustment-gudang"];
const ABSENSI = ["read-absensi", "create-absensi", "update-absensi"];
const TAMBAHAN = [...STOCK_OPNAME, ...ADJUSTMENT_RUANG, ...ABSENSI];

describe("ROLE_TEMPLATES: stock opname, stock adjustment per ruang, dan absensi", () => {
  it("guest tidak memegang izin tambahan", () => {
    expect(izinTemplate("guest").filter((nama) => TAMBAHAN.includes(nama))).toEqual([]);
  });

  // Sejak PW60 (pemilik proyek, 5 Desember 2026) Staff dan Kasir membuat dan
  // menghitung opname serta membaca adjustment outlet; meninjau opname,
  // adjustment gudang, dan absensi tetap tidak.
  it.each(["staff", "kasir"])("%s hanya memegang izin opname dan adjustment outlet", (id) => {
    expect(izinTemplate(id).filter((nama) => TAMBAHAN.includes(nama)).sort()).toEqual(
      ["create-stock-opname", "read-stock-adjustment-outlet", "read-stock-opname", "submit-stock-opname"],
    );
  });

  it("supervisor membuat, membaca, dan menghitung opname tanpa meninjau, serta hanya memantau absensi", () => {
    const izin = izinTemplate("supervisor");
    expect(izin).toEqual(
      expect.arrayContaining([
        "create-stock-opname",
        "read-stock-opname",
        "submit-stock-opname",
        ...ADJUSTMENT_RUANG,
        "read-absensi",
      ]),
    );
    expect(izin).not.toContain("review-stock-opname");
    expect(izin).not.toContain("create-absensi");
    expect(izin).not.toContain("update-absensi");
  });

  it.each(["manajer", "general-manajer"])(
    "%s memegang seluruh izin stock opname, adjustment per ruang, dan absensi",
    (id) => {
      expect(izinTemplate(id)).toEqual(expect.arrayContaining(TAMBAHAN));
    },
  );

  it.each(ROLE_TEMPLATES)("$id tidak memuat izin kembar", ({ permissions }) => {
    expect(new Set(permissions).size).toBe(permissions.length);
  });
});

const PEMBELIAN_UMUM = [
  "read-pembelian-stok",
  "create-pembelian-stok",
  "update-pembelian-stok",
  "delete-pembelian-stok",
];
const PEMBELIAN_RUANG = ["read", "create", "update", "delete"].flatMap((aksi) => [
  aksi + "-pembelian-stok-outlet",
  aksi + "-pembelian-stok-gudang",
]);
const PEMBELIAN = [...PEMBELIAN_UMUM, ...PEMBELIAN_RUANG];

describe("ROLE_TEMPLATES: pembelian stok (RH6a, per ruang B116)", () => {
  it.each(["guest", "staff", "kasir"])("%s tidak memegang izin pembelian stok", (id) => {
    expect(izinTemplate(id).filter((nama) => PEMBELIAN.includes(nama))).toEqual([]);
  });

  it.each(ROLE_TEMPLATES)(
    "$id tidak memegang izin umum pembelian stok, yang tinggal milik Owner",
    ({ permissions }) => {
      expect(permissions.filter((nama) => PEMBELIAN_UMUM.includes(nama))).toEqual([]);
    },
  );

  it("supervisor hanya melihat pembelian di kedua ruang, dengan izin lokasi untuk membuka daftar dan detail", () => {
    const izin = izinTemplate("supervisor");
    expect(izin.filter((nama) => PEMBELIAN.includes(nama))).toEqual([
      "read-pembelian-stok-outlet",
      "read-pembelian-stok-gudang",
    ]);
    expect(izin).toContain("read-location");
  });

  it.each(["manajer", "general-manajer"])(
    "%s memegang seluruh izin pembelian stok per ruang beserta izin yang dituntut halaman catat",
    (id) => {
      expect(izinTemplate(id)).toEqual(
        expect.arrayContaining([...PEMBELIAN_RUANG, "read-bahan", "read-akunkas", "read-location"]),
      );
    },
  );
});

const SDM_JADWAL = ["shift", "pola-roster", "jadwal-shift"].flatMap((modul) =>
  ["read", "create", "update", "delete"].map((aksi) => `${aksi}-${modul}`),
);
const SDM_BACA = ["read-shift", "read-pola-roster", "read-jadwal-shift"];

describe("ROLE_TEMPLATES: izin shift, pola roster, dan jadwal shift (B139, B140)", () => {
  it.each(["guest", "staff", "kasir"])("%s tidak memegangnya", (id) => {
    expect(izinTemplate(id).filter((nama) => SDM_JADWAL.includes(nama))).toEqual([]);
  });

  it("supervisor hanya membaca", () => {
    expect(izinTemplate("supervisor").filter((nama) => SDM_JADWAL.includes(nama)).sort()).toEqual(
      [...SDM_BACA].sort(),
    );
  });

  it("supervisor membuka jadwal outlet dan gudang, tetapi tidak laman Pengguna (PW61)", () => {
    const izin = izinTemplate("supervisor");
    expect(bolehBukaHalaman("/dashboard/outlet/jadwal", izin)).toBe(true);
    expect(bolehBukaHalaman("/dashboard/gudang/jadwal", izin)).toBe(true);
    expect(bolehBukaHalaman("/dashboard/outlet/pengguna", izin)).toBe(false);
    expect(bolehBukaHalaman("/dashboard/gudang/pengguna", izin)).toBe(false);
    expect(izin.filter((nama) => /-pengguna$/.test(nama))).toEqual(["read-pengguna"]);
  });

  it.each(["manajer", "general-manajer"])("%s memegang kedua belas izin", (id) => {
    expect(izinTemplate(id)).toEqual(expect.arrayContaining(SDM_JADWAL));
  });
});

describe("ROLE_TEMPLATES: izin lintas outlet (B142)", () => {
  it("hanya general manajer yang memegangnya", () => {
    const pemegang = ROLE_TEMPLATES.filter((t) => t.permissions.includes("akses-lintas-outlet")).map(
      (t) => t.id,
    );
    expect(pemegang).toEqual(["general-manajer"]);
  });
});

describe("ROLE_TEMPLATES: tanpa izin penggajian (PW110, backend P98)", () => {
  it("tidak ada template yang memuat izin kontrak kompensasi", () => {
    expect(ROLE_TEMPLATES.flatMap((t) => t.permissions).filter((nama) => nama.includes("kontrak-kompensasi"))).toEqual([]);
  });
});
