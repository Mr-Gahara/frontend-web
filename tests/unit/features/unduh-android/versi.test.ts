import { describe, expect, it } from "vitest";
import {
  alamatApk,
  bacaVersiAndroid,
  teksSha256,
  teksTanggalRilis,
  teksUkuran,
} from "@/features/unduh-android/versi";
import { LANGKAH_PANDUAN } from "@/features/unduh-android/panduan";

const ASAL = "https://app.tachyonpos.com";
const SHA = "a".repeat(64);

// Contoh format AR108 dari frontend-web#26, apa adanya.
const CONTOH_TIKET = {
  versionCode: 1,
  versionName: "1.0.0",
  url: "https://app.tachyonpos.com/unduh",
  apk: "https://app.tachyonpos.com/berkas/android/tachyon-pos-1.0.0.apk",
  ukuran: 0,
  sha256: "<sha256 berkas apk>",
  minVersionCode: 1,
  tanggal: "2027-01-xx",
  catatan: "Rilis pertama.",
};

describe("bacaVersiAndroid (UA2a)", () => {
  it("contoh tiket tetap terbaca: versi dan apk sah, field tidak sah disembunyikan", () => {
    expect(bacaVersiAndroid(CONTOH_TIKET, ASAL)).toEqual({
      versi: "1.0.0",
      apk: "https://app.tachyonpos.com/berkas/android/tachyon-pos-1.0.0.apk",
      tanggal: null,
      ukuran: null,
      sha256: null,
      catatan: "Rilis pertama.",
    });
  });

  it("seluruh field sah ditampilkan", () => {
    const v = bacaVersiAndroid(
      { ...CONTOH_TIKET, ukuran: 50_659_123, sha256: SHA.toUpperCase(), tanggal: "2027-01-15" },
      ASAL,
    );
    expect(v).toMatchObject({ tanggal: "15 Januari 2027", ukuran: "48,3 MB", sha256: SHA });
  });

  it.each([
    ["versionName kosong", { ...CONTOH_TIKET, versionName: "  " }],
    ["versionName bukan teks", { ...CONTOH_TIKET, versionName: 1 }],
    ["apk hilang", { ...CONTOH_TIKET, apk: undefined }],
    ["apk berskema javascript", { ...CONTOH_TIKET, apk: "javascript:alert(1)" }],
  ])("%s: null", (_, isi) => {
    expect(bacaVersiAndroid(isi, ASAL)).toBeNull();
  });

  it.each([null, "teks", [], 5])("bukan objek (%j): null", (isi) => {
    expect(bacaVersiAndroid(isi, ASAL)).toBeNull();
  });

  it("catatan kosong disembunyikan", () => {
    expect(bacaVersiAndroid({ ...CONTOH_TIKET, catatan: " " }, ASAL)?.catatan).toBeNull();
  });
});

describe("alamatApk", () => {
  it("path relatif dibaca terhadap asal halaman", () => {
    expect(alamatApk("/berkas/android/a.apk", ASAL)).toBe(`${ASAL}/berkas/android/a.apk`);
  });
  it("hanya http dan https", () => {
    expect(alamatApk("http://localhost:3000/a.apk", ASAL)).toBe("http://localhost:3000/a.apk");
    expect(alamatApk("data:text/html,x", ASAL)).toBeNull();
    expect(alamatApk("ftp://x/a.apk", ASAL)).toBeNull();
  });
});

describe("teksTanggalRilis", () => {
  it("tanggal kalender, bukan 00.00 UTC", () => {
    expect(teksTanggalRilis("2027-01-01")).toBe("1 Januari 2027");
  });
  it.each(["2027-01-xx", "2027-02-30", "15-01-2027", "", 20270101])("%j tidak sah", (t) => {
    expect(teksTanggalRilis(t)).toBeNull();
  });
});

describe("teksUkuran", () => {
  it("byte menjadi MB berpecahan satu", () => {
    expect(teksUkuran(1024 * 1024)).toBe("1,0 MB");
  });
  it.each([0, -1, Number.NaN, "100", undefined])("%j disembunyikan", (u) => {
    expect(teksUkuran(u)).toBeNull();
  });
});

describe("teksSha256", () => {
  it("64 heksadesimal, ditulis huruf kecil", () => {
    expect(teksSha256(` ${SHA.toUpperCase()} `)).toBe(SHA);
  });
  it.each(["<sha256 berkas apk>", "a".repeat(63), "g".repeat(64)])("%j tidak sah", (s) => {
    expect(teksSha256(s)).toBeNull();
  });
});

describe("LANGKAH_PANDUAN (UA3a)", () => {
  it("empat bagian dari butir 4 tiket, teks saja sampai screenshot MB19 ada", () => {
    expect(LANGKAH_PANDUAN.map((l) => l.judul)).toEqual([
      "Izinkan Chrome memasang aplikasi",
      "Peringatan Play Protect",
      "Peringatan bawaan Xiaomi, OPPO, dan vivo",
      "Samsung: matikan Auto Blocker bila pemasangan diblokir",
    ]);
    expect(LANGKAH_PANDUAN.every((l) => l.gambar === null)).toBe(true);
  });
});
