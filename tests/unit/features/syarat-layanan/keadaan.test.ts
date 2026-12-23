import { afterEach, describe, expect, it, vi } from "vitest";
import type { StatusSyarat } from "@/features/syarat-layanan/api";
import { keadaanSyarat, ruteBebasSyarat } from "@/features/syarat-layanan/keadaan";
import { bacaTunda, langgananTunda, lupakanTundaSyarat, tundaSyarat } from "@/features/syarat-layanan/tunda";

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
  it("menyimpan id penunda dan dibuang saat login", () => {
    tundaSyarat("p1");
    expect(bacaTunda()).toBe("p1");
    lupakanTundaSyarat();
    expect(bacaTunda()).toBeNull();
  });

  it("berlaku di semua tab: tersimpan di localStorage, dan perubahan dari tab lain dikabarkan", () => {
    tundaSyarat("p1");
    expect(Object.values(localStorage)).toContain("p1");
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
