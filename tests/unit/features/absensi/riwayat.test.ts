import { describe, expect, it } from "vitest";
import {
  aksiAbsensi,
  durasiIsian,
  gantiTanggalMasuk,
  isianKoreksi,
  isianManual,
  isoWIB,
  jalurFoto,
  keteranganTanpaFoto,
  paramRiwayat,
  payloadKoreksi,
  payloadManual,
  pecahWIB,
  periodeBawaan,
  petaLevelStaf,
  teksDurasi,
  teksStatus,
} from "@/features/absensi/riwayat";
import type { Absensi } from "@/types/absensi";

/** 08.00.42 WIB sampai 17.05.10 WIB, 23 Desember 2026. */
const ABSEN: Absensi = {
  id: "a1",
  penggunaID: { id: "u1", nama: "Sari" },
  lokasiID: { id: "l1", nama: "Outlet Pusat" },
  statusAbsensi: "Tepat Waktu",
  menitTerlambat: 0,
  menitPulangAwal: 0,
  waktuMasuk: "2026-12-23T01:00:42.000Z",
  waktuSelesai: "2026-12-23T10:05:10.000Z",
  durasiKerja: 9.07,
  keterangan: null,
  manual: false,
  dikoreksi: false,
};
const TERBUKA: Absensi = { ...ABSEN, waktuSelesai: null, durasiKerja: 0 };
const SEKARANG = new Date("2026-12-24T03:00:00.000Z");

describe("saringan riwayat (RA1a)", () => {
  it("bawaan awal bulan sampai hari ini, dikirim sebagai tanggal beserta lokasi ruang", () => {
    const { dari, sampai } = periodeBawaan(new Date(2026, 11, 24));
    expect(paramRiwayat({ dari, sampai, penggunaId: null }, "l1", 1)).toEqual({
      locationID: "l1",
      dari: "2026-12-01",
      sampai: "2026-12-24",
      page: "1",
      limit: "20",
    });
    expect(paramRiwayat({ dari, sampai, penggunaId: "u1" }, "l1", 3)).toMatchObject({ penggunaID: "u1", page: "3" });
  });
});

describe("izin aksi (RA4a, W20)", () => {
  const SEMUA = ["read-absensi", "create-absensi", "update-absensi", "read-pengguna"];
  it("absen sendiri tidak dapat dikoreksi kecuali Owner", () => {
    expect(aksiAbsensi(SEMUA, "u1", 50).koreksi(ABSEN)).toBe(false);
    expect(aksiAbsensi(SEMUA, "u2", 50).koreksi(ABSEN)).toBe(true);
    expect(aksiAbsensi(SEMUA, "u1", 100).koreksi(ABSEN)).toBe(true);
  });
  it("mengikuti izin; absen manual juga menuntut read-pengguna untuk memilih staf", () => {
    expect(aksiAbsensi(["read-absensi"], "u2", 50)).toMatchObject({ manual: false, bacaStaf: false });
    expect(aksiAbsensi(["read-absensi"], "u2", 50).koreksi(ABSEN)).toBe(false);
    expect(aksiAbsensi(["create-absensi"], "u2", 50).manual).toBe(false);
    expect(aksiAbsensi(SEMUA, "u2", 50).manual).toBe(true);
  });
});

describe("level role (RA4a, B422)", () => {
  const SEMUA = ["read-absensi", "create-absensi", "update-absensi", "read-pengguna"];
  const role = [
    { id: "r40", level: 40 },
    { id: "r50", level: 50 },
    { id: "r80", level: 80 },
  ];
  const untuk = (roleID: string) => petaLevelStaf([{ id: "u1", roleID }], role);

  it("hanya untuk staf di bawah pelakunya; Owner bebas", () => {
    expect(aksiAbsensi(SEMUA, "u2", 50, untuk("r40")).koreksi(ABSEN)).toBe(true);
    expect(aksiAbsensi(SEMUA, "u2", 50, untuk("r50")).koreksi(ABSEN)).toBe(false);
    expect(aksiAbsensi(SEMUA, "u2", 50, untuk("r80")).koreksi(ABSEN)).toBe(false);
    expect(aksiAbsensi(SEMUA, "u2", 100, untuk("r80")).koreksi(ABSEN)).toBe(true);
  });
  it("level yang tidak terbaca tidak menyembunyikan aksi", () => {
    expect(untuk("terhapus").size).toBe(0);
    expect(aksiAbsensi(SEMUA, "u2", 50, untuk("terhapus")).koreksi(ABSEN)).toBe(true);
    expect(aksiAbsensi(SEMUA, "u2", 0, untuk("r80")).koreksi(ABSEN)).toBe(true);
  });
});

