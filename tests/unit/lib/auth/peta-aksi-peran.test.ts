import { describe, expect, it } from "vitest";
import { IZIN, IZIN_HALAMAN } from "@/lib/auth/permissions";
import { ROLE_TEMPLATES } from "@/lib/roleTemplates";
import { PETA_AKSI, POLA_AKSI } from "../../../helpers/aksi-peran-uji";

/*
 * Penjaga peta pemindai tombol aksi per peran (PW73): rute dan nama izinnya
 * harus nyata, agar salah ketik tidak membuat aturan diam-diam tidak pernah
 * cocok atau tidak pernah dipegang siapa pun.
 */
describe("PETA_AKSI pemindai tombol aksi", () => {
  // Izin route backend yang tidak dipegang template mana pun dan tidak dipakai
  // gerbang web: buka-tutup-kasir milik aplikasi kasir (GET /sesikasir/periode).
  const IZIN_BACKEND_SAJA = ["buka-tutup-kasir"];
  const dikenal = new Set<string>([
    ...ROLE_TEMPLATES.flatMap((t) => t.permissions),
    ...Object.values(IZIN).flat(),
    ...IZIN_BACKEND_SAJA,
  ]);

  it("setiap rute terdaftar di IZIN_HALAMAN", () => {
    const asing = Object.keys(PETA_AKSI).filter((r) => !(r in IZIN_HALAMAN));
    expect(asing).toEqual([]);
  });

  it("setiap izin aturan dikenal template bawaan atau konstanta IZIN", () => {
    const asing = Object.values(PETA_AKSI)
      .flat()
      .flatMap((a) => a.izin)
      .filter((n) => !dikenal.has(n));
    expect([...new Set(asing)]).toEqual([]);
  });

  it("setiap aturan menyebut sumbernya dan polanya berjangkar di awal", () => {
    const cacat = Object.entries(PETA_AKSI).flatMap(([rute, aturan]) =>
      aturan.filter((a) => !a.sumber || !a.pola.source.startsWith("^")).map((a) => `${rute} ${a.pola}`),
    );
    expect(cacat).toEqual([]);
  });

  it("kata kerja aksi menangkap bentuk berakhiran -kan, dan tidak menangkap tautan data", () => {
    for (const nama of ["Pindahkan Dana", "Batalkan transfer", "Non-Aktifkan", "Ganti nama", "Masukkan Master Data", "Unduh", "PDF"]) {
      expect(POLA_AKSI.test(nama), nama).toBe(true);
    }
    for (const nama of ["Previous", "Next", "Filter", "Reset Filter", "PJ-202612-0001", "Bukan aksi"]) {
      expect(POLA_AKSI.test(nama), nama).toBe(false);
    }
  });
});
