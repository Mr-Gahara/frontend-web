import { describe, expect, it } from "vitest";
import { IZIN_HALAMAN, bolehBukaHalaman } from "@/lib/auth/permissions";
import { ROLE_TEMPLATES } from "@/lib/roleTemplates";
import { IZIN_BACA_DISKON, bolehBacaDiskon } from "@/features/diskon/izin";

/*
 * Izin baca diskon PW105, mengikuti routes/diskonRoute.js backend 09f83db
 * (P93, butir 200) dan keputusan Nizar di frontend-web#48.
 */
const izinTemplate = (id: string) => ROLE_TEMPLATES.find((t) => t.id === id)?.permissions ?? [];

describe("izin baca diskon (PW105)", () => {
  it("GET /diskon menerima read-diskon dan ketiga izin kasir, sama dengan backend", () => {
    expect([...IZIN_BACA_DISKON].sort()).toEqual(["akses-pos", "create-booking", "create-penjualan", "read-diskon"]);
  });

  it("lonceng diskon hanya dimuat bagi pemegang salah satu izin baca", () => {
    for (const n of IZIN_BACA_DISKON) expect(bolehBacaDiskon([n]), n).toBe(true);
    expect(bolehBacaDiskon([])).toBe(false);
    expect(bolehBacaDiskon(["read-penjualan", "read-produk"])).toBe(false);
    // Izin kelola saja tidak diterima backend untuk membaca.
    expect(bolehBacaDiskon(["create-diskon", "update-diskon"])).toBe(false);
  });

  it("laman Promo & Diskon hanya bagi read-diskon", () => {
    expect(IZIN_HALAMAN["/dashboard/outlet/diskon"]).toEqual(["read-diskon"]);
    expect(bolehBukaHalaman("/dashboard/outlet/diskon", ["read-diskon"])).toBe(true);
    expect(bolehBukaHalaman("/dashboard/outlet/diskon", ["create-diskon", "update-diskon"])).toBe(false);
    expect(bolehBukaHalaman("/dashboard/outlet/diskon", ["akses-pos", "create-penjualan"])).toBe(false);
  });

  it("templat yang memegang izin kelola diskon juga memegang read-diskon, dan Staff serta Guest tidak membaca diskon", () => {
    for (const id of ["manajer", "general-manajer"] as const) {
      expect(izinTemplate(id), id).toEqual(expect.arrayContaining(["read-diskon", "create-diskon", "update-diskon"]));
    }
    for (const id of ["guest", "staff", "kasir", "supervisor", "manajer", "general-manajer"] as const) {
      const izin = izinTemplate(id);
      if (izin.includes("create-diskon") || izin.includes("update-diskon")) expect(izin, id).toContain("read-diskon");
    }
    expect(bolehBacaDiskon(izinTemplate("guest"))).toBe(false);
    expect(bolehBacaDiskon(izinTemplate("staff"))).toBe(false);
  });
});
