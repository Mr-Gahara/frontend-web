import { expect, test } from "@playwright/test";
import { login } from "../helpers/transfer-uji";
import { jalankanPw68 } from "../helpers/inventaris-peran-uji";
import { Rekaman, peranTemplate, type IdTemplate } from "../helpers/peran-uji";

/*
 * Uji per peran PW68: produk, kategori, bahan baku, stok outlet, jurnal stok,
 * stock opname, dan stock adjustment outlet untuk setiap template bawaan
 * (referensi/peta-uji-peran.md, Skenario PW68; definisi selesai di
 * referensi/antrean-web.md). Guest ikut untuk membuktikan ke-14 rute ditolak
 * tanpa permintaan data (keputusan pemilik proyek PW68). Setiap test menulis
 * rekamannya ke hasil-pw68.json per template.
 */
const TEMPLATE: IdTemplate[] = ["guest", "staff", "kasir", "supervisor", "manajer", "general-manajer"];

for (const id of TEMPLATE) {
  const peran = peranTemplate(id);
  test(`${peran.nama}: produk, kategori, bahan baku, stok, jurnal, opname, dan adjustment outlet (PW68)`, async ({ page }) => {
    test.setTimeout(15 * 60_000);
    const rekaman = new Rekaman(peran, "hasil-pw68.json");
    try {
      await login(page);
      const salah = await jalankanPw68(page, peran, rekaman);
      expect(salah).toEqual([]);
    } finally {
      rekaman.simpan();
    }
  });
}
