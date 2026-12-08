import { expect, test } from "@playwright/test";
import { login } from "../helpers/transfer-uji";
import { jalankanPw71 } from "../helpers/sdm-peran-uji";
import { Rekaman, peranTemplate, type IdTemplate } from "../helpers/peran-uji";

/*
 * Uji per peran PW71: SDM dan akses (jadwal, Generate, shift, pola roster,
 * rekap absensi, posisi, pengguna) di ruang outlet dan gudang, Dashboard
 * outlet, Profil, dan Ganti pengguna (18 rute) untuk setiap template bawaan
 * (referensi/peta-uji-peran.md, Skenario PW71; definisi selesai di
 * referensi/antrean-web.md). Setiap test menulis rekamannya ke hasil-pw71.json
 * per template.
 */
const TEMPLATE: IdTemplate[] = ["guest", "staff", "kasir", "supervisor", "manajer", "general-manajer"];

for (const id of TEMPLATE) {
  const peran = peranTemplate(id);
  test(`${peran.nama}: SDM dan akses, Dashboard outlet, Profil, dan Ganti pengguna (PW71)`, async ({ page }) => {
    test.setTimeout(15 * 60_000);
    const rekaman = new Rekaman(peran, "hasil-pw71.json");
    try {
      await login(page);
      const salah = await jalankanPw71(page, peran, rekaman);
      expect(salah).toEqual([]);
    } finally {
      rekaman.simpan();
    }
  });
}