describe("waktu WIB", () => {
  it("memecah dan menyusun ulang waktu, termasuk lewat tengah malam WIB", () => {
    const w = pecahWIB("2026-12-23T17:30:00.000Z");
    expect(isoWIB(w.tanggal, w.jam)).toBe("2026-12-24T00:30:00+07:00");
    expect(isoWIB(w.tanggal, { jam: "8", menit: "" })).toBeNull();
  });
  it("menulis durasi dan status", () => {
    expect(teksDurasi(ABSEN)).toBe("9 jam 4 mnt");
    expect(teksDurasi(TERBUKA)).toBe("-");
    expect(teksDurasi({ ...ABSEN, durasiKerja: 0.5 })).toBe("30 mnt");
    expect(teksStatus({ statusAbsensi: "Terlambat", menitTerlambat: 12 })).toBe("Terlambat 12 mnt");
    expect(teksStatus({ statusAbsensi: null, menitTerlambat: 0 })).toBe("-");
  });
});

describe("payload koreksi (RA3a)", () => {
  const isian = { ...isianKoreksi(ABSEN), alasan: " Lupa " };

  it("hanya mengirim yang berubah; detik absen asli tidak dianggap perubahan", () => {
    expect(payloadKoreksi(ABSEN, isian, SEKARANG).galat).toBe("Belum ada yang diubah.");
    expect(payloadKoreksi(ABSEN, { ...isian, keterangan: "Lembur" }, SEKARANG).payload).toEqual({
      keterangan: "Lembur",
      alasan: "Lupa",
    });
    expect(payloadKoreksi(ABSEN, { ...isian, pulangJam: { jam: "18", menit: "00" } }, SEKARANG).payload).toEqual({
      waktuSelesai: "2026-12-23T18:00:00+07:00",
      alasan: "Lupa",
    });
  });

  it("mengosongkan keterangan lama dikirim sebagai teks kosong", () => {
    const a = { ...ABSEN, keterangan: "Salah" };
    expect(payloadKoreksi(a, { ...isianKoreksi(a), keterangan: "", alasan: "x" }, SEKARANG).payload).toEqual({
      keterangan: "",
      alasan: "x",
    });
  });

  it("sesi terbuka boleh tetap terbuka atau ditutup; sesi tertutup tidak dapat dibuka lagi", () => {
    const i = { ...isianKoreksi(TERBUKA), alasan: "Lupa" };
    expect(payloadKoreksi(TERBUKA, { ...i, masukJam: { jam: "07", menit: "55" } }, SEKARANG).payload).toEqual({
      waktuMasuk: "2026-12-23T07:55:00+07:00",
      alasan: "Lupa",
    });
    expect(payloadKoreksi(TERBUKA, { ...i, pulangJam: { jam: "17", menit: "00" } }, SEKARANG).payload).toEqual({
      waktuSelesai: "2026-12-23T17:00:00+07:00",
      alasan: "Lupa",
    });
    expect(payloadKoreksi(ABSEN, { ...isian, pulangJam: { jam: "", menit: "" } }, SEKARANG).galat).toMatch(/tidak dapat dikosongkan/);
  });

  it("menolak waktu belum lengkap, terbalik, masa depan, dan tanpa alasan", () => {
    const galat = (ubah: Partial<typeof isian>) => payloadKoreksi(ABSEN, { ...isian, ...ubah }, SEKARANG).galat;
    expect(galat({ masukJam: { jam: "", menit: "" } })).toBe("Lengkapi jam masuk.");
    expect(galat({ pulangJam: { jam: "8", menit: "" } })).toBe("Lengkapi jam pulang.");
    expect(galat({ pulangJam: { jam: "07", menit: "00" } })).toBe("Waktu pulang harus sesudah waktu masuk.");
    expect(galat({ pulangTanggal: new Date(2026, 11, 25) })).toBe("Waktu pulang tidak boleh di masa depan.");
    expect(galat({ keterangan: "x", alasan: "  " })).toBe("Alasan wajib diisi.");
  });
});

