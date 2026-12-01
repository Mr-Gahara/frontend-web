import { describe, it, expect } from "vitest";
import { labelPilPeriode, labelRentang, periodeCepatTerpilih, rentangPeriodeCepat } from "@/lib/filter";

const t = (y: number, m: number, d: number) => new Date(y, m - 1, d);
const HARI_INI = t(2026, 11, 19);

describe("rentangPeriodeCepat", () => {
  it("hari ini, 7 hari termasuk hari ini, dan bulan ini dari tanggal 1", () => {
    expect(rentangPeriodeCepat("hari-ini", HARI_INI)).toEqual({ dari: HARI_INI, sampai: HARI_INI });
    expect(rentangPeriodeCepat("7-hari", HARI_INI)).toEqual({ dari: t(2026, 11, 13), sampai: HARI_INI });
    expect(rentangPeriodeCepat("bulan-ini", HARI_INI)).toEqual({ dari: t(2026, 11, 1), sampai: HARI_INI });
  });

  it("7 hari melintasi bulan", () => {
    expect(rentangPeriodeCepat("7-hari", t(2026, 12, 3)).dari).toEqual(t(2026, 11, 27));
  });
});

describe("periodeCepatTerpilih", () => {
  it("mengenali rentang yang cocok persis", () => {
    expect(periodeCepatTerpilih({ dari: t(2026, 11, 1), sampai: HARI_INI }, HARI_INI)).toBe("bulan-ini");
    expect(periodeCepatTerpilih({ dari: HARI_INI, sampai: HARI_INI }, HARI_INI)).toBe("hari-ini");
  });

  it("null bila salah satu kosong atau tidak cocok", () => {
    expect(periodeCepatTerpilih({ dari: t(2026, 11, 1), sampai: undefined }, HARI_INI)).toBeNull();
    expect(periodeCepatTerpilih({ dari: t(2026, 11, 2), sampai: HARI_INI }, HARI_INI)).toBeNull();
  });

  it("bulan ini kemarin tidak lagi terpilih setelah hari berganti", () => {
    const kemarin = { dari: t(2026, 11, 1), sampai: t(2026, 11, 18) };
    expect(periodeCepatTerpilih(kemarin, HARI_INI)).toBeNull();
  });
});

describe("labelRentang", () => {
  it("bulan sama, bulan beda, tahun beda, dan satu hari", () => {
    expect(labelRentang({ dari: t(2026, 11, 1), sampai: HARI_INI })).toBe("1 – 19 Nov 2026");
    expect(labelRentang({ dari: t(2026, 10, 28), sampai: t(2026, 11, 3) })).toBe("28 Okt – 3 Nov 2026");
    expect(labelRentang({ dari: t(2025, 12, 30), sampai: t(2026, 1, 2) })).toBe("30 Des 2025 – 2 Jan 2026");
    expect(labelRentang({ dari: HARI_INI, sampai: HARI_INI })).toBe("19 Nov 2026");
  });

  it("hanya satu sisi, atau kosong", () => {
    expect(labelRentang({ dari: t(2026, 11, 1), sampai: undefined })).toBe("Sejak 1 Nov 2026");
    expect(labelRentang({ dari: undefined, sampai: HARI_INI })).toBe("Sampai 19 Nov 2026");
    expect(labelRentang({ dari: undefined, sampai: undefined })).toBeNull();
  });
});

describe("labelPilPeriode", () => {
  it("menyebut nama periode cepat bila cocok", () => {
    expect(labelPilPeriode({ dari: t(2026, 11, 1), sampai: HARI_INI }, HARI_INI)).toBe("Bulan ini · 1 – 19 Nov 2026");
    expect(labelPilPeriode({ dari: t(2026, 11, 2), sampai: HARI_INI }, HARI_INI)).toBe("2 – 19 Nov 2026");
    expect(labelPilPeriode({ dari: undefined, sampai: undefined }, HARI_INI)).toBeNull();
  });
});

describe("periode cepat pilihan pengguna (FL21a, PW42)", () => {
  const TGL_1 = t(2026, 12, 1);
  const TGL_7 = t(2026, 12, 7);

  it("tanggal 1: Bulan ini dan Hari ini berentang sama, yang diklik yang disebut", () => {
    const bulanIni = { ...rentangPeriodeCepat("bulan-ini", TGL_1), periodeCepat: "bulan-ini" as const };
    const hariIni = { ...rentangPeriodeCepat("hari-ini", TGL_1), periodeCepat: "hari-ini" as const };
    expect(periodeCepatTerpilih(bulanIni, TGL_1)).toBe("bulan-ini");
    expect(periodeCepatTerpilih(hariIni, TGL_1)).toBe("hari-ini");
    expect(labelPilPeriode(bulanIni, TGL_1)).toBe("Bulan ini · 1 Des 2026");
    expect(labelPilPeriode(hariIni, TGL_1)).toBe("Hari ini · 1 Des 2026");
  });

  it("tanggal 7: Bulan ini dan 7 hari berentang sama, yang diklik yang disebut", () => {
    const bulanIni = { ...rentangPeriodeCepat("bulan-ini", TGL_7), periodeCepat: "bulan-ini" as const };
    expect(periodeCepatTerpilih(bulanIni, TGL_7)).toBe("bulan-ini");
    expect(labelPilPeriode(bulanIni, TGL_7)).toBe("Bulan ini · 1 – 7 Des 2026");
    expect(periodeCepatTerpilih({ ...bulanIni, periodeCepat: "7-hari" }, TGL_7)).toBe("7-hari");
  });

  it("tanpa simpanan tetap kecocokan pertama", () => {
    expect(periodeCepatTerpilih(rentangPeriodeCepat("bulan-ini", TGL_1), TGL_1)).toBe("hari-ini");
    expect(periodeCepatTerpilih(rentangPeriodeCepat("bulan-ini", TGL_7), TGL_7)).toBe("7-hari");
  });

  it("simpanan yang rentangnya tidak lagi cocok tidak dipakai", () => {
    // Bulan ini dipilih tanggal 1, lalu hari berganti ke tanggal 2.
    const kemarin = { ...rentangPeriodeCepat("bulan-ini", TGL_1), periodeCepat: "bulan-ini" as const };
    expect(periodeCepatTerpilih(kemarin, t(2026, 12, 2))).toBeNull();
    expect(labelPilPeriode(kemarin, t(2026, 12, 2))).toBe("1 Des 2026");
    // Simpanan Bulan ini pada rentang yang kini hanya cocok Hari ini.
    expect(periodeCepatTerpilih({ dari: HARI_INI, sampai: HARI_INI, periodeCepat: "bulan-ini" }, HARI_INI)).toBe("hari-ini");
  });
});
