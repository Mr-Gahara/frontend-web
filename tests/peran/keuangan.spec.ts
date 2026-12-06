import { expect, test } from "@playwright/test";
import { login } from "../helpers/transfer-uji";
import { jalankanPw67 } from "../helpers/keuangan-peran-uji";
import { Rekaman, peranTemplate, type IdTemplate } from "../helpers/peran-uji";

/*
 * Uji per peran PW67: pengeluaran, akun kas, Pindah Dana, mutasi kas,
 * laporan, Mesin Kasir, Laporan Tutup Kasir, Belanja Stok, pajak, metode
 * pembayaran, dan kategori beban untuk setiap template bawaan
 * (referensi/peta-uji-peran.md; definisi selesai di referensi/antrean-web.md).
 * Setiap test menulis rekamannya ke hasil-pw67.json per template.
 */
const TEMPLATE: IdTemplate[] = ["guest", "staff", "kasir", "supervisor", "manajer", "general-manajer"];

for (const id of TEMPLATE) {
  const peran = peranTemplate(id);
  test(`${peran.nama}: keuangan, laporan, pajak, metode pembayaran, dan sesi kasir (PW67)`, async ({ page }) => {
    test.setTimeout(10 * 60_000);
    const rekaman = new Rekaman(peran, "hasil-pw67.json");
    try {
      await login(page);
      const salah = await jalankanPw67(page, peran, rekaman);
      expect(salah).toEqual([]);
    } finally {
      rekaman.simpan();
    }
  });
}
