import { expect, test } from "@playwright/test";
import { login } from "../helpers/transfer-uji";
import { ujiGerbang } from "../helpers/api-peran-uji";
import { ujiJalurAplikasi } from "../helpers/jalur-aplikasi-uji";
import { Rekaman, peranTemplate, type IdTemplate } from "../helpers/peran-uji";

/*
 * Uji per peran lewat API (PW77; referensi/peta-uji-peran.md, Skenario
 * PW77; definisi selesai di referensi/antrean-web.md). Satu test per template
 * untuk gerbang izin seluruh route backend, penyaringan milik sendiri, dan
 * penyaringan ruang; satu test lintas template untuk 2xx endpoint tulis
 * jalur aplikasi. Rekaman ke <template>/hasil-pw77.json dan
 * api/hasil-pw77-jalur-aplikasi.json.
 */
const TEMPLATE: IdTemplate[] = ["guest", "staff", "kasir", "supervisor", "manajer", "general-manajer"];

for (const id of TEMPLATE) {
  const peran = peranTemplate(id);
  test(`${peran.nama}: gerbang izin seluruh route backend lewat API (PW77)`, async ({ page }) => {
    test.setTimeout(10 * 60_000);
    const rekaman = new Rekaman(peran, "hasil-pw77.json");
    try {
      await login(page);
      const salah = await ujiGerbang(page, peran, rekaman);
      expect(salah).toEqual([]);
    } finally {
      rekaman.simpan();
    }
  });
}

test("jalur aplikasi: endpoint tulis tanpa tombol web dijawab 2xx bagi pemegang izinnya (PW77)", async ({ page }) => {
  test.setTimeout(15 * 60_000);
  const rekaman = new Rekaman({ id: "api", nama: "Jalur aplikasi" }, "hasil-pw77-jalur-aplikasi.json");
  try {
    await login(page);
    const salah = await ujiJalurAplikasi(page, rekaman);
    expect(salah).toEqual([]);
  } finally {
    rekaman.simpan();
  }
});
