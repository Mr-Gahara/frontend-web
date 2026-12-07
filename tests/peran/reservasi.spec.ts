import { expect, test } from "@playwright/test";
import { login } from "../helpers/transfer-uji";
import { jalankanPw70 } from "../helpers/reservasi-peran-uji";
import { Rekaman, peranTemplate, type IdTemplate } from "../helpers/peran-uji";

/*
 * Uji per peran PW70: reservasi, master reservasi, promo dan diskon, indeks
 * Pengaturan, Profil Toko, Langganan, dan Akun toko (16 rute) untuk setiap
 * template bawaan (referensi/peta-uji-peran.md, Skenario PW70; definisi
 * selesai di referensi/antrean-web.md). Guest ikut untuk membuktikan ke-16
 * rute ditolak tanpa permintaan data (GR11a). Setiap test menulis rekamannya
 * ke hasil-pw70.json per template.
 */
const TEMPLATE: IdTemplate[] = ["guest", "staff", "kasir", "supervisor", "manajer", "general-manajer"];

for (const id of TEMPLATE) {
  const peran = peranTemplate(id);
  test(`${peran.nama}: reservasi, master reservasi, diskon, dan pengaturan toko (PW70)`, async ({ page }) => {
    test.setTimeout(15 * 60_000);
    const rekaman = new Rekaman(peran, "hasil-pw70.json");
    try {
      await login(page);
      const salah = await jalankanPw70(page, peran, rekaman);
      expect(salah).toEqual([]);
    } finally {
      rekaman.simpan();
    }
  });
}
