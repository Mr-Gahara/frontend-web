import { expect, test } from "@playwright/test";
import { login } from "../helpers/transfer-uji";
import { jalankanPw74 } from "../helpers/stok-outlet-peran-uji";
import { Rekaman, peranTemplate, type IdTemplate } from "../helpers/peran-uji";

/*
 * Uji per peran PW74: alur stok outlet lintas dokumen (pengajuan dan
 * pengembalian, penerimaan, pengiriman, dan pembelian outlet; 12 rute) untuk
 * setiap template bawaan (referensi/peta-uji-peran.md, Skenario PW74; definisi
 * selesai di referensi/antrean-web.md). Setiap test menulis rekamannya ke
 * hasil-pw74.json per template.
 */
const TEMPLATE: IdTemplate[] = ["guest", "staff", "kasir", "supervisor", "manajer", "general-manajer"];

for (const id of TEMPLATE) {
  const peran = peranTemplate(id);
  test(`${peran.nama}: alur stok outlet, pengajuan, penerimaan, pengiriman, dan pembelian (PW74)`, async ({ page }) => {
    test.setTimeout(15 * 60_000);
    const rekaman = new Rekaman(peran, "hasil-pw74.json");
    try {
      await login(page);
      const salah = await jalankanPw74(page, peran, rekaman);
      expect(salah).toEqual([]);
    } finally {
      rekaman.simpan();
    }
  });
}
