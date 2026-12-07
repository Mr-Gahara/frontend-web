import { expect, test } from "@playwright/test";
import { login } from "../helpers/transfer-uji";
import { jalankanPw69 } from "../helpers/gudang-peran-uji";
import { Rekaman, peranTemplate, type IdTemplate } from "../helpers/peran-uji";

/*
 * Uji per peran PW69: ruang gudang selain jadwal, shift, pola roster, dan
 * pengguna gudang (20 rute) untuk setiap template bawaan
 * (referensi/peta-uji-peran.md, Skenario PW69; definisi selesai di
 * referensi/antrean-web.md). Guest, Staff, dan Kasir ikut untuk membuktikan
 * ke-20 rute ditolak tanpa permintaan data (keputusan pemilik proyek PW69).
 * Setiap test menulis rekamannya ke hasil-pw69.json per template.
 */
const TEMPLATE: IdTemplate[] = ["guest", "staff", "kasir", "supervisor", "manajer", "general-manajer"];

for (const id of TEMPLATE) {
  const peran = peranTemplate(id);
  test(`${peran.nama}: ruang gudang, opname, pengajuan, surat jalan, pembelian, dan pengaturan (PW69)`, async ({ page }) => {
    test.setTimeout(15 * 60_000);
    const rekaman = new Rekaman(peran, "hasil-pw69.json");
    try {
      await login(page);
      const salah = await jalankanPw69(page, peran, rekaman);
      expect(salah).toEqual([]);
    } finally {
      rekaman.simpan();
    }
  });
}
