import { expect, test } from "@playwright/test";
import { login } from "../helpers/transfer-uji";
import { jalankanPw66 } from "../helpers/penjualan-peran-uji";
import { Rekaman, peranTemplate, type IdTemplate } from "../helpers/peran-uji";

/*
 * Uji per peran PW66: penjualan (daftar, buat, detail, pembayaran),
 * pelanggan, dan membership untuk setiap template bawaan
 * (referensi/peta-uji-peran.md; definisi selesai di referensi/antrean-web.md).
 * Setiap test menulis rekamannya ke hasil-pw66.json per template.
 */
const TEMPLATE: IdTemplate[] = ["guest", "staff", "kasir", "supervisor", "manajer", "general-manajer"];

for (const id of TEMPLATE) {
  const peran = peranTemplate(id);
  test(`${peran.nama}: penjualan, pembayaran, pelanggan, dan membership (PW66)`, async ({ page }) => {
    test.setTimeout(10 * 60_000);
    const rekaman = new Rekaman(peran, "hasil-pw66.json");
    try {
      await login(page);
      const salah = await jalankanPw66(page, peran, rekaman);
      expect(salah).toEqual([]);
    } finally {
      rekaman.simpan();
    }
  });
}