describe("tanggal pulang mengikuti tanggal masuk (RA3a)", () => {
  const hari = (h: number, b = 11) => new Date(2026, b, h);
  const jam = (j: string) => ({ jam: j, menit: "00" });
  const shift = { ...isianManual(hari(24)), masukJam: jam("08"), pulangJam: jam("17") };

  it("bergeser sebanyak hari yang sama, juga melewati batas bulan", () => {
    expect(gantiTanggalMasuk(shift, hari(20))).toMatchObject({ masukTanggal: hari(20), pulangTanggal: hari(20) });
    expect(gantiTanggalMasuk(shift, hari(30, 10)).pulangTanggal).toEqual(hari(30, 10));
  });
  it("shift lewat tengah malam tetap berselisih satu hari", () => {
    const malam = { ...shift, masukJam: jam("22"), pulangTanggal: hari(25), pulangJam: jam("06") };
    const baru = gantiTanggalMasuk(malam, hari(20));
    expect(baru.pulangTanggal).toEqual(hari(21));
    expect(durasiIsian(baru)).toBe("8 jam");
  });
  it("durasi kosong selama belum lengkap atau terbalik", () => {
    expect(durasiIsian(shift)).toBe("9 jam");
    expect(durasiIsian({ ...shift, pulangJam: { jam: "", menit: "" } })).toBe("-");
    expect(durasiIsian({ ...shift, pulangJam: jam("08") })).toBe("-");
    expect(durasiIsian({ ...shift, masukTanggal: hari(20) })).toBe("105 jam");
  });
});

describe("payload absen manual (RA3a)", () => {
  const isian = { ...isianManual(new Date(2026, 11, 24)), masukJam: { jam: "08", menit: "00" }, alasan: "HP rusak" };
  it("jam pulang opsional", () => {
    expect(payloadManual(isian, SEKARANG).payload).toEqual({ waktuMasuk: "2026-12-24T08:00:00+07:00", alasan: "HP rusak" });
    expect(payloadManual({ ...isian, pulangJam: { jam: "09", menit: "30" }, keterangan: "Izin pagi" }, SEKARANG).payload).toEqual({
      waktuMasuk: "2026-12-24T08:00:00+07:00",
      waktuSelesai: "2026-12-24T09:30:00+07:00",
      keterangan: "Izin pagi",
      alasan: "HP rusak",
    });
  });
  it("alasan wajib dan pulang sesudah masuk", () => {
    expect(payloadManual({ ...isian, alasan: "" }, SEKARANG).galat).toBe("Alasan wajib diisi.");
    expect(payloadManual({ ...isian, pulangJam: { jam: "08", menit: "00" } }, SEKARANG).galat).toMatch(/sesudah waktu masuk/);
  });
});

describe("foto absen (RA2a, PW122)", () => {
  it("path kosong dan field yang tidak dikirim berarti tanpa foto", () => {
    expect(jalurFoto({ fotoMasuk: "/uploads/a.webp", fotoSelesai: null }, "masuk")).toBe("/uploads/a.webp");
    expect(jalurFoto({ fotoMasuk: "/uploads/a.webp", fotoSelesai: null }, "selesai")).toBeNull();
    expect(jalurFoto({}, "masuk")).toBeNull();
  });

  it("keterangan membedakan belum pulang, absen manual, dan pulang lewat koreksi", () => {
    expect(keteranganTanpaFoto({ waktuSelesai: null, manual: true }, "selesai")).toBe("Belum absen pulang");
    expect(keteranganTanpaFoto({ waktuSelesai: null, manual: true }, "masuk")).toBe("Absen manual, tanpa foto");
    expect(keteranganTanpaFoto({ waktuSelesai: "2026-12-01T10:00:00.000Z", manual: false }, "selesai")).toBe("Tanpa foto");
  });
});
