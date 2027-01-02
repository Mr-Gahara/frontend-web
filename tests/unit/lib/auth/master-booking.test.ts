import { describe, expect, it } from "vitest";
import { bolehBukaHalaman, bolehBukaRute } from "@/lib/auth/permissions";
import { ROLE_TEMPLATES } from "@/lib/roleTemplates";

/*
 * Laman daftar data induk booking dan metode pembayaran (GR6b, PW135):
 * cukup salah satu izin, dengan daftar yang sama seperti backend P104.
 */
const izin = (id: string) => [...ROLE_TEMPLATES.find((t) => t.id === id)!.permissions];
const O = "/dashboard/outlet";
const MASTER = [`${O}/reservasi/aset`, `${O}/reservasi/tarif`, `${O}/reservasi/tipeAset`];
const METODE = `${O}/pengaturan/metodePembayaran`;

const IZIN_MASTER = [
  "read-booking", "create-booking", "update-booking",
  "create-aset", "update-aset", "delete-aset",
  "create-tarif", "update-tarif", "delete-tarif",
  "create-tipe-aset", "update-tipe-aset", "delete-tipe-aset",
];
const IZIN_METODE = [
  "akses-pos", "create-penjualan", "create-pembayaran", "update-pembayaran",
  "create-metode-pembayaran", "update-metode-pembayaran",
];

const TEMPLAT: [string, boolean, boolean][] = [
  // templat, ketiga master booking, metode pembayaran
  ["guest", false, false],
  ["staff", false, false],
  ["kasir", true, true],
  ["supervisor", false, true],
  ["manajer", true, true],
  ["general-manajer", true, true],
];

describe("laman data induk booking dan metode pembayaran (GR6b)", () => {
  it.each(TEMPLAT)("templat %s: master booking %s, metode pembayaran %s", (id, master, metode) => {
    for (const rute of MASTER) {
      expect(bolehBukaRute(rute, izin(id)), rute).toBe(master);
      expect(bolehBukaHalaman(rute, izin(id)), rute).toBe(master);
    }
    expect(bolehBukaRute(METODE, izin(id))).toBe(metode);
    expect(bolehBukaHalaman(METODE, izin(id))).toBe(metode);
  });

  it.each(IZIN_MASTER)("%s saja cukup untuk ketiga master booking", (satu) => {
    for (const rute of MASTER) expect(bolehBukaRute(rute, [satu]), rute).toBe(true);
  });

  it.each(IZIN_METODE)("%s saja cukup untuk metode pembayaran", (satu) => {
    expect(bolehBukaRute(METODE, [satu])).toBe(true);
  });

  it("izin lain tidak membuka, termasuk read-dashboard-outlet untuk daftar Aset", () => {
    for (const rute of [...MASTER, METODE]) {
      expect(bolehBukaRute(rute, []), rute).toBe(false);
      expect(bolehBukaRute(rute, ["read-dashboard-outlet", "read-pembayaran"]), rute).toBe(false);
    }
  });
});
