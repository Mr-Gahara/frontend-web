import { afterEach, describe, expect, it, vi } from "vitest";
import type { StatusSyarat } from "@/features/syarat-layanan/api";
import { keadaanSyarat, ruteBebasSyarat } from "@/features/syarat-layanan/keadaan";
import { bacaTunda, langgananTunda, lupakanTundaSyarat, tundaBerlaku, tundaSyarat } from "@/features/syarat-layanan/tunda";

const V = "2027-01-10";
const status = (u: Partial<StatusSyarat> = {}): StatusSyarat => ({
  versiBerlaku: V,
  perluPersetujuan: true,
  diingatkanPada: null,
  batasPada: null,
  lewatBatas: false,
  persetujuanTerakhir: null,
  ...u,
});
const dasar = { aktif: true, versiWeb: V, status: status(), gagal: false, ditunda: false };

describe("keadaanSyarat (PW109)", () => {
  it("belum setuju diingatkan, dan Nanti saja membebaskan sampai login berikutnya (SY2a)", () => {
    expect(keadaanSyarat(dasar)).toBe("ingatkan");
    expect(keadaanSyarat({ ...dasar, ditunda: true })).toBe("bebas");
  });

  it("lewat 14 hari ditahan, juga bila dialognya ditunda (SY3a)", () => {
    expect(keadaanSyarat({ ...dasar, status: status({ lewatBatas: true }), ditunda: true })).toBe("tahan");
  });

  it("bebas untuk selain Owner, versi web kosong, dan yang sudah setuju", () => {
    const tahan = status({ lewatBatas: true });
    expect(keadaanSyarat({ ...dasar, status: tahan, aktif: false })).toBe("bebas");
    expect(keadaanSyarat({ ...dasar, status: tahan, versiWeb: null })).toBe("bebas");
    expect(keadaanSyarat({ ...dasar, status: status({ perluPersetujuan: false }) })).toBe("bebas");
  });

  it("env server kosong atau versinya berbeda dari teks di web tidak meminta maupun menahan", () => {
    expect(keadaanSyarat({ ...dasar, status: status({ versiBerlaku: null, perluPersetujuan: false }) })).toBe("bebas");
    expect(keadaanSyarat({ ...dasar, status: status({ versiBerlaku: "2027-06-01", lewatBatas: true }) })).toBe("bebas");
  });

  it("menunggu selama status dimuat, dan tidak menahan toko bila gagal dimuat", () => {
    expect(keadaanSyarat({ ...dasar, status: undefined })).toBe("tunggu");
    expect(keadaanSyarat({ ...dasar, status: undefined, gagal: true })).toBe("bebas");
  });

  it("hanya Akun Toko yang tetap terbuka selama ditahan", () => {
    expect(ruteBebasSyarat("/dashboard/outlet/pengaturan/akun")).toBe(true);
    expect(ruteBebasSyarat("/dashboard/outlet/pengaturan")).toBe(false);
    expect(ruteBebasSyarat("/dashboard/outlet")).toBe(false);
  });
});

describe("tunda Nanti saja", () => {
  afterEach(() => lupakanTundaSyarat());
  it("menyimpan id penunda beserta harinya dan dibuang saat login", () => {
    tundaSyarat("p1");
    expect(bacaTunda()).toMatch(/^p1\|\d{4}-\d{2}-\d{2}$/);
    lupakanTundaSyarat();
    expect(bacaTunda()).toBeNull();
  });

  it("berlaku di semua tab: tersimpan di localStorage, dan perubahan dari tab lain dikabarkan", () => {
    tundaSyarat("p1");
    expect(Object.values(localStorage)).toContain(bacaTunda());
    const kabar = vi.fn();
    const berhenti = langgananTunda(kabar);
    window.dispatchEvent(new StorageEvent("storage", { key: "tachyon.syarat.ditunda" }));
    window.dispatchEvent(new StorageEvent("storage", { key: "kunci-lain" }));
    expect(kabar).toHaveBeenCalledTimes(1);
    berhenti();
    window.dispatchEvent(new StorageEvent("storage", { key: "tachyon.syarat.ditunda" }));
    expect(kabar).toHaveBeenCalledTimes(1);
  });
});

describe("pengingat ulang 3 hari terakhir (SY4a)", () => {
  const BATAS = "2027-01-24T03:00:00.000Z";
  const pada = (hariIni: string, tersimpan: string | null = "p1|2027-01-10") => tundaBerlaku(tersimpan, "p1", BATAS, hariIni);

  it("Nanti saja bertahan sampai 4 hari sebelum batas lewat, lalu berakhir di 3 hari terakhir", () => {
    expect(["2027-01-10", "2027-01-21", "2027-01-22", "2027-01-23", "2027-01-24"].map((h) => pada(h))).toEqual([
      true,
      true,
      false,
      false,
      false,
    ]);
  });

  it("menunda di 3 hari terakhir berlaku sampai hari berganti", () => {
    expect(pada("2027-01-22", "p1|2027-01-22")).toBe(true);
    expect(pada("2027-01-23", "p1|2027-01-22")).toBe(false);
  });

  it("menunda lewat tengah malam tetap menutup dialog walau hariIni belum berganti", () => {
    expect(pada("2027-01-22", "p1|2027-01-23")).toBe(true);
  });

  it("hanya bagi yang menunda, dan bertahan selama batasnya belum diketahui", () => {
    expect(pada("2027-01-10", "p2|2027-01-10")).toBe(false);
    expect(pada("2027-01-10", null)).toBe(false);
    expect(tundaBerlaku("p1|2027-01-10", "p1", null, "2027-01-30")).toBe(true);
  });
});
